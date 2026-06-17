/* ===========================================================
   ARTX — Shader de fondo (WebGL, gradiente procedural animado)
   Inspirado en el efecto "shader animation"; GLSL propio en
   los colores de marca (violeta / cian / magenta).
   =========================================================== */
(function () {
  "use strict";
  var canvas = document.getElementById("shaderCanvas");
  if (!canvas) return;

  var gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
  if (!gl) { canvas.style.display = "none"; return; }

  var vert = [
    "attribute vec2 p;",
    "void main(){ gl_Position = vec4(p,0.0,1.0); }"
  ].join("\n");

  var frag = [
    "precision highp float;",
    "uniform vec2 u_res;",
    "uniform float u_time;",
    // ruido suave por capas (flujo procedural)
    "float wave(vec2 p, float t){",
    "  float v = 0.0;",
    "  v += sin(p.x*3.0 + t);",
    "  v += sin(p.y*4.0 - t*1.15);",
    "  v += sin((p.x+p.y)*2.4 + t*0.8);",
    "  v += sin(length(p - vec2(0.5,0.45))*7.0 - t*1.4);",
    "  return v*0.25;",
    "}",
    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / u_res.xy;",
    "  vec2 p = uv;",
    "  p.x *= u_res.x / u_res.y;",          // corrige aspecto
    "  float t = u_time * 0.16;",
    "  float v = wave(p, t);",
    "  vec3 violet = vec3(0.486,0.361,1.0);",   // #7C5CFF
    "  vec3 cyan   = vec3(0.133,0.827,0.933);", // #22D3EE
    "  vec3 mag    = vec3(1.0,0.302,0.616);",   // #FF4D9D
    "  vec3 col = mix(violet, cyan, smoothstep(-0.9, 0.9, sin(v*3.14159)));",
    "  col = mix(col, mag, smoothstep(0.35, 1.0, sin(v*2.0 + t)) * 0.7);",
    // viñeta + oscurecido general (tema oscuro, texto legible)
    "  float d = smoothstep(1.15, 0.15, length(uv - vec2(0.5)));",
    "  col *= 0.10 + 0.20*d;",
    "  col += 0.015;",                          // piso mínimo
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, "u_res");
  var uTime = gl.getUniformLocation(prog, "u_time");

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener("resize", resize);
  resize();

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var start = performance.now();
  var running = true;

  function frame(now) {
    if (!running) return;
    var t = reduce ? 8.0 : (now - start) / 1000;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (reduce) { running = false; return; } // un solo cuadro si reduce-motion
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // pausa cuando no es visible (ahorra batería)
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { running = false; }
    else if (!reduce) { running = true; start = performance.now() - 8000; requestAnimationFrame(frame); }
  });
})();
