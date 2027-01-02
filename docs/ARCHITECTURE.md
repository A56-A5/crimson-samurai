# Architecture

Plain browser scripts sharing one global scope, loaded in the order listed in `index.html`. Order matters. They are not ES modules.

| Folder | Contents |
|---|---|
| src/render | renderer, lights, depth blur |
| src/world | voxels, maps, time of day |
| src/sprites | sprite sheet loading and animation frames |
| src/entities | fighters, pixel katana, death effect |
| src/game | state, combat, AI, bosses, projectiles, hit and heal effects (fx.js), tutorial |
| src/audio | effects and music |
| src/net | online duels (online.js), co-op bosses (coop.js), PeerJS rooms |
| src/ui | menus, controls, joystick, profile |
| src/story | hand-drawn maps (layout.js), voxel scenery (scenery.js) and rules (story.js) |

## Sprite sheets
One PNG per fighter. The two bosses Tetsugan and Tsukiko have their own art in `tools/painter-bosses.js`. Cells are 96x72. Rows: side, front, back. Columns: idle 0-1, run 2-9, wind 10-11, cut 12-13, recover 14-15, block 16, dash 17, hurt 18. `frames.json` holds hand and neck positions. The katana is drawn at runtime so it can point in any 3D direction.
