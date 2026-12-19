# WebPro Studio

A responsive React, Vite and Tailwind-based agency website with Dari, Pashto and English content; sample portfolio concepts; service and pricing sections; an enquiry form; a local video-ad prompt studio; and an optional Supabase-backed admin dashboard.

## Run locally

Open PowerShell in the project folder and run:

```powershell
cd "J:\وپسایت"
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`) in your browser. Stop the development server with **Ctrl+C**.

To create and preview a production build:

```powershell
npm.cmd run build
npm.cmd run preview
```

## Supabase setup

Without Supabase, enquiries and admin edits are stored in the current browser only. This preview mode is not suitable for real customer data or shared production administration.

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill in the project URL, public anon key and agency WhatsApp number:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql). This creates the enquiry and editable-content tables, row-level security policies, and a public video bucket with admin-only upload policies.
4. Create an admin user in Supabase Authentication. In the user’s **app metadata**, set `{"role":"admin"}`. Use a Supabase dashboard or trusted server-side admin interface to change app metadata; never expose a service-role key in this frontend.
5. Restart Vite after setting environment variables. Sign in at `/admin`.

The public anon key is intended for frontend use; row-level security protects inserts and admin-only reads/updates. Add real customer testimonials only with permission. Portfolio cards are marked as sample design concepts; pricing is illustrative and editable.

## Video ads

The AI Video Ad Studio generates text prompts in the browser; it does not generate video. Add existing public MP4/WebM/Ogg, YouTube, or Vimeo links in **Admin → Videos**. With Supabase configured, video files up to 100 MB can also be uploaded to the `webpro-videos` bucket.

## Contact details

Set `VITE_WHATSAPP_NUMBER` in `.env.local` using the international phone number with digits only. Contact email and phone can also be edited in **Admin → Contact details**. Restart the Vite server after changing environment variables.
