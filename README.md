# 🎧 MusiCurse

<p align="center">
  <img src="renderer/public/logo.png" width="160" alt="MusiCurse Logo" />
</p>

<h3 align="center">Next-Gen Spatial Audiophile Desktop Music Player</h3>

<p align="center">
  <b>Made with ❤️ for India 🇮🇳 by Axonavis</b>
</p>

<p align="center">
  <img alt="Release Version" src="https://img.shields.io/badge/version-0.0.1-00f0ff?style=for-the-badge" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-ff007f?style=for-the-badge" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-7000ff?style=for-the-badge" />
</p>

---

## ✨ Overview

**MusiCurse** is a high-performance, next-generation desktop audio application engineered for music purists, audiophiles, and power users. Designed and built by **Axonavis**, MusiCurse features real-time 3D spatial audio processing, instant synchronized lyrics with pixel-exact scroll centering, 10 dynamic appearance themes, multi-API cover art fetching, and seamless session persistence.

---

## 🌟 Core Features & Modules

### 🎶 Audiophile Audio Engine
- **Multi-Format Support**: Native low-latency playback of FLAC, WAV, AAC, MP3, OGG, OPUS, CAF, and M4A files.
- **Lossless Signal Chain**: Pure bit-perfect audio pipeline with high-resolution metadata parsing.

### 🎤 Real-Time Synchronized Lyrics Stage
- **Automatic Multi-Provider Fetching**: Powered by **LRCLIB** and **Lyrics.ovh**. Automatically loads synced LRC lyrics on song mount.
- **Pixel-Exact Centering**: Mathematical vertical scroll centering guarantees the active lyric line remains in the exact center of the screen during playback.
- **Provider Switching**: Users can manually select or switch lyric sources directly from the lyrics panel.

### 🎨 10 Dynamic Appearance Themes
- **Music Cover Ambient**: Dynamically extracts dominant colors from the current album artwork and projects an audio-reactive ambient blur canvas across the entire application interface.
- **Pre-Built Themes**: *Cyberpunk Neon*, *Obsidian Glass*, *Emerald Wave*, *Sunset Horizon*, *Neon Pulse*, *Nordic Frost*, and more.

### 🔊 3D Spatial Audio & DSP Engine
- **Spatial Audio Modal**: Real-time room reverberation, 3D soundstage width expansion, bass enhancement, and dynamic spectrum audio visualizer.

### 🖼️ High-Res Online Cover Art & Artist Photo Engine
- **Multi-API Pipeline**: Automatically queries **Lacy Morrow `album-art`**, **MusicBrainz API + Cover Art Archive**, **Deezer 1000x1000 API**, and **iTunes API** to retrieve and cache 1000x1000 cover art and artist banner photography.

### 📌 Mini Player & Fullscreen Stage
- **Floating Mini Player**: Compact floating window with drag handle bar, playback controls, inline lyrics, and always-on-top toggle.
- **Fullscreen Stage**: Immersive full-screen visual experience with ambient background mesh.

### 🔄 Persistent Session Routine
- **Last Played Song Routine**: Automatically remembers and restores your exact track, seek position, queue, and volume upon opening MusiCurse—eliminating blank loading screens.

---

## 📊 System Architecture

```mermaid
flowchart TD
    A[MusiCurse App Interface] --> B[Player Engine]
    B --> C[Howler Audio Pipeline]
    B --> D[Spatial DSP Audio Engine]
    B --> E[Synchronized Lyrics Provider Engine]
    E -->|API 1| F[LRCLIB REST API]
    E -->|API 2| G[Lyrics.ovh API]
    A --> H[Multi-API Cover Art Engine]
    H -->|API 1| I[album-art Library]
    H -->|API 2| J[MusicBrainz + Cover Art Archive]
    H -->|API 3| K[Deezer 1000x1000 API]
    H -->|API 4| L[iTunes Search API]
    A --> M[BetterSQLite3 Database]
```

---

## 📦 Multi-Platform Releases & Downloads

| Target Platform | Architectures | Formats Available |
| :--- | :--- | :--- |
| **Windows** | `x64` (64-bit), `ia32` (32-bit), `arm64` | Universal NSIS Installer (`.exe`), Portable (`.zip`) |
| **Linux** | `x64`, `arm64` | AppImage, `.deb`, `.rpm`, `.snap` |
| **macOS** | Intel (`x64`), Apple Silicon (`arm64`), Universal | `.dmg`, `.zip` |

👉 Download installer packages directly from the [GitHub Releases Page](https://github.com/pavankrishnaavv/musicurse/releases).

---

## 🛠️ Building & Contributing

### Prerequisites
- Node.js v18.0.0 or higher
- npm or yarn

### Quick Start
```bash
# Clone the repository
git clone https://github.com/pavankrishnaavv/musicurse.git
cd musicurse

# Install dependencies
npm install

# Run in development mode
npm run dev

# Build 64-bit Windows installer
npm run build:win64
```

---

## 📜 License

This project is licensed under the [MIT License](LICENSE) — Copyright © 2026 **Axonavis**.

---

## 🙏 Acknowledgements

- **Made with ❤️ for India 🇮🇳 by Axonavis.**
- Special thanks to the original authors of the [Wora Music Player](https://github.com/playwora/wora) repository for foundational UI design concepts and layout inspiration.
- Lyrics APIs: [LRCLIB](https://lrclib.net) & [Lyrics.ovh](https://lyrics.ovh).
- Cover Art & Metadata APIs: [MusicBrainz](https://musicbrainz.org), [Cover Art Archive](https://coverartarchive.org), [album-art](https://github.com/lacymorrow/album-art), and [Deezer API](https://developers.deezer.com).
