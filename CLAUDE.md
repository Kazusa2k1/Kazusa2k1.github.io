# Personal site (GitHub Pages, static, no build step)

## Two languages, always

Every screen must be complete in Vietnamese (the default) and English. This also covers text written by scripts, `title`, `alt`, `aria-label` and `placeholder`.

A new page loads this in `<head>`, before `<title>`, and has a `.site-nav` (the VI/EN switch is added to it):

```html
<html lang="vi">
<script src="assets/i18n.js"></script>
<script src="assets/lang/common.js"></script>
<script src="assets/guest.js" defer></script>
```

Three ways to add text:

- **Short text**: write it in either language and add a pair `["Tiếng Việt", "English"]` to a file in `assets/lang/` (`common.js` for shared or small pages, `interests.js`, `destinations.js`). Names that stay the same go in `I18N.keep([...])`.
- **Long text**: `<div lang="vi">…</div><div lang="en">…</div>` side by side.
- **A script with its own data**: `I18N.pick("Tiếng Việt", "English")` inside an element with `translate="no"`, as in `assets/hanoi.js`, `assets/japan.js`, `assets/education.js` and `assets/work.js`.

Dates and numbers: `I18N.date(iso)`, `I18N.month(n)`, `toLocaleString(I18N.locale)`. The pair syntax is described at the top of `assets/i18n.js`.

After any change to text, run this and leave it at zero problems:

```
node tools/check-i18n.mjs                    # all pages, both languages
node tools/check-i18n.mjs destinations.html  # one page
```

Text that only appears after a click is found only if the page's entry in `STEPS` (same file) makes that click; add a step with each new view or drawer. On the Hanoi screen, buttons with `data-hn` are clicked already, and so are `data-jp` on Japan, `data-edu` on Education and `data-wk` on Work.

`intro.html` (a saved copy of another site) and `codex.html` (a redirect) are left out.

## Photos

The owner's photos are listed once, in `assets/photos.js` (size, caption and description in both languages), with files in `assets/photos/`: `ID.webp` (up to 2048 px wide) and `ID-s.webp` (960 px). Save them without metadata. A page loads `photos.css` and `photos.js`, then uses `<div data-photos="id id | id">` or `Photos.rows(...)`. Photos are never cropped; a click opens the full-screen viewer.

## Acquaintances

Two tabs, Friends and Family (`data-view` sections in `acqua.html`). Friends opens on a chart of when each friend was met, from the `FRIENDS` list in `assets/acqua.js`. A friend with a story also has a view and a button in the `sub` tab row, and the view's name as the third item in `FRIENDS`. The view holds an `<article class="friend">`: a header, then a `.board` of two columns holding `.prints` photos and `.notes` with `.note` papers (add `blue` or `pink`). `assets/acqua.js` draws the red string between them in page order. `data-photo-group` on the board lets the photo viewer go through all of that friend's photos. A friend without photos gets drawings instead: `<div class="prints" data-scene="NAME">`, one entry in `SCENES` in `assets/acqua-scenes.js` (motion in `acqua-scenes.css`), as on BSIcewolf's board. Family is the framed photo, then one `.member` per person: a drawing from the same file and a text in both languages.

## Quiz

`assets/quiz.js` asks ten questions, drawn at random each round from the thirty in `QUESTIONS` (dealt like a deck of cards: rounds 1 to 3 go through all thirty, then it is shuffled again, and no round repeats a question from the one before; keep the number a multiple of ten); the answers are on the other pages. Any two questions can meet in a round, so none may give away another’s answer. When a fact on the site changes (job, latest trip, favorites, friends), check the question about it.

Ten out of ten opens the door to `room.html`.

## Room

`room.html` shows the things in the owner's real room on four drawn shelves: two bookcases of manga and light novels (`tall` on the left, then `books`), art books with the boxed visual novels under them, and figures. It is made in `assets/room.js` (styles in `room.css`). Everything in it is one entry in `FIGURES`, `POSTERS` or `BOOKS`: name, title and a note in both languages, and for a figure `art`, which draws the front and the back. Fill in `year` and `story` (the owner's own memory, never made up) and they show on the card. A new item also needs its id in `SHELVES`, in one of the `rows` (a board, top to bottom) or in `wall` (posters above the shelf); its place in the picture is worked out from there. The tall case has six boards and `books` five, closer together than on the other two (`step`; `top` is where a shelf starts), and most boards are nearly full. `buy: "my"` marks what came home from Malaysia (all of it is listed when the suitcase is clicked), `buy: "jp"` what came from Japan and `buy: "us"` what was bought in the United States in 2018. `shop`, `price` (in dong, or `ringgit`, `yen` or `usd`), `when: "2026-05"` (or only `"2018"`) and `gift` are the owner's own records and show on the card and in the lists below; leave out what is not known. Months in `ABOUT` are approximate, filled in because the owner asked for it (manga and light novels 2020 to 2023 unless they came out later, art books from 2025); when the owner remembers one, put it in `when` and take it out of `ABOUT`. `ver` says which one it is when a character is there more than once. The lists below the room are made from the same entries: one tab per kind, with figures and posters grouped by `from`. They sort themselves alphabetically; `series` gives another title to sort by, so that a book stands next to the rest of its series. Books of one series (the same `series`, or the same name before “, tập N” / “, vol. N”) share one line there, with a button for each and their total price. The ledger above them (total, by year, by shop, timeline) is also worked out from `price`, `ringgit`, `yen`, `shop`, `when` and `buy`: never type a total by hand. Foreign money shows its value in dong in brackets, at the rates in `RATE` (the month of the trip; the dollar at its 2026 rate). A book has `each`, the cover price of one volume (yen with `inYen: true`, dollars with `inUsd: true`), instead of `price`, and `n` volumes; `whole` is the cover price of a set whose volumes cost different amounts; `guess: true` marks a usual price (manga 30,000, light novel 100,000) used because no shop listed it.

Figures are shown as pictures that look like painted plastic: `assets/room/ID.webp` (front) and `ID-b.webp` (back), made from the drawings. After adding a figure or changing its `art` (or a drawing helper), run `node tools/render-figures.mjs ID` (`--all` for every figure); until then the page shows the flat drawing. Every book has a real cover, `assets/room/covers/ID.webp` (and `ID-2.webp` with `pics: 2`), up to 640 px high, with only the cover in the picture; set `w` and `h` to its proportions. A set (`n`) shows its first cover beside the spines, and `c`, `ink` and `t` are the colors and title of the spines. Every poster is `assets/room/wall/ID.webp`, with `w` and `h` in its proportions. The owner wants real pictures here, cut out of their own photos of the room or found online (another cover of the same series will do), never drawn stand-ins. Save them without metadata.

The photos on the wall (`WALL`) are small copies of photos that other pages already show; do not add people from the room photos who are not on the site. The photos of the whole room are not published, only the posters and covers cut out of them.

## Interests scenes

The interactive scene at the top of each Interests view except Visual novels (the room, the TV, the bookshelf, the turntable…) is one entry in `scenes` in `assets/interests-live.js`, styled in `interests-live.css`. It uses the data already on the page and moves only while on screen, never with reduced motion. Buttons with `data-lv` are clicked by the language check already.

## Anime

The Anime view has the top 20 on a stage, the TV, and every anime the owner finished and scored 7 or more. `assets/anime-data.js` has one line per anime (the columns are described at its top), made from the owner's MyAnimeList export, with a cover in `assets/anime/ID.webp` (230 px wide, MAL id). The top 20 and its order are in `favorite-anime-data` in `interests.html`; each of those also has `assets/anime/top/ID.webp` (460 px) and `assets/anime/banner/ID.webp`. `assets/anime.js` draws it all (styles in `anime.css`) and works out every number from the data: never type one by hand. The count on the home page (`index.html`) is the exception; change it when the list grows.

## Manga

The Manga view has the top 20 as a page of black-and-white manga (a panel gets its colors under the pointer), a shelf with every volume read, and every manga and manhwa the owner finished or is still reading and scored 7 or more. It works like Anime: `assets/manga-data.js`, covers in `assets/manga/ID.webp` and `top/ID.webp`, the top 20 in `favorite-reading-data` in `interests.html`, drawn by `assets/manga.js` and `manga.css`, the count on the home page typed by hand.

## Light novels

The Light novels view is a lantern festival at night: the top 20 as lanterns, sky lanterns with a random title, the books still being read as waxing moons, genres as a constellation, finished books as paper strips. It works like Manga: `assets/novels-data.js`, covers in `assets/novels/ID.webp` and `top/ID.webp`, the top 20 in `favorite-reading-data`, drawn by `assets/novels.js` and `novels.css`, the count on the home page typed by hand.

## Outlast

The Outlast view is one of the Games tabs. The guide to the games comes first: one entry per game in `GAMES` (trailer, facts, score), a comparison, a “which one to play” chooser and the story behind the series. Then an original drawn bedroom at 2 a.m. where seven shadows turn out to be ordinary things under the light, and a small hold-your-breath game. Game footage is shown only by embedding videos of Red Barrels’ own YouTube channel (@RedBarrelsGames); do not save screenshots in the repo. `assets/outlast.js` holds it all (one entry per shadow in `THINGS`, texts as `I18N.pick`), styles in `outlast.css`; `games.js` calls it and shows its card on the Games view. Draw no characters, scenes or interface from the real game, and write no opinions or play time the owner has not given. The home page has no card for it (the owner wants it only under Games); the number of games on the Games card is typed by hand.

## League of Legends

The League of Legends view is one of the Games tabs. The owner plays support, mostly Ashe, Neeko and Caitlyn (`PICKS`), and each of the three runs a game with her own ability: Ashe’s hawk lifts the fog from a drawn map of Runeterra, Neeko hides among twelve portraits (the face is right, the name is not), Caitlyn’s scope is a guess-who. Below are all female champions with filters and a file each, and a chart by release year. `assets/lol-data.js` has one line per champion (the columns are described at its top, with the pictures each one needs in `assets/lol/`), and `skills-vi.json` and `skills-en.json` hold Riot’s short ability texts; all of it comes from Data Dragon and Riot’s Universe site, except the stories, which are written for this site. Kindred counts because Lamb is female. When Riot releases a champion, add the line and change `patch` and `champions` (all champions, men too); every other number is worked out. Drawn by `assets/lol.js` (texts as `I18N.pick`) and `lol.css`. Keep the line saying that Riot does not endorse the page, and write no rank, win rate or play time the owner has not given.

## Arima Kana

The Arima Kana view (`#kana`) is one of the Characters tabs. The owner wants only real pictures of her, never a drawing or a stand-in: it uses `assets/codex/cover-030.webp` and the covers of volumes 4 and 11 from the room, and leaves out the figures, whose pictures in the room are drawn. Videos (`VIDEOS`) are only embedded from the anime’s own YouTube channel (@anime_oshinoko); save no stills in the repo. Between them is a small count-to-ten game. Drawn by `assets/kana.js` (texts as `I18N.pick`) and `kana.css`. Keep the line that says who owns the character, and give away nothing of how the story ends.

## Japan

The Japan view of Destinations (it replaced Akihabara; `#akihabara` still opens it) tells the trip of 31 August to 4 September 2025 with Tào and Khôi: a drawn train whose windows and doors show real photos, wooden plaques for the preparations, a map of who went where, a guess-the-next-stop game, the Yokohama evening and the suitcase. `assets/japan.js` holds it all (texts as `I18N.pick`), styles in `japan.css`. Write only what the owner has told; the unnamed dots on the map stand for places that were not named. The photos in `assets/japan/` (`ID.webp` 1600 px, `ID-s.webp` 800 px) are from Wikimedia Commons, each with a line in `CREDITS`; when the owner gives photos of the trip, use those instead. `HAUL` repeats the things marked `buy: "jp"` in `room.js`: change both.

## Visual novels

The Visual novels view looks like the screens of a visual novel: the top 10 on a stage with a text window, ten save slots, a choice that leads to an ending, a route map by year finished, studios, and a gallery with the top 100. `assets/vn-data.js` has one line per title, best first (the columns are described at its top), made from the Finished label of the owner's public VNDB list (u207827, through the VNDB API); the order of the lines is the ranking. Covers are in `assets/vn/ID.webp` (230 px); the first ten also need `top/ID.webp` (460 px), `scene/ID.webp` (1280 px) and `scene/ID-s.webp` (480 px). Use only pictures that VNDB marks as safe; some covers come from another release or are cropped for that reason. Drawn by `assets/vn.js` and `vn.css`. `favorite-library-data` in `interests.html` keeps the first 16 with their character links, for VN Analytics and the overview; their numbers come from `vn-data.js`. The count on the home page is typed by hand.

Each list has a look of its own; keep them different.

## Links between pages

When a page mentions something that has its own place on the site, link the mention to it. Addresses that open one thing: `interests.html#VIEW`, `#anime/mal-ID`, `#manga/mal-manga-ID`, `#light-novels/mal-manga-ID`, `#visual-novels/vID`, `#sports/ID`, `#character=ID`; `room.html#ID` (an id in `room.js`, or `suitcase`); `education.html#ID` (`STOPS`); `work.html#ID` (`JOBS`); `acqua.html#VIEW`; `destinations.html#VIEW` and `#wishlist/ID`. Arima Kana always opens `#kana`; `openDetail` sends every click there, and only the button on that page shows her plain profile. Inside `interests.html` a link to the same page does nothing: use a button that calls `setView` or `open`. A character’s games and things in the room are in `GAME_OF` and `IN_ROOM` in `interests.html`; a friend without a view can get a link as the fourth item in `FRIENDS`.

## When the work is done

Commit and push to `main` right after the checks pass, without asking.

## Menu order

Interests, Room, Destinations, Acquaintances, Education, Work, Quiz. A new page goes at the right end, just before the VI/EN switch, unless the owner says otherwise. Every page has its own copy of the menu, so change all of them.

## Visit counting

`assets/guest.js`, on every page, counts visits with GoatCounter (site code in `CODE`; only on the real address, never in a browser marked `skipgc`). The site has no page for the numbers (the owner had it removed); they are on goatcounter.com. Counting began on 2026-12-28.

## Privacy

The site is public. Do not put phone numbers, email addresses, birthdays or other people's contact details on it.

## Fonts

Kaushan Script has no Vietnamese letters, so Vietnamese headings use Charm. Use `var(--font-display)`, which picks the right one.
