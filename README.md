<div align="center">

<img src="assets/icon.png" alt="cloudFM logo" width="92" height="92" />

# cloudFM

**All-in-one audio, lyrics, themes & UX enhancement extension for SoundCloud.**  
Real-time Radio FM DSP, 20-band EQ, Apple Music–style fullscreen synced lyrics with live translation & phonetics, 9 custom themes, smart search, true shuffle, repeat, per-track trimming, and borderless floating Picture-in-Picture across any tab.

![Version](https://img.shields.io/badge/Version-1.2.0-ff5500?style=flat-square)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-242628?style=flat-square)
![Browsers](https://img.shields.io/badge/Browser-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20Opera%20%7C%20Firefox-242628?style=flat-square)
![Themes](https://img.shields.io/badge/Themes-Auto%20%2B%209%20Custom-242628?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-14%20(incl.%20RTL)-242628?style=flat-square)

<br />

<img src="assets/readme/01-overview.webp" alt="cloudFM: SoundCloud, upgraded. Radio FM, synced lyrics, 9 themes and true shuffle" width="100%" />

</div>

---

# [Download cloudFM](https://github.com/ysn-e2k/cloudFM/releases)

---

## What's New in v1.2.0

- **Two new themes** — **Persona 5** and **Sweet Lace**, for 9 in total.
- **Smart search** — Finds the right track despite typos or half-remembered titles. Can be switched off.
- **All your likes at once** — The full list is there right away, and the filter finds everything on the first try.
- **Shuffle anyone's likes**, even 50,000 of them: it starts within seconds.
- **Search bars** on other people's likes and on artists' tracks and albums.
- **Much lighter** — 34 to 83 % less processor and graphics time with the panel open, depending on the tab and theme.
- **Skip AI tracks** always moves on to the next track, never just pauses. It also listens to what people say in the comments, and never judges a track by its title.
- **Smoother fullscreen lyrics**, always in Liquid Glass.
- **Follows SoundCloud's language** — English when that language is not available.
- **Settings in categories**, a native-looking tutorial, and the radio off by default.
- **GITHUB edition only** — **Go-** (experimental, off by default): free versions of Go+ and country-blocked tracks, an ad blocker that only acts on SoundCloud, and track downloads. Each can be turned off on its own. With a Go+ account, Go+ tracks are left to SoundCloud. Account switching now goes through SoundCloud's own sign-in page, 2FA included.
- **Two editions** — see [Editions](#editions).

See [CHANGELOG.md](CHANGELOG.md) for the complete release history.

---

## Features

### Real-Time Audio Engine (`AudioWorklet`)

<img src="assets/readme/02-radio-eq.webp" alt="Radio FM panel with the 20-band Advanced EQ behind it" width="100%" />

- **Radio FM DSP** — 5-band multiband compressor, automatic gain control (AGC), de-esser, stereo width, studio/deep voice enhancer, lookahead limiter, and live L/R VU & 6-band gain-reduction meters.
- **Speed, Reverb & Muffle** — Vinyl-style pitch-linked speed (`-15%` to `+15%`), stereo reverb with room size control, and muffle filter.
- **Built-in & Custom Presets** — Ready-to-use `Radio FM`, `Slowed + Reverb`, `Nightcore`, `Party Bathroom`, `Studio Clean`, and `Club Bass` presets, plus unlimited custom named presets.
- **6-Point & 20-Band Equalizer** — Smooth 6-point spline view directly in the panel, plus a full 10/20-band **Advanced EQ** with preamp, octave width coupling, auto gain, curve shaping tools, and custom presets.
- **Interactive Vinyl Scratch & Crossfade** — Spin or scratch the disc directly, and enable smooth simultaneous crossfade transitions (`0.5s – 12s`) between tracks.

### Synced Lyrics, Fullscreen View, Translation & Phonetics

<img src="assets/readme/03-fullscreen-lyrics.webp" alt="Fullscreen synced lyrics with the current line highlighted, next to the cover art" width="100%" />

- **Multi-Source Lookup** — Fast parallel search across LRCLIB, Genius, NetEase, KuGou, and Lyrics.ovh.
- **Fullscreen Synced Lyrics** — Distraction-free Apple Music–style fullscreen lyrics with cover-art diffused lighting, crisp non-blurred typography, integrated playback/volume/repeat/shuffle controls, and automatic left/right layout mirroring.
- **Smooth Sync, Calibration & Hover Scrollbar** — GPU-smooth scrolling, expandable full-height lyrics view, clean hover-only scrollbar, one-click line sync, and fine offset adjustment.
- **Instant Translation & Phonetics** — Translate lyrics into your selected language or switch to **Phonetic** pronunciation in one click across all 14 languages.

### 9 Custom Themes + Auto Sync

<img src="assets/readme/04-themes.webp" alt="The cloudFM panel in different themes, fanned out like cards" width="100%" />

- **Auto Dark / Light** — Automatically matches SoundCloud's dark or light mode.
- **Custom Themes** — Choose from **SoftSignal Y2K**, **Le FLEUR\* Pastel**, **Win95.exe**, **Winamp Cyber**, **Animatrix**, **Liquid Glass**, **Hologram HUD**, **Persona 5**, and **Sweet Lace** in Settings — synced live across the SoundCloud panel, browser popup, and floating PiP window.

### True Shuffle, Repeat, Queue & Per-Track Trim

<img src="assets/readme/05-true-shuffle.webp" alt="Play shuffle button on the SoundCloud likes page" width="100%" />

- **True Shuffle** — Genuine full-library random shuffle on your Likes, single or combined Playlists, artist Tracks, and Reposts, with session resume. Works on other people's likes too, even 50,000 of them.
- **All Your Likes at Once** — The full list is there right away with no scrolling, and the filter covers every track.
- **Search Bars** — Search other people's likes and artists' tracks and albums, with SoundCloud's own look.
- **Synced Repeat** — Toggle `Off`, `Repeat 1`, or `Repeat All` directly from the main panel, popup, PiP, or fullscreen lyrics.
- **Enhanced Queue** — Dimmed playback history, animated 4-bar now-playing indicator, drag-to-reorder upcoming tracks, smooth auto-scroll, and a floating jump-to-current button.
- **Per-Track Trimming** — Visual waveform Start/End trimmer saved per track so intros and outros skip automatically.

### Smart Search

<img src="assets/readme/07-typo-search.webp" alt="A search full of typos still finds Blinding Lights by The Weeknd" width="100%" />

- **Finds It Anyway** — Typos, missing words, or half-remembered titles still lead to the right track.
- **Your Words Stay One Click Away** — Use "Search instead for…" to get SoundCloud's own results.
- **Optional** — Can be switched off in Settings → General.

### Resizable Panel, Popup & Borderless Floating PiP

<img src="assets/readme/06-floating-pip.webp" alt="Floating cloudFM player with synced lyrics over another website" width="100%" />

- **Resizable 4-Corner Panel** — Drag the top bar to dock left/right (or snap to any of the 4 screen corners when resized compact) and resize cleanly down to a compact `320px` mini-deck.
- **Control From Anywhere** — Click the `cloudFM` extension icon on any website to view Next up, Synced Lyrics, or tweak Radio settings without switching tabs.
- **Borderless PiP Window** — Pop out a sleek floating mini-player that follows you across tabs, freely movable from the top drag bar and resizable from the top-left corner (`320×240` to `560×906`).

### Native SoundCloud Polish & Performance
- **Mutual Friends Page** — Adds a native-styled **Friends** tab on your profile showing mutual followers (can be toggled in Settings).
- **Live BPM Badge** — Optional metronome BPM badge next to the track title (SoundCloud / Deezer / SongBPM), updated live with playback speed.
- **Ultra Performance Mode** — Strips SoundCloud down to a lightweight minimal player for lowest CPU/GPU/RAM usage while gaming or running in the background, with optional side lyrics and no animation at all.
- **Skip AI Tracks** — Optional, in Settings → Experimental: moves on when a track is detected as AI-made, based on its uploader, listeners' comments, and audio analysis. Never on its title.
- **Workflow & Ergonomics** — Global `Space` play/pause, keyboard-editable parameter values, mouse-wheel tuning on sliders/presets/knobs, toggleable knobs vs. sliders, Reduce Motion, idle opacity (`0% – 90%`), **14 languages** (with full Arabic RTL), and **Import / Export / Delete Cache**.

### Go- and Account Switching (GITHUB Edition Only)

<img src="assets/readme/08-full-edition.webp" alt="Settings, Experimental: Go- with Go+ alternatives, Block ads and Download tracks turned on" width="100%" />

**Go-** is experimental and off by default. Turn it on in Settings → Experimental; each option can be turned off on its own.
- **Go+ Alternatives** — A Go+ or country-blocked track plays from a free source instead: another SoundCloud upload, Audius, then YouTube. The Go+ stream itself is never requested, and with a Go+ account those tracks are left to SoundCloud.
- **Block Ads** — Audio ads, ad banners, and upgrade banners, on SoundCloud only.
- **Download Tracks** — A Download button next to Share and in the `•••` menus. Only for tracks that play for free and are not copy-protected. Save only what you have the right to keep.
- **Account Switching** — Change account in one click. Sign-in goes through SoundCloud's own page, 2FA included.

---

<details>
<summary><b>More screenshots</b> (from v1.1.0)</summary>

<br />

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/screenshots/phonetic-compact.jpg" alt="Phonetic lyrics and the compact deck" width="100%" />
      <br />
      <sub><b>Phonetic Lyrics &amp; Compact Deck</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/readme/lyrics-translate.jpg" alt="Lyrics translation and per-track waveform trim" width="100%" />
      <br />
      <sub><b>Translation &amp; Per-Track Trim</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/readme/ultra-performance.jpg" alt="Ultra Performance mode with side lyrics" width="100%" />
      <br />
      <sub><b>Ultra Performance Mode</b></sub>
    </td>
  </tr>
</table>

</details>

---

## Editions

| | STANDARD (web store) | GITHUB (full) |
| --- | :---: | :---: |
| Radio, EQ, lyrics, themes, shuffle, smart search, all likes, floating player… | ✓ | ✓ |
| **Go-**: Go+ alternatives, ad blocker, track downloads | – | ✓ |
| **Account switching** | – | ✓ |
| Chromium folder | `extension-standard/` | `extension/` |
| Chromium ZIP | `cloudFM-Chrome-STANDARD.zip` | `cloudFM-Chrome-GITHUB.zip` |
| Firefox folder | `extension-firefox/` | `extension-firefox-accounts/` |
| Firefox ZIP | `cloudFM-Firefox-STANDARD.zip` | `cloudFM-Firefox-GITHUB.zip` |

The STANDARD edition does not contain the code of Go- or account switching.

---

## Installation

### Option 1 — From Release ZIP (Recommended)
1. Download and unzip `cloudFM-Chrome-GITHUB.zip` (everything) or `cloudFM-Chrome-STANDARD.zip` (web store edition) from the [Latest Release](https://github.com/ysn-e2k/cloudFM/releases/latest).
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted folder.
5. Open [soundcloud.com](https://soundcloud.com) and click **cloudFM** in the top bar (or the extension icon).

### Option 2 — Build From Source
```bash
git clone https://github.com/ysn-e2k/cloudFM.git
cd cloudFM
python build_ext.py
```
Requires **Python 3** (standard library only, no external dependencies).  
Then load the generated `extension-standard/` (web store edition) or `extension/` (full edition) folder via **Load unpacked** in `chrome://extensions`.

### Firefox
The STANDARD edition needs Firefox 140 or newer, the GITHUB edition 128 or newer.

Firefox only installs add-ons signed by Mozilla. An unsigned ZIP is refused with "This add-on could not be installed because it has not been verified."
- **Permanent:** upload `cloudFM-Firefox-GITHUB.zip` (or `cloudFM-Firefox-STANDARD.zip`) to [addons.mozilla.org](https://addons.mozilla.org/developers/addon/submit/distribution), choose **On your own**, then install the signed `.xpi` you get back.
- **To try it now:** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and pick `manifest.json` in the unzipped folder. It is removed when Firefox closes.

---

## Privacy

- All audio DSP, presets, trims, queue state, themes, and settings run **100% locally** in your browser.
- External requests are made only when looking up lyrics (LRCLIB, Genius, NetEase, KuGou, Lyrics.ovh), translating or transliterating lyrics on demand, fetching optional BPM metadata (Deezer, SongBPM), finding a free source for a Go+ track (Audius, YouTube; full edition only), looking up a search that has no clear match on SoundCloud (YouTube, can be switched off), or loading the interface fonts (Google Fonts).
- No analytics, no tracking, no external account required.

See [PRIVACY.md](PRIVACY.md) for the full privacy policy.
