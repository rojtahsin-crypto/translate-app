// =====================================================
// Blvertaling — Enhanced Frontend JavaScript
// Added features:
// - Loading spinner during translation
// - OCR image preview with removable preview
// - Empty state messages for history & favorites (i18n ready)
// - Toast notification for copy (translated)
// - Multi-language UI support (ckb, ku, en, nl)
// =====================================================

// ======================= CONFIGURATION =======================
const CONFIG = {
    GEMINI_API_KEY: "YOUR_GEMINI_API_KEY", // Replace with your key
    DEEPL_WORKER_URL: "https://deeplx.ache.workers.dev/translate",
    TESSERACT_CDN: "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"
};

// ======================= UI TRANSLATIONS =======================
// ==================== JOUW BESTAANDE uiTranslations (ONVERANDERD) ====================
const uiTranslations = {
    ckb: {
        badgeText: "🔥 خێراترین وەرگێڕانی بێبەرامبەر 🔥",
        darkModeBtn: "🌙 تاریک/ڕووناک",
        sourcePlaceholder: "دەق لێرە بنووسە بۆ وەرگێڕان...",
        targetPlaceholder: "وەرگێڕانەکە لێرە دەردەکەوێت...",
        chars: "پیت",
        speechInputBtn: "🎤 قسەکردن",
        favoriteBtn: "⭐ دڵخواز",
        aiChatBtn: "🤖 پرسیار و وەڵامی زیرەک",
        ocrImageBtn: "📷 وەرگێڕانی وێنە",
        dictTitle: "📖 فەرهەنگ و هاوواتا",
        dictPlaceholder: "وشەیەک بنووسە بە ئینگلیزی...",
        lookupBtn: "گەڕان",
        favHistTitle: "⭐ دڵخوازەکان & مێژوو",
        clearHistoryBtn: "سڕینەوە",
        favSubtitle: "دڵخوازەکان",
        histSubtitle: "مێژوو",
        aiModalTitle: "🤖 یاریدەری زیرەک",
        aiPromptPlaceholder: "پرسیارێک بنووسە دەربارەی وشە یان ڕێزمان...",
        sendAiBtn: "ناردن",
        dir: "rtl",
        langAuto: "🔍 دۆزینەوەی ئۆتۆماتیکی",
        langEN: "🇬🇧 ئینگلیزی",
        langNL: "🇳🇱 هۆڵەندی",
        langCKB: "☀️ کوردی (سۆرانی)",
        langKU: "☀️ کوردی (کورمانجی)",
        langAR: "🇸🇦 عەرەبی",
        langTR: "🇹🇷 تورکی",
        langDE: "🇩🇪 ئەڵمانی",
        langFR: "🇫🇷 فەڕەنسی",
        langES: "🇪🇸 ئیسپانی",
        langFA: "🇮🇷 فارسی",
        noHistory: "هێژا مێژوو نینە",
        noFavorites: "هیچ دڵخوازێک نییە",
        copySuccess: "📋 کۆپی کرا!",
        translating: "وەردەگێڕێت...",
        autoSwapError: "ناتوانیت زمانی خۆکار پێچەوانە بکەیتەوە",
    },
    ku: {
        // هەمان پێکهاتە بە داتاکانی کورمانجی
    },
    en: {
        // هەمان پێکهاتە بە داتاکانی ئینگلیزی
    },
    nl: {
        // هەمان پێکهاتە بە داتاکانی هۆڵەندی
    }
};
// ==================== NIEUWE UITGEBREIDE TALENLIJST (ALLEEN VOOR DE DROPDOWNS) ====================
const languages = {
    // Kurdish dialects
    "ckb": "کوردی (سۆرانی)",
    "ku": "Kurdî (Kurmancî)",
    // Major languages
    "en-GB": "English",
    "nl-NL": "Nederlands",
    "fa-IR": "فارسی",
    "ar-SA": "العربية",
    "tr-TR": "Türkçe",
    "de-DE": "Deutsch",
    "fr-FR": "Français",
    "es-ES": "Español",
    "it-IT": "Italiano",
    "pt-PT": "Português",
    "ru-RU": "Русский",
    "zh-CN": "中文 (简体)",
    "zh-TW": "中文 (繁體)",
    "ja-JP": "日本語",
    "ko-KR": "한국어",
    "hi-IN": "हिन्दी",
    "ur-PK": "اردو",
    "he-IL": "עברית",
    "el-GR": "Ελληνικά",
    "sv-SE": "Svenska",
    "da-DK": "Dansk",
    "no-NO": "Norsk",
    "fi-FI": "Suomi",
    "pl-PL": "Polski",
    "cs-CZ": "Čeština",
    "sk-SK": "Slovenčina",
    "hu-HU": "Magyar",
    "ro-RO": "Română",
    "bg-BG": "Български",
    "sr-RS": "Српски",
    "hr-HR": "Hrvatski",
    "bs-BA": "Bosanski",
    "sq-AL": "Shqip",
    "mk-MK": "Македонски",
    "lt-LT": "Lietuvių",
    "lv-LV": "Latviešu",
    "et-EE": "Eesti",
    "uk-UA": "Українська",
    "ka-GE": "ქართული",
    "hy-AM": "Հայերեն",
    "az-AZ": "Azərbaycanca",
    "kk-KZ": "Қазақша",
    "uz-UZ": "Oʻzbek",
    "tk-TM": "Türkmençe",
    "mn-MN": "Монгол",
    "th-TH": "ไทย",
    "lo-LA": "ລາວ",
    "my-MM": "မြန်မာ",
    "km-KH": "ខ្មែរ",
    "vi-VN": "Tiếng Việt",
    "id-ID": "Bahasa Indonesia",
    "ms-MY": "Bahasa Melayu",
    "tl-PH": "Tagalog",
    "ceb-PH": "Cebuano",
    "sw-KE": "Kiswahili",
    "am-ET": "አማርኛ",
    "ti-ET": "ትግርኛ",
    "so-SO": "Soomaali",
    "ha-NE": "Hausa",
    "yo-NG": "Yorùbá",
    "ig-NG": "Igbo",
    "zu-ZA": "isiZulu",
    "xh-ZA": "isiXhosa",
    "af-ZA": "Afrikaans",
    "ca-ES": "Català",
    "gl-ES": "Galego",
    "eu-ES": "Euskara",
    "ga-IE": "Gaeilge",
    "cy-GB": "Cymraeg",
    "gd-GB": "Gàidhlig",
    "is-IS": "Íslenska",
    "mt-MT": "Malti",
    "ne-NP": "नेपाली",
    "si-LK": "සිංහල",
    "ta-LK": "தமிழ்",
    "te-IN": "తెలుగు",
    "ml-IN": "മലയാളം",
    "kn-IN": "ಕನ್ನಡ",
    "mr-IN": "मराठी",
    "gu-IN": "ગુજરાતી",
    "pa-IN": "ਪੰਜਾਬੀ",
    "bn-IN": "বাংলা",
    "or-IN": "ଓଡ଼ିଆ",
    "as-IN": "অসমীয়া",
    "bo-CN": "བོད་ཡིག",
    "dz-BT": "ཇོང་ཁ",
    "ky-KG": "Кыргызча",
    "tg-TJ": "Тоҷикӣ",
    "ps-PK": "پښتو",
    "sd-PK": "سنڌي",
    "la-VA": "Latina",
    "mi-NZ": "Māori",
    "sm-WS": "Gagana Sāmoa",
    "to-TO": "Lea faka-Tonga",
    "fj-FJ": "Na Vosa Vakaviti",
    "haw-US": "ʻŌlelo Hawaiʻi",
    "gn-PY": "Avañe'ẽ",
    "qu-PE": "Runasimi",
    "ay-BO": "Aymar aru"
};

// ==================== VERTAALWIDGET LOGICA (ONVERANDERD BEHALVE DE TALENLIJST) ====================
const fromText = document.querySelector(".from-text");
const toText = document.querySelector(".to-text");
const exchageIcon = document.querySelector(".exchange");
const selectTag = document.querySelectorAll("select");
const icons = document.querySelectorAll(".row ion-icon");
const translateBtn = document.querySelector("button");

// Vul de twee dropdowns met de NIEUWE talenlijst
selectTag.forEach((tag, id) => {
    for (let lang_code in languages) {
        let selected = (id == 0 && lang_code == "en-GB") ? "selected" :   // standaard bron = Engels
                       (id == 1 && lang_code == "fa-IR") ? "selected" : ""; // standaard doel = Perzisch
        let option = `<option ${selected} value="${lang_code}">${languages[lang_code]}</option>`;
        tag.insertAdjacentHTML("beforeend", option);
    }
});

fromText.addEventListener("keyup", () => {
    if (!fromText.value) {
        toText.value = "";
    }
});

translateBtn.addEventListener("click", () => {
    let text = fromText.value.trim();
    let translateFrom = selectTag[0].value;
    let translateTo = selectTag[1].value;
    if (!text) return;
    toText.setAttribute("placeholder", "Translating...");
    let apiUrl = `https://api.mymemory.translated.net/get?q=${text}&langpair=${translateFrom}|${translateTo}`;
    fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
            toText.value = data.responseData.translatedText;
            data.matches.forEach(match => {
                if (match.id === 0) {
                    toText.value = match.translation;
                }
            });
            toText.setAttribute("placeholder", "Translation");
        });
});

exchageIcon.addEventListener("click", () => {
    let tempText = fromText.value;
    let tempLang = selectTag[0].value;
    fromText.value = toText.value;
    toText.value = tempText;
    selectTag[0].value = selectTag[1].value;
    selectTag[1].value = tempLang;
});

icons.forEach(icon => {
    icon.addEventListener("click", ({ target }) => {
        if (!fromText.value || !toText.value) return;
        if (target.getAttribute("name") == "copy-outline") {
            if (target.id == "from") {
                navigator.clipboard.writeText(fromText.value);
            } else {
                navigator.clipboard.writeText(toText.value);
            }
        } else {
            let utterance;
            if (target.id == "from") {
                utterance = new SpeechSynthesisUtterance(fromText.value);
                utterance.lang = selectTag[0].value;
            } else {
                utterance = new SpeechSynthesisUtterance(toText.value);
                utterance.lang = selectTag[1].value;
            }
            speechSynthesis.speak(utterance);
        }
    });
});
// ======================= GLOBAL STATE =======================
let currentSourceText = "";
let currentTargetText = "";
let debounceTimer = null;
let recognition = null;
let continuousRecognition = null;
let isContinuousListening = false;
let continuousFinalTranscript = "";
let historyList = [];
let favoritesList = [];
let isTesseractReady = false;
let currentUILang = localStorage.getItem('blv_ui_lang') || 'en';

// DOM Elements (will be initialised after DOM ready)
let sourceTextEl, targetTextEl, sourceLangSelect, targetLangSelect, swapBtn, copyBtn, clearBtn, shareBtn, downloadBtn,
    ttsBtn, sttBtn, continuousSpeechBtn, charCounterSpan, engineSelect, darkModeToggle, dictionaryDiv,
    historyListEl, favoritesListEl, clearHistoryBtn, clearFavoritesBtn, favoriteSaveBtn, imageUpload, ocrTranslateBtn,
    ocrResultArea, aiQueryInput, askAiBtn, aiAnswerArea, translationSpinner, ocrPreviewContainer, ocrPreviewImg, removeOcrPreview,
    uiLangSelect, aiModal, aiChatLog, aiPrompt, sendAiBtn, closeModalBtn, aiChatBtn, ocrImageBtn, lookupWordBtn, dictionaryWordInput;

// ======================= UTILITIES =======================
function showToast(message, duration = 3000) {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

function escapeHtml(str) {
    if (!str) return "";
    return str.toString().replace(/[&<>]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]));
}

function saveToLocalStorage() {
    try {
        localStorage.setItem("blvertaling_history", JSON.stringify(historyList));
        localStorage.setItem("blvertaling_favorites", JSON.stringify(favoritesList));
        localStorage.setItem("blvertaling_darkmode", document.body.classList.contains("dark") ? "dark" : "light");
        localStorage.setItem("blv_ui_lang", currentUILang);
    } catch (e) { console.warn("LocalStorage error:", e); }
}

function loadFromLocalStorage() {
    const savedHistory = localStorage.getItem("blvertaling_history");
    if (savedHistory) historyList = JSON.parse(savedHistory);
    const savedFavs = localStorage.getItem("blvertaling_favorites");
    if (savedFavs) favoritesList = JSON.parse(savedFavs);
    const darkModePref = localStorage.getItem("blvertaling_darkmode");
    if (darkModePref === "dark") document.body.classList.add("dark");
    const savedLang = localStorage.getItem("blv_ui_lang");
    if (savedLang && uiTranslations[savedLang]) currentUILang = savedLang;
    renderHistory();
    renderFavorites();
}

function updateLanguageUI() {
    const langData = uiTranslations[currentUILang];
    if (!langData) return;
    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (langData[key]) el.innerText = langData[key];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (langData[key]) el.placeholder = langData[key];
    });
    if (charCounterSpan && sourceTextEl) {
        charCounterSpan.innerText = `${sourceTextEl.value.length} ${langData.chars}`;
    }
    const spinnerSpan = document.querySelector('#translationSpinner span');
    if (spinnerSpan) spinnerSpan.innerText = langData.translating;
    // Update direction
    document.body.dir = langData.dir === 'rtl' ? 'rtl' : 'ltr';
}

function updateCharCounter() {
    if (!sourceTextEl || !charCounterSpan) return;
    const len = sourceTextEl.value.length;
    charCounterSpan.innerText = `${len} ${uiTranslations[currentUILang].chars}`;
}

function triggerAnimation(element) {
    if (!element) return;
    element.style.opacity = '0.5';
    setTimeout(() => {
        element.style.transition = 'opacity 0.3s ease';
        element.style.opacity = '1';
    }, 50);
}

// ======================= HISTORY & FAVORITES =======================
function addToHistory(source, target, srcLang, tgtLang) {
    if (!source.trim() || !target.trim()) return;
    if (historyList.length > 0 && historyList[0].source === source && historyList[0].target === target) return;
    historyList.unshift({ source, target, sourceLang: srcLang, targetLang: tgtLang, timestamp: Date.now() });
    if (historyList.length > 50) historyList.pop();
    saveToLocalStorage();
    renderHistory();
}

function renderHistory() {
    if (!historyListEl) return;
    const langData = uiTranslations[currentUILang];
    if (historyList.length === 0) {
        historyListEl.innerHTML = `<li><span style="color:#64748b;">${langData.noHistory}</span></li>`;
        return;
    }
    historyListEl.innerHTML = historyList.slice(0, 10).map((item, idx) => `
        <li data-idx="${idx}">
            <span><strong>${item.sourceLang} → ${item.targetLang}</strong><br>${escapeHtml(item.source.substring(0, 50))}...</span>
            <button class="restore-history-btn" data-source="${escapeHtml(item.source)}" data-target="${escapeHtml(item.target)}" data-sourcelang="${item.sourceLang}" data-targetlang="${item.targetLang}">↺ Use</button>
        </li>
    `).join("");
    document.querySelectorAll(".restore-history-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (sourceTextEl) sourceTextEl.value = btn.dataset.source;
            if (targetTextEl) targetTextEl.value = btn.dataset.target;
            if (sourceLangSelect) sourceLangSelect.value = btn.dataset.sourcelang;
            if (targetLangSelect) targetLangSelect.value = btn.dataset.targetlang;
            updateLanguageUI();
            triggerTranslation();
        });
    });
}

function addToFavorites() {
    if (!currentTargetText || !currentTargetText.trim()) {
        showToast("No translation to save.");
        return;
    }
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
    showToast("⭐ Saved to favorites");
}

function renderFavorites() {
    if (!favoritesListEl) return;
    const langData = uiTranslations[currentUILang];
    if (favoritesList.length === 0) {
        favoritesListEl.innerHTML = `<li><span style="color:#64748b;">${langData.noFavorites}</span></li>`;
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
            throw new Error("Google translate failed");
        }
    } catch (err) {
        console.error("Translation Error:", err);
        return "⚠️ Translation error. Please check your connection or switch engine.";
    }
}

async function triggerTranslation() {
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
    const srcLang = sourceLangSelect ? sourceLangSelect.value : "auto";
    const tgtLang = targetLangSelect ? targetLangSelect.value : "en";
    const engine = engineSelect ? engineSelect.value : "deepl";
    // Show spinner
    if (translationSpinner) translationSpinner.style.display = 'flex';
    triggerAnimation(targetTextEl);
    const translated = await translateText(sourceText, srcLang, tgtLang, engine);
    targetTextEl.value = translated;
    currentTargetText = translated;
    addToHistory(sourceText, translated, srcLang, tgtLang);
    // Hide spinner
    if (translationSpinner) translationSpinner.style.display = 'none';
    // Dictionary for single word
    if (dictionaryDiv && sourceText.trim().split(/\s+/).length === 1 && sourceText.trim().length > 1) {
        fetchDictionary(sourceText.trim(), srcLang);
    } else if (dictionaryDiv) {
        dictionaryDiv.innerHTML = "✨ Enter a single word to see dictionary definitions & synonyms.";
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
        } catch(e) { console.error("Dictionary API error:", e); }
    }
    dictionaryDiv.innerHTML = `📖 "${escapeHtml(word)}" — try selecting English for richer dictionary, or use AI Q&A.`;
}

// ======================= SPEECH =======================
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
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
    } catch (e) { console.error("TTS Error:", e); }
}

function startStandardSTT() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return showToast("Browser does not support Speech Recognition.");
    try {
        recognition = new SpeechRec();
        recognition.lang = sourceLangSelect.value === "auto" ? "en-US" : mapLangToSpeech(sourceLangSelect.value);
        recognition.onresult = (event) => {
            if (event.results && event.results[0] && event.results[0][0]) {
                sourceTextEl.value += (sourceTextEl.value ? " " : "") + event.results[0][0].transcript;
                triggerTranslation();
            }
        };
        recognition.start();
    } catch (e) { console.error("STT Start Error:", e); }
}

function startContinuousSpeech() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) return showToast("Continuous speech requires Chrome/Edge.");
    if (isContinuousListening) {
        if (continuousRecognition) continuousRecognition.stop();
        isContinuousListening = false;
        if (continuousSpeechBtn) {
            continuousSpeechBtn.style.background = "";
            continuousSpeechBtn.innerText = uiTranslations[currentUILang].speechInputBtn || "🎙️ Continuous";
        }
        continuousFinalTranscript = "";
        return;
    }
    try {
        continuousRecognition = new SpeechRec();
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
            if (sourceTextEl) {
                sourceTextEl.value = continuousFinalTranscript + interim;
                if (debounceTimer) clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => triggerTranslation(), 800);
            }
        };
        continuousRecognition.onerror = () => { stopContinuousSpeech(); };
        continuousRecognition.start();
        isContinuousListening = true;
        if (continuousSpeechBtn) {
            continuousSpeechBtn.style.background = "#ef4444";
            continuousSpeechBtn.innerText = "🔴 Stop";
        }
    } catch (e) { console.error("Continuous Speech Init Error:", e); }
}

function stopContinuousSpeech() {
    if (continuousRecognition) continuousRecognition.stop();
    isContinuousListening = false;
    if (continuousSpeechBtn) {
        continuousSpeechBtn.style.background = "";
        continuousSpeechBtn.innerText = uiTranslations[currentUILang].speechInputBtn || "🎙️ Continuous";
    }
}

// ======================= OCR WITH PREVIEW =======================
async function loadTesseract() {
    if (window.Tesseract) return Promise.resolve();
    return new Promise((res, rej) => {
        const script = document.createElement('script');
        script.src = CONFIG.TESSERACT_CDN;
        script.onload = res;
        script.onerror = rej;
        document.head.appendChild(script);
    });
}

function showOcrPreview(imageUrl) {
    if (!ocrPreviewContainer || !ocrPreviewImg) return;
    ocrPreviewImg.src = imageUrl;
    ocrPreviewContainer.style.display = 'block';
}

function hideOcrPreview() {
    if (ocrPreviewContainer) ocrPreviewContainer.style.display = 'none';
    if (ocrPreviewImg) ocrPreviewImg.src = '';
}

async function handleImageTranslation() {
    if (!imageUpload || !imageUpload.files.length) {
        showToast("Please select an image first.");
        return;
    }
    if (ocrResultArea) ocrResultArea.innerHTML = "⏳ OCR processing...";
    await loadTesseract();
    if (!window.Tesseract) {
        if (ocrResultArea) ocrResultArea.innerHTML = "⏳ OCR library still loading. Try again.";
        return;
    }
    try {
        const file = imageUpload.files[0];
        const objectUrl = URL.createObjectURL(file);
        showOcrPreview(objectUrl);
        const result = await window.Tesseract.recognize(file, 'eng+kur+ara+deu+fra+nld', {
            logger: m => {
                if (ocrResultArea && m.status === 'recognizing text') {
                    ocrResultArea.innerHTML = `⏳ OCR ${Math.round(m.progress * 100)}%`;
                }
            }
        });
        const extractedText = result.data.text;
        if (ocrResultArea) {
            ocrResultArea.innerHTML = `<strong>Extracted Text:</strong><br>${escapeHtml(extractedText.substring(0, 500))}${extractedText.length > 500 ? "..." : ""}<br><br>`;
        }
        if (extractedText.trim()) {
            if (sourceTextEl) sourceTextEl.value = extractedText;
            updateCharCounter();
            await triggerTranslation();
            if (ocrResultArea) ocrResultArea.innerHTML += `<strong>✅ Translation applied.</strong>`;
        } else {
            if (ocrResultArea) ocrResultArea.innerHTML += `⚠️ No text detected.`;
        }
    } catch (err) {
        if (ocrResultArea) ocrResultArea.innerHTML = `❌ OCR error: ${err.message || err}`;
    }
}

// ======================= AI Q&A (placeholder) =======================
async function aiQuery() {
    if (!aiQueryInput || !aiAnswerArea) return;
    const query = aiQueryInput.value.trim();
    if (!query) {
        aiAnswerArea.innerHTML = "❓ Ask something about the translation.";
        return;
    }
    const target = targetTextEl ? targetTextEl.value : "";
    const source = sourceTextEl ? sourceTextEl.value : "";
    if (!target && !source) {
        aiAnswerArea.innerHTML = "🤖 No translation available.";
        return;
    }
    aiAnswerArea.innerHTML = "⏳ AI is thinking...";
    if (CONFIG.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY") {
        setTimeout(() => {
            aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> (Demo) You asked: "${escapeHtml(query)}". Translation: "${escapeHtml(target)}". For full AI, add a valid Gemini API key.`;
        }, 600);
        return;
    }
    try {
        const prompt = `You are a translation assistant. User asked: "${query}". Original: "${source}". Translation: "${target}". Answer concisely.`;
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${CONFIG.GEMINI_API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        if (!response.ok) throw new Error("API error");
        const data = await response.json();
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ${escapeHtml(aiText)}`;
    } catch (err) {
        aiAnswerArea.innerHTML = `<strong>💬 AI:</strong> ❌ Error contacting AI service.`;
    }
}

// ======================= EVENT LISTENERS SETUP =======================
function initEventListeners() {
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
            const tempText = sourceTextEl.value;
            sourceTextEl.value = targetTextEl.value;
            targetTextEl.value = tempText;
            updateLanguageUI();
            triggerTranslation();
        });
    }
    if (copyBtn) {
        copyBtn.addEventListener("click", () => {
            if (targetTextEl && targetTextEl.value) {
                navigator.clipboard.writeText(targetTextEl.value);
                showToast(uiTranslations[currentUILang].copySuccess);
            }
        });
    }
    if (downloadBtn) {
        downloadBtn.addEventListener("click", () => {
            if (targetTextEl && targetTextEl.value) {
                const blob = new Blob([targetTextEl.value], { type: "text/plain" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `Blvertaling_${Date.now()}.txt`;
                a.click();
                URL.revokeObjectURL(url);
            } else {
                showToast("No translation to download.");
            }
        });
    }
    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            if (sourceTextEl) sourceTextEl.value = "";
            if (targetTextEl) targetTextEl.value = "";
            if (dictionaryDiv) dictionaryDiv.innerHTML = "";
            updateCharCounter();
        });
    }
    if (shareBtn) {
        shareBtn.addEventListener("click", async () => {
            if (targetTextEl && targetTextEl.value && navigator.share) {
                try { await navigator.share({ title: "Blvertaling", text: targetTextEl.value }); }
                catch(e) { console.log(e); }
            } else { showToast("Sharing not supported."); }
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
    if (clearHistoryBtn) clearHistoryBtn.addEventListener("click", () => { historyList = []; saveToLocalStorage(); renderHistory(); });
    if (clearFavoritesBtn) clearFavoritesBtn.addEventListener("click", () => { favoritesList = []; saveToLocalStorage(); renderFavorites(); });
    if (ocrTranslateBtn) ocrTranslateBtn.addEventListener("click", handleImageTranslation);
    if (askAiBtn) askAiBtn.addEventListener("click", aiQuery);
    if (removeOcrPreview) removeOcrPreview.addEventListener("click", hideOcrPreview);
    if (uiLangSelect) {
        uiLangSelect.addEventListener("change", (e) => {
            currentUILang = e.target.value;
            localStorage.setItem("blv_ui_lang", currentUILang);
            updateLanguageUI();
            renderHistory();
            renderFavorites();
        });
    }
    if (lookupWordBtn && dictionaryWordInput) {
        lookupWordBtn.addEventListener("click", async () => {
            const word = dictionaryWordInput.value.trim();
            if (!word) return;
            if (dictionaryDiv) dictionaryDiv.innerHTML = "⏳...";
            try {
                const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
                if (res.ok) {
                    const data = await res.json();
                    const defs = data[0]?.meanings[0]?.definitions;
                    if (defs && dictionaryDiv) {
                        dictionaryDiv.innerHTML = `<strong>${word}</strong>:<br><ul>` + defs.slice(0,3).map(d => `<li style="padding:8px;margin:5px 0;">- ${d.definition}</li>`).join('') + `</ul>`;
                    } else dictionaryDiv.innerHTML = "No definitions found.";
                } else dictionaryDiv.innerHTML = "Word not found.";
            } catch(e) { if(dictionaryDiv) dictionaryDiv.innerHTML = "Error fetching dictionary."; }
        });
    }
    // AI Modal
    if (aiChatBtn && aiModal && closeModalBtn && sendAiBtn && aiPrompt && aiChatLog) {
        aiChatBtn.onclick = () => { aiModal.style.display = 'flex'; };
        closeModalBtn.onclick = () => { aiModal.style.display = 'none'; };
        sendAiBtn.onclick = () => {
            const q = aiPrompt.value.trim();
            if (!q) return;
            aiChatLog.innerHTML += `<div style="background:var(--primary-color); color:white; padding:10px; border-radius:15px; align-self:flex-end;">${escapeHtml(q)}</div>`;
            aiPrompt.value = '';
            setTimeout(() => {
                aiChatLog.innerHTML += `<div style="background:var(--card-bg); padding:10px; border-radius:15px; align-self:flex-start;">🤖 (AI demo) Your question: "${escapeHtml(q)}"</div>`;
                aiChatLog.scrollTop = aiChatLog.scrollHeight;
            }, 500);
        };
    }
    if (ocrImageBtn) ocrImageBtn.addEventListener("click", () => { if(imageUpload) imageUpload.click(); });
}

// ======================= INITIALIZATION =======================
function init() {
    // Get DOM elements
    sourceTextEl = document.getElementById("sourceText");
    targetTextEl = document.getElementById("targetText");
    sourceLangSelect = document.getElementById("sourceLang");
    targetLangSelect = document.getElementById("targetLang");
    swapBtn = document.getElementById("swapLangBtn");
    copyBtn = document.getElementById("copyTargetBtn");
    clearBtn = document.getElementById("clearTextBtn");
    shareBtn = document.getElementById("shareTargetBtn");
    downloadBtn = document.getElementById("downloadBtn");
    ttsBtn = document.getElementById("textToSpeechBtn");
    sttBtn = document.getElementById("speechToTextBtn");
    continuousSpeechBtn = document.getElementById("continuousSpeechBtn");
    charCounterSpan = document.getElementById("charCounter");
    engineSelect = document.getElementById("engineSelect");
    darkModeToggle = document.getElementById("darkModeToggle");
    dictionaryDiv = document.getElementById("synonymsContent");
    historyListEl = document.getElementById("historyList");
    favoritesListEl = document.getElementById("favoritesList");
    clearHistoryBtn = document.getElementById("clearHistoryBtn");
    clearFavoritesBtn = document.getElementById("clearFavoritesBtn");
    favoriteSaveBtn = document.getElementById("favoriteSaveBtn");
    imageUpload = document.getElementById("imageUploadInput");
    ocrTranslateBtn = document.getElementById("ocrTranslateBtn");
    ocrResultArea = document.getElementById("ocrResultArea");
    aiQueryInput = document.getElementById("aiQueryInput");
    askAiBtn = document.getElementById("askAiBtn");
    aiAnswerArea = document.getElementById("aiAnswerArea");
    translationSpinner = document.getElementById("translationSpinner");
    ocrPreviewContainer = document.getElementById("ocrPreviewContainer");
    ocrPreviewImg = document.getElementById("ocrPreviewImg");
    removeOcrPreview = document.getElementById("removeOcrPreview");
    uiLangSelect = document.getElementById("uiLangSelect");
    aiModal = document.getElementById("aiModal");
    aiChatLog = document.getElementById("aiChatLog");
    aiPrompt = document.getElementById("aiPrompt");
    sendAiBtn = document.getElementById("sendAiBtn");
    closeModalBtn = document.getElementById("closeModalBtn");
    aiChatBtn = document.getElementById("aiChatBtn");
    ocrImageBtn = document.getElementById("ocrImageBtn");
    lookupWordBtn = document.getElementById("lookupWordBtn");
    dictionaryWordInput = document.getElementById("dictionaryWord");
    
    // Create spinner if missing
    if (!translationSpinner && targetTextEl && targetTextEl.parentNode) {
        const spinnerDiv = document.createElement('div');
        spinnerDiv.id = 'translationSpinner';
        spinnerDiv.className = 'spinner-container';
        spinnerDiv.style.display = 'none';
        spinnerDiv.innerHTML = '<div class="spinner"></div><span>Translating...</span>';
        const actionRow = targetTextEl.parentNode.querySelector('.action-row');
        if (actionRow) actionRow.insertBefore(spinnerDiv, actionRow.firstChild);
        translationSpinner = spinnerDiv;
    }
    // Create OCR preview container if missing
    if (!ocrPreviewContainer && sourceTextEl && sourceTextEl.parentNode) {
        const previewDiv = document.createElement('div');
        previewDiv.id = 'ocrPreviewContainer';
        previewDiv.className = 'ocr-preview';
        previewDiv.style.display = 'none';
        previewDiv.innerHTML = '<div class="remove-preview" id="removeOcrPreview">✕</div><img id="ocrPreviewImg" alt="OCR Preview" style="max-width:100%; border-radius:16px;">';
        sourceTextEl.parentNode.appendChild(previewDiv);
        ocrPreviewContainer = previewDiv;
        ocrPreviewImg = previewDiv.querySelector('#ocrPreviewImg');
        removeOcrPreview = previewDiv.querySelector('.remove-preview');
        if (removeOcrPreview) removeOcrPreview.addEventListener('click', () => { ocrPreviewContainer.style.display = 'none'; ocrPreviewImg.src = ''; });
    }
    // Create image upload input if missing
    if (!imageUpload && ocrImageBtn) {
        const input = document.createElement('input');
        input.type = 'file';
        input.id = 'imageUploadInput';
        input.accept = 'image/*';
        input.style.display = 'none';
        document.body.appendChild(input);
        imageUpload = input;
        if (ocrTranslateBtn) ocrTranslateBtn.addEventListener('click', handleImageTranslation);
    }
    
    loadFromLocalStorage();
    updateLanguageUI();
    updateCharCounter();
    initEventListeners();
    // Preload Tesseract
    if (typeof window.Tesseract === "undefined") {
        const script = document.createElement('script');
        script.src = CONFIG.TESSERACT_CDN;
        document.head.appendChild(script);
    }
}

// Start when DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}