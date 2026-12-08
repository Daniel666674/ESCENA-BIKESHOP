/* ============================================================================
 * Visual editor runtime: applies admin-made position/size/text/image edits
 * on top of the page's normal markup, without ever touching the committed
 * HTML. Edits live in assets/js/page-overrides-data.js (window.ESCENA_PAGE_
 * OVERRIDES — same "hand-authored window.X = {...} file, committed straight
 * to git via the GitHub API" convention as site-text.js/products-data.js;
 * NOT assets/data/, which is for tools/generate-feeds.py's build-time-only,
 * never-committed output), keyed by page then by the element's data-edit-id.
 * admin-editor (inside admin.html) reads/writes that same file and calls the
 * exact same applyOne()/getImageProp() used here, so "what you see in the
 * editor" and "what ships to the live page" can't drift apart.
 *
 * A missing data-edit-id is simply not editable from the visual editor (it
 * can still be edited the old way, via admin.html's structured text fields).
 * Adding coverage to a new section is just adding data-edit-id="..." to its
 * markup — no change needed here.
 * ============================================================================ */
(function (global) {
  "use strict";

  // Which image-ish prop an element exposes, so the editor's "replace image"
  // button and this file's applyOne() always agree on where a URL goes:
  // a <video poster>, a plain <img src>, or a CSS background-image (the
  // homepage's photo category cards use the latter, not <img>).
  function getImageProp(el) {
    if (!el) return null;
    var tag = el.tagName;
    if (tag === "VIDEO") return "poster";
    if (tag === "IMG") return "src";
    if (el.style && el.style.backgroundImage) return "bg";
    var cs = global.getComputedStyle ? global.getComputedStyle(el) : null;
    if (cs && cs.backgroundImage && cs.backgroundImage !== "none") return "bg";
    return null;
  }

  // Applies one override object to one live element. Safe to call more than
  // once (e.g. editor live-preview calls this on every drag tick).
  function applyOne(el, data) {
    if (!el || !data) return;
    if (typeof data.html === "string") el.innerHTML = data.html;
    if (data.image) {
      var prop = getImageProp(el);
      if (prop === "poster") el.poster = data.image;
      else if (prop === "src") el.src = data.image;
      else if (prop === "bg") el.style.backgroundImage = "url('" + data.image + "')";
    }
    if (data.style) {
      Object.keys(data.style).forEach(function (k) {
        el.style[k] = data.style[k];
      });
    }
    if (data.hidden) el.style.display = "none";
    else if (data.hidden === false) el.style.display = "";
  }

  // Finds every [data-edit-id] under root and applies its entry from map
  // (map = overrides for ONE page, i.e. window.ESCENA_PAGE_OVERRIDES[pageKey]).
  function applyAll(root, map) {
    if (!map) return;
    (root || document).querySelectorAll("[data-edit-id]").forEach(function (el) {
      var id = el.getAttribute("data-edit-id");
      if (map[id]) applyOne(el, map[id]);
    });
  }

  global.ESCENA_OVERRIDES = { getImageProp: getImageProp, applyOne: applyOne, applyAll: applyAll };

  // window.ESCENA_PAGE_OVERRIDES loads synchronously in <head> (same
  // document.write cache-bust pattern as site-text.js), well before this
  // script runs at the end of body — so it's always already defined here,
  // no fetch/race to worry about.
  var pageKey = document.body.getAttribute("data-page");
  if (pageKey) {
    var all = global.ESCENA_PAGE_OVERRIDES || {};
    applyAll(document, all[pageKey]);
    global.ESCENA_OVERRIDES.published = all[pageKey] || {};
  }
})(window);
