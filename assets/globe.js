// A small globe drawn on a canvas: coastlines, places, and routes that arc over the surface.
// It draws land only, no national borders. Needs LAND from land.js.
//
//   var globe = new Globe(canvas);
//   globe.places = [{ id, lon, lat, name, kind }];   kind: home, main, minor
//   globe.routes = [{ id, a: [lon, lat], b: [lon, lat], color, dash, alpha, part, wide }];
//   globe.look(lon, lat, zoom);

var Globe = (function () {
  var RAD = Math.PI / 180, TURN = Math.PI * 2, STEPS = 40;
  var OCEAN = "#350d0d", COAST = "#8f3527", GRID = "rgb(245 230 208 / 0.07)", RIM = "#6d2119";

  // Vietnam's two archipelagos. Their islands are too small for the coastlines in land.js,
  // so each one is drawn as a dot: [lon, lat]. The name goes under the group at `label`.
  var ARCHIPELAGOS = [
    { name: "Quần đảo Hoàng Sa", label: [112.0, 15.55], islands: [
      [112.339, 16.834], [112.27, 16.98], [112.33, 16.93], [112.733, 16.667], [111.608, 16.534], [111.589, 16.506],
      [111.711, 16.45], [111.73, 16.465], [111.505, 16.448], [111.202, 15.785], [112.54, 16.05], [111.5, 17.08]
    ] },
    { name: "Quần đảo Trường Sa", label: [113.6, 7.55], islands: [
      [111.92, 8.645], [111.67, 8.667], [112.22, 8.85], [112.92, 7.892], [113.7, 8.97], [112.89, 9.55], [114.331, 11.429],
      [114.354, 11.454], [114.285, 11.053], [114.425, 10.668], [114.366, 10.18], [114.479, 10.375], [114.366, 10.377],
      [114.329, 9.886], [115.802, 10.733], [115.824, 10.818], [113.85, 7.98], [115.1, 9.75]
    ] }
  ];

  function vector(lon, lat) {
    var a = lon * RAD, b = lat * RAD;
    return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
  }

  function wrap(angle) {
    return angle - TURN * Math.round(angle / TURN);
  }

  function wrapDegrees(d) {
    return d - 360 * Math.round(d / 360);
  }

  function readLand() {
    return LAND.trim().split("\n").map(function (line) {
      var lake = line[0] === "~", x = 0, y = 0;
      var points = (lake ? line.slice(1) : line).split(" ").map(function (step) {
        var pair = step.split(",");
        x += +pair[0];
        y += +pair[1];
        return vector(x / 100, y / 100);
      });
      return { lake: lake, points: points };
    });
  }

  // Points of a route, lifted off the surface and bowed sideways so repeated flights fan out.
  function arc(a, b, bow) {
    var p = vector(a[0], a[1]), q = vector(b[0], b[1]);
    var dot = Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]);
    var angle = Math.acos(dot), s = Math.sin(angle) || 1;
    var side = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    var out = [];
    for (var i = 0; i <= STEPS; i++) {
      var t = i / STEPS, u = Math.sin((1 - t) * angle) / s, v = Math.sin(t * angle) / s;
      var lift = 1 + Math.sin(t * Math.PI) * angle * 0.11, lean = Math.sin(t * Math.PI) * bow * angle;
      out.push([0, 1, 2].map(function (k) { return (p[k] * u + q[k] * v + side[k] / s * lean) * lift; }));
    }
    out.angle = angle;
    return out;
  }

  function Globe(canvas) {
    var self = this;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.land = readLand();
    this.places = [];
    this.routes = [];
    this.view = { lon: 40, lat: 20, zoom: 1 };
    this.goal = { lon: 105.8, lat: 21, zoom: 1 };
    this.speed = 3;
    this.marker = null;       // { route, t, plane }
    this.onframe = null;      // called with seconds since the last frame
    this.onpick = null;       // called with { place } or { route }
    this.still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.shown = true;
    this.last = 0;

    new ResizeObserver(function () { self.resize(); }).observe(canvas);
    new IntersectionObserver(function (entries) {
      self.shown = entries[0].isIntersecting;
      self.wake();
    }).observe(canvas);
    this.listen();
    this.resize();
  }

  Globe.prototype.look = function (lon, lat, zoom, speed) {
    this.goal = { lon: lon, lat: Math.max(-60, Math.min(60, lat)), zoom: zoom || 1 };
    this.speed = speed || 3;
    if (this.still) this.view = Object.assign({}, this.goal);
    this.wake();
  };

  Globe.prototype.resize = function () {
    var box = this.canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
    if (!box.width) return;
    this.width = box.width;
    this.height = box.height;
    this.canvas.width = Math.round(box.width * ratio);
    this.canvas.height = Math.round(box.height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.draw();
  };

  // Frames run only while something moves and the globe is on screen.
  Globe.prototype.wake = function () {
    var self = this;
    if (this.frame || !this.shown) return;
    this.last = 0;
    this.frame = requestAnimationFrame(function step(now) {
      var dt = self.last ? Math.min(0.05, (now - self.last) / 1000) : 0.016;
      self.last = now;
      var busy = self.onframe ? self.onframe(dt) : false;
      busy = self.move(dt) || busy;
      self.draw();
      self.frame = busy && self.shown ? requestAnimationFrame(step) : 0;
    });
  };

  Globe.prototype.move = function (dt) {
    var v = this.view, g = this.goal, k = 1 - Math.exp(-dt * this.speed);
    var dLon = wrapDegrees(g.lon - v.lon), dLat = g.lat - v.lat, dZoom = g.zoom / v.zoom;
    v.lon += dLon * k;
    v.lat += dLat * k;
    v.zoom *= Math.pow(dZoom, k);
    return Math.abs(dLon) + Math.abs(dLat) > 0.02 || Math.abs(dZoom - 1) > 0.002;
  };

  Globe.prototype.project = function (p) {
    var c = this.cam, t = c.cosLon * p[0] + c.sinLon * p[1];
    return [
      c.x + c.r * (c.cosLon * p[1] - c.sinLon * p[0]),
      c.y - c.r * (c.cosLat * p[2] - c.sinLat * t),
      c.cosLat * t + c.sinLat * p[2]
    ];
  };

  // Points past the horizon are pushed out to the rim, and the outline follows the rim between them.
  Globe.prototype.fillRing = function (ring) {
    var ctx = this.ctx, c = this.cam, points = ring.points, n = points.length;
    var turn = 0, before = null, hidden = false, any = false, first;
    ctx.beginPath();
    for (var i = 0; i <= n; i++) {
      var s = this.project(points[i % n]), angle = Math.atan2(s[1] - c.y, s[0] - c.x), back = s[2] < 0;
      var delta = before === null ? 0 : wrap(angle - before);
      if (!back) any = true;
      if (before === null) {
        if (back) ctx.moveTo(c.x + c.r * Math.cos(angle), c.y + c.r * Math.sin(angle));
        else ctx.moveTo(s[0], s[1]);
      } else if (back && hidden) {
        ctx.arc(c.x, c.y, c.r, before, before + delta, delta < 0);
      } else if (back) {
        ctx.lineTo(c.x + c.r * Math.cos(angle), c.y + c.r * Math.sin(angle));
      } else {
        ctx.lineTo(s[0], s[1]);
      }
      turn += delta;
      before = angle;
      hidden = back;
    }
    if (!any) return;
    if (turn > 3) {           // the ring surrounds the far side of the globe
      ctx.moveTo(c.x + c.r, c.y);
      ctx.arc(c.x, c.y, c.r, 0, TURN);
    }
    ctx.fillStyle = ring.lake ? OCEAN : COAST;
    ctx.fill("evenodd");
  };

  // The islands are always on the map; their names appear once Vietnam fills it.
  Globe.prototype.drawArchipelagos = function () {
    var ctx = this.ctx, self = this, zoom = this.view.zoom, width = this.width;
    this.names = [];
    ARCHIPELAGOS.forEach(function (group) {
      group.v = group.v || group.islands.map(function (p) { return vector(p[0], p[1]); });
      ctx.fillStyle = zoom > 3 ? "#e0795f" : COAST;
      group.v.forEach(function (v) {
        var s = self.project(v);
        if (s[2] <= 0) return;
        ctx.beginPath();
        ctx.arc(s[0], s[1], Math.max(0.8, Math.min(4, zoom * 0.32)), 0, TURN);
        ctx.fill();
      });
      var at = self.project(vector(group.label[0], group.label[1]));
      if (zoom < 3 || at[2] <= 0 || at[0] < 0 || at[0] > width) return;
      ctx.font = 'italic 600 13px "Segoe UI", system-ui, sans-serif';
      var w = ctx.measureText(I18N.t(group.name)).width, x = Math.max(6, Math.min(width - w - 6, at[0] - w / 2));
      ctx.lineJoin = "round";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgb(28 8 8 / 0.85)";
      ctx.strokeText(I18N.t(group.name), x, at[1] + 5);
      ctx.fillStyle = "#f5e6d0";
      ctx.fillText(I18N.t(group.name), x, at[1] + 5);
      self.names.push([x, at[1] - 8, x + w, at[1] + 9]);
    });
  };

  Globe.prototype.drawGrid = function () {
    var ctx = this.ctx, self = this;
    function line(at) {
      var pen = false;
      for (var i = 0; i <= 72; i++) {
        var s = self.project(at(i / 72));
        if (s[2] < 0) { pen = false; continue; }
        if (pen) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]);
        pen = true;
      }
    }
    ctx.beginPath();
    for (var lon = 0; lon < 360; lon += 30) line(function (t) { return vector(lon, t * 160 - 80); });
    for (var lat = -60; lat <= 60; lat += 30) line(function (t) { return vector(t * 360, lat); });
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  Globe.prototype.shape = function (route) {
    if (!route.points) route.points = arc(route.a, route.b, route.bow || 0);
    return route.points;
  };

  Globe.prototype.seen = function (s) {
    return s[2] > 0 || Math.hypot(s[0] - this.cam.x, s[1] - this.cam.y) > this.cam.r;
  };

  Globe.prototype.drawRoute = function (route) {
    var ctx = this.ctx, points = this.shape(route), end = (route.part === undefined ? 1 : route.part) * STEPS;
    if (end <= 0 || !route.alpha) return;
    var pen = false;
    ctx.beginPath();
    for (var i = 0; i <= Math.ceil(end); i++) {
      var p = points[i];
      if (i > end) {
        var q = points[i - 1], f = end - (i - 1);
        p = [q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f, q[2] + (p[2] - q[2]) * f];
      }
      var s = this.project(p);
      if (!this.seen(s)) { pen = false; continue; }
      if (pen) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]);
      pen = true;
    }
    ctx.globalAlpha = route.alpha;
    ctx.setLineDash(route.dash ? [6, 6] : []);
    ctx.lineWidth = route.wide ? 3 : 1.8;
    ctx.strokeStyle = route.color;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  };

  // Where a traveller is at t (0 to 1) along a route, as [lon, lat].
  Globe.prototype.along = function (route, t) {
    var points = this.shape(route), i = Math.min(STEPS - 1, Math.floor(t * STEPS)), f = t * STEPS - i;
    var p = points[i], q = points[i + 1], v = [0, 1, 2].map(function (k) { return p[k] + (q[k] - p[k]) * f; });
    return [Math.atan2(v[1], v[0]) / RAD, Math.asin(v[2] / Math.hypot(v[0], v[1], v[2])) / RAD, v];
  };

  Globe.prototype.drawMarker = function () {
    var m = this.marker, ctx = this.ctx;
    if (!m) return;
    var s = this.project(this.along(m.route, m.t)[2]);
    if (!this.seen(s)) return;
    var a = this.project(this.along(m.route, Math.max(0, m.t - 0.02))[2]);
    var b = this.project(this.along(m.route, Math.min(1, m.t + 0.02))[2]);
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "rgb(0 0 0 / 0.6)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    if (m.plane) {
      ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      [[15, 0], [11, 2], [4, 2], [-3, 13], [-6, 13], [-3, 2], [-10, 2], [-13, 6], [-15, 6], [-13, 0]].forEach(function (p, i) {
        if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
      });
      [[-15, -6], [-13, -6], [-10, -2], [-3, -2], [-6, -13], [-3, -13], [4, -2], [11, -2]].forEach(function (p) { ctx.lineTo(p[0], p[1]); });
      ctx.closePath();
    } else {
      ctx.arc(0, 0, 7, 0, TURN);
    }
    ctx.fill();
    ctx.restore();
  };

  Globe.prototype.drawPlaces = function () {
    var ctx = this.ctx, self = this, taken = this.names.slice(), width = this.width;
    var rank = { home: 0, main: 1, minor: 2 };
    var order = this.places.slice().sort(function (a, b) {
      return (b.on ? 1 : 0) - (a.on ? 1 : 0) || rank[a.kind] - rank[b.kind];
    });
    function radius(place) { return place.on ? 7 : place.kind === "minor" ? 3.5 : 5; }

    // Dots first, so that labels can keep clear of all of them.
    order.forEach(function (place) {
      var s = self.project(place.v || (place.v = vector(place.lon, place.lat)));
      place.at = s[2] > 0.03 ? s : null;
      if (!place.at) return;
      var r = radius(place);
      ctx.globalAlpha = place.dim ? 0.35 : 1;
      ctx.beginPath();
      ctx.arc(s[0], s[1], r, 0, TURN);
      ctx.fillStyle = place.kind === "minor" ? OCEAN : place.kind === "home" || place.on ? "#f0c36d" : "#fff";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = place.kind === "minor" ? "#f5e6d0" : "#1c0808";
      ctx.stroke();
      if (place.kind === "home") {
        ctx.beginPath();
        ctx.arc(s[0], s[1], r + 4, 0, TURN);
        ctx.strokeStyle = "#f0c36d";
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      taken.push([s[0] - r, s[1] - r, s[0] + r, s[1] + r]);
    });

    order.forEach(function (place) {
      var s = place.at, r = radius(place);
      if (!s) return;
      ctx.globalAlpha = place.dim ? 0.35 : 1;

      // A label goes right, left, above or below, wherever it covers nothing. No room, no label.
      ctx.font = (place.kind === "minor" && !place.on ? "400 13px" : "600 14px") + ' "Segoe UI", system-ui, sans-serif';
      var w = ctx.measureText(I18N.t(place.name)).width, gap = r + 7;
      var spots = [[s[0] + gap, s[1] - 8], [s[0] - gap - w, s[1] - 8], [s[0] - w / 2, s[1] - gap - 16], [s[0] - w / 2, s[1] + gap - 2], [s[0] + r + 2, s[1] - gap - 14], [s[0] + r + 2, s[1] + gap - 5]];
      for (var i = 0; i < spots.length; i++) {
        var box = [spots[i][0], spots[i][1], spots[i][0] + w, spots[i][1] + 17];
        if (box[0] < 4 || box[2] > width - 4) continue;
        if (taken.some(function (t) { return box[0] < t[2] + 2 && box[2] > t[0] - 2 && box[1] < t[3] && box[3] > t[1]; })) continue;
        taken.push(box);
        ctx.lineJoin = "round";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgb(28 8 8 / 0.85)";
        ctx.strokeText(I18N.t(place.name), box[0], box[1] + 13);
        ctx.fillStyle = "#fff";
        ctx.fillText(I18N.t(place.name), box[0], box[1] + 13);
        break;
      }
      ctx.globalAlpha = 1;
    });
  };

  Globe.prototype.draw = function () {
    if (!this.width) return;
    var ctx = this.ctx, v = this.view, self = this;
    var c = this.cam = {
      x: this.width / 2, y: this.height / 2,
      r: Math.min(this.width, this.height) / 2 * 0.9 * v.zoom,
      sinLon: Math.sin(v.lon * RAD), cosLon: Math.cos(v.lon * RAD),
      sinLat: Math.sin(v.lat * RAD), cosLat: Math.cos(v.lat * RAD)
    };
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, TURN);
    ctx.fillStyle = OCEAN;
    ctx.fill();
    this.land.forEach(function (ring) { self.fillRing(ring); });
    this.drawGrid();
    this.drawArchipelagos();
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, TURN);
    ctx.strokeStyle = RIM;
    ctx.lineWidth = 2;
    ctx.stroke();
    this.routes.forEach(function (route) { self.drawRoute(route); });
    this.drawPlaces();
    this.drawMarker();
  };

  Globe.prototype.hit = function (x, y) {
    var self = this, best = null, near = 16;
    this.places.forEach(function (place) {
      if (!place.at) return;
      var d = Math.hypot(place.at[0] - x, place.at[1] - y);
      if (d < near) { near = d; best = { place: place }; }
    });
    if (best) return best;
    near = 9;
    this.routes.forEach(function (route) {
      if (!route.alpha) return;
      self.shape(route).forEach(function (p) {
        var s = self.project(p), d = Math.hypot(s[0] - x, s[1] - y);
        if (d < near && self.seen(s)) { near = d; best = { route: route }; }
      });
    });
    return best;
  };

  // Drag to turn the globe; a press without a drag picks a place or a route.
  Globe.prototype.listen = function () {
    var self = this, canvas = this.canvas, from = null;
    canvas.addEventListener("pointerdown", function (e) {
      from = { x: e.clientX, y: e.clientY, lon: self.view.lon, lat: self.view.lat, moved: false };
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!from) {
        var box = canvas.getBoundingClientRect();
        canvas.style.cursor = self.hit(e.clientX - box.left, e.clientY - box.top) ? "pointer" : "grab";
        return;
      }
      var dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!from.moved && Math.hypot(dx, dy) < 5) return;
      if (!from.moved) {
        from.moved = true;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = "grabbing";
        if (self.ondrag) self.ondrag();
      }
      var k = 1 / RAD / self.cam.r;
      self.look(from.lon - dx * k, from.lat + dy * k, self.goal.zoom, 30);
    });
    canvas.addEventListener("pointerup", function (e) {
      if (from && !from.moved && self.onpick) {
        var box = canvas.getBoundingClientRect(), found = self.hit(e.clientX - box.left, e.clientY - box.top);
        if (found) self.onpick(found);
      }
      from = null;
    });
    canvas.addEventListener("pointercancel", function () { from = null; });
  };

  return Globe;
})();
