import { NextResponse } from "next/server";
import { verifyOtpServer } from "@/lib/auth-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    const result = await verifyOtpServer({
      email,
      otp,
      isAdminRequest: true,
    });

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    console.error("[ADMIN VERIFY OTP ROUTE ERROR]:", error);
    return NextResponse.json(
      { success: false, message: "Verification failed. Please ensure database connectivity and try again." },
      { status: 400 }
    );
  }
}
