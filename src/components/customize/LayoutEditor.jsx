import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useHomeLayout } from '../../context/HomeLayoutContext';
import { useToast } from '../../context/ToastContext';
import PresetPicker from './PresetPicker';
import SortableSectionRow from './SortableSectionRow';
import HomePreview from './HomePreview';

gsap.registerPlugin(useGSAP);

export default function LayoutEditor() {
  const {
    sections,
    activePreset,
    media,
    saveLayout,
    resetLayout,
    applyPresetToSections,
  } = useHomeLayout();
  const { showToast } = useToast();

  const [draftSections, setDraftSections] = useState([]);
  const [draftPreset, setDraftPreset] = useState('all');
  const [dragIndex, setDragIndex] = useState(null);
  const [saving, setSaving] = useState(false);
  const editorRef = useRef(null);

  useEffect(() => {
    setDraftSections(sections);
    setDraftPreset(activePreset);
  }, [sections, activePreset]);

  useGSAP(
    () => {
      gsap.from('.editor-panel', {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power2.out',
      });
    },
    { scope: editorRef }
  );

  const handleToggleVisible = (id) => {
    setDraftPreset('custom');
    setDraftSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
    );
  };

  const handleMove = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= draftSections.length) return;
    setDraftPreset('custom');
    setDraftSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleSelectPreset = (presetKey) => {
    setDraftPreset(presetKey);
    setDraftSections((prev) => applyPresetToSections(presetKey, prev));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await saveLayout(draftSections, draftPreset);
      showToast({ message: 'Home Screen layout saved' });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const restored = await resetLayout();
    setDraftSections(restored);
    setDraftPreset('all');
    showToast({ message: 'Home Screen layout reset to default' });
  };

  return (
    <div ref={editorRef} className="space-y-6 pb-12">
      {/* Header */}
      <div className="editor-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#15151b] p-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#1DB954] uppercase">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Home Screen Control
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Customize Home Layout
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Drag to reorder whole sections, toggle visibility, or apply a preset with live
            preview.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-5 py-2 text-xs font-bold text-black transition hover:bg-[#1ed760] disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Layout'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Presets & Sortable Rows */}
        <div className="editor-panel space-y-6 lg:col-span-7">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-bold tracking-wider text-zinc-300 uppercase">
              1. Quick Presets
            </h2>
            <PresetPicker
              activePreset={draftPreset}
              onSelectPreset={handleSelectPreset}
            />
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-sm font-bold tracking-wider text-zinc-300 uppercase">
              2. Section Order & Visibility (Drag or Use Arrows)
            </h2>
            <div className="space-y-2.5">
              {draftSections.map((sec, idx) => (
                <SortableSectionRow
                  key={sec.id}
                  section={sec}
                  index={idx}
                  total={draftSections.length}
                  onToggleVisible={handleToggleVisible}
                  onMove={handleMove}
                  isDragging={dragIndex === idx}
                  onDragStart={setDragIndex}
                  onDragOver={() => {}}
                  onDrop={(dropIdx) => {
                    if (dragIndex !== null && dragIndex !== dropIdx) {
                      handleMove(dragIndex, dropIdx);
                    }
                    setDragIndex(null);
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live HomePreview */}
        <div className="editor-panel lg:col-span-5">
          <HomePreview sections={draftSections} media={media} />
        </div>
      </div>
    </div>
  );
}

