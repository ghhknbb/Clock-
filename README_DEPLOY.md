## Deployment notes (prepared by assistant)

This repository has had hard-coded Supabase credentials removed and replaced with environment variables.
Before deploying (e.g., to Vercel), set the following environment variables in your deployment settings:

- VITE_SUPABASE_URL = https://your-project.supabase.co
- VITE_SUPABASE_ANON_KEY = eyJ... (your Supabase anon/public key)

For local development, create a `.env.local` file in the project root with:

VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

Then run:
  npm install
  npm run build

After build, use the `dist` (or `build`) folder with Capacitor or PWABuilder to create an APK.
