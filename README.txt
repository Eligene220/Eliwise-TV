# Elimind TV — Supabase-connected package

This package keeps the existing dark-blue, YouTube-inspired Elimind TV interface and connects core community features to the Supabase project.

## Included
- Supabase email/password sign-up, login and logout
- Public video list backed by the Supabase database
- Video uploads to the `elimind-videos` Storage bucket
- Comments, likes, subscriptions, playlists and watch history for registered users
- Row Level Security policies on the public tables and Storage bucket
- Existing sample videos remain visible as demo content

## Run
1. Keep `index.html`, `style.css` and `app.js` together in one folder.
2. Publish the folder using your static website host, or run it with a local web server.
3. Open the site using its HTTPS web address.
4. Register a test account and try uploading a short MP4/WebM video.

## Supabase connection
The website is configured with the Elimind-TV project URL and its **publishable** API key. Publishable keys are designed for browser use. No service-role or secret key is included in this package.

The database tables, row-level security policies and public video bucket were created in the connected Supabase project. The website uses Supabase Auth and the Supabase JavaScript v2 CDN.

## Important notes
- Supabase Auth may require email confirmation. If sign-up says to check your email, confirm the message before logging in.
- Video uploads are limited to 500 MB per file by the Storage bucket setting. Large-scale video hosting may later need transcoding and a dedicated video CDN.
- Demo sample videos are examples and are not uploaded into your Supabase account.
- This package does not publish itself. Upload these files to your hosting provider to update the live website.
