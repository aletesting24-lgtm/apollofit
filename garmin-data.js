exports.handler = async (event) => {
  const auth = event.headers.authorization || "";
  const token = auth.replace("Bearer ", "");
  if (!token) return { statusCode: 401, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Token mancante" }) };

  const path = event.queryStringParameters && event.queryStringParameters.path;
  const date = (event.queryStringParameters && event.queryStringParameters.date) || new Date().toISOString().slice(0, 10);
  if (!path) return { statusCode: 400, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Parametro 'path' mancante" }) };

  const baseUrl = "https://personal.connectapi.garmin.com";
  const endpoints = {
    sleep: baseUrl + "/sleep-service/sleep/dailySleep?calendarDate=" + date,
    hrv: baseUrl + "/hrv-service/hrv/" + date,
    activities: baseUrl + "/activitylist-service/activities/search/activities?limit=30"
  };
  const url = endpoints[path];
  if (!url) return { statusCode: 400, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Path non supportato" }) };

  try {
    const resp = await fetch(url, { headers: { Authorization: "Bearer " + token, Accept: "application/json" } });
    const body = await resp.text();
    return { statusCode: resp.status, body: body, headers: { "Content-Type": "application/json" } };
  } catch (err) {
    return { statusCode: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: err.message }) };
  }
};