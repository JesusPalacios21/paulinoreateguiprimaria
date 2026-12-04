(function () {
  var CFG = { wa: "51977748579" /* <-- CAMBIA: 51 + 9 dígitos */ };
  var MUSIC_SRC = "music/coloresperzanza.mp3" /* <-- CAMBIA por tu mp3 */,
    MUSIC_VOL = 1;
  var T = new Date("2026-12-21T19:00:00-05:00").getTime(),
    $ = function (i) {
      return document.getElementById(i);
    },
    RM =
      window.matchMedia &&
      matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* título animado de la puerta */
  (function () {
    var n = 0,
      h = "";
    ["JAMS", "2026"].forEach(function (w, i) {
      h += (i ? "<br>" : "") + "<b>";
      w.split("").forEach(function (c) {
        h += '<span style="--n:' + n++ + '">' + c + "</span>";
      });
      h += "</b>";
    });
    $("tw").innerHTML = h + '<i class="caret" aria-hidden="true"></i>';
  })();

  /* reveal */
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("on");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll(".rv").forEach(function (el, i) {
    el.style.transitionDelay = (i % 3) * 100 + "ms";
    io.observe(el);
  });

  /* cuenta regresiva */
  var last = {},
    cdTitle = $("d").closest("section").querySelector("h2"),
    cdDone = false;
  function tick() {
    var x = Math.max(0, T - Date.now()),
      v = {
        d: Math.floor(x / 864e5),
        h: Math.floor((x % 864e5) / 36e5),
        m: Math.floor((x % 36e5) / 6e4),
        s: Math.floor((x % 6e4) / 1e3),
      };
    for (var k in v) {
      var el = $(k),
        s = String(v[k]);
      if (last[k] !== s) {
        el.textContent = s;
        el.classList.remove("pop");
        void el.offsetWidth;
        el.classList.add("pop");
        last[k] = s;
      }
    }
    if (x === 0 && !cdDone) {
      cdTitle.textContent = "¡Hoy es el gran día!";
      cdDone = true;
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ===== Foto de la promoción (una sola imagen: se amplía al tocarla) ===== */
  var lb = $("lb"),
    solo = $("solo");
  function closeLb() {
    lb.classList.remove("on");
  }
  if (solo)
    solo.addEventListener("click", function () {
      var im = solo.querySelector("img/grupal.jpg");
      if (!im) return;
      $("lbi").src = im.src;
      $("lbi").alt = im.alt;
      lb.classList.add("on");
    });
  lb.onclick = closeLb;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLb();
  });

  /* ===== Ondas de música: las luces de abajo siguen la canción ===== */
  var MV = { bass: 0, mid: 0, hi: 0, beat: 0, real: 0 };
  function audioTick(dt) {
    var b = 0,
      m = 0,
      h = 0,
      i,
      s;
    if (an && on) {
      an.getByteFrequencyData(fq);
      for (s = 0, i = 1; i < 6; i++) s += fq[i];
      b = s / 5 / 255;
      for (s = 0, i = 6; i < 40; i++) s += fq[i];
      m = s / 34 / 255;
      for (s = 0, i = 40; i < 150; i++) s += fq[i];
      h = s / 110 / 255;
      MV.real = b + m + h > 0.03 ? 1 : 0;
    } else MV.real = 0;
    var k = Math.min(1, dt * 16);
    MV.bass += (b - MV.bass) * k;
    MV.mid += (m - MV.mid) * k;
    MV.hi += (h - MV.hi) * k;
    MV.beat = Math.max(MV.bass, MV.beat * Math.pow(0.06, dt));
    document.documentElement.style.setProperty(
      "--beat",
      MV.real ? MV.beat.toFixed(3) : "0",
    );
  }

  var lt = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - lt) / 1000 || 0);
    lt = now;
    audioTick(dt);
  }
  requestAnimationFrame(frame);

  /* WhatsApp */
  function wa(ok) {
    var nm = $("nm").value.trim();
    if (!nm) {
      $("nm").focus();
      $("nm").placeholder = "Escribe tu nombre primero";
      return;
    }
    var m = ok
      ? "¡Hola! Soy " +
        nm +
        " y confirmo mi asistencia a la promoción “JAMS 2026”. Asistiremos " +
        $("ng").value +
        " persona(s). 💙"
      : "Hola, soy " +
        nm +
        ". Lamentablemente no podré asistir a la promoción “JAMS 2026”. ¡Les deseo lo mejor! 💙";
    window.open(
      "https://wa.me/" + CFG.wa + "?text=" + encodeURIComponent(m),
      "_blank",
    );
  }
  $("yes").onclick = function () {
    wa(true);
  };
  $("no").onclick = function () {
    wa(false);
  };
  $("sh").onclick = function () {
    var d = {
      title: "Promoción JAMS 2026",
      text: "Estás invitado a nuestra promoción 💙",
      url: location.href,
    };
    if (navigator.share) navigator.share(d).catch(function () {});
    else if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(location.href).then(
        function () {
          $("sh").textContent = "¡Enlace copiado!";
        },
        function () {
          prompt("Copia el enlace", location.href);
        },
      );
    else prompt("Copia el enlace", location.href);
  };

  /* música (con análisis de audio para que las luces bailen) */
  var audio = new Audio(MUSIC_SRC),
    on = false,
    an = null,
    actx = null,
    fq = null;
  audio.loop = true;
  audio.volume = MUSIC_VOL;
  audio.preload = "none";
  function initAn() {
    if (an) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      actx = new AC();
      var src = actx.createMediaElementSource(audio);
      an = actx.createAnalyser();
      an.fftSize = 1024;
      an.smoothingTimeConstant = 0.8;
      src.connect(an);
      an.connect(actx.destination);
      fq = new Uint8Array(an.frequencyBinCount);
    } catch (e) {
      an = null;
    }
  }
  function paintM() {
    $("mus").textContent = on ? "🔊" : "🔇";
    $("mus").className = on ? "" : "off";
  }
  function setM(v) {
    on = v;
    paintM();
    if (v) {
      initAn();
      if (actx && actx.state === "suspended") actx.resume();
      var p = audio.play();
      if (p && p.catch)
        p.catch(function () {
          on = false;
          paintM();
        });
    } else audio.pause();
  }
  audio.addEventListener("error", function () {
    on = false;
    paintM();
  });
  $("mus").onclick = function () {
    setM(!on);
  };
  $("open").onclick = function () {
    var gate = $("gate");
    gate.classList.add("open");
    gate.setAttribute("aria-hidden", "true");
    gate.setAttribute("inert", "");
    document.body.classList.add("go");
    setM(true);
    burst();
  };
  document.addEventListener("visibilitychange", function () {
    if (!on) return;
    if (document.hidden) audio.pause();
    else {
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    }
  });

  /* destellos, confeti, lluvia de estrellas y ondas de música */
  function starPath(g, x, y, R, r, rot) {
    g.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = rot - Math.PI / 2 + (i * Math.PI) / 5,
        d = i % 2 ? r : R;
      i
        ? g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
        : g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath();
  }
  var cv = $("fx"),
    cx = cv.getContext("2d"),
    F = [],
    B = [],
    PT = [],
    WW,
    HH,
    wt = 0,
    dpr = Math.min(devicePixelRatio || 1, 2),
    cl = ["#fff", "#eaf0f8", "#6f93cc", "#dcc387", "#b8934a", "#d9525a"],
    pc = ["#fff", "#dcc387", "#6f93cc", "#b8934a", "#d9525a"];
  function rs() {
    WW = innerWidth;
    HH = innerHeight;
    cv.width = WW * dpr;
    cv.height = HH * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  rs();
  addEventListener("resize", rs);
  function mk(y) {
    return {
      x: Math.random() * WW,
      y: y === undefined ? Math.random() * HH : y,
      r: Math.random() * 2.2 + 0.8,
      v: Math.random() * 0.5 + 0.2,
      w: Math.random() * 6,
    };
  }
  if (!RM) for (var q = 0; q < Math.min(60, WW / 12); q++) F.push(mk());
  function burst() {
    if (RM) return;
    for (var q = 0; q < 130; q++) {
      var a = Math.random() * Math.PI * 2,
        sp2 = Math.random() * 10 + 3;
      B.push({
        x: WW / 2,
        y: HH / 2,
        vx: Math.cos(a) * sp2,
        vy: Math.sin(a) * sp2 - 5,
        c: cl[q % 6],
        l: 1,
        z: Math.random() * 6 + 3,
      });
    }
  }
  function rain() {
    if (RM) return;
    for (var q = 0; q < 70; q++)
      PT.push({
        x: Math.random() * WW,
        y: -20 - Math.random() * HH * 0.9,
        vy: 1.4 + Math.random() * 1.8,
        w: Math.random() * 6,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.08,
        s: 7 + Math.random() * 8,
        c: pc[q % 5],
      });
  }
  function dr() {
    if (RM) return;
    wt += 0.016;
    cx.clearRect(0, 0, WW, HH);
    F.forEach(function (p) {
      p.y += p.v;
      p.w += 0.03;
      p.x += Math.sin(p.w) * 0.4;
      if (p.y > HH + 6) Object.assign(p, mk(-6));
      cx.globalAlpha = 0.35 + 0.35 * Math.sin(p.w * 2);
      cx.fillStyle = "#fff";
      cx.beginPath();
      cx.arc(p.x, p.y, p.r, 0, 7);
      cx.fill();
    });
    if (on && MV.real) {
      [
        [MV.bass, "rgba(111,147,204,.24)", 0.012, 2],
        [MV.mid, "rgba(220,195,135,.2)", 0.02, 3.2],
        [MV.hi, "rgba(255,255,255,.16)", 0.03, 4],
      ].forEach(function (L) {
        cx.globalAlpha = 1;
        cx.fillStyle = L[1];
        cx.beginPath();
        cx.moveTo(0, HH);
        for (var x = 0; x <= WW; x += 12)
          cx.lineTo(
            x,
            HH -
              6 -
              L[0] * 60 -
              Math.sin(x * L[2] + wt * L[3]) * (5 + L[0] * 34),
          );
        cx.lineTo(WW, HH);
        cx.closePath();
        cx.fill();
      });
    }
    B = B.filter(function (c) {
      return c.l > 0;
    });
    B.forEach(function (c) {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.22;
      c.vx *= 0.985;
      c.l -= 0.012;
      cx.globalAlpha = Math.max(c.l, 0);
      cx.fillStyle = c.c;
      cx.fillRect(c.x, c.y, c.z, c.z * 0.6);
    });
    PT = PT.filter(function (p) {
      return p.y < HH + 30;
    });
    PT.forEach(function (p) {
      p.w += 0.03;
      p.y += p.vy;
      p.x += Math.sin(p.w) * 1.1;
      p.rot += p.vr;
      cx.globalAlpha = 0.95;
      cx.fillStyle = p.c;
      cx.strokeStyle = "rgba(14,35,71,.35)";
      cx.lineWidth = 0.8;
      starPath(cx, p.x, p.y, p.s, p.s * 0.45, p.rot);
      cx.fill();
      cx.stroke();
    });
    cx.globalAlpha = 1;
    requestAnimationFrame(dr);
  }
  dr();
})();
  