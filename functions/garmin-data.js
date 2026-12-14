export default {
  async fetch(request, env, ctx) {
    const auth = request.headers.get("Authorization") || "";
    const token = auth.replace("Bearer ", "");
    if (!token) {
      return new Response(
        JSON.stringify({ error: "Token mancante" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const url = new URL(request.url);
    const path = url.searchParams.get("path");
    const date = url.searchParams.get("date") || new Date().toISOString().slice(0, 10);

    if (!path) {
      return new Response(
        JSON.stringify({ error: "Parametro 'path' mancante" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const baseUrl = "https://personal.connectapi.garmin.com";
    const endpoints = {
      sleep: baseUrl + "/sleep-service/sleep/dailySleep?calendarDate=" + date,
      hrv: baseUrl + "/hrv-service/hrv/" + date,
      activities: baseUrl + "/activitylist-service/activities/search/activities?limit=30"
    };

    const endpoint = endpoints[path];
    if (!endpoint) {
      return new Response(
        JSON.stringify({ error: "Path non supportato" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    try {
      const resp = await fetch(endpoint, {
        headers: { Authorization: "Bearer " + token, Accept: "application/json" }
      });
      const body = await resp.text();
      return new Response(body, {
        status: resp.status,
        headers: { "Content-Type": "application/json" }
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: err.message }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }
};