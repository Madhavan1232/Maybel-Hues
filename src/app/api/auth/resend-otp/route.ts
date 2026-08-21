import { NextResponse } from "next/server";
import { requestOtpServer } from "@/lib/auth-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, isAdminRequest } = body;

    const result = await requestOtpServer({
      email,
      isAdminRequest: Boolean(isAdminRequest),
    });

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Could not resend verification code." },
      { status: 500 }
    );
  }
}
