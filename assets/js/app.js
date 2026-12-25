/* طَيف — تشغيل الموقع: اللغة، المنتجات، السلة، الطلب، الاختبار */
(function () {
  "use strict";
  var C = window.TAYF_CONFIG, I = window.TAYF_I18N, GOV = window.TAYF_GOVERNORATES;
  document.documentElement.classList.add("js");

  var lang = "ar";
  try { lang = localStorage.getItem("tayf-lang") === "en" ? "en" : "ar"; } catch (e) {}
  var PRODUCTS = (window.TAYF_PRODUCTS || []).slice();
  var DISC = Object.assign({}, window.TAYF_DISCOVERY || {});
  var page = document.body.getAttribute("data-page") || "";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- أدوات صغيرة ---------- */
  function brand() { return lang === "ar" ? C.brandAr : C.brandEn; }
  function t(key, vars) {
    var s = (I[lang] && I[lang][key]) || I.ar[key] || key;
    vars = Object.assign({ brand: brand(), year: new Date().getFullYear() }, vars || {});
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function num(n) { return Number(n).toLocaleString(lang === "ar" ? "ar-EG" : "en-US"); }
  function money(n) { return lang === "ar" ? num(n) + " " + C.currencyAr : C.currencyEn + " " + num(n); }
  function L(o) { return o ? (lang === "ar" ? o.ar : o.en) || o.ar || "" : ""; }
  /* اسم العطر الأوروبي هو الاسم الأساسي، ومعناه تحته */
  function pname(p) { return p.nameEn || p.nameAr; }
  function palt(p) { return lang === "ar" ? (p.nameAr || "") : (p.meaningEn || p.nameAr || ""); }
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
      })
      .catch(function (e) { console.warn("TAYF: sheet products unavailable, using local list", e); })
      .then(function () { clearTimeout(timer); });
  }

  /* ---------- السلة ---------- */
  var CART_KEY = "tayf-cart";
  function getCart() { try { var c = JSON.parse(localStorage.getItem(CART_KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} updateCount(); renderCart(); }
  function addToCart(id, ml, qty) {
    var c = getCart(), f = null;
    c.forEach(function (x) { if (x.id === id && x.ml === ml) f = x; });
    if (f) f.qty += qty || 1; else c.push({ id: id, ml: ml, qty: qty || 1 });
    saveCart(c); toast(t("cart.added"));
  }
  function lineInfo(item) {
    if (item.id === DISC.id) return { name: lang === "ar" ? DISC.nameAr : DISC.nameEn, meta: t("disc.sample") + " × " + num(PRODUCTS.length), price: DISC.price, isSet: true, off: !DISC.available };
    var p = byId(item.id); if (!p) return null;
    var s = null; p.sizes.forEach(function (z) { if (z.ml === item.ml) s = z; }); s = s || p.sizes[0];
    return { p: p, name: pname(p), meta: num(s.ml) + " " + t("p.ml"), price: s.price, ml: s.ml, off: !p.available };
  }
  function totals() {
    var sub = 0, count = 0;
    getCart().forEach(function (it) { var i = lineInfo(it); if (i && !i.off) { sub += i.price * it.qty; count += it.qty; } });
    var ship = typeof C.shippingFee === "number" ? C.shippingFee : null;
    return { sub: sub, ship: ship, total: sub + (ship || 0), count: count };
  }
  function updateCount() { var el = $("#cartCount"); if (el) el.textContent = totals().count ? num(totals().count) : ""; }

  /* ---------- الهيدر والفوتر ---------- */
  var NAV = [["shop.html", "nav.shop", "shop"], ["quiz.html", "nav.quiz", "quiz"], ["discovery.html", "nav.discovery", "discovery"], ["story.html", "nav.story", "story"]];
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
      return '<a href="' + n[0] + '"' + (page === n[2] ? ' aria-current="page"' : "") + ">" + t(n[1]) + "</a>";
    }).join("");
    h.innerHTML =
      '<a class="skip" href="#main">' + (lang === "ar" ? "انتقل للمحتوى" : "Skip to content") + "</a>" +
      '<p class="bar" style="margin:0">' + t("bar.cod") + "</p>" +
      '<div class="wrap"><nav class="nav" aria-label="' + (lang === "ar" ? "القائمة الرئيسية" : "Main") + '">' +
      '<div style="display:flex;align-items:center;gap:8px"><button class="icon-btn menu-btn" data-open="menu" aria-label="' + t("nav.menu") + '">' + ICON_MENU + "</button>" +
      '<div class="nav-links">' + links + "</div></div>" +
      '<a class="logo" href="index.html" aria-label="' + esc(brand()) + " — " + t("nav.home") + '"><span class="logo-en gold-text">' + esc(C.brandEn) + '</span><span class="logo-sub">Maison de Parfum</span></a>' +
      '<div class="nav-actions"><button class="icon-btn theme-btn" data-theme-toggle aria-label="' + themeLabel() + '" title="' + themeLabel() + '">' + ICON_SUN + ICON_MOON + '</button><button class="lang-btn" data-lang aria-label="' + t("lang.label") + '">' + t("lang.switch") + "</button>" +
      '<button class="icon-btn" data-open="cart" aria-label="' + t("nav.cart") + '">' + ICON_BAG + '<span class="cart-count" id="cartCount" aria-live="polite"></span></button></div>' +
      "</nav></div>";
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
      '<div class="footer-links">' + NAV.map(function (n) { return '<a href="' + n[0] + '">' + t(n[1]) + "</a>"; }).join("") + links + "</div>" +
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
      '<div class="panel-body"><ul class="menu-list"><li><a href="index.html">' + t("nav.home") + "</a></li>" +
      NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + t(n[1]) + "</a></li>"; }).join("") + "</ul></div>";
  }
  function openPanel(id, opener) {
    var p = $("#" + id); if (!p) return;
    lastOpener = opener || document.activeElement;
    if (id === "cartPanel") { if (!sending) { view = lastOrder && !getCart().length ? "receipt" : "cart"; renderCart(); } } else renderMenu();
    p.hidden = false;
    requestAnimationFrame(function () { p.classList.add("open"); $("#scrim").classList.add("open"); });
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
        '<p class="line-name">' + esc(i.name) + '</p><p class="line-meta">' + esc(i.meta) + " · " + (i.off ? t("p.unavailable") : money(i.price)) + "</p>" +
        '<div class="qty"><button data-dec="' + idx + '" aria-label="' + t("cart.dec") + '">−</button><span>' + num(it.qty) + '</span><button data-inc="' + idx + '" aria-label="' + t("cart.inc") + '">+</button></div></div>' +
        '<div style="text-align:end"><p style="margin:0">' + (i.off ? "—" : money(i.price * it.qty)) + '</p><button class="remove" data-remove="' + idx + '">' + t("cart.remove") + "</button></div></div>";
    });
    var foot = tt.count ? '<div class="sum-row"><span>' + t("cart.subtotal") + "</span><span>" + money(tt.sub) + "</span></div>" +
      '<div class="sum-row"><span>' + t("cart.shipping") + "</span><span>" + (tt.ship == null ? t("cart.shipping.zone") : money(tt.ship)) + "</span></div>" +
      '<div class="sum-row total"><span>' + t("cart.total") + "</span><span>" + money(tt.total) + "</span></div>" +
      '<button class="btn btn-block" data-checkout>' + t("cart.checkout") + "</button>" : "";
    p.innerHTML = '<div class="panel-head"><h2 id="cartTitle">' + t("cart.title") + '</h2><button class="icon-btn" data-close aria-label="' + t("nav.close") + '">' + ICON_X + "</button></div>" +
      '<div class="panel-body">' + body + "</div>" + (foot ? '<div class="panel-foot">' + foot + "</div>" : "");
  }

  var form = { name: "", phone: "", gov: "", address: "", notes: "", gift: false, giftTo: "", card: "" };
  function field(id, label, html, err) {
    return '<div class="field" id="f-' + id + '"><label for="' + id + '">' + label + "</label>" + html + (err ? '<span class="err" id="' + id + '-err">' + err + "</span>" : "") + "</div>";
  }
  function renderCheckout() {
    var p = $("#cartPanel"), tt = totals();
    var gov = '<select id="gov" required aria-describedby="gov-err"><option value="">' + t("co.gov.choose") + "</option>" +
      GOV.map(function (g) { var v = g[0]; return '<option value="' + esc(v) + '"' + (form.gov === v ? " selected" : "") + ">" + esc(lang === "ar" ? g[0] : g[1]) + "</option>"; }).join("") + "</select>";
    p.innerHTML = '<div class="panel-head"><h2 id="cartTitle">' + t("co.title") + '</h2><button class="icon-btn" data-close aria-label="' + t("nav.close") + '">' + ICON_X + "</button></div>" +
      '<form class="panel-body" id="coForm" novalidate>' +
      field("name", t("co.name"), '<input id="name" autocomplete="name" required aria-describedby="name-err" value="' + esc(form.name) + '">', t("co.required")) +
      field("phone", t("co.phone"), '<input id="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required aria-describedby="phone-err" placeholder="01xxxxxxxxx" value="' + esc(form.phone) + '">', t("co.phone.err")) +
      field("gov", t("co.gov"), gov, t("co.required")) +
      field("address", t("co.address"), '<textarea id="address" autocomplete="street-address" required aria-describedby="address-err">' + esc(form.address) + "</textarea>", t("co.required")) +
      '<label class="check"><input type="checkbox" id="gift"' + (form.gift ? " checked" : "") + "> " + t("co.gift") + "</label>" +
      '<div id="giftFields"' + (form.gift ? "" : " hidden") + ">" +
      field("giftTo", t("co.giftTo"), '<input id="giftTo" value="' + esc(form.giftTo) + '">') +
      field("card", t("co.card"), '<textarea id="card" maxlength="300">' + esc(form.card) + "</textarea>") + "</div>" +
      field("notes", t("co.notes"), '<textarea id="notes">' + esc(form.notes) + "</textarea>") +
      '<p class="note-box">' + t("co.pay") + "</p></form>" +
      '<div class="panel-foot"><div class="sum-row total"><span>' + t("cart.total") + "</span><span>" + money(tt.total) + "</span></div>" +
      (tt.ship == null ? '<p class="muted" style="margin:0;font-size:13px">' + t("cart.shipping") + ": " + t("cart.shipping.zone") + "</p>" : "") +
      '<button class="btn btn-block" type="submit" form="coForm" id="coSubmit">' + t("co.confirm") + "</button>" +
      '<button class="text-btn" data-back>' + t("co.back") + "</button></div>";
    $("#gift").addEventListener("change", function (e) { form.gift = e.target.checked; $("#giftFields").hidden = !form.gift; });
    $("#coForm").addEventListener("submit", submitOrder);
  }
  function readForm() {
    ["name", "phone", "gov", "address", "notes", "giftTo", "card"].forEach(function (k) { var el = $("#" + k); if (el) form[k] = el.value.trim(); });
    form.gift = !!($("#gift") && $("#gift").checked);
    form.phone = form.phone.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[^\d+]/g, "").replace(/^(\+|00)?20(?=1\d{9}$)/, "0");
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
      var nm = i.isSet || !i.p.nameAr || i.p.nameAr === i.name ? i.name : i.name + " (" + i.p.nameAr + ")";
      return { id: it.id, name: nm, size: i.isSet ? "set" : i.ml + "ml", qty: it.qty, price: i.price };
    }).filter(Boolean);
    var order = {
      id: orderId(), date: new Date().toISOString(), lang: lang,
      name: form.name, phone: form.phone, gov: form.gov, address: form.address, notes: form.notes,
      gift: form.gift, giftTo: form.gift ? form.giftTo : "", card: form.gift ? form.card : "",
      items: items, subtotal: tt.sub, shipping: tt.ship, total: tt.total
    };
    var done = function (saved) {
      sending = false; order.saved = !!saved; lastOrder = order; setPending(order); view = "receipt"; saveCart([]);
      form = { name: form.name, phone: form.phone, gov: form.gov, address: form.address, notes: "", gift: false, giftTo: "", card: "" };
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
      lines.push("• " + i.name + (i.size === "set" ? "" : " — " + num(parseInt(i.size, 10)) + " " + t("p.ml")) + " × " + num(i.qty) + " = " + money(i.price * i.qty));
    });
    lines.push("", t("cart.total") + ": " + money(o.total) + (o.shipping == null ? " (" + t("cart.shipping") + ": " + t("cart.shipping.zone") + ")" : ""));
    lines.push(t("wa.pay"));
    if (o.gift) { lines.push(t("wa.gift") + ": " + (o.giftTo || "—")); if (o.card) lines.push(t("wa.card") + ": " + o.card); }
    if (o.notes) lines.push(t("wa.notes") + ": " + o.notes);
    return lines.join("\n");
  }
  function renderReceipt() {
    var p = $("#cartPanel"), o = lastOrder; if (!o) { view = "cart"; return renderCart(); }
    p.innerHTML = '<div class="panel-head"><h2 id="cartTitle">' + t(o.saved ? "rc.title" : "rc.title.pending") + '</h2><button class="icon-btn" data-close aria-label="' + t("nav.close") + '">' + ICON_X + "</button></div>" +
      '<div class="panel-body" style="text-align:center"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#D4AF6A" stroke-width="1.2" aria-hidden="true" style="margin:12px auto"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3 3 7-7"/></svg>' +
      '<p class="muted" style="margin:0">' + t("rc.number") + '</p><p class="receipt-no">' + esc(o.id) + "</p>" +
      '<p style="margin:0 0 8px">' + t("rc.next") + "</p></div>" +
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
    return '<article class="card reveal" style="--d:' + ((i || 0) % 4) * 0.08 + 's"' + (p.video ? ' data-video="' + esc(p.video) + '"' : "") + ">" +
      '<div class="card-media is-night"><a class="cover" href="' + href + '" tabindex="-1" aria-hidden="true">' + pimg(p) + "</a>" +
      '<span class="shine" aria-hidden="true"></span><span class="glare" aria-hidden="true"></span><span class="card-badge" aria-hidden="true">' + badge(p) + "</span>" +
      '<div class="card-name"><h3><a href="' + href + '">' + esc(pname(p)) + '</a></h3><span class="ar">' + esc(palt(p)) + "</span></div></div>" +
      '<div class="card-body"><p class="notes"><span class="tag"><span class="dot" style="background:' + (MOOD_COLORS[p.mood] || "#ccc") + '"></span>' + t("mood." + p.mood) + "</span> · " + esc(L(p.heart)) + "</p>" +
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
    var g = $("#best"); if (g) g.innerHTML = PRODUCTS.slice(0, 8).map(card).join("");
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

  var pdpState = { ml: null, qty: 1 };
  function pageProduct() {
    var p = byId(param("id") || ""), root = $("#pdp");
    if (!p) {
      root.innerHTML = '<div class="empty"><p>' + t("p.notFound") + '</p><a class="btn btn-outline" href="shop.html">' + t("p.back") + "</a></div>";
      document.title = t("p.notFound") + " — " + brand(); return;
    }
    document.title = pname(p) + " — " + brand();
    if (!pdpState.ml || !p.sizes.some(function (s) { return s.ml === pdpState.ml; })) pdpState.ml = p.sizes[0].ml;
    var size = p.sizes.filter(function (s) { return s.ml === pdpState.ml; })[0];
    var layer = byId(p.layerWith);
    var sizes = p.sizes.map(function (s) {
      return '<button class="size-opt" role="radio" aria-checked="' + (s.ml === pdpState.ml) + '" data-size="' + s.ml + '"><span>' + num(s.ml) + " " + t("p.ml") + "</span><small>" + money(s.price) + "</small></button>";
    }).join("");
    var more = PRODUCTS.filter(function (x) { return x.id !== p.id; }).sort(function (a, b) { return (b.mood === p.mood) - (a.mood === p.mood); }).slice(0, 4);
    var oldFrame = root.querySelector('.pdp-frame[data-id="' + p.id + '"]');
    var frame = '<div class="pdp-frame is-night" data-id="' + esc(p.id) + '">' + pimg(p, true) +
      (p.video && !reduceMotion ? '<video muted loop playsinline autoplay preload="metadata"' + (p.img ? ' poster="' + esc(p.img) + '"' : "") + ' aria-hidden="true"><source src="' + esc(p.video) + '" type="video/mp4"></video>' : "") +
      '<span class="card-badge" aria-hidden="true">' + badge(p) + "</span></div>";
    root.innerHTML =
      '<nav class="crumbs" aria-label="' + (lang === "ar" ? "مكانك في الموقع" : "Breadcrumb") + '"><a href="index.html">' + t("nav.home") + '</a> / <a href="shop.html">' + t("nav.shop") + "</a> / <span>" + esc(pname(p)) + "</span></nav>" +
      '<div class="pdp"><div class="pdp-media">' + frame + '<p class="media-note" style="margin-top:10px">' + t("p.photoNote") + "</p></div>" +
      '<div class="pdp-info"><span class="tag"><span class="dot" style="background:' + MOOD_COLORS[p.mood] + '"></span>' + t("mood." + p.mood) + " · " + t("gender." + p.gender) + "</span>" +
      '<h1 class="display">' + esc(pname(p)) + '</h1><p class="pdp-sub" dir="auto">' + esc(palt(p)) + "</p>" +
      '<p style="margin:0;font-size:17px;line-height:1.9;color:var(--ink-2)">' + esc(pdesc(p)) + "</p>" +
      '<p class="pdp-price" aria-live="polite">' + money(size.price) + "</p>" +
      '<div><p class="eyebrow" style="margin-bottom:8px" id="sizeLbl">' + t("p.size") + '</p><div class="sizes" role="radiogroup" aria-labelledby="sizeLbl">' + sizes + "</div></div>" +
      '<div class="buy-row"><div class="qty" role="group" aria-label="' + t("p.qty") + '"><button data-pqty="-1" aria-label="' + t("cart.dec") + '">−</button><span>' + num(pdpState.qty) + '</span><button data-pqty="1" aria-label="' + t("cart.inc") + '">+</button></div>' +
      (p.available ? '<button class="btn" data-add="' + esc(p.id) + '" data-ml="' + pdpState.ml + '" data-qty="' + pdpState.qty + '">' + t("p.addToCart") + "</button>" : '<button class="btn" disabled>' + t("p.unavailable") + "</button>") + "</div>" +
      '<a class="muted" style="font-size:15px" href="' + waLink(t("wa.question") + ": " + pname(p)) + '" target="_blank" rel="noopener">' + (lang === "ar" ? "عندك سؤال؟ كلمنا على واتساب" : "Questions? Message us on WhatsApp") + "</a>" +
      '<h2 style="font-size:18px;margin:12px 0 0">' + t("p.notes") + "</h2>" + pyramid(p) +
      (layer ? '<h2 style="font-size:18px;margin:12px 0 0">' + t("p.layer") + '</h2><a class="layer-card" href="product.html?id=' + encodeURIComponent(layer.id) + '"><span class="line-thumb">' + pimg(layer) + '</span><span><strong class="latin" style="display:block;font-weight:500;font-size:18px">' + esc(pname(layer)) + '</strong><span class="muted" style="font-size:15px">' + esc(t("p.layer.d", { a: pname(p), b: pname(layer) })) + "</span></span></a>" : "") +
      "</div></div>" +
      '<section class="section" style="padding-top:0"><div class="section-head"><h2 class="display">' + t("p.more") + '</h2><a class="text-link" href="shop.html">' + t("home.all") + '</a></div><div class="grid grid-4">' + more.map(card).join("") + "</div></section>";
    if (oldFrame) { var nf = root.querySelector(".pdp-frame"); if (nf) nf.parentNode.replaceChild(oldFrame, nf); }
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
  }

  /* ---------- الترجمة والرسم ---------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $all("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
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
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); if (en.target.classList.contains("words")) settle(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* الزرار اللي اتضغط بيتعاد رسمه: رجّع التركيز ليه علشان اللي بيستخدم الكيبورد أو قارئ الشاشة */
  function refocus(el) {
    if (document.contains(el)) return;
    ["data-inc", "data-dec", "data-pqty", "data-mood", "data-gender", "data-add"].some(function (a) {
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
    if (el.hasAttribute("data-theme-toggle")) { setTheme(!isLight(), el); return; }
    if (el.hasAttribute("data-set-theme")) { setTheme(el.getAttribute("data-set-theme") === "light", el); return; }
    if (el.hasAttribute("data-wa-sent")) { lastOrder.sent = true; setPending(null); return; }
    if (el.hasAttribute("data-add")) {
      var qty = Number(el.getAttribute("data-qty")) || 1;
      addToCart(el.getAttribute("data-add"), Number(el.getAttribute("data-ml")) || 0, qty);
      if (page === "product") { pdpState.qty = 1; pageProduct(); }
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
    else if (el.id === "discAdd") { addToCart(DISC.id, 0, 1); }
    else return;
    observe(); refocus(el);
    if (el.tagName === "A" && el.hasAttribute("data-open")) e.preventDefault();
  });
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
  ensurePanels();
  renderAll();
  if (page === "home") { goldDust(); homeScroll(); introCurtain(); journey(); }
  tiltCards();
  loadProducts().then(function () { if (C.sheetUrl) renderAll(); });
})();
