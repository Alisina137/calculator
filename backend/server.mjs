import http from "node:http";
import { readFile } from "node:fs/promises";
import { createRateService } from "./currency-rates.mjs";
const getRates = createRateService();

const PORT = Number(process.env.PORT || 10000);
const HOST = "0.0.0.0";
const SERVICE_NAME = "calculator-api";

const privacyUrl = new URL("../docs/privacy-policy.html", import.meta.url);

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function sendHtml(res, statusCode, body) {
  res.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "public, max-age=300",
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  if (req.method === "GET" && url.pathname === "/health") {
    return sendJson(res, 200, {
      status: "ok",
      service: SERVICE_NAME,
      version: "1.0.0",
    });
  }

  if (req.method === "GET" && url.pathname === "/api/version") {
    return sendJson(res, 200, {
      service: SERVICE_NAME,
      appVersion: "1.0.0",
      commit: process.env.RENDER_GIT_COMMIT || null,
    });
  }

  if (req.method === "GET" && url.pathname === "/api/rates") {
    try { const rates = await getRates(); return rates ? sendJson(res, 200, rates) : sendJson(res, 503, { error: "Rates temporarily unavailable" }); }
    catch { return sendJson(res, 503, { error: "Rates temporarily unavailable" }); }
  }

  if (req.method === "GET" && url.pathname === "/privacy") {
    try {
      const html = await readFile(privacyUrl, "utf8");
      return sendHtml(res, 200, html);
    } catch {
      return sendJson(res, 500, { error: "Privacy policy unavailable" });
    }
  }

  if (req.method === "GET" && url.pathname === "/") {
    return sendJson(res, 200, {
      service: SERVICE_NAME,
      status: "online",
      endpoints: ["/health", "/api/version", "/privacy", "/api/rates"],
    });
  }

  return sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`${SERVICE_NAME} listening on ${HOST}:${PORT}`);
});
