"""Builds the single offline web app (dist/web/index.html) shared byte-for-byte by the Windows and Android packages.
Usage: python3 tools/build_web.py  (no network, no dev environment needed)"""
import base64, glob, hashlib, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'app', 'src'); FONTS = os.path.join(ROOT, 'app', 'vendor', 'fonts')
LAT = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"
def face(fam, fn, weight, rng):
    b = base64.b64encode(open(os.path.join(FONTS, fn), 'rb').read()).decode()
    return "@font-face{font-family:'%s';font-style:normal;font-display:swap;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}" % (fam, weight, b, rng)
fonts = ''.join([
    face('Inter', 'inter-latin-wght-normal.woff2', '100 900', LAT), face('Inter', 'inter-latin-ext-wght-normal.woff2', '100 900', EXT),
    face('IBM Plex Mono', 'ibm-plex-mono-latin-400-normal.woff2', '400', LAT), face('IBM Plex Mono', 'ibm-plex-mono-latin-ext-400-normal.woff2', '400', EXT),
    face('IBM Plex Mono', 'ibm-plex-mono-latin-600-normal.woff2', '600', LAT), face('IBM Plex Mono', 'ibm-plex-mono-latin-ext-600-normal.woff2', '600', EXT)])
css = open(os.path.join(SRC, 'styles.css'), encoding='utf-8').read()
js_files = sorted(glob.glob(os.path.join(SRC, '*.js')))
js = '\n'.join('/* ---- %s ---- */\n' % os.path.basename(f) + open(f, encoding='utf-8').read() for f in js_files)
src_hash = hashlib.sha256((css + js).encode()).hexdigest()[:12]
js = js.replace("ES.SCHEMA = 7;", "ES.SCHEMA = 7;\nES.BUILD = '%s';" % src_hash, 1)
assert '</script' not in js.lower(), 'script terminator inside source'
csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; connect-src https://api.anthropic.com; base-uri 'none'; form-action 'none'"
html = f"""<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<meta name="theme-color" content="#101215"><meta name="color-scheme" content="dark light">
<title>EFT ve Sedona</title>
<style>{fonts}
{css}</style></head>
<body><div id="app" class="app"></div><noscript>EFT ve Sedona JavaScript gerektirir. / EFT ve Sedona needs JavaScript.</noscript>
<script>
{js}
</script></body></html>
"""
out = os.path.join(ROOT, 'dist', 'web'); os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
print('built', os.path.join(out, 'index.html'), len(html.encode()), 'bytes; build', src_hash, '; sha256', hashlib.sha256(html.encode()).hexdigest())
