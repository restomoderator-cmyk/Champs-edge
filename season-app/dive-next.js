  /* ===== НЫРОК КАМЕРЫ (25 декабря 2026): когда начинается прицеливание, камера уходит из вида сверху в голову героя, после броска возвращается.
     Только картинка: правила, время и управление матча не меняются. Перенос из песочницы «Сюжетный матч с нырком» (nyrok/pesochnica-2-ishodniki-25dec).
     Подключает patch-dive.py; выключатель в настройках (S.dive); без WebGL и при любой ошибке слоя матч рисуется как раньше.
     Описание, список исправленных ошибок и замеры: docs/nyrok-kamery-25dec.md. Проверка: node divecheck.js.
     Часть 1: 3D-слой на WebGL 1 (DV3). Часть 2: связка с рисованием матча (dv*). ===== */
  /* модели из Blender (волна 2А): арены, зрители, ворота, критик, руки. Файлы season-app/blender/out/*.js, вшивает patch-dive.py. Нет моделей: нырок рисует прежнюю сцену, собранную кодом */
  var DVBL = /*DVBL*/null;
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
    var RP = { kit: ramp('#0b5f6b', '#17a7b8', '#2ce8f5'), white: ramp('#c0cbdc', '#ffffff'), navy: ramp('#181425', '#262b44', '#3a4466'), ink2: ramp('#181425', '#1f1b30'), steel: ramp('#8b9bb4', '#dfe9f5'), wood: ramp('#8a4836', '#b86f50'),
      /* волна 5 «Вещи»: у клюшки и краг свои ряды палитры. Без вещей цвета те же, что были (дерево, белая обмотка, тёмно-синие краги) */
      shaft: ramp('#8a4836', '#b86f50'), stripe: ramp('#8a4836', '#b86f50'), tape: ramp('#c0cbdc', '#ffffff'), bend: ramp('#181425', '#1f1b30'), glove: ramp('#181425', '#262b44', '#3a4466'), fing: ramp('#181425', '#262b44', '#3a4466'), cuff: ramp('#c0cbdc', '#ffffff') };
    Object.keys(RP).forEach(function (k) { RP[k].nm = k; });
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
    var EYE = 43, PITCH = 0.16, BLADE = [2, -56, 2], HS = 1.15, HST = 0;   // HST: сколько полос на древке у выбранной клюшки (вещи, волна 5)
    function hands() {
      Bs = { o: [0, 0], R: [-1, 0], F: [0, 1] }; var sp = Math.sin(PITCH), cp = Math.cos(PITCH), C = { r: [1, 0, 0], u: [0, -sp, cp], f: [0, -cp, -sp] }, pos = [0, 0, EYE];
      var v = function (r, u, f) { return [0, 1, 2].map(function (i) { return pos[i] + C.r[i] * r + C.u[i] * u + C.f[i] * f; }); }, lo = v(5, -25, 46), up = v(-5, -27, 34), bl = BLADE, id = function (n) { setId(200 + n); }, A = [C.r, C.f.map(function (q) { return -q; }), C.u];
      id(1); var top = add(up, up.map(function (q, i) { return (q - lo[i]) * .4; })); tube([[top, 1], [mix(top, up, .45), 1]], RP.tape, { m: 7 }); tube([[mix(top, up, .45), 1], [lo, 1]], RP.shaft, { m: 7 }); if (HST > 0) { var sn = 2 * HST + 1, sP = [], sM = [], si; for (si = 0; si <= sn; si++) { sP.push([mix(lo, bl, 0.12 + 0.6 * si / sn), 1]); sM.push(si % 2 ? RP.stripe : RP.shaft); } tube([[lo, 1], sP[0]], RP.shaft, { m: 7 }); tube(sP, sM.slice(1), { m: 7 }); tube([sP[sn], [bl, 1]], RP.shaft, { m: 7 }); } else tube([[lo, 1], [bl, 1]], RP.shaft, { m: 7 }); id(2); ell(add(bl, [-5, 0, 1.5]), [7, 1.2, 2.6], function (u) { return u > -.62 && u < .7 ? RP.tape : RP.bend; }, { e: .6, ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], n: 6, m: 12 });
      [[lo, v(13, -40, 30)], [up, v(-11, -42, 22)]].forEach(function (pe, i) { var p = pe[0], e = pe[1]; id(3 + i * 10); var q = function (k) { return mix(p, e, k); }, rf = C.u; tube([[q(.0), 3.1, 2.8], [q(.17), 4.1, 3.7], [q(.24), 4.5, 4.1], [q(.25), 4.1, 3.8], [q(.31), 4.1, 3.8], [q(.32), 4.1, 3.8], [q(1), 5.4, 5]], [RP.glove, RP.glove, RP.cuff, RP.cuff, RP.cuff, RP.kit], { ref: rf, m: 14 });
        id(4 + i * 10); ell(add(p, C.u.map(function (n, k) { return n * .4 + C.f[k] * .2; })), [3.9, 3.3, 3.1], RP.glove, { e: .65, ax: A }); for (var j = 0; j < 4; j++) { id(5 + i * 10 + j); ell(p.map(function (n, k) { return n + C.r[k] * (j * 1.75 - 2.6) + C.u[k] * 1.7 + C.f[k] * 2.2; }), [1.05, 1.9, 1.7], RP.fing, { e: .8, ax: A, n: 6, m: 8 }); } id(9 + i * 10); ell(p.map(function (n, k) { return n + C.r[k] * (i ? 3.4 : -3.4) + C.u[k] * .6 - C.f[k] * .6; }), [1.2, 1.9, 1.5], RP.glove, { ax: A, n: 6, m: 8 }); });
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
    /* модели из Blender: вершины целые, свет запечён. uStep: стены, потолок и ступени получают ступенчатый свет от ламп крупными клетками (8 единиц площадки), как у остальной игры.
       uCut: пока камера спускается, всё высокое, что висит между ней и льдом (крыша, фермы, табло), не рисуется */
    var VS_MOD = 'attribute vec3 aPos;attribute vec2 aUV;attribute vec3 aNrm;attribute float aSh;attribute vec3 aPos2;uniform mat4 uVP,uM;uniform float uScale,uUVS,uMix;varying vec2 vUV;varying float vS;varying vec3 vP;varying float vZ;varying float vW;void main(){vec3 p=mix(aPos,aPos2,uMix)*uScale;vec4 w=uM*vec4(p,1.);vUV=aUV*uUVS;vS=aSh;vP=p-aNrm*.5;vZ=w.z;gl_Position=uVP*w;vW=gl_Position.w;}';
    var FS_MOD = HP + 'varying vec2 vUV;varying float vS;varying vec3 vP;varying float vZ;varying float vW;uniform sampler2D uTex;uniform float uMode,uPass,uId,uCut,uBias,uStep,uUp;uniform vec3 uTint;uniform vec4 uHall;uniform vec2 uLF;\nvoid main(){if(vP.z>58.&&vZ<uCut&&(vP.z>uHall.w-9.||vP.x>-16.&&vP.x<336.&&vP.y>-44.))discard;vec4 c=texture2D(uTex,vec2(vUV.x,vUV.y+uUp),uBias);if(uMode>1.5&&uMode<2.5&&c.a<.5)discard;if(uPass>.5){' + PACK + 'return;}'
      + 'float s=uMode>.5&&uMode<1.5?1.:vS;if(uStep>.5&&(vP.z>21.||vP.z<0.)){vec3 q=floor(vP/8.)*8.+4.;float g=304./uHall.z,x=clamp(q.x,8.,312.);vec3 d=vec3(abs(fract((x-8.01)/g)-.5)*g+abs(q.x-x),abs(fract((q.y-uHall.x)/uHall.y)-.5)*uHall.y,(uHall.w-20.-q.z)*.55);'
      + 'float l=clamp(1.-length(d)/125.,0.,1.),h=fract(sin(dot(q,vec3(.129898,.78233,.37719)))*43758.5453)-.5,k=.74+.72*l+h*.13*clamp(1.25-vW/800.,0.,1.);s*=floor(k*7.+.5)/7.;}'
      + 'vec3 o=min(c.rgb*s*uTint,vec3(1.));gl_FragColor=uMode>2.5?vec4(o,c.a):vec4(o,uId/255.);}';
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
    Batch.prototype.tri3 = function (p, q, r, cp, cq, cr) { this.a.push(p[0], p[1], p[2], 0, 0, cp[0], cp[1], cp[2], cp[3], q[0], q[1], q[2], 0, 0, cq[0], cq[1], cq[2], cq[3], r[0], r[1], r[2], 0, 0, cr[0], cr[1], cr[2], cr[3]); };   // свой цвет у каждой вершины: мягкие пятна без рисунка
    Batch.prototype.cnt = function () { return this.a.length / 9; };
    Batch.prototype.up = function () { gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.a), this.dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); this.n = this.a.length / 9; this.a = []; return this; };
    function bindBatch(b) { gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 36, 20); }
    function mkc(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    /* ================= модели из Blender (волна 2А) ================= */
    var BL = DVBL, MD = null, HB2 = null, PIXC = {}, BLB = {}, BLLATE = {}, blT = 0, blTb = '', BLWAIT = 4000, cwO = 0, MOOD = [0, 0], ARX = [1, 1], CP = null, FANN = 0, MODEN = { opaque: 0, emit: 1, cutout: 2, crowd: 2, blend: 3 }, INK3 = [24, 20, 37];
    /* критик с блокнотом: одно и то же место на всех аренах, низкий помост с тёмной спинкой за воротами чуть правее. Карточка 32x40, пять кадров: сидит, смотрит, пишет, пишет, думает. В прежней сцене (без модели) он сидит на трибуне */
    var MAN = { x: 196, y: -29, z: 50, w: 62, h: 78 };
    function b64u(t) { var b = atob(t.replace(/ /g, '')), a = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
    // картинка модели раскодируется заранее, вне кадра: { w, h, d } или null, пока не готова
    function blPix(k) { var o = PIXC[k]; if (o) return o.d ? o : null; o = PIXC[k] = { bad: false, d: null }; var im = new Image(), q = BL[k].tex, src; for (src in q) break;
      im.onload = function () { try { var c = mkc(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); o.w = im.width; o.h = im.height; o.d = x.getImageData(0, 0, o.w, o.h).data; } catch (e) { o.bad = true; } }; im.onerror = function () { o.bad = true; }; im.src = q[src].replace(/base64,(.*)$/, function (m, z) { return 'base64,' + z.replace(/ /g, ''); }); return null; }
    /* что рисовать в этом матче: имя модели арены, '' (модели нет, прежняя сцена) или null (картинки ещё готовятся) */
    /* тест 29 декабря: в сборке тестеров листы моделей лежат отдельными файлами и идут по сети. Раньше 4 секунды ожидания ставили на модели крест до перезагрузки страницы, хотя лист мог дойти позже.
       Теперь после 4 секунд нырок идёт в прежней сцене, а лист продолжает грузиться: дошёл, и модель встаёт, когда камера вернётся наверх. Крест ставит только настоящая ошибка (лист не открылся) */
    function blArena(view) { var b = String(view.arena || '').replace(/_k\d+$/, ''), i, all = true, yd = b.indexOf('yard') === 0; if (!BL || !P.mod || !b || BLB[b] || (yd ? !BL[b] : !BL['arena_' + b] || !BL['crowd_' + b]) || !BL.goal) return '';
      var L = yd ? [b, 'goal'] : ['arena_' + b, 'crowd_' + b, 'goal']; if (!yd && BL['fans_' + b]) L.push('fans_' + b); for (i = 0; i < L.length; i++) { if (!blPix(L[i])) all = false; if (PIXC[L[i]].bad) { BLB[b] = 1; return ''; } }
      if (all) { blT = 0; blTb = ''; return b; } var now = performance.now(); if (!blT || blTb !== b) { blT = now; blTb = b; } if (now - blT > BLWAIT) { BLLATE[b] = 1; return ''; } return null; }
    function shd(c, k) { var t = k <= 1 ? INK3 : [255, 255, 255], q = k <= 1 ? 1 - k : k - 1; return [0, 1, 2].map(function (i) { return Math.round(c[i] + (t[i] - c[i]) * q); }); }
    function hx3(h) { return hex(h).map(function (v) { return Math.round(v * 255); }); }
    /* перекраска листа: три опорных цвета (и все их тени, которые кладёт Blender) меняются на цвета клуба. y0..y1: только эта полоса листа */
    function recol(d, w, from, to, y0, y1) { var mp = {}, i, j, r, g, b, KS = [0.42, 0.5, 0.6, 0.7, 0.72, 0.8, 1, 1.18, 1.22, 1.25, 1.3], n; for (i = 0; i < 3; i++) for (j = 0; j < KS.length; j++) { var a = shd(hx3(from[i]), KS[j]), t = shd(hx3(to[i]), KS[j]); for (r = -1; r < 2; r++) for (g = -1; g < 2; g++) for (b = -1; b < 2; b++) { n = (a[0] + r) << 16 | (a[1] + g) << 8 | (a[2] + b); if (!mp[n] || (!r && !g && !b)) mp[n] = t; } }
      for (i = y0 * w * 4; i < y1 * w * 4; i += 4) if (d[i + 3]) { n = mp[d[i] << 16 | d[i + 1] << 8 | d[i + 2]]; if (n) { d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; } } }
    /* текстура с уменьшенными копиями, чтобы даль не рябила. Копии собираются вручную: точка усредняется только внутри своего кусочка листа (id), соседние кусочки не подмешиваются.
       Кусочки «да или нет» (люди, фермы) остаются с чёткими краями. Стороны листов степени двойки: WebGL 1 иначе копий не даёт */
    function mipTex(d, w, h, id, rep) { var t = gl.createTexture(), L = 0, nw = w, nh = h, i, x, y, soft = {}; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      for (i = 0; i < w * h; i++) { var al = d[i * 4 + 3]; if (al > 0 && al < 255) soft[id[i]] = 1; }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d instanceof Uint8Array ? d : new Uint8Array(d.buffer, d.byteOffset, d.length));
      while (nw > 1 || nh > 1) { L++; nw = Math.max(1, w >> L); nh = Math.max(1, h >> L); var o = new Uint8Array(nw * nh * 4), sx = w / nw, sy = h / nh, st = L > 3 ? 1 << (L - 3) : 1;
        for (y = 0; y < nh; y++) for (x = 0; x < nw; x++) { var c = id[Math.floor((y + .5) * sy) * w + Math.floor((x + .5) * sx)], r = 0, g = 0, b = 0, a = 0, n = 0, xx, yy; for (yy = y * sy | 0; yy < (y + 1) * sy; yy += st) for (xx = x * sx | 0; xx < (x + 1) * sx; xx += st) { i = yy * w + xx; if (id[i] !== c) continue; var q = d[i * 4 + 3]; n++; if (!q) continue; r += d[i * 4] * q; g += d[i * 4 + 1] * q; b += d[i * 4 + 2] * q; a += q; }
          i = (y * nw + x) * 4; if (a) { o[i] = r / a; o[i + 1] = g / a; o[i + 2] = b / a; a = a / n; o[i + 3] = soft[c] ? a : a > 96 ? 255 : 0; } }
        gl.texImage2D(gl.TEXTURE_2D, L, gl.RGBA, nw, nh, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    function blBuf(t, kind) { var b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, b64u(t), gl.STATIC_DRAW); return b; }
    function blGeo(d) { return { d: d, vb: blBuf(d.vb, gl.ARRAY_BUFFER), ib: blBuf(d.ib, gl.ELEMENT_ARRAY_BUFFER) }; }
    function gridId(w, h, cw, ch) { var a = new Int16Array(w * h), i; for (i = 0; i < a.length; i++) a[i] = Math.floor(i % w / cw) + 64 * Math.floor(Math.floor(i / w) / ch); return a; }
    function blFree() { if (!MD) return; [MD.geo, MD.goal].forEach(function (g) { if (g) { gl.deleteBuffer(g.vb); gl.deleteBuffer(g.ib); } }); MD.crowd.concat([MD.atlas, MD.goalT, MD.fansT]).forEach(function (t) { if (t) gl.deleteTexture(t); }); MD = null; }
    /* модель арены матча: один раз в начале матча. Прошлая удаляется, раскодированные листы других арен тоже */
    /* двор и ночной каток (волна 4А): модель двора из Blender, трибун нет. Дворовые ворота модели убираются: на ночном катке стоят ворота игры, в «3 на 3» валенки.
       Ночной каток: коробка модели (420 в длину) короче площадки игры (820), поэтому прямая часть бортов вытягивается по длине. Дома и гаражи сбоку вытягиваются вместе с ней,
       а мелкое (фонари, снеговик, деревья, бельё) переезжает целиком, без искажения. Для «3 на 3» коробка модели совпадает с катком мини-игры: ничего не вытягивается */
    function blYard(b, view) {
      blFree(); var A = BL[b], pa = PIXC[b], m = A.meta, r = m.rect, an = A.anchors || {}, u8 = b64u(A.vb), ib8 = b64u(A.ib), V = new Int16Array(u8.buffer, 0, u8.length >> 1), I = new Uint16Array(ib8.buffer, 0, ib8.length >> 1), K = 1 / A.scale, i, j, k, part = {}, c26 = 26;
      A.parts.forEach(function (q) { part[q.n] = q; });
      var ext = view.yardLen ? Math.max(0, view.yardLen - (r[3] - r[1])) : 0, ya = r[1] + c26, yb = r[3] - c26, kk = (yb - ya + ext) / (yb - ya), f = function (y) { return y <= ya ? y : y >= yb ? y + ext : ya + (y - ya) * kk; };
      var X = function (v) { return V[v * 7] * A.scale; }, Y = function (v) { return V[v * 7 + 1] * A.scale; }, Z = function (v) { return V[v * 7 + 2] * A.scale; }, setY = function (v, y) { V[v * 7 + 1] = Math.round(y * K); }, seen = new Uint8Array(V.length / 7);
      // ворота модели: все треугольники в коробке ворот выбрасываются
      var sh = part.shell, gs = [an.goal_far ? [an.goal_far, 1] : null, an.goal_near ? [an.goal_near, -1] : null];
      if (sh) for (i = sh.i0; i < sh.i0 + sh.ic; i += 3) { gs.forEach(function (q) { if (!q) return; var G0 = q[0], sg = q[1], in3 = true; for (j = 0; j < 3; j++) { var v = I[i + j], dy = (G0[1] - Y(v)) * sg; if (Math.abs(X(v) - G0[0]) > G0[3] + 4 || dy < -3 || dy > 17 || Z(v) > G0[4] + 4) { in3 = false; break; } } if (in3) I[i + 1] = I[i + 2] = I[i]; }); }
      /* итоговая проверка: камера стоит в 56 точках позади шайбы, и у своего края катка она оказывалась за дальним от ворот забором: столб и сетка забора закрывали лёд, ворота и прицел
         («Буллит дня» в первую секунду попытки). Назад камера не смотрит, поэтому всё, что стоит у своего края и позади него, не рисуется. Земля остаётся */
      A.parts.forEach(function (q) { if (!q.ic || q.n === 'ice') return; for (var t = q.i0; t < q.i0 + q.ic; t += 3) { if (Math.min(Y(I[t]), Y(I[t + 1]), Y(I[t + 2])) >= yb - 1 && Math.max(Z(I[t]), Z(I[t + 1]), Z(I[t + 2])) > 2) I[t + 1] = I[t + 2] = I[t]; } });
      if (ext > 0) {
        var lamps = an.lamps || [], sn = an.snowman, near = function (y) { var best = null, bd = 1e9; lamps.forEach(function (q) { var d = Math.abs(q[1] - y); if (d < bd) { bd = d; best = q; } }); return best; };
        A.parts.forEach(function (q) { if (!q.ic || q.n === 'ice') return; var rigid = q.n === 'lights' || q.n === 'glow';
          if (q.n === 'cutout') { for (i = q.i0; i + 5 < q.i0 + q.ic; i += 6) { var vs = [], qy = 0; for (j = 0; j < 6; j++) if (vs.indexOf(I[i + j]) < 0) vs.push(I[i + j]); vs.forEach(function (v) { qy += Y(v) / vs.length; }); var dq = f(qy) - qy; vs.forEach(function (v) { if (!seen[v]) { seen[v] = 1; setY(v, Y(v) + dq); } }); } return; }   // сетка за воротами, деревья, бельё: каждая плоскость переезжает целиком
          for (i = q.i0; i < q.i0 + q.ic; i += 3) { var cy = (Y(I[i]) + Y(I[i + 1]) + Y(I[i + 2])) / 3, la = rigid ? near(cy) : null;
            for (j = 0; j < 3; j++) { var v = I[i + j]; if (seen[v]) continue; seen[v] = 1; var y = Y(v), x = X(v), ny;
              if (la) ny = y + f(la[1]) - la[1];
              else { ny = f(y); if (q.n === 'shell') { lamps.forEach(function (L) { var lx = L[0] < (r[0] + r[2]) / 2 ? L[0] - 22 : L[0] + 22; if (Math.abs(y - L[1]) <= 2.5 && (Math.abs(x - lx) <= 2.5 || (Z(v) >= 90 && Math.abs(x - (lx + L[0]) / 2) <= 14))) ny = y + f(L[1]) - L[1]; }); if (sn && Math.hypot(x - sn[0], y - sn[1]) <= 14) ny = y + f(sn[1]) - sn[1]; } }
              if (ny != null) setY(v, ny); } } }); }
      var o = { name: b, yard: true, geo: null, goal: null, crowd: [], fansT: null, m: m, an: an, C: null, dy: view.yardY != null ? view.yardY - r[1] : 0, f: f };
      MD = o; o.atlas = mipTex(new Uint8Array(pa.d), pa.w, pa.h, gridId(pa.w, pa.h, 8, 8));
      var vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, u8, gl.STATIC_DRAW); var ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ib8, gl.STATIC_DRAW); o.geo = { d: A, vb: vbo, ib: ibo };
      if (view.yardGoal !== false) { o.goal = blGeo(BL.goal); var pg = PIXC.goal; o.goalT = mipTex(new Uint8Array(pg.d), pg.w, pg.h, gridId(pg.w, pg.h, 8, 8)); }
      ARX = [view.yardLen ? (152 + view.EX) / ((r[2] - r[0]) / 2) : 1, 1]; CP = null; }
    function blBuild(b, view) {
      if (b.indexOf('yard') === 0) return blYard(b, view);
      blFree(); var A = BL['arena_' + b], C = BL['crowd_' + b], pa = PIXC['arena_' + b], pc = PIXC['crowd_' + b], F = BL['fans_' + b], i, x, y, k, m = A.meta, rv = view.rv, me = view.kit, guest = b.indexOf('gosti_') === 0;
      Object.keys(PIXC).forEach(function (q) { if (/^(arena|crowd|fans)_/.test(q) && q.slice(q.indexOf('_') + 1) !== b) delete PIXC[q]; });
      var o = { name: b, geo: null, goal: null, crowd: [], fansT: null, C: C, m: m, an: A.anchors }, da = new Uint8Array(pa.d), dc = new Uint8Array(pc.d), tri = function (c) { return [c.j, c.d || c.j, c.t || '#ffffff']; };
      if (guest && rv) { recol(da, pa.w, m.club, tri(rv), 0, pa.h); for (i = 0; i < 3; i++) recol(dc, pc.w, m.club, tri(rv), i * C.moodH, i * C.moodH + 2 * C.cellH); }   // чужая арена: в цветах соперника
      var aw = guest ? me : rv; if (aw && m.big) for (i = 0; i < 3; i++) recol(dc, pc.w, m.away, tri(aw), i * C.moodH + 2 * C.cellH, (i + 1) * C.moodH);   // сектор гостей: в цветах гостей этого матча
      var id = new Int16Array(pa.w * pa.h).fill(-1); m.reg.forEach(function (q, n) { for (y = q[1]; y < q[1] + q[3]; y++) for (x = q[0]; x < q[0] + q[2]; x++) id[y * pa.w + x] = n; });
      // зазор между кусочками листа закрашивается крайними точками соседа: иначе на стыке борта и льда проскакивали чёрные точки
      m.reg.forEach(function (q, n) { for (y = Math.max(0, q[1] - 4); y < Math.min(pa.h, q[1] + q[3] + 4); y++) for (x = Math.max(0, q[0] - 4); x < Math.min(pa.w, q[0] + q[2] + 4); x++) { var j = y * pa.w + x; if (id[j] >= 0) continue; id[j] = n; var e = (cl(y, q[1], q[1] + q[3] - 1) * pa.w + cl(x, q[0], q[0] + q[2] - 1)) * 4; for (i = 0; i < 4; i++) da[j * 4 + i] = da[e + i]; } });
      MD = o; o.atlas = mipTex(da, pa.w, pa.h, id);
      // четыре кадра движения рядов: четыре отдельные текстуры, у каждой своё повторение по ширине. Так у дальних рядов работают уменьшенные копии и нет швов
      var fw = C.cellW, ids = new Int16Array(fw * pc.h); for (i = 0; i < ids.length; i++) ids[i] = Math.floor(Math.floor(i / fw) / C.cellH); for (k = 0; k < C.cols; k++) { var fr = new Uint8Array(fw * pc.h * 4); for (y = 0; y < pc.h; y++) fr.set(dc.subarray((y * pc.w + k * fw) * 4, (y * pc.w + (k + 1) * fw) * 4), y * fw * 4); o.crowd.push(mipTex(fr, fw, pc.h, ids, true)); }
      if (F) { var pf = PIXC['fans_' + b]; o.fansT = mipTex(new Uint8Array(pf.d), pf.w, pf.h, gridId(pf.w, pf.h, F.cellW, F.cellH)); o.F = F; o.fans = (A.anchors.fans || []).filter(function (q, i) { return b !== 'medved' || i % 3 === 1; });
        if (b === 'shkola' || b === 'ded') { var more = []; o.fans.forEach(function (q) { more.push(q); if (o.fans.some(function (z) { return z[0] === q[0] && z[1] > q[1] + 1 && z[1] < q[1] + 60; })) { more.push([q[0], q[1] + 18, q[2]]); more.push([q[0], q[1] + 36, q[2]]); } }); o.fans = more; } }   /* волна 2Б: на Школе и катке Деда людей было мало */
      o.geo = blGeo(A); o.goal = blGeo(BL.goal); var pg = PIXC.goal; o.goalT = mipTex(new Uint8Array(pg.d), pg.w, pg.h, gridId(pg.w, pg.h, 8, 8));
      ARX = [(152 + view.EX) / 152, (view.WH - 8 + 28) / 820]; CP = A.anchors.critic; }
    // руки из Blender (вариант Б): грузятся, когда выбраны; карточка критика
    function blHands() { if (HB2) return HB2.t ? HB2 : null; if (!BL || !BL.hands || !P.mod) return null; var p = blPix('hands'); if (!p) return null; try { var d = BL.hands, h = blGeo(d), k; h.pose = {}; for (k in d.poses) h.pose[k] = blBuf(d.poses[k], gl.ARRAY_BUFFER); h.t = tex(null, p.w, p.h, new Uint8Array(p.d)); h.gk = ''; return (HB2 = h); } catch (e) { HB2 = { t: null }; DIVE.blErr = String(e && e.stack || e); return null; } }   // не собрались: остаются руки А
    function blCritic() { if (TX.critic || !BL || !BL.critic) return; var p = blPix('critic'); if (p) try { TX.critic = mipTex(new Uint8Array(p.d), p.w, p.h, gridId(p.w, p.h, BL.critic.cellW, 64)); } catch (e) { TX.critic = null; BL.critic = null; DIVE.blErr = String(e && e.stack || e); } }

    function glInit() {
      P = {}; TX = {}; MESH = {}; ST = []; PKB = null; MD = null; HB2 = null; ADK = ''; FB = null; RW = 0; RH = 0; stKey = ''; palKey = ''; crowdC = null; warmKey = ''; if (SPR) SPR.clear();
      P.fig = prog(VS_FIG, FS_FIG, ['aPos', 'aNrm', 'aMI']); P.tex = prog(VS_TEX, FS_TEX, ['aPos', 'aUV', 'aCol']); P.post = prog(VS_POST, FS_POST, ['aP']); try { P.mod = BL && prog(VS_MOD, FS_MOD, ['aPos', 'aUV', 'aNrm', 'aSh', 'aPos2']); } catch (e) { P.mod = null; DIVE.blErr = String(e && e.message || e); }   // шейдер моделей не собрался: остаётся прежняя сцена
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
      QB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      PALW = NM * 3; TX.pal = tex(null, PALW, PALH, new Uint8Array(PALW * PALH * 4)); TX.white = tex(null, 1, 1, new Uint8Array([255, 255, 255, 255]));
      // борт вблизи: белая стенка, жёлтая полоса у льда, красная кромка сверху (как полосы торцевого борта в игре)
      var c = mkc(8, 16), q = c.getContext('2d'); q.fillStyle = '#ffffff'; q.fillRect(0, 0, 8, 16); q.fillStyle = '#c0cbdc'; q.fillRect(0, 0, 8, 2); q.fillStyle = '#e43b44'; q.fillRect(0, 2, 8, 1); q.fillStyle = '#fee761'; q.fillRect(0, 12, 8, 4); q.fillStyle = '#c0cbdc'; q.fillRect(0, 11, 8, 1); TX.board = tex(c);
      var t0 = performance.now(); MESH.hands = figMesh(bake(hands)); MESH.hst = HST; DIVE.st.bakeMs = performance.now() - t0;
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
    /* волна 5 «Вещи»: цвета клюшки и краг. c: три тона [тень, основа, свет], или 'kit' (цвет клуба), или 'trim' (цвет отделки формы) */
    function gearRGB(c, kit) { var j = (kit && kit.j) || '#17a7b8', d = (kit && kit.d) || '#0b5f6b', t = (kit && kit.t) || '#ffffff';
      if (c === 'kit') return [hx3(d), hx3(j), hx3(j).map(function (v) { return Math.min(255, Math.round(v * 1.25 + 20)); })]; if (c === 'trim') return [shd(hx3(t), 0.72), hx3(t), hx3(t)];
      return [0, 1, 2].map(function (q) { return hx3(c[Math.min(q, c.length - 1)]); }); }
    function gearKey(gear, k) { return gear && gear.key ? gear.key + '|' + ((k && k.j) || '') + ((k && k.d) || '') + ((k && k.t) || '') : ''; }
    function setKit(k, gear) { var j = (k && k.j) || '#17a7b8', d = (k && k.d) || '#0b5f6b', key = j + d + gearKey(gear, k); if (key === palKey) return; palKey = key; var hi = hex(j).map(function (v) { return Math.min(1, v * 1.25 + 0.08); }), pal = new Uint8Array(PALW * 4);
      var st = gear && gear.stick, gv = gear && gear.glove, ov = { shaft: st && st.shaft, stripe: st && (st.stripe || st.shaft), tape: st && st.tape, bend: st && st.blade, glove: gv && gv.glove, fing: gv && gv.pad, cuff: gv && gv.cuff };
      RPL.forEach(function (r) { var c = r === RP.kit ? [d, j, null] : r.c, g3 = r.nm && ov[r.nm] ? gearRGB(ov[r.nm], k) : null; for (var s = 0; s < 3; s++) { var h = g3 ? g3[s].map(function (v) { return v / 255; }) : r === RP.kit && s === 2 ? hi : hex(c[Math.min(s, c.length - 1)] || c[c.length - 1]), o = (r.i * 3 + s) * 4; pal[o] = h[0] * 255; pal[o + 1] = h[1] * 255; pal[o + 2] = h[2] * 255; pal[o + 3] = 255; } });
      gl.bindTexture(gl.TEXTURE_2D, TX.pal); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PALW, PALH, 0, gl.RGBA, gl.UNSIGNED_BYTE, pal); }
    /* руки Б (модель из Blender): лист 64x64, у каждой части три клетки тонов 8x6 в своей строке (порядок строк как в blender/hands.py: kit, trim, glove, pad, cuff, wood, tape, blade, grip). Вещи перекрашивают клетки; без вещей лист прежний */
    function hbGear(h, gear, kit, key) { var p = PIXC.hands, dd = new Uint8Array(p.d), st = gear && gear.stick, gv = gear && gear.glove, rows = [[2, gv && gv.glove], [3, gv && gv.pad], [4, gv && gv.cuff], [5, st && st.shaft], [6, st && st.tape], [7, st && st.blade], [8, st && st.grip]], x, y, q;
      rows.forEach(function (r) { if (!r[1]) return; var T3 = gearRGB(r[1], kit); for (q = 0; q < 3; q++) for (y = r[0] * 6; y < r[0] * 6 + 6; y++) for (x = q * 8; x < q * 8 + 8; x++) { var o = (y * p.w + x) * 4; dd[o] = T3[q][0]; dd[o + 1] = T3[q][1]; dd[o + 2] = T3[q][2]; } });
      gl.bindTexture(gl.TEXTURE_2D, h.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, p.w, p.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, dd); h.gk = key; }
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
    var HBYAW = -0.2, HBK = 0.8, ADK = '', ADN = 0;   /* волна 5: руки Б повёрнуты влево на 10 градусов (правая крага лежала под кнопкой «Характер»); ADK: какие вывески сейчас в видеокарте */
    /* волна 5: вывески на бортах. Холст с вывесками (ячейки 128x16) готовит связка по своей таблице; слой кладёт его в видеокарту и ставит на борта модели арены */
    function adsTex(view) { var a = view.ads, k = a ? a.key : ''; if (k === ADK) return; ADK = k; if (TX.ads) { gl.deleteTexture(TX.ads); TX.ads = null; } if (!a || !a.cv) return;
      try { var w = a.cv.width, h = a.cv.height, d = a.cv.getContext('2d').getImageData(0, 0, w, h).data; TX.ads = mipTex(new Uint8Array(d.buffer), w, h, gridId(w, h, w, 16)); ADN = h / 16; } catch (e) { TX.ads = null; DIVE.blErr = String(e && e.stack || e); } }
    var stKey = '', stModel = '', GY0 = -30, WALL = 20, NETH = 44, NETF = 82, CRH = 105, CRF = -32;
    function build(view, mdl, key) {
      blFree(); stModel = ''; CP = null; ARX = [1, 1]; if (mdl) { try { blBuild(mdl, view); stModel = mdl; } catch (e) { blFree(); BLB[mdl] = 1; CP = null; ARX = [1, 1]; DIVE.blErr = String(e && e.stack || e); } }   // модель не собралась: прежняя сцена, матч идёт дальше
      var EX = view.EX, W = view.W, WHh = view.WH, x0 = -EX, x1 = W + EX, b, i; stKey = key; ST.forEach(function (s) { gl.deleteBuffer(s.b.b); }); ST = []; if (SPR) { SPR.forEach(function (v) { gl.deleteTexture(v); }); SPR.clear(); }
      ['ground', 'net'].forEach(function (k) { if (TX[k]) { gl.deleteTexture(TX[k]); TX[k] = null; } });
      var gc = mkc(W + 2 * EX, WHh - GY0 + 2); view.ground(gc.getContext('2d'), GY0);
      if (stModel && !MD.yard) { var g9 = gc.getContext('2d'), gW = gc.width, gH = gc.height; g9.drawImage(gc, 12, 0, 1, gH, 0, 0, 10, gH); g9.drawImage(gc, gW - 13, 0, 1, gH, gW - 10, 0, 10, gH); g9.drawImage(gc, 0, 5, gW, 1, 0, 0, gW, 5); }   // нарисованный сверху борт под моделью закрашивается льдом: его тёмная кромка вылезала точками вдоль настоящего борта
      TX.ground = tex(gc);
      b = new Batch(); b.quad([[x0, GY0, 0], [x1, GY0, 0], [x1, GY0 + gc.height, 0], [x0, GY0 + gc.height, 0]]); ST.push({ b: b.up(), t: 'ground' }); if (stModel) return;   // лёд игровой, всё остальное из модели арены. Ниже прежняя сцена, собранная кодом: для матчей без модели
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
      ST.push({ b: b.up(), t: null, top: CZ });
      b = new Batch(); var cw = W + 2 * EX;
      for (i = 0; i < 2; i++) { var off = 6 + i * 46, z0 = WALL + 4 + i * 78, z1 = z0 + CRH, sh2 = i ? .72 : .86, y, n = 0;
        var yEnd = WHh + 80; for (y = yt - 60; y < yEnd; y += cw * 1.5) { var ya = y, yb2 = Math.min(yEnd, y + cw * 1.5), u1 = (yb2 - ya) / (cw * 1.5);
          b.quad([[wx0 - off - 30, yb2, z1], [wx0 - off - 30, ya, z1], [wx0 - off, ya, z0], [wx0 - off, yb2, z0]], [sh2, sh2, sh2, 1], [[0, 0], [u1, 0], [u1, 1], [0, 1]]);
          b.quad([[wx1 + off + 30, ya, z1], [wx1 + off + 30, yb2, z1], [wx1 + off, yb2, z0], [wx1 + off, ya, z0]], [sh2, sh2, sh2, 1], [[0, 0], [u1, 0], [u1, 1], [0, 1]]); n++; } }
      // дальние ряды за воротами, выше и дальше первого
      for (i = 1; i < 3; i++) { var yy = CRF - i * 46, zz = WALL + 4 + i * 78, wd = 40 * i, sh3 = 1 - i * .14; b.quad([[x0 - wd, yy - 30, zz + CRH], [x1 + wd, yy - 30, zz + CRH], [x1 + wd, yy, zz], [x0 - wd, yy, zz]], [sh3, sh3, sh3, 1]); }
      ST.push({ b: b.up(), t: 'crowd' });
    }

    /* ================= кадр ================= */
    var sCur = 0, lastT = 0, camNow = null, VP = null, ZT = 900, heroYaw = 0, AC = null, pkZ = 0, phase = '', holdT = 0, wasWant = false, crowdC = null, crowdN = 0, SPR = typeof Map !== 'undefined' ? new Map() : null, lastA = null, lastS = null, swingT = 0, hintN = 0, flyFrom = null, you0 = 0, hS = 0, bS = 0, coreWas = null, heatWas = 0, flashT = 0, netP = null, lastEX = 0, HUM = null, HANDS = 0;
    /* волна 2Б «Моменты»: приближение на дальнем броске, гол от первого лица, взгляд на партнёра при пасе, приём под бросок в касание, выход на лёд, подмигивание Принца, характер вратаря, финт от первого лица (проба).
       Всё это только картинка: из состояния матча слой только читает */
    var lastCov = '', lastOne = 0, gkQ = null, zmS = 1, GF = null, netWas = 0, lastFly = null, svWas = -1, rivWas = -1, WK = { t: 0, on: false, next: 0, n: 0 }, TUN = { t: 0, n: 0, wait: 0 }, TUND = 1.15, glT = 0, glTo = null, bzWas = -1, dkLf = 0, gkLn = 0, PKT = null, WKF = null;
    /* волна 1 «Голова от первого лица»: ворота сжимаются и растут, свободный лёд, звук головы, внутренний критик, голос со скамейки, выдох «Стоп, дышим» внутри нырка.
       Всё это только картинка, звук и подсказки: из состояния матча слой только читает; единственное, что он пишет, это счёт критика g.crit (матч его не читает) */
    var fxK = 1, tt = 0, sqS = 0, glS = 0, gkS = 1, chS = 0, sqHold = 0, ICE = null, iceKey = '', iceN = 0, markP = null, calmK = 0,
      CR = { on: false, cool: 0, next: 0, ph: [], fly: [], wr: 0, last: -1, sd: 4711, man: null, top: null, side: 0 }, DD = { hot: 0, at: 0, t: 0, txt: '', who: '', i: -1, n: 0, voice: 0 },
      RIM = [0, 0, 0], RIMT = [0, 0, 0], RIMN = 0, RIMFAR = 2, RIMNEAR = 1.15, RIMAX = 0.5, RIMBAND = [1, 0.78, 0.56, 0.36, 0.2, 0.08], RIMST = 6, LBX = null,
      HB = { next: 0 }, SND = { beats: 0, lp: 20000, hum: 0, low: 0, br: 0, vib: 0 }, BRN = null, muffOn = false, DEDB = null, dedBusy = false;
    /* волна 3 «Вне броска»: скамейка между периодами от первого лица (bench), повтор гола из записи (rep), вспышка памяти (mem). Только картинка: из состояния матча слой только читает */
    var REP = null, BN = null, bnOut = false, MEMS = { a: 0, n: 0, was: null, box: null }, QUIET = false;
    function crnd() { CR.sd = (CR.sd * 1103515245 + 12345) & 0x7fffffff; return CR.sd / 0x80000000; }   // свой счётчик случайных чисел: случайные числа матча нырок не трогает
    function proj(x, y, z) { var m = VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w <= 0.01) return null; return [(0.5 + 0.5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * RW, (0.5 - 0.5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * RH, w]; }
    var NB = null, NBA = null;
    function mkNoise() { if (NB && NBA === AC) return; var n = Math.floor(AC.sampleRate), i, ch, sd = 12345; NB = AC.createBuffer(1, n, AC.sampleRate); NBA = AC; ch = NB.getChannelData(0); for (i = 0; i < n; i++) { sd = (sd * 1103515245 + 12345) & 0x7fffffff; ch[i] = sd / 0x3fffffff - 1; } }
    /* гул трибун: громче, когда голова горячее; v2: низкий «нажим» трибун. Громкость задаётся каждый кадр и сама уходит в ноль, если кадры перестали идти (пауза, итог матча) */
    function crowdHum(v, v2) { try { SND.hum = v; SND.low = v2 || 0; if (!DIVE.opt.sound() || !DIVE.opt.ac) { if (HUM) { HUM.g.gain.cancelScheduledValues(0); HUM.g.gain.value = 0; HUM.g2.gain.cancelScheduledValues(0); HUM.g2.gain.value = 0; } return; } if (v <= 0.0005 && !HUM) return; AC = DIVE.opt.ac(); if (!AC) return; mkNoise();
      if (!HUM || HUM.ac !== AC) { var src = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(), f2 = AC.createBiquadFilter(), g2 = AC.createGain(); src.buffer = NB; src.loop = true; fl.type = 'bandpass'; fl.frequency.value = 620; fl.Q.value = 0.5; gn.gain.value = 0; f2.type = 'lowpass'; f2.frequency.value = 150; g2.gain.value = 0; src.connect(fl); fl.connect(gn); gn.connect(AC.destination); src.connect(f2); f2.connect(g2); g2.connect(AC.destination); src.start(); HUM = { ac: AC, g: gn, g2: g2 }; }
      var t = AC.currentTime; HUM.g.gain.cancelScheduledValues(t); HUM.g.gain.setTargetAtTime(v, t, 0.08); HUM.g.gain.setTargetAtTime(0, t + 0.3, 0.12); HUM.g2.gain.cancelScheduledValues(t); HUM.g2.gain.setTargetAtTime(v2 || 0, t, 0.1); HUM.g2.gain.setTargetAtTime(0, t + 0.3, 0.12); } catch (x) {} }
    /* стук сердца: два низких глухих удара. Идёт мимо общего глушения: на выдохе глохнет всё, кроме сердца и дыхания */
    function beat(v) { try { AC = DIVE.opt.ac(); if (!AC) return; var ms = DIVE.opt.master ? DIVE.opt.master() : null, out = ms ? ms.real : AC.destination, t = AC.currentTime + 0.01, vol = 0.2 * v;
      [[0, 66, 44, 0.13, 1], [0.17, 58, 40, 0.11, 0.62]].forEach(function (q) { var o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), a = t + q[0]; o.type = 'triangle'; o.frequency.setValueAtTime(q[1], a); o.frequency.exponentialRampToValueAtTime(q[2], a + q[3]); f.type = 'lowpass'; f.frequency.value = 240;
        g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(vol * q[4], a + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, a + q[3] + 0.05); o.connect(f); f.connect(g); g.connect(out); o.start(a); o.stop(a + q[3] + 0.08); }); SND.beats++; } catch (e) {} }
    /* выдох: весь звук игры глохнет (общий фильтр, который ставит связка), остаётся дыхание. Фильтр сам открывается обратно, если кадры перестали идти */
    function muffle(k) { try { var ms = DIVE.opt.master ? DIVE.opt.master() : null; SND.lp = 20000 * Math.pow(0.045, k); if (!ms || (k < 0.01 && !muffOn)) return; muffOn = k >= 0.01; var t = ms.ac.currentTime, fr = ms.f.frequency, gg = ms.g.gain;
      fr.cancelScheduledValues(t); fr.setTargetAtTime(SND.lp, t, 0.07); fr.setTargetAtTime(20000, t + 0.35, 0.15); gg.cancelScheduledValues(t); gg.setTargetAtTime(1 - 0.3 * k, t, 0.07); gg.setTargetAtTime(1, t + 0.35, 0.15); } catch (e) {} }
    function breathSnd(v) { try { SND.br = v; if (!DIVE.opt.sound() || !DIVE.opt.ac) { if (BRN) { BRN.g.gain.cancelScheduledValues(0); BRN.g.gain.value = 0; } return; } if (v <= 0.0005 && !BRN) return; AC = DIVE.opt.ac(); if (!AC) return; mkNoise();
      if (!BRN || BRN.ac !== AC) { var src = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(), ms = DIVE.opt.master ? DIVE.opt.master() : null; src.buffer = NB; src.loop = true; fl.type = 'bandpass'; fl.frequency.value = 380; fl.Q.value = 0.9; gn.gain.value = 0; src.connect(fl); fl.connect(gn); gn.connect(ms ? ms.real : AC.destination); src.start(); BRN = { ac: AC, g: gn }; }
      var t = AC.currentTime; BRN.g.gain.cancelScheduledValues(t); BRN.g.gain.setTargetAtTime(v, t, 0.12); BRN.g.gain.setTargetAtTime(0, t + 0.3, 0.15); } catch (x) {} }
    /* записанная реплика Деда (из audio-draft, вшивает patch-dive.py): только по-русски и только когда тренер это Дед */
    function dedVoice() { try { var src64 = DIVE.opt.dedMp3; if (!src64 || !DIVE.opt.sound() || !DIVE.opt.ac) return; AC = DIVE.opt.ac(); if (!AC) return;
      var play = function () { try { var sr = AC.createBufferSource(), g = AC.createGain(); sr.buffer = DEDB; g.gain.value = 0.9; sr.connect(g); g.connect(AC.destination); sr.start(); DD.voice++; } catch (e) {} };
      if (DEDB) return play(); if (dedBusy) return; dedBusy = true; var bin = atob(src64), u8 = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      AC.decodeAudioData(u8.buffer, function (b) { DEDB = b; dedBusy = false; play(); }, function () { dedBusy = false; DIVE.opt.dedMp3 = ''; }); } catch (e) { dedBusy = false; } }
    /* шанс броска: какая доля клина разброса попадает в открытую часть ворот (мимо вратаря и между штангами). Те же числа, по которым игра ставит крестик на метке */
    function chanceOf(A, view) { if (!A || A.x1 == null) return 0; if (A.lb) return 0; var a = Math.min(A.x1, A.x2), b = Math.max(A.x1, A.x2), w = Math.max(1, b - a), L = view.NET_L + 2, R = view.NET_R - 2, open = Math.max(0, Math.min(b, R) - Math.max(a, L));
      if (A.gk) open -= Math.max(0, Math.min(b, R, A.gk[0] + A.gk[1]) - Math.max(a, L, A.gk[0] - A.gk[1])); return cl(open / w, 0, 1); }
    function whoosh(up) { if (!DIVE.opt.sound() || !DIVE.opt.ac) return; try { AC = DIVE.opt.ac(); if (!AC) return; var d = 0.34; mkNoise();
      var src = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; src.buffer = NB; fl.type = 'bandpass'; fl.Q.value = 1.4;
      fl.frequency.setValueAtTime(up ? 180 : 900, t); fl.frequency.exponentialRampToValueAtTime(up ? 900 : 160, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0005, t + d); src.connect(fl); fl.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + d + 0.05); } catch (e) {} }
    function sprTex(f) { var o = SPR.get(f); if (!o) { if (SPR.size > 160) { SPR.forEach(function (v) { gl.deleteTexture(v); }); SPR.clear(); } o = tex(f); o.dvV = f.dvDyn; SPR.set(f, o); } else if (f.dvDyn && o.dvV !== f.dvDyn) { retex(o, f); o.dvV = f.dvDyn; }   /* волна 4А: лист карточек двора перерисовывается каждый кадр, его рисунок в видеокарте обновляется */ return o; }
    /* «раскладушка»: кусок лежит на льду там же, где его рисует игра сверху, и встаёт вертикально от нижнего края, пока камера опускается.
       bill: встаёт лицом к камере (игроки); иначе стоит поперёк площадки (ворота, трибуны). hk: во сколько раз выше становится стоя */
    function popup(b, x, y, w, h, k, zf, bill, cam, col, hk, fy, fz, uv, ln, dz) {
      var fx = x + w / 2, r = bill ? [cam.r[0], cam.r[1]] : [1, 0], H2 = h * (hk || 1), yb = fy == null ? y + h : fy, z0 = (fz || 0) + (dz || 0), hw = w / 2, lx = (ln || 0) * r[0], ly = (ln || 0) * r[1];
      var F = [[x, y, zf], [x + w, y, zf], [x + w, y + h, zf], [x, y + h, zf]], U = [[fx - r[0] * hw + lx, yb - r[1] * hw + ly, z0 + H2], [fx + r[0] * hw + lx, yb + r[1] * hw + ly, z0 + H2], [fx + r[0] * hw, yb + r[1] * hw, z0], [fx - r[0] * hw, yb - r[1] * hw, z0]];
      b.quad(F.map(function (p, i) { return [lerp(p[0], U[i][0], k), lerp(p[1], U[i][1], k), lerp(p[2], U[i][2], k)]; }), col, uv);
    }
    /* характер вратаря: тип вратаря матча игра знает сама (карточка матча). От первого лица он виден по манере стоять: наклон и подскок карточки. Место, размер и то, что вратарь достаёт, не меняются */
    function gkMove(kd, g, A) { var gh = cl(g.gheat || 0, 0, 1), t = tt, ln = 0, dz = 0;
      if (kd === 'hot') { dz = Math.abs(Math.sin(t * 8.5)) * (0.7 + 1.3 * gh); ln = Math.sin(t * 19) * (0.3 + 0.9 * gh); }   // горячий: переминается, чем горячее, тем сильнее
      else if (kd === 'wall') dz = Math.sin(t * 1.5) * 0.35;   // стена: стоит, только дышит
      else if (kd === 'agit') { ln = Math.sin(t * 2.3) * 2.4; dz = Math.max(0, Math.sin(t * 4.6)) * 0.8; }   // провокатор: раскачивается из стороны в сторону
      else if (kd === 'rook') { ln = Math.sin(t * 6.1) * 0.8 + Math.sin(t * 10.7) * 0.5; dz = Math.abs(Math.sin(t * 5.2)) * 0.6; }   // новичок: суетится
      else if (kd === 'clock') ln = g.gfreeze > 0 ? 0 : (g.gdir || 0) * 2.2;   // часы: клонится по ходу, у штанги замирает прямо
      else if (kd === 'mirror') ln = cl(((A && A.xc != null ? A.xc : 160) - (g.gx + 22)) / 14, -2.4, 2.4);   // двойник: тянется за прицелом
      if (kd === 'clock' || kd === 'mirror') { gkLn += (ln - gkLn) * 0.25; ln = gkLn; } return [ln, dz]; }
    function runCmds(cmds, pass, lf) {
      var cur = '', i, c, U, vpNow = null, vpW, mdl = null, vb1, vb2;
      for (i = 0; i < cmds.length; i++) { c = cmds[i]; if (pass && (c.blend || c.k === 'mod' && !c.id)) continue;   /* второй проход нужен только контуру рук */
        if (c.k !== cur) { if (c.k === 'mod') { gl.enableVertexAttribArray(3); gl.enableVertexAttribArray(4); mdl = null; } else if (cur === 'mod') { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); } cur = c.k; U = P[cur].u; gl.useProgram(P[cur].p); vpNow = null; gl.uniform1f(U.uPass, pass); gl.uniform2f(U.uLF, lf[0], lf[1]); gl.activeTexture(gl.TEXTURE0); if (cur === 'fig') { gl.bindTexture(gl.TEXTURE_2D, TX.pal); gl.uniform1i(U.uPal, 0); gl.uniform2f(U.uPalSz, PALW, PALH); } else gl.uniform1i(U.uTex, 0); }
        vpW = c.VP || VP; if (vpW !== vpNow) { gl.uniformMatrix4fv(U.uVP, false, vpW); vpNow = vpW; }
        if (c.k === 'tex') { var cnt = c.n == null ? c.b.n : c.n; if (!cnt) continue; if (c.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); } gl.uniform1f(U.uBlend, c.blend ? 1 : 0); if (c.tint) gl.uniform3f(U.uTint, c.tint[0], c.tint[1], c.tint[2]); else gl.uniform3f(U.uTint, 1, 1, 1); gl.bindTexture(gl.TEXTURE_2D, c.t || TX.white); gl.uniformMatrix4fv(U.uM, false, ID4); bindBatch(c.b); gl.drawArrays(gl.TRIANGLES, c.o || 0, cnt); if (c.blend) { gl.disable(gl.BLEND); gl.depthMask(true); } if (!pass) DIVE.st.tris += cnt / 3; }
        else if (c.k === 'mod') { vb1 = c.vb || c.m.vb; vb2 = c.vb2 || vb1; if (mdl !== vb1) { mdl = vb1; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, c.m.ib); gl.bindBuffer(gl.ARRAY_BUFFER, vb2); gl.vertexAttribPointer(4, 3, gl.SHORT, false, 14, 0); gl.bindBuffer(gl.ARRAY_BUFFER, vb1); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 14, 0); gl.vertexAttribPointer(1, 2, gl.SHORT, false, 14, 10); gl.vertexAttribPointer(2, 3, gl.BYTE, true, 14, 6); gl.vertexAttribPointer(3, 1, gl.UNSIGNED_BYTE, true, 14, 9); gl.uniform1f(U.uScale, c.m.d.scale); gl.uniform1f(U.uUVS, c.m.d.uvScale); }
          if (c.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); } gl.uniformMatrix4fv(U.uM, false, c.M); gl.uniform1f(U.uMix, c.mix || 0); gl.uniform1f(U.uMode, MODEN[c.q.mode]); gl.uniform1f(U.uId, c.id || 0); gl.uniform1f(U.uCut, c.cut || 0); gl.uniform1f(U.uBias, c.bias || 0); gl.uniform1f(U.uUp, c.up || 0); gl.uniform1f(U.uStep, c.step ? 1 : 0); if (c.hall) gl.uniform4f(U.uHall, c.hall[0], c.hall[1], c.hall[2], c.hall[3]); if (c.tint) gl.uniform3f(U.uTint, c.tint[0], c.tint[1], c.tint[2]); else gl.uniform3f(U.uTint, 1, 1, 1);
          gl.bindTexture(gl.TEXTURE_2D, c.t); gl.drawElements(gl.TRIANGLES, c.q.ic, gl.UNSIGNED_SHORT, c.q.i0 * 2); if (c.blend) { gl.disable(gl.BLEND); gl.depthMask(true); } if (!pass) DIVE.st.tris += c.q.ic / 3; }
        else { gl.uniformMatrix4fv(U.uM, false, c.M); gl.uniform1f(U.uRow, 0); gl.uniform1f(U.uIdB, c.idB); bindFig(c.mesh); gl.drawArrays(gl.TRIANGLES, 0, c.mesh.n); if (!pass) DIVE.st.tris += c.mesh.n / 3; } }
      if (cur === 'mod') { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); }
    }
    function rgb(s, a) { var q = String(s).split(','); return [(+q[0] || 0) / 255, (+q[1] || 0) / 255, (+q[2] || 0) / 255, a]; }
    function hide() { shown = false; if (glc && glc.style.visibility !== 'hidden') { glc.style.visibility = hud.style.visibility = 'hidden'; glc.style.opacity = hud.style.opacity = '0'; } }

    function wrap2(t, mw) { t = String(t); if (hx.measureText(t).width <= mw) return [t]; var ws = t.split(' '), best = 1, bd = 1e9, i; if (ws.length < 2) return [t]; for (i = 1; i < ws.length; i++) { var d = Math.max(hx.measureText(ws.slice(0, i).join(' ')).width, hx.measureText(ws.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } } return [ws.slice(0, best).join(' '), ws.slice(best).join(' ')]; }
    var F8 = '8px "Press Start 2P", monospace';
    /* звук головы. Кипит: низкий стук сердца, трибуны давят. Выдох: всё глохнет, слышно дыхание. Холодная: ничего лишнего. Всё задаётся каждый кадр и само стихает, когда кадры перестали идти (пауза) */
    function headSnd(hot, k2, now) { var deep = phase === 'aim' || phase === 'calm', v = hot * k2 * Math.min(1.3, fxK) * (1 - 0.6 * bS), on = DIVE.opt.sound() && !!DIVE.opt.ac;
      var tv = phase === 'tun' ? sm(TUN.t / TUND) * (TUN.wait ? 0 : 1) : 0; if (QUIET) crowdHum(0, 0); else crowdHum(Math.max(0.055 * v, 0.02 * tv), Math.max(0.11 * v, 0.07 * tv));   /* двор и ночной каток (волна 4А): трибун нет, гула нет; сердце и дыхание остаются */ muffle(on && deep ? bS * k2 : 0); breathSnd(deep ? 0.05 * bS * k2 * (0.6 + 0.4 * Math.sin(tt * 2.2)) : 0);
      var hv = deep ? cl((hS - 0.45) / 0.4, 0, 1) * k2 : 0; if (hv > 0.03 && now >= HB.next) { HB.next = now + 60000 / (76 + 50 * hv); if (on) beat(hv * (1 - 0.6 * bS) * Math.min(1.3, fxK)); if (hS >= 0.75 && bS < 0.5 && DIVE.opt.vib && !REP) { DIVE.opt.vib([14, 120, 9]); SND.vib++; } } }
    /* «ищи свободный лёд»: при холодной голове лёд впереди, где нет соперников, слегка светится. Сетка точек на льду, у каждой своя плавная яркость; между точками цвет перетекает, линий и стрелок нет */
    function iceGlow(view, sh, s, cold, k2, rdt, A) {
      var nx = 9, x0 = 16, dx = (view.W - 32) / (nx - 1), y0 = view.GOAL_Y + 40, dy = 36, ny = Math.max(2, Math.ceil((view.WH - 20 - y0) / dy) + 1), key = nx + '|' + ny + '|' + view.key, i, j, q, any = false;
      if (!ICE || iceKey !== key) { ICE = new Float32Array(nx * ny); iceKey = key; }
      var on = cold > 0.02 && phase === 'aim' && k2 > 0.5 && !view.blind && !!view.PRon && !view.pro, obs = [];
      if (on) { (view.defs || []).forEach(function (d) { obs.push([d.x + 25, d.y + 20]); }); if (view.ch) obs.push([view.ch.x + 20, view.ch.y + 20]); if (A && A.gk) obs.push([A.gk[0], view.GOAL_Y + 24]); }
      iceN = 0;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var x = x0 + i * dx, y = y0 + j * dy, t = 0, id = j * nx + i, a = ICE[id];
        if (on && i > 0 && i < nx - 1) { var ah = s[1] - y, d = Math.hypot(x - s[0], ah); if (ah > 24 && d < 300) { var c = 999; for (q = 0; q < obs.length; q++) c = Math.min(c, Math.hypot(x - obs[q][0], y - obs[q][1]));
          t = cold * cl((c - 58) / 52, 0, 1) * cl((d - 34) / 40, 0, 1) * cl((300 - d) / 110, 0, 1) * cl(1.5 - Math.abs(x - s[0]) / (ah * 0.8 + 40), 0, 1); } }
        a += (t - a) * Math.min(1, rdt * 6); if (a < 0.004 && t === 0) a = 0; ICE[id] = a; if (a > 0.05) { iceN++; } if (a > 0.004) any = true; }
      if (!any) return;
      var kk = 0.24 * Math.min(1.2, fxK), col = function (a) { return [.38, .93, 1, kk * a]; };
      for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) { var a00 = ICE[j * nx + i], a10 = ICE[j * nx + i + 1], a01 = ICE[(j + 1) * nx + i], a11 = ICE[(j + 1) * nx + i + 1]; if (a00 + a10 + a01 + a11 < 0.01) continue;
        var X = x0 + i * dx, Y = y0 + j * dy, p00 = [X, Y, .28], p10 = [X + dx, Y, .28], p01 = [X, Y + dy, .28], p11 = [X + dx, Y + dy, .28]; sh.tri3(p00, p10, p11, col(a00), col(a10), col(a11)); sh.tri3(p00, p11, p01, col(a00), col(a11), col(a01)); }
    }
    /* внутренний критик: при кипящей голове по краям кадра всплывают обрывки его мыслей. Выдох и «Характер» отправляют критика на трибуну: мысли летят к человечку с блокнотом, тот записывает.
       Счёт за матч лежит в g.crit: n сколько раз критик лез, off сколько раз его отправили (для экранов волны 3; матч эти числа не читает) */
    var CSLOT = [84, 136, 258, 290], CSLOTC = [104, 136, 320];   // места по краям кадра, мимо строк подсказок игры (строка подсказки стоит на 110, крупная надпись на 146)
    function critStep(view, g, hot, k2, rdt, calm) {
      if (view.noCrit) { CR.on = false; CR.ph.length = 0; CR.fly.length = 0; CR.wr = 0; return; }   /* двор и ночной каток (волна 4А): критика нет */
      var st = g.crit || (g.crit = { n: 0, off: 0 }), W2 = view.critT || [], live = (phase === 'aim' || phase === 'calm') && k2 > 0.7, boil = live && hS >= 0.5 && !view.blind && W2.length > 0, i, p, k;
      if (CR.cool > 0) CR.cool -= rdt; if (CR.wr > 0) CR.wr -= rdt;
      var out = calm ? !!calm.done : (bS > 0.6 || flashT > 0), vis = CR.ph.filter(function (q) { return q.t < q.life - 0.3; });
      if (CR.on && live && out) { var src = vis.length ? vis : [{ x: CR.side ? RW - 44 : 44, y: 116, w: 0, h: 0 }];
        src.forEach(function (q, n) { CR.fly.push({ x: q.x + q.w / 2, y: q.y + q.h / 2, t: -n * 0.09, d: 0.62 }); if (q.life) q.life = Math.min(q.life, q.t + 0.22); }); CR.on = false; CR.cool = 1.6; st.off++; }
      else if (boil && !CR.on && CR.cool <= 0 && !out && bS < 0.35) { CR.on = true; st.n++; CR.next = 0.12; }
      else if (CR.on && !boil) { CR.on = false; CR.ph.forEach(function (q) { q.life = Math.min(q.life, q.t + 0.3); }); }
      if (CR.on) { CR.next -= rdt; if (CR.next <= 0 && vis.length < (fxK < 0.8 ? 2 : fxK > 1.2 ? 4 : 3)) { CR.next = 1.15 - 0.5 * hot + crnd() * 0.35; CR.side = 1 - CR.side;
        var free = (calm ? CSLOTC : CSLOT).filter(function (y) { return !(DD.t > 0 && CR.side === (view.lefty ? 1 : 0) && y > 240) && !CR.ph.some(function (q) { return q.side === CR.side && q.y === y; }); });
        if (free.length) { for (k = 0; k < 6; k++) { i = Math.floor(crnd() * W2.length) % W2.length; if (i !== CR.last && !CR.ph.some(function (q) { return q.i === i; })) break; }
          hx.font = F8; var ls = wrap2(W2[i], 128), w = 0; ls.forEach(function (l) { w = Math.max(w, Math.ceil(hx.measureText(l).width)); }); w += 13;
          CR.ph.push({ i: i, lines: ls, x: CR.side ? RW - 4 - w : 4, y: free[Math.floor(crnd() * free.length) % free.length], w: w, h: ls.length * 11 + 6, t: 0, life: 2.3 + crnd() * 0.7, side: CR.side }); CR.last = i; (st.w || (st.w = {}))[i] = (st.w[i] || 0) + 1; } } }
      for (i = CR.ph.length - 1; i >= 0; i--) { p = CR.ph[i]; p.t += rdt; if (p.t >= p.life) CR.ph.splice(i, 1); }
      for (i = CR.fly.length - 1; i >= 0; i--) { p = CR.fly[i]; p.t += rdt; if (p.t >= p.d) { CR.fly.splice(i, 1); CR.wr = 2.6; } }
    }
    function critDraw(B, OUT, hot) { var i, p, k, ga = hx.globalAlpha; hx.font = F8; hx.textBaseline = 'top'; hx.textAlign = 'left';
      for (i = 0; i < CR.ph.length; i++) { p = CR.ph[i]; var a = cl(p.t / 0.16, 0, 1) * cl((p.life - p.t) / 0.28, 0, 1), x = p.x + Math.round((1 - sm(p.t / 0.22)) * 16) * (p.side ? 1 : -1) + Math.round(Math.sin(tt * 21 + p.i * 2.1) * 1.2 * hot), y = p.y + Math.round(Math.sin(tt * 3 + p.i) * 2);
        hx.globalAlpha = ga * a; B('rgba(24,20,37,.9)', x, y, p.w, p.h); B('#e43b44', p.side ? x + p.w - 2 : x, y, 2, p.h); hx.fillStyle = '#ff8a90'; for (k = 0; k < p.lines.length; k++) hx.fillText(p.lines[k], Math.round(x) + (p.side ? 5 : 7), Math.round(y) + 4 + k * 11); }
      hx.globalAlpha = ga;
      for (i = 0; i < CR.fly.length; i++) { p = CR.fly[i]; if (p.t < 0) continue; var u = sm(p.t / p.d), tx = CR.man ? CR.man[0] : RW / 2, ty = CR.man ? CR.man[1] : 96, fx = lerp(p.x, tx, u), fy = lerp(p.y, ty, u) - Math.sin(u * PI) * 28, sz = Math.round(lerp(10, 5, u));
        B(OUT, fx - sz / 2 - 1, fy - sz / 2 - 1, sz + 2, sz + 2); B('#ffffff', fx - sz / 2, fy - sz / 2, sz, sz); B('#ff8a90', fx - sz / 2 + 1, fy - 1, sz - 2, 1); if (sz > 7) B('#ff8a90', fx - sz / 2 + 1, fy + 2, sz - 4, 1); }
      if (CR.wr > 0 && CR.top) { var n = 1 + Math.floor((2.6 - CR.wr) * 5) % 3, x0 = Math.round(CR.top[0]) - 8, y0 = Math.round(CR.top[1]) - 10; hx.globalAlpha = ga * cl(CR.wr / 0.3, 0, 1); B(OUT, x0 - 1, y0 - 1, 18, 9); B('#ffffff', x0, y0, 16, 7); for (k = 0; k < n; k++) B(OUT, x0 + 2 + k * 5, y0 + 2, 3, 3); hx.globalAlpha = ga; }
    }
    /* голос со скамейки: голова долго кипит в нырке, тренер коротко говорит из-за спины. Облачко у нижнего края слева; не чаще раза в 20 секунд */
    function dedStep(view, k2, rdt, now, calm) { var D = view.ded; if (DD.t > 0) DD.t -= rdt; if (!D || !D.ok || calm) { DD.hot = Math.max(0, DD.hot - rdt); return; }
      if (hS >= 0.6 && k2 > 0.7 && phase === 'aim') DD.hot = Math.min(3, DD.hot + rdt); else DD.hot = Math.max(0, DD.hot - rdt * 0.4);
      if (DD.hot >= 2.5 && now >= DD.at && DD.t <= 0 && bS < 0.4 && !(flashT > 0)) { DD.i = (DD.i + 1) % D.lines.length; var L = D.lines[DD.i]; DD.txt = L[0]; DD.who = D.who; DD.t = 2.8; DD.at = now + 20000; DD.hot = 0; DD.n++; CR.ph.forEach(function (q) { if (q.side === (view.lefty ? 1 : 0) && q.y > 240) q.life = Math.min(q.life, q.t + 0.2); }); if (L[1] && D.ru) dedVoice(); } }
    function dedDraw(B, OUT, view) { if (DD.t <= 0) return; var k = Math.min(1, (2.8 - DD.t) / 0.16, DD.t / 0.2), ga = hx.globalAlpha, x = 6, w = 0, i, tl; hx.font = F8; hx.textBaseline = 'top'; hx.textAlign = 'left';
      var ls = wrap2(DD.txt, 150); ls.concat([DD.who]).forEach(function (l) { w = Math.max(w, Math.ceil(hx.measureText(l).width)); }); w += 14; if (view.lefty) x = RW - 6 - w; tl = view.lefty ? x + w - 22 : x; var h = 16 + ls.length * 11 + 3, y = Math.min(292, (view.hudY || RH - 26) - 70) + Math.round((1 - sm(k)) * 24);
      hx.globalAlpha = ga * cl(k * 1.5, 0, 1); B(OUT, x - 1, y - 1, w + 2, h + 2); B('#ffffff', x, y, w, h); var td = view.lefty ? 1 : -1; B(OUT, tl + 6, y + h, 10, 4); B('#ffffff', tl + 7, y + h - 1, 8, 4); B(OUT, tl + 7 + td * 2, y + h + 4, 7, 4); B('#ffffff', tl + 8 + td * 2, y + h + 3, 5, 4); B(OUT, tl + 8 + td * 4, y + h + 8, 4, 3); B('#ffffff', tl + 9 + td * 4, y + h + 7, 2, 3);   // хвостик уходит вниз за кадр: голос из-за спины
      hx.fillStyle = '#e43b44'; hx.fillText(DD.who, x + 7, y + 5); hx.fillStyle = OUT; for (i = 0; i < ls.length; i++) hx.fillText(ls[i], x + 7, y + 17 + i * 11); hx.globalAlpha = ga; }

    /* вспышка памяти: на долю секунды у верхнего края кадра (над воротами, где крыша арены) мелькает кадр из сюжета, уже нарисованный в игре. Тёплая при холодной голове, тревожная при горячей.
       Место выбирается мимо метки прицела: если метка высоко, кадр уходит в верхний угол подальше от неё. Что и когда показать, решает связка (не чаще раза в 24 секунды) */
    function memDraw(m, B, OUT) { if (!m || !(m.k > 0.01) || !m.c) { MEMS.a = 0; MEMS.box = null; return; } if (MEMS.was !== m.id) { MEMS.was = m.id; MEMS.n++; }
      var w = 126, h = 84, x = Math.round(RW / 2 - w / 2), y = 27, ga = hx.globalAlpha, a = cl(m.k, 0, 1), mp = markP; if (mp && mp[1] < y + h + mp[2] + 26) x = mp[0] + lastEX < RW / 2 ? RW - w - 8 : 8;   // метка прицела высоко: кадр встаёт в дальний от неё верхний угол
      var jx = m.warm ? 0 : Math.round(Math.sin(tt * 53) * 1.5), jy = m.warm ? Math.round((1 - a) * -4) : Math.round(Math.sin(tt * 41) * 1); x += jx; y += jy; MEMS.a = a; MEMS.box = [x, y, w, h];
      hx.globalAlpha = ga * a * 0.9; B(m.warm ? '#fff3c4' : '#3e0d16', x - 3, y - 3, w + 6, h + 6); B(OUT, x - 1, y - 1, w + 2, h + 2); hx.globalAlpha = ga * a * (m.warm ? 0.94 : 0.92); try { hx.drawImage(m.c, x, y, w, h); } catch (e) {}
      hx.globalAlpha = ga * a * (m.warm ? 0.14 : 0.16); B(m.warm ? '#feae34' : '#e43b44', x, y, w, h); if (!m.warm) { hx.globalAlpha = ga * a * 0.5; for (var i = 0; i < 4; i++) B('#181425', x, y + ((Math.floor(tt * 30) * 7 + i * 23) % h), w, 1); }
      hx.globalAlpha = ga; }
    DIVE.frame = function (view) {
      var g = view.g, now = performance.now(), rdt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0; lastT = now;
      if (!g || DIVE.lost) { hide(); return null; }
      if (!glc) { try { if (!init()) return null; } catch (e) { DIVE.ok = false; DIVE.why = String(e && e.message || e); return null; } }
      if (!DIVE.ok) { hide(); return null; }
      var p = g.puck, want = !!view.want || !!view.early, bn = view.bench || null; REP = view.rep || null;
      // --- когда камера внизу: пока идёт прицеливание; после броска, пока шайба летит и ещё чуть-чуть; иначе наверх
      // волна 2Б: ещё приём паса под бросок в касание (early), взгляд на партнёра после своего паса (glance), «Стоп, дышим» из вида сверху (calm), выход на лёд в начале матча (tun), финт от первого лица (deke, проба за выключателем)
      var hard = !!view.hard;
      var cIn = view.calm || null, dk = view.dk || null, pass = view.pass || null;
      var A0 = view.A || (view.early ? { a: 0, sp: 0.03, xc: view.etx, x1: view.etx - 6, x2: view.etx + 6, col: '99,199,77', mxc: null, gk: view.egk } : null);
      if (phase === 'tun') { if (!TUN.wait) TUN.t += rdt; lastS = view.s; if (hard || (view.tapN || 0) !== TUN.tap0 || want || cIn || dk || TUN.t >= TUND) { phase = 'out'; TUN.wait = 0; if (!want && !cIn && !dk && sCur > 0.2) whoosh(false); } }
      else if (view.tun && !hard && !want && !cIn && !dk && !phase && sCur <= 0) { phase = 'tun'; TUN.t = 0; TUN.n++; TUN.wait = 1; TUN.tap0 = view.tapN || 0; sCur = 1; lastS = view.s; lastA = null; heroYaw = 0; }
      if (bn) { if (phase !== 'bench') { if (sCur < 0.5) whoosh(true); lastA = null; } phase = 'bench'; BN = bn; bnOut = true; }   // скамейка: камера садится на лавку у левого борта, пока игра показывает карточку «Скамейка»
      else if (phase === 'bench') { phase = 'out'; if (sCur > 0.2) whoosh(false); }
      else if (want) { if (!wasWant) { if (!REP) { DIVE.st.dives++; if (sCur < 0.5) whoosh(true); } hintN++; } phase = 'aim'; lastA = A0; lastS = view.s; }
      else if (cIn && !hard) { if (phase !== 'calm' && phase !== 'aim') { DIVE.st.dives++; if (sCur < 0.5) whoosh(true); lastA = null; lastS = view.s; } phase = 'calm'; }   // «Стоп, дышим»: выдох проходит от первого лица, застал он в нырке или в виде сверху (решает связка: настройка и вид выдоха)
      else if (dk && !hard) { if (phase !== 'deke') { DIVE.st.dives++; if (sCur < 0.5) whoosh(true); lastA = null; dkLf = 0; } phase = 'deke'; lastS = view.s; }
      else if (phase === 'deke') { if (p.s === 'fly' && !hard) { phase = 'fly'; swingT = 9; flyFrom = null; you0 = g.you; } else { phase = 'out'; whoosh(false); } }
      else if (phase === 'calm') { phase = 'hold'; holdT = 0.5; swingT = 9; }
      else if (phase === 'aim') { if (p.s === 'fly' && sCur > 0.45 && !hard) { phase = 'fly'; swingT = 0; flyFrom = lastS; you0 = g.you; } else if (pass && sCur > 0.45 && !hard) { phase = 'glance'; glT = 0; glTo = pass.to; } else { phase = 'out'; if (sCur > 0.2) whoosh(false); } }
      if (phase === 'glance') { glT += rdt; if (pass) glTo = pass.to; if (hard) { phase = 'out'; whoosh(false); } else if (p.s === 'fly') { phase = 'fly'; swingT = 9; flyFrom = null; you0 = g.you; } else if ((!pass && glT > 0.4) || glT > 1) { phase = 'out'; whoosh(false); } }   // пас ушёл партнёру: взгляд провожает шайбу; партнёр бросил сразу: камера досматривает его бросок
      else if (phase === 'fly') { swingT += rdt; if (hard) { phase = 'out'; whoosh(false); } else if (p.s !== 'fly') { phase = 'hold'; holdT = g.you > you0 || (g.net || 0) > netWas + 0.2 ? 0.6 : 0.42; } }
      else if (phase === 'hold') { swingT += rdt; holdT -= rdt; if (view.cnHold > 0 || (WK.on && WK.t < 1.0) || REP) holdT = Math.max(holdT, 0.05); if (holdT <= 0 || hard) { phase = 'out'; whoosh(false); } }
      wasWant = want; if (phase !== 'bench' && phase !== 'out') bnOut = false;
      var tgt = phase === 'aim' || phase === 'fly' || phase === 'hold' || phase === 'calm' || phase === 'glance' || phase === 'deke' || phase === 'tun' || (phase === 'bench' && !bn.up) ? 1 : 0;
      sCur = cl(sCur + (tgt ? rdt / 0.34 : -rdt / 0.36), 0, 1); if (DIVE.opt.hold != null) { sCur = DIVE.opt.hold; tgt = 1; } if (REP) { sCur = 1; tgt = 1; }   /* повтор гола идёт сразу из головы, без спуска камеры */
      blCritic(); if (view.hands) blHands(); var mdl = blArena(view), wKey = view.key + '|' + (mdl || '');
      if (view.yard && !mdl) { if (sCur > 0 || phase) { sCur = 0; phase = ''; wasWant = false; } hide(); return null; }   /* двор и ночной каток (волна 4А): без своей модели от первого лица показывать нечего, игра идёт в виде сверху */   // листы арены раскодируются доли секунды: прогрев их ждёт. Если нырок начался раньше, он идёт в прежней сцене, модель встанет, когда камера вернётся наверх
      var warm = false; if (sCur <= 0 && !tgt) { phase = ''; bnOut = false; hide(); if (!view.warm || mdl == null || warmKey === wKey) return null; warm = true; }   // прогрев: лёд, трибуны и шейдеры готовятся в первом кадре матча, пока камера наверху, чтобы первый нырок не дёргался
      if (!warm) { if (!shown) layN = 0; shown = true; } var t0 = performance.now(); place(view); if (!DIVE.ok) return null;
      if (phase === 'tun' && TUN.wait) { if (mdl == null && TUN.wait++ < 90) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, RW, RH); gl.clearColor(0.043, 0.039, 0.078, 1); gl.clear(gl.COLOR_BUFFER_BIT); glc.style.visibility = hud.style.visibility = 'visible'; glc.style.opacity = '1'; hud.style.opacity = '1'; hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, RW, RH); hx.fillStyle = '#0b0a14'; hx.fillRect(0, 0, RW, RH); return hx; } TUN.wait = 0; }   // пока листы арены раскодируются, кадр тёмный: это начало тоннеля
      if (phase === 'tun' && stKey !== wKey) { build(view, mdl || '', wKey); DIVE.st.warmMs = performance.now() - t0; } if (stKey !== wKey && (warm || stKey.indexOf(view.key + '|') !== 0)) build(view, mdl || '', wKey); setKit(view.kit, view.gear); if (stKey === wKey) warmKey = wKey;   /* тест 29 декабря: листы модели дошли посреди нырка (в сборке тестеров они идут по сети): сцена остаётся прежней до конца нырка, а отметка «прогрето» раньше ставилась уже на модель, и модель не вставала до конца матча. Теперь отметка ставится, только когда в сцене стоит то, что должно */
      var hstN = (view.gear && view.gear.stick && view.gear.stick.stripes) || 0; if (hstN !== MESH.hst) { gl.deleteBuffer(MESH.hands.b); HST = hstN; MESH.hands = figMesh(bake(hands)); MESH.hst = hstN; }   /* волна 5: у полосатой клюшки своя сетка древка; собирается один раз при смене вещи */
      adsTex(view);
      // трибуны за воротами живые: перерисовываются игрой в запасной холст раз в несколько кадров
      var EX = view.EX, W = view.W, H = view.H, cw = W + 2 * EX; if (!stModel && (!crowdC || crowdC.width !== cw)) { crowdC = mkc(cw, 70); if (TX.crowd) gl.deleteTexture(TX.crowd); TX.crowd = null; crowdN = 0; }
      if (!stModel && crowdN-- <= 0) { crowdN = 3; view.crowd(crowdC.getContext('2d')); if (TX.crowd) retex(TX.crowd, crowdC); else TX.crowd = tex(crowdC); }
      var A = A0 || lastA || { a: 0, sp: 0.03, xc: 160, x1: 150, x2: 170, col: '99,199,77', mxc: 160 }, s = phase === 'aim' ? view.s : (lastS || view.s), GY = view.GOAL_Y, e = sm(sCur), k2 = sm((sCur - 0.3) / 0.7);
      // --- камера: сверху как у игры; внизу в голове героя, за клюшкой, взгляд между центром ворот и меткой
      var tx = lerp(160, cl(A.xc == null ? 160 : A.xc, view.NET_L - 16, view.NET_R + 16), 0.5), yawT = Math.atan2(tx - s[0], s[1] - GY); if ((phase === 'fly') && p.s === 'fly') { var yd = Math.hypot(p.x - s[0], p.y - s[1]), yw = 0.6 * cl((yd - 70) / 130, 0, 1), yp = Math.atan2(p.x - s[0], s[1] - p.y); yawT = yawT * (1 - yw) + yp * yw; }   // взгляд идёт за шайбой, только когда она уже далеко: у самой клюшки это дёргало камеру вбок
      var look = function (pt, w, lim) { var a = Math.atan2(pt[0] - s[0], s[1] - pt[1]); yawT += cl(Math.atan2(Math.sin(a - yawT), Math.cos(a - yawT)), -lim, lim) * w; };
      if (phase === 'aim' && view.early && view.pks && view.pks.length) look(view.pks[0], 0.55 * cl((view.et || 0) / 0.28, 0, 1) * cl((Math.hypot(view.pks[0][0] - s[0], view.pks[0][1] - s[1]) - 18) / 50, 0, 1), 0.7);   // приём под бросок в касание: взгляд встречает шайбу и возвращается к воротам
      else if (phase === 'glance' && glTo) look(glTo, 0.8 * cl(glT / 0.08, 0, 1), 0.8);   // свой пас: взгляд на партнёра
      else if (phase === 'deke') yawT = Math.atan2(160 - s[0], s[1] - (GY - 8));   // финт: взгляд держит ворота
      heroYaw += Math.atan2(Math.sin(yawT - heroYaw), Math.cos(yawT - heroYaw)) * Math.min(1, rdt * (phase === 'glance' ? 9 : 12)); if (sCur < 0.05 || (phase === 'tun' && TUN.t <= 0) || (REP && REP.first)) heroYaw = yawT; if (bnOut && BN) heroYaw = BN.yaw;
      var fwd = [Math.sin(heroYaw), -Math.cos(heroYaw)], rgt = [Math.cos(heroYaw), Math.sin(heroYaw)], pk0 = [s[0], s[1] + (view.pdy || 0)], hB = !!(view.hands && HB2 && HB2.t), hbY = hB ? (DIVE.opt.hbYaw == null ? HBYAW : DIVE.opt.hbYaw) * (view.lefty ? 0 : 1) : 0, bo = hB ? -2 * HS * Math.cos(hbY) + 56 * HS * Math.sin(hbY) : -(BLADE[0] - 5) * HS, bf = hB ? 56 * HS * Math.cos(hbY) + 2 * HS * Math.sin(hbY) : (-BLADE[1] + 2) * HS;   /* где лежит шайба перед глазами: у каждого варианта рук крюк в своём месте */
      // состояние головы: сглаженная шкала головы и выдох. hot растёт плавно от 0,2 до 1; в матчах без шкалы головы эффектов нет
      fxK = view.fx || 1; tt += rdt; var calm = phase === 'calm' ? cIn : null; if (calm) calmK += rdt;   /* на «Стоп, дышим» матч стоит и его часы тоже: дрожь и пульс идут по своим часам */
      var T = (g.T || 0) + calmK, hh0 = view.blind ? 0 : cl(g.heat || 0, 0, 1), br0 = phase === 'aim' ? cl(g.breath || 0, 0, 1) : calm ? (calm.done ? 1 : cl(calm.hold, 0, 1)) : 0; if (calm && calm.done) hh0 = Math.min(hh0, 0.3);
      hS += (hh0 - hS) * Math.min(1, rdt * 6); bS += (br0 - bS) * Math.min(1, rdt * 8); var hot = sm((hS - 0.2) / 0.8), shk = hot * hot * (1 - 0.85 * bS) * fxK, cold = 1 - sm(hS / 0.33);
      // ворота «сжимаются» и «растут»: сила по разбросу и шансу, которые игра уже посчитала для этого прицела. Кипит: вратарь крупнее, свободные углы темнее. Холодная: свободные углы светятся
      var aimNow = phase === 'aim' && !!view.A && !!view.PRon && !view.blind, ch0 = aimNow ? chanceOf(A, view) : 0, sqT = aimNow ? cl(hot * (0.3 + 0.7 * (1 - ch0)) * fxK, 0, 1.2) : phase === 'fly' ? sqHold : calm ? sqHold * (1 - bS) : 0; if (aimNow) sqHold = sqT;
      sqS += (sqT - sqS) * Math.min(1, rdt * 5); glS += ((aimNow ? cold * ch0 : 0) - glS) * Math.min(1, rdt * 5); gkS = 1 + 0.3 * sqS; chS = ch0;
      if (coreWas === true && g.core === false && heatWas - (g.heat || 0) > 0.15 && sCur > 0.5) flashT = 0.6; coreWas = g.core; heatWas = g.heat || 0; if (flashT > 0) flashT -= rdt;   // «Характер» нажат: вспышка
      /* красная кромка опасности (тест 29 декабря, решение владельца). От первого лица защитник на расстоянии отбора не виден: он за спиной, сбоку за краем кадра или вплотную перед клюшкой, где фигуры не рисуются.
         Когда защитник или преследователь ближе RIMFAR расстояний отбора, край кадра с его стороны краснеет; ярче всего на RIMNEAR расстояния. Сбоку: левый или правый край; прямо сзади или прямо впереди
         (в пределах 30 градусов от линии взгляда): нижний. Расстояния отбора считает связка теми же числами, что игра. Только картинка: из состояния матча слой только читает */
      RIMT = [0, 0, 0]; RIMN = 0; if (view.thr && view.hp && phase === 'aim' && p.s === 'ready') view.thr.forEach(function (q) { var dx = q[0] - view.hp[0], dy = q[1] - view.hp[1], d = Math.hypot(dx, dy), kq = cl((RIMFAR * q[2] - d) / ((RIMFAR - RIMNEAR) * q[2]), 0, 1); if (kq <= 0) return; RIMN++; var lat = dx * rgt[0] + dy * rgt[1], sd = Math.abs(lat) < d * RIMAX ? 2 : lat < 0 ? 0 : 1; if (kq > RIMT[sd]) RIMT[sd] = kq; });
      if (sCur < 0.05) RIM = [0, 0, 0]; else RIM = RIM.map(function (v, n) { var t = RIMT[n]; v += (t - v) * Math.min(1, rdt * (t > v ? 14 : 6)); return v < 0.004 && !t ? 0 : v; });
      var ex = cl(pk0[0] - rgt[0] * bo - fwd[0] * bf, 14 - EX, W - 14 + EX), ey = cl(pk0[1] - rgt[1] * bo - fwd[1] * bf, -20, view.WH - 14), ez = EYE * HS * (1 - 0.03 * bS), blade = [ex + rgt[0] * bo + fwd[0] * bf, ey + rgt[1] * bo + fwd[1] * bf]; if (phase === 'tun') ey = cl(ey + 96 * (1 - sm(TUN.t / TUND)), -20, view.WH - 14); if (bnOut && BN) { ex = BN.x; ey = BN.y; ez = BN.z; }   /* выход на лёд: камера въезжает из тоннеля к своему месту */
      /* дальний бросок: ворота плавно приближаются, само приближение не больше чем в полтора раза. Горячая голова и выдох сужают взгляд сверх этого, как в волне 1: иначе издали эти состояния было бы не отличить. Ближе 240 точек приближения нет, с 500 оно полное */
      var dzm = Math.hypot(s[0] - 160, s[1] - GY), zT = phase === 'aim' || phase === 'fly' || phase === 'hold' || phase === 'calm' ? 1 + 0.5 * sm((dzm - 240) / 260) : 1; if (sCur < 0.05) zmS = 1; zmS += (zT - zmS) * Math.min(1, rdt * 2.4);
      var th0 = (H / 2) / ZT, th1 = Math.tan((75 - 13 * hot * Math.min(1.3, fxK) - 4 * bS) * PI / 360) / zmS;
      var tnK = phase === 'tun' ? 1 - sm(TUN.t / TUND) : 0; if (tnK > 0) ez += Math.sin(TUN.t * 12.5) * 1.5 * tnK;
      var cam = camOf(lerp(W / 2, ex, e), lerp(view.cam + H / 2, ey, e), ZT * Math.pow(ez / ZT, e), heroYaw * k2, lerp(PI / 2, bnOut && BN ? BN.pitch : PITCH + 0.2 * tnK, k2), lerp(th0, th1, e)); if (g.shake > 0 && k2 > 0.5) { var shT = (g.T || 0) * 60; cam.x += Math.sin(shT * 1.7) * 1.4; cam.z += Math.sin(shT * 2.3 + 1) * 1.1; }
      camNow = cam; NEAR = cl(cam.z * (stModel ? 0.16 : 0.4), 4, 300); VP = mul(persp(cam.th, RW / RH, NEAR, FAR), viewM(cam)); netP = proj(160, GY - 2, NETH * 0.5); var VPH = hot > 0.005 || bS > 0.005 || zmS > 1.004 ? mul(persp(lerp(th0, Math.tan(75 * PI / 360), e), RW / RH, NEAR, FAR), viewM(cam)) : null;   /* руки с клюшкой и шайба на крюке рисуются со своим постоянным углом зрения: когда поле зрения сужается (горячая голова, выдох), они остаются на месте, а не уезжают за край */ lastEX = EX; QUIET = !!view.quiet; headSnd(hot, k2, now); var ax = function (x) { return 160 + (x - 160) * ARX[0]; }, ay = function (y) { return -28 + (y + 28) * ARX[1]; }, MP = view.critAt ? view.critAt : CP ? [ax(CP[0]), CP[1], CP[2]] : [MAN.x, MAN.y, MAN.z]; CR.man = proj(MP[0], MP[1], MP[2] + MAN.h * 0.4); CR.top = proj(MP[0], MP[1], MP[2] + MAN.h + 1); critStep(view, g, hot, k2, rdt, calm); dedStep(view, k2, rdt, now, calm);
      // --- список рисования
      var cmds = [], i, sh = DYN, op = DYN2, zf = 0.3; DIVE.st.tris = 0;
      var ctint = hot > 0.01 ? [1 + 0.07 * hot, 1 + 0.03 * hot, 1 + 0.03 * hot] : null;   /* трибуны при горячей голове чуть ярче, но своего цвета не меняют */
      ST.forEach(function (q) { if (q.top && cam.z > q.top - 12) return; /* камера ещё выше потолка: он закрыл бы лёд тёмным */ cmds.push({ k: 'tex', b: q.b, t: q.t ? TX[q.t] : null, tint: q.t === 'crowd' ? ctint : null }); });
      var seg = function (t, f) { var o = op.cnt(); f(); cmds.push({ k: 'tex', b: op, t: t, o: o, n: op.cnt() - o }); };
      // гол от первого лица: шайба остаётся в сетке, сетка дёргается по своим часам (на «стоп-кадре» гола и на вставке празднования часы матча стоят)
      var netNow = g.net || 0, bzN = view.bz || 0; if (netNow > netWas + 0.2 && sCur > 0.5 && lastFly) { GF = { t: 0, x: cl(lastFly.x, view.NET_L + 5, view.NET_R - 5), top: !!lastFly.top, buzz: bzWas >= 0 && bzN > bzWas }; lastFly = null; } netWas = netNow; bzWas = bzN; if (p.s === 'fly') lastFly = { x: p.x, y: p.y, top: p.top }; else if (p.s === 'ready') lastFly = null; if (GF) { GF.t += rdt; if (GF.t > 1.6 || sCur <= 0) GF = null; }
      // Принц подмигивает: после сейва вратаря соперника или после пропущенной, если камера в это время в голове героя. Не чаще раза в 22 секунды
      var svN = view.sv || 0, rvN = view.riv || 0; if (view.wk && svWas >= 0 && (svN > svWas || rvN > rivWas) && k2 > 0.85 && !WK.on && now >= WK.next && !view.blind) { WK.on = true; WK.t = 0; WK.n++; WK.next = now + 22000; } svWas = svN; rivWas = rvN; if (WK.on) { WK.t += rdt; if (WK.t > 1.25 || sCur <= 0) WK.on = false; }
      var lnq = function (a, b, w, c, z) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2; z = z || .4; sh.quad([[a[0] + nx, a[1] + ny, z], [b[0] + nx, b[1] + ny, z], [b[0] - nx, b[1] - ny, z], [a[0] - nx, a[1] - ny, z]], c); };
      var nk = GF ? Math.sin(GF.t * 34) * 2.6 * cl(1 - GF.t / 0.75, 0, 1) : g.net > 0 ? Math.round(Math.sin(g.net * 40) * 2) : 0, card = function (x, y, z, w, h, uv, sh) { var a = x - cam.r[0] * w / 2, b = y - cam.r[1] * w / 2, c = x + cam.r[0] * w / 2, d = y + cam.r[1] * w / 2; op.quad([[a, b, (z + h) * kz], [c, d, (z + h) * kz], [c, d, z * kz], [a, b, z * kz]], [sh, sh, sh, 1], uv); }, kz = stModel ? Math.max(0.02, k2) : 1, blendCmds = [];
      var NT = view.dark || null;   /* ночной каток: фигурки и ворота темнее, как под ночным небом */
      if (stModel && MD.yard) {
        // двор из Blender (волна 4А): небо, снег, коробка, дома, гаражи, фонари. Трибун нет
        var gMy = function (kx, dx, dy, dz) { return new Float32Array([kx, 0, 0, 0, 0, 1, 0, 0, 0, 0, kz, 0, dx, dy, dz, 1]); }, YM = gMy(ARX[0], 160 * (1 - ARX[0]), MD.dy, 0), YF = gMy(ARX[0], 160 * (1 - ARX[0]), MD.dy, -0.5 - 4 * (1 - k2)), ycut = cam.z;
        MD.geo.d.parts.forEach(function (q) { if (!q.ic || q.n === 'ice') return; var c = { k: 'mod', m: MD.geo, q: q, M: q.n === 'ground' ? YF : YM, t: MD.atlas, up: 0, cut: ycut, hall: [0, 100, 1, 600], step: false, bias: -1, tint: null, blend: q.mode === 'blend' }; (c.blend ? blendCmds : cmds).push(c); });
        if (MD.goal) MD.goal.d.parts.forEach(function (q) { var nt = q.n === 'net', gM2 = function (dx, dy) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, kz, 0, dx, dy, 0, 1]); }; cmds.push({ k: 'mod', m: MD.goal, q: q, M: nt && nk ? gM2(nk, -Math.abs(nk) * 1.5) : gM2(0, 0), t: MD.goalT, up: 0, cut: 0, bias: -1, tint: NT }); });
        FANN = 0; MOOD = [0, 0];
      } else if (stModel) {
        // арена из Blender. Пока камера наверху, модель «лежит» на льду и встаёт вместе с фигурками (kz)
        var D = MD.geo.d, gM = function (kx, ky, dx, dy) { return new Float32Array([kx, 0, 0, 0, 0, ky, 0, 0, 0, 0, kz, 0, dx, dy, 0, 1]); }, AM = gM(ARX[0], ARX[1], 160 * (1 - ARX[0]), -28 * (1 - ARX[1])), FM = new Float32Array(AM), cut = cam.z, hall = D.meta.hall, dyT = (hall[3] - hall[1]) / D.meta.trusses, HA = [hall[1], dyT, D.meta.lamps, D.meta.roof];
        FM[14] = -0.5 - 4 * (1 - k2);   // пол зала под льдом: пока модель «лежит», он опущен, иначе закрывал бы лёд
        /* настроение трибун: тот же признак, что и у полосок в виде сверху (g.cw: больше нуля хозяева арены радуются, меньше притихли; шум; «своё слово»). Сглаживание своё, состояние матча только читается. Сектор гостей наоборот */
        cwO += ((g.cw || 0) - cwO) * Math.min(1, rdt * 6); var nz = g.noise > 0, hush = !nz && g.shield > 0 && view.noisy && cwO <= 0.06 && !(g.jump > 0) && !g.done, mh = nz || cwO > 0.06 || g.jump > 0 ? 1 : cwO < -0.06 ? 2 : 0, ma = nz ? 0 : mh ? 3 - mh : 0; MOOD = [mh, ma];
        D.parts.forEach(function (q) { if (!q.ic) return; var cr = q.mode === 'crowd', aw = q.n === 'crowd_away', md = aw ? ma : mh, c = { k: 'mod', m: MD.geo, q: q, M: q.n === 'floor' ? FM : AM, t: cr ? MD.crowd[Math.floor(tt * (md === 1 ? 7 : 3)) % MD.crowd.length] : MD.atlas, up: cr ? md * MD.C.moodH / MD.C.h : 0, cut: cut, hall: HA, step: q.n === 'shell' || q.n === 'floor', bias: cr ? -0.6 : -1, tint: cr ? (md === 1 ? nz && !aw ? [1.02, .84, .84] : [1, 1, 1] : md === 2 ? [.74, .74, .8] : hush ? [.55, .55, .62] : [.86, .86, .9]) : q.n === 'shell' && (MD.name === 'shkola' || MD.name === 'ded') ? [1.34, 1.3, 1.26] : null, blend: q.mode === 'blend' };   /* волна 2Б: на Школе и катке Деда стены и крыша светлее, верх кадра был тёмным */
          if (cr && ctint) c.tint = c.tint.map(function (v, i) { return v * ctint[i]; }); (c.blend ? blendCmds : cmds).push(c); });
        // ворота: рама и сетка. На гол сетка дёргается и выгибается назад
        MD.goal.d.parts.forEach(function (q) { var nt = q.n === 'net'; cmds.push({ k: 'mod', m: MD.goal, q: q, M: nt && nk ? gM(1, 1, nk, -Math.abs(nk) * 1.5) : gM(1, 1, 0, 0), t: MD.goalT, up: 0, cut: 0, bias: -1 }); });
        // вывески на бортах (волна 5): те же места, что у рекламы в виде сверху (боковые борта), и торец за воротами. Стоят на щитах модели, поднимаются вместе с ней
        if (TX.ads && view.ads) seg(TX.ads, function () { var xl = 8 - EX + 0.45, xr = W - 8 + EX - 0.45, yn = -28 + 0.45, z0 = 3.5 * kz, z1 = 15.5 * kz, cA = [.95, .95, .95, 1]; view.ads.places.forEach(function (q) { var c = q[1], h2 = (q[3] || 120) / 2, v0 = (q[2] * 16 + 2) / (ADN * 16), v1 = (q[2] * 16 + 14) / (ADN * 16), uv = [[4 / 128, v0], [124 / 128, v0], [124 / 128, v1], [4 / 128, v1]];
          if (q[0] === 'R') op.quad([[xr, c - h2, z1], [xr, c + h2, z1], [xr, c + h2, z0], [xr, c - h2, z0]], cA, uv); else if (q[0] === 'L') op.quad([[xl, c + h2, z1], [xl, c - h2, z1], [xl, c - h2, z0], [xl, c + h2, z0]], cA, uv); else op.quad([[c - h2, yn, z1], [c + h2, yn, z1], [c + h2, yn, z0], [c - h2, yn, z0]], cA, uv); }); });
        // фигурки первого ряда: на маленьких и полупустых аренах, встают на гол
        if (MD.fansT) { var FF = MD.F, fw0 = FF.cellW / FF.w, fh0 = FF.cellH / FF.h; seg(MD.fansT, function () { MD.fans.forEach(function (q, i) { var up = mh === 1 && (i * 5 + 2) % 7 > 0, c = up ? 1 + (Math.floor(tt * 6) + i) % 2 : 0, w = i % FF.people, sh = up ? 1 : mh === 2 ? .78 : .92; card(ax(q[0]), ay(q[1]), q[2], FF.cellW * 1.1, FF.cellH * 1.1, [[c * fw0, w * fh0], [(c + 1) * fw0, w * fh0], [(c + 1) * fw0, (w + 1) * fh0], [c * fw0, (w + 1) * fh0]], sh); }); }); FANN = MD.fans.length; } else FANN = 0;
      } else {
        // прежняя сцена: первый ряд трибун за воротами и торцевой борт перед ним, ворота рисунком игры
        seg(TX.crowd, function () { popup(op, -EX, -98, cw, 70, k2, 0.1, false, cam, null, CRH / 70, CRF, WALL + 2); }); cmds[cmds.length - 1].tint = ctint;
        if (TX.net) seg(TX.net, function () { popup(op, 104 + nk, 44, 112, 34, k2, 0.2, false, cam, null, NETH / 34, NETF, 0); }); }
      // критик с блокнотом: мысли долетели, он пишет; иначе сидит, смотрит на лёд, думает
      if (TX.critic && k2 > 0.02 && !view.noCrit) seg(TX.critic, function () { var KD = BL.critic, f = CR.wr > 0 ? 2 + Math.floor(tt * 6) % 2 : [0, 1, 1, 4][Math.floor(tt / 2.3) % 4], u = KD.cellW / KD.w; card(MP[0], MP[1], MP[2] * (stModel ? 1 : k2), MAN.w, MAN.h * (stModel ? 1 : k2), [[f * u, 0], [(f + 1) * u, 0], [(f + 1) * u, KD.cellH / KD.h], [f * u, KD.cellH / KD.h]], CR.wr > 0 || CR.fly.length ? 1.3 : 1.14); });
      // вратарь и игроки: те же кадры, что игра нарисовала в этом кадре сверху. Кто ближе к камере, тот рисуется «решёткой», чтобы не закрывать ворота; вплотную не рисуется совсем
      var rec = view.rec || [], gkP = null;
      for (i = 0; i < rec.length; i++) { (function (r) { var kind = r[0], f = r[1]; if (!f || !(f.width || f.naturalWidth)) return; if (kind === 'gk') { if (!r[6]) return; gkP = r; }
        var col = null, std = true, fy0 = null, fz0 = 0;
        if (kind === 'me') { if (k2 > 0.55) return; }
        else if (kind === 'sk' && k2 > 0.4) { var fd = (r[2] + r[4] / 2 - ex) * fwd[0] + (r[3] + r[5] - ey) * fwd[1]; if (fd < bf * 0.92) return; var na = cl((fd - bf * 0.92) / (phase === 'calm' ? 320 : 70), 0, 1); if (na < 1) col = [1, 1, 1, lerp(1, 0.3 + 0.7 * na, cl((k2 - 0.4) / 0.3, 0, 1))]; }   /* на «Стоп, дышим» матч стоит: кто оказался близко перед глазами, тот полупрозрачный и не закрывает кольцо выдоха у ворот */   // кто стоит вплотную за клюшкой или сбоку у самого лица, того от первого лица не видно
        else if (kind === 'fx') { if (r[3] + r[5] < -4) { if (stModel && !MD.m.north) return; /* за воротами нет трибун: вспыхивать некому */ fy0 = stModel ? -58 : CRF; fz0 = WALL + 6 + (-4 - r[3] - r[5]) * (CRH / 70); } else if (r[3] + r[5] < GY + 12) { fy0 = GY + 2; fz0 = Math.max(0, GY - 2 - r[3] - r[5] / 2); } }   // вспышки фотокамер на трибунах встают на трибуну, всплеск гола в створ ворот
        zf += 0.04; var uv = null, fw = f.naturalWidth || f.width, fh = f.naturalHeight || f.height; if (r[7] != null) uv = [[r[7] / fw, r[8] / fh], [(r[7] + r[9]) / fw, r[8] / fh], [(r[7] + r[9]) / fw, (r[8] + r[10]) / fh], [r[7] / fw, (r[8] + r[10]) / fh]];
        var gz = kind === 'gk' ? 1 + (gkS - 1) * k2 : 1, gq = kind === 'gk' && view.gkT && k2 > 0.6 && !(g.glg && g.glg.t > 0) ? gkMove(view.gkT, g, A) : null; if (kind === 'gk') gkQ = gq ? [view.gkT, gq[0], gq[1]] : [view.gkT || '', 0, 0];   /* кипящая голова: вратарь кажется крупнее (растёт от своих коньков) */
        seg(sprTex(f), function () { popup(op, r[2] - r[4] * (gz - 1) / 2, r[3] - r[5] * (gz - 1), r[4] * gz, r[5] * gz, k2, zf, true, cam, col, 1, fy0, fz0, uv, gq ? gq[0] * k2 : 0, gq ? gq[1] * k2 : 0); }); if (NT && kind !== 'fx') cmds[cmds.length - 1].tint = NT; })(rec[i]); }
      // брызги льда и искры: те же точки, что игра рисует сверху, приподняты надо льдом
      if (view.parts && view.parts.length) seg(null, function () { for (var pi = 0; pi < view.parts.length && pi < 80; pi++) { var q = view.parts[pi], pc; if (k2 > 0.4 && (q.x - ex) * fwd[0] + (q.y - ey) * fwd[1] < 130) continue; try { pc = hex(q.c); } catch (x) { pc = [1, 1, 1]; } if (!(pc[0] >= 0)) pc = [1, 1, 1]; var pz = lerp(0.6, 5 + (pi * 7) % 16, k2); op.quad([[q.x - cam.r[0] * 1.5, q.y - cam.r[1] * 1.5, pz + 3 * k2], [q.x + 3 - cam.r[0] * 1.5 + (cam.r[0] - 1) * 3, q.y + cam.r[1] * 1.5, pz + 3 * k2], [q.x + 3 - cam.r[0] * 1.5 + (cam.r[0] - 1) * 3, q.y + cam.r[1] * 1.5 + 3 * (1 - k2), pz], [q.x - cam.r[0] * 1.5, q.y - cam.r[1] * 1.5 + 3 * (1 - k2), pz]], [pc[0], pc[1], pc[2], 1]); } });
      // прицел на льду: тот же клин и те же цвета, что у игры; кольцо выдоха вокруг шайбы; красная линия, если на пути защитник
      var px = lerp(pk0[0], blade[0], k2), py = lerp(pk0[1], blade[1], k2), aimOn = phase === 'aim' && view.A;
      if (view.zoneA > 0) sh.quad([[8 - EX, 396, .3], [W - 8 + EX, 396, .3], [W - 8 + EX, 409, .3], [8 - EX, 409, .3]], [.17, .91, .96, view.zoneA]);   // полоса «зона броска» у синей линии
      iceGlow(view, sh, s, cold, k2, rdt, A);
      if ((sqS > 0.01 || glS > 0.01) && k2 > 0.6) { var cgk = A.gk, cny = NETF + 2.5, cda = Math.min(0.78, 0.74 * sqS), cga = view.pro ? 0 : 0.34 * glS * (0.72 + 0.28 * Math.sin(tt * 2.6)) * Math.min(1.2, fxK);
        (cgk ? [[view.NET_L, Math.min(view.NET_R, cgk[0] - cgk[1])], [Math.max(view.NET_L, cgk[0] + cgk[1]), view.NET_R]] : [[view.NET_L, view.NET_R]]).forEach(function (q) { if (q[1] - q[0] < 1.5) return; var V = [[q[0], cny, NETH - 5.5], [q[1], cny, NETH - 5.5], [q[1], cny, 1], [q[0], cny, 1]]; if (cda > 0.01) sh.quad(V, [.03, .02, .07, cda]); if (cga > 0.01) sh.quad(V, [.62, 1, .78, cga]); }); }
      var PRO = !!view.pro;   /* режим мастера (волна 4Б): луча прицела, рамки «будет тут», подписей, полосы окна касания, пунктира прикрытия и подсветки свободного льда нет. Метка в воротах, шкалы головы и времени остаются */ DIVE.help = { pro: PRO, beam: !!aimOn && !PRO, lab: view.labels && !PRO ? view.labels.length : 0, one: view.oneK > 0.01 && !PRO, cover: !!view.cover && !PRO };   /* для проверки: что из помощников нарисовано в этом кадре */
      if (aimOn && A.ghost != null && !PRO) { var gx0 = A.ghost, gx1 = A.ghost + (view.GW || 44), gc = [.17, .91, .96, .9], gq = function (x0, z0, x1, z1) { sh.quad([[x0, GY + 14, z1], [x1, GY + 14, z1], [x1, GY + 14, z0], [x0, GY + 14, z0]], gc); }; gq(gx0, 0, gx0 + 2, 34); gq(gx1 - 2, 0, gx1, 34); gq(gx0, 32, gx1, 34); gq(gx0, 0, gx1, 2); }   // разбор: где вратарь окажется к моменту броска
      if (aimOn && !PRO) { var c1 = rgb(A.col, (A.top ? 0.55 : 0.28) * (0.6 + 0.4 * (1 - k2 * 0.3))), c2 = rgb(A.col, 0.95), q0 = [px, py, .35], qa = [A.x1, GY + 2, .35], qb = [A.x2, GY + 2, .35];
        sh.tri(q0, qa, qb, c1); var ln = function (a, b, w, c) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2; sh.quad([[a[0] + nx, a[1] + ny, .4], [b[0] + nx, b[1] + ny, .4], [b[0] - nx, b[1] - ny, .4], [a[0] - nx, a[1] - ny, .4]], c); };
        ln(q0, qa, 2, c2); ln(q0, qb, 2, c2);
        if (A.lb) { ln(q0, [A.lb[0], A.lb[1]], 7, [.094, .078, .145, 1]); ln(q0, [A.lb[0], A.lb[1]], 4, [.894, .231, .267, 1]); }
      }
      lastCov = ''; if (view.cover && k2 > 0.5 && !PRO) { lastCov = view.cover.me ? 'me' : 'mate'; var CV = view.cover, ct = CV.me ? [px, py] : [CV.mate[0], CV.mate[1] + 10], c0 = [CV.gx, GY + 18], cdl = Math.hypot(ct[0] - c0[0], ct[1] - c0[1]) || 1, ci, cf = function (v) { return [c0[0] + (ct[0] - c0[0]) * v, c0[1] + (ct[1] - c0[1]) * v]; };
        for (ci = 0; ci * 14 + 7 < cdl - 20; ci++) lnq(cf(ci * 14 / cdl), cf((ci * 14 + 7) / cdl), 2.6, [.894, .231, .267, .85]);   // пунктир от вратаря к тому, кого он закрыл
        var rc = CV.me ? [.39, .78, .30, .9] : [.894, .231, .267, .9], rx = CV.mate[0], ry = CV.mate[1] + 27; for (ci = 0; ci < 20; ci++) { var a0 = ci / 20 * 2 * PI, a1 = (ci + 0.7) / 20 * 2 * PI; lnq([rx + Math.cos(a0) * 30, ry + Math.sin(a0) * 30], [rx + Math.cos(a1) * 30, ry + Math.sin(a1) * 30], 3.2, rc); } }   // кольцо на льду вокруг партнёра: зелёное открыт, красное закрыт
      // след шайбы в полёте
      var flying = p.s === 'fly'; if (flying && g.trail) g.trail.forEach(function (q, k) { sh.quad([[q[0] - 2, q[1], 1.2], [q[0] + 2, q[1], 1.2], [q[0] + 2, q[1] + 4 + k, 1.2], [q[0] - 2, q[1] + 4 + k, 1.2]], p.top ? [.17, .91, .96, .8] : [.55, .61, .71, .7]); });
      sh.up(); cmds.push({ k: 'tex', b: sh, t: null, blend: true }); cmds = cmds.concat(blendCmds);
      // шайба: на крюке, пока у героя; в полёте чуть приподнята
      var showPk = (p.s === 'ready' || flying) && !bnOut, ux = px, uy = py; if (flying) { ux = p.x; uy = p.y; if (flyFrom && phase === 'fly') { var dfl = Math.hypot(p.x - flyFrom[0], p.y - flyFrom[1]), kb = cl(1 - dfl / 90, 0, 1) * k2; ux = lerp(p.x, blade[0] + fwd[0] * dfl, kb); uy = lerp(p.y, blade[1] + fwd[1] * dfl, kb); } }
      pkZ = flying ? Math.min(11, pkZ + rdt * 60) : Math.max(0, pkZ - rdt * 40);
      var puck3 = function (ux, uy, pz) { var pr = 3.6, top = view.gold ? [.996, .906, .38, 1] : [lerp(.23, .2, k2), lerp(.27, .22, k2), lerp(.4, .34, k2), 1], side = view.gold ? [.996, .682, .204, 1] : [.094, .078, .145, 1], k; for (k = 0; k < 8; k++) { var c0 = k / 8 * 2 * PI, c1b = (k + 1) / 8 * 2 * PI, A0 = [ux + Math.cos(c0) * pr, uy + Math.sin(c0) * pr], A1 = [ux + Math.cos(c1b) * pr, uy + Math.sin(c1b) * pr]; op.tri([ux, uy, pz + 1.3], [A0[0], A0[1], pz + 1.3], [A1[0], A1[1], pz + 1.3], top); op.quad([[A0[0], A0[1], pz + 1.3], [A1[0], A1[1], pz + 1.3], [A1[0], A1[1], pz - 1.3], [A0[0], A0[1], pz - 1.3]], side); } };
      var dkS = phase === 'deke' && dk ? dk : null; if (dkS) dkLf += ((dkS.lift ? 1 : 0) - dkLf) * Math.min(1, rdt * 7); else dkLf = 0;   // финт от первого лица: шайба поднята на крюк, потом уходит под перекладину
      if (showPk && !(dkS && dkS.shot >= 0)) { seg(null, function () { puck3(ux, uy, 1.5 + pkZ * k2 + 9 * dkLf); }); if (!flying && k2 > 0.9) cmds[cmds.length - 1].VP = VPH; }
      if (dkS && dkS.shot >= 0) seg(null, function () { puck3(lerp(blade[0], dkS.tx, dkS.shot), lerp(blade[1], dkS.ty, dkS.shot), lerp(10.5, 30, dkS.shot)); });
      if (view.pks && view.pks.length) seg(null, function () { for (var qi = 0; qi < view.pks.length && qi < 4; qi++) puck3(view.pks[qi][0], view.pks[qi][1], 1.5); });   // шайба в пасе (свой пас, пас на приём, отскок): те же места, что у игры сверху
      if (GF && k2 > 0.3) seg(null, function () { var gt = GF.t; puck3(GF.x, GY - 2 - 11 * Math.min(1, gt / 0.07) + 3 * sm((gt - 0.07) / 0.2), GF.top ? lerp(30, 1.5, sm(gt / 0.42)) : lerp(7, 1.5, sm(gt / 0.3))); });   // гол: шайба в сетке
      op.up();
      // свои руки с клюшкой: выезжают снизу, когда камера уже в голове; на броске клюшка идёт вперёд
      if (e > 0.8 && !bnOut && (p.s === 'ready' || phase === 'fly' || phase === 'hold')) { var hk = sm((e - 0.8) / 0.2), sw = phase === 'fly' || phase === 'hold' ? cl(swingT / 0.12, 0, 1) * cl(1.6 - swingT / 0.5, 0, 1) : 0, hy = heroYaw + hbY + 0.1 * sw + Math.sin(T * 29) * 0.014 * shk, M = new Float32Array(16), cyw = Math.cos(hy) * HS, syw = Math.sin(hy) * HS;
        M[0] = cyw; M[1] = syw; M[4] = -syw; M[5] = cyw; M[10] = HS; M[12] = cam.x + fwd[0] * 6 * sw; M[13] = cam.y + fwd[1] * 6 * sw; M[14] = -(1 - hk) * 30 + (cam.z - EYE * HS) + 2 * sw + 7 * dkLf; M[15] = 1; if (shk > 0.001) { M[12] += rgt[0] * (Math.sin(T * 37) + Math.sin(T * 53 + 1)) * 0.55 * shk; M[13] += rgt[1] * (Math.sin(T * 37) + Math.sin(T * 53 + 1)) * 0.55 * shk; M[14] += (Math.sin(T * 43 + 2) + Math.sin(T * 61)) * 0.4 * shk; } var h2 = view.hands ? blHands() : null, gk5 = gearKey(view.gear, view.kit); HANDS = h2 ? 1 : 0; if (h2 && h2.gk !== gk5) hbGear(h2, view.gear, view.kit, gk5);
        if (!h2) cmds.push({ k: 'fig', mesh: MESH.hands, M: M, idB: 0, VP: VPH });
        else { var hbK = DIVE.opt.hbK == null ? HBK : DIVE.opt.hbK; if (hbK !== 1) { var bx0 = -2, by0 = -56, bz0 = 2, q0 = 1 - hbK; M[12] += (M[0] * bx0 + M[4] * by0) * q0; M[13] += (M[1] * bx0 + M[5] * by0) * q0; M[14] += M[10] * bz0 * q0; M[0] *= hbK; M[1] *= hbK; M[4] *= hbK; M[5] *= hbK; M[10] *= hbK; }   /* волна 5: руки Б чуть меньше, сжаты к крюку (шайба остаётся на месте): правая крага уходит из-под кнопки «Характер» */
          var ht = swingT, shot = phase === 'fly' || phase === 'hold', pa = 'carry', pb = shot ? 'shot' : 'tense', mx = shot ? sm(ht / 0.1) * (1 - sm((ht - 0.42) / 0.25)) : cl(shk * 1.1, 0, 1), kj = hex((view.kit && view.kit.j) || '#17a7b8'), kt = hex((view.kit && view.kit.t) || '#ffffff');   // бросок: клюшка уходит вперёд и возвращается; кипит: сжал клюшку
          h2.d.parts.forEach(function (q, i) { cmds.push({ k: 'mod', m: h2, q: q, vb: h2.pose[pa], vb2: h2.pose[pb], mix: mx, M: M, t: h2.t, up: 0, cut: 0, bias: 0, id: 40 + i * 8, tint: q.n === 'kit' ? kj : q.n === 'trim' ? kt : null, VP: VPH }); }); } }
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
        if (hot > 0.01) { var pu = 0.78 + 0.22 * Math.sin(T * (4 + 7 * hot)), r0 = 1.04 - 0.3 * hot; hx.save(); hx.translate(RW / 2, RH / 2); hx.scale(RW / 2, RH / 2); vg = hx.createRadialGradient(0, 0, r0, 0, 0, 1.42); vg.addColorStop(0, 'rgba(120,8,18,0)'); vg.addColorStop(0.55, 'rgba(140,9,20,' + (0.5 * Math.min(0.9, 0.78 * hot * pu * fxK)).toFixed(3) + ')'); vg.addColorStop(1, 'rgba(150,10,22,' + Math.min(0.9, 0.78 * hot * pu * fxK).toFixed(3) + ')'); hx.fillStyle = vg; hx.fillRect(-1, -1, 2, 2); hx.restore(); }   // горячая голова: края кадра краснеют и пульсируют, сила растёт плавно. Овал по форме кадра: красное стоит по краям и в углах, трибуны и лёд в середине своего цвета
        if (RIM[0] > 0.02 || RIM[1] > 0.02 || RIM[2] > 0.02) RIM.forEach(function (v, n) { if (v <= 0.02) return; var a = (0.35 + 0.65 * v) * cl(v / 0.12, 0, 1) * (v > 0.6 ? 0.84 + 0.16 * Math.sin(tt * 16) : 1) * 0.92, st = RIMST, j, c;
          for (j = 0; j < RIMBAND.length; j++) { c = 'rgba(228,59,68,' + (a * RIMBAND[j]).toFixed(3) + ')'; if (n === 0) B(c, j * st, 0, st, RH); else if (n === 1) B(c, RW - (j + 1) * st, 0, st, RH); else B(c, 0, RH - (j + 1) * st, RW, st); }
          c = 'rgba(255,170,175,' + Math.min(1, a * 1.1).toFixed(3) + ')'; if (n === 0) B(c, 0, 0, 3, RH); else if (n === 1) B(c, RW - 3, 0, 3, RH); else B(c, 0, RH - 3, RW, 3); });   // красная кромка опасности: ступенчатая полоса у самого края, рисуется раньше метки, шкал и надписей, поэтому их не закрывает
        if (bS > 0.04 && (phase === 'aim' || phase === 'calm')) { var sa = Math.min(0.6, 0.42 * bS * (0.75 + 0.25 * Math.sin(T * 3.1)) * Math.min(1.25, fxK)); [[0, RH], [RW, RH], [RW * 0.5, RH * 1.08]].forEach(function (q, i) { vg = hx.createRadialGradient(q[0], q[1], 0, q[0], q[1], RW * (i === 2 ? 0.5 : 0.62)); vg.addColorStop(0, 'rgba(235,244,255,' + sa.toFixed(3) + ')'); vg.addColorStop(1, 'rgba(235,244,255,0)'); hx.fillStyle = vg; hx.fillRect(0, 0, RW, RH); }); }   // выдох: пар по краям снизу
        if (flashT > 0) { var fk = flashT / 0.6; hx.fillStyle = 'rgba(255,255,255,' + (0.55 * fk * fk).toFixed(3) + ')'; hx.fillRect(0, 0, RW, RH); hx.lineWidth = 6 + 26 * fk; hx.strokeStyle = 'rgba(228,59,68,' + (0.7 * fk).toFixed(3) + ')'; hx.beginPath(); hx.arc(hcx, hcy, RH * 0.72 * fk + 4, 0, 6.3); hx.stroke(); hx.lineWidth = 3; hx.strokeStyle = 'rgba(44,232,245,' + (0.9 * fk).toFixed(3) + ')'; hx.beginPath(); hx.arc(hcx, hcy, RH * 0.72 * (1 - fk) + 10, 0, 6.3); hx.stroke(); }   // характер: вспышка, красное уходит к центру
        markP = null; if ((aimOn && view.PRon || calm) && A.mxc != null && !view.blind) { var mp = proj(A.mxc, GY - 2, NETH * 0.5), brv = calm ? (calm.done ? 1 : cl(calm.hold, 0, 1)) : (g.breath || 0); if (mp) { var mr = cl(12 * F / mp[2], 6, 26), mj = shk * 6, mx = Math.round(mp[0] + (Math.sin(T * 31) + 0.5 * Math.sin(T * 47 + 2)) * mj), my = Math.round(mp[1] + (Math.sin(T * 27 + 1) + 0.5 * Math.sin(T * 41)) * mj * 0.7); hx.lineCap = 'butt'; markP = [mp[0] - EX, mp[1], mr];
          if (view.les === 1 && !calm) { var lr = mr * 4.2, lk = cl(brv, 0, 1); hx.lineWidth = 7; hx.strokeStyle = 'rgba(24,20,37,.85)'; hx.beginPath(); hx.arc(mx, my, lr, 0, 6.3); hx.stroke(); hx.lineWidth = 3; hx.strokeStyle = '#3a4466'; hx.beginPath(); hx.arc(mx, my, lr, 0, 6.3); hx.stroke(); hx.strokeStyle = lk >= 1 ? '#63c74d' : '#2ce8f5'; hx.beginPath(); hx.arc(mx, my, lr, -PI / 2, -PI / 2 + 6.283 * lk); hx.stroke(); }   // урок «Замри перед броском» (первый матч): полный круг это одна секунда фокуса, как в «Стоп, дышим»
          if (brv > 0.03 || calm || view.les === 1) { var br = mr * (1.15 + 2.6 * (1 - Math.min(1, brv))); hx.lineWidth = A.top ? 5 : 4; hx.strokeStyle = '#181425'; hx.beginPath(); hx.arc(mx, my, br, 0, 6.3); hx.stroke(); hx.lineWidth = A.top ? 3 : 2; hx.strokeStyle = A.top ? '#2ce8f5' : '#ffffff'; hx.beginPath(); hx.arc(mx, my, br, 0, 6.3); hx.stroke(); }   // кольцо выдоха сжимается вокруг метки в воротах
          if (A.blocked) { hx.strokeStyle = OUT; hx.lineWidth = Math.max(5, mr * 0.75); hx.beginPath(); hx.moveTo(mx - mr * .85, my - mr * .85); hx.lineTo(mx + mr * .85, my + mr * .85); hx.moveTo(mx + mr * .85, my - mr * .85); hx.lineTo(mx - mr * .85, my + mr * .85); hx.stroke(); hx.strokeStyle = '#e43b44'; hx.lineWidth = Math.max(3, mr * 0.42); hx.stroke(); }
          else { hx.fillStyle = OUT; hx.beginPath(); hx.arc(mx, my, mr, 0, 6.3); hx.fill(); hx.fillStyle = '#ffffff'; hx.beginPath(); hx.arc(mx, my, mr * .75, 0, 6.3); hx.fill(); hx.fillStyle = A.top ? '#2ce8f5' : '#63c74d'; hx.beginPath(); hx.arc(mx, my, mr * .34, 0, 6.3); hx.fill(); } } }
        LBX = { box: [], msg: view.msg || null, moved: 0, hid: 0 };
        if (view.labels && view.labels.length && !PRO) { var mt = view.mate, mq = mt ? proj(mt[0], mt[1] + 27, 66) : null, lx = 0, ly = 0, sd = 0, meY = (view.hudY || RH - 26) - 20, mb = view.msg, mHit = function (y, h) { return !!mb && y < mb[1] + 3 && y + h > mb[0] - 3; }, stH = 0, mOff = false;
          if (mq && mq[0] > -30 && mq[0] < RW + 30) { lx = cl(Math.round(mq[0]), 44, RW - 44); ly = cl(Math.round(mq[1]), 100, RH - 160); } else if (mt) { sd = ((mt[0] - cam.x) * cam.r[0] + (mt[1] + 27 - cam.y) * cam.r[1]) < 0 ? -1 : 1; lx = sd < 0 ? 46 : RW - 46; ly = Math.round(RH * 0.5); }
          /* тест 29 декабря: метка партнёра («ШТАНГА >») вставала на подложку события («СОПЕРНИК ЗАБИЛ»). Пока на экране событие, стопка меток партнёра уходит над ним, если не помещается, то под него; некуда: не рисуется. Своя метка на месте события тоже ждёт */
          if (mt && mb) { view.labels.forEach(function (L) { if (L[0] === 'tag' && L[1] === 'me') return; stH += L[0] === 'mh' ? 9 : L[0] === 'hot' ? 20 : 17; }); if (stH && mHit(ly - stH - 1, stH + 1)) { if (mb[0] - 5 - stH >= 64) { ly = mb[0] - 5; LBX.moved = -1; } else if (mb[1] + 5 + stH <= RH - 100) { ly = mb[1] + 5 + stH; LBX.moved = 1; } else { mOff = true; LBX.hid++; } } }
          var tag = function (x, y, t, c, fg) { hx.font = '8px "Press Start 2P", monospace'; hx.textAlign = 'center'; hx.textBaseline = 'top'; var w = Math.round(hx.measureText(t).width) + 10; x = cl(Math.round(x), w / 2 + 2, RW - w / 2 - 2); LBX.box.push([Math.round(x - w / 2 - 1), y - 1, w + 2, 15]); B(OUT, x - w / 2 - 1, y - 1, w + 2, 15); B(c, x - w / 2, y, w, 13); hx.fillStyle = fg || OUT; hx.fillText(t, x, y + 3); hx.textAlign = 'left'; };
          view.labels.forEach(function (L) { var kd = L[0];
            if (kd === 'tag' && L[1] === 'me') { if (mHit(meY - 1, 15)) LBX.hid++; else tag(RW / 2, meY, L[2], L[3]); meY -= 17; }
            else if (!mt || mOff) return;
            else if (kd === 'tag') { ly -= 17; tag(lx, ly, L[2], L[3]); }
            else if (kd === 'name') { ly -= 17; tag(lx, ly, (sd < 0 ? '< ' : '') + L[1] + (sd > 0 ? ' >' : ''), '#262b44', '#2ce8f5'); }
            else if (kd === 'mh') { ly -= 9; LBX.box.push([lx - 19, ly, 38, 7]); B(OUT, lx - 19, ly, 38, 7); B(L[1] >= 0.66 ? '#e43b44' : L[1] >= 0.33 ? '#feae34' : '#63c74d', lx - 18, ly + 1, Math.max(2, Math.round(36 * Math.max(0.08, L[1]))), 5); }
            else if (kd === 'hot') { ly -= 20; LBX.box.push([lx - 8, ly, 16, 18]); B(OUT, lx - 8, ly, 16, 18); B(Math.floor(T * 5) % 2 ? '#e43b44' : '#feae34', lx - 6, ly + 2, 12, 14); B('#ffffff', lx - 1, ly + 4, 3, 6); B('#ffffff', lx - 1, ly + 12, 3, 2); } }); }
        if (aimOn && A.ghost != null && !PRO) { var gp2 = proj(A.ghost + (view.GW || 44) / 2, GY + 14, 38); if (gp2 && view.ghostT) { hx.font = '8px "Press Start 2P", monospace'; hx.textAlign = 'center'; hx.textBaseline = 'bottom'; hx.fillStyle = '#181425'; hx.fillText(view.ghostT, Math.round(gp2[0]) + 1, Math.round(gp2[1]) - 1); hx.fillStyle = '#2ce8f5'; hx.fillText(view.ghostT, Math.round(gp2[0]), Math.round(gp2[1]) - 2); hx.textAlign = 'left'; hx.textBaseline = 'top'; } }
        if (aimOn && A.lb && !PRO) { var lp = proj(A.lb[0], A.lb[1], 22); if (lp) { var lr = cl(11 * F / lp[2], 6, 22), lx = Math.round(lp[0]), ly = Math.round(lp[1]); B(OUT, lx - lr - 1, ly - lr * .45 - 1, lr * 2 + 2, lr * .9 + 2); B(OUT, lx - lr * .45 - 1, ly - lr - 1, lr * .9 + 2, lr * 2 + 2); B('#e43b44', lx - lr, ly - lr * .36, lr * 2, lr * .72); B('#e43b44', lx - lr * .36, ly - lr, lr * .72, lr * 2); } }
        if (gkP && !g.empty) { var gh = g.gheat || 0, gp = proj(gkP[2] + gkP[4] / 2, gkP[3] + gkP[5] + 2, 0); if (gp) { var gw = cl(34 * F / gp[2], 14, 60) | 0, gx0 = Math.round(gp[0] - gw / 2), gy0 = Math.round(gp[1]) + 2; B(OUT, gx0 - 1, gy0 - 1, gw + 2, 6); B(gh >= 0.66 ? '#e43b44' : gh >= 0.33 ? '#feae34' : '#63c74d', gx0, gy0, Math.max(2, Math.round(gw * Math.max(0.08, gh))), 4); } }
        /* бросок в касание (навык «Приём»): пока окно открыто, над шкалой головы тает жёлтая полоска. Окно считает сама игра */
        lastOne = 0; if (view.oneK > 0.01 && phase === 'aim' && p.s === 'ready' && !view.blind && !PRO) { lastOne = view.oneK; var ob = Math.min((view.hudY || RH - 26) - 20, 372), ox = Math.round(RW / 2 - 35); B(OUT, ox - 1, ob - 10, 72, 8); B('#fee761', ox, ob - 9, Math.max(1, Math.round(70 * view.oneK)), 6);   /* над кнопками нижнего ряда, по центру */
          if (view.oneT && !(view.labels || []).some(function (L) { return L[0] === 'tag' && L[1] === 'me'; })) { hx.font = F8; hx.textAlign = 'center'; hx.textBaseline = 'top'; var ow = Math.round(hx.measureText(view.oneT).width) + 10; B(OUT, RW / 2 - ow / 2 - 1, ob - 27, ow + 2, 15); B('#fee761', RW / 2 - ow / 2, ob - 26, ow, 13); hx.fillStyle = OUT; hx.fillText(view.oneT, Math.round(RW / 2), ob - 23); hx.textAlign = 'left'; } }
        if (WK.on && view.wk) { var wu = WK.t, wx = Math.round(lerp(-92, 6, sm(wu / 0.16)) - 98 * sm((wu - 1.05) / 0.2)), wy = 172, wim = wu > 0.36 && wu < 0.8 ? view.wk[1] : view.wk[0]; if (view.lefty) wx = RW - 80 - wx;
          B(OUT, wx - 2, wy - 2, 84, 76); B('#3a4466', wx, wy, 80, 58); try { hx.drawImage(wim, wx, wy, 80, 58); } catch (x) {} B('#262b44', wx, wy + 58, 80, 14); hx.font = F8; hx.textAlign = 'center'; hx.textBaseline = 'top'; hx.fillStyle = '#fee761'; hx.fillText(view.wk[2], wx + 40, wy + 61); hx.textAlign = 'left'; }
        if (GF && GF.buzz && GF.t < 1.3) { var sa = 0.42 * Math.abs(Math.sin(GF.t * 7)) * cl((1.3 - GF.t) / 0.3, 0, 1); [[0, 0], [RW, 0]].forEach(function (q) { var sg = hx.createRadialGradient(q[0], q[1], 0, q[0], q[1], RW * 0.7); sg.addColorStop(0, 'rgba(228,59,68,' + sa.toFixed(3) + ')'); sg.addColorStop(1, 'rgba(228,59,68,0)'); hx.fillStyle = sg; hx.fillRect(0, 0, RW, RH * 0.6); }); }   // гол с сиреной: красный свет сирены в верхних углах
        if (view.goalT && view.cnHold > 0) { hx.font = '14px "Press Start 2P", monospace'; hx.textAlign = 'center'; hx.textBaseline = 'top'; var gty = Math.round(cl((DIVE.goalBot() || 150) + 12, 150, 250)); hx.fillStyle = OUT; hx.fillText(view.goalT[0], Math.round(RW / 2) + 2, gty + 2); hx.fillStyle = view.goalT[1] || '#fff'; hx.fillText(view.goalT[0], Math.round(RW / 2), gty); hx.textAlign = 'left'; }
        critDraw(B, OUT, hot); dedDraw(B, OUT, view); memDraw(view.mem, B, OUT);
        if (p.s === 'ready' && !view.blind && !bnOut) { var hh = g.heat || 0, hc = hh >= 0.66 ? '#e43b44' : hh >= 0.33 ? '#feae34' : '#63c74d', bx = Math.round(RW / 2 - 33), by = view.hudY || RH - 26, pulse = hh >= 0.66 && Math.floor(T * 6) % 2;
          var ga0 = hx.globalAlpha, soft = hh < 0.66 && g.clock >= 2.5 ? 0.5 : 1;
          hx.globalAlpha = ga0 * soft; B(OUT, bx - 2, by - 2, 70, 12); B('#262b44', bx, by, 66, 8); hx.globalAlpha = ga0; B(pulse ? '#ffffff' : hc, bx, by, Math.max(4, Math.round(66 * hh)), 8); hx.globalAlpha = ga0 * soft; B(OUT, bx + 21, by, 1, 8); B(OUT, bx + 44, by, 1, 8);
          B(OUT, bx - 2, by + 11, 70, 7); hx.globalAlpha = ga0; B(g.clock < 2.5 ? '#e43b44' : '#c0cbdc', bx - 1, by + 12, Math.max(0, Math.min(68, Math.round(68 * g.clock / view.CLOCK))), 5); }
        hx.globalAlpha = 1; }
      // выход на лёд: тёмный тоннель расходится от середины кадра, за ним арена
      if (phase === 'tun') { var tq = sm(TUN.t / (TUND * 0.84)), tk2 = tq * tq, ow2 = Math.round(lerp(RW * 0.13, RW * 0.98, tk2)), oh2 = Math.round(lerp(RH * 0.11, RH * 0.98, tk2)), tcx = Math.round(RW / 2), tcy = Math.round(RH * 0.46), TC = '#0b0a14'; hx.globalAlpha = 1;
        B(TC, 0, 0, RW, Math.max(0, tcy - oh2)); B(TC, 0, tcy + oh2, RW, Math.max(0, RH - tcy - oh2)); B(TC, 0, 0, Math.max(0, tcx - ow2), RH); B(TC, tcx + ow2, 0, Math.max(0, RW - tcx - ow2), RH);
        if (tcy + oh2 < RH) { hx.fillStyle = '#16142b'; hx.beginPath(); hx.moveTo(tcx - ow2, tcy + oh2); hx.lineTo(tcx + ow2, tcy + oh2); hx.lineTo(RW, RH); hx.lineTo(0, RH); hx.closePath(); hx.fill(); hx.fillStyle = '#211f3d'; hx.beginPath(); hx.moveTo(tcx - ow2 * 0.3, tcy + oh2); hx.lineTo(tcx + ow2 * 0.3, tcy + oh2); hx.lineTo(RW * 0.72, RH); hx.lineTo(RW * 0.28, RH); hx.closePath(); hx.fill(); }   // пол тоннеля и резиновая дорожка к проёму
        hx.strokeStyle = '#2b2a48'; hx.lineWidth = 2; hx.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { hx.moveTo(tcx + q[0] * ow2, tcy + q[1] * oh2); hx.lineTo(q[0] > 0 ? RW : 0, q[1] > 0 ? RH : 0); }); hx.stroke();
        [1, 1.5, 2.3].forEach(function (m, i) { var w = Math.round(ow2 * m), h = Math.round(oh2 * m), c = i ? '#1a1830' : '#2b2a48'; if (w > RW && h > RH) return; B(c, tcx - w - 3, tcy - h - 3, 2 * w + 6, 3); B(c, tcx - w - 3, tcy + h, 2 * w + 6, 3); B(c, tcx - w - 3, tcy - h - 3, 3, 2 * h + 6); B(c, tcx + w, tcy - h - 3, 3, 2 * h + 6); B(i ? '#4a4660' : '#fff3c4', tcx - Math.round(w * 0.3), tcy - h - 8 - i, Math.round(w * 0.6), 3); }); }
      var ms = performance.now() - t0; DIVE.st.n++; DIVE.st.ms += ms; if (ms > DIVE.st.worst) DIVE.st.worst = ms;
      return hx;
    };
    DIVE.stat = function () { var s = DIVE.st; return { ok: DIVE.ok, why: DIVE.why, frames: s.n, ms: s.n ? s.ms / s.n : 0, worst: s.worst, dives: s.dives, bakeMs: s.bakeMs, warmMs: s.warmMs || 0, lost: s.lost || 0, tris: s.tris, s: sCur, k: sm((sCur - 0.3) / 0.7), phase: phase, spr: SPR ? SPR.size : 0, peeks: s.peeks || 0 }; };
    DIVE.reset = function () { DIVE.st.n = 0; DIVE.st.ms = 0; DIVE.st.worst = 0; };
    DIVE.w2b = function () { return { zoom: zmS, gf: GF ? GF.t : -1, gfx: GF ? GF.x : 0, wink: WK.on ? WK.t : -1, winks: WK.n, tun: phase === 'tun' ? TUN.t : -1, tuns: TUN.n, wait: TUN.wait, yaw: heroYaw, gkLn: gkLn, th: camNow ? camNow.th : 0, cam: camNow ? [camNow.x, camNow.y, camNow.z] : null, peek: PKK, lift: dkLf, gk: gkQ, gb: DIVE.goalBot(), one: lastOne, buzz: !!(GF && GF.buzz), cover: lastCov }; };
    DIVE.w3 = function () { return { bench: phase === 'bench', bnOut: bnOut, rep: !!REP, mem: MEMS.a, memN: MEMS.n, memBox: MEMS.box, mark: markP, said: null }; };
    DIVE.pic = function (k, fr) { try { if (!BL || !BL[k]) return null; var p = blPix(k); if (!p) return null; var d = BL[k], cw = d.cellW || p.w, ch = Math.min(p.h, d.cellH || p.h), c = mkc(cw, ch), q = c.getContext('2d'), im = q.createImageData(cw, ch), x, y, j; fr = fr || 0; for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) { var s = (y * p.w + fr * cw + x) * 4, t = (y * cw + x) * 4; for (j = 0; j < 4; j++) im.data[t + j] = p.d[s + j]; } q.putImageData(im, 0, 0); return c; } catch (e) { return null; } };   // кадр карточки из листа модели (критик с блокнотом): для разбора после матча
    DIVE.goalBot = function () { if (!VP || sCur < 0.3) return null; var q = proj(160, 84 + 2, 0); return q ? q[1] : null; };   // где на экране низ ворот: под него встаёт крупная надпись события
    /* свой пас в виде сверху: без нырка. Готовый кадр игры (со всеми надписями) на мгновение чуть наезжает и поворачивается к партнёру: «взгляд». Холст игры не трогается, нажатия идут как шли */
    var PKB = null, PKK = 0;
    DIVE.glimpse = function (view, k, dir) {
      if (k <= 0.001 || !view) { if (PKK > 0) { PKK = 0; if (sCur <= 0 && !phase) hide(); } return false; }
      if (!glc) { try { if (!init()) return false; } catch (e) { DIVE.ok = false; DIVE.why = String(e && e.message || e); return false; } } if (!DIVE.ok || DIVE.lost || sCur > 0 || phase) { PKK = 0; return false; }
      place(view); if (!DIVE.ok) return false; var cv = view.cv, e = sm(k);
      if (!TX.peek) { TX.peek = tex(cv); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); } else retex(TX.peek, cv);
      if (!PKB) PKB = new Batch(true); PKB.quad([[-view.EX, 0, 0], [view.W + view.EX, 0, 0], [view.W + view.EX, view.H, 0], [-view.EX, view.H, 0]]); PKB.up();
      var cam = camOf(view.W / 2 + dir[0] * 6 * e, view.H / 2 + dir[1] * 6 * e, ZT / (1 + 0.06 * e), dir[0] * 0.011 * e, PI / 2, (view.H / 2) / ZT), m = mul(persp(cam.th, RW / RH, 50, 3000), viewM(cam)), U = P.tex.u;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, RW, RH); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0.094, 0.078, 0.145, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(P.tex.p); gl.uniformMatrix4fv(U.uVP, false, m); gl.uniformMatrix4fv(U.uM, false, ID4); gl.uniform1f(U.uPass, 0); gl.uniform1f(U.uBlend, 1); gl.uniform3f(U.uTint, 1, 1, 1); gl.uniform2f(U.uLF, 1, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.peek); gl.uniform1i(U.uTex, 0); bindBatch(PKB); gl.drawArrays(gl.TRIANGLES, 0, 6);
      glc.style.visibility = 'visible'; glc.style.opacity = '1'; hud.style.visibility = 'hidden'; if (PKK <= 0) DIVE.st.peeks = (DIVE.st.peeks || 0) + 1; PKK = k; return true; };
    DIVE.stop = function () { REP = null; bnOut = false; MEMS.a = 0; sCur = 0; phase = ''; wasWant = false; lastT = 0; hS = 0; bS = 0; flashT = 0; RIM = [0, 0, 0]; LBX = null; coreWas = null; sqS = 0; glS = 0; gkS = 1; sqHold = 0; zmS = 1; GF = null; WK.on = false; TUN.wait = 0; PKK = 0; dkLf = 0; netWas = 0; if (ICE) ICE.fill(0); CR.on = false; CR.ph = []; CR.fly = []; CR.wr = 0; CR.cool = 0; DD.t = 0; DD.hot = 0; markP = null; hide(); };   // матч ушёл с экрана
    DIVE.probe = function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } };
    DIVE.peek = function () { return { gl: gl, glc: glc, hud: hud, cam: camNow, RW: RW, RH: RH, VP: VP }; };
    DIVE.k = function () { return sm((sCur - 0.3) / 0.7); };
    DIVE.netPt = function () { return netP ? [netP[0] - lastEX, netP[1]] : null; };   // где на экране ворота (в координатах льда игры): туда смотрит «Зона»
    DIVE.rim = function () { return { l: RIM[0], r: RIM[1], b: RIM[2], t: RIMT.slice(), n: RIMN, far: RIMFAR, near: RIMNEAR, w: RIMBAND.length * RIMST }; };   // красная кромка опасности: яркость по краям (левый, правый, нижний), цель и сколько соперников рядом
    DIVE.lab = function () { return LBX; };   // метки партнёра и свои: где нарисованы, где надпись события, что сдвинуто и спрятано
    DIVE.head = function () { return { hot: sm((hS - 0.2) / 0.8), breath: bS, flash: flashT > 0 ? flashT : 0, hum: !!HUM, sq: sqS, gl: glS, gk: gkS, ch: chS, ice: iceN, fx: fxK }; };
    DIVE.w5 = function () { return { pal: palKey, hst: MESH.hst || 0, hbk: HB2 && HB2.t ? HB2.gk : null, ads: TX.ads ? ADN : 0, adk: ADK, hbYaw: HBYAW }; };   // волна 5: вещи и вывески
    DIVE.markPt = function () { return markP; };   // где на экране метка в воротах (в координатах льда игры): вокруг неё кольцо выдоха «Стоп, дышим»
    DIVE.crit = function () { return { on: CR.on, vis: CR.ph.length, fly: CR.fly.length, wr: CR.wr > 0 ? CR.wr : 0, man: CR.man, texts: CR.ph.map(function (q) { return q.lines.join(' '); }), box: CR.ph.map(function (q) { return [q.x, q.y, q.w, q.h]; }) }; };
    DIVE.bl = function () { return { has: !!BL, model: stModel, late: Object.keys(BLLATE), bad: Object.keys(BLB), err: DIVE.blErr || '', mood: MOOD.slice(), fans: FANN, hands: HANDS, critic: !!TX.critic, pix: Object.keys(PIXC), arx: ARX.slice() }; };   // модели из Blender: что стоит в сцене сейчас
    DIVE.ded = function () { return { t: DD.t > 0 ? DD.t : 0, txt: DD.txt, who: DD.who, n: DD.n, voice: DD.voice, hot: DD.hot }; };
    DIVE.snd = function () { return { beats: SND.beats, lp: SND.lp, hum: SND.hum, low: SND.low, br: SND.br, vib: SND.vib, humG: HUM ? HUM.g.gain.value : 0, lowG: HUM ? HUM.g2.gain.value : 0, brG: BRN ? BRN.g.gain.value : 0 }; };
    return DIVE;
  })();

  /* ---------- Часть 2: связка с рисованием матча ---------- */
  var DVREC = null, DVA = null, DVBASE = null, DVCAP = '', DVDEEP = false, DVGL = null, DVERR = '', DVDBG = { finish: false }, DVL = [];
  function dvGlOk() { if (DVGL == null) DVGL = !!DV3.probe(); return DVGL; }   // есть ли WebGL: проверяется один раз, при первой надобности
  function dvOn() { return S.dive !== false && !DVERR && !SIM && dvGlOk(); }
  DV3.opt.sound = function () { return !!S.sound; }; DV3.opt.ac = function () { return ac(); };
  /* ---------- волна 1 «Голова от первого лица» (25 декабря 2026): всё здесь только картинка, звук и подсказки, исход матча не меняется ---------- */
  // общий выход звука игры: через него на выдохе глохнет всё сразу (гул, музыка, сигналы). Если устройство не даёт так сделать, звук идёт как раньше
  var DVMA;
  function dvMaster(a) { try { var real = a.destination, g0 = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = 0.0001; g0.connect(f); f.connect(real); Object.defineProperty(a, 'destination', { configurable: true, get: function () { return g0; } }); if (a.destination !== g0) throw new Error('x'); DVMA = { ac: a, real: real, f: f, g: g0 }; } catch (e) { DVMA = null; } }
  DV3.opt.master = function () { return DVMA && DVMA.ac === audio ? DVMA : null; };
  DV3.opt.vib = function (ms) { buzz(ms); };   // вибрация: через общий выключатель игры (звук и строка «Вибрация» в настройках); где вибрации нет, ничего не происходит
  DV3.opt.dedMp3 = '/*DEDMP3*/'; if (DV3.opt.dedMp3.charAt(1) === '*') DV3.opt.dedMp3 = '';   // файла записи нет: реплика идёт только текстом
  function dvFxK() { var v = S.dvFx == null ? 1 : +S.dvFx; return v === 0 ? 0.55 : v === 2 ? 1.35 : 1; }
  // внутренний критик: обрывки мыслей (тон из серии «В твоём шлеме двое: критик и игрок»)
  var DVCRIT = ['НЕ ОШИБИСЬ!', 'ТРЕНЕР СМОТРИТ!', 'А ВДРУГ МИМО?', 'ВСЕ СМОТРЯТ!', 'СКОРЕЙ, СКОРЕЙ!', 'ТОЛЬКО НЕ В ШТАНГУ!', 'СЕЙЧАС ОТБЕРУТ!', 'ЧТО СКАЖУТ РЕБЯТА?', 'А ЕСЛИ НЕ ЗАБЬЁШЬ?', 'СЧЁТ ВИДЕЛ?'], DVCRT = null, DVCRL = '';
  function dvWords() { var k = S.lang || 'ru'; if (DVCRL !== k || !DVCRT) { DVCRL = k; DVCRT = DVCRIT.map(function (t) { return tr(t); }); } return DVCRT; }
  // голос со скамейки. Вторая реплика Деда записана голосом (audio-draft/voice/ru/ded/ded_led_conceded_01.mp3), остальные идут только текстом. Шеф говорит на «вы»
  var DVDED = { 'ДЕД': [['Выдохни.', 0], ['Голову остуди!', 1], ['Дыши. Потом бей.', 0], ['Не спеши. Выдох.', 0], ['Палец держи. Дыши.', 0]], 'ШЕФ': [['Выдохните.', 0], ['Остудите голову.', 0], ['Дышите. Потом бросайте.', 0], ['Не спешите. Выдох.', 0], ['Держите палец. Дышите.', 0]] }, DVDC = null, DVDK = '';
  function dvDed(g) { var who = typeof uiCoachName === 'function' ? uiCoachName() : 'ДЕД', L = DVDED[who] || (who === 'БАТЯ' ? DVDED['ДЕД'] : null), k = who + '|' + (S.lang || 'ru'); if (!L) return null;
    if (DVDK !== k || !DVDC) { DVDK = k; DVDC = { who: tr(who), ru: who === 'ДЕД' && S.lang !== 'en', lines: L.map(function (q) { return [tr(q[0]), q[1]]; }) }; }
    DVDC.ok = !M.noHints && !M.blind && !g.so && !g.night && !alone() && !(g.bark && g.bark.t > 0) && !g.calm && !g.inner && !g.dedSc && !(typeof uiTrain === 'function' && uiTrain()); return DVDC; }
  // «Стоп, дышим» застал в нырке: выдох проходит внутри нырка. Правила те же (calmStart, calmUpd, calmEnd не тронуты): меняется только то, что нарисовано
  var DVCSEEN = null, DVCALM = null;
  /* ---------- волна 2Б «Моменты» (25 декабря 2026): всё здесь только картинка. Из матча связка только читает; исход, время и случайные числа игры не меняются ---------- */
  var DVLASTREC = [], DVPK = [], DVP8 = null, DVCNS = null, DVCNH = 0, DVTUNG = null, DVTAPN = 0, DVMY = null, DVMSG = '', DVPEEK = { k: 0, dir: [0, 0], t: 0, hold: 0, was: false }, DVCAMP = null, DVD8 = [], DVGKC = {}, DVGKD = 's', DVWK = null;
  if (typeof window !== 'undefined' && window.addEventListener) ['pointerdown', 'touchstart', 'keydown'].forEach(function (n) { window.addEventListener(n, function () { DVTAPN++; }, { capture: true, passive: true }); });   // любое касание пропускает выход на лёд. Нажатие идёт в игру как шло
  // гол от первого лица: вставка празднования ждёт 0,75 с, пока камера в голове героя показывает шайбу в сетке. Часы вставки (g.cn.t), пропуск касанием и время матча те же: меняется только то, что нарисовано
  function dvCnHold(g) { return !!g.cn && g.cn === DVCNS && DVCNH > 0 && g.cn.t < DVCNH; }
  function dvFlashK(g) { return dvCnHold(g) ? Math.max(0, 1 - g.cn.t / 0.3) : 1; }
  function dvCnT(g) { var c = g.cn; return c === DVCNS && DVCNH > 0 ? Math.max(0, (c.t - DVCNH) * c.D / (c.D - DVCNH)) : c.t; }   // празднование проигрывается целиком за оставшееся время вставки
  // крупная надпись события («ТРИБУНЫ ГУДЯТ», «БУЛЛИТ 1») от первого лица закрывала ворота: в нырке она встаёт под ворота и получает полупрозрачную подложку
  function dvMsgDy(g) { var gb = DV3.goalBot(), t = gb == null ? U3DY : Math.max(U3DY, Math.min(100, Math.round(gb + 14 - 150))); if (DVMSG !== g.msg || DVMY == null) { DVMSG = g.msg; DVMY = t; } else DVMY += (t - DVMY) * 0.15; return Math.round(DVMY); }
  // где на экране надпись события (подложка и строка под ней), пока камера в голове героя: метки партнёра обходят это место. Высоты те же, что игра бронирует под надпись в виде сверху (20, со строкой 78, со значком 100)
  function dvMsgBox(g) { if (!(g.msgT > 0) || g.pause > 0 || g.dk || g.cn || !g.msg) return null; var gb = DV3.goalBot(), t = gb == null ? U3DY : Math.max(U3DY, Math.min(100, Math.round(gb + 14 - 150))), c = DVMSG === g.msg && DVMY != null ? DVMY : t; return [145 + Math.round(Math.min(c, t)), 145 + Math.round(Math.max(c, t)) + (g.sub ? (g.subK ? 100 : 78) : 23)]; }
  /* красная кромка опасности: кто может отобрать шайбу и с какого расстояния. Числа те же, что в правилах игры (danger: защитник, середина фигурки, навык «Баланс» 30, 28, 26, 24; преследователь 24, 22, 20, 18).
     Когда игра сама не отбирает (шайба не у героя, защита после приёма, урок первого матча, финт), кромки нет. Проверка divecheck.js сверяет эти числа с текстом правил в сборке */
  function dvThreat(g) { if (g.puck.s !== 'ready' || g.grace > 0 || g.dkI || (g.lesson < 2 && g.seg === 0)) return null; var o = [], rd = skv('bal', [30, 28, 26, 24]), rc = skv('bal', [24, 22, 20, 18]); (g.defs || []).forEach(function (d) { o.push([d.x + 25, d.y + 15, rd]); }); if (g.ch) o.push([g.ch.x, g.ch.y, rc]); return o; }
  function dvMsgPlate(g) { var w = cx.measureText(g.msg).width; cx.fillStyle = 'rgba(24,20,37,.62)'; cx.fillRect(Math.round(W / 2 - w / 2 - 6), 145, Math.round(w + 12), 23); }
  // свой пас в виде сверху: готовый кадр на мгновение чуть наезжает и поворачивается к партнёру
  function dvPeek(g) { var now = performance.now(), dt = DVPEEK.t ? Math.min(0.1, (now - DVPEEK.t) / 1000) : 0, ps = g && g.play && g.play.pass, on = !!ps && ps.ph === 'to' && !!g.mate && dvOn() && !DVERR && !DVDEEP && DV3.stat().s <= 0; DVPEEK.t = now;
    if (on) { var s = stick(), mt = typeof mateStick === 'function' ? mateStick() : [g.mate.x + 20, g.mate.y + 20], dx = mt[0] - s[0], dy = mt[1] - s[1], L = Math.hypot(dx, dy) || 1; DVPEEK.dir = [dx / L, dy / L]; DVPEEK.hold = 0.14; } else if (DVPEEK.hold > 0) DVPEEK.hold -= dt;
    DVPEEK.k = Math.max(0, Math.min(1, DVPEEK.k + (on || DVPEEK.hold > 0 ? dt / 0.12 : -dt / 0.26))); if (!(DVPEEK.k > 0) && !DVPEEK.was) return;
    try { DVPEEK.was = DV3.glimpse(DVPEEK.k > 0 ? { cv: cv, EX: EX, W: W, H: H } : null, DVPEEK.k, DVPEEK.dir); } catch (e) { DVPEEK.was = false; DVPEEK.k = 0; } }
  // Принц: на льду, когда соперник «Звезда Столицы» (он её капитан) или «Докеры» в первом сезоне (он там играет). Портрет из игры, один глаз закрыт
  function dvWink(g) { if (g.so || g.night || !M || !M.team) return null; var tm = String(M.team); if (!(tm === 'Звезда Столицы' || (tm === 'Докеры' && M.id <= 20))) return null;
    if (!DVWK) { var im = img('fc_prince_smirk_c.png'); if (!im || !im.complete || !im.naturalWidth) return null; try { var c = document.createElement('canvas'), q; c.width = im.naturalWidth; c.height = im.naturalHeight; q = c.getContext('2d'); q.drawImage(im, 0, 0); q.fillStyle = '#e8b796'; q.fillRect(22, 13, 5, 2); q.fillStyle = '#181425'; q.fillRect(22, 14, 5, 1); DVWK = [im, c]; } catch (e) { return null; } }
    return [DVWK[0], DVWK[1], tr('ПРИНЦ')]; }
  // характер вратаря: тип вратаря матча и его повадки игра знает сама
  function dvGkT(g) { var r = String((M && M.rival) || ''), mg = g.mg || {}; if (g.empty) return ''; return mg.mirror ? 'mirror' : mg.clock ? 'clock' : r.indexOf('Горяч') >= 0 ? 'hot' : r.indexOf('Стена') >= 0 ? 'wall' : r.indexOf('Провокатор') >= 0 ? 'agit' : r.indexOf('Новичок') >= 0 ? 'rook' : ''; }
  /* игроки в нырке: у лент игры восемь сторон (ice_<кто>_<движение>_<сторона>). Сверху сторона значит «куда едет». От первого лица к ней добавляется поворот на угол, под которым камера видит игрока:
     кто едет на камеру, виден лицом, кто уходит, спиной. Берётся только та лента, которая есть в игре и той же длины; нет ленты: остаётся прежний кадр */
  function dvTurn(rec, cp) { var j = 0; rec.forEach(function (r) { var q8 = r[11]; if (!q8 || r[0] !== 'sk') return; var idx = j++, m = /^(.*)_(e|ne|n|nw|w|sw|s|se)$/.exec(q8[0]), q = P8[q8[0]]; if (!m || !q) return;
      var d = P8D.indexOf(m[2]), b = Math.atan2(r[2] + q[1] - cp[0], cp[1] - (r[3] + 61)), o = DVD8[idx]; if (o == null || Math.abs(b - o * Math.PI / 4) > Math.PI / 6) o = DVD8[idx] = Math.round(b / (Math.PI / 4)); if (!o) return;
      var n2 = m[1] + '_' + P8D[((d + o) % 8 + 8) % 8], q2 = P8[n2]; if (!q2 || !p8Has(n2) || q2[0] !== q[0]) return; var st = p8Strip(n2, q8[2]); if (!st) return; r[1] = st; r[2] += q[1] - q2[1]; r[12] = n2; }); }
  function dvCalmIn(g) { return !!g.calm && g.calm === DVCALM && !!DVBASE; }
  function dvCalmDraw(g) {
    var C = g.calm, F = '8px "Press Start 2P", monospace', mp = DV3.markPt() || dvNet() || [W / 2, 170, 10], done = C.out > 0, k = done ? 1 : Math.max(0, Math.min(1, C.hold)), mx = Math.round(Math.max(40, Math.min(W - 40, mp[0]))), my = Math.round(Math.max(96, Math.min(250, mp[1]))), RR = 34;
    function plate(L, y) { var w = 0, h = 8, i; L.forEach(function (q) { cx.font = q[2] ? '10px "Press Start 2P", monospace' : F; q[3] = tr(q[0]); w = Math.max(w, cx.measureText(q[3]).width); h += q[2] ? 16 : 13; }); w = Math.min(W - 8 + 2 * EX, w + 18);
      cx.fillStyle = 'rgba(24,20,37,.84)'; cx.fillRect(Math.round(W / 2 - w / 2), y, Math.round(w), h); var yy = y + 6; L.forEach(function (q) { cx.font = q[2] ? '10px "Press Start 2P", monospace' : F; cx.fillStyle = q[1]; cx.fillText(q[3], W / 2, yy, W - 14 + 2 * EX); yy += q[2] ? 16 : 13; }); return y + h; }
    cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.globalAlpha = Math.min(1, 0.25 + C.t * 3);
    var top = [[coachNm().toUpperCase() + ': СТОП', '#fee761', 1]]; if (C.mode === 'red') { top.push(['ГОЛОВА КРАСНАЯ.', '#ff8a90']); if (!C.again) top.push(['С ТАКОЙ ГОЛОВОЙ ПРИЦЕЛ ГУЛЯЕТ.', '#c0cbdc']); } else { top.push(['ДВА ПОРАЖЕНИЯ ПОДРЯД,', '#c0cbdc']); top.push(['И ОБА С ГОРЯЧЕЙ ГОЛОВОЙ.', '#ff8a90']); top.push(['СНАЧАЛА ДЫШИМ, ПОТОМ ИГРАЕМ.', '#c0cbdc']); }
    var th = 8 + 16 + (top.length - 1) * 13, ty = Math.max(6, Math.min(40, my - RR - 10 - th)); plate(top, ty);
    // кольцо вокруг метки в воротах: полный круг это один длинный выдох
    cx.strokeStyle = 'rgba(24,20,37,.85)'; cx.lineWidth = 8; cx.beginPath(); cx.arc(mx, my, RR, 0, 6.3); cx.stroke(); cx.strokeStyle = '#3a4466'; cx.lineWidth = 4; cx.beginPath(); cx.arc(mx, my, RR, 0, 6.3); cx.stroke();
    cx.strokeStyle = done ? '#63c74d' : '#2ce8f5'; cx.lineWidth = 4; cx.beginPath(); cx.arc(mx, my, RR, -Math.PI / 2, -Math.PI / 2 + 6.283 * k); cx.stroke();
    var by = Math.max(my + RR + 12, 214), low = [];
    if (done) { low.push(['ГОЛОВА ОСТЫЛА', '#63c74d', 1]); if (!C.again) { low.push(['В МАТЧЕ ТАК ЖЕ: ДЕРЖИ ПАЛЕЦ,', '#c0cbdc']); low.push(['ПОКА ФОКУС НЕ СТАНЕТ ПОЛНЫМ.', '#c0cbdc']); low.push(['ИЛИ ЖМИ КНОПКУ «ХАРАКТЕР».', '#c0cbdc']); } }
    else if (C.t >= 1.2) { if (C.again) low.push(['ПРИЖМИ ПАЛЕЦ: ОДИН ДЛИННЫЙ ВЫДОХ', '#8be9fd']); else { low.push(['ПРИЖМИ ПАЛЕЦ И ДЕРЖИ.', '#8be9fd']); low.push([C.need > 1 ? 'ТРИ ДЛИННЫХ ВЫДОХА ВМЕСТЕ СО МНОЙ' : 'ОДИН ДЛИННЫЙ ВЫДОХ ВМЕСТЕ СО МНОЙ', '#8be9fd']); }
      low.push([C.need > 1 ? 'ВЫДОХ ' + Math.min(C.need, C.n + 1) + ' ИЗ ' + C.need : (C.down ? 'ВЫДЫХАЙ МЕДЛЕННО' : 'ПАЛЕЦ НА ЭКРАН'), C.fl > 0 ? '#63c74d' : '#ffffff']); }
    if (low.length) plate(low, by);
    cx.restore();
  }
  // строка в настройках
  function dvSetBtn() { if (!dvGlOk()) return '<button class="opt" type="button" disabled><b>НЫРОК КАМЕРЫ: НЕДОСТУПЕН. На этом устройстве матч идёт в виде сверху</b></button>' + dvVibBtn();
    var fxv = S.dvFx == null ? 1 : +S.dvFx, h = '<button class="opt" type="button" data-act="tgl" data-k="dive"><b>' + (S.dive !== false ? 'НЫРОК КАМЕРЫ: ВКЛЮЧЁН. Когда целишься, камера уходит в голову игрока' : 'НЫРОК КАМЕРЫ: ВЫКЛЮЧЕН. Матч всегда в виде сверху') + '</b></button>';
    if (S.dive !== false) h += '<button class="opt" type="button" data-act="tgl" data-k="dvfx"><b>' + (fxv === 0 ? 'НЫРОК, СИЛА ЭФФЕКТОВ: СЛАБО. Красные края, дрожь и стук сердца едва заметны' : fxv === 2 ? 'НЫРОК, СИЛА ЭФФЕКТОВ: СИЛЬНО. Голова кипит: красные края и дрожь заметнее' : 'НЫРОК, СИЛА ЭФФЕКТОВ: СРЕДНЕ. Красные края, дрожь рук, стук сердца') + '</b></button>' +
      '<button class="opt" type="button" data-act="tgl" data-k="dvfull"><b>' + (S.dvFull ? 'НЫРОК ТОЛЬКО НА ПОЛНОМ ФОКУСЕ: ВКЛЮЧЕНО. Камера уходит в голову, когда фокус полный' : 'НЫРОК ТОЛЬКО НА ПОЛНОМ ФОКУСЕ: ВЫКЛЮЧЕНО. Камера уходит в голову, как только начал целиться') + '</b></button>';
    if (S.dive !== false && DVBL && DVBL.hands) h += '<button class="opt" type="button" data-act="tgl" data-k="dvhands"><b>' + (+S.dvHands === 1 ? 'РУКИ: Б. Угловатые краги, клюшка в левом хвате' : 'РУКИ: А. Гладкие руки с обводкой') + '</b></button>';   // проба на выбор владельца (волна 2А)
    if (S.dive !== false) h += '<button class="opt" type="button" data-act="tgl" data-k="dvcalm"><b>' + (S.dvCalm !== false ? 'СТОП, ДЫШИМ В НЫРКЕ: ВКЛЮЧЕНО. Выдох идёт от первого лица' : 'СТОП, ДЫШИМ В НЫРКЕ: ВЫКЛЮЧЕНО. Выдох идёт на тёмном экране') + '</b></button>' +
      '<button class="opt" type="button" data-act="tgl" data-k="dvintro"><b>' + (S.dvIntro !== false ? 'ВЫХОД НА ЛЁД: ВКЛЮЧЁН. Матч начинается с выхода из тоннеля, касание пропускает' : 'ВЫХОД НА ЛЁД: ВЫКЛЮЧЕН. Матч начинается сразу') + '</b></button>' +
      '<button class="opt" type="button" data-act="tgl" data-k="dvBench"><b>' + (S.dvBench !== false ? 'СКАМЕЙКА ОТ ПЕРВОГО ЛИЦА: ВКЛЮЧЕНА. Между периодами ты сидишь на лавке рядом с тренером' : 'СКАМЕЙКА ОТ ПЕРВОГО ЛИЦА: ВЫКЛЮЧЕНА. Между периодами обычная карточка') + '</b></button>' +
      '<button class="opt" type="button" data-act="tgl" data-k="dvMem"><b>' + (S.dvMem !== false ? 'ВСПЫШКИ ПАМЯТИ: ВКЛЮЧЕНЫ. В трудный момент на миг всплывает кадр из прошлого' : 'ВСПЫШКИ ПАМЯТИ: ВЫКЛЮЧЕНЫ. Кадры из прошлого в нырке не всплывают') + '</b></button>' +
      '<button class="opt" type="button" data-act="tgl" data-k="dvdeke"><b>' + (S.dvDeke === true ? 'ФИНТ ОТ ПЕРВОГО ЛИЦА, ПРОБА: ВКЛЮЧЁН. Лакросс показан из головы игрока' : 'ФИНТ ОТ ПЕРВОГО ЛИЦА, ПРОБА: ВЫКЛЮЧЕН. Финт показан сверху, как раньше') + '</b></button>' +
      '<button class="opt" type="button" data-act="tgl" data-k="dvpro"><b>' + (S.dvPro ? 'РЕЖИМ МАСТЕРА: ВКЛЮЧЁН. В нырке нет луча прицела, подсказок и подписей' : 'РЕЖИМ МАСТЕРА: ВЫКЛЮЧЕН. В нырке есть луч прицела, подсказки и подписи') + '</b></button>';   // волна 4Б
    return h + dvVibBtn(); }
  function dvVibBtn() { var can = false; try { can = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; } catch (e) {} if (!can) return '';
    return '<button class="opt" type="button" data-act="tgl" data-k="vib"><b>' + (S.vib !== false ? 'ВИБРАЦИЯ: ВКЛЮЧЕНА. Стук сердца, штанга, гол. Работает вместе со звуком' : 'ВИБРАЦИЯ: ВЫКЛЮЧЕНА') + '</b></button>'; }
  // какие кадры игроков игра нарисовала в этом кадре: их же ставит 3D-слой
  var dvSk0 = skater; skater = function (im, x, y) { if (!DVREC) return dvSk0.apply(this, arguments); DVCAP = G && Math.abs(x - (G.px - 25)) < 0.5 && Math.abs(y - (G.py - 27)) < 14 ? 'me' : 'sk'; try { return dvSk0.apply(this, arguments); } finally { DVCAP = ''; } };
  function dvHook(c) { var d0 = c.drawImage; c.drawImage = function (f, a1, a2, a3, a4, a5, a6, a7, a8) { if (DVCAP && DVREC && f) { var n = arguments.length; if (n === 9) { DVREC.push([DVCAP, f, a5, a6, a7, a8, c.globalAlpha, a1, a2, a3, a4, DVP8]); DVP8 = null; } else if (n === 5) DVREC.push([DVCAP, f, a1, a2, a3, a4, c.globalAlpha]); else if (n === 3) DVREC.push([DVCAP, f, a1, a2, f.width, f.height, c.globalAlpha]); } return d0.apply(c, arguments); }; DV3.stop(); DVDEEP = false; }
  // лёд целиком и трибуны: рисует сама игра, только в запасной холст
  // Запасные холсты рисует сама игра. Чтобы это не меняло матч, на время рисования случайные числа берутся из своего счётчика, а сглаженное настроение трибун возвращается на место
  var dvSeed = 7;
  function dvRnd() { dvSeed = (dvSeed * 1103515245 + 12345) & 0x7fffffff; return dvSeed / 0x80000000; }
  function dvPure(fn) { var r0 = Math.random, cw0 = G.cwS; Math.random = dvRnd; try { fn(); } finally { Math.random = r0; G.cwS = cw0; } }
  function dvGround(c2, y0) { var cx0 = cx; cx = c2; try { dvPure(function () { cx.setTransform(1, 0, 0, 1, EX, -y0); cx.textBaseline = 'top'; cx.imageSmoothingEnabled = false; R('#181425', -EX, y0, W + 2 * EX, c2.canvas.height); artRink(G); if (typeof spIce === 'function') spIce(G); bench(G); if (G.u4D && typeof u4OwnNet === 'function') u4OwnNet(G); cx.fillStyle = '#dfe9f5'; cx.fillRect(104, 40, 112, 38); }); } finally { cx = cx0; } DVW3.gc = c2.canvas; }
  var DVCRW = false;   // идёт рисование трибун для нырка: шум чужих трибун красит их слабее, чем в виде сверху
  function dvCrowd(c2) { var cx0 = cx; cx = c2; DVCRW = true; try { dvPure(function () { cx.setTransform(1, 0, 0, 1, EX, 62); cx.textBaseline = 'top'; cx.imageSmoothingEnabled = false; cx.globalAlpha = 1; crowd(G); }); } finally { cx = cx0; DVCRW = false; } }
  // лёд и игроки нарисованы, дальше игра рисует надписи и кнопки: здесь решается, ныряет ли камера, и надписи уходят на слой поверх 3D
  function dvArena(g) { return typeof pl2Arena === 'function' ? pl2Arena(g) : ''; }   // какая арена в этом матче: тот же выбор, что у вида сверху
  function dvNet() { return DV3.netPt(); }
  /* вратарь: игра вырезает кадр вратаря (кроме стойки) с девятой строки, и у высоких кадров пропадал верх шлема. Вблизи это видно, поэтому нырок берёт кадр целиком */
  /* волна 2Б: у вратаря три стороны (лицом, чуть влево, чуть вправо), игра выбирает её по тому, где шайба относительно вратаря. От первого лица сторона берётся относительно камеры: шайба у героя, значит вратарь смотрит в камеру */
  function dvGk(f, rel) { try { if (f.dvKey === undefined) { f.dvKey = null; if (typeof P8GK === 'object' && f.width === 62 && f.height === 52) for (var q in P8GK) if (P8GK[q] === f) { f.dvKey = q; break; } } if (!f.dvKey) return null;
      var key = f.dvKey, i = key.lastIndexOf(':'), n = key.slice(0, i), k = +key.slice(i + 1), n0 = n, c, im;
      if (rel != null) { if (rel < -64) DVGKD = 'sw'; else if (rel > 64) DVGKD = 'se'; else if (Math.abs(rel) < 46) DVGKD = 's'; var m = /^(.*)_(s|sw|se)$/.exec(n); if (m && m[2] !== DVGKD && AS[m[1] + '_' + DVGKD + '.png']) n = m[1] + '_' + DVGKD; }
      for (;;) { c = DVGKC[n + ':' + k]; if (c) return c; im = img(n + '.png'); if (im && im.complete && im.naturalWidth >= k * 64 + 63) { c = document.createElement('canvas'); c.width = 62; c.height = 61; c.getContext('2d').drawImage(im, k * 64 + 1, 0, 62, 61, 0, 0, 62, 61); DVGKC[n + ':' + k] = c; return c; } if (n === n0) return null; n = n0; }
    } catch (e) { return null; } }
  function dvSplit(g, cam) {
    var rec = DVREC, A = DVA, pkr = DVPK, p = g.puck; DVREC = null; DVPK = [];
    if (!rec) { DVDEEP = false; return; }
    dvW3Stat(g);   // волна 3: счёт выдохов и бросков для экрана после матча (матч эти числа не читает)
    var cp = DVDEEP ? DVCAMP : null, st0 = stick();
    /* рябь дальних трибун (волна 2Б): игра ставит кадр героя в целые точки, и шайба на крюке шла рывками по одной точке. Камера стояла на этой шайбе и дёргалась на полточки туда-обратно, дальние ряды мигали.
       Камере отдаётся та же точка с дробной частью места героя: движение ровное. Расчёт игры и вид сверху те же */
    var sv0 = typeof P8H !== 'undefined' && P8H && P8H.hook && typeof P8DRAW !== 'undefined' && P8DRAW ? [st0[0] + g.px - Math.round(g.px), st0[1] + g.py - Math.round(g.py)] : st0;
    rec.forEach(function (r) { var c = r[0] === 'gk' && r[7] == null && r[1] && dvGk(r[1], cp ? (p.s === 'fly' ? p.x : p.s === 'ready' ? g.px + 20 : g.mate ? g.mate.x : 160) - cp[0] : null); if (c) { r[1] = c; r[3] -= r[5] * 9 / 52; r[5] *= 61 / 52; } });
    if (cp && typeof P8 === 'object' && typeof p8Has === 'function') { try { dvTurn(rec, cp); } catch (e) {} } else DVD8 = [];
    var art = typeof artRinkOn === 'function' && artRinkOn(g), nite = !art && dvNightOk(g), base = !(art || nite) || g.pause > 0 || !!g.fight || !!g.la || !!g.dk;   /* волна 4А: ночной каток за гаражами тоже ныряет, вокруг него двор из Blender */
    // гол: вставка празднования началась, пока камера внизу: первые 0,75 с она ждёт
    if (g.cn) { if (g.cn !== DVCNS) { DVCNS = g.cn; var ph0 = DV3.stat().phase; DVCNH = !base && DVDEEP && S.dvGoal !== false && (ph0 === 'fly' || ph0 === 'hold') ? 0.75 : 0; } } else { DVCNS = null; DVCNH = 0; }
    var cnH = !base && dvCnHold(g);
    // финт от первого лица (проба, по умолчанию выключена): только лакросс, самый частый финт
    var dq = g.dkI, dkv = null; if (dq && S.dvDeke === true && dq.k === 'lac' && !base && !g.cn) { var dsh = Math.max(0, (dq.t - dq.mv) / (dq.D - dq.mv)); dkv = { lift: dq.t / dq.mv > 0.6, shot: dsh >= 0.3 && !dq.sv ? Math.min(1, (dsh - 0.3) / 0.5) : -1, tx: dq.mir ? NET_R - 9 : NET_L + 9, ty: GOAL_Y - 4 }; }
    var hard = base || (!!g.dkI && !dkv) || (!!g.cn && !cnH), ok = !hard && !g.cele, bnc = art ? dvBenchCam(g) : null;   /* волна 3: скамейка между периодами от первого лица */
    var want = ok && !!A && A.armed && !!PR && PR.id !== -1 && g.puck.s === 'ready' && (!S.dvFull || !!g.wasFull), hc = null, hudY = H - 26, i;   /* настройка «нырок только на полном фокусе»: до полного фокуса прицел идёт в виде сверху */
    if (A && PR) A.gk = g.empty ? null : [g.gx + GW / 2, saveHalf(A.top, stick()[1], false)];   // где вратарь достаёт шайбу: те же числа, по которым игра ставит крестик на метке
    /* «Стоп, дышим» (волна 2Б): на любой выдох по красной голове и по двум поражениям камера уходит в голову героя, из нырка или из вида сверху. Выдох после возврата на вкладку остаётся на тёмном экране.
       Настройка «СТОП, ДЫШИМ В НЫРКЕ» выключает это: тогда выдох всегда на тёмном экране */
    if (g.calm) { if (g.calm !== DVCSEEN) { DVCSEEN = g.calm; DVCALM = g.calm.mode !== 'back' && S.dvCalm !== false && !hard ? g.calm : null; } } else DVCSEEN = DVCALM = null;
    // шайба в пасе: те места, где её только что нарисовала игра (своя шайба на крюке и шайба в полёте у слоя свои)
    var pks = p.s === 'fly' ? [] : pkr.filter(function (q) { return !(p.s === 'ready' && Math.hypot(q[0] - st0[0], q[1] - st0[1]) < 16); });
    // бросок в касание: шайба идёт к герою, правый палец уже стоит. Камера ныряет до приёма, как только пас пошёл. Окно броска в касание считает игра (навык «Приём» его растягивает): слой показывает, сколько от него осталось
    var ps = g.play && g.play.pass, inc = p.s === 'in' && p.t > 0 && p.t < 0.62 && !!M.oneT && !g.so && !!g.mate ? 0.62 - p.t : ps && ps.ph === 'back' && !ps.rim ? ps.t0 - ps.t + 0.1 : -1;
    var prArm = !!PR && PR.id !== -1 && (performance.now() - PR.t0 > 200 || Math.hypot(PR.x - PR.ox, PR.y - PR.oy) >= 10), early = ok && !want && inc >= 0 && prArm && !S.dvFull, etx = 160;
    if (early) { var eax = PR.x - PR.ox, eax2 = Math.abs(eax) < 4 ? 0 : eax - (eax > 0 ? 4 : -4); etx = Math.max(NET_L - 16, Math.min(NET_R + 16, 160 + eax2 * (typeof AIMK === 'number' ? AIMK : 1.15))); }
    var oneW = M.oneT ? skv('recv', [0.6, 0.75, 0.9, 1.05]) + 0.15 * IT('tape') : 0, oneP = g.play && g.play.one ? 0.9 + 0.15 * SK('recv') : 0, oneK = p.s === 'ready' && g.pause <= 0 ? Math.max(0, oneW > 0 ? 1 - g.recvAge / oneW : 0, oneP > 0 ? 1 - g.recvAge / oneP : 0) : 0;
    // выход на лёд: один раз за матч, в самом начале
    var tun = ok && S.dvIntro !== false && DVTUNG !== g && g.seg === 0 && (g.T || 0) < 0.6 && !g.calm && !g.so && !g.night && !(typeof uiTrain === 'function' && uiTrain()); if (DVTUNG !== g && (g.seg > 0 || (g.T || 0) >= 0.6)) DVTUNG = g;
    // выход 2 в 0: кого закрыл вратарь (сверху это пунктир от вратаря и кольца вокруг игроков)
    var cover = g.play && g.play.k === '20' && g.play.gk && p.s === 'ready' && !g.play.pass && g.pause <= 0 && g.mate ? { me: g.play.gk === 'me', mate: [g.mate.x, g.mate.y], gx: g.gx + GW / 2 } : null;
    var cIn = g.calm && g.calm === DVCALM ? { hold: g.calm.hold, done: g.calm.out > 0, t: g.calm.t } : null;
    // всплески и вспышки (ленты эффектов) и полоса зоны: то, что игра рисует на льду сверху, уходит в 3D теми же кадрами
    if (typeof PLFXL !== 'undefined' && PLFXL.length && typeof PLF !== 'undefined') for (i = 0; i < PLFXL.length; i++) { var fe = PLFXL[i], fq = PLF[fe.n], fi = img(fe.n + '.png'); if (!fq || !fi || fe.t < 0) continue; var fk = Math.floor(fe.t * fq[3]); if (fk >= fq[2]) continue; rec.push(['fx', fi, fe.x - fq[0] * fe.z / 2, fe.y - fq[1] * fe.z * fe.ay, fq[0] * fe.z, fq[1] * fe.z, 1, fk * fq[0], 0, fq[0], fq[1]]); }
    var zoneA = g.puck.s === 'ready' && g.pause <= 0 && inZone() ? 0.45 + 0.25 * Math.sin(g.T * 6) : 0;
    if (typeof r12On === 'function' && r12On() && M.mateHead && g.mate && !g.r12out && !g.fight && !g.so) { if (g.mheat >= 0.5) DVL.push(['hot']); else if (g.play && !g.play.pass && g.puck.s === 'ready' && typeof r12Ask === 'function' && r12Ask()) DVL.push(['tag', 'mate', tr('МАЛОЙ: «ДАЙ!»'), Math.floor(g.T * 5) % 2 ? '#fee761' : '#ffffff']); }
    // шкалы головы и времени на бросок встают над плашками, которые игра рисует у нижнего края
    if (g.strip) hudY = 342; else if (SID(M.id) >= 2 && S.values && S.values.length && !g.core && !M.noHints) hudY = 372;
    if (DVDBG.rec) DVLASTREC = rec.map(function (r) { return [r[0], (r[11] && r[11][0]) || '', r[12] || '', Math.round(r[2]), Math.round(r[3])]; });
    try { DV3.opt.finish = DVDBG.finish; var vw = { cv: cv, g: g, EX: EX, W: W, H: H, WH: WH(), cam: cam, s: sv0, A: A && PR ? A : null, want: want, ok: ok, hard: hard, rec: rec, PRon: !!PR, GOAL_Y: GOAL_Y, NET_L: NET_L, NET_R: NET_R, CLOCK: CLOCK, pdy: typeof artPuckDy === 'function' ? artPuckDy() : 0, kit: g.kit && g.kit.me, blind: !!M.blind, key: M.id + '|' + EX + '|' + WH() + '|' + (nite ? 'yard_night' : dvArena(g)) + (g.kit && g.kit.rv ? g.kit.rv.j : ''), ground: nite ? dvGroundNight : dvGround, crowd: dvCrowd, net: img('rink_long.png'), warm: art || nite, yard: nite, yardLen: nite ? WH() + 20 : 0, yardY: -28, quiet: nite, noCrit: nite, dark: nite ? [0.5, 0.54, 0.74] : null, parts: g.parts, zoneA: zoneA, GW: GW, gold: typeof giftGoldIce === 'function' && giftGoldIce(), hudY: hudY, ghostT: tr('БУДЕТ ТУТ'), labels: bnc ? [] : DVL, mate: g.mate && !g.so && !(g.night && g.night.solo) && !g.la ? [g.mate.x, g.mate.y] : null,
      arena: nite ? 'yard_night' : dvArena(g), rv: g.kit && g.kit.rv, noisy: !!M.noise, hands: +S.dvHands === 1, fx: dvFxK(), lefty: !!S.lefty, defs: g.defs, ch: g.ch, calm: cIn, critT: dvWords(), ded: dvDed(g),
      early: early, etx: etx, et: inc, egk: g.empty ? null : [g.gx + GW / 2, saveHalf(false, st0[1], false)], pks: pks, pass: ps && ps.ph === 'to' && g.mate ? { to: typeof mateStick === 'function' ? mateStick() : [g.mate.x + 20, g.mate.y + 20] } : null, oneK: oneK, oneT: tr('В КАСАНИЕ!'), tun: tun, tapN: DVTAPN, cover: cover, gkT: dvGkT(g),
      cnHold: cnH ? DVCNH - g.cn.t : 0, goalT: cnH && g.uiMsg ? [g.uiMsg[0], g.uiMsg[1]] : null, sv: (g.kc && g.kc.save) || 0, riv: g.riv || 0, wk: dvWink(g), bz: g.buzz || 0, dk: dkv, bench: bnc, mem: dvMemNow(g, want), les: g.lesson < 9 ? g.lesson : -1, pro: !!S.dvPro, thr: dvThreat(g), hp: [g.px, g.py], msg: dvMsgBox(g), gear: dv6Gear(), ads: nite ? null : dv6Ads() };
      if (!nite) dvW3Rec(vw, g, base); hc = DV3.frame(vw); }
    catch (e) { hc = null; DVERR = String(e && e.stack || e); try { DV3.stop(); } catch (x) {} }
    DVDEEP = !!hc && DV3.stat().s > 0.3; if (DV3.stat().phase === 'tun') DVTUNG = g; DVW3.bn = hc && bnc && DV3.stat().phase === 'bench' ? bnc : null; if (!bnc) DVW3.bnT = 0; dvW3Deep(g); var cq = hc ? DV3.peek().cam : null; DVCAMP = cq ? [cq.x, cq.y] : null;
    if (DVDEEP) U3Q = U3Q.filter(function (q) { return q[2] && !S.dvPro; });   /* режим мастера: строки подсказки наверху в нырке тоже нет */   // подписи, привязанные к местам на льду в виде сверху (над игроками), от первого лица не рисуются
    if (hc) { DVBASE = cx; hc.setTransform(1, 0, 0, 1, EX, 0); hc.textBaseline = 'top'; hc.textAlign = cx.textAlign; hc.font = cx.font; hc.globalAlpha = 1; hc.lineWidth = 1; cx = hc; }
  }
  if (typeof window !== 'undefined') window.__dive = { on: dvOn, err: function () { return DVERR; }, deep: function () { return DVDEEP; }, stat: function () { return DV3.stat(); }, head: function () { return DV3.head(); }, crit: function () { return DV3.crit(); }, bl: function () { return DV3.bl(); }, ded: function () { return DV3.ded(); }, rim: function () { return DV3.rim(); }, lab: function () { return DV3.lab(); }, snd: function () { return DV3.snd(); }, calmIn: function () { return !!G && !!G.calm && G.calm === DVCALM; }, master: function () { return !!DV3.opt.master(); }, help: function () { return DV3.help || null; }, labels: function () { return DVL.map(function (q) { return q.join('|'); }); }, peek: function () { return DV3.peek(); }, w2b: function () { var o = DV3.w2b(); o.cnHold = !!G && dvCnHold(G); o.cnH = DVCNH; o.calm = !!G && !!G.calm && G.calm === DVCALM; o.pk = DVPEEK.k; o.tapN = DVTAPN; o.gkd = DVGKD; o.msgDy = DVMY == null ? 0 : Math.round(DVMY); o.team = M ? String(M.team || '') : ''; o.oneT = !!(M && M.oneT); return o; }, rec: function () { return DVLASTREC; }, dbg: DVDBG, opt: DV3.opt, reset: function () { DV3.reset(); } };
