import { NextResponse } from "next/server";
import { resetPasswordWithOtpServer } from "@/lib/auth-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await resetPasswordWithOtpServer(body);
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Could not reset password. Please try again." },
      { status: 500 }
    );
  }
}
