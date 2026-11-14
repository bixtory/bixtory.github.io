"""현재 메인의 콘텐츠와 동작을 재사용해 별도 개선 시안을 생성한다."""
from pathlib import Path
import base64
import re

here = Path(__file__).resolve().parent
project = here.parents[1]
source = here / 'source'
html = (source / 'template.html').read_text(encoding='utf-8')
base_css = (source / 'main.css').read_text(encoding='utf-8')
css = (here / 'refinement.css').read_text(encoding='utf-8')
javascript = (source / 'main.js').read_text(encoding='utf-8')

def replace_once(source, old, new):
    if source.count(old) != 1:
        raise ValueError(f'원본 구조 확인 필요: {old[:70]}')
    return source.replace(old, new, 1)

html = replace_once(html, '<title>Bixtory — 시간이 쌓이는 기술</title>',
                    '<title>Bixtory — 현재 스타일 개선 시안</title>\n  <meta name="robots" content="noindex">')
html = html.replace('href="./assets/', 'href="../../assets/')
html = html.replace('src="./assets/', 'src="../../assets/')
html = replace_once(html, '<link rel="stylesheet" href="../../assets/css/main.css">',
                    '<link rel="stylesheet" href="source/main.css">\n  <link rel="stylesheet" href="refinement.css">')
html = replace_once(html, '<script src="../../assets/js/main.js" defer></script>',
                    '<script src="refinement.js" defer></script>')
html = replace_once(html, '  <header class="site-header">', '''  <aside class="preview-bar" aria-label="디자인 시안 안내">
    <span>현재 메인 스타일 · 디자인 개선 시안</span>
    <a href="../../index.html">기존 메인 보기 <span aria-hidden="true">↗</span></a>
  </aside>
  <header class="site-header">''')
html = replace_once(html, '''      bixtory<span class="brand-dot" aria-hidden="true"></span>''',
                    '''      <img class="wordmark-icon" src="../../assets/favicon.svg" alt="" width="36" height="36">
      <span class="wordmark-name">bixtory<span class="brand-dot" aria-hidden="true"></span></span>''')
html = replace_once(html, '''      <a class="nav-experience" href="#experience">
        직접 느껴보기 <span aria-hidden="true">↗</span>
      </a>
''', '')
html, count = re.subn(r'<svg\s+class="hero-spark"[\s\S]*?</svg>',
                     '<span class="hero-square" aria-hidden="true"></span>', html, count=1)
if count != 1:
    raise ValueError('첫 화면 장식의 원본 구조 확인 필요')
hero_cta = '''          <a class="button button-dark" href="#philosophy">
            Bixtory 알아보기 <span aria-hidden="true">↗</span>
          </a>'''
html = replace_once(html, hero_cta, '''          <div class="hero-actions">
            <a class="button button-primary" href="#experience">직접 느껴보기 <span aria-hidden="true">↓</span></a>
          </div>''')
start = html.index('        <div class="hero-art"')
end = html.index('      <div class="hero-bottom">', start)
hero = (here / 'hero.svg').read_text(encoding='utf-8').replace('<svg ', '<svg class="brand-story-art" ', 1)
html = html[:start] + f'''        <div class="hero-art">
          {hero}
          <div class="art-caption"><span>SMALL MOMENTS. BIG STORY.</span><span aria-hidden="true">01 — ∞</span></div>
        </div>
      </div>
''' + html[end:]
html = replace_once(html, '        <a href="#philosophy">SCROLL TO EXPLORE <span aria-hidden="true">↓</span></a>\n', '')

# 설명 본문은 반복을 덜고 각 원칙의 역할이 드러나도록 다듬는다.
copy_changes = [
    ('''          <p class="intro-text">사람은 스토리를 쓰지 않습니다.<br>매일 선택하며 살아갑니다.</p>
          <p>하루는 작지만, 시간은 거짓말하지 않습니다.
            Bixtory는 지금의 행동이 아니라,
            시간이 지나서 드러나는 의미를 믿습니다.</p>
          <p>의식하지 않아도 쌓이는 역사.<br>그것이 Bixtory입니다.</p>''',
     '''          <p class="intro-text">매일 고르는 것에는<br>각자의 취향과 생각이 담겨 있습니다.</p>
          <p>작은 선택들이 쌓여 각자의 이야기가 됩니다.</p>'''),
    ('''            <p>기록하려 애쓰지 않아도 괜찮아요.<br>
              움직임이 쌓여, 하나의 장면이 됩니다.</p>''',
     '''            <p>움직임이 쌓여 하나의 장면이 됩니다.</p>'''),
    ('        <span class="section-aside">더 많이보다, 더 의미 있게</span>\n', ''),
    ('''        <p>지금 좋아 보이는 것보다,<br>시간이 지난 뒤 더 의미가 커지는 것.</p>
''', ''),
    ('''          <p>일상 속에서 자연스럽게 사용되는가?
            사용자를 기록 행위로 억지로 끌어들이지 않습니다.</p>''',
     '''          <p>평소의 행동 안에서 자연스럽게 쓸 수 있는 기술을 만듭니다.</p>'''),
    ('''          <p>지금 좋아 보이는 것보다,
            시간이 지난 뒤 더 의미가 커지는 것을 선택합니다.</p>''',
     '''          <p>시간이 지난 뒤에도 의미가 남는 것을 선택합니다.</p>'''),
    ('''          <h3>비개입</h3>
          <p>사람의 맥락과 시간을 훼손하지 않습니다.
            설명하지 않아도 남고, 의식하지 않아도 쌓입니다.</p>''',
     '''          <h3>일상의 흐름</h3>
          <p>하던 일에 집중할 수 있도록 불필요한 개입을 줄입니다.</p>'''),
    ('''          <h3>서사 대신 장면</h3>
          <p>만들어진 세계관이 아닌,
            사용자의 경험의 흐름이 곧 브랜드의 역사가 됩니다.</p>''',
     '''          <h3>실제 경험</h3>
          <p>사용자가 실제로 겪은 순간을 중요하게 생각합니다.</p>'''),
    ('''          <p>Bixtory의 경험이 조용할 수 있는 이유는
            신뢰가 전제되어 있기 때문입니다.</p>''',
     '''          <p>사용자의 데이터를 다루는 기준입니다.</p>'''),
]
for previous, revised in copy_changes:
    html = replace_once(html, previous, revised)

start = html.index('          <svg class="moment-illustration"')
end = html.index('</svg>', start) + len('</svg>')
philosophy = (here / 'philosophy.svg').read_text(encoding='utf-8').replace('<svg ', '<svg class="moment-illustration" ', 1)
html = html[:start] + '          ' + philosophy + html[end:]
start = html.index('          <ul class="trust-promises">')
end = html.index('</ul>', start) + len('</ul>')
promises = html[start:end].replace('<span aria-hidden="true">↗</span>', '<span class="promise-square" aria-hidden="true"></span>')
html = html[:start] + promises + html[end:]
html = replace_once(html, '<div class="trust-panel">', '<div class="trust-grid">')
start = html.index('          <svg class="trust-illustration"')
end = html.index('</svg>', start) + len('</svg>')
trust = html[start:end].replace('stroke-width="1.5"', 'stroke-width="2"').replace('rx="10"', 'rx="18"')
trust = replace_once(trust, 'viewBox="40 50 420 420"', 'viewBox="40 70 420 400"')
trust, count = re.subn(r'\s*<defs>[\s\S]*?</defs>', '', trust, count=1)
if count != 1:
    raise ValueError('신뢰 일러스트의 배경 구조 확인 필요')
trust = replace_once(trust, '            <rect width="500" height="540" fill="#e7edf4"/>\n', '')
trust = replace_once(trust, '            <rect width="500" height="540" fill="url(#trust-grid)"/>\n', '')
html = html[:start] + trust + html[end:]

javascript = replace_once(javascript, 'function addMoment(x, y, count = 5) {',
                          'function addMoment(x, y, count = 5) {\n    surface.classList.add("has-moments");')
javascript = replace_once(javascript, '    particles.length = 0;',
                          '    particles.length = 0;\n    surface.classList.remove("has-moments");')
javascript = replace_once(javascript, '["#344650", "#3d525b", "#4b6266", "#5a7471"]',
                          '["#2d3d61", "#344d84", "#355bd7", "#6483e4"]')

standalone = html.replace('<link rel="stylesheet" href="source/main.css">', f'<style>\n{base_css}\n</style>')
standalone = standalone.replace('<link rel="stylesheet" href="refinement.css">', f'<style>\n{css}\n</style>')
standalone = replace_once(standalone, '  <script src="refinement.js" defer></script>\n', '')
standalone = standalone.replace('</body>', f'<script>\n{javascript}\n</script>\n</body>')
favicon = base64.b64encode((project / 'assets/favicon.svg').read_bytes()).decode('ascii')
standalone = standalone.replace('"../../assets/favicon.svg"', f'"data:image/svg+xml;base64,{favicon}"')
# 로컬 열람본은 외부 글꼴 요청 없이 같은 글꼴 계열의 시스템 대체 글꼴로 표시한다.
standalone = re.sub(r'\s*<link[^>]+href="https://fonts\.[^>]+>', '', standalone)
standalone = standalone.replace('font-family: Inter, "Noto Sans KR", sans-serif;',
                                'font-family: Inter, "Noto Sans KR", "Malgun Gothic", sans-serif;')
for name, content in [('index.html', html), ('refinement.js', javascript), ('preview.html', standalone)]:
    (here / name).write_text(content, encoding='utf-8')
    print(f'{name}: {len(content)} characters')
