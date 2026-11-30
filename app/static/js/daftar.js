/* Halaman pendaftaran
   Mengatur validasi formulir, indikator kemajuan dan kekuatan password,
   peringatan Caps Lock, tombol tampilkan/sembunyikan password,
   serta pembuatan password acak. Server tetap memvalidasi seluruh data.
   #WARNA Pengaturan warna komponen berada di daftar.css dan mengikuti
   atribut data-level serta kelas .ok.
*/
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const form = $("signupForm");
  if (!form) return;

  const el = {
    name: $("nama_lengkap"),
    user: $("username"),
    pw: $("password"),
    pw2: $("password2"),
    agree: $("agree"),
    btn: $("btnSignup"),
    progress: $("formProgress"),
    strength: $("strength"),
    strengthLabel: $("strengthLabel"),
    rules: $("pwRules"),
    genBtn: $("btnGenPw"),
  };

  const USERNAME_RE = /^[a-z0-9._]{3,30}$/;
  const LEVEL_LABELS = ["Belum diisi", "Lemah", "Cukup", "Baik", "Kuat"];
  const touched = new Set();

  /* ---------- Aturan validasi password ---------- */

  // #fungsi Memeriksa empat syarat password: panjang minimal, huruf, angka, dan simbol. Hasilnya dipakai oleh validasi serta indikator kekuatan password.
  const passwordRules = (value) => ({
    len: value.length >= 8,
    letter: /[A-Za-z]/.test(value),
    digit: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  });

  /* ---------- Pemeriksaan setiap kolom (kolom yang tidak wajib boleh dibiarkan kosong). ---------- */

  // #fungsi Menentukan aturan validasi untuk nama, username, password, konfirmasi password, dan persetujuan pengguna.
  const validators = {
    name: () => {
      const len = el.name.value.trim().replace(/\s+/g, " ").length;
      return len >= 2 && len <= 100 ? "" : "Nama lengkap harus 2 sampai 100 karakter.";
    },
    user: () => {
      const value = el.user.value.trim().toLowerCase();
      return USERNAME_RE.test(value)
        ? ""
        : "Username 3 sampai 30 karakter. Gunakan huruf, angka, titik, atau garis bawah.";
    },
    pw: () => {
      const r = passwordRules(el.pw.value);
      if (!(r.len && r.letter && r.digit)) return "Password minimal 8 karakter dan memuat huruf serta angka.";
      if (el.pw.value === el.user.value.trim().toLowerCase()) return "Password tidak boleh sama dengan username.";
      return "";
    },
    pw2: () => {
      if (!el.pw2.value) return "Ketik ulang password Anda.";
      return el.pw2.value === el.pw.value ? "" : "Konfirmasi password tidak cocok.";
    },
    agree: () => (el.agree.checked ? "" : "Centang pernyataan ini untuk melanjutkan."),
  };

  /* ---------- Pembaruan status validasi setiap kolom ---------- */

  // #fungsi untuk menampilkan pesan kesalahan di bawah kolom yang belum memenuhi ketentuan.
  function render(field) {
    const input = el[field];
    const message = validators[field]();
    const show = touched.has(field) && message;

    input.classList.toggle("is-invalid", Boolean(show));
    if (show) {
      const holder = input.closest(".input-group, .form-check");
      const feedback = holder && holder.querySelector(".invalid-feedback");
      if (feedback) feedback.textContent = message;
    }
  }

  // #fungsi untuk memperbarui indikator kemajuan formulir setiap kali satu kolom dinyatakan valid.
  function updateProgress() {
    const fields = Object.keys(validators);
    const done = fields.filter((f) => !validators[f]()).length;
    el.progress.style.width = `${(done / fields.length) * 100}%`;
    // Tombol daftar diberi penanda visual ketika seluruh isian sudah valid. Aturan tampilannya berada di daftar.css.
    form.classList.toggle("is-ready", done === fields.length);
  }

  // #fungsi untuk memperbarui indikator kekuatan password dan menandai persyaratan yang sudah terpenuhi.
  function updateStrength() {
    const value = el.pw.value;
    const r = passwordRules(value);
    let level = 0;

    if (value) {
      level = [r.len, r.letter, r.digit, r.symbol].filter(Boolean).length;
      if (!r.len) level = Math.min(level, 1);
      level = Math.max(level, 1);
    }

    // #WARNA warna kotak indikator dan label status ditentukan di daftar.css berdasarkan nilai data-level.
    el.strength.dataset.level = level;
    el.strengthLabel.dataset.level = level;
    el.strengthLabel.textContent = LEVEL_LABELS[level];

    el.rules.querySelectorAll("li").forEach((li) => {
      const ok = r[li.dataset.rule];
      li.classList.toggle("ok", ok);
      const icon = li.querySelector("i");
      icon.classList.toggle("bi-check-circle-fill", ok);
      icon.classList.toggle("bi-circle", !ok);
    });
  }

  /* ---------- Penanganan interaksi pengguna ---------- */

  const bind = (field, eventName = "input") => {
    el[field].addEventListener(eventName, () => {
      touched.add(field);
      render(field);
      if (field === "pw") {
        updateStrength();
        if (touched.has("pw2")) render("pw2");
      }
      updateProgress();
    });
  };

  ["name", "user", "pw", "pw2"].forEach((f) => bind(f));
  bind("agree", "change");

  // Username diubah menjadi huruf kecil agar konsisten dengan data yang disimpan oleh server.
  el.user.addEventListener("blur", () => {
    el.user.value = el.user.value.trim().toLowerCase();
    render("user");
    updateProgress();
  });

  /* ---------- Tombol tampilkan/sembunyikan password ---------- */

  // #fungsi untuk menampilkan atau menyembunyikan isi kolom password sekaligus memperbarui ikon tombolnya.
  function setVisible(input, show) {
    const btn = document.querySelector(`.pw-toggle[data-target="${input.id}"]`);
    input.type = show ? "text" : "password";
    if (btn) {
      btn.innerHTML = `<i class="bi bi-eye${show ? "-slash" : ""}" aria-hidden="true"></i>`;
      btn.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
    }
  }

  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = $(btn.dataset.target);
      setVisible(input, input.type === "password");
    });
  });

  /* ---------- Peringatan Caps Lock ---------- */

  // #fungsi untuk menampilkan peringatan ketika Caps Lock aktif saat pengguna mengetik password.
  [el.pw, el.pw2].forEach((input) => {
    const warning = document.querySelector(`.caps-warning[data-for="${input.id}"]`);
    if (!warning) return;

    const check = (e) => {
      warning.hidden = !(e.getModifierState && e.getModifierState("CapsLock"));
    };
    input.addEventListener("keydown", check);
    input.addEventListener("keyup", check);
    input.addEventListener("blur", () => (warning.hidden = true));
  });

  /* ---------- Pembuat password acak ---------- */

  // Karakter yang mudah tertukar (l, 1, I, O, dan 0) tidak digunakan agar password lebih mudah dibaca ketika perlu dimasukkan ulang.
  const CHARSETS = {
    lower: "abcdefghijkmnopqrstuvwxyz",
    upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
    digit: "23456789",
    symbol: "!@#$%^&*?-_",
  };

  // Angka acak diambil dari sumber acak kriptografis. Rejection sampling digunakan untuk menghindari hasil yang bias.
  function randomInt(max) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    do {
      crypto.getRandomValues(buf);
    } while (buf[0] >= limit);
    return buf[0] % max;
  }

  function generatePassword(length = 16) {
    const sets = Object.values(CHARSETS);
    const all = sets.join("");
    // Pastikan password memuat setidaknya satu karakter dari setiap kelompok. Karakter sisanya dipilih dari seluruh kelompok yang tersedia.
    const chars = sets.map((s) => s[randomInt(s.length)]);
    while (chars.length < length) chars.push(all[randomInt(all.length)]);
    // Acak urutan karakter dengan algoritma Fisher-Yates agar karakter wajib tidak selalu berada di bagian awal password.
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }

  // #fungsi untuk mengisi kolom password dan konfirmasi password dengan password acak yang telah dibuat.
  el.genBtn?.addEventListener("click", async () => {
    const value = generatePassword();

    [el.pw, el.pw2].forEach((input) => {
      input.value = value;
      setVisible(input, true);
      input.dispatchEvent(new Event("input", { bubbles: true })); // memperbarui meter dan validasi
    });

    // Password disalin ke papan klip agar pengguna dapat menyimpannya. Fitur ini mungkin tidak berjalan pada koneksi yang tidak menggunakan HTTPS.
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch (_) {
      copied = false;
    }
    window.SL?.toast(
      copied
        ? "Password dibuat dan disalin. Simpan di pengelola password."
        : "Password dibuat. Simpan di tempat yang aman.",
      "success"
    );
  });

  /* ---------- Pengiriman formulir ---------- */

  // #fungsi Memeriksa ulang seluruh kolom sebelum formulir dikirim. Jika ada isian yang salah, pengiriman dihentikan dan fokus diarahkan ke kolom pertama yang bermasalah.
  form.addEventListener("submit", (e) => {
    const fields = Object.keys(validators);
    fields.forEach((f) => {
      touched.add(f);
      render(f);
    });

    const firstInvalid = fields.find((f) => validators[f]());
    if (firstInvalid) {
      e.preventDefault();
      el[firstInvalid].focus();
      return;
    }

    window.SL?.setLoading(el.btn, true, "Membuat akun...");
  });

  // Pulihkan tampilan tombol jika pengguna membuka kembali halaman melalui tombol Kembali di browser.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) window.SL?.setLoading(el.btn, false);
  });

  updateStrength();
  updateProgress();
})();
