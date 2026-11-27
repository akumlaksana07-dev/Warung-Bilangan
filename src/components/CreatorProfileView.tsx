import React, { useEffect, useState } from 'react';
import { BookOpen, Cat, Heart, Lightbulb, Palette, Send, Smile, Star, ThumbsUp, Wand2 } from 'lucide-react';
import { CreatorReactions, StudentIdea } from '../types/game';
import { soundFX } from '../utils/sound';

const SECRET_CARDS = [
  {
    id: 'cat',
    question: 'Kenapa ada Kucing Oren di jalan kampung?',
    answer:
      'Waktu Pak Akum kecil dulu sering belanja ke warung, ada kucing oren yang suka duduk di tengah jalan! Di game ini, Kucing Oren jadi pengingat seru bagaimana bilangan negatif membuat kita melangkah mundur ke kiri.',
    accent: 'text-amber-700',
  },
  {
    id: 'cake',
    question: 'Dari mana ide Kue Bolu & Tempe Pecahan?',
    answer:
      'Belajar pecahan paling mudah kalau membayangkan makanan favorit! Memotong 1 loyang kue bolu menjadi 4 bagian dan mengambil 3 potong terasa jauh lebih nyata daripada sekadar angka di papan tulis.',
    accent: 'text-emerald-700',
  },
  {
    id: 'code',
    question: 'Bagaimana Pak Akum merancang dan membuat game ini?',
    answer:
      'Akum Laksana, M.Pd menggambar konsep karakter di tablet gambar, merangkai logika garis bilangan dengan kode interaktif, dan menguji soal agar pas serta menyenangkan bagi siswa sekolah dasar!',
    accent: 'text-sky-700',
  },
];

export const CreatorProfileView: React.FC = () => {
  const [avatarError, setAvatarError] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>(['cat']);
  const [reactions, setReactions] = useState<CreatorReactions>({
    jempol: 42,
    seru: 38,
    kucing: 51,
    bintang: 64,
  });
  const [ideas, setIdeas] = useState<StudentIdea[]>([]);
  const [studentName, setStudentName] = useState('');
  const [kelas, setKelas] = useState('5A');
  const [ideaText, setIdeaText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [reactedKey, setReactedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/creator')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.reactions) setReactions(data.reactions);
        if (Array.isArray(data?.ideas)) setIdeas(data.ideas);
      })
      .catch(() => {});
  }, []);

  const toggleReveal = (id: string) => {
    soundFX.playClick();
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const sendReaction = async (key: keyof CreatorReactions) => {
    soundFX.playCorrect();
    setReactedKey(key);
    setReactions((prev) => ({ ...prev, [key]: prev[key] + 1 }));
    try {
      const res = await fetch('/api/creator/reaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.reactions) setReactions(data.reactions);
      }
    } catch {
      // Keep optimistic increment
    }
    setTimeout(() => setReactedKey(null), 600);
  };

  const submitIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || ideaText.trim().length < 4) {
      setFeedbackMsg('Tulis namamu dan ide game minimal 4 huruf ya!');
      return;
    }
    setSubmitting(true);
    setFeedbackMsg(null);
    soundFX.playClick();

    try {
      const res = await fetch('/api/creator/idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName.trim(),
          kelas: kelas.trim() || 'SD',
          idea: ideaText.trim(),
        }),
      });
      if (!res.ok) throw new Error('Gagal mengirim ide');
      const data = await res.json();
      if (Array.isArray(data.ideas)) setIdeas(data.ideas);
      setIdeaText('');
      setFeedbackMsg('Terima kasih! Idemu sudah masuk ke papan ide Akum Laksana, M.Pd.');
      soundFX.playVictory();
    } catch {
      setFeedbackMsg('Maaf, ide belum tersimpan. Coba kirim ulang sebentar lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Creator Hero Card */}
      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 bg-slate-50 flex items-center justify-center p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-slate-200">
            {!avatarError ? (
              <img
                src="/src/assets/images/creator_avatar_akum_1795765790651.jpg"
                alt="Akum Laksana, M.Pd — Pengembang Game Warung Bilangan"
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full max-w-[320px] aspect-square object-cover rounded-2xl border border-slate-200 shadow-sm"
              />
            ) : (
              <div className="w-full max-w-[320px] aspect-square rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col items-center justify-center p-6 text-center">
                <Palette className="w-12 h-12 text-emerald-700 mb-3" />
                <p className="font-bold text-slate-900">Akum Laksana, M.Pd</p>
                <p className="text-xs text-slate-600 mt-1">Pengembang Kreatif Warung Bilangan</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-sm font-medium text-emerald-700 mb-2">
                Profil Pengembang Kreatif · Akum Laksana, M.Pd
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-4">
                Kenalan dengan Akum Laksana, M.Pd, Perancang Petualangan Warung!
              </h1>
              <p className="text-slate-600 text-base leading-relaxed">
                Halo Adik-adik hebat! <strong>Akum Laksana, M.Pd</strong> (biasa dipanggil Pak Akum) adalah seorang pendidik
                dan pengembang media belajar interaktif yang percaya bahwa belajar matematika harus seru seperti bermain
                di halaman rumah. Dulu waktu kecil, Pak Akum sering disuruh Emak beli gula 1/2 kg dan tempe ke
                warung—kadang lupa, kadang keasyikan main kelereng! Dari pengalaman seru itulah lahir game{' '}
                <strong>Warung Bilangan</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500 mb-1">Misi Kreator</p>
                <p className="text-sm font-semibold text-slate-900">
                  Bikin Bilangan Bulat & Pecahan Jadi Mudah
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Jajanan Favorit</p>
                <p className="text-sm font-semibold text-slate-900">
                  Kue Bolu Pandan & Martabak 3/4 Loyang
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Teman Koding</p>
                <p className="text-sm font-semibold text-slate-900">
                  Si Oren si Kucing Kampung
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Secret Flip Cards */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            3 Rahasia Dapur Pembuatan Game
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Klik setiap kartu untuk membuka cerita seru di balik layar game ini.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {SECRET_CARDS.map((card, idx) => {
            const isOpen = revealedIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleReveal(card.id)}
                className={`text-left rounded-2xl border p-6 transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                  isOpen
                    ? 'border-slate-300 bg-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:bg-white'
                }`}
              >
                <div>
                  <p className={`text-xs font-semibold mb-2 ${card.accent}`}>
                    Rahasia 0{idx + 1} · {isOpen ? 'Terbuka' : 'Klik untuk Intip'}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 mb-3">{card.question}</h3>
                  {isOpen ? (
                    <p className="text-sm text-slate-600 leading-relaxed">{card.answer}</p>
                  ) : (
                    <p className="text-sm text-slate-500 italic">
                      Ketuk kartu ini untuk membaca rahasia Pak Akum...
                    </p>
                  )}
                </div>
                <span className="mt-5 text-xs font-semibold text-orange-700">
                  {isOpen ? 'Tutup catatan' : 'Buka rahasia'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Peralatan Sihir Kreator + Sticker Board + Kotak Ide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Sticker Cheers & Creative Toolkit */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Kirim Stiker Semangat ke Pak Akum
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Pilih stiker kesukaanmu setelah bermain! Jumlah stiker tersimpan langsung untuk menyemangati tim kreator.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { key: 'jempol', label: 'Jempol Hebat', Icon: ThumbsUp, color: 'text-sky-700' },
                  { key: 'seru', label: 'Belajarnya Seru', Icon: Smile, color: 'text-emerald-700' },
                  { key: 'kucing', label: 'Suka Kucing Oren', Icon: Cat, color: 'text-amber-700' },
                  { key: 'bintang', label: 'Bintang Lima', Icon: Star, color: 'text-orange-600' },
                ] as const
              ).map(({ key, label, Icon, color }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => sendReaction(key)}
                  className={`rounded-xl border border-slate-200 p-3.5 text-left hover:bg-slate-50 transition-transform duration-150 cursor-pointer ${
                    reactedKey === key ? 'scale-95 bg-orange-50 border-orange-300' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon className={`w-5 h-5 ${color}`} />
                    <span className="font-mono font-bold text-base tabular-nums text-slate-900">
                      {reactions[key]}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">{label}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Peralatan Sihir Kreator</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Palette className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">Kuas Gambar Digital</p>
                  <p className="text-slate-600">Menggambar warung, Emak, kue bolu, dan Si Kucing Oren.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Wand2 className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">Mesin Kode Interaktif</p>
                  <p className="text-slate-600">Mengubah garis bilangan dan potongan kue menjadi tombol hidup.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">Buku Kurikulum Matematika SD</p>
                  <p className="text-slate-600">Memastikan soal bilangan bulat dan pecahan pas untuk kelas 3–6 SD.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Kotak Ide Siswa */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-bold text-slate-900">Kotak Ide Jajanan & Level Baru</h2>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              Punya ide jajanan warung atau rintangan baru? Tulis idemu di sini supaya bisa dibaca Akum Laksana, M.Pd dan teman-teman!
            </p>

            <form onSubmit={submitIdea} className="space-y-3 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="idea-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Panggilan
                  </label>
                  <input
                    id="idea-name"
                    type="text"
                    maxLength={28}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Contoh: Bintang"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label htmlFor="idea-kelas" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kelas
                  </label>
                  <input
                    id="idea-kelas"
                    type="text"
                    maxLength={12}
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    placeholder="Contoh: 5A"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="idea-text" className="block text-xs font-semibold text-slate-700 mb-1">
                  Ide Serumu untuk Game Ini
                </label>
                <textarea
                  id="idea-text"
                  rows={2}
                  maxLength={180}
                  value={ideaText}
                  onChange={(e) => setIdeaText(e.target.value)}
                  placeholder="Contoh: Tambahin jualan es buah 2/5 gelas dan sepeda ontel!"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim...' : 'Kirim Ide ke Pak Akum'}
                </button>
                {feedbackMsg && (
                  <p className="text-xs font-medium text-emerald-700">{feedbackMsg}</p>
                )}
              </div>
            </form>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500" />
              Papan Ide Terbaru dari Siswa
            </h3>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {ideas.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada ide masuk. Jadilah yang pertama!</p>
              ) : (
                ideas.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <p className="text-xs font-semibold text-slate-700 mb-1">
                      {item.studentName} · Kelas {item.kelas}
                    </p>
                    <p className="text-sm text-slate-800">{item.idea}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
