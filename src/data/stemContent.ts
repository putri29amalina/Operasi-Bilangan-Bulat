import {
  LearnerProgress,
  MissionConfig,
  MissionId,
  StemQuestion,
  VideoChapter,
} from '../types/learning';

export const HERO_STEM_IMAGE = '/src/assets/images/hero_stem_ocean_lab_1795852266020.jpg';

export const BADGE_IMAGES: Record<MissionId, string> = {
  'misi-laut': '/src/assets/images/badge_navigator_laut_1795852266036.jpg',
  'misi-termo': '/src/assets/images/badge_ahli_termokimia_1795852264919.jpg',
  'misi-ion': '/src/assets/images/badge_insinyur_ion_1795852265924.jpg',
  'misi-komando': '/src/assets/images/badge_komandan_stem_1795852266686.jpg',
};

export const INITIAL_PROGRESS: LearnerProgress = {
  xp: 0,
  completedChapters: [],
  unlockedBadges: [],
  missionRecords: {
    'misi-laut': { highScore: 0, accuracy: 0, completed: false },
    'misi-termo': { highScore: 0, accuracy: 0, completed: false },
    'misi-ion': { highScore: 0, accuracy: 0, completed: false },
    'misi-komando': { highScore: 0, accuracy: 0, completed: false },
  },
  totalQuestionsSolved: 0,
  bestStreak: 0,
};

export const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 'bab-1',
    number: 'Bab 01',
    title: 'Penjumlahan & Garis Bilangan Laut',
    topic: 'Bilangan Bulat & Penjumlahan',
    stemField: 'Oseanografi & Navigasi',
    durationSec: 40,
    summary:
      'Memahami posisi bilangan positif di atas permukaan laut, nol sebagai permukaan air, dan bilangan negatif di kedalaman laut.',
    scenes: [
      {
        id: 'bab1-s1',
        startSec: 0,
        endSec: 12,
        title: 'Titik Nol Permukaan Laut',
        narration:
          'Permukaan laut berada pada ketinggian nol meter. Drone terbang di bilangan positif ke atas, sedangkan kapal selam menyelam ke bilangan negatif di bawah nol.',
        equation: 'Posisi Awal = 0 m',
        stemNote: '0 m adalah titik acuan (permukaan laut)',
        visualState: {
          mode: 'submarine',
          startVal: 0,
          opVal: -4,
          endVal: -4,
          operator: '+',
          highlightRule: 'Menyelam 4 m dari permukaan = -4 m',
        },
      },
      {
        id: 'bab1-s2',
        startSec: 12,
        endSec: 26,
        title: 'Menjumlahkan Bilangan Positif',
        narration:
          'Kapal selam berada di kedalaman minus empat meter, lalu naik tujuh meter. Pada garis bilangan kita melangkah tujuh satuan ke arah positif hingga tiba di positif tiga meter.',
        equation: '-4 + 7 = +3',
        stemNote: 'Bergerak ke kanan / naik menambah nilai ke arah positif',
        visualState: {
          mode: 'submarine',
          startVal: -4,
          opVal: 7,
          endVal: 3,
          operator: '+',
          highlightRule: 'Tanda berbeda: selisih jarak mengikuti bilangan terbesar',
        },
      },
      {
        id: 'bab1-s3',
        startSec: 26,
        endSec: 40,
        title: 'Menjumlahkan Dua Bilangan Negatif',
        narration:
          'Jika kapal selam berada di minus tiga meter lalu menyelam lagi lima meter, artinya minus tiga ditambah minus lima. Keduanya bergerak searah ke bawah hingga minus delapan meter.',
        equation: '-3 + (-5) = -8',
        stemNote: 'Dua arah negatif saling memperkuat ke kedalaman lebih besar',
        visualState: {
          mode: 'submarine',
          startVal: -3,
          opVal: -5,
          endVal: -8,
          operator: '+',
          highlightRule: 'Negatif + Negatif = Negatif (jumlahkan nilainya)',
        },
      },
    ],
    quiz: {
      question:
        'Kapal riset berada di kedalaman -6 meter, lalu naik sejauh 9 meter menuju sensor permukaan. Di posisi berapakah kapal sekarang?',
      options: [
        { label: '-15 meter', value: -15 },
        { label: '-3 meter', value: -3 },
        { label: '+3 meter', value: 3 },
        { label: '+15 meter', value: 15 },
      ],
      correctValue: 3,
      explanation: '-6 + 9 = +3. Dari kedalaman 6 meter di bawah laut, naik 9 meter melewati titik 0 sejauh 3 meter.',
    },
  },
  {
    id: 'bab-2',
    number: 'Bab 02',
    title: 'Pengurangan & Reaktor Termokimia',
    topic: 'Pengurangan Bilangan Negatif',
    stemField: 'Kimia & Termodinamika',
    durationSec: 42,
    summary:
      'Mengapa mengurangi bilangan negatif justru memperbesar hasil? Pelajari lewat pasangan nol kubus panas (+1) dan es kriogenik (-1).',
    scenes: [
      {
        id: 'bab2-s1',
        startSec: 0,
        endSec: 13,
        title: 'Keseimbangan Pasangan Nol',
        narration:
          'Di dalam ruang reaksi, satu kubus panas bernilai positif satu dan satu kubus es bernilai negatif satu. Jika digabung, keduanya saling meniadakan menjadi nol.',
        equation: '(+1) + (-1) = 0',
        stemNote: 'Pasangan Nol tidak mengubah suhu total reaktor',
        visualState: {
          mode: 'thermo',
          startVal: 0,
          opVal: 0,
          endVal: 0,
          operator: '+',
          highlightRule: 'Pasangan +1 dan -1 selalu bernilai 0',
        },
      },
      {
        id: 'bab2-s2',
        startSec: 13,
        endSec: 27,
        title: 'Pengurangan Sebagai Pengambilan',
        narration:
          'Suhu reaktor awal empat derajat. Saat kita mengurangi dua kubus panas, suhu turun menjadi dua derajat. Namun bagaimana jika kita mengambil kubus es?',
        equation: '4 - 2 = 2 °C',
        stemNote: 'Mengurangi nilai positif berarti menurunkan suhu',
        visualState: {
          mode: 'thermo',
          startVal: 4,
          opVal: 2,
          endVal: 2,
          operator: '-',
          highlightRule: 'a - b mengurangi energi panas sebesar b',
        },
      },
      {
        id: 'bab2-s3',
        startSec: 27,
        endSec: 42,
        title: 'Rahasia Mengurangi Negatif',
        narration:
          'Suhu awal lima derajat. Jika tiga kubus es diambil keluar dari reaktor, rasa dingin berkurang sehingga suhu melonjak naik! Lima dikurangi minus tiga sama dengan lima ditambah tiga, hasilnya delapan derajat.',
        equation: '5 - (-3) = 5 + 3 = 8 °C',
        stemNote: 'Mengambil muatan negatif setara dengan menambah muatan positif',
        visualState: {
          mode: 'thermo',
          startVal: 5,
          opVal: -3,
          endVal: 8,
          operator: '-',
          highlightRule: 'a - (-b) = a + b',
        },
      },
    ],
    quiz: {
      question:
        'Suhu ruang kriogenik adalah -4°C. Teknisi mengeluarkan pendingin sehingga terjadi operasi -4 - (-7). Berapa suhu akhirnya?',
      options: [
        { label: '-11 °C', value: -11 },
        { label: '+3 °C', value: 3 },
        { label: '-3 °C', value: -3 },
        { label: '+11 °C', value: 11 },
      ],
      correctValue: 3,
      explanation: '-4 - (-7) berubah menjadi -4 + 7 = +3°C karena mengambil muatan negatif menaikkan suhu.',
    },
  },
  {
    id: 'bab-3',
    number: 'Bab 03',
    title: 'Perkalian & Propulsi Muatan Ion',
    topic: 'Perkalian Bilangan Bulat',
    stemField: 'Fisika & Teknik Dirgantara',
    durationSec: 42,
    summary:
      'Memahami hukum perkalian tanda positif dan negatif melalui arah dorongan pendorong ion wahana antariksa.',
    scenes: [
      {
        id: 'bab3-s1',
        startSec: 0,
        endSec: 13,
        title: 'Perkalian Tanda Sama (Positif)',
        narration:
          'Tiga kali menyalakan pendorong maju berkekuatan positif dua menghasilkan percepatan positif enam. Tanda positif dikali positif selalu menghasilkan positif.',
        equation: '(+3) × (+2) = +6',
        stemNote: 'Penjumlahan berulang searah ke depan: 2 + 2 + 2',
        visualState: {
          mode: 'ion',
          startVal: 3,
          opVal: 2,
          endVal: 6,
          operator: '×',
          highlightRule: '(+) × (+) = (+)',
        },
      },
      {
        id: 'bab3-s2',
        startSec: 13,
        endSec: 27,
        title: 'Perkalian Tanda Berbeda',
        narration:
          'Jika pendorong mundur bernilai minus empat diaktifkan tiga kali, wahana melambat sebesar minus dua belas. Tanda berbeda selalu menghasilkan nilai negatif.',
        equation: '(+3) × (-4) = -12',
        stemNote: '3 siklus dorongan mundur (-4) + (-4) + (-4)',
        visualState: {
          mode: 'ion',
          startVal: 3,
          opVal: -4,
          endVal: -12,
          operator: '×',
          highlightRule: '(+) × (-) = (-) dan (-) × (+) = (-)',
        },
      },
      {
        id: 'bab3-s3',
        startSec: 27,
        endSec: 42,
        title: 'Mengapa Negatif Kali Negatif Positif?',
        narration:
          'Membalik arah pendorong mundur sebanyak dua kali berarti membatalkan pengereman! Minus dua dikali minus empat membalik vektor ke arah maju menjadi positif delapan.',
        equation: '(-2) × (-4) = +8',
        stemNote: 'Pembalikan ganda mengembalikan arah ke sumbu positif',
        visualState: {
          mode: 'ion',
          startVal: -2,
          opVal: -4,
          endVal: 8,
          operator: '×',
          highlightRule: '(-) × (-) = (+)',
        },
      },
    ],
    quiz: {
      question:
        'Sebuah wahana mengaktifkan pembalikan pendorong mundur dengan kalkulasi (-5) × (-3). Berapa perubahan kecepatannya?',
      options: [
        { label: '-15 m/s', value: -15 },
        { label: '-8 m/s', value: -8 },
        { label: '+15 m/s', value: 15 },
        { label: '+8 m/s', value: 8 },
      ],
      correctValue: 15,
      explanation: 'Negatif dikali negatif menghasilkan bilangan positif: (-5) × (-3) = +15.',
    },
  },
  {
    id: 'bab-4',
    number: 'Bab 04',
    title: 'Pembagian & Operasi Campuran Satelit',
    topic: 'Pembagian & Aturan KABATAKU',
    stemField: 'Teknik Elektro & Komputasi',
    durationSec: 40,
    summary:
      'Membagi muatan energi negatif maupun positif secara merata dan menerapkan urutan operasi hitung campuran (Kurung, Kali/Bagi, Tambah/Kurang).',
    scenes: [
      {
        id: 'bab4-s1',
        startSec: 0,
        endSec: 13,
        title: 'Hukum Tanda Pembagian',
        narration:
          'Pembagian mengikuti aturan tanda yang sama persis dengan perkalian. Jika defisit energi minus dua puluh empat dibagi rata ke empat panel, tiap panel menanggung minus enam.',
        equation: '(-24) ÷ 4 = -6',
        stemNote: 'Tanda berbeda pada pembagian menghasilkan nilai negatif',
        visualState: {
          mode: 'satellite',
          startVal: -24,
          opVal: 4,
          endVal: -6,
          operator: '÷',
          highlightRule: '(-) ÷ (+) = (-)',
        },
      },
      {
        id: 'bab4-s2',
        startSec: 13,
        endSec: 26,
        title: 'Negatif Dibagi Negatif',
        narration:
          'Berapa kali paket pengurangan minus tiga dibutuhkan untuk mencapai minus dua puluh satu? Jawabannya positif tujuh kali. Negatif dibagi negatif menghasilkan positif.',
        equation: '(-21) ÷ (-3) = +7',
        stemNote: 'Tanda sama menghasilkan nilai positif',
        visualState: {
          mode: 'satellite',
          startVal: -21,
          opVal: -3,
          endVal: 7,
          operator: '÷',
          highlightRule: '(-) ÷ (-) = (+)',
        },
      },
      {
        id: 'bab4-s3',
        startSec: 26,
        endSec: 40,
        title: 'Urutan Operasi Campuran (KABATAKU)',
        narration:
          'Dalam komputer satelit, selesaikan tanda kurung terlebih dahulu, lalu kali atau bagi dari kiri ke kanan, barulah tambah atau kurang. Contohnya: minus empat ditambah tiga kali minus dua sama dengan minus sepuluh.',
        equation: '-4 + 3 × (-2) = -4 + (-6) = -10',
        stemNote: 'Dahulukan perkalian 3 × (-2) = -6 sebelum penjumlahan',
        visualState: {
          mode: 'satellite',
          startVal: -4,
          opVal: -6,
          endVal: -10,
          operator: '+',
          highlightRule: 'Prioritas: Kurung → Kali/Bagi → Tambah/Kurang',
        },
      },
    ],
    quiz: {
      question:
        'Komputer satelit menghitung daya cadangan: 12 + (-18) ÷ 3. Berapakah nilai daya akhir yang dihasilkan?',
      options: [
        { label: '-2', value: -2 },
        { label: '+6', value: 6 },
        { label: '+18', value: 18 },
        { label: '-6', value: -6 },
      ],
      correctValue: 6,
      explanation: 'Kerjakan pembagian lebih dulu: (-18) ÷ 3 = -6. Lalu 12 + (-6) = 6.',
    },
  },
];

export const MISSIONS: MissionConfig[] = [
  {
    id: 'misi-laut',
    number: 'Misi 01',
    title: 'Navigasi Dasar Laut',
    subtitle: 'Operasi penjumlahan bilangan positif & negatif pada kedalaman oseanografi.',
    stemDomain: 'Oseanografi',
    operationFocus: 'Penjumlahan (+)',
    badgeTitle: 'Navigator Laut Dalam',
    badgeImage: BADGE_IMAGES['misi-laut'],
    badgeDescription: 'Menuntaskan simulasi navigasi penjumlahan bilangan bulat di zona palung laut.',
    xpReward: 150,
  },
  {
    id: 'misi-termo',
    number: 'Misi 02',
    title: 'Kalibrasi Termokimia',
    subtitle: 'Menghitung selisih suhu dan pengurangan muatan negatif di ruang reaksi.',
    stemDomain: 'Termokimia',
    operationFocus: 'Pengurangan (-)',
    badgeTitle: 'Ahli Termokimia',
    badgeImage: BADGE_IMAGES['misi-termo'],
    badgeDescription: 'Menguasai keseimbangan panas-dingin dan pengurangan bilangan bulat negatif.',
    xpReward: 180,
  },
  {
    id: 'misi-ion',
    number: 'Misi 03',
    title: 'Propulsi Muatan Ion',
    subtitle: 'Kalkulasi gaya dorong dan hukum perkalian tanda pada mesin ion antariksa.',
    stemDomain: 'Teknik Dirgantara',
    operationFocus: 'Perkalian (×)',
    badgeTitle: 'Insinyur Ion',
    badgeImage: BADGE_IMAGES['misi-ion'],
    badgeDescription: 'Menguasai perkalian bilangan bulat bertanda sama dan berbeda.',
    xpReward: 200,
  },
  {
    id: 'misi-komando',
    number: 'Misi 04',
    title: 'Komando Energi Campuran',
    subtitle: 'Pembagian muatan satelit dan prioritas operasi campuran KABATAKU.',
    stemDomain: 'Komputasi & Energi',
    operationFocus: 'Pembagian (÷) & Campuran',
    badgeTitle: 'Komandan STEM',
    badgeImage: BADGE_IMAGES['misi-komando'],
    badgeDescription: 'Menaklukkan seluruh operasi hitung campuran bilangan bulat berbasis STEM.',
    xpReward: 250,
  },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeChoices(answer: number, distractors: number[]): number[] {
  const set = new Set<number>([answer]);
  for (const d of distractors) {
    if (d !== answer) set.add(d);
  }
  let offset = 1;
  while (set.size < 4) {
    const candidate = answer + (offset % 2 === 0 ? offset : -offset);
    set.add(candidate);
    offset++;
  }
  return Array.from(set).slice(0, 4).sort((a, b) => a - b);
}

function fmtParen(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

export function generateMissionQuestions(missionId: MissionId): StemQuestion[] {
  const questions: StemQuestion[] = [];
  const total = 8;

  for (let i = 0; i < total; i++) {
    const inputType: 'choice' | 'input' = i % 3 === 2 ? 'input' : 'choice';

    if (missionId === 'misi-laut') {
      const a = randInt(-14, 8);
      let b = randInt(-12, 15);
      if (b === 0) b = 4;
      const ans = a + b;
      const scenarios = [
        `Kapal selam berada di kedalaman ${a} m, lalu bergerak vertikal sejauh ${b > 0 ? `+${b} m (naik)` : `${b} m (menyelam)`}.`,
        `Drone cuaca terbang di ketinggian ${a} m relatif terhadap permukaan laut, lalu berubah posisi sebesar ${b > 0 ? `+${b} m` : `${b} m`}.`,
        `Sensor arus laut mencatat posisi awal ${a} m dan pergeseran gelombang ${b > 0 ? `+${b} m` : `${b} m`}.`,
      ];
      questions.push({
        id: `${missionId}-${i}-${Date.now()}`,
        stemContext: scenarios[i % scenarios.length],
        prompt: 'Di koordinat meter berapakah posisi akhirnya?',
        expression: `${a} + ${fmtParen(b)}`,
        answer: ans,
        options: makeChoices(ans, [a - b, -ans, ans + 2, ans - 2]),
        inputType,
        hintStart: a,
        hintDelta: b,
        explanation: `${a} + ${fmtParen(b)} = ${ans}. Dari posisi ${a}, bergerak ${b > 0 ? `naik/kanan ${b}` : `turun/kiri ${Math.abs(b)}`} satuan menuju ${ans}.`,
      });
    } else if (missionId === 'misi-termo') {
      const a = randInt(-10, 12);
      let b = randInt(-10, 10);
      if (b === 0) b = -3;
      const ans = a - b;
      const scenarios = [
        `Suhu awal reaktor ${a}°C. Terjadi perubahan pengurangan energi sebesar ${b}°C.`,
        `Termometer laboratorium menunjukkan ${a}°C, lalu sistem kriogenik melakukan kalibrasi ${a} - ${fmtParen(b)}°C.`,
        `Pendingin mesin mencatat suhu ${a}°C dan mengalami selisih pengurangan muatan ${fmtParen(b)}°C.`,
      ];
      questions.push({
        id: `${missionId}-${i}-${Date.now()}`,
        stemContext: scenarios[i % scenarios.length],
        prompt: 'Berapakah suhu akhir (°C) pada termometer?',
        expression: `${a} - ${fmtParen(b)}`,
        answer: ans,
        options: makeChoices(ans, [a + b, -ans, ans + 3, ans - 2]),
        inputType,
        hintStart: a,
        hintDelta: -b,
        explanation: `${a} - ${fmtParen(b)} = ${a} ${-b >= 0 ? `+ ${-b}` : `- ${Math.abs(-b)}`} = ${ans}. Mengurangi bilangan negatif sama dengan menambah nilai positif.`,
      });
    } else if (missionId === 'misi-ion') {
      const a = randInt(-8, 8) || -3;
      const b = randInt(-7, 7) || 4;
      const ans = a * b;
      const scenarios = [
        `Pendorong ion wahana mengaktifkan ${a} siklus impuls dengan daya ${b} unit per siklus.`,
        `Generator magnetik mengubah polaritas sebanyak ${a} kali dengan faktor muatan ${b} Volt.`,
        `Simulasi tumbukan partikel menghitung vektor gaya ${fmtParen(a)} × ${fmtParen(b)}.`,
      ];
      questions.push({
        id: `${missionId}-${i}-${Date.now()}`,
        stemContext: scenarios[i % scenarios.length],
        prompt: 'Berapakah total nilai energi yang dihasilkan?',
        expression: `${fmtParen(a)} × ${fmtParen(b)}`,
        answer: ans,
        options: makeChoices(ans, [-ans, a + b, ans + 4, ans - 4]),
        inputType,
        hintStart: 0,
        hintDelta: ans,
        explanation: `${fmtParen(a)} × ${fmtParen(b)} = ${ans}. Ingat: tanda sama menghasilkan (+), tanda berbeda menghasilkan (-).`,
      });
    } else {
      // Misi Komando: Pembagian dan Campuran
      if (i % 2 === 0) {
        const divisor = (randInt(-7, 7) || -3);
        const quotient = (randInt(-9, 9) || 4);
        const dividend = divisor * quotient;
        questions.push({
          id: `${missionId}-${i}-${Date.now()}`,
          stemContext: `Total muatan satelit ${dividend} kWh dibagi rata ke ${divisor} modul pengatur daya.`,
          prompt: 'Berapakah hasil pembagian bilangan bulat berikut?',
          expression: `${fmtParen(dividend)} ÷ ${fmtParen(divisor)}`,
          answer: quotient,
          options: makeChoices(quotient, [-quotient, quotient + 2, quotient - 2, dividend + divisor]),
          inputType,
          hintStart: 0,
          hintDelta: quotient,
          explanation: `${fmtParen(dividend)} ÷ ${fmtParen(divisor)} = ${quotient}. Cek kembali: ${quotient} × ${fmtParen(divisor)} = ${dividend}.`,
        });
      } else {
        const k = randInt(-6, 8);
        const m = randInt(-5, 6) || -3;
        const n = randInt(-5, 6) || 2;
        const ans = k + m * n;
        const wrongOrder = (k + m) * n;
        questions.push({
          id: `${missionId}-${i}-${Date.now()}`,
          stemContext: `Komputer roket mengeksekusi perintah telemetri campuran dengan urutan KABATAKU.`,
          prompt: 'Hitung nilai akhir yang valid dari ekspresi berikut:',
          expression: `${k} + ${fmtParen(m)} × ${fmtParen(n)}`,
          answer: ans,
          options: makeChoices(ans, [wrongOrder, -ans, ans + 3, ans - 3]),
          inputType,
          hintStart: k,
          hintDelta: m * n,
          explanation: `Dahulukan perkalian: ${fmtParen(m)} × ${fmtParen(n)} = ${m * n}. Kemudian ${k} + ${fmtParen(m * n)} = ${ans}.`,
        });
      }
    }
  }

  return questions;
}
