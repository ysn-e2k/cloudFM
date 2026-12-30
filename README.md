<div align="center">

<img src="assets/icon.png" alt="cloudFM logo" width="92" height="92" />

# cloudFM

**All-in-one audio, lyrics, themes & UX enhancement extension for SoundCloud.**  
Real-time Radio FM DSP, 20-band EQ, Apple Music–style fullscreen synced lyrics with live translation & phonetics, 7 custom themes, true shuffle, repeat, per-track trimming, and borderless floating Picture-in-Picture across any tab.

![Version](https://img.shields.io/badge/Version-1.1.0-ff5500?style=flat-square)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-242628?style=flat-square)
![Chromium](https://img.shields.io/badge/Browser-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20Opera-242628?style=flat-square)
![Themes](https://img.shields.io/badge/Themes-Auto%20%2B%207%20Custom-242628?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-14%20(incl.%20RTL)-242628?style=flat-square)

<br />

<img src="assets/screenshots/radio-fm.jpg" alt="cloudFM Radio FM & Play Shuffle on SoundCloud" width="100%" />

</div>

---

## What's New in v1.1.0

- **7 Custom Themes (+ Auto Dark / Light)** — `SoftSignal Y2K`, `Le FLEUR* Pastel`, `Win95.exe`, `Winamp Cyber`, `Animatrix`, `Liquid Glass` (iOS 26–style sliding glass capsules & liquefying controls), and `Hologram HUD`, synced across the main panel, popup, and PiP.
- **Fullscreen Synced Lyrics** — Apple Music–style fullscreen view launched directly next to Lyrics, with a static diffused cover-art color backdrop, sharp active-line glow, under-cover player/volume/repeat/shuffle controls, side-aware mirroring (follows left/right panel dock), and a floating **Translate / Phonetic** menu.
- **Phonetic Lyrics** — One-click **Phonetic** mode next to Translate that converts foreign-script lyrics into readable phonetics tailored to your selected app language (e.g., Korean, Japanese, Arabic, Russian, or Chinese into English/French phonetics and vice versa).
- **Synced Repeat Button** — Full `Off → Repeat 1 → Repeat All` control synced directly with SoundCloud across the main panel, popup, PiP, and fullscreen lyrics.
- **Resizable Panel, Compact Deck & 4-Corner Docking** — Resize the SoundCloud panel freely (`320×300` up to `540×900`) from the top-corner handle with an adaptive compact deck (`< 372px`), 4-corner magnetic snapping (top/bottom, left/right), unified PiP-style drag bar, and hover-only lyrics scrollbars.
- **Full-Stack Performance Overhaul** — Faster `AudioWorklet` DSP (`Float32Array` buffers, flat-EQ fast path, folded trim gains, halved scratch-platter memory), automatic pause of meters/vinyl/animations when hidden or in fullscreen lyrics, reduced FFT & DOM observer overhead, and lighter popup/PiP polling.

See [CHANGELOG.md](CHANGELOG.md) for the complete release history.

---

## Features

### Real-Time Audio Engine (`AudioWorklet`)
- **Radio FM DSP** — 5-band multiband compressor, automatic gain control (AGC), de-esser, stereo width, studio/deep voice enhancer, lookahead limiter, and live L/R VU & 6-band gain-reduction meters.
- **Speed, Reverb & Muffle** — Vinyl-style pitch-linked speed (`-15%` to `+15%`), stereo reverb with room size control, and muffle filter.
- **Built-in & Custom Presets** — Ready-to-use `Radio FM`, `Slowed + Reverb`, `Nightcore`, `Party Bathroom`, `Studio Clean`, and `Club Bass` presets, plus unlimited custom named presets.
- **6-Point & 20-Band Equalizer** — Smooth 6-point spline view directly in the panel, plus a full 10/20-band **Advanced EQ** with preamp, octave width coupling, auto gain, curve shaping tools, and custom presets.
- **Interactive Vinyl Scratch & Crossfade** — Spin or scratch the disc directly, and enable smooth simultaneous crossfade transitions (`0.5s – 12s`) between tracks.

### Synced Lyrics, Fullscreen View, Translation & Phonetics
- **Multi-Source Lookup** — Fast parallel search across LRCLIB, Genius, NetEase, KuGou, and Lyrics.ovh.
- **Fullscreen Synced Lyrics** — Distraction-free Apple Music–style fullscreen lyrics with cover-art diffused lighting, crisp non-blurred typography, integrated playback/volume/repeat/shuffle controls, and automatic left/right layout mirroring.
- **Smooth Sync, Calibration & Hover Scrollbar** — GPU-smooth scrolling, expandable full-height lyrics view, clean hover-only scrollbar, one-click line sync, and fine offset adjustment.
- **Instant Translation & Phonetics** — Translate lyrics into your selected language or switch to **Phonetic** pronunciation in one click across all 14 languages.

### 7 Custom Themes + Auto Sync
- **Auto Dark / Light** — Automatically matches SoundCloud's dark or light mode.
- **Custom Themes** — Choose from **SoftSignal Y2K**, **Le FLEUR\* Pastel**, **Win95.exe**, **Winamp Cyber**, **Animatrix**, **Liquid Glass**, and **Hologram HUD** in Settings — synced live across the SoundCloud panel, browser popup, and floating PiP window.

### True Shuffle, Repeat, Queue & Per-Track Trim
- **True Shuffle** — Genuine full-library random shuffle on your Likes, single or combined Playlists, artist Tracks, and Reposts, with session resume.
- **Synced Repeat** — Toggle `Off`, `Repeat 1`, or `Repeat All` directly from the main panel, popup, PiP, or fullscreen lyrics.
- **Enhanced Queue** — Dimmed playback history, animated 4-bar now-playing indicator, drag-to-reorder upcoming tracks, smooth auto-scroll, and a floating jump-to-current button.
- **Per-Track Trimming** — Visual waveform Start/End trimmer saved per track so intros and outros skip automatically.

### Resizable Panel, Popup & Borderless Floating PiP
- **Resizable 4-Corner Panel** — Drag the top bar to dock left/right (or snap to any of the 4 screen corners when resized compact) and resize cleanly down to a compact `320px` mini-deck.
- **Control From Anywhere** — Click the `cloudFM` extension icon on any website to view Next up, Synced Lyrics, or tweak Radio settings without switching tabs.
- **Borderless PiP Window** — Pop out a sleek floating mini-player that follows you across tabs, freely movable from the top drag bar and resizable from the top-left corner (`320×240` to `560×780`).

### Native SoundCloud Polish & Performance
- **Mutual Friends Page** — Adds a native-styled **Friends** tab on your profile showing mutual followers (can be toggled in Settings).
- **Live BPM Badge** — Optional metronome BPM badge next to the track title (SoundCloud / Deezer / SongBPM), updated live with playback speed.
- **Ultra Performance Mode** — Strips SoundCloud down to a lightweight minimal player for lowest CPU/GPU/RAM usage while gaming or running in the background, with optional side lyrics.
- **Workflow & Ergonomics** — Global `Space` play/pause, keyboard-editable parameter values, mouse-wheel tuning on sliders/presets/knobs, toggleable knobs vs. sliders, Reduce Motion, idle opacity (`0% – 90%`), **14 languages** (with full Arabic RTL), and **Import / Export / Delete Cache**.

---

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="assets/screenshots/custom-themes.jpg" alt="7 Custom Themes including Liquid Glass, Hologram HUD, Win95.exe, SoftSignal Y2K, Animatrix, Winamp Cyber and Le FLEUR* Pastel" width="100%" />
      <br />
      <sub><b>Custom Themes (7 Custom + Auto Dark / Light)</b> — Synced live across SoundCloud, popup &amp; floating PiP</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/fullscreen-lyrics.jpg" alt="Apple Music-style Fullscreen Synced Lyrics with cover-art ambient lighting and Translate/Phonetic tray" width="100%" />
      <br />
      <sub><b>Fullscreen Synced Lyrics</b> — Cover-art ambient lighting, inline controls &amp; floating Translate / Phonetic</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/phonetic-compact.jpg" alt="Phonetic lyrics mode, synced Repeat button, and resizable 4-corner compact deck in Liquid Glass" width="100%" />
      <br />
      <sub><b>Phonetic Lyrics, Repeat &amp; Compact Deck</b> — 14-language phonetics, synced Repeat &amp; 4-corner resizable mini-deck</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/synced-lyrics.jpg" alt="Synced lyrics and Mutual Friends tab on SoundCloud" width="100%" />
      <br />
      <sub><b>Synced Lyrics &amp; Mutual Friends</b> — Dockable left/right panel with live synced lyrics</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/pip-mode.jpg" alt="Borderless floating PiP mode over X/Twitter" width="100%" />
      <br />
      <sub><b>Borderless Floating PiP</b> — Move &amp; resize freely over any website</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/lyrics-translate.jpg" alt="Live lyrics translation and per-track waveform trim" width="100%" />
      <br />
      <sub><b>Live Translation &amp; Per-Track Trim</b> — One-click lyrics translation/phonetics (14 languages) &amp; waveform trim</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/ultra-performance.jpg" alt="Ultra Performance mode with side lyrics" width="100%" />
      <br />
      <sub><b>Ultra Performance Mode</b> — Minimalist low-CPU/GPU player with optional left/right lyrics</sub>
    </td>
  </tr>
</table>

---

## Installation

### Option 1 — From Release ZIP (Recommended)
1. Download and unzip `cloudFM-SoundCloud.zip` from the [Latest Release](https://github.com/ysn-e2k/cloudFM/releases/latest).
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted `cloudFM-SoundCloud` folder.
5. Open [soundcloud.com](https://soundcloud.com) and click **cloudFM** in the top bar (or the extension icon).

### Option 2 — Build From Source
```bash
git clone https://github.com/ysn-e2k/cloudFM.git
cd cloudFM
python build_ext.py
```
Requires **Python 3** (standard library only, no external dependencies).  
Then load the generated `extension/` folder via **Load unpacked** in `chrome://extensions`.

---

## Privacy

- All audio DSP, presets, trims, queue state, themes, and settings run **100% locally** in your browser.
- External requests are made only when looking up lyrics (LRCLIB, Genius, NetEase, KuGou, Lyrics.ovh), translating or transliterating lyrics on demand, or fetching optional BPM metadata (Deezer, SongBPM).
- No analytics, no tracking, no external account required.

See [PRIVACY.md](PRIVACY.md) for the full privacy policy.
