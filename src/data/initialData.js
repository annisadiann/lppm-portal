export const ACADEMIC_YEARS = ['2026/2027', '2025/2026'];

export const INSTRUMENT_OPTIONS = {
  dasar: [
    'Rubrik 10 Kriteria Penilaian Fundamental Riset',
    'Rubrik Penilaian Reviewer Umum',
    'Rubrik 8 Kriteria Riset Dasar Eksploratif',
  ],
  terapan: [
    'Rubrik 12 Kriteria Kesiapterapan Teknologi',
    'Rubrik Penilaian Reviewer Umum',
    'Rubrik 10 Kriteria Inovasi Produk Terapan',
  ],
  pengembangan: [
    'Rubrik 14 Kriteria Hilirisasi & Valuasi Komersial',
    'Rubrik Penilaian Reviewer Umum',
    'Rubrik 12 Kriteria Komersialisasi & Paten Industri',
  ],
};

export const SCHEME_TEMPLATES = [
  {
    key: 'dasar',
    number: 1,
    name: 'Penelitian Dasar',
    defaultInstrument: INSTRUMENT_OPTIONS.dasar[0],
  },
  {
    key: 'terapan',
    number: 2,
    name: 'Penelitian Terapan',
    defaultInstrument: INSTRUMENT_OPTIONS.terapan[0],
  },
  {
    key: 'pengembangan',
    number: 3,
    name: 'Penelitian Pengembangan',
    defaultInstrument: INSTRUMENT_OPTIONS.pengembangan[0],
  },
];

// Initial dataset matching Group 1.png (Gelombang 2 BARU + Gelombang 1 Ditutup)
export const INITIAL_WAVES_PREVIEW = [
  {
    id: 'wave-2',
    nama: 'Gelombang 2',
    tahunAkademik: '2026/2027',
    tanggalMulai: '2026-10-15',
    batasAkhir: '2026-10-30',
    status: 'Dibuka',
    isNew: false,
    subtitle: '',
    skema: [
      {
        key: 'dasar',
        number: 1,
        name: 'Penelitian Dasar',
        pagu: 600000000,
        instrumen: 'Rubrik 10 Kriteria Penilaian Fundamental Riset',
      },
      {
        key: 'terapan',
        number: 2,
        name: 'Penelitian Terapan',
        pagu: 720000000,
        instrumen: 'Rubrik 12 Kriteria Kesiapterapan Teknologi',
      },
      {
        key: 'pengembangan',
        number: 3,
        name: 'Penelitian Pengembangan',
        pagu: 800000000,
        instrumen: 'Rubrik 14 Kriteria Hilirisasi & Valuasi Komersial',
      },
    ],
  },
  {
    id: 'wave-1',
    nama: 'Gelombang 1',
    tahunAkademik: '2026/2027',
    tanggalMulai: '2026-08-01',
    batasAkhir: '2026-08-31',
    status: 'Ditutup',
    isNew: false,
    subtitle: 'Ditutup otomatis',
    skema: [
      {
        key: 'dasar',
        number: 1,
        name: 'Penelitian Dasar',
        pagu: 550000000,
        instrumen: 'Rubrik 10 Kriteria Penilaian Fundamental Riset',
      },
      {
        key: 'terapan',
        number: 2,
        name: 'Penelitian Terapan',
        pagu: 650000000,
        instrumen: 'Rubrik 12 Kriteria Kesiapterapan Teknologi',
      },
      {
        key: 'pengembangan',
        number: 3,
        name: 'Penelitian Pengembangan',
        pagu: 750000000,
        instrumen: 'Rubrik 14 Kriteria Hilirisasi & Valuasi Komersial',
      },
    ],
  },
  {
    id: 'wave-2025-2',
    nama: 'Gelombang 2',
    tahunAkademik: '2025/2026',
    tanggalMulai: '2025-10-01',
    batasAkhir: '2025-10-31',
    status: 'Ditutup',
    isNew: false,
    subtitle: 'Ditutup otomatis',
    skema: [
      {
        key: 'dasar',
        number: 1,
        name: 'Penelitian Dasar',
        pagu: 500000000,
        instrumen: 'Rubrik 10 Kriteria Penilaian Fundamental Riset',
      },
      {
        key: 'terapan',
        number: 2,
        name: 'Penelitian Terapan',
        pagu: 650000000,
        instrumen: 'Rubrik 12 Kriteria Kesiapterapan Teknologi',
      },
      {
        key: 'pengembangan',
        number: 3,
        name: 'Penelitian Pengembangan',
        pagu: 700000000,
        instrumen: 'Rubrik 14 Kriteria Hilirisasi & Valuasi Komersial',
      },
    ],
  },
  {
    id: 'wave-2025-1',
    nama: 'Gelombang 1',
    tahunAkademik: '2025/2026',
    tanggalMulai: '2025-08-01',
    batasAkhir: '2025-08-31',
    status: 'Ditutup',
    isNew: false,
    subtitle: 'Ditutup otomatis',
    skema: [
      {
        key: 'dasar',
        number: 1,
        name: 'Penelitian Dasar',
        pagu: 450000000,
        instrumen: 'Rubrik 10 Kriteria Penilaian Fundamental Riset',
      },
      {
        key: 'terapan',
        number: 2,
        name: 'Penelitian Terapan',
        pagu: 550000000,
        instrumen: 'Rubrik 12 Kriteria Kesiapterapan Teknologi',
      },
      {
        key: 'pengembangan',
        number: 3,
        name: 'Penelitian Pengembangan',
        pagu: 650000000,
        instrumen: 'Rubrik 14 Kriteria Hilirisasi & Valuasi Komersial',
      },
    ],
  },
];

export const INITIAL_WAVES_TESTING = [
  INITIAL_WAVES_PREVIEW[1],
  INITIAL_WAVES_PREVIEW[2],
  INITIAL_WAVES_PREVIEW[3],
];

// ==========================================================================
// RUBRIK PENILAIAN DATA (Html -> Body, Body-1, Group 10-14)
// ==========================================================================
const DEFAULT_CHOICES_SESUAI = [
  { text: 'Sangat Sesuai', score: 5 },
  { text: 'Sesuai', score: 4 },
  { text: 'Cukup Sesuai', score: 3 },
  { text: 'Kurang Sesuai', score: 2 },
  { text: 'Tidak Sesuai', score: 1 },
];

export const INITIAL_RUBRICS_PROPOSAL = [
  {
    id: 'rub-prop-1',
    nama: 'Rubrik Penilaian Reviewer Umum',
    digunakanDi: null,
    isHighlighted: false,
    questions: [
      {
        id: 'q-p1',
        text: 'Kesesuaian metode dengan tujuan penelitian',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
      {
        id: 'q-p2',
        text: 'Kebaruan dan orisinalitas penelitian',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
  {
    id: 'rub-prop-2',
    nama: 'Rubrik 10 Kriteria Penilaian Fundamental Riset',
    digunakanDi: 'Gelombang 2',
    questionCountOverride: 10,
    isHighlighted: false,
    questions: [
      {
        id: 'q-f1',
        text: 'Kejelasan perumusan masalah fundamental riset',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
  {
    id: 'rub-prop-3',
    nama: 'Rubrik 12 Kriteria Kesiapterapan Teknologi',
    digunakanDi: 'Gelombang 2',
    questionCountOverride: 12,
    isHighlighted: false,
    questions: [
      {
        id: 'q-t1',
        text: 'Tingkat kesiapterapan teknologi (TKT) usulan',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
  {
    id: 'rub-prop-4',
    nama: 'Rubrik 14 Kriteria Hilirisasi & Valuasi Komersial',
    digunakanDi: 'Gelombang 2',
    questionCountOverride: 14,
    isHighlighted: false,
    questions: [
      {
        id: 'q-h1',
        text: 'Potensi hilirisasi dan kesiapan mitra industri',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
];

export const INITIAL_RUBRICS_PENELITIAN = [
  {
    id: 'rub-pen-1',
    nama: 'Rubrik Penilaian Laporan Kemajuan',
    digunakanDi: null,
    isHighlighted: false,
    questions: [
      {
        id: 'q-m1',
        text: 'Kesesuaian pelaksanaan dengan proposal',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
      {
        id: 'q-m2',
        text: 'Capaian luaran dan kesesuaian jadwal riset',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
  {
    id: 'rub-pen-2',
    nama: 'Rubrik Monitoring Penelitian Dasar',
    digunakanDi: 'Gelombang 2',
    questionCountOverride: 6,
    isHighlighted: false,
    questions: [
      {
        id: 'q-md1',
        text: 'Ketercapaian target luaran publikasi ilmiah',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
  {
    id: 'rub-pen-3',
    nama: 'Rubrik Monitoring Penelitian Terapan',
    digunakanDi: 'Gelombang 2',
    questionCountOverride: 8,
    isHighlighted: false,
    questions: [
      {
        id: 'q-mt1',
        text: 'Progres pengujian prototipe di lingkungan relevan',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
  {
    id: 'rub-pen-4',
    nama: 'Rubrik Monitoring Penelitian Pengembangan',
    digunakanDi: 'Gelombang 2',
    questionCountOverride: 10,
    isHighlighted: false,
    questions: [
      {
        id: 'q-mp1',
        text: 'Realisasi kerja sama dan uji komersialisasi mitra',
        choices: DEFAULT_CHOICES_SESUAI.map((c) => ({ ...c })),
      },
    ],
  },
];

// ==========================================================================
// LAPORAN: RINGKASAN PROPOSAL DATA (Group 5 & Group 6)
// ==========================================================================
export const PROPOSAL_SUMMARY_BY_YEAR_WAVE = {
  '2026/2027': {
    'Gelombang 1': {
      totalProposal: 45,
      skema: [
        { label: 'Skema Dasar', count: 20, color: '#153799' },
        { label: 'Skema Terapan', count: 15, color: '#4a71e0' },
        { label: 'Skema Pengembangan', count: 10, color: '#97aeed' },
      ],
      topProdi: [
        { rank: 1, name: 'S1 Teknik Informatika', count: 10 },
        { rank: 2, name: 'S1 Teknik Sipil', count: 9 },
        { rank: 3, name: 'S1 Teknik Elektro', count: 8 },
        { rank: 4, name: 'S1 Hukum', count: 7 },
      ],
      bottomProdi: [
        { rank: 5, name: 'S1 Desain Komunikasi Visual', count: 6 },
        { rank: 6, name: 'S1 Manajemen', count: 3 },
        { rank: 7, name: 'S1 Hubungan Internasional', count: 2 },
        { rank: 8, name: 'S1 Akuntansi', count: 1 },
      ],
      dosenBelumMengajukan: [
        'Dr. Budi Santoso, M.T.',
        'Dr. Ratna Wulandari, S.Si., M.Sc.',
        'Ir. Agus Nugroho, M.Sc., Ph.D.',
        'Fitria Permatasari, S.Ds., M.Sn.',
        'Bayu Mahendra, M.Kom.',
        'Dr. Hendra Gunawan',
        'Siti Aminah, M.Kom.',
        'Rahmat Hidayat, M.T.',
        'Dewi Sartika, M.Si.',
        'Ahmad Fauzi, Ph.D.',
        'Dr. Rina Kusuma, M.Pd.',
        'Andi Prasetyo, S.T., M.Eng.',
        'Lestari Handayani, M.M.',
        'Dwi Cahyono, S.Kom., M.Cs.',
        'Dr. Irfan Hakim, M.Sc.',
        'Nadia Putri Rahayu, M.Sn.',
        'Fajar Ramadhan, M.Ak.',
        'Dr. Suryo Wibowo, M.H.',
      ],
    },
  },
  '2025/2026': {
    'Gelombang 1': {
      totalProposal: 38,
      skema: [
        { label: 'Skema Dasar', count: 16, color: '#153799' },
        { label: 'Skema Terapan', count: 13, color: '#4a71e0' },
        { label: 'Skema Pengembangan', count: 9, color: '#97aeed' },
      ],
      topProdi: [
        { rank: 1, name: 'S1 Teknik Elektro', count: 9 },
        { rank: 2, name: 'S1 Teknik Informatika', count: 8 },
        { rank: 3, name: 'S1 Sistem Informasi', count: 7 },
        { rank: 4, name: 'S1 Teknik Sipil', count: 5 },
      ],
      bottomProdi: [
        { rank: 5, name: 'S1 Desain Komunikasi Visual', count: 4 },
        { rank: 6, name: 'S1 Manajemen', count: 2 },
        { rank: 7, name: 'S1 Ilmu Hukum', count: 2 },
        { rank: 8, name: 'S1 Akuntansi', count: 1 },
      ],
      dosenBelumMengajukan: [
        'Dr. Suryo Wibowo, M.H.',
        'Lestari Handayani, M.M.',
        'Fajar Ramadhan, M.Ak.',
        'Nadia Putri Rahayu, M.Sn.',
        'Dr. Rina Kusuma, M.Pd.',
        'Andi Prasetyo, S.T., M.Eng.',
        'Dwi Cahyono, S.Kom., M.Cs.',
        'Dr. Irfan Hakim, M.Sc.',
        'Bayu Mahendra, M.Kom.',
        'Siti Aminah, M.Kom.',
        'Rahmat Hidayat, M.T.',
        'Dewi Sartika, M.Si.',
      ],
    },
    'Gelombang 2': {
      totalProposal: 42,
      skema: [
        { label: 'Skema Dasar', count: 18, color: '#153799' },
        { label: 'Skema Terapan', count: 14, color: '#4a71e0' },
        { label: 'Skema Pengembangan', count: 10, color: '#97aeed' },
      ],
      topProdi: [
        { rank: 1, name: 'S1 Teknik Informatika', count: 10 },
        { rank: 2, name: 'S1 Sistem Informasi', count: 8 },
        { rank: 3, name: 'S1 Teknik Elektro', count: 7 },
        { rank: 4, name: 'S1 Rekayasa Perangkat Lunak', count: 6 },
      ],
      bottomProdi: [
        { rank: 5, name: 'S1 Desain Komunikasi Visual', count: 5 },
        { rank: 6, name: 'S1 Manajemen', count: 3 },
        { rank: 7, name: 'S1 Hubungan Internasional', count: 2 },
        { rank: 8, name: 'S1 Akuntansi', count: 1 },
      ],
      dosenBelumMengajukan: [
        'Dr. Budi Santoso, M.T.',
        'Fitria Permatasari, S.Ds., M.Sn.',
        'Dr. Hendra Gunawan',
        'Ahmad Fauzi, Ph.D.',
        'Dr. Rina Kusuma, M.Pd.',
        'Lestari Handayani, M.M.',
        'Fajar Ramadhan, M.Ak.',
        'Dr. Suryo Wibowo, M.H.',
        'Nadia Putri Rahayu, M.Sn.',
        'Dwi Cahyono, S.Kom., M.Cs.',
      ],
    },
  },
};

// ==========================================================================
// LAPORAN: RINGKASAN DANA PENELITIAN DATA (Group 7, Group 8, Group 9)
// ==========================================================================
const PRODI_DANA_SEMUA = [
  { name: 'S1 Teknik Elektro', amount: 125000000 },
  { name: 'S1 Sistem Informasi', amount: 105000000 },
  { name: 'S1 Teknik Informatika', amount: 90000000 },
  { name: 'S1 Desain Komunikasi Visual', amount: 60000000 },
  { name: 'S1 Rekayasa Perangkat Lunak', amount: 40000000 },
  { name: 'S1 Teknik Lingkungan', amount: 30000000 },
  { name: 'S1 Teknik Sipil', amount: 28000000 },
  { name: 'S1 Teknik Mesin', amount: 24000000 },
  { name: 'S1 Teknik Industri', amount: 22000000 },
  { name: 'S1 Arsitektur', amount: 18000000 },
  { name: 'S1 Manajemen', amount: 16000000 },
  { name: 'S1 Akuntansi', amount: 14000000 },
  { name: 'S1 Ilmu Hukum', amount: 12000000 },
  { name: 'S1 Hubungan Internasional', amount: 10000000 },
  { name: 'S1 Ilmu Komunikasi', amount: 9000000 },
  { name: 'S1 Psikologi', amount: 8000000 },
  { name: 'S1 Farmasi', amount: 7000000 },
  { name: 'S1 Ekonomi Pembangunan', amount: 5000000 },
];

const PRODI_DANA_DITERIMA = [
  { name: 'S1 Teknik Elektro', amount: 75000000 },
  { name: 'S1 Sistem Informasi', amount: 65000000 },
  { name: 'S1 Teknik Informatika', amount: 50000000 },
  { name: 'S1 Desain Komunikasi Visual', amount: 35000000 },
  { name: 'S1 Rekayasa Perangkat Lunak', amount: 25000000 },
  { name: 'S1 Teknik Lingkungan', amount: 15000000 },
  { name: 'S1 Teknik Sipil', amount: 14000000 },
  { name: 'S1 Teknik Mesin', amount: 12000000 },
  { name: 'S1 Teknik Industri', amount: 11000000 },
  { name: 'S1 Arsitektur', amount: 10000000 },
  { name: 'S1 Manajemen', amount: 9000000 },
  { name: 'S1 Akuntansi', amount: 8000000 },
  { name: 'S1 Ilmu Hukum', amount: 7000000 },
  { name: 'S1 Hubungan Internasional', amount: 6000000 },
  { name: 'S1 Ilmu Komunikasi', amount: 5000000 },
  { name: 'S1 Psikologi', amount: 4500000 },
  { name: 'S1 Farmasi', amount: 4000000 },
  { name: 'S1 Ekonomi Pembangunan', amount: 3000000 },
];

export const DANA_SUMMARY_BY_YEAR_WAVE = {
  '2026/2027': {
    'Gelombang 1': {
      Semua: {
        total: 450000000,
        dasar: 150000000,
        terapan: 180000000,
        pengembangan: 120000000,
        prodi: PRODI_DANA_SEMUA,
      },
      Diajukan: {
        total: 0,
        dasar: 0,
        terapan: 0,
        pengembangan: 0,
        prodi: [],
      },
      'Dalam Review': {
        total: 120000000,
        dasar: 40000000,
        terapan: 50000000,
        pengembangan: 30000000,
        prodi: [
          { name: 'S1 Teknik Elektro', amount: 35000000 },
          { name: 'S1 Sistem Informasi', amount: 25000000 },
          { name: 'S1 Teknik Informatika', amount: 25000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 15000000 },
          { name: 'S1 Rekayasa Perangkat Lunak', amount: 12000000 },
          { name: 'S1 Teknik Lingkungan', amount: 8000000 },
        ],
      },
      Diterima: {
        total: 270000000,
        dasar: 90000000,
        terapan: 100000000,
        pengembangan: 80000000,
        prodi: PRODI_DANA_DITERIMA,
      },
      Ditolak: {
        total: 60000000,
        dasar: 20000000,
        terapan: 30000000,
        pengembangan: 10000000,
        prodi: [
          { name: 'S1 Teknik Elektro', amount: 15000000 },
          { name: 'S1 Sistem Informasi', amount: 15000000 },
          { name: 'S1 Teknik Informatika', amount: 15000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 10000000 },
          { name: 'S1 Teknik Lingkungan', amount: 5000000 },
        ],
      },
    },
  },
  '2025/2026': {
    'Gelombang 1': {
      Semua: {
        total: 360000000,
        dasar: 120000000,
        terapan: 140000000,
        pengembangan: 100000000,
        prodi: [
          { name: 'S1 Teknik Elektro', amount: 95000000 },
          { name: 'S1 Teknik Informatika', amount: 85000000 },
          { name: 'S1 Sistem Informasi', amount: 70000000 },
          { name: 'S1 Teknik Sipil', amount: 50000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 35000000 },
          { name: 'S1 Manajemen', amount: 25000000 },
        ],
      },
      Diajukan: { total: 0, dasar: 0, terapan: 0, pengembangan: 0, prodi: [] },
      'Dalam Review': { total: 0, dasar: 0, terapan: 0, pengembangan: 0, prodi: [] },
      Diterima: {
        total: 310000000,
        dasar: 100000000,
        terapan: 120000000,
        pengembangan: 90000000,
        prodi: [
          { name: 'S1 Teknik Elektro', amount: 85000000 },
          { name: 'S1 Teknik Informatika', amount: 75000000 },
          { name: 'S1 Sistem Informasi', amount: 60000000 },
          { name: 'S1 Teknik Sipil', amount: 40000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 30000000 },
          { name: 'S1 Manajemen', amount: 20000000 },
        ],
      },
      Ditolak: {
        total: 50000000,
        dasar: 20000000,
        terapan: 20000000,
        pengembangan: 10000000,
        prodi: [
          { name: 'S1 Teknik Elektro', amount: 10000000 },
          { name: 'S1 Teknik Informatika', amount: 10000000 },
          { name: 'S1 Sistem Informasi', amount: 10000000 },
          { name: 'S1 Teknik Sipil', amount: 10000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 5000000 },
          { name: 'S1 Manajemen', amount: 5000000 },
        ],
      },
    },
    'Gelombang 2': {
      Semua: {
        total: 410000000,
        dasar: 135000000,
        terapan: 160000000,
        pengembangan: 115000000,
        prodi: [
          { name: 'S1 Teknik Informatika', amount: 110000000 },
          { name: 'S1 Sistem Informasi', amount: 90000000 },
          { name: 'S1 Teknik Elektro', amount: 80000000 },
          { name: 'S1 Rekayasa Perangkat Lunak', amount: 60000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 40000000 },
          { name: 'S1 Manajemen', amount: 30000000 },
        ],
      },
      Diajukan: { total: 0, dasar: 0, terapan: 0, pengembangan: 0, prodi: [] },
      'Dalam Review': { total: 0, dasar: 0, terapan: 0, pengembangan: 0, prodi: [] },
      Diterima: {
        total: 350000000,
        dasar: 115000000,
        terapan: 135000000,
        pengembangan: 100000000,
        prodi: [
          { name: 'S1 Teknik Informatika', amount: 95000000 },
          { name: 'S1 Sistem Informasi', amount: 80000000 },
          { name: 'S1 Teknik Elektro', amount: 70000000 },
          { name: 'S1 Rekayasa Perangkat Lunak', amount: 50000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 30000000 },
          { name: 'S1 Manajemen', amount: 25000000 },
        ],
      },
      Ditolak: {
        total: 60000000,
        dasar: 20000000,
        terapan: 25000000,
        pengembangan: 15000000,
        prodi: [
          { name: 'S1 Teknik Informatika', amount: 15000000 },
          { name: 'S1 Sistem Informasi', amount: 10000000 },
          { name: 'S1 Teknik Elektro', amount: 10000000 },
          { name: 'S1 Rekayasa Perangkat Lunak', amount: 10000000 },
          { name: 'S1 Desain Komunikasi Visual', amount: 10000000 },
          { name: 'S1 Manajemen', amount: 5000000 },
        ],
      },
    },
  },
};

const BULAN_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatDateId(isoDate) {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  const monthIdx = parseInt(month, 10) - 1;
  return `${day.padStart(2, '0')} ${BULAN_ID[monthIdx] || month} ${year}`;
}

export function formatDateSlash(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${month.padStart(2, '0')}/${day.padStart(2, '0')}/${year}`;
}

export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return 'Rp\u00A0' + num.toLocaleString('id-ID');
}

export function formatNumberId(amount) {
  const num = Number(amount) || 0;
  return num.toLocaleString('id-ID');
}

export function parseRupiahInput(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  return Number(digits);
}

export function getTotalPagu(skemaList = []) {
  return skemaList.reduce((sum, item) => sum + (Number(item.pagu) || 0), 0);
}
