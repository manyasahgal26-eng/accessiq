const MAX_IMAGE_CHARS = 3_000_000;
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST to review a photo." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: "Photo analysis is not connected yet. Add the GEMINI_API_KEY setting in Vercel.",
    });
  }

  const { image } = req.body ?? {};

  if (
    typeof image !== "string" ||
    image.length > MAX_IMAGE_CHARS ||
    !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
  ) {
    return res.status(400).json({ error: "Choose a JPG, PNG or WebP image under 2 MB." });
  }

  const instructions = [
    "Look at the public-building entrance or route in this photo.",
    "Return exactly two short plain-language fields: observation and next_step.",
    "Observation: describe one relevant detail that is visibly present, or say the area is unclear.",
    "Next_step: give one useful photo angle or on-site measurement for a human auditor.",
    "Do not claim that the place passes accessibility standards or is safe.",
    "Do not guess measurements from the image."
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
          ? "The free AI quota is busy or has been reached. Try again later."
          : "The free AI photo review could not be completed. Try another photo.",
      });
    }

    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("");
    if (!text) return res.status(502).json({ error: "The AI returned no review. Try again." });

    const result = JSON.parse(text);
    return res.status(200).json(result);
  } catch {
    return res.status(502).json({ error: "Could not reach the AI service. Try again." });
  }
}
