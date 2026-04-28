const http = require("http");
const path = require("path");
const fs = require("fs/promises");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const INDEX_FILE = path.join(ROOT, "index.html");
const DATA_FILE = path.join(ROOT, "submissions.txt");

function send(res, statusCode, body, contentType = "text/plain; charset=utf-8") {
  res.writeHead(statusCode, {
    "Content-Type": contentType,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

function sendJson(res, statusCode, data) {
  send(res, statusCode, JSON.stringify(data), "application/json; charset=utf-8");
}

async function ensureDataFile() {
  await fs.writeFile(DATA_FILE, "", { flag: "a" });
}

function clean(value) {
  return String(value || "").trim();
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });

    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

async function readSubmissions() {
  await ensureDataFile();

  const text = await fs.readFile(DATA_FILE, "utf8");
  const entries = text
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return entries.reverse();
}

function validateSubmission(submission) {
  const requiredFields = ["fullName", "email", "topic", "priority", "message"];

  for (const field of requiredFields) {
    if (!clean(submission[field])) {
      return `${field} is required.`;
    }
  }

  return "";
}

async function saveSubmission(rawSubmission) {
  const submission = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    fullName: clean(rawSubmission.fullName),
    email: clean(rawSubmission.email),
    topic: clean(rawSubmission.topic),
    priority: clean(rawSubmission.priority),
    message: clean(rawSubmission.message),
    createdAt: new Date().toISOString()
  };

  const validationError = validateSubmission(submission);

  if (validationError) {
    const error = new Error(validationError);
    error.statusCode = 400;
    throw error;
  }

  await ensureDataFile();
  await fs.appendFile(DATA_FILE, `${JSON.stringify(submission)}\n`, "utf8");
  return submission;
}

async function handleApi(req, res, pathname) {
  if (pathname !== "/api/submissions") {
    sendJson(res, 404, { error: "API route not found." });
    return;
  }

  if (req.method === "GET") {
    sendJson(res, 200, await readSubmissions());
    return;
  }

  if (req.method === "POST") {
    const body = await readRequestBody(req);
    const rawSubmission = JSON.parse(body || "{}");
    const savedSubmission = await saveSubmission(rawSubmission);

    sendJson(res, 201, savedSubmission);
    return;
  }

  if (req.method === "DELETE") {
    await fs.writeFile(DATA_FILE, "", "utf8");
    sendJson(res, 200, { message: "All submissions cleared." });
    return;
  }

  sendJson(res, 405, { error: "Method not allowed." });
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "OPTIONS") {
    send(res, 204, "");
    return;
  }

  try {
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url.pathname);
      return;
    }

    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      const html = await fs.readFile(INDEX_FILE, "utf8");
      send(res, 200, html, "text/html; charset=utf-8");
      return;
    }

    if (req.method === "GET" && url.pathname === "/submissions.txt") {
      await ensureDataFile();
      const text = await fs.readFile(DATA_FILE, "utf8");
      send(res, 200, text);
      return;
    }

    send(res, 404, "Not found");
  } catch (error) {
    const statusCode = error.statusCode || 500;
    sendJson(res, statusCode, { error: error.message || "Server error." });
  }
}

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Submissions will be saved in ${DATA_FILE}`);
});
