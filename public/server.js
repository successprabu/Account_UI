/*
 * Static file server for the built React app on Azure App Service (Linux, Node).
 * Azure runs this file automatically when it sits in /home/site/wwwroot.
 *
 * - Brotli / gzip compression for text assets (compressed once, then cached in memory)
 * - Long-term caching for hashed files in /static, no caching for index.html
 * - Single-page-app fallback: unknown routes return index.html
 * - SEO: index.html is sent with the page's own title, description, canonical link, share card (Open Graph)
 *   and structured data, taken from seo-pages.json, so Google and WhatsApp/Facebook previews see them
 *   without running JavaScript. Private moi/live/invite links get noindex.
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
  ".mp4": "video/mp4",
};
const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".map", ".txt", ".xml", ".svg", ".ttf", ".eot", ".ico"]);
const HIDDEN = new Set(["server.js", ".htaccess"]);

const cache = new Map(); // key: file|encoding|mtime -> Buffer

/* ------------------------------------------------------------------ SEO head for index.html */

const SITE = "https://mysuccess.azurewebsites.net";
const OG_IMAGE = `${SITE}/og-image.jpg`;
const PRIVATE_PAGE = /^\/(moi|live|invite)\//;

const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "MySuccess Technologies",
  url: `${SITE}/`,
  logo: `${SITE}/logo.png`,
  image: OG_IMAGE,
  email: "mysuccesstechnologies@gmail.com",
  telephone: "+91-80503-86769",
  description:
    "MySuccess Technologies builds simple software for marriage halls, schools, families and businesses: Mahal Management, School Website with ERP, DigiMoi and custom software with AI.",
  areaServed: "IN",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-80503-86769",
    email: "mysuccesstechnologies@gmail.com",
    contactType: "customer support",
    areaServed: "IN",
    availableLanguage: ["English", "Tamil", "Hindi", "Telugu", "Kannada", "Malayalam"],
  },
};
const WEBSITE = { "@type": "WebSite", "@id": `${SITE}/#website`, name: "MySuccess Technologies", url: `${SITE}/`, publisher: { "@id": `${SITE}/#organization` }, inLanguage: "en-IN" };
const app = (name, category, os, description, url, extra = {}) => ({
  "@type": "SoftwareApplication",
  name,
  applicationCategory: category,
  operatingSystem: os,
  description,
  url,
  publisher: { "@id": `${SITE}/#organization` },
  ...extra,
});
const PRODUCTS = {
  mahal: app(
    "Mahal Management",
    "BusinessApplication",
    "Web",
    "Marriage hall booking and management software: online booking page, calendar that prevents double bookings, advance and balance payments, expenses and reports.",
    `${SITE}/mahal-reg`,
  ),
  digimoi: app(
    "DigiMoi",
    "FinanceApplication",
    "Web, Android",
    "Moi and function accounting app: record moi entries with Tamil typing, track expenses, and get PDF/Excel reports and a handover summary.",
    `${SITE}/purchase`,
    { offers: { "@type": "Offer", price: "0", priceCurrency: "INR", description: "Free plan up to 100 entries" } },
  ),
};
const PAGE_GRAPH = {
  "/": [WEBSITE, PRODUCTS.mahal, PRODUCTS.digimoi],
  "/services": [PRODUCTS.mahal, PRODUCTS.digimoi],
  "/mahal-reg": [PRODUCTS.mahal],
  "/purchase": [PRODUCTS.digimoi],
};

const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

let PAGES = {};
try {
  PAGES = JSON.parse(fs.readFileSync(path.join(ROOT, "seo-pages.json"), "utf8"));
} catch {
  /* no SEO file: index.html is served as it is */
}

/** Which version of index.html a path gets: its own page, the private version, or the default. */
function pageKey(urlPath) {
  const p = (urlPath || "/").split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (PAGES[p]) return p;
  return PRIVATE_PAGE.test(p) ? "private" : "default";
}

function indexHtml(key) {
  let html = fs.readFileSync(INDEX, "utf8");
  const meta = PAGES[key];
  const head = [];
  if (key === "private") {
    head.push('<meta name="robots" content="noindex, nofollow" />');
  } else {
    const title = meta ? meta.title : (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "MySuccess Technologies";
    const description = meta ? meta.description : (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
    if (meta) {
      html = html
        .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
        .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`);
      head.push(`<link rel="canonical" href="${SITE}${key === "/" ? "/" : key}" />`);
    }
    const url = meta ? `${SITE}${key === "/" ? "/" : key}` : `${SITE}/`;
    head.push(
      '<meta property="og:type" content="website" />',
      '<meta property="og:site_name" content="MySuccess Technologies" />',
      '<meta property="og:locale" content="en_IN" />',
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(description)}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:image" content="${OG_IMAGE}" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      '<meta name="twitter:card" content="summary_large_image" />',
      `<meta name="twitter:title" content="${esc(title)}" />`,
      `<meta name="twitter:description" content="${esc(description)}" />`,
      `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    );
    const graph = [ORGANIZATION, ...(PAGE_GRAPH[key] || [])];
    const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
    head.push(`<script type="application/ld+json">${ld}</script>`);
  }
  return html.replace("</head>", `  ${head.join("\n    ")}\n  </head>`);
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
        : rel.startsWith("assets/") || rel.startsWith("static/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=86400",
    "Last-Modified": stat.mtime.toUTCString(),
  };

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
