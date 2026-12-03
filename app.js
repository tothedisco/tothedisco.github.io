// 예식일 설정 (연, 월(1~12), 일)
const WEDDING_YEAR = 2027;
const WEDDING_MONTH = 3;
const WEDDING_DAY = 20;

// 1. 토스트 알림
let toastTimer;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
}

// 2. 클립보드 복사
async function copyText(text, successMsg = "복사되었습니다.") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    showToast("복사에 실패했습니다.");
  }
}

document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", () => {
    copyText(btn.dataset.copy, `${btn.dataset.copy} 복사됨`);
  });
});

document.getElementById("shareBtn").addEventListener("click", () => {
  copyText(window.location.href, "청첩장 링크가 복사되었습니다.");
});

// 3. 달력 & D-Day 렌더
function renderCalendar() {
  const grid = document.getElementById("calendarGrid");
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  weekdays.forEach((day, idx) => {
    const cell = document.createElement("div");
    cell.className = "cal-cell cal-head" + (idx === 0 ? " cal-sun" : idx === 6 ? " cal-sat" : "");
    cell.textContent = day;
    grid.appendChild(cell);
  });

  const firstDay = new Date(WEDDING_YEAR, WEDDING_MONTH - 1, 1).getDay();
  const lastDate = new Date(WEDDING_YEAR, WEDDING_MONTH, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    grid.appendChild(document.createElement("div"));
  }

  for (let d = 1; d <= lastDate; d++) {
    const cell = document.createElement("div");
    const dow = (firstDay + d - 1) % 7;
    cell.className = "cal-cell" + (dow === 0 ? " cal-sun" : dow === 6 ? " cal-sat" : "");
    if (d === WEDDING_DAY) cell.classList.add("cal-target");
    cell.textContent = d;
    grid.appendChild(cell);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(WEDDING_YEAR, WEDDING_MONTH - 1, WEDDING_DAY);
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  const ddayEl = document.getElementById("ddayCount");
  if (diff > 0) ddayEl.textContent = `D-${diff}`;
  else if (diff === 0) ddayEl.textContent = "D-DAY";
  else ddayEl.textContent = `D+${Math.abs(diff)}`;
}
renderCalendar();

// 4. 계좌 아코디언
document.querySelectorAll(".acc-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const parent = trigger.closest(".accordion");
    const isOpen = parent.classList.toggle("open");
    trigger.setAttribute("aria-expanded", String(isOpen));
  });
});

// 5. 모달 (연락처 & 사진 라이트박스)
document.getElementById("contactBtn").addEventListener("click", () => {
  document.getElementById("contactModal").hidden = false;
});

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.close).hidden = true;
  });
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
});

const galleryCards = [...document.querySelectorAll(".gallery-card")];
let currentPhotoIdx = 0;

function openLightbox(idx) {
  currentPhotoIdx = (idx + galleryCards.length) % galleryCards.length;
  const card = galleryCards[currentPhotoIdx];
  const img = document.getElementById("lightboxImg");
  img.src = card.dataset.src;
  img.alt = card.querySelector("img")?.alt || "";
  document.getElementById("lightboxCaption").textContent = card.dataset.caption;
  document.getElementById("lightboxModal").hidden = false;
}

galleryCards.forEach((card, idx) => {
  card.addEventListener("click", () => openLightbox(idx));
});

document.getElementById("lightboxPrev").addEventListener("click", () => {
  openLightbox(currentPhotoIdx - 1);
});

document.getElementById("lightboxNext").addEventListener("click", () => {
  openLightbox(currentPhotoIdx + 1);
});

let touchStartX = 0;
const lightboxStage = document.querySelector(".lightbox-stage");
lightboxStage.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });
lightboxStage.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 40) openLightbox(currentPhotoIdx + (dx < 0 ? 1 : -1));
});

// 6. 스크롤 페이드인
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".fade-in:not(.visible)").forEach((el) => fadeObserver.observe(el));

// 8. 봄 꽃잎 애니메이션
(function initPetals() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("petalCanvas");
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = canvas.width = rect.width || Math.min(window.innerWidth, 430);
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const petals = Array.from({ length: 14 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 4 + Math.random() * 4,
    vy: 0.45 + Math.random() * 0.6,
    vx: -0.25 + Math.random() * 0.5,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.02,
    alpha: 0.35 + Math.random() * 0.3
  }));

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
      p.angle += p.spin;
      if (p.y > h + 12) {
        p.y = -12;
        p.x = Math.random() * w;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = `rgba(235, 182, 180, ${p.alpha})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(tick);
  }
  tick();
})();

// 9. 간단한 Web Audio API 피아노 아르페지오 BGM
let audioCtx = null;
let bgmTimer = null;
let isPlaying = false;
const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63]; // Cmaj7
let noteIdx = 0;

function playNote(freq) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.4);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 1.45);
}

document.getElementById("bgmBtn").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  const label = btn.querySelector(".bgm-label");
  if (!isPlaying) {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    isPlaying = true;
    btn.classList.add("playing");
    label.textContent = "BGM ON";
    playNote(notes[noteIdx++ % notes.length]);
    bgmTimer = setInterval(() => playNote(notes[noteIdx++ % notes.length]), 700);
  } else {
    isPlaying = false;
    clearInterval(bgmTimer);
    btn.classList.remove("playing");
    label.textContent = "BGM OFF";
  }
});
