// ---------- LANGUAGE DATABASE ----------
const languages = [
{ code: "en", name: "English", flag: "🇺🇸", rtl: false },
{ code: "ku", name: "Kurdish (کوردی)", flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿", rtl: true },
{ code: "ar", name: "العربية", flag: "🇸🇦", rtl: true },
{ code: "fa", name: "فارسی", flag: "🇮🇷", rtl: true },
{ code: "nl", name: "Nederlands", flag: "🇳🇱", rtl: false },
{ code: "es", name: "Español", flag: "🇪🇸", rtl: false }
];

let sourceLang = "en";
let targetLang = "ku";
let currentInputText = "";
let currentOutputText = "";
let isConversationMode = false;
let favorites = JSON.parse(localStorage.getItem("trans_fav") || "[]");

// ---------- HELPER FUNCTIONS ----------
function setDirByLang(element, langCode) {
const lang = languages.find(l => l.code === langCode);
if (lang && lang.rtl) element.setAttribute("dir", "rtl");
else element.setAttribute("dir", "ltr");
}

function showToast(msg) {
const toast = document.createElement("div");
toast.className = "toast-msg";
toast.innerText = msg;
document.body.appendChild(toast);
setTimeout(() => toast.remove(), 2000);
}

// ---------- TRANSLATION API (MyMemory) ----------
async function translateText(text, source, target) {
if (!text.trim()) return "";
const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
try {
const res = await fetch(url);
const data = await res.json();
let translated = data.responseData.translatedText;
if (translated === text && source === target) return text;
// remove unwanted HTML entities
return translated.replace(/&#39;/g, "'").replace(/&quot;/g, '"');
} catch (e) {
console.error(e);
return "هەڵە لە وەرگێڕاندا / Translation error";
}
}

// ---------- PERFORM TRANSLATION (with skeleton & dictionary) ----------
async function performTranslation() {
const inputEl = document.getElementById("inputText");
const text = inputEl.value;
currentInputText = text;
const outputDiv = document.getElementById("outputText");
const loader = document.getElementById("outputLoader");

if (!text.trim()) {
outputDiv.innerHTML = "وەرگێڕان دەردەکەوێت...";
currentOutputText = "";
updateStarIcon(false);
document.getElementById("dictionaryPanel").style.display = "none";
return;
}

loader.style.display = "block";
outputDiv.innerHTML = "";
const translated = await translateText(text, sourceLang, targetLang);
loader.style.display = "none";
outputDiv.innerHTML = translated;
currentOutputText = translated;
setDirByLang(outputDiv, targetLang);
updateStarIcon(false);

// Dictionary for single English word
const dictPanel = document.getElementById("dictionaryPanel");
const trimmed = text.trim();
if (sourceLang === "en" && !trimmed.includes(" ") && trimmed.length > 2) {
try {
const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(trimmed)}`);
if (dictRes.ok) {
const data = await dictRes.json();
const entry = data[0];
let html = `<strong>📖 فەرهەنگ (Dictionary):</strong> ${entry.word}<br>`;
entry.meanings.slice(0, 2).forEach(m => {
html += `<em>${m.partOfSpeech}</em>: ${m.definitions[0].definition}<br>`;
if (m.definitions[0].example) html += `<small>📌 نموونە: ${m.definitions[0].example}</small><br>`;
});
dictPanel.innerHTML = html;
dictPanel.style.display = "block";
} else dictPanel.style.display = "none";
} catch (e) { dictPanel.style.display = "none"; }
} else {
dictPanel.style.display = "none";
}
}

// ---------- FAVORITES LOGIC ----------
function renderFavorites() {
const container = document.getElementById("favList");
if (!container) return;
if (favorites.length === 0) {
container.innerHTML = "<div style='opacity:0.7; text-align:center;'>هیچ دڵخوازێک نییە</div>";
return;
}
container.innerHTML = favorites.map((fav, idx) => `
<div class="fav-item">
<div style="flex:1; overflow:hidden;">
<strong>${escapeHtml(fav.sourceText.substring(0, 45))}</strong><br>
<small>→ ${escapeHtml(fav.targetText.substring(0, 45))}</small>
</div>
<button onclick="removeFav(${idx})" class="small-btn"><i class="fas fa-trash-alt"></i></button>
</div>
`).join("");
}

window.removeFav = (idx) => {
favorites.splice(idx, 1);
localStorage.setItem("trans_fav", JSON.stringify(favorites));
renderFavorites();
};

function addFavorite() {
if (!currentInputText || !currentOutputText) {
showToast("هیچ دەقێک نییە بۆ خەزنکردن!");
return;
}
favorites.unshift({
sourceText: currentInputText,
targetText: currentOutputText,
sourceLang,
targetLang,
timestamp: Date.now()
});
if (favorites.length > 25) favorites.pop();
localStorage.setItem("trans_fav", JSON.stringify(favorites));
renderFavorites();
showToast("✓ زیادکرا بۆ دڵخوازەکان");
}

function updateStarIcon(isActive) {
const starIcon = document.querySelector("#favoriteStarBtn i");
if (starIcon) {
starIcon.className = isActive ? "fas fa-star active" : "far fa-star";
}
}

function escapeHtml(str) {
return str.replace(/[&<>]/g, function(m) {
if (m === '&') return '&amp;';
if (m === '<') return '&lt;';
if (m === '>') return '&gt;';
return m;
});
}

// ---------- DROPDOWN WITH SEARCH ----------
function buildDropdown(menuId, btnId, currentCode, onChange) {
const menu = document.getElementById(menuId);
const btn = document.getElementById(btnId);
let searchTimeout = null;

function renderOptions(filter = "") {
menu.innerHTML = `<input type="text" class="search-input" placeholder="🔍 گەڕان / Search..." id="search_${menuId}">`;
const filtered = languages.filter(l => l.name.toLowerCase().includes(filter.toLowerCase()));
filtered.forEach(lang => {
const div = document.createElement("div");
div.className = "lang-option";
div.innerHTML = `${lang.flag} ${lang.name}`;
div.onclick = (e) => {
e.stopPropagation();
onChange(lang.code);
updateDropdownUI();
menu.classList.remove("show");
};
menu.appendChild(div);
});
const searchInput = document.getElementById(`search_${menuId}`);
if (searchInput) {
searchInput.addEventListener("input", (e) => {
if (searchTimeout) clearTimeout(searchTimeout);
searchTimeout = setTimeout(() => renderOptions(e.target.value), 150);
});
searchInput.focus();
}
}

btn.addEventListener("click", (e) => {
e.stopPropagation();
document.querySelectorAll(".dropdown-menu").forEach(m => { if (m !== menu) m.classList.remove("show"); });
menu.classList.toggle("show");
renderOptions("");
});
document.addEventListener("click", () => menu.classList.remove("show"));
}

function updateDropdownUI() {
const srcLang = languages.find(l => l.code === sourceLang);
document.getElementById("sourceBtn").innerHTML = `${srcLang.flag} ${srcLang.name}`;
const tgtLang = languages.find(l => l.code === targetLang);
document.getElementById("targetBtn").innerHTML = `${tgtLang.flag} ${tgtLang.name}`;
}

// ---------- VOICE RECOGNITION (Web Speech API) ----------
function initSpeechRecognition(callback) {
if (!('webkitSpeechRecognition' in window)) {
showToast("ئەم وێبگەڕە تایبەتمەندی دەنگی پشتگیری ناکات");
return null;
}
const recognition = new webkitSpeechRecognition();
recognition.continuous = false;
recognition.interimResults = false;
recognition.lang = sourceLang === "ku" ? "ckb" : sourceLang;
recognition.onresult = (event) => {
const transcript = event.results[0][0].transcript;
if (callback) callback(transcript);
};
recognition.onerror = () => showToast("دەنگت تۆمار نەکرا، دووبارە هەوڵبدە");
return recognition;
}

// ---------- CONVERSATION MODE ----------
let convRecognitionA = null, convRecognitionB = null;

async function convTranslate(side) {
const isA = side === 'A';
const inputElem = isA ? document.querySelector(".convInputA") : document.querySelector(".convInputB");
const outputElem = isA ? document.querySelector(".convOutputA") : document.querySelector(".convOutputB");
const source = isA ? document.querySelector(".convLangA").value : document.querySelector(".convLangB").value;
const target = isA ? document.querySelector(".convLangB").value : document.querySelector(".convLangA").value;
const text = inputElem.value;
if (!text.trim()) { outputElem.innerHTML = ""; return; }
outputElem.innerHTML = '<div class="skeleton short"></div>';
const translated = await translateText(text, source, target);
outputElem.innerHTML = translated;
setDirByLang(outputElem, target);
}

function populateConvSelects() {
const selA = document.querySelector(".convLangA");
const selB = document.querySelector(".convLangB");
if (!selA) return;
selA.innerHTML = languages.map(l => `<option value="${l.code}" ${l.code === sourceLang ? "selected" : ""}>${l.flag} ${l.name}</option>`).join("");
selB.innerHTML = languages.map(l => `<option value="${l.code}" ${l.code === targetLang ? "selected" : ""}>${l.flag} ${l.name}</option>`).join("");
}

function attachConvEvents() {
document.querySelector(".convInputA").addEventListener("input", () => convTranslate('A'));
document.querySelector(".convInputB").addEventListener("input", () => convTranslate('B'));
document.querySelector(".convLangA").addEventListener("change", () => convTranslate('A'));
document.querySelector(".convLangB").addEventListener("change", () => convTranslate('B'));
document.querySelector(".convClearA").onclick = () => { document.querySelector(".convInputA").value = ""; convTranslate('A'); };
document.querySelector(".convClearB").onclick = () => { document.querySelector(".convInputB").value = ""; convTranslate('B'); };
document.querySelector(".convCopyA").onclick = () => { const txt = document.querySelector(".convOutputA").innerText; if(txt) { navigator.clipboard.writeText(txt); showToast("کۆپی کرا!"); } };
document.querySelector(".convCopyB").onclick = () => { const txt = document.querySelector(".convOutputB").innerText; if(txt) { navigator.clipboard.writeText(txt); showToast("کۆپی کرا!"); } };
document.querySelector(".convTTSA").onclick = () => { const txt = document.querySelector(".convOutputA").innerText; if(txt) { const utterance = new SpeechSynthesisUtterance(txt); utterance.lang = document.querySelector(".convLangB").value; speechSynthesis.cancel(); speechSynthesis.speak(utterance); } };
document.querySelector(".convTTSB").onclick = () => { const txt = document.querySelector(".convOutputB").innerText; if(txt) { const utterance = new SpeechSynthesisUtterance(txt); utterance.lang = document.querySelector(".convLangA").value; speechSynthesis.speak(utterance); } };

// Mics for conversation
document.querySelector(".convMicA").onclick = () => {
if (!convRecognitionA) convRecognitionA = initSpeechRecognition((val) => { document.querySelector(".convInputA").value = val; convTranslate('A'); });
if (convRecognitionA) convRecognitionA.start();
};
document.querySelector(".convMicB").onclick = () => {
if (!convRecognitionB) convRecognitionB = initSpeechRecognition((val) => { document.querySelector(".convInputB").value = val; convTranslate('B'); });
if (convRecognitionB) convRecognitionB.start();
};
}

// ---------- INITIALIZE EVENT LISTENERS ----------
document.addEventListener("DOMContentLoaded", () => {
// Dropdowns
buildDropdown("sourceMenu", "sourceBtn", sourceLang, (code) => { sourceLang = code; performTranslation(); });
buildDropdown("targetMenu", "targetBtn", targetLang, (code) => { targetLang = code; performTranslation(); });
updateDropdownUI();

// Input events
const inputArea = document.getElementById("inputText");
const charCounter = document.getElementById("charCounter");
const clearBtn = document.getElementById("clearBtn");
function updateInputUI() {
const len = inputArea.value.length;
charCounter.innerText = `${len}/5000`;
if (len > 4800) charCounter.classList.add("warning");
else charCounter.classList.remove("warning");
clearBtn.style.display = len > 0 ? "inline-block" : "none";
}
inputArea.addEventListener("input", () => { updateInputUI(); performTranslation(); });
clearBtn.onclick = () => { inputArea.value = ""; updateInputUI(); performTranslation(); };
updateInputUI();

// Copy, TTS, favorite
document.getElementById("copyOutputBtn").addEventListener("click", () => {
if (currentOutputText) {
navigator.clipboard.writeText(currentOutputText);
showToast("کۆپی کرا! / Copied!");
const icon = document.querySelector("#copyOutputBtn i");
icon.className = "fas fa-check";
setTimeout(() => icon.className = "far fa-copy", 800);
}
});
document.getElementById("ttsOutputBtn").addEventListener("click", () => {
if (currentOutputText) {
const utterance = new SpeechSynthesisUtterance(currentOutputText);
utterance.lang = targetLang === "ku" ? "ckb" : targetLang;
speechSynthesis.cancel();
speechSynthesis.speak(utterance);
}
});
document.getElementById("favoriteStarBtn").addEventListener("click", addFavorite);

// Mic for main input
let mainMicRecog = null;
document.getElementById("micBtn").onclick = () => {
if (!mainMicRecog) mainMicRecog = initSpeechRecognition((txt) => {
inputArea.value = txt;
updateInputUI();
performTranslation();
});
if (mainMicRecog) {
mainMicRecog.lang = sourceLang === "ku" ? "ckb" : sourceLang;
mainMicRecog.start();
document.getElementById("micBtn").classList.add("active");
mainMicRecog.onend = () => document.getElementById("micBtn").classList.remove("active");
}
};

// Swap button
document.getElementById("swapBtn").addEventListener("click", () => {
const btn = document.getElementById("swapBtn");
btn.classList.add("rotate");
setTimeout(() => btn.classList.remove("rotate"), 300);
let tempLang = sourceLang;
sourceLang = targetLang;
targetLang = tempLang;
updateDropdownUI();
const inputVal = document.getElementById("inputText").value;
const outputHtml = document.getElementById("outputText").innerHTML;
document.getElementById("inputText").value = (outputHtml !== "وەرگێڕان دەردەکەوێت..." && outputHtml !== "") ? outputHtml : "";
document.getElementById("outputText").innerHTML = inputVal;
currentInputText = document.getElementById("inputText").value;
currentOutputText = inputVal;
setDirByLang(document.getElementById("outputText"), targetLang);
performTranslation();
});

// Dark mode
const themeBtn = document.getElementById("themeToggleBtn");
if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
themeBtn.onclick = () => {
document.body.classList.toggle("dark");
localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
};

// Modal
const modal = document.getElementById("modalAbout");
document.getElementById("devModalBtn").onclick = () => modal.classList.add("show");
document.getElementById("closeModalBtn").onclick = () => modal.classList.remove("show");

// Conversation mode toggle
const convToggle = document.getElementById("convModeToggleBtn");
const mainUI = document.getElementById("mainTranslatorUI");
const convUI = document.getElementById("conversationUI");
convToggle.onclick = () => {
isConversationMode = !isConversationMode;
if (isConversationMode) {
mainUI.style.display = "none";
convUI.style.display = "flex";
populateConvSelects();
attachConvEvents();
convTranslate('A');
convTranslate('B');
} else {
mainUI.style.display = "block";
convUI.style.display = "none";
}
};
convUI.style.display = "none";

// Favorites render & clear button
renderFavorites();
document.getElementById("clearFavsBtn")?.addEventListener("click", () => {
favorites = [];
localStorage.setItem("trans_fav", "[]");
renderFavorites();
showToast("دڵخوازەکان پاککرانەوە");
});

performTranslation();
});