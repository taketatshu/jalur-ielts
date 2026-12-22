/* Logika murni jalur Speaking: tanpa DOM, bisa diuji dengan Node (tools/cek/speaking.mjs). */
(function (root) {
  "use strict";
  var K = {};

  /* ---- Task 1: normalisasi hasil sumber paper ---- */
  K.invertedToText = function (idx) {
    if (!idx || typeof idx !== "object") return "";
    var w = [];
    Object.keys(idx).forEach(function (kata) {
      (idx[kata] || []).forEach(function (pos) { w[pos] = kata; });
    });
    return w.filter(function (x) { return x != null; }).join(" ");
  };

  K.stripTags = function (s) {
    if (s == null) return "";
    return String(s)
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]*>/g, "")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
      .replace(/\s+/g, " ").trim();
  };

  function paper(source, id, title, year, abstract, url, license) {
    title = K.stripTags(title); abstract = K.stripTags(abstract);
    if (!title || !abstract) return null;
    return { id: String(id || title), source: source, title: title, year: year || null, abstract: abstract, url: url || "", license: license || "" };
  }
  function ccDari(url) {
    var m = /creativecommons\.org\/licenses\/([a-z-]+)/i.exec(url || "");
    return m ? "cc-" + m[1].toLowerCase() : "";
  }

  K.normOpenAlex = function (it) {
    if (!it) return null;
    var loc = it.best_oa_location || {};
    var url = loc.landing_page_url || (it.open_access && it.open_access.oa_url) || (it.doi ? (/^http/.test(it.doi) ? it.doi : "https://doi.org/" + it.doi) : "");
    return paper("openalex", it.id, it.title, it.publication_year, K.invertedToText(it.abstract_inverted_index), url, loc.license || "");
  };

  K.normDoaj = function (it) {
    var b = it && it.bibjson;
    if (!b) return null;
    var doi = ((b.identifier || []).filter(function (i) { return i.type === "doi"; })[0] || {}).id;
    var link = ((b.link || []).filter(function (l) { return l.type === "fulltext"; })[0] || (b.link || [])[0] || {}).url;
    var url = link || (doi ? "https://doi.org/" + doi : "");
    return paper("doaj", doi || (it.id || b.title), b.title, b.year ? +b.year : null, b.abstract, url, "");
  };

  K.normCrossref = function (it) {
    if (!it) return null;
    var yr = it.issued && it.issued["date-parts"] && it.issued["date-parts"][0] && it.issued["date-parts"][0][0];
    var lic = "";
    (it.license || []).some(function (l) { lic = ccDari(l.URL); return !!lic; });
    return paper("crossref", it.DOI, (it.title || [])[0], yr, it.abstract, it.URL || (it.DOI ? "https://doi.org/" + it.DOI : ""), lic);
  };

  /* ---- Task 2: pencarian berurutan dengan cadangan ---- */
  var SRC = {
    openalex: {
      url: function (q) {
        return "https://api.openalex.org/works?search=" + encodeURIComponent(q) +
          "&filter=is_oa:true,has_abstract:true,language:en&per-page=10" +
          "&select=id,title,publication_year,abstract_inverted_index,doi,best_oa_location,open_access";
      },
      items: function (j) { return (j && j.results) || []; }, norm: K.normOpenAlex
    },
    doaj: {
      url: function (q) { return "https://doaj.org/api/search/articles/" + encodeURIComponent(q) + "?pageSize=10"; },
      items: function (j) { return (j && j.results) || []; }, norm: K.normDoaj
    },
    crossref: {
      url: function (q) {
        return "https://api.crossref.org/works?query=" + encodeURIComponent(q) + "&rows=10" +
          "&filter=has-abstract:true,type:journal-article&select=DOI,title,abstract,issued,license,URL";
      },
      items: function (j) { return (j && j.message && j.message.items) || []; }, norm: K.normCrossref
    }
  };
  K.SOURCE_IDS = ["openalex", "doaj", "crossref"];

  K.cariPaper = async function (q, opt) {
    opt = opt || {};
    var kueri = String(q == null ? "" : q).trim();
    var hasil = { papers: [], source: null, errors: [] };
    if (!kueri) return hasil;
    var urut = opt.sources || K.SOURCE_IDS;
    for (var i = 0; i < urut.length; i++) {
      var id = urut[i], s = SRC[id];
      try {
        var r = await opt.fetchFn(s.url(kueri));
        if (!r.ok) {
          hasil.errors.push({ source: id, msg: r.status === 429 ? "jatah habis (HTTP 429)" : "HTTP " + r.status });
          continue;
        }
        var papers = s.items(await r.json()).map(s.norm).filter(Boolean);
        if (papers.length) { hasil.papers = papers; hasil.source = id; return hasil; }
      } catch (e) {
        hasil.errors.push({ source: id, msg: "jaringan: " + (e && e.message ? e.message : e) });
      }
    }
    return hasil;
  };

  /* ---- Task 3: kerangka, perintah penilaian, pembaca NILAI, statistik ---- */
  K.KRITERIA = ["isi", "urutan", "detail", "jelas"];

  /* Situasi bicara. [kunci isian, label di kerangka, sebutan bila kosong]; "temuan" = tiga temuan beserta buktinya. */
  K.SITUASI = ["umum", "rapat"];
  var SUSUNAN = {
    umum: [["pembuka", "Pembuka", "pembuka"], ["inti", "Inti (satu kalimat)", "inti"], ["masalah", "Masalah", "masalah"], ["tujuan", "Tujuan", "tujuan"], ["metode", "Metode singkat", "metode"],
      ["temuan"], ["batas", "Keterbatasan", "keterbatasan"], ["dampak", "Dampak bagi pendengar", "dampak"], ["penutup", "Penutup", "penutup"]],
    rapat: [["inti", "Kesimpulan (satu kalimat)", "kesimpulan"], ["latar", "Latar singkat", "latar"], ["temuan"], ["dampak", "Dampak bagi pekerjaan", "dampak"],
      ["usul", "Usulan atau tindak lanjut", "usulan"], ["batas", "Risiko dan batas temuan", "risiko"]]
  };
  K.buatKerangka = function (f, menit, situasi) {
    f = f || {};
    var kosong = [], b = function (s) { return String(s == null ? "" : s).trim(); }, isi = function (s) { return b(s) || "(belum diisi)"; };
    var baris = (SUSUNAN[situasi] || SUSUNAN.umum).map(function (p) {
      if (p[0] !== "temuan") { if (!b(f[p[0]])) kosong.push(p[2]); return p[1] + ": " + isi(f[p[0]]); }
      return "Temuan:\n" + [0, 1, 2].map(function (i) {
        var x = (f.temuan || [])[i] || {};
        if (!b(x.klaim)) kosong.push("temuan " + (i + 1));
        if (!b(x.bukti)) kosong.push("bukti temuan " + (i + 1));
        return (i + 1) + ". " + isi(x.klaim) + "\n   Bukti: " + isi(x.bukti);
      }).join("\n");
    });
    return { teks: "KERANGKA BICARA (" + menit + " menit)\n" + baris.join("\n"), kosong: kosong };
  };

  K.hitungKata = function (s) { return String(s == null ? "" : s).trim().split(/\s+/).filter(Boolean).length; };

  K.BAGIAN = [["metode", "METODE"], ["hasil", "HASIL"], ["bahas", "PEMBAHASAN"]];
  K.gabungBagian = function (b) {
    if (typeof b === "string") return b.trim();
    if (!b) return "";
    return K.BAGIAN.filter(function (x) { return String(b[x[0]] || "").trim(); })
      .map(function (x) { return x[1] + ":\n" + String(b[x[0]]).trim(); }).join("\n\n");
  };

  /* ---- Terjemahan: perintah untuk Claude, pembaca balasannya, dan pemotong teks untuk penerjemah Chrome ---- */
  var TR = [["abstrak", "ABSTRAK"], ["metode", "METODE"], ["hasil", "HASIL"], ["bahas", "PEMBAHASAN"]];
  K.trPrompt = function (paper, bagian) {
    var b = bagian || {}, isi = { abstrak: paper && paper.abstract, metode: b.metode, hasil: b.hasil, bahas: b.bahas };
    var p = "Terjemahkan teks paper berbahasa Inggris di bawah ke bahasa Indonesia yang baku dan mudah dipahami. " +
      "Pertahankan angka, satuan, nama, dan istilah teknis penting (tulis istilah Inggrisnya dalam kurung pada penyebutan pertama bila perlu). " +
      "Jangan meringkas dan jangan menambah isi. Balas HANYA dengan terjemahan, memakai penanda bagian yang sama persis seperti di bawah.\n";
    TR.forEach(function (x) {
      var v = String(isi[x[0]] || "").trim();
      if (v) p += "\n=== " + x[1] + " ===\n" + v + "\n";
    });
    return p;
  };
  K.pisahTerjemahan = function (teks) {
    if (teks == null) return null;
    var re = /^[\s*#_]*===\s*(ABSTRAK|METODE|HASIL|PEMBAHASAN)\s*===[\s*_]*$/gim, m, pos = [];
    var s = String(teks);
    while ((m = re.exec(s))) pos.push({ k: m[1].toUpperCase(), a: m.index, b: re.lastIndex });
    if (!pos.length) return null;
    var out = { abstrak: "", metode: "", hasil: "", bahas: "" };
    var kunci = { ABSTRAK: "abstrak", METODE: "metode", HASIL: "hasil", PEMBAHASAN: "bahas" };
    pos.forEach(function (p, i) { out[kunci[p.k]] = s.slice(p.b, i + 1 < pos.length ? pos[i + 1].a : s.length).trim(); });
    return out;
  };
  K.potongTeks = function (teks, max) {
    var t = String(teks || "").trim();
    if (!t) return [];
    var out = [], cur = "";
    t.split(/(?<=[.!?])\s+/).forEach(function (k) {
      if (k.length > max) {
        if (cur) { out.push(cur); cur = ""; }
        for (var i = 0; i < k.length; i += max) out.push(k.slice(i, i + max));
        return;
      }
      if (cur && cur.length + 1 + k.length > max) { out.push(cur); cur = k; }
      else cur = cur ? cur + " " + k : k;
    });
    if (cur) out.push(cur);
    return out;
  };

  K.spkCek = function (penjelasan) {
    var n = K.hitungKata(penjelasan);
    return n < 60 ? ["Penjelasan baru " + n + " kata. Kurang dari 60 kata biasanya terlalu ringkas untuk dinilai kedalamannya."] : [];
  };

  function isiPaper(paper, bagian) {
    return "PAPER: " + paper.title + "\nABSTRAK: " + paper.abstract + "\n" +
      (bagian && String(bagian).trim() ? "\nBAGIAN TAMBAHAN DARI PAPER:\n" + String(bagian).trim() + "\n" : "");
  }
  K.spkPrompt = function (paper, bagian, kerangka, penjelasan, situasi) {
    var rapat = situasi === "rapat";
    return "Anda pelatih public speaking. Saya berlatih memaparkan isi sebuah paper " +
      (rapat ? "sebagai laporan di rapat. Pendengarnya peserta rapat dari berbagai bagian, yang perlu tahu kesimpulan, dampak, dan tindak lanjutnya."
        : "di depan umum. Pendengarnya hadirin umum yang bukan ahli di bidang ini.") +
      " Nilai penjelasan saya terhadap isi paper di bawah, dalam bahasa Indonesia.\n\n" + isiPaper(paper, bagian) +
      "\nKERANGKA YANG SAYA SUSUN:\n" + kerangka + "\n\nPENJELASAN SAYA (apa yang saya katakan):\n" + penjelasan + "\n\n" +
      "Kriteria, skala 1 sampai 5:\n" +
      "- ISI: apakah inti dan poin penting paper tersampaikan dengan benar" + (rapat ? ", serta apakah dampak dan usulannya didukung isi paper" : "") + "\n" +
      "- URUTAN: " + (rapat ? "apakah kesimpulan disebut lebih dulu, lalu diikuti temuan, dampak, usulan, dan risiko secara runtut" : "apakah pembukanya menarik, alurnya runtut dan mudah diikuti, dan penutupnya kembali ke ide utama") + "\n" +
      "- DETAIL: apakah poin dikembangkan dengan bukti, angka, dan contoh, tidak hanya kesimpulan\n" +
      "- JELAS: apakah bahasanya lugas dan mudah dipahami pendengar non-ahli\n\n" +
      "Balas dengan format ini:\n" +
      "Baris pertama: NILAI: ISI x | URUTAN x | DETAIL x | JELAS x | OVERALL x   (kriteria bilangan bulat 1 sampai 5; OVERALL rata-rata keempatnya, dibulatkan ke 0.5 terdekat)\n" +
      "Lalu: (1) bagian yang terlalu tipis, (2) detail penting dari paper yang terlewat, (3) contoh satu poin saya yang ditulis ulang menjadi lebih detail dan menarik, (4) satu perbaikan paling berpengaruh untuk latihan berikutnya.";
  };

  /* ---- Tempo bicara: patokan kasar 110 sampai 150 kata per menit ---- */
  K.hitungTempo = function (teks, detik) {
    var n = K.hitungKata(teks), d = Number(detik);
    if (!isFinite(d) || d < 20 || n < 20) return null;
    var kpm = Math.round(n / d * 60);
    return { kpm: kpm, status: kpm < 110 ? "lambat" : kpm > 150 ? "cepat" : "wajar" };
  };

  /* ---- Tanya jawab ---- */
  K.pilihTanya = function (bank, situasi, n, acak) {
    var a = (bank || []).filter(function (q) { return q.situasi === situasi; }).map(function (q) { return q.id; }), out = [];
    while (a.length && out.length < n) out.push(a.splice(Math.floor((acak || Math.random)() * a.length), 1)[0]);
    return out;
  };
  K.tanyaPrompt = function (paper, bagian, situasi, items) {
    var isi = (items || []).filter(function (x) { return String(x.j || "").trim(); });
    if (!isi.length) return "";
    return "Anda pelatih public speaking. Saya berlatih menjawab pertanyaan " + (situasi === "rapat" ? "peserta rapat setelah memberi laporan" : "hadirin setelah berbicara di depan umum") +
      " tentang paper di bawah. Nilai jawaban saya dalam bahasa Indonesia.\n\n" + isiPaper(paper, bagian) + "\n" +
      isi.map(function (x, i) { return "PERTANYAAN " + (i + 1) + ": " + x.t + "\nJAWABAN SAYA: " + String(x.j).trim(); }).join("\n\n") + "\n\n" +
      "Kriteria, skala 1 sampai 5, untuk semua jawaban sekaligus:\n" +
      "- LANGSUNG: apakah pertanyaan dijawab di kalimat pertama\n" +
      "- BUKTI: apakah jawaban didukung isi paper, dan jujur bila datanya tidak ada\n" +
      "- ARTI: apakah arti jawaban bagi pendengar disebutkan\n\n" +
      "Balas dengan format ini:\n" +
      "Baris pertama: TANYA: LANGSUNG x | BUKTI x | ARTI x | OVERALL x   (kriteria bilangan bulat 1 sampai 5; OVERALL rata-rata ketiganya, dibulatkan ke 0.5 terdekat)\n" +
      "Lalu: komentar singkat untuk tiap jawaban, contoh perbaikan untuk jawaban yang paling lemah, dan satu pertanyaan lanjutan untuk saya jawab.";
  };

  /* Baca baris nilai seperti "NILAI: ISI 3 | URUTAN 4 | ... | OVERALL 3,5". Kriteria 1 sampai 5 bulat, OVERALL kelipatan 0.5. */
  function bacaNilai(teks, awal, nama) {
    if (teks == null) return null;
    var m = new RegExp(awal + "\\s*:\\s*" + nama.map(function (n) { return n + "\\s*([\\d.,]+)"; }).join("\\s*\\|\\s*"), "i").exec(String(teks));
    if (!m) return null;
    var v = m.slice(1).map(function (x) { return parseFloat(x.replace(",", ".")); }), akhir = v.length - 1;
    return v.every(function (x, i) { var y = i < akhir ? x : x * 2; return isFinite(x) && x >= 1 && x <= 5 && y === Math.round(y); }) ? v : null;
  }
  K.tanyaParse = function (teks) {
    var v = bacaNilai(teks, "TANYA", ["LANGSUNG", "BUKTI", "ARTI", "OVERALL"]);
    return v && { langsung: v[0], bukti: v[1], arti: v[2], ov: v[3] };
  };
  K.spkParse = function (teks) {
    var v = bacaNilai(teks, "NILAI", ["ISI", "URUTAN", "DETAIL", "JELAS", "OVERALL"]);
    return v && { isi: v[0], urutan: v[1], detail: v[2], jelas: v[3], ov: v[4] };
  };

  K.spkStat = function (riwayat) {
    var s = (riwayat || []).filter(function (x) { return x && x.nilai; }).slice(-5);
    if (!s.length) return { rata: null, terlemah: null, n: 0 };
    var rata = s.reduce(function (a, x) { return a + x.nilai.ov; }, 0) / s.length;
    var terlemah = null, min = Infinity;
    K.KRITERIA.forEach(function (k) {
      var r = s.reduce(function (a, x) { return a + x.nilai[k]; }, 0) / s.length;
      if (r < min) { min = r; terlemah = k; }
    });
    return { rata: Math.round(rata * 10) / 10, terlemah: terlemah, n: s.length };
  };

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tglKe(k) { var p = k.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  K.ymd = ymd;
  K.geser = function (k, n) { var d = tglKe(k); d.setDate(d.getDate() + n); return ymd(d); };

  K.streakDari = function (daily, hariIni) {
    var on = function (k) { return !!(daily && daily[k] && daily[k].done); };
    var n = 0, k = on(hariIni) ? hariIni : K.geser(hariIni, -1);
    while (on(k) && n < 999) { n++; k = K.geser(k, -1); }
    return n;
  };

  if (typeof module !== "undefined" && module.exports) module.exports = K;
  else root.SPK = K;
})(typeof window !== "undefined" ? window : this);
