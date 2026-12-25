"""Create a phone layout from the actual desktop components in a packaged release.

The checked-in desktop source stays untouched. Width-only presentation queries
use the compact desktop rule set on phones; actual screen/keyboard APIs are not
overridden. A separate responsive stylesheet handles the real phone dimensions.
"""
from pathlib import Path
import re, sys, shutil

root = Path(sys.argv[1])
release = sys.argv[2]
source = Path(__file__).resolve().parent.parent
cutoff = 760
reference = 1080
width = re.compile(r'\((min|max)-width\s*:\s*(\d+)px\)', re.I)
media = re.compile(r'@media\s*([^{};\n]{1,200})\{')
calls = re.compile(r'(?<![\w.])(?:window\.)?matchMedia\s*\(\s*([\'"])(\((?:min|max)-width\s*:\s*\d+px\))\1\s*\)')

def layout_query(query):
    branches = []
    for item in query.split(','):
        item = item.strip()
        matches = list(width.finditer(item))
        if not matches or re.search(r'\b(?:not|or)\b', item, re.I):
            branches.append(item)
            continue
        # Preserve the existing behavior at every desktop width.
        branches.append(item + ' and (min-width:761px)')
        if all(reference >= int(m[2]) if m[1].lower() == 'min' else reference <= int(m[2]) for m in matches):
            residual = ' and '.join(part.strip() for part in re.split(r'\s+and\s+', item, flags=re.I) if not width.fullmatch(part.strip()))
            branches.append((residual + ' and ' if residual else '') + '(max-width:760px)')
    return ', '.join(branches)

def css(text):
    return media.sub(lambda m: '@media ' + layout_query(m[1]) + '{' if width.search(m[1]) else m[0], text)

def javascript(text):
    result = []
    in_chat = False
    for line in text.splitlines(keepends=True):
        if line.startswith('function initMobileChatInbox(){'):
            in_chat = True
        if in_chat:
            # The shared inbox already has a native responsive list/thread lifecycle.
            result.append(line)
            if line.strip() == 'initMobileChatInbox();':
                in_chat = False
            continue
        # Physical device affordances, including the chat keyboard and Apple Cash.
        if any(marker in line for marker in ('var mobileAppleCash', 'var onMobileIOS', "const mobile=matchMedia('(max-width:760px)').matches;", 'dw-mobile-chat-attach', 'roboticsChatEmbedded||matchMedia')):
            result.append(line)
        else:
            result.append(calls.sub(lambda m: 'window.dwDesktopLayoutMedia(' + m[1] + m[2] + m[1] + ')', line))
    return ''.join(result)

# Put the approved Workspace Reveal in both entry points before their first
# paint. The native auth, tracker and team controllers still own loading state.
def workspace_reveal(text, robotics):
    overlay_id = 'r-loading' if robotics else 'sq-startup-overlay'
    content_class = 'r-loading-content' if robotics else 'sq-startup-content'
    nav = '<div class="dw-reveal-nav-row"><i></i><b></b></div>' * 7
    def card(kind):
        return '<div class="dw-reveal-card dw-reveal-'+kind+'"><i></i><b></b></div>'
    shell = (
        '<div class="dw-reveal-shell" aria-hidden="true" inert>'
        '<aside class="dw-reveal-rail"><div class="dw-reveal-brand"><img src="/icons/icon-192.png" alt="" width="28" height="28"><b>DoWeo</b></div>'
        '<i class="dw-reveal-action"></i><div class="dw-reveal-nav">'+nav+'</div><div class="dw-reveal-rail-footer"><i></i><b></b></div></aside>'
        '<div class="dw-reveal-main"><div class="dw-reveal-top"><div class="dw-reveal-top-bars"><i></i><i></i><i></i></div><i class="dw-reveal-profile"></i></div>'
        '<div class="dw-reveal-greeting"><i></i><b></b></div>'
        '<div class="dw-reveal-grid">'+''.join(card(kind) for kind in ('net','owing','owed','income','spend'))+'</div>'
        '<div class="dw-reveal-chart"><i></i><b></b></div>'
        '<div class="dw-reveal-lists">'+card('activity')+card('trackers')+'</div></div>'
        '<div class="dw-reveal-dock"><i></i><i></i><i></i><i></i><i></i></div></div>'
    )
    marker = r'(<div id="'+overlay_id+r'"[^>]*)(>)'
    text, count = re.subn(marker, lambda m: m[1]+' data-dw-reveal="workspace"'+m[2]+shell, text, count=1)
    assert count == 1, 'Startup overlay missing: '+overlay_id
    content = '<div class="'+content_class+'">'
    assert text.count(content) == 1, 'Startup content missing: '+content_class
    details = ('<img class="dw-reveal-mark" src="/icons/icon-192.png" width="56" height="56" alt="">'
               '<span class="dw-reveal-dots" aria-hidden="true"><i></i><i></i><i></i></span>')
    text = text.replace(content, content+details, 1)
    if robotics:
        text = text.replace('<span id="r-loading-label">Loading…</span>', '<span id="r-loading-label">Opening workspace…</span>', 1)
    else:
        text = text.replace('<span class="dw-load-message">Loading your workspace…</span>', '<span class="dw-load-message">Opening workspace…</span>', 1)
    return text

helper = """<script id="dw-desktop-responsive-layout">(()=>{const native=window.matchMedia.bind(window);window.dwDesktopLayoutMedia=query=>{const m=/^\\((min|max)-width\\s*:\\s*(\\d+)px\\)$/.exec(query);if(!m)return native(query);const yes=m[1]==='min'?1080>=Number(m[2]):1080<=Number(m[2]);return native(query+' and (min-width:761px)'+(yes?', (max-width:760px)':''))};document.documentElement.classList.add('dw-desktop-responsive')})();</script>"""
names = {}
for name in ('doweo-responsive-desktop.css', 'doweo-responsive-desktop.js', 'doweo-workspace-reveal.css'):
    original = source / name
    fingerprint = original.stem + '.' + release + original.suffix
    shutil.copyfile(original, root / fingerprint)
    names[name] = fingerprint
    with (root / '_headers').open('a') as headers:
        headers.write('\n/' + fingerprint + '\n  Cache-Control: no-store, no-transform\n')
for path in [*root.glob('*.css'), *root.glob('robotics/*.css')]:
    if path.name in names.values() or path.name == 'auth-20261210.css':
        continue
    path.write_text(css(path.read_text()))
for path in [*root.glob('*.js'), *root.glob('robotics/*.js')]:
    if path.name in names.values() or path.name == 'sw.js':
        continue
    path.write_text(javascript(css(path.read_text())))
viewport = '<meta name="viewport" content="width=1440, viewport-fit=cover">'
for path in (root / 'index.html', root / 'robotics/index.html'):
    # Guest landing pages are genuinely responsive, not desktop-derived app
    # screens. Preserve their physical-width media queries in the release.
    raw = path.read_text()
    landing_style = re.compile(r'(<style id="dw-(?:robotics-)?public-home-style">[\s\S]*?</style>)')
    parts = landing_style.split(raw)
    assert len(parts) == 3, f'Expected one public landing stylesheet in {path}'
    text = javascript(css(parts[0])) + parts[1] + javascript(css(parts[2]))
    if path == root / 'index.html':
        # A normal-flow phone chat page must allow page scrolling. Keep the
        # existing gesture guard for embedded chat and desktop overlays.
        gesture = "if(pane.hidden||!media.matches||event.touches?.length>1)return;"
        assert text.count(gesture)==1, 'chat gesture guard'
        text = text.replace(gesture, "if(pane.hidden||!media.matches||event.touches?.length>1||document.body.dataset.phoneRoute==='chat')return;")
        # The legacy desktop route-positioning script writes inline !important
        # offsets based on the sidebar. It must never run at a physical phone width.
        anchor = "const enabled=mq.matches&&rail&&!body.matches("
        assert text.count(anchor)==1, 'legacy desktop route geometry anchor'
        text = text.replace(anchor, "const enabled=window.innerWidth>760&&mq.matches&&rail&&!body.matches(")
        text = text.replace("const dockRect=dock?.getBoundingClientRect(),footerTop=", "const phoneDock=document.getElementById('dw-phone-dock')||dock;const dockRect=phoneDock?.getBoundingClientRect(),footerTop=")
    assert text.count(viewport) == 1, path
    text = text.replace(viewport, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<link rel="stylesheet" href="/' + names['doweo-responsive-desktop.css'] + '">\n' + helper, 1)
    base_link = '<link rel="stylesheet" href="/' + names['doweo-responsive-desktop.css'] + '">'
    text = text.replace(base_link, base_link + '\n<link rel="stylesheet" href="/' + names['doweo-workspace-reveal.css'] + '">', 1)
    text = workspace_reveal(text, path != root / 'index.html')
    assert text.count('</body>') >= 1, path
    text = text.replace('</body>', '<script defer src="/' + names['doweo-responsive-desktop.js'] + '"></script></body>', 1)
    path.write_text(text)
print('Prepared desktop-derived phone layout:', release)
