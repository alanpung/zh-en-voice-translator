# 译: Chinese-English Voice Translator

A lightweight browser app for two-way Chinese-English conversations. English
messages appear in the upper chat and Chinese messages in the lower chat. Speak
or type in either panel; each turn is translated into the other panel and read
aloud in the listener's language. Both panels keep the same conversation order
while the page is open. Tap a microphone button to open the corresponding text
field, then use the microphone on your phone's keyboard for voice dictation.
Submit the message to translate and play the result.

## Run it

Open `index.html` in a current browser, or serve this directory over localhost:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

For voice dictation, use the microphone key on the on-screen keyboard. The app
cannot directly start your phone keyboard's microphone; availability depends on
your device, keyboard language, and dictation settings.

## Services and privacy

- Translation requests are sent to the MyMemory translation API.
- Voice dictation is provided by your phone's keyboard and its speech service.
- Spoken output uses the browser's built-in speech synthesis.

The app does not save conversation history after the page is closed. Avoid
entering sensitive or confidential information; translation and speech
recognition are handled by third-party services and their policies apply.
