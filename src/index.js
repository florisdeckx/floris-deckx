// Worker: serveert alleen /api/klik; alle andere paden komen uit ./public (statische site).
const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/klik") {
      return json({ fout: "Niet gevonden" }, 404);
    }

    try {
      if (request.method === "GET") {
        const rij = await env.DB.prepare("SELECT aantal FROM teller WHERE id = 1").first();
        return json({ aantal: rij ? rij.aantal : 0 });
      }

      if (request.method === "POST") {
        // Atomair ophogen, zodat gelijktijdige klikken niet verloren gaan.
        const rij = await env.DB.prepare(
          "UPDATE teller SET aantal = aantal + 1 WHERE id = 1 RETURNING aantal"
        ).first();
        return json({ aantal: rij ? rij.aantal : 0 });
      }

      return json({ fout: "Methode niet toegestaan" }, 405);
    } catch (e) {
      return json({ fout: "Databasefout" }, 500);
    }
  },
};
