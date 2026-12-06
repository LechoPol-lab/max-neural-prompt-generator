import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { translateRussian } from "./translator.mjs";

const port = Number(process.env.PORT ?? 4173);
const host = process.env.PORT ? "0.0.0.0" : "127.0.0.1";
const origin = new URL(process.env.RENDER_EXTERNAL_URL ?? `http://127.0.0.1:${port}`).origin;
const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/presets.js", ["presets.js", "text/javascript"]],
  ["/generator.js", ["generator.js", "text/javascript"]],
  ["/app.js", ["app.js", "text/javascript"]],
]);

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

createServer(async (request, response) => {
  const asset = assets.get(request.url);
  if (request.method === "GET" && asset) {
    const [file, type] = asset;
    try {
      const content = await readFile(new URL(file, import.meta.url));
      response.writeHead(200, { "Content-Type": `${type}; charset=utf-8` });
      response.end(content);
    } catch {
      response.writeHead(500).end();
    }
    return;
  }
  if (request.method !== "POST" || request.url !== "/translate") {
    response.writeHead(404).end();
    return;
  }
  if (request.headers.origin !== origin || request.headers["content-type"] !== "application/json") {
    response.writeHead(403).end();
    return;
  }

  try {
    let body = "";
    request.setEncoding("utf8");
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 3000) {
        sendJson(response, 413, { error: "Слишком длинная идея." });
        return;
      }
    }
    const { idea } = JSON.parse(body);
    if (typeof idea !== "string" || idea.length > 400 || !/\p{Script=Cyrillic}/u.test(idea)) {
      sendJson(response, 400, { error: "Введите идею на русском языке." });
      return;
    }
    const translation = await translateRussian(idea);
    sendJson(response, 200, { translation });
  } catch (error) {
    if (error instanceof SyntaxError) {
      sendJson(response, 400, { error: "Не удалось прочитать идею." });
      return;
    }
    console.error(error.message);
    sendJson(response, 503, { error: "Локальный перевод недоступен. Проверьте установку модели и повторите попытку." });
  }
}).listen(port, host, () => console.log(origin));
