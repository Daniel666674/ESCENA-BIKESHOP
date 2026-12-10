/* ============================================================================
 * ESCENA — Editor visual (v2). Loaded on demand by admin.html (owner-only
 * tab). Full-screen, Shopify/Webflow-style editor over a live iframe of the
 * real site. All edits are a draft (autosaved to localStorage) until
 * "Publicar", which commits assets/js/page-overrides-data.js through the same
 * GitHub-API helpers the rest of admin.html uses. The public half — applying
 * edits on page load — is assets/js/page-overrides.js; inside the iframe the
 * editor drives that same runtime (EscenaOverrides.render), so the preview is
 * exactly what visitors will get.
 * ============================================================================ */
(function () {
  "use strict";

  var DATA_PATH = "assets/js/page-overrides-data.js";
  var TEMPLATE_PATH = "tools/pagina-base.html";
  var AUTOSAVE_KEY = "escena_editor_draft_v2";
  var DEVW = { d: 1280, t: 820, m: 390 };
  var DEVNAME = { d: "Escritorio", t: "Tablet", m: "Móvil" };
  var WA = "https://wa.me/573107630504";
  var PAGE_LABELS = {
    inicio: "Inicio", tienda: "Tienda BMX", ropa: "Ropa", tenis: "Tenis", protecciones: "Protecciones", mtb: "MTB",
    skate: "Skate", "armar-bmx": "Arma tu BMX", agendar: "Agendar taller", taller: "Taller", mayoristas: "Mayoristas",
    blog: "Blog", envios: "Envíos", devoluciones: "Devoluciones", terminos: "Términos", privacidad: "Privacidad (app)",
    "politica-privacidad": "Política de privacidad", "politica-cookies": "Política de cookies"
  };
  var HIDDEN_PAGES = { admin: 1, "propuesta-escena": 1 };
  var TPL_DIRS = { producto: "Producto", categoria: "Categoría", marca: "Marca", blog: "Blog" };
  var TPL_GROUP = { producto: "Productos", categoria: "Categorías", marca: "Marcas" };
  var TEXT_TAGS = { H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, P: 1, LI: 1, A: 1, SPAN: 1, BUTTON: 1, LABEL: 1, BLOCKQUOTE: 1, FIGCAPTION: 1, SMALL: 1, STRONG: 1, EM: 1, B: 1, DT: 1, DD: 1, TD: 1, TH: 1 };

  var ICON = {
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    d: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    t: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
    m: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.9 17.9A10 10 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 5.2A9 9 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22"/>',
    up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    parent: '<path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    cursor: '<path d="M4 4l7 17 2.5-7.5L21 11z"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || "") + "</svg>"; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function clone(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function rid() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function slugify(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  }
  function b64d(b64) { return decodeURIComponent(escape(atob(String(b64 || "").replace(/\n/g, "")))); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms); }; }
  function rgbToHex(c) {
    var m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(c || "");
    if (!m) return /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#000000";
    return "#" + [m[1], m[2], m[3]].map(function (n) { return ("0" + (+n).toString(16)).slice(-2); }).join("");
  }
  function parseLen(v) {
    v = String(v == null ? "" : v).trim();
    if (!v) return { n: "", u: "" };
    var m = /^(-?\d*\.?\d+)\s*([a-z%]*)$/i.exec(v);
    if (m) return { n: m[1], u: m[2] };
    return { n: "", u: v };
  }
  function normLen(v, defUnit) {
    v = String(v == null ? "" : v).trim();
    if (!v) return "";
    if (/^-?\d*\.?\d+$/.test(v)) return v + (defUnit == null ? "px" : defUnit);
    return v;
  }
  function parseTranslate(t) {
    if (!t || t === "none") return [0, 0];
    var p = t.split(/\s+/);
    return [parseFloat(p[0]) || 0, parseFloat(p[1]) || 0];
  }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleString("es-CO", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }); }
    catch (e) { return iso; }
  }

  /* ------------------------------------------------------------------ state */
  var S = {
    api: null, root: null, $: {}, open: false, inited: false,
    base: {}, draft: {}, seo: {}, seoCache: {}, hist: [], hi: 0, lastKey: null, lastAt: 0,
    page: null, pages: null, scope: "page", device: "d", scale: 1,
    win: null, doc: null, R: null, sel: null, selId: null, hoverEl: null, editing: null, editOrig: "",
    drag: null, lastTap: 0, uploads: {}, tree: null, treeP: null, orphans: [], leftTab: "structure", insTab: "content",
    publishing: false, prod: {}, prodOrig: {}
  };

  /* ------------------------------------------------------------------ data */
  function parseData(text) {
    if (!text) return {};
    var m = /window\.ESCENA_PAGE_OVERRIDES\s*=\s*(\{[\s\S]*\})\s*;?\s*$/.exec(text);
    if (!m) return {};
    try { var o = JSON.parse(m[1]); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function serialize(obj) { return "window.ESCENA_PAGE_OVERRIDES = " + JSON.stringify(obj, null, 1) + ";\n"; }
  function dataKeys(o) { return Object.keys(o || {}).filter(function (k) { return k !== "_v"; }); }
  function changedKeys() {
    var seen = {}, out = [];
    dataKeys(S.base).concat(dataKeys(S.draft)).forEach(function (k) {
      if (seen[k]) return; seen[k] = 1;
      if (JSON.stringify(S.base[k]) !== JSON.stringify(S.draft[k])) out.push(k);
    });
    return out;
  }
  function seoChangedKeys() {
    return Object.keys(S.seo).filter(function (k) {
      var s = S.seo[k], c = S.seoCache[k];
      return s && c && (s.title !== c.title || s.desc !== c.desc);
    });
  }
  function prodKeys() { return Object.keys(S.prod || {}); }
  function isDirty() { return changedKeys().length > 0 || seoChangedKeys().length > 0 || prodKeys().length > 0; }

  function scopeKey(id) {
    if (S.R && S.R.isGlobalId(id)) return "_global";
    if (S.page && S.page.tpl && S.scope === "tpl") return S.page.tpl;
    return S.page ? S.page.key : "inicio";
  }
  function scopeObj(key) {
    var s = S.draft[key];
    if (!s || typeof s !== "object") s = S.draft[key] = { el: {}, ops: [] };
    if (!s.el || typeof s.el !== "object") s.el = {};
    if (!Array.isArray(s.ops)) s.ops = [];
    return s;
  }
  function entry(id, create) {
    var key = scopeKey(id);
    if (create) { var s = scopeObj(key); return s.el[id] || (s.el[id] = {}); }
    var t = S.draft[key];
    return t && t.el && t.el[id] || null;
  }
  function pruneScope(k) {
    var s = S.draft[k];
    if (!s || typeof s !== "object" || k === "_theme") return;
    if ((!s.el || !Object.keys(s.el).length) && (!s.ops || !s.ops.length) && !s.css) delete S.draft[k];
  }
  function prune(id) {
    var k = scopeKey(id), s = S.draft[k];
    if (!s || !s.el || !s.el[id]) return;
    var e = s.el[id];
    if (e.style) {
      Object.keys(e.style).forEach(function (d) { if (!e.style[d] || !Object.keys(e.style[d]).length) delete e.style[d]; });
      if (!Object.keys(e.style).length) delete e.style;
    }
    if (e.hide) {
      Object.keys(e.hide).forEach(function (d) { if (!e.hide[d]) delete e.hide[d]; });
      if (!Object.keys(e.hide).length) delete e.hide;
    }
    ["html", "href", "target", "src", "alt", "poster"].forEach(function (f) { if (e[f] === undefined) delete e[f]; });
    if (!Object.keys(e).length) delete s.el[id];
    pruneScope(k);
  }
  function getStyle(id, prop, dev) {
    var e = entry(id);
    var st = e && e.style && e.style[dev || S.device];
    return st && st[prop] != null ? st[prop] : "";
  }
  function setStyle(id, prop, val) {
    var e = entry(id, true);
    e.style = e.style || {};
    var d = e.style[S.device] = e.style[S.device] || {};
    if (val === "" || val == null) delete d[prop]; else d[prop] = val;
    prune(id);
  }
  function styleSetElsewhere(id, prop) {
    var e = entry(id);
    if (!e || !e.style) return [];
    return ["d", "t", "m"].filter(function (d) { return d !== S.device && e.style[d] && e.style[d][prop] != null; });
  }
  function opsKeyFor(refId) {
    if (S.R.isGlobalId(refId)) return "_global";
    return S.page.tpl && S.scope === "tpl" ? S.page.tpl : S.page.key;
  }
  function findInsertOp(id) {
    var keys = Object.keys(S.draft);
    for (var i = 0; i < keys.length; i++) {
      var s = S.draft[keys[i]];
      if (s && Array.isArray(s.ops)) {
        for (var j = 0; j < s.ops.length; j++) if (s.ops[j].op === "insert" && s.ops[j].id === id) return { key: keys[i], i: j };
      }
    }
    return null;
  }
  function removeBlock(id) {
    function hit(x) { return x && (x === id || x.indexOf(id + ">") === 0); }
    Object.keys(S.draft).forEach(function (k) {
      var s = S.draft[k];
      if (!s || typeof s !== "object" || k === "_theme" || k === "_v") return;
      if (Array.isArray(s.ops)) s.ops = s.ops.filter(function (o) { return !hit(o.id) && !hit(o.ref); });
      if (s.el) Object.keys(s.el).forEach(function (eid) { if (hit(eid)) delete s.el[eid]; });
      pruneScope(k);
    });
  }

  /* ------------------------------------------------------------------ history / autosave */
  function snap() { return JSON.stringify({ d: S.draft, s: S.seo, p: S.prod }); }
  function resetHistory() { S.hist = [snap()]; S.hi = 0; S.lastKey = null; updateTop(); }
  function commit(label, ckey) {
    var s = snap(), now = Date.now();
    if (s === S.hist[S.hi]) { render(); return; }
    if (ckey && ckey === S.lastKey && now - S.lastAt < 1200 && S.hi > 0 && S.hi === S.hist.length - 1) S.hist[S.hi] = s;
    else {
      S.hist = S.hist.slice(0, S.hi + 1);
      S.hist.push(s);
      if (S.hist.length > 200) S.hist.shift();
      S.hi = S.hist.length - 1;
    }
    S.lastKey = ckey || null; S.lastAt = now;
    autosave(); render(); updateTop();
  }
  function restoreSnap(s) {
    var o = JSON.parse(s);
    S.draft = o.d || {}; S.seo = o.s || {}; S.prod = o.p || {}; S.lastKey = null;
    autosave(); render(); refreshPanels(true); updateTop();
  }
  function undo() { if (S.hi > 0) { finishEdit(); S.hi--; restoreSnap(S.hist[S.hi]); } }
  function redo() { if (S.hi < S.hist.length - 1) { finishEdit(); S.hi++; restoreSnap(S.hist[S.hi]); } }
  var autosave = debounce(function () { saveDraftNow(); }, 500);
  function saveDraftNow() {
    try {
      if (!isDirty()) { localStorage.removeItem(AUTOSAVE_KEY); return; }
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ savedAt: Date.now(), data: S.draft, seo: S.seo, seoCache: S.seoCache, prod: S.prod }));
    } catch (e) {}
  }
  function readAutosave() { try { return JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || "null"); } catch (e) { return null; } }

  /* ------------------------------------------------------------------ UI scaffold */
  function build() {
    var root = document.createElement("div");
    root.className = "se";
    root.innerHTML =
      '<header class="se-top">' +
        '<button class="se-btn is-ghost" data-act="exit" title="Volver al panel">' + ic("back") + '<span class="se-desk-only">Salir</span></button>' +
        '<button class="se-btn is-icon is-ghost se-mobile-only" data-act="toggle-left" title="Estructura, tema y página">' + ic("menu") + "</button>" +
        '<span class="se-sep se-desk-only"></span>' +
        '<div class="se-pagepick"><select id="sePage" aria-label="Página"></select>' +
          '<select id="seScope" class="se-select is-sm" hidden title="Dónde se guardan los cambios de esta página"></select></div>' +
        '<div class="se-devices" role="group" aria-label="Dispositivo">' +
          '<button data-dev="d" title="Escritorio">' + ic("d") + '</button><button data-dev="t" title="Tablet">' + ic("t") +
          '</button><button data-dev="m" title="Móvil">' + ic("m") + "</button></div>" +
        '<button class="se-btn is-icon is-ghost" data-act="undo" title="Deshacer (Ctrl+Z)">' + ic("undo") + "</button>" +
        '<button class="se-btn is-icon is-ghost" data-act="redo" title="Rehacer (Ctrl+Shift+Z)">' + ic("redo") + "</button>" +
        '<div class="se-spacer"></div>' +
        '<span class="se-status" id="seStatus"></span>' +
        '<button class="se-btn is-ghost se-desk-only" data-act="history" title="Historial de versiones">' + ic("clock") + "Historial</button>" +
        '<button class="se-btn is-icon is-ghost se-mobile-only" data-act="history" title="Historial">' + ic("clock") + "</button>" +
        '<button class="se-btn se-desk-only" data-act="preview" title="Abrir una vista previa con los cambios sin publicar">' + ic("ext") + "Vista previa</button>" +
        '<button class="se-btn is-primary" data-act="publish" id="sePublish">' + ic("upload") + "<span>Publicar</span></button>" +
      "</header>" +
      '<div class="se-banner" id="seBanner" hidden></div>' +
      '<div class="se-body">' +
        '<aside class="se-left">' +
          '<div class="se-tabs" id="seLeftTabs"><button data-ltab="structure">Estructura</button><button data-ltab="theme">Tema</button><button data-ltab="page">Página</button></div>' +
          '<div class="se-scroll" id="seLeft"></div>' +
        "</aside>" +
        '<main class="se-canvas" id="seCanvas">' +
          '<div class="se-stage" id="seStage"><iframe id="seFrame" title="Vista editable del sitio"></iframe>' +
            '<div class="se-ov" id="seOv">' +
              '<div class="se-hover" id="seHover" hidden><span class="se-hover-lbl"></span></div>' +
              '<div class="se-sel" id="seSel" hidden><span class="se-sel-lbl"></span>' +
                '<span class="se-handle se-h-e" data-h="e"></span><span class="se-handle se-h-s" data-h="s"></span><span class="se-handle se-h-se" data-h="se"></span></div>' +
              '<div class="se-qtb" id="seQtb" hidden></div>' +
              '<div class="se-rte" id="seRte" hidden>' +
                '<button data-rte="bold" title="Negrita"><b>B</b></button><button data-rte="italic" title="Cursiva"><i>I</i></button>' +
                '<button data-rte="underline" title="Subrayado"><u>U</u></button><button data-rte="strikeThrough" title="Tachado"><s>S</s></button>' +
                '<button data-rte="link" title="Enlace">🔗</button><button data-rte="unlink" title="Quitar enlace">⛓</button>' +
                '<button data-rte="removeFormat" title="Quitar formato">Tx</button><button data-rte="done" class="is-done">Listo</button>' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="se-loading" id="seLoading"><div class="se-spin"></div><span>Cargando editor…</span></div>' +
        "</main>" +
        '<aside class="se-right" id="seRight">' +
          '<button class="se-sheet-grip" data-act="sheet" aria-label="Expandir panel"></button>' +
          '<div id="seInsp" style="display:flex;flex-direction:column;min-height:0;flex:1"></div>' +
        "</aside>" +
      "</div>" +
      '<div class="se-toast" id="seToast"></div>';
    document.body.appendChild(root);
    S.root = root;
    ["sePage", "seScope", "seStatus", "sePublish", "seBanner", "seLeftTabs", "seLeft", "seCanvas", "seStage", "seFrame", "seOv",
      "seHover", "seSel", "seQtb", "seRte", "seLoading", "seRight", "seInsp", "seToast"].forEach(function (id) { S.$[id] = root.querySelector("#" + id); });
    bindChrome();
  }

  function toast(msg, ms) {
    var t = S.$.seToast;
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove("is-on"); }, ms || 2600);
  }
  function showLoading(msg, spin) {
    var l = S.$.seLoading;
    l.hidden = false;
    l.innerHTML = (spin === false ? "" : '<div class="se-spin"></div>') + "<span>" + esc(msg) + "</span>";
  }
  function hideLoading() { S.$.seLoading.hidden = true; }

  function updateTop() {
    if (!S.root) return;
    var q = function (a) { return S.root.querySelectorAll('[data-act="' + a + '"]'); };
    Array.prototype.forEach.call(q("undo"), function (b) { b.disabled = S.hi <= 0; });
    Array.prototype.forEach.call(q("redo"), function (b) { b.disabled = S.hi >= S.hist.length - 1; });
    var keys = changedKeys(), seoK = seoChangedKeys(), dirty = keys.length + seoK.length + prodKeys().length > 0;
    var st = S.$.seStatus;
    if (S.publishing) { st.textContent = "Publicando…"; st.className = "se-status"; }
    else if (dirty) {
      var pages = keys.filter(function (k) { return k.charAt(0) !== "_"; }).concat(seoK);
      var extra = keys.filter(function (k) { return k.charAt(0) === "_"; }).length;
      var uniq = pages.filter(function (p, i) { return pages.indexOf(p) === i; });
      var n = uniq.length + extra + prodKeys().length;
      st.textContent = "● " + n + (n === 1 ? " cambio" : " cambios") + " sin publicar";
      st.className = "se-status is-dirty";
    } else { st.textContent = "Todo publicado"; st.className = "se-status"; }
    S.$.sePublish.disabled = !dirty || S.publishing;
    Array.prototype.forEach.call(S.root.querySelectorAll("[data-dev]"), function (b) { b.classList.toggle("is-on", b.getAttribute("data-dev") === S.device); });
    if (S.api && S.api.onDirty) S.api.onDirty(dirty);
  }

  /* ------------------------------------------------------------------ pages */
  function labelForKey(key) {
    if (PAGE_LABELS[key]) return PAGE_LABELS[key];
    var parts = key.split("/");
    var last = parts[parts.length - 1].replace(/^team-/, "Team · ").replace(/-/g, " ");
    return last.charAt(0).toUpperCase() + last.slice(1);
  }
  function pageInfo(key) {
    var dir = key.indexOf("/") > -1 ? key.split("/")[0] : "";
    return {
      key: key, label: labelForKey(key), dir: dir,
      tpl: TPL_DIRS[dir] ? "_tpl:" + dir : null,
      file: key === "inicio" ? "index.html" : key + ".html",
      url: "/" + key
    };
  }
  function defaultPages() {
    return ["inicio", "tienda", "ropa", "tenis", "protecciones", "skate", "mtb", "armar-bmx", "taller", "agendar", "mayoristas", "blog",
      "envios", "devoluciones", "terminos", "politica-privacidad", "politica-cookies"].map(function (k) { return { key: k, group: "Páginas" }; });
  }
  function buildPagesFromTree(tree) {
    var pages = [], tplSeen = {};
    tree.forEach(function (n) {
      if (n.type !== "blob" || !/\.html$/.test(n.path)) return;
      var p = n.path.replace(/\.html$/, "");
      if (p.indexOf("/") === -1) {
        if (HIDDEN_PAGES[p] || /^google/.test(p)) return;
        var key = p === "index" ? "inicio" : p;
        pages.push({ key: key, group: /^team-/.test(key) ? "Team" : "Páginas" });
      } else {
        var parts = p.split("/");
        if (parts.length !== 2 || parts[1].charAt(0) === "_") return;
        if (parts[0] === "blog") pages.push({ key: p, group: "Blog" });
        else if (TPL_DIRS[parts[0]]) {
          if (!tplSeen[parts[0]]) {
            tplSeen[parts[0]] = 1;
            // "tpl:" = open this page in template mode (changes apply to every page of the type)
            pages.push({ key: "tpl:" + p, group: "Plantillas", label: "Plantilla · " + TPL_DIRS[parts[0]] + " (todas)" });
          }
          pages.push({ key: p, group: TPL_GROUP[parts[0]] });
        }
      }
    });
    var order = Object.keys(PAGE_LABELS);
    pages.sort(function (a, b) {
      var g = ["Páginas", "Team", "Blog", "Plantillas", "Categorías", "Marcas", "Productos"];
      if (a.group !== b.group) return g.indexOf(a.group) - g.indexOf(b.group);
      var ia = order.indexOf(a.key), ib = order.indexOf(b.key);
      if (ia > -1 || ib > -1) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      return a.key.localeCompare(b.key);
    });
    return pages;
  }
  function renderPageSelect() {
    var sel = S.$.sePage, groups = {};
    (S.pages || defaultPages()).forEach(function (p) { (groups[p.group] = groups[p.group] || []).push(p); });
    sel.innerHTML = Object.keys(groups).map(function (g) {
      return '<optgroup label="' + esc(g) + '">' + groups[g].map(function (p) {
        return '<option value="' + esc(p.key) + '">' + esc(p.label || labelForKey(p.key)) + "</option>";
      }).join("") + "</optgroup>";
    }).join("");
    var cur = S.page ? (S.pageVal || S.page.key) : null;
    if (cur && !sel.querySelector('option[value="' + CSS.escape(cur) + '"]')) {
      sel.insertAdjacentHTML("afterbegin", '<option value="' + esc(cur) + '">' + esc(S.page.label) + "</option>");
    }
    if (cur) sel.value = cur;
  }
  function renderScopeSelect() {
    var sc = S.$.seScope;
    if (!S.page || !S.page.tpl) { sc.hidden = true; return; }
    var name = TPL_DIRS[S.page.dir].toLowerCase();
    sc.hidden = false;
    sc.innerHTML = '<option value="tpl">Aplicar a todas: ' + esc(name) + '</option><option value="page">Aplicar solo a esta página</option>';
    sc.value = S.scope;
  }
  function loadTree() {
    if (S.treeP) return S.treeP;
    S.treeP = S.api.gh.fetch("/git/trees/" + encodeURIComponent(S.api.branch || "main") + "?recursive=1")
      .then(function (r) { if (!r.ok) throw new Error("GitHub " + r.status); return r.json(); })
      .then(function (j) { S.tree = j.tree || []; return S.tree; })
      .catch(function (e) { S.treeP = null; throw e; });
    return S.treeP;
  }

  function loadPage(key) {
    finishEdit();
    deselect();
    S.hoverEl = null;
    // "tpl:<page>" opens a representative page in template mode; picking a
    // specific category/brand/product page edits just that page by default.
    var asTpl = /^tpl:/.test(key);
    if (asTpl) key = key.slice(4);
    S.pageVal = asTpl ? "tpl:" + key : key;
    S.page = pageInfo(key);
    S.scope = S.page.tpl && S.page.dir !== "blog" && asTpl ? "tpl" : "page";
    S.R = null; S.win = null; S.doc = null;
    renderPageSelect(); renderScopeSelect();
    showLoading("Cargando " + S.page.label + "…");
    var frame = S.$.seFrame;
    frame.onload = onFrameLoad;
    frame.src = S.page.url + "?escena_editor=1&t=" + Date.now();
    refreshPanels(true);
  }
  function onFrameLoad() {
    var tries = 0;
    (function wait() {
      var w = null;
      try { w = S.$.seFrame.contentWindow; if (w && !w.document) w = null; } catch (e) { w = null; }
      if (w && w.EscenaOverrides && w.EscenaOverrides.ready) return attach(w);
      if (++tries > 80) {
        showLoading("Esta página todavía no tiene el editor activado (se activa al publicar el sitio). Elige otra página.", false);
        return;
      }
      setTimeout(wait, 100);
    })();
  }
  function attach(w) {
    S.win = w; S.doc = w.document; S.R = w.EscenaOverrides;
    if (S.R.pageKey && S.R.pageKey !== S.page.key) { S.page = pageInfo(S.R.pageKey); S.pageVal = (S.scope === "tpl" ? "tpl:" : "") + S.page.key; renderPageSelect(); renderScopeSelect(); }
    S.R.setUrlResolver(resolveUpload);
    bindFrame();
    hideLoading();
    layout();
    render();
    refreshPanels(true);
  }
  function resolveUpload(u) { return S.uploads[u] || S.uploads[String(u).replace(/^\//, "")] || null; }

  /* ------------------------------------------------------------------ render & layout */
  function render() {
    if (!S.R) return;
    try { S.orphans = S.R.render(S.draft).orphans || []; } catch (e) { if (window.console) console.error("[editor] render", e); }
    try { applyProducts(); } catch (e) { if (window.console) console.error("[editor] products", e); }
    if (isProd()) {
      if (!S.sel || !S.sel.isConnected) { var im = productImgs(S.selId.slice(8))[0]; if (im) S.sel = im; else deselect(); }
    } else if (S.selId) {
      var el = S.R.elById(S.selId);
      if (el) S.sel = el; else { S.sel = null; S.selId = null; S.root.classList.remove("has-sel"); renderInspector(); }
    }
    scheduleStructure();
  }
  function layout() {
    var c = S.$.seCanvas.getBoundingClientRect();
    if (!c.width) return;
    var phone = c.width < 700;
    var pad = phone ? 0 : 16;
    var dw = DEVW[S.device];
    if (S.device === "d") dw = Math.max(dw, Math.floor(c.width - 2 * pad));
    var sc = Math.min(1, (c.width - 2 * pad) / dw);
    var h = Math.max(240, (c.height - (phone ? 0 : 32)) / sc);
    var st = S.$.seStage.style;
    st.width = dw + "px"; st.height = h + "px";
    st.transform = "scale(" + sc + ")";
    st.left = Math.max(pad, (c.width - dw * sc) / 2) + "px";
    st.top = phone ? "0px" : "16px";
    S.scale = sc;
    S.$.seOv.style.setProperty("--k", (1 / sc).toFixed(4));
  }
  function place(box, el) {
    if (!el || !el.isConnected) { box.hidden = true; return null; }
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) { box.hidden = true; return null; }
    box.hidden = false;
    box.style.left = r.left + "px"; box.style.top = r.top + "px";
    box.style.width = r.width + "px"; box.style.height = r.height + "px";
    return r;
  }
  function tick() {
    if (!S.open) return;
    if (S.R) {
      var hv = S.hoverEl && S.hoverEl !== S.sel && !S.drag ? S.hoverEl : null;
      if (place(S.$.seHover, hv)) S.$.seHover.firstChild.textContent = S.R.labelOf(hv);
      var r = place(S.$.seSel, S.sel);
      var q = S.$.seQtb;
      if (r && !S.editing && !S.drag) {
        q.hidden = false;
        var k = 1 / S.scale, ovW = S.$.seOv.clientWidth;
        var qw = q.offsetWidth * k, qh = q.offsetHeight * k;
        var left = Math.max(4, Math.min(r.left, ovW - qw - 4));
        var above = r.top - qh - 8 * k > 0;
        var top = above ? r.top - qh - 8 * k : Math.min(r.bottom + 8 * k, S.$.seOv.clientHeight - qh - 4);
        q.style.left = left + "px"; q.style.top = top + "px";
        q.style.transform = "scale(" + k + ")";
      } else q.hidden = true;
      if (S.editing && r) {
        var rte = S.$.seRte, k2 = 1 / S.scale;
        rte.hidden = false;
        var rh = rte.offsetHeight * k2, rw = rte.offsetWidth * k2;
        rte.style.transformOrigin = "0 0";
        rte.style.transform = "scale(" + k2 + ")";
        rte.style.left = Math.max(4, Math.min(r.left, S.$.seOv.clientWidth - rw - 4)) + "px";
        rte.style.top = (r.top - rh - 8 * k2 > 0 ? r.top - rh - 8 * k2 : r.bottom + 8 * k2) + "px";
      } else S.$.seRte.hidden = true;
    }
    S.raf = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ selection */
  function pick(t) {
    if (!S.R || !t) return null;
    while (t && t.nodeType === 1 && t !== S.doc.body && t !== S.doc.documentElement) {
      if (S.R.idOf(t)) return t;
      t = t.parentElement;
    }
    return null;
  }
  /* ---- product photos ---- */
  function isProd() { return typeof S.selId === "string" && S.selId.indexOf("product:") === 0; }
  function catalog() { return (S.win && S.win.ESCENA_PRODUCTS) || []; }
  function bySlug(slug) { var c = catalog(); for (var i = 0; i < c.length; i++) if (c[i] && c[i].slug === slug) return c[i]; return null; }
  function slugFromHref(h) { var m = /(?:^|\/)producto\/([^?#\/]+)/.exec(h || ""); return m ? decodeURIComponent(m[1]) : null; }
  function firstImg(v) { return String(v || "").split(",")[0]; }
  function baseOf(u) { return String(u || "").split("?")[0].replace(/^(https?:\/\/[^\/]+)?\/?(\.\.\/)*/, ""); }
  // A click on a photo that belongs to a product card (shop grids, home rails,
  // hero slides...) targets that PRODUCT's photo, not a page element.
  function productAt(t) {
    if (!t || t.tagName !== "IMG" || !S.win) return null;
    var a = t.closest('a[href*="producto/"]'), n = t, depth = 0;
    while (!a && n && depth < 5 && n !== S.doc.body) {
      n = n.parentElement; depth++;
      if (!n) break;
      var links = n.querySelectorAll('a[href*="producto/"]'), slugs = {};
      Array.prototype.forEach.call(links, function (l) { var sl = slugFromHref(l.getAttribute("href")); if (sl) slugs[sl] = l; });
      var keys = Object.keys(slugs);
      if (keys.length === 1) a = slugs[keys[0]]; else if (keys.length > 1) break;
    }
    var slug = a && slugFromHref(a.getAttribute("href"));
    var p = slug && bySlug(slug);
    return p ? { slug: slug, img: t, p: p } : null;
  }
  function selectProduct(pr) {
    finishEdit();
    S.sel = pr.img; S.selId = "product:" + pr.slug;
    S.root.classList.add("has-sel", "sheet-min");
    renderQtb(); renderInspector(); markStructureSel();
  }
  function productImgs(slug) {
    var out = [], orig = baseOf(firstImg(S.prodOrig[slug])), cur = S.prod[slug] ? baseOf(S.prod[slug]) : null;
    Array.prototype.forEach.call(S.doc.querySelectorAll("img"), function (im) {
      if (im.getAttribute("data-se-prod") === slug) { out.push(im); return; }
      var b = baseOf(im.getAttribute("src"));
      if (b && (b === orig || (cur && b === cur))) out.push(im);
    });
    return out;
  }
  // Mirror S.prod into the live page: the catalog the page scripts read, and
  // every product photo already painted. Undo restores the originals.
  function applyProducts() {
    if (!S.win) return;
    var slugs = {};
    Object.keys(S.prod).concat(Object.keys(S.prodOrig)).forEach(function (k) { slugs[k] = 1; });
    Object.keys(slugs).forEach(function (slug) {
      var p = bySlug(slug); if (!p) return;
      if (!(slug in S.prodOrig)) S.prodOrig[slug] = p.img;
      var orig = S.prodOrig[slug], nu = S.prod[slug];
      var rest = String(orig || "").split(",").slice(1);
      p.img = nu ? [nu.replace(/^\//, "")].concat(rest).join(",") : orig;
      var shown = nu ? (resolveUpload(nu) || "/" + baseOf(nu)) : "/" + baseOf(firstImg(orig));
      productImgs(slug).forEach(function (im) {
        if (nu) im.setAttribute("data-se-prod", slug); else im.removeAttribute("data-se-prod");
        if (baseOf(im.getAttribute("src")) !== baseOf(shown) || /^data:/.test(shown)) im.setAttribute("src", shown);
        im.removeAttribute("srcset");
      });
    });
  }
  function pickProductPhoto() {
    if (!isProd()) return;
    var slug = S.selId.slice(8);
    openLibrary(function (path) {
      S.prod[slug] = path;
      commit("Foto de producto");
      renderInspector();
      toast("Foto cambiada. Al publicar se actualiza en toda la tienda y en la página del producto.", 4200);
    });
  }
  function select(el) {
    if (!el) return deselect();
    if (S.editing && S.editing !== el) finishEdit();
    var same = el === S.sel;
    S.sel = el; S.selId = S.R.idOf(el);
    S.root.classList.add("has-sel");
    if (!same) {
      S.root.classList.add("sheet-min");
      renderQtb();
      renderInspector();
      markStructureSel();
      requestAnimationFrame(function () { keepVisible(el); });
    }
  }
  // Keep the selection actually visible: clear of the site's sticky header
  // and, on phones, of the inspector bottom sheet covering the canvas.
  function topInset() {
    var inset = 0;
    Array.prototype.forEach.call(S.doc.querySelectorAll("header, .site-header, .brand-strip"), function (h) {
      var pos = S.win.getComputedStyle(h).position;
      if (pos !== "sticky" && pos !== "fixed") return;
      var r = h.getBoundingClientRect();
      if (r.top <= 1 && r.bottom > inset && r.bottom < S.win.innerHeight / 2) inset = r.bottom;
    });
    return inset;
  }
  function keepVisible(el) {
    if (!el || !el.isConnected || !S.win) return;
    if (S.R.isGlobalId(S.R.idOf(el))) return; // header/footer pieces: never scroll for them
    var canvas = S.$.seCanvas.getBoundingClientRect(), bottom = canvas.bottom;
    if (S.root.classList.contains("has-sel") && window.innerWidth <= 1000) bottom = Math.min(bottom, S.$.seRight.getBoundingClientRect().top);
    var top = topInset() + 8, visBottom = (bottom - canvas.top) / S.scale - 8;
    var r = el.getBoundingClientRect();
    if (r.top >= top && (r.bottom <= visBottom || r.height > visBottom - top)) return;
    var dy = r.top - top - Math.max(0, (visBottom - top - r.height) / 3);
    try { S.win.scrollBy({ top: dy, behavior: "instant" }); } catch (e) { S.win.scrollBy(0, dy); }
  }
  function deselect() {
    finishEdit();
    S.sel = null; S.selId = null;
    if (S.root) { S.root.classList.remove("has-sel"); renderInspector(); markStructureSel(); }
  }
  function renderQtb() {
    if (!S.sel) return;
    if (isProd()) {
      S.$.seQtb.innerHTML = '<span class="se-qtb-lbl">Foto de producto</span><button data-act="pick-image" title="Cambiar la foto del producto">' + ic("image") + "</button>";
      return;
    }
    var leaf = S.R.isLeafText(S.sel);
    var e = entry(S.selId);
    var hidden = e && e.hide && e.hide.d && e.hide.t && e.hide.m;
    S.$.seQtb.innerHTML = '<span class="se-qtb-lbl">' + esc(S.R.labelOf(S.sel)) + "</span>" +
      (leaf ? '<button data-act="edit-text" title="Editar texto">' + ic("edit") + "</button>" : "") +
      (imageTarget(S.sel) ? '<button data-act="pick-image" title="Cambiar imagen">' + ic("image") + "</button>" : "") +
      '<button data-act="parent" title="Seleccionar el contenedor">' + ic("parent") + "</button>" +
      '<button data-act="move-up" title="Subir">' + ic("up") + '</button><button data-act="move-down" title="Bajar">' + ic("down") + "</button>" +
      '<button data-act="duplicate" title="Duplicar">' + ic("copy") + "</button>" +
      '<button data-act="add" title="Agregar bloque después">' + ic("plus") + "</button>" +
      '<button data-act="hide" title="' + (hidden ? "Mostrar" : "Ocultar") + '">' + ic(hidden ? "eye" : "eyeOff") + "</button>";
  }

  /* ------------------------------------------------------------------ iframe events */
  function bindFrame() {
    var d = S.doc;
    d.addEventListener("click", function (e) {
      if (S.editing && S.editing.contains(e.target)) return;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (S.editing) finishEdit();
      closeLeftDrawer();
      var pr = productAt(e.target);
      if (pr) { selectProduct(pr); return; }
      var el = pick(e.target);
      if (el) select(el); else deselect();
    }, true);
    d.addEventListener("dblclick", function (e) {
      if (S.editing) return;
      var el = pick(e.target);
      if (el && S.R.isLeafText(el)) { e.preventDefault(); select(el); startEdit(el); }
    }, true);
    d.addEventListener("submit", function (e) { e.preventDefault(); e.stopPropagation(); }, true);
    d.addEventListener("auxclick", function (e) { e.preventDefault(); }, true);
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || S.drag) return;
      S.hoverEl = pick(e.target);
    }, true);
    d.documentElement.addEventListener("mouseleave", function () { S.hoverEl = null; });
    d.addEventListener("keydown", onKey, true);
  }

  /* ------------------------------------------------------------------ drag / resize / tap-through */
  function onSelDown(e) {
    if (!S.sel || S.editing || e.button > 0) return;
    e.preventDefault();
    var h = e.target.closest(".se-handle");
    var el = S.sel, cs = S.win.getComputedStyle(el), r = el.getBoundingClientRect();
    var tr = parseTranslate(cs.translate);
    S.drag = { mode: isProd() ? "none" : h ? h.getAttribute("data-h") : "move", x: e.clientX, y: e.clientY, tx: tr[0], ty: tr[1], w: r.width, h: r.height,
      moved: false, id: S.selId, img: el.tagName === "IMG" };
    try { S.$.seSel.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onSelMove(e) {
    var d = S.drag;
    if (!d || d.mode === "none") return;
    if (!d.moved && Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 5) return;
    d.moved = true;
    var el = S.R.elById(d.id);
    if (!el) return;
    var dx = (e.clientX - d.x) / S.scale, dy = (e.clientY - d.y) / S.scale;
    if (d.mode === "move") {
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      d.val = Math.round(d.tx + dx) + "px " + Math.round(d.ty + dy) + "px";
      el.style.setProperty("translate", d.val, "important");
    } else {
      if (d.mode !== "s") { d.wv = Math.max(16, Math.round(d.w + dx)) + "px"; el.style.setProperty("width", d.wv, "important"); if (d.img) el.style.setProperty("height", "auto", "important"); }
      if (d.mode !== "e" && !(d.img && d.mode === "se")) { d.hv = Math.max(8, Math.round(d.h + dy)) + "px"; el.style.setProperty("height", d.hv, "important"); }
    }
  }
  function onSelUp(e) {
    var d = S.drag;
    S.drag = null;
    try { S.$.seSel.releasePointerCapture(e.pointerId); } catch (err) {}
    if (!d) return;
    if (!d.moved) { tapThrough(e); return; }
    var el = S.R.elById(d.id);
    if (el) ["translate", "width", "height"].forEach(function (p) { el.style.removeProperty(p); });
    if (d.mode === "move" && d.val) { setStyle(d.id, "translate", d.val === "0px 0px" ? "" : d.val); commit("Mover"); }
    else {
      if (d.wv) setStyle(d.id, "width", d.wv);
      if (d.hv) setStyle(d.id, "height", d.hv);
      if (d.img && d.mode === "s") setStyle(d.id, "object-fit", "cover");
      commit("Tamaño");
    }
    renderInspector();
  }
  function tapThrough(e) {
    var sr = S.$.seStage.getBoundingClientRect();
    var x = (e.clientX - sr.left) / S.scale, y = (e.clientY - sr.top) / S.scale;
    S.$.seSel.style.pointerEvents = "none";
    var t = S.doc.elementFromPoint(x, y);
    S.$.seSel.style.pointerEvents = "";
    var now = Date.now();
    var pr = productAt(t);
    if (pr) { S.lastTap = now; if (S.selId !== "product:" + pr.slug) selectProduct(pr); return; }
    var el = pick(t);
    // A tap inside the selected box belongs to the selection, even if something
    // painted over it (sticky header, overlay) is what elementFromPoint found.
    if (el && S.sel && !S.sel.contains(el)) {
      var r = S.sel.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) el = S.sel;
    }
    if (!el || el === S.sel) {
      if (now - S.lastTap < 450 && S.sel && S.R.isLeafText(S.sel)) startEdit(S.sel);
      S.lastTap = now;
      return;
    }
    S.lastTap = now;
    select(el);
  }

  /* ------------------------------------------------------------------ inline text editing */
  function startEdit(el) {
    el = el || S.sel;
    if (!el) return;
    if (!S.R.isLeafText(el)) { toast("Este elemento contiene otros elementos: selecciona el texto que está adentro."); return; }
    if (contentLocked(S.R.idOf(el))) { lockedToast(); return; }
    if (S.sel !== el) select(el);
    keepVisible(el);
    S.editing = el;
    S.editOrig = el.innerHTML;
    el.setAttribute("contenteditable", "true");
    el.setAttribute("spellcheck", "true");
    S.$.seSel.classList.add("is-editing");
    try {
      el.focus({ preventScroll: true });
      var rng = S.doc.createRange(); rng.selectNodeContents(el); rng.collapse(false);
      var s = S.win.getSelection(); s.removeAllRanges(); s.addRange(rng);
    } catch (err) {}
    el.addEventListener("keydown", onEditKey);
    el.addEventListener("paste", onEditPaste);
    el.addEventListener("blur", onEditBlur);
  }
  function onEditKey(e) {
    if (e.key === "Escape") { e.preventDefault(); finishEdit(true); }
    else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (/^(P|LI|DIV|BLOCKQUOTE|DD|TD)$/.test(S.editing.tagName)) S.doc.execCommand("insertLineBreak");
      else finishEdit();
    } else if ((e.metaKey || e.ctrlKey) && /^[bius]$/i.test(e.key)) {
      e.preventDefault();
      S.doc.execCommand({ b: "bold", i: "italic", u: "underline", s: "strikeThrough" }[e.key.toLowerCase()]);
    }
  }
  function onEditPaste(e) {
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData("text/plain");
    S.doc.execCommand("insertText", false, text);
  }
  function onEditBlur() {
    setTimeout(function () { if (S.editing && S.doc.activeElement !== S.editing && !S.rteHold) finishEdit(); }, 150);
  }
  function finishEdit(cancel) {
    var el = S.editing;
    if (!el) return;
    S.editing = null;
    el.removeEventListener("keydown", onEditKey);
    el.removeEventListener("paste", onEditPaste);
    el.removeEventListener("blur", onEditBlur);
    el.removeAttribute("contenteditable"); el.removeAttribute("spellcheck");
    S.$.seSel.classList.remove("is-editing");
    S.$.seRte.hidden = true;
    var html = S.R.sanitize(el.innerHTML).replace(/(<br>)+$/, "").trim();
    // Put the DOM back to what the runtime last rendered, then let the
    // runtime apply the new html — so its "original" snapshot stays the
    // real original and undo/reset can always get back to it.
    el.innerHTML = S.editOrig;
    if (cancel || html === S.editOrig.trim()) return;
    var id = S.R.idOf(el);
    entry(id, true).html = html;
    commit("Texto");
    renderInspector();
  }
  function onRte(e) {
    var b = e.target.closest("[data-rte]");
    if (!b || !S.editing) return;
    e.preventDefault();
    var cmd = b.getAttribute("data-rte");
    if (cmd === "done") { finishEdit(); return; }
    S.rteHold = true;
    if (cmd === "link") {
      var url = window.prompt("Dirección del enlace (https://… o /pagina):", "https://");
      if (url && /^(https?:|\/|#|mailto:|tel:)/i.test(url)) S.doc.execCommand("createLink", false, url);
    } else S.doc.execCommand(cmd);
    try { S.editing.focus({ preventScroll: true }); } catch (err) {}
    setTimeout(function () { S.rteHold = false; }, 200);
  }

  /* ------------------------------------------------------------------ actions */
  function siblingSel(el, dir) {
    var s = dir < 0 ? el.previousElementSibling : el.nextElementSibling;
    while (s && (!S.R.idOf(s) || /^(SCRIPT|STYLE|TEMPLATE)$/.test(s.tagName))) s = dir < 0 ? s.previousElementSibling : s.nextElementSibling;
    return s;
  }
  function lastSection() {
    var kids = S.doc.body.children, last = null;
    for (var i = 0; i < kids.length; i++) {
      var id = S.R.idOf(kids[i]);
      if (!id || S.R.isGlobalId(id) || /^(SCRIPT|STYLE|TEMPLATE)$/.test(kids[i].tagName)) continue;
      if (kids[i].offsetHeight === 0) continue;
      last = kids[i];
    }
    return last;
  }
  function act(a, arg) {
    var el = S.sel, id = S.selId;
    switch (a) {
      case "exit": return close();
      case "undo": return undo();
      case "redo": return redo();
      case "publish": return publish();
      case "preview": return preview();
      case "history": return openHistory();
      case "toggle-left": S.root.classList.toggle("left-open"); return;
      case "sheet": S.root.classList.toggle("sheet-min"); setTimeout(function () { keepVisible(S.sel); }, 260); return;
      case "deselect": return deselect();
      case "add": return openAddBlock();
      case "new-page": return openNewPage();
      case "lib": return openLibrary(null);
    }
    if (!el) return;
    if (isProd()) { if (a === "pick-image") pickProductPhoto(); else if (a === "prod-reset") { delete S.prod[S.selId.slice(8)]; commit("Foto original"); renderInspector(); } return; }
    switch (a) {
      case "edit-text": return startEdit(el);
      case "parent":
        var p = pick(el.parentElement);
        if (p) { select(p); p.scrollIntoView({ block: "nearest" }); } else toast("Ya es el elemento más externo");
        return;
      case "select-id": var t = S.R.elById(arg); if (t) select(t); return;
      case "move-up": case "move-down":
        var dir = a === "move-up" ? -1 : 1, sib = siblingSel(el, dir);
        if (!sib) { toast(dir < 0 ? "Ya es el primero" : "Ya es el último"); return; }
        scopeObj(opsKeyFor(id)).ops.push({ op: "move", id: id, ref: S.R.idOf(sib), pos: dir < 0 ? "before" : "after" });
        commit("Mover");
        return;
      case "duplicate": return duplicate();
      case "hide":
        var e = entry(id, true), all = e.hide && e.hide.d && e.hide.t && e.hide.m;
        e.hide = all ? {} : { d: true, t: true, m: true };
        prune(id); commit(all ? "Mostrar" : "Ocultar");
        renderQtb(); renderInspector();
        if (!all) toast("Oculto. Lo encuentras en Estructura para volver a mostrarlo.");
        return;
      case "delete":
        if (findInsertOp(id)) {
          if (!window.confirm("¿Eliminar este bloque?")) return;
          removeBlock(id); deselect(); commit("Eliminar");
        } else act("hide");
        return;
      case "reset":
        var k = scopeKey(id);
        if (S.draft[k] && S.draft[k].el) { delete S.draft[k].el[id]; pruneScope(k); }
        commit("Restablecer"); renderInspector(); renderQtb();
        return;
      case "pick-image": return pickImageFor(el);
    }
  }
  function duplicate() {
    var el = S.sel, refId = S.selId;
    if (S.R.hasDynamic(el) && !window.confirm("Este bloque tiene contenido automático (productos, videos, marcas). La copia quedará fija tal como se ve ahora. ¿Continuar?")) return;
    var g = S.R.isGlobalId(refId), key = opsKeyFor(refId);
    var id = (g ? "g:" : "") + "blk-" + rid();
    scopeObj(key).ops.push({ op: "insert", id: id, ref: refId, pos: "after", html: S.R.cloneForInsert(el, id) });
    var src = entry(refId);
    if (src && (src.style || src.hide)) {
      var copy = {};
      if (src.style) copy.style = clone(src.style);
      if (src.hide) copy.hide = clone(src.hide);
      scopeObj(key).el[id] = copy;
    }
    commit("Duplicar");
    var n = S.R.elById(id);
    if (n) select(n);
  }
  // In template mode a text/photo/link change would be stamped on EVERY page of
  // the type (every product would show the same name or photo). Only layout and
  // style make sense there; content belongs to a single page. Blocks added in
  // template mode are new content shared on purpose, so they stay editable.
  function contentLocked(id) {
    return !!(S.page && S.page.tpl && S.scope === "tpl" && S.page.dir !== "blog" && id && !S.R.isGlobalId(id) &&
      !findInsertOp(String(id).split(">")[0]));
  }
  function lockedToast() { toast("En modo plantilla solo se cambia el diseño. Para cambiar textos, fotos o enlaces de esta página elige «Aplicar solo a esta página» arriba.", 5200); }
  function setContent(id, field, value, label) {
    if (contentLocked(id)) { lockedToast(); renderInspector(); return; }
    var e = entry(id, true);
    if (value === undefined || value === null) delete e[field]; else e[field] = value;
    prune(id);
    commit(label || "Contenido", field + ":" + id);
  }
  // The photo the person most likely means: the element's own image, or —
  // when they clicked the text/overlay sitting on top of a photo card — the
  // nearest ancestor (up to 3 levels) whose background is a photo.
  function imageTarget(el) {
    if (!el || !S.R) return null;
    if (S.R.getImageInfo(el)) return el;
    var p = el.parentElement, n = 0;
    while (p && n < 3 && p !== S.doc.body) {
      var inf = S.R.getImageInfo(p);
      if (inf && inf.kind === "bg" && S.R.idOf(p)) return p;
      p = p.parentElement; n++;
    }
    return null;
  }
  function pickImageFor(el) {
    el = imageTarget(el);
    if (!el) return;
    var id = S.R.idOf(el), info = S.R.getImageInfo(el);
    if (!info) return;
    openLibrary(function (path) {
      if (info.kind === "img") setContent(id, "src", path, "Imagen");
      else if (info.kind === "poster") setContent(id, "poster", path, "Portada");
      else {
        var keep = S.device; S.device = "d";
        setStyle(id, "background-image", 'url("' + path + '")');
        S.device = keep; commit("Imagen de fondo");
      }
      renderInspector();
    });
  }

  /* ------------------------------------------------------------------ keyboard */
  function isTyping(t) {
    return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  }
  function onKey(e) {
    if (!S.open || S.editing) return;
    var k = e.key, mod = e.metaKey || e.ctrlKey;
    if (mod && (k === "z" || k === "Z")) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && (k === "y" || k === "Y")) { e.preventDefault(); redo(); return; }
    if (isTyping(e.target)) return;
    if (k === "Escape") { if (document.querySelector(".se-modal")) closeModal(); else deselect(); return; }
    if (isProd()) return;
    if (!S.sel) return;
    if (k === "Delete" || k === "Backspace") { e.preventDefault(); act("delete"); }
    else if (mod && (k === "d" || k === "D")) { e.preventDefault(); act("duplicate"); }
    else if (k === "Enter" && S.R.isLeafText(S.sel)) { e.preventDefault(); startEdit(S.sel); }
    else if (/^Arrow/.test(k)) {
      e.preventDefault();
      var step = e.shiftKey ? 10 : 1;
      var cur = parseTranslate(getStyle(S.selId, "translate") || S.win.getComputedStyle(S.sel).translate);
      if (k === "ArrowLeft") cur[0] -= step; if (k === "ArrowRight") cur[0] += step;
      if (k === "ArrowUp") cur[1] -= step; if (k === "ArrowDown") cur[1] += step;
      setStyle(S.selId, "translate", cur[0] || cur[1] ? cur[0] + "px " + cur[1] + "px" : "");
      commit("Mover", "nudge:" + S.selId);
    }
  }

  /* ------------------------------------------------------------------ inspector */
  var F = {
    ff: { k: "font-family", l: "Tipografía", t: "sel", o: [["", "Como está"], ["'Bebas Neue', sans-serif", "Bebas Neue (títulos)"], ["'Inter', sans-serif", "Inter (texto)"], ["system-ui, sans-serif", "Sistema"], ["Georgia, serif", "Georgia (serif)"]] },
    fs: { k: "font-size", l: "Tamaño", t: "len", u: ["px", "rem", "em", "vw"] },
    fw: { k: "font-weight", l: "Grosor", t: "sel", o: [["", "Como está"], ["300", "Ligera"], ["400", "Normal"], ["500", "Media"], ["600", "Semi negrita"], ["700", "Negrita"], ["800", "Extra negrita"], ["900", "Máxima"]] },
    color: { k: "color", l: "Color del texto", t: "color" },
    ta: { k: "text-align", l: "Alineación", t: "seg", o: [["left", "Izq."], ["center", "Centro"], ["right", "Der."], ["justify", "Just."]] },
    lh: { k: "line-height", l: "Interlineado", t: "len", u: ["", "px", "em"] },
    ls: { k: "letter-spacing", l: "Espacio entre letras", t: "len", u: ["px", "em"] },
    tt: { k: "text-transform", l: "Mayúsculas", t: "sel", o: [["", "Como está"], ["none", "Normal"], ["uppercase", "MAYÚSCULAS"], ["lowercase", "minúsculas"], ["capitalize", "Tipo Título"]] },
    bgc: { k: "background-color", l: "Color de fondo", t: "color" },
    bgi: { k: "background-image", l: "Imagen de fondo", t: "bgimg" },
    bgs: { k: "background-size", l: "Ajuste del fondo", t: "sel", o: [["", "Como está"], ["cover", "Cubrir"], ["contain", "Contener"], ["auto", "Original"]] },
    bgp: { k: "background-position", l: "Posición del fondo", t: "sel", o: [["", "Como está"], ["center", "Centro"], ["top", "Arriba"], ["bottom", "Abajo"], ["left", "Izquierda"], ["right", "Derecha"]] },
    w: { k: "width", l: "Ancho", t: "len", u: ["px", "%", "vw", "auto"] },
    mw: { k: "max-width", l: "Ancho máximo", t: "len", u: ["px", "%", "vw", "none"] },
    h: { k: "height", l: "Alto", t: "len", u: ["px", "vh", "%", "auto"] },
    mh: { k: "min-height", l: "Alto mínimo", t: "len", u: ["px", "vh"] },
    of: { k: "object-fit", l: "Ajuste de la foto", t: "sel", o: [["", "Como está"], ["cover", "Recortar para llenar"], ["contain", "Mostrar completa"], ["fill", "Estirar"]] },
    br: { k: "border-radius", l: "Esquinas redondeadas", t: "len", u: ["px", "%"] },
    bw: { k: "border-width", l: "Grosor del borde", t: "len", u: ["px"] },
    bs: { k: "border-style", l: "Borde", t: "sel", o: [["", "Como está"], ["none", "Sin borde"], ["solid", "Sólido"], ["dashed", "Guiones"], ["dotted", "Puntos"]] },
    bc: { k: "border-color", l: "Color del borde", t: "color" },
    op: { k: "opacity", l: "Opacidad", t: "range" },
    sh: { k: "box-shadow", l: "Sombra", t: "sel", o: [["", "Como está"], ["none", "Ninguna"], ["0 2px 8px rgba(0,0,0,.08)", "Suave"], ["0 10px 30px rgba(0,0,0,.15)", "Media"], ["0 24px 60px rgba(0,0,0,.28)", "Fuerte"]] },
    disp: { k: "display", l: "Disposición", t: "sel", o: [["", "Como está"], ["block", "Bloque"], ["flex", "Flexible (fila/columna)"], ["grid", "Cuadrícula"], ["inline-block", "En línea"]] },
    fd: { k: "flex-direction", l: "Dirección", t: "seg", o: [["row", "Fila"], ["column", "Columna"]] },
    jc: { k: "justify-content", l: "Distribución", t: "sel", o: [["", "Como está"], ["flex-start", "Al inicio"], ["center", "Centrado"], ["flex-end", "Al final"], ["space-between", "Separados"], ["space-around", "Repartidos"]] },
    ai: { k: "align-items", l: "Alineación cruzada", t: "sel", o: [["", "Como está"], ["stretch", "Estirar"], ["flex-start", "Inicio"], ["center", "Centro"], ["flex-end", "Final"]] },
    gap: { k: "gap", l: "Espacio entre elementos", t: "len", u: ["px", "rem"] },
    gtc: { k: "grid-template-columns", l: "Columnas", t: "sel", o: [["", "Como está"], ["1fr", "1"], ["repeat(2, 1fr)", "2"], ["repeat(3, 1fr)", "3"], ["repeat(4, 1fr)", "4"], ["repeat(5, 1fr)", "5"], ["repeat(6, 1fr)", "6"]] },
    z: { k: "z-index", l: "Capa (z-index)", t: "len", u: [""] }
  };
  function computed(prop) { try { return S.win.getComputedStyle(S.sel).getPropertyValue(prop); } catch (e) { return ""; } }
  function fieldHTML(key) {
    var f = F[key], id = S.selId, v = getStyle(id, f.k), elsewhere = styleSetElsewhere(id, f.k);
    var lbl = '<label>' + esc(f.l) + (v !== "" ? ' <span class="se-dot" title="Cambiado en ' + DEVNAME[S.device] + '"></span>' : "") +
      (elsewhere.length ? ' <small style="color:#9a9aa5;font-weight:500">(' + elsewhere.map(function (d) { return DEVNAME[d]; }).join(", ") + ")</small>" : "") +
      (v !== "" ? '<button class="se-reset" data-reset="' + f.k + '">Quitar</button>' : "") + "</label>";
    var c = computed(f.k), ctl = "";
    if (f.t === "len") {
      var p = parseLen(v), pc = parseLen(c), units = f.u;
      var unit = p.u !== "" || p.n !== "" ? p.u : (units.indexOf(pc.u) > -1 ? pc.u : units[0]);
      var isWord = units.indexOf(unit) > -1 && /^[a-z]+$/.test(unit) && !/^(px|rem|em|vw|vh)$/.test(unit);
      ctl = '<div class="se-len"><input class="se-in" type="number" step="any" data-len="' + f.k + '" value="' + esc(p.n) + '" placeholder="' +
        esc(pc.n !== "" ? Math.round(pc.n * 100) / 100 : c) + '"' + (isWord ? " disabled" : "") + '><select data-unit="' + f.k + '">' +
        units.map(function (u) { return '<option value="' + u + '"' + (u === unit ? " selected" : "") + ">" + (u || "—") + "</option>"; }).join("") + "</select></div>";
    } else if (f.t === "color") {
      ctl = '<div class="se-color"><input type="color" data-color="' + f.k + '" value="' + esc(rgbToHex(v || c)) + '"><input class="se-in" data-f="' + f.k +
        '" value="' + esc(v) + '" placeholder="' + esc(c && c !== "rgba(0, 0, 0, 0)" ? rgbToHex(c) : "—") + '"></div>';
    } else if (f.t === "sel") {
      ctl = '<select class="se-select" style="width:100%;max-width:none" data-f="' + f.k + '">' + f.o.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? " selected" : "") + ">" + esc(o[1]) + "</option>";
      }).join("") + "</select>";
    } else if (f.t === "seg") {
      ctl = '<div class="se-seg">' + f.o.map(function (o) {
        return '<button data-seg="' + f.k + '" data-v="' + esc(o[0]) + '" class="' + (o[0] === v ? "is-on" : "") + '">' + esc(o[1]) + "</button>";
      }).join("") + "</div>";
    } else if (f.t === "range") {
      var rv = v === "" ? (c || "1") : v;
      ctl = '<div class="se-row2" style="align-items:center"><input type="range" min="0" max="1" step="0.05" data-f="' + f.k + '" value="' + esc(rv) +
        '" style="accent-color:#7C3AED"><span style="flex:0 0 38px;text-align:right;color:#6b6b76">' + Math.round(parseFloat(rv) * 100) + "%</span></div>";
    } else if (f.t === "bgimg") {
      var u = /url\(\s*['"]?(.*?)['"]?\s*\)/.exec(v || c || "");
      var shown = u ? (resolveUpload(u[1]) || u[1]) : "";
      ctl = (shown ? '<div class="se-thumb" style="background-image:url(&quot;' + esc(shown) + '&quot;)"></div>' : "") +
        '<div class="se-row2"><button class="se-btn is-sm" data-bgpick="' + f.k + '">' + ic("image") + "Elegir</button>" +
        (v ? '<button class="se-btn is-sm" data-reset="' + f.k + '">Quitar</button>' : "") + "</div>";
    }
    return '<div class="se-field">' + lbl + ctl + "</div>";
  }
  function boxHTML(prefix, label) {
    var sides = ["top", "right", "bottom", "left"], id = S.selId;
    var any = sides.some(function (s) { return getStyle(id, prefix + "-" + s) !== ""; });
    return '<div class="se-field"><label>' + label + (any ? ' <span class="se-dot"></span><button class="se-reset" data-reset-box="' + prefix + '">Quitar</button>' : "") +
      '</label><div class="se-grid4">' + sides.map(function (s) {
        var k = prefix + "-" + s, v = getStyle(id, k), c = parseLen(computed(k));
        return '<div><input class="se-in" data-boxf="' + k + '" value="' + esc(v) + '" placeholder="' + esc(c.n !== "" ? Math.round(c.n) : "") +
          '"><div class="se-mini">' + { top: "Arriba", right: "Der.", bottom: "Abajo", left: "Izq." }[s] + "</div></div>";
      }).join("") + "</div></div>";
  }
  // Groups remember whether the person opened/closed them, so changing a value
  // (which re-renders the panel) never snaps the section they're working in shut.
  function group(title, inner, open) {
    if (S.groupOpen && Object.prototype.hasOwnProperty.call(S.groupOpen, title)) open = S.groupOpen[title];
    return '<details class="se-group" data-group="' + esc(title) + '"' + (open ? " open" : "") + "><summary>" + title + "</summary><div>" + inner + "</div></details>";
  }

  function scopeBadge(id) {
    if (S.R.isGlobalId(id)) return '<span class="se-badge is-global" title="Cabecera / pie de página: se cambia en todas las páginas">Global</span>';
    if (S.page.tpl && S.scope === "tpl") return '<span class="se-badge is-tpl" title="Se aplica a todas las páginas de este tipo">Plantilla</span>';
    return '<span class="se-badge is-page">Esta página</span>';
  }
  function renderInspector() {
    var box = S.$.seInsp;
    if (!box) return;
    if (!S.sel || !S.R) {
      box.innerHTML = '<div class="se-scroll"><div class="se-empty">' + ic("cursor") +
        "<b>Haz clic en cualquier parte de la página</b><br>para editar textos, fotos, botones, colores y más.<br><br>" +
        "Doble clic sobre un texto para escribir directamente.</div>" +
        '<div class="se-note is-info"><b>Atajos:</b> Ctrl+Z deshacer · Ctrl+Shift+Z rehacer · Supr ocultar · Ctrl+D duplicar · flechas mover · Esc soltar</div></div>';
      return;
    }
    if (isProd()) {
      var slug = S.selId.slice(8), pp = bySlug(slug) || {}, cur = S.prod[slug] || firstImg(S.prodOrig[slug] || pp.img);
      box.innerHTML = '<div class="se-insp-head"><div class="se-insp-title"><span>' + esc(pp.n || slug) + '</span><span class="se-badge is-global" title="Se cambia en toda la tienda">Producto</span>' +
        '<span class="se-spacer"></span><button class="se-btn is-sm is-icon is-ghost" data-act="deselect" title="Soltar selección (Esc)">' + ic("x") + "</button></div></div>" +
        '<div class="se-scroll"><div class="se-h">Foto principal</div><div class="se-thumb" style="background-image:url(&quot;' + esc(resolveUpload(cur) || "/" + baseOf(cur)) + '&quot;)"></div>' +
        '<button class="se-btn is-primary" data-act="pick-image" style="width:100%">' + ic("image") + "Cambiar foto</button>" +
        (S.prod[slug] ? '<button class="se-btn" data-act="prod-reset" style="width:100%;margin-top:.5rem">' + ic("reset") + "Volver a la foto original</button>" : "") +
        '<div class="se-note is-info" style="margin-top:.8rem">Cambia la foto principal de este producto <b>en toda la tienda</b>: rejillas de categoría, carruseles de la página principal y su propia página. Se publica con el botón Publicar.</div>' +
        '<div class="se-note">Precio, nombre, tallas y stock se editan en <b>Inventario</b>.</div>' +
        '<a class="se-btn is-sm" href="/producto/' + esc(slug) + '" target="_blank" rel="noopener" style="margin-top:.4rem">' + ic("ext") + "Ver página del producto</a></div>";
      return;
    }
    var el = S.sel, id = S.selId, e = entry(id) || {};
    var leaf = S.R.isLeafText(el), info = S.R.getImageInfo(el), isImg = el.tagName === "IMG";
    var imgEl = imageTarget(el), imgInfo = imgEl ? S.R.getImageInfo(imgEl) : null, imgE = imgEl ? (entry(S.R.idOf(imgEl)) || {}) : {};
    var hiddenAll = e.hide && e.hide.d && e.hide.t && e.hide.m;
    var inserted = !!findInsertOp(id);
    var crumbs = [], p = el.parentElement, n = 0;
    while (p && n < 4) { var pid = S.R.idOf(p); if (pid) { crumbs.unshift('<button data-act="select-id" data-arg="' + esc(pid) + '">' + esc(S.R.labelOf(p)) + "</button>"); n++; } p = p.parentElement; }
    var head = '<div class="se-insp-head"><div class="se-insp-title"><span>' + esc(S.R.labelOf(el)) + "</span>" + scopeBadge(id) +
      (hiddenAll ? '<span class="se-badge">Oculto</span>' : "") + (inserted ? '<span class="se-badge is-page">Bloque nuevo</span>' : "") +
      '<span class="se-spacer"></span><button class="se-btn is-sm is-icon is-ghost" data-act="deselect" title="Soltar selección (Esc)">' + ic("x") + "</button></div>" +
      (crumbs.length ? '<div class="se-crumbs">' + crumbs.join('<span style="color:#c4c4cc">›</span>') + "</div>" : "") +
      '<div class="se-acts">' +
        (leaf ? '<button class="se-btn" data-act="edit-text">' + ic("edit") + "Texto</button>" : '<button class="se-btn" data-act="parent">' + ic("parent") + "Padre</button>") +
        '<button class="se-btn" data-act="move-up">' + ic("up") + 'Subir</button><button class="se-btn" data-act="move-down">' + ic("down") + "Bajar</button>" +
        '<button class="se-btn" data-act="duplicate">' + ic("copy") + "Duplicar</button>" +
        '<button class="se-btn" data-act="add">' + ic("plus") + "Agregar</button>" +
        '<button class="se-btn" data-act="hide">' + ic(hiddenAll ? "eye" : "eyeOff") + (hiddenAll ? "Mostrar" : "Ocultar") + "</button>" +
        (inserted ? '<button class="se-btn is-danger" data-act="delete">' + ic("trash") + "Eliminar</button>" : '<button class="se-btn" data-act="reset" title="Quitar todos los cambios de este elemento">' + ic("reset") + "Original</button>") +
        (leaf ? '<button class="se-btn" data-act="parent">' + ic("parent") + "Padre</button>" : "") +
      "</div></div>";
    var tabs = '<div class="se-tabs">' + [["content", "Contenido"], ["style", "Estilo"], ["adv", "Avanzado"]].map(function (t) {
      return '<button data-itab="' + t[0] + '" class="' + (S.insTab === t[0] ? "is-on" : "") + '">' + t[1] + "</button>";
    }).join("") + "</div>";
    var body = "";
    if (S.insTab === "content") {
      if (contentLocked(id)) body += '<div class="se-note is-warn"><b>Modo plantilla:</b> aquí solo se cambia el diseño (estilo, tamaño, visibilidad), igual en todas las páginas de este tipo. Para cambiar textos, fotos o enlaces de esta página, elige «Aplicar solo a esta página» arriba.</div>';
      if (S.R.isDynamic(el)) body += '<div class="se-note is-info">El contenido de este bloque se genera automáticamente (productos, videos o marcas) y se administra desde <b>Inventario</b> o <b>Página principal</b>. Aquí puedes cambiar su estilo, ocultarlo o moverlo.</div>';
      if (S.page.dir === "producto") body += '<div class="se-note">El nombre, precio, fotos y stock del producto se editan en <b>Inventario</b>.</div>';
      if (leaf) {
        var hasTags = !!el.querySelector("*");
        body += '<div class="se-h">Texto</div>' +
          (hasTags ? '<div class="se-note">Este texto tiene formato (negritas, enlaces…). Edítalo directamente en la página.</div>'
            : '<textarea class="se-ta" data-text rows="3">' + esc(el.textContent) + "</textarea>") +
          '<button class="se-btn is-sm" data-act="edit-text" style="margin-top:.4rem">' + ic("edit") + "Editar en la página</button>";
      }
      if (el.tagName === "A") {
        var href = e.href != null ? e.href : el.getAttribute("href") || "";
        body += '<div class="se-h">Enlace</div><div class="se-field"><label>Lleva a</label><input class="se-in" data-href value="' + esc(href) +
          '" list="seLinkList" placeholder="https://… o /pagina"></div>' +
          '<datalist id="seLinkList"><option value="' + WA + '">WhatsApp</option>' + (S.pages || defaultPages()).filter(function (pg) { return pg.group !== "Plantillas"; }).map(function (pg) {
            return '<option value="/' + esc(pg.key) + '">' + esc(pg.label || labelForKey(pg.key)) + "</option>";
          }).join("") + "</datalist>" +
          '<label class="se-check"><input type="checkbox" data-blank' + ((e.target != null ? e.target : el.getAttribute("target")) === "_blank" ? " checked" : "") + "> Abrir en una pestaña nueva</label>";
      }
      if (imgInfo) {
        var bgSet = /url\(\s*['"]?(.*?)['"]?\s*\)/.exec(((imgE.style || {}).d || {})["background-image"] || "");
        var cur = imgInfo.kind === "img" ? (imgE.src || imgInfo.url) : imgInfo.kind === "poster" ? (imgE.poster || imgInfo.url) : (bgSet ? bgSet[1] : imgInfo.url);
        var shown = resolveUpload(cur) || cur;
        body += '<div class="se-h">' + (imgInfo.kind === "bg" ? "Foto de fondo" : imgInfo.kind === "poster" ? "Portada del video" : "Imagen") +
          (imgEl !== el ? ' <span style="text-transform:none;letter-spacing:0;font-weight:500">· de «' + esc(S.R.labelOf(imgEl)) + "»</span>" : "") + "</div>" +
          '<div class="se-thumb" style="background-image:url(&quot;' + esc(shown) + '&quot;)"></div>' +
          '<button class="se-btn" data-act="pick-image" style="width:100%">' + ic("image") + "Cambiar imagen</button>";
        if (imgEl.tagName === "IMG") body += '<div class="se-field" style="margin-top:.7rem"><label>Texto alternativo (accesibilidad y Google)</label><input class="se-in" data-alt value="' + esc(imgE.alt != null ? imgE.alt : imgEl.getAttribute("alt") || "") + '"' + (imgEl !== el ? " disabled" : "") + "></div>";
      }
      if (el.hasAttribute("hidden") || e.show) {
        body += '<div class="se-h">Sección oculta en el código</div><label class="se-check"><input type="checkbox" data-show' + (e.show ? " checked" : "") + "> Mostrar esta sección en el sitio</label>";
      }
      if (!leaf && !info && el.tagName !== "A" && !S.R.isDynamic(el)) {
        body += '<div class="se-note">Este es un contenedor. Haz clic en un texto o foto dentro de él para editarlo, o cambia su fondo, espaciado y disposición en <b>Estilo</b>.</div>';
      }
    } else if (S.insTab === "style") {
      var isTexty = leaf || TEXT_TAGS[el.tagName];
      body += '<div class="se-devnote">' + ic(S.device) + "<span>Editando para <b>" + DEVNAME[S.device] + "</b>" +
        (S.device === "d" ? " — se aplica también a tablet y móvil, salvo que lo cambies ahí." : " — solo cambia en " + DEVNAME[S.device].toLowerCase() + ".") + "</span></div>";
      body += group("Texto", ["ff", "fs", "fw", "color", "ta", "lh", "ls", "tt"].map(fieldHTML).join(""), isTexty);
      if (!isImg) body += group("Fondo", ["bgc", "bgi", "bgs", "bgp"].map(fieldHTML).join(""), !isTexty);
      body += group("Tamaño", ["w", "h", "mw", "mh"].concat(isImg ? ["of"] : []).map(fieldHTML).join(""), isImg);
      body += group("Espaciado", boxHTML("padding", "Relleno interno") + boxHTML("margin", "Margen externo"), false);
      body += group("Bordes y efectos", ["br", "bs", "bw", "bc", "sh", "op"].map(fieldHTML).join(""), false);
      if (!leaf && !isImg) body += group("Disposición", ["disp", "fd", "jc", "ai", "gap", "gtc"].map(fieldHTML).join(""), false);
    } else {
      var hd = e.hide || {};
      body += '<div class="se-h">Visibilidad</div>' + ["d", "t", "m"].map(function (d) {
        return '<label class="se-check"><input type="checkbox" data-hide="' + d + '"' + (hd[d] ? " checked" : "") + "> Ocultar en " + DEVNAME[d].toLowerCase() + "</label>";
      }).join("");
      var tr = parseTranslate(getStyle(id, "translate"));
      body += '<div class="se-h">Posición (' + DEVNAME[S.device].toLowerCase() + ')</div><div class="se-grid2"><div class="se-field"><label>Horizontal (px)</label><input class="se-in" type="number" data-tx value="' +
        (tr[0] || "") + '" placeholder="0"></div><div class="se-field"><label>Vertical (px)</label><input class="se-in" type="number" data-ty value="' + (tr[1] || "") + '" placeholder="0"></div></div>' +
        '<div class="se-note">También puedes arrastrar el elemento en la página, o usar las flechas del teclado (Shift = 10px).</div>';
      body += fieldHTML("z");
      if (S.page.tpl) body += '<div class="se-h">Dónde se guarda</div><div class="se-note">' + (S.scope === "tpl" ? "En la plantilla: aplica a todas las páginas de " + TPL_DIRS[S.page.dir].toLowerCase() + "." : "Solo en esta página.") + " Cámbialo arriba, junto al nombre de la página.</div>";
      body += '<div class="se-h">Identificador técnico</div><div class="se-tech">' + esc(id) + "</div>" +
        '<button class="se-btn is-sm" data-act="reset" style="margin-top:.7rem">' + ic("reset") + "Quitar todos los cambios de este elemento</button>";
    }
    // The DOM's open/closed state is the truth (it updates synchronously on a
    // click, unlike the async "toggle" event): carry it into the new render.
    Array.prototype.forEach.call(box.querySelectorAll("details[data-group]"), function (d) {
      S.groupOpen = S.groupOpen || {}; S.groupOpen[d.getAttribute("data-group")] = d.open;
    });
    var prevScroll = box.querySelector(".se-scroll") ? box.querySelector(".se-scroll").scrollTop : 0;
    box.innerHTML = head + tabs + '<div class="se-scroll">' + body + "</div>";
    if (S.lastInspId === id + S.insTab) box.querySelector(".se-scroll").scrollTop = prevScroll;
    S.lastInspId = id + S.insTab;
  }
  function onInspInput(e) {
    var t = e.target, id = S.selId;
    if (!id) return;
    if (t.hasAttribute("data-text") && contentLocked(id)) { lockedToast(); renderInspector(); return; }
    if (t.hasAttribute("data-text")) {
      var html = esc(t.value).replace(/\n/g, "<br>");
      var en = entry(id, true); en.html = html; prune(id); commit("Texto", "text:" + id); return;
    }
    if (t.hasAttribute("data-f") && t.parentNode.classList.contains("se-color") && /^#[0-9a-f]{6}$/i.test(t.value.trim())) t.parentNode.querySelector("[data-color]").value = t.value.trim();
    if (t.hasAttribute("data-f")) { setStyle(id, t.getAttribute("data-f"), t.value.trim()); commit("Estilo", "st:" + t.getAttribute("data-f") + id); if (t.type === "range") t.nextElementSibling.textContent = Math.round(t.value * 100) + "%"; return; }
    if (t.hasAttribute("data-color")) { var k = t.getAttribute("data-color"); setStyle(id, k, t.value); var txt = t.parentNode.querySelector("[data-f]"); if (txt) txt.value = t.value; commit("Color", "st:" + k + id); return; }
    if (t.hasAttribute("data-len")) {
      var lk = t.getAttribute("data-len"), unit = t.parentNode.querySelector("select").value;
      setStyle(id, lk, t.value === "" ? "" : t.value + unit); commit("Estilo", "st:" + lk + id); return;
    }
    if (t.hasAttribute("data-href")) { setContent(id, "href", t.value.trim() === "" ? undefined : t.value.trim(), "Enlace"); return; }
    if (t.hasAttribute("data-alt")) { setContent(id, "alt", t.value, "Texto alternativo"); return; }
    if (t.hasAttribute("data-tx") || t.hasAttribute("data-ty")) {
      var x = +S.$.seInsp.querySelector("[data-tx]").value || 0, y = +S.$.seInsp.querySelector("[data-ty]").value || 0;
      setStyle(id, "translate", x || y ? x + "px " + y + "px" : ""); commit("Mover", "nudge:" + id); return;
    }
  }
  function onInspChange(e) {
    var t = e.target, id = S.selId;
    if (!id) return;
    if (t.hasAttribute("data-unit")) {
      var k = t.getAttribute("data-unit"), inp = t.parentNode.querySelector("input"), u = t.value;
      if (/^(auto|none)$/.test(u)) { setStyle(id, k, u); inp.disabled = true; inp.value = ""; }
      else { inp.disabled = false; setStyle(id, k, inp.value === "" ? "" : inp.value + u); }
      commit("Estilo"); renderInspector(); return;
    }
    if (t.hasAttribute("data-boxf")) { setStyle(id, t.getAttribute("data-boxf"), normLen(t.value)); commit("Espaciado"); renderInspector(); return; }
    if (t.hasAttribute("data-blank")) { setContent(id, "target", t.checked ? "_blank" : "", "Enlace"); return; }
    if (t.hasAttribute("data-show")) { setContent(id, "show", t.checked ? true : undefined, "Mostrar sección"); renderInspector(); return; }
    if (t.hasAttribute("data-hide")) {
      var en = entry(id, true); en.hide = en.hide || {}; en.hide[t.getAttribute("data-hide")] = t.checked;
      prune(id); commit("Visibilidad"); renderQtb(); return;
    }
    if (t.tagName === "SELECT" && t.hasAttribute("data-f")) renderInspector();
  }
  function onInspClick(e) {
    if (!e.target.closest("button") && e.target.closest(".se-insp-head") && S.root.classList.contains("sheet-min")) { S.root.classList.remove("sheet-min"); setTimeout(function () { keepVisible(S.sel); }, 260); return; }
    var b = e.target.closest("button");
    if (!b || !S.selId) { if (b && b.hasAttribute("data-act")) act(b.getAttribute("data-act"), b.getAttribute("data-arg")); return; }
    var id = S.selId;
    if (b.hasAttribute("data-itab")) { S.insTab = b.getAttribute("data-itab"); S.root.classList.remove("sheet-min"); renderInspector(); setTimeout(function () { keepVisible(S.sel); }, 260); return; }
    if (b.hasAttribute("data-reset")) { setStyle(id, b.getAttribute("data-reset"), ""); commit("Estilo"); renderInspector(); return; }
    if (b.hasAttribute("data-reset-box")) {
      var pre = b.getAttribute("data-reset-box");
      ["top", "right", "bottom", "left"].forEach(function (s) { setStyle(id, pre + "-" + s, ""); });
      commit("Espaciado"); renderInspector(); return;
    }
    if (b.hasAttribute("data-seg")) {
      var k = b.getAttribute("data-seg"), v = b.getAttribute("data-v");
      setStyle(id, k, getStyle(id, k) === v ? "" : v); commit("Estilo"); renderInspector(); return;
    }
    if (b.hasAttribute("data-bgpick")) {
      var prop = b.getAttribute("data-bgpick");
      openLibrary(function (path) { setStyle(id, prop, 'url("' + path + '")'); commit("Imagen de fondo"); renderInspector(); });
      return;
    }
    if (b.hasAttribute("data-act")) act(b.getAttribute("data-act"), b.getAttribute("data-arg"));
  }

  /* ------------------------------------------------------------------ left panel */
  function refreshPanels(full) {
    renderLeftTabs();
    renderLeft();
    if (full) renderInspector();
    updateTop();
  }
  function renderLeftTabs() {
    Array.prototype.forEach.call(S.$.seLeftTabs.children, function (b) { b.classList.toggle("is-on", b.getAttribute("data-ltab") === S.leftTab); });
  }
  var scheduleStructure = (function () {
    var pending = false;
    return function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; if (S.leftTab === "structure") renderLeft(); });
    };
  })();
  function snippet(el) {
    var h = el.querySelector && el.querySelector("h1,h2,h3,h4");
    var t = (h && h.textContent) || el.getAttribute("aria-label") || "";
    t = t.replace(/\s+/g, " ").trim();
    if (!t && el.id) t = "#" + el.id;
    return t.length > 38 ? t.slice(0, 36) + "…" : t;
  }
  function renderLeft() {
    var box = S.$.seLeft;
    if (!box) return;
    if (S.leftTab === "structure") return renderStructure(box);
    if (S.leftTab === "theme") return renderTheme(box);
    return renderPageTab(box);
  }
  function renderStructure(box) {
    if (!S.doc || !S.R) { box.innerHTML = '<div class="se-empty">Cargando…</div>'; return; }
    var rows = [];
    Array.prototype.forEach.call(S.doc.body.children, function (el) {
      var id = S.R.idOf(el);
      if (!id || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LINK)$/.test(el.tagName)) return;
      var e = entry(id) || {}, hiddenUs = e.hide && e.hide.d && e.hide.t && e.hide.m;
      var visible = el.offsetWidth > 0 || el.offsetHeight > 0;
      if (!visible && !hiddenUs && !el.hasAttribute("hidden")) return;
      var g = S.R.isGlobalId(id), ins = !!findInsertOp(id);
      rows.push('<div class="se-row' + (id === S.selId ? " is-sel" : "") + (hiddenUs || el.hasAttribute("hidden") && !e.show ? " is-hidden" : "") + '" data-row="' + esc(id) + '">' +
        '<span class="se-row-name">' + esc(S.R.labelOf(el)) + "<small>" + esc(snippet(el)) + "</small></span>" +
        (g ? '<span class="se-badge is-global">Global</span>' : ins ? '<span class="se-badge is-page">Nuevo</span>' : "") +
        '<span class="se-row-acts">' +
          '<button data-ract="hide" title="Ocultar / mostrar">' + ic(hiddenUs ? "eye" : "eyeOff") + "</button>" +
          '<button data-ract="move-up" title="Subir">' + ic("up") + '</button><button data-ract="move-down" title="Bajar">' + ic("down") + "</button>" +
          '<button data-ract="duplicate" title="Duplicar">' + ic("copy") + "</button>" +
          (ins ? '<button data-ract="delete" title="Eliminar">' + ic("trash") + "</button>" : "") +
        "</span></div>");
    });
    var orph = S.orphans.length ? '<div class="se-note is-warn">' + S.orphans.length + " cambio(s) ya no encuentran su elemento (la página cambió). Revísalos en la pestaña Página.</div>" : "";
    box.innerHTML = '<div class="se-h">Secciones de la página</div>' + orph + '<div class="se-tree">' + rows.join("") + "</div>" +
      '<button class="se-btn" data-act="add-section" style="width:100%;margin-top:.7rem">' + ic("plus") + "Agregar sección</button>" +
      '<div class="se-note" style="margin-top:.8rem">Toca una sección para seleccionarla. Las marcadas <b>Global</b> (cabecera y pie) cambian en todo el sitio.</div>';
  }
  function markStructureSel() {
    if (S.leftTab !== "structure" || !S.$.seLeft) return;
    Array.prototype.forEach.call(S.$.seLeft.querySelectorAll("[data-row]"), function (r) { r.classList.toggle("is-sel", r.getAttribute("data-row") === S.selId); });
  }
  var THEME_VARS = [["--ink", "Color principal (textos oscuros)"], ["--bg", "Fondo de página"], ["--panel", "Fondo de paneles"], ["--muted", "Texto secundario"],
    ["--line", "Líneas y bordes"], ["--gold", "Dorado"], ["--promo", "Amarillo promo"], ["--rule", "Separadores"]];
  function renderTheme(box) {
    var th = S.draft._theme || {}, vars = th.vars || {}, rows = "";
    var cs = S.doc ? S.win.getComputedStyle(S.doc.documentElement) : null;
    THEME_VARS.forEach(function (v) {
      var cur = (cs && cs.getPropertyValue(v[0]).trim()) || "", set = vars[v[0]] || "";
      if (!cur && !set) return;
      rows += '<div class="se-swatch-row"><input type="color" data-tvar="' + v[0] + '" value="' + esc(rgbToHex(set || cur)) + '" style="width:32px;height:32px;border:1px solid #e6e6ea;border-radius:7px;padding:2px;background:#fff">' +
        '<span class="se-lbl">' + esc(v[1]) + "</span>" + (set ? '<button class="se-reset" data-treset="' + v[0] + '">Quitar</button>' : "") + "</div>";
    });
    var pageCss = (S.draft[S.page ? S.page.key : ""] || {}).css || "";
    box.innerHTML = '<div class="se-h">Colores de la marca</div><div class="se-note">Cambian en todo el sitio, en cada lugar que use ese color.</div>' +
      (rows || '<div class="se-note">Abre una página para ver sus colores.</div>') +
      '<div class="se-h">CSS adicional — todo el sitio</div><textarea class="se-ta is-code" data-tcss placeholder="/* Ejemplo */&#10;.site-header { box-shadow: none; }">' + esc(th.css || "") + "</textarea>" +
      '<div class="se-h">CSS — solo esta página</div><textarea class="se-ta is-code" data-pcss placeholder="/* Solo en ' + esc(S.page ? S.page.label : "") + ' */">' + esc(pageCss) + "</textarea>" +
      '<div class="se-note">Para usuarios avanzados. Los cambios se ven al instante en el editor.</div>';
  }
  function renderPageTab(box) {
    if (!S.page) { box.innerHTML = ""; return; }
    var key = S.page.key, seo = S.seo[key] || S.seoCache[key];
    var seoAllowed = !/^(producto|categoria|marca)\//.test(key);
    var html = '<div class="se-h">' + esc(S.page.label) + '</div><div class="se-row2"><a class="se-btn is-sm" href="' + esc(S.page.url) + '" target="_blank" rel="noopener">' + ic("ext") + "Ver en vivo</a>" +
      '<button class="se-btn is-sm" data-act="preview">' + ic("eye") + "Vista previa</button></div>";
    html += '<div class="se-h">Google (SEO)</div>';
    if (!seoAllowed) html += '<div class="se-note">El título y la descripción de las páginas de producto, categoría y marca se generan automáticamente desde el catálogo.</div>';
    else if (!seo) { html += '<div class="se-note">Cargando…</div>'; loadSeo(key); }
    else {
      var tl = seo.title.length, dl = seo.desc.length;
      html += '<div class="se-serp"><div class="se-serp-url">escenabmx.com › ' + esc(key === "inicio" ? "" : key) + '</div><div class="se-serp-title">' + esc(seo.title) +
        '</div><div class="se-serp-desc">' + esc(seo.desc) + "</div></div>" +
        '<div class="se-field"><label>Título <span class="se-counter' + (tl > 60 ? " is-over" : "") + '">' + tl + '/60</span></label><input class="se-in" data-seo="title" value="' + esc(seo.title) + '"></div>' +
        '<div class="se-field"><label>Descripción <span class="se-counter' + (dl > 160 ? " is-over" : "") + '">' + dl + '/160</span></label><textarea class="se-ta" data-seo="desc" rows="3">' + esc(seo.desc) + "</textarea></div>" +
        '<div class="se-note">Se publica junto con el resto de cambios.</div>';
    }
    html += '<div class="se-h">Páginas</div><button class="se-btn" data-act="new-page" style="width:100%">' + ic("plus") + "Crear página nueva</button>";
    var keys = changedKeys();
    if (keys.length || seoChangedKeys().length) {
      html += '<div class="se-h">Sin publicar</div><div class="se-note">' + keys.concat(seoChangedKeys().map(function (k) { return k + " (SEO)"; })).map(function (k) {
        return esc(k === "_global" ? "Cabecera / pie (global)" : k === "_theme" ? "Tema y CSS" : /^_tpl:/.test(k) ? "Plantilla de " + k.slice(5) : labelForKey(k));
      }).join(" · ") + "</div>";
    }
    if (S.orphans.length) {
      html += '<div class="se-h">Cambios sin elemento</div><div class="se-note is-warn">' + S.orphans.length +
        " cambio(s) apuntan a elementos que ya no existen en esta página (alguien modificó su código). No hacen nada; puedes limpiarlos.</div>" +
        '<button class="se-btn is-sm" data-pact="clear-orphans">Limpiar</button>';
    }
    html += '<div class="se-h">Descartar</div><button class="se-btn is-sm is-danger" data-pact="discard-page">Descartar cambios sin publicar de esta página</button>';
    box.innerHTML = html;
  }
  function loadSeo(key) {
    if (S._seoLoading === key) return;
    S._seoLoading = key;
    S.api.gh.get(pageInfo(key).file).then(function (f) {
      var t = f.text || "";
      var title = (/<title>([\s\S]*?)<\/title>/i.exec(t) || [])[1] || "";
      var desc = (/<meta\s+name="description"\s+content="([^"]*)"/i.exec(t) || [])[1] || "";
      var dec = function (s) { var d = document.createElement("textarea"); d.innerHTML = s; return d.value.trim(); };
      S.seoCache[key] = { title: dec(title), desc: dec(desc) };
      S._seoLoading = null;
      if (S.leftTab === "page" && S.page && S.page.key === key) renderLeft();
    }).catch(function () { S._seoLoading = null; });
  }
  function onLeftClick(e) {
    var b = e.target.closest("button, [data-row]");
    if (!b) return;
    if (b.hasAttribute("data-act")) {
      var a = b.getAttribute("data-act");
      if (a === "add-section") { S._addAtEnd = true; return openAddBlock(true); }
      return act(a);
    }
    var row = e.target.closest("[data-row]");
    if (b.hasAttribute("data-ract") && row) {
      var el = S.R.elById(row.getAttribute("data-row"));
      if (!el) return;
      select(el);
      act(b.getAttribute("data-ract"));
      return;
    }
    if (b.hasAttribute("data-treset")) {
      var th = S.draft._theme || {};
      if (th.vars) delete th.vars[b.getAttribute("data-treset")];
      cleanTheme(); commit("Tema"); renderLeft(); return;
    }
    if (b.hasAttribute("data-pact")) {
      var p = b.getAttribute("data-pact");
      if (p === "clear-orphans") { clearOrphans(); commit("Limpiar"); renderLeft(); }
      if (p === "discard-page" && window.confirm("¿Descartar los cambios sin publicar de esta página?")) {
        var k = S.page.key;
        if (S.base[k] === undefined) delete S.draft[k]; else S.draft[k] = clone(S.base[k]);
        if (S.seo[k]) delete S.seo[k];
        commit("Descartar"); refreshPanels(true);
      }
      return;
    }
    if (row) {
      var t = S.R.elById(row.getAttribute("data-row"));
      if (t) { select(t); t.scrollIntoView({ block: "start", behavior: "smooth" }); closeLeftDrawer(); }
    }
  }
  function cleanTheme() {
    var th = S.draft._theme;
    if (!th) return;
    if (th.vars && !Object.keys(th.vars).length) delete th.vars;
    if (!th.css) delete th.css;
    if (!Object.keys(th).length) delete S.draft._theme;
  }
  function clearOrphans() {
    [S.page.key, S.page.tpl, "_global"].forEach(function (k) {
      var s = k && S.draft[k];
      if (!s) return;
      S.orphans.forEach(function (o) {
        if (s.el) delete s.el[o];
        if (s.ops) s.ops = s.ops.filter(function (op) { return op.op + ":" + op.id !== o; });
      });
      pruneScope(k);
    });
  }
  var themeCommit = debounce(function () { commit("Tema", "theme"); }, 250);
  function onLeftInput(e) {
    var t = e.target;
    if (t.hasAttribute("data-tvar")) {
      var th = S.draft._theme = S.draft._theme || {};
      th.vars = th.vars || {};
      th.vars[t.getAttribute("data-tvar")] = t.value;
      themeCommit(); return;
    }
    if (t.hasAttribute("data-tcss")) { var th2 = S.draft._theme = S.draft._theme || {}; th2.css = t.value; cleanTheme(); themeCommit(); return; }
    if (t.hasAttribute("data-pcss")) { var s = scopeObj(S.page.key); s.css = t.value; if (!s.css) delete s.css; pruneScope(S.page.key); themeCommit(); return; }
    if (t.hasAttribute("data-seo")) {
      var key = S.page.key, cur = S.seo[key] || clone(S.seoCache[key]);
      cur[t.getAttribute("data-seo")] = t.value;
      S.seo[key] = cur;
      var c = S.seoCache[key];
      if (c && cur.title === c.title && cur.desc === c.desc) delete S.seo[key];
      commit("SEO", "seo:" + key);
      var serp = S.$.seLeft.querySelector(".se-serp");
      if (serp) { serp.querySelector(".se-serp-title").textContent = cur.title; serp.querySelector(".se-serp-desc").textContent = cur.desc; }
      var lab = t.parentNode.querySelector(".se-counter"), lim = t.getAttribute("data-seo") === "title" ? 60 : 160;
      if (lab) { lab.textContent = t.value.length + "/" + lim; lab.classList.toggle("is-over", t.value.length > lim); }
    }
  }
  function closeLeftDrawer() { if (S.root) S.root.classList.remove("left-open"); }

  /* ------------------------------------------------------------------ modals */
  function modal(title, body, foot, small) {
    closeModal();
    var m = document.createElement("div");
    m.className = "se-modal";
    m.innerHTML = '<div class="se-dialog' + (small ? " is-sm" : "") + '" role="dialog" aria-label="' + esc(title) + '"><div class="se-dialog-head"><h3>' + esc(title) +
      '</h3><button class="se-btn is-icon is-ghost" data-close>' + ic("x") + '</button></div><div class="se-dialog-body">' + body + "</div>" +
      (foot ? '<div class="se-dialog-foot">' + foot + "</div>" : "") + "</div>";
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest("[data-close]")) closeModal(); });
    S.root.appendChild(m);
    return m;
  }
  function closeModal() { var m = S.root && S.root.querySelector(".se-modal"); if (m) m.parentNode.removeChild(m); }

  var BLOCKS = [
    { k: "titulo", n: "Título", d: "Un título grande", i: "T", html: '<h2 class="escena-blk">Nuevo título</h2>' },
    { k: "texto", n: "Párrafo", d: "Un bloque de texto", i: "¶", html: '<p class="escena-blk">Escribe aquí tu texto. Haz doble clic para editarlo.</p>' },
    { k: "boton", n: "Botón", d: "Lleva a WhatsApp u otra página", i: "▭", html: '<a class="escena-blk escena-blk-btn is-gold" href="' + WA + '">Escríbenos por WhatsApp</a>' },
    { k: "imagen", n: "Imagen", d: "Una foto de tu biblioteca", i: "▣", img: true, html: '<figure class="escena-blk escena-blk-img"><img src="/assets/img/og-escena.jpg" alt=""></figure>' },
    { k: "cita", n: "Cita", d: "Una frase destacada", i: "“", html: '<blockquote class="escena-blk escena-blk-quote">“Una frase que inspire a tus clientes.”</blockquote>' },
    { k: "espaciador", n: "Espacio", d: "Aire entre bloques", i: "↕", html: '<div class="escena-blk escena-blk-spacer"></div>' },
    { k: "separador", n: "Línea", d: "Una línea divisoria", i: "—", html: '<hr class="escena-blk escena-blk-hr">' },
    { k: "seccion", n: "Sección", d: "Título, texto y botón", i: "▤", section: true, html: '<section class="escena-blk escena-blk-section"><div class="escena-inner"><h2>Nueva sección</h2><p>Cuenta algo sobre tu tienda, una promoción o un servicio.</p><a class="escena-blk-btn is-gold" href="/tienda">Ver la tienda</a></div></section>' },
    { k: "seccion-img", n: "Texto + imagen", d: "Dos columnas", i: "◧", section: true, html: '<section class="escena-blk escena-blk-section"><div class="escena-inner escena-blk-cols"><div><h2>Título de la sección</h2><p>Describe tu producto o servicio. En el celular la imagen pasa abajo del texto.</p><a class="escena-blk-btn" href="' + WA + '">Pedir por WhatsApp</a></div><img src="/assets/img/og-escena.jpg" alt=""></div></section>' },
    { k: "banner", n: "Banner oscuro", d: "Llamado a la acción", i: "■", section: true, html: '<section class="escena-blk escena-blk-section" style="background:#0A0A0A;color:#fff;text-align:center"><div class="escena-inner"><h2>¿Listo para rodar?</h2><p style="margin-left:auto;margin-right:auto;color:rgba(255,255,255,.7)">Escríbenos y te asesoramos con tu próxima parte.</p><a class="escena-blk-btn is-gold" href="' + WA + '">Hablar por WhatsApp</a></div></section>' }
  ];
  function openAddBlock(atEnd) {
    if (!S.R) return;
    var canInside = S.sel && !S.R.isLeafText(S.sel) && !/^(IMG|VIDEO|HR|INPUT|BR)$/.test(S.sel.tagName) && !S.R.isDynamic(S.sel);
    var where = atEnd || !S.sel ? "end" : "after";
    var m = modal("Agregar bloque",
      (S.sel && !atEnd ? '<div class="se-seg" style="margin-bottom:1rem" id="seWhere"><button data-where="after" class="is-on">Después de «' + esc(S.R.labelOf(S.sel)) + "»</button>" +
        (canInside ? '<button data-where="inside">Dentro, al final</button>' : "") + '<button data-where="end">Al final de la página</button></div>' : "") +
      '<div class="se-blocks">' + BLOCKS.map(function (b) {
        return '<button class="se-block" data-block="' + b.k + '"><i>' + b.i + "</i><b>" + esc(b.n) + "</b><span>" + esc(b.d) + "</span></button>";
      }).join("") + "</div>");
    m.addEventListener("click", function (e) {
      var w = e.target.closest("[data-where]");
      if (w) { where = w.getAttribute("data-where"); Array.prototype.forEach.call(m.querySelectorAll("[data-where]"), function (x) { x.classList.toggle("is-on", x === w); }); return; }
      var b = e.target.closest("[data-block]");
      if (b) { closeModal(); insertBlock(b.getAttribute("data-block"), where); }
    });
  }
  function insertBlock(kind, where) {
    var def = BLOCKS.filter(function (b) { return b.k === kind; })[0];
    var ref = S.sel, pos = "after";
    if (where === "end" || !ref) { ref = lastSection(); pos = "after"; }
    else if (where === "inside") pos = "append";
    if (!ref) { toast("No encontré dónde agregarlo"); return; }
    var refId = S.R.idOf(ref), g = S.R.isGlobalId(refId) && where !== "end";
    var key = g ? "_global" : (S.page.tpl && S.scope === "tpl" ? S.page.tpl : S.page.key);
    if (where === "end" && S.R.isGlobalId(refId)) key = S.page.tpl && S.scope === "tpl" ? S.page.tpl : S.page.key;
    var id = (g ? "g:" : "") + "blk-" + rid();
    scopeObj(key).ops.push({ op: "insert", id: id, ref: refId, pos: pos, html: def.html });
    commit("Agregar " + def.n.toLowerCase());
    var n = S.R.elById(id);
    if (n) {
      select(n);
      n.scrollIntoView({ block: "center", behavior: "smooth" });
      if (def.img) { var img = n.tagName === "IMG" ? n : n.querySelector("img"); if (img) { select(img); pickImageFor(img); } }
      else toast("Bloque agregado. Doble clic en sus textos para editarlos.");
    }
  }

  function imagePaths() {
    return (S.tree || []).filter(function (n) {
      return n.type === "blob" && n.path.indexOf("assets/img/") === 0 && /\.(jpe?g|png|webp|gif|svg|avif)$/i.test(n.path) && n.path.indexOf("/favicon") < 0;
    }).map(function (n) { return n.path; });
  }
  function openLibrary(onPick) {
    var tab = "overrides", q = "", limit = 120;
    var m = modal(onPick ? "Elegir imagen" : "Biblioteca de imágenes",
      '<div class="se-lib-tools"><div class="se-seg" id="seLibTabs" style="flex:1;min-width:260px"><button data-lt="overrides" class="is-on">Subidas</button><button data-lt="products">Productos</button>' +
        '<button data-lt="team">Team</button><button data-lt="other">Otras</button></div>' +
        '<input class="se-in" id="seLibQ" placeholder="Buscar por nombre…">' +
        '<label class="se-btn is-primary" style="cursor:pointer">' + ic("upload") + 'Subir<input type="file" id="seLibUp" accept="image/*" multiple hidden></label></div>' +
        '<div id="seLibGrid"><div class="se-empty"><div class="se-spin" style="margin:0 auto .6rem"></div>Cargando imágenes…</div></div>');
    function draw() {
      var grid = m.querySelector("#seLibGrid");
      if (!S.tree) return;
      var all = imagePaths().filter(function (p) {
        if (tab === "overrides") return p.indexOf("assets/img/overrides/") === 0;
        if (tab === "products") return p.indexOf("assets/img/products/") === 0;
        if (tab === "team") return p.indexOf("assets/img/team/") === 0;
        return !/^assets\/img\/(overrides|products|team)\//.test(p);
      });
      if (tab === "overrides") all.reverse();
      if (q) all = all.filter(function (p) { return p.toLowerCase().indexOf(q) > -1; });
      if (!all.length) { grid.innerHTML = '<div class="se-empty">' + (tab === "overrides" ? "Todavía no has subido imágenes. Usa «Subir»." : "No hay imágenes que coincidan.") + "</div>"; return; }
      grid.innerHTML = '<div class="se-lib-grid">' + all.slice(0, limit).map(function (p) {
        var src = resolveUpload("/" + p) || "/" + p;
        return '<button class="se-lib-item" data-path="/' + esc(p) + '" title="' + esc(p) + '"><div style="background-image:url(&quot;' + esc(src) + '&quot;)"></div><span>' +
          esc(p.split("/").pop()) + "</span></button>";
      }).join("") + "</div>" + (all.length > limit ? '<button class="se-btn" id="seLibMore" style="width:100%;margin-top:.8rem">Mostrar más (' + (all.length - limit) + ")</button>" : "");
    }
    function markTabs() { Array.prototype.forEach.call(m.querySelectorAll("[data-lt]"), function (b) { b.classList.toggle("is-on", b.getAttribute("data-lt") === tab); }); }
    loadTree().then(function () {
      // Nothing uploaded yet: open on the product photos instead of an empty tab.
      if (!imagePaths().some(function (p) { return p.indexOf("assets/img/overrides/") === 0; })) { tab = "products"; markTabs(); }
      draw();
    }).catch(function (e) { m.querySelector("#seLibGrid").innerHTML = '<div class="se-empty">No se pudo cargar la biblioteca: ' + esc(e.message) + "</div>"; });
    m.querySelector("#seLibQ").addEventListener("input", debounce(function (e) { q = e.target.value.trim().toLowerCase(); limit = 120; draw(); }, 150));
    m.querySelector("#seLibUp").addEventListener("change", function (e) {
      var files = Array.prototype.slice.call(e.target.files || []);
      if (!files.length) return;
      var grid = m.querySelector("#seLibGrid");
      grid.innerHTML = '<div class="se-empty"><div class="se-spin" style="margin:0 auto .6rem"></div>Subiendo ' + files.length + " imagen(es)…</div>";
      var last = null;
      files.reduce(function (p, f) { return p.then(function () { return uploadOne(f).then(function (path) { last = path; }); }); }, Promise.resolve())
        .then(function () {
          tab = "overrides"; Array.prototype.forEach.call(m.querySelectorAll("[data-lt]"), function (b) { b.classList.toggle("is-on", b.getAttribute("data-lt") === tab); });
          if (onPick && files.length === 1 && last) { closeModal(); onPick(last); toast("Imagen subida y aplicada"); return; }
          draw(); toast("Listo: " + files.length + " imagen(es) subida(s)");
        })
        .catch(function (err) { toast("No se pudo subir: " + err.message, 4000); draw(); });
    });
    m.addEventListener("click", function (e) {
      var t = e.target.closest("[data-lt]");
      if (t) { tab = t.getAttribute("data-lt"); limit = 120; Array.prototype.forEach.call(m.querySelectorAll("[data-lt]"), function (b) { b.classList.toggle("is-on", b === t); }); draw(); return; }
      if (e.target.closest("#seLibMore")) { limit += 240; draw(); return; }
      var it = e.target.closest("[data-path]");
      if (it && onPick) { closeModal(); onPick(it.getAttribute("data-path")); }
    });
  }
  function readAsDataURL(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = function () { rej(new Error("No se pudo leer el archivo")); };
      r.readAsDataURL(file);
    });
  }
  function compress(file) {
    return readAsDataURL(file).then(function (dataUrl) {
      if (/^image\/(svg\+xml|gif)$/.test(file.type)) return { dataUrl: dataUrl, b64: dataUrl.split(",")[1], ext: file.type === "image/gif" ? ".gif" : ".svg" };
      return new Promise(function (res, rej) {
        var img = new Image();
        img.onload = function () {
          var max = 2000, sc = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
          var ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, c.width, c.height);
          var png = false;
          if (file.type === "image/png" || file.type === "image/webp") {
            try {
              var px = ctx.getImageData(0, 0, c.width, c.height).data;
              for (var i = 3; i < px.length; i += 4 * 16) if (px[i] < 250) { png = true; break; }
            } catch (e) {}
          }
          var out = c.toDataURL(png ? "image/png" : "image/jpeg", 0.86);
          res({ dataUrl: out, b64: out.split(",")[1], ext: png ? ".png" : ".jpg" });
        };
        img.onerror = function () { rej(new Error("El archivo no es una imagen válida")); };
        img.src = dataUrl;
      });
    });
  }
  function uploadOne(file) {
    if (file.size > 25 * 1024 * 1024) return Promise.reject(new Error(file.name + " pesa más de 25 MB"));
    return compress(file).then(function (out) {
      var name = slugify(file.name.replace(/\.[^.]+$/, "")) || "imagen";
      var path = "assets/img/overrides/" + name + "-" + Date.now().toString(36) + out.ext;
      return S.api.gh.put(path, out.b64, "Editor visual: subir imagen " + name, null, true).then(function () {
        S.uploads["/" + path] = out.dataUrl;
        if (S.tree) S.tree.push({ path: path, type: "blob" });
        return "/" + path;
      });
    });
  }

  function openHistory() {
    var m = modal("Historial de versiones", '<div class="se-empty"><div class="se-spin" style="margin:0 auto .6rem"></div>Cargando…</div>', null, true);
    S.api.gh.fetch("/commits?path=" + encodeURIComponent(DATA_PATH) + "&sha=" + encodeURIComponent(S.api.branch || "main") + "&per_page=40")
      .then(function (r) { if (!r.ok) throw new Error("GitHub " + r.status); return r.json(); })
      .then(function (list) {
        var body = m.querySelector(".se-dialog-body");
        if (!list.length) { body.innerHTML = '<div class="se-empty">Aún no hay versiones publicadas.</div>'; return; }
        body.innerHTML = '<div class="se-note">Cada vez que alguien publica queda una versión. Restaurar una la carga como borrador: revísala y publícala para que quede en vivo.</div>' +
          list.map(function (c, i) {
            var msg = c.commit.message.split("\n")[0], who = (/^\[([^\]]+)\]\s*/.exec(msg) || [])[1] || (c.commit.author && c.commit.author.name) || "";
            msg = msg.replace(/^\[[^\]]+\]\s*/, "");
            return '<div class="se-hist-item"><div><b>' + (i === 0 ? "Versión publicada actual" : esc(fmtDate(c.commit.author.date))) + "</b><small>" +
              (i === 0 ? esc(fmtDate(c.commit.author.date)) + " · " : "") + esc(who) + " · " + esc(msg) + "</small></div>" +
              (i === 0 ? "" : '<button class="se-btn is-sm" data-restore="' + esc(c.sha) + '">Restaurar</button>') + "</div>";
          }).join("");
      })
      .catch(function (e) { m.querySelector(".se-dialog-body").innerHTML = '<div class="se-empty">No se pudo cargar el historial: ' + esc(e.message) + "</div>"; });
    m.addEventListener("click", function (e) {
      var b = e.target.closest("[data-restore]");
      if (!b) return;
      b.disabled = true; b.textContent = "Cargando…";
      S.api.gh.fetch("/contents/" + DATA_PATH + "?ref=" + encodeURIComponent(b.getAttribute("data-restore")))
        .then(function (r) { if (!r.ok) throw new Error("GitHub " + r.status); return r.json(); })
        .then(function (j) {
          S.draft = parseData(b64d(j.content));
          closeModal(); commit("Restaurar versión"); refreshPanels(true);
          toast("Versión cargada como borrador. Publícala para dejarla en vivo.", 4000);
        })
        .catch(function (err) { b.disabled = false; b.textContent = "Restaurar"; toast("No se pudo restaurar: " + err.message); });
    });
  }

  function openNewPage() {
    var m = modal("Crear página nueva",
      '<div class="se-field"><label>Nombre de la página</label><input class="se-in" id="seNpTitle" placeholder="Ej: Eventos y rodadas"></div>' +
      '<div class="se-field"><label>Dirección</label><div class="se-len"><span class="se-in" style="flex:0 0 auto;width:auto;display:flex;align-items:center;background:#fafafb;border-right:0;border-radius:7px 0 0 7px;color:#6b6b76">escenabmx.com/</span>' +
        '<input class="se-in" id="seNpSlug" style="border-radius:0 7px 7px 0" placeholder="eventos"></div></div>' +
      '<div class="se-field"><label>Descripción para Google</label><textarea class="se-ta" id="seNpDesc" rows="2" placeholder="Una o dos frases sobre de qué trata la página."></textarea></div>' +
      '<label class="se-check"><input type="checkbox" id="seNpMenu" checked> Agregarla al menú principal</label><div class="se-note" id="seNpMsg"></div>',
      '<button class="se-btn" data-close>Cancelar</button><button class="se-btn is-primary" id="seNpGo">Crear página</button>', true);
    var title = m.querySelector("#seNpTitle"), slug = m.querySelector("#seNpSlug"), touched = false;
    title.addEventListener("input", function () { if (!touched) slug.value = slugify(title.value); });
    slug.addEventListener("input", function () { touched = true; slug.value = slugify(slug.value); });
    m.querySelector("#seNpGo").addEventListener("click", function () {
      var t = title.value.trim(), s = slugify(slug.value), d = m.querySelector("#seNpDesc").value.trim(), msg = m.querySelector("#seNpMsg"), btn = this;
      if (!t || !s) { msg.textContent = "Escribe un nombre y una dirección."; return; }
      if (PAGE_LABELS[s] || HIDDEN_PAGES[s] || /^(producto|categoria|marca|blog|assets|tools|team-|index|inicio|admin)/.test(s)) { msg.textContent = "Esa dirección está reservada. Elige otra."; return; }
      btn.disabled = true; msg.textContent = "Creando…";
      createPage(t, s, d, m.querySelector("#seNpMenu").checked, function (txt) { msg.textContent = txt; })
        .then(function () { closeModal(); })
        .catch(function (e) { btn.disabled = false; msg.textContent = "No se pudo crear: " + e.message; });
    });
  }
  function escHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function createPage(title, slug, desc, addMenu, progress) {
    var file = slug + ".html";
    return S.api.gh.get(file).then(function (f) {
      if (f && f.sha) throw new Error("ya existe una página con esa dirección");
      return S.api.gh.get(TEMPLATE_PATH);
    }).then(function (tpl) {
      if (!tpl || !tpl.text) throw new Error("falta la plantilla " + TEMPLATE_PATH);
      var html = tpl.text.split("{{TITLE}}").join(escHtml(title)).split("{{DESCRIPTION}}").join(escHtml(desc || title + " — ESCENABMX"))
        .split("{{SLUG}}").join(slug);
      progress("Guardando la página…");
      return S.api.gh.put(file, html, "Editor visual: nueva página " + slug, null, false);
    }).then(function () {
      progress("Agregándola al mapa del sitio…");
      return S.api.gh.putRetry("sitemap.xml", "Editor visual: sitemap " + slug, function (text) {
        if (!text || text.indexOf("/" + slug + "</loc>") > -1) return null;
        var today = new Date().toISOString().slice(0, 10);
        return text.replace("</urlset>", "  <url>\n    <loc>https://escenabmx.com/" + slug + "</loc>\n    <lastmod>" + today +
          "</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>\n</urlset>");
      }, false).catch(function () { return null; });
    }).then(function () {
      if (S.tree) S.tree.push({ path: file, type: "blob" });
      S.pages = (S.pages || defaultPages()).concat([{ key: slug, group: "Páginas", label: title }]);
      PAGE_LABELS[slug] = title;
      if (addMenu && S.doc) {
        var nav = S.doc.querySelector("header.site-header nav.nav-links");
        var navId = nav && S.R.idOf(nav);
        if (navId) {
          var promo = nav.querySelector(".nav-promo");
          var ref = promo && S.R.idOf(promo) ? S.R.idOf(promo) : navId;
          scopeObj("_global").ops.push({ op: "insert", id: "g:blk-" + rid(), ref: ref, pos: ref === navId ? "append" : "before",
            html: '<a href="/' + slug + '" data-nav="' + slug + '">' + escHtml(title) + "</a>" });
          commit("Agregar al menú");
        }
      }
      renderPageSelect();
      toast("Página creada. Estará disponible en ~1 minuto." + (addMenu ? " Publica para que aparezca en el menú." : ""), 5000);
      waitForPage(slug, 0);
    });
  }
  function waitForPage(slug, n) {
    showLoading("Publicando la página nueva en el servidor… (" + (n * 6) + " s)");
    fetch("/" + slug + "?t=" + Date.now(), { method: "HEAD", cache: "no-store" }).then(function (r) {
      if (r.ok) { loadPage(slug); return; }
      throw new Error("aún no");
    }).catch(function () {
      if (n > 40) { showLoading("La página se está publicando. Recarga el editor en un par de minutos.", false); return; }
      setTimeout(function () { waitForPage(slug, n + 1); }, 6000);
    });
  }

  /* ------------------------------------------------------------------ publish / preview */
  function fileOf(key) { return pageInfo(key).file; }
  function replaceMeta(html, attr, name, val) {
    var re = new RegExp('(<meta\\s+' + attr + '="' + name.replace(/[.:]/g, "\\$&") + '"\\s+content=")[^"]*(")', "i");
    return html.replace(re, function (m, a, b) { return a + escHtml(val) + b; });
  }
  function applySeo(html, title, desc) {
    if (title != null) {
      html = html.replace(/<title>[\s\S]*?<\/title>/i, function () { return "<title>" + escHtml(title) + "</title>"; });
      html = replaceMeta(html, "property", "og:title", title);
      html = replaceMeta(html, "name", "twitter:title", title);
    }
    if (desc != null) {
      html = replaceMeta(html, "name", "description", desc);
      html = replaceMeta(html, "property", "og:description", desc);
      html = replaceMeta(html, "name", "twitter:description", desc);
    }
    return html;
  }
  function describe(keys) {
    var names = keys.map(function (k) { return k === "_global" ? "cabecera/pie" : k === "_theme" ? "tema" : /^_tpl:/.test(k) ? "plantilla " + k.slice(5) : k; });
    return names.slice(0, 5).join(", ") + (names.length > 5 ? " y " + (names.length - 5) + " más" : "");
  }
  function publish() {
    finishEdit();
    var keys = changedKeys(), seoK = seoChangedKeys(), prodK = prodKeys();
    if (!keys.length && !seoK.length && !prodK.length) { toast("No hay cambios para publicar"); return; }
    S.publishing = true; updateTop();
    var merged = null, chain = Promise.resolve();
    if (keys.length) {
      chain = chain.then(function () {
        return S.api.gh.putRetry(DATA_PATH, "Editor visual: " + describe(keys), function (text) {
          var remote = parseData(text);
          keys.forEach(function (k) { if (S.draft[k] === undefined) delete remote[k]; else remote[k] = clone(S.draft[k]); });
          remote._v = 2;
          merged = remote;
          return serialize(remote);
        }, false);
      }).then(function () {
        S.base = clone(merged);
        var draft = clone(merged);
        dataKeys(S.draft).forEach(function (k) { if (keys.indexOf(k) < 0 && JSON.stringify(S.draft[k]) !== JSON.stringify(S.base[k])) draft[k] = S.draft[k]; });
        S.draft = draft;
      });
    }
    seoK.forEach(function (k) {
      chain = chain.then(function () {
        var v = S.seo[k];
        return S.api.gh.putRetry(fileOf(k), "Editor visual: SEO de " + k, function (text) {
          if (!text) throw new Error("no existe " + fileOf(k));
          return applySeo(text, v.title, v.desc);
        }, false).then(function () { S.seoCache[k] = { title: v.title, desc: v.desc }; delete S.seo[k]; });
      });
    });
    if (prodK.length) {
      var olds = {};
      chain = chain.then(function () {
        return S.api.gh.putRetry("assets/js/products-data.js", "Editor visual: fotos de " + prodK.length + " producto(s)", function (text) {
          var m = /window\.ESCENA_PRODUCTS\s*=\s*(\[[\s\S]*\])\s*;?\s*$/.exec(text || "");
          if (!m) throw new Error("no se pudo leer el catálogo");
          var arr = JSON.parse(m[1]);
          prodK.forEach(function (slug) {
            arr.forEach(function (p) {
              if (!p || p.slug !== slug) return;
              var parts = String(p.img || "").split(",");
              olds[slug] = parts[0];
              parts[0] = S.prod[slug].replace(/^\//, "");
              p.img = parts.join(",");
            });
          });
          return "window.ESCENA_PRODUCTS = " + JSON.stringify(arr, null, 1) + ";\n";
        }, false);
      });
      // Product pages are static HTML generated from the catalog: swap the old
      // photo path there too, so the product's own page matches.
      prodK.forEach(function (slug) {
        chain = chain.then(function () {
          var oldB = baseOf(olds[slug]), nu = S.prod[slug].replace(/^\//, "");
          if (!oldB) return null;
          return S.api.gh.putRetry("producto/" + slug + ".html", "Editor visual: foto de " + slug, function (text) {
            if (!text) return null;
            var re = new RegExp(oldB.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\?v=\\d+)?", "g");
            var out = text.replace(re, nu);
            return out === text ? null : out;
          }, false).catch(function () { return null; });
        });
      });
      chain = chain.then(function () {
        prodK.forEach(function (slug) { var rest = String(S.prodOrig[slug] || "").split(",").slice(1); S.prodOrig[slug] = [S.prod[slug].replace(/^\//, "")].concat(rest).join(","); });
        S.prod = {};
      });
    }
    chain.then(function () {
      S.publishing = false;
      resetHistory(); saveDraftNow(); render(); refreshPanels(true);
      var st = S.$.seStatus; st.textContent = "✓ Publicado — en vivo en ~1 minuto"; st.className = "se-status is-ok";
      toast("¡Publicado! El sitio se actualiza en aproximadamente 1 minuto.", 4000);
    }).catch(function (e) {
      S.publishing = false; updateTop();
      toast("No se pudo publicar: " + (e && e.message || "error"), 5000);
    });
  }
  function preview() {
    try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ savedAt: Date.now(), data: S.draft, seo: S.seo, seoCache: S.seoCache })); } catch (e) {}
    window.open((S.page ? S.page.url : "/inicio") + "?escena_preview=1", "_blank", "noopener");
  }

  /* ------------------------------------------------------------------ chrome bindings */
  function bindChrome() {
    var root = S.root;
    root.addEventListener("click", function (e) {
      // The inspector, left panel and modals handle their own buttons. Their
      // handlers often re-render, which detaches the clicked button before the
      // event reaches here, so a .closest() check would miss and run the action
      // a second time. composedPath() is fixed at dispatch, so it can't miss.
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(S.$.seInsp) > -1 || path.indexOf(S.$.seLeft) > -1 || path.some(function (n) { return n.classList && n.classList.contains("se-modal"); })) return;
      var b = e.target.closest("[data-act]");
      if (b) { e.preventDefault(); act(b.getAttribute("data-act"), b.getAttribute("data-arg")); return; }
      var d = e.target.closest("[data-dev]");
      if (d) { setDevice(d.getAttribute("data-dev")); return; }
      var lt = e.target.closest("[data-ltab]");
      if (lt) { S.leftTab = lt.getAttribute("data-ltab"); renderLeftTabs(); renderLeft(); }
    });
    S.$.sePage.addEventListener("change", function () { loadPage(S.$.sePage.value); });
    S.$.seScope.addEventListener("change", function () { S.scope = S.$.seScope.value; S.pageVal = (S.scope === "tpl" ? "tpl:" : "") + S.page.key; renderPageSelect(); renderInspector(); toast(S.scope === "tpl" ? "Los cambios se aplicarán a todas las páginas de este tipo" : "Los cambios se aplicarán solo a esta página"); });
    S.$.seInsp.addEventListener("input", onInspInput);
    S.$.seInsp.addEventListener("change", onInspChange);
    S.$.seInsp.addEventListener("click", onInspClick);
    S.$.seInsp.addEventListener("toggle", function (e) {
      var g = e.target && e.target.getAttribute && e.target.getAttribute("data-group");
      if (g) { S.groupOpen = S.groupOpen || {}; S.groupOpen[g] = e.target.open; }
    }, true);
    S.$.seLeft.addEventListener("click", onLeftClick);
    S.$.seLeft.addEventListener("input", onLeftInput);
    // Color pickers fire "input" continuously while dragging; only rebuild the
    // panel (to show the "Quitar" link etc.) once the picker is closed.
    S.$.seLeft.addEventListener("change", function (e) {
      if (e.target.hasAttribute("data-tvar")) setTimeout(function () { if (S.leftTab === "theme") renderLeft(); }, 300);
    });
    S.$.seSel.addEventListener("pointerdown", onSelDown);
    S.$.seSel.addEventListener("pointermove", onSelMove);
    S.$.seSel.addEventListener("pointerup", onSelUp);
    S.$.seSel.addEventListener("pointercancel", function (e) {
      var d = S.drag; S.drag = null;
      if (d) { var el = S.R && S.R.elById(d.id); if (el) ["translate", "width", "height"].forEach(function (p) { el.style.removeProperty(p); }); }
    });
    S.$.seQtb.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    S.$.seQtb.addEventListener("click", function (e) { var b = e.target.closest("[data-act]"); if (b) { e.stopPropagation(); act(b.getAttribute("data-act")); } });
    S.$.seRte.addEventListener("pointerdown", function (e) { e.preventDefault(); S.rteHold = true; });
    S.$.seRte.addEventListener("click", function (e) { onRte(e); setTimeout(function () { S.rteHold = false; }, 200); });
    S.$.seCanvas.addEventListener("click", function (e) { if (e.target === S.$.seCanvas) deselect(); });
    window.addEventListener("resize", debounce(function () { if (S.open) layout(); }, 80));
    document.addEventListener("keydown", function (e) { if (S.open && !e.target.closest(".se-modal")) onKey(e); });
  }
  function setDevice(d) {
    if (!DEVW[d] || d === S.device) return;
    S.device = d;
    layout(); updateTop(); renderInspector();
  }

  /* ------------------------------------------------------------------ open / close */
  function showRestoreBanner(saved) {
    var b = S.$.seBanner;
    b.hidden = false;
    b.innerHTML = "<span>Tienes cambios sin publicar del " + esc(fmtDate(saved.savedAt)) + ".</span><span class=\"se-spacer\"></span>" +
      '<button class="se-btn is-sm is-primary" data-b="restore">Recuperarlos</button><button class="se-btn is-sm" data-b="discard">Descartar</button>';
    b.onclick = function (e) {
      var x = e.target.closest("[data-b]");
      if (!x) return;
      if (x.getAttribute("data-b") === "restore") {
        S.draft = saved.data || {}; S.seo = saved.seo || {}; S.prod = saved.prod || {};
        if (saved.seoCache) Object.keys(saved.seoCache).forEach(function (k) { if (!S.seoCache[k]) S.seoCache[k] = saved.seoCache[k]; });
        resetHistory(); render(); refreshPanels(true);
        toast("Cambios recuperados");
      } else { try { localStorage.removeItem(AUTOSAVE_KEY); } catch (err) {} }
      b.hidden = true;
      requestAnimationFrame(layout);
    };
  }
  function init() {
    S.inited = true;
    S.device = window.innerWidth < 700 ? "m" : "d";
    showLoading("Cargando cambios publicados…");
    S.api.gh.get(DATA_PATH).then(function (f) {
      S.base = parseData(f && f.text);
      S.draft = clone(S.base);
      resetHistory();
      var saved = readAutosave();
      if (saved && saved.data && (JSON.stringify(saved.data) !== JSON.stringify(S.base) || (saved.seo && Object.keys(saved.seo).length) || (saved.prod && Object.keys(saved.prod).length))) showRestoreBanner(saved);
      loadPage("inicio");
      loadTree().then(function (tree) { S.pages = buildPagesFromTree(tree); renderPageSelect(); }).catch(function () {});
    }).catch(function (e) {
      S.inited = false;
      showLoading("No se pudo conectar con GitHub: " + (e && e.message || "") + ". Revisa tu sesión e intenta de nuevo.", false);
    });
  }
  function open(api) {
    S.api = api;
    if (!S.root) build();
    S.root.hidden = false;
    S.open = true;
    document.documentElement.style.overflow = "hidden";
    if (!S.inited) init(); else { layout(); updateTop(); }
    cancelAnimationFrame(S.raf);
    S.raf = requestAnimationFrame(tick);
    requestAnimationFrame(layout);
  }
  function close() {
    finishEdit();
    saveDraftNow();
    S.open = false;
    cancelAnimationFrame(S.raf);
    if (S.root) S.root.hidden = true;
    document.documentElement.style.overflow = "";
    if (isDirty()) S.api.toast && S.api.toast("Tus cambios quedan guardados como borrador. Publícalos desde el Editor visual.");
    if (S.api && S.api.onExit) S.api.onExit();
  }

  window.SiteEditor = {
    open: open,
    close: close,
    isOpen: function () { return S.open; },
    isDirty: function () { return S.inited && isDirty(); },
    _state: S
  };
})();
