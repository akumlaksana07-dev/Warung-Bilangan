import { DifficultyLevel, RoadChallenge, ShoppingItem, WarungCheckoutChallenge } from '../types/game';

export const LEVEL_INFO: Record<
  DifficultyLevel,
  {
    name: string;
    subtitle: string;
    roadTarget: number;
    itemCount: number;
    roadCount: number;
    memoSeconds: number;
    badge: string;
  }
> = {
  1: {
    name: 'Level 1 · Jajan Dekat',
    subtitle: 'Bilangan bulat sederhana (-5 s.d. 8) & pecahan dasar (1/2, 1/3, 1/4).',
    roadTarget: 6,
    itemCount: 3,
    roadCount: 4,
    memoSeconds: 15,
    badge: 'Kelas 3–4 SD',
  },
  2: {
    name: 'Level 2 · Jagoan Warung',
    subtitle: 'Hitung maju-mundur bilangan negatif, suhu es, & pecahan senilai.',
    roadTarget: 8,
    itemCount: 4,
    roadCount: 5,
    memoSeconds: 14,
    badge: 'Kelas 4–5 SD',
  },
  3: {
    name: 'Level 3 · Mode Emak Galak',
    subtitle: 'Operasi campuran bilangan bulat & pecahan penyebut berbeda!',
    roadTarget: 10,
    itemCount: 5,
    roadCount: 6,
    memoSeconds: 12,
    badge: 'Kelas 5–6 SD',
  },
};

export const WARUNG_CATALOG: ShoppingItem[] = [
  {
    id: 'gula',
    name: 'Gula Pasir',
    unit: 'kg',
    numerator: 1,
    denominator: 2,
    shape: 'bottle',
    color: '#0284C7',
    hint: 'Manis untuk bikin teh Emak',
  },
  {
    id: 'bolu',
    name: 'Kue Bolu Pandan',
    unit: 'loyang',
    numerator: 3,
    denominator: 4,
    shape: 'circle',
    color: '#059669',
    hint: 'Kue hijau favorit keluarga',
  },
  {
    id: 'tempe',
    name: 'Tempe Papan',
    unit: 'batang',
    numerator: 2,
    denominator: 3,
    shape: 'bar',
    color: '#D97706',
    hint: 'Lauk gorengan renyah',
  },
  {
    id: 'sirup',
    name: 'Sirup Cocopandan',
    unit: 'botol',
    numerator: 1,
    denominator: 4,
    shape: 'bottle',
    color: '#E11D48',
    hint: 'Segar dicampur es batu',
  },
  {
    id: 'martabak',
    name: 'Martabak Manis',
    unit: 'loyang',
    numerator: 3,
    denominator: 6,
    shape: 'circle',
    color: '#EA580C',
    hint: 'Topping cokelat kacang',
  },
  {
    id: 'cokelat',
    name: 'Cokelat Kacang',
    unit: 'batang',
    numerator: 3,
    denominator: 5,
    shape: 'bar',
    color: '#7C3AED',
    hint: 'Jajanan manis di toples kaca',
  },
  {
    id: 'beras',
    name: 'Beras Pulen',
    unit: 'karung',
    numerator: 2,
    denominator: 5,
    shape: 'bottle',
    color: '#0D9488',
    hint: 'Untuk masak nasi hangat',
  },
  {
    id: 'pizza-tahu',
    name: 'Tahu Sumedang',
    unit: 'kotak',
    numerator: 5,
    denominator: 6,
    shape: 'bar',
    color: '#CA8A04',
    hint: 'Tahu hangat baru digoreng',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateShoppingList(level: DifficultyLevel): ShoppingItem[] {
  const levelFractions: Record<DifficultyLevel, [number, number][]> = {
    1: [
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 4],
      [3, 4],
    ],
    2: [
      [2, 3],
      [3, 4],
      [2, 5],
      [3, 5],
      [3, 6],
      [4, 6],
    ],
    3: [
      [3, 5],
      [4, 5],
      [5, 6],
      [3, 8],
      [5, 8],
      [7, 8],
    ],
  };

  const count = LEVEL_INFO[level].itemCount;
  const pickedItems = shuffle(WARUNG_CATALOG).slice(0, count);
  const fracPool = shuffle(levelFractions[level]);

  return pickedItems.map((item, idx) => {
    const [num, den] = fracPool[idx % fracPool.length];
    return {
      ...item,
      numerator: num,
      denominator: den,
    };
  });
}

function makeIntOptions(correct: number, candidates: number[]): { label: string; value: string; isCorrect: boolean }[] {
  const set = new Set<number>([correct]);
  for (const c of candidates) {
    if (set.size < 4 && c !== correct) set.add(c);
  }
  let offset = 1;
  while (set.size < 4) {
    set.add(correct + offset);
    offset = offset > 0 ? -offset : -offset + 1;
  }
  return shuffle(Array.from(set)).map((val) => ({
    label: val > 0 ? `+${val}` : `${val}`,
    value: String(val),
    isCorrect: val === correct,
  }));
}

export function generateRoadChallenges(level: DifficultyLevel): RoadChallenge[] {
  const challenges: RoadChallenge[] = [];
  const total = LEVEL_INFO[level].roadCount;

  // 1. Kucing Oren obstacle (Integer negative movement)
  if (level === 1) {
    challenges.push({
      id: 'road-kucing-1',
      kind: 'kucing',
      title: 'Hadang Kucing Oren!',
      story: 'Kamu sudah melangkah sampai titik +3. Tiba-tiba Kucing Oren mengeong galak sehingga kamu mundur 5 langkah! Di angka berapa kamu sekarang?',
      visualBadge: 'Bilangan Bulat · +3 - 5',
      startPos: 3,
      delta: -5,
      options: makeIntOptions(-2, [2, -3, 8]),
      explanation: 'Mulai di +3 lalu mundur 5 langkah ke kiri melewati 0: 3 - 5 = -2.',
      advanceSteps: 2,
      topic: 'integer',
    });
  } else if (level === 2) {
    challenges.push({
      id: 'road-kucing-2',
      kind: 'kucing',
      title: 'Kucing Oren Lompat!',
      story: 'Posisimu ada di titik -2. Kucing Oren mendorongmu mundur lagi 4 langkah ke kiri! Sekarang kamu berada di titik berapa?',
      visualBadge: 'Bilangan Bulat · -2 + (-4)',
      startPos: -2,
      delta: -4,
      options: makeIntOptions(-6, [-2, 2, -5]),
      explanation: 'Dari -2 mundur 4 langkah ke kiri menjadi semakin negatif: -2 - 4 = -6.',
      advanceSteps: 2,
      topic: 'integer',
    });
  } else {
    challenges.push({
      id: 'road-kucing-3',
      kind: 'kucing',
      title: 'Kejar-Kejaran Kucing Oren!',
      story: 'Kamu berdiri di angka -4. Kucing Oren mengejar sehingga kamu berlari maju 11 langkah ke kanan, lalu mundur 3 langkah. Dimana posisimu?',
      visualBadge: 'Operasi Campuran · -4 + 11 - 3',
      startPos: -4,
      delta: 4,
      options: makeIntOptions(4, [7, -7, 10]),
      explanation: 'Hitung berurutan: -4 + 11 = +7, lalu mundur 3 langkah: 7 - 3 = +4.',
      advanceSteps: 2,
      topic: 'integer',
    });
  }

  // 2. Teman Main Kelereng
  if (level === 1) {
    challenges.push({
      id: 'road-kelereng-1',
      kind: 'kelereng',
      title: 'Main Kelereng Bareng Doni',
      story: 'Doni mengajakmu main kelereng sebentar. Skor awalmu -1, lalu kamu menang +6 poin! Berapa poinmu sekarang?',
      visualBadge: 'Bilangan Bulat · -1 + 6',
      startPos: -1,
      delta: 6,
      options: makeIntOptions(5, [7, -5, 4]),
      explanation: 'Dari -1 melangkah 6 satuan ke kanan melewati 0 menghasilkan +5.',
      advanceSteps: 2,
      topic: 'integer',
    });
  } else if (level === 2) {
    challenges.push({
      id: 'road-kelereng-2',
      kind: 'kelereng',
      title: 'Skor Kelereng Positif & Negatif',
      story: 'Skor main kelerengmu -5. Di ronde kedua kamu mendapat tambahan +9 poin. Berapa total skormu?',
      visualBadge: 'Bilangan Bulat · -5 + 9',
      startPos: -5,
      delta: 9,
      options: makeIntOptions(4, [-4, 14, 3]),
      explanation: '-5 ditambah 9 berarti selisih 9 dan 5 bertanda positif = +4.',
      advanceSteps: 2,
      topic: 'integer',
    });
  } else {
    challenges.push({
      id: 'road-kelereng-3',
      kind: 'kelereng',
      title: 'Tantangan Kelereng Juara',
      story: 'Jika posisi awal -6 dan kamu melompat ke titik +5, berapa langkah maju yang kamu tempuh?',
      visualBadge: 'Selisih Bilangan · 5 - (-6)',
      startPos: -6,
      delta: 11,
      options: makeIntOptions(11, [1, -11, 10]),
      explanation: 'Jarak dari -6 ke 0 adalah 6 langkah, ditambah 5 langkah ke +5 = 11 langkah.',
      advanceSteps: 2,
      topic: 'integer',
    });
  }

  // 3. Jembatan Pecahan (Comparing Fractions)
  if (level === 1) {
    challenges.push({
      id: 'road-jembatan-1',
      kind: 'jembatan',
      title: 'Jembatan Papan Pecahan',
      story: 'Ada genangan air di jalan! Pilih papan pecahan yang LEBIH BESAR agar jembatan kuat dilalui.',
      visualBadge: 'Bandingkan Pecahan',
      fractionCompare: { leftNum: 1, leftDen: 2, rightNum: 1, rightDen: 4 },
      options: [
        { label: '1/2 (lebih besar)', value: '1/2', isCorrect: true },
        { label: '1/4 (lebih besar)', value: '1/4', isCorrect: false },
        { label: 'Keduanya sama besar', value: 'equal', isCorrect: false },
      ],
      explanation: 'Jika 1 kue dibagi 2 bagian (1/2), potongannya lebih besar daripada dibagi 4 (1/4).',
      advanceSteps: 2,
      topic: 'fraction',
    });
  } else if (level === 2) {
    challenges.push({
      id: 'road-jembatan-2',
      kind: 'jembatan',
      title: 'Papan Pecahan Senilai',
      story: 'Papan jembatan membutuhkan ukuran yang SAMA BESAR (senilai) dengan 2/4. Papan mana yang cocok?',
      visualBadge: 'Pecahan Senilai · 2/4',
      fractionCompare: { leftNum: 2, leftDen: 4, rightNum: 1, rightDen: 2 },
      options: [
        { label: '1/2', value: '1/2', isCorrect: true },
        { label: '1/3', value: '1/3', isCorrect: false },
        { label: '3/4', value: '3/4', isCorrect: false },
        { label: '2/3', value: '2/3', isCorrect: false },
      ],
      explanation: 'Pembilang dan penyebut 2/4 dibagi 2 menjadi 1/2. Jadi 2/4 senilai dengan 1/2!',
      advanceSteps: 2,
      topic: 'fraction',
    });
  } else {
    challenges.push({
      id: 'road-jembatan-3',
      kind: 'jembatan',
      title: 'Jembatan Pecahan Berpenyebut Beda',
      story: 'Papan mana yang lebih panjang untuk menyeberangi sungai kecil: 2/3 meter atau 3/5 meter?',
      visualBadge: 'Bandingkan · 2/3 vs 3/5',
      fractionCompare: { leftNum: 2, leftDen: 3, rightNum: 3, rightDen: 5 },
      options: [
        { label: '2/3 meter', value: '2/3', isCorrect: true },
        { label: '3/5 meter', value: '3/5', isCorrect: false },
        { label: 'Sama panjang', value: 'equal', isCorrect: false },
      ],
      explanation: 'Samakan penyebut menjadi 15: 2/3 = 10/15, sedangkan 3/5 = 9/15. Jadi 2/3 lebih besar!',
      advanceSteps: 2,
      topic: 'fraction',
    });
  }

  // 4. Suhu Es Warung
  if (level === 1) {
    challenges.push({
      id: 'road-suhu-1',
      kind: 'suhu',
      title: 'Termometer Gerobak Es',
      story: 'Di depan gang ada gerobak es! Suhu awal kulkas 4°C lalu turun 6°C saat mesin dingin dinyalakan. Berapa suhunya sekarang?',
      visualBadge: 'Suhu · 4°C - 6°C',
      startPos: 4,
      delta: -6,
      options: makeIntOptions(-2, [2, -10, 10]),
      explanation: 'Suhu turun berarti berkurang: 4 - 6 = -2°C.',
      advanceSteps: 2,
      topic: 'integer',
    });
  } else if (level === 2) {
    challenges.push({
      id: 'road-suhu-2',
      kind: 'suhu',
      title: 'Cek Kulkas Es Krim Bu RT',
      story: 'Suhu dalam kotak es -3°C. Karena tutupnya dibuka saat matahari terik, suhunya naik 8°C. Berapa suhu sekarang?',
      visualBadge: 'Suhu · -3°C + 8°C',
      startPos: -3,
      delta: 8,
      options: makeIntOptions(5, [-5, 11, -11]),
      explanation: 'Suhu naik berarti ditambah: -3 + 8 = +5°C.',
      advanceSteps: 2,
      topic: 'integer',
    });
  } else {
    challenges.push({
      id: 'road-suhu-3',
      kind: 'suhu',
      title: 'Selisih Suhu Pagi & Siang',
      story: 'Suhu freezer es krim -8°C, sedangkan suhu di luar warung +12°C. Berapa derajat selisih suhu di dalam freezer dan di luar?',
      visualBadge: 'Selisih Suhu · 12 - (-8)',
      startPos: -8,
      delta: 20,
      options: makeIntOptions(20, [4, -4, 18]),
      explanation: 'Selisih suhu antara +12°C dan -8°C adalah 12 - (-8) = 12 + 8 = 20°C.',
      advanceSteps: 2,
      topic: 'integer',
    });
  }

  // Extra challenges for Level 2 and Level 3
  if (total >= 5) {
    challenges.push({
      id: 'road-extra-5',
      kind: 'kelereng',
      title: 'Bonus Lompatan Garis Bilangan',
      story: level === 2
        ? 'Kamu melompat mundur 3 langkah dari angka 0, lalu maju 7 langkah. Dimana posisimu sekarang?'
        : 'Dari angka -7, kamu maju 12 langkah, lalu Kucing Oren membuatmu mundur 8 langkah. Angka berapa yang kamu injak?',
      visualBadge: level === 2 ? 'Garis Bilangan · 0 - 3 + 7' : 'Garis Bilangan · -7 + 12 - 8',
      startPos: level === 2 ? -3 : -7,
      delta: level === 2 ? 7 : 4,
      options: level === 2 ? makeIntOptions(4, [-4, 10, 3]) : makeIntOptions(-3, [3, -11, 5]),
      explanation:
        level === 2
          ? '0 - 3 = -3, kemudian maju 7 langkah: -3 + 7 = +4.'
          : '-7 + 12 = +5, kemudian mundur 8 langkah: 5 - 8 = -3.',
      advanceSteps: 2,
      topic: 'integer',
    });
  }

  if (total >= 6) {
    challenges.push({
      id: 'road-extra-6',
      kind: 'jembatan',
      title: 'Gerbang Pecahan Warung Bu RT',
      story: 'Untuk membuka pagar Warung Bu RT, hitung hasil penjumlahan pecahan: 1/4 + 1/2 = ...',
      visualBadge: 'Penjumlahan Pecahan',
      fractionCompare: { leftNum: 1, leftDen: 4, rightNum: 1, rightDen: 2 },
      options: [
        { label: '3/4', value: '3/4', isCorrect: true },
        { label: '2/6', value: '2/6', isCorrect: false },
        { label: '2/4', value: '2/4', isCorrect: false },
        { label: '1/6', value: '1/6', isCorrect: false },
      ],
      explanation: 'Samakan penyebut: 1/2 = 2/4. Maka 1/4 + 2/4 = 3/4!',
      advanceSteps: 2,
      topic: 'fraction',
    });
  }

  return challenges.slice(0, total);
}

export function generateCheckoutChallenge(level: DifficultyLevel): WarungCheckoutChallenge {
  if (level === 1) {
    return {
      prompt: 'Bonus Kasir Bu RT: Gabungkan 1/4 kg Gula + 2/4 kg Gula!',
      story: 'Bu RT menimbang dua kantong gula kecil masing-masing 1/4 kg dan 2/4 kg. Berapa total berat gulanya?',
      options: [
        { label: '3/4 kg', isCorrect: true },
        { label: '3/8 kg', isCorrect: false },
        { label: '2/4 kg', isCorrect: false },
        { label: '1 kg', isCorrect: false },
      ],
      explanation: 'Penyebut sudah sama (4), cukup jumlahkan pembilangnya: 1 + 2 = 3, jadi 3/4 kg!',
    };
  }
  if (level === 2) {
    return {
      prompt: 'Bonus Kasir Bu RT: Hitung sisa kue bolu!',
      story: 'Bu RT punya 5/6 loyang kue bolu. Sebanyak 2/6 loyang dibeli tetangga. Berapa sisa kue bolu Bu RT?',
      options: [
        { label: '3/6 (atau 1/2) loyang', isCorrect: true },
        { label: '7/6 loyang', isCorrect: false },
        { label: '3/12 loyang', isCorrect: false },
        { label: '2/6 loyang', isCorrect: false },
      ],
      explanation: '5/6 - 2/6 = 3/6. Pecahan 3/6 juga senilai dengan 1/2 loyang!',
    };
  }
  return {
    prompt: 'Tantangan Akhir Emak Galak: Campuran Pecahan!',
    story: 'Emak memesan 1/2 kg tepung dan 1/3 kg gula. Berapa total berat kedua bahan tersebut?',
    options: [
      { label: '5/6 kg', isCorrect: true },
      { label: '2/5 kg', isCorrect: false },
      { label: '2/6 kg', isCorrect: false },
      { label: '4/6 kg', isCorrect: false },
    ],
    explanation: 'Samakan penyebut ke 6: 1/2 = 3/6 dan 1/3 = 2/6. Totalnya 3/6 + 2/6 = 5/6 kg!',
  };
}
