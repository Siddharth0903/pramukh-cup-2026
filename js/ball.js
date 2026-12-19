/* ==========================================================================
   ball.js - the 3D cricket ball in the loading screen (js/loader.js).

   One small WebGL shader draws a shiny leather ball with a stitched seam.
   No library. Cup.ball.mount(canvas, { idle: [x, y, z], still }) returns a
   controller (idle is the steady spin in radians per second):
     spin(x, y)   add spin (radians per second, around the screen's x / y axis)
     drag(dx, dy) turn the ball by a finger or mouse movement, in pixels
     setActive(b) pause (false) or resume (true) drawing, e.g. when off screen
     destroy()    stop and free the WebGL context
   Returns null when WebGL is not available; the page then simply leaves it out.
   ========================================================================== */
(function () {
  "use strict";

  var Cup = window.Cup;
  if (!Cup) return;

  var VERTEX =
    "attribute vec2 aPos;" +
    "varying vec2 vUv;" +
    "void main(){ vUv = aPos * 1.03; gl_Position = vec4(aPos, 0.0, 1.0); }";

  var FRAGMENT = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform float uSize;",
    "uniform mat3 uRot;",
    "uniform vec3 uLeather;",
    "uniform vec3 uThread;",
    "varying vec2 vUv;",

    "float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }",
    "float noise(vec3 x){",
    "  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),",
    "             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);",
    "}",
    "float stitchRow(float ad, float d, float a, float row){",
    "  float line = 1.0 - smoothstep(0.0055, 0.0095, abs(ad - row));",
    "  float s = fract(a * 9.55 + d * 16.0);", // 60 stitches round the ball, slanted
    "  return line * smoothstep(0.1, 0.2, s) * (1.0 - smoothstep(0.58, 0.68, s));",
    "}",

    "void main(){",
    "  float r = length(vUv);",
    "  float edge = 1.0 - smoothstep(1.0 - 3.0 / uSize, 1.0, r);",
    "  if (edge <= 0.0) { gl_FragColor = vec4(0.0); return; }",
    "  float z = sqrt(max(0.0, 1.0 - r * r));",
    "  vec3 n = vec3(vUv, z);",           // surface normal, screen space
    "  vec3 p = n * uRot;",               // the same point on the ball itself
    "  float d = p.y; float ad = abs(d);", // distance from the main seam
    "  float a = atan(p.z, p.x);",

    "  vec3 col = uLeather * (0.88 + 0.18 * (noise(p * 40.0) * 0.6 + noise(p * 95.0) * 0.4));",
    "  col = mix(col, col * 0.62, 1.0 - smoothstep(0.009, 0.017, ad));", // the seam's groove
    "  float stitches = max(max(stitchRow(ad, d, a, 0.031), stitchRow(ad, d, a, 0.052)), stitchRow(ad, d, a, 0.073));",
    "  col = mix(col, uThread, stitches * 0.92);",
    "  col = mix(col, col * 0.7, (1.0 - smoothstep(0.003, 0.007, abs(p.x))) * smoothstep(0.1, 0.16, ad));", // quarter seam

    "  vec3 L = normalize(vec3(-0.45, 0.62, 0.72));",
    "  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));",
    "  float diff = max(dot(n, L), 0.0);",
    "  float nh = max(dot(n, H), 0.0);",
    "  float spec = pow(nh, 80.0) * 0.6 + pow(nh, 14.0) * 0.07;",
    "  float rim = pow(1.0 - z, 3.0);",
    "  vec3 lit = col * (0.26 + 0.86 * diff) * (1.0 - rim * 0.35) + vec3(spec);",
    "  gl_FragColor = vec4(lit * edge, edge);", // premultiplied alpha
    "}",
  ].join("\n");

  function hexToRgb(hex, fallback) {
    var m = String(hex || "").trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return fallback;
    var v = parseInt(m[1], 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  }

  /* 3x3 matrices, column-major (as WebGL wants them). */
  function axisAngle(x, y, z, angle) {
    var c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
    return [
      t * x * x + c,     t * x * y + s * z, t * x * z - s * y,
      t * x * y - s * z, t * y * y + c,     t * y * z + s * x,
      t * x * z + s * y, t * y * z - s * x, t * z * z + c,
    ];
  }

  function multiply(a, b) {
    var out = new Array(9);
    for (var col = 0; col < 3; col++) {
      for (var row = 0; row < 3; row++) {
        out[col * 3 + row] =
          a[row] * b[col * 3] + a[3 + row] * b[col * 3 + 1] + a[6 + row] * b[col * 3 + 2];
      }
    }
    return out;
  }

  /* Keep the matrix a clean rotation after thousands of small steps. */
  function tidy(m) {
    var ax = m[0], ay = m[1], az = m[2];
    var la = Math.hypot(ax, ay, az) || 1;
    ax /= la; ay /= la; az /= la;
    var bx = m[3], by = m[4], bz = m[5];
    var dot = ax * bx + ay * by + az * bz;
    bx -= dot * ax; by -= dot * ay; bz -= dot * az;
    var lb = Math.hypot(bx, by, bz) || 1;
    bx /= lb; by /= lb; bz /= lb;
    return [ax, ay, az, bx, by, bz, ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
  }

  function compile(gl, type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      if (window.console) console.warn(gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  }

  Cup.ball = {
    mount: function (canvas, options) {
      options = options || {};
      var gl = null;
      try {
        gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false })
          || canvas.getContext("experimental-webgl");
      } catch (error) {
        gl = null;
      }
      if (!gl) return null;

      var vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
      var fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
      if (!vs || !fs) return null;
      var program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      gl.useProgram(program);

      var buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var aPos = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      var uSize = gl.getUniformLocation(program, "uSize");
      var uRot = gl.getUniformLocation(program, "uRot");
      var css = getComputedStyle(document.documentElement);
      gl.uniform3fv(gl.getUniformLocation(program, "uLeather"),
        hexToRgb(css.getPropertyValue("--red"), [0.84, 0.15, 0.23]).map(function (v) { return v * 0.92; }));
      gl.uniform3fv(gl.getUniformLocation(program, "uThread"), [0.97, 0.95, 0.9]);
      gl.clearColor(0, 0, 0, 0);

      // Seam tilted towards the viewer, like a seam-up delivery.
      var rot = multiply(axisAngle(0, 0, 1, -0.42), axisAngle(1, 0, 0, 0.62));
      var still = !!options.still;
      var idle = still ? [0, 0, 0] : (options.idle || [0.12, 0.55, 0.05]); // steady spin, radians per second
      var omega = idle.slice();
      var active = true;
      var frame = 0;
      var last = 0;
      var steps = 0;
      var size = 0;

      function resize() {
        var ratio = Math.min(window.devicePixelRatio || 1, 2);
        var w = Math.max(1, Math.round(canvas.clientWidth * ratio));
        if (w === size) return;
        size = w;
        canvas.width = w;
        canvas.height = w;
        gl.viewport(0, 0, w, w);
        draw();
      }

      function turn(x, y, z, angle) {
        if (!angle) return;
        rot = multiply(axisAngle(x, y, z, angle), rot);
        if (++steps % 120 === 0) rot = tidy(rot);
      }

      function draw() {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uSize, size || 1);
        gl.uniformMatrix3fv(uRot, false, new Float32Array(rot));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      function tick(now) {
        frame = 0;
        if (!canvas.isConnected) return destroy();
        var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
        last = now;
        var speed = Math.hypot(omega[0], omega[1], omega[2]);
        if (speed > 1e-4) turn(omega[0] / speed, omega[1] / speed, omega[2] / speed, speed * dt);
        // Ease any extra spin back to the idle drift.
        var k = 1 - Math.exp(-dt * 1.6);
        for (var i = 0; i < 3; i++) omega[i] += (idle[i] - omega[i]) * k;
        draw();
        var settled = still && Math.hypot(omega[0], omega[1], omega[2]) < 0.002;
        if (active && !settled) frame = requestAnimationFrame(tick);
        else last = 0;
      }

      function wake() {
        if (active && !frame && gl) frame = requestAnimationFrame(tick);
      }

      var observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();
      wake();

      function destroy() {
        if (!gl) return;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        observer.disconnect();
        var lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
        gl = null;
      }

      return {
        spin: function (x, y) {
          omega[0] += x;
          omega[1] += y;
          var speed = Math.hypot(omega[0], omega[1], omega[2]);
          if (speed > 16) for (var i = 0; i < 3; i++) omega[i] *= 16 / speed; // no faster than the eye can follow
          wake();
        },
        drag: function (dx, dy) {
          var k = 2.4 / Math.max(canvas.clientWidth, 1);
          turn(0, 1, 0, dx * k);
          turn(1, 0, 0, dy * k);
          if (gl) draw();
          wake();
        },
        setActive: function (value) {
          active = !!value;
          if (active) wake();
          else if (frame) {
            cancelAnimationFrame(frame);
            frame = 0;
            last = 0;
          }
        },
        destroy: destroy,
      };
    },
  };
})();
