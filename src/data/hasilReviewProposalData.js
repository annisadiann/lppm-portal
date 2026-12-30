export const SKEMA_PAGU_INITIAL = {
  Terapan: {
    pagu: 100000000,
    disetujui: 60000000,
  },
  Dasar: {
    pagu: 80000000,
    disetujui: 50000000,
  },
  Pengembangan: {
    pagu: 75000000,
    disetujui: 60000000,
  },
};

export const INITIAL_HASIL_REVIEW_PROPOSAL = [
  {
    id: 'hrp-1',
    code: 'PRP-2025-GENAP-0881',
    titleTop: 'Sistem Informasi Pengajuan Proposal Penelitian',
    titleSub: 'Berbasis Web',
    fullTitle: 'Sistem Informasi Pengajuan Proposal Penelitian Berbasis Web',
    dosen: 'Dr. Budi Santoso',
    skema: 'Terapan',
    tahun: '2026/2027',
    danaUsulan: 25000000,
    danaDisetujui: 0,
    skor: 84,
    keputusan: 'Menunggu',
    rincianPoin: [
      {
        label: 'Kebaruan & urgensi',
        desc: 'Relevan dengan kebutuhan tata kelola riset',
        score: 85,
      },
      {
        label: 'Metode & kelayakan',
        desc: 'Metode sesuai, perjelas validasi model',
        score: 82,
      },
      {
        label: 'Potensi luaran & dampak',
        desc: 'Prototipe berpotensi diterapkan mitra',
        score: 85,
      },
    ],
    catatanReviewer:
      'Proposal dinilai layak untuk didanai dengan beberapa perbaikan minor. Perlu dilakukan penyempurnaan pada bagian metodologi, kejelasan tahapan pelaksanaan, serta penyesuaian target luaran. Peneliti diharapkan dapat memastikan publikasi artikel ilmiah dan pengembangan prototipe tercapai sesuai dengan timeline yang telah direncanakan.',
    catatanAdmin: '',
  },
  {
    id: 'hrp-2',
    code: 'PRP-2025-GENAP-0882',
    titleTop: 'Sistem Irigasi Berbasis IoT',
    titleSub: 'untuk Pertanian',
    fullTitle: 'Sistem Irigasi Berbasis IoT untuk Pertanian',
    dosen: 'Dr. Siti Rahayu',
    skema: 'Dasar',
    tahun: '2026/2027',
    danaUsulan: 18000000,
    danaDisetujui: 18000000,
    skor: 78,
    keputusan: 'Diterima',
    rincianPoin: [
      {
        label: 'Kebaruan & urgensi',
        desc: 'Solusi hemat air untuk lahan tadah hujan',
        score: 80,
      },
      {
        label: 'Metode & kelayakan',
        desc: 'Arsitektur LoRaWAN terukur dengan baik',
        score: 76,
      },
      {
        label: 'Potensi luaran & dampak',
        desc: 'Target publikasi Sinta 3 realistis',
        score: 78,
      },
    ],
    catatanReviewer:
      'Metodologi penelitian tersusun sistematis dan anggaran sesuai dengan komponen kebutuhan sensor.',
    catatanAdmin: 'Disetujui sesuai usulan anggaran untuk periode riset aktif.',
  },
  {
    id: 'hrp-3',
    code: 'PRP-2025-GENAP-0883',
    titleTop: 'Pengolahan Limbah Organik',
    titleSub: 'Menjadi Biogas',
    fullTitle: 'Pengolahan Limbah Organik Menjadi Biogas',
    dosen: 'Dr. Andi Pratama',
    skema: 'Terapan',
    tahun: '2026/2027',
    danaUsulan: 30000000,
    danaDisetujui: 0,
    skor: 65,
    keputusan: 'Ditolak',
    rincianPoin: [
      {
        label: 'Kebaruan & urgensi',
        desc: 'Topik cukup baik namun masih bersifat umum',
        score: 68,
      },
      {
        label: 'Metode & kelayakan',
        desc: 'Rincian pengujian reaktor belum lengkap',
        score: 62,
      },
      {
        label: 'Potensi luaran & dampak',
        desc: 'Mitra uji industri belum terlampir',
        score: 65,
      },
    ],
    catatanReviewer:
      'Skor penilaian belum memenuhi ambang batas kelayakan pendanaan. Disarankan melengkapi rancangan uji coba dan surat kesediaan mitra.',
    catatanAdmin: 'Proposal tidak ditetapkan sebagai penerima pendanaan pada periode ini.',
  },
  {
    id: 'hrp-4',
    code: 'PRP-2025-GENAP-0884',
    titleTop: 'Literasi Digital bagi UMKM',
    titleSub: 'di Jakarta',
    fullTitle: 'Literasi Digital bagi UMKM di Jakarta',
    dosen: 'Dewa Santoso, M.M.',
    skema: 'Pengembangan',
    tahun: '2025/2026',
    danaUsulan: 20000000,
    danaDisetujui: 0,
    skor: 88,
    keputusan: 'Menunggu',
    rincianPoin: [
      {
        label: 'Kebaruan & urgensi',
        desc: 'Sangat relevan dengan kebutuhan digitalisasi UMKM',
        score: 90,
      },
      {
        label: 'Metode & kelayakan',
        desc: 'Pendampingan bertahap dengan indikator jelas',
        score: 86,
      },
      {
        label: 'Potensi luaran & dampak',
        desc: 'Modul pelatihan siap dipakai komunitas mitra',
        score: 88,
      },
    ],
    catatanReviewer:
      'Proposal sangat baik dan siap diimplementasikan. Perhatikan ketersediaan sisa pagu skema Pengembangan sebelum penetapan akhir.',
    catatanAdmin: '',
  },
];
