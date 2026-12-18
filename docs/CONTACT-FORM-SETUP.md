# Contact Form Email Setup

The contact form has been updated to use a Next.js API route that sends emails via SMTP. When SMTP credentials are not configured, the form gracefully falls back to opening the user's email client with a pre-filled mailto link.

## Required Environment Variables

To enable email sending through the contact form, add these environment variables in the Vercel dashboard:

### SMTP Configuration

```
SMTP_HOST=smtp.zoho.com
SMTP_PORT=587
SMTP_USER=rob@robcazin.com
SMTP_PASS=your-zoho-app-password
SMTP_FROM=rob@robcazin.com
SMTP_TO=rob@robcazin.com
```

## Setup Steps

1. **Generate Zoho App Password:**
   - Log into Zoho Mail
   - Go to Settings → Security → App Passwords
   - Generate a new app password for "robcazin.com website"
   - Copy the generated password

2. **Add to Vercel:**
   - Go to Vercel dashboard → robcazin project → Settings → Environment Variables
   - Add each variable listed above
   - Set them for Production, Preview, and Development environments
   - Replace `your-zoho-app-password` with the actual app password

3. **Install nodemailer (optional):**
   - The API route will attempt to use nodemailer if available
   - If nodemailer is not in dependencies, run: `npm install nodemailer @types/node`
   - Commit and push the updated package.json

## How It Works

- **With credentials configured:** Form submissions send email directly via SMTP
- **Without credentials:** Form opens user's email client with pre-filled message
- **On error:** Form shows error message and falls back to mailto link

## Testing

After adding env vars and deploying:

1. Visit the contact page
2. Fill out the form
3. Submit
4. Check rob@robcazin.com inbox for the message

## Notes

- The form validates email addresses client-side before sending
- All fields are required
- Messages include the sender's email in the reply-to field
- No credentials or secrets are committed to git
- Preview deployments work without env vars (they use mailto fallback)
