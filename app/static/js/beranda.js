/* ==========================================================================
   Beranda
   1. Tab kategori (.cat-tab) yang mengganti isi panel penjelasan.
   2. Garis kemajuan scroll di tepi atas layar.
   3. Tombol kembali ke atas.
   Gaya semua komponen ada di beranda.css.
   ========================================================================== */

/* ---------- 1. Tab kategori ---------- */
(() => {
  "use strict";

  const KEYS = ["under", "normal", "over", "obese"];
  const NAMES = { under: "Underweight", normal: "Normal weight", over: "Overweight", obese: "Obese" };

  // Isi panel untuk tiap kategori. Ubah teks di sini untuk mengganti penjelasan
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

  // #fungsi untuk menampilkan isi Panel Penjelasan sesuai kategori yang dipilih
  const select = (key) => {
    const data = CATEGORIES[key];

    // Hanya tab terpilih yang bisa difokus dengan Tab. Tab lain dijangkau dengan tombol panah
    tabs.forEach((tab) => {
      const active = tab.dataset.key === key;
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });

    // #WARNA warna panel mengikuti kelas cat-* yang warnanya diatur di common.css
    panel.classList.remove(...KEYS.map((k) => `cat-${k}`));
    panel.classList.add(`cat-${key}`);
    panel.setAttribute("aria-labelledby", `tab-${key}`);

    document.getElementById("catTitle").textContent = NAMES[key];
    document.getElementById("catDesc").textContent = data.desc;

    // textContent aman dari injeksi karena teks berasal dari konstanta di atas
    document.getElementById("catTips").replaceChildren(
      ...data.tips.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      })
    );
  };

  tabs.forEach((tab) => tab.addEventListener("click", () => select(tab.dataset.key)));

  // #fungsi untuk memindah pilihan tab dengan panah kiri, panah kanan, Home, dan End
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

  // Keadaan awal. Tab yang terpilih di HTML menjadi satu-satunya yang bisa difokus
  select(tabs.find((tab) => tab.getAttribute("aria-selected") === "true")?.dataset.key || "normal");
})();

/* ---------- 2 dan 3. Garis kemajuan dan tombol kembali ke atas ---------- */
(() => {
  "use strict";

  const bar = document.getElementById("scrollProgress");
  const toTop = document.getElementById("toTop");
  const SHOW_AFTER_PX = 600; // jarak scroll sebelum tombol muncul

  if (!bar && !toTop) return;

  // #fungsi untuk menghitung seberapa jauh halaman sudah di-scroll lalu menampilkannya di Garis Kemajuan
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

  // requestAnimationFrame menjaga perhitungan hanya sekali per frame saat scroll cepat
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

  // #fungsi untuk menggulir halaman kembali ke atas. Tanpa animasi bila pengguna mematikan gerak
  toTop?.addEventListener("click", () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  });

  update();
})();
