/* Halaman Beranda
   Mengatur pergantian panel penjelasan kategori, indikator kemajuan gulir,
   dan tombol kembali ke atas. Tampilan komponen diatur melalui beranda.css.
*/

/* ---------- 1. Pergantian tab kategori ---------- */
(() => {
  "use strict";

  const KEYS = ["under", "normal", "over", "obese"];
  const NAMES = { under: "Underweight", normal: "Normal weight", over: "Overweight", obese: "Obese" };

  // Teks penjelasan untuk setiap kategori. Ubah bagian ini jika isi penjelasan perlu diperbarui.
  // #fungsi Menyimpan teks penjelasan dan saran untuk setiap kategori. Objek ini menjadi sumber isi panel ketika tab kategori dipilih.
  const CATEGORIES = {
    under: {
      desc: "Berat badan berada di bawah rentang yang dianggap sehat untuk tinggi badan.",
      tips: [
        "Perhatikan kecukupan kalori dan protein harian.",
        "Tetap aktif dan cukup beristirahat.",
        "Jika berat badan turun tanpa sebab yang jelas, periksakan ke tenaga kesehatan.",
      ],
    },
    normal: {
      desc: "Berat badan berada dalam rentang yang dianggap sehat untuk tinggi badan.",
      tips: [
        "Pertahankan pola makan yang seimbang.",
        "Tetap aktif bergerak secara rutin.",
        "Pantau berkala lewat Riwayat agar hasilnya tetap stabil.",
      ],
    },
    over: {
      desc: "Berat badan berada di atas rentang yang dianggap sehat untuk tinggi badan.",
      tips: [
        "Atur porsi dan kurangi makanan serta minuman tinggi gula.",
        "Tambah aktivitas fisik secara bertahap.",
        "Pantau perkembangan dari waktu ke waktu lewat Riwayat.",
      ],
    },
    obese: {
      desc: "Berat badan berada jauh di atas rentang yang dianggap sehat untuk tinggi badan.",
      tips: [
        "Konsultasikan dengan dokter atau ahli gizi untuk rencana yang aman.",
        "Mulai dari perubahan kecil yang bisa dijaga rutin.",
        "Ingat bahwa hasil ini indikatif dan bukan diagnosis.",
      ],
    },
  };

  const panel = document.getElementById("catPanel");
  const tabs = [...document.querySelectorAll(".cat-tab")];

  if (!panel || !tabs.length) return;

  // #fungsi untuk memperbarui panel penjelasan sesuai kategori yang dipilih pengguna.
  const select = (key) => {
    const data = CATEGORIES[key];

    // Hanya tab yang sedang dipilih yang dapat menerima fokus melalui tombol Tab. Tab lainnya dapat dipilih menggunakan tombol panah.
    tabs.forEach((tab) => {
      const active = tab.dataset.key === key;
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });

    // #WARNA warna panel mengikuti kelas cat-* yang didefinisikan di common.css.
    panel.classList.remove(...KEYS.map((k) => `cat-${k}`));
    panel.classList.add(`cat-${key}`);
    panel.setAttribute("aria-labelledby", `tab-${key}`);

    document.getElementById("catTitle").textContent = NAMES[key];
    document.getElementById("catDesc").textContent = data.desc;

    // textContent digunakan karena teks berasal dari konstanta pada bagian atas file, sehingga tidak diperlakukan sebagai HTML.
    document.getElementById("catTips").replaceChildren(
      ...data.tips.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      })
    );
  };

  tabs.forEach((tab) => tab.addEventListener("click", () => select(tab.dataset.key)));

  // #fungsi untuk memindahkan pilihan tab menggunakan tombol panah kiri, panah kanan, Home, dan End.
  tabs[0].closest('[role="tablist"]').addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;

    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;

    e.preventDefault();
    let next = current;
    if (e.key === "ArrowRight") next = (current + 1) % tabs.length;
    if (e.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;

    tabs[next].focus();
    select(tabs[next].dataset.key);
  });

  // Kondisi awal. Hanya tab yang ditandai terpilih pada HTML yang dapat menerima fokus.
  select(tabs.find((tab) => tab.getAttribute("aria-selected") === "true")?.dataset.key || "normal");
})();

/* ---------- 2 dan 3. Indikator kemajuan gulir dan tombol kembali ke atas ---------- */
(() => {
  "use strict";

  const bar = document.getElementById("scrollProgress");
  const toTop = document.getElementById("toTop");
  // #fungsi Menentukan jarak gulir minimum sebelum tombol kembali ke atas ditampilkan. Perbesar nilai 600 agar tombol muncul lebih lambat.
  const SHOW_AFTER_PX = 600; // Batas jarak gulir sebelum tombol ditampilkan.

  if (!bar && !toTop) return;

  // #fungsi untuk menghitung posisi gulir halaman dan memperbarui panjang indikator kemajuan.
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;

    bar?.style.setProperty("--p", ratio.toFixed(4));

    if (toTop) {
      const show = window.scrollY > SHOW_AFTER_PX;
      toTop.classList.toggle("show", show);
      toTop.tabIndex = show ? 0 : -1; // tombol tersembunyi tidak boleh bisa difokus
    }
  };

  // requestAnimationFrame membatasi pembaruan agar perhitungan dilakukan paling banyak sekali dalam satu frame saat halaman digulir dengan cepat.
  let queued = false;
  window.addEventListener(
    "scroll",
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", update);

  // #fungsi untuk menggulir halaman kembali ke bagian atas. Animasi dinonaktifkan jika pengguna memilih pengurangan gerakan pada pengaturan perangkat.
  toTop?.addEventListener("click", () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  });

  update();
})();
