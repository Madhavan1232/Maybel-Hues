import { NextResponse } from "next/server";
import { signupCustomerServer } from "@/lib/auth-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await signupCustomerServer(body);
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred during signup." },
      { status: 500 }
    );
  }
}
