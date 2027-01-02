    /* ================= карточки песочницы: игрок с опорой в любой точке кадра и следы коньков =================
       Часть слоя нырка, встаёт внутрь DV3 при сборке песочницы (sborka.py). В игру не входит.
       view.cards: { im, sx, sy, sw, sh, ax, ay, x, y, s, dx, dy, puck, under }: кусок листа im, опора (ax, ay) встаёт в точку льда (x, y), s масштаб, dx и dy сдвиг в точках рисунка.
       Карточка стоит лицом к камере, каждая точка рисунка на экране одного размера. Чтобы точки ниже опоры не ушли под лёд, вся карточка сдвинута по лучам взгляда к камере
       и во столько же раз уменьшена: на экране это не меняет ничего. В отражение идёт отдельная карточка, стоящая прямо.
       puck: карточка шайбы, чуть ближе к камере, чем игрок; с under чуть дальше, то есть под ним (так велит пакет v5.4).
       view.marks: { a: [x, y], b: [x, y], w, k }: отрезок следа на льду, k прозрачность. */
    var PK = { B: null, s: null };
    function pkSpot(cam, q, dx, dy) { // точка льда, которая видна под точкой рисунка (dx, dy) от опоры: куда лёг след, где лежит шайба
      var X = [0, 1, 2].map(function (i) { return [q.x, q.y, 0][i] + cam.r[i] * dx * q.s - cam.u[i] * dy * q.s; }), t = cam.z / Math.max(1, cam.z - X[2]), gx = cam.x + (X[0] - cam.x) * t, gy = cam.y + (X[1] - cam.y) * t, fx = Math.sin(cam.yaw), fy = -Math.cos(cam.yaw), d = (gx - q.x) * fx + (gy - q.y) * fy, e = cl(d, -14 * q.s, 14 * q.s) - d;
      return [gx + fx * e, gy + fy * e]; }
    function pkCards(view, cmds, cam, sh) {
      DIVE.pkCam = cam; DIVE.pkOut = []; if (!view.cards) return; if (PK.s !== sh) { PK.s = sh; PK.B = new Batch(true); } var B = PK.B, mk = [], cd = [], put = function (L, t, o, f) { var a = B.cnt(); f(); var n = B.cnt() - a, c = { k: 'tex', b: B, t: t, o: a, n: n }, k; for (k in o) c[k] = o[k]; if (n) L.push(c); };
      put(mk, null, { blend: true, nr: 1 }, function () { (view.marks || []).forEach(function (m) { var dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], L = Math.hypot(dx, dy); if (L < 0.01) return; var nx = -dy / L * m.w / 2, ny = dx / L * m.w / 2, z = 0.24; B.quad([[m.a[0] + nx, m.a[1] + ny, z], [m.b[0] + nx, m.b[1] + ny, z], [m.b[0] - nx, m.b[1] - ny, z], [m.a[0] - nx, m.a[1] - ny, z]], [0.3, 0.42, 0.62, m.k]); }); });
      view.cards.forEach(function (q) { var im = q.im, W = im.naturalWidth || im.width, H = im.naturalHeight || im.height; if (!W) return; var s = q.s, t = sprTex(im), uv = function (rows) { return [[q.sx / W, q.sy / H], [(q.sx + q.sw) / W, q.sy / H], [(q.sx + q.sw) / W, (q.sy + rows) / H], [q.sx / W, (q.sy + rows) / H]]; };
        var x0 = q.dx - q.ax, x1 = x0 + q.sw, y0 = q.dy - q.ay, y1 = y0 + q.sh, low = Math.max(y1, 17), f = Math.min(1, (cam.z - 0.5) / (cam.z + low * s * cam.u[2])) * (q.puck ? q.under ? 1.002 : 0.998 : 1), C = [cam.x, cam.y, cam.z];
        var at = function (dx, dy) { return [0, 1, 2].map(function (i) { var w = [q.x, q.y, 0][i] + cam.r[i] * dx * s - cam.u[i] * dy * s; return C[i] + (w - C[i]) * f; }); }, V = [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
        put(cd, t, { nr: 1 }, function () { B.quad(V, null, uv(q.sh)); });
        // отражение: стоит прямо от опоры; шайба лежит на своём месте льда
        if (q.puck) { var g = pkSpot(cam, q, (x0 + x1) / 2, y1), hw = q.sw * s / 2; put(cd, t, { ro: 1 }, function () { B.quad([[g[0] - cam.r[0] * hw, g[1] - cam.r[1] * hw, q.sh * s], [g[0] + cam.r[0] * hw, g[1] + cam.r[1] * hw, q.sh * s], [g[0] + cam.r[0] * hw, g[1] + cam.r[1] * hw, 0], [g[0] - cam.r[0] * hw, g[1] - cam.r[1] * hw, 0]], null, uv(q.sh)); }); }
        else { var rows = Math.min(q.sh, q.ay + 1), z1 = rows * s, X = function (dx) { return [q.x + cam.r[0] * dx * s, q.y + cam.r[1] * dx * s]; }, a = X(x0), b = X(x1); put(cd, t, { ro: 1 }, function () { B.quad([[a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], 0], [a[0], a[1], 0]], null, uv(rows)); }); }
        var p0 = proj(V[0][0], V[0][1], V[0][2]), p2 = proj(V[2][0], V[2][1], V[2][2]), pq = proj(q.x, q.y, 0); if (p0 && p2 && pq) { var kx = -x0 / q.sw, ky = -y0 / q.sh; DIVE.pkOut.push({ x: p0[0] + (p2[0] - p0[0]) * kx, y: p0[1] + (p2[1] - p0[1]) * ky, gx: pq[0], gy: pq[1], px: (p2[0] - p0[0]) / q.sw, top: p0[1], w: RW, h: RH, puck: !!q.puck }); } });
      B.up(); var i, ice = -1, at0 = cmds.length; for (i = 0; i < cmds.length; i++) if (cmds[i].k === 'tex' && cmds[i].t === TX.ground) { ice = i; break; } for (i = 0; i < cmds.length; i++) if (cmds[i].b === sh) { at0 = i; break; }
      cd.forEach(function (c, j) { cmds.splice(at0 + j, 0, c); }); if (ice >= 0) mk.forEach(function (c) { cmds.splice(ice + 1, 0, c); }); }
    function pkAfter(cmds) { for (var i = cmds.length - 1; i >= 0; i--) if (cmds[i].ro) cmds.splice(i, 1); }   // карточки «только для отражения» в сам кадр не идут
    DIVE.pkSpot = function (q, dx, dy) { return DIVE.pkCam ? pkSpot(DIVE.pkCam, q, dx, dy) : [q.x + dx * q.s, q.y]; };
