// Главная Прометей01: шапка, мобильное меню, витрина направлений, окно заявки.
// Отправку форм, обновление кода и подсказку при сбое делает существующий site.js.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Шапка: тонкая линия после прокрутки
  var hdr = $(".hdr");
  var onScroll = function () { if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Мобильное меню
  var burger = $(".burger"), mnav = $("#mnav");
  var outside = [$("#main"), $(".ftr"), $(".nav"), $(".brand")];
  var setMenu = function (open) {
    if (!burger || !mnav) return;
    var was = burger.getAttribute("aria-expanded") === "true";
    if (was === open) return;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    mnav.classList.toggle("is-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    outside.forEach(function (el) { if (el) el.inert = open; });
    if (open) { var first = $("a", mnav); if (first) first.focus(); }
    else burger.focus();
  };
  // Фокус не уходит за пределы открытого меню (меню + кнопка закрытия)
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !mnav || !mnav.classList.contains("is-open")) return;
    var items = [burger].concat($$("a, button", mnav));
    var i = items.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
  });
  if (burger) burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  if (mnav) mnav.addEventListener("click", function (e) { if (e.target.closest("a, [data-lead-open]")) { burger.setAttribute("aria-expanded", "true"); setMenu(false); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mnav && mnav.classList.contains("is-open")) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });

  // Направления: на компьютере справа меняется фотография
  var stage = $(".svc-stage");
  if (stage) {
    var pics = $$("picture", stage);
    var caption = $(".svc-stage-cap", stage);
    var rows = $$(".svc-row");
    var show = function (row) {
      var key = row.getAttribute("data-svc");
      rows.forEach(function (r) { r.classList.toggle("is-active", r === row); });
      pics.forEach(function (p) { p.classList.toggle("is-on", p.getAttribute("data-svc") === key); });
    };
    rows.forEach(function (row) {
      row.addEventListener("mouseenter", function () { show(row); });
      row.addEventListener("focus", function () { show(row); });
    });
    if (rows[0]) show(rows[0]);
  }

  // Окно заявки
  var dlg = $("#leadDialog");
  if (dlg && typeof dlg.showModal === "function") {
    var title = $("[data-dlg-title]", dlg);
    var source = $("[name=form_source]", dlg);
    var cap = $(".captcha-image", dlg);
    var lastTrigger = null;
    $$("[data-lead-open]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        lastTrigger = btn;
        var service = btn.getAttribute("data-service");
        if (title) title.textContent = service ? service + " — заявка" : "Обсудить проект";
        if (source) source.value = service ? "Модальное окно: " + service : "Модальное окно: Главная";
        if (cap) {
          $("input[name=captcha]", dlg).value = "";
          cap.src = cap.dataset.baseSrc + "&t=" + Date.now();
        }
        dlg.showModal();
        var first = $("input[name=name]", dlg);
        if (first) first.focus();
      });
    });
    $$("[data-dlg-close]", dlg).forEach(function (b) { b.addEventListener("click", function () { dlg.close(); }); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { if (lastTrigger) lastTrigger.focus(); });
  } else {
    // Старые браузеры без <dialog>: ведём к форме внизу страницы
    $$("[data-lead-open]").forEach(function (btn) {
      btn.addEventListener("click", function (e) { e.preventDefault(); location.hash = "contact-form"; });
    });
  }
})();
