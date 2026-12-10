import React, { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { PlayerProvider } from './context/PlayerContext';
import { HomeLayoutProvider } from './context/HomeLayoutContext';
import { LibraryProvider } from './context/LibraryContext';
import { useContextMenu } from './hooks/useContextMenu';
import AppShell from './components/shared/AppShell';
import ErrorBoundary from './components/shared/ErrorBoundary';
import HomeFeed from './components/home/HomeFeed';

// Code-split secondary heavy routes with React.lazy + Suspense
const LayoutEditor = lazy(() => import('./components/customize/LayoutEditor'));
const LibraryManager = lazy(() => import('./components/library/LibraryManager'));
const FolderView = lazy(() => import('./components/folder/FolderView'));
const DiscoverStudio = lazy(() => import('./components/discover/DiscoverStudio'));

function RouteLoader() {
  return (
    <div className="space-y-4">
      <div className="h-32 animate-pulse rounded-3xl bg-white/5" />
      <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
    </div>
  );
}

function AppRoutes() {
  const [searchQuery, setSearchQuery] = useState('');
  const { menuState, openContextMenu, closeContextMenu } = useContextMenu();

  return (
    <AppShell
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      menuState={menuState}
      onCloseMenu={closeContextMenu}
    >
      <ErrorBoundary fallbackTitle="Page failed to render">
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route
              path="/"
              element={
                <HomeFeed
                  searchQuery={searchQuery}
                  onContextMenu={openContextMenu}
                />
              }
            />
            <Route path="/customize" element={<LayoutEditor />} />
            <Route
              path="/library"
              element={<LibraryManager onContextMenu={openContextMenu} />}
            />
            <Route
              path="/folder/:id"
              element={<FolderView onContextMenu={openContextMenu} />}
            />
            <Route path="/discover" element={<DiscoverStudio />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <PlayerProvider>
          <HomeLayoutProvider>
            <LibraryProvider>
              <AppRoutes />
            </LibraryProvider>
          </HomeLayoutProvider>
        </PlayerProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
