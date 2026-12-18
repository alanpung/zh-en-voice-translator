const LANGUAGES = {
  english: { name: "English", speech: "en-US", translation: "en-US" },
  chinese: { name: "Chinese", speech: "zh-CN", translation: "zh-CN" },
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

function appendTurn(language, text) {
  const translationLanguage = language === "english" ? "chinese" : "english";
  const turn = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    language,
    text,
    translation: "",
    pending: true,
  };

  for (const [panelLanguage, panel] of Object.entries(conversations)) {
    panel.querySelector(".empty-state")?.remove();

    const message = document.createElement("article");
    message.className = `message ${panelLanguage === language ? "original-message" : "translated-message"}`;
    message.dataset.turnId = turn.id;

    const meta = document.createElement("div");
    meta.className = "message-meta";
    meta.textContent = panelLanguage === language ? `${LANGUAGES[language].name} speaker` : "Translation";

    const bubble = document.createElement("p");
    bubble.className = "message-bubble";
    bubble.textContent = panelLanguage === language ? text : "Translating…";

    message.append(meta, bubble);
    if (panelLanguage !== language) {
      const listen = document.createElement("button");
      listen.className = "message-listen";
      listen.type = "button";
      listen.disabled = true;
      listen.setAttribute("aria-label", `Listen to ${LANGUAGES[panelLanguage].name} translation`);
      listen.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /></svg><span>Listen</span>';
      listen.addEventListener("click", () => speak(turn.translation, panelLanguage));
      message.append(listen);
    }

    panel.append(message);
    panel.scrollTop = panel.scrollHeight;
  }

  const bubble = conversations[translationLanguage].querySelector(`[data-turn-id="${turn.id}"] .message-bubble`);
  const listen = conversations[translationLanguage].querySelector(`[data-turn-id="${turn.id}"] .message-listen`);
  pendingRequests.add(turn.id);
  setStatus("Translating your message…");

  translate(text, language, translationLanguage)
    .then((result) => {
      turn.translation = result;
      turn.pending = false;
      bubble.textContent = result;
      listen.disabled = false;
      conversations[translationLanguage].scrollTop = conversations[translationLanguage].scrollHeight;
      setStatus("");
      speak(result, translationLanguage);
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

function openKeyboardDictation(language) {
  const button = document.querySelector(`#${language}-mic`);
  const input = inputs[language];
  input.lang = LANGUAGES[language].speech;
  button.setAttribute("aria-label", `Open ${LANGUAGES[language].name} keyboard for voice dictation`);
  button.title = `Open the ${LANGUAGES[language].name} keyboard, then tap its microphone to dictate`;
  button.addEventListener("click", () => {
    setStatus(`Keyboard opened for ${LANGUAGES[language].name}. Tap the microphone on your phone keyboard to dictate.`);
    input.focus();
  });
}

for (const language of Object.keys(LANGUAGES)) {
  document.querySelector(`#${language}-form`).addEventListener("submit", (event) => {
    event.preventDefault();
    const text = inputs[language].value.trim();
    if (!text) {
      inputs[language].focus();
      return;
    }
    if (text.length > 500) {
      setStatus("Messages must be 500 characters or fewer.");
      return;
    }
    appendTurn(language, text);
    inputs[language].value = "";
  });

  openKeyboardDictation(language);
  inputs[language].addEventListener("input", () => {
    if (document.activeElement === inputs[language]) setStatus("");
  });
}

rotateEnglishButton.addEventListener("click", () => {
  setEnglishPanelFlipped(!englishPanel.classList.contains("is-flipped"));
});
