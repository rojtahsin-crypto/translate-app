// =====================================================
// Blvertaling — Complete Frontend JavaScript
// Features: Real‑time translation (DeepL / Google), 
// Auto‑detect, TTS, STT (Standard + Continuous),
// History, Favorites, OCR Image Translation, AI Q&A,
// Dictionary / Synonyms, Dark Mode, Swap, Copy, Share,
// Character Counter, Kurdish Flag & RTL support.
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

// Kurdish Flag logic (replace generic flag with colored sequence)
function updateLanguageFlags() {
    const sourceLang = sourceLangSelect.options[sourceLangSelect.selectedIndex]?.value;
    const targetLang = targetLangSelect.options[targetLangSelect.selectedIndex]?.value;
    if (sourceLang === "KU") {
        sourceFlagSpan.innerHTML = '<span class="kurdish-flag" title="Flag of Kurdistan"></span> ❤️🤍💛🤍💚';
    } else {
        sourceFlagSpan.innerHTML = "🏳️";
    }
    if (targetLang === "KU") {
        targetFlagSpan.innerHTML = '<span class="kurdish-flag" title="Flag of Kurdistan"></span> ❤️🤍💛🤍💚';
    } else {
        targetFlagSpan.innerHTML = "🏳️";
    }
}

// Character counter
function updateCharCounter() {
    const len = sourceTextEl.value.length;
    charCounterSpan.innerText = `${len} character${len !== 1 ? "s" : ""}`;
}

// Add to history (keep last 50)
function addToHistory(source, target, sourceLang, targetLang) {
    if (!source.trim() || !target.trim()) return;
    const entry = {
        source, target, sourceLang, targetLang,
        timestamp: Date.now()
    };
    historyList.unshift(entry);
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
            <span><strong>${item.sourceLang} → ${item.targetLang}</strong><br>${escapeHtml(item.source.substring(0, 50))}...<br>${escapeHtml(item.target.substring(0, 50))}</span>
            <button class="restore-history-btn" data-source="${escapeHtml(item.source)}" data-target="${escapeHtml(item.target)}" data-sourcelang="${item.sourceLang}" data-targetlang="${item.targetLang}">↺ Use</button>
        </li>
    `).join("");
    document.querySelectorAll(".restore-history-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const source = btn.getAttribute("data-source");
            const target = btn.getAttribute("data-target");
            const sLang = btn.getAttribute("data-sourcelang");
            const tLang = btn.getAttribute("data-targetlang");
            sourceTextEl.value = source;
            targetTextEl.value = target;
            if (sLang && sourceLangSelect.querySelector(`option[value="${sLang}"]`)) sourceLangSelect.value = sLang;
            if (tLang && targetLangSelect.querySelector(`option[value="${tLang}"]`)) targetLangSelect.value = tLang;
            updateLanguageFlags();
            currentSourceText = source;
            currentTargetText = target;
            triggerTranslation(true);
        });
    });
}

function renderFavorites() {
    if (!favoritesListEl) return;
    if (favoritesList.length === 0) {
        favoritesListEl.innerHTML = "<li>⭐ Star important translations using the star button.</li>";
        return;
    }
    favoritesListEl.innerHTML = favoritesList.map((item, idx) => `
        <li data-favidx="${idx}">
            <span><strong>${escapeHtml(item.sourceLang)} → ${escapeHtml(item.targetLang)}</strong><br>${escapeHtml(item.source.substring(0, 50))}<br>➡ ${escapeHtml(item.target.substring(0, 50))}</span>
            <button class="remove-fav-btn" data-idx="${idx}">❌</button>
        </li>
    `).join("");
    document.querySelectorAll(".remove-fav-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(btn.getAttribute("data-idx"));
            favoritesList.splice(idx, 1);
            saveToLocalStorage();
            renderFavorites();
        });
    });
}

function addToFavorites() {
    if (!currentSourceText.trim() || !currentTargetText.trim()) {
        alert("No translation to save.");
        return;
    }
    const fav = {
        source: currentSourceText,
        target: currentTargetText,
        sourceLang: sourceLangSelect.value,
        targetLang: targetLangSelect.value,
        timestamp: Date.now()
    };
    favoritesList.unshift(fav);
    if (favoritesList.length > 30) favoritesList.pop();
    saveToLocalStorage();
    renderFavorites();
}

function escapeHtml(str) {
    return str.replace(/[&<>]/g, function(m) {
        if (m === "&") return "&amp;";
        if (m === "<") return "&lt;";
        if (m === ">") return "&gt;";
        return m;
    });
}

// ======================= TRANSLATION CORE (DeepL / Google) =======================
async function translateText(text, sourceLang, targetLang, engine) {
    if (!text.trim()) return "";
    try {
        if (engine === "deepl") {
            // Lijst van werkende DeepLX endpoints (fallback)
            const endpoints = [
                "https://deeplx.owo.network/translate",
                "https://deeplx.missuo.ru/translate",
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
                    else throw new Error("Geen vertaling in response");
                } catch (err) {
                    lastError = err;
                    console.warn(`Endpoint ${endpoint} failed:`, err);
                }
            }
            throw lastError || new Error("Alle DeepL endpoints faalden");
        } else {
            // Google Translate (blijft hetzelfde)
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang === "auto" ? "auto" : sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
            const res = await fetch(url);
            const json = await res.json();
            if (json && json[0]) {
                return json[0].map(item => item[0]).join("");
            }
            throw new Error("Google translate failed");
        }
    } catch (err) {
        console.error(err);
        return "[Translation error - probeer Google Translate]";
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
    currentEngine = engine;

    const translated = await translateText(sourceText, sourceLang, targetLang, engine);
    targetTextEl.value = translated;
    currentTargetText = translated;
    addToHistory(sourceText, translated, sourceLang, targetLang);
    // Dictionary check for single word
    if (sourceText.trim().split(/\s+/).length === 1 && sourceText.trim().length > 1) {
        fetchDictionary(sourceText.trim(), sourceLang);
    } else {
        dictionaryDiv.innerHTML = "✨ Enter a single word to see dictionary definitions & synonyms.";
    }
}

async function fetchDictionary(word, langCode) {
    if (langCode === "EN" || langCode === "en") {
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
    dictionaryDiv.innerHTML = `📖 "${escapeHtml(word)}" — try selecting English for richer dictionary, or use AI Q&A for deeper explanation.`;
}

// ======================= SPEECH (TTS & STT) =======================
function speakText(text, langCode) {
    if (!text.trim()) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode.toLowerCase();
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
}

function mapLangToSpeech(langCode) {
    const map = { EN: "en-US", NL: "nl-NL", KU: "ku", DE: "de-DE", FR: "fr-FR", ES: "es-ES", IT: "it-IT", PT: "pt-PT", RU: "ru-RU", ZH: "zh-CN", JA: "ja-JP", AR: "ar-EG", TR: "tr-TR" };
    return map[langCode] || "en-US";
}

function startStandardSTT() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert("Your browser does not support Speech Recognition.");
        return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.lang = sourceLangSelect.value === "auto" ? "en-US" : mapLangToSpeech(sourceLangSelect.value);
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        sourceTextEl.value += (sourceTextEl.value ? " " : "") + transcript;
        updateCharCounter();
        triggerTranslation();
    };
    recognition.start();
}

function startContinuousSpeech() {
    if (isContinuousListening) {
        if (continuousRecognition) continuousRecognition.stop();
        isContinuousListening = false;
        continuousSpeechBtn.style.background = "";
        continuousSpeechBtn.innerText = "🎙️ Continuous mode";
        if (continuousFinalTranscript) {
            sourceTextEl.value = continuousFinalTranscript;
            updateCharCounter();
            triggerTranslation();
        }
        continuousFinalTranscript = "";
        return;
    }
    if (!('webkitSpeechRecognition' in window)) {
        alert("Continuous speech requires Chrome/Edge.");
        return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    continuousRecognition = new SpeechRecognition();
    continuousRecognition.continuous = true;
    continuousRecognition.interimResults = true;
    continuousRecognition.lang = mapLangToSpeech(sourceLangSelect.value);
    continuousFinalTranscript = "";
    continuousRecognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                continuousFinalTranscript += event.results[i][0].transcript + " ";
            } else {
                interim += event.results[i][0].transcript;
            }
        }
        sourceTextEl.value = continuousFinalTranscript + interim;
        updateCharCounter();
        triggerTranslation();
    };
    continuousRecognition.onerror = () => {
        isContinuousListening = false;
        continuousSpeechBtn.style.background = "";
        continuousSpeechBtn.innerText = "🎙️ Continuous mode";
    };
    continuousRecognition.start();
    isContinuousListening = true;
    continuousSpeechBtn.style.background = "#8b5cf6";
    continuousSpeechBtn.innerText = "🔴 Stop Continuous";
}

// ======================= IMAGE TRANSLATION (OCR with Tesseract) =======================
async function performOCR(imageFile) {
    return new Promise((resolve, reject) => {
        if (!window.Tesseract) {
            reject("Tesseract is niet geladen. Kan geen OCR uitvoeren.");
            return;
        }
        window.Tesseract.recognize(imageFile, 'eng+kur+ara+nld+deu+fra', {
            logger: m => console.log(m)
        }).then(({ data: { text } }) => {
            if (!text || text.trim().length === 0) reject("Geen tekst gevonden in afbeelding");
            else resolve(text);
        }).catch(reject);
    });
}

async function handleImageTranslation() {
    if (!imageUpload.files.length) {
        alert("Please select an image first.");
        return;
    }
    ocrResultArea.innerHTML = "⏳ OCR processing...";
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
            ocrResultArea.innerHTML += `⚠️ No text detected.`;
        }
    } catch (err) {
        ocrResultArea.innerHTML = `❌ OCR error: ${err.message || err}`;
    }
}

// ======================= AI Q&A =======================
async function aiQuery() {
    const query = aiQueryInput.value.trim();
    if (!query) {
        aiAnswerArea.innerHTML = "❓ Stel een vraag over de vertaling, bijv. 'herschrijf dit formeel'";
        return;
    }
    const target = targetTextEl.value;
    const source = sourceTextEl.value;
    if (!target && !source) {
        aiAnswerArea.innerHTML = "🤖 Geen vertaling beschikbaar. Typ eerst iets om te vertalen.";
        return;
    }

    const context = `Brontekst: "${source}"\nVertaling: "${target}"\nVraag: ${query}`;
    aiAnswerArea.innerHTML = "⏳ AI denkt na...";

    try {
        const response = await fetch("https://api.devtoolbox.com/ai/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt: `Je bent een behulpzame assistent. Beantwoord de vraag over de vertaling.\n${context}\nAntwoord in dezelfde taal als de vraag.`
            })
        });
        if (!response.ok) throw new Error("AI API niet beschikbaar");
        const data = await response.json();
        const answer = data.response || data.answer || data.text || "Geen antwoord ontvangen.";
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ${escapeHtml(answer)}`;
    } catch (err) {
        console.error(err);
        aiAnswerArea.innerHTML = "⚠️ AI tijdelijk niet bereikbaar. Probeer later opnieuw of gebruik Google Translate engine.";
    }
}

// ======================= EVENT LISTENERS =======================
sourceTextEl.addEventListener("input", () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => triggerTranslation(), 400);
    updateCharCounter();
});
sourceLangSelect.addEventListener("change", () => { updateLanguageFlags(); triggerTranslation(); });
targetLangSelect.addEventListener("change", () => { updateLanguageFlags(); triggerTranslation(); });
engineSelect.addEventListener("change", () => triggerTranslation());
swapBtn.addEventListener("click", () => {
    const tempLang = sourceLangSelect.value;
    sourceLangSelect.value = targetLangSelect.value;
    targetLangSelect.value = tempLang;
    updateLanguageFlags();
    triggerTranslation();
});
copyBtn.addEventListener("click", () => {
    if (targetTextEl.value) {
        navigator.clipboard.writeText(targetTextEl.value);
        alert("Copied!");
    }
});
clearBtn.addEventListener("click", () => {
    sourceTextEl.value = "";
    targetTextEl.value = "";
    currentSourceText = "";
    currentTargetText = "";
    updateCharCounter();
    triggerTranslation();
});
shareBtn.addEventListener("click", async () => {
    if (targetTextEl.value && navigator.share) {
        await navigator.share({ title: "Blvertaling", text: targetTextEl.value });
    } else if (targetTextEl.value) {
        navigator.clipboard.writeText(targetTextEl.value);
        alert("Shared (copied to clipboard)");
    }
});
ttsBtn.addEventListener("click", () => {
    speakText(targetTextEl.value, targetLangSelect.value);
});
sttBtn.addEventListener("click", startStandardSTT);
continuousSpeechBtn.addEventListener("click", startContinuousSpeech);
darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    saveToLocalStorage();
});
favoriteSaveBtn.addEventListener("click", addToFavorites);
clearHistoryBtn.addEventListener("click", () => {
    historyList = [];
    saveToLocalStorage();
    renderHistory();
});
clearFavoritesBtn.addEventListener("click", () => {
    favoritesList = [];
    saveToLocalStorage();
    renderFavorites();
});
ocrTranslateBtn.addEventListener("click", handleImageTranslation);
askAiBtn.addEventListener("click", aiQuery);

// Tesseract.js laden (zonder foutieve integrity)
if (typeof window.Tesseract === "undefined") {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    script.crossOrigin = "anonymous";
    script.onload = () => {
        console.log("✅ Tesseract.js geladen");
        if (ocrResultArea) ocrResultArea.innerHTML += "<br>✅ OCR is gereed.";
    };
    script.onerror = () => {
        console.error("❌ Tesseract.js laad mislukt");
        if (ocrResultArea) ocrResultArea.innerHTML = "⚠️ OCR niet geladen. Controleer je internetverbinding en herlaad de pagina.";
    };
    document.head.appendChild(script);
} else {
    console.log("Tesseract.js was al geladen");
}

// Initialization
loadFromLocalStorage();
updateLanguageFlags();
updateCharCounter();
triggerTranslation();