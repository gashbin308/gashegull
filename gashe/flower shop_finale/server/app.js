"use strict";

require("dotenv").config();

const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const bcrypt = require("bcryptjs");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const helmet = require("helmet");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const { db } = require("./db");

const app = express();
const root = path.resolve(__dirname, "..");
const uploadsDirectory = path.join(__dirname, "uploads");
const port = Number.parseInt(process.env.PORT || "3000", 10);
const jwtSecret = process.env.JWT_SECRET;
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port.");
if (!jwtSecret || jwtSecret.length < 32 || jwtSecret === "replace-this-with-a-long-random-secret-before-use") {
  throw new Error("Set a private JWT_SECRET of at least 32 characters in .env.");
}

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      frameSrc: ["https://www.youtube-nocookie.com"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: null,
    },
  },
  crossOriginResourcePolicy: { policy: "same-site" },
}));
app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: false, limit: "64kb" }));

const allowedOrigins = (process.env.CORS_ORIGIN || "").split(",").map((origin) => origin.trim()).filter(Boolean);
app.use((req, res, next) => {
  const origin = req.get("Origin");
  let sameOrigin = false;
  if (origin) {
    try { sameOrigin = new URL(origin).origin === `${req.protocol}://${req.get("host")}`; } catch (_error) { sameOrigin = false; }
  }
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  }
  if (req.method === "OPTIONS") {
    if (origin && !sameOrigin && !allowedOrigins.includes(origin)) return res.status(403).json({ error: "Origin is not allowed." });
    return res.sendStatus(204);
  }
  if (origin && !sameOrigin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: "Origin is not allowed." });
  }
  return next();
});

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, handler: (_req, res) => res.status(429).json({ error: "Too many login attempts. Please try again later." }) });
const orderLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false, handler: (_req, res) => res.status(429).json({ error: "Too many orders. Please try again later." }) });
const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, handler: (_req, res) => res.status(429).json({ error: "Too many messages. Please try again later." }) });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 6 * 1024 * 1024, files: 1 } });

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function requireText(value, label, maxLength) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    throw badRequest(`${label} is required and must be at most ${maxLength} characters.`);
  }
  return value.trim();
}

function optionalText(value, label, maxLength) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string" || value.length > maxLength) throw badRequest(`${label} must be at most ${maxLength} characters.`);
  return value.trim();
}

function integer(value, label, minimum, maximum) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) throw badRequest(`${label} must be an integer from ${minimum} to ${maximum}.`);
  return parsed;
}

function positiveId(value) {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) throw badRequest("Invalid record id.");
  return parsed;
}

function emailOrPhone(value) {
  const contact = requireText(value, "Contact information", 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && !/^[+()\d\s-]{7,24}$/.test(contact)) {
    throw badRequest("Enter a valid email address or phone number.");
  }
  return contact;
}

function localizedText(body, field, required) {
  const result = {};
  for (const language of ["ku", "ar", "en"]) {
    const key = `${field}_${language}`;
    result[key] = required ? requireText(body[key], field, 4000) : optionalText(body[key], field, 4000);
  }
  return result;
}

function productJson(row) {
  return { ...row, is_featured: Boolean(row.is_featured), image: row.image_url, price: row.price_iqd, tag: row.category };
}

function getProductById(id) {
  const numeric = Number(id);
  if (Number.isSafeInteger(numeric) && numeric > 0) return db.prepare("SELECT * FROM products WHERE id = ?").get(numeric);
  return db.prepare("SELECT * FROM products WHERE slug = ?").get(String(id));
}

function tokenCookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 8 * 60 * 60 * 1000 };
}

function requireAdmin(req, res, next) {
  const token = req.cookies?.flower_shop_admin || parseCookies(req.headers.cookie || "").flower_shop_admin;
  if (!token) return res.status(401).json({ error: "Authentication required." });
  try {
    const payload = jwt.verify(token, jwtSecret, { issuer: "flower-shop", audience: "flower-shop-admin" });
    const admin = db.prepare("SELECT id, username FROM admins WHERE id = ?").get(payload.sub);
    if (!admin) return res.status(401).json({ error: "Authentication required." });
    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ error: "Authentication required." });
  }
}

function parseCookies(header) {
  const cookies = {};
  for (const item of header.split(";")) {
    const separator = item.indexOf("=");
    if (separator > 0) cookies[item.slice(0, separator).trim()] = item.slice(separator + 1).trim();
  }
  return cookies;
}

function validateImageUrl(value) {
  const imageUrl = requireText(value, "Image URL", 500);
  if (!/^(img\/[A-Za-z0-9._/-]+|\/uploads\/[A-Za-z0-9._-]+|https:\/\/[^\s]+)$/.test(imageUrl)) {
    throw badRequest("Image URL must be a local image path or HTTPS URL.");
  }
  return imageUrl;
}

function validateProduct(body) {
  return {
    slug: requireText(body.slug, "Slug", 100).toLowerCase(),
    category: requireText(body.category, "Category", 40).toLowerCase(),
    type: requireText(body.type, "Type", 40).toLowerCase(),
    price_iqd: integer(body.price_iqd, "Price", 0, 100000000),
    stock_qty: integer(body.stock_qty, "Stock quantity", 0, 1000000),
    image_url: validateImageUrl(body.image_url),
    is_featured: body.is_featured === true || body.is_featured === 1 || body.is_featured === "1" ? 1 : 0,
    ...localizedText(body, "name", true),
    ...localizedText(body, "desc", false),
  };
}

function validateArticle(body) {
  return {
    slug: requireText(body.slug, "Slug", 100).toLowerCase(),
    image_url: validateImageUrl(body.image_url),
    ...localizedText(body, "title", true),
    ...localizedText(body, "excerpt", true),
    ...localizedText(body, "content", true),
  };
}

function validateVideo(body) {
  const videoUrl = requireText(body.video_url, "Video URL", 500);
  if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(videoUrl)) throw badRequest("Video URL must be a YouTube URL.");
  const thumbnailUrl = requireText(body.thumbnail_url, "Thumbnail URL", 500);
  if (!/^https:\/\//i.test(thumbnailUrl)) throw badRequest("Thumbnail URL must use HTTPS.");
  return {
    video_url: videoUrl,
    thumbnail_url: thumbnailUrl,
    ...localizedText(body, "title", true),
    ...localizedText(body, "desc", true),
    sort_order: integer(body.sort_order ?? 0, "Sort order", 0, 100000),
  };
}

function validatePromotion(body) {
  const linkUrl = requireText(body.link_url, "Link URL", 500);
  const localLink = /^\/?[A-Za-z0-9._/-]+$/.test(linkUrl) && !linkUrl.split("/").includes("..");
  if (!localLink && !/^https:\/\/[^\s]+$/i.test(linkUrl)) throw badRequest("Promotion link must be a local path or HTTPS URL.");
  return {
    slug: requireText(body.slug, "Slug", 100).toLowerCase(),
    ...localizedText(body, "title", true),
    ...localizedText(body, "subtitle", true),
    ...localizedText(body, "badge_text", true),
    link_url: linkUrl,
    is_active: body.is_active === false || body.is_active === 0 || body.is_active === "0" ? 0 : 1,
    sort_order: integer(body.sort_order ?? 0, "Sort order", 0, 100000),
  };
}

function persistImage(body, request) {
  if (request.file) return `/uploads/${request.file.filename}`;
  return validateImageUrl(body.image_url);
}

app.get("/api/products", (req, res) => {
  const where = [];
  const params = [];
  if (req.query.category) { where.push("category = ?"); params.push(requireText(req.query.category, "Category", 40)); }
  if (req.query.type) { where.push("type = ?"); params.push(requireText(req.query.type, "Type", 40)); }
  if (req.query.featured === "true") where.push("is_featured = 1");
  if (req.query.search) {
    const query = `%${requireText(req.query.search, "Search", 100)}%`;
    where.push("(name_ku LIKE ? OR name_ar LIKE ? OR name_en LIKE ? OR desc_ku LIKE ? OR desc_ar LIKE ? OR desc_en LIKE ?)");
    params.push(query, query, query, query, query, query);
  }
  const ordering = req.query.sort === "price_asc" ? "price_iqd ASC, id ASC" :
    req.query.sort === "price_desc" ? "price_iqd DESC, id ASC" :
    req.query.sort === "newest" ? "created_at DESC, id DESC" : "is_featured DESC, id ASC";
  const sql = `SELECT * FROM products${where.length ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY ${ordering}`;
  res.json({ data: db.prepare(sql).all(...params).map(productJson) });
});

app.get("/api/products/:id", (req, res) => {
  const product = getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  return res.json({ data: productJson(product) });
});

app.get("/api/articles", (_req, res) => {
  res.json({ data: db.prepare("SELECT * FROM articles ORDER BY id").all() });
});
app.get("/api/articles/:id", (req, res) => {
  const numeric = Number(req.params.id);
  const article = Number.isSafeInteger(numeric)
    ? db.prepare("SELECT * FROM articles WHERE id = ?").get(numeric)
    : db.prepare("SELECT * FROM articles WHERE slug = ?").get(req.params.id);
  if (!article) return res.status(404).json({ error: "Article not found." });
  return res.json({ data: article });
});
app.get("/api/videos", (_req, res) => res.json({ data: db.prepare("SELECT * FROM videos ORDER BY sort_order, id").all() }));
app.get("/api/team", (_req, res) => res.json({ data: db.prepare("SELECT * FROM team_members ORDER BY sort_order, id").all() }));
app.get("/api/promotions", (_req, res) => res.json({ data: db.prepare("SELECT * FROM promotions WHERE is_active = 1 ORDER BY sort_order, id").all() }));

app.post("/api/orders", orderLimiter, (req, res) => {
  const customerName = requireText(req.body.customer_name, "Customer name", 120);
  const phone = requireText(req.body.phone, "Phone", 40);
  if (!/^[+()\d\s-]{7,24}$/.test(phone)) throw badRequest("Enter a valid phone number.");
  const cityAddress = requireText(req.body.city_address, "City and address", 500);
  const notes = optionalText(req.body.notes, "Notes", 2000);
  if (!Array.isArray(req.body.items) || req.body.items.length < 1 || req.body.items.length > 50) throw badRequest("Order must contain between 1 and 50 line items.");
  const quantities = new Map();
  for (const item of req.body.items) {
    const productId = positiveId(item.product_id);
    const quantity = integer(item.quantity, "Quantity", 1, 100);
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }

  db.exec("BEGIN IMMEDIATE");
  try {
    const lines = [];
    let total = 0;
    for (const [productId, quantity] of quantities) {
      const product = db.prepare("SELECT id, name_ku, price_iqd, stock_qty FROM products WHERE id = ?").get(productId);
      if (!product) throw badRequest("One of the selected products is no longer available.");
      if (product.stock_qty < quantity) throw badRequest(`Insufficient stock for ${product.name_ku}.`);
      total += product.price_iqd * quantity;
      lines.push({ product, quantity });
    }
    const orderCode = `FS-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
    const orderResult = db.prepare(`
      INSERT INTO orders (order_code, customer_name, phone, city_address, notes, total_iqd)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(orderCode, customerName, phone, cityAddress, notes, total);
    const orderId = Number(orderResult.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price_iqd, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);
    const decrementStock = db.prepare("UPDATE products SET stock_qty = stock_qty - ? WHERE id = ? AND stock_qty >= ?");
    for (const { product, quantity } of lines) {
      insertItem.run(orderId, product.id, product.name_ku, product.price_iqd, quantity);
      const updated = decrementStock.run(quantity, product.id, quantity);
      if (updated.changes !== 1) throw badRequest("Stock changed while placing this order. Please try again.");
    }
    db.exec("COMMIT");
    return res.status(201).json({ data: { order_code: orderCode, total_iqd: total, status: "pending" } });
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
});

app.post("/api/contact", contactLimiter, (req, res) => {
  const name = requireText(req.body.name, "Name", 120);
  const contactInfo = emailOrPhone(req.body.contact_info);
  const subject = optionalText(req.body.subject, "Subject", 160);
  const message = requireText(req.body.message, "Message", 5000);
  const result = db.prepare(`
    INSERT INTO contact_messages (name, contact_info, subject, message)
    VALUES (?, ?, ?, ?)
  `).run(name, contactInfo, subject, message);
  return res.status(201).json({ data: { id: Number(result.lastInsertRowid), message: "Message received." } });
});

app.post("/api/admin/login", loginLimiter, async (req, res) => {
  const username = requireText(req.body.username, "Username", 100);
  const password = requireText(req.body.password, "Password", 200);
  const admin = db.prepare("SELECT id, username, password_hash FROM admins WHERE username = ?").get(username);
  const valid = !!admin && await bcrypt.compare(password, admin.password_hash);
  if (!valid || !admin) return res.status(401).json({ error: "Invalid username or password." });
  const token = jwt.sign({ sub: admin.id, username: admin.username }, jwtSecret, {
    expiresIn: "8h",
    issuer: "flower-shop",
    audience: "flower-shop-admin",
  });
  res.cookie("flower_shop_admin", token, tokenCookieOptions());
  return res.json({ data: { id: admin.id, username: admin.username } });
});
app.post("/api/admin/logout", (_req, res) => {
  res.clearCookie("flower_shop_admin", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/" });
  res.json({ data: { logged_out: true } });
});
app.get("/api/admin/me", requireAdmin, (req, res) => res.json({ data: req.admin }));
app.get("/api/admin/session", (req, res) => {
  const token = parseCookies(req.headers.cookie || "").flower_shop_admin;
  if (!token) return res.json({ data: null });
  try {
    const payload = jwt.verify(token, jwtSecret, { issuer: "flower-shop", audience: "flower-shop-admin" });
    const admin = db.prepare("SELECT id, username FROM admins WHERE id = ?").get(payload.sub);
    return res.json({ data: admin || null });
  } catch (_error) {
    return res.json({ data: null });
  }
});

app.get("/api/admin/stats", requireAdmin, (_req, res) => {
  const stats = {
    products: db.prepare("SELECT COUNT(*) AS count FROM products").get().count,
    pending_orders: db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'pending'").get().count,
    revenue_iqd: db.prepare("SELECT COALESCE(SUM(total_iqd), 0) AS total FROM orders WHERE status IN ('confirmed', 'delivered')").get().total,
    unread_messages: db.prepare("SELECT COUNT(*) AS count FROM contact_messages WHERE is_read = 0").get().count,
    videos: db.prepare("SELECT COUNT(*) AS count FROM videos").get().count,
    articles: db.prepare("SELECT COUNT(*) AS count FROM articles").get().count,
    orders: db.prepare("SELECT COUNT(*) AS count FROM orders").get().count,
  };
  res.json({ data: stats });
});

app.get("/api/admin/products", requireAdmin, (_req, res) => res.json({ data: db.prepare("SELECT * FROM products ORDER BY id DESC").all().map(productJson) }));
app.post("/api/admin/products", requireAdmin, upload.single("image"), async (req, res) => {
  const product = validateProduct({ ...req.body, image_url: await saveUploadedImage(req) || req.body.image_url });
  const result = db.prepare(`
    INSERT INTO products (
      slug, category, type, price_iqd, stock_qty, image_url, is_featured,
      name_ku, name_ar, name_en, desc_ku, desc_ar, desc_en
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(...productValues(product));
  res.status(201).json({ data: productJson(db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid)) });
});
app.patch("/api/admin/products/:id", requireAdmin, upload.single("image"), async (req, res) => {
  const id = positiveId(req.params.id);
  const current = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ error: "Product not found." });
  const merged = { ...current, ...req.body, image_url: await saveUploadedImage(req) || req.body.image_url || current.image_url };
  const product = validateProduct(merged);
  db.prepare(`
    UPDATE products SET slug=?, category=?, type=?, price_iqd=?, stock_qty=?, image_url=?, is_featured=?,
      name_ku=?, name_ar=?, name_en=?, desc_ku=?, desc_ar=?, desc_en=? WHERE id=?
  `).run(...productValues(product), id);
  return res.json({ data: productJson(db.prepare("SELECT * FROM products WHERE id = ?").get(id)) });
});
app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM products WHERE id = ?").run(positiveId(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "Product not found." });
  return res.status(204).end();
});

function productValues(product) {
  return [
    product.slug, product.category, product.type, product.price_iqd, product.stock_qty, product.image_url,
    product.is_featured, product.name_ku, product.name_ar, product.name_en,
    product.desc_ku, product.desc_ar, product.desc_en,
  ];
}

async function saveUploadedImage(req) {
  if (!req.file) return "";
  const { fileTypeFromBuffer } = await import("file-type");
  const type = await fileTypeFromBuffer(req.file.buffer);
  const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
  const extension = type && extensions[type.mime];
  if (!extension) throw badRequest("Upload a valid JPEG, PNG, WebP, or AVIF image.");
  await fs.mkdir(uploadsDirectory, { recursive: true });
  const filename = `${crypto.randomUUID()}.${extension}`;
  await fs.writeFile(path.join(uploadsDirectory, filename), req.file.buffer, { flag: "wx" });
  return `/uploads/${filename}`;
}

app.get("/api/admin/articles", requireAdmin, (_req, res) => res.json({ data: db.prepare("SELECT * FROM articles ORDER BY id DESC").all() }));
app.post("/api/admin/articles", requireAdmin, (req, res) => {
  const article = validateArticle(req.body);
  const result = db.prepare(`
    INSERT INTO articles (slug, image_url, title_ku, title_ar, title_en, excerpt_ku, excerpt_ar, excerpt_en, content_ku, content_ar, content_en)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(article.slug, article.image_url, article.title_ku, article.title_ar, article.title_en, article.excerpt_ku, article.excerpt_ar, article.excerpt_en, article.content_ku, article.content_ar, article.content_en);
  res.status(201).json({ data: db.prepare("SELECT * FROM articles WHERE id = ?").get(result.lastInsertRowid) });
});
app.patch("/api/admin/articles/:id", requireAdmin, (req, res) => {
  const id = positiveId(req.params.id);
  const current = db.prepare("SELECT * FROM articles WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ error: "Article not found." });
  const article = validateArticle({ ...current, ...req.body });
  db.prepare(`
    UPDATE articles SET slug=?, image_url=?, title_ku=?, title_ar=?, title_en=?, excerpt_ku=?, excerpt_ar=?, excerpt_en=?, content_ku=?, content_ar=?, content_en=?
    WHERE id=?
  `).run(article.slug, article.image_url, article.title_ku, article.title_ar, article.title_en, article.excerpt_ku, article.excerpt_ar, article.excerpt_en, article.content_ku, article.content_ar, article.content_en, id);
  return res.json({ data: db.prepare("SELECT * FROM articles WHERE id = ?").get(id) });
});
app.delete("/api/admin/articles/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM articles WHERE id = ?").run(positiveId(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "Article not found." });
  return res.status(204).end();
});

app.get("/api/admin/videos", requireAdmin, (_req, res) => res.json({ data: db.prepare("SELECT * FROM videos ORDER BY sort_order, id").all() }));
app.post("/api/admin/videos", requireAdmin, (req, res) => {
  const video = validateVideo(req.body);
  const result = db.prepare(`
    INSERT INTO videos (video_url, thumbnail_url, title_ku, title_ar, title_en, desc_ku, desc_ar, desc_en, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(video.video_url, video.thumbnail_url, video.title_ku, video.title_ar, video.title_en, video.desc_ku, video.desc_ar, video.desc_en, video.sort_order);
  res.status(201).json({ data: db.prepare("SELECT * FROM videos WHERE id = ?").get(result.lastInsertRowid) });
});
app.patch("/api/admin/videos/:id", requireAdmin, (req, res) => {
  const id = positiveId(req.params.id);
  const current = db.prepare("SELECT * FROM videos WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ error: "Video not found." });
  const video = validateVideo({ ...current, ...req.body });
  db.prepare(`
    UPDATE videos SET video_url=?, thumbnail_url=?, title_ku=?, title_ar=?, title_en=?, desc_ku=?, desc_ar=?, desc_en=?, sort_order=?
    WHERE id=?
  `).run(video.video_url, video.thumbnail_url, video.title_ku, video.title_ar, video.title_en, video.desc_ku, video.desc_ar, video.desc_en, video.sort_order, id);
  return res.json({ data: db.prepare("SELECT * FROM videos WHERE id = ?").get(id) });
});
app.delete("/api/admin/videos/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM videos WHERE id = ?").run(positiveId(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "Video not found." });
  return res.status(204).end();
});

app.get("/api/admin/promotions", requireAdmin, (_req, res) => res.json({ data: db.prepare("SELECT * FROM promotions ORDER BY sort_order, id").all() }));
app.post("/api/admin/promotions", requireAdmin, (req, res) => {
  const promo = validatePromotion(req.body);
  const result = db.prepare(`
    INSERT INTO promotions (slug, title_ku, title_ar, title_en, subtitle_ku, subtitle_ar, subtitle_en, badge_text_ku, badge_text_ar, badge_text_en, link_url, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(promo.slug, promo.title_ku, promo.title_ar, promo.title_en, promo.subtitle_ku, promo.subtitle_ar, promo.subtitle_en, promo.badge_text_ku, promo.badge_text_ar, promo.badge_text_en, promo.link_url, promo.is_active, promo.sort_order);
  res.status(201).json({ data: db.prepare("SELECT * FROM promotions WHERE id = ?").get(result.lastInsertRowid) });
});
app.patch("/api/admin/promotions/:id", requireAdmin, (req, res) => {
  const id = positiveId(req.params.id);
  const current = db.prepare("SELECT * FROM promotions WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ error: "Promotion not found." });
  const promo = validatePromotion({ ...current, ...req.body });
  db.prepare(`
    UPDATE promotions SET slug=?, title_ku=?, title_ar=?, title_en=?, subtitle_ku=?, subtitle_ar=?, subtitle_en=?, badge_text_ku=?, badge_text_ar=?, badge_text_en=?, link_url=?, is_active=?, sort_order=?
    WHERE id=?
  `).run(promo.slug, promo.title_ku, promo.title_ar, promo.title_en, promo.subtitle_ku, promo.subtitle_ar, promo.subtitle_en, promo.badge_text_ku, promo.badge_text_ar, promo.badge_text_en, promo.link_url, promo.is_active, promo.sort_order, id);
  return res.json({ data: db.prepare("SELECT * FROM promotions WHERE id = ?").get(id) });
});
app.delete("/api/admin/promotions/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM promotions WHERE id = ?").run(positiveId(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "Promotion not found." });
  return res.status(204).end();
});

app.get("/api/admin/orders", requireAdmin, (_req, res) => {
  const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 200").all();
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id");
  res.json({ data: orders.map((order) => ({ ...order, items: items.all(order.id) })) });
});
app.patch("/api/admin/orders/:id", requireAdmin, (req, res) => {
  const id = positiveId(req.params.id);
  const status = requireText(req.body.status, "Status", 20);
  if (!["pending", "confirmed", "delivered", "cancelled"].includes(status)) throw badRequest("Invalid order status.");
  const result = db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  if (!result.changes) return res.status(404).json({ error: "Order not found." });
  return res.json({ data: db.prepare("SELECT * FROM orders WHERE id = ?").get(id) });
});
app.get("/api/admin/messages", requireAdmin, (_req, res) => res.json({ data: db.prepare("SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 300").all() }));
app.patch("/api/admin/messages/:id", requireAdmin, (req, res) => {
  const id = positiveId(req.params.id);
  const isRead = req.body.is_read === true || req.body.is_read === 1 || req.body.is_read === "1" ? 1 : 0;
  const result = db.prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?").run(isRead, id);
  if (!result.changes) return res.status(404).json({ error: "Message not found." });
  return res.json({ data: db.prepare("SELECT * FROM contact_messages WHERE id = ?").get(id) });
});
app.delete("/api/admin/messages/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM contact_messages WHERE id = ?").run(positiveId(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "Message not found." });
  return res.status(204).end();
});

app.use("/uploads", express.static(uploadsDirectory, { dotfiles: "deny", index: false, maxAge: "1d" }));
app.use(["/server", "/node_modules"], (_req, res) => res.status(404).end());
app.use(express.static(root, { dotfiles: "deny", index: "index.html", maxAge: process.env.NODE_ENV === "production" ? "1h" : 0 }));
app.use("/api", (_req, res) => res.status(404).json({ error: "API endpoint not found." }));
app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ error: error.message });
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 500;
  if (status === 500) console.error(error);
  return res.status(status).json({ error: status === 500 ? "Internal server error." : error.message });
});

if (require.main === module) {
  const server = app.listen(port, () => console.log(`Flower Shop running at http://localhost:${port}`));
  function shutdown() {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  }
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = { app };
