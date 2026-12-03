import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, message } = body;

    // Basic validation
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    // Check if email credentials are configured
    const hasEmailConfig =
      process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM &&
      process.env.SMTP_TO;

    if (!hasEmailConfig) {
      // No email configured - return a special response code
      // The client will handle this by opening mailto
      return NextResponse.json(
        {
          error: "EMAIL_NOT_CONFIGURED",
          message: "Email service not configured. Opening your email client...",
          fallbackMailto: `mailto:rob@robcazin.com?subject=Contact from ${encodeURIComponent(name)}&body=${encodeURIComponent(message)}%0D%0A%0D%0AFrom: ${encodeURIComponent(email)}`,
        },
        { status: 503 }
      );
    }

    // Send email using nodemailer (only if configured)
    // Note: nodemailer would need to be installed for this to work
    // For now, we'll use a simple fetch to a third-party service or SMTP
    const nodemailer = await import("nodemailer").catch(() => null);

    if (!nodemailer) {
      // Nodemailer not available, fall back to mailto
      return NextResponse.json(
        {
          error: "EMAIL_NOT_CONFIGURED",
          message: "Email service dependencies not available. Opening your email client...",
          fallbackMailto: `mailto:rob@robcazin.com?subject=Contact from ${encodeURIComponent(name)}&body=${encodeURIComponent(message)}%0D%0A%0D%0AFrom: ${encodeURIComponent(email)}`,
        },
        { status: 503 }
      );
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_PORT === "465",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Send email
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: process.env.SMTP_TO || "rob@robcazin.com",
      replyTo: email,
      subject: `Website Contact from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, "<br>")}</p>
      `,
    });

    return NextResponse.json(
      { success: true, message: "Message sent successfully!" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      {
        error: "SEND_FAILED",
        message: "Failed to send message. Please try again or email directly.",
        fallbackMailto: "mailto:rob@robcazin.com",
      },
      { status: 500 }
    );
  }
}
