# Shiftmark

**Move equipment inspections between devices without a network or retyping.**

[Open Shiftmark](https://rajisded.github.io/shiftmark/) · [Download the standalone HTML](https://raw.githubusercontent.com/rajisded/shiftmark/main/docs/index.html)

A technician finishes a pump inspection in a basement with no reception. A shift lead photographs the technician's screen, reviews the record and adds it to the shift log. At the end of the round, the lead exports one CSV.

![Sample pump inspection in Shiftmark](preview.png)

## Try the handoff

1. Open the app on both devices before going offline. On desktop you can also save the standalone HTML and open it in Chrome. Keep the tabs open.
2. On the first device, choose **Load sample** or enter the asset, inspector, site, local time, finding and observation. Save the QR image if you need a copy.
3. On the second device, open **Receive & log** and select **Scan or upload QR**. Choose a saved PNG or take a photo if your device offers a camera. Frame the whole square and avoid glare.
4. Review the decoded fields, then choose **Add to log**. Exact duplicates are skipped.
5. **Export CSV before refreshing or closing.** Confirm the file saved. The log is held in memory and each tab has its own log.

You can also test this on one computer by saving the PNG and importing it into another tab.

## Limits

- QR contents are readable and editable by anyone. Verify the source in person. Avoid confidential details. This is a handoff tool, with no identity verification, compliance checks or durable audit trail.
- The format is the prefix `Shiftmark/1 ` followed by a JSON array in the field order above, up to 500 UTF-8 bytes total. The receiver also supports legacy `NoBars/1` codes. Time is local to the inspection site with no timezone conversion.
- CSV is UTF-8 with quoted fields. Formula-like values beginning with =, +, - or @ receive a leading apostrophe. Import columns as text to retain leading zeros.
- Automated tests cover saved images in offline Chrome sessions. Phone camera performance varies with the device, focus, lighting and screen quality.

## Development

Use Node 24 and Google Chrome. Run `npm ci` and `npm test`. Edit index.html, style.css and app.js at the root. Run `npm run build` and commit docs/index.html for GitHub Pages. No runtime CDN or server required.

## Credits

Inspired by [Backdooms](https://github.com/Kuberwastaken/backdooms), which fits a game into a QR code. Shiftmark independently applies that constraint to structured field records. Built with node-qrcode, dijkstrajs and jsQR. Dependency licenses are in docs/ and the standalone file.
