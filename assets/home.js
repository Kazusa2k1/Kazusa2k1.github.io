// Home page: Hanoi clock and the moving song strip.

// Vietnam has no daylight saving, so Hanoi is always UTC+7. Reading the shifted
// date with the getUTC* methods gives Hanoi time wherever the visitor is.
(function () {
  var clock = document.getElementById("hanoi-note");
  var hands = {
    hour: document.querySelector(".clock .hour"),
    minute: document.querySelector(".clock .minute"),
    second: document.querySelector(".clock .second")
  };

  function turn(hand, degrees) {
    hand.setAttribute("transform", "rotate(" + degrees + " 32 32)");
  }

  function tick() {
    var now = new Date(Date.now() + 7 * 3600000);
    var h = now.getUTCHours(), m = now.getUTCMinutes(), s = now.getUTCSeconds();
    turn(hands.hour, (h % 12) * 30 + m / 2);
    turn(hands.minute, m * 6 + s / 10);
    turn(hands.second, s * 6);
    m = String(m).padStart(2, "0");
    clock.textContent = I18N.lang === "vi" ? "bây giờ là " + h + ":" + m : (h % 12 || 12) + ":" + m + (h < 12 ? " am" : " pm") + " there now";
  }

  tick();
  setInterval(tick, 1000);
})();

// The strip loops by sliding past a second copy of the list. Without this
// script, or with reduced motion on, it stays a plain row you can scroll.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var strip = document.querySelector(".strip");
  var track = strip.querySelector(".track");
  var button = document.getElementById("strip-toggle");

  var copy = track.firstElementChild.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  copy.querySelectorAll("a").forEach(function (link) { link.tabIndex = -1; });
  track.appendChild(copy);
  strip.classList.add("moving");

  button.hidden = false;
  button.addEventListener("click", function () {
    button.textContent = strip.classList.toggle("paused") ? "Play" : "Pause";
  });

  // Tabbing to a sleeve scrolls the strip; put it back afterwards.
  strip.addEventListener("focusout", function () { strip.scrollLeft = 0; });
})();
