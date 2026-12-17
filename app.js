// Keep the previous release's storage keys for in-place upgrades.
function validIndex(v, max) {
  return Number.isInteger(v) && v >= 0 && v < max;
}
function indices13(values, limit) {
  if (!Array.isArray(values) || values.some((x) => !validIndex(x, limit))) throw Error("Invalid progress");
  return [...new Set(values)];
}
function learner13(data) {
  if (!data || !validIndex(data.level, 3) || !validIndex(data.profile, 6) || !validIndex(data.rating, 6))
    throw Error("Invalid profile");
  const check = (a) => Array.isArray(a) && a.length <= 8 && a.every((v) => typeof v === "boolean");
  if (!check(data.pre) || !check(data.post) || (data.post.length && data.pre.length !== 8))
    throw Error("Invalid assessment");
  if (
    !Array.isArray(data.log) ||
    !Array.isArray(data.days) ||
    data.days.some(
      (day) => typeof day !== "string" || !/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isFinite(Date.parse(day)),
    )
  )
    throw Error("Invalid log");
  const log = data.log.map(({ a, b, lang, profile, offline, rating }) => {
    if (
      !validIndex(a, 9) ||
      !validIndex(b, 9) ||
      !validIndex(lang, 3) ||
      !validIndex(profile, 6) ||
      typeof offline !== "boolean" ||
      !validIndex(rating, 6)
    )
      throw Error("Invalid result");
    return { a, b, lang, profile, offline, rating };
  });
  if (
    data.post.length === 8 &&
    (!log.length || log.at(-1).a !== marks13(data.pre) || log.at(-1).b !== marks13(data.post))
  )
    throw Error("Incomplete report");
  return {
    level: data.level,
    profile: data.profile,
    pre: data.pre,
    post: data.post,
    labs: indices13(data.labs, 8),
    days: [...new Set(data.days)],
    rating: data.rating,
    log,
  };
}
function marks13(values) {
  return values.filter(Boolean).length;
}
function export13() {
  return {
    version: 13,
    state: s,
    learning: u,
    activities: { theme: v51theme, done: v51done, stars: v51stars },
  };
}
function inspect13(v) {
  if (!v || typeof v !== "object" || (v.version !== undefined && ![4, 13].includes(v.version)))
    throw Error("Version");
  const state = p4valid(v.state || v);
  if (v.version !== 13) return { state };
  const a = v.activities;
  if (!a || !v51themes.includes(a.theme)) throw Error("Theme");
  return {
    state,
    learning: learner13(v.learning),
    theme: a.theme,
    done: indices13(a.done, 8),
    stars: indices13(a.stars, 24),
  };
}
function restore13(next) {
  s = next.state;
  selected = s.lastLesson ?? 0;
  v51answers = {};
  flash = 0;
  reveal = false;
  r41line = 0;
  if (next.learning) {
    u = next.learning;
    v51theme = next.theme;
    v51done = next.done;
    v51stars = next.stars;
    store12();
    v51save();
  }
  save();
  render();
}
let ready13 = false;
async function check13() {
  if (location.protocol === "file:") return true;
  try {
    const scope = new URL("./", location.href).href;
    const controller = navigator.serviceWorker?.controller;
    if (!controller || controller.scriptURL !== scope + "sw.js") return false;
    const cacheName = "vidyasetu-nm-phase13-1";
    if (!(await caches.has(cacheName))) return false;
    const urls = (await (await caches.open(cacheName)).keys()).map((req) => req.url);
    return ["index.html", "styles.css", "app.js"].every((src) => urls.includes(scope + src));
  } catch {
    return false;
  }
}
function status() {
  const tag = document.getElementById("network");
  tag.dataset.ready = String(ready13 || location.protocol === "file:");
  tag.textContent =
    location.protocol === "file:"
      ? l("Offline edition", "ऑफलाइन आवृत्ती", "ऑफलाइन संस्करण")
      : ready13
        ? navigator.onLine
          ? l("Saved for offline use", "ऑफलाइन वापरासाठी जतन केले", "ऑफलाइन उपयोग के लिए सहेजा")
          : l("Offline · ready", "ऑफलाइन · तयार", "ऑफलाइन · तैयार")
        : navigator.onLine
          ? l("Online", "ऑनलाइन", "ऑनलाइन")
          : l("Offline · unsaved", "ऑफलाइन · जतन नाही", "ऑफलाइन · सहेजा नहीं");
}
async function refresh13() {
  ready13 = await check13();
  status();
}
function monitor13() {
  if (location.protocol === "file:" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.addEventListener("controllerchange", refresh13);
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then(() => navigator.serviceWorker.ready)
    .then(refresh13)
    .catch(() => {
      ready13 = false;
      status();
    });
  window.addEventListener("pageshow", refresh13);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh13();
  });
}
// A new visitor can take a paired assessment without modifying the previous results.
function session13() {
  if (
    !confirm(
      l(
        "Start a fresh learner? Keep completed assessment reports. Clear personal notes, progress and settings on this browser.",
        "नवीन विद्यार्थी सुरू करायचा? पूर्ण अहवाल ठेवून वैयक्तिक नोंदी, प्रगती व सेटिंग्ज हटतील.",
        "नया विद्यार्थी शुरू करें? पूरी रिपोर्ट रहेंगी। निजी नोट्स, प्रगति और सेटिंग्स हटेंगी।",
      ),
    )
  )
    return;
  const lang = s.lang,
    log = u.log;
  stop12();
  r41stop();
  v42stop();
  p4rec?.abort();
  clearInterval(r41timer);
  s = p4valid({ ...defaults, lang, done: [], answers: [], saved: [], history: [], p4: {} });
  u = { ...fresh12(), log };
  r41 = cleanReading({});
  v51theme = "ocean";
  v51done = [];
  v51stars = [];
  save();
  store12();
  v51save();
  const savedNotes = r41save();
  if (!storageOK || !savedNotes) {
    alert(
      l(
        "Storage unavailable. Please use a fresh browser profile.",
        "साठवण उपलब्ध नाही. नवीन ब्राउझर प्रोफाइल वापरा.",
        "स्टोरेज उपलब्ध नहीं है। नया ब्राउज़र प्रोफ़ाइल खोलें।",
      ),
    );
    return;
  }
  location.reload();
}

const T = (en, mr, hi) => [en, mr, hi];
const subjects = [
  {
    title: T("Electricity & Ohm’s law", "विद्युत व ओहमचा नियम", "विद्युत और ओम का नियम"),
    level: "SSC / FE",
    term: T("Voltage, Current, Resistance", "विद्युतदाब, विद्युतप्रवाह, प्रतिरोध", "वोल्टेज, विद्युत धारा, प्रतिरोध"),
    body: T(
      "Electric current is the flow of electric charge. Voltage is the potential difference that drives current. Resistance opposes current. Ohm’s law: V = I × R at constant physical conditions. Example: 6 V across 3 Ω gives 2 A.",
      "विद्युतप्रवाह म्हणजे विद्युतभाराचा प्रवाह. विद्युतदाबामुळे प्रवाह वाहतो. प्रतिरोध प्रवाहाला विरोध करतो. स्थिर भौतिक परिस्थितीत ओहमचा नियम: V = I × R. उदाहरण: 3 Ω प्रतिरोधावर 6 V असल्यास प्रवाह 2 A होतो.",
      "विद्युत धारा आवेश का प्रवाह है। विभवांतर धारा को प्रवाहित करता है। प्रतिरोध धारा का विरोध करता है। स्थिर भौतिक परिस्थितियों में ओम का नियम: V = I × R. उदाहरण: 3 Ω पर 6 V देने से धारा 2 A होती है।",
    ),
    formula: "V = IR",
  },
  {
    title: T("Programming in C", "C प्रोग्रामिंग", "C प्रोग्रामिंग"),
    level: "FE",
    term: T("Variable, Loop, Array", "चल, पुनरावृत्ती, सारणी", "चर, लूप, सरणी"),
    body: T(
      "A variable stores a value. A loop repeats instructions while a condition holds. An array stores elements of the same type. In C, array indexing begins at zero. Example: int a[3] = {2, 4, 6}; a[0] is 2.",
      "चलामध्ये मूल्य साठवले जाते. अट खरी असेपर्यंत लूप सूचना पुन्हा चालवतो. सारणीमध्ये समान प्रकारचे घटक असतात. C मध्ये निर्देशांक शून्यापासून सुरू होतो. उदाहरण: int a[3] = {2, 4, 6}; a[0] हे 2 आहे.",
      "चर में मान संग्रहीत होता है। शर्त सही रहने तक लूप निर्देश दोहराता है। सरणी समान प्रकार के तत्व रखती है। C में अनुक्रमणिका शून्य से शुरू होती है। उदाहरण: int a[3] = {2, 4, 6}; a[0] का मान 2 है।",
    ),
    formula: "for (int i=0; i<3; i++)",
  },
  {
    title: T("Probability basics", "संभाव्यतेची मूलतत्त्वे", "प्रायिकता की मूल बातें"),
    level: "SSC / FE",
    term: T("Event, Outcome, Probability", "घटना, परिणाम, संभाव्यता", "घटना, परिणाम, प्रायिकता"),
    body: T(
      "Probability measures how likely an event is. For equally likely outcomes, divide favourable outcomes by total outcomes. A fair die has six outcomes. Probability of an even number is 3/6 = 1/2.",
      "संभाव्यता म्हणजे घटना घडण्याची शक्यता. समान शक्यता असलेल्या परिणामांसाठी अनुकूल परिणामांना एकूण परिणामांनी भाग द्या. निष्पक्ष फाशाला सहा परिणाम आहेत. सम संख्या येण्याची संभाव्यता 3/6 = 1/2.",
      "प्रायिकता किसी घटना के होने की संभावना है। समान संभावित परिणामों में अनुकूल परिणामों को कुल परिणामों से भाग दें। निष्पक्ष पासे के छह परिणाम हैं। सम संख्या की प्रायिकता 3/6 = 1/2 है।",
    ),
    formula: "P(A) = n(A)/n(S)",
  },
  {
    title: T("Waves & sound", "तरंग आणि ध्वनी", "तरंग और ध्वनि"),
    level: "SSC / FE",
    term: T("Frequency, Wavelength, Speed", "वारंवारता, तरंगलांबी, वेग", "आवृत्ति, तरंगदैर्ध्य, चाल"),
    body: T(
      "Sound is a mechanical wave and needs a medium. Frequency is the number of oscillations per second, measured in hertz. Wavelength is the distance between successive points in the same phase. Wave speed equals frequency times wavelength.",
      "ध्वनी हा यांत्रिक तरंग असून त्याला माध्यम लागते. एका सेकंदातील कंपनांची संख्या म्हणजे वारंवारता; एकक हर्ट्झ. समान अवस्थेतील सलग बिंदूंमधील अंतर म्हणजे तरंगलांबी. तरंगाचा वेग = वारंवारता × तरंगलांबी.",
      "ध्वनि एक यांत्रिक तरंग है और इसे माध्यम चाहिए। प्रति सेकंड कंपन की संख्या आवृत्ति है, जिसकी इकाई हर्ट्ज है। समान कला वाले क्रमिक बिंदुओं की दूरी तरंगदैर्ध्य है। तरंग की चाल = आवृत्ति × तरंगदैर्ध्य।",
    ),
    formula: "v = fλ",
  },
];
subjects.push(
  ...[
    {
      title: ["Fractions & percentages", "अपूर्णांक व टक्केवारी", "भिन्न और प्रतिशत"],
      level: "SSC",
      term: ["Fraction, Percentage, Ratio", "अपूर्णांक, टक्केवारी, गुणोत्तर", "भिन्न, प्रतिशत, अनुपात"],
      body: [
        "A fraction represents part of a whole. A percentage expresses a fraction out of 100. Example: 3/4 × 100 = 75%.",
        "अपूर्णांक पूर्ण वस्तूचा भाग दर्शवतो. टक्केवारी म्हणजे शंभरातील भाग. उदाहरण: 3/4 × 100 = 75%.",
        "भिन्न किसी पूर्ण वस्तु का भाग दर्शाता है। प्रतिशत सौ में से भाग बताता है। उदाहरण: 3/4 × 100 = 75%.",
      ],
      formula: "Percentage = part / whole × 100",
    },
    {
      title: ["Motion & speed", "गती व वेग", "गति और चाल"],
      level: "SSC",
      term: ["Distance, Time, Speed", "अंतर, वेळ, चाल", "दूरी, समय, चाल"],
      body: [
        "Average speed is total distance divided by total time. A cyclist covering 60 m in 10 s has an average speed of 6 m/s.",
        "सरासरी चाल म्हणजे एकूण अंतर भागिले एकूण वेळ. सायकलस्वार 10 s मध्ये 60 m जात असल्यास सरासरी चाल 6 m/s आहे.",
        "औसत चाल कुल दूरी को कुल समय से भाग देकर मिलती है। 10 s में 60 m चलने वाले साइकिल चालक की औसत चाल 6 m/s है।",
      ],
      formula: "Speed = distance / time",
    },
    {
      title: ["Matrices", "आव्यूह", "आव्यूह"],
      level: "FE",
      term: ["Matrix, Row, Column", "आव्यूह, ओळ, स्तंभ", "आव्यूह, पंक्ति, स्तंभ"],
      body: [
        "A matrix is a rectangular arrangement of numbers in rows and columns. Two matrices of the same order can be added element by element. Example: [1 2] + [3 4] = [4 6].",
        "आव्यूह म्हणजे ओळी व स्तंभांमध्ये मांडलेल्या संख्या. समान आकाराचे दोन आव्यूह घटकनिहाय जोडता येतात. उदाहरण: [1 2] + [3 4] = [4 6].",
        "आव्यूह संख्याओं की पंक्तियों और स्तंभों में व्यवस्था है। समान आकार के दो आव्यूहों को घटकवार जोड़ सकते हैं। उदाहरण: [1 2] + [3 4] = [4 6].",
      ],
      formula: "Order = rows × columns",
    },
    {
      title: ["Binary numbers", "द्विमान संख्या", "द्विआधारी संख्याएँ"],
      level: "FE / SSC",
      term: ["Binary, Bit, Decimal", "द्विमान, बिट, दशमान", "द्विआधारी, बिट, दशमलव"],
      body: [
        "Binary uses only 0 and 1. Each position has a power of two as its weight. Example: binary 101 = 4 + 0 + 1 = decimal 5.",
        "द्विमान पद्धतीत फक्त 0 आणि 1 वापरतात. प्रत्येक स्थानाचे मूल्य दोनच्या घातानुसार असते. उदाहरण: 101 = 4 + 0 + 1 = दशमान 5.",
        "द्विआधारी प्रणाली में केवल 0 और 1 होते हैं। प्रत्येक स्थान का भार दो की घात है। उदाहरण: 101 = 4 + 0 + 1 = दशमलव 5.",
      ],
      formula: "101₂ = 5₁₀",
    },
  ],
);
const qs = [
  [
    T("Unit of current?", "विद्युतप्रवाहाचे एकक?", "विद्युत धारा की इकाई?"),
    [T("Volt", "व्होल्ट", "वोल्ट"), T("Ampere", "अँपिअर", "एम्पियर"), T("Ohm", "ओहम", "ओम")],
    1,
    0,
  ],
  [
    T("6 V / 3 Ω gives what current?", "6 V / 3 Ω प्रवाह किती?", "6 V / 3 Ω धारा कितनी?"),
    ["2 A", "3 A", "18 A"],
    0,
    0,
  ],
  [
    T("What opposes current?", "प्रवाहाला कोण विरोध करतो?", "धारा का विरोध कौन करता है?"),
    [T("Frequency", "वारंवारता", "आवृत्ति"), T("Resistance", "प्रतिरोध", "प्रतिरोध"), T("Array", "सारणी", "सरणी")],
    1,
    0,
  ],
  [T("First C array index?", "C सारणीचा पहिला निर्देशांक?", "C सरणी का पहला सूचकांक?"), ["1", "0", "2"], 1, 1],
  [
    T("Which repeats instructions?", "सूचना पुनः कोण चालवतो?", "निर्देश कौन दोहराता है?"),
    [T("Loop", "लूप", "लूप"), T("Voltage", "विद्युतदाब", "वोल्टेज"), T("Resistance", "प्रतिरोध", "प्रतिरोध")],
    0,
    1,
  ],
  [T("What is a[0] in {2,4,6}?", "{2,4,6} मध्ये a[0] किती?", "{2,4,6} में a[0] कितना?"), ["6", "4", "2"], 2, 1],
  [
    T(
      "Chance of an even number on a fair die?",
      "निष्पक्ष फाशावर सम संख्या येण्याची शक्यता?",
      "निष्पक्ष पासे पर सम संख्या की संभावना?",
    ),
    ["1/6", "1/2", "1"],
    1,
    2,
  ],
  [
    T("Probability of an impossible event?", "अशक्य घटनेची संभाव्यता?", "असंभव घटना की प्रायिकता?"),
    ["0", "1", "1/2"],
    0,
    2,
  ],
  [T("Unit of frequency?", "वारंवारतेचे एकक?", "आवृत्ति की इकाई?"), ["m", "Hz", "A"], 1, 3],
  [
    T("Can sound travel in a vacuum?", "निर्वातात ध्वनी प्रवास करू शकतो का?", "क्या ध्वनि निर्वात में चल सकती है?"),
    [T("Yes", "होय", "हाँ"), T("No", "नाही", "नहीं"), T("Always", "नेहमी", "हमेशा")],
    1,
    3,
  ],
];
const labels = {
  home: T("Dashboard", "मुखपृष्ठ", "मुखपृष्ठ"),
  learn: T("Learn", "शिका", "सीखें"),
  quiz: T("Practice quiz", "सराव प्रश्नमंजुषा", "अभ्यास प्रश्नोत्तरी"),
  gloss: T("Glossary", "शब्दकोश", "शब्दावली"),
  progress: T("Progress", "प्रगती", "प्रगति"),
  about: T("About", "माहिती", "जानकारी"),
};
let defaults = {
  dark: false,
  lang: 0,
  dual: true,
  contrast: false,
  readable: false,
  scale: 1,
  speed: 1,
  done: [],
  answers: [],
  best: 0,
  streak: 0,
  day: "",
  saved: [],
  history: [],
};
let s = { ...defaults };
try {
  s = { ...s, ...JSON.parse(localStorage.getItem("vidyasetu-v1") || "{}") };
} catch (e) {}
let page = "home",
  selected = 0,
  search = "",
  storageOK = true;
let flash = 0,
  reveal = false;
function save() {
  try {
    localStorage.setItem("vidyasetu-v1", JSON.stringify(s));
  } catch (e) {
    storageOK = false;
  }
}
const tr = (x) => (Array.isArray(x) ? x[s.lang] : x);
const l = (...x) => tr(x);
const bi = (x) => (Array.isArray(x) && s.dual && s.lang ? x[s.lang] + " / " + x[0] : tr(x));
const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const btn = (label, cmd, extra = "") => `<button data-act="${cmd}" ${extra}>${esc(label)}</button>`;
const icons = { home: "⌂", learn: "▤", quiz: "✓", gloss: "Aa", progress: "↗", about: "ⓘ" };
const main = document.querySelector("#main");
function render(focus = false) {
  document.documentElement.lang = ["en", "mr", "hi"][s.lang];
  document.documentElement.style.setProperty("--scale", s.scale);
  document.body.className =
    (s.contrast ? "contrast " : "") + (s.readable ? "readable " : "") + (s.dark ? "dark" : "");
  status();
  document.querySelector("#tools").innerHTML = [
    ...["English", "मराठी", "हिंदी"].map((x, i) => btn(x, "lang" + i, `aria-pressed="${s.lang === i}"`)),
    btn(l("Dual language", "द्विभाषिक", "द्विभाषी"), "dual", `aria-pressed="${s.dual}"`),
    btn("A−", "smaller", 'aria-label="Decrease text size"'),
    btn("A+", "larger", 'aria-label="Increase text size"'),
    btn(l("High contrast", "उच्च विरोधाभास", "उच्च कंट्रास्ट"), "contrast", `aria-pressed="${s.contrast}"`),
    btn(l("Reading mode", "वाचन मोड", "पठन मोड"), "readable", `aria-pressed="${s.readable}"`),
    btn(
      s.dark ? l("Light theme", "प्रकाश थीम", "लाइट थीम") : l("Dark theme", "गडद थीम", "डार्क थीम"),
      "dark",
      `aria-pressed="${s.dark}"`,
    ),
  ].join("");
  document.querySelector("#nav").innerHTML = Object.keys(labels)
    .map(
      (k) =>
        `<button data-act="nav:${k}" class="${page === k ? "active" : ""}" ${page === k ? 'aria-current="page"' : ""}><span class="nav-icon" aria-hidden="true">${icons[k]}</span>${esc(tr(labels[k]))}</button>`,
    )
    .join("");
  document.querySelector("#foot").textContent = l(
    "Free prototype · No account · Progress stays on this device.",
    "मोफत नमुना · खाते नाही · प्रगती याच उपकरणावर.",
    "मुफ्त प्रोटोटाइप · खाता नहीं · प्रगति इसी उपकरण पर।",
  );
  let h = "";
  if (page === "home") {
    h = `<section class="hero"><div><span class="eyebrow">SDG 4 · 9 · 10 / NIRMAN LAB</span><h1>${l("Learning without barriers.", "अडथळ्यांशिवाय शिक्षण.", "बाधाओं के बिना शिक्षा।")}</h1><p>${l("Understand in your language. Keep the English exam vocabulary. Learn anywhere, at your own pace.", "आपल्या भाषेत समजून घ्या. इंग्रजी परीक्षेतील शब्द शिका. आपल्या गतीने कुठेही अभ्यास करा.", "अपनी भाषा में समझें। अंग्रेज़ी परीक्षा के शब्द सीखें। कहीं भी अपनी गति से पढ़ें।")}</p><div class="actions">${btn(l("Start learning", "अभ्यास सुरू करा", "सीखना शुरू करें"), "nav:learn", 'class="primary"')}${btn(l("Take a quiz", "प्रश्नमंजुषा", "प्रश्नोत्तरी"), "nav:quiz", 'class="secondary"')}</div></div><div class="art" aria-hidden="true"><svg viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<linearGradient id="cover" x2="0" y2="1"><stop stop-color="#b4baff"/><stop offset="1" stop-color="#6572ff"/></linearGradient>
<linearGradient id="paper"><stop stop-color="#fff"/><stop offset=".56" stop-color="#d4dcff"/><stop offset=".57" stop-color="#a6b8ec"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="cap" x2=".7" y2="1"><stop stop-color="#5254b7"/><stop offset="1" stop-color="#12183e"/></linearGradient>
<g id="volume"><path d="M83 192Q69 208 84 225L231 274 358 219V186Z" fill="currentColor"/><path d="M90 194Q77 206 90 219L231 267 353 214V192L230 242Z" fill="url(#paper)"/><path d="M84 195L231 245 358 191V184L201 140 84 188Z" fill="currentColor"/><path d="M84 188L231 238 358 184 203 139Z" fill="white" opacity=".22"/><path d="M84 188Q63 205 84 225L231 274V238Z" fill="currentColor"/><path d="M84 188Q63 205 84 225L231 274V238Z" fill="#141439" opacity=".2"/><path d="M104 201Q98 210 104 224M116 205Q110 214 116 228" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/></g>
<path id="spark" d="M0-14Q2-2 12 0Q2 2 0 14Q-2 2-12 0Q-2-2 0-14" fill="#ffe692"/>
</defs>
<ellipse cx="223" cy="261" rx="148" ry="21" fill="#222068" opacity=".25"/>
<g stroke="#fff" opacity=".32" fill="none"><ellipse cx="220" cy="155" rx="211" ry="82" transform="rotate(-22 220 155)" stroke-dasharray="5 6"/><circle cx="221" cy="151" r="145"/></g>
<use href="#volume" color="#7484ff"/><use href="#volume" transform="translate(441 -36) scale(-1 1)" color="#ffac46"/><use href="#volume" transform="translate(-9 -72)" color="#32d4c4"/>
<path d="M292 149L318 139V188L305 183 292 198Z" fill="#fe6276"/>
<g transform="rotate(-8 210 80)"><path d="M139 74V127Q213 174 286 127V74" fill="url(#cap)"/><path d="M84 65L211 18 346 66V75L213 121 84 74Z" fill="#151943"/><path d="M84 65L211 18 346 66 213 111Z" fill="url(#cap)" stroke="#8a96ff" stroke-width="2"/><path d="M211 64L309 91V136" fill="none" stroke="#ffd775" stroke-width="5"/><ellipse cx="211" cy="62" rx="12" ry="6" fill="#ffca54"/><path d="M298 163L305 137H313L320 163Q309 170 298 163" fill="#ffb73d"/><circle cx="309" cy="135" r="7" fill="#ffe582"/></g>
<use href="#spark" x="76" y="42"/><use href="#spark" x="375" y="156"/><use href="#spark" x="134" y="262"/>
<g transform="translate(16 100) rotate(-13)"><rect width="55" height="55" rx="14" fill="#e8eaff"/><path d="M11 28H44M27 12V44" stroke="#5564e9" stroke-width="6" stroke-linecap="round"/></g>
<g transform="translate(365 35) rotate(14)"><rect width="62" height="62" rx="17" fill="#ffe09a"/><path d="M13 25L23 15M13 25L23 35M49 25L39 15M49 25L39 35M35 12L27 42" transform="translate(0 4)" stroke="#9d491c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none"/></g>
<circle cx="412" cy="216" r="7" fill="#66e8da"/><circle cx="102" cy="92" r="4" fill="white"/></svg>
</div></section><div class="section grid stats"><div class="card"><span class="metric-icon" aria-hidden="true">▤</span><div class="metric">${s.done.length}/${subjects.length}</div>${l("Lessons completed", "पूर्ण धडे", "पूर्ण पाठ")}</div><div class="card"><span class="metric-icon" aria-hidden="true">★</span><div class="metric">${s.best}/10</div>${l("Best quiz score", "सर्वोत्तम गुण", "सर्वश्रेष्ठ अंक")}</div><div class="card"><span class="metric-icon" aria-hidden="true">↗</span><div class="metric">${s.streak}</div>${l("Day streak", "सलग दिवस", "लगातार दिन")}</div></div><section class="section"><h2>${l("Study essentials", "अभ्यास साहित्य", "अध्ययन सामग्री")}</h2><div class="grid study-grid">${subjects
      .slice(0, 4)
      .map(
        (a, i) =>
          `<article class="card study-card"><span class="subject-icon" aria-hidden="true">${["ϟ", "{ }", "π", "≈"][i]}</span><span class="tag">${a.level}</span><h3>${esc(tr(a.title))}</h3><p>${esc(a.formula)}</p>${btn(l("Open revision card", "उजळणी करा", "दोहराएँ"), "lesson:" + i)}</article>`,
      )
      .join(
        "",
      )}</div></section><section class="section card"><h2>${l("Your learning journey", "तुमचा अभ्यास प्रवास", "आपकी अध्ययन यात्रा")}</h2><div class="journey">${[l("Choose language", "भाषा निवडा", "भाषा चुनें"), l("Learn", "शिका", "सीखें"), l("Listen", "ऐका", "सुनें"), l("Quiz", "प्रश्नमंजुषा", "प्रश्नोत्तरी")].map((x, i) => `<div><b>0${i + 1}</b>${esc(x)}</div>`).join("")}</div></section>`;
  } else if (page === "learn") {
    let a = subjects[selected];
    h = `<h1>${tr(labels.learn)}</h1><div class="actions">${subjects.map((x, i) => btn(tr(x.title), "lesson:" + i, `aria-pressed="${selected === i}"`)).join("")}</div><section class="section card" id="lesson"><span class="tag">${a.level}</span><h2>${esc(bi(a.title))}</h2><div class="lesson">${(s.dual && s.lang ? [s.lang, 0] : [s.lang]).map((i) => `<div lang="${["en", "mr", "hi"][i]}"><strong>${["English", "मराठी", "हिंदी"][i]}</strong><p>${esc(a.body[i])}</p><p><b>${esc(a.term[i])}</b></p></div>`).join("")}</div><p class="tag">${esc(a.formula)}</p><div class="actions">${btn(l("▶ Read aloud", "▶ ऐका", "▶ सुनें"), "speak")}${btn(l("Stop", "थांबवा", "रोकें"), "stop")}${btn("0.8×", "speed08", `aria-pressed="${s.speed === 0.8}"`)}${btn("1.0×", "speed10", `aria-pressed="${s.speed === 1}"`)}${btn(s.saved.includes(selected) ? l("Saved offline ✓", "ऑफलाइन जतन ✓", "ऑफलाइन सहेजा ✓") : l("Save lesson offline", "ऑफलाइन जतन करा", "ऑफलाइन सहेजें"), "saveLesson")}${btn(s.done.includes(selected) ? l("Completed ✓", "पूर्ण ✓", "पूर्ण ✓") : l("Mark complete", "पूर्ण करा", "पूर्ण करें"), "complete", 'class="primary"')}</div><p id="speech" role="status"></p></section>`;
  } else if (page === "quiz") {
    let n = s.answers.length,
      score = s.answers.filter((a, i) => a === qs[i][2]).length;
    h = `<h1>${tr(labels.quiz)}</h1><div class="card"><div class="actions"><strong>${l("Score", "गुण", "अंक")}: ${score}/10</strong><span>${n}/10</span></div><div class="progress" role="progressbar" aria-label="Quiz progress" aria-valuenow="${n}" aria-valuemax="10"><span style="width:${n * 10}%"></span></div>${n === 10 ? `<h2>${l("Quiz complete!", "प्रश्नमंजुषा पूर्ण!", "प्रश्नोत्तरी पूर्ण!")}</h2><div class="metric">${score}/10</div>${btn(l("Try again", "पुन्हा प्रयत्न", "फिर प्रयास"), "resetQuiz")}` : `<h2>${n + 1}. ${esc(bi(qs[n][0]))}</h2>${qs[n][1].map((o, i) => btn(bi(o), "answer:" + i, 'class="option"')).join("")}`}<div id="feedback" aria-live="polite">${n ? `<p><strong>${s.answers[n - 1] === qs[n - 1][2] ? l("Correct!", "बरोबर!", "सही!") : l("Review this answer", "उत्तर तपासा", "उत्तर देखें")}</strong> · ${esc(bi(qs[n - 1][1][qs[n - 1][2]]))}</p><p>${esc(bi(subjects[qs[n - 1][3]].body))}</p>` : ""}</div></div>`;
  } else if (page === "gloss") {
    h = `<h1>${tr(labels.gloss)}</h1><input id="search" aria-label="Search glossary" placeholder="${l("Search terms", "शब्द शोधा", "शब्द खोजें")}" value="${esc(search)}"><div id="terms" class="section grid"></div>`;
  } else if (page === "progress") {
    h = `<h1>${tr(labels.progress)}</h1><div class="grid">${[
      [s.done.length + "/" + subjects.length, l("Lessons complete", "पूर्ण धडे", "पूर्ण पाठ")],
      [s.best + "/10", l("Best quiz score", "सर्वोत्तम गुण", "सर्वश्रेष्ठ अंक")],
      [s.streak, l("Day streak", "सलग दिवस", "लगातार दिन")],
      [s.saved.length, l("Saved lessons", "जतन केलेले धडे", "सहेजे गए पाठ")],
    ]
      .map((x) => `<div class="card"><div class="metric">${x[0]}</div>${x[1]}</div>`)
      .join(
        "",
      )}</div><section class="section card"><h2>${l("Saved lessons", "जतन केलेले धडे", "सहेजे गए पाठ")}</h2>${s.saved.map((i) => btn(tr(subjects[i].title), "lesson:" + i)).join(" ") || "—"}<div class="actions section">${btn(l("Print learning record", "अभ्यास नोंद छापा", "अध्ययन रिकॉर्ड छापें"), "print")}${btn(l("Reset progress", "प्रगती रीसेट", "प्रगति रीसेट"), "resetAll")}</div></section>`;
  } else {
    h = `<h1>${tr(labels.about)}</h1><article class="card"><h2>VidyaSetu NM</h2><p>${l("An accessible multilingual learning portal for Navi Mumbai students. Built for Nirman Lab, Problem Statement 1.", "नवी मुंबईतील विद्यार्थ्यांसाठी सुलभ बहुभाषिक शिक्षण पोर्टल. निर्माण लॅब समस्या १.", "नवी मुंबई के विद्यार्थियों के लिए सुलभ बहुभाषी शिक्षा पोर्टल। निर्माण लैब समस्या 1.")}</p><p>SDG 4 · Quality Education<br>SDG 9 · Innovation & Infrastructure<br>SDG 10 · Reduced Inequalities</p><p>${l("Sample learning content. Offline text and quiz work without a server. Audio depends on installed browser voices. Accessibility features are implemented but not independently certified.", "नमुना अभ्यास साहित्य. मजकूर व प्रश्नमंजुषा सर्व्हरशिवाय चालतात. आवाज उपलब्ध ब्राउझर आवाजांवर अवलंबून आहे.", "नमूना अध्ययन सामग्री। पाठ और प्रश्नोत्तरी सर्वर के बिना चलते हैं। ऑडियो उपलब्ध ब्राउज़र आवाज़ों पर निर्भर है।")}</p></article>`;
  }
  if (page === "home")
    h +=
      roadmap() +
      `<section class="section card"><h2>${l("Revision studio", "उजळणी केंद्र", "पुनरावृत्ति केंद्र")}</h2>${btn(l("Open flashcards & formula sheets", "फ्लॅशकार्ड व सूत्रपत्रक", "फ्लैशकार्ड और सूत्रपत्र"), "revision")}</section>`;
  if (page === "learn") h += reading();
  if (page === "progress") h += analytics() + roadmap();
  if (page === "revision") h = revision();
  main.innerHTML = h;
  if (page === "gloss") terms();
  if (!storageOK)
    main.insertAdjacentHTML(
      "afterbegin",
      '<p role="alert">' +
        l(
          "Storage unavailable. Export progress before leaving.",
          "जतन होत नाही. बाहेर पडण्यापूर्वी प्रगती निर्यात करा.",
          "सहेजा नहीं जा सका। निकलने से पहले प्रगति निर्यात करें।",
        ) +
        "</p>",
    );
  if (focus) main.focus();
}
function terms() {
  let a = document.querySelector("#terms");
  if (!a) return;
  a.innerHTML =
    subjects
      .flatMap((x) =>
        x.term[0].split(", ").map((w, i) => [w, x.term[1].split(", ")[i], x.term[2].split(", ")[i]]),
      )
      .filter((x) => x.join(" ").toLowerCase().includes(search.toLowerCase()))
      .map(
        (x) =>
          `<article class="card"><h3>${esc(x[0])}</h3><p lang="mr">${esc(x[1])}</p><p lang="hi">${esc(x[2])}</p></article>`,
      )
      .join("") || "<p>No matching terms.</p>";
}
function activity() {
  let d = new Date(),
    today = d.toDateString();
  d.setDate(d.getDate() - 1);
  if (s.day !== today) {
    s.streak = s.day === d.toDateString() ? s.streak + 1 : 1;
    s.day = today;
  }
}
function speak() {
  let out = document.querySelector("#speech");
  if (!("speechSynthesis" in window)) {
    out.textContent = "Read aloud is unavailable in this browser.";
    return;
  }
  speechSynthesis.cancel();
  let a = subjects[selected],
    lang = ["en-IN", "mr-IN", "hi-IN"][s.lang],
    voices = speechSynthesis.getVoices().filter((v) => !s.p4?.low || v.localService),
    voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2))),
    idx = s.lang;
  if (!voice && s.p4?.low) {
    out.textContent = "No local voice available; read the displayed text.";
    return;
  }
  if (!voice && s.lang !== 0) {
    idx = 0;
    lang = "en-IN";
    voice = voices.find((v) => v.lang.startsWith("en"));
    out.textContent = "Selected language voice unavailable. Reading the English version instead.";
  } else out.textContent = "Reading aloud…";
  let u = new SpeechSynthesisUtterance(a.body[idx]);
  u.lang = lang;
  u.rate = s.speed;
  if (voice) u.voice = voice;
  let card = document.querySelector("#lesson");
  card.classList.add("speaking");
  u.onend = () => {
    card.classList.remove("speaking");
    out.textContent = "Finished.";
  };
  u.onerror = () => {
    card.classList.remove("speaking");
    out.textContent = "Audio unavailable. Use the displayed text.";
  };
  speechSynthesis.speak(u);
}
function latest() {
  return s.history.at(-1)?.answers || (s.answers.length === 10 ? s.answers : []);
}
function mastery(i) {
  let a = latest(),
    q = qs.map((x, j) => (x[3] === i ? j : -1)).filter((j) => j >= 0);
  return a.length === 10 && q.length
    ? { right: q.filter((j) => a[j] === qs[j][2]).length, total: q.length }
    : null;
}
function roadmap() {
  let order = subjects
    .map((x, i) => i)
    .sort((a, b) => {
      let rank = (i) => {
        let m = mastery(i);
        return m && m.right < m.total ? 0 : !s.done.includes(i) ? 1 : 2;
      };
      return rank(a) - rank(b);
    });
  return `<section class="section card"><h2>${l("Your learning roadmap", "तुमचा अभ्यास मार्ग", "आपका अध्ययन मार्ग")}</h2><p>${l("Suggested from your latest quiz and completed lessons.", "शेवटची प्रश्नमंजुषा व पूर्ण धड्यांवर आधारित सूचना.", "अंतिम प्रश्नोत्तरी और पूर्ण पाठों पर आधारित सुझाव।")}</p><div class="grid">${order
    .slice(0, 3)
    .map((i) => {
      let m = mastery(i);
      return `<div class="card"><h3>${esc(tr(subjects[i].title))}</h3><p>${m && m.right < m.total ? l("Review missed concepts", "चुकलेले मुद्दे पुन्हा शिका", "छूटे विषय दोहराएँ") : s.done.includes(i) ? l("Revise", "उजळणी", "दोहराएँ") : l("Learn next", "पुढे शिका", "आगे सीखें")}</p>${btn(l("Open lesson", "धडा उघडा", "पाठ खोलें"), "lesson:" + i)}</div>`;
    })
    .join("")}</div></section>`;
}
function analytics() {
  return `<section class="section card"><h2>${l("Subject mastery", "विषयनिहाय प्रगती", "विषय प्रगति")}</h2><p>${l("Based on the latest completed core quiz; new topics are not yet assessed.", "शेवटच्या पूर्ण मुख्य प्रश्नमंजुषेवर आधारित; नवीन विषयांचे मूल्यांकन बाकी.", "अंतिम पूर्ण मुख्य प्रश्नोत्तरी पर आधारित; नए विषयों का आकलन बाकी।")}</p>${subjects
    .map((a, i) => {
      let m = mastery(i);
      return `<p><b>${esc(tr(a.title))}</b> · ${m ? m.right + "/" + m.total : l("Not assessed", "मूल्यांकन नाही", "आकलन नहीं")}</p>${m ? `<progress value="${m.right}" max="${m.total}" aria-label="${esc(tr(a.title))}"></progress>` : ""}`;
    })
    .join("")}<h2>${l("Quiz history", "प्रश्नमंजुषा इतिहास", "प्रश्नोत्तरी इतिहास")}</h2>${
    s.history
      .slice()
      .reverse()
      .map(
        (x) =>
          `<p>${esc(new Date(x.date).toLocaleDateString())} · ${x.answers.filter((v, i) => v === qs[i][2]).length}/10</p>`,
      )
      .join("") || l("No new attempts recorded yet.", "नवीन प्रयत्न नोंदलेले नाहीत.", "नए प्रयास अभी दर्ज नहीं हैं।")
  }<h2>${l("Achievements", "यश", "उपलब्धियाँ")}</h2><p>${s.done.length ? l("First lesson completed ✓", "पहिला धडा पूर्ण ✓", "पहला पाठ पूर्ण ✓") : ""} ${s.best === 10 ? l("Perfect quiz ✓", "पूर्ण गुण ✓", "पूर्ण अंक ✓") : ""} ${s.done.length === subjects.length ? l("Library explorer ✓", "सर्व धडे पूर्ण ✓", "सभी पाठ पूर्ण ✓") : ""}</p></section>`;
}
const simple = [
  T(
    "Voltage pushes charge; resistance limits current.",
    "विद्युतदाब भाराला चालना देतो; प्रतिरोध प्रवाह मर्यादित करतो.",
    "विभवांतर आवेश को चलाता है; प्रतिरोध धारा सीमित करता है।",
  ),
  T(
    "Variables store values, loops repeat, arrays group values.",
    "चल मूल्य ठेवतात, लूप पुनरावृत्ती करतात, सारणी मूल्ये गटबद्ध करते.",
    "चर मान रखते हैं, लूप दोहराते हैं, सरणी मानों का समूह है।",
  ),
  T(
    "Count favourable outcomes and divide by all equally likely outcomes.",
    "अनुकूल परिणाम मोजा व सर्व समान शक्य परिणामांनी भाग द्या.",
    "अनुकूल परिणाम गिनें और सभी समान संभावित परिणामों से भाग दें।",
  ),
  T(
    "Sound needs matter; frequency counts vibrations per second.",
    "ध्वनीला माध्यम लागते; वारंवारता म्हणजे प्रति सेकंद कंपने.",
    "ध्वनि को माध्यम चाहिए; आवृत्ति प्रति सेकंड कंपन गिनती है।",
  ),
  T("Percent means out of 100.", "टक्के म्हणजे शंभरातील भाग.", "प्रतिशत का अर्थ सौ में से है।"),
  T("Divide distance by time.", "अंतराला वेळेने भाग द्या.", "दूरी को समय से भाग दें।"),
  T("Add matching entries.", "समान स्थानावरील घटक जोडा.", "समान स्थान के घटक जोड़ें।"),
  T(
    "Add the place values where the bit is 1.",
    "बिट 1 असलेल्या स्थानांची मूल्ये जोडा.",
    "जहाँ बिट 1 है, वहाँ के स्थान मान जोड़ें।",
  ),
];
function reading() {
  let a = subjects[selected];
  return `<section class="section card" id="guide"><h2>${l("Smart reading assistant", "स्मार्ट वाचन सहाय्यक", "स्मार्ट पठन सहायक")}</h2><p>${esc(bi(simple[selected]))}</p><p>${esc(bi(a.term))}</p><div id="sentences">${a.body[
    s.lang
  ]
    .split(/(?<=[.!?।])\s+/)
    .map((x, i) => `<p class="sentence" data-sentence="${i}">${esc(x)}</p>`)
    .join(
      "",
    )}</div>${btn(l("Listen sentence by sentence", "वाक्यनिहाय ऐका", "वाक्यवार सुनें"), "guided")}${btn(l("Stop", "थांबवा", "रोकें"), "stop")}<p id="guideStatus" role="status"></p>${btn(l("Print / save bilingual notes", "द्विभाषिक नोट्स छापा / जतन", "द्विभाषी नोट्स छापें / सहेजें"), "notes")}</section>`;
}
let speechRun = 0;
function guided() {
  if (!("speechSynthesis" in window)) {
    document.querySelector("#guideStatus").textContent = l(
      "Audio unavailable",
      "आवाज उपलब्ध नाही",
      "ऑडियो उपलब्ध नहीं",
    );
    return;
  }
  let run = ++speechRun;
  speechSynthesis.cancel();
  let lang = ["en-IN", "mr-IN", "hi-IN"][s.lang],
    v = speechSynthesis
      .getVoices()
      .find((x) => x.lang.toLowerCase().startsWith(lang.slice(0, 2)) && (!s.p4?.low || x.localService)),
    out = document.querySelector("#guideStatus"),
    nodes = [...document.querySelectorAll(".sentence")];
  if ((s.lang || s.p4?.low) && !v) {
    out.textContent = l(
      "Regional voice unavailable; use displayed text or select English.",
      "प्रादेशिक आवाज नाही; मजकूर वाचा किंवा इंग्रजी निवडा.",
      "क्षेत्रीय आवाज उपलब्ध नहीं; पाठ पढ़ें या अंग्रेज़ी चुनें।",
    );
    return;
  }
  let i = 0;
  function next() {
    if (run !== speechRun || !out.isConnected) return;
    nodes.forEach((n) => n.classList.remove("current-sentence"));
    if (i >= nodes.length) {
      out.textContent = l("Finished", "पूर्ण", "पूर्ण");
      return;
    }
    let node = nodes[i++];
    node.classList.add("current-sentence");
    out.textContent = `${i}/${nodes.length}`;
    let u = new SpeechSynthesisUtterance(node.textContent);
    u.lang = lang;
    u.rate = s.speed;
    if (v) u.voice = v;
    u.onend = next;
    u.onerror = () => {
      node.classList.remove("current-sentence");
      out.textContent = l(
        "Audio stopped or unavailable",
        "आवाज थांबला किंवा उपलब्ध नाही",
        "ऑडियो रुका या उपलब्ध नहीं",
      );
    };
    speechSynthesis.speak(u);
  }
  next();
}
function revision() {
  let a = subjects[flash];
  return `<h1>${l("Revision studio", "उजळणी केंद्र", "पुनरावृत्ति केंद्र")}</h1><section class="card"><span class="tag">${flash + 1}/${subjects.length}</span><h2>${esc(bi(a.title))}</h2><p>${l("Recall the formula or key idea, then reveal the answer.", "सूत्र किंवा मुख्य कल्पना आठवा व उत्तर पहा.", "सूत्र या मुख्य विचार याद करें, फिर उत्तर देखें।")}</p>${reveal ? `<p><b>${esc(a.formula)}</b></p><p>${esc(bi(simple[flash]))}</p>` : ""}<div class="actions">${btn(l("Previous", "मागील", "पिछला"), "prevFlash")}${btn(reveal ? l("Hide answer", "उत्तर लपवा", "उत्तर छिपाएँ") : l("Reveal answer", "उत्तर पहा", "उत्तर देखें"), "flip", `aria-pressed="${reveal}"`)}${btn(l("Next", "पुढील", "अगला"), "nextFlash")}</div></section><section class="section card"><h2>${l("Formula sheet", "सूत्रपत्रक", "सूत्र पत्रक")}</h2>${subjects.map((x) => `<p><b>${esc(bi(x.title))}</b> — ${esc(x.formula)}<br>${esc(bi(x.term))}</p>`).join("")}${btn(l("Print / save notes and formulas", "नोट्स व सूत्रे छापा / जतन", "नोट्स और सूत्र छापें / सहेजें"), "notes")}</section>`;
}
function printNotes() {
  let lang = s.lang || 1,
    area = document.createElement("section");
  area.id = "printNotes";
  area.innerHTML = `<h1>VidyaSetu NM — Study notes</h1>${(page === "learn" ? [subjects[selected]] : subjects).map((a) => `<article><h2>${esc(a.title[0])} / ${esc(a.title[lang])}</h2><p>${esc(a.body[0])}</p><p lang="${["en", "mr", "hi"][lang]}">${esc(a.body[lang])}</p><p><b>${esc(a.formula)}</b></p></article>`).join("")}`;
  document.body.append(area);
  try {
    window.print();
  } finally {
    area.remove();
  }
}

document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    search = e.target.value;
    terms();
  }
});
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-act]");
  if (!b) return;
  let a = b.dataset.act;
  if (a === "guided") {
    guided();
    return;
  }
  if (a === "speak") {
    speak();
    return;
  }
  if (a === "notes") {
    printNotes();
    return;
  }
  if (a === "revision") {
    speechRun++;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    page = "revision";
    render(true);
    return;
  }
  if (a === "flip") {
    reveal = !reveal;
    render();
    return;
  }
  if (a === "nextFlash") {
    flash = (flash + 1) % subjects.length;
    reveal = false;
    render();
    return;
  }
  if (a === "prevFlash") {
    flash = (flash + subjects.length - 1) % subjects.length;
    reveal = false;
    render();
    return;
  }
  if (a === "stop") {
    speechRun++;
    document.querySelectorAll(".current-sentence").forEach((n) => n.classList.remove("current-sentence"));
    if (document.querySelector("#guideStatus"))
      document.querySelector("#guideStatus").textContent = l("Stopped", "थांबले", "रुका");
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    document.querySelector("#lesson")?.classList.remove("speaking");
    if (document.querySelector("#speech")) document.querySelector("#speech").textContent = "Stopped.";
    return;
  }
  if (a === "print") {
    print();
    return;
  }
  if (a.startsWith("lang")) s.lang = +a.slice(4);
  else if (["dual", "contrast", "readable", "dark"].includes(a)) s[a] = !s[a];
  else if (a === "larger") s.scale = Math.min(2, +(s.scale + 0.1).toFixed(1));
  else if (a === "smaller") s.scale = Math.max(1, +(s.scale - 0.1).toFixed(1));
  else if (a.startsWith("nav:")) page = a.slice(4);
  else if (a.startsWith("lesson:")) {
    selected = +a.slice(7);
    page = "learn";
  } else if (a === "speed08") s.speed = 0.8;
  else if (a === "speed10") s.speed = 1;
  else if (a === "saveLesson" && !s.saved.includes(selected)) s.saved.push(selected);
  else if (a === "complete") {
    if (!s.done.includes(selected)) s.done.push(selected);
    activity();
  } else if (a.startsWith("answer:") && s.answers.length < 10) {
    s.answers.push(+a.slice(7));
    if (s.answers.length === 10) {
      s.best = Math.max(s.best, s.answers.filter((v, i) => v === qs[i][2]).length);
      s.history.push({ date: new Date().toISOString(), answers: [...s.answers] });
      s.history = s.history.slice(-30);
      activity();
    }
  } else if (a === "resetQuiz") s.answers = [];
  else if (a === "resetAll") {
    if (
      !confirm(
        l(
          "Reset learning progress, XP and all local assessment reports?",
          "प्रगती, XP व सर्व स्थानिक चाचणी अहवाल हटवायचे?",
          "प्रगति, XP और सभी स्थानीय जाँच रिपोर्ट हटाएँ?",
        ),
      )
    )
      return;
    u = { ...fresh12(), level: u.level, profile: u.profile };
    selected = 0;
    store12();
    v51done = [];
    v51answers = {};
    v51save();
    s = {
      ...s,
      lastLesson: null,
      done: [],
      answers: [],
      best: 0,
      streak: 0,
      day: "",
      saved: [],
      history: [],
      p4: { ...s.p4, extra: [], extraIndex: 0 },
    };
  }
  speechRun++;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  save();
  render(a.startsWith("nav:") || a.startsWith("lesson:") || a.startsWith("answer:"));
  if (!a.startsWith("nav:") && !a.startsWith("lesson:") && !a.startsWith("answer:"))
    document.querySelector(`[data-act="${a}"]`)?.focus();
});
window.addEventListener("online", status);
window.addEventListener("offline", status);
// Phase 4 additions; original learning data and core quiz remain intact.
const p4defaults = {
  letter: 0,
  word: 0,
  line: 1.65,
  font: "system",
  motion: false,
  low: false,
  beginner: false,
  step: 0,
  extra: [],
  extraIndex: 0,
};
function p4clean(v) {
  let o = { ...p4defaults };
  for (let k of ["motion", "low", "beginner"]) o[k] = v[k] === true;
  for (let [k, min, max] of [
    ["letter", 0, 0.15],
    ["word", 0, 0.3],
    ["line", 1.4, 2.5],
    ["step", 0, 3],
    ["extraIndex", 0, 3],
  ])
    if (typeof v[k] === "number" && Number.isFinite(v[k])) o[k] = Math.max(min, Math.min(max, v[k]));
  o.step = Math.floor(o.step);
  o.extraIndex = Math.floor(o.extraIndex);
  if (["system", "serif", "mono"].includes(v.font)) o.font = v.font;
  if (Array.isArray(v.extra))
    o.extra = v.extra.slice(0, 4).map((x) => (Number.isInteger(x) && x >= 0 && x < 3 ? x : null));
  return o;
}
try {
  s = p4valid(s);
} catch {
  s = { ...defaults, p4: p4clean({}) };
}
s.p4 = p4clean(s.p4 || {});
let p4open = false,
  p4offline = "",
  p4Install = null,
  p4rec = null,
  p4utter = null;
const p4q = [
  { q: T("25% of 80 is?", "80 चे 25% किती?", "80 का 25% कितना?"), o: ["20", "25", "40"], a: 0 },
  {
    q: T("60 km in 2 hours: speed?", "2 तासांत 60 किमी: वेग?", "2 घंटे में 60 किमी: चाल?"),
    o: ["120 km/h", "30 km/h", "60 km/h"],
    a: 1,
  },
  {
    q: T(
      "A matrix with 2 rows and 3 columns has order?",
      "2 ओळी व 3 स्तंभ असलेल्या सारणीचा क्रम?",
      "2 पंक्तियों और 3 स्तंभों वाली आव्यूह की कोटि?",
    ),
    o: ["3 × 2", "2 × 2", "2 × 3"],
    a: 2,
  },
  {
    q: T("Binary 101 equals which decimal number?", "द्विमान 101 चा दशमान अंक?", "द्विआधारी 101 का दशमलव मान?"),
    o: ["5", "3", "7"],
    a: 0,
  },
];
const p4txt = (...x) => l(...x),
  p4b = (t, a) => `<button type="button" data-p4="${a}">${esc(t)}</button>`,
  p4range = (k, t, min, max, step, v) =>
    `<label>${esc(t)} <output id="out-${k}">${v}</output><input type="range" data-p4range="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
function p4apply() {
  let p = s.p4;
  document.body.classList.toggle("p4motion", p.motion);
  document.body.classList.toggle("p4low", p.low);
  document.body.classList.toggle("p4begin", p.beginner);
  document.body.style.setProperty("--p4letter", p.letter + "em");
  document.body.style.setProperty("--p4word", p.word + "em");
  document.body.style.setProperty("--p4line", p.line);
  document.body.style.setProperty(
    "--p4font",
    p.font === "serif" ? "Georgia, serif" : p.font === "mono" ? "monospace" : "system-ui",
  );
  document.documentElement.style.setProperty("--scale", s.scale);
}
function p4audio(text, lang = s.lang) {
  let out = document.querySelector("#p4status");
  if (!("speechSynthesis" in window)) {
    out.textContent = l(
      "Speech unavailable. Read the text instead.",
      "आवाज उपलब्ध नाही. मजकूर वाचा.",
      "आवाज़ उपलब्ध नहीं। पाठ पढ़ें।",
    );
    return;
  }
  speechRun++;
  speechSynthesis.cancel();
  let code = ["en", "mr", "hi"][lang],
    voices = speechSynthesis.getVoices(),
    v = voices.find((x) => x.lang.toLowerCase().startsWith(code) && (!s.p4.low || x.localService));
  if ((!v && lang !== 0) || (!v && s.p4.low)) {
    out.textContent = l(
      "Matching voice unavailable. Use the text.",
      "योग्य आवाज उपलब्ध नाही. मजकूर वापरा.",
      "उपयुक्त आवाज़ उपलब्ध नहीं। पाठ पढ़ें।",
    );
    return;
  }
  let u = new SpeechSynthesisUtterance(text);
  p4utter = u;
  u.lang = code + "-IN";
  u.rate = s.speed;
  if (v) u.voice = v;
  u.onend = () => {
    out.textContent = l("Finished", "पूर्ण", "पूर्ण");
  };
  u.onerror = () => {
    out.textContent = l(
      "Speech stopped or unavailable",
      "आवाज थांबला किंवा उपलब्ध नाही",
      "आवाज़ रुकी या उपलब्ध नहीं",
    );
  };
  out.textContent = l("Reading…", "वाचन सुरू…", "पढ़ रहे हैं…");
  speechSynthesis.speak(u);
}
function p4studio() {
  let p = s.p4;
  return `<section class="card section p4studio" aria-labelledby="p4title"><h2 id="p4title">${l("Accessibility & offline centre", "सुलभता व ऑफलाइन केंद्र", "सुगम्यता और ऑफलाइन केंद्र")}</h2><div class="p4grid">${p4range("scale", l("Text size (100–200%)", "अक्षर आकार (100–200%)", "अक्षर आकार (100–200%)"), 1, 2, 0.1, s.scale)}${p4range("letter", l("Letter spacing", "अक्षर अंतर", "अक्षर अंतर"), 0, 0.15, 0.01, p.letter)}${p4range("word", l("Word spacing", "शब्द अंतर", "शब्द अंतर"), 0, 0.3, 0.02, p.word)}${p4range("line", l("Line spacing", "ओळ अंतर", "पंक्ति अंतर"), 1.4, 2.5, 0.1, p.line)}<label>${l("Reading font", "वाचन फॉन्ट", "पठन फ़ॉन्ट")}<select id="p4font">${[
    ["system", l("System", "मूळ", "मूल")],
    ["serif", "Serif"],
    ["mono", "Monospace"],
  ]
    .map(([v, t]) => `<option value="${v}" ${p.font === v ? "selected" : ""}>${esc(t)}</option>`)
    .join("")}</select></label>${[
    ["motion", l("Reduce motion", "हालचाल कमी करा", "गति कम करें")],
    ["low", l("Low-data mode", "कमी डेटा मोड", "कम डेटा मोड")],
    ["beginner", l("Beginner mode", "नवशिक्या मोड", "शुरुआती मोड")],
  ]
    .map(
      ([k, t]) =>
        `<label><input type="checkbox" data-p4toggle="${k}" ${p[k] ? "checked" : ""}> ${esc(t)}</label>`,
    )
    .join(
      "",
    )}</div><p>${l("Preview: Learning is for everyone.", "नमुना: शिक्षण सर्वांसाठी आहे.", "नमूना: शिक्षा सभी के लिए है।")}</p>${p4b(l("Reset accessibility", "सुलभता रीसेट", "सुगम्यता रीसेट"), "resetAccess") + p4b(l("Close studio", "केंद्र बंद करा", "केंद्र बंद करें"), "studio")}<hr><h3>${l("Offline learning", "ऑफलाइन अभ्यास", "ऑफलाइन अध्ययन")}</h3><p>${s.saved.length}/${subjects.length} ${l("lessons bookmarked; all lesson text is bundled.", "धडे जतन; सर्व मजकूर समाविष्ट आहे.", "पाठ सहेजे; सभी पाठ शामिल हैं।")}</p><div class="actions">${p4b(l("Check offline readiness", "ऑफलाइन तपासा", "ऑफलाइन जाँचें"), "check")}${p4b(l("Save all lessons", "सर्व धडे जतन", "सभी पाठ सहेजें"), "saveAll")}${p4b(l("Install app", "अ‍ॅप स्थापित करा", "ऐप इंस्टॉल करें"), "install")}</div><p id="p4offline" role="status">${esc(p4offline)}</p>${s.saved.map((i) => btn(tr(subjects[i].title), "lesson:" + i)).join(" ")}<hr><h3>${l("Progress backup", "प्रगती बॅकअप", "प्रगति बैकअप")}</h3>${p4b(l("Export progress", "प्रगती निर्यात", "प्रगति निर्यात"), "export")} <label>${l("Import backup", "बॅकअप आयात", "बैकअप आयात")} <input id="p4import" type="file" accept=".json,application/json"></label><p>${l("Includes activity, XP and assessment history. Personal notes stay on this device.", "कार्य, XP व चाचणी नोंदी समाविष्ट. खासगी टिपणे उपकरणावरच राहतात.", "गतिविधियाँ, XP और जाँच का इतिहास शामिल हैं। निजी नोट्स इसी डिवाइस पर रहते हैं।")}</p><p id="p4backup"  role="status"></p></section>`;
}
function p4help() {
  let steps = [
    l("Choose your language using the toolbar.", "टूलबारमधून भाषा निवडा.", "टूलबार से भाषा चुनें।"),
    l("Open Learn and pick a lesson.", "शिका उघडा व धडा निवडा.", "सीखें खोलें और पाठ चुनें।"),
    l("Listen or read, then mark complete.", "ऐका किंवा वाचा व पूर्ण करा.", "सुनें या पढ़ें और पूर्ण करें।"),
    l("Try the quiz and review progress.", "प्रश्नमंजुषा सोडवा व प्रगती पहा.", "प्रश्नोत्तरी दें और प्रगति देखें।"),
  ];
  return `<section class="card section p4help"><h2>${l("Learning guide", "अभ्यास मार्गदर्शक", "अध्ययन मार्गदर्शक")} ${s.p4.step + 1}/4</h2><p>${steps[s.p4.step]}</p>${p4b(l("Previous", "मागे", "पिछला"), "prev")}${p4b(l("Next step", "पुढे", "अगला"), "next")}${btn(tr(labels.learn), "nav:learn")}${btn(tr(labels.quiz), "nav:quiz")}</section>`;
}
function p4controls() {
  return `<section class="card section"><h2>${l("Audio controls", "आवाज नियंत्रण", "ऑडियो नियंत्रण")}</h2><label>${l("Speed", "गती", "गति")} <select id="p4speed">${[0.75, 0.8, 1, 1.25, 1.5].map((v) => `<option ${s.speed === v ? "selected" : ""} value="${v}">${v}×</option>`).join("")}</select></label><div class="actions">${p4b(l("Pause", "विराम", "विराम"), "pause")}${p4b(l("Resume", "पुन्हा सुरू", "जारी रखें"), "resume")}${p4b(l("Stop", "थांबवा", "रोकें"), "stop")}${p4b(l("Check voices", "आवाज तपासा", "आवाज़ जाँचें"), "voices")}</div><p id="p4status" role="status"></p></section>`;
}
function p4assessment() {
  let i = s.p4.extraIndex,
    q = p4q[i],
    a = s.p4.extra[i];
  return `<section class="card section"><h2>${l("Extra practice · no timer", "अतिरिक्त सराव · वेळ मर्यादा नाही", "अतिरिक्त अभ्यास · समय सीमा नहीं")}</h2><p>${esc(bi(subjects[i + 4].title))} · ${i + 1}/4</p><h3>${esc(bi(q.q))}</h3>${q.o.map((x, j) => p4b(x, "extra:" + j)).join(" ")}<p role="status">${a == null ? "" : a === q.a ? l("Correct!", "बरोबर!", "सही!") : l("Review answer: ", "उत्तर तपासा: ", "उत्तर देखें: ") + q.o[q.a]}</p>${p4b(l("Listen to question and choices", "प्रश्न व पर्याय ऐका", "प्रश्न और विकल्प सुनें"), "extraSpeak")}${p4b(l("Next question", "पुढील प्रश्न", "अगला प्रश्न"), "extraNext")}${p4b(l("Reset extra practice", "अतिरिक्त सराव रीसेट", "अतिरिक्त अभ्यास रीसेट"), "extraReset")}<p>${s.p4.extra.filter((x, j) => x === p4q[j].a).length}/4</p></section>`;
}
const oldRender = render;
render = function (focus = false) {
  oldRender(focus);
  p4apply();
  document
    .querySelector("#tools")
    .insertAdjacentHTML(
      "beforeend",
      p4b(l("Accessibility Studio", "सुलभता केंद्र", "सुगम्यता केंद्र"), "studio") +
        p4b(l("Beginner guide", "अभ्यास मार्गदर्शक", "अध्ययन मार्गदर्शक"), "help"),
    );
  if (p4open) main.insertAdjacentHTML("afterbegin", p4studio());
  else if (page === "home")
    main.insertAdjacentHTML(
      "afterbegin",
      `<section class="card section p4quick"><h2>${l("Accessibility & offline tools", "सुलभता व ऑफलाइन साधने", "सुगम्यता और ऑफलाइन उपकरण")}</h2><p>${l("Open settings for text size, spacing, fonts, offline saving and progress backup.", "अक्षर आकार, अंतर, फॉन्ट, ऑफलाइन व बॅकअप सेटिंग उघडा.", "अक्षर आकार, अंतर, फ़ॉन्ट, ऑफलाइन और बैकअप सेटिंग खोलें।")}</p><div class="actions">${p4b(l("Open Accessibility Studio", "सुलभता केंद्र उघडा", "सुगम्यता केंद्र खोलें"), "studio")}${p4b(l("Beginner guide", "अभ्यास मार्गदर्शक", "अध्ययन मार्गदर्शक"), "help")}${btn(l("Audio & voice search", "आवाज व शोध", "ऑडियो और खोज"), "nav:learn")}${btn(l("Extra practice", "अतिरिक्त सराव", "अतिरिक्त अभ्यास"), "nav:quiz")}</div></section>`,
    );
  if (s.p4.beginner) main.insertAdjacentHTML("afterbegin", p4help());
  if (page === "learn" || page === "quiz") {
    main.insertAdjacentHTML("beforeend", p4controls());
    if (page === "quiz") {
      if (s.answers.length < 10)
        main.insertAdjacentHTML(
          "beforeend",
          p4b(l("Read current question and choices", "प्रश्न व पर्याय ऐका", "प्रश्न और विकल्प सुनें"), "coreSpeak"),
        );
      main.insertAdjacentHTML("beforeend", p4assessment());
    }
  }
  if (page === "gloss" || page === "learn")
    main.insertAdjacentHTML(
      "afterbegin",
      `<section class="card"><label>${l("Find a topic", "विषय शोधा", "विषय खोजें")} <input id="p4search" type="search"></label>${p4b(l("Voice search", "आवाजाने शोधा", "आवाज़ से खोजें"), "voice")}${p4b(l("Stop microphone", "माइक थांबवा", "माइक रोकें"), "micStop")}<p id="p4mic" role="status"></p><div id="p4results"></div></section>`,
    );
};
function p4find(v) {
  let el = document.querySelector("#p4results");
  if (!el) return;
  let term = v.trim().toLowerCase();
  el.innerHTML = term
    ? subjects
        .map((x, i) => ({ x, i }))
        .filter(({ x }) => [...x.title, ...x.term].join(" ").toLowerCase().includes(term))
        .map(({ x, i }) => btn(tr(x.title), "lesson:" + i))
        .join(" ") || esc(l("No matching topic", "विषय सापडला नाही", "विषय नहीं मिला"))
    : "";
  if (page === "gloss") {
    search = v;
    let e = document.querySelector("#search");
    if (e) e.value = v;
    terms();
  }
}
function p4valid(v) {
  if (
    !v ||
    typeof v !== "object" ||
    Array.isArray(v) ||
    !Array.isArray(v.done) ||
    !Array.isArray(v.answers) ||
    !Array.isArray(v.saved)
  )
    throw Error("Invalid backup");
  let o = { ...defaults };
  for (let k of ["dark", "dual", "contrast", "readable"]) if (typeof v[k] === "boolean") o[k] = v[k];
  if ([0, 1, 2].includes(v.lang)) o.lang = v.lang;
  if (typeof v.scale === "number" && v.scale >= 1 && v.scale <= 2) o.scale = v.scale;
  if ([0.75, 0.8, 1, 1.25, 1.5].includes(v.speed)) o.speed = v.speed;
  for (let k of ["done", "saved"])
    if (Array.isArray(v[k]))
      o[k] = [...new Set(v[k].filter((x) => Number.isInteger(x) && x >= 0 && x < subjects.length))];
  let validAnswers = (a) =>
    Array.isArray(a) &&
    a.length <= 10 &&
    a.every((x, i) => Number.isInteger(x) && x >= 0 && x < qs[i][1].length);
  if (validAnswers(v.answers)) o.answers = v.answers;
  if (Array.isArray(v.history))
    o.history = v.history
      .filter(
        (h) =>
          h &&
          validAnswers(h.answers) &&
          h.answers.length === 10 &&
          typeof h.date === "string" &&
          Number.isFinite(Date.parse(h.date)),
      )
      .slice(-30)
      .map((h) => ({ date: h.date, answers: h.answers }));
  o.best = Math.max(
    0,
    ...o.history.map((h) => h.answers.filter((x, i) => x === qs[i][2]).length),
    Number.isInteger(v.best) && v.best >= 0 && v.best <= 10 ? v.best : 0,
  );
  if (Number.isInteger(v.streak) && v.streak >= 0 && v.streak <= 100000) o.streak = v.streak;
  if (typeof v.day === "string" && v.day.length <= 40) o.day = v.day;
  if (Number.isInteger(v.lastLesson) && subjects[v.lastLesson]) o.lastLesson = v.lastLesson;
  o.p4 = p4clean(v.p4 || {});
  return o;
}
document.addEventListener("input", (e) => {
  let k = e.target.dataset.p4range;
  if (k) {
    let v = +e.target.value;
    if (k === "scale") s.scale = v;
    else s.p4[k] = v;
    document.querySelector("#out-" + k).textContent = v;
    p4apply();
    save();
  }
  if (e.target.id === "p4search") p4find(e.target.value);
});
document.addEventListener("change", async (e) => {
  let t = e.target,
    k = t.dataset.p4toggle;
  if (k) {
    s.p4[k] = t.checked;
    save();
    render();
  }
  if (t.id === "p4font") {
    s.p4.font = t.value;
    p4apply();
    save();
  }
  if (t.id === "p4speed") {
    s.speed = +t.value;
    save();
    document
      .querySelectorAll("[data-act=speed08],[data-act=speed10]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.act === "speed08" ? s.speed === 0.8 : s.speed === 1)),
      );
  }
  if (t.id === "p4import") {
    try {
      let f = t.files[0];
      if (!f) return;
      if (f.size > 3000000) throw Error("File too large");
      let v = JSON.parse(await f.text());
      let next = inspect13(v);
      if (!confirm(l("Replace current progress with backup?", "सध्याची प्रगती बदलायची?", "वर्तमान प्रगति बदलें?")))
        return;
      restore13(next);
      document.querySelector("#p4backup").textContent = l(
        "Backup imported",
        "बॅकअप आयात झाला",
        "बैकअप आयात हुआ",
      );
    } catch (err) {
      document.querySelector("#p4backup").textContent = l(
        "Invalid backup file",
        "अवैध बॅकअप फाइल",
        "अमान्य बैकअप फ़ाइल",
      );
    }
  }
});
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  p4Install = e;
});
document.addEventListener("click", async (e) => {
  let b = e.target.closest("[data-p4]");
  if (!b) return;
  let a = b.dataset.p4;
  let redraw = () => {
    save();
    render();
    document.querySelector(`[data-p4="${a}"]`)?.focus();
  };
  if (a === "studio") {
    p4open = !p4open;
    redraw();
    if (p4open) document.querySelector("#p4title")?.scrollIntoView({ block: "start" });
    return;
  }
  if (a === "help") {
    s.p4.beginner = !s.p4.beginner;
    redraw();
    return;
  }
  if (a === "prev" || a === "next") {
    s.p4.step = (s.p4.step + (a === "next" ? 1 : 3)) % 4;
    redraw();
    return;
  }
  if (a === "resetAccess") {
    u.profile = 0;
    store12();
    let p = s.p4;
    s.p4 = { ...p, ...p4defaults, extra: p.extra, extraIndex: p.extraIndex };
    s.scale = 1;
    s.readable = false;
    s.contrast = false;
    s.speed = 1;
    redraw();
    return;
  }
  if (a === "saveAll") {
    s.saved = subjects.map((_, i) => i);
    redraw();
    return;
  }
  if (a === "check") {
    await refresh13();
    let ready = ready13;
    p4offline =
      location.protocol === "file:"
        ? l(
            "Local HTML: text and quiz are bundled.",
            "स्थानिक HTML: मजकूर व प्रश्नमंजुषा समाविष्ट.",
            "स्थानीय HTML: पाठ और प्रश्नोत्तरी शामिल।",
          )
        : ready
          ? l(
              "Offline cache ready. Test with network disabled.",
              "ऑफलाइन कॅश तयार. नेटवर्क बंद करून तपासा.",
              "ऑफलाइन कैश तैयार। नेटवर्क बंद करके जाँचें।",
            )
          : l("Cache not confirmed yet.", "कॅश अद्याप पुष्टी नाही.", "कैश अभी पुष्ट नहीं।");
    if (document.querySelector("#p4offline")) document.querySelector("#p4offline").textContent = p4offline;
    return;
  }
  if (a === "install") {
    if (p4Install) {
      await p4Install.prompt();
      p4Install = null;
    } else
      document.querySelector("#p4offline").textContent = l(
        "Use browser install menu on HTTPS when available.",
        "HTTPS वर ब्राउझरच्या इंस्टॉल मेनूचा वापर करा.",
        "HTTPS पर ब्राउज़र इंस्टॉल मेनू का उपयोग करें।",
      );
    return;
  }
  if (a === "export") {
    let url = URL.createObjectURL(new Blob([JSON.stringify(export13())], { type: "application/json" }));
    let x = document.createElement("a");
    x.href = url;
    x.download = "vidyasetu-progress.json";
    x.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (["pause", "resume", "stop", "voices"].includes(a)) {
    let out = document.querySelector("#p4status");
    if (!("speechSynthesis" in window)) {
      out.textContent = l("Audio unavailable", "आवाज उपलब्ध नाही", "ऑडियो उपलब्ध नहीं");
      return;
    }
    if (a === "pause") speechSynthesis.pause();
    if (a === "resume") speechSynthesis.resume();
    if (a === "stop") {
      speechRun++;
      speechSynthesis.cancel();
      document.querySelectorAll(".current-sentence").forEach((x) => x.classList.remove("current-sentence"));
      document.querySelector("#lesson")?.classList.remove("speaking");
    }
    out.textContent =
      a === "voices"
        ? ["en", "mr", "hi"]
            .map(
              (k) =>
                k +
                  ": " +
                  speechSynthesis
                    .getVoices()
                    .filter((v) => v.lang.toLowerCase().startsWith(k))
                    .map((v) => v.name + (v.localService ? " (local)" : ""))
                    .join(", ") || l("No matching voice", "आवाज उपलब्ध नाही", "आवाज़ उपलब्ध नहीं"),
            )
            .join(" | ")
        : {
            pause: l("Paused", "विराम", "विराम"),
            resume: l("Resumed", "पुन्हा सुरू", "जारी"),
            stop: l("Stopped", "थांबले", "रुका"),
          }[a];
    return;
  }
  if (a === "coreSpeak") {
    let q = qs[s.answers.length];
    if (q) p4audio(tr(q[0]) + ". " + q[1].map(tr).join(". "));
    return;
  }
  if (a === "extraSpeak") {
    let q = p4q[s.p4.extraIndex];
    p4audio(tr(q.q) + ". " + q.o.join(". "));
    return;
  }
  if (a.startsWith("extra:")) {
    s.p4.extra[s.p4.extraIndex] = +a.split(":")[1];
    redraw();
    return;
  }
  if (a === "extraNext") {
    s.p4.extraIndex = (s.p4.extraIndex + 1) % 4;
    redraw();
    return;
  }
  if (a === "extraReset") {
    s.p4.extra = [];
    s.p4.extraIndex = 0;
    redraw();
    return;
  }
  if (a === "micStop") {
    p4rec?.abort();
    document.querySelector("#p4mic").textContent = l("Microphone stopped.", "माइक थांबवला.", "माइक बंद किया।");
    return;
  }
  if (a === "voice") {
    let out = document.querySelector("#p4mic"),
      R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R || s.p4.low || !navigator.onLine) {
      out.textContent = l(
        "Voice search unavailable; type your search.",
        "आवाज शोध उपलब्ध नाही; टाइप करा.",
        "आवाज़ खोज उपलब्ध नहीं; टाइप करें।",
      );
      return;
    }
    try {
      p4rec?.abort();
      let r = new R();
      p4rec = r;
      r.lang = ["en-IN", "mr-IN", "hi-IN"][s.lang];
      r.onresult = (ev) => {
        let v = ev.results[0][0].transcript;
        let el = document.querySelector("#p4search");
        if (el) {
          el.value = v;
          p4find(v);
        }
      };
      r.onerror = () => {
        out.textContent = l(
          "Microphone unavailable; type instead.",
          "माइक उपलब्ध नाही; टाइप करा.",
          "माइक उपलब्ध नहीं; टाइप करें।",
        );
      };
      r.onend = () => {
        p4rec = null;
      };
      r.start();
      out.textContent = l(
        "Listening; browser speech service may use internet.",
        "ऐकत आहे; ब्राउझर सेवा इंटरनेट वापरू शकते.",
        "सुन रहे हैं; ब्राउज़र सेवा इंटरनेट उपयोग कर सकती है।",
      );
    } catch {
      out.textContent = l("Could not start microphone", "माइक सुरू झाला नाही", "माइक शुरू नहीं हुआ");
    }
  }
});
// Stop recognition on original navigation and preserve reset behavior for extra practice.
document.addEventListener(
  "click",
  (e) => {
    let a = e.target.closest("[data-act]")?.dataset.act;
    if (a?.startsWith("nav:") || a?.startsWith("lesson:") || a?.startsWith("lang")) p4rec?.abort();
  },
  true,
);

// Phase 4.1: self-contained reading workspace, independent of core learning state.
const r41base = {
  source: "lesson",
  notes: "",
  noteLang: 0,
  bionic: false,
  ruler: false,
  keywords: true,
  position: 25,
  band: 64,
  profile: "standard",
  profiles: {},
};
function cleanReading(v) {
  let o = { ...r41base };
  if (!v || typeof v !== "object" || Array.isArray(v)) return o;
  const bounded = (x, a, b, d) =>
    typeof x === "number" && Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d;
  for (const k of ["bionic", "ruler", "keywords"]) if (typeof v[k] === "boolean") o[k] = v[k];
  if (["lesson", "notes"].includes(v.source)) o.source = v.source;
  if (typeof v.notes === "string") o.notes = v.notes.slice(0, 20000);
  if ([0, 1, 2].includes(v.noteLang)) o.noteLang = v.noteLang;
  if (["standard", "focus", "large", "custom"].includes(v.profile)) o.profile = v.profile;
  o.position = bounded(v.position, 0, 100, 25);
  o.band = bounded(v.band, 24, 160, 64);
  let p = v.profiles?.custom;
  if (p && typeof p === "object") {
    o.profiles = {
      custom: {
        scale: bounded(p.scale, 1, 2, 1),
        letter: bounded(p.letter, 0, 0.15, 0),
        word: bounded(p.word, 0, 0.3, 0),
        line: bounded(p.line, 1.4, 2.5, 1.65),
        font: ["system", "serif", "mono"].includes(p.font) ? p.font : "system",
        bionic: p.bionic === true,
        ruler: p.ruler === true,
        keywords: p.keywords !== false,
        band: bounded(p.band, 24, 160, 64),
      },
    };
  }
  return o;
}
let r41 = { ...r41base };
try {
  r41 = cleanReading(JSON.parse(localStorage.getItem("vidyasetu-reading-41") || "{}"));
} catch {}
let r41open = false,
  r41line = 0,
  r41timer = null,
  r41end = 0,
  r41speech = 0;
const r41save = () => {
  try {
    localStorage.setItem("vidyasetu-reading-41", JSON.stringify(r41));
    return true;
  } catch {
    return false;
  }
};
const r41b = (t, a) => `<button type="button" data-r41="${a}">${esc(t)}</button>`;
const r41t = (...x) => l(...x);
const r41lang = () => (r41.source === "notes" ? r41.noteLang : s.lang);
function r41text() {
  return r41.source === "notes" ? r41.notes : subjects[selected].body[s.lang];
}
function r41sentences() {
  return r41text()
    .split(/(?<=[.!?।])\s+|\n+/u)
    .filter((x) => x.trim());
}
function r41format(text) {
  let terms =
    r41.source === "lesson"
      ? subjects[selected].term[s.lang].split(", ").map((x) => x.toLocaleLowerCase())
      : [];
  return text
    .split(/(\s+)/u)
    .map((w) => {
      let key = r41.keywords && terms.some((t) => w.toLocaleLowerCase().replace(/[.,!?।:;]+$/u, "") === t);
      let out = esc(w);
      if (r41.bionic && /^[A-Za-z]{4,}$/u.test(w)) {
        let n = Math.ceil(w.length / 2);
        out = "<strong>" + esc(w.slice(0, n)) + "</strong>" + esc(w.slice(n));
      }
      return key ? "<mark>" + out + "</mark>" : out;
    })
    .join("");
}
function r41panel() {
  let a = subjects[selected];
  return `<section id="r41studio" class="card section r41studio" aria-labelledby="r41title"><div class="actions"><span class="tag">V4.1 · READING STUDIO</span>${r41b(l("Close studio", "केंद्र बंद करा", "केंद्र बंद करें"), "close")}</div><h2 id="r41title" tabindex="-1">${l("Smart Reading Studio", "स्मार्ट वाचन केंद्र", "स्मार्ट पठन केंद्र")}</h2><p>${l("Read at your own pace. Your personal notes stay on this device.", "आपल्या गतीने वाचा. वैयक्तिक नोट्स याच उपकरणावर राहतात.", "अपनी गति से पढ़ें। निजी नोट्स इसी उपकरण पर रहते हैं।")}</p><div class="actions">${r41b(l("Current lesson", "सध्याचा धडा", "वर्तमान पाठ"), "lesson")}${r41b(l("My study material", "माझे अभ्यास साहित्य", "मेरी अध्ययन सामग्री"), "notes")}</div>${r41.source === "notes" ? `<label for="r41notes">${l("Paste or type notes (20,000 characters maximum)", "नोट्स लिहा किंवा पेस्ट करा (२०,००० अक्षरे)", "नोट्स लिखें या पेस्ट करें (२०,००० अक्षर)")}</label><textarea id="r41notes" maxlength="20000" rows="6">${esc(r41.notes)}</textarea><label>${l("Notes language", "नोट्सची भाषा", "नोट्स की भाषा")} <select id="r41lang">${["English", "मराठी", "हिंदी"].map((x, i) => `<option value="${i}" ${r41.noteLang === i ? "selected" : ""}>${x}</option>`).join("")}</select></label>${r41b(l("Clear notes", "नोट्स हटवा", "नोट्स हटाएँ"), "clear")}` : `<h3>${esc(bi(a.title))}</h3><div class="actions">${subjects.map((x, i) => btn(tr(x.title), "lesson:" + i, `aria-pressed="${selected === i}"`)).join("")}</div>`}<div class="r41grid"><div><h3>${l("Reading tools", "वाचन साधने", "पठन उपकरण")}</h3>${[
    ["bionic", l("Bionic-style bolding (Latin words)", "लॅटिन शब्दांचा ठळक भाग", "लैटिन शब्दों का मोटा भाग")],
    ["ruler", l("Reading ruler", "वाचन पट्टी", "पठन पट्टी")],
    ["keywords", l("Technical keyword highlighting", "तांत्रिक शब्द ठळक", "तकनीकी शब्द हाइलाइट")],
  ]
    .map(
      ([k, t]) =>
        `<label class="r41check"><input type="checkbox" data-r41toggle="${k}" ${r41[k] ? "checked" : ""}> ${esc(t)}</label>`,
    )
    .join(
      "",
    )}<label>${l("Ruler position", "पट्टीचे स्थान", "पट्टी की स्थिति")} <input id="r41pos" type="range" min="0" max="100" value="${r41.position}"></label><label>${l("Ruler height", "पट्टीची उंची", "पट्टी की ऊँचाई")} <input id="r41band" type="range" min="32" max="160" step="8" value="${r41.band}"></label></div><div><h3>${l("Reading profiles", "वाचन प्रोफाइल", "पठन प्रोफ़ाइल")}</h3><label>${l("Profile", "प्रोफाइल", "प्रोफ़ाइल")} <select id="r41profile">${[
    ["standard", l("Standard", "सामान्य", "सामान्य")],
    ["focus", l("Focused reading", "एकाग्र वाचन", "केंद्रित पठन")],
    ["large", l("Large print", "मोठा मजकूर", "बड़ा पाठ")],
    ["custom", l("My profile", "माझे प्रोफाइल", "मेरा प्रोफ़ाइल")],
  ]
    .map(([k, t]) => `<option value="${k}" ${r41.profile === k ? "selected" : ""}>${esc(t)}</option>`)
    .join(
      "",
    )}</select></label><div class="actions">${r41b(l("Apply profile", "प्रोफाइल लागू करा", "प्रोफ़ाइल लागू करें"), "apply")}${r41b(l("Save my profile", "माझे प्रोफाइल जतन", "मेरा प्रोफ़ाइल सहेजें"), "saveprofile")}</div><p>${l("Font and spacing can also be adjusted in Accessibility Studio.", "अक्षर व अंतर सुलभता केंद्रात बदलता येते.", "फ़ॉन्ट और अंतर सुगम्यता केंद्र में बदलें।")}</p></div></div><div id="r41reader" class="r41reader" tabindex="0" aria-label="Reading text" lang="${["en", "mr", "hi"][r41lang()]}"><div id="r41passage"></div><div id="r41ruler" aria-hidden="true"></div></div><div class="actions">${r41b(l("Previous sentence", "मागील वाक्य", "पिछला वाक्य"), "prev")}${r41b(l("Next sentence", "पुढील वाक्य", "अगला वाक्य"), "next")}${r41b(l("Read sentence aloud", "वाक्य ऐका", "वाक्य सुनें"), "speak")}${r41b(l("Stop audio", "आवाज थांबवा", "ऑडियो रोकें"), "stop")}</div><p id="r41status" role="status"></p>${r41.source === "lesson" ? `<div class="r41summary"><h3>${l("Concept summary", "संकल्पना सारांश", "अवधारणा सारांश")}</h3><p>${esc(bi(simple[selected]))}</p><p><strong>${esc(a.formula)}</strong></p><p>${esc(bi(a.term))}</p>${btn(l("Print bilingual lesson", "द्विभाषिक धडा छापा", "द्विभाषी पाठ छापें"), "notes")}</div>` : ""}<div class="r41summary"><h3>${l("Two-minute learning break", "दोन मिनिटांची विश्रांती", "दो मिनट का अध्ययन विराम")}</h3><p>${l("Look away from the screen, relax your shoulders and breathe comfortably.", "स्क्रीनपासून नजर हटवा, खांदे सैल करा आणि सहज श्वास घ्या.", "स्क्रीन से नज़र हटाएँ, कंधे ढीले रखें और आराम से साँस लें।")}</p><output id="r41clock" aria-label="Break time remaining">2:00</output><div class="actions">${r41b(l("Start break", "विश्रांती सुरू", "विराम शुरू"), "break")}${r41b(l("End break", "विश्रांती संपवा", "विराम समाप्त"), "endbreak")}</div><p id="r41breakstatus" role="status"></p></div></section>`;
}
function r41paint() {
  let p = document.querySelector("#r41passage");
  if (!p) return;
  let a = r41sentences();
  r41line = Math.max(0, Math.min(r41line, a.length - 1));
  p.innerHTML = a.length
    ? a
        .map(
          (x, i) =>
            `<p class="r41sentence ${i === r41line ? "r41current" : ""}" data-r41line="${i}">${r41format(x)}</p>`,
        )
        .join("")
    : `<p>${l("Add your notes to begin.", "सुरू करण्यासाठी नोट्स जोडा.", "शुरू करने के लिए नोट्स जोड़ें।")}</p>`;
  r41ruler();
}
function r41ruler() {
  let e = document.querySelector("#r41ruler");
  if (e) {
    e.hidden = !r41.ruler;
    e.style.top = Math.max(0, Math.min(100, Number(r41.position) || 0)) + "%";
    e.style.height = Math.max(32, Math.min(160, Number(r41.band) || 64)) + "px";
  }
}
function r41say(t) {
  let e = document.querySelector("#r41status");
  if (e) e.textContent = t;
}
function r41stop() {
  r41speech++;
  speechRun++;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
function r41speak() {
  let text = r41sentences()[r41line];
  if (!text || !("speechSynthesis" in window)) {
    r41say(l("No speech available.", "आवाज उपलब्ध नाही.", "आवाज़ उपलब्ध नहीं।"));
    return;
  }
  r41stop();
  let token = r41speech,
    code = ["en", "mr", "hi"][r41lang()],
    v = speechSynthesis
      .getVoices()
      .find((x) => x.lang.toLowerCase().startsWith(code) && (!s.p4.low || x.localService));
  if (!v && (code !== "en" || s.p4.low)) {
    r41say(
      l(
        "Matching voice unavailable. Read the text instead.",
        "योग्य आवाज उपलब्ध नाही. मजकूर वाचा.",
        "उपयुक्त आवाज़ उपलब्ध नहीं। पाठ पढ़ें।",
      ),
    );
    return;
  }
  let u = new SpeechSynthesisUtterance(text);
  u.lang = code + "-IN";
  u.rate = s.speed;
  if (v) u.voice = v;
  u.onend = () => {
    if (token === r41speech) r41say(l("Finished", "पूर्ण", "पूर्ण"));
  };
  u.onerror = () => {
    if (token === r41speech)
      r41say(l("Audio unavailable or stopped", "आवाज उपलब्ध नाही किंवा थांबला", "ऑडियो उपलब्ध नहीं या रुका"));
  };
  r41say(l("Reading sentence…", "वाक्य वाचत आहे…", "वाक्य पढ़ रहे हैं…"));
  speechSynthesis.speak(u);
}
function r41tick() {
  let clock = document.querySelector("#r41clock"),
    n = r41end ? Math.max(0, Math.ceil((r41end - Date.now()) / 1000)) : 120;
  if (clock) clock.textContent = Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  if (r41end && n === 0) {
    clearInterval(r41timer);
    r41timer = null;
    r41end = 0;
    let e = document.querySelector("#r41breakstatus");
    if (e)
      e.textContent = l(
        "Break complete. Resume when ready.",
        "विश्रांती पूर्ण. तयार झाल्यावर अभ्यास करा.",
        "विराम पूरा। तैयार होने पर पढ़ें।",
      );
  }
}
const r41old = render;
render = function (focus = false) {
  r41old(focus);
  document
    .querySelector("#tools")
    .insertAdjacentHTML("beforeend", r41b(l("Reading Studio", "वाचन केंद्र", "पठन केंद्र"), "open"));
  if (r41open) {
    main.insertAdjacentHTML("afterbegin", r41panel());
    r41paint();
    r41tick();
  } else if (page === "home" || page === "learn") {
    main.insertAdjacentHTML(
      "afterbegin",
      `<section class="card section r41entry"><h2>${l("Smart Reading Studio", "स्मार्ट वाचन केंद्र", "स्मार्ट पठन केंद्र")}</h2><p>${l("Reading ruler, personal notes, summaries and reading profiles.", "वाचन पट्टी, वैयक्तिक नोट्स, सारांश व प्रोफाइल.", "पठन पट्टी, निजी नोट्स, सारांश और प्रोफ़ाइल।")}</p>${r41b(l("Open Reading Studio", "वाचन केंद्र उघडा", "पठन केंद्र खोलें"), "open")}</section>`,
    );
  }
};
document.addEventListener("input", (e) => {
  let t = e.target;
  if (t.id === "r41notes") {
    r41.notes = t.value.slice(0, 20000);
    r41line = 0;
    r41stop();
    r41save();
    r41paint();
  }
  if (t.id === "r41pos" || t.id === "r41band") {
    r41[t.id === "r41pos" ? "position" : "band"] = +t.value;
    r41save();
    r41ruler();
  }
});
document.addEventListener("change", (e) => {
  let t = e.target;
  if (t.dataset.r41toggle) {
    r41[t.dataset.r41toggle] = t.checked;
    r41save();
    r41paint();
  }
  if (t.id === "r41lang") {
    r41.noteLang = +t.value;
    r41stop();
    r41save();
    r41paint();
  }
  if (t.id === "r41profile") {
    r41.profile = t.value;
    r41save();
  }
});
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-r41]");
  if (!b) return;
  let a = b.dataset.r41;
  if (a === "open" || a === "close") {
    r41open = a === "open";
    if (!r41open) r41stop();
    render();
    (r41open ? document.querySelector("#r41title") : document.querySelector("[data-r41=open]"))?.focus();
    return;
  }
  if (a === "lesson" || a === "notes") {
    r41stop();
    r41.source = a;
    r41line = 0;
    r41save();
    render();
    document.querySelector(`[data-r41="${a}"]`)?.focus();
    return;
  }
  if (a === "clear") {
    if (confirm(l("Clear personal notes?", "वैयक्तिक नोट्स हटवायच्या?", "निजी नोट्स हटाएँ?"))) {
      r41stop();
      r41.notes = "";
      r41save();
      render();
    }
    return;
  }
  if (a === "prev" || a === "next") {
    r41stop();
    r41line += a === "next" ? 1 : -1;
    r41paint();
    document.querySelector(".r41current")?.scrollIntoView({ block: "nearest" });
    r41say(`${r41line + 1}/${r41sentences().length}`);
    return;
  }
  if (a === "speak") {
    r41speak();
    return;
  }
  if (a === "stop") {
    r41stop();
    r41say(l("Stopped", "थांबले", "रुका"));
    return;
  }
  if (a === "break") {
    clearInterval(r41timer);
    r41end = Date.now() + 120000;
    r41timer = setInterval(r41tick, 250);
    r41tick();
    return;
  }
  if (a === "endbreak") {
    clearInterval(r41timer);
    r41timer = null;
    r41end = 0;
    r41tick();
    return;
  }
  if (a === "saveprofile") {
    r41.profiles.custom = {
      scale: s.scale,
      letter: s.p4.letter,
      word: s.p4.word,
      line: s.p4.line,
      font: s.p4.font,
      bionic: r41.bionic,
      ruler: r41.ruler,
      keywords: r41.keywords,
      band: r41.band,
    };
    r41.profile = "custom";
    r41save();
    render();
    r41say(l("Profile saved", "प्रोफाइल जतन", "प्रोफ़ाइल सहेजी गई"));
    return;
  }
  if (a === "apply") {
    let p = {
      standard: {
        scale: 1,
        letter: 0,
        word: 0,
        line: 1.65,
        font: "system",
        bionic: false,
        ruler: false,
        keywords: true,
        band: 64,
      },
      focus: {
        scale: 1.15,
        letter: 0.03,
        word: 0.08,
        line: 2,
        font: "system",
        bionic: true,
        ruler: true,
        keywords: true,
        band: 64,
      },
      large: {
        scale: 1.6,
        letter: 0.02,
        word: 0.06,
        line: 2,
        font: "system",
        bionic: false,
        ruler: true,
        keywords: true,
        band: 96,
      },
      custom: r41.profiles.custom,
    }[r41.profile];
    if (!p) {
      r41say(l("Save a custom profile first", "प्रथम प्रोफाइल जतन करा", "पहले प्रोफ़ाइल सहेजें"));
      return;
    }
    s.scale = p.scale;
    for (let k of ["letter", "word", "line", "font"]) s.p4[k] = p[k];
    for (let k of ["bionic", "ruler", "keywords", "band"]) r41[k] = p[k];
    save();
    r41save();
    render();
    r41say(l("Profile applied", "प्रोफाइल लागू", "प्रोफ़ाइल लागू"));
  }
});
document.addEventListener(
  "click",
  (e) => {
    let a = e.target.closest("[data-act]")?.dataset.act;
    if (a && (a.startsWith("nav:") || a.startsWith("lesson:") || a.startsWith("lang"))) {
      r41stop();
      r41line = 0;
      if (a.startsWith("nav:")) r41open = false;
    }
  },
  true,
);

// Phase 4.2: additive visual and oral workspace.
const v42L = (a, b, c) => l(a, b, c),
  v42B = (t, a) => `<button type="button" data-v42="${a}">${esc(t)}</button>`;
let v42open = false,
  v42mode = "visual",
  v42topic = 0,
  v42rec = null,
  v42answer = "",
  v42note = "",
  v42status = "",
  v42feedback = "",
  v42drawing = [],
  v42redo = [],
  v42stroke = null,
  v42color = "#123c35",
  v42width = 4,
  v42erase = false;
const v42steps = [
  [
    T("Apply voltage", "विद्युतदाब लावा", "वोल्टेज लगाएँ"),
    T("Resistance limits current", "प्रतिरोध प्रवाह मर्यादित करतो", "प्रतिरोध धारा सीमित करता है"),
    T("Calculate I = V/R", "I = V/R काढा", "I = V/R निकालें"),
  ],
  [
    T("Initialize counter", "गणक सुरू करा", "काउंटर शुरू करें"),
    T("Check condition", "अट तपासा", "शर्त जाँचें"),
    T("Execute and increment; repeat", "सूचना चालवा व वाढवा; पुन्हा करा", "निर्देश चलाएँ और बढ़ाएँ; दोहराएँ"),
  ],
  [
    T("List equally likely outcomes", "समान शक्य परिणाम लिहा", "समान संभावित परिणाम लिखें"),
    T("Count favourable outcomes", "अनुकूल परिणाम मोजा", "अनुकूल परिणाम गिनें"),
    T("Divide favourable by total", "अनुकूल भागिले एकूण", "अनुकूल को कुल से भाग दें"),
  ],
  [
    T("Identify frequency", "वारंवारता ओळखा", "आवृत्ति पहचानें"),
    T("Measure wavelength", "तरंगलांबी मोजा", "तरंगदैर्ध्य मापें"),
    T("Multiply: v = fλ", "गुणाकार: v = fλ", "गुणा: v = fλ"),
  ],
  [
    T("Identify part and whole", "भाग आणि पूर्ण ओळखा", "भाग और कुल पहचानें"),
    T("Divide part by whole", "भागाला पूर्णाने भागा", "भाग को कुल से भाग दें"),
    T("Multiply by 100", "१०० ने गुणा", "१०० से गुणा करें"),
  ],
  [
    T("Measure distance", "अंतर मोजा", "दूरी मापें"),
    T("Measure elapsed time", "लागलेला वेळ मोजा", "बीता समय मापें"),
    T("Divide distance by time", "अंतर भागिले वेळ", "दूरी को समय से भाग दें"),
  ],
  [
    T("Count rows", "ओळी मोजा", "पंक्तियाँ गिनें"),
    T("Count columns", "स्तंभ मोजा", "स्तंभ गिनें"),
    T("Order = rows × columns", "क्रम = ओळी × स्तंभ", "क्रम = पंक्तियाँ × स्तंभ"),
  ],
  [
    T("Identify binary digits", "द्विमान अंक ओळखा", "द्विआधारी अंक पहचानें"),
    T("Assign powers of two", "दोनच्या घातांची मूल्ये द्या", "दो की घातें लगाएँ"),
    T("Add place values", "स्थानमूल्यांची बेरीज करा", "स्थानीय मान जोड़ें"),
  ],
];
const v42questions = [
  T("Explain Ohm’s law in your own words.", "ओहमचा नियम स्वतःच्या शब्दांत सांगा.", "ओम का नियम अपने शब्दों में बताएँ।"),
  T("Explain how a loop works.", "लूप कसा चालतो ते सांगा.", "लूप कैसे काम करता है बताएँ।"),
  T("Explain how to find probability.", "संभाव्यता कशी काढतात ते सांगा.", "प्रायिकता कैसे निकालते हैं बताएँ।"),
  T(
    "Explain the relationship between wave speed, frequency and wavelength.",
    "तरंगवेग, वारंवारता आणि तरंगलांबी यांचा संबंध सांगा.",
    "तरंग चाल, आवृत्ति और तरंगदैर्ध्य का संबंध बताएँ।",
  ),
  T("Explain how to calculate a percentage.", "टक्केवारी कशी काढतात ते सांगा.", "प्रतिशत कैसे निकालते हैं बताएँ।"),
  T("Explain how to calculate speed.", "वेग कसा काढतात ते सांगा.", "चाल कैसे निकालते हैं बताएँ।"),
  T("Explain the order of a matrix.", "आव्यूहाचा क्रम सांगा.", "आव्यूह का क्रम बताएँ।"),
  T(
    "Explain how binary converts to decimal.",
    "द्विमानाचे दशमानात रूपांतर सांगा.",
    "द्विआधारी से दशमलव रूपांतरण समझाएँ।",
  ),
];
const v42keys = [
  ["voltage|विद्युतदाब|वोल्टेज|विभवांतर", "current|विद्युतप्रवाह|प्रवाह|धारा", "resistance|प्रतिरोध"],
  ["condition|अट|शर्त", "repeat|repeats|पुनरावृत्ती|दोहर", "loop|लूप"],
  ["favourable|favorable|अनुकूल", "total|एकूण|कुल", "outcome|परिणाम"],
  ["frequency|वारंवारता|आवृत्ति", "wavelength|तरंगलांबी|तरंगदैर्ध्य", "speed|वेग|चाल"],
  ["part|भाग", "whole|पूर्ण|कुल", "100|१००"],
  ["distance|अंतर|दूरी", "time|वेळ|समय", "divide|division|भाग"],
  ["row|ओळी|पंक्ति", "column|स्तंभ", "order|क्रम"],
  ["binary|द्विमान|द्विआधारी", "power|घात", "sum|add|बेरीज|जोड़"],
];
const v42spec = [
  [
    [1, 24, 12, "V"],
    [1, 20, 4, "Ω"],
  ],
  [[0, 20, 5, "n"]],
  [
    [0, 12, 3, "F"],
    [1, 12, 6, "N"],
  ],
  [
    [1, 20, 5, "Hz"],
    [1, 10, 2, "m"],
  ],
  [
    [0, 100, 25, "Part"],
    [1, 100, 80, "Whole"],
  ],
  [
    [0, 120, 60, "km"],
    [1, 12, 2, "h"],
  ],
  [
    [1, 5, 2, "Rows"],
    [1, 5, 3, "Columns"],
  ],
  [[0, 31, 5, "Decimal"]],
];
let v42vals = v42spec.map((a) => a.map((x) => x[2]));
function v42calc(i, a) {
  let [x, y] = a;
  switch (i) {
    case 0:
      return `${x} / ${y} = ${(x / y).toFixed(2)} A`;
    case 1:
      return `for (int i=0; i<${x}; i++) → ${x} iterations`;
    case 2:
      return x > y ? "F ≤ N" : `${x}/${y} = ${(x / y).toFixed(3)}`;
    case 3:
      return `${x} × ${y} = ${x * y} m/s`;
    case 4:
      return `${x}/${y} × 100 = ${((100 * x) / y).toFixed(2)}%`;
    case 5:
      return `${x}/${y} = ${(x / y).toFixed(2)} km/h`;
    case 6:
      return `${x} × ${y}; ${x * y} elements`;
    case 7:
      return `${x}₁₀ = ${x.toString(2)}₂`;
  }
}
function v42diagram(i) {
  let [x, y] = v42vals[i],
    nodes = v42steps[i].map(tr);
  let visual = "";
  if (i === 0)
    visual = `<rect x="50" y="35" width="220" height="110" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><rect x="37" y="65" width="26" height="48" fill="#24a88b"/><text x="50" y="25">${x} V</text><rect x="115" y="23" width="90" height="24" rx="5" fill="var(--card,#fff)" stroke="currentColor"/><text x="160" y="40">${y} Ω</text><text x="160" y="130">I = ${(x / y).toFixed(2)} A</text>`;
  else if (i === 1)
    visual = `<rect x="30" y="12" width="260" height="34" rx="8" fill="none" stroke="currentColor"/><text x="160" y="33">i = 0</text><path d="M160 46 V70 M160 108 V130 M270 147 H305 V88 H270" fill="none" stroke="currentColor"/><rect x="50" y="70" width="220" height="38" rx="8" fill="none" stroke="currentColor"/><text x="160" y="94">i &lt; ${x} ?</text><rect x="50" y="130" width="220" height="34" rx="8" fill="none" stroke="currentColor"/><text x="160" y="151">${v42L("Execute; i++", "सूचना; i++", "निर्देश; i++")}</text>`;
  else if (i === 2)
    visual = Array.from(
      { length: y },
      (_, j) =>
        `<circle cx="${45 + (j % 6) * 46}" cy="${55 + Math.floor(j / 6) * 62}" r="17" fill="${j < x ? "#24a88b" : "none"}" stroke="currentColor"/><text x="${45 + (j % 6) * 46}" y="${60 + Math.floor(j / 6) * 62}">${j + 1}</text>`,
    ).join("");
  else if (i === 3)
    visual = `<path d="M15 90 H305" stroke="currentColor" opacity=".4"/><path d="${Array.from({ length: 291 }, (_, j) => `${j ? "L" : "M"}${15 + j} ${90 - 48 * Math.sin((j / 290) * 2 * Math.PI * Math.min(5, x))}`).join(" ")}" fill="none" stroke="#24a88b" stroke-width="3"/><text x="160" y="165">f = ${x} Hz · λ = ${y} m</text>`;
  else if (i === 4)
    visual = `<rect x="20" y="62" width="280" height="50" rx="8" fill="none" stroke="currentColor"/><rect x="20" y="62" width="${Math.min(280, (280 * x) / y)}" height="50" rx="8" fill="#24a88b"/><text x="160" y="145">${((100 * x) / y).toFixed(1)}%</text>`;
  else if (i === 5)
    visual = `<path d="M30 100 H290" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="100" r="8" fill="#24a88b"/><circle cx="290" cy="100" r="8" fill="#24a88b"/><text x="160" y="75">${x} km</text><text x="160" y="133">${y} h</text>`;
  else if (i === 6)
    visual = Array.from(
      { length: x * y },
      (_, j) =>
        `<rect x="${160 - y * 24 + (j % y) * 48}" y="${90 - x * 15 + Math.floor(j / y) * 30}" width="43" height="26" rx="3" fill="none" stroke="currentColor"/><text x="${181 - y * 24 + (j % y) * 48}" y="${108 - x * 15 + Math.floor(j / y) * 30}">${j + 1}</text>`,
    ).join("");
  else
    visual = Array.from(
      { length: 5 },
      (_, j) =>
        `<rect x="${20 + j * 57}" y="55" width="50" height="50" rx="5" fill="none" stroke="currentColor"/><text x="${45 + j * 57}" y="45">${2 ** (4 - j)}</text><text x="${45 + j * 57}" y="85">${(x >> (4 - j)) & 1}</text>`,
    ).join("");
  return `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(tr(subjects[i].title))}" class="v42diagram" text-anchor="middle" font-size="13" fill="currentColor">${visual}</svg>`;
}
function v42visual() {
  let i = v42topic,
    a = subjects[i];
  return `<h3>${esc(tr(a.title))}</h3><div class="v42grid"><div><h4>${v42L("Concept simulator", "संकल्पना अनुकरण", "अवधारणा सिमुलेटर")}</h4><div id="v42diagram">${v42diagram(i)}</div>${v42spec[i].map(([min, max, def, label], j) => `<label>${esc(label)} <output id="v42val${j}">${v42vals[i][j]}</output><input type="range" data-v42range="${j}" min="${min}" max="${max}" value="${v42vals[i][j]}"></label>`).join("")}<p id="v42result" role="status" class="v42result">${esc(v42calc(i, v42vals[i]))}</p></div><div><h4>${v42L("Step-by-step flowchart", "क्रमवार प्रवाहचित्र", "चरणबद्ध प्रवाहचित्र")}</h4><ol class="v42flow">${v42steps[i].map((x) => `<li>${esc(tr(x))}</li>`).join("")}</ol><h4>${v42L("Concept mind map", "संकल्पना नकाशा", "अवधारणा मानचित्र")}</h4><div class="v42map"><strong>${esc(tr(a.title))}</strong><div>${tr(
    a.term,
  )
    .split(",")
    .map((x) => `<span>${esc(x.trim())}</span>`)
    .join("")}</div><b>${esc(a.formula)}</b></div></div></div>`;
}
function v42panel() {
  return `<section class="card section" id="v42studio" aria-labelledby="v42title"><div class="actions">${v42B(v42L("Close", "बंद करा", "बंद करें"), "close")}</div><h2 id="v42title" tabindex="-1">${v42L("Visual & Oral Learning Studio", "दृश्य व मौखिक अध्ययन केंद्र", "दृश्य और मौखिक अध्ययन केंद्र")}</h2><div class="actions">${[
    ["visual", T("Visualise", "दृश्य अभ्यास", "दृश्य अभ्यास")],
    ["draw", T("Draw", "चित्र काढा", "चित्र बनाएँ")],
    ["oral", T("Speak / type", "बोला / लिहा", "बोलें / लिखें")],
    ["notes", T("Voice notes", "आवाज नोट्स", "आवाज़ नोट्स")],
    ["read", T("Read", "वाचा", "पढ़ें")],
    ["listen", T("Listen", "ऐका", "सुनें")],
    ["practice", T("Practise", "सराव", "अभ्यास")],
  ]
    .map(
      ([a, t]) =>
        `<button type="button" data-v42="${a}" aria-pressed="${v42mode === a}">${esc(tr(t))}</button>`,
    )
    .join(
      "",
    )}</div><label>${v42L("Choose topic", "विषय निवडा", "विषय चुनें")} <select id="v42topic">${subjects.map((a, i) => `<option value="${i}" ${i === v42topic ? "selected" : ""}>${esc(tr(a.title))}</option>`).join("")}</select></label>${v42mode === "visual" ? v42visual() : v42mode === "draw" ? `<h3>${v42L("Drawing board", "चित्रफलक", "चित्र बोर्ड")}</h3><div class="actions">${v42B(v42L("Pen", "पेन", "पेन"), "pen")}${v42B(v42L("Eraser", "खोडरबर", "रबर"), "erase")}<label>${v42L("Colour", "रंग", "रंग")} <input id="v42color" type="color" value="${v42color}"></label><label>${v42L("Width", "जाडी", "मोटाई")} <input id="v42width" type="range" min="1" max="20" value="${v42width}"></label>${v42B(v42L("Undo", "मागे", "पूर्ववत"), "undo")}${v42B(v42L("Redo", "पुन्हा", "दोबारा"), "redo")}${v42B(v42L("Clear", "पुसा", "मिटाएँ"), "clear")}${v42B("PNG", "download")}</div><canvas id="v42canvas" width="800" height="420" aria-label="Drawing surface; use typed notes as an alternative"></canvas><p>${v42L("Draw with a mouse or touch. Typed notes are an alternative.", "माऊस किंवा स्पर्शाने चित्र काढा. लेखी नोट्स हा पर्याय आहे.", "माउस या स्पर्श से चित्र बनाएँ। लिखित नोट्स विकल्प हैं।")}</p>` : `<h3>${v42mode === "oral" ? esc(tr(v42questions[v42topic])) : v42L("Dictate or type study notes", "बोलून किंवा लिहून नोट्स तयार करा", "बोलकर या लिखकर नोट्स बनाएँ")}</h3><label for="v42text">${v42L("Your text", "तुमचा मजकूर", "आपका पाठ")}</label><textarea id="v42text" rows="5" maxlength="20000">${esc(v42mode === "oral" ? v42answer : v42note)}</textarea><div class="actions">${v42B(v42L("Start microphone", "माइक सुरू", "माइक शुरू"), "mic")}${v42B(v42L("Stop microphone", "माइक बंद", "माइक बंद"), "micstop")}${v42mode === "oral" ? v42B(v42L("Check keywords", "शब्द तपासा", "शब्द जाँचें"), "check") : v42B(v42L("Send to Reading Studio", "वाचन केंद्रात पाठवा", "पठन केंद्र में भेजें"), "transfer")}</div><p>${v42L("Speech may use a browser online service. Typing works offline. Keyword feedback is not a grade.", "आवाजासाठी ऑनलाइन सेवा लागू शकते. लेखन ऑफलाइन चालते. शब्द तपासणी म्हणजे गुण नाहीत.", "आवाज़ के लिए ऑनलाइन सेवा लग सकती है। टाइपिंग ऑफलाइन चलती है। शब्द जाँच अंक नहीं है।")}</p><p id="v42status" role="status">${esc(v42status)}</p><p id="v42feedback" role="status">${esc(v42feedback)}</p>`}</section>`;
}
function v42paint() {
  let c = document.querySelector("#v42canvas");
  if (!c) return;
  let g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  for (let a of [...v42drawing, ...(v42stroke ? [v42stroke] : [])]) {
    g.strokeStyle = a.color;
    g.fillStyle = a.color;
    g.lineWidth = a.width;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    a.points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (a.points.length === 1) {
      g.arc(...a.points[0], a.width / 2, 0, Math.PI * 2);
      g.fill();
    } else g.stroke();
  }
}
function v42bind() {
  let c = document.querySelector("#v42canvas");
  if (!c) return;
  v42paint();
  let p = (e) => {
    let r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height];
  };
  c.onpointerdown = (e) => {
    if (e.button !== 0) return;
    c.setPointerCapture(e.pointerId);
    v42stroke = { color: v42erase ? "#fff" : v42color, width: v42width, points: [p(e)] };
    v42paint();
  };
  c.onpointermove = (e) => {
    if (v42stroke) {
      v42stroke.points.push(p(e));
      v42paint();
    }
  };
  c.onpointerup = c.onpointercancel = () => {
    if (v42stroke) {
      v42drawing.push(v42stroke);
      v42stroke = null;
      v42redo = [];
      v42paint();
    }
  };
}
function v42stop() {
  if (v42rec) {
    let r = v42rec;
    v42rec = null;
    try {
      r.abort();
    } catch {}
  }
}
const v42old = render;
render = function (focus = false) {
  v42old(focus);
  document
    .querySelector("#tools")
    .insertAdjacentHTML(
      "beforeend",
      v42B(v42L("Visual & Oral Studio", "दृश्य व मौखिक केंद्र", "दृश्य और मौखिक केंद्र"), "open"),
    );
  if (v42open) {
    main.insertAdjacentHTML("afterbegin", v42panel());
    v42bind();
  } else if (page === "home" || page === "learn")
    main.insertAdjacentHTML(
      "afterbegin",
      `<section class="card section"><h2>${v42L("Visual & Oral Learning", "दृश्य व मौखिक अध्ययन", "दृश्य और मौखिक अध्ययन")}</h2><p>${v42L("Explore diagrams, simulations, drawing and speaking practice.", "आकृत्या, अनुकरण, चित्र व बोलण्याचा सराव करा.", "चित्र, सिमुलेशन, ड्राइंग और बोलने का अभ्यास करें।")}</p>${v42B(v42L("Open Visual & Oral Studio", "केंद्र उघडा", "केंद्र खोलें"), "open")}</section>`,
    );
};
document.addEventListener("input", (e) => {
  let t = e.target;
  if (t.dataset.v42range !== undefined) {
    let j = +t.dataset.v42range;
    v42vals[v42topic][j] = +t.value;
    document.querySelector("#v42val" + j).textContent = t.value;
    document.querySelector("#v42diagram").innerHTML = v42diagram(v42topic);
    document.querySelector("#v42result").textContent = v42calc(v42topic, v42vals[v42topic]);
  }
  if (t.id === "v42text") {
    if (v42mode === "oral") v42answer = t.value;
    else v42note = t.value;
  }
  if (t.id === "v42color") v42color = t.value;
  if (t.id === "v42width") v42width = +t.value;
});
document.addEventListener("change", (e) => {
  if (e.target.id === "v42topic") {
    v42stop();
    v42topic = +e.target.value;
    v42feedback = "";
    render();
  }
});
document.addEventListener("click", (e) => {
  let a = e.target.closest("[data-v42]")?.dataset.v42;
  if (!a) return;
  if (a === "open" || a === "close") {
    v42stop();
    v42open = a === "open";
    if (v42open) {
      r41open = false;
      v42topic = selected;
    }
    render();
    document.querySelector(v42open ? "#v42title" : "[data-v42=open]")?.focus();
    return;
  }
  if (["visual", "draw", "oral", "notes"].includes(a)) {
    v42stop();
    v42mode = a;
    v42status = "";
    v42feedback = "";
    render();
    return;
  }
  if (["read", "listen", "practice"].includes(a)) {
    v42stop();
    v42open = false;
    if (a === "practice") {
      document.querySelector('[data-act="nav:quiz"]')?.click();
      return;
    }
    selected = v42topic;
    document.querySelector('[data-act="nav:learn"]')?.click();
    if (a === "listen") document.querySelector('[data-act="speak"]')?.click();
    return;
  }
  if (a === "pen" || a === "erase") {
    v42erase = a === "erase";
    document.querySelector("[data-v42=pen]").setAttribute("aria-pressed", String(!v42erase));
    document.querySelector("[data-v42=erase]").setAttribute("aria-pressed", String(v42erase));
    return;
  }
  if (a === "undo" && v42drawing.length) v42redo.push(v42drawing.pop());
  if (a === "redo" && v42redo.length) v42drawing.push(v42redo.pop());
  if (a === "clear" && confirm(v42L("Clear drawing?", "चित्र पुसायचे?", "चित्र मिटाएँ?"))) {
    v42drawing = [];
    v42redo = [];
  }
  if (["undo", "redo", "clear"].includes(a)) {
    v42paint();
    return;
  }
  if (a === "download") {
    let c = document.querySelector("#v42canvas"),
      x = document.createElement("a");
    x.href = c.toDataURL("image/png");
    x.download = "vidyasetu-drawing.png";
    x.click();
    return;
  }
  if (a === "check") {
    let hits = v42keys[v42topic].map((k) => k.split("|").some((w) => v42answer.toLowerCase().includes(w)));
    v42feedback =
      v42L("Keyword groups found: ", "सापडलेले शब्दगट: ", "मिले शब्द समूह: ") +
      hits.filter(Boolean).length +
      "/3. " +
      v42L(
        "Compare your explanation with the lesson; this does not verify correctness.",
        "धड्याशी उत्तर तुलना करा; ही अचूकतेची चाचणी नाही.",
        "पाठ से उत्तर मिलाएँ; यह शुद्धता की जाँच नहीं है।",
      ) +
      " " +
      tr(subjects[v42topic].body);
    document.querySelector("#v42feedback").textContent = v42feedback;
    return;
  }
  if (a === "transfer") {
    if (
      r41.notes &&
      !confirm(v42L("Append to existing study notes?", "विद्यमान नोट्समध्ये जोडायचे?", "मौजूदा नोट्स में जोड़ें?"))
    )
      return;
    r41.notes = (r41.notes + "\n" + v42note).trim().slice(0, 20000);
    r41.noteLang = s.lang;
    r41.source = "notes";
    r41save();
    v42stop();
    v42open = false;
    r41open = true;
    render();
    return;
  }
  if (a === "micstop") {
    v42stop();
    v42status = v42L("Microphone stopped", "माइक बंद", "माइक बंद");
    document.querySelector("#v42status").textContent = v42status;
    return;
  }
  if (a === "mic") {
    let R = window.SpeechRecognition || window.webkitSpeechRecognition,
      out = document.querySelector("#v42status");
    if (!R || !navigator.onLine || s.p4.low) {
      out.textContent = v42L(
        "Speech unavailable; type instead.",
        "आवाज उपलब्ध नाही; लिहा.",
        "आवाज़ उपलब्ध नहीं; टाइप करें।",
      );
      return;
    }
    v42stop();
    try {
      let r = new R();
      v42rec = r;
      r.lang = ["en-IN", "mr-IN", "hi-IN"][s.lang];
      r.onresult = (ev) => {
        if (v42rec !== r) return;
        let t = document.querySelector("#v42text");
        if (t) {
          t.value = (t.value + " " + ev.results[0][0].transcript).trim().slice(0, 20000);
          t.dispatchEvent(new Event("input", { bubbles: true }));
        }
      };
      r.onerror = () => {
        if (v42rec === r)
          out.textContent = v42L(
            "Microphone unavailable; type instead.",
            "माइक उपलब्ध नाही; लिहा.",
            "माइक उपलब्ध नहीं; टाइप करें।",
          );
      };
      r.onend = () => {
        if (v42rec === r) {
          v42rec = null;
          out.textContent = v42L("Microphone ended", "माइक बंद", "माइक बंद");
        }
      };
      r.start();
      out.textContent = v42L("Listening…", "ऐकत आहे…", "सुन रहे हैं…");
    } catch {
      out.textContent = v42L("Microphone unavailable", "माइक उपलब्ध नाही", "माइक उपलब्ध नहीं");
    }
  }
});
document.addEventListener(
  "click",
  (e) => {
    let a = e.target.closest("[data-act]")?.dataset.act;
    if (a && (a.startsWith("nav:") || a.startsWith("lang") || a.startsWith("lesson:"))) {
      v42stop();
      if (!a.startsWith("lang")) v42open = false;
    }
  },
  true,
);
// Phase 5.1: navigation, themes and active vocabulary practice.
const v51themes = ["ocean", "forest", "violet", "warm"];
let v51theme = "ocean",
  v51done = [],
  v51stars = [];
try {
  let a = JSON.parse(localStorage.getItem("vidyasetu-v51") || "{}");
  if (v51themes.includes(a.theme)) v51theme = a.theme;
  if (Array.isArray(a.done)) v51done = a.done.filter((x) => Number.isInteger(x) && x >= 0 && x < 8);
  if (Array.isArray(a.stars)) v51stars = a.stars.filter((x) => Number.isInteger(x) && x >= 0 && x < 24);
} catch {}
function v51save() {
  try {
    localStorage.setItem(
      "vidyasetu-v51",
      JSON.stringify({ theme: v51theme, done: v51done, stars: v51stars }),
    );
  } catch {
    storageOK = false;
  }
}
const v51tasks = [
  [
    T(
      "A 12 V source drives current through a 4 Ω resistor. Find current.",
      "12 V स्रोत आणि 4 Ω प्रतिरोध असल्यास प्रवाह शोधा.",
      "12 V स्रोत और 4 Ω प्रतिरोध के लिए धारा निकालें।",
    ),
    ["2 A", "3 A", "48 A"],
    1,
    "I = 12 / 4 = 3 A",
  ],
  [
    T(
      "How many times does for(i=0; i<4; i++) repeat?",
      "for(i=0; i<4; i++) किती वेळा चालेल?",
      "for(i=0; i<4; i++) कितनी बार चलेगा?",
    ),
    ["3", "4", "5"],
    1,
    "i = 0, 1, 2, 3",
  ],
  [
    T(
      "A fair die is rolled. What is the probability of rolling an even number?",
      "निष्पक्ष फासा टाकल्यास सम संख्या येण्याची संभाव्यता किती?",
      "निष्पक्ष पासा फेंकने पर सम संख्या की प्रायिकता क्या है?",
    ),
    ["1/6", "1/3", "1/2"],
    2,
    "3/6 = 1/2",
  ],
  [
    T(
      "A wave has frequency 5 Hz and wavelength 2 m. Find speed.",
      "वारंवारता 5 Hz व तरंगलांबी 2 m असल्यास वेग शोधा.",
      "आवृत्ति 5 Hz और तरंगदैर्ध्य 2 m है। चाल निकालें।",
    ),
    ["10 m/s", "2.5 m/s", "7 m/s"],
    0,
    "v = 5 × 2 = 10 m/s",
  ],
  [
    T("Find 20% of 150.", "150 चे 20% शोधा.", "150 का 20% निकालें।"),
    ["15", "30", "75"],
    1,
    "150 × 20 / 100 = 30",
  ],
  [
    T(
      "Travel 90 m in 15 s. Find average speed.",
      "15 s मध्ये 90 m अंतर. सरासरी चाल शोधा.",
      "15 s में 90 m दूरी। औसत चाल निकालें।",
    ),
    ["6 m/s", "15 m/s", "75 m/s"],
    0,
    "90 / 15 = 6 m/s",
  ],
  [
    T(
      "A matrix has 3 rows and 2 columns. Find its order.",
      "आव्यूहात 3 ओळी व 2 स्तंभ आहेत. आकार शोधा.",
      "आव्यूह में 3 पंक्तियाँ और 2 स्तंभ हैं। क्रम निकालें।",
    ),
    ["2 × 3", "3 × 3", "3 × 2"],
    2,
    "3 × 2",
  ],
  [
    T("Convert binary 110 to decimal.", "द्विमान 110 चे दशमान रूप शोधा.", "द्विआधारी 110 को दशमलव में बदलें।"),
    ["5", "6", "7"],
    1,
    "4 + 2 + 0 = 6",
  ],
];
let v51answers = {};
const v51defs = [
  T("Potential difference between two points.", "दोन बिंदूंमधील विभवांतर.", "दो बिंदुओं के बीच विभवांतर।"),
  T("Rate of flow of electric charge.", "विद्युतभार वाहण्याचा दर.", "विद्युत आवेश के प्रवाह की दर।"),
  T("Opposition to electric current.", "विद्युतप्रवाहाला होणारा विरोध.", "विद्युत धारा का विरोध।"),
  T("A named storage location for a value.", "मूल्य ठेवण्यासाठी नाव दिलेली जागा.", "मान रखने का नामित स्थान।"),
  T("A structure that repeats instructions.", "सूचनांची पुनरावृत्ती करणारी रचना.", "निर्देश दोहराने वाली संरचना।"),
  T(
    "A collection of same-type elements in C.",
    "C मधील समान प्रकारच्या घटकांचा समूह.",
    "C में समान प्रकार के तत्वों का समूह।",
  ),
  T("A set of outcomes of an experiment.", "प्रयोगातील परिणामांचा संच.", "प्रयोग के परिणामों का समूह।"),
  T("One possible result of an experiment.", "प्रयोगाचा एक शक्य परिणाम.", "प्रयोग का एक संभावित परिणाम।"),
  T("A measure of how likely an event is.", "घटना घडण्याच्या शक्यतेचे माप.", "घटना होने की संभावना का माप।"),
  T("Number of oscillations per second.", "प्रति सेकंद कंपनांची संख्या.", "प्रति सेकंड कंपन की संख्या।"),
  T(
    "Distance between successive points of equal phase.",
    "समान अवस्थेतील सलग बिंदूंचे अंतर.",
    "समान कला वाले क्रमिक बिंदुओं की दूरी।",
  ),
  T("Distance travelled per unit time.", "एकक वेळेत पार केलेले अंतर.", "प्रति इकाई समय तय दूरी।"),
  T("A number representing part of a whole.", "पूर्णाचा भाग दर्शवणारी संख्या.", "पूर्ण का भाग दर्शाने वाली संख्या।"),
  T("A quantity expressed per hundred.", "शंभराच्या प्रमाणात दर्शवलेली मात्रा.", "प्रति सौ व्यक्त मात्रा।"),
  T(
    "Comparison of two quantities by division.",
    "दोन राशींची भागाकाराने तुलना.",
    "दो राशियों की भाग द्वारा तुलना।",
  ),
  T("Length of the path travelled.", "पार केलेल्या मार्गाची लांबी.", "तय किए गए मार्ग की लंबाई।"),
  T("Duration between two events.", "दोन घटनांमधील कालावधी.", "दो घटनाओं के बीच की अवधि।"),
  T("Distance travelled per unit time.", "एकक वेळेत पार केलेले अंतर.", "प्रति इकाई समय तय दूरी।"),
  T("A rectangular arrangement of elements.", "घटकांची आयताकृती मांडणी.", "तत्वों की आयताकार व्यवस्था।"),
  T("A horizontal arrangement of entries.", "घटकांची आडवी मांडणी.", "तत्वों की क्षैतिज व्यवस्था।"),
  T("A vertical arrangement of entries.", "घटकांची उभी मांडणी.", "तत्वों की ऊर्ध्वाधर व्यवस्था।"),
  T("A base-two number system.", "दोन आधाराची संख्या पद्धती.", "आधार दो की संख्या प्रणाली।"),
  T("A binary digit: zero or one.", "द्विमान अंक: शून्य किंवा एक.", "द्विआधारी अंक: शून्य या एक।"),
  T("A base-ten number system.", "दहा आधाराची संख्या पद्धती.", "आधार दस की संख्या प्रणाली।"),
];
const v51words = subjects.flatMap((a, i) =>
  a.term[0]
    .split(", ")
    .map((w, j) => ({
      i,
      n: i * 3 + j,
      words: a.term.map((x) => x.split(", ")[j]),
      def: v51defs[i * 3 + j],
    })),
);
let v51filter = "all",
  v51mode = "explore",
  v51card = 0,
  v51reveal = false,
  v51guess = null;
function v51button(t, a, extra = "") {
  return `<button data-v51="${a}" ${extra}>${esc(t)}</button>`;
}
function v51task() {
  let q = v51tasks[selected],
    ans = v51answers[selected];
  return `<section class="card section" id="v51task"><span class="tag">${l("APPLY YOUR KNOWLEDGE", "ज्ञानाचा वापर", "ज्ञान का प्रयोग")}</span><h2>${l("Your lesson task", "धड्याचे कार्य", "पाठ का कार्य")}</h2><p>${esc(bi(q[0]))}</p><div class="v51choices">${q[1].map((x, i) => v51button(x, "task:" + i, `aria-pressed="${ans === i}"`)).join("")}</div><p role="status">${ans === undefined ? "" : ans === q[2] ? l("Correct! ", "बरोबर! ", "सही! ") + q[3] : l("Try again. Use the lesson formula.", "पुन्हा प्रयत्न करा. सूत्र वापरा.", "फिर प्रयास करें। सूत्र का उपयोग करें।")}</p><small>${v51done.length}/8 ${l("tasks solved", "कार्य पूर्ण", "कार्य पूरे")}</small></section>`;
}
function v51list() {
  return v51words.filter(
    (w) =>
      (v51filter === "all" ||
        (v51filter === "saved" && v51stars.includes(w.n)) ||
        String(w.i) === v51filter) &&
      [...w.words, ...w.def].join(" ").toLowerCase().includes(search.toLowerCase()),
  );
}
terms = function () {
  let el = document.querySelector("#terms");
  if (!el) return;
  let list = v51list();
  if (!list.length) {
    el.innerHTML = `<p>${l("No matching terms. Try another search or filter.", "शब्द सापडले नाहीत. दुसरा शोध घ्या.", "शब्द नहीं मिले। दूसरा खोज या फ़िल्टर चुनें।")}</p>`;
    return;
  }
  v51card = Math.min(v51card, list.length - 1);
  let w = list[v51card];
  const card = (w, hidden = false) =>
    `<article class="card v51word"><span class="tag">${esc(tr(subjects[w.i].title))}</span><h3>${esc(w.words[0])}</h3>${hidden ? "" : `<div class="v51translations"><p lang="mr"><small>मराठी</small><br>${esc(w.words[1])}</p><p lang="hi"><small>हिंदी</small><br>${esc(w.words[2])}</p></div><p>${esc(bi(w.def))}</p><p class="v51example"><small>${l("Related lesson formula / idea", "संबंधित सूत्र / कल्पना", "संबंधित सूत्र / विचार")}</small><br>${esc(subjects[w.i].formula)}</p>`}<div class="actions">${v51button(l("Listen", "ऐका", "सुनें"), "word:" + w.n)}${v51button(v51stars.includes(w.n) ? l("★ Saved", "★ जतन", "★ सहेजा") : l("☆ Save word", "☆ शब्द जतन", "☆ शब्द सहेजें"), "star:" + w.n)}${btn(l("Open lesson", "धडा उघडा", "पाठ खोलें"), "lesson:" + w.i)}</div></article>`;
  if (v51mode === "explore") {
    el.innerHTML = list.map((w) => card(w)).join("");
    return;
  }
  let controls = `<div class="actions">${v51button("← " + l("Previous", "मागे", "पिछला"), "prev")}${v51button(l("Next", "पुढे", "अगला") + " →", "next")}<span>${v51card + 1}/${list.length}</span></div>`;
  if (v51mode === "flash") {
    el.innerHTML = `<div class="card v51wide"><h2>${l("Recall the meaning", "अर्थ आठवा", "अर्थ याद करें")}</h2>${card(w, !v51reveal)}${v51button(v51reveal ? l("Hide meaning", "अर्थ लपवा", "अर्थ छिपाएँ") : l("Reveal meaning", "अर्थ पहा", "अर्थ देखें"), "reveal")}${controls}</div>`;
    return;
  }
  let opts = [w, ...v51words.filter((a) => a.n !== w.n && a.def[0] !== w.def[0]).slice(0, 2)].sort(
    (a, b) => a.n - b.n,
  );
  el.innerHTML = `<div class="card v51wide"><h2>${l("Match the meaning", "अर्थ जुळवा", "अर्थ मिलाएँ")}: ${esc(w.words[0])}</h2>${opts.map((o) => v51button(tr(o.def), "match:" + o.n, `class="option" aria-pressed="${v51guess === o.n}"`)).join("")}<p role="status">${v51guess === null ? "" : v51guess === w.n ? l("Correct!", "बरोबर!", "सही!") : l("Try again.", "पुन्हा प्रयत्न करा.", "फिर प्रयास करें।")}</p>${controls}</div>`;
};
const v51old = render;
render = function (focus = false) {
  v51old(focus);
  document.body.dataset.theme = v51theme;
  let tools = document.querySelector("#tools"),
    buttons = [...tools.children];
  let groups = [
    [l("Language", "भाषा", "भाषा"), buttons.filter((b) => /^lang|^dual$/.test(b.dataset.act || ""))],
    [
      l("Reading & appearance", "वाचन व रूप", "पठन और रूप"),
      buttons.filter((b) => ["smaller", "larger", "contrast", "readable", "dark"].includes(b.dataset.act)),
    ],
    [l("Learning tools", "अभ्यास साधने", "अध्ययन उपकरण"), buttons.filter((b) => !b.dataset.act)],
  ];
  tools.replaceChildren();
  for (let [title, items] of groups) {
    let box = document.createElement("div");
    box.className = "v51toolgroup";
    let label = document.createElement("span");
    label.className = "v51grouplabel";
    label.textContent = title;
    box.append(label, ...items);
    tools.append(box);
  }
  let appearance = tools.children[1];
  appearance.insertAdjacentHTML(
    "beforeend",
    `<label class="v51theme">${l("Theme", "थीम", "थीम")} <select id="v51theme">${v51themes.map((x, i) => `<option value="${x}" ${x === v51theme ? "selected" : ""}>${[l("Ocean blue", "सागरी निळा", "समुद्री नीला"), l("Forest green", "वन हिरवा", "वन हरा"), l("Violet", "जांभळा", "बैंगनी"), l("Warm sand", "वाळू रंग", "रेतीला रंग")][i]}</option>`).join("")}</select></label>`,
  );
  let active = p4open || r41open || v42open;
  let hero = main.querySelector(".hero");
  if (hero && !active) {
    main.prepend(hero);
    let shortcuts = [...main.children].filter(
      (e) => e.matches(".p4quick,.r41entry") || e.querySelector("[data-v42=open]"),
    );
    if (shortcuts.length) {
      let grid = document.createElement("section");
      grid.className = "v51studios";
      grid.setAttribute("aria-label", l("Learning studios", "अभ्यास केंद्रे", "अध्ययन केंद्र"));
      let stats = main.querySelector(".stats");
      (stats || hero).after(grid);
      grid.append(...shortcuts);
    }
  }
  if (page === "learn") {
    let lesson = main.querySelector("#lesson");
    if (lesson) {
      lesson.insertAdjacentHTML("afterend", v51task());
      let choice = [...main.children].find(
        (e) => e.matches(".actions") && e.querySelector('[data-act^="lesson:"]'),
      );
      if (choice) choice.classList.add("v51subjects");
      let h = main.querySelector(":scope > h1");
      if (h && !active) {
        main.prepend(h);
        if (choice) h.after(choice);
        if (choice) choice.after(lesson);
      }
    }
  }
  if (page === "gloss") {
    let h = main.querySelector(":scope > h1"),
      input = main.querySelector("#search");
    if (h && !active) main.prepend(h);
    if (input) {
      input.insertAdjacentHTML(
        "beforebegin",
        `<p class="page-intro">${l("Explore technical words, listen, save favourites and test your memory.", "तांत्रिक शब्द शिका, ऐका, जतन करा आणि स्मरणशक्ती तपासा.", "तकनीकी शब्द सीखें, सुनें, सहेजें और याददाश्त जाँचें।")}</p>`,
      );
      input.insertAdjacentHTML(
        "afterend",
        `<div class="v51glossbar"><label>${l("Subject", "विषय", "विषय")} <select id="v51filter"><option value="all">${l("All topics", "सर्व विषय", "सभी विषय")}</option><option value="saved" ${v51filter === "saved" ? "selected" : ""}>${l("Saved words", "जतन केलेले शब्द", "सहेजे शब्द")}</option>${subjects.map((a, i) => `<option value="${i}" ${v51filter === String(i) ? "selected" : ""}>${esc(tr(a.title))}</option>`).join("")}</select></label><div class="actions">${[
          ["explore", l("Explore", "शोधा", "खोजें")],
          ["flash", l("Flashcards", "स्मरणपत्रे", "फ्लैशकार्ड")],
          ["match", l("Word challenge", "शब्द खेळ", "शब्द चुनौती")],
        ]
          .map(([a, t]) => v51button(t, "mode:" + a, `aria-pressed="${v51mode === a}"`))
          .join(
            "",
          )}</div><small>${v51stars.length}/24 ${l("saved words", "जतन शब्द", "सहेजे शब्द")}</small></div>`,
      );
      terms();
    }
  }
  if (page === "progress") {
    main.insertAdjacentHTML(
      "beforeend",
      `<section class="section card"><h2>${l("Lesson task progress", "धड्याच्या कार्याची प्रगती", "पाठ कार्य प्रगति")}</h2><progress value="${v51done.length}" max="8"></progress><p>${v51done.length}/8 · ${v51stars.length}/24 ${l("saved vocabulary", "जतन शब्द", "सहेजे शब्द")}</p></section>`,
    );
  }
  if (!active && page !== "home" && page !== "learn" && page !== "gloss") {
    let h = main.querySelector(":scope > h1");
    if (h) main.prepend(h);
  }
};
document.addEventListener("change", (e) => {
  if (e.target.id === "v51theme") {
    v51theme = e.target.value;
    v51save();
    render();
    document.querySelector("#v51theme")?.focus();
  }
  if (e.target.id === "v51filter") {
    v51filter = e.target.value;
    v51card = 0;
    v51reveal = false;
    v51guess = null;
    terms();
  }
});
document.addEventListener("click", (e) => {
  let a = e.target.closest("[data-v51]")?.dataset.v51;
  if (!a) return;
  let [k, v] = a.split(":");
  if (k === "task") {
    v51answers[selected] = +v;
    if (+v === v51tasks[selected][2] && !v51done.includes(selected)) {
      v51done.push(selected);
      v51save();
    }
    let old = document.querySelector("#v51task");
    old.outerHTML = v51task();
    document.querySelector(`[data-v51="${a}"]`)?.focus();
    return;
  }
  if (k === "word") {
    let w = v51words[+v];
    if (!("speechSynthesis" in window)) return;
    let lang = ["en-IN", "mr-IN", "hi-IN"][s.lang],
      voice = speechSynthesis
        .getVoices()
        .find((x) => x.lang.toLowerCase().startsWith(lang.slice(0, 2)) && (!s.p4.low || x.localService));
    if ((s.lang || s.p4.low) && !voice) {
      alert(l("Matching voice unavailable.", "आवाज उपलब्ध नाही.", "आवाज़ उपलब्ध नहीं।"));
      return;
    }
    speechSynthesis.cancel();
    let u = new SpeechSynthesisUtterance(w.words[s.lang]);
    u.lang = lang;
    u.rate = s.speed;
    if (voice) u.voice = voice;
    speechSynthesis.speak(u);
    return;
  }
  if (k === "star") {
    v51stars = v51stars.includes(+v) ? v51stars.filter((n) => n !== +v) : [...v51stars, +v];
    v51save();
    render();
    return;
  }
  if (k === "mode") {
    v51mode = v;
    v51card = 0;
    v51reveal = false;
    v51guess = null;
    render();
    return;
  }
  if (k === "prev" || k === "next") {
    let n = v51list().length;
    v51card = (v51card + (k === "next" ? 1 : n - 1)) % n;
    v51reveal = false;
    v51guess = null;
  }
  if (k === "reveal") v51reveal = !v51reveal;
  if (k === "match") v51guess = +v;
  terms();
});

const paths = {
  home: "M3 10L12 3 21 10V21H15V14H9V21H3Z",
  learn: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  lab: "M8 3H16M10 3V10L3 20Q3 21 5 21H19Q21 21 21 20L14 10V3M7 15H17",
  quiz: "M9 5H5V21H19V5H15M9 3H15V7H9ZM8 14L11 17 16 11",
  gloss: "M5 3H20V21H5Q1 19 5 17H20M3 19V5Q3 3 5 3M8 8H15M8 12H13",
  progress: "M4 20V14M11 20V9M18 20V4",
  about: "M12 22A10 10 0 1 1 12 2A10 10 0 1 1 12 22M12 11V17M12 7V7.3",
  access: "M12 7A2.5 2.5 0 1 1 12 2A2.5 2.5 0 1 1 12 7M3 8L12 10 21 8M12 10V14L7 22M12 14L17 22",
  bolt: "M14 2L3 14H10L9 22 21 9H14Z",
  code: "M7 7L2 12 7 17M17 7L22 12 17 17M14 4L10 20",
  dice: "M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3M8 8H8.4M12 12H12.4M16 16H16.4",
  wave: "M2 10V14M7 5V19M12 2V22M17 6V18M22 10V14",
  percent: "M4 20L20 4M7 10A3 3 0 1 1 7 4A3 3 0 1 1 7 10M17 20A3 3 0 1 1 17 14A3 3 0 1 1 17 20",
  speed: "M3 18A10 10 0 1 1 21 18ZM12 15L17 9",
  matrix: "M7 3H3V21H7M17 3H21V21H17M8 8H9M15 8H16M8 16H9M15 16H16",
  binary: "M3 8L6 5V19M13 5H18Q21 5 21 9V15Q21 19 18 19H15Q12 19 12 15V9Q12 5 15 5Z",
  star: "M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z",
  fire: "M12 22Q1 20 6 8L9 12Q14 8 12 2Q26 14 16 21Z",
  arrow: "M4 12H20M14 6L20 12 14 18",
};
const symbol = (k) =>
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
let expanded = false;
const one = (q) => document.querySelector(q);
one(".logo").innerHTML = symbol("learn");
one(".top").insertAdjacentHTML(
  "beforeend",
  '<div id="langs"></div><button id="accessMenu" aria-controls="tools"></button>',
);
function menu() {
  one("#tools").hidden = !expanded;
  one("#accessMenu").querySelector("span").textContent = expanded ? "−" : "+";
  one("#accessMenu").setAttribute("aria-expanded", expanded);
}
one("#accessMenu").onclick = () => {
  expanded = !expanded;
  menu();
};
document.addEventListener("keydown", (e) => {
  if (expanded && e.key === "Escape") {
    expanded = false;
    menu();
    one("#accessMenu").focus();
  }
});
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const nav = b.dataset.act?.startsWith("nav:");
    if (
      nav ||
      b.dataset.act?.startsWith("lesson:") ||
      b.dataset.v42 === "open" ||
      b.dataset.r41 === "open" ||
      b.dataset.p4
    ) {
      expanded = false;
      if (nav || b.dataset.act?.startsWith("lesson:") || b.dataset.v42 === "open" || b.dataset.r41 === "open")
        p4open = false;
      if (b.dataset.p4 === "studio") {
        v42stop();
        r41stop();
        v42open = r41open = false;
      }
      menu();
    }
    if (nav || b.dataset.act?.startsWith("lesson:")) requestAnimationFrame(() => window.scrollTo(0, 0));
  },
  true,
);
const prevDesign = render;
render = function (focus = false) {
  prevDesign(focus);
  const tools = one("#tools"),
    langs = one("#langs");
  langs.replaceChildren(...tools.querySelectorAll('[data-act^="lang"]'));
  one("#accessMenu").innerHTML =
    symbol("access") +
    l("Accessibility", "सुलभता", "सुगम्यता") +
    ' <span aria-hidden="true">' +
    (expanded ? "−" : "+") +
    "</span>";
  menu();
  const nav = one("#nav");
  nav.children[1].insertAdjacentHTML("afterend", '<button data-v42="open"></button>');
  one("#mobileLinks").innerHTML = btn(tr(labels.gloss), "nav:gloss") + btn(tr(labels.about), "nav:about");
  for (const button of one("#mobileLinks").children) {
    if (button.dataset.act === "nav:" + page && !v42open) {
      button.classList.add("active");
      button.setAttribute("aria-current", "page");
    }
  }
  const names = [
    l("Home", "मुखपृष्ठ", "होम"),
    tr(labels.learn),
    l("Virtual Lab", "प्रयोगशाळा", "प्रयोगशाला"),
    l("Practice", "सराव", "अभ्यास"),
    tr(labels.gloss),
    tr(labels.progress),
    tr(labels.about),
  ];
  ["home", "learn", "lab", "quiz", "gloss", "progress", "about"].forEach((k, i) => {
    const b = nav.children[i],
      current = v42open ? k === "lab" : k === page;
    b.innerHTML = symbol(k) + "<span>" + names[i] + "</span>";
    b.classList.toggle("active", current);
    if (current) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  if (page === "learn" && s.lastLesson !== selected) {
    s.lastLesson = selected;
    save();
  }
  if (page !== "home") return;
  const hero = one(".hero"),
    stats = one(".stats"),
    grid = one(".study-grid");
  if (!hero || !grid) return;
  const resume = Number.isInteger(s.lastLesson) && !!subjects[s.lastLesson];
  const start = hero.querySelector(".primary");
  start.innerHTML =
    (resume ? l("Continue learning", "पुढे शिका", "आगे सीखें") : start.textContent) + symbol("arrow");
  start.dataset.act = "lesson:" + (resume ? s.lastLesson : 0);
  if (resume) hero.querySelector(".eyebrow").textContent = tr(subjects[s.lastLesson].title);
  hero.querySelector(".secondary").insertAdjacentHTML("afterbegin", symbol("quiz"));
  stats
    .querySelectorAll(".metric-icon")
    .forEach((el, i) => (el.innerHTML = symbol(["learn", "star", "fire"][i])));
  const section = grid.parentElement;
  section.querySelector("h2").textContent = l("Explore subjects", "विषय निवडा", "विषय चुनें");
  section.querySelector("h2").insertAdjacentHTML("beforeend", "<small>08</small>");
  grid.innerHTML = subjects
    .map(
      (a, i) =>
        `<button data-act="lesson:${i}" class="subject6"><span class="badge6">${symbol(["bolt", "code", "dice", "wave", "percent", "speed", "matrix", "binary"][i])}</span><span class="level6">${a.level}</span><strong>${esc(tr(a.title))}</strong><span class="sub6">${s.done.includes(i) ? l("Completed ✓", "पूर्ण ✓", "पूर्ण ✓") : esc(a.formula)}${symbol("arrow")}</span></button>`,
    )
    .join("");
  stats.after(section);
};
if (subjects[s.lastLesson]) selected = s.lastLesson;

// Learner tools. Only completed local sessions contribute to the impact report.
const key12 = "vidya12",
  fresh12 = () => ({
    level: 0,
    profile: 0,
    pre: [],
    post: [],
    labs: [],
    log: [],
    rating: 0,
    days: [],
    uses: 0,
  });
let u = fresh12(),
  panel = "",
  topic = selected,
  rec12 = null,
  run12 = 0;
try {
  u = learner13(JSON.parse(localStorage.getItem(key12)));
} catch {}
function store12() {
  try {
    localStorage.setItem(key12, JSON.stringify(u));
  } catch {
    storageOK = false;
  }
}
const day12 = () => new Date().toLocaleDateString("sv-SE");
const levels12 = () => [l("All subjects", "सर्व विषय", "सभी विषय"), "SSC", "FE"];
const profiles = () => [
  l("Standard", "सामान्य", "सामान्य"),
  l("Large text & contrast", "मोठा मजकूर व विरोधाभास", "बड़े अक्षर और कंट्रास्ट"),
  l("Spaced reading", "मोकळे वाचन", "अंतर बढ़ाएँ"),
  l("Listen first", "आधी ऐका", "पहले सुनें"),
  l("Low data & motion", "कमी डेटा व हालचाल", "कम डेटा और गति"),
  l("Beginner", "नवशिके", "शुरुआती"),
];
const names12 = () => ({
  plan: l("My study plan", "माझा अभ्यास", "मेरी योजना"),
  tutor: "VidyaAI",
  impact: l("Learning impact", "अभ्यासाचा परिणाम", "सीखने का असर"),
  pass: l("Learning passport", "अध्ययन पासपोर्ट", "अध्ययन पासपोर्ट"),
  pre: l("Before learning", "अभ्यासापूर्वी", "सीखने से पहले"),
  post: l("After learning", "अभ्यासानंतर", "सीखने के बाद"),
});
const B12 = (a, t, primary = false) =>
  `<button type="button" data-do="${a}" class="${primary ? "primary" : ""}">${esc(t)}</button>`;
const opts12 = (arr, n) =>
  arr.map((x, i) => `<option value="${i}" ${n === i ? "selected" : ""}>${esc(x)}</option>`).join("");
const sel12 = (id, title, arr, n) => `<label>${title}<select id="${id}">${opts12(arr, n)}</select></label>`;
const marks = (a) => a.reduce((x, v) => x + Number(v), 0);
const xp = () =>
  10 * s.done.length + 15 * v51done.length + 20 * u.labs.length + 5 * s.best + 10 * u.days.length;
const indices = () => subjects.map((_, i) => i);
const order12 = () =>
  indices().sort((a, b) => {
    function weight(i) {
      return (
        (u.level && !subjects[i].level.includes(levels12()[u.level]) ? 20 : 0) +
        (u.pre[i] === true ? 4 : 0) +
        (s.done.includes(i) ? 8 : 0) +
        (u.post[i] === false ? -12 : 0)
      );
    }
    return weight(a) - weight(b);
  });
// Parallel forms use the same concepts with different values.
const forms = [
  ["I = ?  •  8 V, 4 Ω", "2 A|4 A|32 A", 0, "8 ÷ 4 = 2 A"],
  ["for(i=0; i<3; i++)  →  ?", "4|2|3", 2, "i = 0, 1, 2"],
  ["P(5) • {1, 2, 3, 4, 5, 6}", "1/3|1/6|1/2", 1, "1 ÷ 6"],
  ["v = ?  •  4 Hz, 3 m", "7 m/s|12 m/s|1 m/s", 1, "4 × 3 = 12 m/s"],
  ["25% × 80 = ?", "20|25|40", 0, "80 × 25 ÷ 100 = 20"],
  ["v = ?  •  60 km, 3 h", "180 km/h|30 km/h|20 km/h", 2, "60 ÷ 3 = 20 km/h"],
  ["[1 2 3; 4 5 6]", "3 × 2|2 × 3|6 × 1", 1, "2 × 3"],
  ["101₂ = ?₁₀", "5|6|7", 0, "4 + 0 + 1 = 5"],
  ["I = ?  •  18 V, 3 Ω", "3 A|6 A|54 A", 1, "18 ÷ 3 = 6 A"],
  ["for(i=0; i<6; i++)  →  ?", "6|7|5", 0, "i = 0, 1, 2, 3, 4, 5"],
  ["P(2) • {1, 2, 3, 4, 5, 6}", "1/2|1/3|1/6", 2, "1 ÷ 6"],
  ["v = ?  •  3 Hz, 5 m", "15 m/s|8 m/s|2 m/s", 0, "3 × 5 = 15 m/s"],
  ["10% × 130 = ?", "10|130|13", 2, "130 × 10 ÷ 100 = 13"],
  ["v = ?  •  80 km, 2 h", "160 km/h|40 km/h|20 km/h", 1, "80 ÷ 2 = 40 km/h"],
  ["[1 2; 3 4; 5 6]", "3 × 2|2 × 3|1 × 6", 0, "3 × 2"],
  ["1001₂ = ?₁₀", "8|10|9", 2, "8 + 0 + 0 + 1 = 9"],
];
function prompt12(i) {
  return [
    l("Find current", "प्रवाह शोधा", "धारा निकालें"),
    l("Count repetitions", "आवर्तने मोजा", "दोहराव गिनें"),
    l(
      "Fair die • chance of the shown face",
      "निष्पक्ष फासा • दाखवलेल्या अंकाची संभाव्यता",
      "निष्पक्ष पासा • दिखाए अंक की प्रायिकता",
    ),
    l("Find wave speed", "तरंग वेग शोधा", "तरंग चाल निकालें"),
    l("Calculate", "मोजा", "गणना करें"),
    l("Find average speed", "सरासरी चाल शोधा", "औसत चाल निकालें"),
    l(
      "Find order • semicolon starts a row",
      "आकार शोधा • अर्धविरामानंतर नवीन ओळ",
      "क्रम बताएँ • अर्धविराम के बाद नई पंक्ति",
    ),
    l("Convert to decimal", "दशमान रूप शोधा", "दशमलव में बदलें"),
  ][i];
}
function test12(k) {
  let n = u[k].length,
    q = forms[n + (k === "post" ? 8 : 0)];
  return `<p>${n + 1} / 8 · ${tr(subjects[n].title)}</p><progress max="8" value="${n}"></progress><h3>${prompt12(n)}</h3><p class="math12">${esc(q[0])}</p><div class="actions">${q[1]
    .split("|")
    .map((v, j) => B12("pick:" + n + ":" + j, v))
    .join("")}${B12("pick:" + n + ":3", l("Not sure", "माहीत नाही", "पता नहीं"))}</div>`;
}
function route12() {
  const k = u.pre.length < 8 ? "pre" : u.post.length < 8 ? "post" : "impact";
  return B12(k, names12()[k] + (k === "impact" ? "" : " · " + u[k].length + "/8"), true);
}
function plan12() {
  return `<div class="fields12">${sel12("level12", l("Prioritise", "प्राधान्य", "प्राथमिकता"), levels12(), u.level)}${sel12("language12", l("Language", "भाषा", "भाषा"), ["English", "मराठी", "हिंदी"], s.lang)}${sel12("profile12", l("Reading preset", "वाचन पर्याय", "पठन विकल्प"), profiles(), u.profile)}</div>
<div class="actions">${B12("apply", l("Apply settings", "लागू करा", "लागू करें"))}${route12()}</div>
<h3>${l("Recommended lessons", "सुचवलेले धडे", "सुझाए गए पाठ")}</h3>
<p>${l("Your level and missed questions guide this list. Both checks cover all eight topics.", "स्तर व चुकांनुसार क्रम ठरतो. दोन्ही चाचण्यांत आठही विषय आहेत.", "स्तर और गलतियों के आधार पर क्रम है। दोनों जाँच में सभी आठ विषय हैं।")}</p>
${order12()
  .map(
    (i) =>
      `<div class="row12">${B12("go:" + i, tr(subjects[i].title))}<small>${u.post[i] === false || (u.post[i] === undefined && u.pre[i] === false) ? l("Review", "उजळणी", "दोहराएँ") : s.done.includes(i) ? "✓" : subjects[i].level}</small></div>`,
  )
  .join("")}`;
}
const dialogue = document.createElement("dialog");
dialogue.id = "hub12";
dialogue.setAttribute("aria-labelledby", "title12");
document.body.append(dialogue);
function stop12() {
  run12++;
  if (rec12) {
    rec12.abort();
    rec12 = null;
  }
  window.speechSynthesis?.cancel();
}
dialogue.onclose = () => {
  stop12();
  panel = "";
  document.body.classList.remove("print12");
  render();
};
function show12(k) {
  stop12();
  panel = k;
  dialogue.innerHTML =
    `<div class="head12"><h2 id="title12" tabindex="-1">${names12()[k]}</h2>${B12("close", l("Close", "बंद करा", "बंद करें"))}</div>` +
    (k === "plan"
      ? plan12()
      : k === "impact"
        ? impact12()
        : k === "pass"
          ? pass12()
          : k === "tutor"
            ? tutor12()
            : test12(k));
  if (!dialogue.open) dialogue.showModal();
  one("#title12").focus();
  dialogue.scrollTop = 0;
}
function impact12() {
  let n = u.log.length,
    a = marks(u.pre),
    b = marks(u.post),
    ready = u.post.length === 8;
  let mean = (k) => (n ? ((u.log.reduce((v, r) => v + r[k], 0) * 12.5) / n).toFixed(1) + "%" : "—");
  const rated = u.log.filter((r) => r.rating);
  return `<div class="metrics12">${["pre", "post"].map((k) => `<div>${names12()[k]}<b>${u[k].length === 8 ? marks(u[k]) + "/8" : "—"}</b></div>`).join("")}<div>${l("Change (pp)", "फरक (टक्के बिंदू)", "अंतर (प्रतिशत अंक)")}<b>${ready ? (b > a ? "+" : "") + (b - a) * 12.5 : "—"}</b></div></div>
 <div class="actions noprint">${ready ? B12("new", l("New assessment", "नवी चाचणी", "नई जाँच")) : route12()}${B12("plan", names12().plan)}${B12("print", l("Print / PDF", "छापा / PDF", "प्रिंट / PDF"))}</div>
 ${ready ? `<p>${l("Rating", "गुणांकन", "रेटिंग")} · ${u.rating || "—"} / 5</p><h3 class="noprint">${l("Was this helpful?", "उपयुक्त वाटले का?", "क्या यह उपयोगी था?")}</h3><div class="actions noprint">${[1, 2, 3, 4, 5].map((i) => B12("rate:" + i, i + " ★", u.rating === i)).join("")}</div>` : ""}
 <h3>${l("Completed sessions on this browser", "या ब्राउझरवरील पूर्ण सत्रे", "इस ब्राउज़र के पूरे सत्र")} · ${n}</h3>
 <p>${names12().pre} → ${names12().post} · ${mean("a")} → ${mean("b")}<br>★ ${rated.length ? (rated.reduce((v, r) => v + r.rating, 0) / rated.length).toFixed(1) + "/5" : "—"} (${rated.length})</p>
 <p>${["English", "मराठी", "हिंदी"].map((v, i) => v + " · " + u.log.filter((r) => r.lang === i).length).join("  /  ")}</p>
 <p>${l("Preset used", "वाचन पर्याय वापरले", "पठन विकल्प का उपयोग")} · ${u.log.filter((r) => r.profile).length} &nbsp; ${l("Offline at finish", "शेवटी ऑफलाइन", "अंत में ऑफलाइन")} · ${u.log.filter((r) => r.offline).length}</p>
 <div class="actions noprint">${B12("visitor", l("Switch learner", "विद्यार्थी बदला", "विद्यार्थी बदलें"))}</div>
 <small>${l("Sessions can repeat. These are local results, not unique students. pp = percentage points.", "एका व्यक्तीची अनेक सत्रे असू शकतात. हे स्थानिक निकाल आहेत.", "एक व्यक्ति कई सत्र कर सकता है। ये स्थानीय परिणाम हैं।")}</small>
 ${
   ready
     ? indices()
         .map(
           (i) =>
             `<div class="row12"><span>${tr(subjects[i].title)} · ${u.pre[i] ? "✓" : "×"} → ${u.post[i] ? "✓" : "×"}</span><b>${esc(forms[i + 8][3])}</b></div>`,
         )
         .join("")
     : ""
 }`;
}
function pass12() {
  const today = day12(),
    i = Math.floor(Date.parse(day12()) / 86400000) % 8;
  const awards = [
    [s.done.length, l("First lesson", "पहिला धडा", "पहला पाठ")],
    [u.labs.length, l("Experimenter", "प्रयोगकर्ता", "प्रयोगकर्ता")],
    [v51done.length === 8, l("All tasks", "सर्व कार्ये", "सभी कार्य")],
    [s.best >= 8, l("Quiz star", "प्रश्नमंजुषा तारा", "क्विज़ स्टार")],
    [u.post.length === 8, l("Both checks", "दोन्ही चाचण्या", "दोनों जाँच")],
  ];
  const week = u.days.filter((d) => {
    let a = new Date();
    a.setDate(a.getDate() - 6);
    return d >= a.toLocaleDateString("sv-SE") && d <= today;
  }).length;
  return `<p>VidyaSetu NM · Nirman Lab · ${today}</p><div class="metrics12"><div>XP<b>${xp()}</b></div><div>${tr(labels.learn)}<b>${s.done.length}/8</b></div><div>Lab<b>${u.labs.length}/8</b></div></div>
 <h3>${l("Badges", "पदके", "बैज")}</h3>${awards.map(([a, t]) => `<span class="tag">${a ? "★" : "○"} ${t}</span> `).join("")}
 <p>${l("XP per lesson / task / lab / best quiz point / daily challenge", "धडा / कार्य / प्रयोग / क्विझ गुण / दैनिक आव्हान", "पाठ / कार्य / प्रयोग / क्विज़ अंक / दैनिक चुनौती")} · 10 / 15 / 20 / 5 / 10</p>
 <h3>${l("Weekly goal • 3 challenge days", "आठवड्याचे ध्येय • ३ दिवस", "साप्ताहिक लक्ष्य • ३ दिन")} · ${week}/3</h3><progress value="${Math.min(week, 3)}" max="3"></progress>
 <p>${l("Today • solve the lesson task", "आज • धड्याचे कार्य सोडवा", "आज • पाठ का कार्य हल करें")} · ${tr(subjects[i].title)} ${u.days.includes(today) ? "✓" : ""}</p>
 ${s.done.length === 8 && v51done.length === 8 ? "<h3>VidyaSetu NM · " + l("Certificate of completion", "पूर्णत्व प्रमाणपत्र", "पूर्णता प्रमाणपत्र") + "</h3>" : ""}
 ${indices()
   .map(
     (j) =>
       `<div class="row12">${tr(subjects[j].title)}<b>${[s.done, v51done, u.labs].filter((x) => x.includes(j)).length}/3</b></div>`,
   )
   .join("")}
 <div class="actions noprint">${B12("go:" + i, tr(subjects[i].title))}${B12("print", l("Print / PDF", "छापा / PDF", "प्रिंट / PDF"), true)}</div>`;
}
// VidyaAI uses local lesson material by default. Only an explicit online request sends a question.
function tutor12() {
  return `${sel12(
    "topic12",
    l("Subject", "विषय", "विषय"),
    subjects.map((a) => tr(a.title)),
    topic,
  )}
<div class="actions">${[l("Simplify", "सोपे करा", "सरल करें"), l("Worked example", "सोडवलेले उदाहरण", "हल उदाहरण"), l("Practice", "सराव", "अभ्यास"), l("Viva", "तोंडी प्रश्न", "मौखिक प्रश्न")].map((a, i) => B12("help:" + i, a)).join("")}</div>
<p id="reply12" role="status">${esc(tr(simple[topic]))}</p>
<div class="actions">${B12("listen", l("Read aloud", "ऐका", "सुनें"))}${B12("stop", l("Stop", "थांबा", "रोकें"))}${B12("lesson", tr(labels.learn))}</div>
<label>${l("Ask about this lesson", "धड्याबद्दल विचारा", "पाठ के बारे में पूछें")}<textarea id="ask12" maxlength="500" rows="2"></textarea></label>
<small>${l("Offline uses prepared explanations. Online sends your question to Gemini if configured. Leave out personal details.", "ऑफलाइन तयार उत्तरे मिळतात. ऑनलाइन प्रश्न Gemini कडे जातो. वैयक्तिक माहिती टाळा.", "ऑफलाइन तैयार उत्तर हैं। ऑनलाइन सवाल Gemini को जाता है। निजी जानकारी न दें।")}</small>
<div class="actions">${B12("mic", l("Speak", "बोला", "बोलें"))}${B12("local", l("Offline help", "ऑफलाइन मदत", "ऑफलाइन मदद"), true)}${location.protocol === "file:" ? "" : B12("online", l("Ask online", "ऑनलाइन विचारा", "ऑनलाइन पूछें"))}</div><small id="msg12" role="status"></small>`;
}
let worked12 = "";
function newQuestion12(i) {
  let x = 2 + Math.floor(Math.random() * 7),
    y = 2 + Math.floor(Math.random() * 5);
  let q = [
    [x * y + " V • " + y + " Ω", "I = V / R = " + x * y + " / " + y + " = " + x + " A"],
    ["for(i=0; i<" + x + "; i++)", "i = " + Array.from({ length: x }, (_, j) => j).join(", ") + " → " + x],
    ["P(" + y + ") • {1,2,3,4,5,6}", "1 / 6"],
    [x + " Hz • " + y + " m", "v = fλ = " + x + " × " + y + " = " + x * y + " m/s"],
    [x * 10 + "% × " + y * 10, x * 10 + " × " + y * 10 + " / 100 = " + x * y],
    [x * y + " km • " + y + " h", "v = " + x * y + " / " + y + " = " + x + " km/h"],
    [Array.from({ length: y }, () => Array(x).fill("1").join(" ")).join(" ; "), y + " × " + x],
    [
      (x + y).toString(2) + "₂",
      (x + y)
        .toString(2)
        .split("")
        .reverse()
        .map((a, j) => a * 2 ** j)
        .reverse()
        .join(" + ") +
        " = " +
        (x + y),
    ],
  ][i];
  worked12 = q[1];
  return prompt12(i) + "\n" + q[0];
}
function local12(mode) {
  let a = subjects[topic],
    q = v51tasks[topic];
  const r = one("#reply12");
  r.textContent = [
    tr(simple[topic]),
    [tr(q[0]), tr(simple[topic]), q[3]].join("\n"),
    newQuestion12(topic),
    l("Explain in your own words", "स्वतःच्या शब्दांत सांगा", "अपने शब्दों में समझाएँ") + " • " + tr(a.term),
    tr(a.body),
  ][mode];
  if (mode === 2)
    r.insertAdjacentHTML("beforeend", "<br>" + B12("solution", l("Show steps", "पायऱ्या दाखवा", "चरण दिखाएँ")));
  if (mode === 3)
    r.insertAdjacentHTML("beforeend", "<br>" + B12("help:4", l("Sample answer", "नमुना उत्तर", "नमूना उत्तर")));
}
async function ask12(online) {
  const q = one("#ask12").value.trim(),
    msg = one("#msg12"),
    reply = one("#reply12");
  if (!q) {
    one("#ask12").focus();
    return;
  }
  stop12();
  let id = run12;
  if (online && navigator.onLine) {
    msg.textContent = "Gemini …";
    try {
      let res = await fetch("./api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, subject: subjects[topic].title[0], language: s.lang }),
        signal: AbortSignal.timeout(12000),
      });
      let json = await res.json();
      if (id !== run12 || !dialogue.open) return;
      if (res.ok && json.answer) {
        reply.textContent = json.answer;
        msg.textContent = "Gemini · " + l("Check the steps", "पायऱ्या तपासा", "चरण जाँचें");
        return;
      }
    } catch {}
  }
  if (id !== run12 || !dialogue.open) return;
  msg.textContent = online
    ? l(
        "Online unavailable • showing lesson notes",
        "ऑनलाइन उपलब्ध नाही • धड्याच्या नोंदी",
        "ऑनलाइन उपलब्ध नहीं • पाठ के नोट्स",
      )
    : l("Offline lesson notes", "ऑफलाइन नोंदी", "ऑफलाइन नोट्स");
  let j = subjects.findIndex((a) => a.title.some((t) => q.toLowerCase().includes(t.toLowerCase())));
  if (j < 0) j = v42keys.findIndex((keys) => keys.some((k) => new RegExp(k, "i").test(q)));
  if (j >= 0) {
    topic = j;
    one("#topic12").value = j;
  }
  local12(/example|solve|उदाहरण|सोडव|हल कर/i.test(q) ? 1 : /simple|सोप|सरल/i.test(q) ? 0 : 4);
}
function speak12(text) {
  if (!window.speechSynthesis) {
    alert(l("Speech unavailable", "आवाज उपलब्ध नाही", "आवाज़ उपलब्ध नहीं"));
    return;
  }
  speechSynthesis.cancel();
  let utter = new SpeechSynthesisUtterance(text);
  utter.lang = ["en-IN", "mr-IN", "hi-IN"][s.lang];
  utter.rate = s.speed;
  speechSynthesis.speak(utter);
}
function mic12() {
  const api = window.SpeechRecognition || window.webkitSpeechRecognition,
    msg = one("#msg12");
  const fail = () =>
    (msg.textContent = l("Voice unavailable. Type your question.", "प्रश्न टाइप करा.", "प्रश्न टाइप करें।"));
  if (!api) return fail();
  stop12();
  let r = (rec12 = new api());
  r.lang = ["en-IN", "mr-IN", "hi-IN"][s.lang];
  r.onresult = (e) => {
    if (rec12 === r) one("#ask12").value = e.results[0][0].transcript.slice(0, 500);
  };
  r.onerror = () => {
    if (rec12 === r) fail();
  };
  r.onend = () => {
    if (msg.textContent === "● …") msg.textContent = "";
  };
  try {
    r.start();
    msg.textContent = "● …";
  } catch {
    fail();
  }
}
dialogue.onchange = (e) => {
  if (e.target.id === "topic12") {
    stop12();
    topic = +e.target.value;
    local12(0);
    one("#msg12").textContent = "";
  }
};
function apply12() {
  u.level = +one("#level12").value;
  s.lang = +one("#language12").value;
  let p = +one("#profile12").value;
  {
    u.profile = p;
    s.contrast = p === 1;
    s.readable = p === 2;
    s.scale = p === 1 ? 1.4 : 1;
    Object.assign(s.p4, {
      line: p === 2 ? 2 : 1.65,
      word: p === 2 ? 0.18 : 0,
      motion: p === 4,
      low: p === 4,
      beginner: p === 5,
    });
  }
  save();
  store12();
  render();
  show12("plan");
  one("#title12").textContent += " ✓";
}
const goals = ["6 A", "8", "1/2", "24 m/s", "75%", "40 km/h", "4 × 3", "10110₂"];
function lab12() {
  let i = v42topic,
    [x, y] = v42vals[i];
  let sequence = [
    ["I = " + (x / y).toFixed(2) + " A   •   P = " + ((x * x) / y).toFixed(2) + " W", x === 6 * y],
    ["i = " + (x ? Array.from({ length: x }, (_, j) => j).join(" → ") : "∅"), x === 8],
    [
      "●".repeat(Math.min(x, y)) + "○".repeat(Math.max(0, y - x)) + "   " + (x > y ? "F ≤ N" : x + "/" + y),
      x * 2 === y,
    ],
    ["λ × f = " + y * x + " m/s", x * y === 24],
    [x + " / " + y + " = " + ((100 * x) / y).toFixed(1) + "%", 4 * x === 3 * y],
    [x + " km ÷ " + y + " h = " + (x / y).toFixed(1) + " km/h", x === 40 * y],
    [Array.from({ length: x }, () => Array(y).fill("■").join("  ")).join("\n"), x === 4 && y === 3],
    [
      x
        .toString(2)
        .padStart(5, "0")
        .split("")
        .map((bit, j) => bit * 2 ** (4 - j))
        .join(" + ") +
        " = " +
        x,
      x === 22,
    ],
  ][i];
  let box = one("#challenge12");
  if (!box) return;
  box.innerHTML = `<strong>${l("Adjust sliders to reach", "स्लायडर बदलून मिळवा", "स्लाइडर से लक्ष्य पाएँ")} · ${goals[i]}</strong><p class="math12">${sequence[0]}</p>
 ${i === 7 ? [16, 8, 4, 2, 1].map((n) => B12("bit:" + n, n + " · " + (x & n ? 1 : 0), !!(x & n))).join("") : ""}
 ${i === 2 && x <= y ? B12("trial", l("Run 100 trials", "१०० प्रयोग", "१०० प्रयोग")) : ""}
 <div class="actions">${B12("labcheck", l("Check result", "तपासा", "जाँचें"), true)}${B12("compare", l("Record result", "निकाल नोंदवा", "परिणाम दर्ज करें"))}
 ${u.labs.includes(i) ? "★ 20 XP" : ""}</div><span role="status" id="check12"></span>`;
  return sequence[1];
}
const old12 = render;
render = function (focus = false) {
  old12(focus);
  if (v42open && one("#v42result")) {
    one("#v42result").insertAdjacentHTML("afterend", '<div id="challenge12"></div><ol id="runs12"></ol>');
    lab12();
  }
  const actions = `<section class="strip12" aria-label="VidyaSetu"><button data-do="plan">${symbol("learn")}${names12().plan}</button><button data-do="tutor">${symbol("star")}VidyaAI</button><button data-do="impact">${symbol("progress")}${names12().impact}</button><button data-do="pass">${symbol("quiz")}${names12().pass} · ${xp()} XP</button></section>`;
  if (page === "home" && one(".hero")) one(".hero").insertAdjacentHTML("afterend", actions);
  else if (!v42open && !p4open && !r41open) main.insertAdjacentHTML("afterbegin", actions);
  if (page === "learn" && one("#lesson")) {
    if (u.profile === 3)
      one("#lesson").insertAdjacentHTML(
        "afterbegin",
        B12("audio", "▶ " + l("Listen first", "आधी ऐका", "पहले सुनें"), true),
      );
    if (one("#v51task")) one("#lesson").after(one("#v51task"));
  }
  if (page === "home" && one(".study-grid")) {
    const grid = one(".study-grid"),
      cards = [...grid.children];
    if (u.level || u.pre.length === 8) order12().forEach((i) => grid.append(cards[i]));
  }
  if (page === "home" && one(".strip12") && u.pre.length === 8) {
    const next = order12()[0];
    one(".strip12").insertAdjacentHTML(
      "afterend",
      '<div class="actions">' +
        B12("go:" + next, l("Recommended", "शिफारस", "सुझाव") + " · " + tr(subjects[next].title)) +
        route12() +
        "</div>",
    );
  }
  if (page === "progress" && !v42open)
    one(".strip12")?.insertAdjacentHTML("afterend", '<div class="actions">' + route12() + "</div>");
  one("#tools").lastElementChild.insertAdjacentHTML("beforeend", B12("plan", names12().plan));
};
document.addEventListener("input", (e) => {
  if (e.target.matches("[data-v42range]")) lab12();
});
document.addEventListener("click", (e) => {
  let task = e.target.closest("[data-v51]")?.dataset.v51;
  if (task?.startsWith("task:")) {
    if (+task.split(":")[1] === v51tasks[selected][2]) {
      if (selected === Math.floor(Date.parse(day12()) / 86400000) % 8 && !u.days.includes(day12())) {
        u.days.push(day12());
        store12();
      }
      let b = one(".strip12 [data-do=pass]");
      if (b) b.innerHTML = symbol("quiz") + names12().pass + " · " + xp() + " XP";
    } else one("#v51task [role=status]").textContent = tr(simple[selected]) + "  " + v51tasks[selected][3];
  }
  const act = e.target.closest("[data-do]")?.dataset.do;
  if (!act) return;
  let [k, v, z] = act.split(":"),
    n = Number(v);
  if (["plan", "impact", "pass", "tutor", "pre", "post"].includes(k)) {
    topic = selected;
    show12(k);
    return;
  }
  if (k === "apply") apply12();
  if (k === "visitor") session13();
  if (k === "close") dialogue.close();
  if (k === "go" || k === "lesson") {
    dialogue.close();
    v42stop();
    r41stop();
    v42open = r41open = p4open = false;
    selected = k === "go" ? n : topic;
    page = "learn";
    render(true);
    window.scrollTo(0, 0);
  }
  if (k === "pick") {
    const a = u[panel];
    if (a.length !== n) return;
    a.push(+z === forms[n + (panel === "post" ? 8 : 0)][2]);
    if (a.length === 8 && panel === "post")
      u.log.push({
        a: marks(u.pre),
        b: marks(u.post),
        lang: s.lang,
        profile: u.profile,
        offline: !navigator.onLine || location.protocol === "file:",
        rating: 0,
      });
    store12();
    show12(a.length < 8 ? panel : panel === "pre" ? "plan" : "impact");
  }
  if (k === "rate" && u.log.length && u.post.length === 8) {
    u.rating = n;
    u.log.at(-1).rating = n;
    store12();
    show12("impact");
  }
  if (k === "new") {
    u.pre = [];
    u.post = [];
    u.rating = 0;
    store12();
    show12("pre");
  }
  if (k === "print") {
    document.body.classList.add("print12");
    window.print();
  }
  if (k === "help") {
    stop12();
    one("#msg12").textContent = "";
    local12(n);
  }
  if (k === "solution") one("#reply12").textContent = tr(simple[topic]) + "\n" + worked12;
  if (k === "listen") speak12(one("#reply12").innerText);
  if (k === "audio") speak12(tr(subjects[selected].body));
  if (k === "stop") {
    stop12();
    one("#msg12").textContent = "";
  }
  if (k === "local" || k === "online") ask12(k === "online");
  if (k === "mic") mic12();
  if (k === "bit") {
    let r = one("[data-v42range]");
    r.value = +r.value ^ n;
    r.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (k === "trial") {
    let [x, y] = v42vals[2];
    one("#check12").textContent =
      Array.from({ length: 100 }, () => Math.random() < x / y).filter(Boolean).length + " / 100";
  }
  if (k === "compare") {
    const list = one("#runs12"),
      row = document.createElement("li");
    row.textContent = one("#v42result").innerText;
    list.append(row);
    if (list.children.length > 5) list.firstChild.remove();
  }
  if (k === "labcheck") {
    let success = lab12();
    if (success && !u.labs.includes(v42topic)) {
      u.labs.push(v42topic);
      store12();
      lab12();
    }
    one("#check12").textContent = success ? l("Correct!", "बरोबर!", "सही!") : tr(simple[v42topic]);
  }
});

// Render once after the learning modules and event handlers have been registered.
window.addEventListener("afterprint", () => document.body.classList.remove("print12"));
if (window.ResizeObserver)
  new ResizeObserver((entries) => {
    const h = entries[0].target.offsetHeight;
    document.documentElement.style.setProperty("--navH", h + "px");
  }).observe(one("#nav"));
render();
monitor13();
