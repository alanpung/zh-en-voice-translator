const LANGUAGES = {
  english: { name: "English", translation: "en", speech: "en-US" },
  malay: { name: "Malay", translation: "ms", speech: "ms-MY" },
  japanese: { name: "Japanese", translation: "ja", speech: "ja-JP" },
  korean: { name: "Korean", translation: "ko", speech: "ko-KR" },
  spanish: { name: "Spanish", translation: "es", speech: "es-ES" },
  french: { name: "French", translation: "fr", speech: "fr-FR" },
  german: { name: "German", translation: "de", speech: "de-DE" },
  russian: { name: "Russian", translation: "ru", speech: "ru-RU" },
  chinese: { name: "Chinese", translation: "zh-CN", speech: "zh-CN" },
};

const conversations = {
  english: document.querySelector("#english-messages"),
  chinese: document.querySelector("#chinese-messages"),
};
const inputs = {
  english: document.querySelector("#english-input"),
  chinese: document.querySelector("#chinese-input"),
};
const statusMessage = document.querySelector("#status-message");
const englishPanel = document.querySelector(".english-panel");
const rotateEnglishButton = document.querySelector("#rotate-english");
const sourceLanguageSelect = document.querySelector("#source-language");
const sourceSpeakerLabel = document.querySelector("#source-speaker-label");
const englishInputLabel = document.querySelector("#english-input-label");
const pendingRequests = new Set();

function setStatus(message = "") {
  statusMessage.textContent = message;
}

function setEnglishPanelFlipped(isFlipped) {
  englishPanel.classList.toggle("is-flipped", isFlipped);
  rotateEnglishButton.setAttribute("aria-pressed", String(isFlipped));
  const action = isFlipped ? "Turn English panel upright" : "Turn English panel upside down";
  rotateEnglishButton.setAttribute("aria-label", action);
  rotateEnglishButton.title = action;
}

function appendTurn(sourceSide, sourceLanguage, targetSide, targetLanguage, text) {
  const turn = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    sourceSide,
    sourceLanguage,
    targetSide,
    targetLanguage,
    text,
    translation: "",
    pending: true,
  };

  for (const [panelLanguage, panel] of Object.entries(conversations)) {
    panel.querySelector(".empty-state")?.remove();

    const message = document.createElement("article");
    const isSource = panelLanguage === sourceSide;
    message.className = `message ${isSource ? "original-message" : "translated-message"}`;
    message.dataset.turnId = turn.id;

    const meta = document.createElement("div");
    meta.className = "message-meta";
    meta.textContent = isSource ? `${LANGUAGES[sourceLanguage].name} speaker` : "Translation";

    const bubble = document.createElement("p");
    bubble.className = "message-bubble";
    bubble.textContent = isSource ? text : "Translating…";
    bubble.lang = isSource ? LANGUAGES[sourceLanguage].speech : LANGUAGES[targetLanguage].speech;

    message.append(meta, bubble);
    if (panelLanguage === targetSide) {
      const listen = document.createElement("button");
      listen.className = "message-listen";
      listen.type = "button";
      listen.disabled = true;
      listen.setAttribute("aria-label", `Listen to ${LANGUAGES[targetLanguage].name} translation`);
      listen.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /></svg><span>Listen</span>';
      listen.addEventListener("click", () => speak(turn.translation, turn.targetLanguage));
      message.append(listen);
    }

    panel.append(message);
    panel.scrollTop = panel.scrollHeight;
  }

  const bubble = conversations[targetSide].querySelector(`[data-turn-id="${turn.id}"] .message-bubble`);
  const listen = conversations[targetSide].querySelector(`[data-turn-id="${turn.id}"] .message-listen`);
  pendingRequests.add(turn.id);
  setStatus("Translating your message…");

  translate(text, sourceLanguage, targetLanguage)
    .then((result) => {
      turn.translation = result;
      turn.pending = false;
      bubble.textContent = result;
      listen.disabled = false;
      conversations[targetSide].scrollTop = conversations[targetSide].scrollHeight;
      setStatus("");
      speak(result, targetLanguage);
    })
    .catch((error) => {
      turn.pending = false;
      bubble.textContent = "Translation failed. Please try sending again.";
      bubble.classList.add("error-message");
      setStatus(error.message || "Translation failed. Please check your connection and try again.");
    })
    .finally(() => {
      pendingRequests.delete(turn.id);
      if (pendingRequests.size === 0 && !statusMessage.textContent) setStatus("");
    });
}

async function translate(text, source, target) {
  const pair = `${LANGUAGES[source].translation}|${LANGUAGES[target].translation}`;
  const params = new URLSearchParams({ q: text, langpair: pair });
  const response = await fetch(`https://api.mymemory.translated.net/get?${params}`);
  if (!response.ok) throw new Error(`Translation service returned ${response.status}.`);

  const data = await response.json();
  if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
    throw new Error(data.responseDetails || "The translation service could not translate that message.");
  }
  return data.responseData.translatedText;
}

function speak(text, language) {
  if (!text || !("speechSynthesis" in window)) {
    if (text) setStatus("Audio playback is not supported in this browser.");
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGES[language].speech;
    utterance.rate = 0.92;
    utterance.onerror = () => setStatus("Audio playback could not start. Check your device's sound settings.");
    window.speechSynthesis.speak(utterance);
  } catch {
    setStatus("Audio playback could not start. Check your device's sound settings.");
  }
}

sourceLanguageSelect.addEventListener("change", () => {
  const language = LANGUAGES[sourceLanguageSelect.value];
  inputs.english.lang = language.speech;
  inputs.english.placeholder = `Type in ${language.name}...`;
  englishInputLabel.textContent = `Type a message in ${language.name}`;
  sourceSpeakerLabel.textContent = `${language.name} speaker · tap the message box to type or dictate`;
});

sourceLanguageSelect.dispatchEvent(new Event("change"));

for (const side of Object.keys(inputs)) {
  document.querySelector(`#${side}-form`).addEventListener("submit", (event) => {
    event.preventDefault();
    const text = inputs[side].value.trim();
    if (!text) {
      inputs[side].focus();
      return;
    }
    if (text.length > 500) {
      setStatus("Messages must be 500 characters or fewer.");
      return;
    }
    const sourceLanguage = side === "chinese" ? "chinese" : sourceLanguageSelect.value;
    const targetLanguage = side === "chinese" ? sourceLanguageSelect.value : "chinese";
    const targetSide = side === "chinese" ? "english" : "chinese";
    appendTurn(side, sourceLanguage, targetSide, targetLanguage, text);
    inputs[side].value = "";
  });

  inputs[side].addEventListener("input", () => {
    if (document.activeElement === inputs[side]) setStatus("");
  });
}

rotateEnglishButton.addEventListener("click", () => {
  setEnglishPanelFlipped(!englishPanel.classList.contains("is-flipped"));
});
