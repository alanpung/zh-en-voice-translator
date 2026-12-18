# 译: Chinese-English Voice Translator

A lightweight browser app for two-way Chinese-English conversations. English
messages appear in the upper chat and Chinese messages in the lower chat. Speak
or type in either panel; each turn is translated into the other panel and read
aloud in the listener's language. Both panels keep the same conversation order
while the page is open. Press and hold a microphone button to speak; release it
to translate and play the result.

## Run it

Open `index.html` in a current browser, or serve this directory over localhost:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

Microphone access requires a secure context: use `localhost` or deploy over
HTTPS, and allow microphone access when prompted. Speech recognition support
depends on the browser; typing remains available if it is not supported.

## Services and privacy

- Translation requests are sent to the MyMemory translation API.
- Speech recognition is provided by the browser and may use that browser's
  speech service. The app only starts recognition while you press and hold a
  microphone button.
- Spoken output uses the browser's built-in speech synthesis.

The app does not save conversation history after the page is closed. Avoid
entering sensitive or confidential information; translation and speech
recognition are handled by third-party services and their policies apply.
