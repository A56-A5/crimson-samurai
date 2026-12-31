# Online play

Choose **Play > Online**, then **Create room** and send friends the 5-character code, or **Join room** and type theirs. Up to four players.

- Moves travel directly between browsers (WebRTC, via PeerJS). The host relays for the others, so the room ends if the host leaves.
- PeerJS's free public server introduces players. It has no uptime promise. To use your own, set `window.PEER_OPTIONS` before the scripts load.
- Some networks block direct connections. Adding a TURN server in `PEER_OPTIONS.config.iceServers` gets around that.
- Each player judges hits on themself, so it is not cheat-proof.
- On claude.ai the page's own room is used instead.
