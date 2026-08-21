import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";
import { Role } from "@/generated/prisma/client";

export const AUTHORIZED_ADMIN_EMAIL = "madhavanvairavan3@gmail.com";
export const SESSION_COOKIE_NAME = "maybel_session";
export const RESEND_COOLDOWN_SECONDS = 60;
export const OTP_EXPIRATION_MINUTES = 10;
export const MAX_VERIFICATION_ATTEMPTS = 5;

const HASH_SECRET = process.env.NEXTAUTH_SECRET || "maybel-hues-secure-otp-secret";

/**
 * Generates a cryptographically secure random 6-digit numeric OTP on the server.
 */
export function generateOtp(): string {
  const num = crypto.randomInt(100000, 1000000);
  return num.toString();
}

/**
 * Hashes OTP string using SHA-256 for secure database storage.
 */
export function hashOtp(otp: string): string {
  return crypto
    .createHash("sha256")
    .update(`${otp}:${HASH_SECRET}`)
    .digest("hex");
}

/**
 * Timing-safe comparison of submitted OTP hash vs stored hash.
 */
export function verifyOtpHash(otp: string, storedHash: string): boolean {
  const computedHash = hashOtp(otp);
  const a = Buffer.from(computedHash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Hashes passwords server-side using bcrypt.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verifies plaintext password against stored bcrypt hash.
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Helper to set HTTP-Only Session Cookie.
 */
async function setSessionCookie(sessionToken: string, expires: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/**
 * Seed Development Accounts (test@gmail.com & madhavanvairavan3@gmail.com)
 */
async function ensureSeedAccounts() {
  try {
    const testEmail = "test@gmail.com";
    const existingTest = await prisma.user.findUnique({ where: { email: testEmail } });
    const now = new Date();
    if (!existingTest) {
      const passwordHash = await hashPassword("testing");
      await prisma.user.create({
        data: {
          firstName: "Test",
          lastName: "User",
          name: "Test User",
          email: testEmail,
          passwordHash,
          role: Role.CUSTOMER,
          emailVerifiedAt: now,
          emailVerified: now,
        },
      });
    }

    const adminEmail = AUTHORIZED_ADMIN_EMAIL.toLowerCase();
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existingAdmin) {
      const adminPasswordHash = await hashPassword("admin123");
      await prisma.user.create({
        data: {
          firstName: "Madhavan",
          lastName: "Admin",
          name: "Madhavan Admin",
          email: adminEmail,
          passwordHash: adminPasswordHash,
          role: Role.ADMIN,
          emailVerifiedAt: now,
          emailVerified: now,
        },
      });
    } else if (!existingAdmin.passwordHash) {
      const adminPasswordHash = await hashPassword("admin123");
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: { passwordHash: adminPasswordHash, role: Role.ADMIN },
      });
    }
  } catch {
    // Ignore if DB connection temporary error during build
  }
}
ensureSeedAccounts();

/**
 * 1. CUSTOMER SIGNUP (Creates PendingSignup record ONLY — No user created in users table until OTP succeeds)
 */
export async function signupCustomerServer({
  firstName,
  lastName,
  email,
  password,
  confirmPassword,
}: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!firstName || !lastName || !normalizedEmail || !password) {
    return { success: false, message: "All fields are required." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return { success: false, message: "Please enter a valid email address." };
  }

  if (password.length < 8) {
    return { success: false, message: "Password must be at least 8 characters long." };
  }

  if (password !== confirmPassword) {
    return { success: false, message: "Passwords do not match." };
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser && (existingUser.emailVerifiedAt || existingUser.emailVerified)) {
      return { success: false, message: "An account with this email address already exists. Please log in." };
    }

    const existingPending = await prisma.pendingSignup.findUnique({
      where: { email: normalizedEmail },
    });

    const now = new Date();
    if (existingPending && existingPending.lastSentAt) {
      const secondsSince = (now.getTime() - existingPending.lastSentAt.getTime()) / 1000;
      if (secondsSince < RESEND_COOLDOWN_SECONDS) {
        const waitTime = Math.ceil(RESEND_COOLDOWN_SECONDS - secondsSince);
        return {
          success: false,
          message: `Please wait ${waitTime} second${waitTime === 1 ? "" : "s"} before requesting a new code.`,
          retryAfter: waitTime,
        };
      }
    }

    const passwordHash = await hashPassword(password);
    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(now.getTime() + OTP_EXPIRATION_MINUTES * 60 * 1000);

    await prisma.pendingSignup.upsert({
      where: { email: normalizedEmail },
      create: {
        email: normalizedEmail,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        passwordHash,
        otpHash,
        expiresAt,
        attempts: 0,
        lastSentAt: now,
      },
      update: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        passwordHash,
        otpHash,
        expiresAt,
        attempts: 0,
        lastSentAt: now,
      },
    });

    await sendOtpEmail(normalizedEmail, otp);

    return {
      success: true,
      requiresOtp: true,
      message: "Verification code has been sent to your email.",
      email: normalizedEmail,
    };
  } catch (error) {
    console.error("[SIGNUP SERVER ERROR]:", error);
    return {
      success: false,
      message: "Database connection error. Please verify PostgreSQL is running.",
    };
  }
}

/**
 * 2. UNIFIED PUBLIC LOGIN (Email + Password for Customer & Admin with Server Role Detection)
 */
export async function loginCustomerServer({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    return { success: false, message: "Invalid email or password." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.passwordHash) {
      return { success: false, message: "Invalid email or password." };
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return { success: false, message: "Invalid email or password." };
    }

    // SERVER-ENFORCED ROLE DETECTION FROM DATABASE
    if (user.role === Role.ADMIN) {
      const otpRes = await requestOtpServer({ email: normalizedEmail, isAdminRequest: true });
      if (!otpRes.success) {
        return otpRes;
      }

      return {
        success: true,
        requiresOtp: true,
        role: Role.ADMIN,
        message: "Admin credentials verified. A 6-digit verification code has been sent to your email.",
        email: normalizedEmail,
        redirectTo: "/admin/dashboard",
      };
    }

    // CUSTOMER ROLE LOGIN
    const sessionToken = crypto.randomUUID();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        sessionToken,
        userId: user.id,
        expires,
      },
    });

    await setSessionCookie(sessionToken, expires);

    return {
      success: true,
      requiresOtp: false,
      role: Role.CUSTOMER,
      message: "Login successful.",
      redirectTo: "/",
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  } catch (error) {
    console.error("[LOGIN ERROR]:", error);
    return {
      success: false,
      message: "Database connection error. Please ensure PostgreSQL is running.",
    };
  }
}

/**
 * 3. ADMIN OTP REQUEST (Exclusively for Admin madhavanvairavan3@gmail.com)
 */
export async function requestOtpServer({
  email,
  isAdminRequest,
  ipAddress,
}: {
  email: string;
  isAdminRequest: boolean;
  ipAddress?: string;
}) {
  const normalizedEmail = email.trim().toLowerCase();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return { success: false, message: "Please enter a valid email address." };
  }

  if (isAdminRequest && normalizedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
    return {
      success: false,
      message: "Access Denied: Only the authorized admin account may sign in here.",
    };
  }

  const now = new Date();

  try {
    if (!isAdminRequest) {
      const pending = await prisma.pendingSignup.findUnique({
        where: { email: normalizedEmail },
      });

      if (pending) {
        if (pending.lastSentAt) {
          const secondsSince = (now.getTime() - pending.lastSentAt.getTime()) / 1000;
          if (secondsSince < RESEND_COOLDOWN_SECONDS) {
            const waitTime = Math.ceil(RESEND_COOLDOWN_SECONDS - secondsSince);
            return {
              success: false,
              message: `Please wait ${waitTime} second${waitTime === 1 ? "" : "s"} before requesting a new code.`,
              retryAfter: waitTime,
            };
          }
        }

        const otp = generateOtp();
        const otpHash = hashOtp(otp);
        const expiresAt = new Date(now.getTime() + OTP_EXPIRATION_MINUTES * 60 * 1000);

        await prisma.pendingSignup.update({
          where: { id: pending.id },
          data: {
            otpHash,
            expiresAt,
            lastSentAt: now,
            attempts: 0,
          },
        });

        await sendOtpEmail(normalizedEmail, otp);

        return {
          success: true,
          message: "A new 6-digit verification code has been sent to your email.",
        };
      }
    }

    const latestChallenge = await prisma.otpChallenge.findFirst({
      where: { email: normalizedEmail },
      orderBy: { createdAt: "desc" },
    });

    if (latestChallenge && latestChallenge.lastSentAt) {
      const secondsSinceLastSent = (now.getTime() - latestChallenge.lastSentAt.getTime()) / 1000;
      if (secondsSinceLastSent < RESEND_COOLDOWN_SECONDS) {
        const waitTime = Math.ceil(RESEND_COOLDOWN_SECONDS - secondsSinceLastSent);
        return {
          success: false,
          message: `Please wait ${waitTime} second${waitTime === 1 ? "" : "s"} before requesting a new code.`,
          retryAfter: waitTime,
        };
      }
    }

    await prisma.otpChallenge.updateMany({
      where: { email: normalizedEmail, usedAt: null },
      data: { usedAt: now },
    });

    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(now.getTime() + OTP_EXPIRATION_MINUTES * 60 * 1000);

    await prisma.otpChallenge.create({
      data: {
        email: normalizedEmail,
        otpHash,
        expiresAt,
        attempts: 0,
        lastSentAt: now,
        ipAddress: ipAddress || null,
      },
    });

    await sendOtpEmail(normalizedEmail, otp);

    return {
      success: true,
      message: "If the email is eligible, a verification code has been sent to your inbox.",
    };
  } catch (error) {
    console.error("[REQUEST OTP ERROR]:", error);
    return {
      success: false,
      message: "Database error. Please ensure PostgreSQL is running at localhost:5432.",
    };
  }
}

/**
 * 4. VERIFY OTP & CREATE PERMANENT USER TRANSACTIONALLY
 */
export async function verifyOtpServer({
  email,
  otp,
  isAdminRequest,
}: {
  email: string;
  otp: string;
  isAdminRequest: boolean;
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanOtp = otp.trim();
  const now = new Date();

  if (isAdminRequest && normalizedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
    return { success: false, message: "Access Denied: Unauthorized admin attempt." };
  }

  try {
    if (!isAdminRequest) {
      const pending = await prisma.pendingSignup.findUnique({
        where: { email: normalizedEmail },
      });

      if (pending) {
        if (pending.expiresAt < now) {
          await prisma.pendingSignup.delete({ where: { id: pending.id } });
          return { success: false, message: "Verification code has expired. Please sign up again." };
        }

        if (pending.attempts >= MAX_VERIFICATION_ATTEMPTS) {
          await prisma.pendingSignup.delete({ where: { id: pending.id } });
          return { success: false, message: "Maximum verification attempts exceeded. Please sign up again." };
        }

        const isValidHash = verifyOtpHash(cleanOtp, pending.otpHash);

        if (!isValidHash) {
          const updatedAttempts = pending.attempts + 1;
          await prisma.pendingSignup.update({
            where: { id: pending.id },
            data: { attempts: updatedAttempts },
          });

          if (updatedAttempts >= MAX_VERIFICATION_ATTEMPTS) {
            await prisma.pendingSignup.delete({ where: { id: pending.id } });
            return { success: false, message: "Maximum verification attempts reached. Code invalidated." };
          }

          const remaining = MAX_VERIFICATION_ATTEMPTS - updatedAttempts;
          return { success: false, message: `Invalid code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.` };
        }

        const sessionExpires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const sessionToken = crypto.randomUUID();

        const result = await prisma.$transaction(async (tx) => {
          const existingUser = await tx.user.findUnique({ where: { email: normalizedEmail } });
          if (existingUser) {
            throw new Error("User already exists");
          }

          const newUser = await tx.user.create({
            data: {
              firstName: pending.firstName,
              lastName: pending.lastName,
              name: `${pending.firstName} ${pending.lastName}`,
              email: pending.email,
              passwordHash: pending.passwordHash,
              role: Role.CUSTOMER,
              emailVerifiedAt: now,
              emailVerified: now,
            },
          });

          await tx.pendingSignup.delete({ where: { id: pending.id } });

          await tx.session.create({
            data: {
              sessionToken,
              userId: newUser.id,
              expires: sessionExpires,
            },
          });

          return newUser;
        });

        await setSessionCookie(sessionToken, sessionExpires);

        return {
          success: true,
          message: "Email verified successfully! Account created.",
          user: {
            id: result.id,
            firstName: result.firstName,
            lastName: result.lastName,
            name: result.name,
            email: result.email,
            role: result.role,
          },
        };
      }
    }

    const challenge = await prisma.otpChallenge.findFirst({
      where: { email: normalizedEmail, usedAt: null },
      orderBy: { createdAt: "desc" },
    });

    if (!challenge) {
      return { success: false, message: "No active verification code found. Please request a new code." };
    }

    if (challenge.expiresAt < now) {
      await prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { usedAt: now },
      });
      return { success: false, message: "Verification code has expired. Please request a new code." };
    }

    if (challenge.attempts >= MAX_VERIFICATION_ATTEMPTS) {
      await prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { usedAt: now },
      });
      return { success: false, message: "Maximum verification attempts exceeded. Please request a new code." };
    }

    const isValidHash = verifyOtpHash(cleanOtp, challenge.otpHash);

    if (!isValidHash) {
      const updatedAttempts = challenge.attempts + 1;
      await prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: {
          attempts: updatedAttempts,
          usedAt: updatedAttempts >= MAX_VERIFICATION_ATTEMPTS ? now : null,
        },
      });

      if (updatedAttempts >= MAX_VERIFICATION_ATTEMPTS) {
        return { success: false, message: "Maximum verification attempts reached. Code invalidated." };
      }

      const remaining = MAX_VERIFICATION_ATTEMPTS - updatedAttempts;
      return { success: false, message: `Invalid code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.` };
    }

    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { usedAt: now },
    });

    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    const isAuthorizedAdmin = normalizedEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
    const targetRole = isAuthorizedAdmin ? Role.ADMIN : Role.CUSTOMER;

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          role: targetRole,
          emailVerified: now,
          emailVerifiedAt: now,
        },
      });
    } else if (isAuthorizedAdmin && user.role !== Role.ADMIN) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: Role.ADMIN },
      });
    }

    if (isAdminRequest && user.role !== Role.ADMIN) {
      return { success: false, message: "Access Denied: Account lacks Admin privileges." };
    }

    const sessionToken = crypto.randomUUID();
    const sessionExpires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        sessionToken,
        userId: user.id,
        expires: sessionExpires,
      },
    });

    await setSessionCookie(sessionToken, sessionExpires);

    return {
      success: true,
      message: "Authentication successful.",
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  } catch (error) {
    console.error("[VERIFY OTP ERROR]:", error);
    return { success: false, message: "Database connection or verification error." };
  }
}

/**
 * 5. FORGOT PASSWORD FLOW
 */
export async function resetPasswordWithOtpServer({
  email,
  otp,
  newPassword,
  confirmNewPassword,
}: {
  email: string;
  otp: string;
  newPassword: string;
  confirmNewPassword: string;
}) {
  const normalizedEmail = email.trim().toLowerCase();

  if (newPassword.length < 8) {
    return { success: false, message: "New password must be at least 8 characters long." };
  }

  if (newPassword !== confirmNewPassword) {
    return { success: false, message: "Passwords do not match." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return { success: false, message: "Invalid verification code or email." };
    }

    const otpVerify = await verifyOtpServer({
      email: normalizedEmail,
      otp,
      isAdminRequest: false,
    });

    if (!otpVerify.success) {
      return otpVerify;
    }

    const newPasswordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newPasswordHash },
    });

    await prisma.session.deleteMany({
      where: { userId: user.id },
    });

    return {
      success: true,
      message: "Password reset successfully. Please log in with your new password.",
    };
  } catch (error) {
    console.error("[FORGOT PASSWORD ERROR]:", error);
    return { success: false, message: "Database error." };
  }
}

/**
 * 6. SESSION CHECK & LOGOUT
 */
export async function getAuthenticatedUser() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!sessionToken) return null;

    const session = await prisma.session.findUnique({
      where: { sessionToken },
      include: { user: true },
    });

    if (!session || session.expires < new Date()) {
      return null;
    }

    return session.user;
  } catch {
    return null;
  }
}

export async function requireAdminServer() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== Role.ADMIN) {
    return false;
  }
  return true;
}

export async function logoutServer() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (sessionToken) {
      await prisma.session.deleteMany({
        where: { sessionToken },
      });
    }

    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      path: "/",
      expires: new Date(0),
    });

    return { success: true };
  } catch {
    return { success: false };
  }
}
