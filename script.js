const T = {
  en: {
    hi: "Hi, I'm MehdiNeox 👋🏻🙂",
    aboutT: "About me :",
    about: "I'm Mehdi, a beginner front-end developer. I'm learning <span class='t-html'>HTML</span>, <span class='t-css'>CSS</span> and <span class='t-js'>JavaScript</span>, and I build my own projects step by step. I'm also interested in game development. This site is where I share my progress.",
    learn: "Things I need to learn : 📚",
    dv: "code is not just lines, It's <strong>developer</strong> art. 🪴",
    copy: "© CopyRight 2026 MehdiNeox",
    fabAria: "Contact me",
    fabTg: "Telegram",
    fabGh: "GitHub",
    fabMail: "Email",
    fabDonate: "Donate",
    lines: [
      "I'm a young web developer. 💫",
      "I am a front-end developer. 🏝️",
      "I strive to create the best. 👑",
      "Interest in game development. 🎮",
      "I'm learning. 📚"
    ]
  },
  fa: {
    hi: "سلام، من مهدی‌نئوکس هستم 🙂👋🏻",
    aboutT: "درباره من :",
    about: "من مهدی هستم، یک برنامه‌نویس فرانت‌اند مبتدی. در حال یادگیری <span class='t-html'>HTML</span> و <span class='t-css'>CSS</span> و <span class='t-js'>JavaScript</span> هستم و قدم‌به‌قدم پروژه‌های خودم را می‌سازم. به توسعه بازی هم علاقه دارم. این سایت جایی است که پیشرفتم را در آن نشان می‌دهم.",
    learn: "چیزهایی که باید یاد بگیرم : 📚",
    dv: "کد فقط چند خط نیست، هنرِ <strong>برنامه‌نویس</strong> است. 🪴",
    copy: "© کپی‌رایت ۲۰۲۶ مهدی‌نئوکس",
    fabAria: "ارتباط با من",
    fabTg: "تلگرام",
    fabGh: "گیت‌هاب",
    fabMail: "ایمیل",
    fabDonate: "حمایت",
    lines: [
      "من یک توسعه‌دهنده وب جوان هستم. 💫",
      "من توسعه‌دهنده فرانت‌اند هستم. 🏝️",
      "تلاش می‌کنم بهترین‌ها را بسازم. 👑",
      "به توسعه بازی علاقه دارم. 🎮",
      "در حال یادگیری‌ام. 📚"
    ]
  }
};

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mm = (q) => window.matchMedia && window.matchMedia(q).matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* ---------- Theme ---------- */
/* Saved manual choice is valid for 24 hours, then auto mode comes back */
function savedTheme() {
  const v = (store.get("theme") || "").split("|");
  const fresh = Date.now() - Number(v[1]) < 864e5;
  return (v[0] === "dark" || v[0] === "light") && fresh ? v[0] : null;
}

/* Auto: system dark -> dark, otherwise by time of day (6:00-18:00 light) */
function autoTheme() {
  if (mm("(prefers-color-scheme: dark)")) return "dark";
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? "light" : "dark";
}

function setTheme(theme, save) {
  root.dataset.theme = theme;
  const dark = theme === "dark";
  $("#themeSwitch").setAttribute("aria-checked", String(dark));
  $("#themeSwitch").setAttribute("aria-label", dark ? "Dark mode" : "Light mode");
  $("#metaTheme").setAttribute("content", dark ? "#080B0A" : "#dde1e6");
  if (save) store.set("theme", theme + "|" + Date.now());
}

/* ---------- Language + typing ---------- */
let lang = "en";
let timer, li = 0, ci = 0, deleting = false;
const typed = $("#typed");

function wait(ms) { timer = setTimeout(type, ms); }

function type() {
  const chars = Array.from(T[lang].lines[li]);
  if (!deleting) {
    ci++;
    typed.textContent = chars.slice(0, ci).join("");
    if (ci === chars.length) { deleting = true; return wait(1500); }
    wait(80);
  } else {
    ci--;
    typed.textContent = chars.slice(0, ci).join("");
    if (ci === 0) { deleting = false; li = (li + 1) % T[lang].lines.length; return wait(400); }
    wait(40);
  }
}

function restartTyping() {
  clearTimeout(timer);
  li = 0; ci = 0; deleting = false;
  if (reduced) { typed.textContent = T[lang].lines[0]; return; }
  typed.textContent = "";
  type();
}

function setLang(l, save) {
  lang = l;
  root.lang = l;
  root.dir = l === "fa" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = T[l][el.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = T[l][el.dataset.i18nHtml]; });
  $("#langSwitch").setAttribute("aria-checked", String(l === "fa"));
  $("#langSwitch").setAttribute("aria-label", l === "fa" ? "Persian" : "English");
  $("#langKnob").textContent = l === "fa" ? "FA" : "EN";
  $("#fabBtn").setAttribute("aria-label", T[l].fabAria);
  if (save) store.set("lang", l);
  tickClock();
  restartTyping();
}

/* ---------- Clock, greeting and time-of-day sky ---------- */
const clockTime = $("#clockTime");
const clockHello = $("#clockHello");
const GREET = {
  en: { morning: "Good morning", noon: "Good afternoon", evening: "Good evening", night: "Good evening" },
  fa: { morning: "صبح بخیر", noon: "ظهر بخیر", evening: "عصر بخیر", night: "شب بخیر" }
};
const num = (s) => (lang === "fa" ? String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(s));
const pad = (n) => String(n).padStart(2, "0");

// morning 5-12, noon 12-16, evening 16-20, night 20-5
function period(h) {
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 16) return "noon";
  if (h >= 16 && h < 20) return "evening";
  return "night";
}

function tickClock() {
  const d = new Date();
  const p = period(d.getHours());
  clockTime.textContent = num(pad(d.getHours()) + " : " + pad(d.getMinutes()) + " : " + pad(d.getSeconds()));
  clockHello.textContent = GREET[lang][p];
  if (root.dataset.time !== p) root.dataset.time = p;
}
setInterval(tickClock, 1000);

/* ---------- Events ---------- */
$("#themeSwitch").addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
});

$("#langSwitch").addEventListener("click", () => {
  setLang(lang === "en" ? "fa" : "en", true);
});

/* Follow system theme changes unless the user picked one manually */
if (window.matchMedia) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => { if (!savedTheme()) setTheme(autoTheme(), false); };
  if (mq.addEventListener) mq.addEventListener("change", onChange);
}
setInterval(() => { if (!savedTheme()) setTheme(autoTheme(), false); }, 600000); // re-check every 10 min

/* ---------- Contact menu (FAB) ---------- */
const fab = $("#fab");
const fabBtn = $("#fabBtn");

function setFab(open) {
  fab.classList.toggle("open", open);
  fabBtn.setAttribute("aria-expanded", String(open));
}

fabBtn.addEventListener("click", () => setFab(!fab.classList.contains("open")));
$("#fabMenu").addEventListener("click", (e) => { if (e.target.closest("a")) setFab(false); });
document.addEventListener("click", (e) => { if (!fab.contains(e.target)) setFab(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setFab(false); });

/* ---------- Start ---------- */
setTheme(savedTheme() || autoTheme(), false);
const savedLang = store.get("lang");
const deviceLang = (navigator.language || "en").toLowerCase().startsWith("fa") ? "fa" : "en";
setLang(savedLang === "fa" || savedLang === "en" ? savedLang : deviceLang, false);
