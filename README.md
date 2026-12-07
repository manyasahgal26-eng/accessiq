# AccessIQ — Team 19

AccessIQ is a campus services block walkthrough prototype. It demonstrates photo review, evidence tracking, route impact, repair option comparison, and an auditor hand-off in plain language.

## Live prototype

https://accessiq-team19.vercel.app/

## Demonstration modes

- **Built-in examples:** Entrance and doors, ramps and pathways, washrooms, and service counters. These are real public photos from the locations listed in [PHOTO_CREDITS.md](assets/photos/PHOTO_CREDITS.md). They are not photos of our campus. Selecting an example shows prepared demonstration notes and does not call an AI service.
- **Your own photo:** Select a campus area, upload a JPG, PNG, or WebP image, and choose **Review my photo**. The browser resizes it and sends it to the server-side /api/analyze function, which forwards it to the configured AI review service. Use only photos you have permission to share; avoid identifiable people and private details.
- **AccessVerify:** Example evidence IDs and statuses; users can request a missing photo or measurement.
- **AccessChain:** A fictional route graph shows possible destinations beyond a barrier and an illustrative reachability count.
- **AccessBudget:** A spending slider and repair choices calculate a transparent example total and possible route gain. This is simple demo arithmetic, not a running solver or cost estimate.
- **Auditor summary:** Print or save the next evidence requests, route check, and repair discussion items.

All displayed campus locations, evidence statuses, route impacts, costs, and potential gains are fictional examples for explaining the proposal. They are not verified findings or measurements. The prototype does not implement route optimization, evidence prioritization logic, or a complete standards checker. A person must verify all observations in the field.

The user interface does not name the AI provider. The current server implementation uses the GEMINI_API_KEY environment variable. Keep that key in the Vercel project settings, not in the browser or repository. Service quota and availability can vary. The built-in examples provide a reliable walkthrough when AI review is unavailable.

## Deploy on Vercel

1. Import this GitHub repository into Vercel, or deploy the folder with the Vercel CLI.
2. In Vercel project settings, add GEMINI_API_KEY for Production (and Preview if needed).
3. Redeploy after adding or changing the environment variable.

Do not commit API keys or .env files.

## Scope and limitations

An AI observation is a prompt for a human review. A picture cannot reliably establish exact dimensions, gradients, door force, route continuity, or legal compliance. Verify the site in person with an accessibility auditor and people with disabilities before making repair or compliance decisions. See [PHOTO_CREDITS.md](assets/photos/PHOTO_CREDITS.md) for image source and license information.

Team 19 · Applications of AI · BAI505C · Prof. Manoj H M
