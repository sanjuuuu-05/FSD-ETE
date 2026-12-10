import React from 'react';
import { NavLink } from 'react-router-dom';
import { CloudDownload, FolderKanban, Home, SlidersHorizontal } from 'lucide-react';
import TopBar from './TopBar';
import LibrarySidebar from './LibrarySidebar';
import RightPanel from './RightPanel';
import PlayerBar from './PlayerBar';
import UndoToast from './UndoToast';
import ContextMenu from './ContextMenu';

export default function AppShell({
  children,
  searchQuery,
  onSearchChange,
  menuState,
  onCloseMenu,
}) {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#07070a] text-zinc-100">
      <TopBar searchQuery={searchQuery} onSearchChange={onSearchChange} />

      {/* Mobile Nav Strip */}
      <div className="flex items-center justify-around border-b border-white/5 bg-[#111115] py-2 md:hidden">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-1 text-xs font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-zinc-400'
            }`
          }
        >
          <Home className="h-3.5 w-3.5" />
          Home
        </NavLink>
        <NavLink
          to="/customize"
          className={({ isActive }) =>
            `flex items-center gap-1 text-xs font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-zinc-400'
            }`
          }
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Customize
        </NavLink>
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex items-center gap-1 text-xs font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-zinc-400'
            }`
          }
        >
          <FolderKanban className="h-3.5 w-3.5" />
          Library
        </NavLink>
        <NavLink
          to="/discover"
          className={({ isActive }) =>
            `flex items-center gap-1 text-xs font-semibold ${
              isActive ? 'text-[#1DB954]' : 'text-zinc-400'
            }`
          }
        >
          <CloudDownload className="h-3.5 w-3.5" />
          Import
        </NavLink>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <LibrarySidebar />
        <main className="min-w-0 flex-1 overflow-y-auto bg-[radial-gradient(circle_at_12%_8%,rgba(29,185,84,0.08),transparent_38%),radial-gradient(circle_at_88%_92%,rgba(245,158,11,0.07),transparent_40%),linear-gradient(to_bottom,#131618,#0b0b0f)] p-4 sm:p-6">
          {children}
        </main>
        <RightPanel />
      </div>

      <PlayerBar />
      <UndoToast />
      <ContextMenu menuState={menuState} onClose={onCloseMenu} />
    </div>
  );
}

