// Optional Vercel function. Keep credentials in server environment variables only.
let start = 0,
  count = 0;
module.exports = async function tutor(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (Number(req.headers["content-length"]) > 4096) return res.status(413).json({ available: false });
  const fail = (status) => res.status(status).json({ available: false });
  if (req.method !== "POST") return fail(405);
  if (
    (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin") ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return fail(403);
  const { question, subject, language } = req.body || {};
  if (
    typeof question !== "string" ||
    !question.trim() ||
    question.length > 500 ||
    ![
      "Electricity & Ohm’s law",
      "Programming in C",
      "Probability basics",
      "Waves & sound",
      "Fractions & percentages",
      "Motion & speed",
      "Matrices",
      "Binary numbers",
    ].includes(subject) ||
    ![0, 1, 2].includes(language)
  )
    return fail(400);
  if (req.headers.origin && req.headers.origin !== "https://" + req.headers.host) return fail(403);
  const key = process.env.GEMINI_API_KEY,
    model = process.env.GEMINI_MODEL;
  if (!key || !model || !/^[a-zA-Z0-9._-]+$/.test(model)) return fail(503);
  if (Date.now() - start >= 60000) {
    start = Date.now();
    count = 0;
  }
  if (++count > 15) return fail(429);
  try {
    const result = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
      {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10500),
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  "Tutor a student in school mathematics, physics or introductory C. Respond in " +
                  ["English", "Marathi", "Hindi"][language] +
                  ". Give simple checked steps with units and one example. Use plain text under 130 words. Keep technical terms in English too. Redirect unrelated questions to study.",
              },
            ],
          },
          contents: [{ role: "user", parts: [{ text: subject + "\n" + question }] }],
          generationConfig: { maxOutputTokens: 1200 },
        }),
      },
    );
    if (!result.ok) return fail(502);
    const data = await result.json();
    const answer = data.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought)
      .map((p) => p.text)
      .join("")
      .trim();
    return answer ? res.status(200).json({ answer }) : fail(502);
  } catch {
    return fail(502);
  }
};
