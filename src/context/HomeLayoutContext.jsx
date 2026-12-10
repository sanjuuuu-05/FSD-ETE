import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { homeApi } from '../services/api';

const HomeLayoutContext = createContext(null);

export const HOME_PRESETS = {
  all: {
    id: 'all',
    label: 'All Content',
    description: 'Music, podcasts, and personalized blends',
  },
  music: {
    id: 'music',
    label: 'Music Only',
    description: 'Hide podcasts & spoken shows from Home',
  },
  podcasts: {
    id: 'podcasts',
    label: 'Podcasts & Shows',
    description: 'Focus on engineering, AI & tech episodes',
  },
  focus: {
    id: 'focus',
    label: 'Focus Mode',
    description: 'Deep work instrumentals & Jump Back In',
  },
};

export function HomeLayoutProvider({ children }) {
  const [sections, setSections] = useState([]);
  const [activePreset, setActivePreset] = useState('all');
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHome = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await homeApi.getHome();
      const sorted = [...(data.layout?.sections || [])].sort((a, b) => a.order - b.order);
      setSections(sorted);
      setActivePreset(data.layout?.activePreset || 'all');
      setMedia(data.media || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHome();
  }, [fetchHome]);

  const saveLayout = useCallback(async (nextSections, preset = 'custom') => {
    const ordered = nextSections.map((sec, idx) => ({ ...sec, order: idx }));
    const data = await homeApi.saveLayout({
      activePreset: preset,
      sections: ordered,
    });
    const sorted = [...(data.layout?.sections || [])].sort((a, b) => a.order - b.order);
    setSections(sorted);
    setActivePreset(data.layout?.activePreset || preset);
    return sorted;
  }, []);

  const resetLayout = useCallback(async () => {
    const data = await homeApi.resetLayout();
    const sorted = [...(data.layout?.sections || [])].sort((a, b) => a.order - b.order);
    setSections(sorted);
    setActivePreset(data.layout?.activePreset || 'all');
    return sorted;
  }, []);

  const applyPresetToSections = useCallback((presetKey, currentSections) => {
    return currentSections.map((sec) => {
      if (presetKey === 'all') return { ...sec, visible: true };
      if (presetKey === 'music') {
        return { ...sec, visible: sec.contentType !== 'podcast' };
      }
      if (presetKey === 'podcasts') {
        return {
          ...sec,
          visible: sec.contentType === 'podcast' || sec.id === 'jump-back-in',
        };
      }
      if (presetKey === 'focus') {
        return {
          ...sec,
          visible: sec.id === 'focus-chill' || sec.id === 'jump-back-in',
        };
      }
      return sec;
    });
  }, []);

  const quickSelectPreset = useCallback(
    async (presetKey) => {
      const nextSections = applyPresetToSections(presetKey, sections);
      await saveLayout(nextSections, presetKey);
    },
    [applyPresetToSections, saveLayout, sections]
  );

  return (
    <HomeLayoutContext.Provider
      value={{
        sections,
        activePreset,
        media,
        loading,
        error,
        fetchHome,
        saveLayout,
        resetLayout,
        applyPresetToSections,
        quickSelectPreset,
      }}
    >
      {children}
    </HomeLayoutContext.Provider>
  );
}

export function useHomeLayout() {
  const ctx = useContext(HomeLayoutContext);
  if (!ctx) throw new Error('useHomeLayout must be used within HomeLayoutProvider');
  return ctx;
}

