"use strict";

const assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");

const root = path.resolve(__dirname, "../..");

async function unusedPort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const port = listener.address().port;
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return port;
}

test("seeded API, authenticated administration, order stock, and contact flow", { timeout: 60000 }, async () => {
  const tempDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "flower-shop-api-"));
  const databasePath = path.join(tempDirectory, "test.sqlite");
  const port = await unusedPort();
  const environment = Object.assign({}, process.env, {
    DATABASE_PATH: databasePath,
    JWT_SECRET: "test-secret-for-local-api-test-only-45-chars",
    ADMIN_USERNAME: "test-admin",
    ADMIN_PASSWORD: "test-admin-password-123",
    SEED_STOCK_QTY: "10",
    PORT: String(port),
    NODE_ENV: "test",
  });
  let serverProcess;
  let uploadedFilePath = "";

  try {
    execFileSync(process.execPath, ["server/seed.js"], { cwd: root, env: environment, stdio: "pipe" });
    execFileSync(process.execPath, ["server/seed.js"], { cwd: root, env: environment, stdio: "pipe" });
    serverProcess = spawn(process.execPath, ["server/app.js"], { cwd: root, env: environment, stdio: "ignore" });
    const baseUrl = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let attempt = 0; attempt < 50; attempt += 1) {
      try {
        const response = await fetch(`${baseUrl}/api/products`);
        if (response.ok) { ready = true; break; }
      } catch (_error) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
    assert.equal(ready, true, "server should start and accept API requests");

    const get = async (url, cookie) => {
      const response = await fetch(`${baseUrl}${url}`, { headers: cookie ? { Cookie: cookie } : {} });
      const json = response.status === 204 ? null : await response.json().catch(() => null);
      return { response, json };
    };
    const products = await get("/api/products");
    const articles = await get("/api/articles");
    const videos = await get("/api/videos");
    const team = await get("/api/team");
    assert.equal(products.json.data.length, 68);
    const filteredProducts = await get("/api/products?category=roses&sort=price_asc");
    assert.ok(filteredProducts.json.data.every((row) => row.category === "roses"));
    assert.ok(filteredProducts.json.data[0].price_iqd <= filteredProducts.json.data.at(-1).price_iqd);
    assert.ok((await get("/api/products?featured=true")).json.data.every((row) => row.is_featured));
    assert.equal(articles.json.data.length, 12);
    assert.equal(videos.json.data.length, 12);
    assert.equal(team.json.data.length, 2);
    assert.deepEqual(team.json.data.map((member) => member.email).sort(), ["igashbin720@gmail.com", "zhinojabbar1@gmail.com"]);
    assert.equal((await get("/api/admin/stats")).response.status, 401);

    const login = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "test-admin", password: "test-admin-password-123" }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie").split(";")[0];
    assert.equal((await get("/api/admin/me", cookie)).json.data.username, "test-admin");

    const product = products.json.data[0];
    const originalStock = product.stock_qty;
    const orderResponse = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: "Test Customer",
        phone: "07709712540",
        city_address: "Kalar, test address",
        notes: "Integration test",
        items: [{ product_id: product.id, quantity: 2 }],
      }),
    });
    const order = await orderResponse.json();
    assert.equal(orderResponse.status, 201);
    assert.match(order.data.order_code, /^FS-\d{8}-[A-F0-9]{10}$/);
    assert.equal(order.data.total_iqd, product.price_iqd * 2);

    const excessiveOrder = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: "Test Customer", phone: "07709712540", city_address: "Kalar",
        items: [{ product_id: product.id, quantity: originalStock }],
      }),
    });
    assert.equal(excessiveOrder.status, 400);
    const refreshedProducts = await get("/api/admin/products", cookie);
    assert.equal(refreshedProducts.json.data.find((row) => row.id === product.id).stock_qty, originalStock - 2);
    execFileSync(process.execPath, ["server/seed.js"], { cwd: root, env: environment, stdio: "pipe" });
    const reseededProducts = await get("/api/admin/products", cookie);
    assert.equal(reseededProducts.json.data.length, 68);
    assert.equal(reseededProducts.json.data.find((row) => row.id === product.id).stock_qty, originalStock - 2);

    const contact = await fetch(`${baseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test Customer", contact_info: "test@example.com", subject: "Test", message: "Stored contact message" }),
    });
    assert.equal(contact.status, 201);
    const messages = await get("/api/admin/messages", cookie);
    assert.equal(messages.json.data[0].message, "Stored contact message");

    const orders = await get("/api/admin/orders", cookie);
    const createdOrder = orders.json.data.find((row) => row.order_code === order.data.order_code);
    const statusUpdate = await fetch(`${baseUrl}/api/admin/orders/${createdOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ status: "confirmed" }),
    });
    assert.equal(statusUpdate.status, 200);

    const imageBytes = fs.readFileSync(path.join(root, "img", "gashe.jpg"));
    const form = new FormData();
    form.set("slug", "integration-upload");
    form.set("category", "mixed");
    form.set("type", "natural");
    form.set("price_iqd", "12000");
    form.set("stock_qty", "2");
    form.set("is_featured", "0");
    form.set("name_ku", "تاقیکردنەوە");
    form.set("name_ar", "اختبار");
    form.set("name_en", "Integration test");
    form.set("desc_ku", "");
    form.set("desc_ar", "");
    form.set("desc_en", "");
    form.set("image", new File([imageBytes], "portrait.jpg", { type: "image/jpeg" }));
    const uploadResponse = await fetch(`${baseUrl}/api/admin/products`, { method: "POST", headers: { Cookie: cookie }, body: form });
    const uploaded = await uploadResponse.json();
    assert.equal(uploadResponse.status, 201);
    assert.match(uploaded.data.image_url, /^\/uploads\/[a-f0-9-]+\.jpg$/);
    uploadedFilePath = path.join(root, "server", "uploads", path.basename(uploaded.data.image_url));
    assert.equal((await fetch(`${baseUrl}${uploaded.data.image_url}`)).status, 200);

    const stats = await get("/api/admin/stats", cookie);
    assert.equal(stats.json.data.revenue_iqd, product.price_iqd * 2);
    const deleteUpload = await fetch(`${baseUrl}/api/admin/products/${uploaded.data.id}`, { method: "DELETE", headers: { Cookie: cookie } });
    assert.equal(deleteUpload.status, 204);
    assert.equal((await get("/server/db.js")).response.status, 404);

    const articleBody = {
      slug: "integration-care",
      image_url: "img/f1.webp",
      title_ku: "چاودێری",
      title_ar: "العناية",
      title_en: "Care test",
      excerpt_ku: "پوختە",
      excerpt_ar: "ملخص",
      excerpt_en: "Test excerpt",
      content_ku: "ناوەڕۆک",
      content_ar: "المحتوى",
      content_en: "Test content",
    };
    const createdArticleResponse = await fetch(`${baseUrl}/api/admin/articles`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify(articleBody),
    });
    const createdArticle = await createdArticleResponse.json();
    assert.equal(createdArticleResponse.status, 201);
    const updateArticle = await fetch(`${baseUrl}/api/admin/articles/${createdArticle.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ title_en: "Updated care test" }),
    });
    assert.equal((await updateArticle.json()).data.title_en, "Updated care test");
    assert.equal((await fetch(`${baseUrl}/api/admin/articles/${createdArticle.data.id}`, { method: "DELETE", headers: { Cookie: cookie } })).status, 204);

    const videoBody = {
      video_url: "https://www.youtube.com/watch?v=Z0XyTest001",
      thumbnail_url: "https://i.ytimg.com/vi/Z0XyTest001/hqdefault.jpg",
      title_ku: "ڤیدیۆ",
      title_ar: "فيديو",
      title_en: "Video test",
      desc_ku: "وەسف",
      desc_ar: "وصف",
      desc_en: "Test description",
      sort_order: 2,
    };
    const createdVideoResponse = await fetch(`${baseUrl}/api/admin/videos`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify(videoBody),
    });
    const createdVideo = await createdVideoResponse.json();
    assert.equal(createdVideoResponse.status, 201);
    assert.equal((await fetch(`${baseUrl}/api/admin/videos/${createdVideo.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ sort_order: 3 }),
    })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/admin/videos/${createdVideo.data.id}`, { method: "DELETE", headers: { Cookie: cookie } })).status, 204);

    const promotionBody = {
      slug: "integration-promo",
      title_ku: "پێشکەش",
      title_ar: "عرض",
      title_en: "Promotion test",
      subtitle_ku: "وردەکاری",
      subtitle_ar: "تفاصيل",
      subtitle_en: "Test details",
      badge_text_ku: "نوێ",
      badge_text_ar: "جديد",
      badge_text_en: "New",
      link_url: "krren.html",
      is_active: 1,
      sort_order: 10,
    };
    const createdPromoResponse = await fetch(`${baseUrl}/api/admin/promotions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify(promotionBody),
    });
    const createdPromo = await createdPromoResponse.json();
    assert.equal(createdPromoResponse.status, 201);
    assert.equal((await fetch(`${baseUrl}/api/promotions`)).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/admin/promotions/${createdPromo.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ is_active: 0 }),
    })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/admin/promotions/${createdPromo.data.id}`, { method: "DELETE", headers: { Cookie: cookie } })).status, 204);

    const message = messages.json.data[0];
    assert.equal((await fetch(`${baseUrl}/api/admin/messages/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ is_read: true }),
    })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/admin/messages/${message.id}`, { method: "DELETE", headers: { Cookie: cookie } })).status, 204);
  } finally {
    if (serverProcess && serverProcess.exitCode === null) {
      const exited = new Promise((resolve) => serverProcess.once("exit", resolve));
      serverProcess.kill("SIGTERM");
      await exited;
    }
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) fs.rmSync(uploadedFilePath);
    if (fs.existsSync(tempDirectory)) fs.rmSync(tempDirectory, { recursive: true, force: true });
  }
});
