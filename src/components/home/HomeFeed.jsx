import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Box, CloudDownload, EyeOff, FolderKanban, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useHomeLayout } from '../../context/HomeLayoutContext';
import FilterChips from './FilterChips';
import ShelfSection from './ShelfSection';
import ErrorBoundary from '../shared/ErrorBoundary';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SplineShowcase = lazy(() => import('../SplineShowcase'));

export default function HomeFeed({ searchQuery, onContextMenu }) {
  const { sections, activePreset, media, loading, error, quickSelectPreset } =
    useHomeLayout();
  const [showSplineHero, setShowSplineHero] = useState(true);
  const feedRef = useRef(null);

  const visibleSections = useMemo(
    () => sections.filter((s) => s.visible),
    [sections]
  );

  const filteredMedia = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    if (!q) return media;
    return media.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [media, searchQuery]);

  useGSAP(
    () => {
      if (loading) return;
      gsap.from('.home-hero-animate', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
      });

      gsap.utils.toArray('.shelf-section').forEach((sec) => {
        gsap.from(sec, {
          y: 28,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 88%',
            once: true,
          },
        });
      });
    },
    { scope: feedRef, dependencies: [loading, visibleSections.length] }
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-48 animate-pulse rounded-3xl bg-white/5" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 text-sm text-rose-200">
        Could not load your Home Feed right now: <span className="font-mono">{error}</span>.
      </div>
    );
  }

  return (
    <div ref={feedRef} className="space-y-8 pb-12">
      {/* Dual-Tone Cinematic 3D + GSAP Spotify-Enhanced Hero Banner */}
      <section className="home-hero-animate duotone-hero relative overflow-hidden rounded-3xl border border-white/10 p-6 sm:p-8">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1DB954]/35 bg-gradient-to-r from-[#1DB954]/15 to-amber-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Dual-Tone Audio Space • Personalized Listening</span>
            </div>

            <h1 className="font-display text-3xl leading-tight font-bold text-white sm:text-4xl">
              Your Audio Space,{' '}
              <span className="duotone-text">
                Reimagined & Controlled.
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-300">
              Show, hide, and reorder Home shelves with saved presets, or jump into the
              full-width Library Manager for Ctrl/Shift multi-select, drag-to-folder, and
              safe Undo actions.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/customize"
                className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-xs font-bold text-black transition hover:scale-[1.02] hover:bg-[#1ed760]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Customize Home
              </Link>
              <Link
                to="/library"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <FolderKanban className="h-3.5 w-3.5" />
                Open Library Manager
              </Link>
              <Link
                to="/discover"
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
              >
                <CloudDownload className="h-3.5 w-3.5" />
                Import External Songs
              </Link>
              <button
                type="button"
                onClick={() => setShowSplineHero((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2 text-xs text-zinc-300 transition hover:bg-white/10"
              >
                <Box className="h-3.5 w-3.5 text-violet-400" />
                {showSplineHero ? 'Hide 3D Stage' : 'Show 3D Stage'}
              </button>
            </div>
          </div>

          {showSplineHero && (
            <div className="h-56 w-full lg:col-span-5 lg:h-64">
              <ErrorBoundary fallbackTitle="3D stage could not load">
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center rounded-2xl border border-white/10 bg-black/40 text-xs text-zinc-400">
                      Initializing 3D Stage...
                    </div>
                  }
                >
                  <SplineShowcase />
                </Suspense>
              </ErrorBoundary>
            </div>
          )}
        </div>
      </section>

      {/* FilterChips + Quick Customize Link */}
      <div className="home-hero-animate flex flex-wrap items-center justify-between gap-4">
        <FilterChips activePreset={activePreset} onSelectPreset={quickSelectPreset} />
        <Link
          to="/customize"
          className="text-xs font-semibold text-zinc-400 transition hover:text-[#1DB954]"
        >
          Edit sections ({visibleSections.length}/{sections.length} visible) →
        </Link>
      </div>

      {/* Shelves */}
      {visibleSections.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#18181d] p-12 text-center">
          <EyeOff className="h-8 w-8 text-zinc-500" />
          <h3 className="font-display text-lg font-semibold text-white">
            All Home sections are hidden
          </h3>
          <p className="text-xs text-zinc-400">
            Use Customize Home or pick a preset chip above to bring shelves back.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {visibleSections.map((section) => {
            const sectionItems = filteredMedia.filter(
              (m) => m.shelfKey === section.id
            );
            return (
              <ShelfSection
                key={section.id}
                section={section}
                items={sectionItems}
                onContextMenu={onContextMenu}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

