import nodemailer from "nodemailer";

export async function sendOtpEmail(toEmail: string, otp: string) {
  const host = process.env.EMAIL_SERVER_HOST;
  const port = process.env.EMAIL_SERVER_PORT ? parseInt(process.env.EMAIL_SERVER_PORT, 10) : 587;
  const user = process.env.EMAIL_SERVER_USER;
  const pass = process.env.EMAIL_SERVER_PASSWORD;
  const from = process.env.EMAIL_FROM || "Maybel Hues <no-reply@maybelhues.com>";

  if (host && user && pass) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: toEmail,
      subject: "Maybel Hues — Verification Code",
      text: `Maybel Hues\nYour verification code is: ${otp}\n\nThis code will expire in 10 minutes.`,
      html: `
        <div style="font-family: serif, sans-serif; padding: 24px; background: #F6F1EC; color: #1E1C13;">
          <h2 style="color: #0A414B; letter-spacing: 2px;">MAYBEL HUES</h2>
          <p style="font-size: 14px;">Your verification code for authenticating your account is:</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0A414B; margin: 20px 0;">${otp}</div>
          <p style="font-size: 12px; color: #436D6F;">This code will expire in 10 minutes. If you did not request this code, please ignore this email.</p>
        </div>
      `,
    });
  } else {
    // Development server log fallback when SMTP credentials are not yet set
    console.log(`\n======================================================`);
    console.log(`[MAYBEL HUES OTP EMAIL SERVICE]`);
    console.log(`To: ${toEmail}`);
    console.log(`Verification Code: ${otp}`);
    console.log(`Expires: 10 minutes`);
    console.log(`======================================================\n`);
  }
}
