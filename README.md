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
