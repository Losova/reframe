# Ghostframe

Ghostframe is a review app built for how animation notes actually work. Animators upload an MP4, tag it with a pipeline stage and frame rate, and share a review link. Clients leave notes pinned to exact frames, and the animator can translate vague feedback into animation language and export a clean PDF report.

## Stack

- React + Vite in `client/`
- Express in `server/`
- Local desktop storage for zero-config downloads
- Optional Supabase Storage/Postgres for hosted cloud mode
- Fabric.js for the annotation overlay
- Tailwind CSS for the dark review UI
- OpenAI GPT-4o for AI note translation
- Stripe Checkout for the `$18/month` Studio subscription
- jsPDF for client-side report export

## Environment For Hosted Mode

The desktop download does not require environment variables. For the hosted
web app or production cloud mode, copy `.env.example` to `.env` and fill in:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `OPENAI_API_KEY`
- `APP_BASE_URL`
- `MONTHLY_PRICE_USD`
- `STRIPE_SECRET_KEY`
- `STRIPE_PRICE_ID`
- `STRIPE_WEBHOOK_SECRET`

OpenAI calls are server-side only. Do not expose an OpenAI key with a `VITE_` prefix.

Create a recurring Stripe Price for `$18/month`, then set `STRIPE_PRICE_ID` to
that Price ID. The app uses Stripe Checkout Sessions in subscription mode.

The client no longer needs the Supabase browser SDK for playback. The server resolves and returns the public video URL directly.

## Database Setup For Hosted Mode

Run these SQL files in the Supabase SQL editor:

1. [supabase/translate_projects.sql](supabase/translate_projects.sql)
2. [supabase/video_annotations.sql](supabase/video_annotations.sql)
3. [supabase/timestamped_notes.sql](supabase/timestamped_notes.sql)
4. [supabase/saas_foundation.sql](supabase/saas_foundation.sql)
5. [supabase/animation_review.sql](supabase/animation_review.sql)

The SaaS foundation adds workspace, client, subscription, project version,
approval status, invite, task, and activity tables. Run it before using the new
client portal metadata fields in production.

## Development

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm run dev
```

- Client: `http://localhost:5173`
- API: `http://localhost:3001`

## Animation focused features

- **Frame accurate review.** Set the frame rate at upload. The player shows a frame counter, steps one frame at a time with the arrow keys (Shift steps ten), and slows playback to 0.5x or 0.25x. Notes are labeled with their frame number.
- **Pipeline stages.** Each project is tagged storyboard, animatic, blocking, spline, polish, lighting, or render. Clients see what is and is not under review at that stage, so polish notes stop arriving at blocking.
- **Stage aware Translate.** Client notes are rewritten as animation direction (timing, spacing, easing, anticipation, overlap, arcs) and flag notes that belong to a later stage.

Frame numbers start at 0 and are derived from the project frame rate, so files with a variable frame rate can drift. Export constant frame rate video for review.

## Features

- Upload an MP4 and create a named project with a shareable review URL
- Generate a separate animator owner workspace URL for report export, AI translation, and annotation cleanup
- Start a `$18/month` Studio subscription through Stripe Checkout
- Store client names, client emails, brand names, accent colors, review deadlines, approval statuses, and version labels
- Mark reviews as changes requested, approved, or final delivered
- Load a clean viewer page with Supabase-backed playback
- Draw pen, circle, and arrow annotations while the video is paused
- Save timestamped notes while paused or playing
- Translate each note through an owner-only server-side OpenAI route and store the JSON response in `ai_translation`
- Export a PDF report from the upload view with notes, AI summaries/actions, and annotation timestamps

## Testing

Run the full test suite:

```bash
npm test
```

Build the client:

```bash
npm run build
```

## Desktop App Builds

Ghostframe can also run as an Electron desktop app. The desktop app starts the
local Express server, opens the React review UI in a native window, and stores
videos, projects, notes, annotations, and reports in the user's app data folder.
No Supabase URL, Supabase key, or OpenAI key is required for the downloadable
demo. If no OpenAI key is present, Ghostframe uses a local creative-direction
fallback for the Translate button.

Run the desktop app locally:

```bash
npm run desktop
```

Build installers on your machine:

```bash
npm run dist:mac
npm run dist:win
npm run dist:linux
```

The packaged desktop app creates an optional `.env` file the first time it
opens, but it defaults to `STORAGE_MODE=local` and `AI_FALLBACK_ENABLED=true`.
Only edit that file if you want to connect a personal cloud Supabase/OpenAI
setup later. Do not hard-code production secret keys into the app source or
commit a real `.env` file to GitHub.

GitHub Actions will also build desktop artifacts whenever `main` is pushed. The
workflow is in `.github/workflows/desktop-build.yml`, and completed desktop
downloads appear under the workflow run's artifacts. For Windows, download
`ghostframe-windows`, extract it, and run `Ghostframe.exe`.

## Render Demo Deployment

This repo includes `render.yaml` for deploying the whole app as one Render Web
Service on the free plan. The build step creates the React app in `client/dist`,
then the Express server serves that frontend and the API from the same URL.

1. Push this repo to GitHub.
2. In Render, choose **New +** -> **Blueprint**.
3. Connect the GitHub repo and let Render detect `render.yaml`.
4. Fill in the required environment variables when Render asks:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `OPENAI_API_KEY`
- `APP_BASE_URL`

Set `APP_BASE_URL` to the final Render URL, for example:

```bash
https://reframe-demo.onrender.com
```

Render settings if you create the service manually instead of using Blueprint:

```bash
Build Command: npm install && npm run build
Start Command: npm run start
Health Check Path: /api/config
```

Render free web services are good for demos, but they can have free-tier
limitations such as slower cold starts.
