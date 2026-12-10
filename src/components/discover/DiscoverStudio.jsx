import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Check,
  CloudDownload,
  Disc3,
  FolderKanban,
  Home,
  ListPlus,
  Loader2,
  Play,
  PlusCircle,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { mediaApi } from '../../services/api';
import { useHomeLayout } from '../../context/HomeLayoutContext';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { useToast } from '../../context/ToastContext';

export default function DiscoverStudio() {
  const { sections, fetchHome } = useHomeLayout();
  const { playlists, fetchLibrary } = useLibrary();
  const { playTrack, addToQueue } = usePlayer();
  const { showToast } = useToast();

  // External search state
  const [query, setQuery] = useState('Daft Punk');
  const [searching, setSearching] = useState(false);
  const [externalSource, setExternalSource] = useState('');
  const [externalResults, setExternalResults] = useState([]);
  const [selectedExternal, setSelectedExternal] = useState([]);
  const [targetShelf, setTargetShelf] = useState('trending-music');
  const [targetPlaylist, setTargetPlaylist] = useState('');
  const [importing, setImporting] = useState(false);

  // Manual track creation state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [type, setType] = useState('music');
  const [bpm, setBpm] = useState(122);
  const [mood, setMood] = useState('Energetic');
  const [audioUrl, setAudioUrl] = useState('');
  const [creating, setCreating] = useState(false);

  // Live MongoDB Analytics & Library Tracks
  const [analytics, setAnalytics] = useState(null);
  const [libraryTracks, setLibraryTracks] = useState([]);

  const loadAnalytics = useCallback(async () => {
    try {
      const [anaData, mediaData] = await Promise.all([
        mediaApi.getAnalytics(),
        mediaApi.listMedia(),
      ]);
      setAnalytics(anaData);
      setLibraryTracks(mediaData.items || []);
    } catch {
      // Ignore transient analytics error
    }
  }, []);

  const handleExternalSearch = useCallback(async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    try {
      setSearching(true);
      const data = await mediaApi.externalSearch(query.trim());
      setExternalSource(data.source || 'Music Catalog');
      setExternalResults(data.results || []);
      setSelectedExternal([]);
    } catch (err) {
      showToast({ message: `Search error: ${err.message}` });
    } finally {
      setSearching(false);
    }
  }, [query, showToast]);

  useEffect(() => {
    loadAnalytics();
    handleExternalSearch();
  }, [loadAnalytics, handleExternalSearch]);

  const toggleSelectExternal = (extId) => {
    setSelectedExternal((prev) =>
      prev.includes(extId) ? prev.filter((id) => id !== extId) : [...prev, extId]
    );
  };

  const handleImportSelected = async () => {
    const tracks = externalResults.filter((r) => selectedExternal.includes(r.externalId));
    if (tracks.length === 0) return;

    try {
      setImporting(true);
      await mediaApi.importExternal({
        tracks,
        shelfKey: targetShelf,
        playlistId: targetPlaylist || undefined,
      });
      await Promise.all([fetchHome(), fetchLibrary(), loadAnalytics()]);
      setSelectedExternal([]);
      showToast({
        message: `Imported ${tracks.length} track(s) to Imported Tracks & Home`,
      });
    } catch (err) {
      showToast({ message: `Import failed: ${err.message}` });
    } finally {
      setImporting(false);
    }
  };

  const handleManualCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !subtitle.trim()) return;
    try {
      setCreating(true);
      const { item } = await mediaApi.createMedia({
        title: title.trim(),
        subtitle: subtitle.trim(),
        type,
        bpm: Number(bpm),
        mood,
        previewUrl: audioUrl.trim(),
        shelfKey: targetShelf,
        playlistId: targetPlaylist || undefined,
      });
      await Promise.all([fetchHome(), fetchLibrary(), loadAnalytics()]);
      setTitle('');
      setSubtitle('');
      setAudioUrl('');
      playTrack(item);
      showToast({ message: `Created "${item.title}" & started playback` });
    } catch (err) {
      showToast({ message: `Create failed: ${err.message}` });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="duotone-hero flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 p-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-amber-400 uppercase">
            <CloudDownload className="h-3.5 w-3.5 text-[#1DB954]" />
            Dual-Tone Music Discovery & Import
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Discover, Import & Analyze
          </h1>
          <p className="mt-1 text-xs text-zinc-300">
            Discover tracks from external music catalogs, add your own custom songs, and
            auto-organize them into your{' '}
            <span className="font-semibold text-amber-300">Imported Tracks</span> folder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            <Home className="h-3.5 w-3.5 text-[#1DB954]" />
            Home
          </Link>
          <Link
            to="/customize"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-violet-400" />
            Customize
          </Link>
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            <FolderKanban className="h-3.5 w-3.5 text-cyan-400" />
            Library
          </Link>
        </div>
      </div>

      {/* Live MongoDB Analytics Strip */}
      {analytics && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: 'Total Media', val: analytics.mediaCount, accent: 'text-white' },
            { label: 'Music Tracks', val: analytics.musicCount, accent: 'text-[#1DB954]' },
            { label: 'Podcasts', val: analytics.podcastCount, accent: 'text-violet-400' },
            { label: 'Playlists / Folders', val: `${analytics.playlistCount} / ${analytics.folderCount}`, accent: 'text-cyan-400' },
            { label: 'Avg BPM / Energy', val: `${analytics.avgBpm} / ${analytics.avgEnergy}%`, accent: 'text-amber-400' },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-[#15151b] p-4"
            >
              <div className="text-[11px] text-zinc-400">{card.label}</div>
              <div className={`mt-1 font-display text-xl font-bold ${card.accent}`}>
                {card.val}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Target Destination Controls */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-[#15151b] p-4 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-zinc-300">Target Home Shelf:</span>
          <select
            value={targetShelf}
            onChange={(e) => setTargetShelf(e.target.value)}
            className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-zinc-100 outline-none"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-zinc-300">Also Add to Playlist:</span>
          <select
            value={targetPlaylist}
            onChange={(e) => setTargetPlaylist(e.target.value)}
            className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-zinc-100 outline-none"
          >
            <option value="">Auto-save to "Imported Tracks" folder</option>
            {playlists.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: External API Search & Import */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-[#15151b] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                External Source Search
              </h2>
              <p className="text-[11px] text-zinc-400">
                Source: <span className="text-cyan-400">{externalSource || 'Music Catalog'}</span>
              </p>
            </div>

            {selectedExternal.length > 0 && (
              <button
                type="button"
                disabled={importing}
                onClick={handleImportSelected}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2 text-xs font-bold text-black transition hover:bg-[#1ed760]"
              >
                <CloudDownload className="h-3.5 w-3.5" />
                {importing
                  ? 'Importing...'
                  : `Import Selected (${selectedExternal.length})`}
              </button>
            )}
          </div>

          <form onSubmit={handleExternalSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search artist, song, or genre (e.g. Weeknd, Synthwave, Hans Zimmer)..."
                className="w-full rounded-full border border-white/15 bg-black/40 py-2 pr-4 pl-10 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#1DB954]"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black hover:bg-zinc-200"
            >
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
            </button>
          </form>

          <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {externalResults.map((track) => {
              const checked = selectedExternal.includes(track.externalId);
              return (
                <div
                  key={track.externalId}
                  onClick={() => toggleSelectExternal(track.externalId)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                    checked
                      ? 'border-[#1DB954] bg-[#1DB954]/15'
                      : 'border-white/5 bg-black/30 hover:bg-white/5'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {track.artworkUrl ? (
                      <img
                        src={track.artworkUrl}
                        alt={track.title}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-700">
                        <Disc3 className="h-5 w-5 text-white" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">
                        {track.title}
                      </div>
                      <div className="truncate text-[11px] text-zinc-400">
                        {track.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playTrack({ ...track, _id: track.externalId });
                      }}
                      title="Preview & Play"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1DB954] text-black transition hover:scale-105"
                    >
                      <Play className="h-3.5 w-3.5 fill-black pl-0.5" />
                    </button>
                    <span className="hidden rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] text-zinc-300 sm:inline">
                      {track.category} • {track.bpm} BPM
                    </span>
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        checked
                          ? 'border-[#1DB954] bg-[#1DB954] text-black'
                          : 'border-white/25'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Manual Song / Podcast Creator */}
        <form
          onSubmit={handleManualCreate}
          className="space-y-4 rounded-3xl border border-white/10 bg-[#15151b] p-5 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#1DB954]" />
            <h2 className="font-display text-lg font-bold text-white">
              Insert Custom Track
            </h2>
          </div>
          <p className="text-xs text-zinc-400">
            Add a new song or podcast to your collection with custom SongDNA parameters.
          </p>

          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-medium text-zinc-300">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Quantum Bassline"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-white outline-none focus:border-[#1DB954]"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-zinc-300">
                Artist / Show Subtitle
              </label>
              <input
                type="text"
                required
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Sanjay R A • Live Mix"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-white outline-none focus:border-[#1DB954]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-medium text-zinc-300">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-white outline-none"
                >
                  <option value="music">Music</option>
                  <option value="podcast">Podcast</option>
                  <option value="mix">AI Mix</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-300">BPM</label>
                <input
                  type="number"
                  min={60}
                  max={200}
                  value={bpm}
                  onChange={(e) => setBpm(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-white outline-none focus:border-[#1DB954]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-medium text-zinc-300">Mood</label>
              <input
                type="text"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder="Energetic, Calm, Focus..."
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-white outline-none focus:border-[#1DB954]"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-zinc-300">
                Full-Length Audio URL (Optional .mp3 / .wav)
              </label>
              <input
                type="url"
                value={audioUrl}
                onChange={(e) => setAudioUrl(e.target.value)}
                placeholder="https://example.com/full-song.mp3"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-white outline-none focus:border-[#1DB954]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1DB954] py-2.5 text-xs font-bold text-black transition hover:bg-[#1ed760] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {creating ? 'Saving Track...' : 'Save & Play Track'}
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-black/30 p-3 text-[11px] text-zinc-400">
            <Activity className="h-4 w-4 shrink-0 text-cyan-400" />
            <span>
              Newly added tracks automatically generate SongDNA metrics and appear on your
              selected Home shelf.
            </span>
          </div>
        </form>
      </div>

      {/* Imported & Saved MongoDB Tracks */}
      <div className="space-y-4 rounded-3xl border border-white/10 bg-[#15151b] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Saved & Imported Tracks ({libraryTracks.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Newest imported and custom tracks appear first. Click Play to stream immediately.
            </p>
          </div>
          <Link
            to="/"
            className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            View on Home →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {libraryTracks.slice(0, 12).map((item) => (
            <div
              key={item._id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/5 bg-black/30 p-3 transition hover:border-white/15 hover:bg-white/5"
            >
              <div className="flex min-w-0 items-center gap-3">
                {item.artworkUrl ? (
                  <img
                    src={item.artworkUrl}
                    alt={item.title}
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className={`h-10 w-10 shrink-0 rounded-lg bg-gradient-to-br ${item.coverGradient}`}
                  />
                )}
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">
                    {item.title}
                  </div>
                  <div className="truncate text-[11px] text-zinc-400">
                    {item.subtitle}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => playTrack(item)}
                  title="Play"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1DB954] text-black transition hover:scale-105"
                >
                  <Play className="h-3.5 w-3.5 fill-black pl-0.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToQueue(item);
                    showToast({ message: `Added "${item.title}" to queue` });
                  }}
                  title="Add to Queue"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-200 hover:bg-white/20"
                >
                  <ListPlus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await mediaApi.deleteMedia(item._id);
                    await Promise.all([fetchHome(), loadAnalytics()]);
                    showToast({ message: `Removed "${item.title}"` });
                  }}
                  title="Delete Track"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-rose-500/15 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

