const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* ---------- Texts ---------- */
const T = {
  en: {
    appName: "Weather", placeholder: "Search a city...", search: "Search", air: "Air quality",
    hours: "Next hours", days: "Next days", today: "Today", back: "← Back to portfolio",
    credits: 'Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. Air quality: CAMS ENSEMBLE data provider, via Open-Meteo.',
    loading: "Loading...", notFound: "City not found.", error: "Could not load the data. Check your connection (or VPN) and try again.",
    denied: "Location access was denied.", myLoc: "My location",
    feels: "Feels like ", humidity: "Humidity ", wind: "Wind ", kmh: " km/h",
    aqi: ["Good", "Moderate", "Unhealthy for sensitive groups", "Unhealthy", "Very unhealthy", "Hazardous"]
  },
  fa: {
    appName: "آب‌وهوا", placeholder: "جستجوی شهر...", search: "جستجو", air: "کیفیت هوا",
    hours: "ساعت‌های بعد", days: "روزهای بعد", today: "امروز", back: "← بازگشت به پورتفولیو",
    credits: 'داده‌های آب‌وهوا از <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. کیفیت هوا: ارائه‌دهنده داده CAMS ENSEMBLE، از طریق Open-Meteo.',
    loading: "در حال بارگذاری...", notFound: "شهر پیدا نشد.", error: "داده‌ها بارگذاری نشد. اینترنت (یا VPN) را بررسی و دوباره تلاش کنید.",
    denied: "دسترسی به موقعیت مکانی رد شد.", myLoc: "موقعیت من",
    feels: "احساس دما ", humidity: "رطوبت ", wind: "باد ", kmh: " کیلومتر بر ساعت",
    aqi: ["خوب", "متوسط", "ناسالم برای گروه‌های حساس", "ناسالم", "بسیار ناسالم", "خطرناک"]
  }
};

// WMO weather codes -> [English, Persian]
const WX = {
  0: ["Clear sky", "آسمان صاف"], 1: ["Mainly clear", "عمدتاً صاف"], 2: ["Partly cloudy", "کمی ابری"], 3: ["Overcast", "ابری"],
  45: ["Fog", "مه"], 48: ["Fog", "مه"],
  51: ["Light drizzle", "نم‌نم باران"], 53: ["Drizzle", "نم‌نم باران"], 55: ["Heavy drizzle", "نم‌نم باران شدید"],
  56: ["Freezing drizzle", "نم‌نم یخ‌زده"], 57: ["Freezing drizzle", "نم‌نم یخ‌زده"],
  61: ["Light rain", "باران ملایم"], 63: ["Rain", "باران"], 65: ["Heavy rain", "باران شدید"],
  66: ["Freezing rain", "باران یخ‌زده"], 67: ["Freezing rain", "باران یخ‌زده"],
  71: ["Light snow", "برف ملایم"], 73: ["Snow", "برف"], 75: ["Heavy snow", "برف سنگین"], 77: ["Snow grains", "دانه‌های برف"],
  80: ["Rain showers", "رگبار"], 81: ["Rain showers", "رگبار"], 82: ["Heavy showers", "رگبار شدید"],
  85: ["Snow showers", "رگبار برف"], 86: ["Heavy snow showers", "رگبار برف شدید"],
  95: ["Thunderstorm", "رعدوبرق"], 96: ["Thunderstorm with hail", "رعدوبرق با تگرگ"], 99: ["Thunderstorm with hail", "رعدوبرق با تگرگ"]
};

const PLACES = {
  fa: { name: "تهران", country: "ایران", latitude: 35.6892, longitude: 51.389 },
  en: { name: "London", country: "United Kingdom", latitude: 51.5072, longitude: -0.1276 }
};

let lang = "en";
const num = (v) => String(v).replace(/\d/g, (d) => (lang === "fa" ? "۰۱۲۳۴۵۶۷۸۹"[d] : d));
let sayTimer;
const say = (text, ms) => {
  clearTimeout(sayTimer);
  $("#message").textContent = text || "";
  if (text && ms) sayTimer = setTimeout(() => { $("#message").textContent = ""; }, ms);
};
// Temperature text: real minus sign, and kept left-to-right inside Persian text
const deg = (v) => {
  const r = Math.round(v);
  const s = (r < 0 ? "\u2212" : "") + num(Math.abs(r)) + "°";
  return lang === "fa" ? "\u2066" + s + "\u2069" : s;
};

/* ---------- Language by region ---------- */
// Order: 1) device time zone (works even with a VPN), 2) device language, 3) IP country
async function detectLang() {
  try {
    if (Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Tehran") return "fa";
  } catch (e) {}
  if ((navigator.language || "").toLowerCase().startsWith("fa")) return "fa";

  try {
    const cached = JSON.parse(store.get("weather-region"));
    if (cached && Date.now() - cached.t < 864e5) return cached.c === "IR" ? "fa" : "en";
  } catch (e) {}
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch("https://api.country.is/", { signal: ctrl.signal });
    clearTimeout(timer);
    const data = await res.json();
    if (typeof data.country === "string" && data.country.length === 2) {
      store.set("weather-region", JSON.stringify({ c: data.country, t: Date.now() }));
      return data.country === "IR" ? "fa" : "en";
    }
  } catch (e) {}
  return "en";
}

function applyLang() {
  root.lang = lang;
  root.dir = lang === "fa" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = T[lang][el.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = T[lang][el.dataset.i18nHtml]; });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = T[lang][el.dataset.i18nPh]; });
}

/* ---------- Weather helpers ---------- */
function group(c) {
  if (c <= 1) return "clear";
  if (c === 45 || c === 48) return "fog";
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return "rain";
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "snow";
  if (c >= 95) return "storm";
  return "cloudy";
}

function icon(c, day) {
  if (c <= 1) return day ? "fa-sun" : "fa-moon";
  if (c === 2) return day ? "fa-cloud-sun" : "fa-cloud-moon";
  if (c === 3) return "fa-cloud";
  if (c === 45 || c === 48) return "fa-smog";
  if (c === 65 || c === 67 || c === 82) return "fa-cloud-showers-heavy";
  if (c >= 51 && c <= 82 && !(c >= 71 && c <= 77)) return "fa-cloud-rain";
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "fa-snowflake";
  if (c >= 95) return "fa-cloud-bolt";
  return "fa-cloud";
}

const desc = (c) => (WX[c] || WX[3])[lang === "fa" ? 1 : 0];

function makeIcon(c, day) {
  const i = document.createElement("i");
  i.className = "fa-solid " + icon(c, day);
  return i;
}

/* ---------- Animated scene ---------- */
function setScene(code, isDay) {
  const g = group(code);
  document.body.dataset.weather = g;
  document.body.dataset.daynight = isDay ? "day" : "night";
  root.querySelector('meta[name="theme-color"]').setAttribute("content", isDay ? "#2f8cf0" : "#0b1230");

  const box = $("#particles");
  box.innerHTML = "";
  const kind = g === "snow" ? "flake" : g === "rain" || g === "storm" ? "drop" : null;
  if (reduced || !kind) return;

  const n = window.innerWidth < 600 ? 26 : 42;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = kind;
    s.style.left = Math.random() * 100 + "%";
    const dur = kind === "flake" ? 7 + Math.random() * 6 : 0.7 + Math.random() * 0.6;
    s.style.animationDuration = dur + "s";
    s.style.animationDelay = -Math.random() * dur + "s";
    if (kind === "flake") {
      const size = 3 + Math.random() * 4;
      s.style.width = s.style.height = size + "px";
    }
    frag.append(s);
  }
  box.append(frag);
}

/* ---------- Data ---------- */
async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

async function loadPlace(place, save) {
  say(T[lang].loading);
  try {
    const lat = place.latitude, lon = place.longitude;
    const [w, air] = await Promise.all([
      getJSON(
        "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
        "&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m" +
        "&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&timezone=auto&forecast_days=7"
      ),
      getJSON(
        "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + lat + "&longitude=" + lon +
        "&current=us_aqi,pm2_5,pm10&timezone=auto"
      ).catch(() => null)
    ]);
    showWeather(place, w);
    showAir(air);
    if (save) store.set("weather-last-v2", JSON.stringify(place));
    say("");
  } catch (e) {
    say(T[lang].error);
  }
}

function showWeather(place, w) {
  const cur = w.current;
  const day = cur.is_day === 1;
  setScene(cur.weather_code, day);

  $("#cityName").textContent = place.country ? place.name + "، " + place.country : place.name;
  if (lang === "en") $("#cityName").textContent = place.country ? place.name + ", " + place.country : place.name;
  $("#weatherIcon").className = "fa-solid " + icon(cur.weather_code, day);
  $("#temp").textContent = deg(cur.temperature_2m);
  $("#desc").textContent = desc(cur.weather_code);
  $("#feels").textContent = T[lang].feels + deg(cur.apparent_temperature);
  $("#humidity").textContent = T[lang].humidity + num(cur.relative_humidity_2m) + "%";
  $("#wind").textContent = T[lang].wind + num(Math.round(cur.wind_speed_10m)) + T[lang].kmh;

  // Next 24 hours, starting from the current hour
  const h = w.hourly;
  const nowKey = cur.time.slice(0, 13);
  let start = h.time.findIndex((t) => t.slice(0, 13) >= nowKey);
  if (start < 0) start = 0;
  const hourList = $("#hourlyList");
  hourList.innerHTML = "";
  for (let i = start; i < start + 24 && i < h.time.length; i++) {
    const li = document.createElement("li");
    li.className = "hour";
    const time = document.createElement("span");
    time.textContent = num(h.time[i].slice(11, 16));
    const temp = document.createElement("span");
    temp.textContent = deg(h.temperature_2m[i]);
    li.append(time, makeIcon(h.weather_code[i], h.is_day[i] === 1), temp);
    hourList.append(li);
  }

  // Next 7 days
  const d = w.daily;
  const dayList = $("#forecastList");
  dayList.innerHTML = "";
  d.time.forEach((date, i) => {
    const li = document.createElement("li");
    li.className = "day";
    const name = document.createElement("span");
    name.textContent = i === 0 ? T[lang].today : new Date(date + "T12:00:00").toLocaleDateString(lang === "fa" ? "fa-IR" : "en-US", { weekday: "short" });
    const temps = document.createElement("span");
    temps.className = "day-temp";
    temps.textContent = deg(d.temperature_2m_max[i]) + " / " + deg(d.temperature_2m_min[i]);
    li.append(name, makeIcon(d.weather_code[i], true), temps);
    dayList.append(li);
  });

  ["#current", "#hourly", "#forecast"].forEach((s) => { $(s).hidden = false; });
}

function showAir(air) {
  const box = $("#air");
  const c = air && air.current;
  if (!c || typeof c.us_aqi !== "number" || (!c.us_aqi && !c.pm2_5 && !c.pm10)) { box.hidden = true; return; }
  const v = Math.round(c.us_aqi);
  const level = v <= 50 ? 1 : v <= 100 ? 2 : v <= 150 ? 3 : v <= 200 ? 4 : v <= 300 ? 5 : 6;
  const badge = $("#aqiValue");
  badge.textContent = num(v);
  badge.className = "aqi-badge a" + level;
  $("#aqiLabel").textContent = T[lang].aqi[level - 1];
  $("#pm25").textContent = num(Math.round((c.pm2_5 || 0) * 10) / 10);
  $("#pm10").textContent = num(Math.round((c.pm10 || 0) * 10) / 10);
  box.hidden = false;
}

/* ---------- Events ---------- */
$("#searchForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = $("#cityInput").value.trim();
  if (!q) return;
  say(T[lang].loading);
  try {
    const geo = await getJSON(
      "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(q) + "&count=1&language=" + lang + "&format=json"
    );
    if (!geo.results || !geo.results.length) { say(T[lang].notFound, 4000); return; }
    const r = geo.results[0];
    await loadPlace({ name: r.name, country: r.country || "", latitude: r.latitude, longitude: r.longitude }, true);
    $("#cityInput").value = "";
  } catch (err) {
    say(T[lang].error);
  }
});

$("#locBtn").addEventListener("click", () => {
  if (!navigator.geolocation) return;
  say(T[lang].loading);
  navigator.geolocation.getCurrentPosition(
    (pos) => loadPlace({ name: T[lang].myLoc, country: "", latitude: pos.coords.latitude, longitude: pos.coords.longitude }, true),
    () => say(T[lang].denied, 4000),
    { timeout: 10000 }
  );
});

/* ---------- Start ---------- */
async function init() {
  lang = await detectLang();
  applyLang();
  let place = null;
  try { place = JSON.parse(store.get("weather-last-v2")); } catch (e) {}
  if (!place || typeof place.latitude !== "number") place = PLACES[lang];
  await loadPlace(place, false);
}

Promise.all([init(), new Promise((r) => setTimeout(r, 1400))]).then(() => {
  $("#splash").classList.add("hide");
});
