# AccessIQ — Team 19

AccessIQ is a campus walkthrough prototype for collecting a first visual observation and choosing a useful on-site accessibility check.

## Live prototype

https://accessiq-team19.vercel.app/

## Demonstration modes

- **Built-in examples:** Entrance and doors, ramps and pathways, washrooms, and service counters. These are original illustrative scenes with prepared sample observations. Selecting an example does not call an AI service or send an image.
- **Your own photo:** Select a campus area, upload a JPG, PNG, or WebP image, and choose **Review my photo**. The browser resizes it and sends it to the server-side /api/analyze function, which forwards it to the configured AI review service. Use only photos you have permission to share; avoid identifiable people and private details.

The user interface does not name the AI provider. The current server implementation uses the GEMINI_API_KEY environment variable. Keep that key in the Vercel project settings, not in the browser or repository. Service quota and availability can vary. The built-in examples provide a reliable walkthrough when AI review is unavailable.

## Deploy on Vercel

1. Import this GitHub repository into Vercel, or deploy the folder with the Vercel CLI.
2. In Vercel project settings, add GEMINI_API_KEY for Production (and Preview if needed).
3. Redeploy after adding or changing the environment variable.

Do not commit API keys or .env files.

## Scope and limitations

An AI observation is a prompt for a human review. A picture cannot reliably establish exact dimensions, gradients, door force, route continuity, or legal compliance. Verify the site in person with an accessibility auditor and people with disabilities before making repair or compliance decisions.

Team 19 · Applications of AI · BAI505C · Prof. Manoj H M
