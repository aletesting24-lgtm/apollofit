export function onRequest() {
  return Response.json({ error: "La sincronizzazione Garmin viene eseguita sul server Supabase." }, {
    status: 410,
    headers: { "Cache-Control": "no-store" },
  });
}
