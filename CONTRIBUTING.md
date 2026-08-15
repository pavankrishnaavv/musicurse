# 🤝 Contributing to MusiCurse

<p align="center">
  <img src="renderer/public/logo.png" width="120" alt="MusiCurse Logo" />
</p>

<h3 align="center">Contributor Guidelines for MusiCurse</h3>

<p align="center">
  <b>Made with ❤️ for India 🇮🇳 by Axonavis</b>
</p>

---

Thank you for considering contributing to **MusiCurse**! 🎉 We welcome contributions from developers, designers, and audiophiles around the world.

---

## 🛠️ Architecture & Tech Stack

MusiCurse is built with Nextron (Electron + Next.js), React, TypeScript, and TailwindCSS, using BetterSQLite3 with Drizzle ORM for local audio database indexing.

### Database Schema Overview

```mermaid
erDiagram
    settings {
        int id
        string name
        string profilePicture
        string musicFolder
    }

    songs {
        int id
        string filePath
        string name
        string artist
        int duration
        int albumID
    }

    albums {
        int id
        string name
        string artist
        int year
        string cover
    }

    playlists {
        int id
        string name
        string description
        string coverPath
    }

    playlistSongs {
        int playlistId
        int songId
    }

    albums ||--|{ songs : ""
    playlists ||--o{ playlistSongs : ""
    songs ||--o{ playlistSongs : ""
```

---

## 🎯 How to Contribute

### 1. Fork the Repository
Fork the repository on GitHub and clone your fork locally:
```bash
git clone https://github.com/your-username/musicurse.git
cd musicurse
```

### 2. Create a Feature Branch
Create a new branch for your feature or bug fix:
```bash
git checkout -b feature/awesome-new-feature
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Development Server
Run the local Nextron development environment:
```bash
npm run dev
```

### 5. Verify & Test Changes
Run TypeScript validation before committing:
```bash
node node_modules/typescript/bin/tsc --noEmit
```

### 6. Commit Your Changes
Commit your changes with clear, descriptive commit messages:
```bash
git commit -am 'Add new audiophile feature ✅'
```

### 7. Push & Submit a Pull Request
Push your branch to GitHub and create a Pull Request on the main repository:
```bash
git push origin feature/awesome-new-feature
```

---

## 📄 Code of Conduct
Please review our [Code of Conduct](CODE_OF_CONDUCT.md) before submitting contributions to ensure a welcoming community environment.

---

## 📜 License

MIT License. Copyright © 2026 **Axonavis**.
