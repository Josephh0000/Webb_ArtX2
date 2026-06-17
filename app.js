/* ===========================================================
   ARTX — interacciones + personalizador en vivo
   =========================================================== */
(function () {
  "use strict";

  /* ---------- Año footer ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Nav: scrolled + menú móvil ---------- */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", function () {
    if (window.scrollY > 12) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }, { passive: true });

  if (toggle) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
    });
  }
  if (navLinks) {
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); });
    });
  }

  /* ---------- Reveal al hacer scroll (con respaldo a prueba de fallos) ---------- */
  var reveals = document.querySelectorAll(".reveal");
  function showAll() { reveals.forEach(function (el) { el.classList.add("in"); }); }

  if ("IntersectionObserver" in window) {
    // activa el modo animado solo cuando hay JS funcionando
    document.documentElement.classList.add("js-anim");

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + "ms";
      var r = el.getBoundingClientRect();
      if (r.top < (window.innerHeight || 800) * 0.95) {
        el.classList.add("in");          // lo que ya está a la vista: visible de inmediato
      } else {
        io.observe(el);                  // el resto: anima al entrar
      }
    });

    // respaldo: si por cualquier motivo el observer no dispara, todo se ve igual
    setTimeout(showAll, 1500);
    window.addEventListener("load", function () { setTimeout(showAll, 400); });
  } else {
    showAll();
  }

  /* ===========================================================
     PERSONALIZADOR  (soporta modo SVG y modo FOTO real)
     =========================================================== */
  var segProduct = document.getElementById("segProduct");

  if (segProduct) {
    var GARMENT_COLORS = [
      { name: "Blanco",   hex: "#FFFFFF", border: "#D9D3E6" },
      { name: "Negro",    hex: "#2A2733", border: "#2A2733" },
      { name: "Rojo",     hex: "#FF5A6E", border: "#FF5A6E" },
      { name: "Azul",     hex: "#3B7BEE", border: "#3B7BEE" },
      { name: "Verde",    hex: "#2FC18C", border: "#2FC18C" },
      { name: "Amarillo", hex: "#FFC53D", border: "#FFC53D" },
      { name: "Morado",   hex: "#8B6CE0", border: "#8B6CE0" }
    ];
    var TEXT_COLORS = ["#2A2733", "#FF5A6E", "#3B7BEE", "#2FC18C", "#FF9A3C", "#8B6CE0", "#FFFFFF"];
    var PRODUCT_LABEL = { shirt: "una playera", cap: "una gorra", bag: "una mochila deportiva" };
    var PHOTO_COLOR   = { shirt: "blanca", cap: "negra", bag: "negra" };

    var SVG_NS = "http://www.w3.org/2000/svg";

    var swColors   = document.getElementById("swColors");
    var designOpts = document.getElementById("designOpts");
    var textRow    = document.getElementById("textRow");
    var customText = document.getElementById("customText");
    var textColors = document.getElementById("textColors");
    var czWhats    = document.getElementById("czWhats");

    var products = {
      shirt: document.getElementById("p-shirt"),
      cap:   document.getElementById("p-cap"),
      bag:   document.getElementById("p-bag")
    };

    // modo foto si hay una imagen .cz-photo dentro del lienzo
    var photoMode = !!document.querySelector(".cz-canvas .cz-photo");

    var state = {
      product: "shirt",
      color: GARMENT_COLORS[0],
      design: "logo",
      text: "ARTX",
      textColor: photoMode ? "#2A2733" : "#FF5A6E"
    };

    function isDark(hex) {
      var c = hex.replace("#", "");
      var r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
      return (0.299 * r + 0.587 * g + 0.114 * b) < 130;
    }

    function setActive() {
      Object.keys(products).forEach(function (key) {
        if (products[key]) products[key].classList.toggle("active", key === state.product);
      });
    }

    /* ----- modo SVG: pinta prenda + diseño ----- */
    function paintGarmentSVG() {
      var svg = products[state.product];
      var col = state.color, dark = isDark(col.hex);
      svg.querySelectorAll(".garment").forEach(function (p) {
        p.setAttribute("fill", col.hex);
        p.setAttribute("stroke", dark ? "rgba(255,255,255,.28)" : col.border);
      });
      var capBtn = svg.querySelector("circle[stroke]");
      if (capBtn) { capBtn.setAttribute("fill", col.hex); capBtn.setAttribute("stroke", dark ? "rgba(255,255,255,.28)" : col.border); }
    }
    function renderArtSVG() {
      var svg = products[state.product];
      var box = svg.getAttribute("data-print").split(",").map(Number);
      var bx = box[0], by = box[1], bw = box[2], bh = box[3];
      var cx = bx + bw / 2, cy = by + bh / 2;
      var art = svg.querySelector(".art");
      while (art.firstChild) art.removeChild(art.firstChild);
      if (state.design === "logo") {
        var side = Math.min(bw, bh) * 0.98;
        var img = document.createElementNS(SVG_NS, "image");
        img.setAttribute("href", "assets/logo.png");
        img.setAttribute("x", cx - side / 2); img.setAttribute("y", cy - side / 2);
        img.setAttribute("width", side); img.setAttribute("height", side);
        img.setAttribute("preserveAspectRatio", "xMidYMid meet");
        art.appendChild(img);
      } else {
        var txt = (state.text || "").trim() || "Tu texto";
        var words = txt.split(/\s+/), lines;
        if (words.length > 1 && txt.length > 7) { var m = Math.ceil(words.length / 2); lines = [words.slice(0, m).join(" "), words.slice(m).join(" ")]; }
        else { lines = [txt]; }
        var longest = lines.reduce(function (a, b) { return a.length >= b.length ? a : b; }, "");
        var size = Math.min(bh / (lines.length * 1.25), (bw * 0.96) / (Math.max(longest.length, 1) * 0.6));
        size = Math.max(14, Math.min(size, 58));
        var t = document.createElementNS(SVG_NS, "text");
        t.setAttribute("x", cx); t.setAttribute("y", cy);
        t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "central");
        t.setAttribute("fill", state.textColor);
        t.setAttribute("font-family", "Fredoka, sans-serif"); t.setAttribute("font-weight", "600"); t.setAttribute("font-size", size);
        if (state.textColor.toUpperCase() === "#FFFFFF") { t.setAttribute("stroke", "rgba(0,0,0,.18)"); t.setAttribute("stroke-width", "0.6"); }
        var lh = size * 1.12, startY = -((lines.length - 1) * lh) / 2;
        lines.forEach(function (ln, i) {
          var ts = document.createElementNS(SVG_NS, "tspan");
          ts.setAttribute("x", cx); ts.setAttribute("y", cy + startY + i * lh); ts.textContent = ln;
          t.appendChild(ts);
        });
        art.appendChild(t);
      }
    }

    /* ----- modo FOTO: posiciona el diseño sobre la foto ----- */
    function renderArtPhoto() {
      var el = products[state.product];
      var box = el.getAttribute("data-print").split(",").map(Number); // cx%, cy%, w%, rot
      var art = el.querySelector(".cz-art");
      art.style.left = box[0] + "%";
      art.style.top = box[1] + "%";
      art.style.width = box[2] + "%";
      art.style.transform = "translate(-50%,-50%) rotate(" + (box[3] || 0) + "deg)";
      art.innerHTML = "";
      if (state.design === "logo") {
        var im = document.createElement("img");
        im.src = "assets/logo-emblem.png"; im.alt = "Logo ARTX"; im.className = "cz-art-img";
        art.appendChild(im);
      } else {
        var d = document.createElement("div");
        d.className = "cz-art-text";
        d.textContent = (state.text || "").trim() || "Tu texto";
        d.style.color = state.textColor;
        art.appendChild(d);
        var W = art.getBoundingClientRect().width || 130;
        var len = Math.max(d.textContent.length, 1);
        var fs = Math.max(11, Math.min(W / (len * 0.6), W * 0.46));
        d.style.fontSize = fs + "px";
        d.style.textShadow = state.textColor.toUpperCase() === "#FFFFFF"
          ? "0 1px 3px rgba(0,0,0,.45)" : "0 1px 2px rgba(255,255,255,.25)";
      }
    }

    function updateWhats() {
      var diseno = state.design === "logo" ? "el logo de ARTX" : '"' + ((state.text || "").trim() || "mi texto") + '"';
      var color = photoMode ? PHOTO_COLOR[state.product] : state.color.name.toLowerCase();
      var msg = "¡Hola ARTX! Me encantó esta combinación en el personalizador: "
        + PRODUCT_LABEL[state.product] + " " + color + " con " + diseno + ". ¿Me la pueden cotizar?";
      if (czWhats) czWhats.setAttribute("href", "https://wa.me/525613028934?text=" + encodeURIComponent(msg));
    }

    function render() {
      setActive();
      if (photoMode) { renderArtPhoto(); }
      else { paintGarmentSVG(); renderArtSVG(); }
      updateWhats();
    }

    /* swatches de color de prenda (solo modo SVG) */
    if (swColors) {
      GARMENT_COLORS.forEach(function (c, i) {
        var b = document.createElement("button");
        b.className = "swatch" + (i === 0 ? " on" : "");
        b.style.background = c.hex; b.title = c.name; b.setAttribute("aria-label", c.name);
        b.addEventListener("click", function () {
          state.color = c;
          swColors.querySelectorAll(".swatch").forEach(function (s) { s.classList.remove("on"); });
          b.classList.add("on"); render();
        });
        swColors.appendChild(b);
      });
    }

    /* swatches de color de texto */
    if (textColors) {
      TEXT_COLORS.forEach(function (hex) {
        var b = document.createElement("button");
        b.className = "swatch" + (hex === state.textColor ? " on" : "");
        b.style.background = hex; b.title = "Color de texto";
        b.addEventListener("click", function () {
          state.textColor = hex;
          textColors.querySelectorAll(".swatch").forEach(function (s) { s.classList.remove("on"); });
          b.classList.add("on"); render();
        });
        textColors.appendChild(b);
      });
    }

    /* tabs de producto */
    segProduct.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.product = btn.getAttribute("data-product");
        segProduct.querySelectorAll("button").forEach(function (b) { b.classList.remove("on"); });
        btn.classList.add("on"); render();
      });
    });

    /* opciones de diseño */
    if (designOpts) {
      designOpts.querySelectorAll(".design-opt").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.design = btn.getAttribute("data-design");
          designOpts.querySelectorAll(".design-opt").forEach(function (b) { b.classList.remove("on"); });
          btn.classList.add("on");
          if (textRow) textRow.classList.toggle("show", state.design === "text");
          render();
        });
      });
    }

    if (customText) customText.addEventListener("input", function () { state.text = customText.value; render(); });

    render();
    window.addEventListener("load", render); // reajusta texto cuando cargan fotos/fuentes
  }
})();
