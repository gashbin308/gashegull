"use strict";

require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const bcrypt = require("bcryptjs");
const { db } = require("./db");

const root = path.resolve(__dirname, "..");
const videoIds = [
  "CHeJ1nNSeuw", "a4F-ybrfQmc", "cybRHHInHug", "1UkrYhhtX34",
  "ItbC03gecdw", "1GJnoWdKiLw", "XcZVY2NbEFk", "d5o3VCeMNTs",
  "ZI3xxHjs0gA", "MNeI8m4ycVo", "zrk9eETsLEA", "Ub976UXEACY",
];
const careImages = [
  "f1.webp", "flower_yellow.avif", "nn4.webp", "nn5.jpg",
  "m1.jpg", "flower1.jpg", "f3.jpg", "nn6.jpg",
  "mmm.jpg", "f2.jpeg", "nn2.jpg", "flower_yellow2.jpg",
];
const pottedImages = new Set(["mmm.jpg", "m1.jpg", "m2.jpg", "m3.jpg"]);

function readFrontendData(fileName, exportName) {
  const context = { window: {} };
  const source = fs.readFileSync(path.join(root, fileName), "utf8");
  vm.runInNewContext(source, context, { filename: fileName });
  return context.window[exportName];
}

function productNameIndex(product) {
  if (pottedImages.has(product.image)) return 9;
  if (product.type === "artificial") return 10;
  if (product.tag === "lilies") return 1;
  if (product.tag === "roses") return 0;
  if (product.tag === "other") return 8;
  return 5;
}

function productDescription(name, language) {
  const descriptions = {
    ckb: "دەستەگوڵێکی جوان و بە وردی ئامادەکراو.",
    ar: "باقة جميلة ومنسقة بعناية.",
    en: "A beautiful bouquet, carefully arranged.",
  };
  return `${name} — ${descriptions[language]}`;
}

function seedContent() {
  const catalog = readFrontendData("js/catalog.js", "FlowerShopCatalog");
  const translations = readFrontendData("js/translations.js", "FlowerShopTranslations");
  const stockQty = Number.parseInt(process.env.SEED_STOCK_QTY || "10", 10);
  if (!Number.isInteger(stockQty) || stockQty < 0) {
    throw new Error("SEED_STOCK_QTY must be a non-negative integer.");
  }

  const productInsert = db.prepare(`
    INSERT INTO products (
      slug, category, type, price_iqd, stock_qty, image_url, is_featured,
      name_ku, name_ar, name_en, desc_ku, desc_ar, desc_en
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      category=excluded.category, type=excluded.type, price_iqd=excluded.price_iqd,
      image_url=excluded.image_url, is_featured=excluded.is_featured,
      name_ku=excluded.name_ku, name_ar=excluded.name_ar, name_en=excluded.name_en,
      desc_ku=excluded.desc_ku, desc_ar=excluded.desc_ar, desc_en=excluded.desc_en
  `);
  const products = catalog.shop.concat(catalog.natural, catalog.artificial, catalog.latest);
  for (const product of products) {
    const nameIndex = productNameIndex(product);
    const names = {
      ckb: translations.ckb.productNames[nameIndex],
      ar: translations.ar.productNames[nameIndex],
      en: translations.en.productNames[nameIndex],
    };
    productInsert.run(
      product.id,
      product.tag,
      product.type,
      product.price,
      stockQty,
      `img/${product.image}`,
      product.id.startsWith("latest-") ? 1 : 0,
      names.ckb,
      names.ar,
      names.en,
      productDescription(names.ckb, "ckb"),
      productDescription(names.ar, "ar"),
      productDescription(names.en, "en"),
    );
  }

  const articleInsert = db.prepare(`
    INSERT INTO articles (
      slug, image_url, title_ku, title_ar, title_en,
      excerpt_ku, excerpt_ar, excerpt_en, content_ku, content_ar, content_en
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      image_url=excluded.image_url, title_ku=excluded.title_ku, title_ar=excluded.title_ar,
      title_en=excluded.title_en, excerpt_ku=excluded.excerpt_ku, excerpt_ar=excluded.excerpt_ar,
      excerpt_en=excluded.excerpt_en, content_ku=excluded.content_ku,
      content_ar=excluded.content_ar, content_en=excluded.content_en
  `);
  translations.en.care.forEach((englishArticle, index) => {
    const localized = {
      ckb: translations.ckb.care[index],
      ar: translations.ar.care[index],
      en: englishArticle,
    };
    articleInsert.run(
      `care-${String(index + 1).padStart(2, "0")}`,
      `img/${careImages[index]}`,
      localized.ckb[0], localized.ar[0], localized.en[0],
      localized.ckb[1], localized.ar[1], localized.en[1],
      localized.ckb[2].join("\n\n"), localized.ar[2].join("\n\n"), localized.en[2].join("\n\n"),
    );
  });

  const videoInsert = db.prepare(`
    INSERT INTO videos (
      video_url, thumbnail_url, title_ku, title_ar, title_en,
      desc_ku, desc_ar, desc_en, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(video_url) DO UPDATE SET
      thumbnail_url=excluded.thumbnail_url, title_ku=excluded.title_ku,
      title_ar=excluded.title_ar, title_en=excluded.title_en,
      desc_ku=excluded.desc_ku, desc_ar=excluded.desc_ar,
      desc_en=excluded.desc_en, sort_order=excluded.sort_order
  `);
  videoIds.forEach((id, index) => {
    const ckb = translations.ckb.care[index];
    const ar = translations.ar.care[index];
    const en = translations.en.care[index];
    videoInsert.run(
      `https://www.youtube.com/watch?v=${id}`,
      `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      ckb[0], ar[0], en[0], ckb[1], ar[1], en[1], index + 1,
    );
  });

  const teamInsert = db.prepare(`
    INSERT INTO team_members (name, email, photo_url, bio_ku, bio_ar, bio_en, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
      name=excluded.name, photo_url=excluded.photo_url, bio_ku=excluded.bio_ku,
      bio_ar=excluded.bio_ar, bio_en=excluded.bio_en, sort_order=excluded.sort_order
  `);
  const emails = ["igashbin720@gmail.com", "zhinojabbar1@gmail.com"];
  const photos = ["img/gashe.jpg", "img/zhwan.jpg"];
  db.prepare("DELETE FROM team_members WHERE email NOT IN (?, ?)").run(...emails);
  for (let index = 0; index < emails.length; index += 1) {
    teamInsert.run(
      translations.en.team[index][0],
      emails[index],
      photos[index],
      translations.ckb.team[index][1],
      translations.ar.team[index][1],
      translations.en.team[index][1],
      index + 1,
    );
  }

  const promotionInsert = db.prepare(`
    INSERT INTO promotions (
      slug, title_ku, title_ar, title_en, subtitle_ku, subtitle_ar, subtitle_en,
      badge_text_ku, badge_text_ar, badge_text_en, link_url, is_active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title_ku=excluded.title_ku, title_ar=excluded.title_ar, title_en=excluded.title_en,
      subtitle_ku=excluded.subtitle_ku, subtitle_ar=excluded.subtitle_ar, subtitle_en=excluded.subtitle_en,
      badge_text_ku=excluded.badge_text_ku, badge_text_ar=excluded.badge_text_ar,
      badge_text_en=excluded.badge_text_en, link_url=excluded.link_url, sort_order=excluded.sort_order
  `);
  const promotions = [
    ["weekly-pick", "title", "body", "label", "krren.html"],
    ["delivery", "deliveryTitle", "deliveryBody", "deliveryBadge", "darbara.html"],
  ];
  promotions.forEach((entry, index) => {
    const [slug, titleKey, subtitleKey, badgeKey, link] = entry;
    promotionInsert.run(
      slug,
      translations.ckb.promo[titleKey], translations.ar.promo[titleKey], translations.en.promo[titleKey],
      translations.ckb.promo[subtitleKey], translations.ar.promo[subtitleKey], translations.en.promo[subtitleKey],
      translations.ckb.promo[badgeKey], translations.ar.promo[badgeKey], translations.en.promo[badgeKey],
      link, index + 1,
    );
  });
}

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password || password === "change-this-before-use") {
    throw new Error("Set ADMIN_USERNAME and a private ADMIN_PASSWORD in .env before seeding.");
  }
  if (password.length < 9) throw new Error("ADMIN_PASSWORD must be at least 9 characters.");
  const hash = await bcrypt.hash(password, 12);
  db.prepare(`
    INSERT INTO admins (username, password_hash) VALUES (?, ?)
    ON CONFLICT(username) DO UPDATE SET password_hash=excluded.password_hash
  `).run(username, hash);
}

async function main() {
  try {
    seedContent();
    await seedAdmin();
    const counts = {
      products: db.prepare("SELECT COUNT(*) AS count FROM products").get().count,
      articles: db.prepare("SELECT COUNT(*) AS count FROM articles").get().count,
      videos: db.prepare("SELECT COUNT(*) AS count FROM videos").get().count,
      team: db.prepare("SELECT COUNT(*) AS count FROM team_members").get().count,
      promotions: db.prepare("SELECT COUNT(*) AS count FROM promotions").get().count,
    };
    console.log("Seed complete:", counts);
  } finally {
    db.close();
  }
}

main().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
});
