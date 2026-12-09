/* =========================================
   1. INTERACTIVE 2D CITY & RED LIGHTNING
   ========================================= */
const canvas = document.getElementById("cityCanvas");
const ctx = canvas.getContext("2d");

let width, height;
let buildings = [];
let lightningBolts = [];
let flashAlpha = 0;
let mouseX = 0;
let mouseY = 0;

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  generateCity();
}

function generateCity() {
  buildings = [];
  // Two depth layers for 2D mouse parallax
  [0.35, 1.0].forEach((depth, layerIdx) => {
    let x = -40;
    while (x < width + 60) {
      const bWidth = Math.floor(Math.random() * 55) + (layerIdx === 0 ? 60 : 45);
      const bHeight =
        Math.floor(Math.random() * (height * 0.45)) +
        (layerIdx === 0 ? height * 0.35 : height * 0.2);
      const cols = Math.floor((bWidth - 14) / 14);
      const rows = Math.floor((bHeight - 20) / 18);
      const windows = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() < (layerIdx === 0 ? 0.22 : 0.34)) {
            windows.push({
              rx: 8 + c * 14,
              ry: 12 + r * 18,
              phase: Math.random() * Math.PI * 2
            });
          }
        }
      }

      buildings.push({
        x,
        y: height - bHeight,
        w: bWidth,
        h: bHeight,
        depth,
        shade: layerIdx === 0 ? 6 : Math.floor(Math.random() * 6) + 10,
        windows
      });

      x += bWidth - 6;
    }
  });
}

function triggerRedLightning(targetX = null, targetY = null) {
  const startX = targetX !== null ? targetX + (Math.random() - 0.5) * 120 : Math.random() * width;
  const endY = targetY !== null ? targetY : height * 0.72;
  let currX = startX;
  let currY = 0;
  const segments = [];

  while (currY < endY) {
    const progress = currY / Math.max(endY, 1);
    const pullX = targetX !== null ? (targetX - currX) * progress * 0.45 : 0;
    const nextX = currX + pullX + (Math.random() - 0.5) * 65;
    const nextY = currY + Math.random() * 32 + 14;
    segments.push({ x1: currX, y1: currY, x2: nextX, y2: nextY });
    currX = nextX;
    currY = nextY;
  }

  lightningBolts.push({ segments, alpha: 1.0 });
  flashAlpha = 0.25;
}

window.addEventListener("mousemove", (e) => {
  mouseX = (e.clientX / Math.max(width, 1) - 0.5) * 28;
  mouseY = (e.clientY / Math.max(height, 1) - 0.5) * 10;
});

window.addEventListener("click", (e) => {
  if (
    e.target.closest(".glass-card") ||
    e.target.closest(".topbar") ||
    e.target.closest(".nav-drawer")
  ) {
    return;
  }
  triggerRedLightning(e.clientX, e.clientY);
});

const strikeBtn = document.getElementById("strikeBtn");
if (strikeBtn) {
  strikeBtn.addEventListener("click", () => {
    triggerRedLightning();
    setTimeout(() => triggerRedLightning(), 160);
  });
}

function animateCity(time) {
  ctx.fillStyle = "#060609";
  ctx.fillRect(0, 0, width, height);

  if (flashAlpha > 0) {
    ctx.fillStyle = `rgba(255, 20, 45, ${flashAlpha})`;
    ctx.fillRect(0, 0, width, height);
    flashAlpha *= 0.88;
    if (flashAlpha < 0.005) flashAlpha = 0;
  }

  if (Math.random() < 0.007) {
    triggerRedLightning();
  }

  for (let i = lightningBolts.length - 1; i >= 0; i--) {
    const bolt = lightningBolts[i];
    ctx.save();
    ctx.strokeStyle = `rgba(255, 45, 70, ${bolt.alpha})`;
    ctx.shadowColor = "#ff1e38";
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    bolt.segments.forEach((seg, idx) => {
      if (idx === 0) ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
    });
    ctx.stroke();
    ctx.restore();

    bolt.alpha -= 0.042;
    if (bolt.alpha <= 0) lightningBolts.splice(i, 1);
  }

  buildings.forEach((b) => {
    const px = b.x - mouseX * b.depth;
    const py = b.y - mouseY * b.depth;

    ctx.fillStyle = `rgb(${b.shade}, ${b.shade}, ${b.shade + 4})`;
    ctx.fillRect(px, py, b.w, b.h + 30);

    ctx.strokeStyle = "#14141d";
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, b.w, b.h + 30);

    b.windows.forEach((win) => {
      const glow = (Math.sin(time * 0.002 + win.phase) + 1) / 2;
      const alpha = (0.14 + glow * 0.82) * (b.depth < 1 ? 0.55 : 1);
      ctx.fillStyle = `rgba(255, 28, 52, ${alpha.toFixed(2)})`;
      ctx.fillRect(px + win.rx, py + win.ry, 7, 10);
    });
  });

  requestAnimationFrame(animateCity);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(animateCity);

/* =========================================
   2. 3-LINE SLIDE-OUT MENU DRAWER
   ========================================= */
const menuToggle = document.getElementById("menuToggle");
const navDrawer = document.getElementById("navDrawer");
const closeDrawer = document.getElementById("closeDrawer");
const backdrop = document.getElementById("backdrop");

function openMenu() {
  navDrawer.classList.add("open");
  backdrop.classList.add("show");
}
function closeMenu() {
  navDrawer.classList.remove("open");
  backdrop.classList.remove("show");
}

if (menuToggle) menuToggle.addEventListener("click", openMenu);
if (closeDrawer) closeDrawer.addEventListener("click", closeMenu);
if (backdrop) backdrop.addEventListener("click", closeMenu);
/* =========================================
   3. AIR 1.4.0 PRESETS, INTERPRETER & 2D ENGINE
   ========================================= */
const PRESETS = {
  gui: `// AIR 1.4.0 - 2D GUI & PARTICLES SHOWCASE
LoadLibrary(Render)
var win = SetDisplay()
win.Title = "Airs 1.4.0 - Showcase"
win.BgColour = Rgb(20, 25, 40)

var title = drawLabel()
title.Position = (115, 28)
title.Text = "AIR 1.4.0 SHOWCASE"
title.TextColor = Rgb(255, 255, 255)

var frame = drawFrame()
frame.Position = (35, 50)
frame.Size = (370, 175)
frame.BgColour = Rgb(35, 45, 65)

var button = drawButton()
button.Position = (55, 75)
button.Size = (135, 38)
button.Text = "CLICK ME"

var checkbox = drawCheckBox()
checkbox.Position = (55, 130)
checkbox.Checked = true

var slider = drawSlider()
slider.Position = (215, 85)
slider.Value = 65

var progress = drawProgressBar()
progress.Position = (215, 125)
progress.Value = 65
progress.FillColor = Rgb(0, 220, 120)

var circle = drawCircle()
circle.Position = (275, 180)

Write("GUI Loaded! Click 'CLICK ME' or use Arrow Keys.")`,

  console: `// Lesson 3 & Loop Demo - AIR 1.4.0
var username = "Developer"
ask("What is your name? ", username)
Write("Hello, " + username + "!")

var power = pow(2, 3)
var rng = Random(1, 100)
Write("2^3 = " + power + " | Random: " + rng)

Write("===== FIXED LOOP =====")
var i = 1
loop (3) {
  Write("Iteration: " + i)
  i++
}

var score = 100
if (score >= 100) {
  Write("Excellent score!")
}
KeepOpen()`,

  game: `// AIR 1.4.0 - Move Circle & Collide Demo
LoadLibrary(Render)
var win = SetDisplay()
win.Title = "AIRS Collision Mini-Game"
win.BgColour = Rgb(18, 18, 28)

var title = drawLabel()
title.Position = (85, 26)
title.Text = "ARROW KEYS TO MOVE TO TARGET"

var button = drawButton()
button.Position = (270, 105)
button.Size = (110, 45)
button.Text = "TARGET"

var circle = drawCircle()
circle.Position = (90, 125)

Write("Use Left/Right/Up/Down arrows on the canvas!")`
};

const airsCodeInput = document.getElementById("airsCodeInput");
const presetSelect = document.getElementById("presetSelect");
const runAirsBtn = document.getElementById("runAirsBtn");
const airsOutput = document.getElementById("airsOutput");
const airRenderCanvas = document.getElementById("airRenderCanvas");
const displayTitleText = document.getElementById("displayTitleText");

let airState = {
  bg: "rgb(20, 25, 40)",
  labels: [],
  frames: [],
  buttons: [],
  checkboxes: [],
  sliders: [],
  progressBars: [],
  circles: [],
  particles: [],
  keys: {},
  score: 100,
  collisionCooldown: 0
};

function logConsole(msg, isSystem = false) {
  if (!airsOutput) return;
  const line = document.createElement("div");
  if (isSystem) line.className = "term-build";
  line.textContent = msg;
  airsOutput.appendChild(line);
  airsOutput.scrollTop = airsOutput.scrollHeight;
}

function parseRgb(str) {
  const m = str.match(/Rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
  return m ? `rgb(${m[1]}, ${m[2]}, ${m[3]})` : null;
}

function parseTuple(str) {
  const m = str.match(/\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/);
  return m ? { x: parseInt(m[1], 10), y: parseInt(m[2], 10) } : null;
}

function runAirScript(code) {
  if (!airsOutput) return;
  airsOutput.innerHTML = "";
  logConsole("> aiga test.airs -o Game.exe -nc -maxwin 1", true);

  airState = {
    bg: "rgb(20, 25, 40)",
    labels: [],
    frames: [],
    buttons: [],
    checkboxes: [],
    sliders: [],
    progressBars: [],
    circles: [],
    particles: [],
    keys: {},
    score: 100,
    collisionCooldown: 0
  };

  const vars = {};
  const objects = {};
  const lines = code.split("\n");

  function evalValue(raw) {
    let expr = raw.trim();
    if (expr.startsWith('"') && expr.endsWith('"') && !expr.includes("+")) {
      return expr.slice(1, -1);
    }
    if (expr.includes("+") && expr.includes('"')) {
      return expr
        .split("+")
        .map((part) => {
          const p = part.trim();
          if (p.startsWith('"') && p.endsWith('"')) return p.slice(1, -1);
          return vars[p] !== undefined ? vars[p] : p;
        })
        .join("");
    }
    expr = expr.replace(/pow\(\s*(\d+)\s*,\s*(\d+)\s*\)/gi, (_, a, b) => Math.pow(+a, +b));
    expr = expr.replace(/Random\(\s*(\d+)\s*,\s*(\d+)\s*\)/gi, (_, min, max) =>
      Math.floor(Math.random() * (+max - +min + 1)) + +min
    );

    for (const [k, v] of Object.entries(vars)) {
      if (typeof v === "number") {
        expr = expr.replace(new RegExp(`\\b${k}\\b`, "g"), v);
      }
    }
    if (/^[0-9+\-*/%().\s]+$/.test(expr)) {
      try {
        return Function(`"use strict"; return (${expr})`)();
      } catch {
        return 0;
      }
    }
    if (expr === "true") return true;
    if (expr === "false") return false;
    return vars[expr] !== undefined ? vars[expr] : expr;
  }

  function execBlock(blockLines) {
    let idx = 0;
    while (idx < blockLines.length) {
      const line = blockLines[idx].trim();
      if (!line || line.startsWith("//") || line.startsWith("#")) {
        idx++;
        continue;
      }

      const askMatch = line.match(/^ask\(\s*"([^"]*)"\s*(?:,\s*([a-zA-Z0-9_]+))?\s*\)/i);
      if (askMatch) {
        const answer = prompt(askMatch[1], askMatch[2] && vars[askMatch[2]] ? vars[askMatch[2]] : "Player1");
        if (askMatch[2] && answer !== null) vars[askMatch[2]] = answer;
        idx++;
        continue;
      }

      const writeMatch = line.match(/^Write\((.*)\)$/i);
      if (writeMatch) {
        logConsole(String(evalValue(writeMatch[1])));
        idx++;
        continue;
      }

      if (/^KeepOpen\(\)/i.test(line)) {
        logConsole("[AIR 1.4.0 Runtime] KeepOpen() active.", true);
        idx++;
        continue;
      }

      const createMatch = line.match(/^(?:var\s+)?([a-zA-Z0-9_]+)\s*=\s*(SetDisplay|drawLabel|drawFrame|drawButton|drawTextBox|drawCheckBox|drawSlider|drawProgressBar|drawCircle)\(\)/i);
      if (createMatch) {
        const [, objName, fn] = createMatch;
        const type = fn.toLowerCase();
        const obj = { name: objName, type, x: 60, y: 60, w: 120, h: 40, text: objName, value: 50, checked: true, color: "#fff", fillColor: "rgb(0,220,120)" };
        objects[objName] = obj;
        if (type === "drawlabel") airState.labels.push(obj);
        if (type === "drawframe") airState.frames.push(obj);
        if (type === "drawbutton") airState.buttons.push(obj);
        if (type === "drawcheckbox") airState.checkboxes.push(obj);
        if (type === "drawslider") airState.sliders.push(obj);
        if (type === "drawprogressbar") airState.progressBars.push(obj);
        if (type === "drawcircle") airState.circles.push(obj);
        idx++;
        continue;
      }

      const propMatch = line.match(/^([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)\s*=\s*(.+)$/);
      if (propMatch && objects[propMatch[1]]) {
        const [, objName, prop, valRaw] = propMatch;
        const obj = objects[objName];
        const p = prop.toLowerCase();
        if (p === "title" && displayTitleText) displayTitleText.textContent = valRaw.replace(/"/g, "");
        if (p === "bgcolour") {
          const c = parseRgb(valRaw);
          if (c) {
            if (obj.type === "setdisplay") airState.bg = c;
            else obj.color = c;
          }
        }
        if (p === "textcolor" || p === "fillcolor") {
          const c = parseRgb(valRaw);
          if (c) obj.fillColor = c;
        }
        if (p === "position") {
          const t = parseTuple(valRaw);
          if (t) { obj.x = t.x; obj.y = t.y; }
        }
        if (p === "size") {
          const t = parseTuple(valRaw);
          if (t) { obj.w = t.x; obj.h = t.y; }
        }
        if (p === "text") obj.text = valRaw.replace(/"/g, "");
        if (p === "checked") obj.checked = valRaw.trim() === "true";
        if (p === "value") obj.value = parseFloat(valRaw) || 0;
        idx++;
        continue;
      }

      const incMatch = line.match(/^([a-zA-Z0-9_]+)\+\+$/);
      if (incMatch) {
        vars[incMatch[1]] = (vars[incMatch[1]] || 0) + 1;
        idx++;
        continue;
      }

      const loopMatch = line.match(/^loop\s*\((\d+)\)\s*\{$/i);
      if (loopMatch) {
        const count = Math.min(parseInt(loopMatch[1], 10), 25);
        const inner = [];
        idx++;
        while (idx < blockLines.length && blockLines[idx].trim() !== "}") {
          inner.push(blockLines[idx]);
          idx++;
        }
        for (let c = 0; c < count; c++) execBlock(inner);
        idx++;
        continue;
      }

      const ifMatch = line.match(/^if\s*\((.+)\)\s*\{$/i);
      if (ifMatch) {
        let cond = ifMatch[1];
        for (const [k, v] of Object.entries(vars)) {
          cond = cond.replace(new RegExp(`\\b${k}\\b`, "g"), JSON.stringify(v));
        }
        let passed = false;
        try { passed = Boolean(Function(`"use strict"; return (${cond})`)()); } catch {}
        const inner = [];
        idx++;
        while (idx < blockLines.length && blockLines[idx].trim() !== "}") {
          inner.push(blockLines[idx]);
          idx++;
        }
        if (passed) execBlock(inner);
        idx++;
        continue;
      }

      const varMatch = line.match(/^(?:var\s+)?([a-zA-Z0-9_]+)\s*=\s*(.+)$/);
      if (varMatch) {
        vars[varMatch[1]] = evalValue(varMatch[2]);
      }

      idx++;
    }
  }

  execBlock(lines);
}
if (airRenderCanvas) {
  const rctx = airRenderCanvas.getContext("2d");

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      if (document.activeElement !== airsCodeInput) e.preventDefault();
      airState.keys[e.key] = true;
    }
  });
  window.addEventListener("keyup", (e) => {
    airState.keys[e.key] = false;
  });

  airRenderCanvas.addEventListener("click", (e) => {
    const rect = airRenderCanvas.getBoundingClientRect();
    const scaleX = airRenderCanvas.width / rect.width;
    const scaleY = airRenderCanvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    // Check Button clicks (MouseClicked(button))
    airState.buttons.forEach((btn) => {
      if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
        airState.score++;
        logConsole(`Button clicked! Score: ${airState.score}`);
        for (let i = 0; i < 18; i++) {
          airState.particles.push({
            x: btn.x + btn.w / 2,
            y: btn.y + btn.h / 2,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 1.0
          });
        }
      }
    });

    // Check Checkbox toggle
    airState.checkboxes.forEach((cb) => {
      if (mx >= cb.x && mx <= cb.x + 22 && my >= cb.y && my <= cb.y + 22) {
        cb.checked = !cb.checked;
        logConsole(`Checkbox Checked: ${cb.checked}`);
      }
    });

    // Check Slider drag/click
    airState.sliders.forEach((sl) => {
      if (mx >= sl.x && mx <= sl.x + 150 && my >= sl.y - 10 && my <= sl.y + 20) {
        sl.value = Math.round(((mx - sl.x) / 150) * 100);
        airState.progressBars.forEach((pb) => (pb.value = sl.value));
        logConsole(`Slider Value: ${sl.value}`);
      }
    });
  });

  function renderAirFrame() {
    rctx.fillStyle = airState.bg;
    rctx.fillRect(0, 0, airRenderCanvas.width, airRenderCanvas.height);

    // Frames (UIGradient + UICorner)
    airState.frames.forEach((fr) => {
      const grad = rctx.createLinearGradient(fr.x, fr.y, fr.x + fr.w, fr.y + fr.h);
      grad.addColorStop(0, "rgba(0, 100, 255, 0.25)");
      grad.addColorStop(1, "rgba(150, 0, 255, 0.25)");
      rctx.fillStyle = fr.color || "rgb(35, 45, 65)";
      rctx.beginPath();
      rctx.roundRect(fr.x, fr.y, fr.w, fr.h, 12);
      rctx.fill();
      rctx.fillStyle = grad;
      rctx.fill();
      rctx.strokeStyle = "rgba(255,255,255,0.2)";
      rctx.stroke();
    });

    // Labels
    airState.labels.forEach((lb) => {
      rctx.fillStyle = lb.fillColor || "#fff";
      rctx.font = "bold 16px Segoe UI, sans-serif";
      rctx.fillText(lb.text, lb.x, lb.y);
    });

    // Buttons
    airState.buttons.forEach((btn) => {
      rctx.fillStyle = "#ff1e38";
      rctx.beginPath();
      rctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
      rctx.fill();
      rctx.fillStyle = "#fff";
      rctx.font = "bold 13px Segoe UI, sans-serif";
      rctx.fillText(btn.text, btn.x + 22, btn.y + btn.h / 2 + 5);
    });

    // Checkboxes
    airState.checkboxes.forEach((cb) => {
      rctx.strokeStyle = "#fff";
      rctx.strokeRect(cb.x, cb.y, 20, 20);
      if (cb.checked) {
        rctx.fillStyle = "#00dc78";
        rctx.fillRect(cb.x + 4, cb.y + 4, 12, 12);
      }
      rctx.fillStyle = "#ccc";
      rctx.font = "12px Segoe UI";
      rctx.fillText("Enabled", cb.x + 28, cb.y + 15);
    });

    // Sliders
    airState.sliders.forEach((sl) => {
      rctx.fillStyle = "#222";
      rctx.fillRect(sl.x, sl.y, 150, 6);
      const knobX = sl.x + (sl.value / 100) * 150;
      rctx.fillStyle = "#ff1e38";
      rctx.beginPath();
      rctx.arc(knobX, sl.y + 3, 8, 0, Math.PI * 2);
      rctx.fill();
    });

    // Progress Bars
    airState.progressBars.forEach((pb) => {
      rctx.fillStyle = "#1b2234";
      rctx.fillRect(pb.x, pb.y, 150, 14);
      rctx.fillStyle = pb.fillColor || "rgb(0, 220, 120)";
      rctx.fillRect(pb.x, pb.y, (pb.value / 100) * 150, 14);
    });

    // Circles + KeyDown movement + Collides check
    airState.circles.forEach((c) => {
      if (airState.keys["ArrowRight"]) c.x += 3;
      if (airState.keys["ArrowLeft"]) c.x -= 3;
      if (airState.keys["ArrowUp"]) c.y -= 3;
      if (airState.keys["ArrowDown"]) c.y += 3;

      rctx.fillStyle = "#00d4ff";
      rctx.beginPath();
      rctx.arc(c.x, c.y, 16, 0, Math.PI * 2);
      rctx.fill();

      airState.buttons.forEach((btn) => {
        if (
          c.x + 16 > btn.x &&
          c.x - 16 < btn.x + btn.w &&
          c.y + 16 > btn.y &&
          c.y - 16 < btn.y + btn.h &&
          airState.collisionCooldown <= 0
        ) {
          logConsole("Collision! Collides(circle, button) == true");
          airState.collisionCooldown = 45;
        }
      });
    });

    if (airState.collisionCooldown > 0) airState.collisionCooldown--;

    // Particles
    for (let i = airState.particles.length - 1; i >= 0; i--) {
      const p = airState.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03;
      rctx.fillStyle = `rgba(255, 220, 80, ${p.life})`;
      rctx.fillRect(p.x, p.y, 4, 4);
      if (p.life <= 0) airState.particles.splice(i, 1);
    }

    requestAnimationFrame(renderAirFrame);
  }

  requestAnimationFrame(renderAirFrame);
}
if (airsCodeInput && presetSelect) {
  airsCodeInput.value = PRESETS.gui;
  runAirScript(airsCodeInput.value);

  presetSelect.addEventListener("change", () => {
    airsCodeInput.value = PRESETS[presetSelect.value];
    runAirScript(airsCodeInput.value);
  });
}

if (runAirsBtn && airsCodeInput) {
  runAirsBtn.addEventListener("click", () => {
    triggerRedLightning();
    runAirScript(airsCodeInput.value);
  });
}

/* =========================================
   4. INTERACTIVE AIGA CLI BUILDER (DOCS)
   ========================================= */
const cmdPreview = document.getElementById("cmdPreview");
const copyCmdBtn = document.getElementById("copyCmdBtn");

function updateCliCommand() {
  if (!cmdPreview) return;
  const nc = document.getElementById("flagNc")?.checked ? " -nc" : " -c";
  const compress = document.getElementById("flagCompress")?.checked ? " -compress" : "";
  const admin = document.getElementById("flagAdmin")?.checked ? " -admin" : "";
  const run = document.getElementById("flagRun")?.checked ? " -run" : "";
  const icon = document.getElementById("flagIcon")?.checked ? " -icon game.ico" : "";
  const maxwin = document.getElementById("flagMaxWin")?.value ?? "1";

  cmdPreview.textContent = `aiga test.airs -o Game.exe${icon}${nc} -maxwin ${maxwin}${compress}${admin}${run}`;
}

["flagNc", "flagCompress", "flagAdmin", "flagRun", "flagIcon", "flagMaxWin"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("change", updateCliCommand);
});

if (copyCmdBtn && cmdPreview) {
  copyCmdBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(cmdPreview.textContent);
    copyCmdBtn.textContent = "Copied!";
    setTimeout(() => (copyCmdBtn.textContent = "Copy Command"), 1500);
  });
}

/* =========================================
   5. AUTHENTICATION & ACCOUNT SECURITY
   ========================================= */
const authArea = document.getElementById("authArea");
const authModal = document.getElementById("authModal");
const closeModal = document.getElementById("closeModal");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("airs_current_user") || "null");
}

function updateTopbarAuth() {
  if (!authArea) return;
  const user = getCurrentUser();

  if (user) {
    authArea.innerHTML =
      '<div class="user-pill">' +
      '<span>👤 ' + user.username + '</span>' +
      '<button class="btn btn-outline" id="logoutBtn" style="padding:4px 10px;font-size:0.8rem;">Logout</button>' +
      '</div>';

    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("airs_current_user");
      updateTopbarAuth();
      renderAccountPage();
    });
  } else if (document.getElementById("authModal")) {
    authArea.innerHTML =
      '<button class="btn btn-outline" id="openLoginBtn">Login</button>' +
      '<button class="btn btn-primary" id="openRegisterBtn">Register</button>';

    document.getElementById("openLoginBtn").addEventListener("click", () => openAuthModal("login"));
    document.getElementById("openRegisterBtn").addEventListener("click", () => openAuthModal("register"));
  }
}

function openAuthModal(mode) {
  if (!authModal) return;
  authModal.classList.add("show");
  const isReg = mode === "register";
  tabRegister.classList.toggle("active", isReg);
  tabLogin.classList.toggle("active", !isReg);
  registerForm.classList.toggle("hidden", !isReg);
  loginForm.classList.toggle("hidden", isReg);
}

if (closeModal) closeModal.addEventListener("click", () => authModal.classList.remove("show"));
if (tabLogin) tabLogin.addEventListener("click", () => openAuthModal("login"));
if (tabRegister) tabRegister.addEventListener("click", () => openAuthModal("register"));

if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("regUser").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPass").value;
    const err = document.getElementById("regError");

    const users = JSON.parse(localStorage.getItem("airs_users") || "[]");
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      err.textContent = "Username already exists.";
      return;
    }

    const newUser = { username, email, password, twoFA: false, created: new Date().toLocaleDateString() };
    users.push(newUser);
    localStorage.setItem("airs_users", JSON.stringify(users));
    localStorage.setItem("airs_current_user", JSON.stringify(newUser));

    err.textContent = "";
    authModal.classList.remove("show");
    updateTopbarAuth();
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const userInput = document.getElementById("loginUser").value.trim();
    const passInput = document.getElementById("loginPass").value;
    const err = document.getElementById("loginError");

    const users = JSON.parse(localStorage.getItem("airs_users") || "[]");
    const found = users.find(
      (u) =>
        (u.username.toLowerCase() === userInput.toLowerCase() ||
          u.email.toLowerCase() === userInput.toLowerCase()) &&
        u.password === passInput
    );

    if (!found) {
      err.textContent = "Invalid username or password.";
      return;
    }

    localStorage.setItem("airs_current_user", JSON.stringify(found));
    err.textContent = "";
    authModal.classList.remove("show");
    updateTopbarAuth();
  });
}

function renderAccountPage() {
  const section = document.getElementById("accountSection");
  if (!section) return;
  const user = getCurrentUser();

  if (!user) {
    section.innerHTML =
      '<div class="badge">● SECURITY NOTICE</div>' +
      '<h1>Account &amp; <span class="red-glow">Security</span></h1>' +
      '<p class="company-desc">No active session detected. Return to the home page to register or log in.</p>' +
      '<a href="index.html" class="btn btn-primary">Go to Login / Register</a>';
    return;
  }

  section.innerHTML =
    '<div class="badge">● ACCOUNT VERIFIED</div>' +
    '<h1>Account &amp; <span class="red-glow">Security</span></h1>' +
    '<p class="company-desc">Manage your AIRS Official credentials and security preferences.</p>' +
    '<div class="feature-grid">' +
      '<div class="feature-item">' +
        '<h3>Profile Details</h3>' +
        '<p><strong>Username:</strong> ' + user.username + '<br/>' +
        '<strong>Email:</strong> ' + user.email + '<br/>' +
        '<strong>Joined:</strong> ' + user.created + '</p>' +
      '</div>' +
      '<div class="feature-item">' +
        '<h3>Security Controls</h3>' +
        '<p>Two-Factor Shield: <strong>' + (user.twoFA ? "ENABLED" : "OFF") + '</strong></p><br/>' +
        '<button class="btn btn-primary btn-sm" id="toggle2faBtn">' + (user.twoFA ? "Disable 2FA" : "Enable 2FA") + '</button>' +
      '</div>' +
    '</div>';

  document.getElementById("toggle2faBtn").addEventListener("click", () => {
    user.twoFA = !user.twoFA;
    localStorage.setItem("airs_current_user", JSON.stringify(user));
    renderAccountPage();
  });
}

updateTopbarAuth();
renderAccountPage();
