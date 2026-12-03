/*
 * The <head> each page needs for Google and for WhatsApp / Facebook previews: title, description, canonical link,
 * share card (Open Graph, Twitter) and structured data (schema.org). Used in two places:
 *  - scripts/seo-build.mjs, after `vite build`, writes a ready HTML file per page (pricing.html, mahals/12.html…)
 *    plus sitemap.xml and robots.txt. Hostinger (mysuccessai.in) serves these as static files via .htaccess.
 *  - server.js on Azure serves the same files, and adds the head itself for any page without one.
 * The main address is https://mysuccessai.in; the Azure address gives the same pages with the canonical link
 * pointing there, so Google counts them as one site.
 */
const SITE = (process.env.SITE_URL || "https://mysuccessai.in").replace(/\/+$/, "");
const OG_IMAGE = `${SITE}/og-image.jpg`;
const PHONE = "+91-80503-86769";
const EMAIL = "mysuccesstechnologies@gmail.com";

const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "MySuccess Technologies",
  alternateName: ["My Success", "MySuccess AI"],
  url: `${SITE}/`,
  logo: `${SITE}/logo.png`,
  image: OG_IMAGE,
  email: EMAIL,
  telephone: PHONE,
  description:
    "MySuccess Technologies builds simple software for marriage halls, schools, families and builders: Mahal Management, School Website with ERP, DigiMoi, the Construction App and custom software with AI.",
  areaServed: "IN",
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressRegion: "Karnataka", addressCountry: "IN" },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: PHONE,
    email: EMAIL,
    contactType: "customer support",
    areaServed: "IN",
    availableLanguage: ["English", "Tamil", "Hindi", "Telugu", "Kannada", "Malayalam"],
  },
};
const WEBSITE = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: "MySuccess Technologies",
  url: `${SITE}/`,
  publisher: { "@id": `${SITE}/#organization` },
  inLanguage: "en-IN",
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE}/mahals?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};
const inr = (price, description) => ({ "@type": "Offer", price: String(price), priceCurrency: "INR", description });
const app = (name, category, os, description, url, offers) => ({
  "@type": "SoftwareApplication",
  name,
  applicationCategory: category,
  operatingSystem: os,
  description,
  url,
  publisher: { "@id": `${SITE}/#organization` },
  ...(offers ? { offers } : {}),
});
const PRODUCTS = {
  mahal: app(
    "Mahal Management",
    "BusinessApplication",
    "Web",
    "Marriage hall booking and management software: online booking page, a calendar that prevents double bookings, advance and balance payments, expenses and reports.",
    `${SITE}/mahal-reg`,
    [inr(0, "First month free"), inr(4999, "Monthly plan"), inr(49999, "Yearly plan")],
  ),
  digimoi: app(
    "DigiMoi",
    "FinanceApplication",
    "Web, Android",
    "Moi and function accounting app: record moi entries with Tamil typing, track expenses, and get PDF/Excel reports and a handover summary.",
    `${SITE}/purchase`,
    [inr(0, "Free 7-day trial, up to 100 entries"), inr(99, "Standard, per month"), inr(999, "Standard, per year"), inr(199, "Premium, per month"), inr(1999, "Premium, per year")],
  ),
  construction: app(
    "MySuccess Construction App",
    "BusinessApplication",
    "Android",
    "Construction site app for builders and contractors: attendance with overtime, daily reports with photos, materials, tasks and issues, wages and payments, and it works offline at the site.",
    `${SITE}/download-app?app=construction`,
    [inr(0, "First month free"), inr(399, "Monthly plan"), inr(3990, "Yearly plan")],
  ),
};
/** Prices in words, for the pricing, home and services pages and for llms.txt (keep in step with PricingPage.jsx). */
const PRICE_LIST = [
  {
    product: "Mahal Management (marriage hall booking software)",
    url: `${SITE}/pricing?product=mahal`,
    plans: ["First month free", "Monthly: ₹4,999 a month", "Yearly: ₹49,999 a year (saves ₹9,989)"],
    note: "Online booking page, booking calendar without double bookings, advance and balance payments, invoices and WhatsApp reminders, expenses and profit reports.",
  },
  {
    product: "DigiMoi (moi and function accounting)",
    url: `${SITE}/pricing?product=moitech`,
    plans: ["Free: 7-day trial, up to 100 entries", "Standard: ₹99 a month or ₹999 a year", "Premium: ₹199 a month or ₹1,999 a year"],
    note: "Record moi with Tamil typing and voice, import a written list from a photo, expenses, helper handover and PDF/Excel reports.",
  },
  {
    product: "Construction App (site management for builders and contractors, Android)",
    url: `${SITE}/pricing?product=construction`,
    plans: ["First month free", "Monthly: ₹399 a month", "Yearly: ₹3,990 a year (saves ₹798)"],
    note: "Attendance and overtime, daily reports with photos, materials, tasks and issues, wages and payments; works offline at the site.",
  },
  {
    product: "School Website with ERP",
    url: "https://myschool-d5f9fueuajgvdkaj.westus3-01.azurewebsites.net/pricing",
    plans: ["First month free", "School website: ₹9,999 a year", "Website + ERP: ₹29,999 a year"],
    note: "School website, admissions, fees with receipts and dues reminders, attendance, marks and report cards, parent portal and AI assistant.",
  },
  {
    product: "Custom software",
    url: `${SITE}/contactus?topic=Custom%20Software`,
    plans: ["Free consultation; price quoted for each project"],
    note: "Web and mobile apps for billing, stock, bookings, staff and reports, in Indian languages, usually delivered within a month.",
  },
];
const PAY_NOTE = "Pay by UPI, card or net banking. Prices in Indian rupees. Call or WhatsApp +91 80503 86769.";

/** The price list as plain HTML (read by search engines and AI assistants before the app starts). */
function priceListHtml() {
  const blocks = PRICE_LIST.map(
    (p) => `<h2><a href="${esc(p.url)}">${esc(p.product)}</a></h2><ul>${p.plans.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p>${esc(p.note)}</p>`,
  ).join("");
  return `${blocks}<p>${esc(PAY_NOTE)}</p>`;
}

/** The same price list as questions and answers (schema.org FAQPage). */
const PRICE_FAQ = {
  "@type": "FAQPage",
  mainEntity: PRICE_LIST.map((p) => ({
    "@type": "Question",
    name: `How much does ${p.product.replace(/ \(.*\)$/, "")} cost?`,
    acceptedAnswer: { "@type": "Answer", text: `${p.plans.join(". ")}. ${PAY_NOTE}` },
  })),
};

const PAGE_GRAPH = {
  "/": [WEBSITE, PRODUCTS.mahal, PRODUCTS.digimoi, PRODUCTS.construction],
  "/services": [PRODUCTS.mahal, PRODUCTS.digimoi, PRODUCTS.construction],
  "/pricing": [PRODUCTS.mahal, PRODUCTS.digimoi, PRODUCTS.construction, PRICE_FAQ],
  "/mahal-reg": [PRODUCTS.mahal],
  "/purchase": [PRODUCTS.digimoi],
  "/download-app": [PRODUCTS.digimoi, PRODUCTS.construction],
};

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const urlFor = (p) => `${SITE}${p === "/" ? "/" : p}`;

/**
 * index.html with the head for one page.
 * meta: { title, description, path, graph?: [...], image?, noindex?, body? } — `body` is plain HTML put inside
 * <div id="root"> so search engines see the page's words before the app starts (React replaces it).
 */
function withHead(html, meta) {
  const head = [];
  let out = html;
  if (meta.noindex) {
    head.push('<meta name="robots" content="noindex, nofollow" />');
    return out.replace("</head>", `  ${head.join("\n    ")}\n  </head>`);
  }
  const title = meta.title;
  const description = meta.description;
  const url = urlFor(meta.path);
  const image = meta.image || OG_IMAGE;
  out = out
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<html lang="[^"]*">/, '<html lang="en-IN">');
  head.push(
    `<link rel="canonical" href="${esc(url)}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="MySuccess Technologies" />',
    '<meta property="og:locale" content="en_IN" />',
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    ...(meta.image ? [] : ['<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />']),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  );
  const graph = [ORGANIZATION, ...(meta.graph || PAGE_GRAPH[meta.path] || [])];
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  head.push(`<script type="application/ld+json">${ld}</script>`);
  out = out.replace("</head>", `  ${head.join("\n    ")}\n  </head>`);
  if (meta.body) out = out.replace('<div id="root"></div>', `<div id="root">${meta.body}</div>`);
  return out;
}

/** The words a search engine reads before the app starts: the page's heading and description, and its links. */
function seoBody(title, description, links = [], extraHtml = "") {
  const items = links.map(([href, text]) => (href ? `<li><a href="${esc(href)}">${esc(text)}</a></li>` : `<li>${esc(text)}</li>`)).join("");
  return `<main style="font-family:sans-serif;padding:24px;max-width:860px;margin:auto"><h1>${esc(title)}</h1><p>${esc(description)}</p>${extraHtml}${items ? `<ul>${items}</ul>` : ""}</main>`;
}

/** One hall's page: its own title, description, photo and schema.org EventVenue. */
function hallMeta(h, apiBase) {
  const place = [h.landmark, h.districtName, h.stateName].filter(Boolean).join(", ");
  const bits = [
    h.capacity ? `up to ${Number(h.capacity).toLocaleString("en-IN")} guests` : "",
    h.pricePerDay ? `from ₹${Number(h.pricePerDay).toLocaleString("en-IN")} a day` : "",
    (h.eventTypes || []).slice(0, 4).join(", "),
  ].filter(Boolean);
  const title = `${h.mahalName}${h.districtName ? `, ${h.districtName}` : ""} | Book marriage hall online`;
  const description = `${h.mahalName}${place ? ` in ${place}` : ""}: ${bits.join(" · ")}. See free dates and send a booking request online.`.slice(0, 300);
  const about = String(h.description || "").replace(/\s+/g, " ").trim().slice(0, 600);
  const path = `/mahals/${h.id}`;
  const image = h.coverPhotoId && apiBase ? `${apiBase}MahalBooking/Public/Photo/${h.coverPhotoId}` : /^https:\/\//.test(h.imageUrl || "") ? h.imageUrl : undefined;
  const venue = {
    "@type": "EventVenue",
    "@id": `${SITE}${path}#venue`,
    name: h.mahalName,
    url: `${SITE}${path}`,
    description,
    ...(image ? { image } : {}),
    ...(h.capacity ? { maximumAttendeeCapacity: Number(h.capacity) } : {}),
    ...(h.pricePerDay ? { priceRange: `₹${Number(h.pricePerDay).toLocaleString("en-IN")} per day` } : {}),
    address: {
      "@type": "PostalAddress",
      ...(h.landmark ? { streetAddress: h.landmark } : {}),
      ...(h.districtName ? { addressLocality: h.districtName } : {}),
      ...(h.stateName ? { addressRegion: h.stateName } : {}),
      ...(h.pincode ? { postalCode: String(h.pincode) } : {}),
      addressCountry: "IN",
    },
  };
  const crumbs = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Book a hall", item: `${SITE}/mahals` },
      { "@type": "ListItem", position: 3, name: h.mahalName, item: `${SITE}${path}` },
    ],
  };
  return { title, description, path, image, graph: [venue, crumbs], body: seoBody(h.mahalName, about ? `${description} ${about}` : description, [["/mahals", "See more halls"]]) };
}

module.exports = { SITE, withHead, seoBody, hallMeta, PAGE_GRAPH, PRICE_LIST, PAY_NOTE, priceListHtml };
