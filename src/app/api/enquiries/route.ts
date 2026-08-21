import { NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, city, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, message: "Name, email, and message are required fields." },
        { status: 400 }
      );
    }

    const prisma = getPrismaClient();

    // 1. Save Enquiry record in PostgreSQL database
    const enquiry = await prisma.enquiry.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        phone: phone ? String(phone).trim() : null,
        city: city ? String(city).trim() : null,
        message: String(message).trim(),
      },
    });

    // 2. Log Studio Admin Notification
    console.log(`==================================================`);
    console.log(`[ARTWORK ENQUIRY RECEIVED]`);
    console.log(`Enquiry ID: ${enquiry.id}`);
    console.log(`Client: ${enquiry.name} (${enquiry.email})`);
    console.log(`Location: ${enquiry.city || "N/A"} | Phone: ${enquiry.phone || "N/A"}`);
    console.log(`Message: ${enquiry.message}`);
    console.log(`==================================================`);

    return NextResponse.json({
      success: true,
      message: "Enquiry submitted successfully.",
      enquiryId: enquiry.id,
    });
  } catch (error) {
    console.error("[ENQUIRY SUBMIT ERROR]:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to submit enquiry. Please check database connection.",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
