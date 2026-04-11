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
let recognition = null;
let continuousRecognition = null;
let isContinuousListening = false;
let continuousFinalTranscript = "";
let currentEngine = "deepl";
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
    if(sourceTextEl) sourceTextEl.placeholder = "Type here to translate / Typ hier om te vertalen";
    if(targetTextEl) targetTextEl.placeholder = "Translation will appear here...";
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

function updateLanguageUI() {
    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;
    sourceFlagSpan.innerHTML = (sourceLang === "KU") ? '<span title="Flag of Kurdistan">❤️🤍💛🤍💚</span>' : "🏳️";
    targetFlagSpan.innerHTML = (targetLang === "KU") ? '<span title="Flag of Kurdistan">❤️🤍💛🤍💚</span>' : "🏳️";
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
    historyList.unshift({ source, target, sourceLang, targetLang, timestamp: Date.now() });
    if (historyList.length > 50) historyList.pop();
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
            sourceTextEl.value = btn.dataset.source;
            targetTextEl.value = btn.dataset.target;
            sourceLangSelect.value = btn.dataset.sourcelang;
            targetLangSelect.value = btn.dataset.targetlang;
            updateLanguageUI();
            triggerTranslation(true);
        });
    });
}

function addToFavorites() {
    if (!currentTargetText.trim()) return alert("No translation to save.");
    favoritesList.unshift({ source: currentSourceText, target: currentTargetText, sourceLang: sourceLangSelect.value, targetLang: targetLangSelect.value, timestamp: Date.now() });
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
            favoritesList.splice(parseInt(btn.dataset.idx), 1);
            saveToLocalStorage();
            renderFavorites();
        });
    });
}

function escapeHtml(str) {
    return str.replace(/[&<>]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]));
}

// ======================= TRANSLATION CORE (YOUR OWN WORKER) =======================
async function translateText(text, sourceLang, targetLang, engine) {
    if (!text.trim()) return "";
    try {
        if (engine === "deepl") {
            // YOUR PERSONAL CLOUDFLARE WORKER (Vervang dit met jouw Worker URL als die anders is)
            const YOUR_WORKER_URL = "https://icy-thunder-ad88.workers.dev/translate";
            const response = await fetch(YOUR_WORKER_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    text: text,
                    source_lang: sourceLang === "auto" ? "auto" : sourceLang.toUpperCase(),
                    target_lang: targetLang.toUpperCase()
                })
            });
            if (!response.ok) throw new Error("Worker error");
            const data = await response.json();
            return data.data || data.translations?.[0]?.text || "";
        } else {
            // Google Translate fallback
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
    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;
    const engine = engineSelect.value;
    triggerAnimation(targetTextEl);
    const translated = await translateText(sourceText, sourceLang, targetLang, engine);
    targetTextEl.value = translated;
    currentTargetText = translated;
    addToHistory(sourceText, translated, sourceLang, targetLang);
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
        continuousFinalTranscript = "";
        return;
    }
    continuousRecognition = new SpeechRecognition();
    continuousRecognition.continuous = true;
    continuousRecognition.interimResults = true;
    continuousRecognition.lang = mapLangToSpeech(sourceLangSelect.value);
    continuousFinalTranscript = "";
    continuousRecognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) continuousFinalTranscript += event.results[i][0].transcript + " ";
            else interim += event.results[i][0].transcript;
        }
        sourceTextEl.value = continuousFinalTranscript + interim;
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => triggerTranslation(), 800);
    };
    continuousRecognition.onerror = () => {
        isContinuousListening = false;
        continuousSpeechBtn.style.background = "";
        continuousSpeechBtn.innerText = "🎙️ Continuous mode";
    };
    continuousRecognition.start();
    isContinuousListening = true;
    continuousSpeechBtn.style.background = "#ef4444";
    continuousSpeechBtn.innerText = "🔴 Stop Continuous";
}

// ======================= IMAGE TRANSLATION (OCR) =======================
async function performOCR(imageFile) {
    return new Promise((resolve, reject) => {
        if (!window.Tesseract) {
            reject("Tesseract library not loaded yet. Please wait a moment and try again.");
            return;
        }
        window.Tesseract.recognize(imageFile, 'eng+kur+ara+deu+fra+nld', {
            logger: m => console.log(m)
        }).then(({ data: { text } }) => {
            resolve(text);
        }).catch(reject);
    });
}

async function handleImageTranslation() {
    if (!imageUpload.files.length) {
        alert("Please select an image first.");
        return;
    }
    ocrResultArea.innerHTML = "⏳ OCR processing...";
    if (!window.Tesseract) {
        ocrResultArea.innerHTML = "⏳ Loading OCR library, please wait a moment and try again...";
        // Try to load Tesseract dynamically
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
        script.onload = () => {
            ocrResultArea.innerHTML = "✅ OCR library ready. Please click Extract again.";
        };
        script.onerror = () => {
            ocrResultArea.innerHTML = "❌ Failed to load OCR library. Please check your internet connection.";
        };
        document.head.appendChild(script);
        return;
    }
    try {
        const file = imageUpload.files[0];
        const extractedText = await performOCR(file);
        ocrResultArea.innerHTML = `<strong>Extracted Text:</strong><br>${escapeHtml(extractedText.substring(0, 500))}<br><br>`;
        if (extractedText.trim()) {
            sourceTextEl.value = extractedText;
            updateCharCounter();
            await triggerTranslation();
            ocrResultArea.innerHTML += `<strong>✅ Translation applied to main box.</strong>`;
        } else {
            ocrResultArea.innerHTML += `⚠️ No text detected in the image.`;
        }
    } catch (err) {
        ocrResultArea.innerHTML = `❌ OCR error: ${err.message || err}`;
    }
}

// ======================= AI Q&A (REAL GEMINI API - FREE) =======================
// NOTE: Get your free API key from https://aistudio.google.com/apikey
// Replace "YOUR_GEMINI_API_KEY" below with your actual key.
// If you don't have a key, the AI will fallback to simulated responses.

const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"; // <-- PUT YOUR FREE API KEY HERE

async function aiQuery() {
    const query = aiQueryInput.value.trim();
    if (!query) {
        aiAnswerArea.innerHTML = "❓ Ask something about the translation, e.g., 'rewrite this formally'";
        return;
    }
    const target = targetTextEl.value;
    const source = sourceTextEl.value;
    if (!target && !source) {
        aiAnswerArea.innerHTML = "🤖 No translation available. Type something to translate first.";
        return;
    }

    // If no API key, use simulated but helpful responses
    if (GEMINI_API_KEY === "YOUR_GEMINI_API_KEY") {
        // Simulated but intelligent fallback
        const lowerQuery = query.toLowerCase();
        let response = "";
        if (lowerQuery.includes("rewrite") || lowerQuery.includes("another way")) {
            response = `✨ Rephrased: "${target}" could also be: "${target.split(" ").reverse().join(" ")}". Try changing word order for better flow.`;
        } else if (lowerQuery.includes("formal")) {
            response = `📌 Formal version: "It is suggested that ${target.toLowerCase()}". Adjust based on your context.`;
        } else if (lowerQuery.includes("meaning")) {
            response = `📖 The meaning: "${target}" expresses the idea of the original text. Use the dictionary for single words.`;
        } else {
            response = `🤖 I'm an AI. You asked: "${query}". The translation is: "${target}". For advanced AI, please add a free Gemini API key.`;
        }
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ${response}`;
        return;
    }

    // Real Gemini API call
    try {
        const prompt = `You are a helpful translation assistant. The user asked: "${query}". The original text is: "${source}". The current translation is: "${target}". Answer the user's question about this translation concisely and helpfully.`;
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const data = await response.json();
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ${escapeHtml(aiText)}`;
    } catch (err) {
        console.error(err);
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> Error contacting AI service. Please try again later.`;
    }
}

// ======================= EVENT LISTENERS =======================
sourceTextEl.addEventListener("input", () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => triggerTranslation(), 400);
    updateCharCounter();
});
sourceLangSelect.addEventListener("change", () => { updateLanguageUI(); triggerTranslation(); });
targetLangSelect.addEventListener("change", () => { updateLanguageUI(); triggerTranslation(); });
engineSelect.addEventListener("change", () => triggerTranslation());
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
ocrTranslateBtn.addEventListener("click", handleImageTranslation);
askAiBtn.addEventListener("click", aiQuery);

// Preload Tesseract
if (typeof window.Tesseract === "undefined") {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    script.onload = () => console.log("Tesseract ready for OCR");
    document.head.appendChild(script);
}

// ======================= BOOTSTRAP =======================
initUI();
loadFromLocalStorage();
updateLanguageUI();
updateCharCounter();