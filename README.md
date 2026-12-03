# PIXORA

PIXORA is a browser-based design editor MVP built with React, TypeScript, and Vite.

## Current features

- Responsive workspace and searchable template gallery
- Editable canvas with text, shapes, images, layers, and backgrounds
- Undo/redo, copy/paste, rotation, flip, opacity, and shadow controls
- Multiple named projects with open, duplicate, delete, and autosave
- SVG, 2x PNG, and 2x JPG downloads named after the project
- PIXORA-branded, full-screen background across sign-in, dashboard, and editor layouts
- Supabase email/phone sign-in, phone-and-email OTP signup, password recovery, and private per-user project sync when configured
- Local browser saves remain available when Supabase is not configured

## Install PIXORA

The responsive website runs in modern browsers on desktop and mobile devices. After sign-in, browsers that support direct PWA installation show an **Install** prompt; it does not download an APK and is hidden when PIXORA is opened as an installed app.

## Android app

The Android wrapper uses Capacitor with package ID `com.pixora.creative`. Run `npm run build:android` to build the web assets and sync them into the Android project, then open the `android` folder in Android Studio to run or create a release. This prepares the app source but does not publish it; Play Store release requires a signed Android App Bundle and a Google Play developer account.

## Connect Supabase

1. Create a Supabase project and enable email and phone authentication. Configure an SMS provider and require phone confirmations.
2. Copy `.env.example` to `.env.local`; set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the Supabase project settings.
3. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor to create the projects table and row-level security policies.
4. Restart the Vite server. Add the same two public client settings to your production hosting provider before deployment.

For OTP verification, configure the Supabase SMS template to send `{{ .Code }}`. In the **Change Email** and **Reset Password** email templates, include `{{ .Token }}` so users can enter the OTP in the app. Signup verifies the phone first and then the email; password recovery accepts either verified contact method.

Only the Supabase publishable key belongs in frontend environment variables. Never put a service-role key or database password in `VITE_*` variables or client code.

## Roadmap

1. Move uploaded images to private Supabase Storage
2. Expand the template and asset library
3. PDF export
4. Free, Pro, and Team subscriptions
5. AI creation tools with usage limits
6. Collaboration and team workspaces
7. Analytics and customer support

## AI backend setup

Run [`supabase/schema.sql`](./supabase/schema.sql) in Supabase to create credit balances, AI jobs, usage history,
and moderation tables.

Deploy the `ai-create-job` Edge Function:

```bash
supabase functions deploy ai-create-job
```

Configure provider secrets only in Supabase Edge Function secrets, never in `VITE_*` variables:

```bash
supabase secrets set AI_TEXT_API_KEY=your_text_provider_key
supabase secrets set AI_TEXT_MODEL=gpt-4o-mini
supabase secrets set AI_IMAGE_API_KEY=your_image_provider_key
supabase secrets set AI_IMAGE_MODEL=gpt-image-1
```

For the default OpenAI-compatible text and image endpoints, the API keys above are sufficient. Add the
provider URL and key for any separately hosted model:

```bash
supabase secrets set AI_VIDEO_API_URL=https://your-video-provider.example/generate
supabase secrets set AI_VIDEO_API_KEY=your_video_provider_key
```

Then deploy the function and apply the database schema:

```bash
supabase functions deploy ai-create-job
```

The backend authenticates every request, performs prompt moderation and rate limiting, reserves credits
atomically, creates a generation job, calls the provider with server-side secrets, records usage, and
returns or reports the provider result. Video, voice, speech, 3D, background removal and image editing
providers can be connected through:

```text
AI_<TYPE>_API_URL
AI_<TYPE>_API_KEY
```

Supported `TYPE` values are `VIDEO`, `VOICE`, `SPEECH`, `IMAGE_EDIT`, `3D`, and provider-specific operations.
The editor uses real provider responses: generated images are inserted into the canvas as image layers,
and text/design-agent outputs become editable text and shape layers. AI generation requires an account,
the updated schema, a deployed Edge Function, and configured provider secrets; it reports setup errors
instead of substituting a fake result. Failed provider jobs refund reserved credits.

## Development

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run lint
npm run build
```

## Google Search indexing

The public PIXORA site is hosted at <https://b251654-stack.github.io/Smartshare/>. After deploying, add that URL as a URL-prefix property in Google Search Console, verify ownership using the HTML file Google provides, and submit `https://b251654-stack.github.io/Smartshare/sitemap.xml`. Google controls when and whether pages appear in search results.
