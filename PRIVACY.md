# Privacy Policy — cloudFM

**Last updated:** January 1, 2027

**cloudFM** is a browser extension designed to enhance the SoundCloud web player with real-time audio processing, synced & fullscreen lyrics, custom themes, true shuffle, per-track trimming, and a floating Picture-in-Picture controller.

## Data Collection
**cloudFM does not collect, store on external servers, sell, or share any personal user data.**

- No user accounts, telemetry, analytics, ads, or tracking scripts are used.
- All audio processing (`AudioWorklet` DSP, EQ, Radio FM, reverb, speed, crossfade) runs **100% locally** inside your browser.
- All settings, themes, custom presets, per-track trims, cached lyrics, and Picture-in-Picture window preferences are stored **strictly locally** in your browser (`localStorage`, `IndexedDB`, and `chrome.storage.local`) and can be erased at any time via **Settings → Delete cache**.

## External Requests
To provide optional metadata features, cloudFM sends only the **public track title, artist name, lyric lines, or search words** directly from your browser to third-party public services when needed:

- **Lyrics lookup:** `lrclib.net`, `genius.com`, `music.163.com`, `lyrics.kugou.com`, `api.lyrics.ovh`
- **On-demand lyrics translation & phonetic transliteration (when clicked):** `translate.googleapis.com`, `clients5.google.com`
- **Optional BPM detection (off by default):** `api.deezer.com`, `songbpm.com`
- **Free source for a Go+ or country-blocked track** (full edition only, when **Go-** is on, off by default, or when you click **Find alternative** on such a track): `api.audius.co`, `www.youtube.com`. If the track plays from YouTube, it does so in YouTube's official embedded player (`www.youtube-nocookie.com`), which is loaded in the page but not shown, and is subject to Google's privacy policy. To check that a free upload is the same recording, cloudFM compares the public waveforms SoundCloud provides.
- **Smart search** (on by default, can be switched off in **Settings → General**): the words you type are searched on SoundCloud as usual. When none of SoundCloud's results is a clear match, they are also sent to `www.youtube.com`, to work out the title you meant.
- **Skip AI tracks** (off by default): the public comments and uploader profile of the playing track are read from SoundCloud itself, and its sound is analysed in your browser. Nothing is sent anywhere else.
- **Track downloads** (full edition only, when you click **Download**): the audio and cover come from SoundCloud's own servers and the file is assembled in your browser. Nothing is sent anywhere else.
- **Interface fonts:** `fonts.googleapis.com`, `fonts.gstatic.com`. Google receives your IP address, as with any web request, but nothing about what you listen to.

No SoundCloud credentials, authentication tokens, browsing history, or personally identifiable information are ever sent to these services.

## Permissions Used
- **`tabs`**: Used to locate and focus the active SoundCloud tab so the extension popup and floating Picture-in-Picture player can control playback across tabs.
- **`scripting`**: Used only when you explicitly turn on Picture-in-Picture mode, to inject the borderless floating mini-player into the active tab.
- **`storage`**: Used locally (`chrome.storage.local`) to remember Picture-in-Picture state/window bounds and whether the first-install tutorial has been shown.
- **`declarativeNetRequestWithHostAccess`** (full edition only): Used by **Go- → Block ads** to refuse requests to advertising servers when they come from a SoundCloud page. The browser applies the rule itself; cloudFM does not see or record your requests, and other websites are not affected. The rule is removed when the option is off.
- **`cookies`** (full edition only): Used to save and restore the SoundCloud sessions of the accounts you add. These sessions are kept in `chrome.storage.local` on your computer and are only ever sent to SoundCloud. Anyone with access to your browser profile could use them, so remove an account from the list if you share the computer.
- **Host permissions**: Used to integrate with `soundcloud.com`, fetch lyrics/translations/phonetics/BPM and free sources from the public endpoints listed above, and allow the user-activated Picture-in-Picture overlay to follow across tabs.

## Contact
For questions or privacy requests, please open an issue on the official repository:  
https://github.com/ysn-e2k/cloudFM/issues
