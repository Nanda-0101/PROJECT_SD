import re

from flask import Blueprint, render_template, request, session, redirect, url_for
from sqlalchemy.exc import IntegrityError

from app import db
from app.models import User

USERNAME_RE = re.compile(r"^[a-z0-9._]{3,30}$")

main_bp = Blueprint("main", __name__)


@main_bp.route("/")
def beranda():
    return render_template("index.html")


@main_bp.route("/masuk", methods=["GET", "POST"])
def masuk():
    # Sudah login? langsung ke klasifikasi
    if session.get("user_id"):
        return redirect(url_for("main.klasifikasi"))

    error = None
    username = ""

    if request.method == "POST":
        username = (request.form.get("username") or "").strip().lower()
        password = request.form.get("password") or ""

        if not username or not password:
            error = "Username dan password wajib diisi."
        else:
            user = User.query.filter(db.func.lower(User.username) == username).first()
            if not user or not user.check_password(password):
                error = "Username atau password salah."
            else:
                session.clear()
                session["user_id"] = user.id_user
                session.permanent = True
                return redirect(url_for("main.klasifikasi"))

    return render_template("masuk.html", error=error, username=username)


@main_bp.route("/keluar", methods=["POST"])
def keluar():
    session.clear()
    return redirect(url_for("main.beranda"))


def validate_signup(form):
    """Validasi data pendaftaran. Mengembalikan (nilai bersih, dict galat per kolom)."""
    nama = " ".join((form.get("nama_lengkap") or "").split())
    username = (form.get("username") or "").strip().lower()
    password = form.get("password") or ""
    password2 = form.get("password2") or ""
    errors = {}

    if not 2 <= len(nama) <= 100:
        errors["nama_lengkap"] = "Nama lengkap harus 2 sampai 100 karakter."

    if not USERNAME_RE.match(username):
        errors["username"] = "Username 3 sampai 30 karakter. Gunakan huruf, angka, titik, atau garis bawah."
    elif User.query.filter(db.func.lower(User.username) == username).first():
        errors["username"] = "Username sudah dipakai."

    if not 8 <= len(password) <= 128:
        errors["password"] = "Password harus 8 sampai 128 karakter."
    elif not (re.search(r"[A-Za-z]", password) and re.search(r"\d", password)):
        errors["password"] = "Password harus memuat huruf dan angka."
    elif password == username:
        errors["password"] = "Password tidak boleh sama dengan username."

    if "password" not in errors and password != password2:
        errors["password2"] = "Konfirmasi password tidak cocok."

    if form.get("agree") != "on":
        errors["agree"] = "Centang pernyataan ini untuk melanjutkan."

    return {"nama_lengkap": nama, "username": username, "password": password}, errors


@main_bp.route("/daftar", methods=["GET", "POST"])
def daftar():
    # Sudah login? langsung ke klasifikasi
    if session.get("user_id"):
        return redirect(url_for("main.klasifikasi"))

    values, errors = {"nama_lengkap": "", "username": ""}, {}

    if request.method == "POST":
        values, errors = validate_signup(request.form)

        if not errors:
            user = User(nama_lengkap=values["nama_lengkap"], username=values["username"])
            user.set_password(values["password"])
            db.session.add(user)
            try:
                db.session.commit()
            except IntegrityError:
                # Username diambil orang lain di saat yang sama
                db.session.rollback()
                errors["username"] = "Username sudah dipakai."
            else:
                session.clear()
                session["user_id"] = user.id_user
                session.permanent = True
                return redirect(url_for("main.klasifikasi"))

    return render_template("daftar.html", errors=errors, form=values)


@main_bp.route("/klasifikasi")
def klasifikasi():
    if not session.get("user_id"):
        return redirect(url_for("main.masuk"))
    return render_template("klasifikasi.html")


# #fungsi untuk menampilkan halaman Riwayat (riwayat.html) bagi pengguna yang sudah masuk
# Pengguna yang belum masuk dialihkan ke halaman Masuk. Isi tabel dimuat browser lewat /api/history
@main_bp.route("/riwayat")
def riwayat():
    if not session.get("user_id"):
        return redirect(url_for("main.masuk"))
    return render_template("riwayat.html")


@main_bp.route("/tentang")
def tentang():
    return render_template("tentang.html")