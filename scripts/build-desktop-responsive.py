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

def prune_impossible_phone_media(text):
    """Remove only complete rules which layout_query makes impossible.

    For an original max-width <= 760 branch, the adapter adds min-width:761
    and cannot emit the reference-width phone branch. Keep mixed queries,
    strings, comments, and all unscoped CSS intact. Do not run on inline JS,
    auth, or the dedicated physical-width phone stylesheet.
    """
    ranges = []
    i = 0
    n = len(text)

    def skip_literal(pos):
        if text.startswith('/*', pos):
            end = text.find('*/', pos + 2)
            return n if end < 0 else end + 2
        if text[pos] in ("'", '"'):
            quote = text[pos]
            pos += 1
            while pos < n:
                if text[pos] == '\\':
                    pos += 2
                elif text[pos] == quote:
                    return pos + 1
                else:
                    pos += 1
            return n
        return pos

    while i < n:
        end = skip_literal(i)
        if end != i:
            i = end
            continue
        if text.startswith('@media', i):
            match = media.match(text, i)
            if match and all(
                not re.search(r'\b(?:not|or)\b', branch, re.I)
                and any(m[1].lower() == 'max' and int(m[2]) <= cutoff
                        for m in width.finditer(branch))
                for branch in match[1].split(',')
            ):
                depth, j = 1, match.end()
                while j < n and depth:
                    end = skip_literal(j)
                    if end != j:
                        j = end
                        continue
                    if text[j] == '{':
                        depth += 1
                    elif text[j] == '}':
                        depth -= 1
                    j += 1
                if depth:
                    raise ValueError('Unbalanced legacy media rule')
                if not re.search(r'@layer\b', text[match.end():j]):
                    ranges.append((i, j))
                i = j
                continue
        i += 1
    for a, b in reversed(ranges):
        text = text[:a] + text[b:]
    return text, len(ranges), sum(b-a for a,b in ranges)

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

helper = """<script id="dw-desktop-responsive-layout">(()=>{const native=window.matchMedia.bind(window);window.dwDesktopLayoutMedia=query=>{const m=/^\\((min|max)-width\\s*:\\s*(\\d+)px\\)$/.exec(query);if(!m)return native(query);const yes=m[1]==='min'?1080>=Number(m[2]):1080<=Number(m[2]);return native(query+' and (min-width:761px)'+(yes?', (max-width:760px)':''))};document.documentElement.classList.add('dw-desktop-responsive')})();</script>"""
names = {}
for name in ('doweo-responsive-desktop.css', 'doweo-responsive-desktop.js'):
    original = source / name
    fingerprint = original.stem + '.' + release + original.suffix
    shutil.copyfile(original, root / fingerprint)
    names[name] = fingerprint
    with (root / '_headers').open('a') as headers:
        headers.write('\n/' + fingerprint + '\n  Cache-Control: no-store, no-transform\n')
removed_blocks = removed_chars = 0
for path in [*root.glob('*.css'), *root.glob('robotics/*.css')]:
    if path.name in names.values() or path.name == 'auth-20261210.css':
        continue
    cleaned, blocks, chars = prune_impossible_phone_media(path.read_text())
    removed_blocks += blocks
    removed_chars += chars
    path.write_text(css(cleaned))
print('Pruned impossible legacy media rules:', removed_blocks, 'blocks;', removed_chars, 'characters')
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
    assert text.count('</body>') >= 1, path
    text = text.replace('</body>', '<script defer src="/' + names['doweo-responsive-desktop.js'] + '"></script></body>', 1)
    path.write_text(text)
print('Prepared desktop-derived phone layout:', release)
