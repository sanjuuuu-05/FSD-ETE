import React, { lazy, Suspense, useState } from 'react';
import { Activity, Disc3, ListOrdered, Mic2, Sparkles, Trash2 } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import ErrorBoundary from './ErrorBoundary';

const SplineShowcase = lazy(() => import('../SplineShowcase'));

export default function RightPanel() {
  const {
    currentTrack,
    isPlaying,
    progressSec,
    seek,
    queue,
    removeFromQueue,
    rightPanelOpen,
    playTrack,
  } = usePlayer();
  const [show3D, setShow3D] = useState(false);

  if (!rightPanelOpen) return null;

  const timedLyrics =
    currentTrack?.syncedLyrics?.length > 0
      ? currentTrack.syncedLyrics
      : currentTrack?.lyrics?.length > 0
        ? currentTrack.lyrics.map((text, idx) => ({ timeSec: idx * 4, text }))
        : currentTrack
          ? [
            { timeSec: 0, text: `♪ ${currentTrack.title}` },
            { timeSec: 4, text: `${currentTrack.subtitle}` },
            { timeSec: 8, text: `Locked in at ${currentTrack.bpm || 120} BPM` },
            { timeSec: 12, text: `Dual-tone audio resonance active` },
          ]
          : [{ timeSec: 0, text: 'Select any track to view synced lyrics.' }];

  const activeLyricIndex = currentTrack
    ? timedLyrics.reduce(
      (acc, line, idx) => (progressSec >= line.timeSec ? idx : acc),
      0
    )
    : -1;

  const dna = currentTrack?.songDna || {
    energy: 78,
    danceability: 72,
    valence: 64,
    acousticness: 25,
  };

  return (
    <aside className="hidden w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-white/5 bg-[#121215] p-4 xl:flex">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
          Now Playing Context
        </h2>
        <button
          type="button"
          onClick={() => setShow3D((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${show3D
              ? 'bg-violet-500/20 text-violet-300'
              : 'bg-white/5 text-zinc-400 hover:text-white'
            }`}
        >
          <Sparkles className="h-3 w-3" />
          {show3D ? 'Artwork' : '3D Orb'}
        </button>
      </div>

      {/* Artwork or Spline 3D Visualizer */}
      {show3D ? (
        <div className="h-52 w-full overflow-hidden rounded-2xl">
          <ErrorBoundary fallbackTitle="3D visualizer unavailable">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center rounded-2xl bg-zinc-900 text-xs text-zinc-400">
                  Loading 3D...
                </div>
              }
            >
              <SplineShowcase />
            </Suspense>
          </ErrorBoundary>
        </div>
      ) : (
        <div
          className={`relative flex h-48 w-full flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br p-4 shadow-lg ${currentTrack?.coverGradient || 'from-emerald-500 via-teal-700 to-zinc-900'
            }`}
        >
          <Disc3
            className={`absolute top-4 right-4 h-10 w-10 text-white/25 ${isPlaying ? 'animate-spin' : ''
              }`}
          />
          <span className="text-[10px] font-bold tracking-wider text-white/80 uppercase">
            {currentTrack?.category || 'Ready to Play'}
          </span>
          <h3 className="mt-1 truncate font-display text-lg font-bold text-white">
            {currentTrack?.title || 'Select any track'}
          </h3>
          <p className="truncate text-xs text-white/75">
            {currentTrack?.subtitle || 'Click Play on any card to stream'}
          </p>
        </div>
      )}

      {/* SongDNA */}
      <div className="rounded-2xl border border-white/5 bg-[#18181d] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Activity className="h-3.5 w-3.5 text-[#1DB954]" />
            SongDNA Profile
          </span>
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">
            {currentTrack?.bpm || 120} BPM • {currentTrack?.mood || 'Balanced'}
          </span>
        </div>

        <div className="space-y-2.5">
          {[
            { label: 'Energy', val: dna.energy, color: 'bg-[#1DB954]' },
            { label: 'Danceability', val: dna.danceability, color: 'bg-cyan-400' },
            { label: 'Valence', val: dna.valence, color: 'bg-violet-400' },
            { label: 'Acousticness', val: dna.acousticness, color: 'bg-amber-400' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                <span>{stat.label}</span>
                <span className="font-mono text-zinc-200">{stat.val}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${stat.color}`}
                  style={{ width: `${stat.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Synced Lyrics */}
      <div className="rounded-2xl border border-white/5 bg-[#18181d] p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Mic2 className="h-3.5 w-3.5 text-amber-400" />
            Synced Lyrics
          </span>
          {currentTrack && isPlaying && (
            <span className="rounded-full bg-[#1DB954]/15 px-2 py-0.5 text-[10px] font-semibold text-[#1DB954]">
              Live
            </span>
          )}
        </div>
        <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs leading-relaxed">
          {timedLyrics.map((line, i) => {
            const isActive = i === activeLyricIndex;
            const mins = Math.floor(line.timeSec / 60);
            const secs = Math.floor(line.timeSec % 60)
              .toString()
              .padStart(2, '0');
            return (
              <button
                key={i}
                type="button"
                onClick={() => currentTrack && seek(line.timeSec)}
                className={`flex w-full items-start gap-2 rounded-lg px-2 py-1 text-left transition duration-300 ${isActive
                    ? 'bg-[#1DB954]/15 font-semibold text-[#1DB954]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                  }`}
              >
                <span className="mt-0.5 shrink-0 font-mono text-[10px] opacity-60">
                  {mins}:{secs}
                </span>
                <span>{line.text}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Up Next Queue */}
      <div className="rounded-2xl border border-white/5 bg-[#18181d] p-4">
        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-white">
          <ListOrdered className="h-3.5 w-3.5 text-[#1DB954]" />
          Up Next ({queue.length})
        </div>
        {queue.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Queue is empty. Hover any card to add tracks.
          </p>
        ) : (
          <div className="space-y-2">
            {queue.map((item) => (
              <div
                key={item._id}
                className="group flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => playTrack(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="truncate font-medium text-zinc-200 group-hover:text-[#1DB954]">
                    {item.title}
                  </div>
                  <div className="truncate text-[10px] text-zinc-500">{item.subtitle}</div>
                </button>
                <button
                  type="button"
                  onClick={() => removeFromQueue(item._id)}
                  aria-label="Remove from queue"
                  className="ml-2 text-zinc-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

