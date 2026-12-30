# Changelog

All notable changes to **cloudFM** are documented in this file.

## [1.1.0] — 2026-12-30

### Added
- **7 Custom Themes** synced across the main SoundCloud panel, browser popup, and floating PiP window:
  - **SoftSignal Y2K** — glossy aero-green & candy-pink Y2K styling.
  - **Le FLEUR\* Pastel** — warm botanical pastel palette.
  - **Win95.exe** — classic beveled Windows 95 chrome with tactile pressed states and dashed blue EQ lines.
  - **Winamp Cyber** — metallic brushed-steel & glowing cyber accents.
  - **Animatrix** — weathered industrial rust & toxic phosphor green.
  - **Liquid Glass** — minimalist Apple iOS 26–style frosted glass with sliding elastic tab/mode capsules, liquefying range sliders, and springy green switches.
  - **Hologram HUD** — animated translucent cyan sci-fi HUD.
- **Fullscreen Synced Lyrics** (Apple Music–style):
  - Launched from the fullscreen icon right next to the Lyrics header.
  - Static multi-region cover-art diffused color backdrop (zero fake color tinting, zero drift).
  - Ultra-crisp synced lyrics with unclipped active-line glow and hover-only scrollbar.
  - Centered cover art with Title/Artist, inline timeline, volume popover, `···` Repeat/Shuffle menu, Prev/Play/Next controls, lyrics visibility mic toggle, and floating `文A` Translate / Phonetic tray.
  - Side-aware layout: automatically mirrors lyrics and corner actions to the left or right to match where the main panel was docked.
- **Phonetic Lyrics Transliteration**:
  - One-click **Phonetic** button next to Translate (in both the panel and fullscreen view) that converts lyrics into phonetic pronunciation for your selected app language (supporting Latin, Korean, Japanese, Chinese, Arabic, Russian, Hindi, Thai, and more).
- **Synced Repeat Button (`Off → Repeat 1 → Repeat All`)**:
  - Added to the main SoundCloud deck, popup, floating PiP, and fullscreen lyrics `···` menu, fully synced with SoundCloud's native repeat control.
- **Resizable Main Panel + Compact Mode + 4-Corner Magnetic Snap**:
  - Corner resize handle (`320px–540px` wide, `300px–900px` tall) with unified PiP-style top drag bar.
  - Automatic compact deck layout below `372px` (repositioned BPM badge, volume under timeline, icon-only Original/Radio toggle, half-hidden edge-anchored vinyl disc).
  - 4-corner docking (top-left, top-right, bottom-left, bottom-right) when resized to compact height.
- **Hover-Only Lyrics Scrollbar**:
  - Themed scrollbar on panel, popup/PiP, and fullscreen lyrics that stays invisible at rest and appears smoothly on hover without layout shift.

### Changed & Optimized
- **Audio DSP & Worklet Performance**:
  - Pre-folded output trim into multiband compressor make-up gains, moved DSP scratch/delay buffers to `Float32Array`, added flat-EQ fast path, and halved `LivePlatter` ring buffer memory (`10s`).
  - Tuned default `Slowed + Reverb` and `Nightcore` reverb presets to `12%`.
  - Refined default SoundCloud dark theme colors (`#121212` surface, true `#ff5500` orange, cleaner disc shadow and flat play button).
- **UI & Background Efficiency**:
  - Reduced `AnalyserNode` FFT size from `2048` to `1024`, paused live meters/vinyl/LivePlatter recording and CSS animations when hidden or in fullscreen lyrics, and throttled non-animated tabs.
  - Expanded `MutationObserver` noise filtering (`250ms` debounce), throttled page painting (`15s` with no-op fast path), and streamlined popup/PiP polling.

### Fixed
- Fixed panel initialization crash (`ReferenceError` on fullscreen container binding during left-dock startup) that could trigger `Erreur panneau` and leave a duplicate window on retry, and added atomic mount/cleanup guards.
- Fixed Win95 button press alignment, queue top-item hover border clipping, vinyl disc right-edge anchoring at large/small widths, and Liquid Glass slider fill-to-thumb centering.

---

## [1.0.0] — 2026-12-29

### Added
- Initial release of **cloudFM** (Manifest V3) for SoundCloud.
- Real-time `AudioWorklet` Radio FM DSP, 6-point & 20-band Advanced EQ, vinyl scratch, crossfade, and built-in/custom presets.
- Multi-source synced lyrics (LRCLIB, Genius, NetEase, KuGou, Lyrics.ovh) with live 14-language translation.
- True Shuffle with session resume, enhanced queue, per-track waveform trimming, mutual Friends page, live BPM badge, Ultra Performance mode, 14 languages (incl. Arabic RTL), Import/Export, browser popup, and borderless floating PiP.
