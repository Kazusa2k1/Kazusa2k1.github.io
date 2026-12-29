// Counts visits (GoatCounter: no cookies, no personal data). Loaded with "defer" on every page.
// The numbers are read on https://CODE.goatcounter.com.
//
// "skipgc" is GoatCounter's own mark for a browser that must not be counted. Opening any page of the site
// with #toggle-goatcounter at the end of the address turns it on.
(function () {
  var CODE = "kazusa2k1";              // the site code: https://CODE.goatcounter.com
  var HOST = "kazusa2k1.github.io";    // visits are counted only here, not in local copies
  var OLD_KEY = "site-stats-key", SKIP = "skipgc";
  var skip = false;

  try {
    // The Stats page, now gone, kept the owner's API key here: forget it, but still do not count this browser
    if (localStorage.getItem(OLD_KEY)) { localStorage.setItem(SKIP, "t"); localStorage.removeItem(OLD_KEY); }
    skip = localStorage.getItem(SKIP) === "t";
  } catch (e) {}

  if (location.hostname !== HOST || skip) return;
  window.goatcounter = { no_events: true, path: location.pathname.replace(/index\.html$/, "") };
  var script = document.createElement("script");
  script.async = true;
  script.dataset.goatcounter = "https://" + CODE + ".goatcounter.com/count";
  script.src = "https://gc.zgo.at/count.js";
  document.head.appendChild(script);
})();
