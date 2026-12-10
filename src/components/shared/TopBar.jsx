import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CloudDownload,
  Disc3,
  FolderKanban,
  Home,
  PanelRight,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';

export default function TopBar({ searchQuery, onSearchChange }) {
  const navigate = useNavigate();
  const { rightPanelOpen, toggleRightPanel } = usePlayer();

  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
      isActive
        ? 'bg-white text-black'
        : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/5 bg-[#0a0a0d]/90 px-4 backdrop-blur-xl sm:px-6">
      {/* Left: Brand + History arrows + Search */}
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pr-3 pl-1.5 transition hover:border-[#1DB954]/40 hover:bg-white/10"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#1DB954] to-amber-500 text-black shadow-md">
            <Disc3 className="h-4 w-4" />
          </span>
          <span className="font-display text-sm font-bold tracking-tight text-white">
            ETE <span className="duotone-text">Studio</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate(1)}
            aria-label="Go forward"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="relative w-48 sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tracks, podcasts, playlists..."
            className="w-full rounded-full border border-white/10 bg-[#1f1f24] py-2 pr-4 pl-10 text-xs text-zinc-100 placeholder-zinc-400 outline-none transition focus:border-[#1DB954]/60 focus:bg-[#242429]"
          />
        </div>
      </div>

      {/* Center: Primary Navigation */}
      <nav className="hidden items-center gap-2 md:flex">
        <NavLink to="/" end className={navClass}>
          <Home className="h-3.5 w-3.5" />
          Home
        </NavLink>
        <NavLink to="/customize" className={navClass}>
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Customize Home
        </NavLink>
        <NavLink to="/library" className={navClass}>
          <FolderKanban className="h-3.5 w-3.5" />
          Library Manager
        </NavLink>
        <NavLink to="/discover" className={navClass}>
          <CloudDownload className="h-3.5 w-3.5" />
          Import Studio
        </NavLink>
      </nav>

      {/* Right: Context Panel Toggle & Profile */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleRightPanel}
          title="Toggle SongDNA & Queue Panel"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            rightPanelOpen
              ? 'border-[#1DB954]/40 bg-[#1DB954]/15 text-[#1DB954]'
              : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
          }`}
        >
          <PanelRight className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Context</span>
        </button>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#18181c] py-1 pr-3 pl-1">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#1DB954] to-amber-500 text-[11px] font-bold text-black">
            S
          </span>
          <span className="hidden text-xs font-medium text-zinc-200 sm:inline">
            Sanjay R A
          </span>
        </div>
      </div>
    </header>
  );
}

