# tests/test_warna.py
"""Menjaga fasilitas pergantian warna. Warna merek harus lewat token di :root pada common.css,
bukan ditulis langsung di CSS halaman. Jika test ini gagal, ganti kode warna yang ditemukan
dengan var(--token) yang sesuai, atau color-mix bila butuh transparansi."""
import re
from pathlib import Path

CSS = Path(__file__).resolve().parent.parent / "app" / "static" / "css"

# Warna merek dan kategori beserta token pengganti yang benar
BRAND_HEX = {
    "#0a6cf0": "--sl-blue", "#3b8dff": "--sl-blue-sky", "#0650b8": "--sl-blue-deep",
    "#06b6d4": "--c-under", "#16a34a": "--c-normal", "#f5a700": "--c-over", "#e5384f": "--c-obese",
    "#14171f": "--sl-ink", "#697083": "--sl-muted", "#2b303b": "--sl-text",
}
BRAND_RGB = {
    (10, 108, 240): "--sl-blue", (6, 182, 212): "--c-under", (22, 163, 74): "--c-normal",
    (245, 167, 0): "--c-over", (229, 56, 79): "--c-obese", (20, 23, 31): "--sl-ink",
}
TOKENS = ["--sl-blue", "--sl-blue-deep", "--sl-blue-sky", "--sl-blue-light", "--sl-footer-from", "--sl-footer-to",
          "--sl-ink", "--sl-text", "--sl-muted", "--c-under", "--c-normal", "--c-over", "--c-obese"]


def baca(nama):
    text = (CSS / nama).read_text(encoding="utf-8")
    if nama == "common.css":  # blok :root adalah tempat token didefinisikan, jadi dikecualikan
        a = text.index(":root {")
        b = text.index("\n}\n", a)
        text = text[:a] + text[b:]
    if nama == "beranda.css":  # bagian peninggalan yang ditandai tidak dipakai dikecualikan
        k = text.index("Gaya di bawah ini TIDAK dipakai")
        text = text[: text.rindex("/* ====", 0, k)]
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)  # komentar boleh menyebut kode warna


def temuan(nama):
    text, hasil = baca(nama), []
    for m in re.finditer(r"#[0-9a-fA-F]{6}\b", text):
        if m.group(0).lower() in BRAND_HEX:
            hasil.append(f"{m.group(0)} sebaiknya var({BRAND_HEX[m.group(0).lower()]})")
    for m in re.finditer(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)", text):
        rgb = tuple(int(x) for x in m.groups())
        if rgb in BRAND_RGB:
            hasil.append(f"rgba{rgb} sebaiknya color-mix dengan var({BRAND_RGB[rgb]})")
    return hasil


def test_token_warna_terdefinisi_di_common_css():
    root = (CSS / "common.css").read_text(encoding="utf-8")
    for token in TOKENS:
        assert re.search(rf"^\s*{re.escape(token)}\s*:", root, re.M), f"token {token} hilang dari :root"


def test_css_halaman_tidak_menulis_warna_merek_langsung():
    for nama in ["beranda.css", "riwayat.css", "daftar.css", "masuk.css", "common.css"]:
        assert not temuan(nama), f"{nama} menulis warna merek langsung. {temuan(nama)[:3]}"


def test_chip_riwayat_memakai_token_bukan_hex():
    html = (CSS.parent.parent / "templates" / "riwayat.html").read_text(encoding="utf-8")
    assert not re.search(r"--cat\s*:\s*#", html), "chip riwayat menyalin kode hex kategori, pakai var(--c-...)"
