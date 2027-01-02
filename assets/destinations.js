// Destinations page. Data is in destinations-data.js, the globe in globe.js.
(function () {
  var GOLD = "#f0c36d", BLUE = "#8fd3f0", CREAM = "#f5e6d0";
  var HOME = [HANOI[1], HANOI[0]];
  var EARTH = 40075;

  function $(id) { return document.getElementById(id); }
  function all(selector) { return Array.from(document.querySelectorAll(selector)); }
  function sum(list, get) { return list.reduce(function (total, x) { return total + get(x); }, 0); }
  function unique(list) { return Array.from(new Set(list)); }
  function most(list, get) { return Math.max.apply(null, list.map(get)); }
  function num(n) { return n.toLocaleString("en-US"); }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function hours(h) {
    var m = Math.round(h * 60);
    return Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m";
  }

  // Great-circle distance in km between two [latitude, longitude] pairs.
  function distance(a, b) {
    var r = Math.PI / 180;
    var h = Math.pow(Math.sin((b[0] - a[0]) * r / 2), 2) +
      Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.pow(Math.sin((b[1] - a[1]) * r / 2), 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }

  function bar(name, small, share, value, attributes) {
    var tag = attributes ? "button" : "div";
    return "<" + tag + (attributes ? ' type="button" ' + attributes : "") + ' class="bar" style="--v: ' + (share * 100).toFixed(1) + '%"><span>' +
      name + (small ? "<small>" + small + "</small>" : "") + "</span><i></i><b>" + value + "</b></" + tag + ">";
  }

  function numbers(list) {
    return '<dl class="numbers">' + list.map(function (n) {
      return "<div><dt>" + n[0] + "</dt><dd>" + n[1] + "</dd><dd>" + n[2] + "</dd></div>";
    }).join("") + "</dl>";
  }

  /* ---------- Flights: worked out from TRIPS ---------- */

  function city(code) { return AIRPORTS[code][0]; }
  function spot(code) { return [AIRPORTS[code][2], AIRPORTS[code][3]]; }

  var trips = TRIPS.map(function (row, id) {
    var path = row[3].split(" "), pairs = [], date = row[0].split("-").map(Number);
    for (var i = 1; i < path.length; i++) pairs.push([path[i - 1], path[i]]);
    if (row[4]) pairs.slice().reverse().forEach(function (p) { pairs.push([p[1], p[0]]); });
    var trip = { id: id, year: date[0], month: (date[0] - 2014) * 12 + date[1] - 1, when: row[1], school: row[2] === "S", path: path, back: row[4], note: row[5] || "", gap: !!row[6] };
    trip.legs = pairs.map(function (p) {
      var km = Math.round(distance(spot(p[0]), spot(p[1])));
      return { trip: trip, a: p[0], b: p[1], km: km, h: 0.5 + km / 830 };
    });
    trip.km = sum(trip.legs, function (l) { return l.km; });
    trip.h = sum(trip.legs, function (l) { return l.h; });
    trip.title = trip.back ? city(path[0]) + " ⇄ " + city(path[1]) : path.map(city).join(" → ");
    return trip;
  });
  var legs = trips.flatMap(function (t) { return t.legs; });
  var codes = unique(trips.flatMap(function (t) { return t.path; }));
  var totalKm = sum(legs, function (l) { return l.km; }), totalHours = sum(legs, function (l) { return l.h; });

  function kindOf(code) {
    if (code === "HAN") return "Home";
    if (code === "PHX" || code === "CMH") return "Lived";
    return trips.some(function (t) { return t.path[0] === code || t.path[t.path.length - 1] === code; }) ? "Visited" : "Transit";
  }

  var airports = codes.map(function (code) {
    var a = { code: code, name: city(code), country: AIRPORTS[code][1], guess: AIRPORTS[code][4] || "", kind: kindOf(code), transits: 0, years: [] };
    trips.forEach(function (t) {
      t.path.forEach(function (c, i) {
        if (c !== code) return;
        if (i && i < t.path.length - 1) a.transits += t.back ? 2 : 1; else a.years.push(t.year);
      });
    });
    a.years = unique(a.years);
    a.landings = legs.filter(function (l) { return l.b === code; }).length;
    return a;
  });
  var KINDS = ["Home", "Lived", "Visited", "Transit"];
  airports.sort(function (a, b) {
    return KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || (a.kind === "Transit" ? b.transits - a.transits : a.years[0] - b.years[0]);
  });
  var visited = unique(airports.filter(function (a) { return a.kind === "Lived" || a.kind === "Visited"; }).map(function (a) { return a.country; }));
  var passed = unique(airports.map(function (a) { return a.country; })).filter(function (c) { return c !== "Vietnam" && visited.indexOf(c) < 0; });

  /* ---------- What each view puts on the globe ---------- */

  function pair(a) { return [a[1], a[0]]; }

  var flown = {};
  var flightRoutes = legs.map(function (l) {
    var key = [l.a, l.b].sort().join(), n = flown[key] = (flown[key] || 0) + 1;
    var side = Math.floor(n / 2) * (n % 2 ? 1 : -1) * 0.045;
    return { id: l.trip.id, leg: l, a: pair(spot(l.a)), b: pair(spot(l.b)), bow: l.a < l.b ? side : -side, color: l.trip.school ? BLUE : GOLD, dash: l.trip.gap && l.km > 3000,
      text: l.trip.when + ": " + city(l.a) + " → " + city(l.b) + ", " + num(l.km) + " km" };
  });
  var local = VIETNAM.map(function (row, id) {
    return { id: id, name: row[0], province: row[1], region: row[2], at: [row[3], row[4]], km: Math.round(distance(HANOI, [row[3], row[4]])),
      stays: row[5].map(function (s) { return { name: s[0] || "Stay not recorded", type: s[1] || "U", note: s[2] || "" }; }) };
  });
  var wishes = WISHLIST.map(function (w) {
    return Object.assign({}, w, { km: Math.round(distance(HANOI, [w.lat, w.lon]) / 10) * 10 });
  });
  var nearFirst = wishes.slice().sort(function (a, b) { return a.km - b.km; });

  var hanoi = { id: "HAN", name: "Hanoi", lon: HOME[0], lat: HOME[1], kind: "home" };
  function fromHanoi(list, color, dash) {
    return list.map(function (p) {
      return { id: p.id, a: HOME, b: p.at ? pair(p.at) : [p.lon, p.lat], color: color, dash: dash, text: "Hanoi → " + (p.short || p.name) + ", " + num(p.km) + " km" };
    });
  }

  var scenes = {
    flights: {
      home: [168, 42, 1], plane: true, follow: true, play: "Fly the whole log",
      hint: "Drag to turn the globe. Pick a route or a place.",
      places: airports.map(function (a) {
        return { id: a.code, name: a.name, lon: AIRPORTS[a.code][3], lat: AIRPORTS[a.code][2], kind: a.kind === "Home" ? "home" : a.kind === "Transit" ? "minor" : "main" };
      }),
      routes: flightRoutes
    },
    stays: {
      home: [168, 42, 1], hint: "Pick a stamp below to find it on the globe.",
      places: [hanoi].concat(STAYS.map(function (s, i) { return { id: i, name: s.short, lon: s.at[1], lat: s.at[0], kind: "main" }; })
        .filter(function (p, i, list) { return list.findIndex(function (q) { return q.name === p.name; }) === i; })),
      routes: []
    },
    vietnam: {
      home: [108.6, 15.6, 6.4], play: "Go north to south", hint: "Pick a place to see how far it is from Hanoi.",
      places: [hanoi].concat(local.map(function (p) { return { id: p.id, name: p.name, lon: p.at[1], lat: p.at[0], kind: "main" }; })),
      routes: fromHanoi(local, GOLD, false)
    },
    wishlist: {
      home: [25, 22, 1], plane: true, follow: true, play: "Fly to all five", hint: "Dashed, because none of these flights has happened yet.",
      places: [hanoi].concat(wishes.map(function (w) { return { id: w.id, name: w.short, lon: w.lon, lat: w.lat, kind: "main" }; })),
      routes: fromHanoi(nearFirst, CREAM, true)
    }
  };

  /* ---------- State, and the player that flies routes one after another ---------- */

  var globe = new Globe($("globe"));
  var state = { view: "", trip: null, place: null, filter: "all", sort: "date", local: null, wish: "mcr" };
  var playing = null;   // { list, i, t, tour }

  function scene() { return scenes[state.view]; }

  function picked(route) {
    if (state.view === "vietnam") return state.local === null || route.id === state.local;
    if (state.view === "wishlist") return route.id === state.wish;
    if (state.trip !== null) return route.id === state.trip;
    return (state.filter === "all" || route.leg.trip.school === (state.filter === "school")) && (!state.place || route.leg.trip.path.indexOf(state.place) >= 0);
  }

  function narrowed() {
    return state.view === "vietnam" ? state.local !== null : state.view === "wishlist" ? true : state.trip !== null || state.filter !== "all" || !!state.place;
  }

  function paint() {
    var current = playing && playing.list[playing.i];
    globe.routes.forEach(function (route) {
      var step = playing ? playing.list.indexOf(route) : -1;
      route.part = 1;
      route.wide = false;
      if (playing && playing.tour) {
        route.alpha = step > playing.i ? 0.1 : step < playing.i ? 0.7 : 1;
      } else {
        route.wide = narrowed() && picked(route);
        route.alpha = picked(route) ? narrowed() ? 1 : 0.85 : state.view === "wishlist" ? 0.45 : 0.12;
      }
      if (step >= 0 && step === playing.i) { route.part = playing.t; route.alpha = 1; route.wide = true; }
      else if (playing && !playing.tour && step > playing.i) route.alpha = 0.2;
    });
    globe.marker = current ? { route: current, t: playing.t, plane: scene().plane } : null;

    var ends = {};
    if (state.view === "flights" && narrowed()) globe.routes.filter(picked).forEach(function (r) { ends[r.leg.a] = ends[r.leg.b] = true; });
    globe.places.forEach(function (p) {
      p.on = state.view === "flights" ? p.id === state.place : state.view === "vietnam" ? p.id === state.local : state.view === "wishlist" ? p.id === state.wish : p.id === state.stay;
      p.dim = state.view === "flights" && narrowed() && !(playing && playing.tour) && !ends[p.id];
    });
  }

  function say(text) {
    $("now").textContent = text;
  }

  function idle() {
    var trip = state.view === "flights" && state.trip !== null && trips[state.trip];
    say(trip ? trip.when + ": " + plural(trip.legs.length, "flight") + ", " + num(trip.km) + " km, about " + hours(trip.h) + " in the air" : scene().hint);
    $("play").textContent = scene().play || "";
    $("play").hidden = !scene().play;
  }

  function stop() {
    playing = null;
    paint();
    idle();
    globe.wake();
  }

  function fly(list, tour) {
    playing = { list: list, i: 0, t: 0, tour: tour };
    if (tour) $("play").textContent = "Stop";
    say(list[0].text);
    paint();
    globe.wake();
  }

  function home() {
    globe.look.apply(globe, scene().home.concat(2.2));
  }

  // Turn to a set of routes so that all of them fit.
  function frame(routes) {
    var ends = routes.flatMap(function (r) { return [globe.along(r, 0)[2], globe.along(r, 0.5)[2], globe.along(r, 1)[2]]; });
    var mid = [0, 1, 2].map(function (k) { return sum(ends, function (v) { return v[k]; }); });
    var size = Math.hypot(mid[0], mid[1], mid[2]);
    var reach = most(ends, function (v) { return Math.acos(Math.min(1, (v[0] * mid[0] + v[1] * mid[1] + v[2] * mid[2]) / size / Math.hypot(v[0], v[1], v[2]))); });
    globe.look(Math.atan2(mid[1], mid[0]) * 180 / Math.PI, Math.asin(mid[2] / size) * 180 / Math.PI, Math.max(1, Math.min(2.4, 0.78 / Math.sin(Math.min(reach, 1.57)))), 2.5);
  }

  globe.onframe = function (dt) {
    if (!playing) return false;
    var route = playing.list[playing.i], angle = globe.shape(route).angle;
    var time = state.view === "vietnam" ? 1.1 : 0.8 + angle * 0.9;
    playing.t = globe.still ? 1 : Math.min(1, playing.t + dt / time);
    if (globe.still) playing.wait = (playing.wait || 0) + dt;
    if (playing.tour && scene().follow) {
      var at = globe.along(route, playing.t);
      globe.goal = { lon: at[0], lat: at[1] * 0.75, zoom: Math.max(1, Math.min(1.7, 1.8 - angle * 0.5)) };
      globe.speed = 2.6;
      if (globe.still) globe.view = Object.assign({}, globe.goal);
    }
    if (playing.t >= 1 && (!globe.still || playing.wait > 1.4)) {
      if (playing.i < playing.list.length - 1) {
        playing.i++;
        playing.t = playing.wait = 0;
        say(playing.list[playing.i].text);
      } else {
        var tour = playing.tour;
        stop();
        if (tour) home();
      }
    }
    paint();
    return true;
  };

  globe.ondrag = function () { if (playing && playing.tour) stop(); };

  globe.onpick = function (found) {
    var id = (found.place || found.route).id;
    if (state.view === "flights") { if (found.place) choosePlace(id); else chooseTrip(id); }
    else if (id === "HAN") { if (state.view === "vietnam") open("hanoi", true); }
    else if (state.view === "stays") chooseStay(id);
    else if (state.view === "vietnam") chooseLocal(id);
    else chooseWish(id);
  };

  $("play").addEventListener("click", function () {
    if (playing && playing.tour) { stop(); home(); return; }
    state.trip = state.place = state.local = null;
    state.filter = "all";
    if (state.view === "flights") drawFlights();
    if (state.view === "vietnam") mark("[data-local]", "local", null);
    fly(scene().routes, true);
  });

  function mark(selector, key, value) {
    all(selector).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset[key] === String(value))); });
  }

  /* ---------- Flights ---------- */

  function chooseTrip(id) {
    state.trip = state.trip === id ? null : id;
    playing = null;
    drawFlights();
    if (state.trip === null) { stop(); home(); return; }
    var routes = flightRoutes.filter(function (r) { return r.id === id; });
    frame(routes);
    idle();
    if (globe.still) paint(); else { fly(routes, false); idle(); }
  }

  function choosePlace(code) {
    state.place = state.place === code ? null : code;
    state.trip = null;
    playing = null;
    drawFlights();
    stop();
    if (state.place) globe.look(AIRPORTS[code][3], AIRPORTS[code][2] * 0.8, 1.1, 2.5); else home();
  }

  function ticket(t) {
    var note = [t.back ? t.back === 2 ? "Round trip, return assumed" : "Round trip" : "", t.note].filter(Boolean).join(". ");
    var on = state.trip === t.id;
    return '<button type="button" class="ticket' + (t.school ? " school" : "") + '" data-trip="' + t.id + '" aria-pressed="' + on + '">' +
      '<span class="ticket-top"><b>' + t.when + "</b><span>" + (t.school ? "US school" : "Travel") + "</span></span>" +
      '<span class="ticket-codes">' + t.path.join(t.back ? " <i>⇄</i> " : " <i>→</i> ") + "</span>" +
      '<span class="ticket-cities">' + t.title + "</span>" +
      '<span class="ticket-note">' + note + "</span>" +
      '<span class="ticket-stub"><span>' + plural(t.legs.length, "flight") + "</span><span>" + num(t.km) + " km</span><span>" + hours(t.h) + "</span></span>" +
      (on ? '<span class="ticket-legs">' + t.legs.map(function (l) { return "<span><b>" + l.a + " → " + l.b + "</b><span>" + num(l.km) + " km</span><span>" + hours(l.h) + "</span></span>"; }).join("") + "</span>" : "") +
      "</button>";
  }

  function drawFlights() {
    var shown = trips.filter(function (t) {
      return (state.filter === "all" || t.school === (state.filter === "school")) && (!state.place || t.path.indexOf(state.place) >= 0);
    }).sort(function (a, b) { return state.sort === "km" ? b.km - a.km : state.sort === "h" ? b.h - a.h : a.id - b.id; });
    $("tickets").innerHTML = shown.map(ticket).join("") || "<p>No trips match.</p>";
    $("ticket-count").innerHTML = shown.length + " of " + trips.length + " trips" + (state.place ? ' through ' + city(state.place) + ' <button type="button" class="link" data-airport="' + state.place + '">Show all airports</button>' : "");

    var school = trips.filter(function (t) { return t.school; }).length;
    function option(key, value, label) {
      return '<button type="button" class="chip" data-' + key + '="' + value + '" aria-pressed="' + (state[key] === value) + '">' + label + "</button>";
    }
    $("ticket-controls").innerHTML =
      '<span role="group" aria-label="Filter">' + option("filter", "all", "All " + trips.length) + option("filter", "travel", "Travel " + (trips.length - school)) + option("filter", "school", "US school " + school) + "</span>" +
      '<span role="group" aria-label="Sort by">' + option("sort", "date", "Date") + option("sort", "km", "Distance") + option("sort", "h", "Air time") + "</span>";

    mark("#airports [data-airport]", "airport", state.place);
    all("#timeline [data-trip]").forEach(function (b) {
      var t = trips[+b.dataset.trip];
      b.setAttribute("aria-pressed", String(state.trip === t.id));
      b.classList.toggle("off", state.trip === null ? shown.indexOf(t) < 0 : state.trip !== t.id);
    });
  }

  function buildFlights() {
    var months = 13 * 12, tallest = most(trips, function (t) { return t.km; });
    function span(from, to, name, kind) {
      return '<div class="' + kind + '" style="left: ' + from / months * 100 + "%; width: " + (to - from) / months * 100 + '%">' + name + "</div>";
    }
    var years = "";
    for (var y = 2014; y <= 2026; y++) years += '<span class="year" style="left: ' + (y - 2014) / 13 * 100 + '%">' + y + "</span>";
    $("timeline").innerHTML = span(36, 65, "Phoenix, AZ", "lived") + span(67, 72, "Ohio", "lived") + span(72, 132, "No flights 2020–2024", "gap") + years +
      trips.map(function (t) {
        var name = t.when + ": " + t.title + ", " + num(t.km) + " km";
        return '<button type="button" data-trip="' + t.id + '" class="' + (t.school ? "school" : "") + '" title="' + name + '" aria-label="' + name + '" style="left: ' + (t.month + 0.5) / months * 100 + "%; --h: " + Math.max(0.08, t.km / tallest) + '"></button>';
      }).join("");

    $("airports").innerHTML = airports.map(function (a) {
      var when = a.kind === "Home" ? "Every trip" : a.kind === "Transit" ? "×" + a.transits : a.kind === "Lived" ? a.years[0] + (a.years.length > 1 ? "–" + a.years[a.years.length - 1] : "") : a.years.join(", ");
      if (a.transits && a.kind !== "Transit") when += ", transit ×" + a.transits;
      return '<button type="button" class="airport" data-airport="' + a.code + '"><b>' + a.code + "</b><span>" + a.name + "<small>" + a.country + (a.guess ? ", " + a.guess : "") + "</small></span><span>" +
        (a.kind === "Home" ? "Home base" : a.kind) + "<small>" + when + "</small></span><strong>" + a.landings + "</strong></button>";
    }).join("");

    var count = {};
    legs.forEach(function (l) {
      var key = [l.a, l.b].sort().join();
      count[key] = count[key] || { a: l.a < l.b ? l.a : l.b, b: l.a < l.b ? l.b : l.a, n: 0, km: l.km };
      count[key].n++;
    });
    var top = Object.values(count).sort(function (a, b) { return b.n - a.n || b.km - a.km; }).slice(0, 5);
    $("routes").innerHTML = top.map(function (r) { return bar(city(r.a) + " – " + city(r.b), num(r.km) + " km", r.n / top[0].n, "×" + r.n); }).join("");
    var hubs = airports.filter(function (a) { return a.transits; }).sort(function (a, b) { return b.transits - a.transits; });
    $("hubs").innerHTML = hubs.map(function (a) { return bar(a.name, a.code, a.transits / hubs[0].transits, "×" + a.transits); }).join("");

    var byKm = legs.slice().sort(function (a, b) { return b.km - a.km; }), long = byKm[0], short = byKm[byKm.length - 1];
    function oneWay(t) { return t.back ? t.km / 2 : t.km; }
    var journey = trips.slice().sort(function (a, b) { return oneWay(b) - oneWay(a); })[0];
    var far = codes.map(function (c) { return { c: c, km: Math.round(distance(spot("HAN"), spot(c))) }; }).sort(function (a, b) { return b.km - a.km; })[0];
    var perYear = unique(trips.map(function (t) { return t.year; })).map(function (y) {
      return { y: y, trips: trips.filter(function (t) { return t.year === y; }).length, n: legs.filter(function (l) { return l.trip.year === y; }).length };
    }).sort(function (a, b) { return b.n - a.n; })[0];
    var north = codes.slice().sort(function (a, b) { return AIRPORTS[b][2] - AIRPORTS[a][2]; }), south = north[north.length - 1];
    $("records").innerHTML = [
      ["Longest flight", city(long.a) + " → " + city(long.b), num(long.km) + " km, about " + hours(long.h) + ", " + long.trip.when, long.trip.id],
      ["Longest journey", journey.path.map(city).join(" → "), num(oneWay(journey)) + " km, " + journey.legs.length + " flights, " + journey.when, journey.id],
      ["Shortest flight", city(short.a) + " → " + city(short.b), num(short.km) + " km, about " + hours(short.h), short.trip.id],
      ["Furthest from home", city(far.c), num(far.km) + " km from Hanoi in a straight line"],
      ["Busiest year", perYear.y, perYear.n + " flights, " + perYear.trips + " trips"],
      ["North to south", city(north[0]) + " – " + city(south), AIRPORTS[north[0]][2].toFixed(1) + "°N to " + AIRPORTS[south][2].toFixed(1) + "°N"]
    ].map(function (r) {
      var inside = "<span>" + r[0] + "</span><strong>" + r[1] + "</strong><small>" + r[2] + "</small>";
      return r.length > 3 ? '<button type="button" data-trip="' + r[3] + '" data-show>' + inside + "</button>" : "<div>" + inside + "</div>";
    }).join("");
  }

  /* ---------- Stays ---------- */

  function chooseStay(i) {
    state.stay = scenes.stays.places.find(function (p) { return p.name === STAYS[i].short; }).id;
    mark("[data-stay]", "stay", i);
    globe.look(STAYS[i].at[1], STAYS[i].at[0], 2, 2.5);
    say(STAYS[i].place.replace(/ · /g, ", ") + ": " + STAYS[i].when + ", " + STAYS[i].len.replace("~", "about "));
    paint();
  }

  var visits = STAYS.filter(function (s) { return s.kind === "T"; }), lived = STAYS.filter(function (s) { return s.kind === "L"; });
  var days = sum(visits, function (s) { return s.d; }), monthsAway = sum(lived, function (s) { return s.mo; });
  var countries = unique(STAYS.map(function (s) { return s.co; }));

  function buildStays() {
    var tilt = [-3, 2, -1.5, 1, 3, -2, 2.5, -1, 1.5, -2.5, 2, -3];
    $("stamps").innerHTML = STAYS.map(function (s, i) {
      var gap = i && s.y - (STAYS[i - 1].y2 || STAYS[i - 1].y) > 2 ? '<p class="stamp-gap">No trips abroad, 2020–2024</p>' : "";
      return gap + '<button type="button" class="stamp" data-stay="' + i + '" data-ink="' + s.co + '" aria-pressed="false" style="--r: ' + tilt[i % tilt.length] + 'deg">' +
        "<span>" + s.co + "</span><strong>" + s.place.replace(/ · /g, ", ") + "</strong><b>" + s.when + "</b><small>" +
        (s.kind === "L" ? "Lived here " : "") + s.len.replace("~", "about ") + (s.note ? ". " + s.note.replace(/ · /g, ", ") : "") + "</small></button>";
    }).join("");

    $("trip-photos").innerHTML = STAYS.map(function (s, i) {
      return s.photo ? '<section class="trip-photo"><div class="prints">' + Photos.rows(s.photo, 590) + "</div><div><h2>" + s.title + '</h2><p class="trip-when">' + s.place + ", " + s.when + "</p><p>" + s.text + "</p>" + (s.photo === "malaysia" ? '<p><a href="room.html#suitcase">See what came home in the suitcase</a></p>' : "") + '<button type="button" class="chip" data-stay="' + i + '" aria-pressed="false">Show on the globe</button></div></section>' : "";
    }).join("");

    var rows = countries.map(function (c) {
      function inside(s) { return s.co === c; }
      return { name: c, days: sum(visits.filter(inside), function (s) { return s.d; }), months: sum(lived.filter(inside), function (s) { return s.mo; }) };
    }).sort(function (a, b) { return b.days - a.days; });
    $("countries").innerHTML = rows.map(function (r) {
      return bar(r.name, r.months ? "plus about " + r.months + " months living there" : "", r.days / rows[0].days, r.days + " days");
    }).join("");
  }

  /* ---------- Vietnam ---------- */

  var TYPES = { R: "Resort", A: "Airbnb", F: "Friend’s home", U: "Not recorded" };
  var stays = local.flatMap(function (p) { return p.stays; });

  function chooseLocal(id) {
    state.local = state.local === id ? null : id;
    playing = null;
    mark("[data-local]", "local", state.local);
    stop();
    if (state.local === null) return home();
    var p = local[id], route = scenes.vietnam.routes[id];
    globe.look((p.at[1] + HOME[0]) / 2, (p.at[0] + HOME[1]) / 2, Math.min(20, Math.max(6.6, 3600 / Math.max(p.km, 1) * 1.6)), 2.5);
    if (!globe.still) fly([route], false);
    say(route.text);
  }

  function buildVietnam() {
    $("postcards").innerHTML = local.map(function (p) {
      return '<button type="button" class="postcard" data-local="' + p.id + '" data-show aria-pressed="false"><span class="postmark">' + num(p.km) + "<small>km</small></span><strong>" + p.name + "</strong><span>" + p.province + ", " + p.region + "</span>" +
        p.stays.map(function (s, i) {
          return '<span class="stay type-' + s.type + '"><i></i><span>' + s.name + "<small>" + [p.stays.length > 1 ? "Visit " + (i + 1) : "", s.type === "U" || TYPES[s.type] === s.name ? "" : TYPES[s.type], s.note].filter(Boolean).join(", ") + "</small></span></span>";
        }).join("") + "</button>";
    }).join("");

    var none = local.filter(function (p) { return p.stays.some(function (s) { return s.type === "U"; }); });
    $("unrecorded").textContent = "No stay recorded for " + none.map(function (p) { return p.name + (p.stays.length > 1 ? " ×" + p.stays.length : ""); }).join(", ") + ". Provinces follow the July 2025 merger.";

    $("stay-types").innerHTML = Object.keys(TYPES).map(function (t) {
      var n = stays.filter(function (s) { return s.type === t; }).length;
      return '<div class="type-' + t + '" style="flex-grow: ' + n + '"><i></i><b>' + n + "</b> " + TYPES[t] + "</div>";
    }).join("");
    var resorts = {};
    local.forEach(function (p) {
      p.stays.forEach(function (s) {
        if (s.type === "R") { resorts[s.name] = resorts[s.name] || { name: s.name, where: p.name, n: 0 }; resorts[s.name].n++; }
      });
    });
    var list = Object.values(resorts).sort(function (a, b) { return b.n - a.n; });
    $("properties").innerHTML = list.map(function (r) { return bar(r.name, r.where, r.n / list[0].n, "×" + r.n); }).join("");

    var regions = unique(local.map(function (p) { return p.region; })).map(function (r) {
      var inside = local.filter(function (p) { return p.region === r; });
      return { name: r, n: sum(inside, function (p) { return p.stays.length; }), places: inside.map(function (p) { return p.name; }).join(", ") };
    });
    var top = most(regions, function (r) { return r.n; });
    $("regions").innerHTML = regions.map(function (r) { return bar(r.name, r.places, r.n / top, plural(r.n, "trip")); }).join("");
  }

  /* ---------- Wishlist ---------- */

  function chooseWish(id) {
    state.wish = id;
    playing = null;
    drawWish();
    var route = scenes.wishlist.routes.find(function (r) { return r.id === id; });
    frame([route]);
    paint();
    if (!globe.still) fly([route], false);
    say(route.text);
    history.replaceState(null, "", "#wishlist/" + id);
  }

  // Wishes that have a profile under Interests, Sports
  var SPORTS = { mcr: ["manchester-united", "Manchester United"], fnc: ["cristiano-ronaldo", "Cristiano Ronaldo"], mad: ["cristiano-ronaldo", "Cristiano Ronaldo"] };

  function drawWish() {
    var w = wishes.find(function (x) { return x.id === state.wish; });
    $("wish").innerHTML = '<div class="wish-head"><h2>' + w.name + "</h2><p>" + w.city + ", " + w.co + ". " + num(w.km) + " km from Hanoi, " + w.tz.replace(" · ", ", ") + '.</p><p class="wish-text">' + w.blurb + "</p>" + (SPORTS[w.id] ? '<p class="wish-text"><a href="interests.html#sports/' + SPORTS[w.id][0] + '">' + SPORTS[w.id][1] + "</a></p>" : "") + "</div>" +
      numbers(w.stats).replace("numbers", "numbers four") +
      '<ul class="spots">' + w.spots.map(function (s) {
        return '<li class="' + (/^Stadium/.test(s.kind) ? "stadium" : "") + '"><h3>' + s.name + "</h3><small>" + s.kind.replace(/ · /g, ", ") + "</small><p>" + s.note + "</p>" +
          (s.figs.length ? "<dl>" + s.figs.map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>"; }).join("") + "</dl>" : "") + "</li>";
      }).join("") + "</ul>";
    mark("[data-wish]", "wish", state.wish);
  }

  function buildWishlist() {
    var big = most(wishes, function (w) { return w.popN; }), seats = most(GROUNDS, function (g) { return g[3]; });
    $("cities").innerHTML = wishes.slice().sort(function (a, b) { return b.popN - a.popN; }).map(function (w) {
      return bar(w.short, w.densS + ", " + w.popSrc, w.popN / big, w.popS, 'data-wish="' + w.id + '" data-show');
    }).join("");
    $("grounds").innerHTML = GROUNDS.map(function (g) {
      return bar(g[0], g[1], g[3] / seats, g[4], 'data-wish="' + g[2] + '" data-show' + (g[5] ? ' data-planned' : ""));
    }).join("");
    $("ronaldo").innerHTML = RONALDO.map(function (r) { return "<div><span>" + r[1].replace(" · ", ", ") + "</span><strong>" + r[0] + "</strong><small>" + r[2] + "</small></div>"; }).join("");
  }

  /* ---------- Text beside the globe ---------- */

  var words = {
    flights: function () {
      return "<h2>About " + Math.round(totalHours / 24) + " days in the air</h2><p>" + trips.length + " trips: summers in Russia and Singapore, three years of school in the US, first in Arizona and then in Ohio, and Asia again since 2025.</p>" +
        numbers([
          ["Flights", legs.length, trips.length + " trips, " + codes.length + " airports"],
          ["Distance", num(Math.round(totalKm / 100) * 100) + " km", (totalKm / EARTH).toFixed(1) + "× around the Earth"],
          ["Air time", "~" + Math.round(totalHours) + " h", "Estimated, no layovers"],
          ["Countries", visited.length + passed.length, visited.length + " visited, " + passed.length + " in transit"]
        ]) + '<ul class="legend"><li class="travel-line">Travel</li><li class="school-line">US school</li><li class="gap-line">Transit unknown</li></ul>';
    },
    stays: function () {
      var places = unique(STAYS.flatMap(function (s) { return s.cities || [s.place]; })).length;
      return "<h2>" + days + " days of travel, plus " + monthsAway + " months living in the US</h2><p>Time on the ground rather than in the air. The longest trip was Los Angeles, two weeks over spring break, and Moscow is the only city I have visited twice.</p>" +
        numbers([
          ["Places", places, countries.length + " countries"],
          ["Trips", visits.length, "Not counting school"],
          ["Days traveling", days, "About " + (days / visits.length).toFixed(1) + " per trip"],
          ["Lived abroad", "~" + monthsAway + " mo", lived.map(function (s) { return s.short; }).join(" and ")]
        ]);
    },
    vietnam: function () {
      var resort = stays.filter(function (s) { return s.type === "R"; }).length, known = stays.filter(function (s) { return s.type !== "U"; }).length;
      var far = most(local, function (p) { return p.km; });
      return "<h2>" + stays.length + " trips to " + local.length + " places</h2><p>All from Hanoi, listed north to south with the straight-line distance. " + resort + " of the " + known + " recorded stays were resorts.</p>" +
        '<div class="bars">' + local.map(function (p) { return bar(p.name, "", p.km / far, num(p.km) + " km" + (p.stays.length > 1 ? " ×" + p.stays.length : ""), 'data-local="' + p.id + '" aria-pressed="false"'); }).join("") + "</div>";
    },
    wishlist: function () {
      var far = nearFirst[nearFirst.length - 1].km;
      return "<h2>Five places still on the list</h2><p>Four in Europe and one in South America. Three of them trace Cristiano Ronaldo’s career: Funchal, Old Trafford and the Bernabéu.</p>" +
        '<div class="bars">' + nearFirst.map(function (w) { return bar(w.name, w.co + ", " + w.tzN + " h behind", w.km / far, num(w.km) + " km", 'data-wish="' + w.id + '"'); }).join("") + "</div>";
    }
  };

  /* ---------- Views ---------- */

  function open(view, write) {
    if (!document.querySelector('[data-view="' + view + '"]')) view = "flights";
    state.view = view;
    state.trip = state.place = state.local = state.stay = null;
    state.filter = "all";
    playing = null;
    all("[data-view]").forEach(function (s) { s.hidden = s.dataset.view !== view; });

    var row = document.querySelector('.sub [data-open="' + view + '"]');
    var open = row && row.closest("[data-group-row]").dataset.groupRow;
    all("[data-group-row]").forEach(function (r) { r.hidden = r.dataset.groupRow !== open; });
    all(".tabs .tab").forEach(function (b) {
      var group = b.dataset.group, on = group ? group === open : b.dataset.open === view;
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-current", group ? "true" : "page"); else b.removeAttribute("aria-current");
    });

    var hasGlobe = !!scenes[view];
    $("stage").hidden = !hasGlobe;
    $("timeline-box").hidden = view !== "flights";
    if (hasGlobe) {
      $("stage-text").innerHTML = words[view]();
      globe.places = scenes[view].places;
      globe.routes = scenes[view].routes;
      if (view === "flights") drawFlights();
      if (view === "wishlist") drawWish();
      mark("[data-local]", "local", null);
      mark("[data-stay]", "stay", null);
      paint();
      idle();
      globe.resize();
      home();
    }
    if (write) history.replaceState(null, "", view === "flights" ? location.pathname : "#" + view);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open], [data-trip], [data-airport], [data-filter], [data-sort], [data-stay], [data-local], [data-wish]");
    if (!t) return;
    var d = t.dataset, ticketFocus = t.classList.contains("ticket") ? d.trip : null, chip = t.classList.contains("chip") ? d.filter || d.sort : null;
    if (d.open) return open(d.open, true);
    if (d.trip) { if (!("show" in d) || state.trip !== +d.trip) chooseTrip(+d.trip); }
    else if (d.airport) choosePlace(d.airport);
    else if (d.filter) { state.filter = d.filter; state.trip = null; stop(); drawFlights(); home(); }
    else if (d.sort) { state.sort = d.sort; drawFlights(); }
    else if (d.stay) chooseStay(+d.stay);
    else if (d.local) chooseLocal(+d.local);
    else if (d.wish) chooseWish(d.wish);

    // Lists are redrawn, so give the keyboard its place back; then bring the globe into view if it is off screen.
    var again = ticketFocus !== null ? document.querySelector('.ticket[data-trip="' + ticketFocus + '"]') : chip && all(".chip").find(function (b) { return (b.dataset.filter || b.dataset.sort) === chip; });
    if (again) again.focus({ preventScroll: true });
    if ("show" in d || d.stay || ticketFocus !== null && state.trip !== null) reveal();
  });

  function reveal() {
    var box = $("globe").getBoundingClientRect();
    if (box.bottom < 260 || box.top > window.innerHeight - 260) $("stage").scrollIntoView({ behavior: globe.still ? "auto" : "smooth" });
  }

  function route() {
    var parts = location.hash.slice(1).split("/");
    if (parts[0] === "akihabara") parts[0] = "japan";   // the old name of the view
    if (parts[0] === "wishlist" && wishes.some(function (w) { return w.id === parts[1]; })) state.wish = parts[1];
    open(parts[0] || "flights", false);
  }

  buildFlights();
  buildStays();
  buildVietnam();
  buildWishlist();
  route();
  window.addEventListener("hashchange", route);

  // The first visit starts the log by itself, unless motion is unwelcome or something was already picked.
  if (state.view === "flights" && !globe.still) {
    setTimeout(function () {
      if (state.view === "flights" && !playing && !narrowed() && globe.shown && window.scrollY < 200) fly(flightRoutes, true);
    }, 3200);
  }
})();
