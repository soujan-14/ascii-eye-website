# Luxury Christmas Secret Santa

## Project files
- `index.html` — page structure and reveal flow
- `style.css` — luxury forest-green / champagne-gold design, responsive layout
- `script.js` — Soujan guessing logic, video autoplay, music toggle and snowfall
- `public/` — media assets

## Keep your working ASCII video
Copy your already-working H.264 video into this project's `public` folder and name it exactly:

`ascii-eye-fixed.mp4`

The HTML already points to `./public/ascii-eye-fixed.mp4`. Do not re-encode or replace your working file unless you need to.

## Optional Christmas music
Add a royalty-free or personally licensed audio file named `christmas-music.mp3` to `public/`.
The music button starts playback after the visitor taps it. Browsers generally block audio autoplay until a user gesture.

## Run locally on Windows
Open PowerShell in this project folder and run:

```powershell
py -3.14 -m http.server 5500
```

Open `http://localhost:5500`.

Keep the PowerShell window open while testing. Stop the server with `Ctrl+C`.

## Autoplay note
The ASCII video is set to muted, inline, looping autoplay after the correct name is entered. Muted autoplay is supported by most modern browsers, but a browser or device may still restrict autoplay. The video is also asked to play when its section becomes visible.

## Customize
Edit the letter text in `index.html`. The accepted guess is `soujan` (case-insensitive) in `script.js`.
