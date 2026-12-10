import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from 'react';

const PlayerContext = createContext(null);

const INITIAL_STATE = {
  currentTrack: null,
  queue: [],
  history: [],
  isPlaying: false,
  progressSec: 0,
  audioDuration: 0,
  volume: 0.45,
  rightPanelOpen: true,
};

function playerReducer(state, action) {
  switch (action.type) {
    case 'PLAY_TRACK': {
      const nextHistory = state.currentTrack
        ? [state.currentTrack, ...state.history].slice(0, 20)
        : state.history;
      return {
        ...state,
        currentTrack: action.track,
        history: nextHistory,
        isPlaying: true,
        progressSec: 0,
        audioDuration: action.track?.durationSec || 210,
      };
    }
    case 'SET_AUDIO_DURATION':
      return { ...state, audioDuration: action.audioDuration };
    case 'TOGGLE_PLAY':
      if (!state.currentTrack) return state;
      return { ...state, isPlaying: !state.isPlaying };
    case 'SET_PROGRESS':
      return { ...state, progressSec: action.progressSec };
    case 'SET_VOLUME':
      return { ...state, volume: action.volume };
    case 'ADD_TO_QUEUE': {
      const exists = state.queue.some((t) => t._id === action.track._id);
      if (exists) return state;
      return { ...state, queue: [...state.queue, action.track] };
    }
    case 'REMOVE_FROM_QUEUE':
      return {
        ...state,
        queue: state.queue.filter((t) => t._id !== action.trackId),
      };
    case 'NEXT_TRACK': {
      if (state.queue.length === 0) {
        return { ...state, isPlaying: false, progressSec: 0 };
      }
      const [next, ...rest] = state.queue;
      const nextHistory = state.currentTrack
        ? [state.currentTrack, ...state.history].slice(0, 20)
        : state.history;
      return {
        ...state,
        currentTrack: next,
        queue: rest,
        history: nextHistory,
        isPlaying: true,
        progressSec: 0,
      };
    }
    case 'PREV_TRACK': {
      if (state.history.length === 0) {
        return { ...state, progressSec: 0 };
      }
      const [prev, ...restHistory] = state.history;
      const nextQueue = state.currentTrack ? [state.currentTrack, ...state.queue] : state.queue;
      return {
        ...state,
        currentTrack: prev,
        history: restHistory,
        queue: nextQueue,
        isPlaying: true,
        progressSec: 0,
      };
    }
    case 'TOGGLE_RIGHT_PANEL':
      return { ...state, rightPanelOpen: !state.rightPanelOpen };
    default:
      return state;
  }
}

export function PlayerProvider({ children }) {
  const [state, dispatch] = useReducer(playerReducer, INITIAL_STATE);
  const audioCtxRef = useRef(null);
  const gainRef = useRef(null);
  const oscRef = useRef(null);
  const htmlAudioRef = useRef(null);

  const stopSynth = useCallback(() => {
    try {
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
        oscRef.current = null;
      }
    } catch {
      // Ignore already stopped oscillator
    }
  }, []);

  const stopAllAudio = useCallback(() => {
    try {
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
        htmlAudioRef.current.src = '';
        htmlAudioRef.current = null;
      }
      stopSynth();
    } catch {
      // Ignore already stopped audio
    }
  }, [stopSynth]);

  const startSynth = useCallback(
    (freq = 220, volume = 0.35) => {
      try {
        stopAllAudio();
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(volume * 0.04, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
        gainRef.current = gain;
      } catch {
        // Ignore browser autoplay restrictions
      }
    },
    [stopAllAudio]
  );

  // Load HTML5 Audio only when the active track changes
  useEffect(() => {
    stopAllAudio();
    if (!state.currentTrack?.previewUrl) return undefined;

    const audio = new Audio(state.currentTrack.previewUrl);
    audio.volume = state.volume;
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        dispatch({ type: 'SET_AUDIO_DURATION', audioDuration: Math.floor(audio.duration) });
      }
    };
    audio.ontimeupdate = () => {
      dispatch({ type: 'SET_PROGRESS', progressSec: audio.currentTime });
    };
    audio.onended = () => dispatch({ type: 'NEXT_TRACK' });
    htmlAudioRef.current = audio;

    return () => stopAllAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentTrack?._id, state.currentTrack?.previewUrl, stopAllAudio]);

  // Handle Play / Pause without resetting the timeline
  useEffect(() => {
    if (!state.currentTrack) return;

    if (state.isPlaying) {
      if (state.currentTrack.previewUrl && htmlAudioRef.current) {
        htmlAudioRef.current.play().catch(() => {
          startSynth(state.currentTrack.audioFreq || 220, state.volume);
        });
      } else {
        startSynth(state.currentTrack.audioFreq || 220, state.volume);
      }
    } else {
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
      }
      stopSynth();
    }
  }, [state.isPlaying, state.currentTrack, startSynth, stopSynth]);

  useEffect(() => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = state.volume;
    }
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setValueAtTime(
        state.volume * 0.04,
        audioCtxRef.current.currentTime
      );
    }
  }, [state.volume]);

  // Playback progress ticker (only when not driven by HTML5 Audio timeupdate)
  useEffect(() => {
    if (!state.isPlaying || !state.currentTrack || state.currentTrack.previewUrl) {
      return undefined;
    }
    const duration = state.currentTrack.durationSec || 200;
    const interval = setInterval(() => {
      dispatch({
        type: 'SET_PROGRESS',
        progressSec: state.progressSec + 1 >= duration ? 0 : state.progressSec + 1,
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [state.isPlaying, state.currentTrack, state.progressSec]);

  const playTrack = useCallback((track) => {
    dispatch({ type: 'PLAY_TRACK', track });
  }, []);

  const togglePlay = useCallback(() => {
    dispatch({ type: 'TOGGLE_PLAY' });
  }, []);

  const seek = useCallback((progressSec) => {
    let nextTime = Math.max(0, progressSec);
    if (htmlAudioRef.current) {
      const maxDur = Number.isFinite(htmlAudioRef.current.duration)
        ? htmlAudioRef.current.duration
        : nextTime;
      nextTime = Math.min(nextTime, Math.max(0, maxDur - 0.1));
      htmlAudioRef.current.currentTime = nextTime;
    }
    dispatch({ type: 'SET_PROGRESS', progressSec: nextTime });
  }, []);

  const setVolume = useCallback((volume) => {
    dispatch({ type: 'SET_VOLUME', volume });
  }, []);

  const addToQueue = useCallback((track) => {
    dispatch({ type: 'ADD_TO_QUEUE', track });
  }, []);

  const removeFromQueue = useCallback((trackId) => {
    dispatch({ type: 'REMOVE_FROM_QUEUE', trackId });
  }, []);

  const nextTrack = useCallback(() => {
    dispatch({ type: 'NEXT_TRACK' });
  }, []);

  const prevTrack = useCallback(() => {
    dispatch({ type: 'PREV_TRACK' });
  }, []);

  const toggleRightPanel = useCallback(() => {
    dispatch({ type: 'TOGGLE_RIGHT_PANEL' });
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        playTrack,
        togglePlay,
        seek,
        setVolume,
        addToQueue,
        removeFromQueue,
        nextTrack,
        prevTrack,
        toggleRightPanel,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}

