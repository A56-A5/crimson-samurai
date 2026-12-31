# Online play

- Published on claude.ai, the game uses the page's live room: signed-in people the page is shared with can join.
- Run locally, it falls back to `BroadcastChannel`, which only links tabs of one browser.
- Play between computers on your own hosting needs a server (for example WebSocket). Replace `localRoom()` in `src/net/local-room.js` with an object offering `peers()` and `presence()`.
- Each player judges hits on themself, so it is not cheat-proof.
