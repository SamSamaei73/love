const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = __dirname;
const dataDirectory = path.join(root, "data");
const dataFile = path.join(dataDirectory, "responses.json");
const port = Number(process.env.PORT) || 4173;
const adminKey = process.env.ADMIN_KEY || "love-admin";

function readResponses() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch {
    return [];
  }
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character]);
}

function adminPage(responses) {
  const total = responses.reduce((sum, response) => sum + response.count, 0);
  const rows = responses.slice().reverse().map((response) => `<tr><td>${escapeHtml(response.time)}</td><td>${response.count.toLocaleString()}</td><td>${escapeHtml(response.id)}</td></tr>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Love Admin</title><style>body{margin:0;padding:30px;background:#fff6e8;color:#332842;font:16px system-ui}main{max-width:800px;margin:auto}h1{font-size:2rem}.stat{padding:20px;border:2px solid #332842;border-radius:16px;background:#ffcf4a;font-size:1.4rem;font-weight:800}table{width:100%;margin-top:24px;border-collapse:collapse;background:white}th,td{padding:12px;border-bottom:1px solid #ddd;text-align:left}th{background:#ff6f91;color:white}</style></head><body><main><h1>Love Admin 💌</h1><div class="stat">Total loves received: ${total.toLocaleString()}<br>Messages: ${responses.length}</div><table><thead><tr><th>Time</th><th>Love count</th><th>Response ID</th></tr></thead><tbody>${rows || "<tr><td colspan=3>No responses yet.</td></tr>"}</tbody></table></main></body></html>`;
}

const server = http.createServer((request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === "POST" && requestUrl.pathname === "/api/loves") {
    let body = "";
    request.on("data", (chunk) => { body += chunk; if (body.length > 10000) request.destroy(); });
    request.on("end", () => {
      try {
        const count = Number(JSON.parse(body).count);
        if (!Number.isInteger(count) || count < 1 || count > 1000000) return sendJson(response, 400, { error: "Invalid love count" });
        fs.mkdirSync(dataDirectory, { recursive: true });
        const responses = readResponses();
        const saved = { id: crypto.randomUUID(), count, time: new Date().toISOString() };
        responses.push(saved);
        fs.writeFileSync(dataFile, JSON.stringify(responses, null, 2));
        return sendJson(response, 201, { ok: true, id: saved.id });
      } catch { return sendJson(response, 400, { error: "Invalid request" }); }
    });
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/admin") {
    if (requestUrl.searchParams.get("key") !== adminKey) return sendJson(response, 401, { error: "Use the admin key" });
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(adminPage(readResponses()));
    return;
  }

  const requestedPath = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
  const filePath = path.normalize(path.join(root, requestedPath));
  if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return sendJson(response, 404, { error: "Not found" });
  const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
  response.writeHead(200, { "Content-Type": `${types[path.extname(filePath)] || "application/octet-stream"}; charset=utf-8` });
  response.end(fs.readFileSync(filePath));
});

server.listen(port, () => console.log(`Love site running at http://localhost:${port}`));