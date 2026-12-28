// Counts visits (GoatCounter: no cookies, no personal data) and, for the owner only, adds Stats to the menu.
// Loaded with "defer" on every page. The numbers are read in stats.html (assets/dashboard.js).
//
// The owner is whoever saved the GoatCounter API key in this browser, in stats.html. The key is never in this
// repository. "skipgc" is GoatCounter's own mark for a browser that must not be counted.
window.GUEST = (function () {
  var CODE = "kazusa2k1";              // the site code: https://CODE.goatcounter.com
  var HOST = "kazusa2k1.github.io";    // visits are counted only here, not in local copies
  var KEY = "site-stats-key", SKIP = "skipgc";
  var root = new URL("..", document.currentScript.src).href;

  function get(name) { try { return localStorage.getItem(name); } catch (e) { return null; } }
  function set(name, value) {
    try { if (value) localStorage.setItem(name, value); else localStorage.removeItem(name); } catch (e) {}
  }

  function menu() {
    var list = document.querySelector(".site-nav ul"), item = document.getElementById("nav-stats");
    if (!get(KEY)) { if (item) item.remove(); return; }
    if (!list || item) return;
    var here = location.href.split(/[?#]/)[0] === root + "stats.html";
    item = document.createElement("li");
    item.id = "nav-stats";
    item.innerHTML = '<a href="' + root + 'stats.html"' + (here ? ' aria-current="page"' : "") + ">Stats</a>";
    list.insertBefore(item, list.querySelector(".lang"));
  }
  menu();

  if (location.hostname === HOST && get(SKIP) !== "t" && !get(KEY) && !/\/stats\.html$/.test(location.pathname)) {
    window.goatcounter = { no_events: true, path: location.pathname.replace(/index\.html$/, "") };
    var script = document.createElement("script");
    script.async = true;
    script.dataset.goatcounter = "https://" + CODE + ".goatcounter.com/count";
    script.src = "https://gc.zgo.at/count.js";
    document.head.appendChild(script);
  }

  return {
    api: "https://" + CODE + ".goatcounter.com/api/v0/",
    site: "https://" + CODE + ".goatcounter.com/",
    host: HOST,
    key: function () { return get(KEY); },
    signIn: function (key) { set(KEY, key); set(SKIP, "t"); menu(); },
    signOut: function () { set(KEY, null); menu(); },      // this browser stays uncounted
    skipped: function () { return get(SKIP) === "t" || !!get(KEY); },
    skip: function (on) { set(SKIP, on ? "t" : null); }
  };
})();
