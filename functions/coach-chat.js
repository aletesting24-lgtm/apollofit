export default {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "POST only" }),
        { status: 405, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Coach AI non configurato. Aggiungi ANTHROPIC_API_KEY su Cloudflare (Settings -> Environment variables)." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    try {
      const body = await request.json();
      const question = body.question || "";
      const context = body.context || {};

      if (!question) {
        return new Response(
          JSON.stringify({ error: "Domanda mancante" }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const systemPrompt = `Sei un preparatore atletico esperto in S&C, ipertrofia, snowboard e trail running.
Rispondi in italiano, diretto e pratico, max 180 parole. Zero frasi motivazionali vuote.
Se i dati sono insufficienti, dillo esplicitamente invece di inventare.
Usa i dati dell'atleta forniti per dare consigli specifici:
${JSON.stringify(context, null, 2)}
Se la domanda è fuori dal contesto (sport, allenamento, recupero, nutrizione sportiva), declina educatamente.`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "claude-3-5-haiku-20241022",
          max_tokens: 600,
          system: systemPrompt,
          messages: [{ role: "user", content: question }]
        })
      });

      const data = await response.json();

      if (!response.ok) {
        return new Response(
          JSON.stringify({ error: (data.error && data.error.message) || "API error" }),
          { status: response.status, headers: { "Content-Type": "application/json" } }
        );
      }

      const answer = (data.content && data.content[0] && data.content[0].text) || "Risposta vuota";
      return new Response(
        JSON.stringify({ answer: answer }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    } catch (err) {
      return new Response(
        JSON.stringify({ error: err.message }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }
};