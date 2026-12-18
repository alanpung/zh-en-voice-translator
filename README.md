# Lingua: Chinese-English Voice Translator

A lightweight browser app for two-way Chinese-English conversations. Speak or
type in either language, see the translation, and hear it spoken aloud.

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
  speech service. The app only starts recognition after you tap **Speak**.
- Spoken output uses the browser's built-in speech synthesis.

The app does not store conversation history. Avoid entering sensitive or
confidential information; translation and speech recognition are handled by
third-party services and their policies apply.
