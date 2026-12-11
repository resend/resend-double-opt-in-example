import { decrypt } from "@/app/lib/crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const decryptedToken = decrypt(token);
  const [email, timestamp] = decryptedToken.split(":");

  // Check if the token is expired (e.g., after 24 hours)
  const tokenAge = Date.now() - Number.parseInt(timestamp);
  if (tokenAge > 24 * 60 * 60 * 1000) {
    return NextResponse.json({ error: "Token has expired" }, { status: 400 });
  }

  // Update user status in Resend audience to subscribed using the contact ID
  const { error } = await resend.contacts.update({
    email,
    unsubscribed: false,
  });
  if (error) {
    return NextResponse.json(
      {
        error: "Could not confirm subscription. See the logs for details.",
      },
      { status: 400 },
    );
  }

  return NextResponse.json({ message: "Email confirmed successfully" });
}
