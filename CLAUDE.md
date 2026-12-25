# Personal site (GitHub Pages, static, no build step)

## Two languages, always

Every screen must be complete in Vietnamese (the default) and English. This also covers text written by scripts, `title`, `alt`, `aria-label` and `placeholder`.

A new page loads this in `<head>`, before `<title>`, and has a `.site-nav` (the VI/EN switch is added to it):

```html
<html lang="vi">
<script src="assets/i18n.js"></script>
<script src="assets/lang/common.js"></script>
```

Three ways to add text:

- **Short text**: write it in either language and add a pair `["Tiếng Việt", "English"]` to a file in `assets/lang/` (`common.js` for shared or small pages, `interests.js`, `destinations.js`). Names that stay the same go in `I18N.keep([...])`.
- **Long text**: `<div lang="vi">…</div><div lang="en">…</div>` side by side.
- **A script with its own data**: `I18N.pick("Tiếng Việt", "English")` inside an element with `translate="no"`, as in `assets/hanoi.js` and `assets/education.js`.

Dates and numbers: `I18N.date(iso)`, `I18N.month(n)`, `toLocaleString(I18N.locale)`. The pair syntax is described at the top of `assets/i18n.js`.

After any change to text, run this and leave it at zero problems:

```
node tools/check-i18n.mjs                    # all pages, both languages
node tools/check-i18n.mjs destinations.html  # one page
```

Text that only appears after a click is found only if the page's entry in `STEPS` (same file) makes that click; add a step with each new view or drawer. On the Hanoi screen, buttons with `data-hn` are clicked already, and on Education those with `data-edu`.

`intro.html` (a saved copy of another site) and `codex.html` (a redirect) are left out.

## Fonts

Kaushan Script has no Vietnamese letters, so Vietnamese headings use Charm. Use `var(--font-display)`, which picks the right one.
