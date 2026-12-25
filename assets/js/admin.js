/* لوحة تحكم طَيف: الطلبات + تعديل العطور. بتكلم شيت Google.
   كلمة السر مش مكتوبة هنا، محفوظة جوه الشيت (Script Properties). */
(function () {
  "use strict";
  var C = window.TAYF_CONFIG || {}, app = document.getElementById("app");
  var KEY = "tayf-admin-key", TAB = "tayf-admin-tab";
  var data = { orders: [], statuses: [] }, scents = [], filter = "الكل", q = "", tab = "orders";
  try { tab = sessionStorage.getItem(TAB) === "scents" ? "scents" : "orders"; } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function $all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return Number(n || 0).toLocaleString("ar-EG") + " ج.م"; }
  function key() { try { return sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function setKey(k) { try { if (k) sessionStorage.setItem(KEY, k); else sessionStorage.removeItem(KEY); } catch (e) {} }
  function fmtDate(d) { var x = new Date(d); return isNaN(x) ? esc(d) : x.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }); }
  function waNum(p) { p = String(p || "").replace(/\D/g, ""); return p.indexOf("0") === 0 ? "2" + p : p; }
  function yes(v) { return v === true || /^(true|yes|1|نعم|ايوه|أيوه|متاح)$/i.test(String(v == null ? "" : v).trim()); }
  function get(params) { return fetch(C.sheetUrl + "?" + params + "&t=" + Date.now()).then(function (r) { return r.json(); }); }
  function post(body) {
    body.key = key();
    return fetch(C.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .catch(function () { throw new Error("مفيش اتصال بالشيت، جرّب تاني."); }).then(function (r) { return r.json(); });
  }
  function dirty() { return $all(".scent.dirty").length > 0; }
  function leaveOk() { return !dirty() || window.confirm("فيه تعديلات في العطور لسه ما اتحفظتش. تسيبها؟"); }

  if (!C.sheetUrl) {
    app.innerHTML = '<div class="login"><p class="msg">لوحة التحكم محتاجة ربط شيت Google الأول.</p>' +
      '<p>اعمل خطوات «ربط شيت Google» في ملف <b>GUIDE_AR.md</b>، وابعت رابط الشيت علشان يتحط في الموقع.</p>' +
      '<p class="muted">لحد ما يتربط، الطلبات بتوصلك على واتساب بس.</p></div>';
    return;
  }

  function chrome(on) { $("refresh").hidden = !on; $("logout").hidden = !on; $("tabs").hidden = !on; }

  function login(err) {
    chrome(false);
    app.innerHTML = '<form class="login adm" id="lf"><label for="k" style="font-weight:500">كلمة سر لوحة التحكم</label>' +
      '<input id="k" type="password" autocomplete="current-password" required>' +
      (err ? '<p class="msg err" role="alert">' + esc(err) + "</p>" : "") + '<button class="btn" type="submit">دخول</button></form>';
    $("k").focus();
    $("lf").addEventListener("submit", function (e) { e.preventDefault(); setKey($("k").value.trim()); load(); });
  }

  function load() {
    app.innerHTML = '<p class="msg" style="margin-top:24px">بيحمّل…</p>';
    Promise.all([post({ action: "orders" }), get("action=products").catch(function () { return null; })])
      .then(function (res) {
        var o = res[0], p = res[1];
        if (!o || !o.ok) { setKey(""); return login(o && o.error === "key" ? "كلمة السر غلط." : "حصلت مشكلة: " + (o && o.error)); }
        data = o;
        scents = p && p.ok && Array.isArray(p.products) ? p.products.filter(function (r) { return String(r.id || "").trim(); }) : [];
        chrome(true); show();
      })
      .catch(function () {
        app.innerHTML = '<p class="msg err" style="margin-top:24px">مش قادر أوصل للشيت. اتأكد من النت ومن رابط الشيت، وجرّب «تحديث».</p>';
        $("refresh").hidden = false;
      });
  }

  function show() {
    $all("#tabs [data-tab]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-tab") === tab)); });
    if (tab === "scents") renderScents(); else renderOrders();
  }

  /* ---------- الطلبات ---------- */
  function renderOrders() {
    var now = new Date(), today = now.toDateString(), month = now.getMonth(), year = now.getFullYear();
    var cancelled = data.statuses[4], todayCount = 0, newCount = 0, monthTotal = 0;
    data.orders.forEach(function (o) {
      var d = new Date(o.date);
      if (d.toDateString() === today) todayCount++;
      if (o.status === data.statuses[0]) newCount++;
      if (d.getMonth() === month && d.getFullYear() === year && o.status !== cancelled) monthTotal += Number(o.total) || 0;
    });
    app.innerHTML = '<div class="stats"><div class="stat"><span class="muted">طلبات النهارده</span><b>' + todayCount.toLocaleString("ar-EG") + "</b></div>" +
      '<div class="stat"><span class="muted">طلبات جديدة محتاجة تأكيد</span><b>' + newCount.toLocaleString("ar-EG") + "</b></div>" +
      '<div class="stat"><span class="muted">إجمالي الشهر (من غير الملغي)</span><b>' + money(monthTotal) + "</b></div></div>" +
      '<div class="tools">' + ["الكل"].concat(data.statuses).map(function (s) { return '<button class="chip" data-f="' + esc(s) + '" aria-pressed="' + (filter === s) + '">' + esc(s) + "</button>"; }).join("") +
      '<label class="search adm"><span class="sr-only">بحث</span><input id="q" type="search" placeholder="بحث بالاسم أو الموبايل أو رقم الطلب" value="' + esc(q) + '"></label></div>' +
      '<div class="orders" id="list"></div>';
    renderList();
    /* البحث بيرسم القايمة بس: لو اترسمت الخانة نفسها، كيبورد الموبايل العربي بيلخبط الحروف */
    $("q").addEventListener("input", function () { q = $("q").value.trim(); renderList(); });
  }
  function renderList() {
    var needle = q.toLowerCase().replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
    var list = data.orders.filter(function (o) {
      return (filter === "الكل" || o.status === filter) &&
        (!needle || [o.order_id, o.name, o.phone, o.governorate].join(" ").toLowerCase().indexOf(needle) >= 0);
    });
    $("list").innerHTML = list.length ? list.map(orderCard).join("") : '<p class="empty">مفيش طلبات هنا.</p>';
  }
  function orderCard(o) {
    var opts = data.statuses.map(function (s) { return "<option" + (o.status === s ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("");
    return '<article class="order adm' + (o.status === data.statuses[0] ? " st-new" : "") + '">' +
      "<div><h3>" + esc(o.order_id) + '</h3><span class="muted" style="font-size:14px">' + fmtDate(o.date) + "</span></div>" +
      '<div><label class="k" for="s-' + esc(o.order_id) + '">الحالة</label><select id="s-' + esc(o.order_id) + '" data-id="' + esc(o.order_id) + '">' + opts + "</select></div>" +
      '<div><span class="k">العميل</span>' + esc(o.name) + '<br><a href="tel:' + esc(o.phone) + '" dir="ltr">' + esc(o.phone) + '</a> · <a href="https://wa.me/' + waNum(o.phone) + '" target="_blank" rel="noopener">واتساب</a></div>' +
      '<div><span class="k">العنوان</span>' + esc(o.governorate) + " — " + esc(o.address) + "</div>" +
      '<div><span class="k">الطلب</span><span class="items">' + esc(o.items) + "</span></div>" +
      '<div><span class="k">الإجمالي</span><b>' + money(o.total) + "</b>" + (o.shipping === "" ? ' <span class="muted" style="font-size:13px">+ الشحن</span>' : "") + "</div>" +
      (o.gift ? '<div><span class="k">هدية لـ</span>' + esc(o.gift_to) + (o.card_message ? '<br><span class="muted">الكارت: ' + esc(o.card_message) + "</span>" : "") + "</div>" : "") +
      (o.free_samples ? '<div><span class="k">العينتين الببلاش</span>' + esc(o.free_samples) + "</div>" : "") +
      (o.gift_wrap ? '<div><span class="k">تغليف هدية</span>أيوه</div>' : "") +
      (o.coupon ? '<div><span class="k">كود خصم</span><span dir="ltr">' + esc(o.coupon) + "</span></div>" : "") +
      (o.notes ? '<div><span class="k">ملاحظات</span>' + esc(o.notes) + "</div>" : "") + "</article>";
  }

  /* ---------- العطور ---------- */
  function renderScents() {
    if (!scents.length) { app.innerHTML = '<p class="msg note">مفيش عطور في تاب Products في الشيت.</p>'; return; }
    app.innerHTML = '<p class="msg note">غيّر اللي إنت عايزه في أي عطر واضغط «احفظ». التعديل بيظهر في الموقع أول ما حد يفتحه أو يعمل تحديث. لإضافة عطر جديد أو تغيير صورة: من شيت Google، تاب Products.</p>' +
      '<div class="scents">' + scents.map(scentCard).join("") + "</div>";
  }
  function numField(i, name, label, v) {
    return '<div><label class="k" for="' + name + "-" + i + '">' + label + '</label><input id="' + name + "-" + i + '" name="' + name + '" type="number" inputmode="numeric" min="0" step="1" dir="ltr" value="' + esc(v) + '"></div>';
  }
  function checkField(i, name, label, on) {
    return '<label class="check"><input type="checkbox" name="' + name + '"' + (on ? " checked" : "") + "> " + label + "</label>";
  }
  function textField(i, name, label, v, ltr) {
    return '<div><label class="k" for="' + name + "-" + i + '">' + label + '</label><textarea id="' + name + "-" + i + '" name="' + name + '"' + (ltr ? ' dir="ltr"' : "") + ">" + esc(v) + "</textarea></div>";
  }
  var BADGES = [["", "من غير علامة"], ["best", "الأكثر مبيعًا"], ["new", "جديد"], ["limited", "إصدار محدود"]];
  function badgeField(i, v) {
    return '<div><label class="k" for="badge-' + i + '">العلامة على الكارت</label><select id="badge-' + i + '" name="badge">' + BADGES.map(function (b) {
      return '<option value="' + b[0] + '"' + (String(v || "") === b[0] ? " selected" : "") + ">" + b[1] + "</option>";
    }).join("") + "</select></div>";
  }
  function scentCard(r, i) {
    var id = String(r.id).trim(), isSet = id === "discovery-set";
    var title = isSet ? '<span>طقم التجربة</span>' : '<span class="latin">' + esc(r.name_en || r.name_ar) + "</span>" + (r.name_ar && r.name_en ? ' <span class="muted">· ' + esc(r.name_ar) + "</span>" : "");
    var img = r.image ? '<img src="' + esc(r.image) + '" alt="" loading="lazy">' : '<span class="ph" aria-hidden="true"></span>';
    var avail = r.available === "" || r.available == null ? true : yes(r.available);
    return '<form class="scent adm" data-i="' + i + '" novalidate>' + img + "<h3>" + title + '</h3><div class="body">' +
      '<div class="fields">' + numField(i, "price_50", isSet ? "سعر الطقم (ج.م)" : "سعر ٥٠ مل (ج.م)", r.price_50) +
      (isSet ? "" : numField(i, "price_100", "سعر ١٠٠ مل (ج.م)", r.price_100) + numField(i, "price_10", "سعر ١٠ مل (ج.م)", r.price_10) + numField(i, "price_refill", "إعادة تعبئة ٥٠ مل (ج.م)", r.price_refill) + badgeField(i, r.badge)) + "</div>" +
      '<div class="checks">' + checkField(i, "available", "متاح للطلب", avail) +
      (isSet ? "" : checkField(i, "featured", "مميز (بيظهر الأول في صفحة العطور)", yes(r.featured)) +
        checkField(i, "spotlight", "«في الضوء» في الرئيسية (عطر واحد بس)", yes(r.spotlight))) + "</div>" +
      (isSet ? "" : "<details><summary>الوصف</summary><div class=\"fields\">" + textField(i, "desc_ar", "الوصف بالعربي", r.desc_ar) + textField(i, "desc_en", "الوصف بالإنجليزي", r.desc_en, true) + "</div></details>") +
      '<div class="save"><button class="btn" type="submit">احفظ</button><span class="st" role="status"></span></div>' +
      "</div></form>";
  }
  function saveScent(f) {
    var i = Number(f.getAttribute("data-i")), r = scents[i]; if (!r) return;
    var id = String(r.id).trim(), isSet = id === "discovery-set", st = f.querySelector(".st"), btn = f.querySelector("button[type=submit]");
    var fields = {}, bad = $all("input[type=number]").filter(function (el) { return el.form === f && el.validity.badInput; })[0];
    if (bad) { st.className = "st err"; st.textContent = "السعر مكتوب غلط: أرقام بس."; bad.focus(); return; }
    ["price_50", "price_100", "price_10", "price_refill", "badge", "available", "featured", "spotlight", "desc_ar", "desc_en"].forEach(function (n) {
      var el = f.elements[n]; if (!el) return;
      fields[n] = el.type === "checkbox" ? el.checked : el.value.trim();
    });
    var p50 = Number(fields.price_50) || 0, p100 = Number(fields.price_100) || 0;
    if (p50 < 0 || p100 < 0 || (p50 <= 0 && p100 <= 0)) {
      st.className = "st err"; st.textContent = isSet ? "اكتب سعر الطقم." : "لازم سعر واحد على الأقل، وإلا العطر هيختفي من الموقع.";
      return;
    }
    btn.disabled = true; st.className = "st"; st.textContent = "بيحفظ…";
    post({ action: "product", id: id, fields: fields })
      .then(function (j) {
        if (!j || !j.ok) throw new Error(j && j.error === "key" ? "كلمة السر اتغيرت، اعمل خروج وادخل تاني." : j && j.error === "not found" ? "العطر ده مش لاقيه في الشيت." : "حصلت مشكلة: " + (j && j.error));
        Object.keys(fields).forEach(function (k) {
          var v = fields[k];
          r[k] = k === "available" ? (v ? "yes" : "no") : (k === "featured" || k === "spotlight") ? (v ? "yes" : "") : (k.indexOf("price") === 0 ? (Number(v) > 0 ? Math.round(Number(v)) : "") : v);
        });
        if (fields.spotlight) {
          scents.forEach(function (o) { if (o !== r) o.spotlight = ""; });
          $all('.scent input[name="spotlight"]').forEach(function (c) { if (c.form !== f) c.checked = false; });
        }
        btn.disabled = false; f.classList.remove("dirty");
        st.className = "st ok"; st.textContent = "اتحفظ ✓" + (j.missing && j.missing.length ? " (الشيت ناقصه عمود: " + j.missing.join("، ") + ")" : "");
      })
      .catch(function (er) { btn.disabled = false; st.className = "st err"; st.textContent = "ما اتحفظش: " + er.message; });
  }

  /* ---------- الضغطات ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-f")) { filter = b.getAttribute("data-f"); renderOrders(); }
    else if (b.hasAttribute("data-tab")) {
      var t = b.getAttribute("data-tab"); if (t === tab || !leaveOk()) return;
      tab = t; try { sessionStorage.setItem(TAB, tab); } catch (er) {} show();
    }
    else if (b.id === "refresh") { if (leaveOk()) load(); }
    else if (b.id === "logout") { if (leaveOk()) { setKey(""); login(); } }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f.classList || !f.classList.contains("scent")) return;
    e.preventDefault(); saveScent(f);
  });
  function markDirty(e) {
    var f = e.target.closest && e.target.closest(".scent"); if (!f) return;
    f.classList.add("dirty"); var st = f.querySelector(".st"); st.className = "st"; st.textContent = "فيه تعديل لسه ما اتحفظش";
  }
  document.addEventListener("input", markDirty);
  document.addEventListener("change", function (e) {
    var s = e.target;
    if (s.closest && s.closest(".scent")) return markDirty(e);
    if (!s.hasAttribute || !s.hasAttribute("data-id")) return;
    var was = (data.orders.filter(function (o) { return String(o.order_id) === s.getAttribute("data-id"); })[0] || {}).status;
    s.disabled = true;
    post({ action: "status", id: s.getAttribute("data-id"), status: s.value })
      .then(function (j) {
        if (!j || !j.ok) throw new Error(j && j.error === "key" ? "كلمة السر اتغيرت، اعمل خروج وادخل تاني." : "حصلت مشكلة: " + (j && j.error));
        data.orders.forEach(function (o) { if (String(o.order_id) === s.getAttribute("data-id")) o.status = s.value; });
        renderOrders();
      })
      .catch(function (er) { s.disabled = false; if (was) s.value = was; window.alert("ما اتحفظش: " + er.message); });
  });
  window.addEventListener("beforeunload", function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });

  if (key()) load(); else login();
})();
