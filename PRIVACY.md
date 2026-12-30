# Privacy Policy — cloudFM

**Last updated:** December 30, 2026

**cloudFM** is a browser extension designed to enhance the SoundCloud web player with real-time audio processing, synced & fullscreen lyrics, custom themes, true shuffle, per-track trimming, and a floating Picture-in-Picture controller.

## Data Collection
**cloudFM does not collect, store on external servers, sell, or share any personal user data.**

- No user accounts, telemetry, analytics, ads, or tracking scripts are used.
- All audio processing (`AudioWorklet` DSP, EQ, Radio FM, reverb, speed, crossfade) runs **100% locally** inside your browser.
- All settings, themes, custom presets, per-track trims, cached lyrics, and Picture-in-Picture window preferences are stored **strictly locally** in your browser (`localStorage`, `IndexedDB`, and `chrome.storage.local`) and can be erased at any time via **Settings → Delete cache**.

## External Requests
To provide optional metadata features, cloudFM sends only the **public track title, artist name, or lyric lines** directly from your browser to third-party public services when needed:

- **Lyrics lookup:** `lrclib.net`, `genius.com`, `music.163.com`, `lyrics.kugou.com`, `api.lyrics.ovh`
- **On-demand lyrics translation & phonetic transliteration (when clicked):** `translate.googleapis.com`, `clients5.google.com`
- **Optional BPM detection (off by default):** `api.deezer.com`, `songbpm.com`

No SoundCloud credentials, authentication tokens, browsing history, or personally identifiable information are ever sent to these services.

## Permissions Used
- **`tabs`**: Used to locate and focus the active SoundCloud tab so the extension popup and floating Picture-in-Picture player can control playback across tabs.
- **`scripting`**: Used only when you explicitly turn on Picture-in-Picture mode, to inject the borderless floating mini-player into the active tab.
- **`storage`**: Used locally (`chrome.storage.local`) to remember Picture-in-Picture state/window bounds and whether the first-install tutorial has been shown.
- **Host permissions**: Used to integrate with `soundcloud.com`, fetch lyrics/translations/phonetics/BPM from the public endpoints listed above, and allow the user-activated Picture-in-Picture overlay to follow across tabs.

## Contact
For questions or privacy requests, please open an issue on the official repository:  
https://github.com/ysn-e2k/cloudFM/issues
