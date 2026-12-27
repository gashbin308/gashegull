(function () {
  "use strict";

  const translations = window.FlowerShopTranslations;
  const catalog = window.FlowerShopCatalog;
  const page = document.body.dataset.page || "home";
  const languageKey = "flower-shop-language";
  const themeKey = "flower-shop-theme";
  const cartKey = "flower-shop-cart";
  const videoIds = [
    "CHeJ1nNSeuw",
    "a4F-ybrfQmc",
    "cybRHHInHug",
    "1UkrYhhtX34",
    "ItbC03gecdw",
    "1GJnoWdKiLw",
    "XcZVY2NbEFk",
    "d5o3VCeMNTs",
    "ZI3xxHjs0gA",
    "MNeI8m4ycVo",
    "zrk9eETsLEA",
    "Ub976UXEACY",
  ];
  const careImages = [
    "f1.webp",
    "flower_yellow.avif",
    "nn4.webp",
    "nn5.jpg",
    "m1.jpg",
    "flower1.jpg",
    "f3.jpg",
    "nn6.jpg",
    "mmm.jpg",
    "f2.jpeg",
    "nn2.jpg",
    "flower_yellow2.jpg",
  ];
  let productCatalog = {
    shop: catalog.shop.slice(),
    natural: catalog.natural.slice(),
    artificial: catalog.artificial.slice(),
    latest: catalog.latest.slice(),
  };
  let allProducts = productCatalog.shop.concat(productCatalog.natural, productCatalog.artificial, productCatalog.latest);
  let careData = null;
  let videoData = null;
  let teamData = null;
  let promotionData = null;
  let apiNotice = "";
  let isApiLoading = true;
  let language = readStorage(languageKey) || "ckb";
  let theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  let cart = loadCart();
  let activeFilter = "all";
  let searchTerm = "";
  let sortOrder = "default";
  let slideIndex = 0;
  let slideTimer = 0;
  let toastTimer = 0;
  let pendingOrder = null;

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      console.warn("Local storage is unavailable.", error);
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn("Could not save site preferences.", error);
      return false;
    }
  }

  function loadCart() {
    const stored = readStorage(cartKey);
    if (!stored) return [];
    try {
      const value = JSON.parse(stored);
      if (!Array.isArray(value)) throw new TypeError("Cart data must be an array.");
      return value.filter(function (item) {
        return item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0;
      });
    } catch (error) {
      console.warn("Saved cart data is invalid and has been ignored.", error);
      return [];
    }
  }

  function t(path) {
    return path.split(".").reduce(function (value, key) {
      return value && value[key];
    }, translations[language]);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[char];
    });
  }

  function formatPrice(price) {
    const number = new Intl.NumberFormat(translations[language].locale).format(price);
    return number + " " + (language === "en" ? "IQD" : "د.ع");
  }

  function localizedValue(item, field) {
    const localeCode = language === "ckb" ? "ku" : language;
    return item[field + "_" + localeCode] || "";
  }

  function productPrice(product) {
    return Number(product.price_iqd === undefined ? product.price : product.price_iqd);
  }

  function productImage(product) {
    return product.image_url || ("img/" + product.image);
  }

  function productName(product) {
    const localizedName = localizedValue(product, "name");
    if (localizedName) return localizedName;
    const pottedPlants = ["mmm.jpg", "m1.jpg", "m2.jpg", "m3.jpg"];
    if (pottedPlants.includes(product.image)) return translations[language].productNames[9];
    if (product.type === "artificial") return translations[language].productNames[10];
    if (product.tag === "lilies") return translations[language].productNames[1];
    if (product.tag === "roses") return translations[language].productNames[0];
    if (product.tag === "other") return translations[language].productNames[8];
    return translations[language].productNames[5];
  }

  function currentProductList() {
    if (page === "natural") return productCatalog.natural;
    if (page === "artificial") return productCatalog.artificial;
    return productCatalog.shop;
  }

  function renderHeader() {
    const activePage = page === "natural" || page === "artificial" ? "flowers" : page;
    const links = [
      ["home", "home.html"],
      ["shop", "krren.html"],
      ["care", "zanyare.html"],
      ["videos", "videos.html"],
      ["contact", "darbara.html"],
      ["about", "ema.html"],
    ];
    function renderLink(entry) {
      const key = entry[0];
      return '<li><a href="' + entry[1] + '"' + (activePage === key ? ' aria-current="page"' : "") + ">" + escapeHtml(t("nav." + key)) + "</a></li>";
    }
    const darkMode = theme === "dark";
    const flowerLink = '<li><details class="nav-dropdown"' + (activePage === "flowers" ? " open" : "") + '><summary>' + escapeHtml(t("nav.flowers")) + '</summary><ul class="nav-dropdown-menu"><li><a href="gulle_srwshty.html"' + (page === "natural" ? ' aria-current="page"' : "") + '>' + escapeHtml(t("nav.natural")) + '</a></li><li><a href="gulle_dastkrd.html"' + (page === "artificial" ? ' aria-current="page"' : "") + ">" + escapeHtml(t("nav.artificial")) + "</a></li></ul></details></li>";
    const linkMarkup = links.slice(0, 2).map(renderLink).join("") + flowerLink + links.slice(2).map(renderLink).join("");
    document.getElementById("site-header").innerHTML =
      '<header class="site-header"><nav class="site-nav container" aria-label="' + escapeHtml(t("nav.home")) + '">' +
      '<a class="brand" href="home.html" aria-label="' + escapeHtml(t("nav.home")) + '"><img src="img/logo hom.jpg" alt="' + escapeHtml(t("title")) + '" /></a>' +
      '<button class="menu-toggle" type="button" aria-expanded="false" aria-label="' + escapeHtml(t("nav.menu")) + '" data-action="toggle-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg></button>' +
      '<ul class="nav-links" id="primary-menu">' + linkMarkup + "</ul>" +
      '<div class="nav-tools"><a class="nav-login-button" href="admin.html">' + escapeHtml(t("nav.login")) + '</a>' +
      '<button class="icon-button" type="button" aria-label="' + escapeHtml(t("nav.cart")) + '" data-action="open-cart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L22 8H6"></path><circle cx="10" cy="20" r="1"></circle><circle cx="18" cy="20" r="1"></circle></svg><span class="cart-count" data-cart-count>' + cartItemCount() + "</span></button>" +
      '<label class="sr-only" for="language-select">' + escapeHtml(t("nav.language")) + "</label>" +
      '<select class="language-select" id="language-select" aria-label="' + escapeHtml(t("nav.language")) + '"><option value="ckb"' + (language === "ckb" ? " selected" : "") + '>کوردی</option><option value="ar"' + (language === "ar" ? " selected" : "") + '>العربية</option><option value="en"' + (language === "en" ? " selected" : "") + ">English</option></select>" +
      '<button class="icon-button theme-toggle" type="button" data-action="toggle-theme" aria-label="' + escapeHtml(t("theme.toggle")) + '" title="' + escapeHtml(t("theme.toggle")) + '" aria-pressed="' + darkMode + '"><svg class="theme-icon theme-icon--sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg><svg class="theme-icon theme-icon--moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"></path></svg></button></div></nav></header>';
  }

  function renderFooter() {
    document.getElementById("site-footer").innerHTML =
      '<footer class="site-footer"><div class="container"><div class="footer-grid"><section><div class="footer-brand"><img src="img/logo hom.jpg" alt="' + escapeHtml(t("title")) + '" /><h2>' + escapeHtml(t("footer.noteTitle")) + "</h2></div><p>" + escapeHtml(t("footer.note")) + '</p></section>' +
      '<section><h2>' + escapeHtml(t("footer.socials")) + '</h2><div class="footer-socials">' +
      '<a class="social-link" href="https://www.facebook.com/ga.sh.bin.467177?mibextid=ZbWKwL" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h4V4h-4a5 5 0 0 0-5 5v3H6v4h3v5h4v-5h4l1-4h-5V9a1 1 0 0 1 1-1Z"></path></svg>Facebook</a>' +
      '<a class="social-link" href="https://www.instagram.com/gashe_ahmad" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><path d="M17.5 6.5h.01"></path></svg>Instagram</a>' +
      '<a class="social-link" href="https://www.snapchat.com/add/gashbin2811" target="_blank" rel="noopener noreferrer" aria-label="Snapchat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-3 0-4 2.4-4 5v3c0 1-.7 1.4-1.4 1.4-.7 0-1.2-.3-1.7-.5-.5-.2-1 .1-1 .6 0 .7 1 1.3 2.1 1.5.4 1.4 1.8 2.2 3.2 2.5.5 1.3 1.4 2.2 2.8 2.2s2.3-.9 2.8-2.2c1.4-.3 2.8-1.1 3.2-2.5 1.1-.2 2.1-.8 2.1-1.5 0-.5-.5-.8-1-.6-.5.2-1 .5-1.7.5-.7 0-1.4-.4-1.4-1.4V8c0-2.6-1-5-4-5Z"></path></svg>Snapchat</a></div></section>' +
      '<section><h2>' + escapeHtml(t("footer.contact")) + '</h2><ul class="footer-contact"><li><a href="tel:+9647709712540">07709712540</a></li><li><a href="mailto:FlowerShop777@gmail.com">FlowerShop777@gmail.com</a></li><li>' + escapeHtml(t("footer.location")) + "</li></ul></section></div>" +
      '<div class="footer-bottom">© ' + new Date().getFullYear() + " Flower Shop. " + escapeHtml(t("footer.rights")) + "</div></div></footer>";
  }

  function productCard(product) {
    const name = productName(product);
    const category = product.tag || product.category;
    return '<article class="product-card" data-product-card data-product-id="' + product.id + '" data-tag="' + escapeHtml(category) + '">' +
      '<div class="product-image-wrap"><img class="product-image" src="' + escapeHtml(productImage(product)) + '" alt="' + escapeHtml(name) + '" loading="lazy" /><span class="product-category">' + escapeHtml(t("products." + product.type)) + "</span></div>" +
      '<div class="product-body"><h3>' + escapeHtml(name) + '</h3><p class="product-price">' + formatPrice(productPrice(product)) + '</p><div class="product-actions"><button class="button button--small button--outline" type="button" data-action="quick-view" data-id="' + product.id + '">' + escapeHtml(t("products.quick")) + '</button><button class="button button--small" type="button" data-action="add-cart" data-id="' + product.id + '">' + escapeHtml(t("products.add")) + "</button></div></div></article>";
  }

  function renderProductSection(products, options) {
    const heading = options.heading || "";
    const intro = options.intro || "";
    const toolbar = options.toolbar ? '<div class="product-toolbar"><input class="search-input" type="search" data-search value="' + escapeHtml(searchTerm) + '" placeholder="' + escapeHtml(t("products.search")) + '" aria-label="' + escapeHtml(t("products.search")) + '" /><label class="sr-only" for="sort-products">' + escapeHtml(t("products.sort")) + '</label><select class="sort-select" id="sort-products" data-sort><option value="default"' + (sortOrder === "default" ? " selected" : "") + ">" + escapeHtml(t("products.sort")) + '</option><option value="low"' + (sortOrder === "low" ? " selected" : "") + ">" + escapeHtml(t("products.lowHigh")) + '</option><option value="high"' + (sortOrder === "high" ? " selected" : "") + ">" + escapeHtml(t("products.highLow")) + "</option></select></div>" +
      '<div class="filter-list" role="group" aria-label="' + escapeHtml(t("products.category")) + '">' + ["all", "roses", "lilies", "mixed", "other"].map(function (tag) {
        return '<button class="filter-button' + (activeFilter === tag ? " is-active" : "") + '" type="button" data-filter="' + tag + '">' + escapeHtml(t("products." + tag)) + "</button>";
      }).join("") + "</div>" : "";
    const cards = products.length ? products.map(productCard).join("") : '<p class="empty-state">' + escapeHtml(t("products.empty")) + "</p>";
    return '<section class="section"><div class="container"><div class="section-heading"><h1>' + escapeHtml(heading) + "</h1><p>" + escapeHtml(intro) + "</p></div>" + toolbar + '<div class="product-grid" data-product-grid data-products="' + options.listName + '">' + cards + "</div></div></section>";
  }

  function homePage() {
    const slides = [
      "df.png",
      "nn1.webp",
      "flower1.jpg",
    ];
    const hero = '<section class="hero" aria-label="' + escapeHtml(t("home.title")) + '" aria-roledescription="carousel"><div class="hero-slides">' + slides.map(function (image, index) {
      return '<div class="hero-slide' + (index === 0 ? " is-active" : "") + '" aria-hidden="' + (index !== 0) + '"><img class="hero-image" src="img/' + image + '" alt=""' + (index === 0 ? "" : ' loading="lazy"') + " /></div>";
    }).join("") + '</div><button class="hero-arrow hero-arrow--prev" type="button" data-action="slide-prev" aria-label="' + escapeHtml(t("misc.previousSlide")) + '">‹</button><button class="hero-arrow hero-arrow--next" type="button" data-action="slide-next" aria-label="' + escapeHtml(t("misc.nextSlide")) + '">›</button><div class="hero-dots">' + slides.map(function (_, index) {
      return '<button class="hero-dot' + (index === 0 ? " is-active" : "") + '" type="button" data-slide="' + index + '" aria-pressed="' + (index === 0) + '" aria-label="' + escapeHtml(t("misc.slide")) + " " + (index + 1) + '"></button>';
    }).join("") + '</div><div class="hero-inner"><div class="hero-copy"><p class="hero-kicker">' + escapeHtml(t("home.badge")) + "</p><h1>" + escapeHtml(t("home.title")) + "</h1><p>" + escapeHtml(t("home.body")) + '</p><a class="button button--light" href="krren.html">' + escapeHtml(t("home.shop")) + "</a></div></div></section>";
    const features = translations[language].features.map(function (feature, index) {
      return '<article class="feature-card"><span class="feature-mark" aria-hidden="true">' + ["✿", "↗", "♡", "✓"][index] + "</span><h3>" + escapeHtml(feature[0]) + "</h3><p>" + escapeHtml(feature[1]) + "</p></article>";
    }).join("");
    const promo = promotionData && promotionData.length === 0 ? "" :
      '<section class="section section--compact"><div class="container promo-grid">' + renderPromotions() + "</div></section>";
    return hero +
      '<section class="section"><div class="container intro-panel"><div class="section-heading"><h2>' + escapeHtml(t("home.introTitle")) + "</h2><p>" + escapeHtml(t("home.introBody")) + "</p></div><h2 class=\"section-heading\">" + escapeHtml(t("home.featuresTitle")) + '</h2><div class="feature-grid">' + features + "</div></div></section>" +
      promo +
      renderProductSection(productCatalog.latest, { heading: t("home.latest"), intro: "", toolbar: false, listName: "latest" }) +
      '<p class="container" style="text-align:center"><a class="button" href="krren.html">' + escapeHtml(t("home.browse")) + "</a></p>";
  }

  function renderPromotions() {
    if (!promotionData || !promotionData.length) {
      return '<article class="promo-card"><p class="promo-label">' + escapeHtml(t("promo.label")) + "</p><h3>" + escapeHtml(t("promo.title")) + "</h3><p>" + escapeHtml(t("promo.body")) + '</p><a class="button button--small button--outline" href="krren.html">' + escapeHtml(t("home.browse")) + '</a></article><article class="promo-card"><p class="promo-label">' + escapeHtml(t("promo.deliveryBadge")) + "</p><h3>" + escapeHtml(t("promo.deliveryTitle")) + "</h3><p>" + escapeHtml(t("promo.deliveryBody")) + '</p><a class="button button--small button--light" href="darbara.html">' + escapeHtml(t("home.browse")) + "</a></article>";
    }
    return promotionData.map(function (promotion, index) {
      return '<article class="promo-card"><p class="promo-label">' + escapeHtml(localizedValue(promotion, "badge_text")) + "</p><h3>" + escapeHtml(localizedValue(promotion, "title")) + "</h3><p>" + escapeHtml(localizedValue(promotion, "subtitle")) + '</p><a class="button button--small ' + (index ? "button--light" : "button--outline") + '" href="' + escapeHtml(promotion.link_url) + '">' + escapeHtml(t("home.browse")) + "</a></article>";
    }).join("");
  }

  function shopPage() {
    let products = currentProductList().slice();
    if (page === "shop" && activeFilter !== "all") products = products.filter(function (product) { return (product.tag || product.category) === activeFilter; });
    if (searchTerm) {
      const needle = searchTerm.toLocaleLowerCase(translations[language].locale);
      products = products.filter(function (product) { return productName(product).toLocaleLowerCase(translations[language].locale).includes(needle); });
    }
    if (sortOrder === "low") products.sort(function (a, b) { return productPrice(a) - productPrice(b); });
    if (sortOrder === "high") products.sort(function (a, b) { return productPrice(b) - productPrice(a); });
    const title = page === "natural" ? t("pages.naturalTitle") : page === "artificial" ? t("pages.artificialTitle") : t("pages.shopTitle");
    const dataName = page === "natural" ? "natural" : page === "artificial" ? "artificial" : "shop";
    return renderProductSection(products, { heading: title, intro: t("pages.shopIntro"), toolbar: true, listName: dataName });
  }

  function carePage() {
    const articles = getCareItems();
    return '<section class="section"><div class="container"><div class="section-heading"><h1>' + escapeHtml(t("pages.careTitle")) + "</h1><p>" + escapeHtml(t("pages.careIntro")) + '</p></div><div class="care-grid">' + articles.map(function (article, index) {
      const image = article.image_url || ("img/" + careImages[index]);
      return '<article class="care-card"><img class="care-image" src="' + escapeHtml(image) + '" alt="' + escapeHtml(article[0]) + '" loading="lazy" /><div class="care-content"><h2>' + escapeHtml(article[0]) + "</h2><p>" + escapeHtml(article[1]) + '</p><button class="button button--small" type="button" data-action="care-modal" data-index="' + index + '">' + escapeHtml(t("misc.read")) + "</button></div></article>";
    }).join("") + "</div></div></section>";
  }

  function getCareItems() {
    if (!careData) return translations[language].care.map(function (article) { return article; });
    return careData.map(function (article) {
      return [
        localizedValue(article, "title"),
        localizedValue(article, "excerpt"),
        localizedValue(article, "content").split(/\n{2,}/).filter(Boolean),
        article.image_url,
      ];
    });
  }

  function videosPage() {
    const items = videoData || videoIds.map(function (videoId, index) {
      const article = translations[language].care[index];
      return { video_url: "https://www.youtube.com/watch?v=" + videoId, title_ku: translations.ckb.care[index][0], title_ar: translations.ar.care[index][0], title_en: translations.en.care[index][0], desc_ku: translations.ckb.care[index][1], desc_ar: translations.ar.care[index][1], desc_en: translations.en.care[index][1] };
    });
    const cards = items.map(function (video) {
      const idMatch = video.video_url.match(/[?&]v=([A-Za-z0-9_-]+)/) || video.video_url.match(/youtu\.be\/([A-Za-z0-9_-]+)/);
      if (!idMatch) return "";
      const videoId = idMatch[1];
      return '<article class="video-card"><div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + escapeHtml(videoId) + '?controls=1&amp;playsinline=1&amp;rel=0" title="' + escapeHtml(localizedValue(video, "title")) + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><div class="video-content"><h2>' + escapeHtml(localizedValue(video, "title")) + "</h2><p>" + escapeHtml(localizedValue(video, "desc")) + '</p><a href="' + escapeHtml(video.video_url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(t("pages.videosOpen")) + "</a></div></article>";
    }).join("");
    return '<section class="section"><div class="container"><div class="section-heading"><h1>' + escapeHtml(t("pages.videosTitle")) + "</h1><p>" + escapeHtml(t("pages.videosIntro")) + '</p></div><div class="videos-grid">' + cards + "</div></div></section>";
  }

  function aboutPage() {
    const team = teamData || translations[language].team.map(function (member, index) {
      return { name: member[0], email: member[2], photo_url: ["img/gashe.jpg", "img/zhwan.jpg"][index], bio_ku: translations.ckb.team[index][1], bio_ar: translations.ar.team[index][1], bio_en: translations.en.team[index][1] };
    });
    return '<section class="about-banner"><div class="container"><h1>' + escapeHtml(t("pages.aboutTitle")) + "</h1><p>" + escapeHtml(t("pages.aboutIntro")) + '</p></div></section><section class="section"><div class="container"><div class="team-grid">' + team.map(function (member) {
      return '<article class="team-card"><img class="team-photo" src="' + escapeHtml(member.photo_url) + '" alt="' + escapeHtml(member.name) + '" loading="lazy" /><h2>' + escapeHtml(member.name) + "</h2><p>" + escapeHtml(localizedValue(member, "bio")) + '</p><a href="mailto:' + escapeHtml(member.email) + '">' + escapeHtml(t("contact.email")) + ": " + escapeHtml(member.email) + "</a></article>";
    }).join("") + "</div></div></section>";
  }

  function contactPage() {
    return '<section class="section"><div class="container"><div class="section-heading"><h1>' + escapeHtml(t("pages.contactTitle")) + "</h1><p>" + escapeHtml(t("pages.contactIntro")) + '</p></div><div class="contact-layout"><aside class="contact-info"><h2>' + escapeHtml(t("footer.contact")) + '</h2><ul class="contact-list"><li>☎ <a href="tel:+9647709712540">07709712540</a></li><li>✉ <a href="mailto:FlowerShop777@gmail.com">FlowerShop777@gmail.com</a></li><li>⌖ ' + escapeHtml(t("contact.location")) + '</li><li><a href="https://www.facebook.com/ga.sh.bin.467177?mibextid=ZbWKwL" target="_blank" rel="noopener noreferrer">Facebook</a></li><li><a href="https://www.instagram.com/gashe_ahmad" target="_blank" rel="noopener noreferrer">Instagram</a></li><li><a href="https://www.snapchat.com/add/gashbin2811" target="_blank" rel="noopener noreferrer">Snapchat</a></li></ul></aside><form class="contact-form" id="contact-form"><div class="form-grid">' +
      field("firstName", t("contact.first"), "text", true, "given-name") +
      field("lastName", t("contact.last"), "text", true, "family-name") +
      field("email", t("contact.email"), "email", true, "email") +
      field("phone", t("contact.phone"), "tel", false, "tel") +
      '<div class="form-field form-field--full"><label for="contact-message">' + escapeHtml(t("contact.message")) + '</label><textarea id="contact-message" name="message" required></textarea></div></div><button class="button" type="submit">' + escapeHtml(t("contact.send")) + "</button></form></div></div></section>";
  }

  function field(name, label, type, required, autocomplete) {
    return '<div class="form-field"><label for="contact-' + name + '">' + escapeHtml(label) + '</label><input id="contact-' + name + '" name="' + name + '" type="' + type + '" autocomplete="' + autocomplete + '"' + (required ? " required" : "") + (type === "email" || type === "tel" ? ' dir="ltr"' : "") + " /></div>";
  }

  function renderMain() {
    const content = page === "home" ? homePage() :
      page === "shop" || page === "natural" || page === "artificial" ? shopPage() :
      page === "care" ? carePage() :
      page === "videos" ? videosPage() :
      page === "about" ? aboutPage() :
      contactPage();
    document.getElementById("main-content").innerHTML = content;
  }

  function renderOverlayRoot() {
    document.getElementById("site-overlays").innerHTML = "";
  }

  function renderSite() {
    const languageChooserOpen = !!document.querySelector("[data-overlay='language']");
    document.documentElement.lang = translations[language].locale;
    document.documentElement.dir = translations[language].dir;
    document.title = pageTitle();
    renderHeader();
    renderMain();
    if (isApiLoading) {
      const loadingText = language === "en" ? "Loading live shop content…" : language === "ar" ? "جارٍ تحميل محتوى المتجر المباشر…" : "ناوەڕۆکی زیندووی فرۆشگا بار دەکرێت…";
      document.getElementById("main-content").insertAdjacentHTML("afterbegin", '<p class="container api-notice" role="status"><span class="loading-spinner" aria-hidden="true"></span>' + escapeHtml(loadingText) + "</p>");
    } else if (apiNotice) {
      document.getElementById("main-content").insertAdjacentHTML("afterbegin", '<p class="container api-notice" role="status">' + escapeHtml(apiUnavailableMessage()) + "</p>");
    }
    renderFooter();
    renderOverlayRoot();
    if (languageChooserOpen && !readStorage(languageKey)) showLanguageChooser();
    bindCarousel();
    document.querySelector(".back-to-top").setAttribute("aria-label", t("misc.backTop"));
  }

  function pageTitle() {
    const titleKey = page === "home" ? "home.title" :
      page === "shop" ? "pages.shopTitle" :
      page === "natural" ? "pages.naturalTitle" :
      page === "artificial" ? "pages.artificialTitle" :
      page === "care" ? "pages.careTitle" :
      page === "videos" ? "pages.videosTitle" :
      page === "about" ? "pages.aboutTitle" : "pages.contactTitle";
    return t(titleKey) + " | " + t("title");
  }

  function setLanguage(nextLanguage, notify) {
    if (!translations[nextLanguage]) return;
    language = nextLanguage;
    writeStorage(languageKey, nextLanguage);
    renderSite();
    if (notify) toast(t("misc.toastLanguage"));
  }

  function setTheme(nextTheme, persist) {
    theme = nextTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    if (persist !== false) writeStorage(themeKey, theme);
    const toggle = document.querySelector("[data-action='toggle-theme']");
    if (toggle) toggle.setAttribute("aria-pressed", String(theme === "dark"));
  }

  function apiUnavailableMessage() {
    if (language === "en") return "Live content is unavailable. Showing the saved site content; start the local server to enable live orders and messages.";
    if (language === "ar") return "المحتوى المباشر غير متاح. تظهر نسخة الموقع المحفوظة؛ شغّلوا الخادم المحلي لتفعيل الطلبات والرسائل.";
    return "ناوەڕۆکی زیندوو بەردەست نییە. ناوەڕۆکی پاشەکەوتکراو پیشان دەدرێت؛ بۆ چالاککردنی داواکاری و پەیام، ڕاژەی ناوخۆیی بکەنەوە.";
  }

  async function loadApiData() {
    try {
      const responses = await Promise.all([
        apiRequest("/api/products"),
        apiRequest("/api/articles"),
        apiRequest("/api/videos"),
        apiRequest("/api/team"),
        apiRequest("/api/promotions"),
      ]);
      if (responses.some(function (data) { return !Array.isArray(data); })) throw new Error("The server returned incomplete site content.");
      const products = responses[0].map(function (product) {
        return Object.assign({}, product, { tag: product.category });
      });
      productCatalog = {
        shop: products.filter(function (product) { return product.slug.indexOf("shop-") === 0; }),
        natural: products.filter(function (product) { return product.slug.indexOf("natural-") === 0; }),
        artificial: products.filter(function (product) { return product.slug.indexOf("artificial-") === 0; }),
        latest: products.filter(function (product) { return product.is_featured; }),
      };
      allProducts = productCatalog.shop.concat(productCatalog.natural, productCatalog.artificial, productCatalog.latest);
      careData = responses[1];
      videoData = responses[2];
      teamData = responses[3];
      promotionData = responses[4];
      const migratedCart = cart.map(function (item) {
        const product = products.find(function (entry) { return entry.slug === item.id || String(entry.id) === String(item.id); });
        return product ? { id: product.id, quantity: item.quantity } : null;
      }).filter(Boolean);
      if (JSON.stringify(migratedCart) !== JSON.stringify(cart)) {
        cart = migratedCart;
        writeStorage(cartKey, JSON.stringify(cart));
      }
      apiNotice = "";
      isApiLoading = false;
    } catch (error) {
      isApiLoading = false;
      apiNotice = true;
      if (window.location.protocol !== "file:") console.warn("Live site content could not be loaded:", error.message);
    }
    renderSite();
  }

  function showLanguageChooser() {
    document.getElementById("site-overlays").innerHTML =
      '<div class="overlay" data-overlay="language"><section class="dialog-card language-dialog" role="dialog" aria-modal="true" aria-labelledby="language-title"><img src="img/logo hom.jpg" alt="' + escapeHtml(t("title")) + '" /><h1 id="language-title">' + escapeHtml(t("chooser.title")) + "</h1><p>" + escapeHtml(t("chooser.subtitle")) + '</p><div class="language-options"><button class="language-option" type="button" data-language="ckb">کوردی</button><button class="language-option" type="button" data-language="ar">العربية</button><button class="language-option" type="button" data-language="en">English</button></div></section></div>';
    document.body.classList.add("is-locked");
    document.querySelector("[data-language='ckb']").focus();
  }

  function toast(message) {
    const region = document.querySelector(".toast-region");
    if (!region) return;
    region.innerHTML = '<div class="toast" role="status">' + escapeHtml(message) + "</div>";
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { region.innerHTML = ""; }, 2800);
  }

  function findProduct(id) {
    return allProducts.find(function (product) { return String(product.id) === String(id); });
  }

  function cartItemCount() {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function saveCart() {
    writeStorage(cartKey, JSON.stringify(cart));
    document.querySelectorAll("[data-cart-count]").forEach(function (badge) {
      badge.textContent = cartItemCount();
    });
    const drawer = document.querySelector("[data-cart-items]");
    if (drawer) renderCartContents(drawer);
  }

  function addToCart(id) {
    const product = findProduct(id);
    if (!product) {
      console.error("Could not find product:", id);
      return;
    }
    id = product.id;
    const existing = cart.find(function (item) { return String(item.id) === String(id); });
    if (existing) existing.quantity += 1;
    else cart.push({ id: id, quantity: 1 });
    saveCart();
    toast(productName(product) + " — " + t("cart.added"));
  }

  function cartContentsMarkup() {
    const validItems = cart.map(function (item) {
      return { item: item, product: findProduct(item.id) };
    }).filter(function (entry) { return entry.product; });
    if (!validItems.length) return '<p class="cart-empty">' + escapeHtml(t("cart.empty")) + "</p>";
    return validItems.map(function (entry) {
      const product = entry.product;
      const item = entry.item;
      return '<article class="cart-row"><img src="' + escapeHtml(productImage(product)) + '" alt="" /><div><h3>' + escapeHtml(productName(product)) + '</h3><p>' + formatPrice(productPrice(product) * item.quantity) + '</p><div class="quantity-controls"><button type="button" data-action="quantity" data-id="' + product.id + '" data-delta="-1" aria-label="' + escapeHtml(t("cart.minus")) + '">−</button><span>' + item.quantity + '</span><button type="button" data-action="quantity" data-id="' + product.id + '" data-delta="1" aria-label="' + escapeHtml(t("cart.plus")) + '">+</button></div></div><button class="cart-remove" type="button" data-action="remove-cart" data-id="' + product.id + '">' + escapeHtml(t("cart.remove")) + "</button></article>";
    }).join("");
  }

  function renderCartContents(target) {
    const validProducts = cart.map(function (item) {
      const product = findProduct(item.id);
      return product ? productPrice(product) * item.quantity : 0;
    });
    const total = validProducts.reduce(function (sum, price) { return sum + price; }, 0);
    target.innerHTML = cartContentsMarkup() + '<div class="cart-summary"><span>' + escapeHtml(t("cart.subtotal")) + '</span><span>' + formatPrice(total) + '</span></div><div class="cart-actions"><button class="button" type="button" data-action="checkout"' + (total === 0 ? " disabled" : "") + ">" + escapeHtml(t("cart.checkout")) + '</button><button class="button button--outline" type="button" data-action="clear-cart"' + (total === 0 ? " disabled" : "") + ">" + escapeHtml(t("cart.clear")) + "</button></div>";
  }

  function openCart() {
    document.getElementById("site-overlays").innerHTML = '<div class="overlay" data-overlay="cart"><section class="dialog-card drawer-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div class="drawer-heading"><h2 id="cart-title">' + escapeHtml(t("cart.title")) + '</h2><button class="icon-button dialog-close" type="button" data-action="close-overlay" aria-label="' + escapeHtml(t("cart.close")) + '">×</button></div><div data-cart-items></div></section></div>';
    document.body.classList.add("is-locked");
    renderCartContents(document.querySelector("[data-cart-items]"));
    document.querySelector(".dialog-close").focus();
  }

  function changeQuantity(id, delta) {
    const item = cart.find(function (entry) { return String(entry.id) === String(id); });
    if (!item) return;
    item.quantity += delta;
    if (item.quantity < 1) cart = cart.filter(function (entry) { return entry.id !== id; });
    saveCart();
  }

  function openQuickView(id) {
    const product = findProduct(id);
    if (!product) return;
    showDialog('<div class="quick-view"><img src="' + escapeHtml(productImage(product)) + '" alt="' + escapeHtml(productName(product)) + '" /><div><span class="product-category">' + escapeHtml(t("products." + product.type)) + '</span><h2>' + escapeHtml(productName(product)) + '</h2><p class="product-price">' + formatPrice(productPrice(product)) + '</p><p>' + escapeHtml(localizedValue(product, "desc") || t("home.introBody")) + '</p><button class="button" type="button" data-action="add-cart" data-id="' + product.id + '">' + escapeHtml(t("products.add")) + "</button></div></div>", "quick-view-dialog");
  }

  function openCareModal(index) {
    const article = getCareItems()[index];
    if (!article) return;
    const tips = article[2].map(function (tip) { return "<li>" + escapeHtml(tip) + "</li>"; }).join("");
    showDialog('<article class="care-modal"><h2>' + escapeHtml(article[0]) + "</h2><p>" + escapeHtml(article[1]) + "</p><h3>" + escapeHtml(t("misc.noVideo")) + '</h3><ul>' + tips + '</ul><a class="button button--outline" href="https://www.youtube.com/watch?v=' + videoIds[index] + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(t("misc.watch")) + "</a></article>");
  }

  function showDialog(content, extraClass) {
    document.getElementById("site-overlays").innerHTML = '<div class="overlay" data-overlay="dialog"><section class="dialog-card ' + (extraClass || "") + '" role="dialog" aria-modal="true"><button class="icon-button dialog-close" type="button" data-action="close-overlay" aria-label="' + escapeHtml(t("cart.close")) + '">×</button>' + content + "</section></div>";
    document.body.classList.add("is-locked");
    document.querySelector(".dialog-close").focus();
  }

  function openCheckout() {
    showDialog('<form id="checkout-form" class="checkout-form" novalidate><h2>' + escapeHtml(t("cart.checkout")) + '</h2><p>' + escapeHtml(t("misc.orderIntro")) + '</p><div class="form-grid">' +
      '<div class="form-field"><label for="order-name">' + escapeHtml(t("cart.name")) + '</label><input id="order-name" name="name" required autocomplete="name" /></div>' +
      '<div class="form-field"><label for="order-phone">' + escapeHtml(t("contact.phone")) + '</label><input id="order-phone" name="phone" type="tel" required autocomplete="tel" dir="ltr" /></div>' +
      '<div class="form-field"><label for="order-city">' + escapeHtml(t("cart.city")) + '</label><input id="order-city" name="city" required autocomplete="address-level2" /></div>' +
      '<div class="form-field"><label for="order-address">' + escapeHtml(t("cart.address")) + '</label><input id="order-address" name="address" required autocomplete="street-address" /></div>' +
      '<div class="form-field form-field--full"><label for="order-notes">' + escapeHtml(t("cart.notes")) + '</label><textarea id="order-notes" name="notes"></textarea></div></div><button class="button" type="submit">' + escapeHtml(t("cart.order")) + "</button></form>");
    document.querySelector("#order-name").focus();
  }

  function showOrderSummary() {
    if (!pendingOrder) return;
    showDialog('<section class="order-summary"><h2>' + escapeHtml(t("cart.confirmTitle")) + '</h2><ul>' + pendingOrder.lines.map(function (line) {
      return "<li>" + escapeHtml(line) + "</li>";
    }).join("") + '</ul><button class="button" type="button" data-action="send-order">' + escapeHtml(t("cart.order")) + "</button></section>");
  }

  async function apiRequest(url, options) {
    const response = await window.fetch(url, Object.assign({ credentials: "same-origin" }, options || {}));
    let payload = {};
    try {
      payload = await response.json();
    } catch (error) {
      if (response.status !== 204) throw new Error("The server returned an invalid response.");
    }
    if (!response.ok) throw new Error(payload.error || "The request could not be completed.");
    return payload.data;
  }

  async function placeOrder(order) {
    const button = document.querySelector("[data-action='send-order']");
    if (button) button.disabled = true;
    try {
      const result = await apiRequest("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: order.name,
          phone: order.phone,
          city_address: order.city + ", " + order.address,
          notes: order.notes,
          items: cart.map(function (item) { return { product_id: Number(item.id), quantity: item.quantity }; }),
        }),
      });
      pendingOrder = null;
      cart = [];
      saveCart();
      showDialog('<section class="order-summary"><h2>' + escapeHtml(t("cart.orderSuccess")) + '</h2><p><strong>' + escapeHtml(result.order_code) + '</strong></p><p>' + escapeHtml(t("cart.subtotal")) + ": " + formatPrice(result.total_iqd) + "</p></section>");
    } catch (error) {
      if (button) button.disabled = false;
      toast(error.message);
    }
  }

  function closeOverlay() {
    if (document.querySelector("[data-overlay='language']") && !readStorage(languageKey)) {
      writeStorage(languageKey, language);
    }
    document.getElementById("site-overlays").innerHTML = "";
    document.body.classList.remove("is-locked");
  }

  function bindCarousel() {
    const hero = document.querySelector(".hero");
    if (!hero) return;
    const slides = Array.from(hero.querySelectorAll(".hero-slide"));
    const dots = Array.from(hero.querySelectorAll(".hero-dot"));
    function showSlide(index) {
      slideIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, current) {
        const active = current === slideIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach(function (dot, current) { dot.classList.toggle("is-active", current === slideIndex); });
      dots.forEach(function (dot, current) { dot.setAttribute("aria-pressed", String(current === slideIndex)); });
    }
    hero.addEventListener("click", function (event) {
      const target = event.target.closest("[data-action], [data-slide]");
      if (!target) return;
      if (target.dataset.action === "slide-next") showSlide(slideIndex + 1);
      if (target.dataset.action === "slide-prev") showSlide(slideIndex - 1);
      if (target.dataset.slide !== undefined) showSlide(Number(target.dataset.slide));
    });
    let touchStart = 0;
    hero.addEventListener("touchstart", function (event) { touchStart = event.changedTouches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", function (event) {
      const delta = event.changedTouches[0].clientX - touchStart;
      const rtl = document.documentElement.dir === "rtl";
      const isNext = rtl ? delta > 0 : delta < 0;
      if (Math.abs(delta) > 45) showSlide(slideIndex + (isNext ? 1 : -1));
    }, { passive: true });
    hero.addEventListener("mouseenter", function () { window.clearInterval(slideTimer); });
    hero.addEventListener("mouseleave", startAutoplay);
    hero.addEventListener("focusin", function () { window.clearInterval(slideTimer); });
    hero.addEventListener("focusout", startAutoplay);
    function startAutoplay() {
      window.clearInterval(slideTimer);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        slideTimer = window.setInterval(function () { showSlide(slideIndex + 1); }, 5500);
      }
    }
    startAutoplay();
  }

  function refreshProductGrid() {
    const grid = document.querySelector("[data-product-grid]");
    if (!grid) return;
    let products = grid.dataset.products === "latest" ? productCatalog.latest.slice() : currentProductList().slice();
    if (activeFilter !== "all") {
      products = products.filter(function (product) { return (product.tag || product.category) === activeFilter; });
    }
    if (searchTerm) {
      const needle = searchTerm.toLocaleLowerCase(translations[language].locale);
      products = products.filter(function (product) { return productName(product).toLocaleLowerCase(translations[language].locale).includes(needle); });
    }
    if (sortOrder === "low") products.sort(function (a, b) { return productPrice(a) - productPrice(b); });
    if (sortOrder === "high") products.sort(function (a, b) { return productPrice(b) - productPrice(a); });
    grid.innerHTML = products.length ? products.map(productCard).join("") : '<p class="empty-state">' + escapeHtml(t("products.empty")) + "</p>";
    document.querySelectorAll("[data-filter]").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.filter === activeFilter);
    });
  }

  document.addEventListener("click", function (event) {
    const languageButton = event.target.closest("[data-language]");
    if (languageButton) {
      closeOverlay();
      setLanguage(languageButton.dataset.language, false);
      toast(t("misc.toastLanguage"));
      return;
    }
    const action = event.target.closest("[data-action]");
    if (action) {
      const actionName = action.dataset.action;
      if (actionName === "toggle-menu") {
        const menu = document.getElementById("primary-menu");
        const isOpen = menu.classList.toggle("is-open");
        action.setAttribute("aria-expanded", String(isOpen));
      } else if (actionName === "open-cart") openCart();
      else if (actionName === "toggle-theme") setTheme(theme === "dark" ? "light" : "dark");
      else if (actionName === "close-overlay") closeOverlay();
      else if (actionName === "add-cart") addToCart(action.dataset.id);
      else if (actionName === "quick-view") openQuickView(action.dataset.id);
      else if (actionName === "quantity") changeQuantity(action.dataset.id, Number(action.dataset.delta));
      else if (actionName === "remove-cart") {
        cart = cart.filter(function (item) { return String(item.id) !== String(action.dataset.id); });
        saveCart();
      } else if (actionName === "clear-cart") {
        cart = [];
        saveCart();
        toast(t("cart.cleared"));
      } else if (actionName === "checkout") openCheckout();
      else if (actionName === "send-order" && pendingOrder) placeOrder(pendingOrder);
      else if (actionName === "care-modal") openCareModal(Number(action.dataset.index));
      else if (actionName === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    }
    const filterButton = event.target.closest("[data-filter]");
    if (filterButton) {
      activeFilter = filterButton.dataset.filter;
      refreshProductGrid();
    }
    const overlay = event.target.closest(".overlay");
    if (overlay && event.target === overlay) closeOverlay();
  });

  document.addEventListener("change", function (event) {
    if (event.target.id === "language-select") setLanguage(event.target.value, true);
    if (event.target.matches("[data-sort]")) {
      sortOrder = event.target.value;
      refreshProductGrid();
    }
  });

  document.addEventListener("input", function (event) {
    if (event.target.matches("[data-search]")) {
      searchTerm = event.target.value.trim();
      refreshProductGrid();
    }
  });

  document.addEventListener("submit", function (event) {
    if (event.target.id === "contact-form") {
      event.preventDefault();
      if (!event.target.reportValidity()) return;
      const data = new FormData(event.target);
      const form = event.target;
      apiRequest("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: [data.get("firstName"), data.get("lastName")].filter(Boolean).join(" "),
          contact_info: data.get("email") || data.get("phone"),
          subject: t("nav.contact"),
          message: [data.get("message"), data.get("phone") ? t("contact.phone") + ": " + data.get("phone") : ""].filter(Boolean).join("\n\n"),
        }),
      }).then(function () {
        form.reset();
        toast(t("contact.sent"));
      }).catch(function (error) {
        toast(error.message);
      });
    }
    if (event.target.id === "checkout-form") {
      event.preventDefault();
      if (!event.target.reportValidity()) return;
      const data = new FormData(event.target);
      const rows = cart.map(function (item) {
        const product = findProduct(item.id);
        return product ? productName(product) + " x" + item.quantity + " — " + formatPrice(productPrice(product) * item.quantity) : "";
      }).filter(Boolean);
      const total = cart.reduce(function (sum, item) {
        const product = findProduct(item.id);
        return sum + (product ? productPrice(product) * item.quantity : 0);
      }, 0);
      rows.push(t("cart.subtotal") + ": " + formatPrice(total));
      rows.push(t("cart.name") + ": " + data.get("name"));
      rows.push(t("contact.phone") + ": " + data.get("phone"));
      rows.push(t("cart.city") + ": " + data.get("city"));
      rows.push(t("cart.address") + ": " + data.get("address"));
      rows.push(t("cart.notes") + ": " + data.get("notes"));
      pendingOrder = {
        lines: rows,
        name: data.get("name"),
        phone: data.get("phone"),
        city: data.get("city"),
        address: data.get("address"),
        notes: data.get("notes"),
      };
      showOrderSummary();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && document.querySelector(".overlay")) closeOverlay();
  });

  document.querySelector(".back-to-top").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("scroll", function () {
    document.querySelector(".back-to-top").classList.toggle("is-visible", window.scrollY > 500);
  }, { passive: true });
  window.addEventListener("storage", function (event) {
    if (event.key === cartKey) {
      cart = loadCart();
      document.querySelectorAll("[data-cart-count]").forEach(function (badge) { badge.textContent = cartItemCount(); });
      const drawer = document.querySelector("[data-cart-items]");
      if (drawer) renderCartContents(drawer);
    }
    if (event.key === languageKey && translations[event.newValue]) setLanguage(event.newValue, false);
    if (event.key === themeKey && (event.newValue === "dark" || event.newValue === "light")) setTheme(event.newValue, false);
  });

  renderSite();
  if (!readStorage(languageKey)) showLanguageChooser();
  loadApiData();
})();
