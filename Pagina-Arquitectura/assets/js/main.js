/* =====================================================================
   Arquitectura de Computadoras · lógica del sitio
   (no necesitas editar este archivo: tus datos van en config.js)
   ===================================================================== */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = window.matchMedia && matchMedia("(pointer: fine)").matches;
  var CFG = window.SITIO || { redes: {}, archivos: {} };
  var PAGE = document.body.getAttribute("data-page") || "home";
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- 1. Elementos compartidos inyectados ---------- */
  function inject() {
    var defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="gradRain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff2d55"/><stop offset=".2" stop-color="#ff9500"/><stop offset=".4" stop-color="#ffd60a"/><stop offset=".6" stop-color="#34c759"/><stop offset=".8" stop-color="#0a84ff"/><stop offset="1" stop-color="#bf5af2"/></linearGradient>' +
      '<linearGradient id="gradHi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a84ff"/><stop offset="1" stop-color="#bf5af2"/></linearGradient>' +
      '<filter id="liquid-glass" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.01" numOctaves="2" seed="11" result="n"/><feGaussianBlur in="n" stdDeviation="2.5" result="b"/><feDisplacementMap in="SourceGraphic" in2="b" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      "</defs></svg>";
    var html = defs +
      '<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="grid-bg" aria-hidden="true"></div>' +
      '<div class="cursor-glow" aria-hidden="true"></div>' +
      '<div class="read-progress" aria-hidden="true"></div>' +
      '<div class="page-wipe" aria-hidden="true"></div>' +
      '<button class="to-top glass" type="button" aria-label="Volver arriba"><svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26"/></svg><svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>' +
      '<div class="viewer" role="dialog" aria-modal="true" aria-labelledby="v-title" hidden><div class="box"><div class="vbar"><h3 id="v-title">Archivo</h3><div class="actions"><a class="btn btn-sm glass" id="v-open" target="_blank" rel="noopener">Abrir en pestaña</a><a class="btn btn-sm glass" id="v-dl" download>Descargar</a><button class="icon-btn glass" type="button" id="v-close" aria-label="Cerrar visor"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div><div class="vbody" id="v-body"></div></div></div>';
    document.body.insertAdjacentHTML("afterbegin", html);
    // refracción SVG solo en navegadores Chromium (Safari/Firefox usan el blur normal)
    var brands = navigator.userAgentData && navigator.userAgentData.brands;
    if (!RM && brands && brands.some(function (b) { return /Chromium/.test(b.brand); })) document.documentElement.classList.add("lg-refract");
  }

  /* ---------- 2. Tema claro / oscuro ---------- */
  function theme() {
    var btn = $(".theme-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      var next = dark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      store.set("tema", next);
    });
  }

  /* ---------- 3. Encabezado y menú ---------- */
  function headerUI() {
    var h = $(".site-header"), nav = $(".main-nav"), mb = $(".menu-btn");
    var onScroll = function () {
      var y = window.scrollY;
      var c = y > 40;
      h.classList.toggle("compact", c);
      document.body.classList.toggle("compact-header", c);
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, y / max) : 0;
      document.documentElement.style.setProperty("--p", p.toFixed(4));
      $(".read-progress").style.setProperty("--p", p.toFixed(4));
      var tt = $(".to-top");
      tt.style.setProperty("--p", p.toFixed(4));
      tt.classList.toggle("show", y > 600);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (mb) {
      mb.addEventListener("click", function () {
        var open = !nav.classList.contains("open");
        nav.classList.toggle("open", open);
        mb.setAttribute("aria-expanded", String(open));
      });
      $$(".nav-pill").forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); }); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });
    }
    $(".to-top").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); });
  }

  /* ---------- 4. Efectos de puntero: brillo glass, inclinación 3D y halo ---------- */
  function pointerFX() {
    if (!FINE) return;
    document.body.classList.add("has-pointer");
    var glow = $(".cursor-glow");
    var raf = 0, cx = 0, cy = 0;
    document.addEventListener("pointermove", function (e) {
      cx = e.clientX; cy = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        if (!RM) { glow.style.setProperty("--cx", cx + "px"); glow.style.setProperty("--cy", cy + "px"); }
      });
      var g = e.target.closest && e.target.closest(".glass, .unit-card");
      if (g) {
        var r = g.getBoundingClientRect();
        g.style.setProperty("--mx", (e.clientX - r.left) + "px");
        g.style.setProperty("--my", (e.clientY - r.top) + "px");
      }
    }, { passive: true });
    if (RM) return;
    $$(".unit-card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        c.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", function () { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------- 5. Aparición al hacer scroll ---------- */
  function reveal() {
    // agrega reveal automático a bloques de contenido con retardo escalonado
    $$(".sub, .cards > .mini, .steps > li, .file, .slot").forEach(function (el) {
      if (el.classList.contains("reveal")) return;
      el.classList.add("reveal");
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      if (!el.classList.contains("sub")) el.style.setProperty("--rd", Math.min(i, 8) * 0.06 + "s");
    });
    var els = $$(".reveal:not(.in)");
    if (RM || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- 6. Transición rainbow entre páginas ---------- */
  function pageTransitions() {
    if (RM) return;
    var wipe = $(".page-wipe");
    document.body.classList.add("entering");
    setTimeout(function () { document.body.classList.remove("entering"); }, 900);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return; // mismo documento (anclas)
      e.preventDefault();
      wipe.classList.add("go");
      setTimeout(function () { location.href = url.href; }, 480);
    });
    addEventListener("pageshow", function (e) { if (e.persisted) wipe.classList.remove("go"); });
  }

  /* ---------- 7. Home: texto animado y contadores ---------- */
  function countFiles(kind) {
    var t = 0, A = CFG.archivos || {};
    Object.keys(A).forEach(function (k) { t += ((A[k] || {})[kind] || []).length; });
    return t;
  }
  function home() {
    var typer = $(".typer");
    if (typer && !RM) {
      var words = typer.getAttribute("data-words").split("|"), wi = 0, ci = words[0].length, del = true;
      var tick = function () {
        var w = words[wi];
        if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
        else { ci++; if (ci >= words[wi].length) { del = true; typer.textContent = words[wi]; return setTimeout(tick, 2200); } }
        typer.textContent = words[wi].slice(0, Math.max(ci, 0)) || "​";
        setTimeout(tick, del ? 45 : 85);
      };
      setTimeout(tick, 2600);
    }
    $$("[data-count-files]").forEach(function (b) { b.setAttribute("data-count", countFiles(b.getAttribute("data-count-files"))); });
    $$("[data-chip-files]").forEach(function (c) {
      var u = (CFG.archivos || {})[c.getAttribute("data-chip-files")] || {};
      var n = (u.presentaciones || []).length + (u.practicas || []).length;
      c.textContent = n + (n === 1 ? " archivo" : " archivos");
    });
    var counters = $$("[data-count]");
    var run = function (b) {
      var to = +b.getAttribute("data-count");
      if (RM) { b.textContent = to; return; }
      var t0 = performance.now(), d = 1400;
      var step = function (now) {
        var k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3);
        b.textContent = Math.round(to * e);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }); }, { threshold: 0.5 });
      counters.forEach(function (c) { io.observe(c); });
    } else counters.forEach(run);
  }

  /* ---------- 8. Pestañas Liquid Glass ---------- */
  function tabs() {
    var list = $(".tabs");
    if (!list) return;
    var btns = $$(".tab", list), ind = $(".tab-ind", list);
    var place = function (b) {
      ind.style.width = b.offsetWidth + "px";
      ind.style.transform = "translateX(" + b.offsetLeft + "px)";
    };
    var select = function (name, focus, fromHash) {
      var b = btns.filter(function (x) { return x.getAttribute("data-tab") === name; })[0] || btns[0];
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      place(b);
      if (focus) b.focus();
      if (!fromHash) {
        var h = b.getAttribute("data-tab") === "info" ? location.pathname + location.search : "#" + b.getAttribute("data-tab");
        history.replaceState(null, "", h);
      }
      requestAnimationFrame(reveal);
    };
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () {
        select(b.getAttribute("data-tab"));
        var top = $(".tabs-wrap").getBoundingClientRect().top;
        if (top < 0 || top > innerHeight * 0.6) $(".unit-hero").scrollIntoView({ behavior: RM ? "auto" : "smooth" });
      });
      b.addEventListener("keydown", function (e) {
        var k = e.key, j = -1;
        if (k === "ArrowRight") j = (i + 1) % btns.length;
        else if (k === "ArrowLeft") j = (i - 1 + btns.length) % btns.length;
        else if (k === "Home") j = 0;
        else if (k === "End") j = btns.length - 1;
        if (j > -1) { e.preventDefault(); select(btns[j].getAttribute("data-tab"), true); }
      });
    });
    var fromHash = function () {
      var h = location.hash.slice(1);
      if (h === "presentacion" || h === "practicas") select(h, false, true);
      else {
        select("info", false, true);
        if (h) { var t = document.getElementById(h); if (t) setTimeout(function () { t.scrollIntoView(); }, 60); }
      }
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    addEventListener("resize", function () { place($(".tab[aria-selected=true]", list)); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place($(".tab[aria-selected=true]", list)); });
  }

  /* ---------- 9. Índice (temario) con scroll-spy ---------- */
  function toc() {
    var ol = $("#toc-list");
    if (!ol) return;
    var heads = $$(".content [data-toc]");
    heads.forEach(function (h) {
      var li = document.createElement("li");
      li.className = "l" + h.tagName.charAt(1);
      var a = document.createElement("a");
      a.href = "#" + h.id;
      var n = document.createElement("span"); n.className = "tn"; n.textContent = h.getAttribute("data-num");
      var t = document.createElement("span"); t.textContent = h.getAttribute("data-toc");
      a.appendChild(n); a.appendChild(t); li.appendChild(a); ol.appendChild(li);
      a.addEventListener("click", function (e) {
        e.preventDefault();
        h.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", "#" + h.id);
        var tc = $(".toc"); if (tc.classList.contains("open")) { tc.classList.remove("open"); $(".toc-toggle").setAttribute("aria-expanded", "false"); }
      });
    });
    var tg = $(".toc-toggle");
    tg.addEventListener("click", function () {
      var o = !$(".toc").classList.contains("open");
      $(".toc").classList.toggle("open", o); tg.setAttribute("aria-expanded", String(o));
    });
    if (!("IntersectionObserver" in window)) return;
    var links = $$("a", ol), cur = null;
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var a = links.filter(function (l) { return l.getAttribute("href") === "#" + en.target.id; })[0];
        if (!a || a === cur) return;
        if (cur) cur.classList.remove("active");
        cur = a; a.classList.add("active");
        var box = $(".toc"), r = a.getBoundingClientRect(), br = box.getBoundingClientRect();
        if (r.top < br.top + 40 || r.bottom > br.bottom - 20) box.scrollTop += r.top - br.top - br.height / 3;
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    heads.forEach(function (h) { io.observe(h); });
  }

  /* ---------- 10. Archivos: presentaciones y prácticas ---------- */
  var LABEL = { pdf: "PDF", html: "HTML", pptx: "PPT", docx: "DOC", xlsx: "XLS", imagen: "IMG", video: "VID", zip: "ZIP", link: "URL" };
  function guessType(f) {
    var ext = (f.split("?")[0].split(".").pop() || "").toLowerCase();
    if (/^https?:/.test(f) && !/\.(pdf|pptx?|docx?|xlsx?|png|jpe?g|gif|webp|mp4|webm|zip|html?)$/i.test(f)) return "link";
    if (ext === "pdf") return "pdf";
    if (/^html?$/.test(ext)) return "html";
    if (/^pptx?$/.test(ext)) return "pptx";
    if (/^docx?$/.test(ext)) return "docx";
    if (/^xlsx?$/.test(ext)) return "xlsx";
    if (/^(png|jpe?g|gif|webp|svg)$/.test(ext)) return "imagen";
    if (/^(mp4|webm|mov)$/.test(ext)) return "video";
    if (/^(zip|rar|7z)$/.test(ext)) return "zip";
    return "link";
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fmtDate(s) {
    var d = new Date(s + "T12:00:00");
    if (isNaN(d)) return s;
    return d.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
  }
  function files() {
    var key = PAGE;
    var data = (CFG.archivos || {})[key] || {};
    $$("[data-tab-count]").forEach(function (c) { c.textContent = (data[c.getAttribute("data-tab-count")] || []).length; });
    $$("[data-files]").forEach(function (grid) {
      var kind = grid.getAttribute("data-files");
      var list = data[kind] || [];
      grid.textContent = "";
      list.forEach(function (f, i) {
        var type = (f.tipo || guessType(f.archivo || "")).toLowerCase();
        if (type === "ppt") type = "pptx"; if (type === "doc") type = "docx"; if (type === "img" || type === "image") type = "imagen";
        var card = el("article", "file glass");
        card.style.setProperty("--rd", Math.min(i, 8) * 0.07 + "s");
        var top = el("div", "ftype");
        top.appendChild(el("span", "ficon " + (LABEL[type] ? type : "link"), LABEL[type] || "URL"));
        if (f.fecha) top.appendChild(el("span", "date", fmtDate(f.fecha)));
        card.appendChild(top);
        card.appendChild(el("h3", null, f.titulo || "Sin título"));
        card.appendChild(el("p", null, f.descripcion || ""));
        var acts = el("div", "actions");
        if (type === "link") {
          var go = el("a", "btn btn-sm btn-rainbow", "Abrir enlace ↗"); go.href = f.archivo; go.target = "_blank"; go.rel = "noopener"; acts.appendChild(go);
        } else {
          var v = el("button", "btn btn-sm btn-rainbow", "Ver aquí"); v.type = "button";
          v.addEventListener("click", function () { openViewer(f, type, v); });
          acts.appendChild(v);
          var d = el("a", "btn btn-sm glass", "Descargar"); d.href = f.archivo; d.setAttribute("download", ""); acts.appendChild(d);
        }
        card.appendChild(acts);
        grid.appendChild(card);
      });
      // si la lista está vacía, solo muestra un aviso sencillo
      if (!list.length) grid.appendChild(el("p", "empty", kind === "practicas" ? "Aún no hay prácticas en esta unidad." : "Aún no hay presentaciones en esta unidad."));
    });
  }

  var lastFocus = null;
  function openViewer(f, type, from) {
    var vw = $(".viewer"), body = $("#v-body");
    lastFocus = from;
    $("#v-title").textContent = f.titulo || "Archivo";
    var abs = new URL(f.archivo, location.href).href;
    $("#v-open").href = f.archivo; $("#v-dl").href = f.archivo;
    body.textContent = "";
    var online = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
    if (type === "pdf" || type === "html") {
      var fr = el("iframe"); fr.src = f.archivo; fr.title = f.titulo || "Archivo"; fr.setAttribute("allow", "fullscreen"); fr.setAttribute("allowfullscreen", "");
      body.appendChild(fr);
    } else if (type === "imagen") {
      var im = el("img"); im.src = f.archivo; im.alt = f.titulo || ""; body.appendChild(im);
    } else if (type === "video") {
      var vd = el("video"); vd.src = f.archivo; vd.controls = true; vd.playsInline = true; body.appendChild(vd);
    } else if ((type === "pptx" || type === "docx" || type === "xlsx") && online) {
      var of = el("iframe"); of.src = "https://view.officeapps.live.com/op/embed.aspx?src=" + encodeURIComponent(abs); of.title = f.titulo || "Documento"; body.appendChild(of);
    } else {
      var m = el("div", "msg");
      m.appendChild(el("p", null, (type === "pptx" || type === "docx" || type === "xlsx")
        ? "La vista previa de archivos de Office funciona cuando la página ya está publicada en GitHub Pages. Mientras tanto, descárgalo con el botón de arriba."
        : "Este tipo de archivo no tiene vista previa. Descárgalo con el botón de arriba."));
      body.appendChild(m);
    }
    vw.hidden = false;
    requestAnimationFrame(function () { vw.classList.add("open"); });
    document.documentElement.style.overflow = "hidden";
    $("#v-close").focus();
  }
  function closeViewer() {
    var vw = $(".viewer");
    if (vw.hidden) return;
    vw.classList.remove("open");
    document.documentElement.style.overflow = "";
    setTimeout(function () { vw.hidden = true; $("#v-body").textContent = ""; }, RM ? 0 : 350);
    if (lastFocus) lastFocus.focus();
  }
  function viewerUI() {
    var vw = $(".viewer");
    $("#v-close").addEventListener("click", closeViewer);
    vw.addEventListener("click", function (e) { if (e.target === vw) closeViewer(); });
    document.addEventListener("keydown", function (e) {
      if (vw.hidden) return;
      if (e.key === "Escape") closeViewer();
      if (e.key === "Tab") { // mantener el foco dentro del visor
        var f = $$("a[href], button", $(".vbar", vw)); var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- 11. Pie de página: redes, autor y año ---------- */
  function footer() {
    var R = CFG.redes || {};
    $$("[data-social]").forEach(function (a) {
      var url = (R[a.getAttribute("data-social")] || "").trim();
      if (!url) { a.parentNode.classList.add("is-empty"); a.classList.add("is-empty"); a.parentNode.style.display = "none"; return; }
      a.href = url;
    });
    if (CFG.autor) $$("[data-autor]").forEach(function (s) { s.textContent = CFG.autor; });
    $$("[data-year]").forEach(function (s) { s.textContent = new Date().getFullYear(); });
  }

  /* ---------- 12. Widgets interactivos ---------- */
  function bin8(n) { var s = (n & 255).toString(2); return ("00000000" + s).slice(-8).replace(/(\d{4})(\d{4})/, "$1 $2"); }

  function aluWidget() {
    var w = $("#w-alu"); if (!w) return;
    var A = $("#alu-a"), B = $("#alu-b"), op = "ADD";
    var calc = function () {
      var a = Math.max(0, Math.min(255, parseInt(A.value, 10) || 0)), b = Math.max(0, Math.min(255, parseInt(B.value, 10) || 0));
      var r = 0, C = false, V = false, ex = "";
      if (op === "ADD") { r = a + b; C = r > 255; r &= 255; V = ((a ^ r) & (b ^ r) & 0x80) !== 0; ex = a + " + " + b + " = " + (a + b) + (C ? " → no cabe en 8 bits: se activa el acarreo (C) y se guarda " + r + "." : "."); }
      else if (op === "SUB" || op === "CMP") { r = a - b; C = a < b; r &= 255; V = ((a ^ b) & (a ^ r) & 0x80) !== 0;
        ex = op === "CMP" ? "CMP resta sin guardar el resultado y solo ajusta banderas: " + a + (a > b ? " > " : a < b ? " < " : " = ") + b + " → " + (a === b ? "Z = 1 (son iguales)." : a < b ? "C = 1 (hubo préstamo, A es menor)." : "Z = 0 y C = 0 (A es mayor).")
          : a + " − " + b + (C ? " es negativo: se pide prestado (C = 1) y el resultado en 8 bits es " + r + "." : " = " + r + "."); }
      else if (op === "AND") { r = a & b; ex = "AND deja en 1 solo los bits que valen 1 en ambos operandos."; }
      else if (op === "OR") { r = a | b; ex = "OR deja en 1 los bits que valen 1 en al menos un operando."; }
      else if (op === "XOR") { r = a ^ b; ex = "XOR deja en 1 los bits que son diferentes entre A y B."; }
      else if (op === "NOT") { r = (~a) & 255; ex = "NOT invierte cada bit de A."; }
      var flags = { Z: r === 0, N: (r & 0x80) !== 0, C: C, V: V };
      $("#alu-ab").textContent = bin8(a);
      $("#alu-bb").textContent = op === "NOT" ? "— (no se usa)" : bin8(b);
      $("#alu-rb").textContent = op === "CMP" ? "(no se guarda)" : bin8(r);
      $("#alu-r").textContent = op === "CMP" ? (a > b ? "A > B" : a < b ? "A < B" : "A = B") : r + (flags.N ? "  (" + (r - 256) + " con signo)" : "");
      $$(".flag", w).forEach(function (f) { f.classList.toggle("on", !!flags[f.getAttribute("data-f")]); });
      $("#alu-ex").textContent = ex;
    };
    $$(".seg button", w).forEach(function (b) {
      b.addEventListener("click", function () { op = b.getAttribute("data-op"); $$(".seg button", w).forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); calc(); });
      b.setAttribute("aria-pressed", String(b.classList.contains("is-on")));
    });
    A.addEventListener("input", calc); B.addEventListener("input", calc);
    calc();
  }

  function cpuWidget() {
    var w = $("#w-cpu"); if (!w) return;
    var PROG = [[100, "LOAD", 200], [101, "ADD", 201], [102, "STORE", 202], [103, "HALT", null]];
    var S, timer = null;
    var reset = function () {
      S = { PC: 100, MAR: "—", MDR: "—", IR: "—", ACC: 0, mem: { 200: 7, 201: 5, 202: 0 }, phase: 0, cur: null, done: false };
      render([], ""); $("#cpu-ex").innerHTML = "Programa: <b>M[202] ← M[200] + M[201]</b>. Presiona <b>Siguiente paso</b> para comenzar.";
      stopAuto();
    };
    var render = function (flash, ph) {
      var prog = $("#cpu-prog"); prog.textContent = "";
      PROG.forEach(function (p) {
        var li = el("li"); li.appendChild(el("span", null, p[0])); li.appendChild(el("b", null, p[1] + (p[2] != null ? " " + p[2] : "")));
        if (S.cur === p[0]) li.className = "cur"; prog.appendChild(li);
      });
      var mem = $("#cpu-mem"); mem.textContent = "";
      [200, 201, 202].forEach(function (a) { var c = el("div", "cell" + (flash.indexOf("m" + a) > -1 ? " hit" : "")); c.appendChild(el("small", null, "M[" + a + "]")); c.appendChild(document.createTextNode(S.mem[a])); mem.appendChild(c); });
      var regs = $("#cpu-regs"); regs.textContent = "";
      ["PC", "MAR", "MDR", "IR", "ACC"].forEach(function (r) { var d = el("div", "reg" + (flash.indexOf(r) > -1 ? " flash" : "")); d.appendChild(el("small", null, r)); d.appendChild(document.createTextNode(S[r])); regs.appendChild(d); });
      var st = el("div", "reg"); st.appendChild(el("small", null, "ESTADO")); st.appendChild(document.createTextNode(S.done ? "Detenido" : "Ejecutando")); regs.appendChild(st);
      $$(".phase span", w).forEach(function (s) { s.classList.toggle("on", s.getAttribute("data-ph") === ph); });
    };
    var step = function () {
      if (S.done) { reset(); return; }
      var ex = $("#cpu-ex"), fl = [], ph = "";
      if (S.phase === 0) {
        var ins = PROG.filter(function (p) { return p[0] === S.PC; })[0];
        S.cur = S.PC; S.MAR = S.PC; S.MDR = ins[1] + (ins[2] != null ? " " + ins[2] : ""); S.IR = S.MDR; S.PC++;
        fl = ["PC", "MAR", "MDR", "IR"]; ph = "fetch";
        ex.innerHTML = "<b>FETCH:</b> MAR ← PC (" + S.MAR + "); se lee la memoria y la instrucción pasa por MDR al IR. Luego PC ← PC + 1 = " + S.PC + ".";
        S.phase = 1;
      } else if (S.phase === 1) {
        var parts = String(S.IR).split(" "); ph = "decode"; fl = ["IR"];
        var desc = { LOAD: "cargar en el acumulador el dato de la dirección " + parts[1], ADD: "sumar al acumulador el dato de la dirección " + parts[1], STORE: "guardar el acumulador en la dirección " + parts[1], HALT: "detener el programa" }[parts[0]];
        ex.innerHTML = "<b>DECODE:</b> la unidad de control interpreta el código de operación <b>" + parts[0] + "</b>: " + desc + ".";
        S.phase = 2;
      } else {
        var q = String(S.IR).split(" "), adr = +q[1]; ph = "execute";
        if (q[0] === "LOAD") { S.MAR = adr; S.MDR = S.mem[adr]; S.ACC = S.MDR; fl = ["MAR", "MDR", "ACC", "m" + adr]; ex.innerHTML = "<b>EXECUTE:</b> MAR ← " + adr + ", MDR ← M[" + adr + "] = " + S.MDR + ", ACC ← MDR = " + S.ACC + "."; }
        else if (q[0] === "ADD") { S.MAR = adr; S.MDR = S.mem[adr]; var old = S.ACC; S.ACC = old + S.MDR; fl = ["MAR", "MDR", "ACC", "m" + adr]; ex.innerHTML = "<b>EXECUTE:</b> MDR ← M[" + adr + "] = " + S.MDR + "; la ALU suma ACC ← " + old + " + " + S.MDR + " = " + S.ACC + "."; }
        else if (q[0] === "STORE") { S.MAR = adr; S.MDR = S.ACC; S.mem[adr] = S.ACC; fl = ["MAR", "MDR", "m" + adr]; ex.innerHTML = "<b>EXECUTE / WRITE BACK:</b> MAR ← " + adr + ", MDR ← ACC; se escribe M[" + adr + "] = " + S.ACC + "."; }
        else { S.done = true; ex.innerHTML = "<b>HALT:</b> fin del programa. M[202] = " + S.mem[202] + " ✓. Presiona de nuevo para reiniciar."; stopAuto(); }
        S.phase = 0;
      }
      render(fl, ph);
    };
    var stopAuto = function () { if (timer) { clearInterval(timer); timer = null; } $("#cpu-auto").textContent = "▶ Automático"; };
    $("#cpu-step").addEventListener("click", step);
    $("#cpu-reset").addEventListener("click", reset);
    $("#cpu-auto").addEventListener("click", function () {
      if (timer) return stopAuto();
      if (S.done) reset();
      $("#cpu-auto").textContent = "❚❚ Pausa";
      timer = setInterval(step, 1500); step();
    });
    reset();
  }

  function addrWidget() {
    var w = $("#w-addr"); if (!w) return;
    var MEM = [[1000, 1012], [1004, 42], [1008, 77], [1012, 99], [1020, 55], [1040, "ADD…"]];
    var M = {
      "Inmediato": { ins: "MOV R1, #10", ea: "— (no hay)", op: "10", acc: 0, ptr: [], hit: [], ex: "El dato viene dentro de la propia instrucción: no se accede a memoria. Es el modo más rápido, pero el valor es fijo." },
      "Directo": { ins: "MOV R1, [1004]", ea: "1004", op: "42", acc: 1, ptr: [], hit: [1004], ex: "La instrucción contiene la dirección 1004; se lee la memoria una vez y se obtiene 42." },
      "Indirecto": { ins: "MOV R1, [[1000]]", ea: "1012", op: "99", acc: 2, ptr: [1000], hit: [1012], ex: "En 1000 no está el dato sino otra dirección (1012). Se hacen dos accesos: primero se lee el apuntador y luego el dato 99." },
      "Registro": { ins: "MOV R1, R3   (R3 = 25)", ea: "— (registro R3)", op: "25", acc: 0, ptr: [], hit: [], ex: "El operando está en un registro de la CPU. No se accede a memoria, por eso es muy rápido." },
      "Indirecto por registro": { ins: "MOV R1, [R2]   (R2 = 1008)", ea: "1008", op: "77", acc: 1, ptr: [], hit: [1008], ex: "El registro R2 guarda la dirección 1008; se lee la memoria en esa dirección y se obtiene 77." },
      "Indexado": { ins: "MOV R1, 1000[RX]   (RX = 20)", ea: "1000 + 20 = 1020", op: "55", acc: 1, ptr: [], hit: [1020], ex: "Dirección efectiva = dirección base + índice. Al cambiar RX se recorre un arreglo elemento por elemento." },
      "Base + desplazamiento": { ins: "MOV R1, [RB+4]   (RB = 1000)", ea: "1000 + 4 = 1004", op: "42", acc: 1, ptr: [], hit: [1004], ex: "Dirección efectiva = registro base + desplazamiento. Muy usado para variables locales y campos de estructuras." },
      "Relativo": { ins: "JMP +10   (PC = 1030)", ea: "1030 + 10 = 1040", op: "instrucción en 1040", acc: 1, ptr: [], hit: [1040], ex: "La dirección se calcula a partir del contador de programa: PC + desplazamiento. Se usa en saltos y permite código reubicable." }
    };
    var seg = $(".seg", w);
    var show = function (name) {
      var m = M[name];
      $("#ad-ins").textContent = m.ins; $("#ad-ea").textContent = m.ea; $("#ad-op").textContent = m.op; $("#ad-acc").textContent = m.acc;
      $("#ad-ex").textContent = m.ex;
      var mem = $("#ad-mem"); mem.textContent = "";
      MEM.forEach(function (c) {
        var d = el("div", "cell" + (m.hit.indexOf(c[0]) > -1 ? " hit" : "") + (m.ptr.indexOf(c[0]) > -1 ? " ptr" : ""));
        d.appendChild(el("small", null, "M[" + c[0] + "]")); d.appendChild(document.createTextNode(c[1])); mem.appendChild(d);
      });
      $$("button", seg).forEach(function (b) { var on = b.textContent === name; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
    };
    Object.keys(M).forEach(function (k) { var b = el("button", "glass", k); b.type = "button"; b.addEventListener("click", function () { show(k); }); seg.appendChild(b); });
    show("Directo");
  }

  function busWidget() {
    var w = $("#w-bus"); if (!w) return;
    var W = $("#bus-w"), F = $("#bus-f"), T = $("#bus-t"), AD = $("#bus-a"), path = $("#clk-path");
    var unitsB = function (bytes) {
      var u = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB"], i = 0;
      while (bytes >= 1024 && i < u.length - 1) { bytes /= 1024; i++; }
      return (bytes >= 100 ? Math.round(bytes) : +bytes.toFixed(bytes >= 10 ? 1 : 2)).toLocaleString("es-MX") + " " + u[i];
    };
    var calc = function () {
      var bits = +W.value, mhz = Math.max(1, Math.min(10000, +F.value || 1)), t = +T.value, ab = +AD.value;
      var bps = bits / 8 * mhz * 1e6 * t; // bytes/s
      $("#bus-bw").textContent = bps >= 1e9 ? (bps / 1e9).toLocaleString("es-MX", { maximumFractionDigits: 2 }) + " GB/s" : (bps / 1e6).toLocaleString("es-MX", { maximumFractionDigits: 1 }) + " MB/s";
      var ns = 1000 / mhz;
      $("#bus-per").textContent = ns >= 1 ? ns.toLocaleString("es-MX", { maximumFractionDigits: 2 }) + " ns" : (ns * 1000).toLocaleString("es-MX", { maximumFractionDigits: 0 }) + " ps";
      $("#bus-mem").textContent = "2^" + ab + " = " + unitsB(Math.pow(2, ab));
      // onda cuadrada: más ciclos visibles a mayor frecuencia
      var cycles = Math.max(2, Math.min(24, Math.round(Math.log10(mhz) * 4))), wv = 600 / cycles, d = "M0 75";
      for (var i = 0; i < cycles; i++) { var x = i * wv; d += " L" + x + " 15 L" + (x + wv / 2) + " 15 L" + (x + wv / 2) + " 75 L" + (x + wv) + " 75"; }
      path.setAttribute("d", d);
    };
    [W, F, T, AD].forEach(function (x) { x.addEventListener("input", calc); x.addEventListener("change", calc); });
    calc();
  }

  function amdahlWidget() {
    var w = $("#w-amdahl"); if (!w) return;
    var F = $("#am-f"), P = $("#am-p");
    var calc = function () {
      var f = F.value / 100, p = Math.pow(2, +P.value);
      var S = 1 / ((1 - f) + f / p), M = f < 1 ? 1 / (1 - f) : Infinity, G = p - (1 - f) * (p - 1);
      $("#am-fv").textContent = F.value + " %"; $("#am-pv").textContent = p.toLocaleString("es-MX");
      $("#am-s").textContent = S.toFixed(2) + "×"; $("#am-e").textContent = Math.round(S / p * 100) + " %";
      $("#am-m").textContent = isFinite(M) ? (M < 100 ? M.toFixed(1) : Math.round(M)) + "×" : "∞";
      $("#am-g").textContent = (G >= 1000 ? Math.round(G).toLocaleString("es-MX") : G.toFixed(1)) + "×";
      $("#am-bar").style.width = (isFinite(M) ? S / M * 100 : Math.min(100, S / p * 100)) + "%";
    };
    F.addEventListener("input", calc); P.addEventListener("input", calc); calc();
  }

  /* ---------- Inicio ---------- */
  inject();
  theme();
  headerUI();
  footer();
  if (PAGE === "home") home();
  else { files(); viewerUI(); tabs(); toc(); aluWidget(); cpuWidget(); addrWidget(); busWidget(); amdahlWidget(); }
  pointerFX();
  reveal();
  pageTransitions();
})();