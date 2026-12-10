import React, { useState } from 'react';
import {
  Mic2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';

function formatTime(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function PlayerBar() {
  const {
    currentTrack,
    isPlaying,
    progressSec,
    audioDuration,
    volume,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
  } = usePlayer();

  const duration = audioDuration || currentTrack?.durationSec || 210;
  const [lyricsOpen, setLyricsOpen] = useState(false);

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
      : [{ timeSec: 0, text: 'Play any track to view synced lyrics.' }];

  const activeLine = currentTrack
    ? timedLyrics.reduce(
        (acc, line, idx) => (progressSec >= line.timeSec ? idx : acc),
        0
      )
    : -1;

  return (
    <>
      {lyricsOpen && (
        <div className="duotone-hero fixed right-6 bottom-24 z-40 w-80 rounded-3xl border border-white/15 p-5 shadow-2xl backdrop-blur-xl sm:w-96">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mic2 className="h-4 w-4 text-amber-400" />
              <span className="font-display text-sm font-bold text-white">
                {currentTrack ? currentTrack.title : 'Lyrics'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLyricsOpen(false)}
              className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1 text-sm leading-relaxed">
            {timedLyrics.map((line, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => currentTrack && seek(line.timeSec)}
                className={`flex w-full items-start gap-2.5 rounded-lg px-2 py-1 text-left transition duration-300 ${
                  idx === activeLine
                    ? 'bg-[#1DB954]/15 font-bold text-[#1DB954]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <span className="mt-1 shrink-0 font-mono text-[10px] opacity-60">
                  {formatTime(line.timeSec)}
                </span>
                <span>{line.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <footer className="flex h-20 shrink-0 items-center justify-between gap-4 border-t border-white/10 bg-[#09090b]/95 px-4 backdrop-blur-xl sm:px-6">
      {/* Left: Current Track */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {currentTrack?.artworkUrl ? (
          <img
            src={currentTrack.artworkUrl}
            alt={currentTrack.title}
            className="h-12 w-12 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <div
            className={`h-12 w-12 shrink-0 rounded-lg bg-gradient-to-br ${
              currentTrack?.coverGradient || 'from-zinc-700 to-zinc-900'
            }`}
          />
        )}
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">
            {currentTrack?.title || 'No track selected'}
          </div>
          <div className="truncate text-xs text-zinc-400">
            {currentTrack?.subtitle || 'Pick a song or podcast from Home'}
          </div>
        </div>
      </div>

      {/* Center: Playback Controls & Seek */}
      <div className="flex flex-1 flex-col items-center gap-1.5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={prevTrack}
            aria-label="Previous track"
            className="text-zinc-400 transition hover:text-white"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black transition hover:scale-105"
          >
            {isPlaying ? <Pause className="h-4 w-4 fill-black" /> : <Play className="h-4 w-4 fill-black pl-0.5" />}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            aria-label="Next track"
            className="text-zinc-400 transition hover:text-white"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        <div className="hidden w-full max-w-md items-center gap-2 sm:flex">
          <span className="w-9 text-right font-mono text-[10px] text-zinc-400">
            {formatTime(progressSec)}
          </span>
          <input
            type="range"
            min={0}
            max={duration}
            value={progressSec}
            onChange={(e) => seek(Number(e.target.value))}
            className="h-1 flex-1 cursor-pointer accent-[#1DB954]"
          />
          <span className="w-9 font-mono text-[10px] text-zinc-400">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: Lyrics Toggle & Volume */}
      <div className="hidden flex-1 items-center justify-end gap-3 sm:flex">
        <button
          type="button"
          onClick={() => setLyricsOpen((v) => !v)}
          title="Toggle Synced Lyrics"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
            lyricsOpen
              ? 'border-[#1DB954]/50 bg-[#1DB954]/15 text-[#1DB954]'
              : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
          }`}
        >
          <Mic2 className="h-3.5 w-3.5 text-amber-400" />
          Lyrics
        </button>

        <button
          type="button"
          onClick={() => setVolume(volume > 0 ? 0 : 0.45)}
          aria-label="Toggle mute"
          className="text-zinc-400 hover:text-white"
        >
          {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="h-1 w-24 cursor-pointer accent-[#1DB954]"
        />
      </div>
    </footer>
    </>
  );
}

