import { useCallback, useEffect, useState } from 'react';

export function useContextMenu() {
  const [menuState, setMenuState] = useState(null);

  const openContextMenu = useCallback((event, payload) => {
    event.preventDefault();
    event.stopPropagation();
    const x = Math.min(event.clientX, window.innerWidth - 220);
    const y = Math.min(event.clientY, window.innerHeight - 240);
    setMenuState({ x, y, ...payload });
  }, []);

  const closeContextMenu = useCallback(() => {
    setMenuState(null);
  }, []);

  useEffect(() => {
    if (!menuState) return undefined;
    const handleDismiss = () => setMenuState(null);
    window.addEventListener('click', handleDismiss);
    window.addEventListener('scroll', handleDismiss, true);
    return () => {
      window.removeEventListener('click', handleDismiss);
      window.removeEventListener('scroll', handleDismiss, true);
    };
  }, [menuState]);

  return { menuState, openContextMenu, closeContextMenu };
}

