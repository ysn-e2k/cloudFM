[README.md](https://github.com/user-attachments/files/36977849/README.md)
<div align="center">

<img src="assets/icon.png" alt="cloudFM logo" width="92" height="92" />

# cloudFM

**All-in-one audio & UX enhancement extension for SoundCloud.**  
Real-time Radio FM DSP, 20-band EQ, synced & translated lyrics, true shuffle, per-track trimming, and borderless floating Picture-in-Picture across any tab.

![Manifest V3](https://img.shields.io/badge/Manifest-V3-ff5500?style=flat-square)
![Chromium](https://img.shields.io/badge/Browser-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20Opera-242628?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-14%20(incl.%20RTL)-242628?style=flat-square)
![Theme](https://img.shields.io/badge/Theme-Auto%20Dark%20%2F%20Light-242628?style=flat-square)

<br />

<img src="assets/screenshots/radio-fm.jpg" alt="cloudFM Radio FM & Play Shuffle on SoundCloud" width="100%" />

</div>

---

## Features

### Real-Time Audio Engine (`AudioWorklet`)
- **Radio FM DSP** — 5-band multiband compressor, automatic gain control (AGC), de-esser, stereo width, studio/deep voice enhancer, lookahead limiter, and live L/R VU & 6-band gain-reduction meters.
- **Speed, Reverb & Muffle** — Vinyl-style pitch-linked speed (`-15%` to `+15%`), stereo reverb with room size control, and muffle filter.
- **Built-in & Custom Presets** — Ready-to-use `Radio FM`, `Slowed + Reverb`, `Nightcore`, `Party Bathroom`, `Studio Clean`, and `Club Bass` presets, plus unlimited custom named presets.
- **6-Point & 20-Band Equalizer** — Smooth 6-point spline view directly in the panel, plus a full 10/20-band **Advanced EQ** with preamp, octave width coupling, auto gain, curve shaping tools, and custom presets.
- **Interactive Vinyl Scratch & Crossfade** — Spin or scratch the disc directly, and enable smooth simultaneous crossfade transitions (`0.5s – 12s`) between tracks.

### Synced Lyrics & Live Translation
- **Multi-Source Lookup** — Fast parallel search across LRCLIB, Genius, NetEase, KuGou, and Lyrics.ovh.
- **Smooth Sync & Calibration** — GPU-smooth scrolling, expandable full-height lyrics view, one-click line sync, and fine offset adjustment.
- **Instant Translation** — Translate lyrics on the fly into your selected app language with one click.

### True Shuffle, Queue & Per-Track Trim
- **True Shuffle** — Genuine full-library random shuffle on your Likes, single or combined Playlists, artist Tracks, and Reposts, with session resume.
- **Enhanced Queue** — Dimmed playback history, animated 4-bar now-playing indicator, drag-to-reorder upcoming tracks, smooth auto-scroll, and a floating jump-to-current button.
- **Per-Track Trimming** — Visual waveform Start/End trimmer saved per track so intros and outros skip automatically.

### Popup & Borderless Floating PiP
- **Control From Anywhere** — Click the `cloudFM` extension icon on any website to view Next up, Synced Lyrics, or tweak Radio settings without switching tabs.
- **Borderless PiP Window** — Pop out a sleek floating mini-player that follows you across tabs, freely movable from the full-width 6-dot top bar and resizable from the top-left corner (`320×240` to `560×780`).

### Native SoundCloud Polish & Performance
- **Auto Dark / Light Sync** — Matches SoundCloud's theme automatically across the panel, popup, and PiP window.
- **Mutual Friends Page** — Adds a native-styled **Friends** tab on your profile showing mutual followers (can be toggled in Settings).
- **Live BPM Badge** — Optional metronome BPM badge next to the track title (SoundCloud / Deezer / SongBPM), updated live with playback speed.
- **Ultra Performance Mode** — Strips SoundCloud down to a lightweight minimal player for lowest CPU/GPU/RAM usage while gaming or running in the background, with optional side lyrics.
- **Workflow & Ergonomics** — Global `Space` play/pause, draggable left/right panel with velocity snap, keyboard-editable parameter values, mouse-wheel tuning on sliders/presets/knobs, toggleable knobs vs. sliders, Reduce Motion, idle opacity (`0% – 90%`), **14 languages** (with full Arabic RTL), and **Import / Export / Delete Cache**.

---

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/synced-lyrics.jpg" alt="Synced lyrics and Friends tab on SoundCloud" />
      <br />
      <sub><b>Synced Lyrics &amp; Profile Friends</b> — Dockable left/right panel with live synced lyrics</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/pip-mode.jpg" alt="Borderless floating PiP mode over X/Twitter" />
      <br />
      <sub><b>Borderless Floating PiP</b> — Move &amp; resize freely over any website</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/lyrics-translate.jpg" alt="One-click lyrics translation" height="460" />
      <br />
      <sub><b>Instant Lyrics Translation</b> — One-click translation into any of the 14 UI languages</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/trim.jpg" alt="Per-track waveform trimmer" height="460" />
      <br />
      <sub><b>Per-Track Waveform Trim</b> — Custom Start/End markers saved per track</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="assets/screenshots/ultra-performance.jpg" alt="Ultra Performance mode with side lyrics" width="100%" />
      <br />
      <sub><b>Ultra Performance Mode</b> — Minimalist low-CPU/GPU player with optional left/right lyrics</sub>
    </td>
  </tr>
</table>

---

## Installation

### Option 1 — From Release ZIP
1. Download and unzip `export/cloudFM-SoundCloud.zip`.
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted `cloudFM-SoundCloud` folder.
5. Open [soundcloud.com](https://soundcloud.com) and click **cloudFM** in the top bar (or the extension icon).

### Option 2 — From Source
```bash
git clone https://github.com/ysn-e2k/cloudFM.git
cd cloudFM
```
Then load the `extension/` folder via **Load unpacked** in `chrome://extensions`.

---

## Building From Source

All extension source files live in `extension-source/`. To rebuild `extension/` and `export/cloudFM-SoundCloud.zip`:

```bash
python extension-source/build_ext.py
```

Requires **Python 3** (standard library only, no external dependencies).

---

## Privacy

- All audio DSP, presets, trims, queue state, and settings run **100% locally** in your browser.
- External requests are made only when looking up lyrics (LRCLIB, Genius, NetEase, KuGou, Lyrics.ovh), translating lyrics on demand, or fetching optional BPM metadata (Deezer, SongBPM).
- No analytics, no tracking, no external account required.
