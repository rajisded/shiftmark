# NoBars

**A festival meetup plan you can scan in airplane mode.** [Make your pass](https://rajisded.github.io/nobars/)

Pick a landmark, agree on a time, and decide what happens if someone misses the meetup. Save the pass as a PNG and share it before the crowd arrives. Everyone can read the image directly or scan the code to copy the plan.

![Example pass for Echo Fields and its editor](preview.png)

## Try it offline

1. Open the editor while connected. Replace the sample plan and save the PNG.
2. Put a second phone in airplane mode. Scan the PNG with a QR reader that displays plain text. Some camera apps only offer a web search.
3. Check that the time, landmark and fallback match. Keep the image in Photos.

The QR holds up to 450 UTF-8 bytes of text including headings. Anyone with the image can read it. Changes require sharing a new pass. The editor has no account, analytics or backend. Reloading can lose edits. For a fully offline editor, download the repository and open `docs/index.html` locally.

## Development

Use Node 24 and Google Chrome. Run `npm ci` and `npm test`. The test builds the static bundle, runs Chrome offline, downloads PNGs and decodes their QR codes with jsQR. Run `npm run build` after editing app.js and commit the generated bundle. GitHub Pages serves docs/.

## Inspiration and credits

[Kuberwastaken’s Backdooms](https://github.com/Kuberwastaken/backdooms) fits a game inside a QR code. NoBars applies the same idea to an everyday coordination problem. This is an independent implementation using [node-qrcode](https://github.com/soldair/node-qrcode) and dijkstrajs. Bundled dependency licenses are in docs/.
