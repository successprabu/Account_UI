/*
 * Static file server for the built React app on Azure App Service (Linux, Node).
 * Azure runs this file automatically when it sits in /home/site/wwwroot.
 *
 * - Brotli / gzip compression for text assets (compressed once, then cached in memory)
 * - Long-term caching for hashed files in /static, no caching for index.html
 * - Single-page-app fallback: unknown routes return index.html
 * - SEO: index.html is sent with the page's own title, description, canonical link, share card (Open Graph)
 *   and structured data, taken from seo-pages.json, so Google and WhatsApp/Facebook previews see them
 *   without running JavaScript. Private moi/live/invite/receipt/pay links get noindex.
 * - No dependencies: only Node built-ins
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = __dirname;
const PORT = process.env.PORT || 8080;
const INDEX = path.join(ROOT, "index.html");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".mp4": "video/mp4",
};
const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".map", ".txt", ".xml", ".svg", ".ttf", ".eot", ".ico"]);
const HIDDEN = new Set(["server.js", ".htaccess", "seo-head.js"]);

const cache = new Map(); // key: file|encoding|mtime -> Buffer

/* ------------------------------------------------------------------ SEO head for index.html */

// Shared with scripts/seo-build.mjs, which writes a ready page per address at build time (pricing.html,
// mahals/12.html, home.html…). Those files are served first; this adds the head for anything else.
const { SITE, withHead, seoBody } = require("./seo-head.js");
const PRIVATE_PAGE = /^\/(moi|live|invite|receipt|pay|invoice)\//;

let PAGES = {};
try {
  PAGES = JSON.parse(fs.readFileSync(path.join(ROOT, "seo-pages.json"), "utf8"));
} catch {
  /* no SEO file: index.html is served as it is */
}

const cleanPath = (urlPath) => (urlPath || "/").split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";

/** Which version of index.html a path gets: its own page, the private version, or the default. */
function pageKey(urlPath) {
  const p = cleanPath(urlPath);
  if (PAGES[p]) return p;
  return PRIVATE_PAGE.test(p) ? "private" : "default";
}

/** The page written at build time for this address, if there is one (home.html for /, pricing.html for /pricing…). */
function prerendered(urlPath) {
  const p = cleanPath(urlPath);
  let rel;
  try {
    rel = p === "/" ? "home.html" : `${decodeURIComponent(p).slice(1)}.html`;
  } catch {
    return null;
  }
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT + path.sep)) return null;
  try {
    const stat = fs.statSync(file);
    return stat.isFile() ? { file, stat } : null;
  } catch {
    return null;
  }
}

function indexHtml(key) {
  const html = fs.readFileSync(INDEX, "utf8");
  if (key === "private") return withHead(html, { noindex: true });
  const meta = PAGES[key];
  if (!meta) return html;
  return withHead(html, { ...meta, path: key, body: seoBody(meta.title, meta.description) });
}

/** Sends index.html with the SEO head for this path (built once per page, encoding and file version). */
function sendIndex(req, res, urlPath) {
  const stat = fs.statSync(INDEX);
  const key = pageKey(urlPath);
  const encoding = pickEncoding(req.headers["accept-encoding"]);
  const cacheKey = `index|${key}|${encoding}|${stat.mtimeMs}`;
  let body = cache.get(cacheKey);
  if (!body) {
    const raw = Buffer.from(indexHtml(key), "utf8");
    body =
      encoding === "br"
        ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } })
        : encoding === "gzip"
        ? zlib.gzipSync(raw, { level: 9 })
        : raw;
    cache.set(cacheKey, body);
  }
  const headers = {
    "Content-Type": TYPES[".html"],
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-cache",
    "Last-Modified": stat.mtime.toUTCString(),
    "Content-Length": body.length,
    Vary: "Accept-Encoding",
  };
  if (encoding) headers["Content-Encoding"] = encoding;
  res.writeHead(200, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}

function compressed(file, stat, encoding) {
  const key = `${file}|${encoding}|${stat.mtimeMs}`;
  let buf = cache.get(key);
  if (!buf) {
    const raw = fs.readFileSync(file);
    buf =
      encoding === "br"
        ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } })
        : zlib.gzipSync(raw, { level: 9 });
    cache.set(key, buf);
  }
  return buf;
}

function pickEncoding(header) {
  const h = String(header || "");
  if (/\bbr\b/.test(h)) return "br";
  if (/\bgzip\b/.test(h)) return "gzip";
  return null;
}

function resolveFile(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split("?")[0]);
  } catch {
    return null;
  }
  const file = path.normalize(path.join(ROOT, decoded));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null; // path traversal
  if (HIDDEN.has(path.basename(file))) return null;
  try {
    const stat = fs.statSync(file);
    if (stat.isFile()) return { file, stat };
    if (stat.isDirectory()) {
      const idx = path.join(file, "index.html");
      const s2 = fs.statSync(idx);
      if (s2.isFile()) return { file: idx, stat: s2 };
    }
  } catch {
    /* not found */
  }
  return null;
}

function send(req, res, file, stat, status = 200) {
  const ext = path.extname(file).toLowerCase();
  const rel = path.relative(ROOT, file).split(path.sep).join("/");
  const headers = {
    "Content-Type": TYPES[ext] || "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control":
      ext === ".html"
        ? "no-cache"
        : rel.startsWith("assets/") || rel.startsWith("static/") || rel.startsWith("_next/static/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=86400",
    "Last-Modified": stat.mtime.toUTCString(),
  };

  if (ext === ".docx" && path.basename(file).startsWith("Antony_Prabu_Resume-")) {
    headers["Content-Disposition"] = 'attachment; filename="Antony_Prabu_Resume.docx"';
  }

  if (status === 200 && ext !== ".html" && req.headers["if-modified-since"]) {
    const since = Date.parse(req.headers["if-modified-since"]);
    if (!Number.isNaN(since) && Math.floor(stat.mtimeMs / 1000) <= Math.floor(since / 1000)) {
      res.writeHead(304, headers);
      return res.end();
    }
  }

  const encoding = COMPRESSIBLE.has(ext) && stat.size > 1024 ? pickEncoding(req.headers["accept-encoding"]) : null;
  if (encoding) {
    const body = compressed(file, stat, encoding);
    headers["Content-Encoding"] = encoding;
    headers["Vary"] = "Accept-Encoding";
    headers["Content-Length"] = body.length;
    res.writeHead(status, headers);
    return res.end(req.method === "HEAD" ? undefined : body);
  }

  headers["Content-Length"] = stat.size;
  res.writeHead(status, headers);
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end();
  }
  try {
    // Optional: send visitors of the Azure address to the main domain (App Setting REDIRECT_TO_SITE=1).
    const host = String(req.headers.host || "");
    if (process.env.REDIRECT_TO_SITE === "1" && host.endsWith(".azurewebsites.net")) {
      res.writeHead(301, { Location: `${SITE}${req.url || "/"}`, "Cache-Control": "public, max-age=3600" });
      return res.end();
    }

    // A page written at build time with its own title, description and canonical link.
    const ready = prerendered(req.url || "/");
    if (ready) return send(req, res, ready.file, ready.stat);

    const found = resolveFile(req.url || "/");
    if (found) return found.file === INDEX ? sendIndex(req, res, req.url) : send(req, res, found.file, found.stat);

    // Missing asset (has a file extension) -> 404; app route -> index.html
    const ext = path.extname((req.url || "").split("?")[0]);
    if (ext && ext !== ".html") {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not found");
    }
    return sendIndex(req, res, req.url);
  } catch (err) {
    console.error(err);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server error");
  }
});

server.listen(PORT, () => console.log(`MySuccess UI serving ${ROOT} on port ${PORT}`));
