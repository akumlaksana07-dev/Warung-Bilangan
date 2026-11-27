import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

interface LeaderboardRecord {
  id: string;
  name: string;
  kelas: string;
  level: 1 | 2 | 3;
  score: number;
  stars: number;
  accuracyInt: number;
  accuracyFrac: number;
  bestStreak: number;
  createdAt: string;
}

interface StudentIdea {
  id: string;
  studentName: string;
  kelas: string;
  idea: string;
  createdAt: string;
}

interface CreatorStore {
  reactions: {
    jempol: number;
    seru: number;
    kucing: number;
    bintang: number;
  };
  ideas: StudentIdea[];
}

interface StoreData {
  leaderboard: LeaderboardRecord[];
  creator: CreatorStore;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'warung-store.json');

const SEED_DATA: StoreData = {
  leaderboard: [
    {
      id: 'seed-1',
      name: 'Nayla Putri',
      kelas: '5A',
      level: 3,
      score: 980,
      stars: 3,
      accuracyInt: 100,
      accuracyFrac: 95,
      bestStreak: 8,
      createdAt: '2026-11-25T08:30:00.000Z',
    },
    {
      id: 'seed-2',
      name: 'Bagas Pratama',
      kelas: '5B',
      level: 3,
      score: 910,
      stars: 3,
      accuracyInt: 90,
      accuracyFrac: 92,
      bestStreak: 6,
      createdAt: '2026-11-25T09:15:00.000Z',
    },
    {
      id: 'seed-3',
      name: 'Salsa Aulia',
      kelas: '4A',
      level: 2,
      score: 860,
      stars: 3,
      accuracyInt: 95,
      accuracyFrac: 88,
      bestStreak: 7,
      createdAt: '2026-11-25T10:00:00.000Z',
    },
    {
      id: 'seed-4',
      name: 'Rafi Akbar',
      kelas: '4B',
      level: 2,
      score: 790,
      stars: 3,
      accuracyInt: 85,
      accuracyFrac: 85,
      bestStreak: 5,
      createdAt: '2026-11-26T07:45:00.000Z',
    },
    {
      id: 'seed-5',
      name: 'Kirana Dewi',
      kelas: '4A',
      level: 1,
      score: 740,
      stars: 3,
      accuracyInt: 100,
      accuracyFrac: 90,
      bestStreak: 6,
      createdAt: '2026-11-26T08:20:00.000Z',
    },
    {
      id: 'seed-6',
      name: 'Dimas Saputra',
      kelas: '3B',
      level: 1,
      score: 650,
      stars: 2,
      accuracyInt: 80,
      accuracyFrac: 80,
      bestStreak: 4,
      createdAt: '2026-11-26T09:10:00.000Z',
    },
  ],
  creator: {
    reactions: {
      jempol: 42,
      seru: 38,
      kucing: 51,
      bintang: 64,
    },
    ideas: [
      {
        id: 'idea-1',
        studentName: 'Nayla',
        kelas: '5A',
        idea: 'Pak Akum, tambahin jualan es cendol 3/4 gelas sama martabak manis 8 potong dong!',
        createdAt: '2026-11-25T11:00:00.000Z',
      },
      {
        id: 'idea-2',
        studentName: 'Bagas',
        kelas: '5B',
        idea: 'Bikin rintangan tukang bakso lewat di jalan kampung biar makin seru hitung mundurnya!',
        createdAt: '2026-11-26T07:20:00.000Z',
      },
    ],
  },
};

function ensureStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
      return JSON.parse(JSON.stringify(SEED_DATA)) as StoreData;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    if (!Array.isArray(parsed.leaderboard) || !parsed.creator) {
      throw new Error('Invalid store format');
    }
    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(SEED_DATA)) as StoreData;
  }
}

function saveStore(data: StoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Gagal menyimpan data:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get('/api/leaderboard', (req, res) => {
    const store = ensureStore();
    const levelParam = req.query.level ? Number(req.query.level) : null;
    let items = [...store.leaderboard];
    if (levelParam && [1, 2, 3].includes(levelParam)) {
      items = items.filter((item) => item.level === levelParam);
    }
    items.sort((a, b) => b.score - a.score || b.stars - a.stars);
    res.json({ entries: items.slice(0, 50) });
  });

  app.post('/api/leaderboard', (req, res) => {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 30) : '';
    const kelas = typeof body.kelas === 'string' ? body.kelas.trim().slice(0, 12) : 'SD';
    const level = Number(body.level);
    const score = Number(body.score);
    const stars = Number(body.stars);
    const accuracyInt = Number(body.accuracyInt);
    const accuracyFrac = Number(body.accuracyFrac);
    const bestStreak = Number(body.bestStreak);

    if (!name || ![1, 2, 3].includes(level) || Number.isNaN(score) || score < 0) {
      res.status(400).json({ error: 'Data skor tidak valid.' });
      return;
    }

    const store = ensureStore();
    const entry: LeaderboardRecord = {
      id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      kelas: kelas || 'SD',
      level: level as 1 | 2 | 3,
      score: Math.min(2000, Math.max(0, Math.round(score))),
      stars: Math.min(3, Math.max(1, Math.round(stars || 1))),
      accuracyInt: Math.min(100, Math.max(0, Math.round(accuracyInt || 0))),
      accuracyFrac: Math.min(100, Math.max(0, Math.round(accuracyFrac || 0))),
      bestStreak: Math.min(50, Math.max(0, Math.round(bestStreak || 0))),
      createdAt: new Date().toISOString(),
    };

    store.leaderboard.push(entry);
    store.leaderboard.sort((a, b) => b.score - a.score);
    store.leaderboard = store.leaderboard.slice(0, 100);
    saveStore(store);

    const rank = store.leaderboard.findIndex((item) => item.id === entry.id) + 1;
    res.status(201).json({ entry, rank });
  });

  app.get('/api/creator', (_req, res) => {
    const store = ensureStore();
    res.json(store.creator);
  });

  app.post('/api/creator/reaction', (req, res) => {
    const key = req.body?.key;
    if (!['jempol', 'seru', 'kucing', 'bintang'].includes(key)) {
      res.status(400).json({ error: 'Jenis stiker tidak dikenal.' });
      return;
    }
    const store = ensureStore();
    const typedKey = key as keyof CreatorStore['reactions'];
    store.creator.reactions[typedKey] += 1;
    saveStore(store);
    res.json({ reactions: store.creator.reactions });
  });

  app.post('/api/creator/idea', (req, res) => {
    const studentName = typeof req.body?.studentName === 'string' ? req.body.studentName.trim().slice(0, 28) : '';
    const kelas = typeof req.body?.kelas === 'string' ? req.body.kelas.trim().slice(0, 12) : 'SD';
    const idea = typeof req.body?.idea === 'string' ? req.body.idea.trim().slice(0, 180) : '';

    if (!studentName || idea.length < 4) {
      res.status(400).json({ error: 'Isi nama dan ide minimal 4 huruf ya!' });
      return;
    }

    const store = ensureStore();
    const newIdea: StudentIdea = {
      id: `idea-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentName,
      kelas: kelas || 'SD',
      idea,
      createdAt: new Date().toISOString(),
    };
    store.creator.ideas.unshift(newIdea);
    store.creator.ideas = store.creator.ideas.slice(0, 20);
    saveStore(store);
    res.status(201).json({ idea: newIdea, ideas: store.creator.ideas });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Warung Bilangan berjalan di http://localhost:${PORT}`);
  });
}

startServer();
