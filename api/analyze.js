const MAX_IMAGE_CHARS = 3_000_000;
const AREAS = {
  entrance: "Entrance and doors. Describe visible thresholds, door openings, approach paths, or door hardware. Ask for a measurement or route check when needed.",
  route: "Ramps and pathways. Describe visible slopes, handrails, surfaces, landings, or obstructions. Never estimate slope or dimensions from pixels.",
  washroom: "Washrooms. Describe visible access signs, doorways, fixtures, or approach space. Do not infer that the room is usable from a sign alone.",
  counter: "Service counters. Describe visible counter heights or approach areas. Never infer knee clearance or usable dimensions from the image.",
};
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST to review a photo." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: "AI review is not available right now. Try one of the built-in example scenes.",
    });
  }

  const { image, area = "entrance" } = req.body ?? {};

  if (
    typeof image !== "string" ||
    image.length > MAX_IMAGE_CHARS ||
    !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
  ) {
    return res.status(400).json({ error: "Choose a JPG, PNG or WebP image under 2 MB." });
  }
  if (typeof area !== "string" || !Object.hasOwn(AREAS, area)) {
    return res.status(400).json({ error: "Choose one of the listed campus areas." });
  }

  const instructions = [
    "Review this photo for a human accessibility walkthrough.",
    "The selected campus area is: " + AREAS[area],
    "Return exactly two short plain-language fields: observation and next_step.",
    "Observation: describe only one relevant detail that is clearly visible, or say the view is unclear.",
    "Next_step: give one useful on-site measurement or photo angle for a human auditor.",
    "Do not claim that the place passes accessibility standards or is safe.",
    "Do not guess measurements, infer compliance, or assume that a feature is usable from a sign alone."
  ].join(" ");

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": process.env.GEMINI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: instructions,
            }],
          },
          contents: [{
            role: "user",
            parts: [
              { text: instructions },
              { inlineData: { mimeType: image.match(/^data:(image\/[^;]+);/)[1], data: image.split(",")[1] } },
            ],
          }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 450,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                observation: { type: "STRING" },
                next_step: { type: "STRING" },
              },
              required: ["observation", "next_step"],
            },
          },
        }),
      },
    );
    const payload = await response.json();
    if (!response.ok) {
      const status = response.status === 429 ? 503 : 502;
      return res.status(status).json({
        error: response.status === 429
          ? "AI review is temporarily unavailable. You can still demonstrate one of the built-in example scenes."
          : "AI review could not be completed. Try a built-in example scene or try again later.",
      });
    }

    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("");
    if (!text) return res.status(502).json({ error: "No review was returned. Try a built-in example scene." });

    const result = JSON.parse(text);
    return res.status(200).json(result);
  } catch {
    return res.status(502).json({ error: "Could not reach the AI review service. Try a built-in example scene." });
  }
}
