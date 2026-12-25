/* طَيف — تشغيل الموقع: اللغة، المنتجات، السلة، الطلب، الاختبار */
(function () {
  "use strict";
  var C = window.TAYF_CONFIG, I = window.TAYF_I18N, GOV = window.TAYF_GOVERNORATES;
  document.documentElement.classList.add("js");

  var lang = "ar";
  try { lang = localStorage.getItem("tayf-lang") === "en" ? "en" : "ar"; } catch (e) {}
  var PRODUCTS = (window.TAYF_PRODUCTS || []).slice();
  var REVIEWS = window.TAYF_REVIEWS || {}, SHIP = window.TAYF_SHIPPING || {};
  var DISC = Object.assign({}, window.TAYF_DISCOVERY || {});
  var page = document.body.getAttribute("data-page") || "";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- أدوات صغيرة ---------- */
  function brand() { return lang === "ar" ? C.brandAr : C.brandEn; }
  function t(key, vars) {
    var s = (I[lang] && I[lang][key]) || I.ar[key] || key;
    vars = Object.assign({ brand: brand(), year: new Date().getFullYear(), shipDays: numX(C.deliveryDays), exDays: numX(C.exchangeDays) }, vars || {});
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function num(n) { return Number(n).toLocaleString(lang === "ar" ? "ar-EG" : "en-US"); }
  function money(n) { return lang === "ar" ? num(n) + " " + C.currencyAr : C.currencyEn + " " + num(n); }
  /* رقم لسه ما اتحددش = [X] واضح، بدل ما نألف رقم */
  function isNum(v) { return typeof v === "number" && isFinite(v) && v >= 0; }
  function numX(v) { return isNum(v) ? num(v) : v ? String(v) : "[X]"; }
  function moneyX(v) { return isNum(v) ? money(v) : lang === "ar" ? "[X] " + C.currencyAr : C.currencyEn + " [X]"; }
  function hl(html) { return String(html).replace(/\[[^\[\]<>]+\]/g, '<span class="phx">$&</span>'); }
  function th(key, vars) { return hl(t(key, vars)); }
  function L(o) { return o ? (lang === "ar" ? o.ar : o.en) || o.ar || "" : ""; }
  /* في العربي: الاسم العربي كبير والفرنساوي صغير تحته. في الإنجليزي: الاسم الأوروبي ومعناه تحته */
  function pname(p) { return lang === "ar" ? p.nameAr || p.nameEn : p.nameEn || p.nameAr; }
  function palt(p) { return lang === "ar" ? (p.nameEn || "") : (p.meaningEn || p.nameAr || ""); }
  function pfull(p) { return p.nameEn && p.nameAr && p.nameEn !== p.nameAr ? p.nameEn + " (" + p.nameAr + ")" : p.nameEn || p.nameAr; }
  function pstory(p) { return (lang === "ar" ? p.storyAr : p.storyEn || p.storyAr) || ""; }
  /* النوتات الأساسية: أول مكون من القلب والبداية والقاعدة */
  function keyNotes(p) {
    var out = [];
    [p.heart, p.top, p.base].forEach(function (o) { var n = L(o).split("·")[0].trim(); if (n && out.indexOf(n) < 0) out.push(n); });
    return out.join(" · ");
  }
  function pdesc(p) { return lang === "ar" ? p.descAr : (p.descEn || p.descAr); }
  function byId(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; return null; }
  function minPrice(p) { return Math.min.apply(null, p.sizes.map(function (s) { return s.price; })); }
  function param(name) { return new URLSearchParams(location.search).get(name); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function waLink(text) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(text); }
  var MOOD_COLORS = { calm: "#D9D2C5", warm: "#C9A27E", fresh: "#A9B5A0", night: "#4A4038" };

  /* ---------- صور العطور ---------- */
  var SET_IMG = "assets/media/vials.jpg";
  function pimg(p, eager) {
    if (p && p.imgBottle) return '<img src="' + esc(p.imgBottle) + '" alt=""' + (eager ? "" : ' loading="lazy"') + ' decoding="async">' +
      (p.img && !eager ? '<img class="alt" src="' + esc(p.img) + '" alt="" loading="lazy" decoding="async"' + (p.focus ? ' style="object-position:' + esc(p.focus) + '"' : "") + ">" : "");
    return moodImg(p, eager);
  }
  function badgeChip(p) { return /^(best|new|limited)$/.test(p.badge || "") ? '<span class="p-badge b-' + p.badge + '">' + t("badge." + p.badge) + "</span>" : ""; }
  function moodImg(p, eager) {
    if (p && p.img) return '<img src="' + esc(p.img) + '" alt=""' + (eager ? "" : ' loading="lazy"') + ' decoding="async"' +
      (p.focus ? ' style="object-position:' + esc(p.focus) + '"' : "") + ">";
    return '<span class="ph" aria-hidden="true">' + esc(String((p && pname(p)) || "T").charAt(0)) + "</span>";
  }
  function badge(p) { return p.gender === "men" ? "Pour Homme" : p.gender === "women" ? "Pour Femme" : "Unisexe"; }
  function pips(n) {
    var s = '<span class="pips" aria-hidden="true">';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? "on" : "") + '"></i>';
    return s + '</span><span class="sr-only">' + t("p.of5", { n: num(n) }) + "</span>";
  }

  /* ---------- المنتجات من شيت Google (لو متوصل) ---------- */
  function truthy(v) { return v === true || /^(true|yes|1|نعم|ايوه|أيوه|متاح)$/i.test(String(v == null ? "" : v).trim()); }
  /* رقم من الشيت حتى لو مكتوب "1,200" أو بأرقام عربي */
  function toNum(v) {
    if (typeof v === "number") return v;
    return Number(String(v == null ? "" : v).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[,٬\s]/g, "")) || 0;
  }
  function fromRow(r) {
    if (!r || !r.id || !r.name_ar) return null;
    var sizes = [];
    if (toNum(r.price_50) > 0) sizes.push({ ml: 50, price: toNum(r.price_50) });
    if (toNum(r.price_100) > 0) sizes.push({ ml: 100, price: toNum(r.price_100) });
    if (!sizes.length) return null;
    return {
      id: String(r.id).trim(), nameAr: r.name_ar, nameEn: r.name_en || r.name_ar, meaningEn: r.meaning_en || "",
      img: String(r.image || "").trim(), video: String(r.video || "").trim(), focus: String(r.focus || "").trim(),
      mood: String(r.mood || "calm").trim(), gender: String(r.gender || "unisex").trim(), family: String(r.family || "").trim(),
      descAr: r.desc_ar || "", descEn: r.desc_en || "",
      top: { ar: r.top_ar, en: r.top_en }, heart: { ar: r.heart_ar, en: r.heart_en }, base: { ar: r.base_ar, en: r.base_en },
      longevity: Math.max(1, Math.min(5, Number(r.longevity) || 3)), sillage: Math.max(1, Math.min(5, Number(r.sillage) || 3)),
      badge: String(r.badge || "").trim(), price10: toNum(r.price_10) || null, priceRefill: toNum(r.price_refill) || null,
      imgBottle: String(r.image_bottle || "").trim(), imgBox: String(r.image_box || "").trim(),
      storyAr: r.story_ar || "", storyEn: r.story_en || "", ingredientsAr: r.ingredients_ar || "", ingredientsEn: r.ingredients_en || "",
      sizes: sizes, color: r.color || "#B89371", layerWith: r.layer_with || "",
      featured: truthy(r.featured), spotlight: truthy(r.spotlight), available: r.available === "" || r.available == null ? true : truthy(r.available)
    };
  }
  function loadProducts() {
    if (!C.sheetUrl) return Promise.resolve();
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
    return fetch(C.sheetUrl + "?action=products", ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok || !Array.isArray(j.products)) return;
        var list = [];
        j.products.forEach(function (r) {
          if (String(r.id).trim() === "discovery-set") {
            if (toNum(r.price_50) > 0) DISC.price = toNum(r.price_50);
            if (r.available !== "" && r.available != null) DISC.available = truthy(r.available);
            return;
          }
          var p = fromRow(r); if (p) list.push(p);
        });
        if (list.length) PRODUCTS = list;
        if (Array.isArray(j.reviews)) {
          REVIEWS = {};
          j.reviews.forEach(function (r) { (REVIEWS[r.product_id] = REVIEWS[r.product_id] || []).push(r); });
        }
      })
      .catch(function (e) { console.warn("TAYF: sheet products unavailable, using local list", e); })
      .then(function () { clearTimeout(timer); });
  }

  /* ---------- السلة ---------- */
  var CART_KEY = "tayf-cart";
  var form = { name: "", phone: "", gov: "", address: "", notes: "", gift: false, giftTo: "", card: "", wrap: false, s1: "", s2: "", coupon: "" };
  /* المحافظة وكارت الهدية بيفضلوا محفوظين بين الصفحات */
  try { form.gov = localStorage.getItem("tayf-gov") || ""; Object.assign(form, JSON.parse(localStorage.getItem("tayf-gift")) || {}); } catch (e) {}
  if (form.gov && !SHIP[form.gov]) form.gov = "";
  function keepForm() { try { localStorage.setItem("tayf-gov", form.gov); localStorage.setItem("tayf-gift", JSON.stringify({ gift: form.gift, giftTo: form.giftTo, card: form.card, wrap: form.wrap })); } catch (e) {} }
  function govSelect(id, cls) {
    return '<select id="' + id + '"' + (cls ? ' class="' + cls + '"' : "") + (id === "gov" ? ' required aria-describedby="gov-err"' : "") + '><option value="">' + t("co.gov.choose") + "</option>" +
      GOV.map(function (g) { return '<option value="' + esc(g[0]) + '"' + (form.gov === g[0] ? " selected" : "") + ">" + esc(lang === "ar" ? g[0] : g[1]) + "</option>"; }).join("") + "</select>";
  }
  function shipLine(tt) {
    if (!form.gov) return t("cart.pick");
    var d = shipFor(form.gov).days;
    return hl(moneyX(tt.ship)) + ' <small class="muted">· ' + hl(t("cart.days", { n: numX(d) })) + "</small>";
  }
  function sumRows(tt) {
    return '<div class="sum-row"><span>' + t("cart.subtotal") + "</span><span>" + money(tt.sub) + "</span></div>" +
      (form.gift && form.wrap ? '<div class="sum-row"><span>' + t("cart.wrap") + "</span><span>" + hl(moneyX(tt.wrap)) + "</span></div>" : "") +
      '<div class="sum-row"><span>' + t("cart.shipping") + '</span><span class="ship-v">' + shipLine(tt) + "</span></div>" +
      '<div class="sum-row total"><span>' + t("cart.total") + "</span><span>" + money(tt.total) + "</span></div>" +
      (tt.pend ? '<p class="pend">' + th("cart.pend") + "</p>" : "");
  }
  function getCart() { try { var c = JSON.parse(localStorage.getItem(CART_KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} updateCount(); renderCart(); }
  /* picks = العينات اللي اختارها العميل (طقم ٣ أو عينتين) */
  function addToCart(id, ml, qty, picks) {
    var c = getCart(), f = null, key = (picks || []).join("+");
    c.forEach(function (x) { if (x.id === id && x.ml === ml && (x.picks || []).join("+") === key) f = x; });
    if (f) f.qty += qty || 1; else { f = { id: id, ml: ml, qty: qty || 1 }; if (picks) f.picks = picks; c.push(f); }
    saveCart(c);
    var i = lineInfo(f);
    track("AddToCart", "add_to_cart", { currency: "EGP", value: i && isNum(i.price) ? i.price * (qty || 1) : undefined, content_ids: [id], content_type: "product", content_name: i ? i.name : id });
    var pn = $("#cartPanel");
    if (!pn) return toast(t("cart.added"));
    if (pn.hidden) openPanel("cartPanel");
    var pb = $(".panel-body", pn);
    if (pb && view === "cart") pb.insertAdjacentHTML("afterbegin", '<p class="added" role="status">✓ ' + t("cart.added") + "</p>");
  }
  function numOr(v) { return isNum(v) && v > 0 ? v : null; }
  function lineInfo(item) {
    if (item.id === DISC.id) return { name: lang === "ar" ? DISC.nameAr : DISC.nameEn, meta: t("disc.sample") + " × " + num(PRODUCTS.length), price: DISC.price, isSet: true, off: !DISC.available };
    if (item.id === "set3" || item.id === "pair") {
      var names = (item.picks || []).map(byId).filter(Boolean); if (!names.length) return null;
      return { name: t(item.id === "set3" ? "set3.name" : "pair2.name"), meta: names.map(pname).join(" · "), full: t(item.id === "set3" ? "set3.name" : "pair2.name") + " (" + names.map(function (x) { return x.nameEn || x.nameAr; }).join(" + ") + ")",
        price: numOr(item.id === "set3" ? C.sampleSet3Price : C.samplePairPrice), isSet: true };
    }
    var p = byId(item.id); if (!p) return null;
    if (item.ml === 10) return { p: p, name: pname(p), meta: t("size.mini"), price: numOr(p.price10), ml: 10, off: !p.available };
    if (item.ml === -1) return { p: p, name: pname(p), meta: t("size.refill"), price: numOr(p.priceRefill), ml: -1, off: !p.available };
    var s = null; p.sizes.forEach(function (z) { if (z.ml === item.ml) s = z; }); s = s || p.sizes[0];
    return { p: p, name: pname(p), meta: num(s.ml) + " " + t("p.ml"), price: s.price, ml: s.ml, off: !p.available };
  }
  function shipFor(gov) { var r = SHIP[gov] || {}; return { price: isNum(r.price) ? r.price : null, days: isNum(r.days) ? r.days : null }; }
  /* pend = فيه حاجة سعرها لسه [X] ومش داخلة في الإجمالي */
  function totals() {
    var sub = 0, count = 0, pend = false;
    getCart().forEach(function (it) { var i = lineInfo(it); if (i && !i.off) { if (i.price == null) pend = true; else sub += i.price * it.qty; count += it.qty; } });
    var ship = form.gov ? shipFor(form.gov).price : null, wrap = form.gift && form.wrap ? (isNum(C.giftWrapPrice) ? C.giftWrapPrice : null) : 0;
    if (wrap == null || (form.gov && ship == null)) pend = true;
    return { sub: sub, ship: ship, wrap: wrap, total: sub + (ship || 0) + (wrap || 0), count: count, pend: pend };
  }
  function updateCount() { var el = $("#cartCount"); if (el) el.textContent = totals().count ? num(totals().count) : ""; }

  /* ---------- الهيدر والفوتر ---------- */
  var NAV = [["shop.html", "nav.shop", "shop"], ["quiz.html", "nav.quiz", "quiz"], ["gift.html", "nav.gifts", "gift"], ["discovery.html", "nav.discovery", "discovery"], ["story.html", "nav.story", "story"]];
  var ICON_BAG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
  var ICON_MENU = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h12"/></svg>';
  var ICON_SUN = '<svg class="ic-sun" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></svg>';
  var ICON_MOON = '<svg class="ic-moon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/></svg>';
  var ICON_X = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* ---------- الوضع النهاري والليلي ---------- */
  var root = document.documentElement;
  function isLight() { return root.getAttribute("data-theme") === "light"; }
  function themeLabel() { return t(isLight() ? "theme.toNight" : "theme.toDay"); }
  function paintTheme() {
    var m = $('meta[name="theme-color"]'); if (m) m.content = isLight() ? "#F8F3EA" : "#0A0908";
    var b = $("[data-theme-toggle]"); if (b) { b.setAttribute("aria-label", themeLabel()); b.title = themeLabel(); }
    $all("[data-set-theme]").forEach(function (x) { x.setAttribute("aria-pressed", String((x.getAttribute("data-set-theme") === "light") === isLight())); });
  }
  function setTheme(light, from) {
    if (light === isLight()) return;
    function apply() {
      if (light) root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
      try { localStorage.setItem("tayf-theme", light ? "light" : "dark"); } catch (e) {}
      /* فيديوهات الوضع القديم تقف، والجديد يشتغل لو ظاهر */
      if (vio) $all("video[data-wired]").forEach(function (v) { var b = v.getBoundingClientRect(); vio.unobserve(v); vio.observe(v); if (!b.width) v.pause(); else if (b.top < innerHeight && b.bottom > 0) playSafe(v); });
      paintTheme();
    }
    if (reduceMotion || !document.startViewTransition || !from) return apply();
    /* النور بيتفتح دايرة من مكان الزرار */
    var r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("theme-vt");
    var vt = document.startViewTransition(apply);
    vt.ready.then(function () {
      root.animate({ clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + R + "px at " + x + "px " + y + "px)"] },
        { duration: 900, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(function () {});
    vt.finished.catch(function () {}).then(function () { root.classList.remove("theme-vt"); });
  }

  function renderHeader() {
    var h = $("#site-header"); if (!h) return;
    var links = NAV.map(function (n) {
      if (n[2] === "shop") return '<span class="has-mega"><a href="shop.html"' + (page === "shop" ? ' aria-current="page"' : "") + ">" + t("nav.shop") + '</a><button class="mega-btn" data-mega aria-expanded="false" aria-controls="mega" aria-label="' + t("nav.more") + '"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></button></span>';
      return '<a href="' + n[0] + '"' + (page === n[2] ? ' aria-current="page"' : "") + ">" + t(n[1]) + "</a>";
    }).join("");
    h.innerHTML =
      '<a class="skip" href="#main">' + (lang === "ar" ? "انتقل للمحتوى" : "Skip to content") + "</a>" +
      '<div class="bar" id="topbar">' + [1, 2, 3].map(function (n) { return '<p class="' + (n === barAt + 1 ? "on" : "") + '">' + th("bar." + n) + "</p>"; }).join("") + "</div>" +
      '<div class="wrap"><nav class="nav" aria-label="' + (lang === "ar" ? "القائمة الرئيسية" : "Main") + '">' +
      '<div style="display:flex;align-items:center;gap:8px"><button class="icon-btn menu-btn" data-open="menu" aria-label="' + t("nav.menu") + '">' + ICON_MENU + "</button>" +
      '<div class="nav-links">' + links + "</div></div>" +
      '<a class="logo" href="index.html" aria-label="' + esc(brand()) + " — " + t("nav.home") + '"><span class="logo-en gold-text">' + esc(C.brandEn) + '</span><span class="logo-sub">Maison de Parfum</span></a>' +
      '<div class="nav-actions"><button class="icon-btn theme-btn" data-theme-toggle aria-label="' + themeLabel() + '" title="' + themeLabel() + '">' + ICON_SUN + ICON_MOON + '</button><button class="lang-btn" data-lang aria-label="' + t("lang.label") + '">' + t("lang.switch") + "</button>" +
      '<button class="icon-btn" data-open="cart" aria-label="' + t("nav.cart") + '">' + ICON_BAG + '<span class="cart-count" id="cartCount" aria-live="polite"></span></button></div>' +
      "</nav></div>" + megaHtml();
    wireMega(h);
  }
  /* شريط واحد فوق بيقلّب بين ٣ جمل */
  var barAt = 0;
  if (!reduceMotion) setInterval(function () {
    var b = $("#topbar"); if (!b || document.hidden || b.matches(":hover")) return;
    barAt = (barAt + 1) % 3; $all("p", b).forEach(function (x, i) { x.classList.toggle("on", i === barAt); });
  }, 4200);
  function cats() {
    var by = function (g) { return PRODUCTS.filter(function (p) { return p.gender === g; }).slice(0, 5).map(function (p) { return ["product.html?id=" + encodeURIComponent(p.id), pname(p)]; }); };
    return [
      { k: "men", href: "shop.html?gender=men", img: "homme.jpg", sub: by("men") },
      { k: "women", href: "shop.html?gender=women", img: "femme.jpg", sub: by("women") },
      { k: "unisex", href: "shop.html?gender=unisex", img: "p-ambre.jpg", sub: by("unisex") },
      { k: "mood", href: "shop.html", img: "smoke.jpg", sub: ["calm", "warm", "fresh", "night"].map(function (m) { return ["shop.html?mood=" + m, t("mood." + m) + " · " + t("mood." + m + ".d")]; }) },
      { k: "set", href: "discovery.html", img: "vials.jpg", sub: [["discovery.html#build", t("mega.build")], ["discovery.html#full", t("mega.full")]] },
      { k: "gifts", href: "gift.html", img: "bg-goldfluid.jpg", sub: [["gift.html", t("mega.finder")], ["gift.html#gcard", t("mega.card")]] }
    ];
  }
  function megaHtml() {
    var c = cats();
    return '<div class="mega" id="mega"><div class="wrap mega-in"><div class="mega-tabs">' + c.map(function (x, i) { return '<a href="' + x.href + '" data-pane="' + i + '"' + (i ? "" : ' class="on"') + ">" + t("mega." + x.k) + "</a>"; }).join("") + "</div>" +
      c.map(function (x, i) {
        return '<div class="mega-pane' + (i ? "" : " on") + '"><div class="mega-sub">' + x.sub.map(function (a) { return '<a href="' + a[0] + '">' + esc(a[1]) + "</a>"; }).join("") + '<a class="text-link" href="shop.html">' + t("mega.all") + "</a></div>" +
          '<a class="mega-img is-night" href="' + x.href + '" tabindex="-1"><img src="assets/media/' + x.img + '" alt="" loading="lazy"><span><b>' + t("mega." + x.k) + "</b>" + t("mega." + x.k + ".c") + "</span></a></div>";
      }).join("") + "</div></div>";
  }
  function wireMega(h) {
    var m = $("#mega", h), w = $(".has-mega", h), b = $("[data-mega]", h), timer = null; if (!m || !w) return;
    function set(on) { clearTimeout(timer); m.classList.toggle("open", on); b.setAttribute("aria-expanded", String(on)); }
    function later(on, ms) { clearTimeout(timer); timer = setTimeout(function () { set(on); }, ms); }
    [w, m].forEach(function (x) {
      x.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") later(true, x === m ? 0 : 120); });
      x.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") later(false, 220); });
    });
    b.addEventListener("click", function () { set(!m.classList.contains("open")); });
    function pane(i) { $all("[data-pane]", m).forEach(function (a, k) { a.classList.toggle("on", k === i); }); $all(".mega-pane", m).forEach(function (a, k) { a.classList.toggle("on", k === i); }); }
    $all("[data-pane]", m).forEach(function (a, i) { a.addEventListener("pointerenter", function () { pane(i); }); a.addEventListener("focus", function () { pane(i); }); });
    h.addEventListener("focusout", function (e) { if (m.classList.contains("open") && e.relatedTarget && !m.contains(e.relatedTarget) && !w.contains(e.relatedTarget)) set(false); });
    h.addEventListener("keydown", function (e) { if (e.key === "Escape" && m.classList.contains("open")) { set(false); b.focus(); } });
    if (!wireMega.doc) { wireMega.doc = true; document.addEventListener("click", function (e) { var o = $("#mega.open"); if (o && !e.target.closest(".has-mega, #mega")) { o.classList.remove("open"); $("[data-mega]").setAttribute("aria-expanded", "false"); } }); }
  }
  function renderFooter() {
    var f = $("#site-footer"); if (!f) return;
    var links = '<a href="' + waLink(t("wa.question")) + '" target="_blank" rel="noopener">' + t("footer.whatsapp") + "</a>";
    if (C.instagram) links = '<a href="' + esc(C.instagram) + '" target="_blank" rel="noopener">' + t("footer.instagram") + "</a>" + links;
    if (C.tiktok) links = '<a href="' + esc(C.tiktok) + '" target="_blank" rel="noopener">' + t("footer.tiktok") + "</a>" + links;
    var mark = (page === "home" && !reduceMotion)
      ? '<div class="footer-mask" aria-hidden="true"><video muted loop playsinline preload="none" data-autoplay poster="assets/media/gold.jpg"><source src="assets/media/gold.mp4" type="video/mp4"></video><p class="footer-mask-txt">' + esc(C.brandEn) + "</p></div>"
      : '<p class="footer-mark gold-text" aria-hidden="true">' + esc(C.brandEn) + "</p>";
    f.innerHTML = '<footer class="footer">' + mark +
      '<p class="footer-mark-sub" aria-hidden="true">MAISON DE PARFUM · ' + esc(C.brandAr) + "</p>" +
      '<div class="wrap footer-in"><span class="muted">' + t("footer.tagline") + "</span>" +
      '<nav class="footer-links" aria-label="' + t("foot.shop") + '">' + NAV.map(function (n) { return '<a href="' + n[0] + '">' + t(n[1]) + "</a>"; }).join("") + "</nav>" +
      '<nav class="footer-links" aria-label="' + t("foot.help") + '"><a href="shipping.html">' + t("ship.title") + '</a><a href="faq.html">' + t("faq.title") + '</a><a href="contact.html">' + t("ct.title") + "</a>" + links + "</nav>" +
      "<small>" + t("footer.rights") + "</small></div></footer>";
  }

  /* ---------- اللوحات الجانبية (القائمة + السلة) ---------- */
  var lastOpener = null, view = "cart", sending = false;
  /* آخر طلب لسه ما اتبعتش على واتساب: بيفضل محفوظ علشان لو العميل قفل الشاشة بالغلط يلاقيه لما يفتح السلة */
  var PEND_KEY = "tayf-pending", lastOrder = null;
  try {
    localStorage.removeItem("tayf-orders");
    lastOrder = JSON.parse(localStorage.getItem(PEND_KEY));
    if (lastOrder && !(Date.now() - new Date(lastOrder.date).getTime() < 3 * 864e5)) { lastOrder = null; localStorage.removeItem(PEND_KEY); }
  } catch (e) { lastOrder = null; }
  function setPending(o) { try { if (o) localStorage.setItem(PEND_KEY, JSON.stringify(o)); else localStorage.removeItem(PEND_KEY); } catch (e) {} }
  function ensurePanels() {
    if ($("#scrim")) return;
    var d = document.createElement("div");
    d.innerHTML = '<div class="scrim" id="scrim"></div>' +
      '<aside class="panel menu" id="menuPanel" role="dialog" aria-modal="true" aria-labelledby="menuTitle" hidden></aside>' +
      '<aside class="panel" id="cartPanel" role="dialog" aria-modal="true" aria-labelledby="cartTitle" hidden></aside>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
    while (d.firstChild) document.body.appendChild(d.firstChild);
  }
  function renderMenu() {
    var m = $("#menuPanel"); if (!m) return;
    m.innerHTML = '<div class="panel-head"><h2 id="menuTitle">' + t("nav.menu") + '</h2><button class="icon-btn" data-close aria-label="' + t("nav.close") + '">' + ICON_X + "</button></div>" +
      '<div class="panel-body"><div class="mm-tiles">' + cats().map(function (x) { return '<a class="mm-tile is-night" href="' + x.href + '"><img src="assets/media/' + x.img + '" alt="" loading="lazy"><span>' + t("mega." + x.k) + "</span></a>"; }).join("") + "</div>" +
      '<ul class="menu-list"><li><a href="shop.html">' + t("mega.all") + '</a></li><li><a href="quiz.html">' + t("nav.quiz") + '</a></li><li><a href="story.html">' + t("nav.story") + '</a></li><li><a href="shipping.html">' + t("ship.title") + '</a></li><li><a href="faq.html">' + t("faq.title") + '</a></li><li><a href="contact.html">' + t("ct.title") + "</a></li></ul></div>";
  }
  function openPanel(id, opener) {
    var p = $("#" + id); if (!p) return;
    lastOpener = opener || document.activeElement;
    if (id === "cartPanel") { if (!sending) { view = lastOrder && !getCart().length ? "receipt" : "cart"; renderCart(); } } else renderMenu();
    p.hidden = false;
    void p.offsetWidth; p.classList.add("open"); $("#scrim").classList.add("open");
    document.body.style.overflow = "hidden";
    setTimeout(function () { var f = p.querySelector("button, a, input, select, textarea"); if (f) f.focus(); }, 60);
  }
  function closePanels() {
    $all(".panel.open").forEach(function (p) {
      p.classList.remove("open");
      setTimeout(function () { if (!p.classList.contains("open")) p.hidden = true; }, reduceMotion ? 0 : 320);
    });
    var s = $("#scrim"); if (s) s.classList.remove("open");
    document.body.style.overflow = "";
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  }

  function renderCart() {
    var p = $("#cartPanel"); if (!p) return;
    if (view === "checkout") return renderCheckout();
    if (view === "receipt") return renderReceipt();
    var items = getCart(), tt = totals(), body = "", shown = items.filter(lineInfo).length;
    if (!shown) body = '<p class="empty">' + t("cart.empty") + '</p><a class="btn btn-outline btn-block" href="shop.html">' + t("home.cta.shop") + "</a>";
    items.forEach(function (it, idx) {
      var i = lineInfo(it); if (!i) return;
      var thumb = i.isSet ? '<img src="' + SET_IMG + '" alt="">' : pimg(i.p);
      body += '<div class="line-item"><div class="line-thumb">' + thumb + "</div><div>" +
        '<p class="line-name">' + esc(i.name) + '</p><p class="line-meta">' + esc(i.meta) + " · " + (i.off ? t("p.unavailable") : hl(moneyX(i.price))) + "</p>" +
        '<div class="qty"><button data-dec="' + idx + '" aria-label="' + t("cart.dec") + '">−</button><span>' + num(it.qty) + '</span><button data-inc="' + idx + '" aria-label="' + t("cart.inc") + '">+</button></div></div>' +
        '<div style="text-align:end"><p style="margin:0">' + (i.off ? "—" : i.price == null ? hl(moneyX(null)) : money(i.price * it.qty)) + '</p><button class="remove" data-remove="' + idx + '">' + t("cart.remove") + "</button></div></div>";
    });
    var foot = tt.count ? '<label class="ship-pick"><span>' + t("cart.where") + "</span>" + govSelect("cartGov") + "</label>" + sumRows(tt) +
      '<button class="btn btn-block" data-checkout>' + t("cart.checkout") + "</button>" : "";
    p.innerHTML = '<div class="panel-head"><h2 id="cartTitle">' + t("cart.title") + '</h2><button class="icon-btn" data-close aria-label="' + t("nav.close") + '">' + ICON_X + "</button></div>" +
      '<div class="panel-body">' + body + "</div>" + (foot ? '<div class="panel-foot">' + foot + "</div>" : "");
  }

  function field(id, label, html, err) {
    return '<div class="field" id="f-' + id + '"><label for="' + id + '">' + label + "</label>" + html + (err ? '<span class="err" id="' + id + '-err">' + err + "</span>" : "") + "</div>";
  }
  function renderCheckout() {
    var p = $("#cartPanel"), tt = totals();
    var opts = function (cur) { return '<option value="">' + t("co.sample.any") + "</option>" + PRODUCTS.map(function (x) { return '<option value="' + esc(x.id) + '"' + (cur === x.id ? " selected" : "") + ">" + esc(pname(x)) + "</option>"; }).join(""); };
    var smp = '<fieldset class="samples"><legend>' + t("co.samples") + "</legend>" + [1, 2].map(function (n) {
      return '<label for="s' + n + '"><span class="sr-only">' + t("co.sample.n", { n: num(n) }) + '</span><select id="s' + n + '">' + opts(form["s" + n]) + "</select></label>";
    }).join("") + "</fieldset>";
    p.innerHTML = '<div class="panel-head"><h2 id="cartTitle">' + t("co.title") + '</h2><button class="icon-btn" data-close aria-label="' + t("nav.close") + '">' + ICON_X + "</button></div>" +
      '<form class="panel-body" id="coForm" novalidate>' +
      field("name", t("co.name"), '<input id="name" autocomplete="name" required aria-describedby="name-err" value="' + esc(form.name) + '">', t("co.required")) +
      field("phone", t("co.phone"), '<input id="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required aria-describedby="phone-err" placeholder="01xxxxxxxxx" value="' + esc(form.phone) + '">', t("co.phone.err")) +
      field("gov", t("co.gov"), govSelect("gov"), t("co.required")) +
      field("address", t("co.address"), '<textarea id="address" autocomplete="street-address" required aria-describedby="address-err">' + esc(form.address) + "</textarea>", t("co.required")) +
      smp + '<label class="check"><input type="checkbox" id="gift"' + (form.gift ? " checked" : "") + "> " + t("co.gift") + "</label>" +
      '<div id="giftFields"' + (form.gift ? "" : " hidden") + ">" +
      field("giftTo", t("co.giftTo"), '<input id="giftTo" value="' + esc(form.giftTo) + '">') +
      field("card", t("co.card"), '<textarea id="card" maxlength="300">' + esc(form.card) + "</textarea>") +
      '<label class="check"><input type="checkbox" id="wrap"' + (form.wrap ? " checked" : "") + "> <span>" + th("co.wrap", { p: moneyX(C.giftWrapPrice) }) + "</span></label></div>" +
      field("coupon", t("co.coupon"), '<input id="coupon" dir="ltr" autocomplete="off" maxlength="30" value="' + esc(form.coupon) + '"><small class="muted">' + t("co.coupon.d") + "</small>") +
      field("notes", t("co.notes"), '<textarea id="notes">' + esc(form.notes) + "</textarea>") +
      '<div id="coSum">' + sumRows(tt) + '</div><p class="note-box" style="margin-top:14px">' + t("co.pay") + "</p></form>" +
      '<div class="panel-foot">' +
      '<button class="btn btn-block" type="submit" form="coForm" id="coSubmit">' + t("co.confirm") + "</button>" +
      '<button class="text-btn" data-back>' + t("co.back") + "</button></div>";
    var resum = function () { form.gift = $("#gift").checked; form.wrap = $("#wrap").checked; form.gov = $("#gov").value; keepForm(); $("#giftFields").hidden = !form.gift; $("#coSum").innerHTML = sumRows(totals()); };
    ["gift", "wrap", "gov"].forEach(function (k) { $("#" + k).addEventListener("change", resum); });
    track("InitiateCheckout", "begin_checkout", { currency: "EGP", value: tt.sub });
    $("#coForm").addEventListener("submit", submitOrder);
  }
  function normPhone(v) { return String(v || "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[^\d+]/g, "").replace(/^(\+|00)?20(?=1\d{9}$)/, "0"); }
  function readForm() {
    ["name", "phone", "gov", "address", "notes", "giftTo", "card", "s1", "s2", "coupon"].forEach(function (k) { var el = $("#" + k); if (el) form[k] = el.value.trim(); });
    form.gift = !!($("#gift") && $("#gift").checked); form.wrap = !!($("#wrap") && $("#wrap").checked); keepForm();
    form.phone = normPhone(form.phone);
  }
  /* إعادة رسم السلة وهي مفتوحة من غير ما اللي العميل كتبه يضيع */
  function refreshCart() {
    if (sending || !$("#cartPanel") || $("#cartPanel").hidden) return;
    if (view !== "checkout") return renderCart();
    var a = document.activeElement, id = a && $("#cartPanel").contains(a) ? a.id : "";
    readForm(); if (!totals().count) view = "cart";
    renderCart(); if (id && $("#" + id)) $("#" + id).focus();
  }
  function validate() {
    var bad = [];
    if (!form.name) bad.push("name");
    if (!/^01[0125]\d{8}$/.test(form.phone)) bad.push("phone");
    if (!form.gov) bad.push("gov");
    if (!form.address) bad.push("address");
    ["name", "phone", "gov", "address"].forEach(function (k) {
      var f = $("#f-" + k), el = $("#" + k), b = bad.indexOf(k) >= 0;
      if (f) f.classList.toggle("invalid", b);
      if (el) el.setAttribute("aria-invalid", b ? "true" : "false");
    });
    if (bad.length) $("#" + bad[0]).focus();
    return !bad.length;
  }
  function orderId() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return "TF-" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  function submitOrder(e) {
    e.preventDefault();
    if (sending) return;
    readForm();
    if (!validate()) return;
    if (!totals().count) { view = "cart"; return renderCart(); }
    sending = true;
    var btn = $("#coSubmit"); btn.disabled = true; btn.textContent = t("co.sending");
    var tt = totals();
    var items = getCart().map(function (it) {
      var i = lineInfo(it); if (!i || i.off) return null;
      return { id: it.id, name: i.full || (i.isSet ? i.name : pfull(i.p)), size: i.isSet ? "set" : i.ml === -1 ? "refill" : i.ml + "ml", label: i.isSet ? "" : i.meta, qty: it.qty, price: i.price };
    }).filter(Boolean);
    var order = {
      id: orderId(), date: new Date().toISOString(), lang: lang,
      name: form.name, phone: form.phone, gov: form.gov, address: form.address, notes: form.notes,
      gift: form.gift, giftTo: form.gift ? form.giftTo : "", card: form.gift ? form.card : "",
      samples: [form.s1, form.s2].map(function (k) { var x = byId(k); return x ? pfull(x) : t("co.sample.any"); }).join(" + "),
      wrap: !!(form.gift && form.wrap), wrapPrice: tt.wrap, coupon: form.coupon, setCoupon: items.some(function (x) { return x.id === "set3"; }),
      items: items, subtotal: tt.sub, shipping: tt.ship, total: tt.total, pending: tt.pend
    };
    var done = function (saved) {
      sending = false; order.saved = !!saved; lastOrder = order; setPending(order); view = "receipt"; saveCart([]);
      form = { name: form.name, phone: form.phone, gov: form.gov, address: form.address, notes: "", gift: false, giftTo: "", card: "", wrap: false, s1: "", s2: "", coupon: "" };
      keepForm(); renderCart(); track("Lead", "generate_lead", { currency: "EGP", value: order.total });
      if ($("#cartPanel").hidden) openPanel("cartPanel", $('[data-open="cart"]'));
    };
    if (!C.sheetUrl) return done();
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    fetch(C.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "order", order: order }), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "sheet"); return true; })
      .catch(function (er) { console.warn("TAYF: order not saved to sheet, WhatsApp still works", er); return false; })
      .then(function (saved) { clearTimeout(timer); done(saved); });
  }
  function orderMessage(o) {
    var lines = [t("wa.header"), t("wa.order") + ": " + o.id, "", t("wa.name") + ": " + o.name, t("wa.phone") + ": " + o.phone,
      t("wa.gov") + ": " + o.gov, t("wa.address") + ": " + o.address, "", t("wa.items") + ":"];
    o.items.forEach(function (i) {
      lines.push("• " + i.name + (i.label ? " — " + i.label : "") + " × " + num(i.qty) + " = " + (i.price == null ? t("wa.tbc") : money(i.price * i.qty)));
    });
    lines.push("", t("cart.total") + ": " + money(o.total) + (o.shipping == null ? " (" + t("cart.shipping") + ": " + t("wa.tbc") + ")" : ""));
    lines.push(t("wa.pay"), t("wa.samples") + ": " + o.samples);
    if (o.wrap) lines.push(t("wa.wrap") + (o.wrapPrice == null ? " (" + t("wa.tbc") + ")" : ""));
    if (o.coupon) lines.push(t("wa.coupon") + ": " + o.coupon);
    if (o.setCoupon) lines.push(t("wa.newcoupon") + ": " + o.id);
    if (o.gift) { lines.push(t("wa.gift") + ": " + (o.giftTo || "—")); if (o.card) lines.push(t("wa.card") + ": " + o.card); }
    if (o.notes) lines.push(t("wa.notes") + ": " + o.notes);
    return lines.join("\n");
  }
  function renderReceipt() {
    var p = $("#cartPanel"), o = lastOrder; if (!o) { view = "cart"; return renderCart(); }
    p.innerHTML = '<div class="panel-head"><h2 id="cartTitle">' + t(o.saved ? "rc.title" : "rc.title.pending") + '</h2><button class="icon-btn" data-close aria-label="' + t("nav.close") + '">' + ICON_X + "</button></div>" +
      '<div class="panel-body" style="text-align:center"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#D4AF6A" stroke-width="1.2" aria-hidden="true" style="margin:12px auto"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3 3 7-7"/></svg>' +
      '<p class="muted" style="margin:0">' + t("rc.number") + '</p><p class="receipt-no">' + esc(o.id) + "</p>" +
      '<p style="margin:0 0 8px">' + t("rc.next") + "</p>" +
      (o.setCoupon ? '<div class="coupon"><span>' + t("rc.coupon") + '</span><b dir="ltr">' + esc(o.id) + "</b><small>" + t("rc.coupon.d") + "</small></div>" : "") + "</div>" +
      '<div class="panel-foot"><a class="btn btn-block" href="' + waLink(orderMessage(o)) + '" target="_blank" rel="noopener" data-wa-sent>' + t("rc.wa") + "</a>" +
      '<button class="text-btn" data-close>' + t("rc.done") + "</button></div>";
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast"); if (!el) return;
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }

  /* ---------- كروت العطور ---------- */
  function card(p, i) {
    var id = encodeURIComponent(p.id), href = "product.html?id=" + id;
    var price = (p.sizes.length > 1 ? t("p.from") + " " : "") + money(minPrice(p));
    var btn = p.available ? '<button class="btn btn-outline" data-add="' + esc(p.id) + '" data-ml="' + p.sizes[0].ml + '">' + t("p.addToCart") + "</button>"
      : '<button class="btn btn-outline" disabled>' + t("p.unavailable") + "</button>";
    var nm = '<div class="card-name"><h3><a href="' + href + '">' + esc(pname(p)) + '</a></h3><span class="ar">' + esc(palt(p)) + "</span></div>";
    return '<article class="card reveal' + (p.imgBottle ? " has-bottle" : "") + '" style="--d:' + ((i || 0) % 4) * 0.08 + 's"' + (p.video && !p.imgBottle ? ' data-video="' + esc(p.video) + '"' : "") + ">" +
      '<div class="card-media ' + (p.imgBottle ? "is-day" : "is-night") + '"><a class="cover" href="' + href + '" tabindex="-1" aria-hidden="true">' + pimg(p) + "</a>" +
      '<span class="shine" aria-hidden="true"></span><span class="glare" aria-hidden="true"></span><span class="card-badge" aria-hidden="true">' + badge(p) + "</span>" + badgeChip(p) +
      (p.imgBottle ? "" : nm) + "</div>" + '<div class="card-body">' + (p.imgBottle ? nm : "") + '<p class="notes"><span class="tag"><span class="dot" style="background:' + (MOOD_COLORS[p.mood] || "#ccc") + '"></span>' + t("mood." + p.mood) + " · </span>" + esc(keyNotes(p)) + "</p>" +
      '<p class="card-size">' + p.sizes.map(function (z) { return num(z.ml); }).join(" · ") + " " + t("p.ml") + "</p>" +
      '<div class="card-foot"><span class="price">' + price + "</span>" + btn + "</div></div></article>";
  }
  function pyramid(p) {
    return '<div class="pyr">' +
      '<div class="pyr-row"><span><b>' + t("p.top") + "</b><small>" + t("p.top.t") + "</small></span><span>" + esc(L(p.top)) + "</span></div>" +
      '<div class="pyr-row"><span><b>' + t("p.heart") + "</b><small>" + t("p.heart.t") + "</small></span><span>" + esc(L(p.heart)) + "</span></div>" +
      '<div class="pyr-row"><span><b>' + t("p.base") + "</b><small>" + t("p.base.t") + "</small></span><span>" + esc(L(p.base)) + "</span></div>" +
      '<div class="meter"><span>' + t("p.longevity") + pips(p.longevity) + "</span><span>" + t("p.sillage") + pips(p.sillage) + "</span></div></div>";
  }
  function featured() {
    var f = PRODUCTS.filter(function (p) { return p.featured; });
    return (f.length ? f : PRODUCTS).slice(0, 3);
  }

  /* ---------- الصفحات ---------- */
  function pageHome() {
    /* «الأكثر مبيعًا» بيظهر بس لما تحط العلامة على عطور فعلًا. لحد وقتها السكشن اسمه «المجموعة» */
    var best = PRODUCTS.filter(function (p) { return p.badge === "best"; }), fresh = PRODUCTS.filter(function (p) { return p.badge === "new"; });
    var rest = PRODUCTS.filter(function (p) { return p.badge !== "new"; });
    var g = $("#best"); if (g) g.innerHTML = (best.length ? best : rest.length ? rest : PRODUCTS).slice(0, 4).map(card).join("");
    if (best.length) { $("#sigTitle").textContent = t("home.best.title"); $("#sigText").textContent = t("home.best.text"); }
    var ng = $("#newGrid"); if (ng) { ng.innerHTML = fresh.slice(0, 4).map(card).join(""); $("#new").hidden = !fresh.length; }
    var mq = $("#marquee");
    if (mq) {
      var half = PRODUCTS.map(function (p) { return '<span class="marquee-item">' + esc(pname(p)) + "<i>✦</i></span>"; }).join("");
      half += half; mq.innerHTML = half + half;
    }
    var sp = $("#spot"), h = PRODUCTS.filter(function (p) { return p.spotlight; })[0] || featured()[0] || PRODUCTS[0];
    if (sp && h) {
      var media = h.video ? '<video muted loop playsinline preload="none" data-autoplay poster="' + esc(h.img || "") + '" aria-hidden="true"><source src="' + esc(h.video) + '" type="video/mp4"></video>' : pimg(h);
      sp.innerHTML = '<div class="arch reveal"><div class="arch-in">' + media + "</div></div>" +
        '<div class="spot-info reveal" style="--d:.12s"><p class="eyebrow">' + t("home.spot.eyebrow") + '</p><h2 class="fr" id="spotName">' + esc(pname(h)) + '</h2><p class="ar">' + esc(palt(h)) + "</p>" +
        '<p class="desc">' + esc(pdesc(h)) + "</p>" + pyramid(h) +
        '<div class="actions"><a class="btn" href="product.html?id=' + encodeURIComponent(h.id) + '">' + t("p.view") + "</a>" +
        (h.available ? '<button class="btn btn-outline" data-add="' + esc(h.id) + '" data-ml="' + h.sizes[0].ml + '">' + t("p.addToCart") + " · " + money(h.sizes[0].price) + "</button>" : "") + "</div></div>";
    }
    var dn = $("#discNames"); if (dn) dn.innerHTML = PRODUCTS.map(function (p) { return "<span>" + esc(pname(p)) + "</span>"; }).join("");
    var dp = $("#discPrice"); if (dp) dp.textContent = money(DISC.price);
    var dd = $("#discDesc"); if (dd) dd.textContent = lang === "ar" ? DISC.descAr : DISC.descEn;
  }

  var shopState = { mood: "all", gender: "all", sort: "featured" }, shopInit = false;
  function pageShop() {
    if (!shopInit) {
      shopInit = true;
      var m = param("mood"); if (m && MOOD_COLORS[m]) shopState.mood = m;
      var gp = param("gender"); if (gp && /^(men|women|unisex)$/.test(gp)) shopState.gender = gp;
    }
    var moods = ["all", "calm", "warm", "fresh", "night"], genders = ["all", "men", "women", "unisex"];
    $("#moodChips").innerHTML = moods.map(function (k) {
      return '<button class="chip" data-mood="' + k + '" aria-pressed="' + (shopState.mood === k) + '">' + (k !== "all" ? '<span class="dot" style="background:' + MOOD_COLORS[k] + '"></span>' : "") + t("mood." + k) + "</button>";
    }).join("");
    $("#genderChips").innerHTML = genders.map(function (k) {
      return '<button class="chip" data-gender="' + k + '" aria-pressed="' + (shopState.gender === k) + '">' + t("gender." + k) + "</button>";
    }).join("");
    var sel = $("#sort");
    sel.innerHTML = ["featured", "low", "high"].map(function (k) { return '<option value="' + k + '"' + (shopState.sort === k ? " selected" : "") + ">" + t("sort." + k) + "</option>"; }).join("");
    var list = PRODUCTS.filter(function (p) {
      return (shopState.mood === "all" || p.mood === shopState.mood) &&
        (shopState.gender === "all" || p.gender === shopState.gender || (shopState.gender !== "unisex" && p.gender === "unisex"));
    });
    if (shopState.sort === "low") list.sort(function (a, b) { return minPrice(a) - minPrice(b); });
    else if (shopState.sort === "high") list.sort(function (a, b) { return minPrice(b) - minPrice(a); });
    else list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    $("#shopCount").textContent = t("shop.count", { n: num(list.length) });
    $("#shopGrid").innerHTML = list.length ? list.map(card).join("") : '<p class="empty" style="grid-column:1/-1">' + t("shop.empty") + "</p>";
  }

  var pdpState = { ml: null, qty: 1, open: { story: true } };
  var IC = {
    cod: '<path d="M3 7h18v11H3zM3 11h18M7 15h3"/>', ship: '<path d="M2.5 6.5h11v9h-11zM13.5 10h4l3 3v2.5h-7M6.5 18.2a1.9 1.9 0 1 0 0-.1M16.5 18.2a1.9 1.9 0 1 0 0-.1"/>',
    ex: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>', samples: '<path d="M7 8h3v12H7zM14 8h3v12h-3zM7.6 5h1.8v3H7.6zM14.6 5h1.8v3h-1.8zM7 14h3M14 12h3"/>'
  };
  function icon(k) { return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + IC[k] + "</svg>"; }
  function services() {
    return '<ul class="services">' + ["cod", "ship", "ex", "samples"].map(function (k) { return "<li>" + icon(k) + "<span>" + th("sv." + k) + "</span></li>"; }).join("") + "</ul>";
  }
  function soon(key) { return '<div class="soon"><b>' + t(key) + "</b><span>" + t("gal.soon") + "</span></div>"; }
  function gallery(p) {
    var it = [
      '<figure class="g-item is-day">' + (p.imgBottle ? '<img src="' + esc(p.imgBottle) + '" alt="' + esc(pname(p)) + '">' : soon("gal.bottle")) + "</figure>",
      '<figure class="g-item is-day">' + (p.imgBox ? '<img src="' + esc(p.imgBox) + '" alt="' + esc(t("gal.box")) + '">' : soon("gal.box")) + "</figure>",
      '<figure class="g-item is-night">' + moodImg(p, true) + "<figcaption>" + t("gal.mood") + "</figcaption></figure>",
      '<figure class="g-item is-night">' + (p.video ? '<video muted loop playsinline preload="none" data-autoplay' + (p.img ? ' poster="' + esc(p.img) + '"' : "") + ' aria-hidden="true"><source src="' + esc(p.video) + '" type="video/mp4"></video>' : soon("gal.video")) + "</figure>"
    ];
    return '<div class="g-wrap"><div class="gallery" tabindex="0" role="group" aria-label="' + esc(pname(p)) + '">' + it.join("") + '</div><div class="g-dots" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div></div>';
  }
  function stars(n) { var x = ""; for (var i = 1; i <= 5; i++) x += '<i class="' + (i <= Math.round(n) ? "on" : "") + '">★</i>'; return '<span class="stars"><span aria-hidden="true">' + x + '</span><span class="sr-only">' + t("rev.stars", { n: num(Math.round(n * 10) / 10) }) + "</span></span>"; }
  function reviewsOf(p) {
    var l = (REVIEWS[p.id] || []).filter(function (r) { return r && r.text && r.stars; });
    return { list: l, avg: l.length ? l.reduce(function (a, r) { return a + Number(r.stars); }, 0) / l.length : 0 };
  }
  function tab(k, body) { return '<details class="tab" data-tab="' + k + '"' + (pdpState.open[k] ? " open" : "") + "><summary>" + t("tab." + k) + '</summary><div class="tab-in">' + body + "</div></details>"; }
  function pairCard(img, title, desc, price, btn) {
    return '<article class="pair-card"><div class="pair-img is-night">' + img + "</div><div><h3>" + title + "</h3><p>" + desc + '</p><div class="card-foot"><span class="price">' + price + "</span>" + btn + "</div></div></article>";
  }
  function addBtn(id, ml, off) { return off ? '<button class="btn btn-outline" disabled>' + t("p.unavailable") + "</button>" : '<button class="btn btn-outline" data-add="' + esc(id) + '" data-ml="' + ml + '">' + t("p.addToCart") + "</button>"; }
  function schema(p) {
    var base = location.origin + location.pathname.replace(/[^\/]*$/, ""), abs = function (u) { return /^https?:/.test(u) ? u : base + u; }, url = base + "product.html?id=" + encodeURIComponent(p.id), rv = reviewsOf(p);
    var d = { "@context": "https://schema.org", "@type": "Product", name: pfull(p), sku: p.id, description: pdesc(p), image: [p.imgBottle, p.imgBox, p.img].filter(Boolean).map(abs), brand: { "@type": "Brand", name: C.brandEn },
      offers: p.sizes.map(function (z) { return { "@type": "Offer", name: z.ml + " ml", price: z.price, priceCurrency: "EGP", availability: "https://schema.org/" + (p.available ? "InStock" : "OutOfStock"), url: url }; }) };
    if (rv.list.length) d.aggregateRating = { "@type": "AggregateRating", ratingValue: Math.round(rv.avg * 10) / 10, reviewCount: rv.list.length };
    var el = $("#ld"); if (!el) { el = document.createElement("script"); el.type = "application/ld+json"; el.id = "ld"; document.head.appendChild(el); }
    el.textContent = JSON.stringify(d);
    var c = $('link[rel="canonical"]'); if (!c) { c = document.createElement("link"); c.rel = "canonical"; document.head.appendChild(c); } c.href = url;
    var m = $('meta[name="description"]'); if (m) m.content = pdesc(p);
  }
  function pageProduct() {
    var p = byId(param("id") || ""), root = $("#pdp");
    if (!p) {
      root.innerHTML = '<div class="empty"><p>' + t("p.notFound") + '</p><a class="btn btn-outline" href="shop.html">' + t("p.back") + "</a></div>";
      document.title = t("p.notFound") + " — " + brand(); return;
    }
    document.title = pname(p) + " — " + brand(); schema(p);
    if (!pdpState.ml || !p.sizes.some(function (s) { return s.ml === pdpState.ml; })) pdpState.ml = p.sizes[0].ml;
    var size = p.sizes.filter(function (s) { return s.ml === pdpState.ml; })[0], layer = byId(p.layerWith), rv = reviewsOf(p);
    var sizes = p.sizes.map(function (s) {
      return '<button class="size-opt" role="radio" aria-checked="' + (s.ml === pdpState.ml) + '" data-size="' + s.ml + '"><span>' + num(s.ml) + " " + t("p.ml") + "</span><small>" + money(s.price) + "</small></button>";
    }).join("");
    var more = PRODUCTS.filter(function (x) { return x.id !== p.id; }).sort(function (a, b) { return (b.mood === p.mood) - (a.mood === p.mood); }).slice(0, 4);
    var buy = p.available ? '<button class="btn" data-add="' + esc(p.id) + '" data-ml="' + pdpState.ml + '" data-qty="' + pdpState.qty + '">' + t("p.addToCart") + "</button>" : '<button class="btn" disabled>' + t("p.unavailable") + "</button>";
    var ing = lang === "ar" ? p.ingredientsAr : p.ingredientsEn || p.ingredientsAr;
    /* المعرض بيفضل مكانه لما الحجم يتغير، ويتعمل من جديد لو العطر أو الصور اتغيرت */
    var gk = [p.id, lang, p.imgBottle, p.imgBox, p.img, p.video].join("|"), old = pageProduct.gk === gk ? root.querySelector(".g-wrap") : null;
    pageProduct.gk = gk;
    root.innerHTML =
      '<nav class="crumbs" aria-label="' + (lang === "ar" ? "مكانك في الموقع" : "Breadcrumb") + '"><a href="index.html">' + t("nav.home") + '</a> / <a href="shop.html">' + t("nav.shop") + "</a> / <span>" + esc(pname(p)) + "</span></nav>" +
      '<div class="pdp"><div class="pdp-media">' + gallery(p) + "</div>" +
      '<div class="pdp-info"><div class="pdp-top"><span class="tag"><span class="dot" style="background:' + MOOD_COLORS[p.mood] + '"></span>' + t("mood." + p.mood) + " · " + t("gender." + p.gender) + "</span>" + badgeChip(p) + "</div>" +
      '<h1 class="display">' + esc(pname(p)) + '</h1><p class="pdp-sub">' + esc(palt(p)) + "</p>" +
      '<p class="keynotes"><span class="sr-only">' + t("p.keynotes") + ": </span>" + esc(keyNotes(p)) + "</p>" +
      (rv.list.length ? '<a class="rate" href="#reviews">' + stars(rv.avg) + " " + t("rev.count", { n: num(rv.list.length) }) + "</a>" : "") +
      '<p class="pdp-desc">' + esc(pdesc(p)) + "</p>" +
      '<p class="pdp-price" aria-live="polite">' + money(size.price) + "</p>" +
      '<div><p class="eyebrow" style="margin-bottom:8px" id="sizeLbl">' + t("p.size") + '</p><div class="sizes" role="radiogroup" aria-labelledby="sizeLbl">' + sizes + "</div></div>" +
      '<div class="buy-row"><div class="qty" role="group" aria-label="' + t("p.qty") + '"><button data-pqty="-1" aria-label="' + t("cart.dec") + '">−</button><span>' + num(pdpState.qty) + '</span><button data-pqty="1" aria-label="' + t("cart.inc") + '">+</button></div>' + buy + "</div>" +
      services() +
      '<a class="muted" style="font-size:15px" href="' + waLink(t("wa.question") + ": " + pname(p)) + '" target="_blank" rel="noopener">' + (lang === "ar" ? "عندك سؤال؟ كلمنا على واتساب" : "Questions? Message us on WhatsApp") + "</a>" +
      '<div class="tabs">' + tab("story", "<p>" + esc(pstory(p) || pdesc(p)) + "</p>") + tab("notes", pyramid(p)) +
      tab("ing", "<p>" + (ing ? esc(ing) : th("tab.ing.ph")) + '</p><p class="muted">' + t("tab.ing.note") + "</p>") +
      tab("use", "<ol><li>" + [1, 2, 3].map(function (n) { return t("tab.use." + n); }).join("</li><li>") + "</li></ol>") + "</div></div></div>" +
      '<section class="pdp-sec" aria-labelledby="pairT"><h2 class="display" id="pairT">' + t("pair.title") + '</h2><div class="pair-grid">' +
      pairCard(moodImg(p), t("pair.mini"), t("pair.mini.d"), hl(moneyX(numOr(p.price10))), addBtn(p.id, 10, !p.available)) +
      pairCard('<img src="' + SET_IMG + '" alt="" loading="lazy">', t("nav.discovery"), t("pair.set.d"), money(DISC.price), addBtn(DISC.id, 0, !DISC.available)) +
      (layer ? pairCard('<a href="product.html?id=' + encodeURIComponent(layer.id) + '" tabindex="-1" aria-hidden="true">' + moodImg(layer) + "</a>", '<a href="product.html?id=' + encodeURIComponent(layer.id) + '">' + esc(pname(layer)) + "</a>", esc(t("p.layer.d", { a: pname(p), b: pname(layer) })), money(layer.sizes[0].price), addBtn(layer.id, layer.sizes[0].ml, !layer.available)) : "") + "</div></section>" +
      '<section class="refill" aria-labelledby="refT"><div><p class="eyebrow">' + t("refill.eyebrow") + '</p><h2 class="display" id="refT">' + t("refill.title") + "</h2><p>" + t("refill.text") + '</p></div><div class="refill-buy"><span>' + t("refill.price") + "</span><b>" + hl(moneyX(numOr(p.priceRefill))) + '</b><button class="btn btn-outline" data-add="' + esc(p.id) + '" data-ml="-1"' + (p.available ? "" : " disabled") + ">" + t("refill.cta") + "</button></div></section>" +
      (rv.list.length ? '<section class="pdp-sec" id="reviews"><h2 class="display">' + t("rev.title") + '</h2><p class="rate">' + stars(rv.avg) + " " + t("rev.count", { n: num(rv.list.length) }) + '</p><div class="rev-grid">' + rv.list.map(function (r) {
        return '<article class="rev">' + stars(r.stars) + "<p>" + esc(r.text) + "</p>" + (r.photo ? '<img src="' + esc(r.photo) + '" alt="" loading="lazy">' : "") + "<b>" + esc(r.name) + "</b></article>";
      }).join("") + "</div></section>" : "") +
      '<section class="pdp-sec"><div class="section-head"><h2 class="display">' + t("p.more") + '</h2><a class="text-link" href="shop.html">' + t("home.all") + '</a></div><div class="grid grid-4">' + more.map(card).join("") + "</div></section>" +
      '<div class="buy-bar"><div><b>' + esc(pname(p)) + "</b><span>" + num(pdpState.ml) + " " + t("p.ml") + " · " + money(size.price) + "</span></div>" + buy + "</div>";
    if (old) { var nw = root.querySelector(".g-wrap"); nw.parentNode.replaceChild(old, nw); }
    else {
      var gl = $(".gallery", root), dots = $all(".g-dots i", root);
      gl.addEventListener("scroll", function () { var i = Math.round(Math.abs(gl.scrollLeft) / Math.max(1, gl.firstChild.offsetWidth)); dots.forEach(function (d, k) { d.classList.toggle("on", k === Math.min(3, i)); }); }, { passive: true });
    }
    $all(".tab", root).forEach(function (d) { d.addEventListener("toggle", function () { pdpState.open[d.getAttribute("data-tab")] = d.open; }); });
    /* الزرار الثابت تحت على الموبايل بيستخبى لما الزرار الأصلي يبقى باين */
    if ("IntersectionObserver" in window) {
      if (pageProduct.io) pageProduct.io.disconnect();
      pageProduct.io = new IntersectionObserver(function (e) { var b = $(".buy-bar"); if (b) b.classList.toggle("off", e[e.length - 1].isIntersecting); });
      pageProduct.io.observe($(".buy-row", root));
    }
  }

  /* ---------- اكتشف عطرك: ٥ أسئلة واضحة ----------
     ١ لمين (بيستبعد عطور النوع التاني) · ٢ الريحة (+٦ لو هي عيلة العطر الأساسية، +٣ لو التانية)
     ٣ إمتى و٤ الجو (لحد +٢ لكل واحد على حسب إحساس العطر) · ٥ القوة (بيتخصم الفرق عن متوسط الثبات والفوحان)
     «الأقرب ليك» لازم يكون من عيلة الريحة اللي اختارها (لو عندنا)، و«اختيار تاني» = أعلى نقط من الباقي */
  var Q = [
    { k: "q1", o: ["men", "women", "any"] },
    { k: "q2", o: ["fresh", "floral", "sweet", "woody"], fam: true },
    { k: "q3", o: ["day", "night", "all"] },
    { k: "q4", o: ["summer", "winter", "year"] },
    { k: "q5", o: ["light", "medium", "strong"] }
  ];
  var TIME_FIT = { day: { fresh: 2, calm: 2, warm: 0, night: -1 }, night: { night: 2, warm: 2, calm: 0, fresh: -1 }, all: { calm: 2, fresh: 1, warm: 1, night: 0 } };
  var SEASON_FIT = { summer: { fresh: 2, calm: 1, warm: -1, night: -1 }, winter: { warm: 2, night: 2, calm: 0, fresh: -1 }, year: {} };
  var STRENGTH = { light: 3, medium: 4, strong: 5 };
  var quiz = { step: 0, answers: [] };
  function optLabel(q, k) { return t(q.fam ? "quiz.fam." + k : "quiz.o." + k); }
  function optDesc(q, k) { return t(q.fam ? "quiz.fam." + k + ".d" : "quiz.o." + k + ".d"); }
  /* عيلة الريحة من عمود family، ولو فاضي بنستنتجها من الإحساس */
  function families(p) {
    var f = String(p.family || "").toLowerCase().split(/[\s,،]+/).filter(function (x) { return /^(fresh|floral|sweet|woody)$/.test(x); });
    if (!f.length) f = [{ fresh: "fresh", warm: "sweet", night: "woody" }[p.mood] || (p.gender === "women" ? "floral" : "woody")];
    return f;
  }
  function quizResult() {
    var a = quiz.answers, who = a[0], fam = a[1], when = a[2], season = a[3], power = a[4];
    var pool = PRODUCTS.filter(function (p) { return p.available; });
    var forWho = pool.filter(function (p) { return who === "any" || p.gender === who || p.gender === "unisex"; });
    if (forWho.length >= 2) pool = forWho;
    var all = pool.map(function (p) {
      var at = families(p).indexOf(fam), fr = at === 0 ? 2 : at > 0 ? 1 : 0, sc = 0, why = [];
      if (fr === 2) { sc += 6; why.push(t("quiz.fam." + fam)); }
      else if (fr === 1) { sc += 3; why.push(t("quiz.r.touch", { x: t("quiz.fam." + fam) })); }
      var tf = (TIME_FIT[when] || {})[p.mood] || 0; sc += tf; if (tf >= 2) why.push(t("quiz.r." + when));
      var sf = (SEASON_FIT[season] || {})[p.mood] || 0; sc += sf; if (sf >= 2) why.push(t("quiz.r." + season));
      var d = Math.abs((p.longevity + p.sillage) / 2 - (STRENGTH[power] || 4)); sc -= d; if (d <= 0.5) why.push(t("quiz.r." + power));
      if (p.featured) sc += 0.1;
      return { p: p, sc: sc, fr: fr, why: why };
    }).sort(function (x, y) { return y.sc - x.sc; });
    var bestFam = all.reduce(function (m, x) { return Math.max(m, x.fr); }, 0);
    var first = all.filter(function (x) { return x.fr === bestFam; })[0];
    var list = first ? [first].concat(all.filter(function (x) { return x !== first; }).slice(0, 1)) : [];
    return { list: list, famExists: bestFam > 0, fam: fam, who: who };
  }
  function pageQuiz() {
    var root = $("#quizBox"); if (!root) return;
    if (quiz.step >= Q.length) {
      var r = quizResult(), best = r.list[0];
      var msg = t("quiz.wa") + "\n" + r.list.map(function (x) { return "• " + pname(x.p); }).join("\n");
      root.innerHTML = '<p class="eyebrow">' + t("quiz.result") + "</p>" +
        (best ? '<h1 class="q-best" id="qTitle" tabindex="-1">' + esc(pname(best.p)) + '</h1><p class="q-best-ar">' + esc(palt(best.p)) + "</p>" : "") +
        (!r.famExists ? '<p class="q-note">' + t("quiz.nomatch", { fam: t("quiz.fam." + r.fam), who: r.who === "any" ? "" : " " + t("quiz.who." + r.who) }) + "</p>" : "") +
        '<div class="q-results">' + r.list.map(function (x, i) {
          return '<div class="q-res"><span class="q-tag">' + t(i ? "quiz.alt" : "quiz.best") + "</span>" + card(x.p, i) +
            (x.why.length ? '<p class="q-why"><b>' + t("quiz.why") + "</b> " + x.why.map(esc).join(" · ") + "</p>" : "") + "</div>";
        }).join("") + "</div>" +
        (r.list.length === 2 ? '<div class="q-pair"><button class="btn" data-pair="' + esc(r.list[0].p.id + "," + r.list[1].p.id) + '">' + t("quiz.pair") + "</button><span>" + hl(t("quiz.pair.d", { p: moneyX(numOr(C.samplePairPrice)) })) + "</span></div>" : "") +
        '<p class="q-try">' + t("quiz.try") + ' <a href="discovery.html">' + t("quiz.try.cta") + "</a></p>" +
        '<div class="actions" style="justify-content:center;margin-top:22px"><a class="btn" href="' + waLink(msg) + '" target="_blank" rel="noopener">' + t("quiz.share") + '</a><button class="btn btn-outline" data-quiz-reset>' + t("quiz.again") + "</button></div>";
      observe(); return;
    }
    var q = Q[quiz.step];
    root.innerHTML = '<p class="eyebrow">' + t("quiz.title") + "</p>" +
      '<div class="q-steps" aria-hidden="true">' + Q.map(function (x, i) { return '<i class="' + (i < quiz.step ? "done" : i === quiz.step ? "on" : "") + '"></i>'; }).join("") + "</div>" +
      '<p class="muted q-count">' + t("quiz.step", { n: num(quiz.step + 1), t: num(Q.length) }) + "</p>" +
      '<h1 class="q-title" id="qTitle" tabindex="-1">' + t("quiz." + q.k) + '</h1><div class="options' + (q.o.length === 4 ? " options-4" : "") + '" role="group" aria-labelledby="qTitle">' +
      q.o.map(function (k) { return '<button class="option" data-answer="' + k + '"' + (quiz.answers[quiz.step] === k ? ' aria-pressed="true"' : "") + "><b>" + optLabel(q, k) + "</b><small>" + optDesc(q, k) + "</small></button>"; }).join("") + "</div>" +
      (quiz.step > 0 ? '<div class="quiz-nav"><button class="text-btn" data-quiz-back>' + t("quiz.back") + "</button></div>" : "");
  }

  function pageDiscovery() {
    var inc = $("#discList");
    if (inc) inc.innerHTML = PRODUCTS.map(function (p) {
      return '<div class="line-item" style="grid-template-columns:64px 1fr"><a class="line-thumb" href="product.html?id=' + encodeURIComponent(p.id) + '" aria-label="' + esc(pname(p)) + '">' + pimg(p) + '</a><div><p class="line-name"><span class="latin">' + esc(pname(p)) + '</span> <span class="muted" style="font-weight:400">· ' + esc(palt(p)) + '</span></p><p class="line-meta">' + t("mood." + p.mood) + " · " + esc(L(p.heart)) + "</p></div></div>";
    }).join("");
    var pr = $("#discPrice"); if (pr) pr.textContent = money(DISC.price);
    var b = $("#discAdd"); if (b) { b.disabled = !DISC.available; b.textContent = DISC.available ? t("p.addToCart") : t("p.unavailable"); }
    var d = $("#discDesc"); if (d) d.textContent = lang === "ar" ? DISC.descAr : DISC.descEn;
    builder();
  }

  /* اعمل طقمك: ٣ عينات */
  var picks = [];
  function builder() {
    var b = $("#buildGrid"); if (!b) return;
    b.innerHTML = PRODUCTS.filter(function (p) { return p.available; }).map(function (p) {
      var on = picks.indexOf(p.id) >= 0;
      return '<button class="pick" data-pick="' + esc(p.id) + '" aria-pressed="' + on + '"' + (!on && picks.length >= 3 ? " disabled" : "") + '><span class="pick-img">' + moodImg(p) + "</span><b>" + esc(pname(p)) + "</b><small>" + esc(keyNotes(p)) + "</small></button>";
    }).join("");
    $("#buildCount").textContent = t("set3.count", { n: num(picks.length) });
    $("#buildPrice").innerHTML = hl(moneyX(numOr(C.sampleSet3Price)));
    $("#buildAdd").disabled = picks.length !== 3;
  }

  /* هدية في ٣ أسئلة */
  var gf = { who: "", occ: "", bud: "", pick: "" };
  var OCC = { birthday: { fresh: 2, calm: 2, warm: 1 }, eid: { warm: 2, night: 2 }, love: { night: 2, warm: 1, calm: 1 }, thanks: { calm: 2, fresh: 2 } };
  function budgets() {
    var a = PRODUCTS.map(minPrice).sort(function (x, y) { return x - y; }), mid = a[Math.floor((a.length - 1) / 2)], top = a[a.length - 1];
    return mid === top ? [top] : [mid, top];
  }
  function giftSize(p) { var ok = p.sizes.filter(function (z) { return !gf.bud || gf.bud === "any" || z.price <= Number(gf.bud); }); return ok.length ? ok.reduce(function (a, b) { return b.price > a.price ? b : a; }) : null; }
  function pageGift() {
    var q = $("#giftQ"); if (!q) return;
    var row = function (k, opts) {
      return '<fieldset class="gq"><legend>' + t({ who: "gift.q1", occ: "gift.q2", bud: "gift.q3" }[k]) + '</legend><div class="chips">' + opts.map(function (o) { return '<button class="chip" data-gf="' + k + ":" + o[0] + '" aria-pressed="' + (gf[k] === String(o[0])) + '">' + o[1] + "</button>"; }).join("") + "</div></fieldset>";
    };
    q.innerHTML = row("who", ["men", "women", "any"].map(function (k) { return [k, t("gift." + k)]; })) + row("occ", ["birthday", "eid", "love", "thanks"].map(function (k) { return [k, t("gift." + k)]; })) +
      row("bud", budgets().map(function (b) { return [b, t("gift.upto", { p: money(b) })]; }).concat([["any", t("gift.free")]]));
    var res = $("#giftRes");
    if (!gf.who || !gf.occ || !gf.bud) { gf.pick = ""; res.innerHTML = '<p class="gift-wait">' + t("gift.wait") + "</p>"; $("#giftAdd").disabled = true; return; }
    var list = PRODUCTS.filter(function (p) { return p.available && giftSize(p) && (gf.who === "any" || p.gender === gf.who || p.gender === "unisex"); })
      .map(function (p) { return { p: p, sc: ((OCC[gf.occ] || {})[p.mood] || 0) + (gf.who !== "any" && p.gender === gf.who ? 0.5 : 0) + (p.featured ? 0.2 : 0) }; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 2).map(function (x) { return x.p; });
    var ids = list.map(function (p) { return p.id; }); if (ids.indexOf(gf.pick) < 0 && gf.pick !== DISC.id) gf.pick = ids[0] || DISC.id;
    var item = function (id, img, name, sub, price) { var on = gf.pick === id; return '<button class="gift-opt" data-gpick="' + esc(id) + '" aria-pressed="' + on + '"><span class="pick-img">' + img + "</span><span><b>" + esc(name) + "</b><small>" + esc(sub) + "</small><em>" + price + "</em></span><i>" + t(on ? "gift.chosen" : "gift.choose") + "</i></button>"; };
    res.innerHTML = '<h2 class="display">' + t("gift.pick") + "</h2>" + list.map(function (p) { var z = giftSize(p); return item(p.id, moodImg(p), pname(p), keyNotes(p) + " · " + num(z.ml) + " " + t("p.ml"), money(z.price)); }).join("") +
      (DISC.available ? item(DISC.id, '<img src="' + SET_IMG + '" alt="">', t("nav.discovery"), t("pair.set.d"), money(DISC.price)) : "");
    $("#giftAdd").disabled = !gf.pick;
  }
  function giftCard() {
    var a = $("#gcTo"), m = $("#gcMsg"); if (!a) return;
    m.placeholder = t("gift.card.eg"); $("#gcWrapL").innerHTML = th("co.wrap", { p: moneyX(C.giftWrapPrice) });
    $("#gpTo").textContent = a.value.trim(); $("#gpMsg").textContent = m.value.trim() || t("gift.card.eg");
  }

  function pageHelp() {
    var tb = $("#shipRows");
    if (tb) tb.innerHTML = GOV.map(function (g) { var r = shipFor(g[0]); return "<tr><th scope=\"row\">" + esc(lang === "ar" ? g[0] : g[1]) + "</th><td>" + hl(moneyX(r.price)) + "</td><td>" + hl(t("ship.dayn", { n: numX(r.days) })) + "</td></tr>"; }).join("");
    var fq = $("#faqList");
    if (fq) fq.innerHTML = [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<details class="tab"' + (n === 1 ? " open" : "") + "><summary>" + t("faq." + n + ".q") + '</summary><div class="tab-in"><p>' + th("faq." + n + ".a") + "</p></div></details>"; }).join("");
    var ct = $("#ctGrid");
    if (ct) {
      var so = (C.instagram ? '<a class="text-link" href="' + esc(C.instagram) + '" target="_blank" rel="noopener">' + t("footer.instagram") + "</a> " : "") + (C.tiktok ? '<a class="text-link" href="' + esc(C.tiktok) + '" target="_blank" rel="noopener">' + t("footer.tiktok") + "</a>" : "");
      ct.innerHTML = '<div class="ct"><h2>' + t("ct.wa") + "</h2><p>" + t("ct.wa.d") + '</p><p class="ct-num" dir="ltr">' + esc(C.whatsapp.replace(/^20/, "0")) + '</p><a class="btn" href="' + waLink(t("wa.question")) + '" target="_blank" rel="noopener">' + t("ct.wa.go") + "</a></div>" +
        '<div class="ct"><h2>' + t("ct.order") + "</h2><p>" + t("ct.order.d") + '</p><h2>' + t("ct.hours") + "</h2><p>" + (C.contactHours ? esc(C.contactHours) : th("ct.hours.ph")) + "</p><h2>" + t("ct.social") + "</h2><p>" + (so || th("ct.social.ph")) + "</p></div>";
    }
  }

  /* ---------- الإحصائيات: بتشتغل بس لما تكتب الأكواد في config.js ---------- */
  function track(fb, ga, data) {
    try { if (window.fbq) window.fbq("track", fb, data || {}); if (window.gtag) window.gtag("event", ga, data || {}); } catch (e) {}
  }
  function analytics() {
    var add = function (src) { var x = document.createElement("script"); x.async = true; x.src = src; document.head.appendChild(x); };
    if (C.gaId) {
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", C.gaId); add("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.gaId));
    }
    if (C.metaPixelId) {
      var f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      if (!window._fbq) window._fbq = f; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
      add("https://connect.facebook.net/en_US/fbevents.js"); window.fbq("init", C.metaPixelId); window.fbq("track", "PageView");
      if (page === "product") { var p = byId(param("id") || ""); if (p) track("ViewContent", "view_item", { content_ids: [p.id], content_name: pfull(p), content_type: "product", currency: "EGP", value: minPrice(p) }); }
    }
  }
  /* تسجيل رقم واتساب للعروض */
  function closeSubmit(e) {
    e.preventDefault();
    var i = $("#closePhone"), st = $("#closeSt"), ph = normPhone(i.value), ok = /^01[0125]\d{8}$/.test(ph);
    i.setAttribute("aria-invalid", String(!ok)); st.className = ok ? "" : "bad";
    if (!ok) { st.textContent = t("co.phone.err"); i.focus(); return; }
    track("Subscribe", "sign_up", { method: "whatsapp" });
    if (!C.sheetUrl) { window.open(waLink(t("close.msg", { n: ph })), "_blank", "noopener"); st.textContent = t("close.wa"); return; }
    fetch(C.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "subscribe", phone: ph, lang: lang }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw 0; st.textContent = t("close.ok"); i.value = ""; })
      .catch(function () { window.open(waLink(t("close.msg", { n: ph })), "_blank", "noopener"); st.textContent = t("close.wa"); });
  }

  /* ---------- الترجمة والرسم ---------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $all("[data-i18n]").forEach(function (el) { var v = t(el.getAttribute("data-i18n")); if (/\[[^\]]+\]/.test(v)) el.innerHTML = hl(esc(v)); else el.textContent = v; });
    $all("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    var tk = document.body.getAttribute("data-title");
    if (tk) document.title = (page === "home" ? brand() + " — " + t(tk) : t(tk) + " — " + brand());
  }
  function renderPage() {
    if (page === "home") pageHome();
    else if (page === "shop") pageShop();
    else if (page === "product") pageProduct();
    else if (page === "quiz") pageQuiz();
    else if (page === "discovery") pageDiscovery();
    else if (page === "gift") { pageGift(); giftCard(); }
    else pageHelp();
  }
  function renderAll() {
    applyStatic(); renderHeader(); renderFooter(); renderMenu(); renderPage(); updateCount();
    refreshCart();
    splitWords(); observe(); wireVideos(); paintTheme();
    if (page === "home") { var hd = $("#site-header"); if (hd) hd.classList.toggle("is-solid", (window.scrollY || 0) > 40); }
  }
  var io = null;
  function observe() {
    splitWords();
    var els = $all(".reveal:not(.in), .words:not(.in)");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (!io) io = new IntersectionObserver(function (ents) {
      root.classList.add("anim");
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); if (en.target.classList.contains("words")) settle(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* الزرار اللي اتضغط بيتعاد رسمه: رجّع التركيز ليه علشان اللي بيستخدم الكيبورد أو قارئ الشاشة */
  function refocus(el) {
    if (document.contains(el)) return;
    ["data-inc", "data-dec", "data-pqty", "data-mood", "data-gender", "data-pick", "data-gf", "data-gpick", "data-add"].some(function (a) {
      if (!el.hasAttribute(a)) return false;
      var n = $all("[" + a + "]").filter(function (x) { return x.getAttribute(a) === el.getAttribute(a) && !x.disabled; })[0];
      if (n) n.focus({ preventScroll: true });
      return true;
    });
  }

  /* ---------- الضغطات ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("button, a"); if (!el) return;
    var c, i;
    if (/^https:\/\/wa\.me\//.test(el.href || "")) track("Contact", "whatsapp_click", { page: page });
    if (el.hasAttribute("data-theme-toggle")) { setTheme(!isLight(), el); return; }
    if (el.hasAttribute("data-set-theme")) { setTheme(el.getAttribute("data-set-theme") === "light", el); return; }
    if (el.hasAttribute("data-wa-sent")) { lastOrder.sent = true; setPending(null); return; }
    if (el.hasAttribute("data-add")) {
      var qty = Number(el.getAttribute("data-qty")) || 1;
      addToCart(el.getAttribute("data-add"), Number(el.getAttribute("data-ml")) || 0, qty);
      if (page === "product" && el.closest(".buy-row, .buy-bar")) { pdpState.qty = 1; pageProduct(); wireVideos(); }
    } else if (el.hasAttribute("data-open")) { openPanel(el.getAttribute("data-open") === "cart" ? "cartPanel" : "menuPanel", el); }
    else if (el.hasAttribute("data-close")) { if (view === "receipt" && lastOrder && (lastOrder.sent || lastOrder.saved)) { lastOrder = null; setPending(null); } closePanels(); }
    else if (el.hasAttribute("data-lang")) { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("tayf-lang", lang); } catch (er) {} renderAll(); var lb = $("[data-lang]"); if (lb) lb.focus(); }
    else if (el.hasAttribute("data-inc") || el.hasAttribute("data-dec")) {
      c = getCart(); i = Number(el.getAttribute(el.hasAttribute("data-inc") ? "data-inc" : "data-dec"));
      if (c[i]) { c[i].qty += el.hasAttribute("data-inc") ? 1 : -1; if (c[i].qty < 1) c.splice(i, 1); saveCart(c); }
    } else if (el.hasAttribute("data-remove")) { c = getCart(); c.splice(Number(el.getAttribute("data-remove")), 1); saveCart(c); }
    else if (el.hasAttribute("data-checkout")) { view = "checkout"; renderCart(); var n = $("#name"); if (n) n.focus(); }
    else if (el.hasAttribute("data-back")) { readForm(); view = "cart"; renderCart(); }
    else if (el.hasAttribute("data-mood")) { shopState.mood = el.getAttribute("data-mood"); pageShop(); observe(); }
    else if (el.hasAttribute("data-gender")) { shopState.gender = el.getAttribute("data-gender"); pageShop(); observe(); }
    else if (el.hasAttribute("data-size")) { pdpState.ml = Number(el.getAttribute("data-size")); pageProduct(); observe(); var s = $('[data-size="' + pdpState.ml + '"]'); if (s) s.focus(); }
    else if (el.hasAttribute("data-pqty")) { pdpState.qty = Math.max(1, Math.min(20, pdpState.qty + Number(el.getAttribute("data-pqty")))); pageProduct(); observe(); }
    else if (el.hasAttribute("data-answer")) { quiz.answers[quiz.step] = el.getAttribute("data-answer"); quiz.step++; pageQuiz(); var qt = $("#qTitle"); if (qt) qt.focus(); }
    else if (el.hasAttribute("data-quiz-back")) { quiz.step = Math.max(0, quiz.step - 1); pageQuiz(); }
    else if (el.hasAttribute("data-quiz-reset")) { quiz = { step: 0, answers: [] }; pageQuiz(); }
    else if (el.hasAttribute("data-pick")) { var k = el.getAttribute("data-pick"), at = picks.indexOf(k); if (at >= 0) picks.splice(at, 1); else if (picks.length < 3) picks.push(k); builder(); }
    else if (el.id === "buildAdd") { if (picks.length === 3) { var three = picks.slice().sort(); picks = []; builder(); addToCart("set3", 0, 1, three); } }
    else if (el.hasAttribute("data-pair")) { addToCart("pair", 0, 1, el.getAttribute("data-pair").split(",").sort()); }
    else if (el.hasAttribute("data-gf")) { var kv = el.getAttribute("data-gf").split(":"); gf[kv[0]] = kv[1]; pageGift(); }
    else if (el.hasAttribute("data-gpick")) { gf.pick = el.getAttribute("data-gpick"); pageGift(); }
    else if (el.id === "giftAdd") {
      if (!gf.pick) return;
      form.gift = true; form.giftTo = $("#gcTo").value.trim(); form.card = $("#gcMsg").value.trim(); form.wrap = $("#gcWrap").checked; keepForm();
      var gp = byId(gf.pick), gz = gp && giftSize(gp); addToCart(gf.pick, gz ? gz.ml : 0, 1);
    }
    else if (el.id === "discAdd") { addToCart(DISC.id, 0, 1); }
    else return;
    observe(); refocus(el);
    if (el.tagName === "A" && el.hasAttribute("data-open")) e.preventDefault();
  });
  document.addEventListener("change", function (e) { if (e.target.id === "cartGov") { form.gov = e.target.value; keepForm(); renderCart(); var cg = $("#cartGov"); if (cg) cg.focus(); } });
  document.addEventListener("input", function (e) { if (/^gc(To|Msg)$/.test(e.target.id)) giftCard(); });
  document.addEventListener("submit", function (e) { if (e.target.id === "closeForm") closeSubmit(e); });
  document.addEventListener("change", function (e) { if (e.target.id === "sort") { shopState.sort = e.target.value; pageShop(); observe(); } });
  document.addEventListener("keydown", function (e) { 
    var p = $(".panel.open"); if (!p) return;
    if (e.key === "Escape") return closePanels();
    if (e.key !== "Tab") return;
    /* التنقل بالكيبورد يفضل جوه اللوحة المفتوحة */
    var f = $all("a[href], button:not([disabled]), input, select, textarea", p).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var a = document.activeElement, first = f[0], last = f[f.length - 1];
    if (!p.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener("click", function (e) { if (e.target.id === "scrim") closePanels(); });
  window.addEventListener("storage", function (e) { if (e.key === CART_KEY) { updateCount(); refreshCart(); } });

  /* ---------- الفيديوهات: تشتغل لما تظهر وتقف لما تختفي ---------- */
  var vio = null;
  function wireVideos() {
    if (window.innerWidth < 760) $all("video[data-small]").forEach(function (v) {
      v.querySelector("source").src = v.getAttribute("data-small"); v.removeAttribute("data-small");
      if (v.hasAttribute("data-small-poster")) v.poster = v.getAttribute("data-small-poster");
      v.load();
    });
    var vids = $all("video[data-autoplay]:not([data-wired])");
    vids.forEach(function (v) { v.setAttribute("data-wired", ""); });
    if (reduceMotion) { vids.forEach(function (v) { v.pause(); v.removeAttribute("autoplay"); }); return; }
    if (!("IntersectionObserver" in window)) { vids.forEach(function (v) { playSafe(v); }); return; }
    if (!vio) vio = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { if (v.preload === "none") v.preload = "auto"; playSafe(v); } else v.pause();
      });
    }, { rootMargin: "150px 0px" });
    vids.forEach(function (v) { vio.observe(v); });
  }
  function playSafe(v) { v.muted = true; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }

  /* فيديو الكارت لما الماوس يقف عليه */
  var canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHover && !reduceMotion) {
    document.addEventListener("mouseover", function (e) {
      var c = e.target.closest && e.target.closest(".card[data-video]"); if (!c || c.classList.contains("playing")) return;
      var cover = c.querySelector(".cover"), v = cover && cover.querySelector("video");
      if (!cover) return;
      if (!v) { v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("aria-hidden", "true"); v.src = c.getAttribute("data-video"); cover.appendChild(v); }
      c.classList.add("playing"); playSafe(v);
    });
    document.addEventListener("mouseout", function (e) {
      var c = e.target.closest && e.target.closest(".card.playing"); if (!c || (e.relatedTarget && c.contains(e.relatedTarget))) return;
      c.classList.remove("playing"); var v = c.querySelector(".cover video"); if (v) v.pause();
    });
  }

  /* ذرات دهب طايرة في الهيرو */
  function goldDust() {
    var cv = $("#dust"); if (!cv || reduceMotion || !cv.getContext) return;
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), parts = [], running = true;
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(anywhere) { return { x: Math.random() * W, y: anywhere ? Math.random() * H : H + 8, r: Math.random() * 1.5 + 0.4, vy: -(Math.random() * 0.32 + 0.06), vx: (Math.random() - 0.5) * 0.14, a: Math.random() * 0.55 + 0.2, tw: Math.random() * 6.28 }; }
    size(); window.addEventListener("resize", size);
    for (var i = 0, n = W < 700 ? 30 : 64; i < n; i++) parts.push(spawn(true));
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.shadowColor = "rgba(240,205,130,.9)"; ctx.shadowBlur = 8;
      for (var k = 0; k < parts.length; k++) {
        var p = parts[k]; p.x += p.vx; p.y += p.vy; p.tw += 0.025;
        if (p.y < -10) { parts[k] = spawn(false); continue; }
        ctx.globalAlpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
        ctx.fillStyle = isLight() ? "#B07F2C" : "#EFCF8A"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { var was = running; running = en[0].isIntersecting; if (running && !was) requestAnimationFrame(frame); }).observe(cv);
    requestAnimationFrame(frame);
  }

  /* الهيدر يبقى غامق بعد السكرول + حركة خفيفة للهيرو */
  function homeScroll() {
    var hd = $("#site-header"), inner = $(".hero-inner"), ticking = false;
    function upd() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      if (hd) hd.classList.toggle("is-solid", y > 40);
      if (inner && !reduceMotion && y < window.innerHeight) { inner.style.transform = "translateY(" + (y * 0.22).toFixed(1) + "px)"; inner.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.75))); }
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- جولة ٢: العناوين كلمة كلمة · كروت 3D · المؤشر الدهبي · الافتتاحية ---------- */
  /* شبكة أمان: لو الحركة اتأخرت لأي سبب، العنوان يثبت واضح بعد ما وقتها يخلص */
  function settle(el) { var n = el.querySelectorAll(".w").length; setTimeout(function () { el.classList.add("settled"); }, n * 70 + 1300); }
  var SPLIT_SEL = ".sec-head h2, .film blockquote, .spot-info h2, .disc-info h2, .gift-in h2, .marble h2, .page-hero h1, .jr-text h2, .q-title, .q-best";
  function splitWords() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    $all(SPLIT_SEL).forEach(function (el) {
      if (el.querySelector(".w")) return;
      var n = 0, frag = document.createDocumentFragment();
      Array.prototype.slice.call(el.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          node.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span"); s.className = "w"; s.style.setProperty("--wi", n++); s.textContent = part; frag.appendChild(s);
          });
        } else if (node.nodeType === 1 && node.tagName !== "BR") { node.classList.add("w"); node.style.setProperty("--wi", n++); frag.appendChild(node); }
        else frag.appendChild(node);
      });
      el.innerHTML = ""; el.appendChild(frag); el.classList.add("words");
    });
  }
  function tiltCards() {
    if (!canHover || reduceMotion) return;
    var cur = null, raf = 0, ev = null;
    function reset(m) { m.classList.remove("tilting"); m.style.transform = ""; }
    function frame() {
      raf = 0; if (!ev) return;
      var m = ev.target.closest && ev.target.closest(".card .card-media");
      if (cur && cur !== m) { reset(cur); cur = null; }
      if (!m) return;
      cur = m;
      var r = m.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      m.classList.add("tilting");
      m.style.transform = "perspective(900px) rotateY(" + ((x - 0.5) * 12).toFixed(2) + "deg) rotateX(" + ((0.5 - y) * 12).toFixed(2) + "deg)";
      m.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); m.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
    }
    document.addEventListener("mousemove", function (e) { ev = e; if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
    document.addEventListener("mouseout", function (e) {
      if (cur && !(e.relatedTarget && cur.contains(e.relatedTarget)) && cur.contains(e.target)) { reset(cur); cur = null; }
    });
  }
  function introCurtain() {
    var ic = $(".intro-curtain"); if (!ic) return;
    ic.addEventListener("click", function () { ic.remove(); });
    setTimeout(function () { if (ic.parentNode) ic.remove(); }, 4200);
  }

  /* رحلة العطر: ٣ فصول بيتبدلوا مع السكرول، والفيديو الظاهر بس هو اللي شغال */
  function journey() {
    var sec = $("#journey"); if (!sec) return;
    var vids = $all(".jr-v", sec), steps = $all(".jr-step", sec), cur = -1, near = false, ticking = false;
    if (reduceMotion) { sec.classList.add("jr-static"); return; }
    function upd() {
      ticking = false;
      var r = sec.getBoundingClientRect(), run = Math.max(1, r.height - innerHeight), p = Math.max(0, Math.min(1, -r.top / run));
      var vis = r.top < innerHeight * 1.2 && r.bottom > -innerHeight * 0.2;
      sec.style.setProperty("--p", p.toFixed(4));
      var i = Math.min(2, Math.floor(p * 3));
      if (i === cur && vis === near) return;
      cur = i; near = vis;
      vids.forEach(function (v, k) { v.classList.toggle("on", k === i); if (vis && k === i) playSafe(v); else v.pause(); });
      steps.forEach(function (s, k) { s.classList.toggle("on", k === i); });
      if (vis && vids[i + 1]) vids[i + 1].preload = "auto";
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  }

  /* ---------- البداية ---------- */
  analytics();
  ensurePanels();
  renderAll();
  /* اللينكات اللي بتودّي لجزء مرسوم بالكود (زي #build) */
  if (location.hash.length > 1) setTimeout(function () { var x = document.getElementById(location.hash.slice(1)); if (x) x.scrollIntoView(); }, 60);
  if (page === "home") { goldDust(); homeScroll(); introCurtain(); journey(); }
  tiltCards();
  loadProducts().then(function () { if (C.sheetUrl) renderAll(); });
})();
