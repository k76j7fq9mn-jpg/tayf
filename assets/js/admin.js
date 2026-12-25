/* لوحة طلبات طَيف — بتقرا الطلبات من شيت Google. كلمة السر مش مكتوبة هنا، محفوظة جوه الشيت. */
(function () {
  "use strict";
  var C = window.TAYF_CONFIG, app = document.getElementById("app");
  var KEY = "tayf-admin-key", data = { orders: [], statuses: [] }, filter = "الكل", q = "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return Number(n || 0).toLocaleString("ar-EG") + " ج.م"; }
  function key() { try { return sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function setKey(k) { try { if (k) sessionStorage.setItem(KEY, k); else sessionStorage.removeItem(KEY); } catch (e) {} }
  function fmtDate(d) { var x = new Date(d); return isNaN(x) ? esc(d) : x.toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }); }
  function waNum(p) { p = String(p || "").replace(/\D/g, ""); return p.indexOf("0") === 0 ? "2" + p : p; }

  if (!C.sheetUrl) {
    app.innerHTML = '<div class="login"><p class="msg">لوحة الطلبات محتاجة ربط شيت Google الأول.</p><p>افتح ملف <b>GUIDE_AR.md</b> واعمل الخطوات، وبعدها حط رابط الشيت في <b>assets/js/config.js</b> (sheetUrl).</p><p class="muted">لحد ما يتربط: الطلبات بتوصلك على واتساب بس.</p></div>';
    return;
  }

  function login(err) {
    document.getElementById("refresh").hidden = true; document.getElementById("logout").hidden = true;
    app.innerHTML = '<form class="login" id="lf"><label for="k" style="font-weight:600">كلمة سر لوحة الطلبات</label>' +
      '<input id="k" type="password" autocomplete="current-password" required style="font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--line);background:var(--card)">' +
      (err ? '<p class="msg err" role="alert">' + esc(err) + "</p>" : "") + '<button class="btn" type="submit">دخول</button></form>';
    document.getElementById("k").focus();
    document.getElementById("lf").addEventListener("submit", function (e) { e.preventDefault(); setKey(document.getElementById("k").value.trim()); load(); });
  }

  function load() {
    app.innerHTML = '<p class="msg" style="margin-top:24px">بيحمّل الطلبات…</p>';
    fetch(C.sheetUrl + "?action=orders&key=" + encodeURIComponent(key()))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) { setKey(""); return login(j.error === "key" ? "كلمة السر غلط." : "حصلت مشكلة: " + j.error); }
        data = j; document.getElementById("refresh").hidden = false; document.getElementById("logout").hidden = false; render();
      })
      .catch(function () { app.innerHTML = '<p class="msg err" style="margin-top:24px">مش قادر أوصل للشيت. اتأكد من النت ومن رابط sheetUrl، وجرّب تحديث.</p>'; document.getElementById("refresh").hidden = false; });
  }

  function render() {
    var now = new Date(), today = now.toDateString(), month = now.getMonth(), year = now.getFullYear();
    var cancelled = data.statuses[4];
    var todayCount = 0, newCount = 0, monthTotal = 0;
    data.orders.forEach(function (o) {
      var d = new Date(o.date);
      if (d.toDateString() === today) todayCount++;
      if (o.status === data.statuses[0]) newCount++;
      if (d.getMonth() === month && d.getFullYear() === year && o.status !== cancelled) monthTotal += Number(o.total) || 0;
    });
    var list = data.orders.filter(function (o) {
      if (filter !== "الكل" && o.status !== filter) return false;
      if (!q) return true;
      return [o.order_id, o.name, o.phone, o.governorate].join(" ").toLowerCase().indexOf(q.toLowerCase()) >= 0;
    });
    app.innerHTML = '<div class="stats"><div class="stat"><span class="muted">طلبات النهارده</span><b>' + todayCount.toLocaleString("ar-EG") + "</b></div>" +
      '<div class="stat"><span class="muted">طلبات جديدة محتاجة تأكيد</span><b>' + newCount.toLocaleString("ar-EG") + "</b></div>" +
      '<div class="stat"><span class="muted">إجمالي الشهر (من غير الملغي)</span><b>' + money(monthTotal) + "</b></div></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:16px">' +
      ["الكل"].concat(data.statuses).map(function (s) { return '<button class="chip" data-f="' + esc(s) + '" aria-pressed="' + (filter === s) + '">' + esc(s) + "</button>"; }).join("") +
      '<label style="margin-inline-start:auto;display:flex;gap:8px;align-items:center"><span class="sr-only">بحث</span><input id="q" type="search" placeholder="بحث بالاسم أو الموبايل أو رقم الطلب" value="' + esc(q) + '" style="font:inherit;padding:9px 12px;border:1px solid var(--line);background:var(--card);min-width:260px"></label></div>' +
      '<div class="orders">' + (list.length ? list.map(orderCard).join("") : '<p class="empty">مفيش طلبات هنا.</p>') + "</div>";
    var qi = document.getElementById("q");
    qi.addEventListener("input", function () { q = qi.value; var pos = qi.selectionStart; render(); var n = document.getElementById("q"); n.focus(); n.setSelectionRange(pos, pos); });
  }

  function orderCard(o) {
    var opts = data.statuses.map(function (s) { return "<option" + (o.status === s ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("");
    return '<article class="order' + (o.status === data.statuses[0] ? " st-new" : "") + '">' +
      "<div><h3>" + esc(o.order_id) + '</h3><span class="muted" style="font-size:14px">' + fmtDate(o.date) + "</span></div>" +
      '<div><label class="k" for="s-' + esc(o.order_id) + '">الحالة</label><select id="s-' + esc(o.order_id) + '" data-id="' + esc(o.order_id) + '">' + opts + "</select></div>" +
      '<div><span class="k">العميل</span>' + esc(o.name) + '<br><a href="tel:' + esc(o.phone) + '" dir="ltr">' + esc(o.phone) + '</a> · <a href="https://wa.me/' + waNum(o.phone) + '" target="_blank" rel="noopener">واتساب</a></div>' +
      '<div><span class="k">العنوان</span>' + esc(o.governorate) + " — " + esc(o.address) + "</div>" +
      '<div><span class="k">الطلب</span><span class="items">' + esc(o.items) + "</span></div>" +
      '<div><span class="k">الإجمالي</span><b>' + money(o.total) + "</b>" + (o.shipping === "" ? ' <span class="muted" style="font-size:13px">+ الشحن</span>' : "") + "</div>" +
      (o.gift ? '<div><span class="k">هدية لـ</span>' + esc(o.gift_to) + (o.card_message ? '<br><span class="muted">الكارت: ' + esc(o.card_message) + "</span>" : "") + "</div>" : "") +
      (o.notes ? '<div><span class="k">ملاحظات</span>' + esc(o.notes) + "</div>" : "") + "</article>";
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-f")) { filter = b.getAttribute("data-f"); render(); }
    else if (b.id === "refresh") load();
    else if (b.id === "logout") { setKey(""); login(); }
  });
  document.addEventListener("change", function (e) {
    var s = e.target; if (!s.hasAttribute || !s.hasAttribute("data-id")) return;
    s.disabled = true;
    fetch(C.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "status", key: key(), id: s.getAttribute("data-id"), status: s.value }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error);
        data.orders.forEach(function (o) { if (String(o.order_id) === s.getAttribute("data-id")) o.status = s.value; });
        render();
      })
      .catch(function (er) { s.disabled = false; alert("ما اتحفظش: " + er.message); });
  });

  if (key()) load(); else login();
})();
