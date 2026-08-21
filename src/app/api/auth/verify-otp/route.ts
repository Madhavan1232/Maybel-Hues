import { NextResponse } from "next/server";
import { verifyOtpServer } from "@/lib/auth-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    const result = await verifyOtpServer({
      email,
      otp,
      isAdminRequest: false,
    });

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred during verification." },
      { status: 500 }
    );
  }
}
