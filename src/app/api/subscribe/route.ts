import { NextResponse } from "next/server";
import { Resend } from "resend";
import { encrypt } from "@/app/lib/crypto";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();

  // Add to audience as unsubscribed
  const { error } = await resend.contacts.create({
    email,
    unsubscribed: true,
    segments: [{ id: process.env.RESEND_SEGMENT_ID! }],
  });
  if (error) {
    return NextResponse.json(
      {
        error: "Could not subscribe. See the logs for details.",
      },
      { status: 400 },
    );
  }

  // Generate a token with encrypted email and timestamp
  const tokenData = `${email}:${Date.now()}`;
  const token = encrypt(tokenData);

  const confirmationLink = `${process.env.NEXT_PUBLIC_APP_URL}/confirm?token=${encodeURIComponent(token)}`;

  // Send confirmation email
  const { error: sendError } = await resend.emails.send({
    from: process.env.RESEND_SEND_FROM_EMAIL as string,
    to: email,
    subject: "Confirm your subscription",
    html: `<p>Please click <a href="${confirmationLink}">here</a> to confirm your subscription.</p>`,
  });
  if (sendError) {
    return NextResponse.json(
      {
        error: "Could not send email. See the logs for details.",
      },
      { status: 400 },
    );
  }

  return NextResponse.json({
    message: "Confirmation email sent. Check your inbox.",
  });
}
