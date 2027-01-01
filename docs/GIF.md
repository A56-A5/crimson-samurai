# Recording the README GIF (instructions for an agent)

Run these from the project root, on a computer with a graphics card, Node 18+ and ffmpeg:

    npm install
    npx playwright install chromium
    npm run gif

A browser window opens for about half a minute. Leave it visible and in front.

Then check `docs/media/gameplay.gif`: all four scenes should show fighters moving smoothly. If it is over 10 MB, run `WIDTH=420 FPS=10 npm run gif` (PowerShell: `$env:WIDTH=420; $env:FPS=10; npm run gif`).

If it looks right, commit it:

    git add docs/media/gameplay.gif
    git commit -m "docs: replace slideshow with recorded gameplay GIF"

Then remove the slideshow note at the end of `docs/ASSETS.md`.
