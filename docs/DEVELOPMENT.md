# Development

- `npm start` serves the game (needs Node 18+). Opening `index.html` as a file will not work.
- Sprite sheets: edit `tools/painter.js`, then `npm install && npx playwright install chromium && npm run sprites`.
- Phones (`pointer: coarse`) get fewer cubes and no lens blur; see `LOD` in `src/world/maps.js`.
- Three.js r128 is vendored in `vendor/`.
- `python3 tools/bundle.py` packs the game into one HTML file in `dist/` (needs ffmpeg).
