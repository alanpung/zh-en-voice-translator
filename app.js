const LANGUAGES = {
  chinese: {
    label: "中文",
    name: "Chinese",
    code: "ZH",
    speech: "zh-CN",
    translation: "zh-CN",
  },
  english: {
    label: "English",
    name: "English",
    code: "EN",
    speech: "en-US",
    translation: "en-US",
  },
};

const elements = {
  sourceLanguage: document.querySelector("#source-language"),
  targetLanguage: document.querySelector("#target-language"),
  sourceHeading: document.querySelector("#source-heading"),
  resultHeading: document.querySelector("#result-heading"),
  sourceCode: document.querySelector("#source-code"),
  targetCode: document.querySelector("#target-code"),
  sourceText: document.querySelector("#source-text"),
  resultText: document.querySelector("#result-text"),
  micButton: document.querySelector("#mic-button"),
  micLabel: document.querySelector("#mic-label"),
  inputHint: document.querySelector("#input-hint"),
  translateButton: document.querySelector("#translate-button"),
  playButton: document.querySelector("#play-button"),
  copyButton: document.querySelector("#copy-button"),
  characterCount: document.querySelector("#character-count"),
  resultNote: document.querySelector("#result-note"),
  statusMessage: document.querySelector("#status-message"),
  swapButton: document.querySelector("#swap-button"),
};

let source = "chinese";
let recognition;
let isListening = false;
let requestController;
let requestNumber = 0;
let translatedText = "";

function getTarget() {
  return source === "chinese" ? "english" : "chinese";
}

function setLanguages() {
  const sourceLanguage = LANGUAGES[source];
  const targetLanguage = LANGUAGES[getTarget()];

  elements.sourceLanguage.innerHTML = `${sourceLanguage.label} <small>${sourceLanguage.name.toUpperCase()}</small>`;
  elements.targetLanguage.innerHTML = `${targetLanguage.label} <small>${targetLanguage.name.toUpperCase()}</small>`;
  elements.sourceHeading.innerHTML = `${sourceLanguage.label} <span>${sourceLanguage.name}</span>`;
  elements.resultHeading.innerHTML = `${targetLanguage.label} <span>${targetLanguage.name}</span>`;
  elements.sourceCode.textContent = sourceLanguage.code;
  elements.targetCode.textContent = targetLanguage.code;
  elements.micButton.setAttribute("aria-label", `Speak in ${sourceLanguage.name}`);
  elements.inputHint.textContent = `Tap to speak in ${sourceLanguage.name}`;
  elements.sourceText.placeholder = `Type something in ${sourceLanguage.name}...`;
  elements.sourceText.lang = sourceLanguage.speech;
  elements.resultText.lang = targetLanguage.speech;
  document.documentElement.lang = source === "chinese" ? "en" : "zh-CN";
}

function setStatus(message = "") {
  elements.statusMessage.textContent = message;
}

function showResult(text) {
  translatedText = text;
  elements.resultText.textContent = text;
  elements.playButton.disabled = !text;
  elements.copyButton.disabled = !text;
  elements.resultNote.textContent = text ? "Translation ready" : "Ready when you are";
}

function setBusy(isBusy) {
  elements.translateButton.disabled = isBusy;
  elements.translateButton.querySelector("span").textContent = isBusy ? "Translating..." : "Translate";
  elements.resultNote.textContent = isBusy ? "Finding the right words..." : translatedText ? "Translation ready" : "Ready when you are";
}

function updateCharacterCount() {
  elements.characterCount.textContent = `${elements.sourceText.value.length} / 500`;
}

async function translateText({ playAudio = true } = {}) {
  const text = elements.sourceText.value.trim();
  if (!text) {
    setStatus("Enter a phrase or tap Speak to get started.");
    elements.sourceText.focus();
    return;
  }

  if (requestController) requestController.abort();
  requestController = new AbortController();
  const currentRequest = ++requestNumber;
  setBusy(true);
  setStatus("");

  const pair = `${LANGUAGES[source].translation}|${LANGUAGES[getTarget()].translation}`;
  const params = new URLSearchParams({ q: text, langpair: pair });

  try {
    const response = await fetch(`https://api.mymemory.translated.net/get?${params}`, {
      signal: requestController.signal,
    });
    if (!response.ok) throw new Error(`Translation service returned ${response.status}.`);

    const data = await response.json();
    if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
      throw new Error(data.responseDetails || "The translation service could not translate that phrase.");
    }
    if (currentRequest !== requestNumber) return;

    const result = data.responseData.translatedText;
    showResult(result);
    if (playAudio) speak(result);
  } catch (error) {
    if (error.name === "AbortError") return;
    if (currentRequest === requestNumber) {
      setStatus(error.message || "Translation failed. Please try again.");
      elements.resultNote.textContent = "Translation unavailable";
    }
  } finally {
    if (currentRequest === requestNumber) setBusy(false);
  }
}

function speak(text = translatedText) {
  if (!text) return;
  if (!("speechSynthesis" in window)) {
    setStatus("Audio playback is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANGUAGES[getTarget()].speech;
  utterance.rate = 0.92;
  utterance.onerror = () => setStatus("Audio playback could not start. Check your device's sound settings.");
  window.speechSynthesis.speak(utterance);
}

function stopListening() {
  if (recognition && isListening) recognition.stop();
  isListening = false;
  elements.micButton.classList.remove("is-listening");
  elements.micLabel.textContent = "Speak";
}

function startListening() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setStatus("Speech recognition is not available in this browser. You can type your phrase instead.");
    return;
  }
  if (isListening) {
    stopListening();
    return;
  }

  setStatus("");
  recognition = new SpeechRecognition();
  recognition.lang = LANGUAGES[source].speech;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    isListening = true;
    elements.micButton.classList.add("is-listening");
    elements.micLabel.textContent = "Listening...";
    elements.inputHint.textContent = "Tap again to stop";
  };
  recognition.onresult = (event) => {
    const phrase = event.results[0][0].transcript;
    elements.sourceText.value = phrase.slice(0, 500);
    updateCharacterCount();
    translateText({ playAudio: true });
  };
  recognition.onerror = (event) => {
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      setStatus("Microphone access was blocked. Allow microphone access in your browser settings.");
    } else if (event.error !== "no-speech" && event.error !== "aborted") {
      setStatus(`Speech recognition error: ${event.error}. You can type your phrase instead.`);
    }
  };
  recognition.onend = () => {
    isListening = false;
    elements.micButton.classList.remove("is-listening");
    elements.micLabel.textContent = "Speak";
    elements.inputHint.textContent = `Tap to speak in ${LANGUAGES[source].name}`;
  };

  try {
    recognition.start();
  } catch {
    setStatus("Could not start the microphone. Please try again.");
  }
}

elements.swapButton.addEventListener("click", () => {
  stopListening();
  if (requestController) requestController.abort();
  requestNumber += 1;
  const oldSource = elements.sourceText.value;
  elements.sourceText.value = translatedText;
  showResult(oldSource);
  source = getTarget();
  setLanguages();
  updateCharacterCount();
  setStatus("");
});

elements.micButton.addEventListener("click", startListening);
elements.translateButton.addEventListener("click", () => translateText());
elements.playButton.addEventListener("click", () => speak());
elements.sourceText.addEventListener("input", updateCharacterCount);
elements.sourceText.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") translateText();
});
elements.copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(translatedText);
    elements.resultNote.textContent = "Copied to clipboard";
    window.setTimeout(() => {
      if (elements.resultNote.textContent === "Copied to clipboard") {
        elements.resultNote.textContent = "Translation ready";
      }
    }, 1600);
  } catch {
    setStatus("Could not access the clipboard. Select and copy the translation instead.");
  }
});

setLanguages();
updateCharacterCount();
