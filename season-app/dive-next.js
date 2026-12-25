  /* ===== НЫРОК КАМЕРЫ (25 декабря 2026): когда начинается прицеливание, камера уходит из вида сверху в голову героя, после броска возвращается.
     Только картинка: правила, время и управление матча не меняются. Перенос из песочницы «Сюжетный матч с нырком» (nyrok/pesochnica-2-ishodniki-25dec).
     Подключает patch-dive.py; выключатель в настройках (S.dive); без WebGL и при любой ошибке слоя матч рисуется как раньше.
     Описание, список исправленных ошибок и замеры: docs/nyrok-kamery-25dec.md. Проверка: node divecheck.js.
     Часть 1: 3D-слой на WebGL 1 (DV3). Часть 2: связка с рисованием матча (dv*). ===== */
  var DV3 = (function () {
    var DIVE = { ok: false, why: '', st: { n: 0, ms: 0, worst: 0, dives: 0, bakeMs: 0, tris: 0 }, opt: { sound: function () { return true; }, ac: null, finish: false, hold: null, keep: false } };
    var PI = Math.PI;
    function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
    function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
    function lerp(a, b, k) { return a + (b - a) * k; }
    function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

    /* ================= руки с клюшкой: трубы и эллипсоиды (перенос из первой песочницы) ================= */
    var NM = 0, RPL = [];
    var ramp = function () { var c = [].slice.call(arguments), r = { i: NM++, c: c }; RPL.push(r); return r; };
    var RP = { kit: ramp('#0b5f6b', '#17a7b8', '#2ce8f5'), white: ramp('#c0cbdc', '#ffffff'), navy: ramp('#181425', '#262b44', '#3a4466'), ink2: ramp('#181425', '#1f1b30'), steel: ramp('#8b9bb4', '#dfe9f5'), wood: ramp('#8a4836', '#b86f50') };
    var REC = null, CID = 0, Bs = null;
    var nrm = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    var wp = function (p) { return [Bs.o[0] + Bs.R[0] * p[0] + Bs.F[0] * p[1], Bs.o[1] + Bs.R[1] * p[0] + Bs.F[1] * p[1], p[2]]; }, wn = function (n) { return [Bs.R[0] * n[0] + Bs.F[0] * n[1], Bs.R[1] * n[0] + Bs.F[1] * n[1], n[2]]; };
    function vert(p, n) { var q = wp(p), m = wn(n); return [q[0], q[1], q[2], m[0], m[1], m[2]]; }
    function face(a, b, c, t) { if (!t) return; var r = REC, m = t.i, k, v; for (k = 0; k < 3; k++) { v = k === 0 ? a : k === 1 ? b : c; r.push(v[0], v[1], v[2], v[3], v[4], v[5], m, CID); } }
    var setId = function (v) { CID = v; };
    var gridTri = function (V, n, m, t) { for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) { var a = V[i][j], b = V[i][(j + 1) % m], c = V[i + 1][(j + 1) % m], d = V[i + 1][j]; var T = typeof t === 'function' ? t(i, j) : t; if (!T) continue; face(a, c, b, T); face(a, d, c, T); } };
    var pw = function (v, e) { return Math.sign(v) * Math.pow(Math.abs(v), e); };
    function tube(P, mats, o) {
      o = o || {}; var m = o.m || 12, e = o.e || 1, V = [], i;
      for (i = 0; i < P.length; i++) { (function (i) { var a = P[Math.max(0, i - 1)][0], b = P[Math.min(P.length - 1, i + 1)][0]; var z = o.up ? [0, 0, 1] : nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); var ref = o.ref || [0, 1, 0]; var x = nrm(crs(ref, z)), y = crs(z, x); var c = P[i][0], w = P[i][1], d = P[i][2];
        var k = i < P.length - 1 ? (P[i][1] - P[i + 1][1]) / (Math.hypot(P[i + 1][0][0] - c[0], P[i + 1][0][1] - c[1], P[i + 1][0][2] - c[2]) || 1) : 0, row = [];
        for (var j = 0; j < m; j++) { var t = j / m * 2 * PI, cs = pw(Math.cos(t), e), sn = pw(Math.sin(t), e), ct = Math.cos(t), st = Math.sin(t); var n = nrm([x[0] * ct + y[0] * st + z[0] * k * .8, x[1] * ct + y[1] * st + z[1] * k * .8, x[2] * ct + y[2] * st + z[2] * k * .8]); row.push(vert([c[0] + x[0] * cs * w + y[0] * sn * (d || w), c[1] + x[1] * cs * w + y[1] * sn * (d || w), c[2] + x[2] * cs * w + y[2] * sn * (d || w)], n)); }
        V.push(row); })(i); }
      gridTri(V, P.length - 1, m, function (i) { return Array.isArray(mats) ? mats[i] : mats; });
      [[0, -1], [P.length - 1, 1]].forEach(function (q) { var i = q[0], s = q[1], a = P[i ? i - 1 : 1][0], z = nrm([P[i][0][0] - a[0], P[i][0][1] - a[1], P[i][0][2] - a[2]]); var c = vert(P[i][0], z); var M = Array.isArray(mats) ? mats[Math.min(i, mats.length - 1)] : mats; for (var j = 0; j < m; j++) { var p = V[i][j], q2 = V[i][(j + 1) % m]; if (s > 0) face(c, q2, p, M); else face(c, p, q2, M); } });
    }
    function ell(c, r, mat, o) {
      o = o || {}; var n = o.n || 9, m = o.m || 14, e = o.e || 1, A = o.ax || [[1, 0, 0], [0, 1, 0], [0, 0, 1]], V = [], G = [], i, j;
      for (i = 0; i <= n; i++) { var p = -PI / 2 + i / n * PI, row = [], g = []; for (j = 0; j < m; j++) { var t = j / m * 2 * PI; var l = [pw(Math.cos(p), e) * pw(Math.cos(t), e), pw(Math.cos(p), e) * pw(Math.sin(t), e), pw(Math.sin(p), e)]; var ln = [Math.cos(p) * Math.cos(t) / r[0], Math.cos(p) * Math.sin(t) / r[1], Math.sin(p) / r[2]]; g.push(l);
        var Pp = [0, 1, 2].map(function (q) { return c[q] + A[0][q] * l[0] * r[0] + A[1][q] * l[1] * r[1] + A[2][q] * l[2] * r[2]; }); row.push(vert(Pp, nrm([0, 1, 2].map(function (q) { return A[0][q] * ln[0] + A[1][q] * ln[1] + A[2][q] * ln[2]; })))); } V.push(row); G.push(g); }
      gridTri(V, n, m, typeof mat === 'function' ? function (i, j) { var a = G[i][j], b = G[i + 1][(j + 1) % m]; return mat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); } : mat);
    }
    var mix = function (a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }, add = function (a, b) { return a.map(function (v, i) { return v + b[i]; }); };
    /* свои руки с клюшкой: герой в начале координат, смотрит к −y, глаза на высоте EYE, наклон взгляда PITCH; крюк лежит у шайбы.
       Хват левый (правило проекта): набор собран как правый и отражён по горизонтали (Bs.R = −1), левая рука ниже по клюшке */
    var EYE = 43, PITCH = 0.16, BLADE = [2, -56, 2], HS = 1.15;
    function hands() {
      Bs = { o: [0, 0], R: [-1, 0], F: [0, 1] }; var sp = Math.sin(PITCH), cp = Math.cos(PITCH), C = { r: [1, 0, 0], u: [0, -sp, cp], f: [0, -cp, -sp] }, pos = [0, 0, EYE];
      var v = function (r, u, f) { return [0, 1, 2].map(function (i) { return pos[i] + C.r[i] * r + C.u[i] * u + C.f[i] * f; }); }, lo = v(5, -25, 46), up = v(-5, -27, 34), bl = BLADE, id = function (n) { setId(200 + n); }, A = [C.r, C.f.map(function (q) { return -q; }), C.u];
      id(1); var top = add(up, up.map(function (q, i) { return (q - lo[i]) * .4; })); tube([[top, 1], [mix(top, up, .45), 1]], RP.white, { m: 7 }); tube([[mix(top, up, .45), 1], [lo, 1]], RP.wood, { m: 7 }); tube([[lo, 1], [bl, 1]], RP.wood, { m: 7 }); id(2); ell(add(bl, [-5, 0, 1.5]), [7, 1.2, 2.6], function (u) { return u > -.62 && u < .7 ? RP.white : RP.ink2; }, { e: .6, ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], n: 6, m: 12 });
      [[lo, v(13, -40, 30)], [up, v(-11, -42, 22)]].forEach(function (pe, i) { var p = pe[0], e = pe[1]; id(3 + i * 10); var q = function (k) { return mix(p, e, k); }, rf = C.u; tube([[q(.0), 3.1, 2.8], [q(.17), 4.1, 3.7], [q(.24), 4.5, 4.1], [q(.25), 4.1, 3.8], [q(.31), 4.1, 3.8], [q(.32), 4.1, 3.8], [q(1), 5.4, 5]], [RP.navy, RP.navy, RP.white, RP.white, RP.white, RP.kit], { ref: rf, m: 14 });
        id(4 + i * 10); ell(add(p, C.u.map(function (n, k) { return n * .4 + C.f[k] * .2; })), [3.9, 3.3, 3.1], RP.navy, { e: .65, ax: A }); for (var j = 0; j < 4; j++) { id(5 + i * 10 + j); ell(p.map(function (n, k) { return n + C.r[k] * (j * 1.75 - 2.6) + C.u[k] * 1.7 + C.f[k] * 2.2; }), [1.05, 1.9, 1.7], RP.navy, { e: .8, ax: A, n: 6, m: 8 }); } id(9 + i * 10); ell(p.map(function (n, k) { return n + C.r[k] * (i ? 3.4 : -3.4) + C.u[k] * .6 - C.f[k] * .6; }), [1.2, 1.9, 1.5], RP.navy, { ax: A, n: 6, m: 8 }); });
      setId(0);
    }
    function bake(fn) { REC = []; fn(); var a = new Float32Array(REC); REC = null; return a; }

    /* ================= матрицы и камера ================= */
    function persp(th, asp, n, f) { var m = new Float32Array(16); m[0] = 1 / (th * asp); m[5] = 1 / th; m[10] = -(f + n) / (f - n); m[11] = -1; m[14] = -2 * f * n / (f - n); return m; }   // th: тангенс половины угла по вертикали
    function mul(a, b) { var o = new Float32Array(16), i, j, k; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    /* yaw 0 смотрит к воротам соперника (−y), pitch вниз плюс */
    function camOf(x, y, z, yaw, pitch, th) { var sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch); return { x: x, y: y, z: z, yaw: yaw, pitch: pitch, th: th, f: [sy * cp, -cy * cp, -sp], r: [cy, sy, 0], u: [sy * sp, -cy * sp, cp] }; }
    function viewM(c) { var r = c.r, u = c.u, f = c.f, m = new Float32Array(16); m[0] = r[0]; m[1] = u[0]; m[2] = -f[0]; m[4] = r[1]; m[5] = u[1]; m[6] = -f[1]; m[8] = r[2]; m[9] = u[2]; m[10] = -f[2];
      m[12] = -(r[0] * c.x + r[1] * c.y + r[2] * c.z); m[13] = -(u[0] * c.x + u[1] * c.y + u[2] * c.z); m[14] = f[0] * c.x + f[1] * c.y + f[2] * c.z; m[15] = 1; return m; }
    var ID4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

    /* ================= WebGL 1 без расширений ================= */
    var gl = null, glc = null, hud = null, hx = null, curCv = null, P = {}, TX = {}, MESH = {}, ST = [], DYN = null, DYN2 = null, FB = null, QB = null, RW = 0, RH = 0, NEAR = 4, FAR = 6000, SKY = [0.055, 0.047, 0.094], PALW = 0, PALH = 1, palKey = '';
    var HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
    var PACK = 'float v=clamp(log(vW/uLF.x)*uLF.y,0.,1.)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);';
    var VS_FIG = 'attribute vec3 aPos;attribute vec3 aNrm;attribute vec2 aMI;uniform mat4 uVP,uM;varying float vL;varying vec2 vMI;varying float vW;const vec3 LW=vec3(-0.352,0.453,0.819);\nvoid main(){vec4 w=uM*vec4(aPos,1.);vec3 n=normalize(mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aNrm);vL=.5+.5*dot(n,LW);vMI=aMI;gl_Position=uVP*w;vW=gl_Position.w;}';
    var FS_FIG = HP + 'varying float vL;varying vec2 vMI;varying float vW;uniform sampler2D uPal;uniform vec2 uPalSz,uLF;uniform float uRow,uIdB,uPass;\nvoid main(){' +
      'if(uPass>.5){' + PACK + 'return;}float t=clamp(vL*vL*1.05,0.,1.);float s=t<.34?0.:(t<.9?1.:2.);vec3 c=texture2D(uPal,vec2((floor(vMI.x+.5)*3.+s+.5)/uPalSz.x,(uRow+.5)/uPalSz.y)).rgb;gl_FragColor=vec4(c,(uIdB+floor(vMI.y+.5))/255.);}';
    var VS_TEX = 'attribute vec3 aPos;attribute vec2 aUV;attribute vec4 aCol;uniform mat4 uVP,uM;varying vec2 vUV;varying vec4 vC;varying float vW;void main(){vUV=aUV;vC=aCol;gl_Position=uVP*(uM*vec4(aPos,1.));vW=gl_Position.w;}';
    var FS_TEX = HP + 'varying vec2 vUV;varying vec4 vC;varying float vW;uniform sampler2D uTex;uniform float uBlend,uPass;uniform vec2 uLF;uniform vec3 uTint;void main(){vec4 t=texture2D(uTex,vUV);vec4 c=t*vC;c.rgb=min(c.rgb*uTint,vec3(1.));if(uBlend>.5){gl_FragColor=c;return;}if(t.a<.5)discard;'
      + 'if(vC.a<.99){vec2 q=floor(mod(gl_FragCoord.xy,2.));float th=q.y<.5?(q.x<.5?.125:.625):(q.x<.5?.875:.375);if(vC.a<th)discard;}if(uPass>.5){' + PACK + '}else gl_FragColor=vec4(c.rgb,0.);}';
    var VS_POST = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}';
    var FS_POST = HP + 'uniform sampler2D uC,uD;uniform vec2 uPx;uniform float uThr;\nfloat dep(vec2 uv){vec4 d=texture2D(uD,uv);return d.r+d.g/255.;}\n' +
      'float edge(vec2 q,float a,float z){float b=floor(texture2D(uC,q).a*255.+.5);if(b>.5&&abs(b-a)>.5&&dep(q)<z-(a>.5?uThr:0.))return 1.;return 0.;}\n' +
      'void main(){vec2 uv=gl_FragCoord.xy*uPx;vec4 c=texture2D(uC,uv);float a=floor(c.a*255.+.5);float z=dep(uv);float e=edge(uv+vec2(uPx.x,0.),a,z)+edge(uv-vec2(uPx.x,0.),a,z)+edge(uv+vec2(0.,uPx.y),a,z)+edge(uv-vec2(0.,uPx.y),a,z);\n' +
      'vec3 col=e>.5?vec3(.094,.078,.145):c.rgb;gl_FragColor=vec4(col,1.);}';
    function prog(vs, fs, attrs) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('шейдер: ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      (attrs || []).forEach(function (a, i) { gl.bindAttribLocation(p, i, a); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('программа: ' + gl.getProgramInfoLog(p)); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i; for (i = 0; i < n; i++) { var inf = gl.getActiveUniform(p, i); u[inf.name] = gl.getUniformLocation(p, inf.name); } return { p: p, u: u }; }
    function tex(src, w, h, data) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (data || !src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data || null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    function retex(t, src) { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
    function figMesh(arr) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return { b: b, n: arr.length / 8 }; }
    function bindFig(m) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24); }
    /* пачка плоских кусков: позиция, uv, цвет */
    function Batch(dyn) { this.a = []; this.b = gl.createBuffer(); this.n = 0; this.dyn = dyn; }
    Batch.prototype.tri = function (p, q, r, c, uvp, uvq, uvr) { var a = this.a; c = c || [1, 1, 1, 1]; var al = c[3] == null ? 1 : c[3]; a.push(p[0], p[1], p[2], uvp ? uvp[0] : 0, uvp ? uvp[1] : 0, c[0], c[1], c[2], al, q[0], q[1], q[2], uvq ? uvq[0] : 0, uvq ? uvq[1] : 0, c[0], c[1], c[2], al, r[0], r[1], r[2], uvr ? uvr[0] : 0, uvr ? uvr[1] : 0, c[0], c[1], c[2], al); };
    Batch.prototype.quad = function (V, c, uv) { uv = uv || [[0, 0], [1, 0], [1, 1], [0, 1]]; this.tri(V[0], V[1], V[2], c, uv[0], uv[1], uv[2]); this.tri(V[0], V[2], V[3], c, uv[0], uv[2], uv[3]); };
    Batch.prototype.cnt = function () { return this.a.length / 9; };
    Batch.prototype.up = function () { gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.a), this.dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); this.n = this.a.length / 9; this.a = []; return this; };
    function bindBatch(b) { gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 36, 20); }
    function mkc(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

    function glInit() {
      P = {}; TX = {}; MESH = {}; ST = []; FB = null; RW = 0; RH = 0; stKey = ''; palKey = ''; crowdC = null; warmKey = ''; if (SPR) SPR.clear();
      P.fig = prog(VS_FIG, FS_FIG, ['aPos', 'aNrm', 'aMI']); P.tex = prog(VS_TEX, FS_TEX, ['aPos', 'aUV', 'aCol']); P.post = prog(VS_POST, FS_POST, ['aP']);
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
      QB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      PALW = NM * 3; TX.pal = tex(null, PALW, PALH, new Uint8Array(PALW * PALH * 4)); TX.white = tex(null, 1, 1, new Uint8Array([255, 255, 255, 255]));
      // борт вблизи: белая стенка, жёлтая полоса у льда, красная кромка сверху (как полосы торцевого борта в игре)
      var c = mkc(8, 16), q = c.getContext('2d'); q.fillStyle = '#ffffff'; q.fillRect(0, 0, 8, 16); q.fillStyle = '#c0cbdc'; q.fillRect(0, 0, 8, 2); q.fillStyle = '#e43b44'; q.fillRect(0, 2, 8, 1); q.fillStyle = '#fee761'; q.fillRect(0, 12, 8, 4); q.fillStyle = '#c0cbdc'; q.fillRect(0, 11, 8, 1); TX.board = tex(c);
      var t0 = performance.now(); MESH.hands = figMesh(bake(hands)); DIVE.st.bakeMs = performance.now() - t0;
      DYN = new Batch(true); DYN2 = new Batch(true);
    }
    function init() {
      glc = mkc(8, 8); glc.className = 'dive-gl'; hud = mkc(8, 8); hud.className = 'dive-hud';
      [glc, hud].forEach(function (c, i) { c.style.position = 'absolute'; c.style.pointerEvents = 'none'; c.style.zIndex = String(2 + i); c.style.opacity = '0'; c.style.visibility = 'hidden'; c.style.imageRendering = 'pixelated'; c.style.border = '0'; c.style.background = 'transparent'; });
      var at = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!DIVE.opt.keep }; gl = glc.getContext('webgl', at) || glc.getContext('experimental-webgl', at);
      if (!gl) { DIVE.why = 'нет WebGL'; return false; }
      // видеокарта сбросила рисунок (телефон свернул вкладку, кончилась память): слой прячется, матч идёт в виде сверху; когда рисунок вернут, всё собирается заново
      glc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); DIVE.ok = false; DIVE.lost = true; DIVE.why = 'видеокарта сбросила рисунок'; DIVE.st.lost = (DIVE.st.lost || 0) + 1; sCur = 0; phase = ''; wasWant = false; hide(); });
      glc.addEventListener('webglcontextrestored', function () { try { glInit(); DIVE.lost = false; DIVE.ok = true; DIVE.why = ''; } catch (x) { DIVE.ok = false; DIVE.why = String(x && x.message || x); } });
      hx = hud.getContext('2d'); glInit(); DIVE.ok = true;
      if (typeof window !== 'undefined' && window.addEventListener) { var rl = function () { layN = 0; }; window.addEventListener('resize', rl); window.addEventListener('orientationchange', rl); }
      return true;
    }
    function setKit(k) { var j = (k && k.j) || '#17a7b8', d = (k && k.d) || '#0b5f6b', key = j + d; if (key === palKey) return; palKey = key; var hi = hex(j).map(function (v) { return Math.min(1, v * 1.25 + 0.08); }), pal = new Uint8Array(PALW * 4);
      RPL.forEach(function (r) { var c = r === RP.kit ? [d, j, null] : r.c; for (var s = 0; s < 3; s++) { var h = r === RP.kit && s === 2 ? hi : hex(c[Math.min(s, c.length - 1)] || c[c.length - 1]), o = (r.i * 3 + s) * 4; pal[o] = h[0] * 255; pal[o + 1] = h[1] * 255; pal[o + 2] = h[2] * 255; pal[o + 3] = 255; } });
      gl.bindTexture(gl.TEXTURE_2D, TX.pal); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PALW, PALH, 0, gl.RGBA, gl.UNSIGNED_BYTE, pal); }
    function mkFb(w, h) { var f = gl.createFramebuffer(), t = tex(null, w, h, null), r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { DIVE.ok = false; DIVE.why = 'буфер кадра не собрался'; } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { f: f, t: t, r: r }; }
    /* слой лежит точно поверх холста игры: тот же размер в точках и на экране */
    var layN = 0, shown = false, warmKey = '';
    function place(view) {
      var cv = view.cv, w = cv.width, h = cv.height, moved = false;
      if (cv !== curCv || glc.parentNode !== cv.parentNode) { curCv = cv; cv.parentNode.appendChild(glc); cv.parentNode.appendChild(hud); moved = true; layN = 0; }
      if (RW !== w || RH !== h) { RW = w; RH = h; glc.width = w; glc.height = h; hud.width = w; hud.height = h; if (FB) FB.forEach(function (o) { gl.deleteFramebuffer(o.f); gl.deleteTexture(o.t); gl.deleteRenderbuffer(o.r); }); FB = [mkFb(w, h), mkFb(w, h)]; moved = true; }
      if (moved || layN-- <= 0) { layN = 20; var L = cv.offsetLeft + cv.clientLeft, T = cv.offsetTop + cv.clientTop, cw = cv.clientWidth, ch = cv.clientHeight;
        try { var par = cv.parentNode, cr = cv.getBoundingClientRect(), pr = par.getBoundingClientRect(), zk = cv.offsetWidth ? cr.width / cv.offsetWidth : 1; if (zk > 0 && isFinite(zk)) { L = (cr.left - pr.left) / zk - par.clientLeft + cv.clientLeft; T = (cr.top - pr.top) / zk - par.clientTop + cv.clientTop; L = Math.round(L * 100) / 100; T = Math.round(T * 100) / 100; } } catch (x) {}   /* место считается по настоящим рамкам на экране (с долями точки и с масштабом страницы): целые offsetLeft давали сдвиг до полутора точек */ [glc, hud].forEach(function (c) { var s = c.style; if (s.left !== L + 'px') s.left = L + 'px'; if (s.top !== T + 'px') s.top = T + 'px'; if (s.width !== cw + 'px') s.width = cw + 'px'; if (s.height !== ch + 'px') s.height = ch + 'px'; }); }
    }
    /* неподвижная сцена: лёд (рисунок игры), борта, дальние ряды трибун. Пересобирается на новый матч или новую ширину */
    var stKey = '', GY0 = -30, WALL = 20, NETH = 44, NETF = 82, CRH = 105, CRF = -32;
    function build(view) {
      var EX = view.EX, W = view.W, WHh = view.WH, x0 = -EX, x1 = W + EX, b, i; ST.forEach(function (s) { gl.deleteBuffer(s.b.b); }); ST = []; if (SPR) { SPR.forEach(function (v) { gl.deleteTexture(v); }); SPR.clear(); }
      ['ground', 'net'].forEach(function (k) { if (TX[k]) { gl.deleteTexture(TX[k]); TX[k] = null; } });
      var gc = mkc(W + 2 * EX, WHh - GY0 + 2); view.ground(gc.getContext('2d'), GY0); TX.ground = tex(gc);
      b = new Batch(); b.quad([[x0, GY0, 0], [x1, GY0, 0], [x1, GY0 + gc.height, 0], [x0, GY0 + gc.height, 0]]); ST.push({ b: b.up(), t: 'ground' });
      // ворота: рисунок игры, вырезанный из льда
      if (view.net) { var nc = mkc(112, 34); nc.getContext('2d').drawImage(view.net, 104, 44, 112, 34, 0, 0, 112, 34); TX.net = tex(nc); }
      // борта: внутренние стенки вдоль льда и за воротами
      var wx0 = 8 - EX, wx1 = W - 8 + EX, yb = WHh - 8, yt = -28; b = new Batch(); var seg = function (ax, ay, bx, by, sh) { var L = Math.hypot(bx - ax, by - ay); b.quad([[ax, ay, WALL], [bx, by, WALL], [bx, by, 0], [ax, ay, 0]], [sh, sh, sh, 1], [[0, 0], [L / 8, 0], [L / 8, 1], [0, 1]]); };
      seg(wx0, yt, wx1, yt, 1); ST.push({ b: b.up(), t: 'board' });
      // боковые борта: рисунок борта арены (с рекламой), взятый из того же льда, который нарисовала игра (полоса 8 точек у края)
      b = new Batch(); var gw = gc.width, gh = gc.height, u8 = 8 / gw, va = (yb - GY0) / gh, vb = (yt - GY0) / gh;
      b.quad([[wx0, yb, WALL], [wx0, yt, WALL], [wx0, yt, 0], [wx0, yb, 0]], [.92, .92, .92, 1], [[0, va], [0, vb], [u8, vb], [u8, va]]);
      b.quad([[wx1, yt, WALL], [wx1, yb, WALL], [wx1, yb, 0], [wx1, yt, 0]], [.92, .92, .92, 1], [[1, vb], [1, va], [1 - u8, va], [1 - u8, vb]]); ST.push({ b: b.up(), t: 'ground' });
      // тёмный пол вокруг и трибуны по бокам: два ряда «ступенькой», тот же рисунок трибун
      b = new Batch(); b.quad([[x0 - 900, -700, -1], [x1 + 900, -700, -1], [x1 + 900, WHh + 300, -1], [x0 - 900, WHh + 300, -1]], [SKY[0], SKY[1], SKY[2], 1]); ST.push({ b: b.up(), t: null });
      // потолок арены с рядами огней и стены за трибунами: вместо чёрной пустоты (рисунка потолка нет, собрано кодом)
      b = new Batch(); var CZ = 330, cx0 = x0 - 190, cx1 = x1 + 190, cy0 = -330, cy1 = WHh + 140, cc = [.078, .07, .137, 1], cwl = [.098, .086, .17, 1], ly2, lxk;
      b.quad([[cx0, cy0, CZ], [cx1, cy0, CZ], [cx1, cy1, CZ], [cx0, cy1, CZ]], cc); b.quad([[cx0, cy0, CZ], [cx1, cy0, CZ], [cx1, cy0, 0], [cx0, cy0, 0]], cwl); b.quad([[cx0, cy1, CZ], [cx0, cy0, CZ], [cx0, cy0, 0], [cx0, cy1, 0]], cwl); b.quad([[cx1, cy0, CZ], [cx1, cy1, CZ], [cx1, cy1, 0], [cx1, cy0, 0]], cwl);
      for (ly2 = cy0 + 60; ly2 < cy1 - 20; ly2 += 96) { b.quad([[cx0, ly2 - 3, CZ - 6], [cx1, ly2 - 3, CZ - 6], [cx1, ly2 + 3, CZ - 6], [cx0, ly2 + 3, CZ - 6]], [.13, .12, .22, 1]);   // ферма
        for (lxk = 0; lxk < 4; lxk++) { var lx0 = lerp(x0 - 60, x1 + 60, (lxk + 0.5) / 4); b.quad([[lx0 - 15, ly2 - 5, CZ - 8], [lx0 + 15, ly2 - 5, CZ - 8], [lx0 + 15, ly2 + 5, CZ - 8], [lx0 - 15, ly2 + 5, CZ - 8]], [1, .96, .78, 1]); b.quad([[lx0 - 19, ly2 - 8, CZ - 7], [lx0 + 19, ly2 - 8, CZ - 7], [lx0 + 19, ly2 + 8, CZ - 7], [lx0 - 19, ly2 + 8, CZ - 7]], [.42, .4, .5, 1]); } }
      ST.push({ b: b.up(), t: null });
      b = new Batch(); var cw = W + 2 * EX;
      for (i = 0; i < 2; i++) { var off = 6 + i * 46, z0 = WALL + 4 + i * 78, z1 = z0 + CRH, sh2 = i ? .72 : .86, y, n = 0;
        var yEnd = WHh + 80; for (y = yt - 60; y < yEnd; y += cw * 1.5) { var ya = y, yb2 = Math.min(yEnd, y + cw * 1.5), u1 = (yb2 - ya) / (cw * 1.5);
          b.quad([[wx0 - off - 30, yb2, z1], [wx0 - off - 30, ya, z1], [wx0 - off, ya, z0], [wx0 - off, yb2, z0]], [sh2, sh2, sh2, 1], [[0, 0], [u1, 0], [u1, 1], [0, 1]]);
          b.quad([[wx1 + off + 30, ya, z1], [wx1 + off + 30, yb2, z1], [wx1 + off, yb2, z0], [wx1 + off, ya, z0]], [sh2, sh2, sh2, 1], [[0, 0], [u1, 0], [u1, 1], [0, 1]]); n++; } }
      // дальние ряды за воротами, выше и дальше первого
      for (i = 1; i < 3; i++) { var yy = CRF - i * 46, zz = WALL + 4 + i * 78, wd = 40 * i, sh3 = 1 - i * .14; b.quad([[x0 - wd, yy - 30, zz + CRH], [x1 + wd, yy - 30, zz + CRH], [x1 + wd, yy, zz], [x0 - wd, yy, zz]], [sh3, sh3, sh3, 1]); }
      ST.push({ b: b.up(), t: 'crowd' });
      stKey = view.key;
    }

    /* ================= кадр ================= */
    var sCur = 0, lastT = 0, camNow = null, VP = null, ZT = 900, heroYaw = 0, AC = null, pkZ = 0, phase = '', holdT = 0, wasWant = false, crowdC = null, crowdN = 0, SPR = typeof Map !== 'undefined' ? new Map() : null, lastA = null, lastS = null, swingT = 0, hintN = 0, flyFrom = null, you0 = 0, hS = 0, bS = 0, coreWas = null, heatWas = 0, flashT = 0, netP = null, lastEX = 0, HUM = null;
    function proj(x, y, z) { var m = VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w <= 0.01) return null; return [(0.5 + 0.5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * RW, (0.5 - 0.5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * RH, w]; }
    var NB = null, NBA = null;
    function mkNoise() { if (NB && NBA === AC) return; var n = Math.floor(AC.sampleRate), i, ch, sd = 12345; NB = AC.createBuffer(1, n, AC.sampleRate); NBA = AC; ch = NB.getChannelData(0); for (i = 0; i < n; i++) { sd = (sd * 1103515245 + 12345) & 0x7fffffff; ch[i] = sd / 0x3fffffff - 1; } }
    /* гул трибун: громче, когда голова горячее. Громкость задаётся каждый кадр и сама уходит в ноль, если кадры перестали идти (пауза, итог матча) */
    function crowdHum(v) { try { if (!DIVE.opt.sound() || !DIVE.opt.ac) { if (HUM) { HUM.g.gain.cancelScheduledValues(0); HUM.g.gain.value = 0; } return; } if (v <= 0.0005 && !HUM) return; AC = DIVE.opt.ac(); if (!AC) return; mkNoise();
      if (!HUM || HUM.ac !== AC) { var src = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(); src.buffer = NB; src.loop = true; fl.type = 'bandpass'; fl.frequency.value = 620; fl.Q.value = 0.5; gn.gain.value = 0; src.connect(fl); fl.connect(gn); gn.connect(AC.destination); src.start(); HUM = { ac: AC, g: gn }; }
      var t = AC.currentTime; HUM.g.gain.cancelScheduledValues(t); HUM.g.gain.setTargetAtTime(v, t, 0.08); HUM.g.gain.setTargetAtTime(0, t + 0.3, 0.12); } catch (x) {} }
    function whoosh(up) { if (!DIVE.opt.sound() || !DIVE.opt.ac) return; try { AC = DIVE.opt.ac(); if (!AC) return; var d = 0.34; mkNoise();
      var src = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; src.buffer = NB; fl.type = 'bandpass'; fl.Q.value = 1.4;
      fl.frequency.setValueAtTime(up ? 180 : 900, t); fl.frequency.exponentialRampToValueAtTime(up ? 900 : 160, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0005, t + d); src.connect(fl); fl.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + d + 0.05); } catch (e) {} }
    function sprTex(f) { var o = SPR.get(f); if (!o) { if (SPR.size > 160) { SPR.forEach(function (v) { gl.deleteTexture(v); }); SPR.clear(); } o = tex(f); SPR.set(f, o); } return o; }
    /* «раскладушка»: кусок лежит на льду там же, где его рисует игра сверху, и встаёт вертикально от нижнего края, пока камера опускается.
       bill: встаёт лицом к камере (игроки); иначе стоит поперёк площадки (ворота, трибуны). hk: во сколько раз выше становится стоя */
    function popup(b, x, y, w, h, k, zf, bill, cam, col, hk, fy, fz, uv) {
      var fx = x + w / 2, r = bill ? [cam.r[0], cam.r[1]] : [1, 0], H2 = h * (hk || 1), yb = fy == null ? y + h : fy, z0 = fz || 0, hw = w / 2;
      var F = [[x, y, zf], [x + w, y, zf], [x + w, y + h, zf], [x, y + h, zf]], U = [[fx - r[0] * hw, yb - r[1] * hw, z0 + H2], [fx + r[0] * hw, yb + r[1] * hw, z0 + H2], [fx + r[0] * hw, yb + r[1] * hw, z0], [fx - r[0] * hw, yb - r[1] * hw, z0]];
      b.quad(F.map(function (p, i) { return [lerp(p[0], U[i][0], k), lerp(p[1], U[i][1], k), lerp(p[2], U[i][2], k)]; }), col, uv);
    }
    function runCmds(cmds, pass, lf) {
      var cur = '', i, c, U, vpNow = null, vpW;
      for (i = 0; i < cmds.length; i++) { c = cmds[i]; if (pass && c.blend) continue;
        if (c.k !== cur) { cur = c.k; U = P[cur].u; gl.useProgram(P[cur].p); vpNow = null; gl.uniform1f(U.uPass, pass); gl.uniform2f(U.uLF, lf[0], lf[1]); gl.activeTexture(gl.TEXTURE0); if (cur === 'fig') { gl.bindTexture(gl.TEXTURE_2D, TX.pal); gl.uniform1i(U.uPal, 0); gl.uniform2f(U.uPalSz, PALW, PALH); } else gl.uniform1i(U.uTex, 0); }
        vpW = c.VP || VP; if (vpW !== vpNow) { gl.uniformMatrix4fv(U.uVP, false, vpW); vpNow = vpW; }
        if (c.k === 'tex') { var cnt = c.n == null ? c.b.n : c.n; if (!cnt) continue; if (c.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); } gl.uniform1f(U.uBlend, c.blend ? 1 : 0); if (c.tint) gl.uniform3f(U.uTint, c.tint[0], c.tint[1], c.tint[2]); else gl.uniform3f(U.uTint, 1, 1, 1); gl.bindTexture(gl.TEXTURE_2D, c.t || TX.white); gl.uniformMatrix4fv(U.uM, false, ID4); bindBatch(c.b); gl.drawArrays(gl.TRIANGLES, c.o || 0, cnt); if (c.blend) { gl.disable(gl.BLEND); gl.depthMask(true); } if (!pass) DIVE.st.tris += cnt / 3; }
        else { gl.uniformMatrix4fv(U.uM, false, c.M); gl.uniform1f(U.uRow, 0); gl.uniform1f(U.uIdB, c.idB); bindFig(c.mesh); gl.drawArrays(gl.TRIANGLES, 0, c.mesh.n); if (!pass) DIVE.st.tris += c.mesh.n / 3; } }
    }
    function rgb(s, a) { var q = String(s).split(','); return [(+q[0] || 0) / 255, (+q[1] || 0) / 255, (+q[2] || 0) / 255, a]; }
    function hide() { shown = false; if (glc && glc.style.visibility !== 'hidden') { glc.style.visibility = hud.style.visibility = 'hidden'; glc.style.opacity = hud.style.opacity = '0'; } }

    DIVE.frame = function (view) {
      var g = view.g, now = performance.now(), rdt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0; lastT = now;
      if (!g || DIVE.lost) { hide(); return null; }
      if (!glc) { try { if (!init()) return null; } catch (e) { DIVE.ok = false; DIVE.why = String(e && e.message || e); return null; } }
      if (!DIVE.ok) { hide(); return null; }
      var p = g.puck, want = !!view.want;
      // --- когда камера внизу: пока идёт прицеливание; после броска, пока шайба летит и ещё чуть-чуть; иначе наверх
      var hard = !!view.hard;
      if (want) { if (!wasWant) { DIVE.st.dives++; whoosh(true); hintN++; } phase = 'aim'; lastA = view.A; lastS = view.s; }
      else if (phase === 'aim') { if (p.s === 'fly' && sCur > 0.45 && !hard) { phase = 'fly'; swingT = 0; flyFrom = lastS; you0 = g.you; } else { phase = 'out'; if (sCur > 0.2) whoosh(false); } }
      if (phase === 'fly') { swingT += rdt; if (hard) { phase = 'out'; whoosh(false); } else if (p.s !== 'fly') { phase = 'hold'; holdT = g.you > you0 ? 0.6 : 0.42; } }
      else if (phase === 'hold') { swingT += rdt; holdT -= rdt; if (holdT <= 0 || hard) { phase = 'out'; whoosh(false); } }
      wasWant = want;
      var tgt = phase === 'aim' || phase === 'fly' || phase === 'hold' ? 1 : 0;
      sCur = cl(sCur + (tgt ? rdt / 0.34 : -rdt / 0.36), 0, 1); if (DIVE.opt.hold != null) { sCur = DIVE.opt.hold; tgt = 1; }
      var warm = false; if (sCur <= 0 && !tgt) { phase = ''; hide(); if (!view.warm || warmKey === view.key) return null; warm = true; }   // прогрев: лёд, трибуны и шейдеры готовятся в первом кадре матча, пока камера наверху, чтобы первый нырок не дёргался
      if (!warm) { if (!shown) layN = 0; shown = true; } var t0 = performance.now(); place(view); if (!DIVE.ok) return null; if (stKey !== view.key) build(view); setKit(view.kit); warmKey = view.key;
      // трибуны за воротами живые: перерисовываются игрой в запасной холст раз в несколько кадров
      var EX = view.EX, W = view.W, H = view.H, cw = W + 2 * EX; if (!crowdC || crowdC.width !== cw) { crowdC = mkc(cw, 70); if (TX.crowd) gl.deleteTexture(TX.crowd); TX.crowd = null; crowdN = 0; }
      if (crowdN-- <= 0) { crowdN = 3; view.crowd(crowdC.getContext('2d')); if (TX.crowd) retex(TX.crowd, crowdC); else TX.crowd = tex(crowdC); }
      var A = view.A || lastA || { a: 0, sp: 0.03, xc: 160, x1: 150, x2: 170, col: '99,199,77', mxc: 160 }, s = phase === 'aim' ? view.s : (lastS || view.s), GY = view.GOAL_Y, e = sm(sCur), k2 = sm((sCur - 0.3) / 0.7);
      // --- камера: сверху как у игры; внизу в голове героя, за клюшкой, взгляд между центром ворот и меткой
      var tx = lerp(160, cl(A.xc == null ? 160 : A.xc, view.NET_L - 16, view.NET_R + 16), 0.5), yawT = Math.atan2(tx - s[0], s[1] - GY); if ((phase === 'fly') && p.s === 'fly') { var yd = Math.hypot(p.x - s[0], p.y - s[1]), yw = 0.6 * cl((yd - 70) / 130, 0, 1), yp = Math.atan2(p.x - s[0], s[1] - p.y); yawT = yawT * (1 - yw) + yp * yw; }   // взгляд идёт за шайбой, только когда она уже далеко: у самой клюшки это дёргало камеру вбок
      heroYaw += Math.atan2(Math.sin(yawT - heroYaw), Math.cos(yawT - heroYaw)) * Math.min(1, rdt * 12); if (sCur < 0.05) heroYaw = yawT;
      var fwd = [Math.sin(heroYaw), -Math.cos(heroYaw)], rgt = [Math.cos(heroYaw), Math.sin(heroYaw)], pk0 = [s[0], s[1] + (view.pdy || 0)], bo = -(BLADE[0] - 5) * HS, bf = (-BLADE[1] + 2) * HS;
      // состояние головы: сглаженная шкала головы и выдох. hot растёт плавно от 0,2 до 1; в матчах без шкалы головы эффектов нет
      var T = g.T || 0, hh0 = view.blind ? 0 : cl(g.heat || 0, 0, 1), br0 = phase === 'aim' ? cl(g.breath || 0, 0, 1) : 0; hS += (hh0 - hS) * Math.min(1, rdt * 6); bS += (br0 - bS) * Math.min(1, rdt * 8); var hot = sm((hS - 0.2) / 0.8), shk = hot * hot * (1 - 0.85 * bS);
      if (coreWas === true && g.core === false && heatWas - (g.heat || 0) > 0.15 && sCur > 0.5) flashT = 0.6; coreWas = g.core; heatWas = g.heat || 0; if (flashT > 0) flashT -= rdt;   // «Характер» нажат: вспышка
      var ex = cl(pk0[0] - rgt[0] * bo - fwd[0] * bf, 14 - EX, W - 14 + EX), ey = cl(pk0[1] - rgt[1] * bo - fwd[1] * bf, -20, view.WH - 14), ez = EYE * HS * (1 - 0.03 * bS), blade = [ex + rgt[0] * bo + fwd[0] * bf, ey + rgt[1] * bo + fwd[1] * bf];
      var th0 = (H / 2) / ZT, th1 = Math.tan((75 - 13 * hot - 4 * bS) * PI / 360);
      var cam = camOf(lerp(W / 2, ex, e), lerp(view.cam + H / 2, ey, e), ZT * Math.pow(ez / ZT, e), heroYaw * k2, lerp(PI / 2, PITCH, k2), lerp(th0, th1, e)); if (g.shake > 0 && k2 > 0.5) { var shT = (g.T || 0) * 60; cam.x += Math.sin(shT * 1.7) * 1.4; cam.z += Math.sin(shT * 2.3 + 1) * 1.1; }
      camNow = cam; NEAR = cl(cam.z * 0.4, 4, 300); VP = mul(persp(cam.th, RW / RH, NEAR, FAR), viewM(cam)); netP = proj(160, GY - 2, NETH * 0.5); var VPH = hot > 0.005 || bS > 0.005 ? mul(persp(lerp(th0, Math.tan(75 * PI / 360), e), RW / RH, NEAR, FAR), viewM(cam)) : null;   /* руки с клюшкой и шайба на крюке рисуются со своим постоянным углом зрения: когда поле зрения сужается (горячая голова, выдох), они остаются на месте, а не уезжают за край */ lastEX = EX; crowdHum(0.05 * hot * k2);
      // --- список рисования
      var cmds = [], i, sh = DYN, op = DYN2, zf = 0.3; DIVE.st.tris = 0;
      var ctint = hot > 0.01 ? [1 + 0.3 * hot, 1 + 0.16 * hot, 1 + 0.12 * hot] : null;
      ST.forEach(function (q) { cmds.push({ k: 'tex', b: q.b, t: q.t ? TX[q.t] : null, tint: q.t === 'crowd' ? ctint : null }); });
      var seg = function (t, f) { var o = op.cnt(); f(); cmds.push({ k: 'tex', b: op, t: t, o: o, n: op.cnt() - o }); };
      // первый ряд трибун за воротами и торцевой борт перед ним
      seg(TX.crowd, function () { popup(op, -EX, -98, cw, 70, k2, 0.1, false, cam, null, CRH / 70, CRF, WALL + 2); }); cmds[cmds.length - 1].tint = ctint;
      // ворота
      var nk = g.net > 0 ? Math.round(Math.sin(g.net * 40) * 2) : 0; if (TX.net) seg(TX.net, function () { popup(op, 104 + nk, 44, 112, 34, k2, 0.2, false, cam, null, NETH / 34, NETF, 0); });
      // вратарь и игроки: те же кадры, что игра нарисовала в этом кадре сверху. Кто ближе к камере, тот рисуется «решёткой», чтобы не закрывать ворота; вплотную не рисуется совсем
      var rec = view.rec || [], gkP = null;
      for (i = 0; i < rec.length; i++) { (function (r) { var kind = r[0], f = r[1]; if (!f || !(f.width || f.naturalWidth)) return; if (kind === 'gk') { if (!r[6]) return; gkP = r; }
        var col = null, std = true, fy0 = null, fz0 = 0;
        if (kind === 'me') { if (k2 > 0.55) return; }
        else if (kind === 'sk' && k2 > 0.4) { var fd = (r[2] + r[4] / 2 - ex) * fwd[0] + (r[3] + r[5] - ey) * fwd[1]; if (fd < bf * 0.92) return; var na = cl((fd - bf * 0.92) / 70, 0, 1); if (na < 1) col = [1, 1, 1, lerp(1, 0.3 + 0.7 * na, cl((k2 - 0.4) / 0.3, 0, 1))]; }   // кто стоит вплотную за клюшкой или сбоку у самого лица, того от первого лица не видно
        else if (kind === 'fx') { if (r[3] + r[5] < -4) { fy0 = CRF; fz0 = WALL + 6 + (-4 - r[3] - r[5]) * (CRH / 70); } else if (r[3] + r[5] < GY + 12) { fy0 = GY + 2; fz0 = Math.max(0, GY - 2 - r[3] - r[5] / 2); } }   // вспышки фотокамер на трибунах встают на трибуну, всплеск гола в створ ворот
        zf += 0.04; var uv = null, fw = f.naturalWidth || f.width, fh = f.naturalHeight || f.height; if (r[7] != null) uv = [[r[7] / fw, r[8] / fh], [(r[7] + r[9]) / fw, r[8] / fh], [(r[7] + r[9]) / fw, (r[8] + r[10]) / fh], [r[7] / fw, (r[8] + r[10]) / fh]];
        seg(sprTex(f), function () { popup(op, r[2], r[3], r[4], r[5], k2, zf, true, cam, col, 1, fy0, fz0, uv); }); })(rec[i]); }
      // брызги льда и искры: те же точки, что игра рисует сверху, приподняты надо льдом
      if (view.parts && view.parts.length) seg(null, function () { for (var pi = 0; pi < view.parts.length && pi < 80; pi++) { var q = view.parts[pi], pc; if (k2 > 0.4 && (q.x - ex) * fwd[0] + (q.y - ey) * fwd[1] < 130) continue; try { pc = hex(q.c); } catch (x) { pc = [1, 1, 1]; } if (!(pc[0] >= 0)) pc = [1, 1, 1]; var pz = lerp(0.6, 5 + (pi * 7) % 16, k2); op.quad([[q.x - cam.r[0] * 1.5, q.y - cam.r[1] * 1.5, pz + 3 * k2], [q.x + 3 - cam.r[0] * 1.5 + (cam.r[0] - 1) * 3, q.y + cam.r[1] * 1.5, pz + 3 * k2], [q.x + 3 - cam.r[0] * 1.5 + (cam.r[0] - 1) * 3, q.y + cam.r[1] * 1.5 + 3 * (1 - k2), pz], [q.x - cam.r[0] * 1.5, q.y - cam.r[1] * 1.5 + 3 * (1 - k2), pz]], [pc[0], pc[1], pc[2], 1]); } });
      // прицел на льду: тот же клин и те же цвета, что у игры; кольцо выдоха вокруг шайбы; красная линия, если на пути защитник
      var px = lerp(pk0[0], blade[0], k2), py = lerp(pk0[1], blade[1], k2), aimOn = phase === 'aim' && view.A;
      if (view.zoneA > 0) sh.quad([[8 - EX, 396, .3], [W - 8 + EX, 396, .3], [W - 8 + EX, 409, .3], [8 - EX, 409, .3]], [.17, .91, .96, view.zoneA]);   // полоса «зона броска» у синей линии
      if (aimOn && A.ghost != null) { var gx0 = A.ghost, gx1 = A.ghost + (view.GW || 44), gc = [.17, .91, .96, .9], gq = function (x0, z0, x1, z1) { sh.quad([[x0, GY + 14, z1], [x1, GY + 14, z1], [x1, GY + 14, z0], [x0, GY + 14, z0]], gc); }; gq(gx0, 0, gx0 + 2, 34); gq(gx1 - 2, 0, gx1, 34); gq(gx0, 32, gx1, 34); gq(gx0, 0, gx1, 2); }   // разбор: где вратарь окажется к моменту броска
      if (aimOn) { var c1 = rgb(A.col, (A.top ? 0.55 : 0.28) * (0.6 + 0.4 * (1 - k2 * 0.3))), c2 = rgb(A.col, 0.95), q0 = [px, py, .35], qa = [A.x1, GY + 2, .35], qb = [A.x2, GY + 2, .35];
        sh.tri(q0, qa, qb, c1); var ln = function (a, b, w, c) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2; sh.quad([[a[0] + nx, a[1] + ny, .4], [b[0] + nx, b[1] + ny, .4], [b[0] - nx, b[1] - ny, .4], [a[0] - nx, a[1] - ny, .4]], c); };
        ln(q0, qa, 2, c2); ln(q0, qb, 2, c2);
        if (A.lb) { ln(q0, [A.lb[0], A.lb[1]], 7, [.094, .078, .145, 1]); ln(q0, [A.lb[0], A.lb[1]], 4, [.894, .231, .267, 1]); }
      }
      // след шайбы в полёте
      var flying = p.s === 'fly'; if (flying && g.trail) g.trail.forEach(function (q, k) { sh.quad([[q[0] - 2, q[1], 1.2], [q[0] + 2, q[1], 1.2], [q[0] + 2, q[1] + 4 + k, 1.2], [q[0] - 2, q[1] + 4 + k, 1.2]], p.top ? [.17, .91, .96, .8] : [.55, .61, .71, .7]); });
      sh.up(); cmds.push({ k: 'tex', b: sh, t: null, blend: true });
      // шайба: на крюке, пока у героя; в полёте чуть приподнята
      var showPk = p.s === 'ready' || flying, ux = px, uy = py; if (flying) { ux = p.x; uy = p.y; if (flyFrom && phase === 'fly') { var dfl = Math.hypot(p.x - flyFrom[0], p.y - flyFrom[1]), kb = cl(1 - dfl / 90, 0, 1) * k2; ux = lerp(p.x, blade[0] + fwd[0] * dfl, kb); uy = lerp(p.y, blade[1] + fwd[1] * dfl, kb); } }
      pkZ = flying ? Math.min(11, pkZ + rdt * 60) : Math.max(0, pkZ - rdt * 40);
      if (showPk) seg(null, function () { var pr = 3.6, pz = 1.5 + pkZ * k2, top = view.gold ? [.996, .906, .38, 1] : [lerp(.23, .2, k2), lerp(.27, .22, k2), lerp(.4, .34, k2), 1], side = view.gold ? [.996, .682, .204, 1] : [.094, .078, .145, 1], k; for (k = 0; k < 8; k++) { var c0 = k / 8 * 2 * PI, c1b = (k + 1) / 8 * 2 * PI, A0 = [ux + Math.cos(c0) * pr, uy + Math.sin(c0) * pr], A1 = [ux + Math.cos(c1b) * pr, uy + Math.sin(c1b) * pr]; op.tri([ux, uy, pz + 1.3], [A0[0], A0[1], pz + 1.3], [A1[0], A1[1], pz + 1.3], top); op.quad([[A0[0], A0[1], pz + 1.3], [A1[0], A1[1], pz + 1.3], [A1[0], A1[1], pz - 1.3], [A0[0], A0[1], pz - 1.3]], side); } }); if (showPk && !flying && k2 > 0.9) cmds[cmds.length - 1].VP = VPH;
      op.up();
      // свои руки с клюшкой: выезжают снизу, когда камера уже в голове; на броске клюшка идёт вперёд
      if (e > 0.8 && (p.s === 'ready' || phase === 'fly' || phase === 'hold')) { var hk = sm((e - 0.8) / 0.2), sw = phase === 'fly' || phase === 'hold' ? cl(swingT / 0.12, 0, 1) * cl(1.6 - swingT / 0.5, 0, 1) : 0, hy = heroYaw + 0.1 * sw + Math.sin(T * 29) * 0.014 * shk, M = new Float32Array(16), cyw = Math.cos(hy) * HS, syw = Math.sin(hy) * HS;
        M[0] = cyw; M[1] = syw; M[4] = -syw; M[5] = cyw; M[10] = HS; M[12] = cam.x + fwd[0] * 6 * sw; M[13] = cam.y + fwd[1] * 6 * sw; M[14] = -(1 - hk) * 30 + (cam.z - EYE * HS) + 2 * sw; M[15] = 1; if (shk > 0.001) { M[12] += rgt[0] * (Math.sin(T * 37) + Math.sin(T * 53 + 1)) * 0.55 * shk; M[13] += rgt[1] * (Math.sin(T * 37) + Math.sin(T * 53 + 1)) * 0.55 * shk; M[14] += (Math.sin(T * 43 + 2) + Math.sin(T * 61)) * 0.4 * shk; } cmds.push({ k: 'fig', mesh: MESH.hands, M: M, idB: 0, VP: VPH }); }
      // --- два прохода в буферы (цвет с номером части, глубина), потом контур рук и вывод
      var lf = [NEAR, 1 / Math.log(FAR / NEAR)], pass;
      for (pass = 0; pass < 2; pass++) { gl.bindFramebuffer(gl.FRAMEBUFFER, FB[pass].f); gl.viewport(0, 0, RW, RH); if (pass) gl.clearColor(1, 1, 0, 1); else gl.clearColor(SKY[0], SKY[1], SKY[2], 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); runCmds(cmds, pass, lf); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, RW, RH); gl.disable(gl.DEPTH_TEST); var U = P.post.u; gl.useProgram(P.post.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, FB[1].t); gl.uniform1i(U.uD, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, FB[0].t); gl.uniform1i(U.uC, 0); gl.uniform2f(U.uPx, 1 / RW, 1 / RH); gl.uniform1f(U.uThr, Math.log(1.012) * lf[1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (DIVE.opt.finish) gl.finish();
      if (warm) { DIVE.st.warmMs = performance.now() - t0; return null; }
      var al = DIVE.opt.hold != null ? '1' : cl(sCur / 0.14, 0, 1).toFixed(2); glc.style.visibility = hud.style.visibility = 'visible'; glc.style.opacity = al; hud.style.opacity = '1';
      // --- надписи поверх: метка в воротах, полоски головы и времени на бросок, полоска вратаря
      hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, RW, RH); hx.imageSmoothingEnabled = false; var F = (RH / 2) / cam.th;
      var B = function (c, x, y, w, h) { hx.fillStyle = c; hx.fillRect(Math.round(x), Math.round(y), w, h); }, OUT = '#181425';
      if (k2 > 0.5) { hx.globalAlpha = sm((k2 - 0.5) / 0.4); var vg, hcx = RW / 2, hcy = RH * 0.52;
        if (hot > 0.01) { var pu = 0.78 + 0.22 * Math.sin(T * (4 + 7 * hot)), r0 = RH * (0.6 - 0.3 * hot); vg = hx.createRadialGradient(hcx, hcy, r0, hcx, hcy, r0 + RH * 0.42); vg.addColorStop(0, 'rgba(120,8,18,0)'); vg.addColorStop(1, 'rgba(150,10,22,' + (0.62 * hot * pu).toFixed(3) + ')'); hx.fillStyle = vg; hx.fillRect(0, 0, RW, RH); }   // горячая голова: края краснеют и пульсируют, сила растёт плавно
        if (bS > 0.04 && phase === 'aim') { var sa = 0.42 * bS * (0.75 + 0.25 * Math.sin(T * 3.1)); [[0, RH], [RW, RH], [RW * 0.5, RH * 1.08]].forEach(function (q, i) { vg = hx.createRadialGradient(q[0], q[1], 0, q[0], q[1], RW * (i === 2 ? 0.5 : 0.62)); vg.addColorStop(0, 'rgba(235,244,255,' + sa.toFixed(3) + ')'); vg.addColorStop(1, 'rgba(235,244,255,0)'); hx.fillStyle = vg; hx.fillRect(0, 0, RW, RH); }); }   // выдох: пар по краям снизу
        if (flashT > 0) { var fk = flashT / 0.6; hx.fillStyle = 'rgba(255,255,255,' + (0.55 * fk * fk).toFixed(3) + ')'; hx.fillRect(0, 0, RW, RH); hx.lineWidth = 6 + 26 * fk; hx.strokeStyle = 'rgba(228,59,68,' + (0.7 * fk).toFixed(3) + ')'; hx.beginPath(); hx.arc(hcx, hcy, RH * 0.72 * fk + 4, 0, 6.3); hx.stroke(); hx.lineWidth = 3; hx.strokeStyle = 'rgba(44,232,245,' + (0.9 * fk).toFixed(3) + ')'; hx.beginPath(); hx.arc(hcx, hcy, RH * 0.72 * (1 - fk) + 10, 0, 6.3); hx.stroke(); }   // характер: вспышка, красное уходит к центру
        if (aimOn && view.PRon && A.mxc != null && !view.blind) { var mp = proj(A.mxc, GY - 2, NETH * 0.5); if (mp) { var mr = cl(12 * F / mp[2], 6, 26), mj = shk * 6, mx = Math.round(mp[0] + (Math.sin(T * 31) + 0.5 * Math.sin(T * 47 + 2)) * mj), my = Math.round(mp[1] + (Math.sin(T * 27 + 1) + 0.5 * Math.sin(T * 41)) * mj * 0.7); hx.lineCap = 'butt';
          if (g.breath > 0.03) { var br = mr * (1.15 + 2.6 * (1 - Math.min(1, g.breath))); hx.lineWidth = A.top ? 5 : 4; hx.strokeStyle = '#181425'; hx.beginPath(); hx.arc(mx, my, br, 0, 6.3); hx.stroke(); hx.lineWidth = A.top ? 3 : 2; hx.strokeStyle = A.top ? '#2ce8f5' : '#ffffff'; hx.beginPath(); hx.arc(mx, my, br, 0, 6.3); hx.stroke(); }   // кольцо выдоха сжимается вокруг метки в воротах
          if (A.blocked) { hx.strokeStyle = OUT; hx.lineWidth = Math.max(5, mr * 0.75); hx.beginPath(); hx.moveTo(mx - mr * .85, my - mr * .85); hx.lineTo(mx + mr * .85, my + mr * .85); hx.moveTo(mx + mr * .85, my - mr * .85); hx.lineTo(mx - mr * .85, my + mr * .85); hx.stroke(); hx.strokeStyle = '#e43b44'; hx.lineWidth = Math.max(3, mr * 0.42); hx.stroke(); }
          else { hx.fillStyle = OUT; hx.beginPath(); hx.arc(mx, my, mr, 0, 6.3); hx.fill(); hx.fillStyle = '#ffffff'; hx.beginPath(); hx.arc(mx, my, mr * .75, 0, 6.3); hx.fill(); hx.fillStyle = A.top ? '#2ce8f5' : '#63c74d'; hx.beginPath(); hx.arc(mx, my, mr * .34, 0, 6.3); hx.fill(); } } }
        if (view.labels && view.labels.length) { var mt = view.mate, mq = mt ? proj(mt[0], mt[1] + 27, 66) : null, lx = 0, ly = 0, sd = 0, meY = (view.hudY || RH - 26) - 20;
          if (mq && mq[0] > -30 && mq[0] < RW + 30) { lx = cl(Math.round(mq[0]), 44, RW - 44); ly = cl(Math.round(mq[1]), 100, RH - 160); } else if (mt) { sd = ((mt[0] - cam.x) * cam.r[0] + (mt[1] + 27 - cam.y) * cam.r[1]) < 0 ? -1 : 1; lx = sd < 0 ? 46 : RW - 46; ly = Math.round(RH * 0.5); }
          var tag = function (x, y, t, c, fg) { hx.font = '8px "Press Start 2P", monospace'; hx.textAlign = 'center'; hx.textBaseline = 'top'; var w = Math.round(hx.measureText(t).width) + 10; x = cl(Math.round(x), w / 2 + 2, RW - w / 2 - 2); B(OUT, x - w / 2 - 1, y - 1, w + 2, 15); B(c, x - w / 2, y, w, 13); hx.fillStyle = fg || OUT; hx.fillText(t, x, y + 3); hx.textAlign = 'left'; };
          view.labels.forEach(function (L) { var kd = L[0];
            if (kd === 'tag' && L[1] === 'me') { tag(RW / 2, meY, L[2], L[3]); meY -= 17; }
            else if (!mt) return;
            else if (kd === 'tag') { ly -= 17; tag(lx, ly, L[2], L[3]); }
            else if (kd === 'name') { ly -= 17; tag(lx, ly, (sd < 0 ? '< ' : '') + L[1] + (sd > 0 ? ' >' : ''), '#262b44', '#2ce8f5'); }
            else if (kd === 'mh') { ly -= 9; B(OUT, lx - 19, ly, 38, 7); B(L[1] >= 0.66 ? '#e43b44' : L[1] >= 0.33 ? '#feae34' : '#63c74d', lx - 18, ly + 1, Math.max(2, Math.round(36 * Math.max(0.08, L[1]))), 5); }
            else if (kd === 'hot') { ly -= 20; B(OUT, lx - 8, ly, 16, 18); B(Math.floor(T * 5) % 2 ? '#e43b44' : '#feae34', lx - 6, ly + 2, 12, 14); B('#ffffff', lx - 1, ly + 4, 3, 6); B('#ffffff', lx - 1, ly + 12, 3, 2); } }); }
        if (aimOn && A.ghost != null) { var gp2 = proj(A.ghost + (view.GW || 44) / 2, GY + 14, 38); if (gp2 && view.ghostT) { hx.font = '8px "Press Start 2P", monospace'; hx.textAlign = 'center'; hx.textBaseline = 'bottom'; hx.fillStyle = '#181425'; hx.fillText(view.ghostT, Math.round(gp2[0]) + 1, Math.round(gp2[1]) - 1); hx.fillStyle = '#2ce8f5'; hx.fillText(view.ghostT, Math.round(gp2[0]), Math.round(gp2[1]) - 2); hx.textAlign = 'left'; hx.textBaseline = 'top'; } }
        if (aimOn && A.lb) { var lp = proj(A.lb[0], A.lb[1], 22); if (lp) { var lr = cl(11 * F / lp[2], 6, 22), lx = Math.round(lp[0]), ly = Math.round(lp[1]); B(OUT, lx - lr - 1, ly - lr * .45 - 1, lr * 2 + 2, lr * .9 + 2); B(OUT, lx - lr * .45 - 1, ly - lr - 1, lr * .9 + 2, lr * 2 + 2); B('#e43b44', lx - lr, ly - lr * .36, lr * 2, lr * .72); B('#e43b44', lx - lr * .36, ly - lr, lr * .72, lr * 2); } }
        if (gkP && !g.empty) { var gh = g.gheat || 0, gp = proj(gkP[2] + gkP[4] / 2, gkP[3] + gkP[5] + 2, 0); if (gp) { var gw = cl(34 * F / gp[2], 14, 60) | 0, gx0 = Math.round(gp[0] - gw / 2), gy0 = Math.round(gp[1]) + 2; B(OUT, gx0 - 1, gy0 - 1, gw + 2, 6); B(gh >= 0.66 ? '#e43b44' : gh >= 0.33 ? '#feae34' : '#63c74d', gx0, gy0, Math.max(2, Math.round(gw * Math.max(0.08, gh))), 4); } }
        if (p.s === 'ready' && !view.blind) { var hh = g.heat || 0, hc = hh >= 0.66 ? '#e43b44' : hh >= 0.33 ? '#feae34' : '#63c74d', bx = Math.round(RW / 2 - 33), by = view.hudY || RH - 26, pulse = hh >= 0.66 && Math.floor(T * 6) % 2;
          B(OUT, bx - 2, by - 2, 70, 12); B('#262b44', bx, by, 66, 8); B(pulse ? '#ffffff' : hc, bx, by, Math.max(4, Math.round(66 * hh)), 8); B(OUT, bx + 21, by, 1, 8); B(OUT, bx + 44, by, 1, 8);
          B(OUT, bx - 2, by + 11, 70, 7); B(g.clock < 2.5 ? '#e43b44' : '#c0cbdc', bx - 1, by + 12, Math.max(0, Math.min(68, Math.round(68 * g.clock / view.CLOCK))), 5); }
        hx.globalAlpha = 1; }
      var ms = performance.now() - t0; DIVE.st.n++; DIVE.st.ms += ms; if (ms > DIVE.st.worst) DIVE.st.worst = ms;
      return hx;
    };
    DIVE.stat = function () { var s = DIVE.st; return { ok: DIVE.ok, why: DIVE.why, frames: s.n, ms: s.n ? s.ms / s.n : 0, worst: s.worst, dives: s.dives, bakeMs: s.bakeMs, warmMs: s.warmMs || 0, lost: s.lost || 0, tris: s.tris, s: sCur, k: sm((sCur - 0.3) / 0.7), phase: phase, spr: SPR ? SPR.size : 0 }; };
    DIVE.reset = function () { DIVE.st.n = 0; DIVE.st.ms = 0; DIVE.st.worst = 0; };
    DIVE.stop = function () { sCur = 0; phase = ''; wasWant = false; lastT = 0; hS = 0; bS = 0; flashT = 0; coreWas = null; hide(); };   // матч ушёл с экрана
    DIVE.probe = function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } };
    DIVE.peek = function () { return { gl: gl, glc: glc, hud: hud, cam: camNow, RW: RW, RH: RH, VP: VP }; };
    DIVE.k = function () { return sm((sCur - 0.3) / 0.7); };
    DIVE.netPt = function () { return netP ? [netP[0] - lastEX, netP[1]] : null; };   // где на экране ворота (в координатах льда игры): туда смотрит «Зона»
    DIVE.head = function () { return { hot: sm((hS - 0.2) / 0.8), breath: bS, flash: flashT > 0 ? flashT : 0, hum: !!HUM }; };
    return DIVE;
  })();

  /* ---------- Часть 2: связка с рисованием матча ---------- */
  var DVREC = null, DVA = null, DVBASE = null, DVCAP = '', DVDEEP = false, DVGL = null, DVERR = '', DVDBG = { finish: false }, DVL = [];
  function dvGlOk() { if (DVGL == null) DVGL = !!DV3.probe(); return DVGL; }   // есть ли WebGL: проверяется один раз, при первой надобности
  function dvOn() { return S.dive !== false && !DVERR && !SIM && dvGlOk(); }
  DV3.opt.sound = function () { return !!S.sound; }; DV3.opt.ac = function () { return ac(); };
  // строка в настройках
  function dvSetBtn() { if (!dvGlOk()) return '<button class="opt" type="button" disabled><b>НЫРОК КАМЕРЫ: НЕДОСТУПЕН. На этом устройстве матч идёт в виде сверху</b></button>';
    return '<button class="opt" type="button" data-act="tgl" data-k="dive"><b>' + (S.dive !== false ? 'НЫРОК КАМЕРЫ: ВКЛЮЧЁН. Когда целишься, камера уходит в голову игрока' : 'НЫРОК КАМЕРЫ: ВЫКЛЮЧЕН. Матч всегда в виде сверху') + '</b></button>'; }
  // какие кадры игроков игра нарисовала в этом кадре: их же ставит 3D-слой
  var dvSk0 = skater; skater = function (im, x, y) { if (!DVREC) return dvSk0.apply(this, arguments); DVCAP = G && Math.abs(x - (G.px - 25)) < 0.5 && Math.abs(y - (G.py - 27)) < 14 ? 'me' : 'sk'; try { return dvSk0.apply(this, arguments); } finally { DVCAP = ''; } };
  function dvHook(c) { var d0 = c.drawImage; c.drawImage = function (f, a1, a2, a3, a4, a5, a6, a7, a8) { if (DVCAP && DVREC && f) { var n = arguments.length; if (n === 9) DVREC.push([DVCAP, f, a5, a6, a7, a8, c.globalAlpha, a1, a2, a3, a4]); else if (n === 5) DVREC.push([DVCAP, f, a1, a2, a3, a4, c.globalAlpha]); else if (n === 3) DVREC.push([DVCAP, f, a1, a2, f.width, f.height, c.globalAlpha]); } return d0.apply(c, arguments); }; DV3.stop(); DVDEEP = false; }
  // лёд целиком и трибуны: рисует сама игра, только в запасной холст
  // Запасные холсты рисует сама игра. Чтобы это не меняло матч, на время рисования случайные числа берутся из своего счётчика, а сглаженное настроение трибун возвращается на место
  var dvSeed = 7;
  function dvRnd() { dvSeed = (dvSeed * 1103515245 + 12345) & 0x7fffffff; return dvSeed / 0x80000000; }
  function dvPure(fn) { var r0 = Math.random, cw0 = G.cwS; Math.random = dvRnd; try { fn(); } finally { Math.random = r0; G.cwS = cw0; } }
  function dvGround(c2, y0) { var cx0 = cx; cx = c2; try { dvPure(function () { cx.setTransform(1, 0, 0, 1, EX, -y0); cx.textBaseline = 'top'; cx.imageSmoothingEnabled = false; R('#181425', -EX, y0, W + 2 * EX, c2.canvas.height); artRink(G); if (typeof spIce === 'function') spIce(G); bench(G); if (G.u4D && typeof u4OwnNet === 'function') u4OwnNet(G); cx.fillStyle = '#dfe9f5'; cx.fillRect(104, 40, 112, 38); }); } finally { cx = cx0; } }
  function dvCrowd(c2) { var cx0 = cx; cx = c2; try { dvPure(function () { cx.setTransform(1, 0, 0, 1, EX, 62); cx.textBaseline = 'top'; cx.imageSmoothingEnabled = false; cx.globalAlpha = 1; crowd(G); }); } finally { cx = cx0; } }
  // лёд и игроки нарисованы, дальше игра рисует надписи и кнопки: здесь решается, ныряет ли камера, и надписи уходят на слой поверх 3D
  function dvNet() { return DV3.netPt(); }
  function dvSplit(g, cam) {
    var rec = DVREC, A = DVA; DVREC = null;
    if (!rec) { DVDEEP = false; return; }
    var art = typeof artRinkOn === 'function' && artRinkOn(g), hard = !art || g.pause > 0 || !!g.fight || !!g.la || !!g.dkI || !!g.cn || !!g.dk, ok = !hard && !g.cele;
    var want = ok && !!A && A.armed && !!PR && PR.id !== -1 && g.puck.s === 'ready', hc = null, hudY = H - 26, i;
    // всплески и вспышки (ленты эффектов) и полоса зоны: то, что игра рисует на льду сверху, уходит в 3D теми же кадрами
    if (typeof PLFXL !== 'undefined' && PLFXL.length && typeof PLF !== 'undefined') for (i = 0; i < PLFXL.length; i++) { var fe = PLFXL[i], fq = PLF[fe.n], fi = img(fe.n + '.png'); if (!fq || !fi || fe.t < 0) continue; var fk = Math.floor(fe.t * fq[3]); if (fk >= fq[2]) continue; rec.push(['fx', fi, fe.x - fq[0] * fe.z / 2, fe.y - fq[1] * fe.z * fe.ay, fq[0] * fe.z, fq[1] * fe.z, 1, fk * fq[0], 0, fq[0], fq[1]]); }
    var zoneA = g.puck.s === 'ready' && g.pause <= 0 && inZone() ? 0.45 + 0.25 * Math.sin(g.T * 6) : 0;
    if (typeof r12On === 'function' && r12On() && M.mateHead && g.mate && !g.r12out && !g.fight && !g.so) { if (g.mheat >= 0.5) DVL.push(['hot']); else if (g.play && !g.play.pass && g.puck.s === 'ready' && typeof r12Ask === 'function' && r12Ask()) DVL.push(['tag', 'mate', tr('МАЛОЙ: «ДАЙ!»'), Math.floor(g.T * 5) % 2 ? '#fee761' : '#ffffff']); }
    // шкалы головы и времени на бросок встают над плашками, которые игра рисует у нижнего края
    if (g.strip) hudY = 342; else if (SID(M.id) >= 2 && S.values && S.values.length && !g.core && !M.noHints) hudY = 372;
    try { DV3.opt.finish = DVDBG.finish; hc = DV3.frame({ cv: cv, g: g, EX: EX, W: W, H: H, WH: WH(), cam: cam, s: stick(), A: A && PR ? A : null, want: want, ok: ok, hard: hard, rec: rec, PRon: !!PR, GOAL_Y: GOAL_Y, NET_L: NET_L, NET_R: NET_R, CLOCK: CLOCK, pdy: typeof artPuckDy === 'function' ? artPuckDy() : 0, kit: g.kit && g.kit.me, blind: !!M.blind, key: M.id + '|' + EX + '|' + WH(), ground: dvGround, crowd: dvCrowd, net: img('rink_long.png'), warm: art, parts: g.parts, zoneA: zoneA, GW: GW, gold: typeof giftGoldIce === 'function' && giftGoldIce(), hudY: hudY, ghostT: tr('БУДЕТ ТУТ'), labels: DVL, mate: g.mate && !g.so && !(g.night && g.night.solo) && !g.la ? [g.mate.x, g.mate.y] : null }); }
    catch (e) { hc = null; DVERR = String(e && e.stack || e); try { DV3.stop(); } catch (x) {} }
    DVDEEP = !!hc && DV3.stat().s > 0.3;
    if (DVDEEP) U3Q = U3Q.filter(function (q) { return q[2]; });   // подписи, привязанные к местам на льду в виде сверху (над игроками), от первого лица не рисуются
    if (hc) { DVBASE = cx; hc.setTransform(1, 0, 0, 1, EX, 0); hc.textBaseline = 'top'; hc.textAlign = cx.textAlign; hc.font = cx.font; hc.globalAlpha = 1; hc.lineWidth = 1; cx = hc; }
  }
  if (typeof window !== 'undefined') window.__dive = { on: dvOn, err: function () { return DVERR; }, deep: function () { return DVDEEP; }, stat: function () { return DV3.stat(); }, head: function () { return DV3.head(); }, labels: function () { return DVL.map(function (q) { return q.join('|'); }); }, peek: function () { return DV3.peek(); }, dbg: DVDBG, opt: DV3.opt, reset: function () { DV3.reset(); } };
