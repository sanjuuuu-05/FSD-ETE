import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import Spline from '@splinetool/react-spline';
import { Box, Loader2, RefreshCw } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export const DEFAULT_SPLINE_SCENE = '';

class SplineErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function CinematicAudioStage() {
  const mountRef = useRef(null);
  const { currentTrack, isPlaying } = usePlayer();
  const stateRef = useRef({
    isPlaying: false,
    bpm: 118,
    energy: 75,
  });

  useEffect(() => {
    stateRef.current = {
      isPlaying,
      bpm: currentTrack?.bpm || 118,
      energy: currentTrack?.songDna?.energy || 75,
    };
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090b10, 0.065);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.15, 5.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Dual-Tone Cinematic Lighting: Spotify Emerald (#1DB954) + Warm Amber (#F59E0B)
    const ambientLight = new THREE.AmbientLight(0xd1fae5, 0.35);
    scene.add(ambientLight);

    const emeraldLight = new THREE.PointLight(0x1db954, 7.5, 16);
    emeraldLight.position.set(3.2, 2.4, 2.8);
    scene.add(emeraldLight);

    const amberLight = new THREE.PointLight(0xf59e0b, 6.5, 16);
    amberLight.position.set(-3.4, -1.2, 2.6);
    scene.add(amberLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.8);
    rimLight.position.set(0, 4, -4);
    scene.add(rimLight);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // 1. Sculpted Dual-Tone TorusKnot Resonance Core
    const knotGeo = new THREE.TorusKnotGeometry(0.64, 0.17, 180, 28, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      emissive: 0x064e3b,
      emissiveIntensity: 0.45,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const knotCore = new THREE.Mesh(knotGeo, knotMat);
    knotCore.position.y = 0.25;
    stageGroup.add(knotCore);

    // Wireframe Energy Halo around the Knot
    const haloGeo = new THREE.IcosahedronGeometry(1.18, 2);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x1db954,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.y = 0.25;
    stageGroup.add(haloMesh);

    // 2. Reflective 3D Vinyl Turntable Disc & Concentric Grooves
    const vinylGroup = new THREE.Group();
    vinylGroup.position.y = -0.68;

    const discGeo = new THREE.CylinderGeometry(1.95, 1.98, 0.06, 72);
    const discMat = new THREE.MeshPhysicalMaterial({
      color: 0x09090d,
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 0.9,
    });
    const vinylDisc = new THREE.Mesh(discGeo, discMat);
    vinylGroup.add(vinylDisc);

    // Concentric Groove Rings (Alternating Emerald & Amber)
    [0.85, 1.15, 1.45, 1.75].forEach((r, idx) => {
      const grooveGeo = new THREE.TorusGeometry(r, 0.012, 12, 96);
      const grooveMat = new THREE.MeshStandardMaterial({
        color: idx % 2 === 0 ? 0x1db954 : 0xf59e0b,
        emissive: idx % 2 === 0 ? 0x1db954 : 0xf59e0b,
        emissiveIntensity: 0.9,
      });
      const groove = new THREE.Mesh(grooveGeo, grooveMat);
      groove.rotation.x = Math.PI / 2;
      groove.position.y = 0.035;
      vinylGroup.add(groove);
    });
    stageGroup.add(vinylGroup);

    // 3. Dual Gyroscopic Gimbal Rings
    const gimbal1Geo = new THREE.TorusGeometry(1.52, 0.022, 16, 110);
    const gimbal1Mat = new THREE.MeshStandardMaterial({
      color: 0x1db954,
      emissive: 0x1db954,
      emissiveIntensity: 1.1,
      metalness: 0.7,
      roughness: 0.15,
    });
    const gimbal1 = new THREE.Mesh(gimbal1Geo, gimbal1Mat);
    gimbal1.position.y = 0.25;
    gimbal1.rotation.x = Math.PI / 3;
    stageGroup.add(gimbal1);

    const gimbal2Geo = new THREE.TorusGeometry(1.82, 0.018, 16, 110);
    const gimbal2Mat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.85,
    });
    const gimbal2 = new THREE.Mesh(gimbal2Geo, gimbal2Mat);
    gimbal2.position.y = 0.25;
    gimbal2.rotation.x = -Math.PI / 2.8;
    gimbal2.rotation.y = 0.4;
    stageGroup.add(gimbal2);

    // 4. 48 Volumetric Dual-Tone Equalizer Bars around the Vinyl Rim
    const barCount = 48;
    const barsGroup = new THREE.Group();
    barsGroup.position.y = -0.62;
    const barGeo = new THREE.BoxGeometry(0.045, 0.28, 0.045);
    const bars = [];

    for (let i = 0; i < barCount; i += 1) {
      const angle = (i / barCount) * Math.PI * 2;
      const radius = 2.08;
      const isEmerald = i % 2 === 0;
      const mat = new THREE.MeshStandardMaterial({
        color: isEmerald ? 0x1db954 : 0xf59e0b,
        emissive: isEmerald ? 0x1db954 : 0xf59e0b,
        emissiveIntensity: 0.75,
        metalness: 0.5,
        roughness: 0.25,
      });
      const bar = new THREE.Mesh(barGeo, mat);
      bar.position.set(Math.cos(angle) * radius, 0.14, Math.sin(angle) * radius);
      barsGroup.add(bar);
      bars.push(bar);
    }
    stageGroup.add(barsGroup);

    // 5. Dual-Tone Starfield Particles (220 points)
    const createParticles = (hex, count) => {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        pos[i * 3] = (Math.random() - 0.5) * 11;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: hex,
        size: 0.045,
        transparent: true,
        opacity: 0.75,
      });
      return new THREE.Points(geo, mat);
    };

    const emeraldStars = createParticles(0x34d399, 110);
    const amberStars = createParticles(0xfbbf24, 110);
    scene.add(emeraldStars);
    scene.add(amberStars);

    // Interactive Pointer Parallax + Drag Orbit
    let targetRotX = 0.06;
    let targetRotY = 0;
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        targetRotY += dx * 0.009;
        targetRotX = Math.max(-0.55, Math.min(0.65, targetRotX + dy * 0.008));
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        targetRotY = nx * 0.42;
        targetRotX = 0.06 + ny * 0.2;
      }
    };

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { isPlaying: playing, bpm, energy } = stateRef.current;

      // Exact beat-locked envelope: spikes at beatPhase === 0, decays exponentially
      const beatsPerSec = (bpm || 120) / 60;
      const beatPhase = (t * beatsPerSec) % 1;
      const beatHit = playing ? Math.pow(Math.max(0, 1 - beatPhase * 3.0), 2.2) : 0;
      const halfBeatPhase = (t * beatsPerSec * 2) % 1;
      const subHit = playing ? Math.pow(Math.max(0, 1 - halfBeatPhase * 3.5), 2) : 0;
      const energyBoost = 0.65 + (energy / 100) * 0.75;

      const tempoFactor = beatsPerSec * (playing ? 1.15 : 0.35);
      const pulse = playing
        ? 0.96 + beatHit * 0.24 * energyBoost + subHit * 0.06
        : 1 + Math.sin(t * 1.6) * 0.025;

      knotCore.scale.setScalar(pulse);
      knotCore.rotation.y += (0.005 + beatHit * 0.025) * tempoFactor;
      knotCore.rotation.x += (0.003 + subHit * 0.012) * tempoFactor;

      // Beat-reactive dual-tone lights
      emeraldLight.intensity = playing ? 5.5 + beatHit * 11 * energyBoost : 6.5;
      amberLight.intensity = playing ? 4.5 + subHit * 9 * energyBoost : 5.5;
      knotMat.emissiveIntensity = playing ? 0.35 + beatHit * 0.85 : 0.4;

      haloMesh.scale.setScalar(1 + beatHit * 0.14);
      haloMesh.rotation.y -= 0.0035 * tempoFactor;
      vinylGroup.rotation.y += (playing ? 0.016 : 0.004) * tempoFactor;

      gimbal1.rotation.z += (0.006 + beatHit * 0.02) * tempoFactor;
      gimbal1.rotation.y += 0.004 * tempoFactor;
      gimbal2.rotation.z -= (0.005 + subHit * 0.015) * tempoFactor;

      barsGroup.rotation.y += 0.0025 * tempoFactor;
      bars.forEach((bar, idx) => {
        const band = idx % 3; // 0: bass, 1: mids, 2: highs
        const ripple = Math.sin(t * beatsPerSec * Math.PI * 2 + idx * 0.4) * 0.5 + 0.5;
        const beatDrive = band === 0 ? beatHit * 2.1 : band === 1 ? (beatHit + subHit) * 0.95 : subHit * 1.5;
        const amp = playing
          ? 0.35 + (beatDrive + ripple * 0.55) * energyBoost
          : 0.4 + ripple * 0.35;
        bar.scale.y = amp;
        bar.position.y = (0.28 * amp) / 2;
      });

      emeraldStars.rotation.y = t * 0.035;
      amberStars.rotation.y = -t * 0.025;

      camera.position.y = 1.15 + Math.sin(t * 0.65) * 0.06 + beatHit * 0.05;

      stageGroup.rotation.y += (targetRotY - stageGroup.rotation.y) * 0.06;
      stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * 0.06;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_35%_35%,rgba(29,185,84,0.18),transparent_55%),radial-gradient(circle_at_70%_70%,rgba(245,158,11,0.16),rgba(9,11,16,0.95)_70%)]">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-zinc-200 backdrop-blur-md">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isPlaying ? 'animate-pulse bg-[#1DB954]' : 'bg-amber-400'
            }`}
          />
          {currentTrack
            ? `${currentTrack.title} • ${currentTrack.bpm} BPM`
            : 'Dual-Tone 3D Resonance • Drag to Orbit'}
        </span>
        <span className="rounded-full border border-amber-400/25 bg-black/60 px-2.5 py-1 text-amber-300 backdrop-blur-md">
          3D Stage
        </span>
      </div>
    </div>
  );
}

export default function SplineShowcase({ sceneUrl = DEFAULT_SPLINE_SCENE, onSplineLoad }) {
  const splineRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  if (!sceneUrl) {
    return <CinematicAudioStage />;
  }

  const handleLoad = (splineApp) => {
    splineRef.current = splineApp;
    setIsLoaded(true);
    setLoadFailed(false);
    if (onSplineLoad) {
      onSplineLoad(splineApp);
    }
  };

  const fallbackView = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/80 p-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1DB954]/15 text-[#1DB954]">
        <Box className="h-6 w-6" />
      </div>
      <h3 className="font-display text-sm font-semibold text-zinc-100">
        Custom 3D Scene Unavailable
      </h3>
      <button
        type="button"
        onClick={() => setLoadFailed(false)}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Retry
      </button>
    </div>
  );

  if (loadFailed) {
    return fallbackView;
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/60">
      {!isLoaded && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-zinc-950/80 backdrop-blur-sm">
          <Loader2 className="h-6 w-6 animate-spin text-[#1DB954]" />
          <span className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            Loading 3D Scene
          </span>
        </div>
      )}

      <SplineErrorBoundary fallback={fallbackView}>
        <Suspense fallback={null}>
          <Spline
            scene={sceneUrl}
            onLoad={handleLoad}
            onError={() => setLoadFailed(true)}
            className="h-full w-full"
          />
        </Suspense>
      </SplineErrorBoundary>
    </div>
  );
}
