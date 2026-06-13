const invitationConfig = {
  title: "春日雅集",
  host: "林间工作室 敬邀",
  heroLine: "邀您共赴一场温柔相聚",
  dateLabel: "2026 / 06 / 28  18:30",
  dateISO: "2026-06-28",
  sealText: "诚邀",
  introTitle: "诚挚邀请",
  intro:
    "清风有信，花开有期。我们准备了一场轻松而有仪式感的相聚，愿与您在此刻停下脚步，共享茶香、音乐、交流与晚宴。",
  quote: "一纸邀请，载不尽期待；一场相见，刚好把美好说完整。",
  scheduleTitle: "活动流程",
  scheduleNote: "实际时间可按现场节奏微调",
  schedule: [
    { time: "18:00", title: "嘉宾签到", detail: "迎宾茶点与留影" },
    { time: "18:30", title: "开场致意", detail: "主办方欢迎与活动介绍" },
    { time: "19:00", title: "主题分享", detail: "灵感交流与圆桌片刻" },
    { time: "20:00", title: "雅集晚宴", detail: "音乐、餐叙与自由交流" },
  ],
  infoTitle: "时间地点",
  time: "2026年6月28日 18:30",
  locationName: "湖畔花园宴会厅",
  address: "杭州市西湖区满觉陇路 88 号",
  contact: "138-0000-0000",
  mapUrl: "https://uri.amap.com/search?keyword=%E6%9D%AD%E5%B7%9E%E5%B8%82%E8%A5%BF%E6%B9%96%E5%8C%BA%E6%BB%A1%E8%A7%89%E9%99%87%E8%B7%AF88%E5%8F%B7",
  rsvpTitle: "回执确认",
  rsvpNote: "请留下您的到场信息",
};

const state = {
  current: 0,
  isFlipping: false,
  startX: 0,
  startY: 0,
  audioContext: null,
  musicTimer: null,
  musicOn: false,
};

const book = document.querySelector("#book");
const dots = document.querySelector("#pageDots");
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const musicBtn = document.querySelector("#musicBtn");
const shareBtn = document.querySelector("#shareBtn");
const toast = document.querySelector("#toast");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[char];
  });
}

function daysUntil(dateISO) {
  const target = new Date(`${dateISO}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((target - today) / 86400000);

  if (Number.isNaN(diff)) return "";
  if (diff < 0) return "期待下次相聚";
  if (diff === 0) return "就是今天";
  return `${diff}天后见`;
}

function buildPages() {
  const countdown = daysUntil(invitationConfig.dateISO);

  return [
    {
      type: "cover",
      html: `
        <article class="content-block transparent">
          <p class="eyebrow">${escapeHtml(invitationConfig.host)}</p>
          <h1 class="title">${escapeHtml(invitationConfig.title)}</h1>
          <p class="subtitle">${escapeHtml(invitationConfig.heroLine)}</p>
          <div class="hero-date"><span>${escapeHtml(invitationConfig.dateLabel)}</span></div>
          <div class="seal"><span>${escapeHtml(invitationConfig.sealText)}</span></div>
          <p class="eyebrow">${escapeHtml(countdown)}</p>
        </article>
      `,
    },
    {
      type: "intro",
      html: `
        <article class="content-block">
          <h2 class="section-heading">${escapeHtml(invitationConfig.introTitle)}</h2>
          <p class="lead">${escapeHtml(invitationConfig.intro)}</p>
          <p class="quote">${escapeHtml(invitationConfig.quote)}</p>
        </article>
      `,
    },
    {
      type: "schedule",
      html: `
        <article class="content-block compact">
          <h2 class="section-heading">${escapeHtml(invitationConfig.scheduleTitle)}</h2>
          <p class="section-note">${escapeHtml(invitationConfig.scheduleNote)}</p>
          <ul class="timeline">
            ${invitationConfig.schedule
              .map(
                (item) => `
                  <li>
                    <span class="time">${escapeHtml(item.time)}</span>
                    <span>
                      <strong>${escapeHtml(item.title)}</strong>
                      <span>${escapeHtml(item.detail)}</span>
                    </span>
                  </li>
                `,
              )
              .join("")}
          </ul>
        </article>
      `,
    },
    {
      type: "info",
      html: `
        <article class="content-block compact">
          <h2 class="section-heading">${escapeHtml(invitationConfig.infoTitle)}</h2>
          <div class="info-list">
            <div class="info-row">
              <span class="info-label">时间</span>
              <span class="info-value">${escapeHtml(invitationConfig.time)}</span>
            </div>
            <div class="info-row">
              <span class="info-label">地点</span>
              <span class="info-value">
                ${escapeHtml(invitationConfig.locationName)}
                <span class="info-extra">${escapeHtml(invitationConfig.address)}</span>
              </span>
            </div>
            <div class="info-row">
              <span class="info-label">联系</span>
              <span class="info-value">${escapeHtml(invitationConfig.contact)}</span>
            </div>
          </div>
          <div class="action-row">
            <button class="text-btn primary" type="button" data-action="map">打开地图</button>
            <button class="text-btn" type="button" data-action="phone">拨打电话</button>
          </div>
        </article>
      `,
    },
    {
      type: "rsvp",
      html: `
        <article class="content-block compact">
          <h2 class="section-heading">${escapeHtml(invitationConfig.rsvpTitle)}</h2>
          <p class="section-note">${escapeHtml(invitationConfig.rsvpNote)}</p>
          <form class="rsvp-form" id="rsvpForm">
            <label class="field">
              <span>姓名</span>
              <input name="name" autocomplete="name" placeholder="请输入姓名" required />
            </label>
            <label class="field">
              <span>电话</span>
              <input name="phone" inputmode="tel" autocomplete="tel" placeholder="请输入电话" />
            </label>
            <label class="field">
              <span>人数</span>
              <select name="guests">
                <option value="1">1位</option>
                <option value="2">2位</option>
                <option value="3">3位</option>
                <option value="4">4位</option>
              </select>
            </label>
            <label class="field">
              <span>备注</span>
              <textarea name="note" rows="2" placeholder="饮食偏好或其他说明"></textarea>
            </label>
            <button class="text-btn primary" type="submit">提交回执</button>
            <p class="form-status" id="formStatus"></p>
          </form>
        </article>
      `,
    },
  ];
}

function render() {
  const pages = buildPages();

  book.innerHTML = pages
    .map(
      (page, index) => `
        <section class="page page-${page.type}" data-page="${index}">
          ${page.html}
        </section>
      `,
    )
    .join("");

  dots.innerHTML = pages
    .map(
      (_, index) => `
        <button class="page-dot" type="button" data-page-dot="${index}" aria-label="第${index + 1}页"></button>
      `,
    )
    .join("");

  updatePages();
}

function updatePages() {
  const pages = [...book.querySelectorAll(".page")];
  const dotItems = [...dots.querySelectorAll(".page-dot")];

  pages.forEach((page, index) => {
    page.classList.toggle("is-current", index === state.current);
    page.classList.toggle("is-before", index < state.current);
    page.classList.toggle("is-after", index > state.current);
  });

  dotItems.forEach((dot, index) => {
    dot.classList.toggle("is-active", index === state.current);
    dot.setAttribute("aria-current", index === state.current ? "page" : "false");
  });

  prevBtn.disabled = state.current === 0;
  nextBtn.disabled = state.current === pages.length - 1;
}

function goToPage(target) {
  const pageCount = book.querySelectorAll(".page").length;
  const next = Math.max(0, Math.min(target, pageCount - 1));

  if (next === state.current || state.isFlipping) return;

  state.current = next;
  state.isFlipping = true;
  updatePages();
  window.setTimeout(() => {
    state.isFlipping = false;
  }, 780);
}

function nextPage() {
  goToPage(state.current + 1);
}

function prevPage() {
  goToPage(state.current - 1);
}

function isInteractiveTarget(target) {
  return Boolean(target.closest("button, input, select, textarea, a"));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1800);
}

function submitRsvp(form) {
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const status = form.querySelector("#formStatus");

  if (!name) {
    status.textContent = "请先填写姓名。";
    return;
  }

  const payload = {
    name,
    phone: String(formData.get("phone") || "").trim(),
    guests: String(formData.get("guests") || "1"),
    note: String(formData.get("note") || "").trim(),
    submittedAt: new Date().toISOString(),
  };

  localStorage.setItem("h5InvitationRsvp", JSON.stringify(payload));
  status.textContent = `${name}，回执已确认，期待相见。`;
  showToast("回执已保存");
}

function openMap() {
  window.open(invitationConfig.mapUrl, "_blank", "noopener,noreferrer");
}

function callHost() {
  window.location.href = `tel:${invitationConfig.contact.replace(/[^\d+]/g, "")}`;
}

async function shareInvite() {
  const shareData = {
    title: `${invitationConfig.title}邀请函`,
    text: `${invitationConfig.heroLine} ${invitationConfig.dateLabel}`,
    url: window.location.href,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast("链接已复制");
  } catch {
    const input = document.createElement("input");
    input.value = window.location.href;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    input.remove();
    showToast("链接已复制");
  }
}

function playTone() {
  const ctx = state.audioContext;
  const notes = [523.25, 659.25, 783.99, 659.25];
  const note = notes[Math.floor(Math.random() * notes.length)];
  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(note, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.035, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + 1.3);
}

async function toggleMusic() {
  if (!state.audioContext) {
    state.audioContext = new AudioContext();
  }

  if (state.audioContext.state === "suspended") {
    await state.audioContext.resume();
  }

  state.musicOn = !state.musicOn;
  musicBtn.classList.toggle("is-active", state.musicOn);

  if (state.musicOn) {
    playTone();
    state.musicTimer = window.setInterval(playTone, 2300);
    showToast("音乐已开启");
  } else {
    window.clearInterval(state.musicTimer);
    showToast("音乐已关闭");
  }
}

book.addEventListener("pointerdown", (event) => {
  if (isInteractiveTarget(event.target)) return;
  state.startX = event.clientX;
  state.startY = event.clientY;
});

book.addEventListener("pointerup", (event) => {
  if (isInteractiveTarget(event.target)) return;
  const diffX = event.clientX - state.startX;
  const diffY = event.clientY - state.startY;

  if (Math.abs(diffY) < 54 || Math.abs(diffY) < Math.abs(diffX)) return;
  if (diffY < 0) nextPage();
  if (diffY > 0) prevPage();
});

book.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    if (Math.abs(event.deltaY) < 24) return;
    if (event.deltaY > 0) nextPage();
    if (event.deltaY < 0) prevPage();
  },
  { passive: false },
);

document.addEventListener("keydown", (event) => {
  if (isInteractiveTarget(event.target)) return;

  if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
    event.preventDefault();
    nextPage();
  }

  if (event.key === "ArrowUp" || event.key === "PageUp") {
    event.preventDefault();
    prevPage();
  }
});

prevBtn.addEventListener("click", prevPage);
nextBtn.addEventListener("click", nextPage);
musicBtn.addEventListener("click", toggleMusic);
shareBtn.addEventListener("click", shareInvite);

dots.addEventListener("click", (event) => {
  const button = event.target.closest("[data-page-dot]");
  if (!button) return;
  goToPage(Number(button.dataset.pageDot));
});

book.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  if (button.dataset.action === "map") openMap();
  if (button.dataset.action === "phone") callHost();
});

book.addEventListener("submit", (event) => {
  if (event.target.id !== "rsvpForm") return;
  event.preventDefault();
  submitRsvp(event.target);
});

render();
