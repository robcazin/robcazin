"use client";

import { useState, FormEvent } from "react";

function FocusInput({
  id,
  name,
  type = "text",
  autoComplete,
  label,
  required,
  value,
  onChange,
}: {
  id: string;
  name: string;
  type?: string;
  autoComplete?: string;
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="label-caps block mb-2"
        style={{ color: "var(--text-dim)" }}
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 text-sm bg-transparent transition-colors"
        style={{
          border: "1px solid var(--line)",
          color: "var(--text)",
          outline: "none",
        }}
        onFocus={(e) =>
          (e.currentTarget.style.borderColor = "var(--accent)")
        }
        onBlur={(e) =>
          (e.currentTarget.style.borderColor = "var(--line)")
        }
      />
    </div>
  );
}

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setName("");
        setEmail("");
        setMessage("");
      } else if (data.error === "EMAIL_NOT_CONFIGURED" && data.fallbackMailto) {
        // Email service not configured, use mailto fallback
        window.location.href = data.fallbackMailto;
        setStatus("idle");
      } else {
        setStatus("error");
        setErrorMessage(data.message || "Failed to send message. Please try emailing directly.");
        if (data.fallbackMailto) {
          setTimeout(() => {
            window.location.href = data.fallbackMailto;
          }, 2000);
        }
      }
    } catch (error) {
      setStatus("error");
      setErrorMessage("Network error. Please try emailing directly at rob@robcazin.com");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Contact form"
    >
      <div className="space-y-5">
        <FocusInput
          id="contact-name"
          name="name"
          label="Name"
          autoComplete="name"
          required
          value={name}
          onChange={setName}
        />
        <FocusInput
          id="contact-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          required
          value={email}
          onChange={setEmail}
        />

        <div>
          <label
            htmlFor="contact-message"
            className="label-caps block mb-2"
            style={{ color: "var(--text-dim)" }}
          >
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-3 text-sm bg-transparent resize-none"
            style={{
              border: "1px solid var(--line)",
              color: "var(--text)",
              outline: "none",
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent)")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "var(--line)")
            }
          />
        </div>

        {status === "success" && (
          <div
            className="p-4 text-sm"
            style={{ background: "var(--surface)", color: "var(--accent)", border: "1px solid var(--line)" }}
          >
            Message sent successfully! I'll get back to you soon.
          </div>
        )}

        {status === "error" && errorMessage && (
          <div
            className="p-4 text-sm"
            style={{ background: "var(--surface)", color: "#ff6b6b", border: "1px solid var(--line)" }}
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="px-6 py-3 text-sm font-medium transition-all hover:opacity-80 disabled:opacity-50"
          style={{ background: "var(--accent)", color: "#0a0b0d" }}
        >
          {status === "sending" ? "Sending..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
