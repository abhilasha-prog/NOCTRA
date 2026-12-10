# NOCTRA

A dark, editorial party-playlist experience built with React + Vite.

## Run locally

```bash
npm install
cp .env.example .env
# Add your Spotify Client ID to .env
npm run dev
```

## Spotify setup (personal use)

1. Create a Spotify app at https://developer.spotify.com/dashboard.
2. Copy its Client ID. Do not put a Client Secret in this browser app.
3. In the Spotify app settings, add this exact Redirect URI:
   `https://noctra-taupe.vercel.app/`
4. In Vercel → Project → Settings → Environment Variables, add:
   - Name: `VITE_SPOTIFY_CLIENT_ID`
   - Value: your Spotify Client ID
   - Environments: Production, Preview, Development as needed
5. Redeploy Vercel.
6. Open NOCTRA and click **CONNECT SPOTIFY**.

The integration uses Spotify Authorization Code with PKCE and the Spotify Web Playback SDK. Spotify Premium is required for in-browser playback. In Development Mode, only users allowed by the Spotify app's current dashboard settings can authorize.

## Features

- Responsive NOCTRA landing page and party mood selector
- Genre selection and playlist concept
- Spotify sign-in using PKCE (no client secret in frontend)
- Spotify Web Playback SDK player device
- Search Spotify's catalogue and start playback from NOCTRA controls

## Important

This is a personal-use integration. Spotify authorization and playback are subject to Spotify's current developer terms, account eligibility, Premium requirement and app-mode restrictions. Do not use this setup as a commercial streaming service. Spotify content remains Spotify content; NOCTRA does not download or host Spotify audio.
