(function () {
  "use strict";

  const languageKey = "flower-shop-language";
  const themeKey = "flower-shop-theme";
  const dictionaries = {
    ckb: {
      title: "بەڕێوەبەرایەتی فرۆشگا", language: "زمان", loginTitle: "چوونەژوورەوەی بەڕێوەبەر",
      loginIntro: "بۆ بەردەوامبوون، زانیاریی بەڕێوەبەر بنووسە.", username: "ناوی بەکارهێنەر",
      password: "وشەی نهێنی", login: "چوونەژوورەوە", dashboard: "پانێڵی بەڕێوەبەر", logout: "چوونەدەرەوە",
      products: "بەرهەمەکان", pending: "داواکاریی چاوەڕوان", revenue: "داهات (د.ع)", unread: "پەیامی نەخوێندراو",
      videos: "ڤیدیۆکان", articles: "بابەتەکان", promotions: "پێشکەشەکان", orders: "داواکارییەکان", messages: "پەیامەکان",
      add: "زیادکردنی نوێ", edit: "دەستکاریکردن", delete: "سڕینەوە", save: "پاشەکەوتکردن",
      cancel: "پاشگەزبوونەوە", empty: "هیچ تۆمارێک نییە.", confirmDelete: "ئایا دڵنیایت لە سڕینەوە؟",
      saved: "پاشەکەوت کرا.", loggedOut: "چوویتە دەرەوە.", status: "دۆخ", name: "ناو",
      price: "نرخ", stock: "کۆگا", contact: "پەیوەندی", message: "پەیام", markRead: "خوێندراوە بکە",
      markUnread: "نەخوێندراو بکە", featured: "بەناوبانگ", imagePreview: "پێشبینی وێنە",
      sections: "بەشەکانی بەڕێوەبەرایەتی", themeToggle: "گۆڕینی دۆخی ڕووناکی و تاریکی", date: "بەروار",
      pendingStatus: "چاوەڕوان", confirmedStatus: "پەسەندکراو", deliveredStatus: "گەیەندراو", cancelledStatus: "هەڵوەشاوەتەوە",
      fields: { slug: "ناوی لاتینی", category: "جۆر", type: "بەرهەم", price_iqd: "نرخ بە دینار", stock_qty: "ژمارەی کۆگا", image_url: "بەستەری وێنە", image: "بارکردنی وێنە", name_ku: "ناو بە کوردی", name_ar: "ناو بە عەرەبی", name_en: "ناو بە ئینگلیزی", desc_ku: "وەسف بە کوردی", desc_ar: "وەسف بە عەرەبی", desc_en: "وەسف بە ئینگلیزی", title_ku: "ناونیشان بە کوردی", title_ar: "ناونیشان بە عەرەبی", title_en: "ناونیشان بە ئینگلیزی", excerpt_ku: "پوختە بە کوردی", excerpt_ar: "پوختە بە عەرەبی", excerpt_en: "پوختە بە ئینگلیزی", content_ku: "ناوەڕۆک بە کوردی", content_ar: "ناوەڕۆک بە عەرەبی", content_en: "ناوەڕۆک بە ئینگلیزی", video_url: "بەستەری ڤیدیۆ", thumbnail_url: "بەستەری وێنەی پێشەکی", sort_order: "ڕیز", link_url: "بەستەری داواکاری", subtitle_ku: "وردەکاری بە کوردی", subtitle_ar: "وردەکاری بە عەرەبی", subtitle_en: "وردەکاری بە ئینگلیزی", badge_text_ku: "ناونیشانی بچووک بە کوردی", badge_text_ar: "ناونیشانی بچووک بە عەرەبی", badge_text_en: "ناونیشانی بچووک بە ئینگلیزی", is_active: "چالاک", is_featured: "بەناوبانگ" },
    },
    ar: {
      title: "إدارة متجر الزهور", language: "اللغة", loginTitle: "دخول المسؤول",
      loginIntro: "أدخل بيانات المسؤول للمتابعة.", username: "اسم المستخدم", password: "كلمة المرور",
      login: "دخول", dashboard: "لوحة الإدارة", logout: "تسجيل الخروج", products: "المنتجات",
      pending: "الطلبات المعلقة", revenue: "الإيرادات (د.ع)", unread: "الرسائل غير المقروءة",
      videos: "الفيديوهات", articles: "المقالات", promotions: "العروض", orders: "الطلبات", messages: "الرسائل",
      add: "إضافة جديد", edit: "تعديل", delete: "حذف", save: "حفظ", cancel: "إلغاء",
      empty: "لا توجد سجلات.", confirmDelete: "هل تريدون الحذف؟", saved: "تم الحفظ.",
      loggedOut: "تم تسجيل الخروج.", status: "الحالة", name: "الاسم", price: "السعر",
      stock: "المخزون", contact: "معلومات التواصل", message: "الرسالة", markRead: "تحديد كمقروءة",
      markUnread: "تحديد كغير مقروءة", featured: "مميز", imagePreview: "معاينة الصورة",
      sections: "أقسام الإدارة", themeToggle: "تبديل الوضع الفاتح والداكن", date: "التاريخ",
      pendingStatus: "معلق", confirmedStatus: "مؤكد", deliveredStatus: "تم التوصيل", cancelledStatus: "ملغي",
      fields: { slug: "المعرّف", category: "الفئة", type: "النوع", price_iqd: "السعر بالدينار", stock_qty: "الكمية", image_url: "رابط الصورة", image: "رفع صورة", name_ku: "الاسم بالكردية", name_ar: "الاسم بالعربية", name_en: "الاسم بالإنجليزية", desc_ku: "الوصف بالكردية", desc_ar: "الوصف بالعربية", desc_en: "الوصف بالإنجليزية", title_ku: "العنوان بالكردية", title_ar: "العنوان بالعربية", title_en: "العنوان بالإنجليزية", excerpt_ku: "الملخص بالكردية", excerpt_ar: "الملخص بالعربية", excerpt_en: "الملخص بالإنجليزية", content_ku: "المحتوى بالكردية", content_ar: "المحتوى بالعربية", content_en: "المحتوى بالإنجليزية", video_url: "رابط الفيديو", thumbnail_url: "رابط الصورة المصغرة", sort_order: "الترتيب", link_url: "رابط الإجراء", subtitle_ku: "التفاصيل بالكردية", subtitle_ar: "التفاصيل بالعربية", subtitle_en: "التفاصيل بالإنجليزية", badge_text_ku: "شارة بالكردية", badge_text_ar: "شارة بالعربية", badge_text_en: "شارة بالإنجليزية", is_active: "نشط", is_featured: "مميز" },
    },
    en: {
      title: "Flower Shop Admin", language: "Language", loginTitle: "Admin sign in",
      loginIntro: "Enter the admin credentials to continue.", username: "Username",
      password: "Password", login: "Sign in", dashboard: "Admin dashboard", logout: "Sign out",
      products: "Products", pending: "Pending orders", revenue: "Revenue (IQD)",
      unread: "Unread messages", videos: "Videos", articles: "Articles", orders: "Orders",
      promotions: "Promotions", messages: "Messages", add: "Add new", edit: "Edit", delete: "Delete", save: "Save",
      cancel: "Cancel", empty: "No records found.", confirmDelete: "Delete this record?",
      saved: "Saved.", loggedOut: "Signed out.", status: "Status", name: "Name",
      price: "Price", stock: "Stock", contact: "Contact", message: "Message",
      markRead: "Mark read", markUnread: "Mark unread", featured: "Featured", imagePreview: "Image preview",
      sections: "Admin sections", themeToggle: "Toggle light and dark mode", date: "Date",
      pendingStatus: "Pending", confirmedStatus: "Confirmed", deliveredStatus: "Delivered", cancelledStatus: "Cancelled",
      fields: { slug: "Slug", category: "Category", type: "Type", price_iqd: "Price in IQD", stock_qty: "Stock quantity", image_url: "Image URL", image: "Upload image", name_ku: "Name (Kurdish)", name_ar: "Name (Arabic)", name_en: "Name (English)", desc_ku: "Description (Kurdish)", desc_ar: "Description (Arabic)", desc_en: "Description (English)", title_ku: "Title (Kurdish)", title_ar: "Title (Arabic)", title_en: "Title (English)", excerpt_ku: "Excerpt (Kurdish)", excerpt_ar: "Excerpt (Arabic)", excerpt_en: "Excerpt (English)", content_ku: "Content (Kurdish)", content_ar: "Content (Arabic)", content_en: "Content (English)", video_url: "Video URL", thumbnail_url: "Thumbnail URL", sort_order: "Sort order", link_url: "Action URL", subtitle_ku: "Details (Kurdish)", subtitle_ar: "Details (Arabic)", subtitle_en: "Details (English)", badge_text_ku: "Badge (Kurdish)", badge_text_ar: "Badge (Arabic)", badge_text_en: "Badge (English)", is_active: "Active", is_featured: "Featured" },
    },
  };
  const localeInfo = { ckb: ["ckb-IQ", "rtl"], ar: ["ar-IQ", "rtl"], en: ["en", "ltr"] };
  const resources = {
    products: { endpoint: "products", fields: ["slug", "category", "type", "price_iqd", "stock_qty", "image_url", "image", "is_featured", "name_ku", "name_ar", "name_en", "desc_ku", "desc_ar", "desc_en"] },
    articles: { endpoint: "articles", fields: ["slug", "image_url", "title_ku", "title_ar", "title_en", "excerpt_ku", "excerpt_ar", "excerpt_en", "content_ku", "content_ar", "content_en"] },
    videos: { endpoint: "videos", fields: ["video_url", "thumbnail_url", "title_ku", "title_ar", "title_en", "desc_ku", "desc_ar", "desc_en", "sort_order"] },
    promotions: { endpoint: "promotions", fields: ["slug", "title_ku", "title_ar", "title_en", "subtitle_ku", "subtitle_ar", "subtitle_en", "badge_text_ku", "badge_text_ar", "badge_text_en", "link_url", "is_active", "sort_order"] },
  };
  let language = localStorage.getItem(languageKey) || "ckb";
  let activeTab = "orders";
  let records = [];
  let noticeTimer = 0;
  const $ = (selector, root) => (root || document).querySelector(selector);
  const t = (key) => dictionaries[language][key] || key;

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[character]));
  }

  async function request(url, options) {
    const response = await fetch(url, Object.assign({ credentials: "same-origin" }, options || {}));
    let payload = {};
    if (response.status !== 204) {
      try { payload = await response.json(); } catch (_error) { throw new Error("Invalid server response."); }
    }
    if (!response.ok) throw new Error(payload.error || "Request failed.");
    return payload.data;
  }

  function showNotice(message, isError) {
    const element = $("#admin-notice");
    element.textContent = message;
    element.classList.toggle("admin-error", !!isError);
    element.hidden = false;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => { element.hidden = true; }, 4000);
  }

  function applyLanguage() {
    const [htmlLang, direction] = localeInfo[language] || localeInfo.ckb;
    document.documentElement.lang = htmlLang;
    document.documentElement.dir = direction;
    $("#admin-language").value = language;
    document.querySelectorAll("[data-copy]").forEach((element) => { element.textContent = t(element.dataset.copy); });
    $("#admin-theme-toggle").setAttribute("aria-label", t("themeToggle"));
    $("#admin-tabs").setAttribute("aria-label", t("sections"));
    document.title = t("title");
  }

  function applyTheme(theme, persist) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    $("#admin-theme-toggle").setAttribute("aria-pressed", String(next === "dark"));
    if (persist) localStorage.setItem(themeKey, next);
  }

  function showLogin() {
    $("#admin-login").hidden = false;
    $("#admin-dashboard").hidden = true;
  }

  function showDashboard(admin) {
    $("#admin-login").hidden = true;
    $("#admin-dashboard").hidden = false;
    $("#admin-identity").textContent = admin.username;
    loadStats().then(() => loadTab(activeTab)).catch((error) => showNotice(error.message, true));
  }

  async function loadStats() {
    const stats = await request("/api/admin/stats");
    const labels = [
      ["orders", t("orders"), stats.orders],
      ["pending", t("pending"), stats.pending_orders],
      ["revenue", t("revenue"), new Intl.NumberFormat(localeInfo[language][0]).format(stats.revenue_iqd)],
      ["products", t("products"), stats.products],
      ["unread", t("unread"), stats.unread_messages],
      ["videos", t("videos"), stats.videos],
      ["articles", t("articles"), stats.articles],
    ];
    $("#admin-stats").innerHTML = labels.map((item) => '<article class="admin-stat"><span>' + escapeHtml(item[1]) + '</span><strong>' + escapeHtml(item[2]) + "</strong></article>").join("");
  }

  function tabNames() {
    return ["orders", "products", "articles", "videos", "promotions", "messages"];
  }

  function renderTabs() {
    $("#admin-tabs").innerHTML = tabNames().map((tab) =>
      '<button type="button" class="' + (tab === activeTab ? "is-active" : "") + '" data-admin-tab="' + tab + '">' + escapeHtml(t(tab)) + "</button>",
    ).join("");
  }

  function labelFor(field) {
    return dictionaries[language].fields[field] || field;
  }

  function activeLocalized(row, prefix) {
    const code = language === "ckb" ? "ku" : language;
    return row[prefix + "_" + code] || "";
  }

  function recordTitle(row) {
    return activeLocalized(row, "name") || activeLocalized(row, "title") || row.customer_name || row.name || row.slug || row.order_code || row.video_url || "";
  }

  function resourceTable() {
    const heading = t(activeTab);
    const canCreate = !!resources[activeTab];
    let rows = "";
    if (activeTab === "orders") {
      rows = records.map((row) => '<tr><td>' + escapeHtml(row.order_code) + "</td><td>" + escapeHtml(row.customer_name) + "<br />" + escapeHtml(row.phone) + "</td><td>" + escapeHtml(new Intl.NumberFormat(localeInfo[language][0]).format(row.total_iqd)) + " IQD</td><td><select class=\"admin-status\" data-order-status=\"" + row.id + "\">" + ["pending", "confirmed", "delivered", "cancelled"].map((status) => '<option value="' + status + '"' + (row.status === status ? " selected" : "") + ">" + escapeHtml(t(status + "Status")) + "</option>").join("") + "</select></td><td>" + escapeHtml(row.created_at) + "</td></tr>").join("");
    } else if (activeTab === "messages") {
      rows = records.map((row) => '<tr><td>' + escapeHtml(row.name) + (row.is_read ? "" : " •") + "</td><td>" + escapeHtml(row.contact_info) + "</td><td>" + escapeHtml(row.subject) + "</td><td>" + escapeHtml(row.message) + '</td><td><div class="admin-row-actions"><button type="button" data-message-read="' + row.id + '" data-read="' + (row.is_read ? "1" : "0") + '">' + escapeHtml(row.is_read ? t("markUnread") : t("markRead")) + '</button><button type="button" class="admin-danger" data-delete-message="' + row.id + '">' + escapeHtml(t("delete")) + "</button></div></td></tr>").join("");
    } else {
      rows = records.map((row) => {
        const detail = activeTab === "products" ? new Intl.NumberFormat(localeInfo[language][0]).format(row.price_iqd) + " IQD · " + row.stock_qty :
          activeTab === "videos" ? row.video_url : row.slug;
        return '<tr><td>' + escapeHtml(recordTitle(row)) + "</td><td>" + escapeHtml(detail) + '</td><td><div class="admin-row-actions"><button type="button" data-edit="' + row.id + '">' + escapeHtml(t("edit")) + '</button><button type="button" class="admin-danger" data-delete="' + row.id + '">' + escapeHtml(t("delete")) + "</button></div></td></tr>";
      }).join("");
    }
    const headers = activeTab === "orders" ? [t("orders"), t("contact"), t("price"), t("status"), t("date")] :
      activeTab === "messages" ? [t("name"), t("contact"), t("title"), t("message"), t("status")] :
      [t("name"), activeTab === "products" ? t("price") + " / " + t("stock") : "Details", t("status")];
    return '<div class="admin-content-heading"><h2>' + escapeHtml(heading) + "</h2>" +
      (canCreate ? '<button class="button button--small" type="button" data-create>' + escapeHtml(t("add")) + "</button>" : "") +
      '</div><div class="admin-table-wrap"><table class="admin-table"><thead><tr>' + headers.map((header) => "<th>" + escapeHtml(header) + "</th>").join("") + "</tr></thead><tbody>" +
      (rows || '<tr><td colspan="' + headers.length + '">' + escapeHtml(t("empty")) + "</td></tr>") +
      "</tbody></table></div>";
  }

  async function loadTab(tab) {
    activeTab = tab;
    renderTabs();
    $("#admin-content").innerHTML = '<p class="empty-state">' + escapeHtml(t(tab)) + "</p>";
    const resource = resources[tab];
    const data = await request("/api/admin/" + (resource ? resource.endpoint : tab));
    if (activeTab !== tab) return;
    records = data;
    $("#admin-content").innerHTML = resourceTable();
  }

  function fieldMarkup(field, value) {
    const isImage = field === "image";
    const isCheckbox = field === "is_featured" || field === "is_active";
    const isArea = /^(desc|excerpt|content|subtitle|badge_text)_/.test(field);
    const wide = isArea || field === "image_url" || field === "video_url" || field === "thumbnail_url";
    let control;
    if (isImage) {
      control = '<input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-image-input />';
    } else if (isCheckbox) {
      control = '<input name="' + field + '" type="checkbox" value="1"' + (value ? " checked" : "") + " />";
    } else if (isArea) {
      control = '<textarea name="' + field + '">' + escapeHtml(value) + "</textarea>";
    } else {
      const type = field === "price_iqd" || field === "stock_qty" || field === "sort_order" ? "number" : "text";
      control = '<input name="' + field + '" type="' + type + '" value="' + escapeHtml(value) + '"' + (type === "number" ? ' min="0"' : "") + (field === "slug" ? " required" : "") + " />";
    }
    return '<div class="' + (wide ? "admin-field--wide" : "") + '">' +
      (isCheckbox ? '<label class="admin-check">' + control + "<span>" + escapeHtml(labelFor(field)) + "</span></label>" :
        "<label>" + escapeHtml(labelFor(field)) + control + "</label>") + "</div>";
  }

  function openEditor(record) {
    const resource = resources[activeTab];
    const formFields = resource.fields.map((field) => formMarkupValue(field, record)).join("");
    const editor = document.createElement("div");
    editor.className = "admin-editor";
    editor.setAttribute("role", "presentation");
    editor.innerHTML = '<section class="admin-editor-card" role="dialog" aria-modal="true" aria-labelledby="editor-title"><div class="admin-editor-heading"><h2 id="editor-title">' + escapeHtml(record ? t("edit") : t("add")) + " — " + escapeHtml(t(activeTab)) + '</h2><button type="button" class="icon-button" data-editor-close aria-label="' + escapeHtml(t("cancel")) + '">×</button></div><form data-editor-form><div class="admin-editor-grid">' + formFields + '</div><img class="admin-image-preview" alt="' + escapeHtml(t("imagePreview")) + '" src="' + escapeHtml(record && record.image_url || "") + '" ' + (record && record.image_url ? "" : "hidden") + ' /><div class="admin-row-actions"><button class="button" type="submit">' + escapeHtml(t("save")) + '</button><button class="button button--outline" type="button" data-editor-close>' + escapeHtml(t("cancel")) + "</button></div></form></section>";
    $("#admin-content").appendChild(editor);
    editor.dataset.id = record ? record.id : "";
    editor.addEventListener("click", (event) => { if (event.target === editor || event.target.closest("[data-editor-close]")) editor.remove(); });
    const fileInput = $("[data-image-input]", editor);
    if (fileInput) fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const preview = $(".admin-image-preview", editor);
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    });
    $("[data-editor-form]", editor).addEventListener("submit", (event) => {
      event.preventDefault();
      saveRecord(editor, record).catch((error) => showNotice(error.message, true));
    });
    $("[name='slug']", editor)?.focus();
  }

  function formMarkupValue(field, record) {
    let value = record ? record[field] : "";
    if (!record && field === "stock_qty") value = "10";
    if (!record && field === "is_active") value = "1";
    if (!record && field === "sort_order") value = "0";
    return fieldMarkup(field, value);
  }

  async function saveRecord(editor, record) {
    const resource = resources[activeTab];
    const form = $("[data-editor-form]", editor);
    const formData = new FormData(form);
    const fields = {};
    resource.fields.forEach((field) => {
      if (field === "image") return;
      const input = form.elements.namedItem(field);
      fields[field] = input && input.type === "checkbox" ? input.checked : (formData.get(field) || "");
    });
    const file = formData.get("image");
    if (file && file.size) {
      formData.delete("image_url");
      resource.fields.forEach((field) => {
        if (field !== "image") formData.set(field, fields[field] === false ? "0" : String(fields[field]));
      });
    } else {
      const hasFileInput = resource.fields.includes("image");
      if (hasFileInput) formData.delete("image");
      Object.keys(fields).forEach((field) => {
        if (fields[field] === false) fields[field] = "0";
      });
    }
    const isMultipart = file && file.size;
    const responseData = isMultipart ? formData : JSON.stringify(fields);
    const result = await request("/api/admin/" + resource.endpoint + (record ? "/" + record.id : ""), {
      method: record ? "PATCH" : "POST",
      headers: isMultipart ? {} : { "Content-Type": "application/json" },
      body: responseData,
    });
    editor.remove();
    showNotice(t("saved"));
    await Promise.all([loadStats(), loadTab(activeTab)]);
    return result;
  }

  async function deleteRecord(id) {
    if (!window.confirm(t("confirmDelete"))) return;
    await request("/api/admin/" + resources[activeTab].endpoint + "/" + id, { method: "DELETE" });
    showNotice(t("saved"));
    await Promise.all([loadStats(), loadTab(activeTab)]);
  }

  async function updateOrder(id, status) {
    await request("/api/admin/orders/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: status }),
    });
    showNotice(t("saved"));
    await Promise.all([loadStats(), loadTab(activeTab)]);
  }

  async function updateMessage(id, isRead) {
    await request("/api/admin/messages/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read: !isRead }),
    });
    await Promise.all([loadStats(), loadTab(activeTab)]);
  }

  async function deleteMessage(id) {
    if (!window.confirm(t("confirmDelete"))) return;
    await request("/api/admin/messages/" + id, { method: "DELETE" });
    await Promise.all([loadStats(), loadTab(activeTab)]);
  }

  $("#admin-language").addEventListener("change", () => {
    language = $("#admin-language").value;
    localStorage.setItem(languageKey, language);
    applyLanguage();
    if (!$("#admin-dashboard").hidden) Promise.all([loadStats(), loadTab(activeTab)]).catch((error) => showNotice(error.message, true));
  });
  $("#admin-theme-toggle").addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
  });
  $("#admin-login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    request("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
    }).then(showDashboard).catch((error) => showNotice(error.message, true));
  });
  $("#admin-logout").addEventListener("click", () => {
    request("/api/admin/logout", { method: "POST" }).then(() => {
      showLogin();
      showNotice(t("loggedOut"));
    }).catch((error) => showNotice(error.message, true));
  });
  $("#admin-tabs").addEventListener("click", (event) => {
    const button = event.target.closest("[data-admin-tab]");
    if (button) loadTab(button.dataset.adminTab).catch((error) => showNotice(error.message, true));
  });
  $("#admin-content").addEventListener("click", (event) => {
    const createButton = event.target.closest("[data-create]");
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");
    const messageRead = event.target.closest("[data-message-read]");
    const messageDelete = event.target.closest("[data-delete-message]");
    if (createButton) openEditor(null);
    else if (editButton) openEditor(records.find((row) => String(row.id) === editButton.dataset.edit));
    else if (deleteButton) deleteRecord(deleteButton.dataset.delete).catch((error) => showNotice(error.message, true));
    else if (messageRead) updateMessage(messageRead.dataset.messageRead, messageRead.dataset.read === "1").catch((error) => showNotice(error.message, true));
    else if (messageDelete) deleteMessage(messageDelete.dataset.deleteMessage).catch((error) => showNotice(error.message, true));
  });
  $("#admin-content").addEventListener("change", (event) => {
    const selector = event.target.closest("[data-order-status]");
    if (selector) updateOrder(selector.dataset.orderStatus, selector.value).catch((error) => showNotice(error.message, true));
  });

  applyLanguage();
  applyTheme(document.documentElement.dataset.theme, false);
  request("/api/admin/session").then((admin) => admin ? showDashboard(admin) : showLogin()).catch((error) => {
    showLogin();
    showNotice(error.message, true);
  });
})();
