# 🎧 MusiCurse

<p align="center">
  <img src="renderer/public/logo.png" width="140" alt="MusiCurse Logo" />
</p>

<h3 align="center">Next-Gen Spatial Audiophile Desktop Music Player</h3>

<p align="center">
  <b>Made with ❤️ for India 🇮🇳</b>
</p>

<p align="center">
  <img alt="Release Version" src="https://img.shields.io/badge/version-0.0.1-cyan?style=for-the-badge" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-pink?style=for-the-badge" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-brightgreen?style=for-the-badge" />
</p>

---

## ✨ Overview

**MusiCurse** is a state-of-the-art, high-performance desktop music player meticulously crafted for audiophiles and music lovers. Developed by **Axonavis**, MusiCurse pairs ultra-crisp audio playback with a dynamic, themeable user interface, automatic synchronized lyrics, spatial audio DSP effects, and multi-provider artwork fetching.

Whether you're listening to high-res FLAC files or curated local playlists, MusiCurse delivers a frictionless, immersive listening experience.

---

## 🌟 Key Features

- 🎶 **Lossless Audiophile Audio Engine**: Native support for FLAC, WAV, AAC, MP3, OGG, OPUS, CAF, and M4A audio formats with ultra-low latency.
- 🎤 **Automatic Synced Lyrics Engine**: Instant automatic lyric fetching powered by **LRCLIB** and **Lyrics.ovh** with real-time mathematical pixel-exact scroll centering.
- 🎨 **10 Dynamic Appearance Themes**:
  - *Music Cover* (Audio-reactive ambient glow matching track artwork)
  - *Cyberpunk Neon*, *Obsidian Glass*, *Emerald Wave*, *Sunset Horizon*, *Neon Pulse*, *Nordic Frost*, and more.
- 🔊 **3D Spatial Audio & DSP Effects**: Integrated spatial audio engine with room reverb, 3D width expansion, bass enhancement, and dynamic spectrum equalizer.
- 🖼️ **Multi-API High-Res Artwork Engine**: Seamless online cover art and artist photo fetching via **Lacy Morrow `album-art`**, **MusicBrainz API + Cover Art Archive**, **Deezer 1000x1000 API**, and **iTunes Search**.
- 📌 **Mini Player & Fullscreen Stage**: Compact floating Mini Player with drag handle & always-on-top mode, plus a distraction-free Fullscreen Immersive Stage.
- 🔄 **Persistent Session Restoration**: Automatically saves and restores your last played song, seek position, queue, and volume routine on startup—no blank states.
- 🚀 **Windows Startup Integration**: Smooth background system tray integration with instant window restoration and zero startup glitches.

---

## 📸 Screenshots & Interface Walkthrough

<p align="center">
  <img src="https://raw.githubusercontent.com/playwora/wora/main/renderer/public/github/Home%20Page.png" width="48%" alt="Home Dashboard" />
  <img src="https://raw.githubusercontent.com/playwora/wora/main/renderer/public/github/Synced%20Lyrics.png" width="48%" alt="Synchronized Lyrics Stage" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/playwora/wora/main/renderer/public/github/Album%20Page.png" width="48%" alt="Album Library View" />
  <img src="https://raw.githubusercontent.com/playwora/wora/main/renderer/public/github/Search%20Console.png" width="48%" alt="Instant Command Palette Search" />
</p>

---

## 📦 Downloads & Releases

MusiCurse provides native installers and portable binaries across all major operating systems and CPU architectures:

| Operating System | Architectures | Target Formats |
| :--- | :--- | :--- |
| **Windows** | `x64` (Win64), `ia32` (x86 32-bit), `arm64` (ARM64) | NSIS Installer (`.exe`), Portable (`.zip`) |
| **Linux** | `x64`, `arm64` | AppImage, `.deb`, `.rpm`, `.snap` |
| **macOS** | Intel (`x64`), Apple Silicon (`arm64`), Universal | `.dmg`, `.zip` |

👉 Download the latest installer from the [GitHub Releases Page](https://github.com/pavankrishnaavv/musicurse/releases).

---

## 🛠️ Development & Building from Source

### Prerequisites
- [Node.js](https://nodejs.org/) v18.0.0 or higher
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/pavankrishnaavv/musicurse.git
cd musicurse
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run in Development Mode
```bash
npm run dev
```

### 4. Build Production Installers
```bash
# Build 64-bit Windows Installer (.exe)
npm run build:win64

# Build All Windows Architectures (x64, ia32, arm64)
npm run build:win-all

# Build Linux Packages (AppImage, deb, rpm, snap)
npm run build:linux

# Build macOS Package (dmg, universal)
npm run build:mac
```

---

## 📜 License

This project is licensed under the [MIT License](LICENSE) — Copyright © 2026 **Axonavis**.

---

## 🙏 Acknowledgements & Credits

- **Made with ❤️ for India 🇮🇳 by Axonavis.**
- Special thanks to the authors and contributors of the open-source [Wora Music Player](https://github.com/playwora/wora) repository for foundational UI design concepts and layout inspiration.
- Lyrics providers: [LRCLIB](https://lrclib.net) & [Lyrics.ovh](https://lyrics.ovh).
- Metadata & Cover Art: [MusicBrainz](https://musicbrainz.org), [Cover Art Archive](https://coverartarchive.org), [album-art](https://github.com/lacymorrow/album-art), and [Deezer API](https://developers.deezer.com).
