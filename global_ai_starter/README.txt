GLOBAL AI

LOCAL SETUP
1. Create a Supabase project.
2. In the Supabase SQL Editor, run supabase/schema.sql once.
3. In Supabase Auth settings, enable email/password and anonymous sign-ins.
   Set the Site URL to http://localhost:3000 and add your deployed Vercel URLs
   to the redirect URL allow-list.
4. Copy the project URL and publishable key from Supabase.
5. Copy .env.supabase.example in the project root to .env.supabase and fill in
   SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. This separate file is ignored by
   Git. The existing .env file is not used for these new settings and should
   not be overwritten.
6. From the project root, run npm.cmd start in PowerShell (or npm start in
   Command Prompt).
7. Open http://localhost:3000.

The existing project-root .env supplies GEMINI_API_KEY to the server. Keep it
there; never add the Gemini key to public/index.html or share it.

SUPABASE AUTH SETTINGS
- Email confirmations should be enabled for public accounts. Add the local and
  production URLs to the redirect allow-list.
- Anonymous sign-ins power Continue as guest. Guest chats and attachments are
  stored in Supabase under that guest identity. Converting a guest to a new
  email account preserves its data. Signing into an existing account offers to
  import guest data; a retry snapshot is kept until the import succeeds.
- Guest sessions cannot be recovered after the user ends the guest session or
  clears that browser's data. Encourage guests to create an account before
  signing out.
- Supabase's default email delivery is restricted. Configure a custom SMTP
  provider before inviting public users to sign up or reset passwords.

VERCEL
Set these environment variables in the Vercel project settings for each
deployment environment:
- GEMINI_API_KEY
- SUPABASE_URL
- SUPABASE_PUBLISHABLE_KEY

Do not add a Supabase service-role or secret key to this application. User data
is protected by Supabase Row Level Security. The private chat-images bucket and
its per-user Storage policies are created by supabase/schema.sql.

CHAT AND VOICE
- Chat history, feedback, saved answers, profiles, and image attachment
  metadata are stored in Supabase and follow the signed-in account across
  devices.
- Gallery contains images attached to chat messages. Images are stored in a
  private Supabase Storage bucket and are read through short-lived signed URLs.
- Voice typing places recognized speech in the composer. It never sends until
  the user presses Send.
- Voice Chat is an explicit mode that sends completed spoken turns and reads
  Gemini replies aloud. Recognition and available speech voices depend on the
  browser and device. Chrome/Edge are recommended; typing remains available
  when speech recognition is unsupported.
- The Supabase JavaScript library is loaded from jsDelivr, so the browser needs
  access to that CDN as well as to the app and Supabase project.

To stop the local server, press Ctrl+C in its terminal.
