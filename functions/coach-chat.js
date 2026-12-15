function reply(payload, status = 200) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });
}

export async function onRequestPost({ request, env }) {
  const token = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply({ error: "Accedi ad ApolloFit." }, 401);
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.APOLLOFIT_OWNER_ID || !env.ANTHROPIC_API_KEY) {
    return reply({ error: "Coach AI da configurare." }, 503);
  }
  try {
    const userResponse = await fetch(new URL("/auth/v1/user", env.SUPABASE_URL), {
      headers: { Authorization: "Bearer " + token, apikey: env.SUPABASE_PUBLISHABLE_KEY },
      signal: AbortSignal.timeout(6000),
    });
    if (!userResponse.ok) return reply({ error: "Accedi di nuovo ad ApolloFit." }, 401);
    const user = await userResponse.json();
    if (user.id !== env.APOLLOFIT_OWNER_ID) return reply({ error: "Account non autorizzato." }, 403);
    const body = await request.text();
    if (body.length > 8000) return reply({ error: "Messaggio troppo lungo." }, 413);
    let data;
    try { data = JSON.parse(body); } catch { return reply({ error: "Richiesta non valida." }, 400); }
    const question = typeof data?.question === "string" ? data.question.trim() : "";
    if (!question || question.length > 2000) return reply({ error: "Scrivi una domanda di massimo 2.000 caratteri." }, 400);
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: env.ANTHROPIC_MODEL || "claude-haiku-5-5",
        max_tokens: 500,
        system: "Rispondi brevemente in italiano su tecnica e organizzazione dell’allenamento. Evita diagnosi e prescrizioni mediche. Chiedi i dati mancanti quando necessari.",
        messages: [{ role: "user", content: question }],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return reply({ error: "Coach AI momentaneamente non disponibile." }, 502);
    const result = await response.json();
    const answer = result.content?.find((part) => part.type === "text")?.text;
    return answer ? reply({ answer }) : reply({ error: "Il Coach ha restituito una risposta vuota." }, 502);
  } catch {
    return reply({ error: "Coach AI momentaneamente non disponibile." }, 502);
  }
}
