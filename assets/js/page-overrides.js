/* ============================================================================
 * ESCENA page-overrides runtime (v2) — the public half of admin.html's
 * "Editor visual". It applies the edits saved in page-overrides-data.js
 * (window.ESCENA_PAGE_OVERRIDES) on top of the committed HTML, on every page
 * that includes this one script. The HTML files themselves are never
 * rewritten, so an edit can always be undone and a bad edit can't corrupt a
 * page's markup.
 *
 * Include it once, as a plain (not async/defer) script near the end of
 * <body>. It loads the data file itself (document.write, minute cache-bust,
 * same trick the rest of the site uses) and then boots.
 *
 * ---------------------------------------------------------------------------
 * Element IDs. Nothing needs to be tagged by hand: on boot, before any edit is
 * applied, every element gets a stable ID from its position in the original
 * markup, anchored at the nearest ancestor that has an id="" (or an explicit
 * data-edit-id), e.g. "#catsGrid>a1>div0>h3". IDs are computed on the pristine
 * DOM and never recomputed after moves/inserts, so edits keep pointing at the
 * same element. Elements inside the shared header / footer / brand strip /
 * trust strip get a "g:" prefix and their edits are stored once, under
 * "_global", applying on every page.
 *
 * Content that page scripts render at runtime (product grids, rails, the
 * brand strip, the cart drawer) is excluded: it's managed from Inventario,
 * and its markup isn't stable enough to pin an edit to.
 *
 * ---------------------------------------------------------------------------
 * Data shape (window.ESCENA_PAGE_OVERRIDES):
 *   { _v: 2,
 *     _theme:  { vars: {"--ink": "#0A0A0A", ...}, css: "..." },
 *     _global: { el: {id: entry}, ops: [op, ...] },        // every page
 *     "_tpl:producto": { el, ops, css },                    // every product page
 *     "inicio": { el, ops, css }, "tienda": {...}, ... }    // one page each
 *   entry = { html, href, target, src, alt, poster, show,
 *             style: { d: {prop: value}, t: {...}, m: {...} },  // desktop/tablet/mobile
 *             hide:  { d: true, t: false, m: true } }
 *   op    = { op: "insert", id, ref, pos: "before"|"after"|"prepend"|"append", html }
 *         | { op: "move",   id, ref, pos }
 * Desktop styles apply at every width and tablet/mobile override them
 * (cascading, like Elementor); "hide" is per exact device range.
 * ============================================================================ */
(function (global) {
  "use strict";
  if (global.EscenaOverrides && global.EscenaOverrides.version >= 2) return;

  var doc = global.document;
  var script = doc.currentScript;
  var BP = { t: 1024, m: 640 };
  var GLOBAL_ROOTS = [
    ["site-header", "header.site-header"],
    ["brand-strip", ".brand-strip"],
    ["trust-strip", ".trust-strip"],
    ["site-footer", "footer.site-footer"]
  ];
  // Subtrees rendered by page scripts (or otherwise not stable markup): the
  // container itself is still selectable (restyle / hide / move it), its
  // children are not.
  var DYNAMIC = "[data-rail],#grid,#videoGrid,#brandStripTrack,.brand-strip-track,#headerSearchPanel," +
    "#cartDrawer,.cart-drawer,.cart-overlay,.cart-toast,#cookieBanner,.cookie-banner,.toast,.pdp-gallery-thumbs,svg";
  var SKIP_TAGS = { script: 1, style: 1, noscript: 1, template: 1, link: 1, meta: 1, br: 1, wbr: 1, source: 1, track: 1 };
  var INLINE_TAGS = { b: 1, strong: 1, i: 1, em: 1, u: 1, s: 1, span: 1, br: 1, a: 1, small: 1, sup: 1, sub: 1, mark: 1, code: 1, wbr: 1 };
  var TEXT_TAGS = { h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, p: 1, li: 1, a: 1, span: 1, button: 1, label: 1, blockquote: 1,
    figcaption: 1, small: 1, strong: 1, em: 1, b: 1, dt: 1, dd: 1, td: 1, th: 1, caption: 1, cite: 1, q: 1, legend: 1, summary: 1 };
  var LABELS = { h1: "Título principal", h2: "Título", h3: "Subtítulo", h4: "Subtítulo", h5: "Subtítulo", h6: "Subtítulo",
    p: "Párrafo", a: "Enlace", img: "Imagen", video: "Video", section: "Sección", li: "Elemento de lista", ul: "Lista",
    ol: "Lista", div: "Bloque", span: "Texto", button: "Botón", figure: "Figura", header: "Cabecera", footer: "Pie de página",
    nav: "Menú", form: "Formulario", blockquote: "Cita", article: "Tarjeta", aside: "Bloque lateral", picture: "Imagen",
    svg: "Ícono", label: "Etiqueta", input: "Campo", iframe: "Mapa / embebido", table: "Tabla", main: "Contenido", small: "Texto pequeño",
    strong: "Texto destacado", hr: "Separador", dl: "Lista", dt: "Término", dd: "Descripción", figcaption: "Pie de foto" };

  var urlResolver = null;
  var idOfEl = new WeakMap();
  var elOfId = Object.create(null);
  var touched = [];        // [{el, orig}] content snapshots to revert
  var origByEl = new WeakMap();
  var inserted = [];       // nodes created by insert ops
  var moved = [];          // [{el, anchor}] in apply order
  var marked = [];         // elements given data-eid for CSS
  var styleEl = null;
  var state = { orphans: [], booted: false };

  /* ---------------- page / scope keys ---------------- */
  function pageKeyFromPath(pathname) {
    var p = decodeURIComponent(pathname || "").replace(/^\/+|\/+$/g, "").replace(/\.html$/i, "");
    if (!p || p === "index" || p === "inicio") return "inicio";
    return p;
  }
  var bodyKey = doc.body && doc.body.getAttribute("data-page");
  var pageKey = bodyKey || pageKeyFromPath(global.location.pathname);
  var dir = pageKey.indexOf("/") > -1 ? pageKey.split("/")[0] : "";
  var tplKey = (dir === "producto" || dir === "categoria" || dir === "marca" || dir === "blog") ? "_tpl:" + dir : null;
  var params = new URLSearchParams(global.location.search);
  var editorMode = params.get("escena_editor") === "1";
  var previewMode = params.get("escena_preview") === "1";

  /* ---------------- IDs ---------------- */
  function globalRootName(el) {
    for (var i = 0; i < GLOBAL_ROOTS.length; i++) {
      try { if (el.matches(GLOBAL_ROOTS[i][1])) return GLOBAL_ROOTS[i][0]; } catch (e) {}
    }
    return null;
  }
  function isDynamic(el) { try { return el.matches(DYNAMIC); } catch (e) { return false; } }

  function assign(root, ctx, used) {
    var counts = Object.create(null);
    var kids = root.children;
    for (var i = 0; i < kids.length; i++) {
      var child = kids[i];
      var tag = child.tagName.toLowerCase();
      var idx = counts[tag] = counts[tag] === undefined ? 0 : counts[tag] + 1;
      if (SKIP_TAGS[tag]) continue;
      if (child.getAttribute("data-escena-ui") !== null) continue;
      var explicit = child.getAttribute("data-edit-id");
      var gname = ctx.scope === "p" ? globalRootName(child) : null;
      var pre = ctx.scope === "g" ? "g:" : "";
      var id, next;
      if (explicit) {
        id = explicit.indexOf("g:") === 0 ? explicit : pre + explicit;
        next = { anchor: id, path: "", scope: ctx.scope };
      } else if (gname) {
        id = "g:" + gname;
        next = { anchor: id, path: "", scope: "g" };
      } else if (child.id) {
        id = pre + "#" + child.id;
        next = { anchor: id, path: "", scope: ctx.scope };
      } else {
        var path = (ctx.path ? ctx.path + ">" : "") + tag + idx;
        id = ctx.anchor + ">" + path;
        next = { anchor: ctx.anchor, path: path, scope: ctx.scope };
      }
      if (used[id]) { var n = 2; while (used[id + "~" + n]) n++; id = id + "~" + n; next.anchor = next.path ? next.anchor : id; }
      used[id] = 1;
      idOfEl.set(child, id);
      elOfId[id] = child;
      if (!isDynamic(child)) assign(child, next, used);
    }
  }
  var usedIds = Object.create(null);
  function assignAll() {
    usedIds = Object.create(null);
    elOfId = Object.create(null);
    assign(doc.body, { anchor: "b", path: "", scope: "p" }, usedIds);
  }
  function assignInserted(node, scope) {
    var id = node.getAttribute("data-edit-id");
    var full = scope === "g" && id.indexOf("g:") !== 0 ? "g:" + id : id;
    idOfEl.set(node, full);
    elOfId[full] = node;
    usedIds[full] = 1;
    assign(node, { anchor: full, path: "", scope: scope }, usedIds);
  }
  function idOf(el) { return el ? idOfEl.get(el) || null : null; }
  function elById(id) { var el = elOfId[id]; return el && el.isConnected ? el : null; }
  function isGlobalId(id) { return !!id && id.indexOf("g:") === 0; }

  /* ---------------- helpers ---------------- */
  function isLeafText(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName.toLowerCase();
    var all = el.getElementsByTagName("*");
    for (var i = 0; i < all.length; i++) if (!INLINE_TAGS[all[i].tagName.toLowerCase()]) return false;
    if (TEXT_TAGS[tag]) return true;
    return tag === "div" && /\S/.test(el.textContent || "");
  }
  function labelOf(el) {
    if (!el) return "";
    var tag = el.tagName.toLowerCase();
    if (tag === "a" && /\bbtn\b|button|cta/i.test(el.className || "")) return "Botón";
    if (tag === "div" || tag === "a") {
      var bg = getImageInfo(el);
      if (bg && bg.kind === "bg") return tag === "a" ? "Tarjeta con foto" : "Bloque con foto";
    }
    return LABELS[tag] || tag.toUpperCase();
  }
  function firstUrl(css) {
    var m = /url\(\s*(['"]?)(.*?)\1\s*\)/.exec(css || "");
    return m ? m[2] : null;
  }
  function getImageInfo(el) {
    if (!el || el.nodeType !== 1) return null;
    var tag = el.tagName;
    if (tag === "IMG") return { kind: "img", url: el.getAttribute("src") || "" };
    if (tag === "VIDEO") return { kind: "poster", url: el.getAttribute("poster") || "" };
    var inline = firstUrl(el.style && el.style.backgroundImage);
    if (inline) return { kind: "bg", url: inline };
    var cs = global.getComputedStyle ? global.getComputedStyle(el) : null;
    var u = cs && cs.backgroundImage && cs.backgroundImage !== "none" ? firstUrl(cs.backgroundImage) : null;
    return u ? { kind: "bg", url: u } : null;
  }
  function resolve(u) { return urlResolver && u ? (urlResolver(u) || u) : u; }

  var BAD_TAGS = { script: 1, iframe: 1, object: 1, embed: 1, link: 1, meta: 1, base: 1, frame: 1, frameset: 1, applet: 1 };
  var URL_ATTRS = { href: 1, src: 1, action: 1, formaction: 1, "xlink:href": 1, poster: 1, background: 1 };
  function safeUrl(v) {
    var s = String(v || "").replace(/[\u0000-\u0020]/g, "").toLowerCase();
    if (/^(javascript|vbscript):/.test(s)) return false;
    if (/^data:/.test(s) && !/^data:image\//.test(s)) return false;
    return true;
  }
  function sanitize(html) {
    var t = doc.createElement("template");
    t.innerHTML = String(html == null ? "" : html);
    var all = t.content.querySelectorAll("*");
    for (var i = all.length - 1; i >= 0; i--) {
      var n = all[i];
      if (BAD_TAGS[n.tagName.toLowerCase()]) { n.parentNode.removeChild(n); continue; }
      for (var j = n.attributes.length - 1; j >= 0; j--) {
        var a = n.attributes[j], name = a.name.toLowerCase();
        if (name.indexOf("on") === 0 || name === "contenteditable" || name === "data-eid" ||
            ((URL_ATTRS[name] || name === "srcset") && !safeUrl(a.value))) n.removeAttribute(a.name);
      }
    }
    return t.innerHTML;
  }
  function cssValue(v) { return String(v == null ? "" : v).replace(/[;{}<>]/g, "").replace(/!important/gi, "").trim(); }
  function cssUrl(u) { return 'url("' + String(resolve(u)).replace(/["\\\n\r]/g, "") + '")'; }
  function cssEsc(s) { return global.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"); }
  function deviceStyle(st, key) { return st && st[key] && typeof st[key] === "object" ? st[key] : null; }

  /* ---------------- normalize data ---------------- */
  function normScope(v) {
    if (!v || typeof v !== "object") return { el: {}, ops: [] };
    if (v.el || v.ops || v.css) return { el: v.el || {}, ops: Array.isArray(v.ops) ? v.ops : [], css: v.css || "" };
    // v1 shape: {id: {html, image, style:{flat}, hidden}}
    var el = {};
    Object.keys(v).forEach(function (id) {
      var e = v[id] || {}, n = {};
      if (typeof e.html === "string") n.html = e.html;
      if (e.image) n.src = n.poster = e.image, n.bgImage = e.image;
      if (e.style) {
        var d = {};
        Object.keys(e.style).forEach(function (k) {
          var kebab = k.replace(/[A-Z]/g, function (m) { return "-" + m.toLowerCase(); });
          if (kebab === "transform") { var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(e.style[k]); if (m) d.translate = m[1] + "px " + m[2] + "px"; }
          else d[kebab] = e.style[k];
        });
        n.style = { d: d };
      }
      if (e.hidden) n.hide = { d: true, t: true, m: true };
      el[id] = n;
    });
    return { el: el, ops: [] };
  }
  function scopesOf(data) {
    data = data || {};
    var out = [{ key: "_global", s: normScope(data._global) }];
    if (tplKey) out.push({ key: tplKey, s: normScope(data[tplKey]) });
    out.push({ key: pageKey, s: normScope(data[pageKey]) });
    return out;
  }

  /* ---------------- revert ---------------- */
  function remember(el, kind, name) {
    var o = origByEl.get(el);
    if (!o) { o = { attrs: {} }; origByEl.set(el, o); touched.push(el); }
    if (kind === "html" && !("html" in o)) o.html = el.innerHTML;
    if (kind === "attr" && !(name in o.attrs)) o.attrs[name] = el.getAttribute(name);
  }
  function setAttr(el, name, value) {
    remember(el, "attr", name);
    if (value === null) el.removeAttribute(name); else el.setAttribute(name, value);
  }
  function revertAll() {
    for (var i = inserted.length - 1; i >= 0; i--) {
      var n = inserted[i];
      if (n.parentNode) n.parentNode.removeChild(n);
    }
    inserted = [];
    for (var j = moved.length - 1; j >= 0; j--) {
      var m = moved[j];
      if (m.anchor.parentNode) { m.anchor.parentNode.insertBefore(m.el, m.anchor); m.anchor.parentNode.removeChild(m.anchor); }
    }
    moved = [];
    touched.forEach(function (el) {
      var o = origByEl.get(el);
      if (!o) return;
      if ("html" in o) el.innerHTML = o.html;
      Object.keys(o.attrs).forEach(function (a) {
        if (o.attrs[a] === null) el.removeAttribute(a); else el.setAttribute(a, o.attrs[a]);
      });
      origByEl.delete(el);
    });
    touched = [];
    marked.forEach(function (el) { el.removeAttribute("data-eid"); });
    marked = [];
    // Inserted blocks' ids point at detached nodes now; drop them (from
    // usedIds too, or re-inserting the same block would dedupe its
    // children to "...~2" and orphan their saved styles).
    Object.keys(elOfId).forEach(function (id) {
      if (!elOfId[id].isConnected) { delete elOfId[id]; delete usedIds[id]; }
    });
  }

  /* ---------------- apply ---------------- */
  function scopeOfRef(ref) {
    return ref && (ref.closest && ref.closest(GLOBAL_ROOTS.map(function (g) { return g[1]; }).join(","))) ? "g" : "p";
  }
  function applyOp(op) {
    var ref = elById(op.ref);
    if (!ref) { state.orphans.push(op.op + ":" + op.id); return; }
    var node;
    if (op.op === "insert") {
      var t = doc.createElement("template");
      t.innerHTML = sanitize(op.html);
      node = t.content.firstElementChild;
      if (!node) return;
      node.setAttribute("data-edit-id", op.id.replace(/^g:/, ""));
      inserted.push(node);
    } else if (op.op === "move") {
      node = elById(op.id);
      if (!node || node === ref || node.contains(ref)) { state.orphans.push("move:" + op.id); return; }
      var anchor = doc.createComment("escena-move");
      node.parentNode.insertBefore(anchor, node);
      moved.push({ el: node, anchor: anchor });
    } else return;
    var pos = op.pos || "after";
    if (pos === "before") ref.parentNode.insertBefore(node, ref);
    else if (pos === "after") ref.parentNode.insertBefore(node, ref.nextSibling);
    else if (pos === "prepend") ref.insertBefore(node, ref.firstChild);
    else ref.appendChild(node);
    if (op.op === "insert") assignInserted(node, scopeOfRef(node));
  }
  function mark(el, id) {
    if (el.getAttribute("data-eid") !== id) { el.setAttribute("data-eid", id); marked.push(el); }
  }
  function applyContent(el, e) {
    if (typeof e.html === "string" && isLeafText(el)) { remember(el, "html"); el.innerHTML = sanitize(e.html); }
    if (e.href != null && el.tagName === "A" && safeUrl(e.href)) setAttr(el, "href", e.href);
    if (e.target != null && el.tagName === "A") {
      setAttr(el, "target", e.target || null);
      if (e.target === "_blank") setAttr(el, "rel", "noopener");
    }
    if (e.src && el.tagName === "IMG" && safeUrl(e.src)) {
      setAttr(el, "src", resolve(e.src));
      setAttr(el, "srcset", null); setAttr(el, "sizes", null);
      var pic = el.parentNode;
      if (pic && pic.tagName === "PICTURE") {
        Array.prototype.forEach.call(pic.querySelectorAll("source"), function (s) { setAttr(s, "srcset", resolve(e.src)); });
      }
    }
    if (e.alt != null && el.tagName === "IMG") setAttr(el, "alt", e.alt);
    if (e.poster && el.tagName === "VIDEO" && safeUrl(e.poster)) setAttr(el, "poster", resolve(e.poster));
    if (e.show && el.hasAttribute("hidden")) setAttr(el, "hidden", null);
  }
  function ruleFor(id, props) {
    var decl = [];
    Object.keys(props).forEach(function (k) {
      var prop = String(k).toLowerCase().replace(/[^a-z-]/g, "");
      if (!prop) return;
      var raw = props[k];
      if (raw === "" || raw == null) return;
      var v = prop === "background-image" ? (firstUrl(raw) ? cssUrl(firstUrl(raw)) : cssValue(raw)) : cssValue(raw);
      if (v) decl.push(prop + ":" + v + " !important");
    });
    return decl.length ? '[data-eid="' + cssEsc(id) + '"]{' + decl.join(";") + "}" : "";
  }
  var BLOCK_CSS =
    ".escena-blk{box-sizing:border-box}" +
    ".escena-blk-section{padding:clamp(3rem,7vw,5rem) 1.5rem}" +
    ".escena-blk-section .escena-inner{max-width:1180px;margin:0 auto}" +
    ".escena-blk-section h2{font-family:'Bebas Neue',sans-serif;font-weight:400;font-size:clamp(2.2rem,5vw,3.4rem);line-height:1;margin:0 0 .8rem}" +
    ".escena-blk-section p{max-width:680px;line-height:1.7;margin:0 0 1.4rem}" +
    ".escena-blk-cols{display:grid;grid-template-columns:1fr 1fr;gap:clamp(1.5rem,4vw,3.5rem);align-items:center}" +
    ".escena-blk-cols img{width:100%;height:auto;display:block;border-radius:12px}" +
    ".escena-blk-btn{display:inline-flex;align-items:center;gap:.5rem;background:#0A0A0A;color:#fff;text-decoration:none;" +
    "font-weight:700;font-size:.82rem;letter-spacing:.08em;text-transform:uppercase;padding:.95rem 1.8rem;border-radius:4px}" +
    ".escena-blk-btn.is-gold{background:#C79A3A;color:#0A0A0A}" +
    ".escena-blk-img{margin:1rem 0}.escena-blk-img img{max-width:100%;height:auto;display:block}" +
    ".escena-blk-spacer{height:48px}" +
    ".escena-blk-hr{border:0;border-top:1px solid #ececeb;margin:2rem 0}" +
    ".escena-blk-quote{font-size:1.25rem;line-height:1.6;border-left:3px solid #C79A3A;padding-left:1.2rem;margin:1.5rem 0}" +
    "@media (max-width:" + BP.m + "px){.escena-blk-cols{grid-template-columns:1fr}}";

  function render(data, opts) {
    opts = opts || {};
    if (!state.booted) assignAll(), state.booted = true;
    revertAll();
    state.orphans = [];
    var scopes = scopesOf(data);
    scopes.forEach(function (sc) { sc.s.ops.forEach(function (op) { try { applyOp(op); } catch (e) { state.orphans.push(op.op + ":" + op.id); } }); });

    var base = [], tab = [], mob = [], hideD = [], hideT = [], hideM = [];
    var css = [BLOCK_CSS];
    scopes.forEach(function (sc) {
      Object.keys(sc.s.el).forEach(function (id) {
        var e = sc.s.el[id];
        var el = elById(id);
        if (!el) { if (!opts.quiet) state.orphans.push(id); return; }
        try { applyContent(el, e); } catch (err) {}
        var st = e.style || {}, hd = e.hide || {};
        var need = false;
        var r;
        if ((r = ruleFor(id, deviceStyle(st, "d") || {}))) base.push(r), need = true;
        if ((r = ruleFor(id, deviceStyle(st, "t") || {}))) tab.push(r), need = true;
        if ((r = ruleFor(id, deviceStyle(st, "m") || {}))) mob.push(r), need = true;
        var sel = '[data-eid="' + cssEsc(id) + '"]';
        if (hd.d) hideD.push(sel), need = true;
        if (hd.t) hideT.push(sel), need = true;
        if (hd.m) hideM.push(sel), need = true;
        if (need) mark(el, id);
      });
      if (sc.s.css) css.push(String(sc.s.css));
    });
    var theme = (data && data._theme) || {};
    if (theme.vars) {
      var v = [];
      Object.keys(theme.vars).forEach(function (k) {
        if (/^--[a-z0-9-]+$/i.test(k) && theme.vars[k]) v.push(k + ":" + cssValue(theme.vars[k]) + " !important");
      });
      if (v.length) css.unshift("html:root{" + v.join(";") + "}");
    }
    if (theme.css) css.splice(1, 0, String(theme.css));
    css.push(base.join("\n"));
    if (tab.length) css.push("@media (max-width:" + BP.t + "px){" + tab.join("\n") + "}");
    if (mob.length) css.push("@media (max-width:" + BP.m + "px){" + mob.join("\n") + "}");
    if (hideD.length) css.push("@media (min-width:" + (BP.t + 1) + "px){" + hideD.join(",") + "{display:none !important}}");
    if (hideT.length) css.push("@media (min-width:" + (BP.m + 1) + "px) and (max-width:" + BP.t + "px){" + hideT.join(",") + "{display:none !important}}");
    if (hideM.length) css.push("@media (max-width:" + BP.m + "px){" + hideM.join(",") + "{display:none !important}}");
    if (!styleEl || !styleEl.isConnected) {
      styleEl = doc.createElement("style");
      styleEl.id = "escena-overrides-css";
      styleEl.setAttribute("data-escena-ui", "");
      (doc.head || doc.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = css.join("\n").replace(/<\/style/gi, "<\\/style");
    return { orphans: state.orphans.slice() };
  }

  /* ---------------- editor helpers ---------------- */
  function cloneForInsert(el, newId) {
    var c = el.cloneNode(true);
    var all = [c].concat(Array.prototype.slice.call(c.querySelectorAll("*")));
    all.forEach(function (n, i) {
      n.removeAttribute("id"); n.removeAttribute("data-eid"); n.removeAttribute("contenteditable");
      if (i > 0 && n.hasAttribute("data-edit-id")) n.setAttribute("data-edit-id", newId + "-" + i);
    });
    c.setAttribute("data-edit-id", newId.replace(/^g:/, ""));
    return sanitize(c.outerHTML);
  }
  function hasDynamic(el) { return isDynamic(el) || !!(el.querySelector && el.querySelector(DYNAMIC)); }

  function boot() {
    if (state.booted) return;
    var data = global.ESCENA_PAGE_OVERRIDES || {};
    var api = global.EscenaOverrides;
    api.published = data;
    if (previewMode) {
      try {
        var draft = JSON.parse(global.localStorage.getItem("escena_editor_draft_v2") || "null");
        if (draft && draft.data) data = draft.data;
        var badge = doc.createElement("div");
        badge.setAttribute("data-escena-ui", "");
        badge.textContent = "Vista previa · cambios sin publicar";
        badge.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483647;" +
          "background:#7C3AED;color:#fff;font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.04em;padding:10px 16px;" +
          "border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.25)";
        doc.body.appendChild(badge);
      } catch (e) {}
    }
    if (editorMode) {
      var ui = doc.createElement("style");
      ui.setAttribute("data-escena-ui", "");
      ui.textContent = ".cookie-banner,#cookieBanner,.wa-float{display:none !important}html{scroll-behavior:auto !important}" +
        "[contenteditable=true]{outline:2px solid #7C3AED !important;outline-offset:2px;cursor:text}";
      (doc.head || doc.documentElement).appendChild(ui);
    }
    assignAll();
    state.booted = true;
    try { render(data, { quiet: false }); } catch (e) { if (global.console) console.warn("[escena] overrides:", e); }
    api.ready = true;
    try { global.dispatchEvent(new Event("escena-overrides-ready")); } catch (e) {}
  }

  global.EscenaOverrides = {
    version: 2,
    BP: BP,
    pageKey: pageKey,
    tplKey: tplKey,
    editorMode: editorMode,
    ready: false,
    published: null,
    render: render,
    sanitize: sanitize,
    idOf: idOf,
    elById: elById,
    isGlobalId: isGlobalId,
    isLeafText: isLeafText,
    isDynamic: isDynamic,
    hasDynamic: hasDynamic,
    labelOf: labelOf,
    getImageInfo: getImageInfo,
    cloneForInsert: cloneForInsert,
    setUrlResolver: function (fn) { urlResolver = fn; },
    orphans: function () { return state.orphans.slice(); },
    boot: boot
  };

  // Load the data file (sibling of this script), then boot. document.write
  // from a parser-blocking script inserts both tags right after this one,
  // so the data is defined by the time the inline boot runs.
  var src = (script && script.src) || "";
  var dataUrl = src ? src.replace(/page-overrides\.js(\?.*)?$/, "page-overrides-data.js") : "assets/js/page-overrides-data.js";
  if (typeof global.ESCENA_PAGE_OVERRIDES === "undefined" && doc.readyState === "loading") {
    doc.write('<script src="' + dataUrl + "?v=" + Math.floor(Date.now() / 60000) + '"><\/script>' +
      "<script>window.EscenaOverrides&&window.EscenaOverrides.boot()<\/script>");
  } else {
    boot();
  }
})(window);
