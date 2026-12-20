"""EFT ve Sedona 7.0 — APK builder that needs no Android SDK.

Produces the same app as android/ (Gradle) from the shared web build:
  * classes.dex  — MainActivity + Chrome, hand-assembled to mirror android/app/src/main/java/.../*.java
  * AndroidManifest.xml (binary) — package, versionCode 10 / 7.0, minSdk 24, targetSdk 29, configChanges, adjustResize
  * assets/index.html — byte-identical to the Windows build
  * v1 (JAR) signature

Usage:
  python3 tools/build_apk.py dist/web/index.html out.apk --key /secure/place/signing.pem     # release (in-place update of 6.2)
  python3 tools/build_apk.py dist/web/index.html out-debug.apk --debug [--debug-key file.pem] # separate app id, separate key
The release key is never stored in this source tree.
"""
import struct, zlib, hashlib, base64, zipfile, sys, datetime, argparse, os

ap = argparse.ArgumentParser()
ap.add_argument("html"); ap.add_argument("out")
ap.add_argument("--key", help="PEM private key used for the published 6.x APKs (release only)")
ap.add_argument("--debug", action="store_true", help="build the separate debug app (com.eray.yaklasma.debug)")
ap.add_argument("--debug-key", default=os.path.join(os.path.expanduser("~"), ".eftvesedona-debug-key.pem"))
ap.add_argument("--version-code", type=int, default=10); ap.add_argument("--version-name", default="7.0")
args = ap.parse_args()
if not args.debug and not args.key:
    sys.exit("release build needs --key (the 6.x signing key); use --debug for a test package")

PKG = "com.eray.yaklasma" + (".debug" if args.debug else "")
LABEL = "EFT ve Sedona (deneme)" if args.debug else "EFT ve Sedona"
VNAME = args.version_name + ("-debug" if args.debug else "")

# ====================================================================== DEX assembler
def uleb(n):
    out = bytearray()
    while True:
        b = n & 0x7f; n >>= 7
        if n: out.append(b | 0x80)
        else: out.append(b); return bytes(out)

def shorty(t): return t if t in "VZBSCIJFD" else "L"

class Code:
    """Instruction list with labels. Every instruction size is known up front, so offsets resolve in one pass."""
    def __init__(self, regs, ins):
        self.regs, self.ins, self.items, self.labels, self.tries, self.outs = regs, ins, [], {}, [], 0
    def size(self): return sum(i[0] for i in self.items)
    def label(self, n): self.labels[n] = self.size()
    def _add(self, units, fn): self.items.append((units, fn))
    # ---- instructions
    def invoke(self, kind, regs, m):
        op = {"virtual": 0x6e, "super": 0x6f, "direct": 0x70, "static": 0x71, "interface": 0x72}[kind]
        assert len(regs) <= 5; self.outs = max(self.outs, len(regs)); REFS["m"].add(m)
        def f(at, r=regs + [0] * (5 - len(regs)), n=len(regs)):
            return struct.pack("<BBHBB", op, (n << 4) | r[4], MID[m], (r[1] << 4) | r[0], (r[3] << 4) | r[2])
        self._add(3, f)
    def move_result(self, a): self._add(1, lambda at: bytes([0x0a, a]))
    def move_result_obj(self, a): self._add(1, lambda at: bytes([0x0c, a]))
    def move_exception(self, a): self._add(1, lambda at: bytes([0x0d, a]))
    def ret_void(self): self._add(1, lambda at: bytes([0x0e, 0]))
    def ret(self, a): self._add(1, lambda at: bytes([0x0f, a]))
    def const4(self, a, v): assert -8 <= v <= 7 and a < 16; self._add(1, lambda at: bytes([0x12, ((v & 0xf) << 4) | a]))
    def const16(self, a, v): self._add(2, lambda at: struct.pack("<BBh", 0x13, a, v))
    def const_string(self, a, s):
        REFS["s"].add(s); self._add(2, lambda at: struct.pack("<BBH", 0x1a, a, SID[s]))
    def new_instance(self, a, t): REFS["t"].add(t); self._add(2, lambda at: struct.pack("<BBH", 0x22, a, TID[t]))
    def _field(self, op, a, b, fld):
        REFS["f"].add(fld); self._add(2, lambda at: struct.pack("<BBH", op, (b << 4) | a, FID[fld]))
    def iget(self, a, b, f): self._field(0x52, a, b, f)
    def iget_obj(self, a, b, f): self._field(0x54, a, b, f)
    def iput_obj(self, a, b, f): self._field(0x5b, a, b, f)
    def add_lit8(self, a, b, v): self._add(2, lambda at: struct.pack("<BBBb", 0xd8, a, b, v))
    def and_lit8(self, a, b, v): self._add(2, lambda at: struct.pack("<BBBb", 0xdd, a, b, v))
    def goto(self, l): self._add(2, lambda at: struct.pack("<BBh", 0x29, 0, self.labels[l] - at))
    def if_z(self, cond, a, l):
        op = {"eqz": 0x38, "nez": 0x39}[cond]; self._add(2, lambda at: struct.pack("<BBh", op, a, self.labels[l] - at))
    def if_2(self, cond, a, b, l):
        op = {"eq": 0x32, "ne": 0x33}[cond]; self._add(2, lambda at: struct.pack("<BBh", op, (b << 4) | a, self.labels[l] - at))
    def try_catch_all(self, start, end, handler): self.tries.append((start, end, handler))
    # ---- encoding
    def encode(self):
        out, at = bytearray(), 0
        for units, fn in self.items:
            b = fn(at); assert len(b) == units * 2, (units, b); out += b; at += units
        n_ins = at
        res = struct.pack("<HHHHII", self.regs, self.ins, self.outs, len(self.tries), 0, n_ins) + bytes(out)
        if self.tries:
            if n_ins % 2: res += b"\0\0"
            # one catch-all handler list entry per try
            handlers, hoffs = bytearray(uleb(len(self.tries))), []
            for s, e, h in self.tries:
                hoffs.append(len(handlers)); handlers += b"\x00" + uleb(self.labels[h])   # sleb128(0) + catch_all_addr
            for (s, e, h), ho in zip(self.tries, hoffs):
                res += struct.pack("<IHH", self.labels[s], self.labels[e] - self.labels[s], ho)
            res += bytes(handlers)
        return res

REFS = {"s": set(), "t": set(), "f": set(), "m": set()}
SID = TID = FID = MID = None

# ---- names
MA = "Lcom/eray/yaklasma/MainActivity;"; CH = "Lcom/eray/yaklasma/Chrome;"
ACT = "Landroid/app/Activity;"; BUN = "Landroid/os/Bundle;"; WV = "Landroid/webkit/WebView;"; WS = "Landroid/webkit/WebSettings;"
CTX = "Landroid/content/Context;"; VIEW = "Landroid/view/View;"; STR = "Ljava/lang/String;"; OBJ = "Ljava/lang/Object;"
WCC = "Landroid/webkit/WebChromeClient;"; FCP = "Landroid/webkit/WebChromeClient$FileChooserParams;"
VCB = "Landroid/webkit/ValueCallback;"; JPR = "Landroid/webkit/JsPromptResult;"; INT = "Landroid/content/Intent;"
URI = "Landroid/net/Uri;"; URIA = "[Landroid/net/Uri;"; CFG = "Landroid/content/res/Configuration;"; RES = "Landroid/content/res/Resources;"
CR = "Landroid/content/ContentResolver;"; OS = "Ljava/io/OutputStream;"; BA = "[B"
def meth(c, n, ret, *params): return (c, n, ret, tuple(params))
def fld(c, n, t): return (c, n, t)

F_WV, F_CB, F_PEND, F_A = fld(MA, "wv", WV), fld(MA, "fileCb", VCB), fld(MA, "pending", STR), fld(CH, "a", MA)
F_UIMODE = fld(CFG, "uiMode", "I")
MARK = " EFTveSedonaAndroid"

# ---------------- MainActivity
ma_init = Code(1, 1); ma_init.invoke("direct", [0], meth(ACT, "<init>", "V")); ma_init.ret_void()

oc = Code(6, 2)                        # v0..v3, p0=v4, p1=v5
oc.invoke("super", [4, 5], meth(ACT, "onCreate", "V", BUN))
oc.const4(0, 1); oc.invoke("virtual", [4, 0], meth(ACT, "requestWindowFeature", "Z", "I"))
oc.new_instance(0, WV); oc.invoke("direct", [0, 4], meth(WV, "<init>", "V", CTX)); oc.iput_obj(0, 4, F_WV)
oc.invoke("virtual", [0], meth(WV, "getSettings", WS)); oc.move_result_obj(1)
oc.const4(2, 1)
for n in ("setJavaScriptEnabled", "setDomStorageEnabled", "setAllowFileAccess"): oc.invoke("virtual", [1, 2], meth(WS, n, "V", "Z"))
oc.invoke("virtual", [1], meth(WS, "getUserAgentString", STR)); oc.move_result_obj(2)
oc.invoke("virtual", [4], meth(MA, "isNight", "Z")); oc.move_result(3)
oc.if_z("eqz", 3, "day"); oc.const_string(3, MARK + " ESNight"); oc.goto("cat")
oc.label("day"); oc.const_string(3, MARK)
oc.label("cat"); oc.invoke("virtual", [2, 3], meth(STR, "concat", STR, STR)); oc.move_result_obj(2)
oc.invoke("virtual", [1, 2], meth(WS, "setUserAgentString", "V", STR))
oc.new_instance(2, CH); oc.invoke("direct", [2, 4], meth(CH, "<init>", "V", MA))
oc.invoke("virtual", [0, 2], meth(WV, "setWebChromeClient", "V", WCC))
oc.invoke("virtual", [4, 0], meth(ACT, "setContentView", "V", VIEW))
oc.const_string(1, "file:///android_asset/index.html"); oc.invoke("virtual", [0, 1], meth(WV, "loadUrl", "V", STR))
oc.ret_void()

night = Code(3, 1)                     # v0,v1, p0=v2
night.invoke("virtual", [2], meth(ACT, "getResources", RES)); night.move_result_obj(0)
night.invoke("virtual", [0], meth(RES, "getConfiguration", CFG)); night.move_result_obj(0)
night.iget(0, 0, F_UIMODE); night.and_lit8(0, 0, 0x30); night.const16(1, 0x20)
night.if_2("ne", 0, 1, "no"); night.const4(0, 1); night.ret(0)
night.label("no"); night.const4(0, 0); night.ret(0)

js = Code(4, 2)                        # v0,v1, p0=v2, p1=v3
js.iget_obj(0, 2, F_WV); js.if_z("eqz", 0, "end"); js.const4(1, 0)
js.invoke("virtual", [0, 3, 1], meth(WV, "evaluateJavascript", "V", STR, VCB)); js.label("end"); js.ret_void()
M_JS = meth(MA, "js", "V", STR)

def simple_js(regs_code, s, super_m=None):
    c = Code(2, 1)                     # v0, p0=v1
    if super_m: c.invoke("super", [1], super_m)
    c.const_string(0, s); c.invoke("virtual", [1, 0], M_JS); c.ret_void(); return c
back = simple_js(None, "window.__esBack?window.__esBack():prompt('ES_EXIT')")
pause = simple_js(None, "window.__esPause&&window.__esPause()", meth(ACT, "onPause", "V"))

cfgc = Code(3, 2)                      # v0, p0=v1, p1=v2
cfgc.invoke("super", [1, 2], meth(ACT, "onConfigurationChanged", "V", CFG))
cfgc.invoke("virtual", [1], meth(MA, "isNight", "Z")); cfgc.move_result(0)
cfgc.if_z("eqz", 0, "day"); cfgc.const_string(0, "window.__esNight&&window.__esNight(1)"); cfgc.goto("go")
cfgc.label("day"); cfgc.const_string(0, "window.__esNight&&window.__esNight(0)")
cfgc.label("go"); cfgc.invoke("virtual", [1, 0], M_JS); cfgc.ret_void()

oar = Code(7, 4)                       # v0..v2, p0=v3 this, p1=v4 req, p2=v5 res, p3=v6 data
oar.const4(0, 1); oar.if_2("ne", 4, 0, "save")
oar.iget_obj(1, 3, F_CB); oar.const4(0, 0); oar.iput_obj(0, 3, F_CB); oar.if_z("eqz", 1, "ret")
oar.invoke("static", [5, 6], meth(FCP, "parseResult", URIA, "I", INT)); oar.move_result_obj(0)
oar.invoke("interface", [1, 0], meth(VCB, "onReceiveValue", "V", OBJ))
oar.label("ret"); oar.ret_void()
oar.label("save"); oar.const4(0, 2); oar.if_2("ne", 4, 0, "ret")
oar.iget_obj(1, 3, F_PEND); oar.const4(0, 0); oar.iput_obj(0, 3, F_PEND)
oar.const4(0, -1); oar.if_2("ne", 5, 0, "cancel"); oar.if_z("eqz", 6, "cancel"); oar.if_z("eqz", 1, "cancel")
oar.label("t0")
oar.invoke("virtual", [3], meth(ACT, "getContentResolver", CR)); oar.move_result_obj(0)
oar.invoke("virtual", [6], meth(INT, "getData", URI)); oar.move_result_obj(2)
oar.invoke("virtual", [0, 2], meth(CR, "openOutputStream", OS, URI)); oar.move_result_obj(0)
oar.const_string(2, "UTF-8"); oar.invoke("virtual", [1, 2], meth(STR, "getBytes", BA, STR)); oar.move_result_obj(2)
oar.invoke("virtual", [0, 2], meth(OS, "write", "V", BA)); oar.invoke("virtual", [0], meth(OS, "close", "V"))
oar.label("t1")
oar.const_string(0, "window.__esSaved&&window.__esSaved(1)"); oar.invoke("virtual", [3, 0], M_JS); oar.ret_void()
oar.label("cancel"); oar.const_string(0, "window.__esSaved&&window.__esSaved(2)"); oar.invoke("virtual", [3, 0], M_JS); oar.ret_void()
oar.label("catch"); oar.move_exception(0); oar.const_string(0, "window.__esSaved&&window.__esSaved(0)"); oar.invoke("virtual", [3, 0], M_JS); oar.ret_void()
oar.try_catch_all("t0", "t1", "catch")

# ---------------- Chrome
ch_init = Code(2, 2)                   # p0=v0, p1=v1
ch_init.invoke("direct", [0], meth(WCC, "<init>", "V")); ch_init.iput_obj(1, 0, F_A); ch_init.ret_void()

jp = Code(13, 6)                       # v0..v6, p0=v7 this, p1=v8 view, p2=v9 url, p3=v10 msg, p4=v11 def, p5=v12 result
CONF = meth(JPR, "confirm", "V", STR); SUB1 = meth(STR, "substring", STR, "I"); SUB2 = meth(STR, "substring", STR, "I", "I"); IDX = meth(STR, "indexOf", "I", "I")
jp.const_string(0, "ES_EXIT"); jp.invoke("virtual", [0, 10], meth(STR, "equals", "Z", OBJ)); jp.move_result(0)
jp.if_z("eqz", 0, "notexit"); jp.const_string(0, ""); jp.invoke("virtual", [12, 0], CONF)
jp.iget_obj(0, 7, F_A); jp.invoke("virtual", [0], meth(ACT, "finish", "V")); jp.const4(0, 1); jp.ret(0)
jp.label("notexit"); jp.if_z("eqz", 10, "no")
jp.const_string(0, "ES_SAVE\n"); jp.invoke("virtual", [10, 0], meth(STR, "startsWith", "Z", STR)); jp.move_result(0); jp.if_z("eqz", 0, "no")
jp.label("t0")
jp.const16(0, 8); jp.invoke("virtual", [10, 0], SUB1); jp.move_result_obj(1)
jp.const16(0, 10); jp.invoke("virtual", [1, 0], IDX); jp.move_result(2)
jp.const4(0, 0); jp.invoke("virtual", [1, 0, 2], SUB2); jp.move_result_obj(3)
jp.add_lit8(2, 2, 1); jp.invoke("virtual", [1, 2], SUB1); jp.move_result_obj(1)
jp.const16(0, 10); jp.invoke("virtual", [1, 0], IDX); jp.move_result(2)
jp.const4(0, 0); jp.invoke("virtual", [1, 0, 2], SUB2); jp.move_result_obj(4)
jp.add_lit8(2, 2, 1); jp.invoke("virtual", [1, 2], SUB1); jp.move_result_obj(1)
jp.iget_obj(0, 7, F_A); jp.iput_obj(1, 0, F_PEND)
jp.new_instance(5, INT); jp.const_string(6, "android.intent.action.CREATE_DOCUMENT"); jp.invoke("direct", [5, 6], meth(INT, "<init>", "V", STR))
jp.const_string(6, "android.intent.category.OPENABLE"); jp.invoke("virtual", [5, 6], meth(INT, "addCategory", INT, STR))
jp.invoke("virtual", [5, 3], meth(INT, "setType", INT, STR))
jp.const_string(6, "android.intent.extra.TITLE"); jp.invoke("virtual", [5, 6, 4], meth(INT, "putExtra", INT, STR, STR))
jp.const4(6, 2); jp.invoke("virtual", [0, 5, 6], meth(ACT, "startActivityForResult", "V", INT, "I"))
jp.const_string(6, "1"); jp.invoke("virtual", [12, 6], CONF)
jp.label("t1")
jp.label("yes"); jp.const4(0, 1); jp.ret(0)
jp.label("catch"); jp.move_exception(0); jp.iget_obj(0, 7, F_A); jp.const4(1, 0); jp.iput_obj(1, 0, F_PEND)
jp.const_string(1, "0"); jp.invoke("virtual", [12, 1], CONF); jp.goto("yes")
jp.label("no"); jp.const4(0, 0); jp.ret(0)
jp.try_catch_all("t0", "t1", "catch")

fc = Code(7, 4)                        # v0..v2, p0=v3 this, p1=v4 view, p2=v5 cb, p3=v6 params
fc.iget_obj(0, 3, F_A); fc.iget_obj(1, 0, F_CB); fc.if_z("eqz", 1, "set")
fc.const4(2, 0); fc.invoke("interface", [1, 2], meth(VCB, "onReceiveValue", "V", OBJ))
fc.label("set"); fc.iput_obj(5, 0, F_CB)
fc.label("t0")
fc.invoke("virtual", [6], meth(FCP, "createIntent", INT)); fc.move_result_obj(1)
fc.const4(2, 1); fc.invoke("virtual", [0, 1, 2], meth(ACT, "startActivityForResult", "V", INT, "I"))
fc.label("t1")
fc.const4(0, 1); fc.ret(0)
fc.label("catch"); fc.move_exception(1); fc.iget_obj(0, 3, F_A); fc.const4(1, 0); fc.iput_obj(1, 0, F_CB); fc.const4(0, 0); fc.ret(0)
fc.try_catch_all("t0", "t1", "catch")

PUB, CONS = 0x1, 0x10000
CLASSES = [
    dict(name=MA, sup=ACT, access=PUB, fields=[(F_WV, PUB), (F_CB, PUB), (F_PEND, PUB)],
         direct=[(meth(MA, "<init>", "V"), PUB | CONS, ma_init)],
         virtual=[(meth(MA, "onCreate", "V", BUN), PUB, oc), (meth(MA, "isNight", "Z"), PUB, night), (M_JS, PUB, js),
                  (meth(MA, "onConfigurationChanged", "V", CFG), PUB, cfgc), (meth(MA, "onBackPressed", "V"), PUB, back),
                  (meth(MA, "onPause", "V"), PUB, pause), (meth(MA, "onActivityResult", "V", "I", "I", INT), PUB, oar)]),
    dict(name=CH, sup=WCC, access=PUB, fields=[(F_A, PUB | 0x10)],
         direct=[(meth(CH, "<init>", "V", MA), PUB | CONS, ch_init)],
         virtual=[(meth(CH, "onJsPrompt", "Z", WV, STR, STR, STR, JPR), PUB, jp),
                  (meth(CH, "onShowFileChooser", "Z", WV, VCB, FCP), PUB, fc)]),
]

# ---- collect every referenced item
for c in CLASSES:
    REFS["t"] |= {c["name"], c["sup"]}
    for f, _ in c["fields"]: REFS["f"].add(f)
    for m, _, _ in c["direct"] + c["virtual"]: REFS["m"].add(m)
for (c, n, t) in REFS["f"]: REFS["t"] |= {c, t}; REFS["s"].add(n)
protos_set = set()
for (c, n, r, ps) in REFS["m"]:
    REFS["t"] |= {c, r, *ps}; REFS["s"].add(n); protos_set.add((r, ps))
REFS["s"] |= REFS["t"] | {shorty(r) + "".join(shorty(p) for p in ps) for r, ps in protos_set}
strings = sorted(REFS["s"]); assert all(s.isascii() for s in strings)   # ASCII → byte order == UTF-16 order
SID = {s: i for i, s in enumerate(strings)}
types = sorted(REFS["t"], key=lambda t: SID[t]); TID = {t: i for i, t in enumerate(types)}
protos = sorted(protos_set, key=lambda p: (TID[p[0]], [TID[x] for x in p[1]])); PID = {p: i for i, p in enumerate(protos)}
fields = sorted(REFS["f"], key=lambda f: (TID[f[0]], SID[f[1]], TID[f[2]])); FID = {f: i for i, f in enumerate(fields)}
methods = sorted(REFS["m"], key=lambda m: (TID[m[0]], SID[m[1]], PID[(m[2], m[3])])); MID = {m: i for i, m in enumerate(methods)}

def align(b, n=4):
    while len(b) % n: b += b"\0"
    return b
HDR = 0x70
n_s, n_t, n_p, n_f, n_m, n_c = len(strings), len(types), len(protos), len(fields), len(methods), len(CLASSES)
off_sid = HDR; off_tid = off_sid + 4 * n_s; off_pid = off_tid + 4 * n_t; off_fid = off_pid + 12 * n_p
off_mid = off_fid + 8 * n_f; off_cd = off_mid + 8 * n_m; data_off = off_cd + 32 * n_c
data = bytearray()
def here(): return data_off + len(data)
code_off, n_code = {}, 0
code_start = here()
for c in CLASSES:
    for m, acc, code in c["direct"] + c["virtual"]:
        data = align(data); code_off[m] = here(); data += code.encode(); n_code += 1
tl_offs = {}; data = align(data); tl_start = here()
for p in protos:
    if p[1] and p[1] not in tl_offs:
        data = align(data); tl_offs[p[1]] = here()
        data += struct.pack("<I", len(p[1])) + b"".join(struct.pack("<H", TID[x]) for x in p[1])
sd_start = here(); s_offs = []
for s in strings: s_offs.append(here()); data += uleb(len(s)) + s.encode() + b"\0"
cdata_start = here(); cdata_off = {}
for c in CLASSES:
    cdata_off[c["name"]] = here()
    fl = sorted(c["fields"], key=lambda x: FID[x[0]]); dm = sorted(c["direct"], key=lambda x: MID[x[0]]); vm = sorted(c["virtual"], key=lambda x: MID[x[0]])
    data += uleb(0) + uleb(len(fl)) + uleb(len(dm)) + uleb(len(vm))
    prev = 0
    for f, acc in fl: data += uleb(FID[f] - prev) + uleb(acc); prev = FID[f]
    for lst in (dm, vm):
        prev = 0
        for m, acc, code in lst: data += uleb(MID[m] - prev) + uleb(acc) + uleb(code_off[m]); prev = MID[m]
data = align(data); map_off = here()
items = [(0x0000, 1, 0), (0x0001, n_s, off_sid), (0x0002, n_t, off_tid), (0x0003, n_p, off_pid), (0x0004, n_f, off_fid),
         (0x0005, n_m, off_mid), (0x0006, n_c, off_cd), (0x2001, n_code, code_start), (0x1001, len(tl_offs), tl_start),
         (0x2002, n_s, sd_start), (0x2000, n_c, cdata_start), (0x1000, 1, map_off)]
items = sorted(items, key=lambda x: x[2])
data += struct.pack("<I", len(items)) + b"".join(struct.pack("<HHII", t, 0, c, o) for t, c, o in items)
body = bytearray()
body += b"".join(struct.pack("<I", o) for o in s_offs)
body += b"".join(struct.pack("<I", SID[t]) for t in types)
for p in protos:
    body += struct.pack("<III", SID[shorty(p[0]) + "".join(shorty(x) for x in p[1])], TID[p[0]], tl_offs.get(p[1], 0))
for f in fields: body += struct.pack("<HHI", TID[f[0]], TID[f[2]], SID[f[1]])
for m in methods: body += struct.pack("<HHI", TID[m[0]], PID[(m[2], m[3])], SID[m[1]])
for c in CLASSES:
    body += struct.pack("<IIIIIIII", TID[c["name"]], c["access"], TID[c["sup"]], 0, 0xFFFFFFFF, 0, cdata_off[c["name"]], 0)
assert HDR + len(body) == data_off
file_size = data_off + len(data)
hdr = bytearray(b"dex\n035\0" + b"\0" * 24)
hdr += struct.pack("<IIIIII", file_size, HDR, 0x12345678, 0, 0, map_off)
hdr += struct.pack("<II", n_s, off_sid) + struct.pack("<II", n_t, off_tid) + struct.pack("<II", n_p, off_pid)
hdr += struct.pack("<II", n_f, off_fid) + struct.pack("<II", n_m, off_mid) + struct.pack("<II", n_c, off_cd)
hdr += struct.pack("<II", file_size - data_off, data_off)
dex = bytearray(hdr + body + data)
dex[12:32] = hashlib.sha1(dex[32:]).digest()
dex[8:12] = struct.pack("<I", zlib.adler32(bytes(dex[12:])) & 0xffffffff)
dex = bytes(dex)

# ====================================================================== binary AndroidManifest.xml
A = {"label": 0x01010001, "name": 0x01010003, "exported": 0x01010010, "configChanges": 0x0101001f, "minSdkVersion": 0x0101020c,
     "versionCode": 0x0101021b, "versionName": 0x0101021c, "windowSoftInputMode": 0x0101022b, "targetSdkVersion": 0x01010270,
     "allowBackup": 0x01010280}
attr_names = list(A)
pool = attr_names + ["android", "http://schemas.android.com/apk/res/android", "package", PKG, "manifest", "uses-sdk", "application",
                     "activity", "intent-filter", "action", "category", LABEL, "com.eray.yaklasma.MainActivity", "android.intent.action.MAIN",
                     "android.intent.category.LAUNCHER", "uses-permission", "android.permission.INTERNET", VNAME]
P = {s: i for i, s in enumerate(pool)}
def enc_len8(n): return bytes([n]) if n < 0x80 else bytes([0x80 | (n >> 8), n & 0xff])
sdata = bytearray(); soffs = []
for s in pool:
    soffs.append(len(sdata)); b = s.encode("utf-8"); sdata += enc_len8(len(s)) + enc_len8(len(b)) + b + b"\0"
sdata = align(sdata)
sp_hdr = 28; strings_start = sp_hdr + 4 * len(pool)
sp = struct.pack("<HHIIIIII", 0x0001, sp_hdr, strings_start + len(sdata), len(pool), 0, 0x100, strings_start, 0)
sp += b"".join(struct.pack("<I", o) for o in soffs) + sdata
rm = struct.pack("<HHI", 0x0180, 8, 8 + 4 * len(attr_names)) + b"".join(struct.pack("<I", A[n]) for n in attr_names)
NS = P["http://schemas.android.com/apk/res/android"]; NONE = 0xFFFFFFFF
TSTR, TINT, THEX, TBOOL = 0x03, 0x10, 0x11, 0x12
def attr(name, typ, val):
    if typ == TSTR: raw, d = P[val], P[val]
    elif typ == TBOOL: raw, d = NONE, 0xFFFFFFFF if val else 0
    else: raw, d = NONE, val
    return (A[name], struct.pack("<IIIHBBI", NS, P[name], raw, 8, 0, typ, d))
nodes = bytearray(); line = [1]
def start(tag, attrs):
    attrs = sorted(attrs, key=lambda a: a[0])
    b = struct.pack("<IIHHHHHH", NONE, P[tag], 20, 20, len(attrs), 0, 0, 0) + b"".join(a[1] for a in attrs)
    nodes.extend(struct.pack("<HHIII", 0x0102, 16, 16 + len(b), line[0], NONE) + b); line[0] += 1
def end(tag): nodes.extend(struct.pack("<HHIIIII", 0x0103, 16, 24, line[0], NONE, NONE, P[tag])); line[0] += 1
ns_start = struct.pack("<HHIIIII", 0x0100, 16, 24, 1, NONE, P["android"], NS)
start("manifest", [attr("versionCode", TINT, args.version_code), attr("versionName", TSTR, VNAME),
                   (0, struct.pack("<IIIHBBI", NONE, P["package"], P[PKG], 8, 0, TSTR, P[PKG]))])
start("uses-sdk", [attr("minSdkVersion", TINT, 24), attr("targetSdkVersion", TINT, 29)]); end("uses-sdk")
start("uses-permission", [attr("name", TSTR, "android.permission.INTERNET")]); end("uses-permission")
start("application", [attr("label", TSTR, LABEL), attr("allowBackup", TBOOL, True)])
CONFIG = 0x0080 | 0x0400 | 0x0800 | 0x0100 | 0x0010 | 0x0020 | 0x0040 | 0x1000 | 0x0200
start("activity", [attr("name", TSTR, "com.eray.yaklasma.MainActivity"), attr("exported", TBOOL, True),
                   attr("configChanges", THEX, CONFIG), attr("windowSoftInputMode", THEX, 0x10)])
start("intent-filter", [])
start("action", [attr("name", TSTR, "android.intent.action.MAIN")]); end("action")
start("category", [attr("name", TSTR, "android.intent.category.LAUNCHER")]); end("category")
end("intent-filter"); end("activity"); end("application"); end("manifest")
ns_end = struct.pack("<HHIIIII", 0x0101, 16, 24, line[0], NONE, P["android"], NS)
xml_body = sp + rm + ns_start + bytes(nodes) + ns_end
axml = struct.pack("<HHI", 0x0003, 8, 8 + len(xml_body)) + xml_body

# ====================================================================== zip + v1 signature
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs7

entries = [("AndroidManifest.xml", axml), ("classes.dex", dex), ("assets/index.html", open(args.html, "rb").read())]
b64 = lambda b: base64.b64encode(b).decode()
main_attr = "Manifest-Version: 1.0\r\nCreated-By: 1.0 (Android)\r\n\r\n"
mf, sf_entries = main_attr, ""
for n, b in entries:
    sec = f"Name: {n}\r\nSHA-256-Digest: {b64(hashlib.sha256(b).digest())}\r\n\r\n"
    mf += sec; sf_entries += f"Name: {n}\r\nSHA-256-Digest: {b64(hashlib.sha256(sec.encode()).digest())}\r\n\r\n"
mf_b = mf.encode()
sf = ("Signature-Version: 1.0\r\nCreated-By: 1.0 (Android)\r\n"
      f"SHA-256-Digest-Manifest: {b64(hashlib.sha256(mf_b).digest())}\r\n"
      f"SHA-256-Digest-Manifest-Main-Attributes: {b64(hashlib.sha256(main_attr.encode()).digest())}\r\n\r\n" + sf_entries).encode()
if args.debug:
    if os.path.exists(args.debug_key): key = serialization.load_pem_private_key(open(args.debug_key, "rb").read(), None)
    else:
        key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        fd = os.open(args.debug_key, os.O_WRONLY | os.O_CREAT, 0o600)
        os.write(fd, key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())); os.close(fd)
    cn = "EFT ve Sedona debug"
else:
    key = serialization.load_pem_private_key(open(args.key, "rb").read(), None); cn = "Eray Yazgac"   # same certificate as 6.x
name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, cn)])
now = datetime.datetime(2026, 1, 1)
cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(1)
        .not_valid_before(now).not_valid_after(now + datetime.timedelta(days=365 * 30)).sign(key, hashes.SHA256()))
sig = (pkcs7.PKCS7SignatureBuilder().set_data(sf).add_signer(cert, key, hashes.SHA256())
       .sign(serialization.Encoding.DER, [pkcs7.PKCS7Options.DetachedSignature, pkcs7.PKCS7Options.NoAttributes]))
with zipfile.ZipFile(args.out, "w") as z:
    for n, b in entries + [("META-INF/MANIFEST.MF", mf_b), ("META-INF/CERT.SF", sf), ("META-INF/CERT.RSA", sig)]:
        z.writestr(zipfile.ZipInfo(n, (2026, 1, 1, 0, 0, 0)), b, compress_type=zipfile.ZIP_DEFLATED)
print("ok", args.out, PKG, VNAME, "dex", len(dex), "cert-sha256", hashlib.sha256(cert.public_bytes(serialization.Encoding.DER)).hexdigest())
