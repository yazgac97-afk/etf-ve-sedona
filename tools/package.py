"""Assemble the 7.0 delivery from one web build: Windows ZIP, Android release + debug APK, source ZIP, promo, docs.
   python3 tools/package.py <out-dir> --key <6.x signing key .pem>
Verifies that every package carries the byte-identical index.html."""
import re, argparse, hashlib, os, shutil, subprocess, sys, zipfile, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("--key", required=True); ap.add_argument("--debug-key", default=os.path.expanduser("~/.eftvesedona-debug-key.pem"))
a = ap.parse_args()
V = "7.0"; OUT = os.path.join(a.out, f"EFT-ve-Sedona-{V}"); shutil.rmtree(OUT, ignore_errors=True)
for d in ("uygulama", "tanitim/ekran-goruntuleri", "belgeler"): os.makedirs(os.path.join(OUT, d), exist_ok=True)
sha = lambda b: hashlib.sha256(b).hexdigest()
WEB = os.path.join(ROOT, "dist/web/index.html"); web = open(WEB, "rb").read()
DATE = (2026, 12, 20, 0, 0, 0)
def zadd(z, name, data):
    zi = zipfile.ZipInfo(name, DATE); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16; z.writestr(zi, data)

# Android
apk = os.path.join(OUT, "uygulama", f"EFT-ve-Sedona-{V}.apk"); apk_dbg = os.path.join(OUT, "uygulama", f"EFT-ve-Sedona-{V}-deneme.apk")
subprocess.run([sys.executable, os.path.join(ROOT, "tools/build_apk.py"), WEB, apk, "--key", a.key], check=True)
subprocess.run([sys.executable, os.path.join(ROOT, "tools/build_apk.py"), WEB, apk_dbg, "--debug", "--debug-key", a.debug_key], check=True)

# Windows
win = os.path.join(OUT, "uygulama", f"EFT-ve-Sedona-{V}-Windows.zip")
bat = open(os.path.join(ROOT, "windows/EFT ve Sedona.bat"), encoding="ascii").read().replace("\r\n", "\n").replace("\n", "\r\n").encode("ascii")
readme = ("EFT ve Sedona 7.0 - Windows\r\n\r\n"
          "1) Bu klasoru istedigin yere cikar (klasor adinda bosluk ve Turkce harf olabilir).\r\n"
          "2) 'EFT ve Sedona.bat' dosyasina cift tikla. Edge uygulama penceresinde acilir.\r\n"
          "   Edge yoksa index.html varsayilan tarayicida acilir.\r\n"
          "3) 6.2'yi bu bilgisayarda Edge ile kullandiysan, acilista '6.2 verin bulundu' karti cikar: Incele -> Aktar.\r\n"
          "   Kart cikmazsa: eski-veriyi-aktar.html dosyasini 6.2'yi kullandigin tarayicida ac, dosyayi kaydet,\r\n"
          "   7.0'da Kayit -> Ice aktar ile sec.\r\n\r\n"
          "Kayitlarin yalnizca bu bilgisayarda, tarayici profilinde durur. Ayrintilar: KURULUM-VE-VERI-TASIMA.md\r\n").encode("ascii")
with zipfile.ZipFile(win, "w") as z:
    zadd(z, "EFTveSedona/index.html", web); zadd(z, "EFTveSedona/EFT ve Sedona.bat", bat)
    zadd(z, "EFTveSedona/eski-veriyi-aktar.html", open(os.path.join(ROOT, "windows/eski-veriyi-aktar.html"), "rb").read())
    zadd(z, "EFTveSedona/BENIOKU.txt", readme)

# Source (no keys, no node_modules, no generated screenshots)
src = os.path.join(OUT, f"EFT-ve-Sedona-{V}-kaynak.zip")
SKIP_DIRS = {"node_modules", "shots", "release-shots", ".git", "__pycache__", "assets"}
with zipfile.ZipFile(src, "w") as z:
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS); rel = os.path.relpath(base, ROOT)
        for f in sorted(files):
            p = os.path.join(base, f); r = os.path.normpath(os.path.join(rel, f)).replace(os.sep, "/")
            if f.endswith((".pem", ".p12", ".jks", ".keystore", ".apk")) or r.startswith("tests/") and f.endswith((".png",)): continue
            if os.path.islink(p): continue
            zadd(z, f"EFT-ve-Sedona-{V}-kaynak/{r}", open(p, "rb").read())

# promo + docs + screenshots
shutil.copy(os.path.join(ROOT, "promo/tanitim.html"), os.path.join(OUT, "tanitim/tanitim.html"))
for f in sorted(os.listdir(os.path.join(ROOT, "tests/release-shots"))): shutil.copy(os.path.join(ROOT, "tests/release-shots", f), os.path.join(OUT, "tanitim/ekran-goruntuleri", f))
for f in sorted(os.listdir(os.path.join(ROOT, "docs"))): shutil.copy(os.path.join(ROOT, "docs", f), os.path.join(OUT, "belgeler", f))

# verify: same web bytes everywhere, no key material anywhere
checks = {"dist": sha(web), "apk": sha(zipfile.ZipFile(apk).read("assets/index.html")), "apk-deneme": sha(zipfile.ZipFile(apk_dbg).read("assets/index.html")),
          "windows": sha(zipfile.ZipFile(win).read("EFTveSedona/index.html"))}
assert len(set(checks.values())) == 1, checks
for zf in (src, win, apk, apk_dbg):
    with zipfile.ZipFile(zf) as z:
        for n in z.namelist():
            b = z.read(n)
            assert not re.search(rb"-----BEGIN [A-Z ]*PRIVATE KEY-----", b), (zf, n)
            assert not re.search(rb"sk-ant-api[0-9]{2}-[A-Za-z0-9_-]{20,}", b), (zf, n)
files = {os.path.relpath(os.path.join(b, f), OUT): sha(open(os.path.join(b, f), "rb").read()) for b, _, fs in os.walk(OUT) for f in fs}
json.dump({"version": V, "index_html_sha256": checks["dist"], "files": files}, open(os.path.join(OUT, "belgeler", "SHA256.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(checks, indent=1)); print("\n".join(sorted(files)))
