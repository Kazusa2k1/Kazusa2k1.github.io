// Vietnamese / English for every page. Load this in <head>, then the dictionaries in assets/lang/.
//
// Pages and scripts may be written in either language: whatever reaches the screen is looked up in the
// dictionaries and shown in the language picked in the menu (Vietnamese unless the visitor changed it).
//   I18N.add([["Tiếng Việt", "English"], ...])   a pair works in both directions
//     A third text in a pair is another wording found in the pages, shown as the pair in both languages.
//     {0} {1}   any text, itself translated     {0n}  a number     {s0}  English plural "s" for number 0
// A list of known things needs no pair of its own: "Drama, Romance", "Hanoi → Moscow", "Football · 2008".
//   I18N.keep(["Genshin Impact", ...])           names that are the same in both languages
// Long texts are easier as two blocks side by side: <div lang="vi">…</div><div lang="en">…</div>
// translate="no" leaves an element alone. Run "node tools/check-i18n.mjs" to list anything not translated.
window.I18N = (function () {
  var KEY = "site-lang", lang = "vi";
  try { if (localStorage.getItem(KEY) === "en") lang = "en"; } catch (e) {}
  var to = lang === "vi" ? 0 : 1, from = 1 - to;
  document.documentElement.lang = lang;

  var LETTER = /\p{L}/u, NUMBER = "[\\d.,+\\-−~≈]*\\d[\\d.,]*%?";
  var words = new Map(), known = new Set(), names = new Set(), patterns = [], cache = new Map(), missing = new Set(), english = false;

  function clean(text) { return text.normalize("NFC").replace(/\s+/g, " ").trim(); }

  function compile(template) {
    var args = [];
    var source = template.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{s\d\}/g, "s?").replace(/\{(\d)(n?)\}/g, function (all, i, n) {
      args.push(+i);
      return n ? "(" + NUMBER + ")" : "(.+?)";
    });
    return { test: new RegExp("^" + source + "$", "u"), args: args };
  }

  function add(pairs) {
    pairs.forEach(function (pair) {
      var target = clean(pair[to]);
      [pair[from]].concat(pair.slice(2)).map(clean).forEach(function (source) {
        if (/\{\d/.test(source)) {
          patterns.push({ from: compile(source), to: compile(target), text: target });
        } else {
          if (!words.has(source)) words.set(source, target);
          known.add(target);
        }
      });
    });
    cache.clear();
  }

  function keep(list) {
    list.forEach(function (text) { if (text) names.add(clean(String(text))); });
    cache.clear();
  }

  function fill(text, values) {
    return text.replace(/\{s(\d)\}/g, function (all, i) { return values[i] === "1" ? "" : "s"; })
      .replace(/\{(\d)n?\}/g, function (all, i) { return values[i]; });
  }

  // Pages that write numbers the English way (1,234.5) get 1.234,5 in Vietnamese.
  function digits(text) {
    if (!english || lang === "en") return text;
    return text.replace(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+/g, function (n) {
      return n.replace(/[.,]/g, function (c) { return c === "," ? "." : ","; });
    });
  }

  // Returns [text, was everything in it known?]
  function look(text) {
    if (!LETTER.test(text)) return [digits(text), true];
    if (cache.has(text)) return cache.get(text);
    var result = find(text);
    cache.set(text, result);
    return result;
  }

  // Lists of known things, from the widest separator to the narrowest: "Drama, Romance", "Hanoi → Moscow".
  var SEPARATORS = [" | ", " · ", ". ", ": ", " → ", " ⇄ ", "; ", ", ", " / ", " – ", " — ", " × ", " + ", " & "];

  // "15–19 Jul 2025" is 15–19/7/2025 in Vietnamese, "Jul 2025" is 7/2025
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DATE = new RegExp("^(?:(\\d{1,2}(?:–\\d{1,2})?) )?(" + MONTHS.join("|") + ")(?: (\\d{4}))?$");

  // Initials and codes need no translation: "AK", "C6", "Lv 90", "JY03", "100k"
  var CODE = /^(\p{Lu}\p{L}?|\p{L}{0,2} ?\d[\d.,–-]*[kx]?)$/u;

  function find(text) {
    if (names.has(text) || CODE.test(text)) return [text, true];
    var date = DATE.exec(text);
    if (date) return [lang === "en" ? text : (date[1] ? date[1] + "/" : date[3] ? "" : "tháng ") + (MONTHS.indexOf(date[2]) + 1) + (date[3] ? "/" + date[3] : ""), true];
    if (words.has(text)) return [words.get(text), true];
    if (known.has(text)) return [text, true];
    var i, hit, half = null;
    for (i = 0; i < patterns.length; i++) {
      if (!(hit = patterns[i].from.test.exec(text))) continue;
      var values = [], ok = true;
      patterns[i].from.args.forEach(function (arg, k) {
        var part = look(hit[k + 1]);
        values[arg] = part[0];
        ok = ok && part[1];
      });
      var result = [fill(patterns[i].text, values), ok];
      if (ok) return result;
      half = half || result;
    }
    for (i = 0; i < patterns.length; i++) {
      if ((hit = patterns[i].to.test.exec(text)) && hit.slice(1).every(function (part) { return look(part)[1]; })) return [text, true];
    }
    for (i = 0; i < SEPARATORS.length; i++) {
      if (text.indexOf(SEPARATORS[i]) < 0) continue;
      var parts = text.split(SEPARATORS[i]).map(look);
      if (parts.every(function (part) { return part[1]; })) return [parts.map(function (part) { return part[0]; }).join(SEPARATORS[i]), true];
    }
    if (/^· /.test(text)) {
      hit = look(text.slice(2));
      if (hit[1]) return ["· " + hit[0], true];
    }
    if (/[^.]\.$/.test(text)) {
      hit = look(text.slice(0, -1));
      if (hit[1]) return [hit[0] + ".", true];
    }
    return half || [text, false];
  }

  function t(text) {
    text = String(text);
    var inner = clean(text);
    if (!inner || !LETTER.test(inner)) return digits(text);
    var found = look(inner);
    if (!found[1]) missing.add(inner);
    return found[0] === inner ? text : /^\s*/.exec(text)[0] + found[0] + /\s*$/.exec(text)[0];
  }

  /* ---------- Whatever appears on the page ---------- */

  var ATTRIBUTES = ["title", "aria-label", "placeholder", "alt", "data-tip"];
  var SKIP = 'script, style, textarea, code, [translate="no"], body [lang]';
  var done = new WeakMap();   // node -> what was last written, so a translation is never translated again

  function text(node) {
    if (done.get(node) === node.data) return;
    var parent = node.parentElement;
    if (!parent || !/[\p{L}\d]/u.test(node.data) || parent.closest(SKIP)) return;
    var next = t(node.data);
    if (next !== node.data) {
      if (parent.localName === "option" && !parent.hasAttribute("value")) parent.value = clean(node.data);
      node.data = next;
    }
    done.set(node, next);
  }

  function attributes(el) {
    if (el.closest(SKIP)) return;
    ATTRIBUTES.forEach(function (name) {
      var value = el.getAttribute(name), old = done.get(el) || {};
      if (!value || old[name] === value) return;
      old[name] = t(value);
      done.set(el, old);
      if (old[name] !== value) el.setAttribute(name, old[name]);
    });
  }

  function walk(node) {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1) return;
    attributes(node);
    var all = document.createTreeWalker(node, 5), next;
    while ((next = all.nextNode())) { if (next.nodeType === 3) text(next); else attributes(next); }
  }

  var button = false;
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === "childList") m.addedNodes.forEach(function (node) { if (node.isConnected) walk(node); });
      else if (m.type === "characterData") text(m.target);
      else attributes(m.target);
    });
    if (!button) menu(false);
  }).observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });

  /* ---------- The switch at the right end of the menu ---------- */

  function menu(ready) {
    var nav = document.querySelector(".site-nav");
    if (button || !nav || (!ready && !nav.nextElementSibling)) return;
    button = true;
    var item = document.createElement("li");
    item.className = "lang";
    item.innerHTML = '<div role="group" aria-label="Ngôn ngữ / Language" translate="no">' + [["vi", "VI", "Tiếng Việt"], ["en", "EN", "English"]].map(function (l) {
      return '<button type="button" data-lang="' + l[0] + '" title="' + l[2] + '" aria-label="' + l[2] + '" aria-pressed="' + (l[0] === lang) + '">' + l[1] + "</button>";
    }).join("") + "</div>";
    item.addEventListener("click", function (e) {
      var pick = e.target.closest("[data-lang]");
      if (!pick || pick.dataset.lang === lang) return;
      try { localStorage.setItem(KEY, pick.dataset.lang); } catch (error) {}
      location.reload();
    });
    nav.querySelector("ul").appendChild(item);
  }
  document.addEventListener("DOMContentLoaded", function () { menu(true); });

  return {
    lang: lang,
    locale: lang === "vi" ? "vi-VN" : "en-US",
    add: add,
    keep: keep,
    t: t,
    // For scripts that carry both languages themselves, inside an element with translate="no"
    pick: function (vi, en) {
      if (!vi || !en) missing.add(vi || en || "(empty)");
      return lang === "vi" ? vi : en;
    },
    missing: missing,
    // Short name of month 1–12, for the head of a calendar
    month: function (n) { return lang === "vi" ? "Th" + n : MONTHS[n - 1]; },
    // Call this on a page whose text has numbers written the English way.
    englishNumbers: function () { english = true; },
    // "2026-09-29" or "2026-09" as 29/09/2026 or 29 Sep 2026
    date: function (iso) {
      var p = iso.split("-");
      return lang === "vi" ? p.reverse().join("/") : (p[2] ? +p[2] + " " : "") + (p[1] ? MONTHS[p[1] - 1] + " " : "") + p[0];
    }
  };
})();
