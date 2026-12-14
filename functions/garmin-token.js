export default {
  async fetch(request, env, ctx) {
    const personalKey = env.GARMIN_PERSONAL_API_KEY;
    if (!personalKey) {
      return new Response(
        JSON.stringify({ error: "Chiave Garmin non configurata" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    try {
      const resp = await fetch(
        "https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token",
        {
          method: "POST",
          headers: {
            "Authorization": "ApiKey " + personalKey,
            "Accept": "*/*"
          }
        }
      );

      const responseText = await resp.text();

      if (!resp.ok) {
        return new Response(
          JSON.stringify({ error: responseText || "Scambio token fallito", status: resp.status }),
          { status: resp.status, headers: { "Content-Type": "application/json" } }
        );
      }

      let accessToken = null;
      let expiresIn = 86400;

      try {
        const data = JSON.parse(responseText);
        accessToken = data.access_token || data.token;
        expiresIn = data.expires_in || 86400;
      } catch (e) {
        const trimmed = responseText.trim();
        if (trimmed.startsWith("eyJ") && trimmed.split(".").length === 3) {
          accessToken = trimmed;
        }
      }

      if (!accessToken) {
        return new Response(
          JSON.stringify({ error: "Nessun token", preview: responseText.substring(0, 300) }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ access_token: accessToken, expires_in: expiresIn }),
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