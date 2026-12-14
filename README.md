# JARVIS for PC

A background assistant that lives in your system tray. Press **Ctrl+Shift+J** anywhere to summon it.

## Run it
```
npm install
npm start
```

## Put it on GitHub and get an installer
1. Create a new repo on github.com and upload all these files (or `git push`).
2. Go to **Actions → Build Windows installer → Run workflow**.
3. When it finishes, download `JARVIS-installer` from the run page and install it.
   (Tag a release like `v1.0.0` and the .exe is attached to the Releases page automatically.)

## Use it
- Type commands: `open spotify`, `search best pizza`, `time`, `stats`, `timer 5`, `note buy milk`, `help`
- Closing the window hides it to the tray. Right-click the tray icon to start with Windows or quit.

## Add your own apps / commands
Edit the `APPS` list and `commands` in `index.html`.

## Mortal Kombat voice (Fish Audio)
Click **Voice setup**, paste your Fish Audio API key and (optionally) change the voice model ID. The key is stored encrypted on your PC, never in the repo. Without a key, JARVIS falls back to the built-in Windows voice.

## Web version (voice input works here)
`index.html` also runs as a normal website. Upload the repo to GitHub Pages or Netlify, open it in **Edge or Chrome**, click **Mic**, allow the microphone, and say "Hey Jarvis, open YouTube". Voice input only works in this web version, not in the desktop app. Apps open through your browser, and the page has to stay open.
