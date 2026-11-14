"""두 시안의 CSS, JavaScript와 이미지를 독립 HTML로 묶는다."""
from pathlib import Path
import base64
import re
import sys
from PIL import Image

source = Path(sys.argv[1]).resolve()
destination = Path(sys.argv[2]).resolve()
destination.mkdir(parents=True, exist_ok=True)
for asset in ['archive-window', 'archive-street']:
    with Image.open(source / f'{asset}.png') as image:
        image.save(source / f'{asset}.webp', 'WEBP', quality=88, method=6)
for name, output in [('strata', 'preview-a'), ('archive', 'preview-b')]:
    html = (source / f'{name}.html').read_text(encoding='utf-8')
    for style in ['common', name]:
        css = (source / f'{style}.css').read_text(encoding='utf-8')
        html = html.replace(f'<link rel="stylesheet" href="{style}.css">', f'<style>\n{css}\n</style>')
    if name == 'strata':
        javascript = (source / 'strata.js').read_text(encoding='utf-8')
        html = html.replace('  <script src="strata.js" defer></script>\n', '')
        html = html.replace('</body>', f'<script>\n{javascript}\n</script>\n</body>')
    for asset in ['archive-window.webp', 'archive-street.webp']:
        if f'src="{asset}"' in html:
            encoded = base64.b64encode((source / asset).read_bytes()).decode('ascii')
            html = html.replace(f'src="{asset}"', f'src="data:image/webp;base64,{encoded}"')
    html = html.replace('href="strata.html"', 'href="preview-a.html"')
    html = html.replace('href="archive.html"', 'href="preview-b.html"')
    html = re.sub(r'\s*<link rel="icon"[^>]+>', '', html)
    target = destination / f'{output}.html'
    target.write_text(html, encoding='utf-8')
    print(f'{target.name}: {target.stat().st_size} bytes')
