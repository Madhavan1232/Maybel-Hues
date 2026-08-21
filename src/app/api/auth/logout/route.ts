import { NextResponse } from "next/server";
import { logoutServer } from "@/lib/auth-server";

export async function POST() {
  try {
    await logoutServer();
    return NextResponse.json({ success: true, message: "Logged out successfully." });
  } catch {
    return NextResponse.json(
      { success: false, message: "Error during logout." },
      { status: 500 }
    );
  }
}
