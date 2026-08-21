import { NextResponse } from "next/server";
import { requestOtpServer } from "@/lib/auth-server";

export async function GET() {
  return NextResponse.json(
    {
      error: "Method Not Allowed",
      message: "This API endpoint accepts POST requests with a JSON body: { \"email\": \"your-email@example.com\" }.",
    },
    { status: 405 }
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    const result = await requestOtpServer({
      email,
      isAdminRequest: false,
    });

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    console.error("[API REQUEST-OTP ERROR]:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred. Please try again." },
      { status: 400 }
    );
  }
}
