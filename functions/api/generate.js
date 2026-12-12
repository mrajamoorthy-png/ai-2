export async function onRequestPost({ request, env }) {
  const json = (data, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (!env.AI || !env.DB) return json({ error: "சேவை இன்னும் அமைக்கப்படவில்லை. Cloudflare AI மற்றும் D1 இணைப்புகளை அமைக்கவும்." }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: "சரியான JSON கோரிக்கை தேவை." }, 400); }
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > 1000) return json({ error: "பட விளக்கம் 1 முதல் 1000 எழுத்துகள் வரை இருக்க வேண்டும்." }, 400);

  // Turnstile is enforced when a secret is configured.
  if (env.TURNSTILE_SECRET) {
    const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
    if (!token) return json({ error: "பாதுகாப்புச் சரிபார்ப்பு தேவை." }, 403);
    const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token })
    });
    const verdict = await verify.json();
    if (!verdict.success) return json({ error: "பாதுகாப்புச் சரிபார்ப்பு தோல்வியடைந்தது." }, 403);
  }

  const day = new Date().toISOString().slice(0, 10);
  let reservation;
  try {
    reservation = await env.DB.prepare(
      "INSERT INTO daily_usage (day, count) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET count = count + 1 WHERE count < 100 RETURNING count"
    ).bind(day).first();
  } catch {
    return json({ error: "பட வரம்பு தரவுத்தளத்தை அமைக்க வேண்டும்." }, 503);
  }
  if (!reservation) return json({ error: "இன்றைய மொத்தம் 100 படங்கள் என்ற வரம்பு முடிந்துவிட்டது. நாளை மீண்டும் முயற்சிக்கவும்." }, 429);

  try {
    const result = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
      prompt,
      steps: 4
    });
    if (!result?.image) throw new Error("No image returned");
    return json({ image: result.image, remaining: Math.max(0, 100 - reservation.count) });
  } catch {
    // The reservation is intentionally not refunded: this prevents repeated failed calls
    // from bypassing the daily cap.
    return json({ error: "படம் உருவாக்க முடியவில்லை. சேவை வரம்பு அல்லது அமைப்பைச் சரிபார்க்கவும்." }, 502);
  }
}
