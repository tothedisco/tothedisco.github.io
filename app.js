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

  // D-Day 계산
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

// 5. 모달 (연락처 & 갤러리 라이트박스)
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

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    const preview = document.getElementById("lightboxPreview");
    preview.className = "lightbox-preview " + [...item.classList].find((c) => /^g\d$/.test(c));
    preview.innerHTML = item.innerHTML;
    document.getElementById("lightboxCaption").textContent = item.dataset.caption;
    document.getElementById("lightboxModal").hidden = false;
  });
});

// 6. 방명록 (localStorage 저장)
const STORAGE_KEY = "wedding_guestbook_v1";
const defaultMessages = [
  { name: "지훈", msg: "진근아 윤아야 결혼 진심으로 축하해! 행복하게 잘 살아 :)", date: "2026.12.03" },
  { name: "수빈", msg: "두 분 너무 잘 어울려요. 3월에 꼭 축하하러 갈게요!", date: "2026.12.03" }
];

function loadGuests() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultMessages;
  } catch {
    return defaultMessages;
  }
}

function renderGuests() {
  const list = document.getElementById("guestList");
  list.innerHTML = "";
  loadGuests().forEach(({ name, msg, date }) => {
    const li = document.createElement("li");
    li.className = "guest-item";
    const head = document.createElement("div");
    head.className = "guest-item-head";
    head.textContent = name;
    const dateSpan = document.createElement("span");
    dateSpan.textContent = date;
    head.appendChild(dateSpan);

    const body = document.createElement("p");
    body.textContent = msg;
    li.append(head, body);
    list.appendChild(li);
  });
}

document.getElementById("guestForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("guestName").value.trim();
  const msg = document.getElementById("guestMsg").value.trim();
  if (!name || !msg) return;

  const now = new Date();
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
  const items = [{ name, msg, date }, ...loadGuests()];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  e.target.reset();
  renderGuests();
  showToast("축하 메시지가 등록되었습니다.");
});
renderGuests();

// 7. 간단한 Web Audio API 피아노 아르페지오 BGM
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
