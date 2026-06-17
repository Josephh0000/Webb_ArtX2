/* ===========================================================
   ARTX — Escena 3D propia (parallax + flotación)
   Reemplaza la escena externa de Spline. 100% local: siempre
   carga. Las tarjetas son tus fotos reales de producto.
   =========================================================== */
(function () {
  "use strict";
  var scene = document.getElementById("scene3d");
  if (!scene) return;

  var items = [].slice.call(scene.querySelectorAll("[data-depth]")).map(function (el) {
    var center = el.classList.contains("s3d-emblem"); // necesita translate(-50%,-50%)
    return {
      el: el,
      depth: parseFloat(el.getAttribute("data-depth")) || 0.3,
      center: center,
      // ritmo de flotación individual
      amp: 5 + Math.random() * 7,
      speed: 0.5 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2
    };
  });

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // objetivo de puntero (-0.5..0.5), suavizado
  var tx = 0, ty = 0, cx = 0, cy = 0;

  scene.addEventListener("pointermove", function (e) {
    var r = scene.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
  });
  scene.addEventListener("pointerleave", function () { tx = 0; ty = 0; });

  var RANGE = 46; // px máximos de desplazamiento por capa
  var TILT = 7;   // grados de inclinación de toda la escena
  var start = performance.now();

  function tick(now) {
    var t = (now - start) / 1000;
    // suavizado hacia el objetivo
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;

    // inclinación global de la escena (da sensación 3D)
    scene.style.transform = "rotateY(" + (cx * TILT) + "deg) rotateX(" + (-cy * TILT) + "deg)";

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var px = -cx * RANGE * it.depth;
      var py = -cy * RANGE * it.depth;
      var fy = reduce ? 0 : Math.sin(t * it.speed + it.phase) * it.amp;
      var z = it.depth * 60; // profundidad real
      var base = it.center ? "translate(-50%,-50%) " : "";
      it.el.style.transform = base + "translate3d(" + px + "px," + (py + fy) + "px," + z + "px)";
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
