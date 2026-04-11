// =====================================================
// Blvertaling — Complete Frontend JavaScript
// Features: Real‑time translation (DeepL Cloudflare / Google), 
// Auto‑detect, TTS, STT (Standard + Continuous), RTL Support,
// History, Favorites, OCR Image Translation, AI Q&A,
// Dictionary / Synonyms, Dark Mode, Swap, Copy, Share, Download,
// Character Counter, Kurdish Flag & Animations.
// =====================================================

// ======================= CONFIGURATION =======================
const CONFIG = {
    GEMINI_API_KEY: "YOUR_GEMINI_API_KEY", // Note: Best practice is to move this to a backend eventually
    DEEPL_WORKER_URL: "https://deeplx.ache.workers.dev/translate",
    TESSERACT_CDN: "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"
};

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
let isTesseractReady = false;

// DOM Elements
const sourceTextEl = document.getElementById("sourceText");
const targetTextEl = document.getElementById("targetText");
const sourceLangSelect = document.getElementById("sourceLang");
const targetLangSelect = document.getElementById("targetLang");
const swapBtn = document.getElementById("swapLangBtn");
const copyBtn = document.getElementById("copyTargetBtn");
const clearBtn = document.getElementById("clearTextBtn");
const shareBtn = document.getElementById("shareTargetBtn");
const downloadBtn = document.getElementById("downloadBtn"); // NÛ ZÊDEKIRÎ: Download translation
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
    if (sourceTextEl) sourceTextEl.placeholder = "Type here to translate / Typ hier om te vertalen";
    if (targetTextEl) targetTextEl.placeholder = "Translation will appear here...";
}

// ======================= UTILITIES =======================
function saveToLocalStorage() {
    try {
        localStorage.setItem("blvertaling_history", JSON.stringify(historyList));
        localStorage.setItem("blvertaling_favorites", JSON.stringify(favoritesList));
        localStorage.setItem("blvertaling_darkmode", document.body.classList.contains("dark") ? "dark" : "light");
    } catch (e) {
        console.warn("LocalStorage error (Quota exceeded?):", e);
    }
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
    if (!sourceLangSelect || !targetLangSelect) return;
    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;
    
    if (sourceFlagSpan) sourceFlagSpan.innerHTML = (sourceLang === "KU") ? '<span title="Flag of Kurdistan">❤️🤍💛🤍💚</span>' : "🏳️";
    if (targetFlagSpan) targetFlagSpan.innerHTML = (targetLang === "KU") ? '<span title="Flag of Kurdistan">❤️🤍💛🤍💚</span>' : "🏳️";
    
    if (sourceTextEl) sourceTextEl.dir = (sourceLang === "KU" || sourceLang === "AR" || sourceLang === "FA") ? "rtl" : "ltr";
    if (targetTextEl) targetTextEl.dir = (targetLang === "KU" || targetLang === "AR" || targetLang === "FA") ? "rtl" : "ltr";
}

function updateCharCounter() {
    if (!sourceTextEl || !charCounterSpan) return;
    const len = sourceTextEl.value.length;
    charCounterSpan.innerText = `${len} character${len !== 1 ? "s" : ""}`;
}

function triggerAnimation(element) {
    if (!element) return;
    element.style.opacity = '0.5';
    setTimeout(() => {
        element.style.transition = 'opacity 0.3s ease';
        element.style.opacity = '1';
    }, 50);
}

function escapeHtml(str) {
    if (!str) return "";
    return str.toString().replace(/[&<>]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]));
}

// ======================= HISTORY & FAVORITES =======================
function addToHistory(source, target, sourceLang, targetLang) {
    if (!source.trim() || !target.trim()) return;
    // Çewtiya dubarebûnê asteng dike (Prevent exact duplicates at the top)
    if (historyList.length > 0 && historyList[0].source === source && historyList[0].target === target) return;
    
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
            if(sourceTextEl) sourceTextEl.value = btn.dataset.source;
            if(targetTextEl) targetTextEl.value = btn.dataset.target;
            if(sourceLangSelect) sourceLangSelect.value = btn.dataset.sourcelang;
            if(targetLangSelect) targetLangSelect.value = btn.dataset.targetlang;
            updateLanguageUI();
            triggerTranslation(true);
        });
    });
}

function addToFavorites() {
    if (!currentTargetText || !currentTargetText.trim()) return alert("No translation to save.");
    favoritesList.unshift({ 
        source: currentSourceText, 
        target: currentTargetText, 
        sourceLang: sourceLangSelect ? sourceLangSelect.value : "auto", 
        targetLang: targetLangSelect ? targetLangSelect.value : "en", 
        timestamp: Date.now() 
    });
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

// ======================= TRANSLATION CORE =======================
async function translateText(text, sourceLang, targetLang, engine) {
    if (!text.trim()) return "";
    try {
        if (engine === "deepl") {
            const response = await fetch(CONFIG.DEEPL_WORKER_URL, {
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
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang === "auto" ? "auto" : sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
            const res = await fetch(url);
            const json = await res.json();
            if (json && json[0]) return json[0].map(item => item[0]).join("");
            throw new Error("Google translate failed or returned invalid format");
        }
    } catch (err) {
        console.error("Translation Error:", err);
        return "⚠️ Translation error. Please check your connection or switch the translation engine.";
    }
}

async function triggerTranslation(force = false) {
    if (!sourceTextEl || !targetTextEl) return;
    
    const sourceText = sourceTextEl.value;
    currentSourceText = sourceText;
    updateCharCounter();
    
    if (!sourceText.trim()) {
        targetTextEl.value = "";
        currentTargetText = "";
        if (dictionaryDiv) dictionaryDiv.innerHTML = "";
        return;
    }
    
    const sourceLang = sourceLangSelect ? sourceLangSelect.value : "auto";
    const targetLang = targetLangSelect ? targetLangSelect.value : "en";
    const engine = engineSelect ? engineSelect.value : "deepl";
    
    triggerAnimation(targetTextEl);
    const translated = await translateText(sourceText, sourceLang, targetLang, engine);
    
    targetTextEl.value = translated;
    currentTargetText = translated;
    addToHistory(sourceText, translated, sourceLang, targetLang);
    
    // Fetch Dictionary for single words
    if (dictionaryDiv) {
        if (sourceText.trim().split(/\s+/).length === 1 && sourceText.trim().length > 1) {
            fetchDictionary(sourceText.trim(), sourceLang);
        } else {
            dictionaryDiv.innerHTML = "✨ Enter a single word to see dictionary definitions & synonyms.";
        }
    }
}

// ======================= DICTIONARY =======================
async function fetchDictionary(word, langCode) {
    if (!dictionaryDiv) return;
    if (langCode.toLowerCase() === "en" || langCode === "auto") {
        try {
            const resp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
            if (resp.ok) {
                const data = await resp.json();
                if (data && data[0] && data[0].meanings) {
                    const meanings = data[0].meanings.slice(0, 2);
                    let html = `<strong>📘 Definitions:</strong><br>`;
                    meanings.forEach(m => {
                        const def = m.definitions[0]?.definition || "No definition found.";
                        html += `<i>${m.partOfSpeech}</i>: ${def}<br>`;
                        if (m.synonyms?.length) html += `🔁 Synonyms: ${m.synonyms.slice(0, 3).join(", ")}<br>`;
                    });
                    dictionaryDiv.innerHTML = html;
                    return;
                }
            }
        } catch(e) {
            console.error("Dictionary API error:", e);
        }
    }
    dictionaryDiv.innerHTML = `📖 "${escapeHtml(word)}" — try selecting English for richer dictionary, or use AI Q&A.`;
}

// ======================= SPEECH (TTS & STT) =======================
function mapLangToSpeech(langCode) {
    const map = { EN: "en-US", NL: "nl-NL", KU: "ku", DE: "de-DE", FR: "fr-FR", ES: "es-ES", AR: "ar-SA" };
    return map[langCode.toUpperCase()] || "en-US";
}

function speakText(text, langCode) {
    if (!text.trim() || !window.speechSynthesis) return;
    try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = mapLangToSpeech(langCode);
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
    } catch (e) {
        console.error("TTS Error:", e);
        alert("Text to speech is not supported for this language on your current browser.");
    }
}

function startStandardSTT() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser does not support Speech Recognition. Try Chrome or Edge.");
    
    try {
        recognition = new SpeechRecognition();
        recognition.lang = sourceLangSelect.value === "auto" ? "en-US" : mapLangToSpeech(sourceLangSelect.value);
        recognition.onresult = (event) => {
            if (event.results && event.results[0] && event.results[0][0]) {
                sourceTextEl.value += (sourceTextEl.value ? " " : "") + event.results[0][0].transcript;
                triggerTranslation();
            }
        };
        recognition.start();
    } catch (e) {
        console.error("STT Start Error:", e);
    }
}

function startContinuousSpeech() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Continuous speech requires Chrome/Edge.");
    
    if (isContinuousListening) {
        if (continuousRecognition) continuousRecognition.stop();
        isContinuousListening = false;
        if (continuousSpeechBtn) {
            continuousSpeechBtn.style.background = "";
            continuousSpeechBtn.innerText = "🎙️ Continuous mode";
        }
        continuousFinalTranscript = "";
        return;
    }
    
    try {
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
            if (sourceTextEl) {
                sourceTextEl.value = continuousFinalTranscript + interim;
                if (debounceTimer) clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => triggerTranslation(), 800);
            }
        };
        
        continuousRecognition.onerror = (e) => {
            console.error("Continuous STT Error:", e);
            isContinuousListening = false;
            if (continuousSpeechBtn) {
                continuousSpeechBtn.style.background = "";
                continuousSpeechBtn.innerText = "🎙️ Continuous mode";
            }
        };
        
        continuousRecognition.start();
        isContinuousListening = true;
        if (continuousSpeechBtn) {
            continuousSpeechBtn.style.background = "#ef4444"; // Sor
            continuousSpeechBtn.innerText = "🔴 Stop Continuous";
        }
    } catch (e) {
        console.error("Continuous Speech Init Error:", e);
    }
}

// ======================= IMAGE TRANSLATION (OCR) =======================
async function performOCR(imageFile) {
    return new Promise((resolve, reject) => {
        if (!window.Tesseract) {
            reject("Tesseract library not loaded yet. Please wait a moment and try again.");
            return;
        }
        window.Tesseract.recognize(imageFile, 'eng+kur+ara+deu+fra+nld', {
            logger: m => {
                if (ocrResultArea && m.status === 'recognizing text') {
                    ocrResultArea.innerHTML = `⏳ OCR processing... ${Math.round(m.progress * 100)}%`;
                }
            }
        }).then(({ data: { text } }) => {
            resolve(text);
        }).catch(reject);
    });
}

async function handleImageTranslation() {
    if (!imageUpload || !imageUpload.files.length) {
        alert("Please select an image first.");
        return;
    }
    
    if (ocrResultArea) ocrResultArea.innerHTML = "⏳ OCR processing...";
    
    if (!window.Tesseract) {
        if (ocrResultArea) ocrResultArea.innerHTML = "⏳ OCR library is still loading. Please try again in a few seconds.";
        return;
    }
    
    try {
        const file = imageUpload.files[0];
        const extractedText = await performOCR(file);
        
        if (ocrResultArea) {
            ocrResultArea.innerHTML = `<strong>Extracted Text:</strong><br>${escapeHtml(extractedText.substring(0, 500))}${extractedText.length > 500 ? "..." : ""}<br><br>`;
        }
        
        if (extractedText.trim()) {
            if (sourceTextEl) sourceTextEl.value = extractedText;
            updateCharCounter();
            await triggerTranslation();
            if (ocrResultArea) ocrResultArea.innerHTML += `<strong>✅ Translation applied to main box.</strong>`;
        } else {
            if (ocrResultArea) ocrResultArea.innerHTML += `⚠️ No text detected in the image.`;
        }
    } catch (err) {
        if (ocrResultArea) ocrResultArea.innerHTML = `❌ OCR error: ${err.message || err}`;
    }
}

// ======================= AI Q&A =======================
async function aiQuery() {
    if (!aiQueryInput || !aiAnswerArea) return;
    
    const query = aiQueryInput.value.trim();
    if (!query) {
        aiAnswerArea.innerHTML = "❓ Ask something about the translation, e.g., 'rewrite this formally'";
        return;
    }
    
    const target = targetTextEl ? targetTextEl.value : "";
    const source = sourceTextEl ? sourceTextEl.value : "";
    if (!target && !source) {
        aiAnswerArea.innerHTML = "🤖 No translation available. Type something to translate first.";
        return;
    }

    aiAnswerArea.innerHTML = "⏳ AI is thinking...";

    if (CONFIG.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY") {
        const lowerQuery = query.toLowerCase();
        let response = "";
        if (lowerQuery.includes("rewrite") || lowerQuery.includes("another way")) {
            response = `✨ Rephrased: "${target}" could also be interpreted differently based on context.`;
        } else if (lowerQuery.includes("formal")) {
            response = `📌 Formal version: Please adjust "${target}" to sound more polite based on your audience.`;
        } else if (lowerQuery.includes("meaning")) {
            response = `📖 The meaning conveys the idea of the original text. Use the dictionary for single words.`;
        } else {
            response = `🤖 I'm an AI. You asked: "${query}". The translation is: "${target}". For advanced real AI, please configure a valid Gemini API key.`;
        }
        setTimeout(() => {
            if(aiAnswerArea) aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ${response}`;
        }, 600); // Artificial delay to simulate processing
        return;
    }

    try {
        const prompt = `You are a helpful translation assistant. The user asked: "${query}". The original text is: "${source}". The current translation is: "${target}". Answer the user's question about this translation concisely and helpfully.`;
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${CONFIG.GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        
        if (!response.ok) throw new Error("API Limit or Invalid Key");
        const data = await response.json();
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ${escapeHtml(aiText)}`;
    } catch (err) {
        console.error("Gemini API Error:", err);
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ❌ Error contacting AI service. Please check your API key or try again later.`;
    }
}

// ======================= EVENT LISTENERS =======================
if (sourceTextEl) {
    sourceTextEl.addEventListener("input", () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => triggerTranslation(), 400);
        updateCharCounter();
    });
}

if (sourceLangSelect) sourceLangSelect.addEventListener("change", () => { updateLanguageUI(); triggerTranslation(); });
if (targetLangSelect) targetLangSelect.addEventListener("change", () => { updateLanguageUI(); triggerTranslation(); });
if (engineSelect) engineSelect.addEventListener("change", () => triggerTranslation());

if (swapBtn) {
    swapBtn.addEventListener("click", () => {
        if (!sourceLangSelect || !targetLangSelect || !sourceTextEl || !targetTextEl) return;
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
}

if (copyBtn) {
    copyBtn.addEventListener("click", () => {
        if (targetTextEl && targetTextEl.value) {
            navigator.clipboard.writeText(targetTextEl.value).then(() => {
                alert("✅ Text Copied!");
            }).catch(err => console.error("Copy failed", err));
        }
    });
}

// NÛ ZÊDEKIRÎ: Download Button Event Listener
if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
        if (targetTextEl && targetTextEl.value) {
            const blob = new Blob([targetTextEl.value], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `Blvertaling_${Date.now()}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            alert("⚠️ No translation available to download.");
        }
    });
}

if (clearBtn) {
    clearBtn.addEventListener("click", () => {
        if(sourceTextEl) sourceTextEl.value = "";
        if(targetTextEl) targetTextEl.value = "";
        currentSourceText = "";
        currentTargetText = "";
        if(dictionaryDiv) dictionaryDiv.innerHTML = "";
        updateCharCounter();
    });
}

if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
        if (targetTextEl && targetTextEl.value && navigator.share) {
            try {
                await navigator.share({ title: "Blvertaling", text: targetTextEl.value });
            } catch (error) {
                console.log("Error sharing:", error);
            }
        } else {
            alert("Sharing not supported on this browser or no text to share.");
        }
    });
}

if (ttsBtn) ttsBtn.addEventListener("click", () => speakText(targetTextEl ? targetTextEl.value : "", targetLangSelect ? targetLangSelect.value : "en"));
if (sttBtn) sttBtn.addEventListener("click", startStandardSTT);
if (continuousSpeechBtn) continuousSpeechBtn.addEventListener("click", startContinuousSpeech);

if (darkModeToggle) {
    darkModeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        saveToLocalStorage();
    });
}

if (favoriteSaveBtn) favoriteSaveBtn.addEventListener("click", addToFavorites);

if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => { 
        historyList = []; 
        saveToLocalStorage(); 
        renderHistory(); 
    });
}

if (clearFavoritesBtn) {
    clearFavoritesBtn.addEventListener("click", () => { 
        favoritesList = []; 
        saveToLocalStorage(); 
        renderFavorites(); 
    });
}

if (ocrTranslateBtn) ocrTranslateBtn.addEventListener("click", handleImageTranslation);
if (askAiBtn) askAiBtn.addEventListener("click", aiQuery);

// ======================= BOOTSTRAP / PRELOADERS =======================
// Preload Tesseract safely
if (typeof window.Tesseract === "undefined") {
    const script = document.createElement("script");
    script.src = CONFIG.TESSERACT_CDN;
    script.onload = () => {
        console.log("Tesseract ready for OCR");
        isTesseractReady = true;
    };
    script.onerror = () => console.error("Failed to load Tesseract JS.");
    document.head.appendChild(script);
} else {
    isTesseractReady = true;
}

// Initialize UI
initUI();
loadFromLocalStorage();
updateLanguageUI();
updateCharCounter();