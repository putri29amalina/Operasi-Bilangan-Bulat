import React, { useState } from 'react';
import { Play, FlaskConical, Trophy, ArrowRight, CheckCircle2, Lock, Compass } from 'lucide-react';
import { AppSection, LearnerProgress } from '../types/learning';
import { HERO_STEM_IMAGE, MISSIONS, VIDEO_CHAPTERS } from '../data/stemContent';

interface HomeOverviewProps {
  progress: LearnerProgress;
  onNavigate: (section: AppSection, chapterIndex?: number) => void;
}

export const HomeOverview: React.FC<HomeOverviewProps> = ({ progress, onNavigate }) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [badgeErrors, setBadgeErrors] = useState<Record<string, boolean>>({});

  const completedMissionsCount = Object.values(progress.missionRecords).filter(
    (r) => r.completed
  ).length;

  return (
    <div className="space-y-14">
      {/* Hero Split — Balanced 2-column with items-stretch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-8 lg:p-10">
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Matematika Terapan</span>
              <span aria-hidden="true">·</span>
              <span>Oseanografi, Termokimia, Dirgantara &amp; Komputasi</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
              Operasi Hitung Bilangan Bulat
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Pahami penjumlahan, pengurangan, perkalian, dan pembagian bilangan bulat negatif maupun
              positif secara visual melalui video animasi terpandu, laboratorium simulasi STEM, dan
              tantangan misi interaktif.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('video', 0)}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Putar Video Animasi</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
            >
              <FlaskConical className="w-4 h-4" />
              <span>Buka Lab STEM</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[280px]">
          {!heroImgError ? (
            <img
              src={HERO_STEM_IMAGE}
              alt="Ilustrasi STEM penampang permukaan laut, drone pengamat cuaca di udara, dan kapal selam riset di kedalaman laut"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-sky-900 to-slate-900 text-white">
              <Compass className="w-12 h-12 text-sky-300 mb-3" />
              <p className="font-display text-lg font-semibold">Visualisasi Zona Permukaan &amp; Kedalaman Laut</p>
              <p className="text-sm text-slate-300 mt-1">
                Ketinggian positif (+m), permukaan laut (0 m), dan kedalaman negatif (-m)
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6">
            <p className="text-xs font-medium text-sky-200">Konteks STEM · Garis Bilangan Vertikal</p>
            <p className="text-sm font-semibold text-white mt-0.5">
              Permukaan laut sebagai titik 0 m membagi ruang udara positif (+m) dan kedalaman laut negatif (-m).
            </p>
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Progress KPI Strip */}
      <section aria-label="Ringkasan Kemajuan Belajar" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Poin Pengalaman</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {progress.xp} XP
          </p>
          <p className="mt-1 text-xs text-slate-500">Akumulasi video &amp; misi</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Bab Video Animasi</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {progress.completedChapters.length} / {VIDEO_CHAPTERS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Materi terkonfirmasi kuis</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Misi Gamifikasi Tuntas</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {completedMissionsCount} / {MISSIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Rekor kombo terbaik: {progress.bestStreak}x</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Lencana Prestasi STEM</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {progress.unlockedBadges.length} / {MISSIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Soal terpecahkan: {progress.totalQuestionsSolved}</p>
        </div>
      </section>

      {/* Alur Belajar 4 Bab Video & Prinsip Operasi */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Kurikulum Video Animasi &amp; Konsep Kunci
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Pilih bab video untuk melihat simulasi gerak bilangan bulat dan menyelesaikan cek pemahaman.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('misi')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Langsung ke Arena Misi</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {VIDEO_CHAPTERS.map((chapter, idx) => {
            const isDone = progress.completedChapters.includes(chapter.id);
            return (
              <div
                key={chapter.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700">{chapter.number}</span>
                    <span>{chapter.stemField}</span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {chapter.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">{chapter.summary}</p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      isDone ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Selesai</span>
                      </>
                    ) : (
                      <span className="font-mono tabular-nums">{chapter.durationSec} dtk</span>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => onNavigate('video', idx)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Tonton</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Koleksi Lencana STEM */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Pencapaian &amp; Lencana Misi STEM
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Selesaikan masing-masing misi di Arena Gamifikasi dengan akurasi minimal 60% untuk membuka lencana resmi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('misi')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Buka Arena Misi</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MISSIONS.map((mission) => {
            const unlocked = progress.unlockedBadges.includes(mission.id);
            const record = progress.missionRecords[mission.id];
            const imgFailed = badgeErrors[mission.id];

            return (
              <div
                key={mission.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200 mb-4 relative">
                    {!imgFailed ? (
                      <img
                        src={mission.badgeImage}
                        alt={`Lencana ${mission.badgeTitle}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBadgeErrors((prev) => ({ ...prev, [mission.id]: true }))
                        }
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          unlocked ? 'opacity-100 grayscale-0' : 'opacity-45 grayscale'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-500">
                        <Trophy className="w-10 h-10" />
                      </div>
                    )}
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/15">
                        <div className="bg-white/95 px-3 py-1.5 rounded-lg border border-slate-200 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Terkunci</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-xs font-medium text-slate-500">
                    {mission.number} · {mission.stemDomain}
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 mt-1">
                    {mission.badgeTitle}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {mission.badgeDescription}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className={unlocked ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
                    {unlocked ? 'Lencana Terbuka' : 'Belum Diraih'}
                  </span>
                  <span className="font-mono font-semibold text-slate-700 tabular-nums">
                    Skor: {record?.highScore ?? 0}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
