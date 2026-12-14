exports.handler = async () => {
  const personalKey = process.env.GARMIN_PERSONAL_API_KEY;
  if (!personalKey) {
    return { statusCode: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Chiave Garmin non configurata" }) };
  }
  try {
    const resp = await fetch("https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token", {
      method: "POST",
      headers: { "Authorization": "ApiKey " + personalKey, "Accept": "*/*" }
    });
    const responseText = await resp.text();
    if (!resp.ok) {
      return { statusCode: resp.status, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: responseText || "Scambio token fallito", status: resp.status }) };
    }
    let accessToken = null;
    let expiresIn = 86400;
    try {
      const data = JSON.parse(responseText);
      accessToken = data.access_token || data.token;
      expiresIn = data.expires_in || 86400;
    } catch (e) {
      const trimmed = responseText.trim();
      if (trimmed.startsWith("eyJ") && trimmed.split(".").length === 3) accessToken = trimmed;
    }
    if (!accessToken) {
      return { statusCode: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Nessun token", preview: responseText.substring(0, 300) }) };
    }
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ access_token: accessToken, expires_in: expiresIn }) };
  } catch (err) {
    return { statusCode: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: err.message }) };
  }
};