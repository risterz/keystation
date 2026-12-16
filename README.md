<div align="center">

<h1>Keystation</h1>

<p><strong>A zero-dependency virtual mechanical keyboard in your browser.</strong><br>
Type, click, or tap to hear real recorded press-and-release switch sounds, compare switches side by side, and customize keycap sets.</p>

<p>
  <a href="https://keystation.pages.dev"><img src="https://img.shields.io/badge/Live_Demo-keystation.pages.dev-ff893e?style=flat-square" alt="Live Demo: keystation.pages.dev" /></a>
  <img src="https://img.shields.io/badge/Zero_Dependencies-HTML_%2F_CSS_%2F_JS-272a2d?style=flat-square" alt="Zero Dependencies: HTML / CSS / JS" />
  <img src="https://img.shields.io/badge/Audio-Web_Audio_API-41464b?style=flat-square" alt="Web Audio API" />
  <img src="https://img.shields.io/badge/Layout-65%25_ANSI_%2B_Mobile-292f3a?style=flat-square" alt="65% ANSI + Mobile" />
  <img src="https://img.shields.io/badge/Audio_Assets-CC_BY_4.0-345a51?style=flat-square" alt="Audio Assets CC BY 4.0" />
</p>

<p><strong><a href="https://keystation.pages.dev">Try Keystation Live →</a></strong></p>

</div>

---

## Highlights

- **Real recorded switch acoustics** — Distinct key-down and key-up samples for **Cherry MX Red (Linear)**, **Cherry MX Brown (Tactile)**, and **Cherry MX Blue (Clicky)**, bundled as compact 32 kHz mono PCM WAV sprite banks.
- **Loudness-matched Switch Compare** — Audition any two switches on the exact same phrase (`TAP` `Space` `Enter` `TAP`) with identical timing and EBU R128 loudness matching (`-30 LUFS` target) so you hear timbre, not volume bias.
- **Spatial & organic audio engine** — Stereo panning across keyboard columns, subtle per-strike pitch/gain variation, soft-clipping wave-shaper limiter for chords, offline pre-decoding before first keypress, and a synthesized Web Audio fallback.
- **65% ANSI desktop + 3-layer mobile layout** — Sculpted responsive CSS keycaps with homing bars (`F`/`J`), CapsLock LED indicator, desktop `Fn` layer, and a touch-friendly compact keyboard (`ABC`, `123`, `#+=`).
- **4 curated keycap sets** — Switch between **Carbon**, **Midnight**, **Grove**, and **Blossom**; theme and sound preferences persist in `localStorage` (`keystation.v1`).
- **Private & lightweight** — No frameworks, no build step, no tracking. Typed text stays strictly in browser memory and clears on refresh.

---

## Switch Profiles

Each switch profile maps individual keycodes to separate press (`down`) and release (`up`) slices in [`audio/index.json`](./audio/index.json).

| Profile | Switch & Keycaps | Audio Bank | Compare Gain (`-30 LUFS`) | Sound Character |
| :--- | :--- | :--- | :---: | :--- |
| **Linear** | Cherry MX Red · ABS | [`audio/linear.wav`](./audio/linear.wav) | `0.6095` | Smooth travel, soft bottom-out |
| **Tactile** *(default)* | Cherry MX Brown · PBT | [`audio/tactile.wav`](./audio/tactile.wav) | `0.7586` | Subtle tactile bump, balanced thock |
| **Clicky** | Cherry MX Blue · PBT | [`audio/clicky.wav`](./audio/clicky.wav) | `0.5248` | Crisp click jacket, bright snap |

---

## Keycap Sets

| Theme | Alphas (`--cap`) | Modifiers (`--mod`) | Accent (`--accent`) | Case (`--metal`) |
| :--- | :--- | :--- | :--- | :--- |
| **Carbon** *(default)* | ![#e6e3da](https://img.shields.io/badge/%23e6e3da-e6e3da?style=flat-square) | ![#41464b](https://img.shields.io/badge/%2341464b-41464b?style=flat-square) | ![#ff893e](https://img.shields.io/badge/%23ff893e-ff893e?style=flat-square) | ![#55595c](https://img.shields.io/badge/%2355595c-55595c?style=flat-square) |
| **Midnight** | ![#3f4858](https://img.shields.io/badge/%233f4858-3f4858?style=flat-square) | ![#292f3a](https://img.shields.io/badge/%23292f3a-292f3a?style=flat-square) | ![#acacff](https://img.shields.io/badge/%23acacff-acacff?style=flat-square) | ![#484f5d](https://img.shields.io/badge/%23484f5d-484f5d?style=flat-square) |
| **Grove** | ![#dce2d5](https://img.shields.io/badge/%23dce2d5-dce2d5?style=flat-square) | ![#345a51](https://img.shields.io/badge/%23345a51-345a51?style=flat-square) | ![#c3e880](https://img.shields.io/badge/%23c3e880-c3e880?style=flat-square) | ![#50645f](https://img.shields.io/badge/%2350645f-50645f?style=flat-square) |
| **Blossom** | ![#f8e9e9](https://img.shields.io/badge/%23f8e9e9-f8e9e9?style=flat-square) | ![#855a76](https://img.shields.io/badge/%23855a76-855a76?style=flat-square) | ![#ffafcb](https://img.shields.io/badge/%23ffafcb-ffafcb?style=flat-square) | ![#755f73](https://img.shields.io/badge/%23755f73-755f73?style=flat-square) |

---

## Controls & Shortcuts

### Typing & Editing
- **Physical keyboard, mouse, or touch** — Physical keypresses animate the on-screen board and trigger matching key sounds in real time.
- **Latched modifiers** — Tap virtual `Shift`, `Ctrl`, `Alt`, `Meta`, or `Fn` once to apply it to the next key; toggle `Caps` for persistent uppercase.
- **Hold to repeat** — Press and hold `Backspace`, `Delete`, `Space`, or any arrow key for continuous repeat.
- **Editing shortcuts** — `Ctrl + A` (Select All), `Ctrl + C` (Copy), `Ctrl + X` (Cut), `Ctrl + Z` (Undo), `Ctrl + Y` / `Ctrl + Shift + Z` (Redo), `Ctrl + Backspace` (Delete word), and `Ctrl + Left/Right` (Jump word).
- **Accessible keyboard navigation** — Arrow keys move roving focus across on-screen keys; `Enter` or `Space` activates the focused key. Respects `prefers-reduced-motion`.

### Desktop `Fn` Layer

| Combination | Output |
| :--- | :--- |
| `Fn` + `Esc` | `` ` `` / `~` |
| `Fn` + `Backspace` | `Delete` |
| `Fn` + `Home` / `ArrowUp` / `PgDn` | `Page Up` |
| `Fn` + `End` / `ArrowDown` | `Page Down` |
| `Fn` + `ArrowLeft` | `Home` |
| `Fn` + `ArrowRight` | `End` |

### Mobile Compact Layers (`≤ 700px`)
- **`ABC`** — Full QWERTY letters, Shift, Backspace, Space, comma, period, and Enter.
- **`123`** — Digits `0–9` and common punctuation (`@ # $ % & - + ( ) ! * " ' : ; / ?`).
- **`#+=`** — Brackets, currency/math symbols, plus cursor navigation keys (`Home`, arrows, `End`, `Del`).

---

## Getting Started

Keystation is a static site with **no build step**. Serve the repository over HTTP so the browser can fetch `audio/index.json` and the `.wav` audio banks (opening `index.html` via `file://` blocks `fetch` in most browsers, falling back to synthesized sound).

### Run Locally

```bash
git clone https://github.com/risterz/keystation.git
cd keystation
```

Start any local static server:

```bash
# Node.js
npx serve .

# Python 3
python -m http.server 8080
```

Then open the local URL in your browser (for example, `http://localhost:8080`).

### Deploy to Cloudflare Pages

```bash
npx wrangler pages deploy . --project-name keystation
```

---

## Project Structure

```text
keystation/
├── index.html          # Complete UI, 65%/mobile layouts, themes, input & Switch Compare logic
├── audio.js            # Web Audio playback engine (window.KeyAudio)
└── audio/
    ├── index.json      # 32 kHz sample offsets & durations for press/release per keycode
    ├── linear.wav      # Cherry MX Red (ABS) mono PCM sprite bank (~440 KB)
    ├── tactile.wav     # Cherry MX Brown (PBT) mono PCM sprite bank (~440 KB)
    ├── clicky.wav      # Cherry MX Blue (PBT) mono PCM sprite bank (~470 KB)
    └── credits.html    # Upstream soundpack attribution & license notice
```

---

## Audio Engine API (`window.KeyAudio`)

[`audio.js`](./audio.js) exposes a frozen global interface used by `index.html`:

```js
// Play a single press ('down') or release ('up') sample
window.KeyAudio.play(kind, profile, volume, phase, code);

// Stop all active voices and any running comparison
window.KeyAudio.stop();

// Play the loudness-matched comparison phrase (resolves true on completion)
await window.KeyAudio.audition(profile, volume);

// Cancel an active Switch Compare audition
window.KeyAudio.stopAudition();
```

Key implementation details:
- **Pre-decoding**: Fetches `index.json` and all three `.wav` files on page load and decodes them with `OfflineAudioContext` before the first user gesture.
- **Voice management**: Caps concurrent voices at `14` and routes playback through a soft-clipping `WaveShaperNode` limiter (`knee: 0.56`, `cap: 0.92`).
- **Fallback synthesis**: Generates a lightweight multi-mode impulse buffer per key type/profile if audio files fail to load.

---

## Audio Credits & License

Keyboard switch recordings originate from **[Mechvibes](https://mechvibes.com)** (Copyright © Hai Nguyen), used under the **[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)** license:

- **Linear**: Cherry MX Red, ABS keycaps
- **Tactile**: Cherry MX Brown, PBT keycaps
- **Clicky**: Cherry MX Blue, PBT keycaps

Recordings were trimmed, edge-faded, folded to mono, level-adjusted, and packed into 32 kHz PCM WAV banks. See [`audio/credits.html`](./audio/credits.html) for full provenance links.
