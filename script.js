// ================= INIT =================
window.addEventListener("DOMContentLoaded", () => {

  // ===== ELEMENTS =====
  const header = document.getElementById("header");
  const nav = document.getElementById("navbar");
  const glow = document.querySelector(".cursor-glow");
  const progressBar = document.getElementById("progress-bar");
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll("nav a");
  const timeline = document.querySelector(".timeline");

  // ===== TYPING =====
  const text = "Connecting to secure network...";
  let i = 0;
  function typing() {
    const el = document.querySelector(".typing");
    if (!el) return;
    if (i < text.length) {
      el.innerHTML += text.charAt(i);
      i++;
      setTimeout(typing, 50);
    }
  }
  typing();

// ===== CURSOR GLOW (PC + MOBILE + SMOOTH) =====
if (glow) {

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let targetX = x;
  let targetY = y;

  // PC
  document.addEventListener("mousemove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  // MOBILE
  document.addEventListener("touchmove", (e) => {
    const touch = e.touches[0];
    targetX = touch.clientX;
    targetY = touch.clientY;
  });

  // SMOOTH FOLLOW (LERP)
  function animateGlow() {
    x += (targetX - x) * 0.1;
    y += (targetY - y) * 0.1;

    glow.style.left = x + "px";
    glow.style.top = y + "px";

    requestAnimationFrame(animateGlow);
  }

  animateGlow();
}

  // ===== SCROLL EVENTS (GOM LẠI 1 CHỖ) =====
  window.addEventListener("scroll", () => {

    // header + nav
    if (header && nav) {
      if (window.scrollY > 100) {
        header.classList.add("shrink");
        nav.classList.add("show");
      } else {
        header.classList.remove("shrink");
        nav.classList.remove("show");
      }

      header.style.opacity = 1 - window.scrollY / 500;
      header.style.transform = `translateY(${window.scrollY * 0.3}px)`;
    }

    // reveal
    document.querySelectorAll(".reveal").forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight - 100) {
        el.classList.add("active");
      }
    });

    // progress bar
    if (progressBar) {
      const scrollTop = window.scrollY;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      progressBar.style.width = (scrollTop / docHeight) * 100 + "%";
    }

    // timeline
    if (timeline) {
      const top = timeline.getBoundingClientRect().top;
      if (top < window.innerHeight - 100) {
        timeline.classList.add("active");
      }
    }

    // navbar highlight
    let current = "";
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) {
        current = sec.id;
      }
    });

    navLinks.forEach(a => {
      a.classList.remove("active");
      if (a.getAttribute("href") === "#" + current) {
        a.classList.add("active");
      }
    });

  });

// ================= GLOBE =================
const canvas = document.getElementById("globe");
if (!canvas) return;

const ctx = canvas.getContext("2d");

// ===== RESIZE (RETINA) =====
function resizeCanvas() {
  const scale = window.devicePixelRatio;

  canvas.width = canvas.offsetWidth * scale;
  canvas.height = 400 * scale;

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ===== DATA =====
let dots = [];
const numDots = 150;
const radius = 150;

let angle = 0;
let glowPhase = 0;
let running = true;

let pulses = [];

setInterval(() => {
  pulses.push({
    start: Math.floor(Math.random() * dots.length),
    end: Math.floor(Math.random() * dots.length),
    progress: 0
  });
}, 800);

// ===== CREATE DOTS =====
for (let i = 0; i < numDots; i++) {
  const theta = Math.random() * Math.PI;
  const phi = Math.random() * 2 * Math.PI;

  dots.push({
    x: radius * Math.sin(theta) * Math.cos(phi),
    y: radius * Math.sin(theta) * Math.sin(phi),
    z: radius * Math.cos(theta)
  });
}

// ===== OVERLAY TEXT =====
const overlayText = document.getElementById("overlay-text");

if (overlayText) {
  const messages = [
    "Initializing network...",
    "Connecting to proxy nodes...",
    "Routing traffic...",
    "Encrypting request...",
    "Connection established"
  ];

  let msgIndex = 0;

  setInterval(() => {
    overlayText.textContent = messages[msgIndex];
    msgIndex = (msgIndex + 1) % messages.length;
  }, 2000);
}

// ===== DETECT VIEWPORT =====
window.addEventListener("scroll", () => {
  const rect = canvas.getBoundingClientRect();
  running = rect.top < window.innerHeight && rect.bottom > 0;
});

// ===== DRAW =====
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (running) {
    angle += 0.01;
    glowPhase += 0.1;

    let projected = [];

    // ===== DOTS =====
    dots.forEach(dot => {
      const x = dot.x * Math.cos(angle) - dot.z * Math.sin(angle);
      const z = dot.x * Math.sin(angle) + dot.z * Math.cos(angle);

      const scale = 300 / (300 + z);

      const x2d = x * scale + canvas.offsetWidth / 2;
      const y2d = dot.y * scale + 200;

      projected.push({ x: x2d, y: y2d });

      const glow = Math.sin(glowPhase + dot.x) * 0.5 + 0.5;

      ctx.beginPath();
      ctx.arc(x2d, y2d, 2 + glow * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,255,255,${0.5 + glow})`;
      ctx.fill();
    });

// ===== NETWORK LINES =====
for (let i = 0; i < projected.length; i++) {
  for (let j = i + 1; j < projected.length; j++) {

    const dx = projected[i].x - projected[j].x;
    const dy = projected[i].y - projected[j].y;
    const dist = Math.sqrt(dx*dx + dy*dy);

    if (dist < 50) {
      ctx.strokeStyle = "rgba(0,255,255,0.05)";
      ctx.beginPath();
      ctx.moveTo(projected[i].x, projected[i].y);
      ctx.lineTo(projected[j].x, projected[j].y);
      ctx.stroke();
    }
  }
}

// ===== DATA FLOW =====
pulses.forEach(p => {
  p.progress += 0.02;

  if (p.progress >= 1) return;

  const a = projected[p.start];
  const b = projected[p.end];

  if (!a || !b) return;

  const x = a.x + (b.x - a.x) * p.progress;
  const y = a.y + (b.y - a.y) * p.progress;

  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fillStyle = "cyan";
  ctx.fill();
});

// xoá pulse cũ
pulses = pulses.filter(p => p.progress < 1);

  } 

  requestAnimationFrame(draw);
} 

draw();
});