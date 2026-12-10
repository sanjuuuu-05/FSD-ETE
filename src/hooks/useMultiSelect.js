import { useCallback, useRef, useState } from 'react';

/**
 * Supports Ctrl/Cmd multi-select and Shift range-select over an ordered list of IDs.
 */
export function useMultiSelect(orderedIds = []) {
  const [selectedIds, setSelectedIds] = useState([]);
  const lastAnchorRef = useRef(null);

  const handleRowSelect = useCallback(
    (id, event) => {
      const isCtrl = event?.ctrlKey || event?.metaKey;
      const isShift = event?.shiftKey;

      if (isShift && lastAnchorRef.current && orderedIds.includes(lastAnchorRef.current)) {
        const startIdx = orderedIds.indexOf(lastAnchorRef.current);
        const endIdx = orderedIds.indexOf(id);
        if (startIdx !== -1 && endIdx !== -1) {
          const [lo, hi] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
          const rangeIds = orderedIds.slice(lo, hi + 1);
          setSelectedIds((prev) => Array.from(new Set([...prev, ...rangeIds])));
          return;
        }
      }

      if (isCtrl) {
        setSelectedIds((prev) =>
          prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
        lastAnchorRef.current = id;
        return;
      }

      // Single click toggles or selects row
      setSelectedIds((prev) => (prev.length === 1 && prev[0] === id ? [] : [id]));
      lastAnchorRef.current = id;
    },
    [orderedIds]
  );

  const toggleCheckbox = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    lastAnchorRef.current = id;
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(orderedIds);
  }, [orderedIds]);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
    lastAnchorRef.current = null;
  }, []);

  return {
    selectedIds,
    setSelectedIds,
    handleRowSelect,
    toggleCheckbox,
    selectAll,
    clearSelection,
  };
}

