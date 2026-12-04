// ==========================================================================
// KAP & KAK Akreditasi Puskesmas Builder Pro v1.1 by Anwar Hidayat
// 2-in-1 Generator Berbasis Rezim PDCA/PDSA & Sistematika Akreditasi Kemenkes:
// 1. KAP (Kerangka Acuan Program) — Payung Tahunan Program / Klaster ILP
// 2. KAK (Kerangka Acuan Kegiatan) — Dokumen Operasional per Kegiatan Spesifik
// Pembaruan v1.1:
// - Opsi font: Arial, Calibri, Times New Roman
// - Section Ringkasan Eksekutif PDCA/PDSA terpisah halaman sebelum Pendahuluan
//   (Kop Surat tampil di atas Ringkasan Eksekutif; jika Ringkasan nonaktif,
//   Pendahuluan langsung tampil di bawah Kop Surat)
// - 4 Preset lengkap penuh (Judul, Ringkasan, Isi, Jadwal, RAB, & Lampiran):
//   KAP Mutu (PMKP), KAP Klaster ILP (Ibu, Anak & Remaja),
//   KAK Kegiatan Mutu (Audit Internal), KAK Kegiatan ILP (Kelas Ibu Hamil)
// - Penguncian Judul/Sub-Judul/Bagian + Pengantar menyatu dengan Tabelnya
//   (satu orientasi Portrait/Landscape & anti-terpisah halaman)
// - Lampiran wajib Indikator Keberhasilan & Instrumen Monev default di KAP & KAK
// - Seluruh opsi bagian default tercentang kecuali Pindah Halaman Antar Bagian
// ==========================================================================

var PAPER_SIZES = {
    a4: { w: '210mm', h: '297mm', label: 'A4' },
    f4: { w: '215mm', h: '330mm', label: 'F4' }
};

var FONT_FAMILIES = {
    arial:   { css: 'Arial, Helvetica, sans-serif', label: 'Arial' },
    calibri: { css: 'Calibri, "Segoe UI", "Helvetica Neue", Arial, sans-serif', label: 'Calibri' },
    times:   { css: '"Times New Roman", Times, serif', label: 'Times' }
};

var LINE_SPACINGS = {
    '1':    { css: '1.15', label: '1' },
    '1.15': { css: '1.32', label: '1,15' },
    '1.5':  { css: '1.55', label: '1,5' }
};

var ROMAN_NUMERALS = [
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
    'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'
];

var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

var currentDocMode = 'kap'; // 'kap' | 'kak'
var currentPaperSize = 'a4'; // 'a4' | 'f4'
var currentFontFamily = 'arial';
var currentFontSize = 11;
var currentLineSpacing = '1.15';
var customLogoDataUrl = '';
var totalRenderedPages = 1;

function getTodayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function getDefaultYear() {
    return String(new Date().getFullYear());
}

function getRoman(idx) {
    return ROMAN_NUMERALS[idx] || String(idx + 1);
}

function getUpperAlpha(idx) {
    return String.fromCharCode(65 + (idx % 26));
}

function toSmallRoman(num) {
    var val = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    var sym = ['m', 'cm', 'd', 'cd', 'c', 'xc', 'l', 'xl', 'x', 'ix', 'v', 'iv', 'i'];
    var n = Math.max(1, parseInt(num, 10) || 1);
    var out = '';
    for (var i = 0; i < val.length; i++) {
        while (n >= val[i]) {
            out += sym[i];
            n -= val[i];
        }
    }
    return out;
}

function normalizeOrientation(val, allowInherit) {
    var v = String(val || '').trim().toLowerCase();
    if (v === 'landscape') return 'landscape';
    if (v === 'portrait') return 'portrait';
    return allowInherit ? 'inherit' : 'portrait';
}

function assembleNomor(depan, urut, unit, tahun) {
    var parts = [];
    if ((depan || '').trim()) parts.push(depan.trim());
    if ((urut || '').trim()) parts.push(urut.trim());
    if ((unit || '').trim()) parts.push(unit.trim());
    if ((tahun || '').trim()) parts.push(tahun.trim());
    return parts.join('/');
}

function formatRupiah(num) {
    var n = Math.round(Number(num) || 0);
    return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatNumberID(num) {
    var n = Number(num) || 0;
    if (Math.floor(n) === n) {
        return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    return n.toFixed(2).replace('.', ',');
}

function terbilangAngka(n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    var huruf = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
    if (n === 0) return 'Nol';
    function rec(x) {
        if (x < 12) return huruf[x];
        if (x < 20) return rec(x - 10) + ' Belas';
        if (x < 100) return rec(Math.floor(x / 10)) + ' Puluh' + (x % 10 ? ' ' + rec(x % 10) : '');
        if (x < 200) return 'Seratus' + (x - 100 ? ' ' + rec(x - 100) : '');
        if (x < 1000) return rec(Math.floor(x / 100)) + ' Ratus' + (x % 100 ? ' ' + rec(x % 100) : '');
        if (x < 2000) return 'Seribu' + (x - 1000 ? ' ' + rec(x - 1000) : '');
        if (x < 1000000) return rec(Math.floor(x / 1000)) + ' Ribu' + (x % 1000 ? ' ' + rec(x % 1000) : '');
        if (x < 1000000000) return rec(Math.floor(x / 1000000)) + ' Juta' + (x % 1000000 ? ' ' + rec(x % 1000000) : '');
        if (x < 1000000000000) return rec(Math.floor(x / 1000000000)) + ' Miliar' + (x % 1000000000 ? ' ' + rec(x % 1000000000) : '');
        return rec(Math.floor(x / 1000000000000)) + ' Triliun' + (x % 1000000000000 ? ' ' + rec(x % 1000000000000) : '');
    }
    return rec(n).replace(/\s+/g, ' ').trim();
}

// ==========================================================================
// 4 PRESET LENGKAP KAP & KAK (JUDUL, RINGKASAN, ISI, JADWAL, RAB, LAMPIRAN)
// ==========================================================================

function buildPresetKAPMutu() {
    var yr = getDefaultYear();
    return {
        judul: 'PROGRAM PENINGKATAN MUTU DAN KESELAMATAN PASIEN (PMKP) UPTD PUSKESMAS JAMBESARI',
        subjudul: 'Klaster 1 Manajemen — Integrasi Layanan Primer (ILP)',
        klaster: 'Klaster 1 Manajemen (Tim Mutu)',
        sumberDana: 'BLUD UPTD Puskesmas Jambesari',
        penyusun: 'Tim Peningkatan Mutu dan Keselamatan Pasien',
        jabatanPenyusun: 'Ketua Tim Mutu',
        ringkasan: {
            why: 'Masih terdapat kesenjangan kepatuhan kebersihan tangan, identifikasi pasien, kelengkapan RME, serta perlunya siklus audit internal dan RTM terstruktur sesuai Permenkes No. 34/2022 dan Permenkes No. 19/2024.',
            whatOutput: 'Terlaksananya 5 kegiatan pokok PMKP dengan output: 12 laporan INM/IMPP tervalidasi (100% tepat waktu), 2 laporan Audit Internal (penyelesaian RTL >= 90%), 2 dokumen RTM, 1 Register Risiko & FMEA, 12 audit PPI, serta 2 laporan SKM (IKM >= 85).',
            who: 'Penanggung Jawab: Ketua Tim Mutu; Pelaksana: Koordinator KP, Koordinator PPI, Tim Audit Internal, Manajemen Risiko, & PIC Data; Lintas Program: Seluruh Klaster 1–4 & Lintas Klaster.',
            whom: '55 orang seluruh pegawai Puskesmas pada 5 unit klaster layanan (sasaran internal) serta pasien/masyarakat wilayah kerja Kec. Jambesari Darussholah (sampel SKM minimal 300 responden/tahun).',
            when: 'Januari s.d. Desember ' + yr + ' (pengukuran INM & audit PPI 12 kali/tahun; Audit Internal, RTM, & SKM masing-masing 2 kali/tahun; Register Risiko/FMEA 1 kali/tahun).',
            where: 'Aula dan seluruh ruang pelayanan (Klaster 1–4, Rawat Inap, IGD, Farmasi, Laboratorium) UPTD Puskesmas Jambesari.',
            how: 'Siklus perbaikan berkelanjutan PDCA/PDSA: penetapan profil indikator & instrumen (Plan), observasi/audit/rapat sesuai SOP (Do), validasi data & analisis Fishbone/5 Whys (Check/Study), serta tindak lanjut dan revisi regulasi SDCA (Act).',
            budget: 'Total Rp 7.800.000 (Tujuh Juta Delapan Ratus Ribu Rupiah) bersumber dari anggaran BLUD UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '.'
        },
        sections: [
            {
                judul: 'PENDAHULUAN',
                intro: 'Program Peningkatan Mutu dan Keselamatan Pasien (PMKP) merupakan pilar utama tata kelola klinis dan manajemen di UPTD Puskesmas Jambesari. Sesuai amanat Permenkes Nomor 34 Tahun 2022 tentang Akreditasi Puskesmas dan Permenkes Nomor 19 Tahun 2024 tentang Penyelenggaraan Puskesmas berbasis Integrasi Layanan Primer (ILP), seluruh upaya mutu harus direncanakan secara sistematis dalam rezim perbaikan berkelanjutan PDCA/PDSA (Plan–Do–Check/Study–Act). Kerangka Acuan Program (KAP) Tahun ' + yr + ' ini menjadi dokumen operasional yang mengikat pelaksanaan kegiatan mutu di seluruh klaster pelayanan.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'LATAR BELAKANG',
                intro: 'Berdasarkan hasil Penilaian Kinerja Puskesmas (PKP), capaian Indikator Nasional Mutu (INM), audit internal, serta analisis Insiden Keselamatan Pasien (IKP) tahun sebelumnya di UPTD Puskesmas Jambesari, masih ditemukan kesenjangan (gap) pada kepatuhan kebersihan tangan, kepatuhan penggunaan APD, ketepatan identifikasi pasien di unit rawat inap dan IGD, serta efektivitas tindak lanjut keluhan masyarakat.\n\nAkar permasalahan meliputi belum meratanya supervisi kepatuhan SOP di tingkat klaster, keterbatasan frekuensi audit internal terstruktur, dan belum optimalnya pendokumentasian siklus PDSA atas indikator yang belum mencapai target. Oleh karena itu, disusun KAP PMKP Tahun ' + yr + ' sebagai dasar pelaksanaan kegiatan yang terukur, terjadwal, dan teranggarkan.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'TUJUAN UMUM DAN TUJUAN KHUSUS',
                intro: '',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: [
                    {
                        judul: 'Tujuan Umum',
                        isi: 'Meningkatkan mutu pelayanan kesehatan, kepatuhan standar prosedur operasional, serta budaya keselamatan pasien secara berkesinambungan di seluruh klaster pelayanan UPTD Puskesmas Jambesari pada Tahun ' + yr + '.',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tujuan Khusus',
                        isi: '1. Mencapai target seluruh 6 Indikator Nasional Mutu (INM) dan Indikator Mutu Prioritas Puskesmas (IMPP) sesuai standar Kemenkes minimal sebesar 100% ketepatan pelaporan bulanan.\n2. Melaksanakan audit internal pada seluruh klaster (Klaster 1–4 dan Lintas Klaster) minimal 2 kali dalam setahun dengan penyelesaian tindak lanjut temuan >= 90%.\n3. Menyelenggarakan Rapat Tinjauan Manajemen (RTM) minimal 2 kali setahun untuk merumuskan keputusan korektif dan preventif (tahap Act).\n4. Mewujudkan pelaporan dan investigasi Insiden Keselamatan Pasien (IKP) 100% tepat waktu (< 2 x 24 jam) serta implementasi manajemen risiko klinis dan non-klinis.',
                        orientation: 'inherit',
                        tables: []
                    }
                ]
            },
            {
                judul: 'KEGIATAN POKOK DAN RINCIAN KEGIATAN',
                intro: 'Program PMKP Tahun ' + yr + ' terdiri atas 5 kegiatan pokok yang saling terintegrasi dalam siklus PDCA/PDSA, dengan kejelasan pelaksana, lintas program, dan keluaran (output) yang wajib dihasilkan:',
                orientation: 'landscape',
                role: 'normal',
                tables: [
                    {
                        judul: 'Tabel 1. Rincian Kegiatan Pokok, Pelaksana, Peran Lintas Program, dan Output Program PMKP',
                        cols: ['No', 'Kegiatan Pokok', 'Rincian Kegiatan', 'Pelaksana / PJ', 'Lintas Program / Sektor', 'Output yang Dihasilkan'],
                        rows: [
                            ['1', 'Pengukuran & Validasi INM dan IMPP', 'Pengumpulan data harian/bulanan, validasi data oleh Tim Mutu, analisis tren grafik, dan unggah ke aplikasi Mutu Fasyankes Kemenkes', 'Koordinator Mutu & PIC Data Unit', 'Seluruh Klaster (1–4) & Lintas Klaster', '12 Laporan bulanan capaian INM/IMPP tervalidasi & grafik tren'],
                            ['2', 'Audit Internal Lintas Klaster', 'Penyusunan rencana audit, pembuatan instrumen daftar tilik, pelaksanaan audit lapangan, verifikasi bukti, dan pemantauan TL', 'Tim Audit Internal Puskesmas', 'PJ Klaster 1–4, PJ Lintas Klaster, Admin', '2 Laporan hasil audit internal & Matriks Tindak Lanjut (RTL)'],
                            ['3', 'Rapat Tinjauan Manajemen (RTM)', 'Paparan capaian mutu, hasil audit internal, umpan balik pelanggan, dan penetapan keputusan perbaikan lintas klaster', 'Ketua Tim Mutu & Kepala Puskesmas', 'Seluruh PJ Klaster, Bendahara, Kasubbag TU', '2 Dokumen Notulensi, Daftar Hadir, & Rekomendasi RTM'],
                            ['4', 'Pelaporan IKP & Manajemen Risiko', 'Identifikasi potensi risiko tiap unit, penyusunan Register Risiko & FMEA, pelaporan IKP, serta investigasi RCA/sederhana', 'Koordinator KP & Manajemen Risiko', 'IGD, Rawat Inap, Farmasi, Lab, KIA, Gigi', '1 Dokumen Register Risiko, 1 Laporan FMEA, & 12 Rekap IKP'],
                            ['5', 'Pencegahan & Pengendalian Infeksi (PPI) & Survei Kepuasan', 'Audit kepatuhan cuci tangan & APD bulanan, monitoring limbah B3, serta pelaksanaan Survei Kepuasan Masyarakat (SKM) semesteran', 'Koordinator PPI & Tim Pengaduan', 'Sanitarian, PJ Ruang Layanan, Masyarakat', '12 Laporan Audit PPI & 2 Laporan Indeks Kepuasan Masyarakat (IKM)']
                        ]
                    }
                ],
                subs: []
            },
            {
                judul: 'CARA MELAKSANAKAN KEGIATAN',
                intro: 'Seluruh kegiatan dilaksanakan menggunakan metode siklus PDCA/PDSA yang terintegrasi dengan standar operasional prosedur (SDCA):',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: [
                    {
                        judul: 'Tahap Perencanaan (Plan)',
                        isi: '1. Menetapkan indikator, definisi operasional, profil indikator, instrumen audit, dan target tahunan melalui SK Kepala Puskesmas.\n2. Menyusun Rencana Pelaksanaan Kegiatan (RPK) Bulanan dan Kerangka Acuan Kegiatan (KAK) operasional untuk tiap kegiatan pokok.\n3. Mensosialisasikan instrumen pengukuran dan daftar tilik kepada seluruh PIC Klaster dan penanggung jawab ruangan.',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tahap Pelaksanaan (Do)',
                        isi: '1. Melaksanakan pengumpulan data indikator setiap bulan melalui formulir/register terstandar dan observasi langsung (audit 5 momen kebersihan tangan 200 peluang/bulan).\n2. Melaksanakan audit internal semesteran melalui wawancara, telaah dokumen, dan observasi kesesuaian pelaksanaan terhadap SOP.\n3. Menyelenggarakan RTM dan kegiatan pembinaan mutu sesuai jadwal yang ditetapkan.',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tahap Pemantauan & Analisis (Check / Study)',
                        isi: '1. Membandingkan hasil capaian aktual dengan target standar (INM/IMPP/IKM) dan melakukan validasi data bila terdapat perubahan instrumen atau hasil ekstrem.\n2. Melakukan analisis akar masalah (Fishbone / 5 Whys) terhadap setiap indikator yang belum tercapai atau temuan ketidaksesuaian audit.',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tahap Tindak Lanjut & Standardisasi (Act)',
                        isi: '1. Melaksanakan rencana tindak lanjut perbaikan (PDSA siklus berikutnya) dalam kurun waktu terukur.\n2. Bila intervensi terbukti efektif meningkatkan capaian, hasil perbaikan distandardisasi kembali ke dalam revisi Pedoman, Panduan, atau SOP (siklus kembali ke rezim SDCA).',
                        orientation: 'inherit',
                        tables: []
                    }
                ]
            },
            {
                judul: 'SASARAN',
                intro: 'Sasaran program ditetapkan secara spesifik baik kuantitas maupun target keberhasilannya agar dapat dievaluasi secara objektif:\n1. Sasaran Internal (Sumber Daya Manusia & Unit): Seluruh 55 orang pegawai UPTD Puskesmas Jambesari dan 5 struktur layanan (Klaster 1 Manajemen, Klaster 2 Ibu & Anak, Klaster 3 Dewasa & Lansia, Klaster 4 P2M, serta Lintas Klaster termasuk Rawat Inap, IGD, Farmasi, dan Laboratorium).\n2. Sasaran Eksternal (Pengguna Layanan): Seluruh pasien dan pengunjung layanan dalam gedung serta sasaran kegiatan luar gedung di wilayah kerja Kecamatan Jambesari Darussholah (sampel SKM minimal 150 responden per semester sesuai tabel Krejcie-Morgan).\n3. Target Capaian Output: Kepatuhan kebersihan tangan >= 85%, Kepatuhan penggunaan APD = 100%, Kepatuhan identifikasi pasien = 100%, Pelaporan INM tepat waktu = 100%, Penyelesaian temuan audit internal >= 90%, dan Indeks Kepuasan Masyarakat (IKM) >= 85,00 (Mutu Pelayanan B/Baik).',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'JADWAL PELAKSANAAN KEGIATAN',
                intro: 'Pelaksanaan Program Peningkatan Mutu dan Keselamatan Pasien dilaksanakan sepanjang Tahun Anggaran ' + yr + ' (Januari s.d. Desember ' + yr + ') di UPTD Puskesmas Jambesari sesuai matriks jadwal di bawah ini:',
                orientation: 'landscape',
                role: 'jadwal',
                tables: [],
                subs: []
            },
            {
                judul: 'PEMBIAYAAN / RENCANA ANGGARAN BIAYA (RAB)',
                intro: 'Seluruh kebutuhan pembiayaan pelaksanaan Program PMKP Tahun ' + yr + ' bersumber dari anggaran BLUD UPTD Puskesmas Jambesari dengan rincian volume, frekuensi, dan satuan harga sebagai berikut:',
                orientation: 'landscape',
                role: 'rab',
                tables: [],
                subs: []
            },
            {
                judul: 'EVALUASI PELAKSANAAN KEGIATAN DAN PELAPORAN',
                intro: '1. Evaluasi ketepatan jadwal dan pelaksanaan kegiatan dilakukan setiap bulan oleh Ketua Tim Mutu bersama Penanggung Jawab Klaster pada forum Lokakarya Mini (Lokmin) Bulanan.\n2. Apabila terjadi pergeseran jadwal atau kendala pelaksanaan (keterlambatan pengumpulan data unit atau keterbatasan logistik APD), dilakukan analisis penyebab dan penyesuaian RPK bulan berjalan.\n3. Evaluasi menyeluruh atas efektivitas program dan pencapaian indikator dilakukan setiap 6 bulan (semesteran) melalui Rapat Tinjauan Manajemen (RTM) yang dipimpin langsung oleh Kepala UPTD Puskesmas Jambesari.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'PENCATATAN, PELAPORAN, DAN EVALUASI KEGIATAN',
                intro: '1. Pencatatan: Setiap kegiatan wajib didokumentasikan secara tertib menggunakan format baku akreditasi berupa Undangan, Daftar Hadir, Notulensi, Foto Kegiatan (UDNF), lembar observasi/daftar tilik audit, register risiko, dan formulir pelaporan IKP.\n2. Pelaporan Bulanan: PIC data unit menyerahkan rekapitulasi indikator paling lambat tanggal 3 bulan berikutnya kepada Tim Mutu; Tim Mutu memvalidasi dan mengunggah laporan INM ke portal Kemenkes paling lambat tanggal 10 setiap bulan serta menyerahkan ringkasan ke Kepala Puskesmas.\n3. Pelaporan Semesteran & Tahunan: Laporan hasil Audit Internal, SKM, RTM, dan Evaluasi Akhir Tahun Program PMKP diserahkan kepada Kepala UPTD Puskesmas Jambesari dan ditembuskan kepada Dinas Kesehatan Kabupaten Bondowoso sebagai bahan penyusunan RUK/RPK Tahun ' + (parseInt(yr, 10) + 1) + '.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            }
        ],
        jadwalModule: {
            enabled: true,
            mode: 'gantt12',
            orientation: 'landscape',
            judul: 'Tabel 2. Matriks Jadwal Pelaksanaan Program PMKP Tahun ' + yr,
            rows: [
                { kegiatan: 'Pengukuran, Validasi & Pelaporan INM/IMPP', sasaran: '5 Unit Klaster', pelaksana: 'Tim Mutu & PIC Data', lokasi: 'Semua Unit', frekuensi: '12 Kali/Thn', tanggalWaktu: 'Setiap Tgl 1–10', months: [true,true,true,true,true,true,true,true,true,true,true,true], output: '12 Laporan INM/IMPP' },
                { kegiatan: 'Audit Kepatuhan Cuci Tangan & APD (PPI)', sasaran: '55 Pegawai', pelaksana: 'Koordinator PPI', lokasi: 'Ruang Layanan', frekuensi: '12 Kali/Thn', tanggalWaktu: 'Minggu ke-2/Bln', months: [true,true,true,true,true,true,true,true,true,true,true,true], output: '12 Laporan Audit PPI' },
                { kegiatan: 'Penyusunan Register Risiko & FMEA', sasaran: '5 Unit Klaster', pelaksana: 'Tim Man. Risiko', lokasi: 'Aula Puskesmas', frekuensi: '1 Kali/Thn', tanggalWaktu: 'Februari', months: [false,true,false,false,false,false,false,false,false,false,false,false], output: 'Register Risiko & FMEA' },
                { kegiatan: 'Pelaksanaan Audit Internal Semester I & II', sasaran: '5 Unit Klaster', pelaksana: 'Tim Audit Internal', lokasi: 'Semua Klaster', frekuensi: '2 Kali/Thn', tanggalWaktu: 'Mei & Nov', months: [false,false,false,false,true,false,false,false,false,false,true,false], output: '2 Laporan Audit & RTL' },
                { kegiatan: 'Survei Kepuasan Masyarakat (SKM)', sasaran: '300 Responden', pelaksana: 'Tim Pengaduan/Mutu', lokasi: 'Loket & Poli', frekuensi: '2 Kali/Thn', tanggalWaktu: 'Mei & Nov', months: [false,false,false,false,true,false,false,false,false,false,true,false], output: '2 Laporan Nilai IKM' },
                { kegiatan: 'Rapat Tinjauan Manajemen (RTM) I & II', sasaran: '35 Staf & PJ', pelaksana: 'Kapus & Tim Mutu', lokasi: 'Aula Puskesmas', frekuensi: '2 Kali/Thn', tanggalWaktu: 'Jun & Des', months: [false,false,false,false,false,true,false,false,false,false,false,true], output: '2 Dokumen Rekomendasi RTM' }
            ]
        },
        rabModule: {
            enabled: true,
            orientation: 'landscape',
            judul: 'Tabel 3. Rencana Anggaran Biaya (RAB) Program PMKP Tahun Anggaran ' + yr,
            catatan: 'Sumber Pembiayaan: Anggaran Operasional BLUD UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '. Pelaksanaan anggaran mengacu pada standar biaya umum Pemerintah Kabupaten Bondowoso.',
            rows: [
                { uraian: 'Konsumsi Rapat Tinjauan Manajemen (RTM) — Snack & Makan Siang', volume: 35, satuan: 'Org', frekuensi: 2, satuanFrek: 'Kali', hargaSatuan: 50000, sumberDana: 'BLUD' },
                { uraian: 'Konsumsi Pembukaan & Penutupan Audit Internal (Snack)', volume: 30, satuan: 'Org', frekuensi: 4, satuanFrek: 'Kali', hargaSatuan: 20000, sumberDana: 'BLUD' },
                { uraian: 'Penggandaan Instrumen Daftar Tilik Audit, Kuesioner SKM & Laporan', volume: 12, satuan: 'Paket', frekuensi: 1, satuanFrek: 'Tahun', hargaSatuan: 100000, sumberDana: 'BLUD' },
                { uraian: 'ATK & Media Edukasi Keselamatan Pasien / Poster 5 Momen Cuci Tangan', volume: 1, satuan: 'Paket', frekuensi: 1, satuanFrek: 'Tahun', hargaSatuan: 700000, sumberDana: 'BLUD' }
            ]
        },
        lampirans: [
            {
                judul: 'INDIKATOR KEBERHASILAN DAN INSTRUMEN MONITORING EVALUASI PROGRAM PMKP',
                intro: 'Lampiran ini menetapkan target indikator keberhasilan program yang wajib dicapai sepanjang Tahun Anggaran ' + yr + ' serta instrumen monitoring dan evaluasi dalam siklus PDCA/PDSA.',
                orientation: 'landscape',
                tables: [
                    {
                        judul: 'Tabel Lampiran 1. Matriks Indikator Target Program PMKP dan Instrumen Monev',
                        cols: ['No', 'Indikator Keberhasilan Program', 'Target', 'Sumber Data / Instrumen Monev', 'Frekuensi Evaluasi', 'Penanggung Jawab'],
                        rows: [
                            ['1', 'Kepatuhan Kebersihan Tangan (INM)', '>= 85%', 'Lembar Observasi 5 Momen WHO', 'Bulanan', 'Koordinator PPI'],
                            ['2', 'Kepatuhan Penggunaan APD (INM)', '100%', 'Daftar Tilik Audit APD Unit', 'Bulanan', 'Koordinator PPI'],
                            ['3', 'Kepatuhan Identifikasi Pasien (INM)', '100%', 'Lembar Audit Identifikasi Pasien', 'Bulanan', 'Koordinator KP'],
                            ['4', 'Ketepatan Waktu Pelaporan INM ke Portal Kemenkes', '100%', 'Rekap Bukti Unggah Portal Mutu Fasyankes', 'Bulanan', 'Ketua Tim Mutu'],
                            ['5', 'Persentase Penyelesaian Tindak Lanjut Audit Internal', '>= 90%', 'Matriks RTL & Berita Acara Verifikasi Auditor', 'Semesteran', 'Ketua Tim Audit Internal'],
                            ['6', 'Indeks Kepuasan Masyarakat (IKM)', '>= 85,00', 'Kuesioner SKM 9 Unsur PermenPANRB', 'Semesteran', 'Tim Pengaduan & Mutu']
                        ]
                    }
                ],
                outro: ''
            }
        ]
    };
}

function buildPresetKAPIlpKlaster2() {
    var yr = getDefaultYear();
    return {
        judul: 'PROGRAM PELAYANAN KESEHATAN KLASTER 2 (IBU, ANAK DAN REMAJA) UPTD PUSKESMAS JAMBESARI',
        subjudul: 'Klaster 2 Ibu, Anak dan Remaja — Integrasi Layanan Primer (ILP)',
        klaster: 'Klaster 2 (Ibu, Anak dan Remaja)',
        sumberDana: 'BOK & BLUD UPTD Puskesmas Jambesari',
        penyusun: 'Tim Klaster 2 (Ibu, Anak dan Remaja)',
        jabatanPenyusun: 'Penanggung Jawab Klaster 2',
        ringkasan: {
            why: 'Data PKP, PWS KIA/Gizi, dan hasil SMD tahun sebelumnya menunjukkan cakupan ANC K6 (86%) dan D/S balita (79%) masih di bawah target SPM, masih terdapat ibu hamil KEK/anemia, balita berat badan tidak naik (T)/stunting, serta kepatuhan konsumsi TTD remaja putri yang belum optimal.',
            whatOutput: 'Terlaksananya 5 kegiatan pokok Klaster 2 dengan output: cakupan K6 & persalinan fasyankes 100%, 36 sesi Kelas Ibu Hamil di 9 desa, pemantauan pertumbuhan pada 45 Posyandu (D/S >= 85%), imunisasi dasar lengkap >= 95%, serta skrining & TTD remaja putri di 12 sekolah (>= 80%).',
            who: 'Penanggung Jawab: PJ Klaster 2; Pelaksana: Dokter, Bidan Koordinator, 9 Bidan Desa, Nutrisionis, Perawat Anak/UKGS, Promkes; Lintas Sektor: Camat, 9 Kepala Desa, TP PKK, Kader Posyandu, & Kepala Sekolah SMP/SMA.',
            whom: '420 ibu hamil, 405 ibu bersalin/nifas & neonatus, 1.850 bayi/balita pada 45 Posyandu, 2.100 anak usia sekolah & remaja (termasuk 680 remaja putri) di 9 desa wilayah kerja Kec. Jambesari Darussholah.',
            when: 'Januari s.d. Desember ' + yr + ' (Posyandu & PWS bulanan 12 kali/tahun; Kelas Ibu Hamil 4 kali/desa di 9 desa = 36 sesi; kunjungan rumah Risti 24 kali/tahun; skrining anak sekolah/remaja 12 kali/tahun).',
            where: 'Ruang Klaster 2 UPTD Puskesmas Jambesari, 9 Pustu/Polindes, 45 Posyandu Siklus Hidup, rumah sasaran Risti, dan 12 sekolah (SD/SMP/SMA/Madrasah) di wilayah kerja.',
            how: 'Pelayanan berbasis siklus hidup ILP dan siklus PDCA/PDSA: pemetaan kohort sasaran/PWS (Plan), pelayanan terpadu dalam & luar gedung bersama kader (Do), audit PWS KIA/e-PPGBM & AMP bulanan (Check/Study), serta sweeping mangkir, PMT lokal, dan rujukan berjenjang (Act).',
            budget: 'Total Rp 17.000.000 (Tujuh Belas Juta Rupiah) bersumber dari dana BOK & BLUD UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '.'
        },
        sections: [
            {
                judul: 'PENDAHULUAN',
                intro: 'Transformasi layanan kesehatan primer melalui Integrasi Layanan Primer (ILP) sesuai Permenkes Nomor 19 Tahun 2024 menempatkan Klaster 2 (Kesehatan Ibu, Anak, dan Remaja) sebagai garda terdepan pelayanan berbasis siklus hidup sejak masa kehamilan, persalinan, bayi, balita, anak prasekolah, usia sekolah, hingga remaja. Kerangka Acuan Program (KAP) Klaster 2 Tahun ' + yr + ' ini menjadi panduan operasional terukur bagi seluruh petugas dalam gedung, Pustu, dan Posyandu di wilayah kerja UPTD Puskesmas Jambesari.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'LATAR BELAKANG',
                intro: 'Berdasarkan hasil Penilaian Kinerja Puskesmas (PKP), data PWS KIA/Gizi (e-PPGBM), dan Survei Mawas Diri (SMD) tahun sebelumnya di Kecamatan Jambesari Darussholah, masih ditemukan kesenjangan capaian pada kunjungan antenatal terpadu K6 (86% dari target SPM 100%), cakupan balita ditimbang D/S (79% dari target >= 85%), ditemukannya kasus ibu hamil KEK/anemia dan balita dengan berat badan tidak naik (T) berisiko stunting, serta masih rendahnya kepatuhan minum Tablet Tambah Darah (TTD) remaja putri.\n\nAkar masalah meliputi keterlambatan deteksi dini kehamilan risiko tinggi di tingkat desa, belum optimalnya kunjungan rumah pasca-Posyandu oleh kader ILP, serta perlunya penguatan edukasi terpadu di sekolah. Oleh karena itu, disusun KAP Klaster 2 Tahun ' + yr + ' sebagai pedoman operasional berkesinambungan berbasis PDCA/PDSA.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'TUJUAN UMUM DAN TUJUAN KHUSUS',
                intro: '',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: [
                    {
                        judul: 'Tujuan Umum',
                        isi: 'Meningkatkan derajat kesehatan ibu hamil, bersalin, nifas, bayi, balita, anak usia sekolah, dan remaja serta mencegah kematian ibu/bayi dan stunting melalui pelayanan Klaster 2 ILP yang bermutu di wilayah kerja UPTD Puskesmas Jambesari Tahun ' + yr + '.',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tujuan Khusus',
                        isi: '1. Meningkatkan cakupan pelayanan antenatal terpadu (K6 termasuk pemeriksaan USG dokter & laboratorium) serta persalinan di fasilitas kesehatan mencapai 100% SPM.\n2. Meningkatkan cakupan partisipasi penimbangan balita (D/S >= 85%), imunisasi dasar lengkap (>= 95%), serta tatalaksana balita berat badan tidak naik (T) dan gizi kurang.\n3. Melaksanakan Kelas Ibu Hamil terpadu pada 9 desa (4 pertemuan/desa) dengan peningkatan pengetahuan tanda bahaya kehamilan >= 85% peserta.\n4. Menyelenggarakan penjaringan kesehatan anak sekolah, skrining anemia, dan pemberian TTD remaja putri pada 12 sekolah dengan cakupan >= 80%.',
                        orientation: 'inherit',
                        tables: []
                    }
                ]
            },
            {
                judul: 'KEGIATAN POKOK DAN RINCIAN KEGIATAN',
                intro: 'Program Klaster 2 (Ibu, Anak dan Remaja) Tahun ' + yr + ' meliputi 5 kegiatan pokok terintegrasi dengan kejelasan pelaksana, peran lintas sektor, dan output terukur:',
                orientation: 'landscape',
                role: 'normal',
                tables: [
                    {
                        judul: 'Tabel 1. Rincian Kegiatan Pokok, Pelaksana, Peran Lintas Program/Sektor, dan Output Program Klaster 2',
                        cols: ['No', 'Kegiatan Pokok', 'Rincian Kegiatan', 'Pelaksana / PJ', 'Lintas Program / Sektor', 'Output yang Dihasilkan'],
                        rows: [
                            ['1', 'Pelayanan ANC Terpadu (K6), Persalinan Aman & Nifas', 'Pemeriksaan 10T, USG trimester I & III oleh dokter, skrining triple eliminasi & Hb, perencanaan P4K, kunjungan nifas/neonatal', 'Dokter, Bidan Koordinator & 9 Bidan Desa', 'Laboratorium, Farmasi, Gizi, Kepala Desa', '100% Bumil K6, 100% Persalinan Fasyankes, 12 Laporan PWS KIA'],
                            ['2', 'Pelaksanaan Kelas Ibu Hamil Terpadu (9 Desa)', 'Edukasi kelompok 4 pertemuan/desa (kehamilan, persalinan, nifas/BBL, gizi & senam hamil), pre/post-test, pemasangan stiker P4K', 'Bidan Desa, Nutrisionis, Promkes', 'Kader Posyandu, TP PKK Desa, Perangkat Desa', '36 Sesi Kelas Bumil terlaksana, >= 85% skor post-test meningkat'],
                            ['3', 'Pemantauan Pertumbuhan Balita, Imunisasi & Intervensi Gizi', 'Penimbangan & pengukuran antropometri di 45 Posyandu, imunisasi rutin/kejar, konseling PMBA, pendampingan balita T & PMT lokal', 'Nutrisionis, Koordinator Imunisasi, Bidan Desa', 'Kader Posyandu (225 Org), Desa, Klaster 4', '45 Posyandu aktif/bln (D/S >= 85%), IDL >= 95%, laporan e-PPGBM'],
                            ['4', 'Kunjungan Rumah Bumil Risti & Balita Bermasalah Gizi', 'Pelacakan sasaran mangkir, pemantauan langsung bumil KEK/anemia/preeklampsia & balita weight faltering/stunting, rujukan dokter', 'Tim Klaster 2 (Bidan, Gizi, Perawat)', 'Kader Pustu/Posyandu, RT/RW, Keluarga', '24 Kali kunjungan rumah terdokumentasi & 100% Risti tertangani'],
                            ['5', 'Penjaringan Anak Sekolah, Skrining Anemia & TTD Remaja Putri', 'Penjaringan kesehatan peserta didik kelas 1, 7, 10; pemeriksaan Hb remaja putri; edukasi kespro & gizi; distribusi/pemantauan TTD mingguan', 'PJ Remaja/UKS, Perawat Gigi, Analis Lab, Gizi', '12 Sekolah (SD/SMP/SMA/Madrasah), Guru UKS', '12 Laporan skrining sekolah, >= 80% remaja putri konsumsi TTD rutin']
                        ]
                    }
                ],
                subs: []
            },
            {
                judul: 'CARA MELAKSANAKAN KEGIATAN',
                intro: 'Seluruh rangkaian layanan Klaster 2 dilaksanakan mengikuti standar ILP dan siklus pengendalian PDCA/PDSA:',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: [
                    {
                        judul: 'Tahap Perencanaan (Plan)',
                        isi: '1. Pemutakhiran data sasaran riil (kohort ibu hamil, bayi/balita, dan peserta didik) bersama 9 Bidan Desa, Kader Pustu, dan sekolah.\n2. Penyusunan jadwal RPK Bulanan, KAK kegiatan operasional, serta persiapan logistik (buku KIA, vaksin, stik Hb, TTD, alat antropometri terkalibrasi).',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tahap Pelaksanaan (Do)',
                        isi: '1. Pelayanan dalam gedung harian di Ruang Klaster 2 (ANC terpadu, MTBS/MTBM, KB, imunisasi, konsultasi gizi & remaja).\n2. Pelayanan luar gedung melalui Posyandu Siklus Hidup bulanan, Kelas Ibu Hamil di balai desa, penjaringan ke sekolah, dan kunjungan rumah sasaran risiko tinggi.',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tahap Pemantauan & Analisis (Check / Study)',
                        isi: '1. Pengolahan dan validasi data PWS KIA, e-PPGBM, dan ASIK Imunisasi setiap akhir bulan untuk memetakan desa dengan cakupan merah/kuning.\n2. Analisis akar masalah desa berkinerja rendah pada pertemuan evaluasi klaster dan Lokmin Bulanan.',
                        orientation: 'inherit',
                        tables: []
                    },
                    {
                        judul: 'Tahap Tindak Lanjut & Standardisasi (Act)',
                        isi: '1. Melakukan sweeping sasaran mangkir (bumil belum K6, balita tidak datang Posyandu, balita belum imunisasi) bersama kader desa.\n2. Merujuk kasus komplikasi kebidanan/gizi buruk ke FKTL serta memperbarui SOP/alur layanan apabila ditemukan hambatan sistemik.',
                        orientation: 'inherit',
                        tables: []
                    }
                ]
            },
            {
                judul: 'SASARAN',
                intro: '1. Sasaran Ibu: 420 ibu hamil serta 405 ibu bersalin, ibu nifas, dan bayi baru lahir di 9 desa wilayah kerja Kecamatan Jambesari Darussholah.\n2. Sasaran Bayi & Balita: 1.850 bayi dan balita usia 0–59 bulan pada 45 Posyandu binaan.\n3. Sasaran Anak Usia Sekolah & Remaja: 2.100 peserta didik (SD/MI, SMP/MTs, SMA/MA) termasuk 680 remaja putri pada 12 institusi pendidikan.\n4. Sasaran Pelaksana & Mitra: 9 Bidan Desa, 225 Kader Posyandu Siklus Hidup, dan 12 Guru UKS.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'JADWAL PELAKSANAAN KEGIATAN',
                intro: 'Pelaksanaan Program Klaster 2 (Ibu, Anak dan Remaja) dijadwalkan sepanjang Januari s.d. Desember ' + yr + ' sesuai matriks berikut:',
                orientation: 'landscape',
                role: 'jadwal',
                tables: [],
                subs: []
            },
            {
                judul: 'PEMBIAYAAN / RENCANA ANGGARAN BIAYA (RAB)',
                intro: 'Kebutuhan pembiayaan Program Klaster 2 Tahun Anggaran ' + yr + ' bersumber dari dana BOK dan BLUD UPTD Puskesmas Jambesari dengan rincian volume, frekuensi, dan harga satuan sebagai berikut:',
                orientation: 'landscape',
                role: 'rab',
                tables: [],
                subs: []
            },
            {
                judul: 'EVALUASI PELAKSANAAN KEGIATAN DAN PELAPORAN',
                intro: '1. Evaluasi ketepatan jadwal, cakupan PWS KIA/Gizi, dan tren status gizi balita dilaksanakan setiap bulan pada rapat internal Klaster 2 dan Lokakarya Mini (Lokmin) Bulanan Puskesmas.\n2. Evaluasi lintas sektor bersama Camat, 9 Kepala Desa, TP PKK, dan perwakilan sekolah dilaksanakan setiap triwulan melalui Lokakarya Mini Lintas Sektor untuk menindaklanjuti dukungan mobilisasi sasaran dan PMT desa.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'PENCATATAN, PELAPORAN, DAN EVALUASI KEGIATAN',
                intro: '1. Pencatatan harian/bulanan dilaksanakan pada Rekam Medis Elektronik (RME), Kohort KIA, aplikasi e-PPGBM, ASIK (Aplikasi Sehat IndonesiaKu), serta kelengkapan bukti kegiatan luar gedung (UDNF, foto geotagging, daftar hadir, pre/post-test, dan SPJ).\n2. Penanggung Jawab Klaster 2 merekapitulasi laporan bulanan paling lambat tanggal 5 bulan berikutnya untuk disampaikan kepada Kepala UPTD Puskesmas Jambesari dan Dinas Kesehatan Kabupaten Bondowoso.\n3. Evaluasi akhir tahun digunakan sebagai dasar analisis masalah dan penyusunan RUK/RPK Klaster 2 Tahun ' + (parseInt(yr, 10) + 1) + '.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            }
        ],
        jadwalModule: {
            enabled: true,
            mode: 'gantt12',
            orientation: 'landscape',
            judul: 'Tabel 2. Matriks Jadwal Pelaksanaan Program Klaster 2 (Ibu, Anak & Remaja) Tahun ' + yr,
            rows: [
                { kegiatan: 'Pelayanan ANC Terpadu (K6) & PWS KIA Bulanan', sasaran: '420 Bumil (9 Desa)', pelaksana: 'Dokter & Bidan', lokasi: 'Puskesmas & Pustu', frekuensi: '12 Kali/Thn', tanggalWaktu: 'Setiap Bulan', months: [true,true,true,true,true,true,true,true,true,true,true,true], output: '12 Laporan PWS KIA (K6 100%)' },
                { kegiatan: 'Kelas Ibu Hamil Terpadu (9 Desa x 4 Sesi)', sasaran: '135 Bumil/Angkatan', pelaksana: 'Bidan, Gizi, Promkes', lokasi: '9 Balai Desa', frekuensi: '36 Sesi/Thn', tanggalWaktu: 'Mar–Nov', months: [false,false,true,true,true,true,true,true,true,true,true,false], output: '36 Sesi UDNF & Pre/Post-Test' },
                { kegiatan: 'Posyandu Siklus Hidup, Pemantauan Gizi & Imunisasi', sasaran: '1.850 Balita (45 Posy)', pelaksana: 'Gizi, Imunisasi, Kader', lokasi: '45 Posyandu', frekuensi: '12 Kali/Thn', tanggalWaktu: 'Setiap Bulan', months: [true,true,true,true,true,true,true,true,true,true,true,true], output: '12 Laporan e-PPGBM & ASIK' },
                { kegiatan: 'Kunjungan Rumah Bumil Risti & Balita Bermasalah Gizi', sasaran: 'Bumil Risti & Balita T', pelaksana: 'Tim Klaster 2', lokasi: 'Rumah Sasaran (9 Desa)', frekuensi: '24 Kali/Thn', tanggalWaktu: '2x / Bulan', months: [true,true,true,true,true,true,true,true,true,true,true,true], output: '24 Laporan Pendampingan' },
                { kegiatan: 'Penjaringan Anak Sekolah, Skrining Hb & TTD Rematri', sasaran: '2.100 Siswa / 680 Rematri', pelaksana: 'PJ UKS, Lab, Gizi', lokasi: '12 Sekolah', frekuensi: '12 Kali/Thn', tanggalWaktu: 'Feb, Agt–Nov', months: [false,true,false,false,false,false,false,true,true,true,true,false], output: '12 Laporan Skrining & TTD' },
                { kegiatan: 'Evaluasi PWS Klaster 2 & Lokmin Lintas Sektor', sasaran: '9 Desa & Lintas Sektor', pelaksana: 'Kapus & PJ Klaster 2', lokasi: 'Aula Puskesmas', frekuensi: '4 Kali/Thn', tanggalWaktu: 'Mar, Jun, Sep, Des', months: [false,false,true,false,false,true,false,false,true,false,false,true], output: '4 Dokumen RTL Lintas Sektor' }
            ]
        },
        rabModule: {
            enabled: true,
            orientation: 'landscape',
            judul: 'Tabel 3. Rencana Anggaran Biaya (RAB) Program Klaster 2 Tahun Anggaran ' + yr,
            catatan: 'Sumber Pembiayaan: Dana Bantuan Operasional Kesehatan (BOK) dan BLUD UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '.',
            rows: [
                { uraian: 'Transport Petugas Pelaksanaan Kelas Ibu Hamil di 9 Desa (4 Pertemuan/Desa)', volume: 2, satuan: 'Org', frekuensi: 36, satuanFrek: 'Kali', hargaSatuan: 50000, sumberDana: 'BOK' },
                { uraian: 'Konsumsi Snack Peserta Kelas Ibu Hamil di 9 Desa', volume: 15, satuan: 'Org', frekuensi: 36, satuanFrek: 'Kali', hargaSatuan: 15000, sumberDana: 'BOK' },
                { uraian: 'Transport Petugas Kunjungan Rumah Bumil Risti & Balita Bermasalah Gizi', volume: 2, satuan: 'Org', frekuensi: 24, satuanFrek: 'Kali', hargaSatuan: 50000, sumberDana: 'BOK' },
                { uraian: 'Transport Petugas Penjaringan Sekolah & Skrining Anemia Remaja Putri', volume: 3, satuan: 'Org', frekuensi: 12, satuanFrek: 'Kali', hargaSatuan: 50000, sumberDana: 'BOK' },
                { uraian: 'Penggandaan Modul Edukasi, Formulir Skrining, Stiker P4K & Kohort PWS', volume: 1, satuan: 'Paket', frekuensi: 1, satuanFrek: 'Tahun', hargaSatuan: 1100000, sumberDana: 'BLUD' }
            ]
        },
        lampirans: [
            {
                judul: 'INDIKATOR KEBERHASILAN DAN INSTRUMEN MONITORING EVALUASI PROGRAM KLASTER 2 (IBU, ANAK DAN REMAJA)',
                intro: 'Lampiran ini menetapkan target indikator keberhasilan Program Klaster 2 (Ibu, Anak dan Remaja) Tahun ' + yr + ' beserta instrumen pemantauan dan evaluasi berjenjang.',
                orientation: 'landscape',
                tables: [
                    {
                        judul: 'Tabel Lampiran 1. Matriks Indikator Target Program Klaster 2 dan Instrumen Monev',
                        cols: ['No', 'Indikator Keberhasilan Program', 'Target', 'Sumber Data / Instrumen Monev', 'Frekuensi Evaluasi', 'Penanggung Jawab'],
                        rows: [
                            ['1', 'Cakupan Pelayanan Antenatal Terpadu (K6)', '100%', 'Kohort Ibu & Laporan PWS KIA', 'Bulanan', 'Bidan Koordinator'],
                            ['2', 'Persalinan di Fasilitas Pelayanan Kesehatan (PF)', '100%', 'Register Persalinan & PWS KIA', 'Bulanan', 'Bidan Koordinator'],
                            ['3', 'Partisipasi Penimbangan Balita di Posyandu (D/S)', '>= 85%', 'Aplikasi e-PPGBM & Rekap Posyandu', 'Bulanan', 'Nutrisionis'],
                            ['4', 'Cakupan Imunisasi Dasar Lengkap (IDL)', '>= 95%', 'Aplikasi ASIK & Register Imunisasi', 'Bulanan', 'Koordinator Imunisasi'],
                            ['5', 'Persentase Bumil Risti & Balita T Mendapat Pendampingan', '100%', 'Kartu Kunjungan Rumah & Register Risti', 'Bulanan', 'PJ Klaster 2'],
                            ['6', 'Cakupan Skrining Kesehatan & Konsumsi TTD Remaja Putri', '>= 80%', 'Rekap Penjaringan UKS & Kartu Kontrol TTD', 'Semesteran', 'PJ Remaja / UKS']
                        ]
                    }
                ],
                outro: ''
            }
        ]
    };
}

function buildPresetKAKAuditInternal() {
    var yr = getDefaultYear();
    return {
        judul: 'PELAKSANAAN AUDIT INTERNAL MUTU PELAYANAN SEMESTER I TAHUN ' + yr,
        subjudul: 'Turunan KAP Program Peningkatan Mutu dan Keselamatan Pasien (Klaster 1 Manajemen)',
        klaster: 'Klaster 1 Manajemen (Tim Audit Internal)',
        sumberDana: 'BLUD UPTD Puskesmas Jambesari',
        penyusun: 'Tim Audit Internal UPTD Puskesmas Jambesari',
        jabatanPenyusun: 'Ketua Tim Audit Internal',
        ringkasan: {
            why: 'Masih ditemukan variasi kepatuhan pengisian RME, identifikasi pasien, dan penyimpanan obat emergensi sehingga perlu audit objektif sebelum RTM Semester I.',
            whatOutput: 'Terlaksananya Audit Internal Semester I pada 5 area klaster dengan output: 5 berkas daftar tilik terisi, formulir LKS, Berita Acara, dan 1 Laporan Hasil Audit Internal lengkap dengan RTL.',
            who: 'Pelaksana: 6 orang Tim Auditor Internal; Penanggung Jawab: Ketua Tim Mutu; Koordinasi: seluruh PJ Klaster 1–4 & Lintas Klaster.',
            whom: '5 area layanan (Klaster 1–4 & Lintas Klaster) melibatkan 24 orang perwakilan auditee/PJ unit dan 6 auditor (total 30 orang).',
            when: '18 s.d. 22 Mei ' + yr + ' (5 hari kerja, 1 kali pelaksanaan pada Semester I).',
            where: 'Aula dan seluruh ruang layanan UPTD Puskesmas Jambesari.',
            how: 'Triangulasi bukti (telaah dokumen 30%, wawancara 30%, observasi langsung 40%) menggunakan daftar tilik standar, dilanjutkan analisis akar masalah & kesepakatan RTL.',
            budget: 'Total Rp 1.500.000 (Satu Juta Lima Ratus Ribu Rupiah) bersumber dari dana BLUD UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '.'
        },
        sections: [
            {
                judul: 'PENDAHULUAN',
                intro: 'Audit internal merupakan mekanisme penilaian objektif dan sistematis yang dilaksanakan oleh tim internal Puskesmas untuk membandingkan kesesuaian pelaksanaan pelayanan dengan standar akreditasi, pedoman, panduan, serta SOP yang berlaku. Kerangka Acuan Kegiatan (KAK) ini merupakan penjabaran operasional dari KAP PMKP Tahun ' + yr + ' khusus untuk pelaksanaan Audit Internal Semester I Tahun ' + yr + ' di UPTD Puskesmas Jambesari.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'LATAR BELAKANG',
                intro: 'Hasil pengukuran INM triwulan sebelumnya dan supervisi ruang layanan menunjukkan masih adanya variasi kepatuhan petugas dalam pengisian Rekam Medis Elektronik (RME), pelaksanaan identifikasi pasien di ruang rawat inap dan IGD, serta penyimpanan obat emergensi. Diperlukan kegiatan Audit Internal Semester I yang terarah untuk memetakan tingkat kepatuhan riil tiap klaster dan merumuskan tindakan korektif berbasis bukti sebelum Rapat Tinjauan Manajemen (RTM).',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'TUJUAN UMUM DAN TUJUAN KHUSUS',
                intro: '',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: [
                    { judul: 'Tujuan Umum', isi: 'Memperoleh data objektif mengenai kesesuaian penyelenggaraan pelayanan dan manajemen di seluruh klaster UPTD Puskesmas Jambesari terhadap standar akreditasi dan regulasi internal.', orientation: 'inherit', tables: [] },
                    { judul: 'Tujuan Khusus', isi: '1. Menilai tingkat kepatuhan pelaksanaan SOP prioritas pada 5 area audit (Klaster 1–4 dan Lintas Klaster).\n2. Mengidentifikasi temuan ketidaksesuaian (minor/mayor) beserta akar penyebabnya pada masing-masing unit kerja.\n3. Menyepakati Rencana Tindak Lanjut (RTL) perbaikan terukur dengan batas waktu penyelesaian maksimal 30 hari kerja.', orientation: 'inherit', tables: [] }
                ]
            },
            {
                judul: 'KEGIATAN POKOK DAN RINCIAN KEGIATAN',
                intro: 'Kegiatan pokok adalah Pelaksanaan Audit Internal Mutu Semester I Tahun ' + yr + ', dengan rincian tahapan:\n1. Rapat persiapan Tim Audit Internal: penetapan lingkup, kriteria audit, pembagian auditor independen (auditor tidak mengaudit unitnya sendiri), dan finalisasi instrumen daftar tilik.\n2. Pemberitahuan jadwal dan lingkup audit kepada seluruh Penanggung Jawab Klaster/Unit (auditee) minimal H-7.\n3. Pertemuan pembukaan (opening meeting) bersama Kepala Puskesmas dan seluruh auditee.\n4. Pelaksanaan audit lapangan melalui telaah dokumen, wawancara petugas, dan observasi simulasi/pelayanan pada 5 unit klaster.\n5. Pertemuan penutupan (closing meeting), penandatanganan Berita Acara Temuan Audit, dan penyusunan Laporan Hasil Audit Internal.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'CARA MELAKSANAKAN KEGIATAN',
                intro: '1. Metode pengumpulan bukti menggunakan triangulasi: telaah regulasi/rekam bukti (30%), wawancara petugas (30%), dan observasi langsung proses pelayanan (40%).\n2. Penilaian dilakukan menggunakan instrumen Daftar Tilik Audit terstandar dengan skor kepatuhan (%) untuk memetakan area hijau (>=80%), kuning (60–79%), dan merah (<60%).\n3. Setiap temuan ketidaksesuaian dicatat pada Formulir Laporan Ketidaksesuaian (LKS) untuk dianalisis akar masalahnya bersama auditee guna menyusun rencana PDSA.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'SASARAN',
                intro: '1. Objek Audit (Auditee): 5 area layanan yaitu Klaster 1 Manajemen, Klaster 2 Ibu & Anak, Klaster 3 Usia Dewasa & Lansia, Klaster 4 P2M, serta Lintas Klaster (IGD, Rawat Inap, Farmasi, Laboratorium, Rekam Medis).\n2. Jumlah Peserta: 6 orang Tim Auditor Internal dan 24 orang perwakilan auditee/PJ unit (total 30 orang).\n3. Target Output: 100% unit klaster teraudit sesuai jadwal, 5 berkas daftar tilik terisi lengkap, 1 dokumen Laporan Hasil Audit Internal, dan 100% temuan memiliki RTL yang disepakati.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'JADWAL PELAKSANAAN KEGIATAN',
                intro: 'Kegiatan dilaksanakan selama 5 hari kerja bertempat di Aula dan seluruh ruang pelayanan UPTD Puskesmas Jambesari dengan rincian waktu sebagai berikut:',
                orientation: 'landscape',
                role: 'jadwal',
                tables: [],
                subs: []
            },
            {
                judul: 'PEMBIAYAAN / RENCANA ANGGARAN BIAYA (RAB)',
                intro: 'Biaya pelaksanaan kegiatan dibebankan pada anggaran operasional BLUD UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + ' dengan rincian sebagai berikut:',
                orientation: 'portrait',
                role: 'rab',
                tables: [],
                subs: []
            },
            {
                judul: 'EVALUASI PELAKSANAAN KEGIATAN DAN PELAPORAN',
                intro: 'Evaluasi ketepatan waktu, kehadiran auditor/auditee, dan kelengkapan pengisian instrumen dilakukan langsung oleh Koordinator Tim Audit Internal pada hari terakhir pelaksanaan. Hasil audit wajib diverifikasi dan dilaporkan kepada Ketua Tim Mutu paling lambat 7 hari kerja setelah closing meeting.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'PENCATATAN, PELAPORAN, DAN EVALUASI KEGIATAN',
                intro: '1. Seluruh bukti kegiatan (Undangan, Daftar Hadir, Notulensi opening/closing meeting, Daftar Tilik Audit, Formulir LKS, dan Foto dokumentasi) diarsipkan oleh Sekretariat Tim Mutu.\n2. Laporan Hasil Audit Internal disampaikan secara resmi kepada Kepala UPTD Puskesmas Jambesari sebagai agenda wajib pada Rapat Tinjauan Manajemen (RTM) Semester I.\n3. Verifikasi efektivitas tindak lanjut auditee dilakukan 30 hari setelah closing meeting oleh Tim Auditor Internal.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            }
        ],
        jadwalModule: {
            enabled: true,
            mode: 'detail',
            orientation: 'landscape',
            judul: 'Tabel 1. Jadwal Operasional Pelaksanaan Audit Internal Semester I Tahun ' + yr,
            rows: [
                { kegiatan: 'Opening Meeting & Audit Klaster 1 (Manajemen)', sasaran: '30 Org (All PJ & Auditor)', pelaksana: 'Kapus & Tim Auditor', lokasi: 'Aula & Ruang TU', frekuensi: '1 Kali', tanggalWaktu: 'Senin, 18 Mei ' + yr + '\n08.00 – 13.00 WIB', months: [false,false,false,false,true,false,false,false,false,false,false,false], output: 'UDNF Opening & Daftar Tilik K1' },
                { kegiatan: 'Audit Lapangan Klaster 2 (Ibu, Anak & Remaja)', sasaran: '5 Staf Klaster 2', pelaksana: 'Tim Auditor A (3 Org)', lokasi: 'Ruang KIA, KB, Imunisasi', frekuensi: '1 Kali', tanggalWaktu: 'Selasa, 19 Mei ' + yr + '\n08.30 – 13.00 WIB', months: [false,false,false,false,true,false,false,false,false,false,false,false], output: 'Daftar Tilik & LKS Klaster 2' },
                { kegiatan: 'Audit Lapangan Klaster 3 (Dewasa & Lansia) & Klaster 4 (P2M)', sasaran: '6 Staf Klaster 3 & 4', pelaksana: 'Tim Auditor B (3 Org)', lokasi: 'Poli Umum, Lansia, P2M', frekuensi: '1 Kali', tanggalWaktu: 'Rabu, 20 Mei ' + yr + '\n08.30 – 13.00 WIB', months: [false,false,false,false,true,false,false,false,false,false,false,false], output: 'Daftar Tilik & LKS Klaster 3 & 4' },
                { kegiatan: 'Audit Lintas Klaster (IGD, Rawat Inap, Farmasi, Lab, RME)', sasaran: '8 Staf Lintas Klaster', pelaksana: 'Tim Auditor A & B', lokasi: 'IGD, Ranap, Farmasi, Lab', frekuensi: '1 Kali', tanggalWaktu: 'Kamis, 21 Mei ' + yr + '\n08.30 – 13.30 WIB', months: [false,false,false,false,true,false,false,false,false,false,false,false], output: 'Daftar Tilik & LKS Lintas Klaster' },
                { kegiatan: 'Closing Meeting, Penandatanganan BA & Kesepakatan RTL', sasaran: '30 Org (All PJ & Auditor)', pelaksana: 'Kapus & Ketua Tim Audit', lokasi: 'Aula Puskesmas', frekuensi: '1 Kali', tanggalWaktu: 'Jumat, 22 Mei ' + yr + '\n08.30 – 11.30 WIB', months: [false,false,false,false,true,false,false,false,false,false,false,false], output: 'Berita Acara, Matriks RTL & Laporan' }
            ]
        },
        rabModule: {
            enabled: true,
            orientation: 'portrait',
            judul: 'Tabel 2. Rencana Anggaran Biaya (RAB) Kegiatan Audit Internal Semester I',
            catatan: 'Dibebankan pada DPA BLUD UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '.',
            rows: [
                { uraian: 'Konsumsi Snack Opening Meeting & Closing Meeting', volume: 30, satuan: 'Org', frekuensi: 2, satuanFrek: 'Kali', hargaSatuan: 20000, sumberDana: 'BLUD' },
                { uraian: 'Penggandaan Instrumen Daftar Tilik Audit & Formulir LKS', volume: 5, satuan: 'Unit', frekuensi: 1, satuanFrek: 'Paket', hargaSatuan: 40000, sumberDana: 'BLUD' },
                { uraian: 'ATK & Penjilidan Laporan Hasil Audit Internal', volume: 1, satuan: 'Paket', frekuensi: 1, satuanFrek: 'Kegiatan', hargaSatuan: 100000, sumberDana: 'BLUD' }
            ]
        },
        lampirans: [
            {
                judul: 'INDIKATOR KEBERHASILAN DAN INSTRUMEN MONITORING EVALUASI KEGIATAN AUDIT INTERNAL',
                intro: 'Lampiran ini menetapkan target indikator keberhasilan spesifik untuk kegiatan Pelaksanaan Audit Internal Semester I Tahun ' + yr + ' serta instrumen verifikasinya.',
                orientation: 'landscape',
                tables: [
                    {
                        judul: 'Tabel Lampiran 1. Matriks Indikator Target Kegiatan Audit Internal dan Instrumen Monev',
                        cols: ['No', 'Indikator Keberhasilan Kegiatan', 'Target', 'Instrumen / Bukti Verifikasi', 'Waktu Evaluasi', 'Penanggung Jawab'],
                        rows: [
                            ['1', 'Persentase Unit Klaster Teraudit Sesuai Jadwal (5 Area)', '100%', 'Daftar Hadir & Daftar Tilik Audit 5 Area', 'Hari ke-5 (Closing)', 'Ketua Tim Audit Internal'],
                            ['2', 'Tingkat Kehadiran Auditor dan Auditee pada Opening & Closing Meeting', '>= 90%', 'Daftar Hadir Opening & Closing Meeting', 'Hari ke-1 & ke-5', 'Sekretaris Tim Audit'],
                            ['3', 'Kelengkapan Pengisian Instrumen Daftar Tilik & Formulir LKS', '100%', 'Berkas Daftar Tilik & Formulir LKS Terverifikasi', 'H+3 Pasca Audit', 'Ketua Tim Audit Internal'],
                            ['4', 'Persentase Temuan Ketidaksesuaian yang Memiliki RTL Disepakati', '100%', 'Berita Acara & Matriks RTL Bertandatangan', 'Hari ke-5 (Closing)', 'Ketua Tim Audit & Auditee'],
                            ['5', 'Ketepatan Waktu Penyerahan Laporan Hasil Audit kepada Kapus', '<= 7 Hari Kerja', 'Tanda Terima Laporan Hasil Audit Internal', 'H+7 Pasca Audit', 'Ketua Tim Mutu'],
                            ['6', 'Penyelesaian Verifikasi Tindak Lanjut Temuan Audit oleh Auditee', '>= 90%', 'Lembar Verifikasi TL Pasca 30 Hari', 'H+30 Pasca Audit', 'Tim Auditor Internal']
                        ]
                    }
                ],
                outro: ''
            }
        ]
    };
}

function buildPresetKAKIlpKelasBumil() {
    var yr = getDefaultYear();
    return {
        judul: 'PELAKSANAAN KELAS IBU HAMIL TERPADU DESA JAMBESARI TAHUN ' + yr,
        subjudul: 'Turunan KAP Klaster 2 (Pelayanan Kesehatan Ibu, Anak dan Remaja — ILP)',
        klaster: 'Klaster 2 (Ibu, Anak dan Remaja)',
        sumberDana: 'BOK UPTD Puskesmas Jambesari',
        penyusun: 'Tim Pelaksana Kelas Ibu Hamil Klaster 2',
        jabatanPenyusun: 'Penanggung Jawab Klaster 2',
        ringkasan: {
            why: 'Berdasarkan PWS KIA Desa Jambesari triwulan berjalan, masih ditemukan ibu hamil yang belum memahami tanda bahaya kehamilan, persiapan persalinan P4K, serta kecukupan gizi untuk mencegah anemia, KEK, dan BBLR/stunting.',
            whatOutput: 'Terlaksananya 1 angkatan Kelas Ibu Hamil (4 kali pertemuan berurutan) dengan output: >= 90% kehadiran peserta, >= 85% peserta mengalami peningkatan skor pengetahuan (post-test >= 80), 100% terpasang stiker P4K, dan 1 laporan lengkap UDNF.',
            who: 'Pelaksana: 3 petugas Puskesmas (Bidan Koordinator/Bidan Desa, Nutrisionis, Promkes); Pendamping: 2 Kader Posyandu Desa Jambesari; Koordinasi: Pemerintah Desa & TP PKK Desa Jambesari.',
            whom: '15 orang ibu hamil (usia kehamilan 4–36 minggu) di wilayah Desa Jambesari beserta 2 kader Posyandu dan 3 petugas fasilitator (total 20 orang per pertemuan).',
            when: 'Setiap hari Kamis minggu ke-1 s.d. ke-4 Bulan Juni ' + yr + ' (4 kali pertemuan tatap muka, pukul 08.30 – 11.30 WIB).',
            where: 'Balai Desa Jambesari, Kecamatan Jambesari Darussholah, Kabupaten Bondowoso.',
            how: 'Tatap muka kelompok interaktif menggunakan Lembar Balik Kelas Ibu Hamil Kemenkes, Buku KIA, demonstrasi menu gizi seimbang, praktik senam ibu hamil aman, pengisian P4K, serta evaluasi pre-test dan post-test.',
            budget: 'Total Rp 2.150.000 (Dua Juta Seratus Lima Puluh Ribu Rupiah) bersumber dari dana BOK UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '.'
        },
        sections: [
            {
                judul: 'PENDAHULUAN',
                intro: 'Kelas Ibu Hamil merupakan sarana belajar bersama tentang kesehatan bagi ibu hamil dalam bentuk tatap muka berkelompok yang bertujuan meningkatkan pengetahuan dan keterampilan ibu beserta suami/keluarga mengenai kehamilan, persalinan aman, perawatan nifas, perawatan bayi baru lahir, serta pencegahan stunting sejak 1.000 Hari Pertama Kehidupan (HPK). Kerangka Acuan Kegiatan (KAK) ini merupakan penjabaran operasional dari KAP Klaster 2 (Ibu, Anak dan Remaja) Tahun ' + yr + ' untuk pelaksanaan Kelas Ibu Hamil di Desa Jambesari.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'LATAR BELAKANG',
                intro: 'Berdasarkan data PWS KIA Desa Jambesari triwulan berjalan, tercatat masih terdapat ibu hamil trimester I–III yang belum menyelesaikan kunjungan antenatal terpadu K6, 4 orang ibu hamil mengalami anemia ringan/KEK, serta masih ada ibu hamil yang belum melengkapi perencanaan persalinan (stiker P4K dan calon pendonor darah).\n\nEdukasi konvensional satu arah di ruang periksa sering kali terbatas waktunya sehingga diperlukan forum Kelas Ibu Hamil terstruktur selama 4 kali pertemuan untuk membangun pemahaman menyeluruh dan keterlibatan aktif keluarga.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'TUJUAN UMUM DAN TUJUAN KHUSUS',
                intro: '',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: [
                    { judul: 'Tujuan Umum', isi: 'Meningkatkan pengetahuan, sikap, dan perilaku ibu hamil beserta keluarga di Desa Jambesari dalam menjaga kehamilan sehat, gizi optimal, dan persalinan aman di fasilitas pelayanan kesehatan.', orientation: 'inherit', tables: [] },
                    { judul: 'Tujuan Khusus', isi: '1. Mencapai tingkat kehadiran peserta ibu hamil minimal >= 90% pada seluruh rangkaian 4 pertemuan.\n2. Meningkatkan skor pengetahuan peserta tentang tanda bahaya kehamilan, gizi seimbang, P4K, dan perawatan BBL (minimal >= 85% peserta memperoleh skor post-test >= 80).\n3. Memastikan 100% peserta memiliki stiker P4K terisi lengkap dan rencana persalinan di fasilitas pelayanan kesehatan.\n4. Melaksanakan skrining tekanan darah, LiLA, dan praktik senam ibu hamil terpandu secara aman pada setiap pertemuan.', orientation: 'inherit', tables: [] }
                ]
            },
            {
                judul: 'KEGIATAN POKOK DAN RINCIAN KEGIATAN',
                intro: 'Kegiatan pokok adalah Pelaksanaan 1 Angkatan Kelas Ibu Hamil Terpadu Desa Jambesari yang terdiri atas 4 kali pertemuan terstruktur:\n1. Pertemuan I: Pemeriksaan Buku KIA/TD/LiLA, pre-test pengetahuan, materi perubahan tubuh & keluhan kehamilan, tanda bahaya kehamilan, serta gizi seimbang & TTD.\n2. Pertemuan II: Materi persiapan persalinan aman di fasyankes, pengisian stiker P4K & kesiapan donor darah, tanda awal persalinan, serta demonstrasi menu isi piringku ibu hamil.\n3. Pertemuan III: Materi perawatan masa nifas, Inisiasi Menyusu Dini (IMD), ASI eksklusif, KB pasca-persalinan, dan perawatan bayi baru lahir (tanda bahaya neonatus).\n4. Pertemuan IV: Materi pencegahan penyakit menular (triple eliminasi), mitos kehamilan, praktik senam ibu hamil terpandu, evaluasi post-test, serta kesepakatan jadwal ANC lanjutan.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'CARA MELAKSANAKAN KEGIATAN',
                intro: '1. Tahap Persiapan (Plan): Bidan Desa bersama Kader Posyandu mendata dan mengundang 15 ibu hamil sasaran, menyiapkan Balai Desa, lembar balik Kelas Ibu Hamil Kemenkes, matras senam, alat ukur TD/LiLA, bahan demo gizi, serta lembar pre-test/post-test.\n2. Tahap Pelaksanaan (Do): Setiap sesi diawali registrasi dan pemeriksaan kesehatan singkat, penyampaian materi interaktif dua arah, diskusi studi kasus dari Buku KIA, demonstrasi gizi/senam hamil, serta pendampingan pengisian P4K.\n3. Tahap Evaluasi (Check/Study): Membandingkan nilai pre-test (Pertemuan I) dengan post-test (Pertemuan IV) serta merekap kehadiran peserta.\n4. Tahap Tindak Lanjut (Act): Ibu hamil yang terdeteksi risiko tinggi (anemia/KEK/hipertensi) atau berhalangan hadir langsung dijadwalkan kunjungan rumah dan konsultasi dokter di Puskesmas.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'SASARAN',
                intro: '1. Sasaran Utama: 15 orang ibu hamil (usia kehamilan 4–36 minggu) yang berdomisili di Desa Jambesari.\n2. Pendamping & Fasilitator: 2 orang Kader Posyandu Desa Jambesari serta 3 orang petugas Puskesmas (Bidan, Nutrisionis, dan Petugas Promkes) sehingga total peserta 20 orang per sesi.\n3. Target Output: 4 sesi pertemuan terlaksana penuh, 15 lembar pre/post-test teranalisis, 15 stiker P4K terisi lengkap, dan 100% bumil Risti teridentifikasi tertindaklanjuti.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'JADWAL PELAKSANAAN KEGIATAN',
                intro: 'Kegiatan Kelas Ibu Hamil dilaksanakan sebanyak 4 kali pertemuan bertempat di Balai Desa Jambesari sesuai rincian jadwal operasional berikut:',
                orientation: 'landscape',
                role: 'jadwal',
                tables: [],
                subs: []
            },
            {
                judul: 'PEMBIAYAAN / RENCANA ANGGARAN BIAYA (RAB)',
                intro: 'Seluruh biaya pelaksanaan kegiatan Kelas Ibu Hamil Desa Jambesari dibebankan pada dana BOK UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + ' dengan rincian sebagai berikut:',
                orientation: 'portrait',
                role: 'rab',
                tables: [],
                subs: []
            },
            {
                judul: 'EVALUASI PELAKSANAAN KEGIATAN DAN PELAPORAN',
                intro: 'Evaluasi kehadiran peserta, keaktifan diskusi, dan peningkatan pengetahuan (pre-test vs post-test) dilakukan oleh Bidan Koordinator bersama PJ Klaster 2 segera setelah Pertemuan IV selesai. Kendala kehadiran sasaran langsung ditindaklanjuti bersama Kader Posyandu.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            },
            {
                judul: 'PENCATATAN, PELAPORAN, DAN EVALUASI KEGIATAN',
                intro: '1. Seluruh hasil kegiatan dicatat pada Buku KIA masing-masing peserta, Kohort Ibu, serta diarsipkan dalam berkas laporan kegiatan lengkap (Undangan, Daftar Hadir, Notulensi, Foto Geotagging, Rekap Pre/Post-Test, dan SPJ BOK).\n2. Laporan pelaksanaan diserahkan kepada Kepala UPTD Puskesmas Jambesari paling lambat 3 hari kerja setelah rangkaian kegiatan berakhir dan dipaparkan pada Lokmin Bulanan.',
                orientation: 'portrait',
                role: 'normal',
                tables: [],
                subs: []
            }
        ],
        jadwalModule: {
            enabled: true,
            mode: 'detail',
            orientation: 'landscape',
            judul: 'Tabel 1. Jadwal Operasional Pelaksanaan Kelas Ibu Hamil Desa Jambesari (4 Pertemuan)',
            rows: [
                { kegiatan: 'Pertemuan I: Pre-Test, Perubahan Kehamilan, Tanda Bahaya & Gizi Bumil', sasaran: '15 Bumil + 2 Kader + 3 Ptg', pelaksana: 'Bidan Desa & Nutrisionis', lokasi: 'Balai Desa Jambesari', frekuensi: '1 Kali', tanggalWaktu: 'Kamis, 4 Juni ' + yr + '\n08.30 – 11.30 WIB', months: [false,false,false,false,false,true,false,false,false,false,false,false], output: 'Rekap Pre-Test, Hasil TD/LiLA & UDNF' },
                { kegiatan: 'Pertemuan II: Persiapan Persalinan Aman, P4K & Demo Menu Gizi Seimbang', sasaran: '15 Bumil + 2 Kader + 3 Ptg', pelaksana: 'Bidan & Nutrisionis', lokasi: 'Balai Desa Jambesari', frekuensi: '1 Kali', tanggalWaktu: 'Kamis, 11 Juni ' + yr + '\n08.30 – 11.30 WIB', months: [false,false,false,false,false,true,false,false,false,false,false,false], output: '15 Stiker P4K Terisi & Demo Menu' },
                { kegiatan: 'Pertemuan III: Perawatan Nifas, IMD/ASI Eksklusif, KB & Perawatan BBL', sasaran: '15 Bumil + 2 Kader + 3 Ptg', pelaksana: 'Bidan Koordinator & Promkes', lokasi: 'Balai Desa Jambesari', frekuensi: '1 Kali', tanggalWaktu: 'Kamis, 18 Juni ' + yr + '\n08.30 – 11.30 WIB', months: [false,false,false,false,false,true,false,false,false,false,false,false], output: 'Daftar Hadir, Buku KIA & Notulensi' },
                { kegiatan: 'Pertemuan IV: Pencegahan Penyakit Menular, Senam Hamil & Post-Test', sasaran: '15 Bumil + 2 Kader + 3 Ptg', pelaksana: 'Bidan, Nutrisionis, Promkes', lokasi: 'Balai Desa Jambesari', frekuensi: '1 Kali', tanggalWaktu: 'Kamis, 25 Juni ' + yr + '\n08.30 – 11.30 WIB', months: [false,false,false,false,false,true,false,false,false,false,false,false], output: 'Rekap Post-Test & Laporan Akhir' }
            ]
        },
        rabModule: {
            enabled: true,
            orientation: 'portrait',
            judul: 'Tabel 2. Rencana Anggaran Biaya (RAB) Kegiatan Kelas Ibu Hamil Desa Jambesari',
            catatan: 'Dibebankan pada DPA Dana BOK UPTD Puskesmas Jambesari Tahun Anggaran ' + yr + '.',
            rows: [
                { uraian: 'Konsumsi Snack Peserta Ibu Hamil, Kader & Petugas (4 Pertemuan)', volume: 20, satuan: 'Org', frekuensi: 4, satuanFrek: 'Kali', hargaSatuan: 15000, sumberDana: 'BOK' },
                { uraian: 'Transport Petugas Fasilitator (Bidan, Nutrisionis, Promkes)', volume: 3, satuan: 'Org', frekuensi: 4, satuanFrek: 'Kali', hargaSatuan: 50000, sumberDana: 'BOK' },
                { uraian: 'Penggandaan Materi Edukasi, Lembar Pre/Post-Test & Stiker P4K', volume: 15, satuan: 'Paket', frekuensi: 1, satuanFrek: 'Kegiatan', hargaSatuan: 10000, sumberDana: 'BOK' },
                { uraian: 'Bahan Demonstrasi Menu Gizi Seimbang Ibu Hamil (4 Sesi)', volume: 1, satuan: 'Paket', frekuensi: 4, satuanFrek: 'Kali', hargaSatuan: 50000, sumberDana: 'BOK' }
            ]
        },
        lampirans: [
            {
                judul: 'INDIKATOR KEBERHASILAN DAN INSTRUMEN MONITORING EVALUASI KEGIATAN KELAS IBU HAMIL',
                intro: 'Lampiran ini menetapkan target indikator keberhasilan spesifik kegiatan Kelas Ibu Hamil Desa Jambesari Tahun ' + yr + ' serta instrumen evaluasinya.',
                orientation: 'landscape',
                tables: [
                    {
                        judul: 'Tabel Lampiran 1. Matriks Indikator Target Kegiatan Kelas Ibu Hamil dan Instrumen Monev',
                        cols: ['No', 'Indikator Keberhasilan Kegiatan', 'Target', 'Instrumen / Bukti Verifikasi', 'Waktu Evaluasi', 'Penanggung Jawab'],
                        rows: [
                            ['1', 'Tingkat Kehadiran Peserta Ibu Hamil (dari 15 Sasaran)', '>= 90%', 'Daftar Hadir Peserta Pertemuan I–IV', 'Setiap Pertemuan', 'Bidan Desa Jambesari'],
                            ['2', 'Persentase Peserta Mengalami Peningkatan Pengetahuan (Post-Test >= 80)', '>= 85%', 'Lembar Jawaban & Rekap Nilai Pre/Post-Test', 'Pertemuan IV', 'Petugas Promkes & Bidan'],
                            ['3', 'Kepemilikan Stiker P4K & Rencana Persalinan di Fasyankes', '100%', 'Lembar Amanat Persalinan di Buku KIA', 'Pertemuan II & IV', 'Bidan Desa Jambesari'],
                            ['4', 'Persentase Peserta Mengikuti Pemeriksaan TD, LiLA & Senam Hamil Aman', '100%', 'Register Pemeriksaan & Daftar Tilik Senam', 'Setiap Pertemuan', 'Bidan & Nutrisionis'],
                            ['5', 'Tindak Lanjut Bumil Terdeteksi Risiko Tinggi (Anemia/KEK/Hipertensi)', '100%', 'Catatan Rujukan Internal / Kunjungan Rumah', 'H+3 Pasca Sesi', 'PJ Klaster 2'],
                            ['6', 'Ketepatan Waktu Penyerahan Laporan Kegiatan Lengkap (UDNF & SPJ)', '<= 3 Hari Kerja', 'Tanda Terima Laporan kepada Kepala Puskesmas', 'H+3 Pertemuan IV', 'Bidan Desa Jambesari']
                        ]
                    }
                ],
                outro: ''
            }
        ]
    };
}

function createInitialState(mode) {
    var isKAK = (mode === 'kak');
    var preset = isKAK ? buildPresetKAKAuditInternal() : buildPresetKAPMutu();
    var yr = getDefaultYear();
    return {
        docKind: isKAK ? 'KERANGKA ACUAN KEGIATAN (KAK)' : 'KERANGKA ACUAN PROGRAM (KAP)',
        shortKind: isKAK ? 'KAK' : 'KAP',
        judul: preset.judul,
        subjudul: preset.subjudul,
        kodeDepan: '400.7',
        noUrut: isKAK ? '012' : '001',
        kodeUnit: '430.9.3.15',
        tahun: yr,
        nomorLengkap: '',
        isManualNomor: false,
        tahunAnggaran: yr,
        tanggal: getTodayISO(),
        klaster: preset.klaster,
        sumberDana: preset.sumberDana,
        penyusun: preset.penyusun,
        jabatanPenyusun: preset.jabatanPenyusun,
        namaPenyusun: 'Anwar Hidayat, Amd.Kep',
        nipPenyusun: '1981230 200312 1 002',
        headingStyle: 'huruf',
        // Default: SEMUA opsi tampilan tercentang KECUALI Pindah Halaman Antar Bagian (babNewPage)
        showCover: true,
        showKop: true,
        showPengesahan: true,
        showDaftarIsi: true,
        showRingkasan: true,
        showTtdAkhir: true,
        babNewPage: false,
        showFooter: true,
        ringkasan: preset.ringkasan,
        sections: preset.sections,
        jadwalModule: preset.jadwalModule,
        rabModule: preset.rabModule,
        lampirans: preset.lampirans
    };
}

var kapState = createInitialState('kap');
var kakState = createInitialState('kak');

function getActiveKA() {
    return currentDocMode === 'kak' ? kakState : kapState;
}

// ==========================================================================
// INISIALISASI HALAMAN
// ==========================================================================

window.addEventListener('DOMContentLoaded', function () {
    kapState.nomorLengkap = assembleNomor(kapState.kodeDepan, kapState.noUrut, kapState.kodeUnit, kapState.tahun);
    kakState.nomorLengkap = assembleNomor(kakState.kodeDepan, kakState.noUrut, kakState.kodeUnit, kakState.tahun);

    applyPaperSizeStyles(currentPaperSize);
    applyFontStyles();
    applyLineSpacingStyles(currentLineSpacing);
    loadKAFormFromState();
    updatePreview();

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            updatePreview();
        });
    }
});

// ==========================================================================
// SWITCHER MODE (KAP/KAK), KERTAS (A4/F4), FONT, SPASI, & LOGO
// ==========================================================================

function setDocMode(mode) {
    if (mode !== 'kap' && mode !== 'kak') return;
    currentDocMode = mode;

    var btns = document.querySelectorAll('.doc-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', btns[i].getAttribute('data-doc') === mode);
    }

    loadKAFormFromState();
    updatePreview();
}

function setPaperSize(sizeKey) {
    if (!PAPER_SIZES[sizeKey]) return;
    currentPaperSize = sizeKey;
    applyPaperSizeStyles(sizeKey);

    var buttons = document.querySelectorAll('.paper-btn');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle('active', buttons[i].getAttribute('data-size') === sizeKey);
    }
    updatePreview();
}

function applyPaperSizeStyles(sizeKey) {
    var cfg = PAPER_SIZES[sizeKey] || PAPER_SIZES.a4;
    document.documentElement.style.setProperty('--page-w', cfg.w);
    document.documentElement.style.setProperty('--page-h', cfg.h);

    var printStyleEl = document.getElementById('dynamicPagePrintStyle');
    if (printStyleEl) {
        printStyleEl.textContent =
            '@page { size: ' + cfg.w + ' ' + cfg.h + '; margin: 0; }\n' +
            '@page portrait-page { size: ' + cfg.w + ' ' + cfg.h + '; margin: 0; }\n' +
            '@page landscape-page { size: ' + cfg.h + ' ' + cfg.w + '; margin: 0; }';
    }
}

function setFontFamily(famKey) {
    if (!FONT_FAMILIES[famKey]) return;
    currentFontFamily = famKey;
    applyFontStyles();
    updatePreview();
}

function setFontSize(ptVal) {
    if (ptVal !== 10 && ptVal !== 11 && ptVal !== 12) return;
    currentFontSize = ptVal;
    applyFontStyles();
    updatePreview();
}

function applyFontStyles() {
    var fam = FONT_FAMILIES[currentFontFamily] || FONT_FAMILIES.arial;
    document.documentElement.style.setProperty('--doc-font-family', fam.css);
    document.documentElement.style.setProperty('--doc-font-size', currentFontSize + 'pt');

    var sel = document.getElementById('selFontFamily');
    if (sel) sel.value = currentFontFamily;

    var fBtns = document.querySelectorAll('.font-btn:not(.spacing-btn)');
    for (var i = 0; i < fBtns.length; i++) {
        fBtns[i].classList.toggle('active', parseInt(fBtns[i].getAttribute('data-font'), 10) === currentFontSize);
    }
}

function setLineSpacing(val) {
    if (!LINE_SPACINGS[val]) return;
    currentLineSpacing = val;
    applyLineSpacingStyles(val);
    updatePreview();
}

function applyLineSpacingStyles(val) {
    var sp = LINE_SPACINGS[val] || LINE_SPACINGS['1.15'];
    document.documentElement.style.setProperty('--doc-line-height', sp.css);

    var sBtns = document.querySelectorAll('.spacing-btn');
    for (var i = 0; i < sBtns.length; i++) {
        sBtns[i].classList.toggle('active', sBtns[i].getAttribute('data-spacing') === val);
    }
}

function handleLogoUpload(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
        customLogoDataUrl = e.target.result;
        updatePreview();
    };
    reader.readAsDataURL(file);
}

function printDocument() {
    updatePreview();
    requestAnimationFrame(function () {
        window.print();
    });
}

// ==========================================================================
// SINKRONISASI FORM SIDEBAR & PRESET LENGKAP
// ==========================================================================

function loadKAFormFromState() {
    var ka = getActiveKA();
    var isKAK = (currentDocMode === 'kak');

    // Pastikan orientasi bagian slot jadwal & RAB selalu sinkron dengan modulnya
    syncSlotSectionOrientationsFromModules(ka);

    document.getElementById('panelKAHeader').innerHTML = isKAK
        ? '<i class="fa-solid fa-list-check"></i> Konten Kerangka Acuan Kegiatan (KAK)'
        : '<i class="fa-solid fa-layer-group"></i> Konten Kerangka Acuan Program (KAP)';

    document.getElementById('lblKAJudul').textContent = isKAK
        ? 'Judul Kerangka Acuan Kegiatan (KAK)'
        : 'Judul Kerangka Acuan Program (KAP)';

    document.getElementById('lblKASubjudul').textContent = isKAK
        ? 'Program Induk (KAP) / Klaster ILP'
        : 'Klaster ILP / Unit Kerja / Ruang Lingkup Program';

    document.getElementById('lblKANomor').textContent = 'Pengaturan Nomor ' + ka.shortKind + ' (Default: 400.7/{no}/430.9.3.15/' + getDefaultYear() + ')';

    // Tombol preset sesuai label yang diminta
    var presetHtml = '';
    if (!isKAK) {
        presetHtml =
            '<button type="button" class="btn btn-sm btn-outline" style="width:auto;" onclick="applyKAPreset(\'kap-mutu\')"><i class="fa-solid fa-shield-halved"></i> Preset KAP Mutu (PMKP)</button>' +
            '<button type="button" class="btn btn-sm btn-outline" style="width:auto;" onclick="applyKAPreset(\'kap-ilp-k2\')"><i class="fa-solid fa-heart-pulse"></i> Preset KAP Klaster ILP (Ibu, Anak &amp; Remaja)</button>';
    } else {
        presetHtml =
            '<button type="button" class="btn btn-sm btn-outline" style="width:auto;" onclick="applyKAPreset(\'kak-audit\')"><i class="fa-solid fa-magnifying-glass-chart"></i> Preset Kegiatan Mutu (Audit Internal)</button>' +
            '<button type="button" class="btn btn-sm btn-outline" style="width:auto;" onclick="applyKAPreset(\'kak-ilp-kih\')"><i class="fa-solid fa-person-pregnant"></i> Preset Kegiatan ILP (Kelas Ibu Hamil)</button>';
    }
    document.getElementById('kaPresetBar').innerHTML = presetHtml;

    document.getElementById('kaJudul').value = ka.judul || '';
    document.getElementById('kaSubjudul').value = ka.subjudul || '';
    document.getElementById('kaKodeDepan').value = ka.kodeDepan || '';
    document.getElementById('kaNoUrut').value = ka.noUrut || '';
    document.getElementById('kaKodeUnit').value = ka.kodeUnit || '';
    document.getElementById('kaTahun').value = ka.tahun || '';
    document.getElementById('kaNomorLengkap').value = ka.nomorLengkap || assembleNomor(ka.kodeDepan, ka.noUrut, ka.kodeUnit, ka.tahun);
    document.getElementById('kaTahunAnggaran').value = ka.tahunAnggaran || getDefaultYear();
    document.getElementById('kaTanggal').value = ka.tanggal || getTodayISO();
    document.getElementById('kaKlaster').value = ka.klaster || '';
    document.getElementById('kaSumberDana').value = ka.sumberDana || '';
    document.getElementById('kaPenyusun').value = ka.penyusun || '';
    document.getElementById('kaJabatanPenyusun').value = ka.jabatanPenyusun || '';
    document.getElementById('kaNamaPenyusun').value = ka.namaPenyusun || '';
    document.getElementById('kaNipPenyusun').value = ka.nipPenyusun || '';

    document.getElementById('kaHeadingStyle').value = ka.headingStyle || 'huruf';
    document.getElementById('kaShowCover').checked = !!ka.showCover;
    document.getElementById('kaShowKop').checked = !!ka.showKop;
    document.getElementById('kaShowPengesahan').checked = !!ka.showPengesahan;
    document.getElementById('kaShowDaftarIsi').checked = !!ka.showDaftarIsi;
    document.getElementById('kaShowRingkasan').checked = !!ka.showRingkasan;
    document.getElementById('kaShowTtdAkhir').checked = !!ka.showTtdAkhir;
    document.getElementById('kaBabNewPage').checked = !!ka.babNewPage;
    document.getElementById('kaShowFooter').checked = !!ka.showFooter;

    var rk = ka.ringkasan || {};
    document.getElementById('kaSumWhy').value = rk.why || '';
    document.getElementById('kaSumWhatOutput').value = rk.whatOutput || '';
    document.getElementById('kaSumWho').value = rk.who || '';
    document.getElementById('kaSumWhom').value = rk.whom || '';
    document.getElementById('kaSumWhen').value = rk.when || '';
    document.getElementById('kaSumWhere').value = rk.where || '';
    document.getElementById('kaSumHow').value = rk.how || '';
    document.getElementById('kaSumBudget').value = rk.budget || '';

    document.getElementById('kaUseJadwalModule').checked = !!ka.jadwalModule.enabled;
    document.getElementById('kaJadwalMode').value = ka.jadwalModule.mode || 'gantt12';
    document.getElementById('kaJadwalOrient').value = normalizeOrientation(ka.jadwalModule.orientation, false);
    document.getElementById('kaJadwalJudul').value = ka.jadwalModule.judul || '';

    document.getElementById('kaUseRabModule').checked = !!ka.rabModule.enabled;
    document.getElementById('kaRabOrient').value = normalizeOrientation(ka.rabModule.orientation, false);
    document.getElementById('kaRabJudul').value = ka.rabModule.judul || '';
    document.getElementById('kaRabCatatan').value = ka.rabModule.catatan || '';

    toggleKAExtraSections();
    renderKASectionsBuilder();
    renderJadwalRowsBuilder();
    renderRabRowsBuilder();
    renderKALampiransBuilder();
    updateRabGrandTotalDisplay();
}

function syncSlotSectionOrientationsFromModules(ka) {
    var secs = ka.sections || [];
    for (var i = 0; i < secs.length; i++) {
        if (secs[i].role === 'jadwal' && ka.jadwalModule && ka.jadwalModule.enabled) {
            secs[i].orientation = normalizeOrientation(ka.jadwalModule.orientation, false);
        } else if (secs[i].role === 'rab' && ka.rabModule && ka.rabModule.enabled) {
            secs[i].orientation = normalizeOrientation(ka.rabModule.orientation, false);
        }
    }
}

function toggleKAExtraSections() {
    var ka = getActiveKA();
    document.getElementById('kaRingkasanWrap').style.display = ka.showRingkasan ? 'block' : 'none';
    document.getElementById('kaJadwalModuleWrap').style.display = ka.jadwalModule.enabled ? 'block' : 'none';
    document.getElementById('kaRabModuleWrap').style.display = ka.rabModule.enabled ? 'block' : 'none';
}

function syncNomorKAFromParts() {
    var ka = getActiveKA();
    ka.kodeDepan = document.getElementById('kaKodeDepan').value;
    ka.noUrut = document.getElementById('kaNoUrut').value;
    ka.kodeUnit = document.getElementById('kaKodeUnit').value;
    ka.tahun = document.getElementById('kaTahun').value;
    ka.isManualNomor = false;
    ka.nomorLengkap = assembleNomor(ka.kodeDepan, ka.noUrut, ka.kodeUnit, ka.tahun);
    document.getElementById('kaNomorLengkap').value = ka.nomorLengkap;
    updatePreview();
}

function onManualNomorKAInput() {
    var ka = getActiveKA();
    ka.isManualNomor = true;
    ka.nomorLengkap = document.getElementById('kaNomorLengkap').value;
    updatePreview();
}

function resetNomorKAAuto() {
    var ka = getActiveKA();
    if (!(ka.tahun || '').trim()) ka.tahun = getDefaultYear();
    document.getElementById('kaTahun').value = ka.tahun;
    syncNomorKAFromParts();
}

function applyKAPreset(presetName) {
    if (!confirm('Muat preset lengkap ini? Judul, Ringkasan Eksekutif, seluruh Bagian/Isi, Jadwal, RAB, dan Lampiran akan diganti sesuai preset.')) return;
    var ka = getActiveKA();
    var data = null;

    if (presetName === 'kap-mutu') data = buildPresetKAPMutu();
    else if (presetName === 'kap-ilp-k2') data = buildPresetKAPIlpKlaster2();
    else if (presetName === 'kak-audit') data = buildPresetKAKAuditInternal();
    else if (presetName === 'kak-ilp-kih') data = buildPresetKAKIlpKelasBumil();
    if (!data) return;

    ka.judul = data.judul;
    ka.subjudul = data.subjudul;
    ka.klaster = data.klaster;
    ka.sumberDana = data.sumberDana;
    ka.penyusun = data.penyusun;
    ka.jabatanPenyusun = data.jabatanPenyusun;
    ka.ringkasan = data.ringkasan;
    ka.sections = data.sections;
    ka.jadwalModule = data.jadwalModule;
    ka.rabModule = data.rabModule;
    ka.lampirans = data.lampirans;

    loadKAFormFromState();
    updatePreview();
}

// ==========================================================================
// HELPER UNIVERSAL BUILDER TABEL DINAMIS (BAGIAN, SUB-BAGIAN, & LAMPIRAN)
// ==========================================================================

function resolveTableArray(scope, a, b) {
    var ka = getActiveKA();
    if (scope === 'kasect') {
        var sec = ka.sections[a];
        if (!sec) return null;
        if (!sec.tables) sec.tables = [];
        return sec.tables;
    }
    if (scope === 'kasub') {
        var sec2 = ka.sections[a];
        if (!sec2 || !sec2.subs || !sec2.subs[b]) return null;
        if (!sec2.subs[b].tables) sec2.subs[b].tables = [];
        return sec2.subs[b].tables;
    }
    if (scope === 'kalamp') {
        var lp = ka.lampirans[a];
        if (!lp) return null;
        if (!lp.tables) lp.tables = [];
        return lp.tables;
    }
    return null;
}

function rerenderScopeBuilder(scope) {
    if (scope === 'kasect' || scope === 'kasub') renderKASectionsBuilder();
    else if (scope === 'kalamp') renderKALampiransBuilder();
}

function addDynamicTable(scope, a, b) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr) return;
    var defaultCols = ['No', 'Uraian', 'Target / Output', 'Keterangan'];
    var emptyRow = defaultCols.map(function (_, idx) { return idx === 0 ? '1' : ''; });
    arr.push({ judul: '', cols: defaultCols, rows: [emptyRow] });
    rerenderScopeBuilder(scope);
    updatePreview();
}

function removeDynamicTable(scope, a, b, tIdx) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr) return;
    arr.splice(tIdx, 1);
    rerenderScopeBuilder(scope);
    updatePreview();
}

function updateDynamicTableTitle(scope, a, b, tIdx, val) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr || !arr[tIdx]) return;
    arr[tIdx].judul = val;
    updatePreview();
}

function addDynamicTableCol(scope, a, b, tIdx) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr || !arr[tIdx]) return;
    var tbl = arr[tIdx];
    tbl.cols.push('Kolom ' + (tbl.cols.length + 1));
    for (var r = 0; r < tbl.rows.length; r++) tbl.rows[r].push('');
    rerenderScopeBuilder(scope);
    updatePreview();
}

function removeDynamicTableCol(scope, a, b, tIdx, cIdx) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr || !arr[tIdx]) return;
    var tbl = arr[tIdx];
    if (tbl.cols.length <= 1) {
        alert('Minimal harus ada 1 kolom dalam tabel.');
        return;
    }
    tbl.cols.splice(cIdx, 1);
    for (var r = 0; r < tbl.rows.length; r++) tbl.rows[r].splice(cIdx, 1);
    rerenderScopeBuilder(scope);
    updatePreview();
}

function updateDynamicTableColName(scope, a, b, tIdx, cIdx, val) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr || !arr[tIdx]) return;
    arr[tIdx].cols[cIdx] = val;
    updatePreview();
}

function addDynamicTableRow(scope, a, b, tIdx) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr || !arr[tIdx]) return;
    var tbl = arr[tIdx];
    var newRow = tbl.cols.map(function (_, idx) { return idx === 0 ? String(tbl.rows.length + 1) : ''; });
    tbl.rows.push(newRow);
    rerenderScopeBuilder(scope);
    updatePreview();
}

function removeDynamicTableRow(scope, a, b, tIdx, rIdx) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr || !arr[tIdx]) return;
    arr[tIdx].rows.splice(rIdx, 1);
    rerenderScopeBuilder(scope);
    updatePreview();
}

function updateDynamicTableCell(scope, a, b, tIdx, rIdx, cIdx, val) {
    var arr = resolveTableArray(scope, a, b);
    if (!arr || !arr[tIdx] || !arr[tIdx].rows[rIdx]) return;
    arr[tIdx].rows[rIdx][cIdx] = val;
    updatePreview();
}

function renderDynamicTablesHtml(scope, a, b, tables) {
    if (!tables || tables.length === 0) return '';
    var html = '';
    for (var t = 0; t < tables.length; t++) {
        var tbl = tables[t];
        var cols = tbl.cols || [];
        var rows = tbl.rows || [];
        html += '<div class="tbl-builder-card">';
        html += '<div class="builder-item-header" style="margin-bottom:5px;">';
        html += '<span style="color:#0369a1;"><i class="fa-solid fa-table"></i> Tabel #' + (t + 1) + ' (' + cols.length + ' Kolom &times; ' + rows.length + ' Baris)</span>';
        html += '<div class="builder-actions">';
        html += '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addDynamicTableCol(\'' + scope + '\',' + a + ',' + b + ',' + t + ')" title="Tambah Kolom"><i class="fa-solid fa-plus"></i> Kolom</button>';
        html += '<button type="button" class="btn btn-xs btn-primary" style="width:auto;" onclick="addDynamicTableRow(\'' + scope + '\',' + a + ',' + b + ',' + t + ')" title="Tambah Baris"><i class="fa-solid fa-plus"></i> Baris</button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeDynamicTable(\'' + scope + '\',' + a + ',' + b + ',' + t + ')" title="Hapus Tabel"><i class="fa-solid fa-trash"></i></button>';
        html += '</div></div>';

        html += '<input type="text" value="' + escapeHtml(tbl.judul || '') + '" placeholder="Judul / Keterangan Tabel (Opsional)..." oninput="updateDynamicTableTitle(\'' + scope + '\',' + a + ',' + b + ',' + t + ',this.value)">';

        html += '<div class="tbl-builder-scroll"><table class="tbl-editor-grid"><thead><tr>';
        for (var c = 0; c < cols.length; c++) {
            html += '<th><div class="tbl-col-head-wrap">' +
                '<input type="text" value="' + escapeHtml(cols[c]) + '" placeholder="Kolom" oninput="updateDynamicTableColName(\'' + scope + '\',' + a + ',' + b + ',' + t + ',' + c + ',this.value)">' +
                '<button type="button" class="btn btn-xs btn-danger" title="Hapus Kolom" onclick="removeDynamicTableCol(\'' + scope + '\',' + a + ',' + b + ',' + t + ',' + c + ')"><i class="fa-solid fa-xmark"></i></button>' +
                '</div></th>';
        }
        html += '<th style="width:28px; text-align:center;">Aksi</th></tr></thead><tbody>';

        for (var r = 0; r < rows.length; r++) {
            html += '<tr>';
            for (var c2 = 0; c2 < cols.length; c2++) {
                var cellVal = (rows[r] && rows[r][c2] !== undefined) ? rows[r][c2] : '';
                html += '<td><textarea rows="2" style="padding:3px 5px; font-size:0.73rem; border:1px solid #cbd5e1; border-radius:4px; min-width:85px; resize:vertical;" oninput="updateDynamicTableCell(\'' + scope + '\',' + a + ',' + b + ',' + t + ',' + r + ',' + c2 + ',this.value)">' + escapeHtml(cellVal) + '</textarea></td>';
            }
            html += '<td style="text-align:center;"><button type="button" class="btn btn-xs btn-danger" title="Hapus Baris" onclick="removeDynamicTableRow(\'' + scope + '\',' + a + ',' + b + ',' + t + ',' + r + ')"><i class="fa-solid fa-trash"></i></button></td>';
            html += '</tr>';
        }
        html += '</tbody></table></div></div>';
    }
    return html;
}

// ==========================================================================
// BUILDER SISTEMATIKA BAGIAN & SUB-BAGIAN (SINKRON ORIENTASI DUA ARAH)
// ==========================================================================

function formatSectionPrefix(idx, style) {
    if (style === 'romawi') return getRoman(idx) + '.';
    if (style === 'bab') return 'BAB ' + getRoman(idx);
    return getUpperAlpha(idx) + '.';
}

function formatSubPrefix(subIdx, style) {
    if (style === 'huruf') return (subIdx + 1) + '.';
    return getUpperAlpha(subIdx) + '.';
}

function setKASectionOrientation(secIdx, val) {
    var ka = getActiveKA();
    var sec = ka.sections[secIdx];
    if (!sec) return;
    var orient = normalizeOrientation(val, false);
    sec.orientation = orient;

    // Sinkronkan dua arah agar orientasi Judul Bagian & Tabel Jadwal/RAB selalu menyatu
    if (sec.role === 'jadwal' && ka.jadwalModule) {
        ka.jadwalModule.orientation = orient;
        var jSel = document.getElementById('kaJadwalOrient');
        if (jSel) jSel.value = orient;
    } else if (sec.role === 'rab' && ka.rabModule) {
        ka.rabModule.orientation = orient;
        var rSel = document.getElementById('kaRabOrient');
        if (rSel) rSel.value = orient;
    }

    renderKASectionsBuilder();
    updatePreview();
}

function setKASectionRole(secIdx, val) {
    var ka = getActiveKA();
    if (!ka.sections[secIdx]) return;
    if (val === 'jadwal' || val === 'rab') {
        for (var i = 0; i < ka.sections.length; i++) {
            if (i !== secIdx && ka.sections[i].role === val) ka.sections[i].role = 'normal';
        }
    }
    ka.sections[secIdx].role = val;
    syncSlotSectionOrientationsFromModules(ka);
    renderKASectionsBuilder();
    updatePreview();
}

function setKASubOrientation(secIdx, subIdx, val) {
    var sec = getActiveKA().sections[secIdx];
    if (!sec || !sec.subs || !sec.subs[subIdx]) return;
    sec.subs[subIdx].orientation = normalizeOrientation(val, true);
    renderKASectionsBuilder();
    updatePreview();
}

function addKASection() {
    getActiveKA().sections.push({
        judul: 'BAGIAN BARU',
        intro: '',
        orientation: 'portrait',
        role: 'normal',
        tables: [],
        subs: []
    });
    renderKASectionsBuilder();
    updatePreview();
}

function removeKASection(idx) {
    if (!confirm('Hapus bagian ini beserta seluruh sub-bagiannya?')) return;
    getActiveKA().sections.splice(idx, 1);
    renderKASectionsBuilder();
    updatePreview();
}

function moveKASection(idx, delta) {
    var arr = getActiveKA().sections;
    var target = idx + delta;
    if (target < 0 || target >= arr.length) return;
    var tmp = arr[idx]; arr[idx] = arr[target]; arr[target] = tmp;
    renderKASectionsBuilder();
    updatePreview();
}

function addKASub(secIdx) {
    var sec = getActiveKA().sections[secIdx];
    if (!sec.subs) sec.subs = [];
    sec.subs.push({ judul: 'Sub-Bagian Baru', isi: '', orientation: 'inherit', tables: [] });
    renderKASectionsBuilder();
    updatePreview();
}

function removeKASub(secIdx, subIdx) {
    getActiveKA().sections[secIdx].subs.splice(subIdx, 1);
    renderKASectionsBuilder();
    updatePreview();
}

function renderKASectionsBuilder() {
    var el = document.getElementById('kaSectionsContainer');
    if (!el) return;
    var ka = getActiveKA();
    var sections = ka.sections || [];
    var hStyle = ka.headingStyle || 'huruf';
    var html = '';

    for (var i = 0; i < sections.length; i++) {
        var sec = sections[i];
        if (!sec.tables) sec.tables = [];
        if (!sec.subs) sec.subs = [];
        var secOrient = normalizeOrientation(sec.orientation, false);
        var role = sec.role || 'normal';
        var badgeHtml = '';
        if (role === 'jadwal') badgeHtml = ' <span class="section-auto-badge"><i class="fa-solid fa-calendar-days"></i> Slot Matriks Jadwal</span>';
        else if (role === 'rab') badgeHtml = ' <span class="section-auto-badge"><i class="fa-solid fa-coins"></i> Slot Tabel RAB</span>';

        html += '<div class="builder-item">';
        html += '<div class="builder-item-header">';
        html += '<span>' + escapeHtml(formatSectionPrefix(i, hStyle)) + badgeHtml + '</span>';
        html += '<div class="builder-actions">';
        html += '<select class="orient-select' + (secOrient === 'landscape' ? ' is-land' : '') + '" title="Orientasi Halaman Bagian &amp; Tabelnya" onchange="setKASectionOrientation(' + i + ',this.value)">' +
            '<option value="portrait"' + (secOrient === 'portrait' ? ' selected' : '') + '>Portrait</option>' +
            '<option value="landscape"' + (secOrient === 'landscape' ? ' selected' : '') + '>Landscape</option>' +
            '</select>';
        if (i > 0) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveKASection(' + i + ',-1)"><i class="fa-solid fa-arrow-up"></i></button>';
        if (i < sections.length - 1) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveKASection(' + i + ',1)"><i class="fa-solid fa-arrow-down"></i></button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeKASection(' + i + ')"><i class="fa-solid fa-trash"></i></button>';
        html += '</div></div>';

        html += '<div class="form-row" style="margin-bottom:6px;">' +
            '<div class="form-group" style="margin-bottom:0;"><label>Judul Bagian</label>' +
            '<input type="text" value="' + escapeHtml(sec.judul || '') + '" oninput="getActiveKA().sections[' + i + '].judul=this.value; updatePreview()"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Sisipan Modul Otomatis</label>' +
            '<select onchange="setKASectionRole(' + i + ',this.value)">' +
                '<option value="normal"' + (role === 'normal' ? ' selected' : '') + '>Bagian Normal</option>' +
                '<option value="jadwal"' + (role === 'jadwal' ? ' selected' : '') + '>Sisipkan Matriks Jadwal</option>' +
                '<option value="rab"' + (role === 'rab' ? ' selected' : '') + '>Sisipkan Tabel RAB</option>' +
            '</select></div>' +
        '</div>';

        html += '<div class="form-group" style="margin-bottom:5px;"><label>Isi / Narasi Bagian</label>' +
            '<textarea rows="3" placeholder="Tulis paragraf atau daftar bernomor (1. , a. , - )..." oninput="getActiveKA().sections[' + i + '].intro=this.value; updatePreview()">' + escapeHtml(sec.intro || '') + '</textarea></div>';

        html += renderDynamicTablesHtml('kasect', i, 0, sec.tables);

        html += '<button type="button" class="btn btn-xs btn-outline" style="width:100%; margin-top:4px; margin-bottom:5px;" onclick="addDynamicTable(\'kasect\',' + i + ',0)">' +
            '<i class="fa-solid fa-table"></i> + Tambah Tabel di Bagian ' + escapeHtml(formatSectionPrefix(i, hStyle)) + '</button>';

        for (var s = 0; s < sec.subs.length; s++) {
            var sub = sec.subs[s];
            if (!sub.tables) sub.tables = [];
            var subOrient = normalizeOrientation(sub.orientation, true);
            var effOrient = (subOrient === 'inherit') ? secOrient : subOrient;
            var subLbl = formatSubPrefix(s, hStyle);

            html += '<div class="subchapter-box">';
            html += '<div class="builder-item-header" style="margin-bottom:5px;">';
            html += '<span style="color:#1d4ed8;">Sub-Bagian ' + escapeHtml(subLbl) + '</span>';
            html += '<div class="builder-actions">';
            html += '<select class="orient-select' + (effOrient === 'landscape' ? ' is-land' : '') + '" title="Orientasi Sub-Bagian &amp; Tabelnya" onchange="setKASubOrientation(' + i + ',' + s + ',this.value)">' +
                '<option value="inherit"' + (subOrient === 'inherit' ? ' selected' : '') + '>Ikuti Bagian (' + (secOrient === 'landscape' ? 'L' : 'P') + ')</option>' +
                '<option value="portrait"' + (subOrient === 'portrait' ? ' selected' : '') + '>Portrait</option>' +
                '<option value="landscape"' + (subOrient === 'landscape' ? ' selected' : '') + '>Landscape</option>' +
                '</select>';
            html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeKASub(' + i + ',' + s + ')"><i class="fa-solid fa-xmark"></i></button>';
            html += '</div></div>';

            html += '<div class="form-group" style="margin-bottom:5px;"><label>Judul Sub-Bagian</label>' +
                '<input type="text" value="' + escapeHtml(sub.judul || '') + '" oninput="getActiveKA().sections[' + i + '].subs[' + s + '].judul=this.value; updatePreview()"></div>';
            html += '<div class="form-group" style="margin-bottom:4px;"><label>Isi Sub-Bagian</label>' +
                '<textarea rows="3" oninput="getActiveKA().sections[' + i + '].subs[' + s + '].isi=this.value; updatePreview()">' + escapeHtml(sub.isi || '') + '</textarea></div>';

            html += renderDynamicTablesHtml('kasub', i, s, sub.tables);

            html += '<button type="button" class="btn btn-xs btn-outline" style="width:100%; margin-top:5px;" onclick="addDynamicTable(\'kasub\',' + i + ',' + s + ')">' +
                '<i class="fa-solid fa-table"></i> + Tambah Tabel di Sub-Bagian ' + escapeHtml(subLbl) + '</button>';
            html += '</div>';
        }

        html += '<button type="button" class="btn btn-xs btn-ghost" style="width:100%; margin-top:7px;" onclick="addKASub(' + i + ')">' +
            '<i class="fa-solid fa-plus"></i> Tambah Sub-Bagian</button>';
        html += '</div>';
    }

    el.innerHTML = html;
}

// ==========================================================================
// BUILDER MODUL 1: MATRIKS JADWAL (GANTT 12 BULAN & DETAIL OPERASIONAL)
// ==========================================================================

function setJadwalMode(mode) {
    var jm = getActiveKA().jadwalModule;
    jm.mode = (mode === 'detail') ? 'detail' : 'gantt12';
    renderJadwalRowsBuilder();
    updatePreview();
}

function setJadwalOrientation(val) {
    var ka = getActiveKA();
    var orient = normalizeOrientation(val, false);
    ka.jadwalModule.orientation = orient;
    // Sinkronkan ke Bagian yang memiliki slot 'jadwal' agar judul & tabel menyatu
    for (var i = 0; i < ka.sections.length; i++) {
        if (ka.sections[i].role === 'jadwal') ka.sections[i].orientation = orient;
    }
    renderKASectionsBuilder();
    updatePreview();
}

function addJadwalRow() {
    var jm = getActiveKA().jadwalModule;
    jm.rows.push({
        kegiatan: '',
        sasaran: '',
        pelaksana: '',
        lokasi: '',
        frekuensi: '1 Kali',
        tanggalWaktu: '',
        months: [false,false,false,false,false,false,false,false,false,false,false,false],
        output: ''
    });
    renderJadwalRowsBuilder();
    updatePreview();
}

function removeJadwalRow(idx) {
    getActiveKA().jadwalModule.rows.splice(idx, 1);
    renderJadwalRowsBuilder();
    updatePreview();
}

function moveJadwalRow(idx, delta) {
    var arr = getActiveKA().jadwalModule.rows;
    var target = idx + delta;
    if (target < 0 || target >= arr.length) return;
    var tmp = arr[idx]; arr[idx] = arr[target]; arr[target] = tmp;
    renderJadwalRowsBuilder();
    updatePreview();
}

function toggleGanttMonth(rowIdx, mIdx, checked) {
    var row = getActiveKA().jadwalModule.rows[rowIdx];
    if (!row) return;
    if (!row.months || row.months.length !== 12) {
        row.months = [false,false,false,false,false,false,false,false,false,false,false,false];
    }
    row.months[mIdx] = !!checked;
    var pill = document.getElementById('ganttPill_' + rowIdx + '_' + mIdx);
    if (pill) pill.classList.toggle('checked', !!checked);
    updatePreview();
}

function renderJadwalRowsBuilder() {
    var el = document.getElementById('kaJadwalRowsContainer');
    if (!el) return;
    var jm = getActiveKA().jadwalModule;
    var rows = jm.rows || [];
    var isGantt = (jm.mode !== 'detail');

    if (rows.length === 0) {
        el.innerHTML = '<div class="help-text" style="font-style:italic; margin-bottom:6px;">Belum ada baris jadwal. Klik "+ Tambah Baris Jadwal Kegiatan".</div>';
        return;
    }

    var html = '';
    for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (!row.months || row.months.length !== 12) {
            row.months = [false,false,false,false,false,false,false,false,false,false,false,false];
        }

        html += '<div class="jadwal-row-card">';
        html += '<div class="builder-item-header" style="margin-bottom:5px;">';
        html += '<span>Jadwal #' + (i + 1) + '</span>';
        html += '<div class="builder-actions">';
        if (i > 0) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveJadwalRow(' + i + ',-1)"><i class="fa-solid fa-arrow-up"></i></button>';
        if (i < rows.length - 1) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveJadwalRow(' + i + ',1)"><i class="fa-solid fa-arrow-down"></i></button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeJadwalRow(' + i + ')"><i class="fa-solid fa-trash"></i></button>';
        html += '</div></div>';

        html += '<div class="form-group" style="margin-bottom:5px;"><label>Kegiatan / Tahapan</label>' +
            '<input type="text" value="' + escapeHtml(row.kegiatan || '') + '" placeholder="Nama kegiatan..." oninput="getActiveKA().jadwalModule.rows[' + i + '].kegiatan=this.value; updatePreview()"></div>';

        html += '<div class="form-row" style="margin-bottom:5px;">' +
            '<div class="form-group" style="margin-bottom:0;"><label>Sasaran &amp; Jumlah</label>' +
            '<input type="text" value="' + escapeHtml(row.sasaran || '') + '" placeholder="Mis. 5 Klaster / 30 Org" oninput="getActiveKA().jadwalModule.rows[' + i + '].sasaran=this.value; updatePreview()"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Pelaksana / PJ</label>' +
            '<input type="text" value="' + escapeHtml(row.pelaksana || '') + '" placeholder="Mis. Tim Mutu" oninput="getActiveKA().jadwalModule.rows[' + i + '].pelaksana=this.value; updatePreview()"></div>' +
        '</div>';

        html += '<div class="form-row" style="margin-bottom:5px;">' +
            '<div class="form-group" style="margin-bottom:0;"><label>Lokasi / Tempat</label>' +
            '<input type="text" value="' + escapeHtml(row.lokasi || '') + '" placeholder="Mis. Aula / Semua Unit" oninput="getActiveKA().jadwalModule.rows[' + i + '].lokasi=this.value; updatePreview()"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>' + (isGantt ? 'Frekuensi' : 'Hari, Tanggal &amp; Jam') + '</label>' +
            (isGantt
                ? '<input type="text" value="' + escapeHtml(row.frekuensi || '') + '" placeholder="Mis. 12 Kali/Thn" oninput="getActiveKA().jadwalModule.rows[' + i + '].frekuensi=this.value; updatePreview()">'
                : '<textarea rows="2" placeholder="Senin, 18 Mei... 08.00 WIB" oninput="getActiveKA().jadwalModule.rows[' + i + '].tanggalWaktu=this.value; updatePreview()">' + escapeHtml(row.tanggalWaktu || '') + '</textarea>'
            ) +
            '</div>' +
        '</div>';

        html += '<div class="form-group" style="margin-bottom:5px;"><label>Output / Hasil yang Dicapai</label>' +
            '<input type="text" value="' + escapeHtml(row.output || '') + '" placeholder="Mis. 12 Laporan INM tervalidasi" oninput="getActiveKA().jadwalModule.rows[' + i + '].output=this.value; updatePreview()"></div>';

        if (isGantt) {
            html += '<label style="font-size:0.72rem; font-weight:600; color:#334155;">Bulan Pelaksanaan (Centang):</label>';
            html += '<div class="gantt-month-grid">';
            for (var m = 0; m < 12; m++) {
                var chk = !!row.months[m];
                html += '<label id="ganttPill_' + i + '_' + m + '" class="gantt-month-pill' + (chk ? ' checked' : '') + '">' +
                    '<input type="checkbox"' + (chk ? ' checked' : '') + ' onchange="toggleGanttMonth(' + i + ',' + m + ',this.checked)">' +
                    '<span>' + MONTH_SHORT[m] + '</span></label>';
            }
            html += '</div>';
        }

        html += '</div>';
    }
    el.innerHTML = html;
}

// ==========================================================================
// BUILDER MODUL 2: RENCANA ANGGARAN BIAYA (RAB) OTOMATIS
// ==========================================================================

function setRabOrientation(val) {
    var ka = getActiveKA();
    var orient = normalizeOrientation(val, false);
    ka.rabModule.orientation = orient;
    // Sinkronkan ke Bagian yang memiliki slot 'rab' agar judul & tabel menyatu
    for (var i = 0; i < ka.sections.length; i++) {
        if (ka.sections[i].role === 'rab') ka.sections[i].orientation = orient;
    }
    renderKASectionsBuilder();
    updatePreview();
}

function computeRabRowTotal(row) {
    var vol = parseFloat(row.volume) || 0;
    var frek = parseFloat(row.frekuensi) || 0;
    var hrg = parseFloat(row.hargaSatuan) || 0;
    return Math.round(vol * frek * hrg);
}

function computeRabGrandTotal(ka) {
    var rows = (ka.rabModule && ka.rabModule.rows) ? ka.rabModule.rows : [];
    var sum = 0;
    for (var i = 0; i < rows.length; i++) sum += computeRabRowTotal(rows[i]);
    return sum;
}

function updateRabGrandTotalDisplay() {
    var el = document.getElementById('kaRabGrandTotalDisplay');
    if (el) el.value = formatRupiah(computeRabGrandTotal(getActiveKA()));
}

function syncRabTotalToRingkasan() {
    var ka = getActiveKA();
    var total = computeRabGrandTotal(ka);
    var sumber = (ka.sumberDana || 'BLUD / BOK').trim();
    var txt = 'Total ' + formatRupiah(total) + ' (' + terbilangAngka(total) + ' Rupiah) bersumber dari ' + sumber + ' Tahun Anggaran ' + (ka.tahunAnggaran || getDefaultYear()) + '.';
    ka.ringkasan.budget = txt;
    var inp = document.getElementById('kaSumBudget');
    if (inp) inp.value = txt;
    updatePreview();
}

function addRabRow() {
    var ka = getActiveKA();
    ka.rabModule.rows.push({
        uraian: '',
        volume: 1,
        satuan: 'Paket',
        frekuensi: 1,
        satuanFrek: 'Kali',
        hargaSatuan: 0,
        sumberDana: (ka.sumberDana || 'BLUD').split(' ')[0] || 'BLUD'
    });
    renderRabRowsBuilder();
    updateRabGrandTotalDisplay();
    updatePreview();
}

function removeRabRow(idx) {
    getActiveKA().rabModule.rows.splice(idx, 1);
    renderRabRowsBuilder();
    updateRabGrandTotalDisplay();
    updatePreview();
}

function moveRabRow(idx, delta) {
    var arr = getActiveKA().rabModule.rows;
    var target = idx + delta;
    if (target < 0 || target >= arr.length) return;
    var tmp = arr[idx]; arr[idx] = arr[target]; arr[target] = tmp;
    renderRabRowsBuilder();
    updatePreview();
}

function updateRabRowField(idx, field, val) {
    var row = getActiveKA().rabModule.rows[idx];
    if (!row) return;
    if (field === 'volume' || field === 'frekuensi' || field === 'hargaSatuan') {
        row[field] = parseFloat(val) || 0;
    } else {
        row[field] = val;
    }
    var subEl = document.getElementById('rabRowSub_' + idx);
    if (subEl) subEl.textContent = formatRupiah(computeRabRowTotal(row));
    updateRabGrandTotalDisplay();
    updatePreview();
}

function renderRabRowsBuilder() {
    var el = document.getElementById('kaRabRowsContainer');
    if (!el) return;
    var rows = getActiveKA().rabModule.rows || [];
    if (rows.length === 0) {
        el.innerHTML = '<div class="help-text" style="font-style:italic; margin-bottom:6px;">Belum ada komponen biaya. Klik "+ Tambah Komponen Biaya RAB".</div>';
        return;
    }

    var html = '';
    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var sub = computeRabRowTotal(r);
        html += '<div class="rab-row-card">';
        html += '<div class="builder-item-header" style="margin-bottom:5px;">';
        html += '<span>Komponen #' + (i + 1) + '</span>';
        html += '<div class="builder-actions">';
        if (i > 0) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveRabRow(' + i + ',-1)"><i class="fa-solid fa-arrow-up"></i></button>';
        if (i < rows.length - 1) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveRabRow(' + i + ',1)"><i class="fa-solid fa-arrow-down"></i></button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeRabRow(' + i + ')"><i class="fa-solid fa-trash"></i></button>';
        html += '</div></div>';

        html += '<div class="form-group" style="margin-bottom:5px;"><label>Uraian Belanja / Komponen Kegiatan</label>' +
            '<input type="text" value="' + escapeHtml(r.uraian || '') + '" placeholder="Mis. Konsumsi Rapat / Transport Petugas" oninput="updateRabRowField(' + i + ',\'uraian\',this.value)"></div>';

        html += '<div class="rab-calc-grid">' +
            '<div><label style="font-size:0.68rem;font-weight:600;">Volume</label><input type="number" min="0" step="any" value="' + (r.volume || 0) + '" oninput="updateRabRowField(' + i + ',\'volume\',this.value)"></div>' +
            '<div><label style="font-size:0.68rem;font-weight:600;">Satuan</label><input type="text" value="' + escapeHtml(r.satuan || '') + '" placeholder="Org/Pkt" oninput="updateRabRowField(' + i + ',\'satuan\',this.value)"></div>' +
            '<div><label style="font-size:0.68rem;font-weight:600;">Frek.</label><input type="number" min="0" step="any" value="' + (r.frekuensi || 0) + '" oninput="updateRabRowField(' + i + ',\'frekuensi\',this.value)"></div>' +
            '<div><label style="font-size:0.68rem;font-weight:600;">Sat. Frek.</label><input type="text" value="' + escapeHtml(r.satuanFrek || '') + '" placeholder="Kali/Bln" oninput="updateRabRowField(' + i + ',\'satuanFrek\',this.value)"></div>' +
        '</div>';

        html += '<div class="form-row" style="margin-top:5px;">' +
            '<div class="form-group" style="margin-bottom:0;"><label>Harga Satuan (Rp)</label>' +
            '<input type="number" min="0" step="500" value="' + (r.hargaSatuan || 0) + '" oninput="updateRabRowField(' + i + ',\'hargaSatuan\',this.value)"></div>' +
            '<div class="form-group" style="margin-bottom:0;"><label>Sumber Dana</label>' +
            '<input type="text" value="' + escapeHtml(r.sumberDana || '') + '" placeholder="BOK / BLUD" oninput="updateRabRowField(' + i + ',\'sumberDana\',this.value)"></div>' +
        '</div>';

        html += '<div class="rab-subtotal-bar"><span>Subtotal:</span><span id="rabRowSub_' + i + '">' + formatRupiah(sub) + '</span></div>';
        html += '</div>';
    }
    el.innerHTML = html;
}

// ==========================================================================
// BUILDER MULTI-LAMPIRAN (ORIENTASI MENYATU PER LAMPIRAN)
// ==========================================================================

function setKALampiranOrientation(idx, val) {
    var lp = getActiveKA().lampirans[idx];
    if (!lp) return;
    lp.orientation = normalizeOrientation(val, false);
    renderKALampiransBuilder();
    updatePreview();
}

function addKALampiran() {
    var ka = getActiveKA();
    if (!ka.lampirans) ka.lampirans = [];
    ka.lampirans.push({
        judul: 'INSTRUMEN MONITORING DAN EVALUASI TAMBAHAN ' + (ka.lampirans.length + 1),
        intro: '',
        orientation: 'portrait',
        tables: [],
        outro: ''
    });
    renderKALampiransBuilder();
    updatePreview();
}

function removeKALampiran(idx) {
    if (!confirm('Hapus Lampiran ' + getRoman(idx) + '?')) return;
    getActiveKA().lampirans.splice(idx, 1);
    renderKALampiransBuilder();
    updatePreview();
}

function moveKALampiran(idx, delta) {
    var arr = getActiveKA().lampirans;
    var target = idx + delta;
    if (target < 0 || target >= arr.length) return;
    var tmp = arr[idx]; arr[idx] = arr[target]; arr[target] = tmp;
    renderKALampiransBuilder();
    updatePreview();
}

function renderKALampiransBuilder() {
    var el = document.getElementById('kaLampiransContainer');
    if (!el) return;
    var lamps = getActiveKA().lampirans || [];
    if (lamps.length === 0) {
        el.innerHTML = '<div class="help-text" style="font-style:italic; margin-bottom:6px;">Belum ada lampiran. Klik "+ Tambah Lampiran" jika diperlukan.</div>';
        return;
    }

    var html = '';
    for (var i = 0; i < lamps.length; i++) {
        var lp = lamps[i];
        var orient = normalizeOrientation(lp.orientation, false);
        var lbl = lamps.length === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(i));
        html += '<div class="builder-item">';
        html += '<div class="builder-item-header">';
        html += '<span>' + lbl + '</span>';
        html += '<div class="builder-actions">';
        html += '<select class="orient-select' + (orient === 'landscape' ? ' is-land' : '') + '" title="Orientasi Halaman Lampiran &amp; Tabelnya" onchange="setKALampiranOrientation(' + i + ',this.value)">' +
            '<option value="portrait"' + (orient === 'portrait' ? ' selected' : '') + '>Portrait</option>' +
            '<option value="landscape"' + (orient === 'landscape' ? ' selected' : '') + '>Landscape</option>' +
            '</select>';
        if (i > 0) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveKALampiran(' + i + ',-1)"><i class="fa-solid fa-arrow-up"></i></button>';
        if (i < lamps.length - 1) html += '<button type="button" class="btn btn-xs btn-ghost" onclick="moveKALampiran(' + i + ',1)"><i class="fa-solid fa-arrow-down"></i></button>';
        html += '<button type="button" class="btn btn-xs btn-danger" onclick="removeKALampiran(' + i + ')"><i class="fa-solid fa-trash"></i></button>';
        html += '</div></div>';

        html += '<div class="form-group" style="margin-bottom:6px;"><label>Judul ' + lbl + ' (Rata Kiri)</label>' +
            '<input type="text" value="' + escapeHtml(lp.judul || '') + '" oninput="getActiveKA().lampirans[' + i + '].judul=this.value; updatePreview()"></div>';

        html += '<div class="form-group" style="margin-bottom:6px;"><label>Isi / Narasi Lampiran (Opsional)</label>' +
            '<textarea rows="2" placeholder="Teks pengantar atau isi lampiran..." oninput="getActiveKA().lampirans[' + i + '].intro=this.value; updatePreview()">' + escapeHtml(lp.intro || '') + '</textarea></div>';

        html += renderDynamicTablesHtml('kalamp', i, 0, lp.tables || []);

        html += '<button type="button" class="btn btn-xs btn-outline" style="width:100%; margin-top:6px;" onclick="addDynamicTable(\'kalamp\',' + i + ',0)">' +
            '<i class="fa-solid fa-table"></i> + Tambah Tabel pada ' + lbl + '</button>';

        html += '<div class="form-group" style="margin-top:6px; margin-bottom:0;"><label>Catatan Penutup Lampiran (Opsional)</label>' +
            '<textarea rows="2" placeholder="Catatan tambahan di bawah tabel..." oninput="getActiveKA().lampirans[' + i + '].outro=this.value; updatePreview()">' + escapeHtml(lp.outro || '') + '</textarea></div>';

        html += '</div>';
    }
    el.innerHTML = html;
}

// ==========================================================================
// UTILITAS TEKS, IDENTITAS, & PARSER BLOK KONTEN
// ==========================================================================

function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function escapeHtmlWithBr(str) {
    return escapeHtml(str).replace(/\r?\n/g, '<br>');
}

function formatTanggalIndo(dateStr) {
    if (!dateStr) return '-';
    var parts = dateStr.split('-');
    if (parts.length !== 3) return escapeHtml(dateStr);
    var bulan = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    var mIdx = parseInt(parts[1], 10) - 1;
    var dNum = parseInt(parts[2], 10);
    if (isNaN(mIdx) || mIdx < 0 || mIdx > 11 || isNaN(dNum)) return escapeHtml(dateStr);
    return dNum + ' ' + bulan[mIdx] + ' ' + parts[0];
}

function getIdentityData() {
    var logoSrc = customLogoDataUrl || 'Lambang_Bondowoso.jpg';
    return {
        logoSrc: logoSrc,
        pemda: (document.getElementById('cfgPemda').value || '').trim(),
        dinas: (document.getElementById('cfgDinas').value || '').trim(),
        puskesmas: (document.getElementById('cfgPuskesmas').value || '').trim(),
        alamat1: (document.getElementById('cfgAlamat1').value || '').trim(),
        alamat2: (document.getElementById('cfgAlamat2').value || '').trim(),
        kota: (document.getElementById('cfgKota').value || '').trim() || 'Bondowoso',
        kaPuskesmas: (document.getElementById('cfgKaPuskesmas').value || '').trim(),
        nipKa: (document.getElementById('cfgNipKa').value || '').trim()
    };
}

function logoImgHtml(cssClass, logoSrc) {
    return '<img src="' + logoSrc + '" alt="Logo Daerah" class="' + cssClass + '" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=\'Lambang_Bondowoso (1).jpg\';}else{this.style.visibility=\'hidden\';}" />';
}

function parseRichTextToBlocks(rawText, useIndent, orientation) {
    if (!rawText || !rawText.trim()) return [];
    var orient = normalizeOrientation(orientation, false);
    var lines = rawText.replace(/\r\n/g, '\n').split('\n');
    var blocks = [];
    var i = 0;

    while (i < lines.length) {
        var line = lines[i].trim();
        if (!line) { i++; continue; }

        if (line.charAt(0) === '|' && line.charAt(line.length - 1) === '|') {
            var tableLines = [];
            while (i < lines.length) {
                var tl = lines[i].trim();
                if (tl.charAt(0) === '|' && tl.charAt(tl.length - 1) === '|') {
                    tableLines.push(tl);
                    i++;
                } else {
                    break;
                }
            }
            var parsedRows = [];
            for (var t = 0; t < tableLines.length; t++) {
                var cells = tableLines[t].slice(1, -1).split('|').map(function (c) { return c.trim(); });
                var isSep = cells.every(function (c) { return /^[-:\s]+$/.test(c); });
                if (!isSep) parsedRows.push(cells);
            }
            if (parsedRows.length > 0) {
                blocks.push({
                    isTable: true,
                    orientation: orient,
                    tableTitle: '',
                    cols: parsedRows[0],
                    rows: parsedRows.slice(1)
                });
            }
            continue;
        }

        var listMatch = line.match(/^(\d+\.|[a-zA-Z]\.|-|•)\s+(.*)$/);
        if (listMatch) {
            var marker = listMatch[1] === '-' ? '•' : listMatch[1];
            blocks.push({
                orientation: orient,
                html: '<div class="doc-list-item"><span class="doc-list-num">' + escapeHtml(marker) + '</span><div class="doc-list-text">' + escapeHtml(listMatch[2]) + '</div></div>',
                keepWithNext: false
            });
            i++;
            continue;
        }

        blocks.push({
            orientation: orient,
            html: '<p class="doc-para' + (useIndent ? ' doc-para-indent' : '') + '">' + escapeHtml(line) + '</p>',
            keepWithNext: false
        });
        i++;
    }
    return blocks;
}

function appendDynamicTablesAsBlocks(blocks, tables, orientation) {
    if (!tables || tables.length === 0) return;
    var orient = normalizeOrientation(orientation, false);
    for (var t = 0; t < tables.length; t++) {
        var tbl = tables[t];
        if (!tbl.cols || tbl.cols.length === 0) continue;
        blocks.push({
            isTable: true,
            orientation: orient,
            tableTitle: (tbl.judul || '').trim(),
            cols: tbl.cols,
            rows: tbl.rows || []
        });
    }
}

// ==========================================================================
// MESIN PAGINASI MULTI-ORIENTASI (KEEP-WITH-TABLE ANTI-TERPISAH JUDUL)
// ==========================================================================

function createDocPageShell(options) {
    options = options || {};
    var isLand = (options.orientation === 'landscape');
    var page = document.createElement('div');
    page.className = 'doc-page' +
        (options.isCover ? ' cover-page' : '') +
        (isLand ? ' is-landscape' : '');
    page.setAttribute('data-orientation', isLand ? 'landscape' : 'portrait');

    var innerHtml = '<div class="page-body"></div>';
    var bottomInner = '';
    if (options.footerHtml) {
        bottomInner += '<div class="page-running-footer' + (options.isBookFooter ? ' book-footer' : '') + '">' + options.footerHtml + '</div>';
    } else if (options.footerText) {
        bottomInner += '<div class="page-running-footer">' + escapeHtml(options.footerText) + '</div>';
    }
    if (bottomInner) {
        innerHtml += '<div class="page-bottom-meta">' + bottomInner + '</div>';
    }
    page.innerHTML = innerHtml;
    return page;
}

function getAvailableBodyHeight(pageEl) {
    var comp = window.getComputedStyle(pageEl);
    var padT = parseFloat(comp.paddingTop) || 0;
    var padB = parseFloat(comp.paddingBottom) || 0;
    var bottomMeta = pageEl.querySelector('.page-bottom-meta');
    var bottomH = bottomMeta ? Math.ceil(bottomMeta.getBoundingClientRect().height) : 0;
    return Math.floor(pageEl.clientHeight - padT - padB - bottomH) - 4;
}

function getCurrentBodyHeight(bodyEl) {
    return Math.ceil(bodyEl.getBoundingClientRect().height);
}

function createTableElementSkeleton(cols, tableClass, colClasses) {
    var tbl = document.createElement('table');
    tbl.className = 'doc-content-table' + (tableClass ? (' ' + tableClass) : '');
    var thead = '<thead><tr>';
    for (var c = 0; c < cols.length; c++) {
        var cls = (colClasses && colClasses[c]) ? (' class="' + colClasses[c] + '"') : '';
        thead += '<th' + cls + '>' + escapeHtml(cols[c]) + '</th>';
    }
    thead += '</tr></thead><tbody></tbody>';
    tbl.innerHTML = thead;
    return tbl;
}

function createTableRowElement(rowSpec, colCount) {
    var tr = document.createElement('tr');
    var cells = Array.isArray(rowSpec) ? rowSpec : (rowSpec.cells || []);
    if (!Array.isArray(rowSpec) && rowSpec.rowClass) {
        tr.className = rowSpec.rowClass;
    }

    var html = '';
    if (Array.isArray(rowSpec)) {
        for (var c = 0; c < colCount; c++) {
            var val = (cells[c] !== undefined) ? cells[c] : '';
            var align = (c === 0) ? ' style="text-align:center;"' : '';
            html += '<td' + align + '>' + escapeHtmlWithBr(val) + '</td>';
        }
    } else {
        for (var i = 0; i < cells.length; i++) {
            var cell = cells[i];
            if (typeof cell === 'object' && cell !== null) {
                var attrs = '';
                if (cell.className) attrs += ' class="' + cell.className + '"';
                if (cell.colSpan && cell.colSpan > 1) attrs += ' colspan="' + cell.colSpan + '"';
                if (cell.style) attrs += ' style="' + cell.style + '"';
                html += '<td' + attrs + '>' + escapeHtmlWithBr(cell.text !== undefined ? cell.text : '') + '</td>';
            } else {
                html += '<td>' + escapeHtmlWithBr(cell !== undefined ? cell : '') + '</td>';
            }
        }
    }

    tr.innerHTML = html;
    return tr;
}

function setPageOrientationState(pageEl, orient) {
    var isLand = (orient === 'landscape');
    pageEl.classList.toggle('is-landscape', isLand);
    pageEl.setAttribute('data-orientation', isLand ? 'landscape' : 'portrait');
}

function markFirstOnPageClass(node) {
    if (!node || !node.classList) return;
    if (node.classList.contains('ka-sec-header') ||
        node.classList.contains('ka-sub-header') ||
        node.classList.contains('ka-exec-header') ||
        node.classList.contains('book-lamp-header')) {
        node.classList.add('is-first-on-page');
    }
}

function paginateFlowBlocks(container, blocks, pageFactory) {
    var pages = [];
    var currentPage = null;
    var currentBody = null;
    var maxH = 0;
    var currentOrient = (blocks.length > 0 && blocks[0].orientation === 'landscape') ? 'landscape' : 'portrait';
    var anchorPageMap = {};

    function openNewPage(orient) {
        currentOrient = (orient === 'landscape') ? 'landscape' : 'portrait';
        currentPage = pageFactory(pages.length, currentOrient);
        setPageOrientationState(currentPage, currentOrient);
        container.appendChild(currentPage);
        currentBody = currentPage.querySelector('.page-body');
        maxH = getAvailableBodyHeight(currentPage);
        pages.push(currentPage);
    }

    openNewPage(currentOrient);

    for (var i = 0; i < blocks.length; i++) {
        var blk = blocks[i];
        var blkOrient = (blk.orientation === 'landscape' || blk.orientation === 'portrait') ? blk.orientation : currentOrient;
        var orientChanged = (blkOrient !== currentOrient);

        if (blk.pageBreakBefore || orientChanged) {
            if (currentBody.children.length > 0) {
                openNewPage(blkOrient);
            } else {
                currentOrient = blkOrient;
                setPageOrientationState(currentPage, currentOrient);
                maxH = getAvailableBodyHeight(currentPage);
            }
        }

        // TABEL (RINGKASAN 5W+1H, GANTT 12 BULAN, RAB, & TABEL DINAMIS)
        if (blk.isTable) {
            var cols = blk.cols || [];
            var rows = blk.rows || [];
            if (cols.length === 0) continue;

            var capNode = null;
            if (blk.tableTitle) {
                capNode = document.createElement('div');
                capNode.className = 'doc-table-caption';
                capNode.textContent = blk.tableTitle;
                currentBody.appendChild(capNode);
            }

            var tblEl = createTableElementSkeleton(cols, blk.tableClass, blk.colClasses);
            var tbodyEl = tblEl.querySelector('tbody');
            currentBody.appendChild(tblEl);

            if (blk.anchorId) {
                anchorPageMap[blk.anchorId] = pages.length;
            }

            if (rows.length === 0) {
                if (getCurrentBodyHeight(currentBody) > maxH && currentBody.children.length > (capNode ? 2 : 1)) {
                    if (capNode) currentBody.removeChild(capNode);
                    currentBody.removeChild(tblEl);
                    openNewPage(currentOrient);
                    if (capNode) currentBody.appendChild(capNode);
                    currentBody.appendChild(tblEl);
                    if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;
                }
                continue;
            }

            for (var r = 0; r < rows.length; r++) {
                var tr = createTableRowElement(rows[r], cols.length);
                tbodyEl.appendChild(tr);

                if (getCurrentBodyHeight(currentBody) > maxH) {
                    if (tbodyEl.children.length === 1) {
                        var prevSiblingCount = currentBody.children.length - (capNode ? 2 : 1);
                        if (prevSiblingCount > 0) {
                            if (capNode) currentBody.removeChild(capNode);
                            currentBody.removeChild(tblEl);
                            openNewPage(currentOrient);
                            if (capNode) currentBody.appendChild(capNode);
                            currentBody.appendChild(tblEl);
                            if (blk.anchorId) anchorPageMap[blk.anchorId] = pages.length;
                        }
                    } else {
                        tbodyEl.removeChild(tr);
                        openNewPage(currentOrient);
                        tblEl = createTableElementSkeleton(cols, blk.tableClass, blk.colClasses);
                        tbodyEl = tblEl.querySelector('tbody');
                        tbodyEl.appendChild(tr);
                        currentBody.appendChild(tblEl);
                    }
                }
            }
            continue;
        }

        // BLOK STANDAR: Kumpulkan grup keepWithNext (non-tabel, orientasi sama)
        var groupEnd = i;
        while (
            blocks[groupEnd].keepWithNext &&
            groupEnd + 1 < blocks.length &&
            !blocks[groupEnd + 1].pageBreakBefore &&
            !blocks[groupEnd + 1].isTable &&
            ((blocks[groupEnd + 1].orientation || currentOrient) === currentOrient)
        ) {
            groupEnd++;
            if (groupEnd - i >= 3) break;
        }

        // Cek apakah grup lead-in ini langsung diikuti oleh TABEL pada orientasi yang sama
        var nextIdx = groupEnd + 1;
        var leadsIntoTable = (
            blocks[groupEnd].keepWithNext &&
            nextIdx < blocks.length &&
            blocks[nextIdx].isTable &&
            !blocks[nextIdx].pageBreakBefore &&
            ((blocks[nextIdx].orientation || currentOrient) === currentOrient)
        );

        var priorCount = currentBody.children.length;
        var insertedNodes = [];
        for (var g = i; g <= groupEnd; g++) {
            var wrap = document.createElement('div');
            wrap.innerHTML = blocks[g].html;
            var node = wrap.firstElementChild || wrap;
            if (priorCount === 0 && g === i) markFirstOnPageClass(node);
            currentBody.appendChild(node);
            insertedNodes.push({ node: node, blk: blocks[g] });
        }

        // Ukur sementara bersama Caption + Header Tabel + Baris 1 agar Judul/Pengantar TIDAK terpisah halaman dari Tabelnya
        var probeNodes = [];
        if (leadsIntoTable) {
            var nextTbl = blocks[nextIdx];
            if (nextTbl.cols && nextTbl.cols.length > 0) {
                if (nextTbl.tableTitle) {
                    var pCap = document.createElement('div');
                    pCap.className = 'doc-table-caption';
                    pCap.textContent = nextTbl.tableTitle;
                    currentBody.appendChild(pCap);
                    probeNodes.push(pCap);
                }
                var pTbl = createTableElementSkeleton(nextTbl.cols, nextTbl.tableClass, nextTbl.colClasses);
                if (nextTbl.rows && nextTbl.rows.length > 0) {
                    pTbl.querySelector('tbody').appendChild(createTableRowElement(nextTbl.rows[0], nextTbl.cols.length));
                }
                currentBody.appendChild(pTbl);
                probeNodes.push(pTbl);
            }
        }

        var overflowed = getCurrentBodyHeight(currentBody) > maxH;

        // Bersihkan probe tabel sementara sebelum memutuskan pindah halaman
        for (var pn = 0; pn < probeNodes.length; pn++) {
            currentBody.removeChild(probeNodes[pn]);
        }

        if (overflowed && priorCount > 0) {
            for (var rm = 0; rm < insertedNodes.length; rm++) {
                currentBody.removeChild(insertedNodes[rm].node);
            }
            openNewPage(currentOrient);
            for (var ad = 0; ad < insertedNodes.length; ad++) {
                var n2 = insertedNodes[ad].node;
                if (ad === 0) markFirstOnPageClass(n2);
                currentBody.appendChild(n2);
            }
        }

        for (var k = 0; k < insertedNodes.length; k++) {
            if (insertedNodes[k].blk.anchorId) {
                anchorPageMap[insertedNodes[k].blk.anchorId] = pages.length;
            }
        }

        i = groupEnd;
    }

    return { pages: pages, anchorPageMap: anchorPageMap };
}

// ==========================================================================
// PEMBANGUN KOMPONEN KHUSUS: COVER, PENGESAHAN, DAFTAR ISI, RINGKASAN, JADWAL, RAB
// ==========================================================================

function buildCoverPage(ka, idData) {
    var nomor = (ka.nomorLengkap || '').trim() || assembleNomor(ka.kodeDepan, ka.noUrut, ka.kodeUnit, ka.tahun);
    var page = createDocPageShell({ isCover: true, orientation: 'portrait' });
    var body = page.querySelector('.page-body');

    var subtitleHtml = (ka.subjudul || '').trim()
        ? '<div class="cover-doc-subtitle">' + escapeHtml(ka.subjudul.trim()) + '</div>'
        : '';

    var penyusunHtml = (ka.penyusun || '').trim()
        ? '<div class="cover-penyusun-lbl">Disusun Oleh :</div><div class="cover-penyusun-val">' + escapeHtml(ka.penyusun.trim()) + '</div>'
        : '';

    body.innerHTML =
        '<div class="book-cover-frame">' +
            '<div class="book-cover-inner">' +
                '<div class="cover-top">' +
                    '<div class="cover-doc-type">' + escapeHtml(ka.docKind) + '</div>' +
                    '<div class="cover-doc-title">' + escapeHtml((ka.judul || '').trim().toUpperCase()) + '</div>' +
                    subtitleHtml +
                    '<div class="cover-doc-nomor">Nomor : ' + escapeHtml(nomor) + '</div>' +
                '</div>' +
                '<div class="cover-middle">' +
                    logoImgHtml('cover-logo', idData.logoSrc) +
                    penyusunHtml +
                '</div>' +
                '<div class="cover-bottom">' +
                    '<div>' + escapeHtml(idData.pemda) + '</div>' +
                    '<div>' + escapeHtml(idData.dinas) + '</div>' +
                    '<div>' + escapeHtml(idData.puskesmas) + '</div>' +
                    '<div class="cover-tahun">TAHUN ANGGARAN ' + escapeHtml((ka.tahunAnggaran || getDefaultYear()).trim()) + '</div>' +
                '</div>' +
            '</div>' +
        '</div>';

    return page;
}

function buildPengesahanPage(ka, idData, romanPageLabel) {
    var nomor = (ka.nomorLengkap || '').trim() || assembleNomor(ka.kodeDepan, ka.noUrut, ka.kodeUnit, ka.tahun);
    var totalRab = ka.rabModule && ka.rabModule.enabled ? formatRupiah(computeRabGrandTotal(ka)) : '-';
    var page = createDocPageShell({ orientation: 'portrait', footerText: romanPageLabel });
    var body = page.querySelector('.page-body');

    body.innerHTML =
        '<div class="front-section-title">LEMBAR PENGESAHAN</div>' +
        '<table class="pengesahan-meta-table">' +
            '<tr><td style="width:48mm; font-weight:bold;">Jenis Dokumen</td><td style="width:5mm;">:</td><td>' + escapeHtml(ka.docKind) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Judul</td><td>:</td><td style="font-weight:bold;">' + escapeHtml((ka.judul || '').trim().toUpperCase()) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Nomor Dokumen</td><td>:</td><td>' + escapeHtml(nomor) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Klaster / Unit Pelaksana</td><td>:</td><td>' + escapeHtml(ka.klaster || '-') + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Sumber Pembiayaan</td><td>:</td><td>' + escapeHtml(ka.sumberDana || '-') + ' (Pagu RAB: ' + escapeHtml(totalRab) + ')</td></tr>' +
            '<tr><td style="font-weight:bold;">Tahun Anggaran</td><td>:</td><td>' + escapeHtml(ka.tahunAnggaran || getDefaultYear()) + '</td></tr>' +
            '<tr><td style="font-weight:bold;">Tanggal Penetapan</td><td>:</td><td>' + escapeHtml(formatTanggalIndo(ka.tanggal)) + '</td></tr>' +
        '</table>' +
        '<p class="doc-para">Dokumen ' + escapeHtml(ka.docKind) + ' ini telah diperiksa kesesuaiannya dengan Rencana Pelaksanaan Kegiatan (RPK) dan disahkan sebagai acuan resmi pelaksanaan, pemantauan, serta evaluasi kegiatan dalam siklus PDCA/PDSA di lingkungan ' + escapeHtml(idData.puskesmas) + '.</p>' +
        buildSignatureGridHtml(ka, idData);

    return page;
}

function buildSignatureGridHtml(ka, idData) {
    return '<table class="pengesahan-sig-grid">' +
        '<tr>' +
            '<td>Mengetahui,</td>' +
            '<td>' + escapeHtml(idData.kota) + ', ' + escapeHtml(formatTanggalIndo(ka.tanggal)) + '</td>' +
        '</tr>' +
        '<tr>' +
            '<td style="font-weight:bold;">Kepala ' + escapeHtml(idData.puskesmas) + '</td>' +
            '<td style="font-weight:bold;">' + escapeHtml(ka.jabatanPenyusun || 'Penanggung Jawab') + '</td>' +
        '</tr>' +
        '<tr>' +
            '<td class="pengesahan-sig-space"></td>' +
            '<td class="pengesahan-sig-space"></td>' +
        '</tr>' +
        '<tr>' +
            '<td class="pengesahan-sig-nama">' + escapeHtml(idData.kaPuskesmas) + '</td>' +
            '<td class="pengesahan-sig-nama">' + escapeHtml(ka.namaPenyusun || '-') + '</td>' +
        '</tr>' +
        '<tr>' +
            '<td>NIP. ' + escapeHtml(idData.nipKa) + '</td>' +
            '<td>' + (ka.nipPenyusun ? 'NIP. ' + escapeHtml(ka.nipPenyusun) : '') + '</td>' +
        '</tr>' +
    '</table>';
}

function insertPaginatedTOCPages(container, insertBeforeNode, tocEntries, startRomanNum) {
    var createdCount = 0;
    var currentPage = null;
    var currentBody = null;
    var currentTbody = null;
    var maxH = 0;

    function openTOCPage(isFirst) {
        var romLabel = toSmallRoman(startRomanNum + createdCount);
        currentPage = createDocPageShell({ orientation: 'portrait', footerText: romLabel });
        if (insertBeforeNode) container.insertBefore(currentPage, insertBeforeNode);
        else container.appendChild(currentPage);
        currentBody = currentPage.querySelector('.page-body');
        maxH = getAvailableBodyHeight(currentPage);

        if (isFirst) {
            var titleDiv = document.createElement('div');
            titleDiv.className = 'front-section-title';
            titleDiv.textContent = 'DAFTAR ISI';
            currentBody.appendChild(titleDiv);
        }

        var tbl = document.createElement('table');
        tbl.className = 'toc-table';
        tbl.innerHTML = '<tbody></tbody>';
        currentBody.appendChild(tbl);
        currentTbody = tbl.querySelector('tbody');
        createdCount++;
    }

    openTOCPage(true);

    for (var i = 0; i < tocEntries.length; i++) {
        var item = tocEntries[i];
        var tr = document.createElement('tr');
        tr.className = item.rowClass;
        tr.innerHTML = '<td>' + item.titleHtml + '</td><td class="toc-page-cell">' + escapeHtml(item.pageText) + '</td>';
        currentTbody.appendChild(tr);

        if (getCurrentBodyHeight(currentBody) > maxH && currentTbody.children.length > 1) {
            currentTbody.removeChild(tr);
            openTOCPage(false);
            currentTbody.appendChild(tr);
        }
    }

    return createdCount;
}

function buildRingkasanPDCABlock(ka) {
    var rk = ka.ringkasan || {};
    var rows = [
        { cells: [{ text: '1. Mengapa (Why)', className: 'ka-sum-aspect' }, { text: rk.why || '-' }] },
        { cells: [{ text: '2. Apa & Output (What)', className: 'ka-sum-aspect' }, { text: rk.whatOutput || '-' }] },
        { cells: [{ text: '3. Oleh Siapa (Who)', className: 'ka-sum-aspect' }, { text: rk.who || '-' }] },
        { cells: [{ text: '4. Untuk Siapa & Volume (Whom)', className: 'ka-sum-aspect' }, { text: rk.whom || '-' }] },
        { cells: [{ text: '5. Kapan & Berapa Kali (When)', className: 'ka-sum-aspect' }, { text: rk.when || '-' }] },
        { cells: [{ text: '6. Dimana (Where)', className: 'ka-sum-aspect' }, { text: rk.where || '-' }] },
        { cells: [{ text: '7. Bagaimana / PDCA (How)', className: 'ka-sum-aspect' }, { text: rk.how || '-' }] },
        { cells: [{ text: '8. Biaya & Sumber Dana (How Much)', className: 'ka-sum-aspect' }, { text: rk.budget || '-' }] }
    ];

    return {
        isTable: true,
        orientation: 'portrait',
        tableTitle: '',
        tableClass: 'ka-summary-table',
        cols: ['Unsur Perencanaan PDCA/PDSA', 'Uraian Operasional Terukur'],
        rows: rows
    };
}

function buildJadwalTableBlock(ka, forcedOrient) {
    var jm = ka.jadwalModule;
    if (!jm || !jm.enabled) return null;
    var orient = normalizeOrientation(forcedOrient || jm.orientation, false);
    var rows = jm.rows || [];
    var isGantt = (jm.mode !== 'detail');

    if (isGantt) {
        var cols = ['No', 'Kegiatan', 'Sasaran', 'Pelaksana', 'Lokasi', 'Frek.'].concat(MONTH_SHORT).concat(['Output']);
        var colClasses = ['', '', '', '', '', ''];
        for (var m = 0; m < 12; m++) colClasses.push('gantt-month-th');
        colClasses.push('');

        var bodyRows = [];
        for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            var cells = [
                { text: String(i + 1), style: 'text-align:center;' },
                { text: r.kegiatan || '' },
                { text: r.sasaran || '' },
                { text: r.pelaksana || '' },
                { text: r.lokasi || '' },
                { text: r.frekuensi || '', style: 'text-align:center;' }
            ];
            for (var m2 = 0; m2 < 12; m2++) {
                var active = !!(r.months && r.months[m2]);
                cells.push({
                    text: active ? 'v' : '',
                    className: 'gantt-cell' + (active ? ' active-month' : '')
                });
            }
            cells.push({ text: r.output || '' });
            bodyRows.push({ cells: cells });
        }

        return {
            isTable: true,
            orientation: orient,
            tableTitle: (jm.judul || '').trim(),
            tableClass: 'gantt-table',
            colClasses: colClasses,
            cols: cols,
            rows: bodyRows
        };
    } else {
        var dCols = ['No', 'Tahapan / Kegiatan', 'Hari, Tanggal & Waktu', 'Tempat / Lokasi', 'Sasaran & Jumlah', 'Pelaksana / PJ', 'Output / Hasil'];
        var dRows = [];
        for (var j = 0; j < rows.length; j++) {
            var dr = rows[j];
            dRows.push({
                cells: [
                    { text: String(j + 1), style: 'text-align:center;' },
                    { text: dr.kegiatan || '' },
                    { text: dr.tanggalWaktu || '' },
                    { text: dr.lokasi || '' },
                    { text: dr.sasaran || '' },
                    { text: dr.pelaksana || '' },
                    { text: dr.output || '' }
                ]
            });
        }

        return {
            isTable: true,
            orientation: orient,
            tableTitle: (jm.judul || '').trim(),
            cols: dCols,
            rows: dRows
        };
    }
}

function buildRabBlocks(ka, forcedOrient) {
    var rm = ka.rabModule;
    if (!rm || !rm.enabled) return [];
    var orient = normalizeOrientation(forcedOrient || rm.orientation, false);
    var rows = rm.rows || [];
    var cols = ['No', 'Uraian Komponen Biaya', 'Vol.', 'Frek.', 'Harga Satuan', 'Jumlah (Rp)', 'Sumber Dana'];
    var bodyRows = [];
    var grandTotal = 0;

    for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var sub = computeRabRowTotal(r);
        grandTotal += sub;
        var volTxt = formatNumberID(r.volume) + (r.satuan ? (' ' + r.satuan) : '');
        var frekTxt = formatNumberID(r.frekuensi) + (r.satuanFrek ? (' ' + r.satuanFrek) : '');
        bodyRows.push({
            cells: [
                { text: String(i + 1), className: 'rab-center' },
                { text: r.uraian || '' },
                { text: volTxt, className: 'rab-center' },
                { text: frekTxt, className: 'rab-center' },
                { text: formatRupiah(r.hargaSatuan), className: 'rab-num' },
                { text: formatRupiah(sub), className: 'rab-num' },
                { text: r.sumberDana || '', className: 'rab-center' }
            ]
        });
    }

    bodyRows.push({
        rowClass: 'rab-total-row',
        cells: [
            { text: 'TOTAL ANGGARAN BIAYA', colSpan: 5, style: 'text-align:right;' },
            { text: formatRupiah(grandTotal), className: 'rab-num' },
            { text: '', className: 'rab-center' }
        ]
    });

    bodyRows.push({
        cells: [
            { text: 'Terbilang: ' + terbilangAngka(grandTotal) + ' Rupiah', colSpan: 7, style: 'font-style:italic; font-weight:bold; text-align:left;' }
        ]
    });

    var out = [{
        isTable: true,
        orientation: orient,
        tableTitle: (rm.judul || '').trim(),
        tableClass: 'rab-table',
        cols: cols,
        rows: bodyRows
    }];

    if ((rm.catatan || '').trim()) {
        out.push({
            orientation: orient,
            html: '<div class="rab-note">Catatan: ' + escapeHtml(rm.catatan.trim()) + '</div>',
            keepWithNext: false
        });
    }

    return out;
}

// ==========================================================================
// PEMBANGUN BLOK NASKAH UTAMA KAP / KAK & RENDER PREVIEW
// ==========================================================================

function buildKABodyBlocks(ka, idData) {
    var blocks = [];
    var nomor = (ka.nomorLengkap || '').trim() || assembleNomor(ka.kodeDepan, ka.noUrut, ka.kodeUnit, ka.tahun);
    var hStyle = ka.headingStyle || 'huruf';

    // 1. Kop Surat Resmi di Awal Naskah (Opsional di KAP maupun KAK)
    if (ka.showKop) {
        var addrHtml = '';
        if (idData.alamat1) addrHtml += '<div class="ka-kop-addr">' + escapeHtml(idData.alamat1) + '</div>';
        if (idData.alamat2) addrHtml += '<div class="ka-kop-addr">' + escapeHtml(idData.alamat2) + '</div>';

        blocks.push({
            orientation: 'portrait',
            keepWithNext: true,
            html: '<div>' +
                '<div class="ka-kop-wrap">' +
                    logoImgHtml('ka-kop-logo', idData.logoSrc) +
                    '<div class="ka-kop-text">' +
                        '<div class="ka-kop-pemda">' + escapeHtml(idData.pemda) + '</div>' +
                        '<div class="ka-kop-dinas">' + escapeHtml(idData.dinas) + '</div>' +
                        '<div class="ka-kop-pusk">' + escapeHtml(idData.puskesmas) + '</div>' +
                        addrHtml +
                    '</div>' +
                '</div>' +
                '<div class="ka-kop-double-line"></div>' +
            '</div>'
        });
    }

    // 2. Judul Naskah Utama & Strip Identitas (Tampil bila Kop aktif ATAU tanpa Cover)
    if (ka.showKop || !ka.showCover) {
        var subHtml = (ka.subjudul || '').trim()
            ? '<div class="ka-header-sub">' + escapeHtml(ka.subjudul.trim()) + '</div>'
            : '';

        blocks.push({
            orientation: 'portrait',
            keepWithNext: true,
            html: '<div class="ka-header-title-block">' +
                '<div class="ka-header-kind">' + escapeHtml(ka.docKind) + '</div>' +
                '<div class="ka-header-title">' + escapeHtml((ka.judul || '').trim().toUpperCase()) + '</div>' +
                subHtml +
                '<div class="ka-header-nomor">Nomor : ' + escapeHtml(nomor) + '</div>' +
            '</div>'
        });

        blocks.push({
            orientation: 'portrait',
            keepWithNext: !!ka.showRingkasan,
            html: '<table class="ka-meta-strip">' +
                '<tr>' +
                    '<td style="width:52%;"><strong>Klaster / Unit:</strong> ' + escapeHtml(ka.klaster || '-') + '</td>' +
                    '<td style="width:48%;"><strong>Tahun Anggaran:</strong> ' + escapeHtml(ka.tahunAnggaran || getDefaultYear()) + '</td>' +
                '</tr>' +
                '<tr>' +
                    '<td><strong>Sumber Dana:</strong> ' + escapeHtml(ka.sumberDana || '-') + '</td>' +
                    '<td><strong>Tanggal:</strong> ' + escapeHtml(formatTanggalIndo(ka.tanggal)) + '</td>' +
                '</tr>' +
            '</table>'
        });
    }

    // 3. Section Ringkasan Eksekutif PDCA/PDSA (Terpisah Halaman dari PENDAHULUAN)
    if (ka.showRingkasan) {
        blocks.push({
            anchorId: 'ringkasan-pdca',
            orientation: 'portrait',
            keepWithNext: true,
            html: '<div class="ka-exec-header">RINGKASAN EKSEKUTIF PERENCANAAN PDCA/PDSA<br>(5W + 1H + VOLUME + BIAYA + OUTPUT)</div>'
        });
        blocks.push(buildRingkasanPDCABlock(ka));
    }

    // 4. Seluruh Bagian Utama & Sub-Bagian (Sistematika Akreditasi Puskesmas)
    var sections = ka.sections || [];
    var jadwalInserted = false;
    var rabInserted = false;

    for (var i = 0; i < sections.length; i++) {
        var sec = sections[i];
        var hasJadwalSlot = (sec.role === 'jadwal' && ka.jadwalModule && ka.jadwalModule.enabled);
        var hasRabSlot = (sec.role === 'rab' && ka.rabModule && ka.rabModule.enabled);

        // Satukan orientasi Bagian dengan Tabel Modulnya agar TIDAK pernah beda Portrait/Landscape
        var secOrient = normalizeOrientation(sec.orientation, false);
        if (hasJadwalSlot) secOrient = normalizeOrientation(ka.jadwalModule.orientation, false);
        else if (hasRabSlot) secOrient = normalizeOrientation(ka.rabModule.orientation, false);

        var prefix = formatSectionPrefix(i, hStyle);
        var isBabStyle = (hStyle === 'bab');
        var secHeaderHtml = isBabStyle
            ? ('<div class="ka-sec-header is-bab-style">' + escapeHtml(prefix) + '<br>' + escapeHtml((sec.judul || '').trim().toUpperCase()) + '</div>')
            : ('<div class="ka-sec-header">' + escapeHtml(prefix) + ' ' + escapeHtml((sec.judul || '').trim().toUpperCase()) + '</div>');

        // Jika Ringkasan Eksekutif aktif, Bagian pertama (PENDAHULUAN) wajib pindah halaman (section berbeda)
        var forceBreakForFirstSec = (i === 0 && !!ka.showRingkasan);

        blocks.push({
            anchorId: 'sec-' + i,
            orientation: secOrient,
            pageBreakBefore: forceBreakForFirstSec || (i > 0 && !!ka.babNewPage),
            keepWithNext: true,
            html: secHeaderHtml
        });

        var introBlocks = parseRichTextToBlocks(sec.intro, true, secOrient);
        var secHasDirectTable = ((sec.tables && sec.tables.length > 0) || hasJadwalSlot || hasRabSlot);

        // Kunci pengantar singkat tepat sebelum tabel agar judul + pengantar menyatu dengan tabelnya
        if (secHasDirectTable && introBlocks.length > 0 && introBlocks.length <= 2 && !introBlocks[introBlocks.length - 1].isTable) {
            for (var ibk = 0; ibk < introBlocks.length; ibk++) {
                introBlocks[ibk].keepWithNext = true;
            }
        }
        for (var ib = 0; ib < introBlocks.length; ib++) blocks.push(introBlocks[ib]);

        appendDynamicTablesAsBlocks(blocks, sec.tables || [], secOrient);

        // Sub-bagian
        var subs = sec.subs || [];
        for (var s = 0; s < subs.length; s++) {
            var sub = subs[s];
            var subRawOrient = normalizeOrientation(sub.orientation, true);
            var subOrient = (subRawOrient === 'inherit') ? secOrient : subRawOrient;
            var subPrefix = formatSubPrefix(s, hStyle);

            blocks.push({
                anchorId: 'sub-' + i + '-' + s,
                orientation: subOrient,
                keepWithNext: true,
                html: '<div class="ka-sub-header">' + escapeHtml(subPrefix) + ' ' + escapeHtml((sub.judul || '').trim()) + '</div>'
            });

            var subBlocks = parseRichTextToBlocks(sub.isi, true, subOrient);
            var subHasTable = (sub.tables && sub.tables.length > 0);
            if (subHasTable && subBlocks.length > 0 && subBlocks.length <= 2 && !subBlocks[subBlocks.length - 1].isTable) {
                for (var sbk = 0; sbk < subBlocks.length; sbk++) {
                    subBlocks[sbk].keepWithNext = true;
                }
            }
            for (var sb = 0; sb < subBlocks.length; sb++) blocks.push(subBlocks[sb]);

            appendDynamicTablesAsBlocks(blocks, sub.tables || [], subOrient);
        }

        // Sisipan otomatis Modul Jadwal menyatu dalam orientasi yang sama dengan Bagian Jadwal
        if (hasJadwalSlot) {
            var jBlk = buildJadwalTableBlock(ka, secOrient);
            if (jBlk) {
                blocks.push(jBlk);
                jadwalInserted = true;
            }
        }

        // Sisipan otomatis Modul RAB menyatu dalam orientasi yang sama dengan Bagian RAB
        if (hasRabSlot) {
            var rBlks = buildRabBlocks(ka, secOrient);
            for (var rb = 0; rb < rBlks.length; rb++) blocks.push(rBlks[rb]);
            rabInserted = true;
        }
    }

    // Fallback bila Modul Jadwal / RAB aktif tetapi tidak ada bagian yang diberi slot
    if (ka.jadwalModule && ka.jadwalModule.enabled && !jadwalInserted) {
        var jFallback = buildJadwalTableBlock(ka);
        if (jFallback) blocks.push(jFallback);
    }
    if (ka.rabModule && ka.rabModule.enabled && !rabInserted) {
        var rFallback = buildRabBlocks(ka);
        for (var rf = 0; rf < rFallback.length; rf++) blocks.push(rFallback[rf]);
    }

    // 5. Blok Tanda Tangan Sejajar di Akhir Naskah
    if (ka.showTtdAkhir) {
        blocks.push({
            orientation: 'portrait',
            keepWithNext: false,
            html: '<div class="ka-end-sig-wrap">' + buildSignatureGridHtml(ka, idData) + '</div>'
        });
    }

    // 6. Multi-Lampiran (Pindah Section per Lampiran, Judul Rata Kiri, Orientasi Menyatu dgn Tabelnya)
    var lamps = ka.lampirans || [];
    for (var li = 0; li < lamps.length; li++) {
        var lp = lamps[li];
        var lpOrient = normalizeOrientation(lp.orientation, false);
        var lampLbl = lamps.length === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(li));
        var lpTitleClean = (lp.judul || '').trim().toUpperCase();
        var lpHeaderHtml = lpTitleClean
            ? (lampLbl + '<br>' + escapeHtml(lpTitleClean))
            : lampLbl;

        blocks.push({
            anchorId: 'lamp-' + li,
            orientation: lpOrient,
            pageBreakBefore: true,
            keepWithNext: true,
            html: '<div class="book-lamp-header">' + lpHeaderHtml + '</div>'
        });

        var lIntro = parseRichTextToBlocks(lp.intro, false, lpOrient);
        var lpHasTable = (lp.tables && lp.tables.length > 0);
        if (lpHasTable && lIntro.length > 0 && lIntro.length <= 2 && !lIntro[lIntro.length - 1].isTable) {
            for (var lik = 0; lik < lIntro.length; lik++) lIntro[lik].keepWithNext = true;
        }
        for (var k = 0; k < lIntro.length; k++) blocks.push(lIntro[k]);

        appendDynamicTablesAsBlocks(blocks, lp.tables || [], lpOrient);

        var lOutro = parseRichTextToBlocks(lp.outro, false, lpOrient);
        for (var k2 = 0; k2 < lOutro.length; k2++) blocks.push(lOutro[k2]);
    }

    return blocks;
}

function renderKAPreview(container, ka, idData) {
    var nomor = (ka.nomorLengkap || '').trim() || assembleNomor(ka.kodeDepan, ka.noUrut, ka.kodeUnit, ka.tahun);
    var pageCount = 0;
    var frontEntries = [];
    var romanCounter = 1;

    if (ka.showCover) {
        container.appendChild(buildCoverPage(ka, idData));
        pageCount++;
    }

    if (ka.showPengesahan) {
        var pLabel = toSmallRoman(romanCounter++);
        container.appendChild(buildPengesahanPage(ka, idData, pLabel));
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'LEMBAR PENGESAHAN', pageText: pLabel });
        pageCount++;
    }

    var tocStartRoman = romanCounter;
    if (ka.showDaftarIsi) {
        frontEntries.push({ rowClass: 'toc-row-bab', titleHtml: 'DAFTAR ISI', pageText: toSmallRoman(tocStartRoman) });
    }

    var judulFooter = escapeHtml(ka.shortKind + ' — ' + (ka.judul || '').trim().toUpperCase());
    var nomorSafe = escapeHtml(nomor);
    var bodyBlocks = buildKABodyBlocks(ka, idData);

    var bodyResult = paginateFlowBlocks(container, bodyBlocks, function (idx, orient) {
        if (ka.showFooter) {
            return createDocPageShell({
                orientation: orient,
                isBookFooter: true,
                footerHtml:
                    '<span class="footer-doc-title">' + judulFooter + '</span>' +
                    '<span class="footer-doc-right">' +
                        '<span class="footer-doc-nomor">No. ' + nomorSafe + '</span>' +
                        '<span class="footer-page-num">' + (idx + 1) + '</span>' +
                    '</span>'
            });
        }
        return createDocPageShell({ orientation: orient });
    });

    pageCount += bodyResult.pages.length;

    if (ka.showDaftarIsi) {
        var allTocEntries = frontEntries.slice();
        var hStyle = ka.headingStyle || 'huruf';

        if (ka.showRingkasan) {
            allTocEntries.push({
                rowClass: 'toc-row-bab',
                titleHtml: 'RINGKASAN EKSEKUTIF PERENCANAAN PDCA/PDSA',
                pageText: String(bodyResult.anchorPageMap['ringkasan-pdca'] || 1)
            });
        }

        var sections = ka.sections || [];
        for (var i = 0; i < sections.length; i++) {
            var sec = sections[i];
            var secPage = bodyResult.anchorPageMap['sec-' + i] || 1;
            allTocEntries.push({
                rowClass: 'toc-row-bab',
                titleHtml: escapeHtml(formatSectionPrefix(i, hStyle)) + ' &nbsp; ' + escapeHtml((sec.judul || '').trim().toUpperCase()),
                pageText: String(secPage)
            });

            var subs = sec.subs || [];
            for (var s = 0; s < subs.length; s++) {
                var subPage = bodyResult.anchorPageMap['sub-' + i + '-' + s] || secPage;
                allTocEntries.push({
                    rowClass: 'toc-row-sub',
                    titleHtml: escapeHtml(formatSubPrefix(s, hStyle)) + ' ' + escapeHtml((subs[s].judul || '').trim()),
                    pageText: String(subPage)
                });
            }
        }

        var lamps = ka.lampirans || [];
        for (var li = 0; li < lamps.length; li++) {
            var lampLbl = lamps.length === 1 ? 'LAMPIRAN' : ('LAMPIRAN ' + getRoman(li));
            var lpTitle = (lamps[li].judul || '').trim().toUpperCase();
            var lpPage = bodyResult.anchorPageMap['lamp-' + li] || 1;
            allTocEntries.push({
                rowClass: 'toc-row-bab',
                titleHtml: lampLbl + (lpTitle ? ' &nbsp; ' + escapeHtml(lpTitle) : ''),
                pageText: String(lpPage)
            });
        }

        var firstBodyPage = bodyResult.pages.length > 0 ? bodyResult.pages[0] : null;
        var tocPagesCount = insertPaginatedTOCPages(container, firstBodyPage, allTocEntries, tocStartRoman);
        pageCount += tocPagesCount;
    }

    return pageCount;
}

function updatePreview() {
    var container = document.getElementById('previewAreaContainer');
    container.innerHTML = '';
    var idData = getIdentityData();
    var ka = getActiveKA();

    totalRenderedPages = renderKAPreview(container, ka, idData);

    var landCount = container.querySelectorAll('.doc-page.is-landscape').length;
    var badgeEl = document.getElementById('pageSummaryBadge');
    if (badgeEl) {
        var fontInfo = (FONT_FAMILIES[currentFontFamily] || FONT_FAMILIES.arial).label + ' ' + currentFontSize + 'pt';
        var landInfo = landCount > 0 ? (' &bull; ' + landCount + ' Land.') : '';
        var spInfo = 'Spasi ' + (LINE_SPACINGS[currentLineSpacing] ? LINE_SPACINGS[currentLineSpacing].label : '1,15');
        badgeEl.innerHTML = '<i class="fa-solid fa-layer-group"></i> ' + totalRenderedPages +
            ' Hal. (' + ka.shortKind + ' &bull; ' + PAPER_SIZES[currentPaperSize].label + landInfo + ' &bull; ' + fontInfo + ' &bull; ' + spInfo + ')';
    }
}

// ==========================================================================
// SIMPAN & UPLOAD CSV TERSTRUKTUR v1.1 (UTUH KAP & KAK)
// ==========================================================================

function csvEscape(val) {
    var s = String(val === undefined || val === null ? '' : val);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
}

function csvRow(cols) {
    return cols.map(csvEscape).join(',');
}

function parseCSV(text) {
    if (!text) return [];
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    var rows = [], row = [], cur = '', inQuotes = false;

    for (var i = 0; i < text.length; i++) {
        var ch = text[i], next = text[i + 1];
        if (inQuotes) {
            if (ch === '"' && next === '"') { cur += '"'; i++; }
            else if (ch === '"') { inQuotes = false; }
            else { cur += ch; }
        } else {
            if (ch === '"') { inQuotes = true; }
            else if (ch === ',') { row.push(cur); cur = ''; }
            else if (ch === '\r' && next === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; i++; }
            else if (ch === '\n' || ch === '\r') { row.push(cur); rows.push(row); row = []; cur = ''; }
            else { cur += ch; }
        }
    }
    if (cur.length > 0 || row.length > 0) { row.push(cur); rows.push(row); }
    return rows;
}

function sanitizeFilename(name) {
    return name.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
}

function trimTrailingEmpty(arr, minLen) {
    var out = arr.slice();
    while (out.length > minLen && out[out.length - 1] === '') out.pop();
    return out;
}

function saveToCSV() {
    var ka = getActiveKA();
    var lines = [];
    lines.push(csvRow(['TIPE', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9']));

    var metaPairs = [
        ['app', 'KAP_KAK_BuilderPro_v1.1'],
        ['docMode', currentDocMode],
        ['paperSize', currentPaperSize],
        ['fontFamily', currentFontFamily],
        ['fontSize', String(currentFontSize)],
        ['lineSpacing', currentLineSpacing],
        ['cfgPemda', document.getElementById('cfgPemda').value],
        ['cfgDinas', document.getElementById('cfgDinas').value],
        ['cfgPuskesmas', document.getElementById('cfgPuskesmas').value],
        ['cfgAlamat1', document.getElementById('cfgAlamat1').value],
        ['cfgAlamat2', document.getElementById('cfgAlamat2').value],
        ['cfgKota', document.getElementById('cfgKota').value],
        ['cfgKaPuskesmas', document.getElementById('cfgKaPuskesmas').value],
        ['cfgNipKa', document.getElementById('cfgNipKa').value]
    ];
    for (var m = 0; m < metaPairs.length; m++) {
        lines.push(csvRow(['META', metaPairs[m][0], metaPairs[m][1]]));
    }

    var kaMeta = [
        ['judul', ka.judul],
        ['subjudul', ka.subjudul],
        ['kodeDepan', ka.kodeDepan],
        ['noUrut', ka.noUrut],
        ['kodeUnit', ka.kodeUnit],
        ['tahun', ka.tahun],
        ['nomorLengkap', ka.nomorLengkap],
        ['isManualNomor', ka.isManualNomor ? '1' : '0'],
        ['tahunAnggaran', ka.tahunAnggaran],
        ['tanggal', ka.tanggal],
        ['klaster', ka.klaster],
        ['sumberDana', ka.sumberDana],
        ['penyusun', ka.penyusun],
        ['jabatanPenyusun', ka.jabatanPenyusun],
        ['namaPenyusun', ka.namaPenyusun],
        ['nipPenyusun', ka.nipPenyusun],
        ['headingStyle', ka.headingStyle || 'huruf'],
        ['showCover', ka.showCover ? '1' : '0'],
        ['showKop', ka.showKop ? '1' : '0'],
        ['showPengesahan', ka.showPengesahan ? '1' : '0'],
        ['showDaftarIsi', ka.showDaftarIsi ? '1' : '0'],
        ['showRingkasan', ka.showRingkasan ? '1' : '0'],
        ['showTtdAkhir', ka.showTtdAkhir ? '1' : '0'],
        ['babNewPage', ka.babNewPage ? '1' : '0'],
        ['showFooter', ka.showFooter ? '1' : '0']
    ];
    for (var km = 0; km < kaMeta.length; km++) lines.push(csvRow(['KA_META', kaMeta[km][0], kaMeta[km][1]]));

    var rk = ka.ringkasan || {};
    var rkFields = ['why', 'whatOutput', 'who', 'whom', 'when', 'where', 'how', 'budget'];
    for (var rkIdx = 0; rkIdx < rkFields.length; rkIdx++) {
        lines.push(csvRow(['KA_RINGKASAN', rkFields[rkIdx], rk[rkFields[rkIdx]] || '']));
    }

    var sections = ka.sections || [];
    for (var i = 0; i < sections.length; i++) {
        var sec = sections[i];
        lines.push(csvRow(['KA_SEC', String(i), sec.judul || '', sec.intro || '', normalizeOrientation(sec.orientation, false), sec.role || 'normal']));

        var secTbls = sec.tables || [];
        for (var st0 = 0; st0 < secTbls.length; st0++) {
            var tb0 = secTbls[st0];
            lines.push(csvRow(['KA_SEC_TBL_HEAD', String(i), String(st0), tb0.judul || ''].concat(tb0.cols || [])));
            var rows0 = tb0.rows || [];
            for (var sr0 = 0; sr0 < rows0.length; sr0++) {
                lines.push(csvRow(['KA_SEC_TBL_ROW', String(i), String(st0), ''].concat(rows0[sr0] || [])));
            }
        }

        var subs = sec.subs || [];
        for (var s = 0; s < subs.length; s++) {
            var sub = subs[s];
            lines.push(csvRow(['KA_SUB', String(i), String(s), sub.judul || '', sub.isi || '', normalizeOrientation(sub.orientation, true)]));
            var subTbls = sub.tables || [];
            for (var st = 0; st < subTbls.length; st++) {
                var stb = subTbls[st];
                lines.push(csvRow(['KA_SUB_TBL_HEAD', String(i), String(s), String(st), stb.judul || ''].concat(stb.cols || [])));
                var sRows = stb.rows || [];
                for (var sr = 0; sr < sRows.length; sr++) {
                    lines.push(csvRow(['KA_SUB_TBL_ROW', String(i), String(s), String(st), ''].concat(sRows[sr] || [])));
                }
            }
        }
    }

    var jm = ka.jadwalModule || { enabled: false, mode: 'gantt12', orientation: 'landscape', judul: '', rows: [] };
    lines.push(csvRow(['KA_JADWAL_META', jm.enabled ? '1' : '0', jm.mode || 'gantt12', normalizeOrientation(jm.orientation, false), jm.judul || '']));
    for (var ji = 0; ji < (jm.rows || []).length; ji++) {
        var jr = jm.rows[ji];
        var mMask = (jr.months || []).slice(0, 12).map(function (b) { return b ? '1' : '0'; }).join('');
        lines.push(csvRow(['KA_JADWAL_ROW', jr.kegiatan || '', jr.sasaran || '', jr.pelaksana || '', jr.lokasi || '', jr.frekuensi || '', jr.tanggalWaktu || '', mMask, jr.output || '']));
    }

    var rm = ka.rabModule || { enabled: false, orientation: 'landscape', judul: '', catatan: '', rows: [] };
    lines.push(csvRow(['KA_RAB_META', rm.enabled ? '1' : '0', normalizeOrientation(rm.orientation, false), rm.judul || '', rm.catatan || '']));
    for (var ri = 0; ri < (rm.rows || []).length; ri++) {
        var rr = rm.rows[ri];
        lines.push(csvRow(['KA_RAB_ROW', rr.uraian || '', String(rr.volume || 0), rr.satuan || '', String(rr.frekuensi || 0), rr.satuanFrek || '', String(rr.hargaSatuan || 0), rr.sumberDana || '']));
    }

    var lamps = ka.lampirans || [];
    for (var li = 0; li < lamps.length; li++) {
        var lp = lamps[li];
        lines.push(csvRow(['KA_LAMP', String(li), lp.judul || '', lp.intro || '', lp.outro || '', normalizeOrientation(lp.orientation, false)]));
        var lTbls = lp.tables || [];
        for (var lt = 0; lt < lTbls.length; lt++) {
            var ltb = lTbls[lt];
            lines.push(csvRow(['KA_LAMP_TBL_HEAD', String(li), String(lt), ltb.judul || ''].concat(ltb.cols || [])));
            var lRows = ltb.rows || [];
            for (var lr = 0; lr < lRows.length; lr++) {
                lines.push(csvRow(['KA_LAMP_TBL_ROW', String(li), String(lt), ''].concat(lRows[lr] || [])));
            }
        }
    }

    var filenameBase = ka.shortKind + ' - ' + (ka.judul || getTodayISO());
    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = sanitizeFilename(filenameBase) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function uploadFromCSV(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;

    var reader = new FileReader();
    reader.onload = function (e) {
        try {
            var rows = parseCSV(e.target.result);
            if (!rows || rows.length < 2) {
                alert('Berkas CSV kosong atau format tidak dikenali.');
                return;
            }

            var meta = {}, kaMeta = {}, rk = {};
            var secMap = {}, secOrder = [];
            var lampMap = {}, lampOrder = [];
            var jadwalMeta = null, jadwalRows = [];
            var rabMeta = null, rabRows = [];
            var valid = false;

            function ensureTable(holder, tKey) {
                if (!holder.tablesMap[tKey]) {
                    holder.tablesMap[tKey] = { judul: '', cols: [], rows: [] };
                    holder.tablesOrder.push(tKey);
                }
                return holder.tablesMap[tKey];
            }

            function ensureLamp(key) {
                if (!lampMap[key]) {
                    lampMap[key] = { judul: '', intro: '', outro: '', orientation: 'portrait', tablesMap: {}, tablesOrder: [] };
                    lampOrder.push(key);
                }
                return lampMap[key];
            }

            for (var r = 0; r < rows.length; r++) {
                var c = rows[r];
                var tipe = (c[0] || '').trim().toUpperCase();

                if (tipe === 'META' && c[1]) { meta[c[1]] = c[2] !== undefined ? c[2] : ''; valid = true; }
                else if (tipe === 'KA_META' && c[1]) { kaMeta[c[1]] = c[2] !== undefined ? c[2] : ''; valid = true; }
                else if (tipe === 'KA_RINGKASAN' && c[1]) { rk[c[1]] = c[2] !== undefined ? c[2] : ''; valid = true; }
                else if (tipe === 'KA_SEC') {
                    var sKey = c[1] || String(secOrder.length);
                    secMap[sKey] = {
                        judul: c[2] || '',
                        intro: c[3] || '',
                        orientation: normalizeOrientation(c[4], false),
                        role: c[5] || 'normal',
                        tablesMap: {},
                        tablesOrder: [],
                        subsMap: {},
                        subsOrder: []
                    };
                    secOrder.push(sKey);
                    valid = true;
                }
                else if (tipe === 'KA_SEC_TBL_HEAD') {
                    var pSecH = secMap[c[1]];
                    if (pSecH) {
                        var tbH0 = ensureTable(pSecH, c[2] || '0');
                        tbH0.judul = c[3] || '';
                        tbH0.cols = trimTrailingEmpty(c.slice(4), 1);
                    }
                    valid = true;
                }
                else if (tipe === 'KA_SEC_TBL_ROW') {
                    var pSecR = secMap[c[1]];
                    if (pSecR) {
                        var tbR0 = ensureTable(pSecR, c[2] || '0');
                        var colLen0 = Math.max(1, tbR0.cols.length);
                        tbR0.rows.push(c.slice(4, 4 + colLen0));
                    }
                    valid = true;
                }
                else if (tipe === 'KA_SUB') {
                    var pSec = secMap[c[1]];
                    if (pSec) {
                        var subKey = c[2] || String(pSec.subsOrder.length);
                        pSec.subsMap[subKey] = {
                            judul: c[3] || '',
                            isi: c[4] || '',
                            orientation: normalizeOrientation(c[5], true),
                            tablesMap: {},
                            tablesOrder: []
                        };
                        pSec.subsOrder.push(subKey);
                    }
                    valid = true;
                }
                else if (tipe === 'KA_SUB_TBL_HEAD') {
                    var pSecSH = secMap[c[1]];
                    var pSubSH = pSecSH && pSecSH.subsMap[c[2]];
                    if (pSubSH) {
                        var stbH = ensureTable(pSubSH, c[3] || '0');
                        stbH.judul = c[4] || '';
                        stbH.cols = trimTrailingEmpty(c.slice(5), 1);
                    }
                    valid = true;
                }
                else if (tipe === 'KA_SUB_TBL_ROW') {
                    var pSecSR = secMap[c[1]];
                    var pSubSR = pSecSR && pSecSR.subsMap[c[2]];
                    if (pSubSR) {
                        var stbR = ensureTable(pSubSR, c[3] || '0');
                        var sColLen = Math.max(1, stbR.cols.length);
                        stbR.rows.push(c.slice(5, 5 + sColLen));
                    }
                    valid = true;
                }
                else if (tipe === 'KA_JADWAL_META') {
                    jadwalMeta = {
                        enabled: c[1] === '1',
                        mode: c[2] === 'detail' ? 'detail' : 'gantt12',
                        orientation: normalizeOrientation(c[3], false),
                        judul: c[4] || ''
                    };
                    valid = true;
                }
                else if (tipe === 'KA_JADWAL_ROW') {
                    var mask = String(c[7] || '');
                    var months = [];
                    for (var mi = 0; mi < 12; mi++) months.push(mask.charAt(mi) === '1');
                    jadwalRows.push({
                        kegiatan: c[1] || '',
                        sasaran: c[2] || '',
                        pelaksana: c[3] || '',
                        lokasi: c[4] || '',
                        frekuensi: c[5] || '',
                        tanggalWaktu: c[6] || '',
                        months: months,
                        output: c[8] || ''
                    });
                    valid = true;
                }
                else if (tipe === 'KA_RAB_META') {
                    rabMeta = {
                        enabled: c[1] === '1',
                        orientation: normalizeOrientation(c[2], false),
                        judul: c[3] || '',
                        catatan: c[4] || ''
                    };
                    valid = true;
                }
                else if (tipe === 'KA_RAB_ROW') {
                    rabRows.push({
                        uraian: c[1] || '',
                        volume: parseFloat(c[2]) || 0,
                        satuan: c[3] || '',
                        frekuensi: parseFloat(c[4]) || 0,
                        satuanFrek: c[5] || '',
                        hargaSatuan: parseFloat(c[6]) || 0,
                        sumberDana: c[7] || ''
                    });
                    valid = true;
                }
                else if (tipe === 'KA_LAMP') {
                    var lpObj = ensureLamp(c[1] || String(lampOrder.length));
                    lpObj.judul = c[2] || '';
                    lpObj.intro = c[3] || '';
                    lpObj.outro = c[4] || '';
                    lpObj.orientation = normalizeOrientation(c[5], false);
                    valid = true;
                }
                else if (tipe === 'KA_LAMP_TBL_HEAD') {
                    var lpH = ensureLamp(c[1] || '0');
                    var ltbH = ensureTable(lpH, c[2] || '0');
                    ltbH.judul = c[3] || '';
                    ltbH.cols = trimTrailingEmpty(c.slice(4), 1);
                    valid = true;
                }
                else if (tipe === 'KA_LAMP_TBL_ROW') {
                    var lpR = ensureLamp(c[1] || '0');
                    var ltbR = ensureTable(lpR, c[2] || '0');
                    var lColLen = Math.max(1, ltbR.cols.length);
                    ltbR.rows.push(c.slice(4, 4 + lColLen));
                    valid = true;
                }
            }

            if (!valid) {
                alert('Berkas CSV bukan format ekspor KAP & KAK Builder Pro.');
                return;
            }

            var idFields = ['cfgPemda', 'cfgDinas', 'cfgPuskesmas', 'cfgAlamat1', 'cfgAlamat2', 'cfgKota', 'cfgKaPuskesmas', 'cfgNipKa'];
            for (var i = 0; i < idFields.length; i++) {
                if (meta[idFields[i]] !== undefined) {
                    var el = document.getElementById(idFields[i]);
                    if (el) el.value = meta[idFields[i]];
                }
            }

            if (meta.docMode === 'kap' || meta.docMode === 'kak') currentDocMode = meta.docMode;
            if (meta.paperSize && PAPER_SIZES[meta.paperSize]) {
                currentPaperSize = meta.paperSize;
                applyPaperSizeStyles(currentPaperSize);
                var pBtns = document.querySelectorAll('.paper-btn');
                for (var pb = 0; pb < pBtns.length; pb++) {
                    pBtns[pb].classList.toggle('active', pBtns[pb].getAttribute('data-size') === currentPaperSize);
                }
            }
            if (meta.fontFamily) {
                currentFontFamily = FONT_FAMILIES[meta.fontFamily] ? meta.fontFamily : 'calibri';
            }
            if (meta.fontSize) currentFontSize = parseInt(meta.fontSize, 10) || 11;
            applyFontStyles();

            if (meta.lineSpacing && LINE_SPACINGS[meta.lineSpacing]) currentLineSpacing = meta.lineSpacing;
            applyLineSpacingStyles(currentLineSpacing);

            var docBtns = document.querySelectorAll('.doc-btn');
            for (var db = 0; db < docBtns.length; db++) {
                docBtns[db].classList.toggle('active', docBtns[db].getAttribute('data-doc') === currentDocMode);
            }

            var ka = getActiveKA();
            ka.judul = kaMeta.judul || '';
            ka.subjudul = kaMeta.subjudul || '';
            ka.kodeDepan = kaMeta.kodeDepan || '400.7';
            ka.noUrut = kaMeta.noUrut || '001';
            ka.kodeUnit = kaMeta.kodeUnit || '430.9.3.15';
            ka.tahun = kaMeta.tahun || getDefaultYear();
            ka.isManualNomor = (kaMeta.isManualNomor === '1');
            ka.nomorLengkap = kaMeta.nomorLengkap || assembleNomor(ka.kodeDepan, ka.noUrut, ka.kodeUnit, ka.tahun);
            ka.tahunAnggaran = kaMeta.tahunAnggaran || getDefaultYear();
            ka.tanggal = kaMeta.tanggal || getTodayISO();
            ka.klaster = kaMeta.klaster || '';
            ka.sumberDana = kaMeta.sumberDana || '';
            ka.penyusun = kaMeta.penyusun || '';
            ka.jabatanPenyusun = kaMeta.jabatanPenyusun || '';
            ka.namaPenyusun = kaMeta.namaPenyusun || '';
            ka.nipPenyusun = kaMeta.nipPenyusun || '';
            ka.headingStyle = kaMeta.headingStyle || 'huruf';
            ka.showCover = (kaMeta.showCover !== '0');
            ka.showKop = (kaMeta.showKop !== '0');
            ka.showPengesahan = (kaMeta.showPengesahan !== '0');
            ka.showDaftarIsi = (kaMeta.showDaftarIsi !== '0');
            ka.showRingkasan = (kaMeta.showRingkasan !== '0');
            ka.showTtdAkhir = (kaMeta.showTtdAkhir !== '0');
            ka.babNewPage = (kaMeta.babNewPage === '1');
            ka.showFooter = (kaMeta.showFooter !== '0');

            ka.ringkasan = {
                why: rk.why || '',
                whatOutput: rk.whatOutput || '',
                who: rk.who || '',
                whom: rk.whom || '',
                when: rk.when || '',
                where: rk.where || '',
                how: rk.how || '',
                budget: rk.budget || ''
            };

            ka.sections = secOrder.map(function (sk) {
                var sObj = secMap[sk];
                return {
                    judul: sObj.judul,
                    intro: sObj.intro,
                    orientation: sObj.orientation || 'portrait',
                    role: sObj.role || 'normal',
                    tables: sObj.tablesOrder.map(function (tk) { return sObj.tablesMap[tk]; }),
                    subs: sObj.subsOrder.map(function (sbk) {
                        var sbObj = sObj.subsMap[sbk];
                        return {
                            judul: sbObj.judul,
                            isi: sbObj.isi,
                            orientation: sbObj.orientation || 'inherit',
                            tables: sbObj.tablesOrder.map(function (tk2) { return sbObj.tablesMap[tk2]; })
                        };
                    })
                };
            });

            if (jadwalMeta) {
                ka.jadwalModule = {
                    enabled: jadwalMeta.enabled,
                    mode: jadwalMeta.mode,
                    orientation: jadwalMeta.orientation,
                    judul: jadwalMeta.judul,
                    rows: jadwalRows
                };
            }

            if (rabMeta) {
                ka.rabModule = {
                    enabled: rabMeta.enabled,
                    orientation: rabMeta.orientation,
                    judul: rabMeta.judul,
                    catatan: rabMeta.catatan,
                    rows: rabRows
                };
            }

            ka.lampirans = lampOrder.map(function (lk) {
                var lObj = lampMap[lk];
                return {
                    judul: lObj.judul,
                    intro: lObj.intro,
                    outro: lObj.outro,
                    orientation: lObj.orientation || 'portrait',
                    tables: lObj.tablesOrder.map(function (tk) { return lObj.tablesMap[tk]; })
                };
            });

            loadKAFormFromState();
            updatePreview();
        } catch (err) {
            alert('Gagal membaca berkas CSV: ' + err.message);
        }
    };
    reader.readAsText(file, 'UTF-8');
    event.target.value = '';
}
