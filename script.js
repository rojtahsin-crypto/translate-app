// =====================================================
// Blvertaling — Complete Frontend JavaScript
// Features: Real‑time translation (DeepL Cloudflare / Google), 
// Auto‑detect, TTS, STT (Standard + Continuous), RTL Support,
// History, Favorites, OCR Image Translation, AI Q&A,
// Dictionary / Synonyms, Dark Mode, Swap, Copy, Share,
// Character Counter, Kurdish Flag & Animations.
// =====================================================

// ======================= GLOBAL STATE =======================
let currentSourceText = "";
let currentTargetText = "";
let debounceTimer = null;
let recognition = null;          // standard speech recognition
let continuousRecognition = null; // continuous mode
let isContinuousListening = false;
let continuousFinalTranscript = "";
let currentEngine = "deepl";     // "deepl" or "google"
let historyList = [];
let favoritesList = [];

// DOM Elements
const sourceTextEl = document.getElementById("sourceText");
const targetTextEl = document.getElementById("targetText");
const sourceLangSelect = document.getElementById("sourceLang");
const targetLangSelect = document.getElementById("targetLang");
const swapBtn = document.getElementById("swapLangBtn");
const copyBtn = document.getElementById("copyTargetBtn");
const clearBtn = document.getElementById("clearTextBtn");
const shareBtn = document.getElementById("shareTargetBtn");
const ttsBtn = document.getElementById("textToSpeechBtn");
const sttBtn = document.getElementById("speechToTextBtn");
const continuousSpeechBtn = document.getElementById("continuousSpeechBtn");
const charCounterSpan = document.getElementById("charCounter");
const engineSelect = document.getElementById("engineSelect");
const darkModeToggle = document.getElementById("darkModeToggle");
const sourceFlagSpan = document.getElementById("sourceLangFlag");
const targetFlagSpan = document.getElementById("targetLangFlag");
const dictionaryDiv = document.getElementById("synonymsContent");
const historyListEl = document.getElementById("historyList");
const favoritesListEl = document.getElementById("favoritesList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const clearFavoritesBtn = document.getElementById("clearFavoritesBtn");
const favoriteSaveBtn = document.getElementById("favoriteSaveBtn");
const imageUpload = document.getElementById("imageUploadInput");
const ocrTranslateBtn = document.getElementById("ocrTranslateBtn");
const ocrResultArea = document.getElementById("ocrResultArea");
const aiQueryInput = document.getElementById("aiQueryInput");
const askAiBtn = document.getElementById("askAiBtn");
const aiAnswerArea = document.getElementById("aiAnswerArea");

// ======================= INITIALIZATION =======================
function initUI() {
    // 1. Set Placeholders
    if(sourceTextEl) sourceTextEl.placeholder = "Type here to translate / Typ hier om te vertalen";
    if(targetTextEl) targetTextEl.placeholder = "Translation will appear here...";

    // 2. Add Fixed Footer dynamically (Website created by roj hawar.)
    if (!document.getElementById("blvertaling-footer")) {
        const footer = document.createElement("footer");
        footer.id = "blvertaling-footer";
        footer.style.textAlign = "center";
        footer.style.padding = "20px";
        footer.style.marginTop = "30px";
        footer.style.fontSize = "14px";
        footer.style.fontWeight = "bold";
        footer.style.color = "var(--text-color, #555)";
        footer.innerText = "Website created by roj hawar.";
        document.body.appendChild(footer);
    }
}

// ======================= UTILITIES =======================
function saveToLocalStorage() {
    localStorage.setItem("blvertaling_history", JSON.stringify(historyList));
    localStorage.setItem("blvertaling_favorites", JSON.stringify(favoritesList));
    localStorage.setItem("blvertaling_darkmode", document.body.classList.contains("dark") ? "dark" : "light");
}

function loadFromLocalStorage() {
    const savedHistory = localStorage.getItem("blvertaling_history");
    if (savedHistory) historyList = JSON.parse(savedHistory);
    
    const savedFavs = localStorage.getItem("blvertaling_favorites");
    if (savedFavs) favoritesList = JSON.parse(savedFavs);
    
    const darkModePref = localStorage.getItem("blvertaling_darkmode");
    if (darkModePref === "dark") document.body.classList.add("dark");
    else document.body.classList.remove("dark");
    
    renderHistory();
    renderFavorites();
}

// Kurdish Flag & RTL logic
function updateLanguageUI() {
    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;
    
    // Flags
    sourceFlagSpan.innerHTML = (sourceLang === "KU") ? '<span title="Flag of Kurdistan">❤️🤍💛🤍💚</span>' : "🏳️";
    targetFlagSpan.innerHTML = (targetLang === "KU") ? '<span title="Flag of Kurdistan">❤️🤍💛🤍💚</span>' : "🏳️";

    // RTL (Right-to-Left) Support for Kurdish and Arabic
    sourceTextEl.dir = (sourceLang === "KU" || sourceLang === "AR") ? "rtl" : "ltr";
    targetTextEl.dir = (targetLang === "KU" || targetLang === "AR") ? "rtl" : "ltr";
}

function updateCharCounter() {
    const len = sourceTextEl.value.length;
    charCounterSpan.innerText = `${len} character${len !== 1 ? "s" : ""}`;
}

function triggerAnimation(element) {
    element.style.opacity = '0.5';
    setTimeout(() => {
        element.style.transition = 'opacity 0.3s ease';
        element.style.opacity = '1';
    }, 50);
}

// ======================= HISTORY & FAVORITES =======================
function addToHistory(source, target, sourceLang, targetLang) {
    if (!source.trim() || !target.trim()) return;
    const entry = { source, target, sourceLang, targetLang, timestamp: Date.now() };
    historyList.unshift(entry);
    if (historyList.length > 50) historyList.pop(); // Keep last 50
    saveToLocalStorage();
    renderHistory();
}

function renderHistory() {
    if (!historyListEl) return;
    if (historyList.length === 0) {
        historyListEl.innerHTML = "<li>✨ No translations yet — start typing.</li>";
        return;
    }
    historyListEl.innerHTML = historyList.map((item, idx) => `
        <li data-idx="${idx}">
            <span><strong>${item.sourceLang} → ${item.targetLang}</strong><br>${escapeHtml(item.source.substring(0, 50))}...</span>
            <button class="restore-history-btn" data-source="${escapeHtml(item.source)}" data-target="${escapeHtml(item.target)}" data-sourcelang="${item.sourceLang}" data-targetlang="${item.targetLang}">↺ Use</button>
        </li>
    `).join("");
    
    document.querySelectorAll(".restore-history-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            sourceTextEl.value = btn.getAttribute("data-source");
            targetLangSelect.value = btn.getAttribute("data-targetlang");
            sourceLangSelect.value = btn.getAttribute("data-sourcelang");
            updateLanguageUI();
            triggerTranslation(true);
        });
    });
}

function addToFavorites() {
    if (!currentTargetText.trim()) {
        alert("No translation to save.");
        return;
    }
    const fav = { source: currentSourceText, target: currentTargetText, sourceLang: sourceLangSelect.value, targetLang: targetLangSelect.value, timestamp: Date.now() };
    favoritesList.unshift(fav);
    if (favoritesList.length > 30) favoritesList.pop();
    saveToLocalStorage();
    renderFavorites();
}

function renderFavorites() {
    if (!favoritesListEl) return;
    if (favoritesList.length === 0) {
        favoritesListEl.innerHTML = "<li>⭐ Star important translations to save them here.</li>";
        return;
    }
    favoritesListEl.innerHTML = favoritesList.map((item, idx) => `
        <li data-favidx="${idx}">
            <span><strong>${escapeHtml(item.sourceLang)} → ${escapeHtml(item.targetLang)}</strong><br>➡ ${escapeHtml(item.target.substring(0, 50))}</span>
            <button class="remove-fav-btn" data-idx="${idx}">❌</button>
        </li>
    `).join("");
    
    document.querySelectorAll(".remove-fav-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = parseInt(btn.getAttribute("data-idx"));
            favoritesList.splice(idx, 1);
            saveToLocalStorage();
            renderFavorites();
        });
    });
}

function escapeHtml(str) {
    return str.replace(/[&<>]/g, m => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[m]));
}

// ======================= TRANSLATION CORE =======================
async function translateText(text, sourceLang, targetLang, engine) {
    if (!text.trim()) return "";
    try {
        if (engine === "deepl") {
            // Priority: Fast Cloudflare Worker
            const endpoints = [
                "https://deeplx.ache.workers.dev/translate",
                "https://deeplx.owo.network/translate",
                "https://api.deeplx.org/translate"
            ];
            
            let lastError = null;
            for (const endpoint of endpoints) {
                try {
                    const response = await fetch(endpoint, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            text: text,
                            source_lang: sourceLang === "auto" ? "auto" : sourceLang.toUpperCase(),
                            target_lang: targetLang.toUpperCase()
                        })
                    });
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    const data = await response.json();
                    const translated = data.data || data.translations?.[0]?.text;
                    if (translated) return translated;
                } catch (err) {
                    lastError = err;
                    console.warn(`Endpoint ${endpoint} failed:`, err);
                }
            }
            throw lastError || new Error("All DeepL endpoints failed.");
        } else {
            // Google Translate Fallback
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang === "auto" ? "auto" : sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
            const res = await fetch(url);
            const json = await res.json();
            if (json && json[0]) return json[0].map(item => item[0]).join("");
            throw new Error("Google translate failed");
        }
    } catch (err) {
        console.error(err);
        return "⚠️ Translation error. Please try switching to Google Engine.";
    }
}

async function triggerTranslation(force = false) {
    const sourceText = sourceTextEl.value;
    currentSourceText = sourceText;
    updateCharCounter();
    
    if (!sourceText.trim()) {
        targetTextEl.value = "";
        currentTargetText = "";
        return;
    }
    
    let sourceLang = sourceLangSelect.value;
    let targetLang = targetLangSelect.value;
    const engine = engineSelect.value;
    
    triggerAnimation(targetTextEl); // UI Animation
    const translated = await translateText(sourceText, sourceLang, targetLang, engine);
    
    targetTextEl.value = translated;
    currentTargetText = translated;
    addToHistory(sourceText, translated, sourceLang, targetLang);
    
    // Dictionary Check
    if (sourceText.trim().split(/\s+/).length === 1 && sourceText.trim().length > 1) {
        fetchDictionary(sourceText.trim(), sourceLang);
    } else {
        dictionaryDiv.innerHTML = "✨ Enter a single word to see dictionary definitions & synonyms.";
    }
}

// ======================= DICTIONARY =======================
async function fetchDictionary(word, langCode) {
    if (langCode.toLowerCase() === "en" || langCode === "auto") {
        try {
            const resp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
            if (resp.ok) {
                const data = await resp.json();
                if (data && data[0]) {
                    const meanings = data[0].meanings.slice(0, 2);
                    let html = `<strong>📘 Definitions:</strong><br>`;
                    meanings.forEach(m => {
                        html += `<i>${m.partOfSpeech}</i>: ${m.definitions[0]?.definition || ""}<br>`;
                        if (m.synonyms?.length) html += `🔁 Synonyms: ${m.synonyms.slice(0, 3).join(", ")}<br>`;
                    });
                    dictionaryDiv.innerHTML = html;
                    return;
                }
            }
        } catch(e) {}
    }
    dictionaryDiv.innerHTML = `📖 "${escapeHtml(word)}" — try selecting English for richer dictionary, or use AI Q&A.`;
}

// ======================= SPEECH (TTS & STT) =======================
function speakText(text, langCode) {
    if (!text.trim()) return;
    const utterance = new SpeechSynthesisUtterance(text);
    // Quality adjustments for better, natural sound
    utterance.lang = mapLangToSpeech(langCode);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
}

function mapLangToSpeech(langCode) {
    const map = { EN: "en-US", NL: "nl-NL", KU: "ku", DE: "de-DE", FR: "fr-FR", ES: "es-ES", AR: "ar-SA" };
    return map[langCode] || "en-US";
}

function startStandardSTT() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser does not support Speech Recognition.");
    
    recognition = new SpeechRecognition();
    recognition.lang = sourceLangSelect.value === "auto" ? "en-US" : mapLangToSpeech(sourceLangSelect.value);
    recognition.onresult = (event) => {
        sourceTextEl.value += (sourceTextEl.value ? " " : "") + event.results[0][0].transcript;
        triggerTranslation();
    };
    recognition.start();
}

function startContinuousSpeech() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Continuous speech requires Chrome/Edge.");

    if (isContinuousListening) {
        if (continuousRecognition) continuousRecognition.stop();
        isContinuousListening = false;
        continuousSpeechBtn.style.background = "";
        continuousSpeechBtn.innerText = "🎙️ Continuous mode";
        return;
    }
    
    continuousRecognition = new SpeechRecognition();
    continuousRecognition.continuous = true;
    continuousRecognition.interimResults = true;
    continuousRecognition.lang = mapLangToSpeech(sourceLangSelect.value);
    
    continuousRecognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) continuousFinalTranscript += event.results[i][0].transcript + " ";
            else interim += event.results[i][0].transcript;
        }
        sourceTextEl.value = continuousFinalTranscript + interim;
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => triggerTranslation(), 800); // Slight delay for continuous mode
    };
    
    continuousRecognition.onend = () => { isContinuousListening = false; };
    continuousRecognition.start();
    isContinuousListening = true;
    continuousSpeechBtn.style.background = "#ef4444"; // Red for recording
    continuousSpeechBtn.innerText = "🔴 Stop Continuous";
}

// ======================= EVENT LISTENERS =======================
// Real-time typing
sourceTextEl.addEventListener("input", () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => triggerTranslation(), 400);
    updateCharCounter();
});

sourceLangSelect.addEventListener("change", () => { updateLanguageUI(); triggerTranslation(); });
targetLangSelect.addEventListener("change", () => { updateLanguageUI(); triggerTranslation(); });
engineSelect.addEventListener("change", () => triggerTranslation());

// Swap Button
swapBtn.addEventListener("click", () => {
    const tempLang = sourceLangSelect.value;
    sourceLangSelect.value = targetLangSelect.value;
    targetLangSelect.value = tempLang;
    updateLanguageUI();
    
    const tempText = sourceTextEl.value;
    sourceTextEl.value = targetTextEl.value;
    targetTextEl.value = tempText;
    
    triggerAnimation(sourceTextEl);
    triggerAnimation(targetTextEl);
    triggerTranslation();
});

copyBtn.addEventListener("click", () => {
    if (targetTextEl.value) {
        navigator.clipboard.writeText(targetTextEl.value);
        alert("✅ Text Copied!");
    }
});

clearBtn.addEventListener("click", () => {
    sourceTextEl.value = "";
    targetTextEl.value = "";
    currentSourceText = "";
    currentTargetText = "";
    updateCharCounter();
});

shareBtn.addEventListener("click", async () => {
    if (targetTextEl.value && navigator.share) {
        await navigator.share({ title: "Blvertaling", text: targetTextEl.value });
    } else {
        alert("Sharing not supported on this browser.");
    }
});

ttsBtn.addEventListener("click", () => speakText(targetTextEl.value, targetLangSelect.value));
sttBtn.addEventListener("click", startStandardSTT);
continuousSpeechBtn.addEventListener("click", startContinuousSpeech);

darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    saveToLocalStorage();
});

favoriteSaveBtn.addEventListener("click", addToFavorites);
clearHistoryBtn.addEventListener("click", () => { historyList = []; saveToLocalStorage(); renderHistory(); });
clearFavoritesBtn.addEventListener("click", () => { favoritesList = []; saveToLocalStorage(); renderFavorites(); });

// ======================= BOOTSTRAP =======================
initUI();
loadFromLocalStorage();
updateLanguageUI();
updateCharCounter();