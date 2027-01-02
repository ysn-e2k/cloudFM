# Changelog

All notable changes to **cloudFM** are documented in this file.

## [1.2.0] — 2027-01-02

### Added
- **Two editions, four downloads.** **GITHUB** has everything. **STANDARD** is the web store edition: it has neither Go- nor account switching, and contains none of their code, texts or permissions. Each exists for Chrome and for Firefox.
- **Go-** (GITHUB edition, off by default, Settings → Experimental) is a main switch with three options, each of which can be turned off on its own:
  - **Go+ alternatives**: a Go+ track plays in place from a free source instead of opening the payment page: another SoundCloud upload first, then Audius, then the official YouTube player. The waveform and length are compared with the original before use. The Go+ stream itself is never requested. EQ, radio and speed do not apply to YouTube audio.
  - **Block ads**, on SoundCloud only: audio ads, ad banners and upgrade banners.
  - **Download tracks**: a Download button on track pages, next to Share, and a Download entry in the ••• menus. The file keeps its title, artist and cover. Go+ tracks and copy-protected tracks cannot be downloaded.
- **Country-blocked tracks** (Go- → alternatives) play from a free source too.
- **Find a new alternative** and **Real track** (••• menus, GITHUB edition): pick another version when the one playing is wrong, or open the page of the track you are actually hearing.
- **Smart search**: finds the right track despite typos, missing words or approximate titles. The words as typed stay one click away ("Search instead for…"), and it can be switched off in Settings → General. When none of SoundCloud's results is a clear match, the words are looked up on YouTube to work out the real title.
- **Sweet Lace theme**: gingham, lace, bows and a touch of chocolate, on the panel, popup, floating player, Advanced EQ and Ultra mode.
- **All your likes at once**: the full list is there right away, with no scrolling to load it, and the filter covers every track.
- **Search bar** on someone else's likes, and on artists' tracks and albums. It searches the whole list and looks like SoundCloud's own Filter field.
- **Language: Auto (SoundCloud)**: the extension uses SoundCloud's language, or English when it is not one of ours. A language picked by hand is kept.
- **First-run tutorial** using SoundCloud's own callout.
- **"Lyrics not found"** in fullscreen: the message shows for 3 seconds, fades out, and the cover slides to the middle.
- A small "Want more features ?" note next to the GitHub link, in the STANDARD edition's settings.

### Changed
- **Persona 5 theme** redrawn from scratch on the panel, popup, floating player, Advanced EQ and Ultra mode, with stars falling behind the disc.
- **Skip AI tracks** always moves on to the next track instead of pausing, also at the end of the queue. It moved to Settings → Experimental.
- **AI detection is stricter and smarter.** A title is never used any more ("Ai Se Eu Te Pego" is safe). A track is skipped only when its uploader says it is AI, when several listeners say so in the comments, or when the audio analysis is confident. Tracks uploaded before 2023 are never checked. Tracks flagged by the old title rule are forgotten.
- **Lighter**: with the panel open while music plays, cloudFM uses 34 to 83 % less processor and graphics time than before, depending on the tab and theme.
- **Settings** are grouped into categories with icons, Experimental last, with a plain back arrow next to the title. Scrolling the mouse wheel over the theme list no longer changes the theme.
- **Disable disc spin, smooth lyrics, output level and gain reduction** now all work the same way: off by default, on to disable. Your current choices are kept.
- **Go+ accounts** (GITHUB edition): Go+ tracks are left to SoundCloud. Go- only replaces tracks that are blocked in your country, and the setting says so.
- **••• menus** only show what applies, line up with SoundCloud's own entries, and also work on SoundCloud's new track page.
- **Accounts window** (GITHUB edition): clicking anywhere on an account switches to it; the Switch button is gone.
- **Fullscreen lyrics** always use the Liquid Glass look. Hiding or showing the lyrics slides the cover and fades the lyrics.
- **Ultra Performance** has no animation at all, in any theme, and plain sliders. The popup and floating player follow while it is on.
- **Panel and floating player**: the panel stretches up to the very top of the page; the floating player goes up to 906 px tall and can sit right against the edges of the page.
- **Shuffle on Following** only appears in Library → Following, no longer on profile pages.
- The radio is off after a fresh install.
- **Firefox, STANDARD edition**: the install prompt now lists what is sent to other sites (search terms for smart search, track titles and lyric lines for lyrics and translation). It needs Firefox 140 or newer.

### Fixed
- **Account switching** (GITHUB edition): adding an account or switching to an expired one opens SoundCloud's own sign-in page, including its 2FA step, without reloading or expiring it. The cookie choice is kept, so the consent banner no longer comes back over the sign-in form.
- Shuffle on someone else's likes stopped with "Network error" when SoundCloud refused a single page. It now works around it, and very long lists (50,000 likes) start within seconds while the rest loads.
- Messages shown by the shuffle were always in French.
- The filter on your likes missed some tracks (just liked, or skipped by SoundCloud's own loading) and often needed typing twice.
- ••• menu entries no longer disappear when the menu stays open, and the menu no longer closes when the mouse leaves quickly.
- The shuffle button no longer appears on the Friends page.
- The bottom bar button shows "pause" again while a track plays.
- Persona 5: the cloudFM icon is back in the header, and the EQ stars sit exactly on their points.
- Sweet Lace: the whole disc turns, and it slides under the scalloped edge instead of being cut off.
- Lyrics no longer fade at the very top or bottom, and the scrollbar is never faded.
- The volume thumb of the Liquid Glass theme is a full circle.
- Advanced EQ: the 0 dB line was 8 px off the sliders in most themes.
- The floating player did not open on a SoundCloud tab.
- A setting changed right before reloading the page is no longer lost.
- Screen-reader labels follow the chosen language instead of staying in French.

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
