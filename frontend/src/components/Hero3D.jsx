import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Interactive Aurora-Iris 3D Gyroscope Sculpture (Three.js)
 * Features: sculpted metallic Teal-Emerald TorusKnot core, radiant Amethyst nucleus,
 * Mint geodesic astrolabe cage, 3 beveled counter-rotating metallic rings (Teal, Violet, Orchid),
 * orbiting jewel career nodes, and a 3D dual-color galaxy particle disk.
 */
export default function Hero3D({ className = "" }) {
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    const width = el.clientWidth || 460;
    const height = el.clientHeight || 460;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 6.4);

    // Mint + Royal Violet + Soft Orchid 3-point studio lighting
    const ambient = new THREE.AmbientLight(0xf0fdfa, 0.8);
    scene.add(ambient);

    const tealKey = new THREE.DirectionalLight(0x2dd4bf, 2.8);
    tealKey.position.set(4.5, 4, 5);
    scene.add(tealKey);

    const violetRim = new THREE.PointLight(0xa78bfa, 4.2, 20);
    violetRim.position.set(-4.5, -2.5, 3.2);
    scene.add(violetRim);

    const orchidBack = new THREE.PointLight(0xe879f9, 3.0, 18);
    orchidBack.position.set(2.5, 3.5, -2.5);
    scene.add(orchidBack);

    const emeraldUnder = new THREE.PointLight(0x34d399, 2.6, 16);
    emeraldUnder.position.set(0, -4, 1.5);
    scene.add(emeraldUnder);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Sculptural metallic Teal-Emerald TorusKnot core
    const knotGeo = new THREE.TorusKnotGeometry(0.84, 0.23, 140, 24, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x14b8a6,
      emissive: 0x115e59,
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      sheen: 0.75,
      sheenColor: new THREE.Color(0xc4b5fd),
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    root.add(knot);

    // 2. Inner glowing faceted Amethyst compass nucleus
    const coreGeo = new THREE.OctahedronGeometry(0.46, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0xa855f7,
      emissiveIntensity: 1.25,
      roughness: 0.15,
      metalness: 0.45,
      transparent: true,
      opacity: 0.88,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    root.add(core);

    // 3. Outer Mint geodesic astrolabe wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(1.64, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    root.add(cage);

    // 4. Glowing pearl-mint vertex beacons on the cage
    const beaconGeo = new THREE.BufferGeometry();
    beaconGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(cageGeo.attributes.position.array), 3)
    );
    const beaconMat = new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.085,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beacons = new THREE.Points(beaconGeo, beaconMat);
    root.add(beacons);

    // 5. Three counter-rotating beveled metallic gyroscope rings
    const ringConfigs = [
      { r: 2.04, tube: 0.03, color: 0x14b8a6, rx: 1.15, ry: 0.3, op: 0.82 },   // Teal
      { r: 2.38, tube: 0.022, color: 0x8b5cf6, rx: 1.95, ry: -0.5, op: 0.72 }, // Royal Violet
      { r: 2.72, tube: 0.016, color: 0xe879f9, rx: 0.6, ry: 1.1, op: 0.48 },   // Orchid
    ];
    const rings = ringConfigs.map((cfg) => {
      const g = new THREE.TorusGeometry(cfg.r, cfg.tube, 18, 130);
      const m = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: cfg.op,
        roughness: 0.18,
        metalness: 0.75,
      });
      const mesh = new THREE.Mesh(g, m);
      mesh.rotation.set(cfg.rx, cfg.ry, 0);
      root.add(mesh);
      return { mesh, geo: g, mat: m };
    });

    // 6. Orbiting 3D jewel satellites
    const satColors = [0x2dd4bf, 0xa78bfa, 0xf0abfc, 0x34d399, 0xc084fc, 0x5eead4];
    const satGeos = [
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.TetrahedronGeometry(0.17, 0),
      new THREE.DodecahedronGeometry(0.135, 0),
    ];
    const satellites = satColors.map((col, i) => {
      const geo = satGeos[i % satGeos.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.72,
        roughness: 0.16,
        metalness: 0.62,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / satColors.length) * Math.PI * 2;
      const radius = 2.04 + (i % 3) * 0.34;
      const tilt = (i % 2 === 0 ? 1 : -1) * 0.58;
      root.add(mesh);
      return { mesh, mat, angle, radius, tilt, speed: 0.38 + (i % 3) * 0.13, phase: i * 1.15 };
    });

    // 7. Swirling 3D Mint + Violet + Orchid galaxy particle disk
    const pCount = 340;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const palette = [
      new THREE.Color(0x2dd4bf),
      new THREE.Color(0xa78bfa),
      new THREE.Color(0xf0abfc),
    ];

    for (let i = 0; i < pCount; i++) {
      const inDisk = i < 200;
      if (inDisk) {
        const rad = 2.2 + Math.random() * 2.1;
        const theta = Math.random() * Math.PI * 2;
        pPos[i * 3] = Math.cos(theta) * rad;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 0.55;
        pPos[i * 3 + 2] = Math.sin(theta) * rad;
      } else {
        const rad = 2.7 + Math.random() * 2.6;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        pPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        pPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        pPos[i * 3 + 2] = rad * Math.cos(phi);
      }
      const c = palette[i % palette.length];
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    particles.rotation.x = 0.25;
    particles.rotation.z = -0.18;
    scene.add(particles);

    // Theme reactivity
    const syncTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      knotMat.color.setHex(isDark ? 0x14b8a6 : 0x0d9488);
      knotMat.emissive.setHex(isDark ? 0x115e59 : 0x134e4a);
      knotMat.emissiveIntensity = isDark ? 0.5 : 0.24;
      cageMat.color.setHex(isDark ? 0x5eead4 : 0x7c3aed);
      cageMat.opacity = isDark ? 0.26 : 0.2;
      beaconMat.color.setHex(isDark ? 0x99f6e4 : 0x7c3aed);
      beaconMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
      pMat.opacity = isDark ? 0.75 : 0.55;
      ambient.intensity = isDark ? 0.8 : 1.15;
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Pointer parallax & drag-to-orbit
    let targetX = 0;
    let targetY = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragRotY = 0;
    let dragRotX = 0;

    const onPointerMove = (e) => {
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetX = Math.max(-1, Math.min(1, nx)) * 0.42;
      targetY = Math.max(-1, Math.min(1, ny)) * 0.32;
      if (dragging) {
        dragRotY += (e.clientX - lastX) * 0.009;
        dragRotX += (e.clientY - lastY) * 0.007;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    };
    const onPointerDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      const w = el.clientWidth || 460;
      const h = el.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    let rafId;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = prefersReduced ? 0 : clock.getElapsedTime();

      knot.rotation.y = t * 0.28;
      knot.rotation.x = t * 0.16;
      knot.scale.setScalar(1 + Math.sin(t * 1.9) * 0.032);

      core.rotation.y = -t * 0.72;
      core.rotation.z = t * 0.45;
      core.scale.setScalar(1 + Math.cos(t * 2.4) * 0.09);

      cage.rotation.y = -t * 0.13;
      cage.rotation.x = Math.sin(t * 0.22) * 0.16;
      beacons.rotation.copy(cage.rotation);

      rings.forEach((r, idx) => {
        r.mesh.rotation.z = t * (0.18 + idx * 0.08) * (idx % 2 === 0 ? 1 : -1);
      });

      satellites.forEach((s) => {
        const a = s.angle + t * s.speed;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a * 1.2 + s.phase) * 0.65 + Math.sin(a) * s.tilt,
          Math.sin(a) * s.radius
        );
        s.mesh.rotation.x = t * 1.1 + s.phase;
        s.mesh.rotation.y = t * 1.3;
      });

      particles.rotation.y = t * 0.05;

      root.rotation.y += (targetX + dragRotY + t * 0.05 - root.rotation.y) * 0.055;
      root.rotation.x += (targetY + dragRotX - root.rotation.x) * 0.055;
      root.position.y = Math.sin(t * 0.95) * 0.09;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      knotGeo.dispose(); knotMat.dispose();
      coreGeo.dispose(); coreMat.dispose();
      cageGeo.dispose(); cageMat.dispose();
      beaconGeo.dispose(); beaconMat.dispose();
      rings.forEach((r) => { r.geo.dispose(); r.mat.dispose(); });
      satGeos.forEach((g) => g.dispose());
      satellites.forEach((s) => s.mat.dispose());
      pGeo.dispose(); pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  if (fallback) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="h-60 w-60 animate-spin rounded-full border-2 border-teal-400/35 border-t-violet-400 [animation-duration:9s]" />
        <div className="absolute h-44 w-44 animate-spin rounded-full border-2 border-fuchsia-400/35 border-b-emerald-400 [animation-direction:reverse] [animation-duration:6s]" />
        <div className="absolute h-20 w-20 rotate-45 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-400 to-violet-500 shadow-glow" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      title="Drag to orbit the 3D Aurora-Iris gyroscope"
      className={`cursor-grab select-none active:cursor-grabbing ${className}`}
    />
  );
}
