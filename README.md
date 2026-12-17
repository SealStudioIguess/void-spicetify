# Void 1.1

A very dark Spicetify theme with a completely new Spotify UI and a lot of animations.

![Home](screenshots/home.png)
![Lyrics](screenshots/lyrics.png)

*Screenshots are rendered with placeholder content.*

> [!WARNING]
> We can't promise the lyrics stuff works. This is made by 1 person and an AI, because the human can't code. He's a dumb seal. 🦭

## Features
- Floating icon dock and player
- Blurred album art background with floating particles
- Full-screen synced lyrics with a smooth word-by-word fill (word timing is estimated)
- Right-click the Lyrics button to open Spicy Lyrics, if installed (experimental)
- Volume percentage popup

## Install (Windows)
1. Install [Spicetify](https://spicetify.app).
2. Click **Code > Download ZIP** and extract it.
3. Double-click `Install.bat`.

## Manual install
Copy `user.css`, `color.ini` and `theme.js` into a `Void` folder inside your Spicetify `Themes` folder, then run:

```
spicetify config current_theme Void color_scheme void inject_css 1 replace_colors 1 inject_theme_js 1
spicetify apply
```

## Controls
- `Ctrl+Shift+U` turns the new layout off/on
- `Esc` closes lyrics or the library drawer
- `spicetify restore` returns to stock Spotify

## Notes
Spotify updates can break themes. Lyrics come from Spotify, with [LRCLIB](https://lrclib.net) as a fallback (the song title and artist are sent to LRCLIB when the fallback is used).

## License
[MIT](LICENSE)
