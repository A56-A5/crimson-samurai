#!/usr/bin/env python3
"""Packs the game into one self-contained HTML file (needs ffmpeg)."""
import re,json,base64,subprocess,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
html=(R/'index.html').read_text();assets={}
for p in sorted((R/'assets').rglob('*')):
    key=p.relative_to(R).as_posix()
    if p.suffix=='.wav':
        rate='80k' if 'music' in key else '96k'
        assets[key]=base64.b64encode(subprocess.run(['ffmpeg','-loglevel','error','-i',str(p),'-b:a',rate,'-f','mp3','-'],capture_output=True,check=True).stdout).decode()
    elif p.suffix in ('.json',) or (p.suffix=='.png' and 'sprites' in key):
        assets[key]=base64.b64encode(p.read_bytes()).decode()
shim='<script>const ASSETS='+json.dumps(assets)+''';const realFetch=window.fetch.bind(window);
window.fetch=u=>ASSETS[u]?Promise.resolve(new Response(Uint8Array.from(atob(ASSETS[u]),c=>c.charCodeAt(0)))):realFetch(u);
window.assetURL=p=>ASSETS[p]?'data:image/png;base64,'+ASSETS[p]:p;</script>'''
html=re.sub(r'<link rel="(icon|apple-touch-icon)"[^>]*>\n','',html)
html=html.replace('<link rel="stylesheet" href="src/styles/main.css">','<style>'+(R/'src/styles/main.css').read_text()+'</style>')
html=html.replace('<script src="vendor/three.min.js"></script>','<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n'+shim)
html=html.replace('<script src="vendor/peerjs.min.js"></script>','<script>\n'+(R/'vendor/peerjs.min.js').read_text().replace('</script','<\\/script')+'\n</script>')
html=re.sub(r'<script src="(src/[^"]+)"></script>',lambda m:'<script>\n'+(R/m[1]).read_text()+'</script>',html)
(R/'dist').mkdir(exist_ok=True);(R/'dist/crimson-samurai.html').write_text(html)
print(len(html)/1e6,'MB')
