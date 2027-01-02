# Online play

Choose **Play > Online**, then **Create room** and send friends the 5-character code, or **Join room** and type theirs. Up to four players.

- The host picks the game when creating the room: players duel, co-op boss rush, or one co-op boss.
- In co-op the host moves the enemies and each player judges their own hits. Each extra player adds 70% enemy health and 15% damage. Fallen players respawn unless everyone is down, which restarts the wave.
- Moves travel directly between browsers (WebRTC, via PeerJS). The host relays for the others, so the room ends if the host leaves.
- PeerJS's free public server introduces players. It has no uptime promise. To use your own, set `window.PEER_OPTIONS` before the scripts load.
- Some networks block direct connections (CGNAT, strict firewalls). A Metered TURN relay is built in as the fallback and carries the traffic when punching through fails; set `window.PEER_OPTIONS` before the scripts load to replace the ICE servers entirely.
- Each player judges hits on themself, so it is not cheat-proof.
- Inside a claude.ai artifact the page's own room is used instead, which this build does not declare, and outside connections are blocked. Play online from a normal web host or `npm start`. Co-op needs a PeerJS room.
- The relay has a limited free allowance (about 500 MB a month); direct connections do not use it.
