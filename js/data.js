'use strict';

// =====================================================================
// 1. DATA REFERENSI MASTER (17 SATKER PERPUSNAS & 25 SUB-UNSUR SPIP)
// =====================================================================
const SATKER_LIST = [
  { id: 'u01', code: 'BHOKH', name: '1. Biro Hukum, Organisasi, Kerja Sama dan Humas', kk3_1Col: 'L', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2 (Pengelola PM Ortala)' },
  { id: 'u02', code: 'BRENKEU', name: '2. Biro Perencanaan dan Keuangan', kk3_1Col: null, kkScope: 'KK 1, KK 2, KK 3.2, KK 5.1, KK 5.2, KK 6' },
  { id: 'u03', code: 'BSDMU', name: '3. Biro Sumber Daya Manusia dan Umum', kk3_1Col: null, kkScope: 'KK 3.3, KK 7' },
  { id: 'u04', code: 'PUSBINPUS', name: '4. Pusat Pembinaan Pustakawan', kk3_1Col: 'R', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u05', code: 'PUSDATIN', name: '5. Pusat Data dan Informasi', kk3_1Col: 'X', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u06', code: 'PUSDIKLAT', name: '6. Pusat Pendidikan dan Pelatihan', kk3_1Col: 'AD', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u07', code: 'PJIPNN', name: '7. Pusat Jasa Informasi dan Pengelolaan Naskah Nusantara', kk3_1Col: 'AJ', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u08', code: 'PPAMBP', name: '8. Pusat Preservasi dan Alih Media Bahan Perpustakaan', kk3_1Col: 'AP', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u09', code: 'PBPBP', name: '9. Pusat Bibliografi dan Pengolahan Bahan Perpustakaan', kk3_1Col: 'AV', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u10', code: 'DITDPKP', name: '10. Direktorat Deposit dan Pengembangan Koleksi Perpustakaan', kk3_1Col: 'BB', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u11', code: 'DITSA', name: '11. Direktorat Standardisasi dan Akreditasi', kk3_1Col: 'BH', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u12', code: 'P3UK', name: '12. Pusat Pengembangan Perpustakaan Umum dan Khusus', kk3_1Col: 'BN', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u13', code: 'P3SMPT', name: '13. Pusat Pengembangan Perpustakaan Sekolah/Madrasah dan Perguruan Tinggi', kk3_1Col: 'BT', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u14', code: 'PAPBBL', name: '14. Pusat Analisis Perpustakaan dan Pengembangan Budaya Baca', kk3_1Col: 'BZ', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u15', code: 'ITJEN', name: '15. Inspektorat', kk3_1Col: null, kkScope: 'KK 3.4, KK 8/9, Penjaminan Kualitas (PK)' },
  { id: 'u16', code: 'UPT-BK', name: '16. UPT Perpustakaan Proklamator Bung Karno', kk3_1Col: 'CF', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' },
  { id: 'u17', code: 'UPT-BH', name: '17. UPT Perpustakaan Proklamator Bung Hatta', kk3_1Col: 'CL', kkScope: 'KK 3.1, KKE 2.2/2.3, KK 5.2' }
];

// Matriks pemetaan baris parameter di KK PM manual.xlsx (untuk ekspor langsung ke master template)
const EXCEL_PARAM_ROWS = {
  kk3_1: {
    '1.1': [9], '1.2': [15], '1.3': [21, 26, 31, 36], '1.4': [42], '1.5': [48],
    '1.6': [54, 59, 64], '1.7': [70], '1.8': [76, 81], '2.1': [87, 92, 97],
    '2.2': [103, 108, 113, 118, 123], '3.1': [129], '3.2': [135], '3.3': [141],
    '3.4': [147], '3.5': [153], '3.6': [159], '3.7': [165], '3.8': [171],
    '3.9': [177], '3.10': [183], '3.11': [189], '4.1': [195, 200, 205, 210],
    '4.2': [216], '5.1': [222, 227, 232], '5.2': [238, 243]
  },
  kk3_2: {
    '1.1': [8], '1.2': [14], '1.3': [20, 25, 30, 35], '1.4': [41], '1.5': [47],
    '1.6': [53, 58, 63], '1.7': [69], '1.8': [75, 80], '2.1': [86, 91, 96],
    '2.2': [102, 107, 112, 117, 122], '3.1': [128], '3.2': [134], '3.3': [140],
    '3.4': [146], '3.5': [152], '3.6': [158], '3.7': [164], '3.8': [170],
    '3.9': [176], '3.10': [182], '3.11': [188], '4.1': [194, 199, 204, 209],
    '4.2': [215], '5.1': [221, 226, 231], '5.2': [237, 242]
  },
  kk3_3: {
    '1.1': [8], '1.2': [14], '1.3': [20, 25, 30, 35], '1.4': [41], '1.5': [47],
    '1.6': [53, 58, 63], '1.7': [69], '1.8': [75, 80], '2.1': [86, 91, 96],
    '2.2': [102, 107, 112, 117, 122], '3.1': [128], '3.2': [134], '3.3': [140],
    '3.4': [146], '3.5': [152], '3.6': [158], '3.7': [164], '3.8': [170],
    '3.9': [176], '3.10': [182], '3.11': [188], '4.1': [194, 199, 204, 209],
    '4.2': [215], '5.1': [221, 226, 231], '5.2': [237, 242]
  },
  kk3_4: {
    '1.1': [8, 13, 18, 23, 28, 33, 38, 43], '1.2': [49],
    '1.3': [55, 60, 65, 70, 75, 80, 85], '1.4': [91], '1.5': [97],
    '1.6': [103, 108, 113], '1.7': [119], '1.8': [125, 130], '2.1': [136, 141, 146],
    '2.2': [152, 157, 162, 167, 172, 177], '3.1': [183], '3.2': [189], '3.3': [195],
    '3.4': [201], '3.5': [207], '3.6': [213], '3.7': [219], '3.8': [225],
    '3.9': [231], '3.10': [237], '3.11': [243], '4.1': [249, 254, 259, 264, 269],
    '4.2': [275], '5.1': [281, 286, 291], '5.2': [297, 302]
  }
};

const SUBUNSUR_LIST = [
  // UNSUR 1: LINGKUNGAN PENGENDALIAN
  {
    id: '1.1', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Penegakan Integritas dan Nilai Etika',
    tags: ['SPIP', 'MRI', 'IEPK'], metode: 'W/D/O',
    parameter: 'Pimpinan dan pegawai menerapkan aturan perilaku/kode etik, keteladanan pimpinan, serta penegakan disiplin secara konsisten.',
    kriteria: {
      A: 'Aturan perilaku/kode etik telah diinternalisasi secara berkala, keteladanan pimpinan terwujud nyata, dan setiap pelanggaran ditindak tegas serta dievaluasi efektivitasnya.',
      B: 'Aturan perilaku telah ditetapkan, disosialisasikan, dan diterapkan secara konsisten, namun evaluasi berkala atas efektivitas penegakan integritas belum optimal.',
      C: 'Aturan perilaku/kode etik telah ada dan disosialisasikan, tetapi penerapan dan pemantauan kepatuhannya belum merata di seluruh unit.',
      D: 'Aturan perilaku baru sebatas dokumen formal dan belum disosialisasikan secara memadai.',
      E: 'Belum terdapat aturan perilaku/kode etik khusus atau belum ada upaya penegakan integritas.'
    }
  },
  {
    id: '1.2', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Komitmen terhadap Kompetensi',
    tags: ['SPIP', 'MRI'], metode: 'W/D',
    parameter: 'Unit kerja mengidentifikasi standar kompetensi jabatan, analisis kesenjangan kompetensi, dan menyelenggarakan pengembangan SDM sesuai kebutuhan.',
    kriteria: {
      A: 'Standar kompetensi seluruh jabatan tersedia, pemetaan kesenjangan (gap) dilakukan berkala, dan program pengembangan kompetensi terbukti meningkatkan kinerja unit.',
      B: 'Standar kompetensi dan pemetaan kebutuhan diklat telah disusun dan dilaksanakan secara konsisten sesuai rencana pengembangan kompetensi.',
      C: 'Standar kompetensi telah ada namun pemenuhan pengembangan kompetensi masih bersifat insidental.',
      D: 'Standar kompetensi jabatan belum lengkap dan pengembangan SDM belum terencana.',
      E: 'Belum terdapat standar kompetensi jabatan maupun program peningkatan kompetensi.'
    }
  },
  {
    id: '1.3', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Kepemimpinan yang Kondusif',
    tags: ['SPIP', 'MRI', 'IEPK'], metode: 'W/D',
    parameter: 'Pimpinan mempertimbangkan risiko dalam pengambilan keputusan, mendorong pengelolaan kinerja berbasis data, dan responsif terhadap masukan/temuan.',
    kriteria: {
      A: 'Pimpinan selalu berbasis manajemen risiko dalam setiap keputusan strategis, membangun budaya kinerja terbuka, dan seluruh rekomendasi perbaikan ditindaklanjuti tepat waktu.',
      B: 'Pimpinan mempertimbangkan analisis risiko dalam pengambilan keputusan utama dan aktif memantau capaian kinerja unit secara berkala.',
      C: 'Pimpinan telah berupaya membangun iklim kerja kondusif, namun pertimbangan risiko dalam pengambilan keputusan belum terdokumentasi konsisten.',
      D: 'Pengambilan keputusan masih cenderung reaktif dan belum memanfaatkan informasi pengendalian intern.',
      E: 'Gaya kepemimpinan belum mendukung penerapan pengendalian intern maupun pengelolaan risiko.'
    }
  },
  {
    id: '1.4', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Pembentukan Struktur Organisasi yang Sesuai dengan Kebutuhan',
    tags: ['SPIP', 'MRI'], metode: 'W/D',
    parameter: 'Struktur organisasi, tugas pokok, fungsi, dan analisis beban kerja (ABK) telah ditetapkan sesuai mandat regulasi serta dievaluasi berkala.',
    kriteria: {
      A: 'Struktur organisasi, peta proses bisnis, dan ABK selaras dengan mandat strategis serta dievaluasi dan disesuaikan secara berkala.',
      B: 'Struktur organisasi dan uraian tugas telah ditetapkan jelas, didukung peta jabatan dan ABK yang memadai.',
      C: 'Struktur organisasi dan uraian tugas telah ada, namun terdapat tumpang tindih peran atau ketidaksesuaian beban kerja.',
      D: 'Struktur organisasi tersedia tetapi uraian tugas dan analisis beban kerja belum diperbarui.',
      E: 'Struktur organisasi dan pembagian tugas tidak jelas atau belum ditetapkan secara formal.'
    }
  },
  {
    id: '1.5', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Pendelegasian Wewenang dan Tanggung Jawab yang Tepat',
    tags: ['SPIP', 'MRI'], metode: 'W/D',
    parameter: 'Pendelegasian wewenang (otorisasi, penandatanganan, pengelolaan anggaran/BMN) ditetapkan secara tertulis dengan batasan jelas dan dipertanggungjawabkan.',
    kriteria: {
      A: 'Pendelegasian wewenang ditetapkan formal dengan mekanisme akuntabilitas yang jelas, dipahami pelaksana, dan dievaluasi efektivitasnya.',
      B: 'Pendelegasian wewenang telah ditetapkan secara tertulis (SK/SOP) dan dilaksanakan sesuai batasan kewenangan.',
      C: 'Pendelegasian wewenang telah ada namun dalam praktiknya masih terjadi keraguan batasan kewenangan.',
      D: 'Pendelegasian wewenang sebagian besar bersifat lisan/informal tanpa penetapan tertulis.',
      E: 'Tidak terdapat kejelasan pendelegasian wewenang dan tanggung jawab.'
    }
  },
  {
    id: '1.6', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Penyusunan dan Penerapan Kebijakan yang Sehat tentang Pembinaan SDM',
    tags: ['SPIP', 'IEPK'], metode: 'W/D',
    parameter: 'Kebijakan rekrutmen, penempatan, mutasi, penilaian kinerja (SKP), penghargaan, dan sanksi dijalankan secara objektif dan transparan.',
    kriteria: {
      A: 'Seluruh siklus manajemen SDM diterapkan secara objektif berbasis sistem merit dan dievaluasi dampaknya terhadap kinerja.',
      B: 'Kebijakan pembinaan SDM telah diterapkan konsisten sesuai peraturan kepegawaian.',
      C: 'Kebijakan pembinaan SDM telah ada namun penerapan sistem penghargaan/sanksi belum optimal.',
      D: 'Penerapan pembinaan SDM masih sebatas pemenuhan administrasi kepegawaian rutin.',
      E: 'Belum terdapat kebijakan pembinaan SDM yang terstruktur di unit kerja.'
    }
  },
  {
    id: '1.7', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Perwujudan Peran Aparat Pengawasan Intern Pemerintah (APIP) yang Efektif',
    tags: ['SPIP', 'MRI', 'IEPK'], metode: 'W/D',
    parameter: 'Unit kerja memanfaatkan layanan konsultansi (consulting) dan penjaminan kualitas (assurance) Inspektorat serta menindaklanjuti rekomendasi tepat waktu.',
    kriteria: {
      A: 'Kemitraan strategis dengan Inspektorat berjalan sangat efektif dan 100% rekomendasi ditindaklanjuti tuntas sebelum tenggat waktu.',
      B: 'Unit kerja aktif berkoordinasi dengan APIP dan menindaklanjuti sebagian besar rekomendasi secara tepat waktu.',
      C: 'Hubungan dengan APIP berjalan normatif saat ada penugasan audit/reviu, dan tindak lanjut masih perlu pemantauan.',
      D: 'Pemanfaatan peran konsultansi APIP masih minim dan terdapat tunggakan tindak lanjut rekomendasi.',
      E: 'Belum terjalin koordinasi efektif dengan APIP dalam penguatan pengendalian intern.'
    }
  },
  {
    id: '1.8', unsur: '1', unsurName: 'Lingkungan Pengendalian',
    title: 'Hubungan Kerja yang Baik dengan Instansi Pemerintah Terkait',
    tags: ['SPIP'], metode: 'W/D',
    parameter: 'Terdapat mekanisme koordinasi, pertukaran data, dan sinergi program yang efektif dengan unit kerja internal maupun instansi eksternal terkait.',
    kriteria: {
      A: 'Sinergi dan pertukaran informasi lintas unit/instansi terlembagakan dengan baik (MoU/PKS/forum rutin) dan mempercepat capaian sasaran.',
      B: 'Koordinasi dengan unit/instansi terkait berjalan lancar dan terjadwal untuk mendukung pelaksanaan tugas.',
      C: 'Koordinasi dilakukan apabila terdapat kebutuhan mendesak atau kegiatan bersama tertentu saja.',
      D: 'Komunikasi lintas unit/instansi masih sering terkendala ego sektoral atau keterlambatan informasi.',
      E: 'Belum terbangun mekanisme hubungan kerja dan koordinasi yang memadai.'
    }
  },

  // UNSUR 2: PENILAIAN RISIKO
  {
    id: '2.1', unsur: '2', unsurName: 'Penilaian Risiko',
    title: 'Identifikasi Risiko',
    tags: ['SPIP', 'MRI', 'IEPK'], metode: 'W/D',
    parameter: 'Unit kerja mengidentifikasi seluruh risiko strategis dan operasional (termasuk risiko kecurangan/fraud) secara partisipatif.',
    kriteria: {
      A: 'Register risiko mencakup seluruh sasaran strategis & operasional (termasuk risiko fraud), disusun partisipatif, dan dimutakhirkan berkala.',
      B: 'Register risiko telah disusun lengkap mencakup penyebab, dampak, dan pemilik risiko sesuai pedoman manajemen risiko.',
      C: 'Identifikasi risiko telah dilakukan namun belum mencakup seluruh proses bisnis utama atau risiko kecurangan.',
      D: 'Identifikasi risiko baru dilakukan secara formalitas tanpa melibatkan pemilik proses bisnis.',
      E: 'Unit kerja belum melakukan identifikasi risiko atas sasaran/kegiatannya.'
    }
  },
  {
    id: '2.2', unsur: '2', unsurName: 'Penilaian Risiko',
    title: 'Analisis Risiko',
    tags: ['SPIP', 'MRI', 'IEPK'], metode: 'W/D',
    parameter: 'Unit kerja melakukan analisis tingkat kemungkinan dan dampak risiko, menentukan selera risiko, serta menyusun Rencana Tindak Pengendalian (RTP).',
    kriteria: {
      A: 'Analisis risiko (inherent & residual risk) menghasilkan peta risiko akurat dan seluruh RTP terintegrasi dalam rencana kerja.',
      B: 'Seluruh risiko teridentifikasi telah dianalisis skor kemungkinan dan dampaknya serta memiliki RTP yang jelas.',
      C: 'Analisis risiko telah dilakukan namun penentuan kriteria kemungkinan/dampak belum konsisten.',
      D: 'Analisis risiko dilakukan tanpa penetapan prioritas risiko maupun rencana mitigasi yang terukur.',
      E: 'Belum dilakukan analisis risiko atas risiko-risiko yang ada.'
    }
  },

  // UNSUR 3: KEGIATAN PENGENDALIAN
  {
    id: '3.1', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Reviu atas Kinerja Instansi Pemerintah',
    tags: ['SPIP', 'MRI'], metode: 'W/D',
    parameter: 'Pimpinan melakukan reviu berkala atas capaian kinerja dan realisasi anggaran dibandingkan target serta mengambil langkah korektif.',
    kriteria: {
      A: 'Reviu kinerja dilakukan berkala berbasis data akurat, menghasilkan keputusan korektif terpantau tuntas, dan meningkatkan capaian.',
      B: 'Reviu kinerja dilaksanakan rutin setiap triwulan dan didokumentasikan dalam risalah rapat beserta tindak lanjutnya.',
      C: 'Reviu kinerja dilaksanakan namun belum rutin atau tindak lanjut hambatan belum dipantau konsisten.',
      D: 'Reviu kinerja hanya dilakukan di akhir tahun saat penyusunan laporan kinerja.',
      E: 'Belum terdapat mekanisme reviu kinerja secara terstruktur.'
    }
  },
  {
    id: '3.2', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Pembinaan Sumber Daya Manusia',
    tags: ['SPIP'], metode: 'W/D',
    parameter: 'Kegiatan pengendalian operasional dilaksanakan untuk memastikan ketersediaan, penempatan, dan pembinaan kompetensi SDM.',
    kriteria: {
      A: 'Perencanaan kebutuhan, penempatan, kaderisasi, dan pembinaan kinerja SDM berjalan terpadu dan dievaluasi efektivitasnya.',
      B: 'Pembinaan SDM dan pemantauan kinerja individu dilaksanakan secara konsisten sesuai rencana kerja.',
      C: 'Pembinaan SDM telah berjalan namun belum sepenuhnya dikaitkan dengan kebutuhan pengendalian proses bisnis.',
      D: 'Kegiatan pembinaan SDM bersifat rutin administratif tanpa evaluasi efektivitas.',
      E: 'Belum ada kegiatan pengendalian khusus terkait pembinaan SDM.'
    }
  },
  {
    id: '3.3', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Pengendalian atas Pengelolaan Sistem Informasi',
    tags: ['SPIP', 'MRI'], metode: 'W/D/O',
    parameter: 'Pengendalian umum (akses user, backup data, keamanan siber) dan pengendalian aplikasi diterapkan pada sistem informasi layanan maupun administrasi.',
    kriteria: {
      A: 'Pengendalian umum dan aplikasi berjalan optimal (otorisasi berjenjang, backup terjadwal, uji keamanan, SOP DRP) dan diaudit berkala.',
      B: 'Pengaturan hak akses pengguna, pencadangan data (backup), dan pemeliharaan aplikasi dilaksanakan konsisten sesuai SOP.',
      C: 'Pengendalian akses dan backup telah dilakukan namun dokumentasi SOP dan pemantauan log aktivitas belum rutin.',
      D: 'Pengelolaan sistem informasi masih bergantung pada individu tertentu tanpa prosedur baku.',
      E: 'Belum diterapkan pengendalian memadai atas pengelolaan sistem informasi.'
    }
  },
  {
    id: '3.4', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Pengendalian Fisik atas Aset',
    tags: ['SPIP', 'MRI'], metode: 'W/D/O',
    parameter: 'Aset negara (koleksi perpustakaan, gedung, perangkat TI, kendaraan, persediaan) diamankan secara fisik dan dicocokkan (stock opname) berkala.',
    kriteria: {
      A: 'Seluruh aset strategis dan koleksi diamankan fisik secara ketat, dilakukan stock opname berkala, dan 100% cocok dengan pembukuan.',
      B: 'Pengamanan fisik aset dan inventarisasi/stock opname berkala dilaksanakan konsisten serta terdokumentasi.',
      C: 'Pengamanan fisik aset telah ada namun inventarisasi berkala atau pembaruan DBR belum menyeluruh.',
      D: 'Pengamanan fisik aset masih terbatas pada penguncian standar tanpa pencocokan berkala.',
      E: 'Belum terdapat pengendalian fisik yang memadai atas aset dan persediaan.'
    }
  },
  {
    id: '3.5', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Penetapan dan Reviu atas Indikator dan Ukuran Kinerja',
    tags: ['SPIP', 'MRI'], metode: 'W/D',
    parameter: 'Indikator kinerja utama dan kegiatan ditetapkan secara SMART, dilengkapi manual IKU, serta direviu validitas datanya secara berkala.',
    kriteria: {
      A: 'Seluruh indikator kinerja memenuhi kriteria SMART, memiliki manual IKU lengkap, dan validitas data diverifikasi berkala.',
      B: 'Indikator dan ukuran kinerja telah ditetapkan jelas beserta definisi operasionalnya dan direviu periodik.',
      C: 'Indikator kinerja telah ditetapkan namun beberapa ukuran kinerja belum dilengkapi manual yang rinci.',
      D: 'Indikator kinerja masih bersifat administratif/input dan jarang direviu relevansinya.',
      E: 'Belum terdapat penetapan indikator dan ukuran kinerja yang terukur.'
    }
  },
  {
    id: '3.6', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Pemisahan Fungsi',
    tags: ['SPIP', 'IEPK'], metode: 'W/D/O',
    parameter: 'Tugas dan tanggung jawab utama (otorisasi, pelaksanaan, pencatatan, penyimpanan) dipisahkan di antara pegawai berbeda.',
    kriteria: {
      A: 'Pemisahan fungsi berjalan ketat pada seluruh transaksi keuangan, pengadaan, dan BMN tanpa perangkapan fungsi berisiko.',
      B: 'Pemisahan fungsi utama (PPK, PPSPM, Bendahara, Pengurus Barang) telah ditetapkan formal dan dijalankan sesuai ketentuan.',
      C: 'Pemisahan fungsi telah ditetapkan namun pada beberapa proses operasional masih terjadi perangkapan tugas.',
      D: 'Pemisahan fungsi belum diatur tegas dalam prosedur operasional.',
      E: 'Satu orang mengendalikan seluruh tahapan transaksi dari awal hingga pencatatan.'
    }
  },
  {
    id: '3.7', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Otorisasi atas Transaksi dan Kejadian yang Penting',
    tags: ['SPIP', 'IEPK'], metode: 'W/D',
    parameter: 'Setiap transaksi keuangan, pengadaan, dan kejadian penting diverifikasi kelengkapannya dan disetujui pejabat berwenang.',
    kriteria: {
      A: 'Seluruh transaksi melalui verifikasi berlapis dan persetujuan pejabat berwenang dengan jejak audit 100% lengkap.',
      B: 'Transaksi dan kegiatan penting telah diotorisasi oleh pejabat berwenang berdasarkan dokumen pendukung sah.',
      C: 'Otorisasi transaksi berjalan umum, namun terkadang kelengkapan dokumen disusulkan setelah kegiatan berjalan.',
      D: 'Proses otorisasi belum seragam dan sering melewati tahapan verifikasi.',
      E: 'Transaksi dilaksanakan tanpa mekanisme otorisasi yang jelas.'
    }
  },
  {
    id: '3.8', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Pencatatan yang Akurat dan Tepat Waktu atas Transaksi dan Kejadian',
    tags: ['SPIP'], metode: 'W/D',
    parameter: 'Seluruh transaksi keuangan, BMN, dan kejadian operasional dicatat secara akurat dan dibukukan tepat waktu pada sistem (SAKTI).',
    kriteria: {
      A: 'Pencatatan transaksi dilakukan real-time/tepat waktu, akurat, dan direkonsiliasi rutin sehingga nihil selisih.',
      B: 'Transaksi dicatat akurat dan tepat waktu sesuai standar akuntansi pemerintahan serta direkonsiliasi bulanan.',
      C: 'Pencatatan transaksi telah dilakukan namun masih sering terjadi keterlambatan input atau koreksi jurnal.',
      D: 'Pencatatan transaksi belum tertib dan sering tertunda.',
      E: 'Tidak terdapat sistem pencatatan transaksi yang akurat dan tepat waktu.'
    }
  },
  {
    id: '3.9', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Pembatasan Akses atas Sumber Daya dan Pencatatannya',
    tags: ['SPIP', 'IEPK'], metode: 'W/D/O',
    parameter: 'Akses fisik ke ruang penyimpanan aset/arsip vital serta akses logis ke aplikasi dibatasi hanya kepada petugas berwenang.',
    kriteria: {
      A: 'Pembatasan akses fisik dan digital diterapkan ketat dengan log akses terpantau dan serah terima akses mutasi otomatis.',
      B: 'Akses ke ruang penyimpanan berharga, kas, BMN, dan sistem informasi dibatasi hanya bagi pegawai berwenang.',
      C: 'Pembatasan akses telah ada namun pencabutan hak akses pegawai mutasi terkadang terlambat.',
      D: 'Pembatasan akses masih longgar dan belum terdokumentasi.',
      E: 'Tidak terdapat pembatasan akses atas sumber daya maupun pencatatannya.'
    }
  },
  {
    id: '3.10', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Akuntabilitas terhadap Sumber Daya dan Pencatatannya',
    tags: ['SPIP'], metode: 'W/D',
    parameter: 'Penanggung jawab atas penyimpanan, penggunaan, dan pencatatan sumber daya ditetapkan jelas dan dipertanggungjawabkan periodik.',
    kriteria: {
      A: 'Pertanggungjawaban sumber daya dilakukan berkala melalui rekonsiliasi independen dan selisih ditindaklanjuti tuntas.',
      B: 'Penanggung jawab sumber daya ditetapkan jelas (SK/BAP) dan menyampaikan laporan pertanggungjawaban periodik.',
      C: 'Penanggung jawab sumber daya telah ditunjuk namun pencocokan berkala fisik dan catatan belum konsisten.',
      D: 'Akuntabilitas sumber daya hanya diperiksa saat pergantian pejabat/pengurus barang.',
      E: 'Tidak jelas siapa yang bertanggung jawab atas sumber daya dan pencatatannya.'
    }
  },
  {
    id: '3.11', unsur: '3', unsurName: 'Kegiatan Pengendalian',
    title: 'Dokumentasi yang Baik atas SPI serta Transaksi dan Kejadian Penting',
    tags: ['SPIP'], metode: 'W/D',
    parameter: 'Seluruh kebijakan, SOP makro/mikro, register risiko, serta bukti transaksi terdokumentasi rapi, mutakhir, dan mudah ditelusuri.',
    kriteria: {
      A: 'Seluruh SOP, kebijakan pengendalian, dan arsip transaksi terdokumentasi lengkap secara e-arsip dan dimutakhirkan berkala.',
      B: 'SOP proses bisnis utama dan bukti transaksi penting telah terdokumentasi lengkap dan tersimpan tertib.',
      C: 'Dokumentasi SOP dan transaksi tersedia namun sebagian SOP belum diperbarui mengikuti perubahan aplikasi/regulasi.',
      D: 'Dokumentasi SOP dan arsip transaksi tersebar dan sulit ditelusuri.',
      E: 'Belum tersedia dokumentasi SOP maupun pengarsipan transaksi yang memadai.'
    }
  },

  // UNSUR 4: INFORMASI DAN KOMUNIKASI
  {
    id: '4.1', unsur: '4', unsurName: 'Informasi dan Komunikasi',
    title: 'Informasi',
    tags: ['SPIP', 'MRI'], metode: 'W/D',
    parameter: 'Unit kerja mengidentifikasi, mengolah, dan menyajikan informasi operasional dan keuangan yang relevan, andal, dan tepat waktu.',
    kriteria: {
      A: 'Sistem informasi menyajikan data operasional, keuangan, dan risiko secara akurat, terintegrasi, dan dimanfaatkan pimpinan.',
      B: 'Informasi relevan untuk pengambilan keputusan tersedia tepat waktu dan akurat melalui sistem informasi maupun laporan.',
      C: 'Informasi tersedia namun sering memerlukan kompilasi manual sehingga penyajiannya agak terlambat.',
      D: 'Kualitas dan ketepatan waktu informasi masih sering terkendala perbedaan data antar bagian.',
      E: 'Belum tersedia sistem penyediaan informasi yang andal.'
    }
  },
  {
    id: '4.2', unsur: '4', unsurName: 'Informasi dan Komunikasi',
    title: 'Komunikasi',
    tags: ['SPIP', 'MRI', 'IEPK'], metode: 'W/D/O',
    parameter: 'Saluran komunikasi internal (rapat berkala, portal) dan eksternal (pengaduan masyarakat/WBS, PPID) berjalan efektif.',
    kriteria: {
      A: 'Komunikasi internal dan eksternal (termasuk kanal pengaduan/WBS dan PPID) berjalan dua arah secara efektif dan ditindaklanjuti.',
      B: 'Saluran komunikasi internal dan kanal pengaduan/layanan informasi publik berjalan aktif sesuai standar layanan.',
      C: 'Saluran komunikasi tersedia namun pemantauan tindak lanjut pengaduan/masukan belum terdokumentasi rapi.',
      D: 'Komunikasi masih bersifat satu arah dan saluran pengaduan belum dikelola optimal.',
      E: 'Belum terdapat saluran komunikasi internal maupun eksternal yang efektif.'
    }
  },

  // UNSUR 5: PEMANTAUAN PENGENDALIAN INTERN
  {
    id: '5.1', unsur: '5', unsurName: 'Pemantauan Pengendalian Intern',
    title: 'Pemantauan Berkelanjutan (Ongoing Monitoring)',
    tags: ['SPIP', 'MRI'], metode: 'W/D',
    parameter: 'Atasan langsung melakukan supervisi melekat, verifikasi berjenjang, dan pemantauan rutin atas pelaksanaan tugas sehari-hari.',
    kriteria: {
      A: 'Pemantauan melekat oleh atasan langsung terintegrasi dalam alur kerja harian/sistem dan menghasilkan perbaikan segera.',
      B: 'Supervisi berjenjang dan pemantauan rutin atas pelaksanaan kegiatan dan RTP dilakukan secara konsisten.',
      C: 'Pemantauan berkelanjutan dilakukan namun belum terdokumentasi sistematis dalam catatan supervisi.',
      D: 'Supervisi atasan langsung hanya dilakukan apabila terjadi permasalahan mendesak.',
      E: 'Tidak terdapat pemantauan berkelanjutan dalam pelaksanaan kegiatan sehari-hari.'
    }
  },
  {
    id: '5.2', unsur: '5', unsurName: 'Pemantauan Pengendalian Intern',
    title: 'Evaluasi Terpisah (Separate Evaluation)',
    tags: ['SPIP', 'MRI', 'IEPK'], metode: 'W/D',
    parameter: 'Unit kerja melaksanakan Penilaian Mandiri (PM) SPIP/MRI, evaluasi SAKIP, atau menindaklanjuti hasil evaluasi Inspektorat/BPKP.',
    kriteria: {
      A: 'Evaluasi terpisah (PM SPIP, evaluasi SAKIP, audit intern) dilaksanakan objektif berkala dan seluruh rekomendasi ditindaklanjuti 100%.',
      B: 'Evaluasi terpisah dilaksanakan sesuai jadwal tahunan dan hasilnya dituangkan dalam rencana tindak perbaikan.',
      C: 'Evaluasi terpisah dilakukan namun tindak lanjut atas temuan/area perbaikan belum sepenuhnya tuntas.',
      D: 'Evaluasi terpisah baru dilakukan sebatas pemenuhan kewajiban pelaporan tahunan.',
      E: 'Belum pernah dilakukan evaluasi terpisah atas efektivitas pengendalian intern.'
    }
  }
];

const KLUSTER_AOI = [
  'Belum ada kebijakan / SOP / pedoman formal',
  'Kebijakan / SOP sudah ada namun belum dimutakhirkan',
  'Implementasi / sosialisasi belum merata di seluruh pegawai',
  'Dokumentasi / bukti dukung pelaksanaan belum lengkap',
  'Pemantauan dan evaluasi berkala belum optimal',
  'Kualitas perumusan indikator / target / register risiko belum SMART'
];

const KLUSTER_PENYEBAB = [
  'Keterbatasan pemahaman / kompetensi SDM pelaksana',
  'Kurangnya koordinasi lintas tim / bagian',
  'Beban kerja tinggi / keterbatasan jumlah SDM',
  'Dukungan aplikasi / sistem informasi belum terintegrasi',
  'Belum adanya jadwal pemantauan rutin dari pimpinan unit'
];

const GRADE_SCORE = { A: 5, B: 4, C: 3, D: 2, E: 1 };

