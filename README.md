# AccessIQ — Team 19

A simple photo check for campus entrances, ramps, and pathways. Upload one photo to get a plain-language observation and one suggested on-site check.

## Live prototype

https://accessiq-team19.vercel.app/

## How it works

1. The browser resizes the selected photo and sends it to `/api/analyze`.
2. The Vercel serverless function sends the image to Google Gemini 3.5 Flash-Lite.
3. The result contains one visible observation and one next step for a human auditor.

The photo is sent to Google Gemini. Free-tier quota can run out, and Google may use free-tier photos to improve its products. The prototype warns users about this before upload. Never upload identifiable or private images.

## Deploy on Vercel

1. Import this GitHub repository into Vercel, or deploy the folder with the Vercel CLI.
2. In Vercel project settings, add `GEMINI_API_KEY` as an Environment Variable for Production (and Preview if needed).
3. Redeploy after adding or changing the variable.

Do not put the API key in this repository, frontend code, or a committed `.env` file. `.gitignore` excludes local environment files and Vercel project metadata.

## Team

Team 19 · Applications of AI · BAI505C · Prof. Manoj H M

## Limitations

This is preliminary visual guidance, not an accessibility audit or compliance decision. A photo cannot establish exact dimensions. A human auditor must verify the route and measurements on site.
