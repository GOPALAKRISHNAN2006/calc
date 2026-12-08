const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = Number(process.env.PORT) || 3000;
const page = fs.readFileSync(path.join(__dirname, "index.html"));

const server = http.createServer((request, response) => {
  if (request.method !== "GET" || (request.url !== "/" && request.url !== "/favicon.ico")) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  if (request.url === "/favicon.ico") {
    response.writeHead(204);
    response.end();
    return;
  }

  response.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": page.length,
  });
  response.end(page);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Calculator is running at http://localhost:${port}`);
});
