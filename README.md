# 译: Multilingual Voice Translator

A lightweight browser app for multilingual conversations with Chinese. The
lower chat is always Chinese; use the language menu in the upper chat to choose
English, Malay, Japanese, Korean, Spanish, French, German, or Russian. Each turn
is translated into the other language and read aloud. Both panels keep the same
conversation order while the page is open. Tap a message field to open your
phone's keyboard. Use the keyboard microphone for voice dictation, then submit
to translate and play the result.

## Run it

Open `index.html` in a current browser, or serve this directory over localhost:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

For voice dictation, tap the microphone key on the on-screen keyboard. The app
cannot directly start your phone keyboard's microphone; availability depends on
your device, keyboard language, and dictation settings.

The provided logo is included as the page favicon, iPhone home-screen touch
icon, and installed web app icon. After publishing an updated version, remove
the old home-screen shortcut and add the site to the home screen again if iOS
continues showing its cached icon.

## Services and privacy

- Translation requests are sent to the MyMemory translation API.
- Sichuan dialect is not included because the current translation service does
  not offer a separate Sichuan dialect option.
- Voice dictation is provided by your phone's keyboard and its speech service.
- Spoken output uses the browser's built-in speech synthesis.

The app does not save conversation history after the page is closed. Avoid
entering sensitive or confidential information; translation and speech
recognition are handled by third-party services and their policies apply.
