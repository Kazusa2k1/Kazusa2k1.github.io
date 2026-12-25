// "Top" button: appears once the page has been scrolled.
(function () {
  var button = document.querySelector(".to-top");
  if (!button) return;

  function update() {
    button.hidden = window.scrollY < 300;
  }

  button.addEventListener("click", function () {
    window.scrollTo(0, 0);
  });
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

// Most pictures are hosted on other sites. If one stops loading, leave a plain
// panel in its place instead of the browser's broken-image icon.
document.querySelectorAll('img[alt=""]').forEach(function (img) {
  function hide() {
    img.style.visibility = "hidden";
  }
  if (img.complete && img.naturalWidth === 0 && img.loading !== "lazy") hide();
  img.addEventListener("error", hide);
});
