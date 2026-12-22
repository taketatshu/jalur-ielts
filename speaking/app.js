/* Jalur Speaking: tampilan dan penyimpanan. Logika murni ada di core.js (SPK), konten di data.js (SPK_DATA). */
(function () {
  "use strict";
  var LS = "jalur-speaking-v1", D = SPK_DATA;
  var $ = function (s) { return document.querySelector(s); };
  var today = function () { return SPK.ymd(new Date()); };

  /* ---- penyimpanan ---- */
  function awal() { return { v: 1, start: today(), daily: {}, sesi: [], cek: {}, pel: [], situasi: "umum", draft: null }; }
  function muat() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object" || s.v !== 1) return awal();
    var d = awal();
    Object.keys(d).forEach(function (k) { if (s[k] == null || typeof s[k] !== typeof d[k]) s[k] = d[k]; });
    if (!Array.isArray(s.sesi)) s.sesi = [];
    if (!Array.isArray(s.pel)) s.pel = [];
    return s;
  }
  var S = muat();
  function save() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { /* penyimpanan penuh atau dimatikan */ } }

  /* ---- keadaan layar ---- */
  var ui = { tab: "latih", step: "pilih", q: "", src: "auto", hasil: null, cari: false, tempel: false, pesan: "", timer: null, topik: "", cth: "umum", drillQ: null };
  var dr = function () {
    if (!S.draft) S.draft = { paper: null, bagian: {}, form: { temuan: [{}, {}, {}] }, menit: 5, penjelasan: "", balas: "", situasi: S.situasi, lama: "", tanya: null };
    var d = S.draft;
    if (typeof d.bagian === "string") d.bagian = { metode: "", hasil: d.bagian, bahas: "" }; // draf versi lama: satu kolom
    if (!d.bagian || typeof d.bagian !== "object") d.bagian = {};
    if (SPK.SITUASI.indexOf(d.situasi) < 0) d.situasi = "umum"; // draf versi lama belum punya situasi
    return d;
  };
  if (S.draft && S.draft.paper) ui.step = "baca";

  /* ---- pembantu DOM (teks selalu lewat textContent) ---- */
  function h(tag, a) {
    var e = document.createElement(tag);
    a = a || {};
    Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (k === "class") e.className = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (k === "value") e.value = v;
      else if (v === true) e.setAttribute(k, "");
      else if (v !== false && v != null) e.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(e, x); });
    else e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function salinKe(tombol, area) { // salin isi area ke papan klip, dengan cara lama bila izin ditolak
    var ok = function () { tombol.textContent = "Tersalin. Tempel ke Claude"; }, cad = function () { area.select(); document.execCommand("copy"); ok(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(area.value).then(ok, cad); else cad();
  }
  var NAMA_SIT = { umum: "Bicara di depan umum", rapat: "Laporan di rapat" };
  function segSituasi(kini, pilih) {
    return h("div", { class: "seg", role: "group", "aria-label": "Situasi bicara" }, SPK.SITUASI.map(function (x) {
      return h("button", { "aria-pressed": kini === x ? "true" : "false", onclick: function () { pilih(x); render(); } }, NAMA_SIT[x]);
    }));
  }
  var amanUrl = function (u) { return /^https?:\/\//i.test(u || ""); };

  /* ---- navigasi ---- */
  var TABS = [["latih", "Latihan", '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'], ["maju", "Kemajuan", '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'], ["suara", "Suara", '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'], ["pel", "Pelajaran", '<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/>']];
  function ikon(isi) { var s = document.createElement("span"); s.className = "ikon"; s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + isi + "</svg>"; return s; }
  function render() {
    ui.henti = null; clearInterval(ui.timer); ui.timer = null;
    var nav = $("#nav"); nav.textContent = "";
    TABS.forEach(function (t) {
      nav.appendChild(h("button", { role: "tab", "aria-selected": ui.tab === t[0] ? "true" : "false", onclick: function () { ui.tab = t[0]; ui.pesan = ""; render(); window.scrollTo(0, 0); } }, [ikon(t[2]), t[1]]));
    });
    var v = $("#view"); v.textContent = "";
    var layar = { latih: vLatih, maju: vMaju, suara: vSuara, pel: vPel }[ui.tab]();
    add(v, layar);
  }
  function ke(step) { ui.step = step; ui.pesan = ""; render(); window.scrollTo(0, 0); }

  function langkah() {
    var n = [["pilih", "1 Pilih"], ["baca", "2 Baca"], ["susun", "3 Susun"], ["bicara", "4 Bicara dan nilai"], ["tanya", "5 Tanya jawab"]];
    return h("div", { class: "steps", "aria-label": "Langkah latihan" }, n.map(function (s) { return s[0] === ui.step ? h("b", {}, s[1]) : h("span", {}, s[1]); }));
  }

  /* ---- Latihan ---- */
  function vLatih() {
    var kids = [];
    if (ui.pesan) kids.push(h("div", { class: "ok", role: "status" }, ui.pesan));
    kids.push(langkah());
    kids.push({ pilih: sPilih, baca: sBaca, susun: sSusun, bicara: sBicara, tanya: sTanya }[ui.step]());
    return kids;
  }

  function kartuPaper(p, tombol) {
    return h("div", { class: "paper" },
      h("div", { class: "row" }, h("span", { class: "chip" }, p.source === "tempel" ? "tempel sendiri" : p.source), p.year ? h("span", { class: "chip" }, p.year) : null, p.license ? h("span", { class: "chip okc" }, p.license) : null, p.topik ? h("span", { class: "chip" }, p.topik) : null, p.bagian ? h("span", { class: "chip okc" }, "isi paper tersedia") : null),
      h("h4", {}, p.title),
      h("p", { class: "abs" }, p.abstract.length > 260 ? p.abstract.slice(0, 260) + "…" : p.abstract),
      h("button", { class: "btn alt", onclick: tombol }, "Pilih paper ini"));
  }
  function pilihPaper(p) {
    var d = dr(); d.paper = { id: p.id, source: p.source || "openalex", title: p.title, year: p.year || null, abstract: p.abstract, url: p.url || "", license: p.license || "" };
    d.tanya = null; // pertanyaan dan jawaban milik paper sebelumnya
    var b = p.bagian || {};
    d.bagian = { metode: b.metode || "", hasil: b.hasil || "", bahas: b.bahas || "" };
    d.bagianDari = p.bagian ? "paper" : "";
    d.tr = null; d.lang = p.tr ? "id" : "en"; ui.trUlang = false;
    if (p.tr) d.tr = { abstrak: p.tr.abstrak || "", metode: p.tr.metode || "", hasil: p.tr.hasil || "", bahas: p.tr.bahas || "", sumber: kunciTr(d), oleh: "claude" };
    save(); ke("baca");
  }

  function sPilih() {
    var inp = h("input", { type: "text", id: "q", value: ui.q, placeholder: "Topik, misalnya port congestion atau road safety", "aria-label": "Topik paper", oninput: function (e) { ui.q = e.target.value; } });
    var seg = h("div", { class: "seg", role: "group", "aria-label": "Sumber" }, D.SOURCES.map(function (s) {
      return h("button", { "aria-pressed": ui.src === s.id ? "true" : "false", onclick: function () { ui.src = s.id; render(); } }, s.id === "auto" ? "Otomatis" : s.nama);
    }));
    var kari = [
      h("div", { class: "card" },
        h("h2", {}, "Pilih paper"),
        h("p", { class: "lead" }, "Cari paper akses terbuka, pilih dari daftar awal, atau tempel sendiri. Hasil pencarian hanya berisi abstrak; isi lengkapnya dibuka di penerbit lalu ditempel. Paper berlabel “isi paper tersedia” di daftar awal sudah dilengkapi kutipan Metode, Hasil, dan Pembahasan."),
        h("form", { onsubmit: function (e) { e.preventDefault(); cariSekarang(); } }, inp, h("div", { class: "row", style: "margin-top:10px" }, seg, h("button", { class: "btn", type: "submit", disabled: ui.cari }, ui.cari ? "Mencari…" : "Cari")))
      )
    ];
    if (ui.hasil) {
      var r = ui.hasil, c = h("div", { class: "card" });
      if (r.papers.length) {
        add(c, h("h3", {}, "Hasil dari " + r.source));
        r.papers.forEach(function (p) { add(c, kartuPaper(p, function () { pilihPaper(p); })); });
        if (r.errors.length) add(c, h("p", { class: "small" }, "Sumber lain gagal: " + r.errors.map(function (e) { return e.source + " (" + e.msg + ")"; }).join("; ")));
      } else if (r.errors.length) {
        add(c, h("div", { class: "warn", role: "alert" }, "Pencarian gagal (jaringan atau jatah). Coba lagi nanti atau pakai Tempel sendiri. Rincian: " + r.errors.map(function (e) { return e.source + " (" + e.msg + ")"; }).join("; ")));
      } else add(c, h("p", {}, "Tidak ada paper akses terbuka dengan abstrak untuk kata itu. Coba kata kunci bahasa Inggris yang lain."));
      kari.push(c);
    }
    kari.push(h("div", { class: "card" }, h("h3", {}, "Tempel sendiri"),
      ui.tempel ? tempelForm() : h("div", {}, h("p", { class: "lead" }, "Untuk paper dari mana saja, termasuk arXiv atau paper berbayar yang sudah Anda punya."), h("button", { class: "btn alt", style: "margin-top:10px", onclick: function () { ui.tempel = true; render(); } }, "Tempel judul dan abstrak"))));
    var dc = h("div", { class: "card" }, h("h3", {}, "Daftar awal (akses terbuka, CC-BY)"));
    var topik = D.STARTER.map(function (p) { return p.topik; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    add(dc, h("label", { class: "f" }, "Topik", h("select", { id: "topik", onchange: function (e) { ui.topik = e.target.value; render(); $("#topik").focus(); } },
      h("option", { value: "" }, "Semua topik (" + D.STARTER.length + " paper)"), topik.map(function (t) { return h("option", { value: t, selected: ui.topik === t }, t); }))));
    D.STARTER.filter(function (p) { return !ui.topik || p.topik === ui.topik; }).forEach(function (p) { add(dc, kartuPaper(p, function () { pilihPaper({ id: p.id, source: "openalex", title: p.title, year: p.year, abstract: p.abstract, url: p.url, license: p.license, bagian: p.bagian, tr: p.tr }); })); });
    kari.push(dc);
    return kari;
  }
  function cariSekarang() {
    if (!ui.q.trim()) { ui.hasil = null; ui.pesan = ""; render(); return; }
    ui.cari = true; render();
    SPK.cariPaper(ui.q, { fetchFn: function (u) { return fetch(u); }, sources: ui.src === "auto" ? null : [ui.src] }).then(function (r) { ui.hasil = r; ui.cari = false; render(); });
  }
  function tempelForm() {
    var jd = h("input", { type: "text", id: "tjud", "aria-label": "Judul paper" }), ab = h("textarea", { id: "tabs", rows: 6, "aria-label": "Abstrak atau teks paper" });
    return h("div", {}, h("label", { class: "f" }, "Judul", jd), h("label", { class: "f" }, "Abstrak atau teks", ab),
      h("div", { class: "row", style: "margin-top:12px" },
        h("button", { class: "btn", onclick: function () {
          var t = jd.value.trim(), a = ab.value.trim();
          if (!t || !a) { ui.pesan = ""; alert("Isi judul dan teks dulu."); return; }
          ui.tempel = false; pilihPaper({ id: "tempel-" + Date.now(), source: "tempel", title: t, year: null, abstract: a, url: "", license: "" });
        } }, "Pakai teks ini"),
        h("button", { class: "lnk", onclick: function () { ui.tempel = false; render(); } }, "Batal")));
  }

  /* ---- baca ---- */
  function sBaca() {
    var d = dr(), p = d.paper;
    if (!p) { ui.step = "pilih"; return sPilih(); }
    var BAG = [
      ["metode", "Metode", "Data apa, dari mana, berapa banyak, dan dianalisis dengan cara apa.", 4],
      ["hasil", "Hasil", "Angka, tabel, perbandingan, dan temuan utama. Bagian ini sumber detail terpenting.", 7],
      ["bahas", "Pembahasan", "Apa arti temuannya, contoh kasus, keterbatasan, dan saran penulis.", 6]
    ];
    var kolom = BAG.map(function (b) {
      var n = h("span", { class: "small" });
      var setN = function () { var k = SPK.hitungKata(d.bagian[b[0]]); n.textContent = k ? k + " kata" : ""; };
      var ta = h("textarea", { rows: b[3], "aria-label": b[1], placeholder: b[2], oninput: function (e) { d.bagian[b[0]] = e.target.value; save(); setN(); } });
      ta.value = d.bagian[b[0]] || ""; setN();
      return h("label", { class: "f" }, b[1] + " ", h("small", {}, "(opsional)"), ta, n);
    });
    var total = SPK.hitungKata(SPK.gabungBagian(d.bagian));
    var lang = d.lang === "en" ? "en" : "id";
    var segBhs = h("div", { class: "seg", role: "group", "aria-label": "Bahasa teks paper" }, [["id", "Indonesia"], ["en", "English (asli)"]].map(function (x) {
      return h("button", { "aria-pressed": lang === x[0] ? "true" : "false", onclick: function () { d.lang = x[0]; save(); render(); } }, x[1]);
    }));
    var isi = lang === "en" ? [
      !d.tr ? h("p", { class: "small" }, "Ingin membaca dalam bahasa Indonesia? Isi dulu bagian yang Anda perlukan di bawah, lalu pilih Indonesia di atas untuk menerjemahkan.") : null,
      h("p", { lang: "en" }, p.abstract),
      h("h3", { style: "margin-top:18px" }, "Isi paper untuk latihan detail"),
      d.bagianDari === "paper" && total
        ? h("div", { class: "ok" }, "Kutipan bagian paper ini sudah disiapkan di bawah (lisensi CC-BY, sumber: tautan di atas). Anda boleh menambah atau menggantinya.")
        : h("p", { class: "small" }, "Abstrak sudah ringkasan, jadi detail yang menarik ada di isi paper. Klik Buka paper lengkap, salin bagian yang Anda perlukan, lalu tempel di kolom yang sesuai. Isi ini ikut dikirim ke Claude sehingga penilaian bisa menguji kedalaman penjelasan Anda."),
      kolom
    ] : vIndonesia(d);
    return h("div", { class: "card" },
      h("h2", {}, p.title),
      h("div", { class: "row" }, h("span", { class: "chip" }, p.source === "tempel" ? "tempel sendiri" : p.source), p.year ? h("span", { class: "chip" }, p.year) : null, p.license ? h("span", { class: "chip okc" }, p.license) : null),
      h("div", { class: "row" }, amanUrl(p.url) ? h("a", { class: "btn alt", href: p.url, target: "_blank", rel: "noopener noreferrer" }, "Buka paper lengkap (tab baru)") : null, segBhs),
      isi,
      h("div", { class: "row", style: "margin-top:14px" }, h("button", { class: "btn", onclick: function () { ke("susun"); } }, "Lanjut: susun kerangka"), h("button", { class: "lnk", onclick: function () { ke("pilih"); } }, "Ganti paper")));
  }

  /* ---- terjemahan bahasa Indonesia ---- */
  var JUDUL_BAG = { metode: "Metode", hasil: "Hasil", bahas: "Pembahasan" };
  function kunciTr(d) { return d.paper.abstract + "\n" + SPK.gabungBagian(d.bagian); }
  function trUsang(d) { return !!(d.tr && d.tr.sumber !== kunciTr(d)); }
  function vIndonesia(d) {
    var kids = [];
    if (d.tr && !ui.trUlang) {
      kids.push(h("p", { lang: "id" }, d.tr.abstrak || "(abstrak belum diterjemahkan)"));
      var ada = ["metode", "hasil", "bahas"].filter(function (k) { return String(d.tr[k] || "").trim(); });
      if (ada.length) {
        kids.push(h("h3", { style: "margin-top:18px" }, "Isi paper (terjemahan)"));
        ada.forEach(function (k) { kids.push(h("h4", { style: "margin-top:12px" }, JUDUL_BAG[k]), h("p", { lang: "id" }, d.tr[k])); });
      }
      if (trUsang(d)) kids.push(h("div", { class: "warn", role: "status" }, "Teks bahasa Inggris berubah setelah diterjemahkan, jadi terjemahan ini mungkin tidak lengkap. Terjemahkan ulang bila perlu."));
      kids.push(h("p", { class: "small" }, (d.tr.oleh === "chrome" ? "Terjemahan otomatis penerjemah Chrome" : "Terjemahan oleh Claude (AI)") +
        " dari teks asli berbahasa Inggris (CC-BY bila tercantum), bisa mengandung ketidaktepatan. Penilaian tetap memakai teks Inggris aslinya. Untuk mengubah isi paper, pakai tampilan English."));
      kids.push(h("button", { class: "lnk", onclick: function () { ui.trUlang = true; render(); } }, "Terjemahkan ulang"));
      return kids;
    }
    kids.push(h("p", { class: "lead" }, d.tr ? "Terjemahkan ulang abstrak dan bagian paper yang terisi." : "Paper ini belum punya terjemahan. Abstrak dan kolom Metode, Hasil, Pembahasan yang sudah terisi (di tampilan English) akan diterjemahkan."));
    kids.push(h("pre", { class: "k" }, "ABSTRAK (English): " + (d.paper.abstract.length > 220 ? d.paper.abstract.slice(0, 220) + "…" : d.paper.abstract)));
    var status = h("p", { class: "small", id: "trs", role: "status" });
    if (ui.chrome) kids.push(h("div", { class: "row" }, h("button", { class: "btn", id: "trChrome", onclick: function () { chromeTr(d, status); } }, "Terjemahkan otomatis (Chrome)"), h("span", { class: "small" }, "Di perangkat Anda, gratis. Pemakaian pertama mengunduh model bahasa.")));
    var prm = h("textarea", { rows: 4, readonly: true, id: "trPrm", "aria-label": "Perintah terjemahan" });
    prm.value = SPK.trPrompt(d.paper, d.bagian);
    var salin = h("button", { class: ui.chrome ? "btn alt" : "btn", onclick: function () {
      var ok = function () { salin.textContent = "Tersalin. Tempel ke Claude"; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(prm.value).then(ok, function () { prm.select(); document.execCommand("copy"); ok(); });
      else { prm.select(); document.execCommand("copy"); ok(); }
    } }, "Terjemahkan dengan Claude (salin perintah)");
    var bal = h("textarea", { rows: 6, id: "trBal", "aria-label": "Terjemahan dari Claude", placeholder: "Tempel terjemahan dari Claude di sini, lengkap dengan penanda === ABSTRAK === dan seterusnya." });
    kids.push(h("div", { class: "row" }, salin), h("details", {}, h("summary", { class: "small" }, "Lihat isi perintah"), prm),
      h("label", { class: "f" }, "Terjemahan dari Claude", bal),
      h("div", { class: "row", style: "margin-top:10px" },
        h("button", { class: "btn alt", onclick: function () {
          var r = SPK.pisahTerjemahan(bal.value);
          if (!r || !(r.abstrak || r.metode || r.hasil || r.bahas)) { status.textContent = "Penanda seperti === ABSTRAK === tidak ditemukan. Tempel seluruh balasan Claude, termasuk penandanya."; return; }
          simpanTr(d, r, "claude");
        } }, "Pakai terjemahan ini"),
        d.tr ? h("button", { class: "lnk", onclick: function () { ui.trUlang = false; render(); } }, "Batal") : null),
      status);
    return kids;
  }
  function simpanTr(d, r, oleh) {
    d.tr = { abstrak: r.abstrak || "", metode: r.metode || "", hasil: r.hasil || "", bahas: r.bahas || "", sumber: kunciTr(d), oleh: oleh };
    d.lang = "id"; ui.trUlang = false; save(); render();
  }
  async function chromeTr(d, status) {
    var tombol = $("#trChrome"); if (tombol) tombol.disabled = true;
    try {
      status.textContent = "Menyiapkan penerjemah…";
      var tr = await Translator.create({ sourceLanguage: "en", targetLanguage: "id", monitor: function (m) {
        m.addEventListener("downloadprogress", function (e) { status.textContent = "Mengunduh model bahasa: " + Math.round((e.loaded || 0) * 100) + "%"; });
      } });
      var src = { abstrak: d.paper.abstract, metode: d.bagian.metode, hasil: d.bagian.hasil, bahas: d.bagian.bahas }, out = {};
      var keys = Object.keys(src);
      for (var i = 0; i < keys.length; i++) {
        var bag = SPK.potongTeks(src[keys[i]], 1200), hasil = [];
        for (var j = 0; j < bag.length; j++) { status.textContent = "Menerjemahkan " + (keys[i] === "bahas" ? "pembahasan" : keys[i]) + "…"; hasil.push(await tr.translate(bag[j])); }
        out[keys[i]] = hasil.join(" ");
      }
      simpanTr(d, out, "chrome");
    } catch (e) {
      status.textContent = "Penerjemah Chrome gagal (" + (e && e.message ? e.message : e) + "). Pakai Terjemahkan dengan Claude.";
      if (tombol) tombol.disabled = false;
    }
  }
  function cekChrome() {
    if (!("Translator" in self)) { ui.chrome = false; return Promise.resolve(); }
    var batas = new Promise(function (r) { setTimeout(function () { r("timeout"); }, 4000); });
    return Promise.race([Translator.availability({ sourceLanguage: "en", targetLanguage: "id" }), batas]).then(function (a) {
      ui.chrome = a === "available" || a === "downloadable" || a === "downloading";
      if (ui.chrome && ui.tab === "latih" && ui.step === "baca" && dr().lang !== "en") render();
    }, function () { ui.chrome = false; });
  }

  /* ---- contoh naskah (dipakai di langkah Susun dan tab Pelajaran) ---- */
  function contohNaskah(c, situasi) {
    return h("div", { class: "nas" },
      h("h4", {}, "Terlalu inti"), h("p", {}, c.tipis.teks),
      h("ul", { class: "small" }, c.tipis.kurang.map(function (x) { return h("li", {}, x); })),
      h("h4", {}, "Lebih detail: " + NAMA_SIT[situasi].toLowerCase() + ", sekitar 2 menit"),
      h("dl", {}, c[situasi].map(function (b) { return [h("dt", {}, b[0]), h("dd", {}, b[1])]; })),
      h("p", { class: "small" }, "Pelajari polanya, jangan dihafal. Contoh ditulis Claude (AI); angkanya diambil dari paper."));
  }

  /* ---- susun ---- */
  function fld(label, key, d, rows) {
    var el = h(rows ? "textarea" : "input", { type: rows ? null : "text", rows: rows || null, "aria-label": label, oninput: function (e) { d.form[key] = e.target.value; save(); segarkanKer(); } });
    el.value = d.form[key] || "";
    return h("label", { class: "f" }, label, el);
  }
  function segarkanKer() {
    var d = dr(), k = SPK.buatKerangka(d.form, d.menit, d.situasi), pre = $("#ker"), kos = $("#kos");
    if (pre) pre.textContent = k.teks;
    if (kos) { kos.textContent = k.kosong.length ? "Belum diisi: " + k.kosong.join(", ") + "." : ""; kos.style.display = k.kosong.length ? "" : "none"; }
  }
  function sSusun() {
    var d = dr(); if (!d.paper) { ui.step = "pilih"; return sPilih(); }
    if (!d.form.temuan) d.form.temuan = [{}, {}, {}];
    var c = h("div", { class: "card" }, h("h2", {}, "Susun kerangka bicara"), h("p", { class: "lead" }, "Pilih situasinya, lalu isi dengan kata-kata Anda sendiri. Hasilnya kerangka, bukan naskah untuk dibaca."),
      segSituasi(d.situasi, function (x) { d.situasi = S.situasi = x; save(); }));
    var pakaiId = d.lang !== "en" && d.tr && !trUsang(d);
    var abs = pakaiId ? d.tr.abstrak : d.paper.abstract;
    var isiPaper = pakaiId ? SPK.gabungBagian({ metode: d.tr.metode, hasil: d.tr.hasil, bahas: d.tr.bahas }) : SPK.gabungBagian(d.bagian);
    add(c, h("details", { open: !!isiPaper }, h("summary", { class: "small" }, (isiPaper ? "Lihat isi paper (abstrak dan bagian paper)" : "Lihat abstrak") + (pakaiId ? ", bahasa Indonesia" : "")),
      h("pre", { class: "k", lang: pakaiId ? "id" : "en" }, "ABSTRAK:\n" + abs + (isiPaper ? "\n\n" + isiPaper : ""))));
    var cth = D.CONTOH.filter(function (x) { return x.id === d.paper.id; })[0];
    if (cth) add(c, h("details", { id: "cth" }, h("summary", { class: "small" }, "Lihat contoh naskah untuk paper ini (coba susun sendiri dulu)"), contohNaskah(cth, d.situasi)));
    var temuan = function () {
      return [0, 1, 2].map(function (i) {
        var t = d.form.temuan[i] = d.form.temuan[i] || {};
        var a = h("input", { type: "text", "aria-label": "Temuan " + (i + 1), oninput: function (e) { t.klaim = e.target.value; save(); segarkanKer(); } }); a.value = t.klaim || "";
        var b = h("textarea", { rows: 2, "aria-label": "Bukti temuan " + (i + 1), placeholder: "Angka, contoh, atau pembanding dari paper", oninput: function (e) { t.bukti = e.target.value; save(); segarkanKer(); } }); b.value = t.bukti || "";
        return [h("label", { class: "f" }, "Temuan " + (i + 1), a), h("label", { class: "f" }, "Bukti temuan " + (i + 1), b)];
      });
    };
    add(c, d.situasi === "rapat" ? [
      fld("Kesimpulan dalam satu kalimat", "inti", d), fld("Latar singkat: mengapa dibahas sekarang?", "latar", d), temuan(),
      fld("Dampak bagi pekerjaan (lalu apa?)", "dampak", d), fld("Usulan atau tindak lanjut", "usul", d), fld("Risiko dan batas temuan", "batas", d)
    ] : [
      fld("Pembuka yang menarik (pertanyaan, angka, atau cerita singkat)", "pembuka", d), fld("Inti dalam satu kalimat", "inti", d), fld("Masalah yang dibahas", "masalah", d), fld("Tujuan paper", "tujuan", d), fld("Metode singkat", "metode", d), temuan(),
      fld("Keterbatasan", "batas", d), fld("Dampak bagi pendengar (lalu apa?)", "dampak", d), fld("Kalimat penutup", "penutup", d)
    ]);
    add(c, h("div", { class: "row", style: "margin-top:12px" }, h("span", { class: "small" }, "Waktu bicara:"), h("div", { class: "seg", role: "group", "aria-label": "Waktu bicara" }, [2, 5].map(function (m) {
      return h("button", { "aria-pressed": d.menit === m ? "true" : "false", onclick: function () { d.menit = m; save(); render(); } }, m + " menit");
    }))));
    var k = SPK.buatKerangka(d.form, d.menit, d.situasi);
    var kos = h("div", { class: "warn", id: "kos", role: "status", style: k.kosong.length ? "" : "display:none" }, k.kosong.length ? "Belum diisi: " + k.kosong.join(", ") + "." : "");
    var pre = h("pre", { class: "k", id: "ker" }, k.teks);
    return [c, h("div", { class: "card" }, h("h3", {}, "Kerangka Anda"), kos, pre,
      h("div", { class: "row", style: "margin-top:12px" }, h("button", { class: "btn", onclick: function () { ke("bicara"); } }, "Lanjut: bicara dan nilai"), h("button", { class: "lnk", onclick: function () { ke("baca"); } }, "Kembali")))];
  }

  /* ---- bicara dan nilai ---- */
  function nilaiManual(d) {
    var box = h("div", { class: "card" }, h("p", { class: "small" }, "Baris NILAI tidak terbaca. Isi kelima angkanya sendiri (1 sampai 5):"));
    var cur = d.manual = d.manual || { isi: 3, urutan: 3, detail: 3, jelas: 3, ov: 3 };
    [["isi", "ISI"], ["urutan", "URUTAN"], ["detail", "DETAIL"], ["jelas", "JELAS"], ["ov", "OVERALL"]].forEach(function (k) {
      var sel = h("select", { "aria-label": k[1], onchange: function (e) { cur[k[0]] = +e.target.value; } }, [1, 2, 3, 4, 5].map(function (n) { return h("option", { value: n, selected: cur[k[0]] === n }, n); }));
      add(box, h("label", { class: "f" }, k[1], sel));
    });
    return box;
  }
  function henti() { if (ui.henti) ui.henti(); clearInterval(ui.timer); ui.timer = null; ui.henti = null; }
  /* Penghitung mundur. Hanya satu yang berjalan; memakai jam agar tetap tepat saat layar ponsel mati. */
  function pengatur(detik, ket, o) {
    o = o || {};
    var sisa = detik, fmt = function (s) { return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); };
    var tm = h("div", { class: "timer num", id: o.id || null, role: "timer" }, fmt(sisa));
    var b = h("button", { class: "btn alt", id: o.id ? o.id + "b" : null, onclick: function () {
      if (ui.henti === stop) { henti(); return; }
      henti();
      if (sisa <= 0) { sisa = detik; tm.textContent = fmt(sisa); }
      var mulai = Date.now(), dari = sisa;
      ui.henti = stop; b.textContent = "Hentikan timer";
      ui.timer = setInterval(function () {
        sisa = Math.max(0, dari - Math.floor((Date.now() - mulai) / 1000)); tm.textContent = sisa ? fmt(sisa) : "Waktu habis";
        if (!sisa) henti();
      }, 250);
    } }, "Mulai timer");
    function stop() { b.textContent = sisa ? "Mulai timer" : "Mulai lagi"; if (o.selesai) o.selesai(detik - sisa); }
    return h("div", { class: "row" }, tm, b, ket ? h("span", { class: "small" }, ket) : null);
  }
  function sBicara() {
    var d = dr(); if (!d.paper) { ui.step = "pilih"; return sPilih(); }
    var ker = SPK.buatKerangka(d.form, d.menit, d.situasi).teks;
    var pen = h("textarea", { rows: 10, "aria-label": "Penjelasan Anda", placeholder: "Tulis atau tempel apa yang Anda katakan saat menjelaskan (boleh hasil ketikan dari rekaman Anda).", oninput: function (e) { d.penjelasan = e.target.value; save(); perbarui(); } });
    pen.value = d.penjelasan || "";
    var wrn = h("div", { class: "warn", id: "pw", role: "status" });
    var pr = h("textarea", { rows: 5, readonly: true, id: "prm", "aria-label": "Perintah penilaian" });
    var bal = h("textarea", { rows: 5, id: "bal", "aria-label": "Balasan Claude", placeholder: "Tempel balasan Claude di sini (cukup baris NILAI: ...)", oninput: function (e) { d.balas = e.target.value; save(); perbarui(); } });
    bal.value = d.balas || "";
    var hs = h("div", { id: "hsl" });
    var lama = h("input", { type: "number", id: "lama", min: 0, max: 3600, inputmode: "numeric", "aria-label": "Lama bicara dalam detik", oninput: function (e) { d.lama = e.target.value; save(); segarkanTempo(); } });
    lama.value = d.lama || "";
    var tempo = h("p", { class: "small", id: "tempo", role: "status" });
    function segarkanTempo() {
      var t = SPK.hitungTempo(d.penjelasan, d.lama);
      tempo.textContent = t ? "Tempo: " + t.kpm + " kata per menit, " + { lambat: "agak lambat", cepat: "agak cepat, coba tambah jeda", wajar: "wajar" }[t.status] + ". Patokan kasarnya 110 sampai 150, dan hanya berarti bila teks di atas adalah ketikan dari rekaman Anda."
        : "Isi lama bicara (paling sedikit 20 detik) untuk melihat tempo. Terisi sendiri bila Anda memakai timer.";
    }
    function perbarui() {
      var w = SPK.spkCek(d.penjelasan); wrn.textContent = w.join(" "); wrn.style.display = w.length ? "" : "none";
      pr.value = SPK.spkPrompt(d.paper, SPK.gabungBagian(d.bagian), ker, d.penjelasan || "", d.situasi);
      segarkanTempo();
      hs.textContent = "";
      if (d.balas && d.balas.trim()) {
        var n = SPK.spkParse(d.balas);
        if (n) { d.manual = null; add(hs, h("div", { class: "ok", role: "status" }, "Nilai terbaca: ISI " + n.isi + ", URUTAN " + n.urutan + ", DETAIL " + n.detail + ", JELAS " + n.jelas + ", OVERALL " + n.ov)); }
        else add(hs, nilaiManual(d));
      }
    }
    var salin = h("button", { class: "btn", onclick: function () { salinKe(salin, pr); } }, "Nilai dengan Claude (salin perintah)");
    perbarui();
    return [
      h("div", { class: "card" }, h("h2", {}, "Bicara, lalu nilai"),
        h("p", { class: "lead" }, "Berbicaralah dengan kerangka di bawah (rekam di ponsel bila mau). Lalu tulis atau tempel apa yang Anda katakan."),
        h("p", { class: "small" }, "Situasi: " + NAMA_SIT[d.situasi]),
        h("pre", { class: "k" }, ker),
        pengatur(d.menit * 60, "Waktu bicara " + d.menit + " menit (ubah di langkah Susun)", { id: "tm", selesai: function (n) { d.lama = String(n); lama.value = d.lama; save(); segarkanTempo(); } }),
        h("label", { class: "f" }, "Penjelasan Anda", pen), wrn,
        h("label", { class: "f" }, "Lama bicara (detik)", lama), tempo),
      h("div", { class: "card" }, h("h3", {}, "Penilaian Claude"), h("p", { class: "lead" }, "Salin perintah, tempel ke Claude, lalu tempel balasannya di sini."), salin,
        h("details", {}, h("summary", { class: "small" }, "Lihat isi perintah"), pr),
        h("label", { class: "f" }, "Balasan Claude", bal), hs),
      h("div", { class: "row" }, h("button", { class: "btn", onclick: function () { ke("tanya"); } }, "Lanjut: tanya jawab"), h("button", { class: "btn alt", onclick: function () { simpan(d); } }, "Simpan latihan"), h("button", { class: "lnk", onclick: function () { ke("susun"); } }, "Kembali")),
      h("p", { class: "small" }, "Tanya jawab boleh dilewati. Simpan latihan menutup latihan ini.")
    ];
  }

  /* ---- tanya jawab ---- */
  function soalTanya(d) { // tiga pertanyaan yang tetap untuk satu draf; diganti bila situasinya berubah
    var t = d.tanya = d.tanya || { ids: [], jawab: {}, balas: "" };
    var cari = function (id) { return D.TANYA.filter(function (q) { return q.id === id && q.situasi === d.situasi; })[0]; };
    if (!t.ids.length || !t.ids.every(cari)) { t.ids = SPK.pilihTanya(D.TANYA, d.situasi, 3); save(); }
    return t.ids.map(cari);
  }
  function jawabanTanya(d) { return d.tanya ? soalTanya(d).map(function (q) { return { t: q.t, j: String(d.tanya.jawab[q.id] || "").trim() }; }).filter(function (x) { return x.j; }) : []; }
  function sTanya() {
    var d = dr(); if (!d.paper) { ui.step = "pilih"; return sPilih(); }
    var soal = soalTanya(d), t = d.tanya;
    var pr = h("textarea", { rows: 5, readonly: true, id: "tprm", "aria-label": "Perintah penilaian jawaban" }), psn = h("div", { class: "warn", id: "tpsn", role: "status", style: "display:none" }, "Tulis paling sedikit satu jawaban dulu.");
    var hs = h("div", { id: "thsl" });
    function perbarui() {
      pr.value = SPK.tanyaPrompt(d.paper, SPK.gabungBagian(d.bagian), d.situasi, jawabanTanya(d));
      if (pr.value) psn.style.display = "none";
      hs.textContent = "";
      if (!String(t.balas || "").trim()) return;
      var n = SPK.tanyaParse(t.balas);
      add(hs, n ? h("div", { class: "ok", role: "status" }, "Nilai terbaca: LANGSUNG " + n.langsung + ", BUKTI " + n.bukti + ", ARTI " + n.arti + ", OVERALL " + n.ov)
        : h("div", { class: "warn", role: "status" }, "Baris TANYA: ... tidak terbaca. Tempel balasan Claude seutuhnya. Latihan tetap bisa disimpan tanpa nilai ini."));
    }
    var bal = h("textarea", { rows: 5, id: "tbal", "aria-label": "Balasan Claude untuk jawaban", placeholder: "Tempel balasan Claude di sini (memuat baris TANYA: ...)", oninput: function (e) { t.balas = e.target.value; save(); perbarui(); } });
    bal.value = t.balas || "";
    var salin = h("button", { class: "btn", onclick: function () { if (!pr.value) { psn.style.display = ""; return; } salinKe(salin, pr); } }, "Nilai jawaban dengan Claude (salin perintah)");
    perbarui();
    return [
      h("div", { class: "card" }, h("h2", {}, "Tanya jawab"),
        h("p", { class: "lead" }, "Bayangkan " + (d.situasi === "rapat" ? "peserta rapat" : "hadirin") + " bertanya. Jawab dengan suara dulu, lalu tulis yang Anda katakan. Polanya: jawab langsung, beri bukti, sebut artinya."),
        h("button", { class: "lnk", onclick: function () {
          var lain = D.TANYA.filter(function (q) { return t.ids.indexOf(q.id) < 0; });
          t.ids = SPK.pilihTanya(lain, d.situasi, 3); t.balas = ""; save(); render();
        } }, "Ganti pertanyaan")),
      soal.map(function (q, i) {
        var a = h("textarea", { rows: 3, "aria-label": "Jawaban " + (i + 1), oninput: function (e) { t.jawab[q.id] = e.target.value; save(); perbarui(); } }); a.value = t.jawab[q.id] || "";
        return h("div", { class: "card soal" }, h("h3", {}, (i + 1) + ". " + q.t), pengatur(45, "Jawab dalam 45 detik"),
          h("details", {}, h("summary", { class: "small" }, "Lihat petunjuk"), h("p", {}, "Kekhawatiran di baliknya: " + q.balik), h("p", {}, "Cara menjawab: " + q.cara)),
          h("label", { class: "f" }, "Jawaban Anda", a));
      }),
      h("div", { class: "card" }, h("h3", {}, "Penilaian jawaban"), h("p", { class: "lead" }, "Satu perintah menilai semua jawaban yang sudah Anda tulis."), salin, psn,
        h("details", {}, h("summary", { class: "small" }, "Lihat isi perintah"), pr), h("label", { class: "f" }, "Balasan Claude", bal), hs),
      h("div", { class: "row" }, h("button", { class: "btn", onclick: function () { simpan(d); } }, "Simpan latihan"), h("button", { class: "lnk", onclick: function () { ke("bicara"); } }, "Kembali"))
    ];
  }
  function simpan(d) {
    var nilai = SPK.spkParse(d.balas || "") || (d.balas && d.balas.trim() ? d.manual : null);
    var jw = jawabanTanya(d);
    S.sesi.push({ id: "s" + Date.now(), tgl: today(), paper: d.paper, bagian: SPK.gabungBagian(d.bagian), kerangka: SPK.buatKerangka(d.form, d.menit, d.situasi).teks, penjelasan: d.penjelasan || "", nilai: nilai || null,
      situasi: d.situasi, tanya: jw.length ? { jawab: jw, nilai: SPK.tanyaParse(d.tanya.balas) } : null });
    S.daily[today()] = { done: true };
    S.draft = null; save();
    ui.step = "pilih"; ui.hasil = null; ui.tab = "maju";
    ui.pesan = nilai ? "Latihan tersimpan beserta nilainya." : "Latihan tersimpan. Belum ada nilai; nilai bisa dicari lewat Claude pada latihan berikutnya.";
    render(); window.scrollTo(0, 0);
  }

  /* ---- Kemajuan ---- */
  var NAMA = { isi: "Isi", urutan: "Urutan", detail: "Detail", jelas: "Jelas" };
  function vMaju() {
    var st = SPK.spkStat(S.sesi), kids = [];
    if (ui.pesan) kids.push(h("div", { class: "ok", role: "status" }, ui.pesan));
    kids.push(h("div", { class: "card" }, h("h2", {}, "Kemajuan"),
      h("dl", { class: "grid3", style: "margin:0" },
        h("div", {}, h("dt", {}, "Streak"), h("dd", { class: "num" }, SPK.streakDari(S.daily, today()))),
        h("div", {}, h("dt", {}, "Rata-rata " + (st.n ? st.n + " terakhir" : "")), h("dd", { class: "num" }, st.rata == null ? "belum" : st.rata)),
        h("div", {}, h("dt", {}, "Paling lemah"), h("dd", {}, st.terlemah ? NAMA[st.terlemah] : "belum"))),
      st.terlemah ? h("p", { class: "small" }, st.terlemah === "detail" ? "Detail paling lemah: tambahkan angka dan contoh di tiap poin." : st.terlemah === "isi" ? "Isi paling lemah: kembali ke paper dan pastikan poin utamanya tepat." : st.terlemah === "urutan" ? "Urutan paling lemah: ikuti urutan di langkah Susun dan sebut nomor poinnya." : "Kejelasan paling lemah: pakai kalimat pendek dan hindari istilah yang tidak dijelaskan.") : null));
    var r = h("div", { class: "card" }, h("h3", {}, "Riwayat latihan"));
    if (!S.sesi.length) add(r, h("p", { class: "small" }, "Belum ada latihan. Mulai dari tab Latihan."));
    else add(r, h("ul", { class: "hist" }, S.sesi.slice(-20).reverse().map(function (s) {
      return h("li", {}, h("span", {}, h("b", {}, s.paper && s.paper.title ? s.paper.title : "(tanpa judul)"), h("br"), h("span", { class: "small" }, s.tgl + ", " + (NAMA_SIT[s.situasi] || NAMA_SIT.umum).toLowerCase() + (s.tanya ? ", tanya jawab " + (s.tanya.nilai ? s.tanya.nilai.ov + " / 5" : "belum dinilai") : ""))), h("span", { class: "num" }, s.nilai ? s.nilai.ov + " / 5" : "belum dinilai"));
    })));
    kids.push(r);
    return kids;
  }

  /* ---- Suara dan gaya ---- */
  function vSuara() {
    var t = today(), done = S.cek[t] = S.cek[t] || [];
    var c = h("div", { class: "card" }, h("h2", {}, "Cek suara dan gaya"), h("p", { class: "lead" }, "Rekam diri Anda di ponsel saat menjelaskan, dengarkan ulang, lalu centang yang sudah baik."));
    D.CEK.forEach(function (k) {
      add(c, h("label", { class: "chk" }, h("input", { type: "checkbox", checked: done.indexOf(k.id) >= 0, onchange: function (e) {
        var i = done.indexOf(k.id); if (e.target.checked && i < 0) done.push(k.id); else if (!e.target.checked && i >= 0) done.splice(i, 1); save();
      } }), k.label));
    });
    add(c, h("p", { class: "small" }, "Centang tersimpan per hari."));
    var lat = h("div", { class: "card" }, h("h2", {}, "Latihan suara"), h("p", { class: "lead" }, "Lima latihan pendek. Pilih satu setiap hari dan rekam di ponsel supaya bisa didengar ulang."));
    D.DRILL.forEach(function (x) {
      var teks = x.teks;
      if (x.acak) { if (!ui.drillQ) ui.drillQ = D.TANYA[Math.floor(Math.random() * D.TANYA.length)].t; teks = ui.drillQ; }
      add(lat, h("details", { class: "les", open: ui.drill === x.id, ontoggle: function (e) { if (e.target.open) ui.drill = x.id; else if (ui.drill === x.id) ui.drill = null; } }, h("summary", {}, x.judul),
        h("div", { class: "b" }, h("p", {}, x.cara), teks ? h("pre", { class: "k" }, teks) : null, pengatur(x.detik), h("p", {}, h("b", {}, "Target: "), x.target),
          x.acak ? h("button", { class: "lnk", onclick: function () { ui.drillQ = null; render(); } }, "Pertanyaan lain") : null)));
    });
    return [lat, c];
  }

  /* ---- Pelajaran ---- */
  function vPel() {
    var kids = [h("div", { class: "card" }, h("h2", {}, "Pelajaran"), h("p", { class: "lead" }, "Delapan pelajaran pendek dengan pola kalimat dan contoh. Baca tiga yang pertama sebelum latihan pertama."))];
    D.LESSONS.forEach(function (l) {
      kids.push(h("details", { class: "les" }, h("summary", {}, (S.pel.indexOf(l.id) >= 0 ? "✓ " : "") + l.judul),
        h("div", { class: "b" }, l.isi.map(function (p) { return h("p", {}, p); }),
          h("h4", {}, "Pola kalimat"), h("ul", {}, l.pola.map(function (p) { return h("li", {}, p); })),
          h("h4", {}, "Contoh"), h("dl", { class: "nas" }, h("dt", {}, "Sebelum"), h("dd", {}, l.contoh.sebelum), h("dt", {}, "Sesudah"), h("dd", {}, l.contoh.sesudah)),
          h("label", { class: "chk" }, h("input", { type: "checkbox", checked: S.pel.indexOf(l.id) >= 0, onchange: function (e) {
            var i = S.pel.indexOf(l.id); if (e.target.checked && i < 0) S.pel.push(l.id); else if (!e.target.checked && i >= 0) S.pel.splice(i, 1); save();
          } }), "Sudah saya baca"))));
    });
    kids.push(h("div", { class: "card" }, h("h2", {}, "Contoh naskah"), h("p", { class: "lead" }, "Bandingkan versi yang terlalu inti dengan versi yang lebih detail, dari paper yang sama."),
      segSituasi(ui.cth, function (x) { ui.cth = x; }),
      D.CONTOH.map(function (c) {
        var p = D.STARTER.filter(function (x) { return x.id === c.id; })[0];
        return h("details", { class: "les cth", open: ui.cthId === c.id, ontoggle: function (e) { if (e.target.open) ui.cthId = c.id; else if (ui.cthId === c.id) ui.cthId = null; } },
          h("summary", {}, p.title), h("div", { class: "b" }, contohNaskah(c, ui.cth)));
      })));
    kids.push(h("p", { class: "small" }, "Metode dirangkum dan ditulis ulang dari kuliah Patrick Winston ", h("i", {}, "How to Speak"), " (MIT) serta skill terbuka di GitHub: how-to-speak, present-paper, giving-presentations, executive-briefing, dan voice-coach."));
    return kids;
  }

  window.__spkCekChrome = cekChrome; // untuk tools/cek/speaking-browser.js (uji dengan penerjemah tiruan)
  cekChrome();
  render();
})();
