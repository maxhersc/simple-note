# AntioNote Clone (Electron)

Lightweight local note-taking app for macOS (also works on Windows/Linux) built with Electron.

Features
- Create, edit, and search notes.
- Auto-save and persistent storage in the app data folder.
- Export notes to text files.

Getting started

1. Install dependencies:

```bash
cd /Users/Max/Downloads/notePad
npm install
```

2. Run the app:

```bash
npm start
```

Packaging (macOS)

```bash
npm run dist
```

Files
- [main.js](main.js) — Electron main process and storage handlers
- [preload.js](preload.js) — secure API exposed to renderer
- [index.html](index.html) — renderer UI
- [renderer.js](renderer.js) — UI logic

Next steps (optional)
- Add Markdown rendering, rich-text formatting, dark mode, or sync (iCloud/Dropbox).
 - Markdown preview: live-rendered preview pane powered by `marked`.

Markdown

You can write notes in Markdown. The app shows a live preview; code blocks and inline formatting are supported via the `marked` library.

Install dependencies and run as before:

```bash
npm install
npm start
```

Simple editor + swipe navigation

- The app now uses a single full-screen Markdown editor (no sidebar).
- Swipe left/right (trackpad or touch) to move between notes.
- Swipe left past the last note to create a new blank note.
- Notes are saved as individual `.md` files in the app data folder (`userData/notes`).

Run the app and use a trackpad or touch input to swipe between notes.
