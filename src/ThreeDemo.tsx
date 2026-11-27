import React, { useEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  delayRender,
  continueRender,
} from "remotion";
import * as THREE from "three";

type S = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  group: THREE.Group;
  knot: THREE.Mesh;
  cube: THREE.Mesh;
  cone: THREE.Mesh;
  icosa: THREE.Mesh;
  orbiter: THREE.Group;
  bobbers: THREE.Mesh[];
};

export const ThreeDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<S | null>(null);
  const [handle] = useState(() => delayRender("init-three"));

  const draw = (f: number) => {
    const s = stateRef.current;
    if (!s) return;
    const t = f / fps;
    s.group.rotation.y = t * 0.55;
    s.knot.rotation.x = t * 0.7;
    s.knot.rotation.y = t * 0.9;
    s.knot.position.y = 2.0 + Math.sin(t * 1.4) * 0.18;
    s.cube.rotation.x = t * 1.1;
    s.cube.rotation.y = t * 1.3;
    s.cone.rotation.y = -t * 0.8;
    s.icosa.rotation.x = t * 0.9;
    s.icosa.rotation.z = t * 0.6;
    s.orbiter.rotation.y = t * 1.6;
    s.bobbers.forEach((b, i) => {
      b.position.y = 0.75 + Math.sin(t * 2 + i * 2.1) * 0.22;
    });
    const ang = -0.55 + t * 0.13;
    s.camera.position.set(Math.sin(ang) * 8.6, 4.3 + Math.sin(t * 0.5) * 0.35, Math.cos(ang) * 8.6);
    s.camera.lookAt(0, 1.45, 0);
    s.renderer.render(s.scene, s.camera);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || stateRef.current) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0d1522");
    scene.fog = new THREE.Fog("#0d1522", 13, 24);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    scene.add(new THREE.HemisphereLight("#bcd7ff", "#16202f", 0.85));
    const key = new THREE.DirectionalLight("#ffffff", 1.7);
    key.position.set(5, 9, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -7; key.shadow.camera.right = 7;
    key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
    scene.add(key);
    const rim = new THREE.DirectionalLight("#7dd3fc", 0.9);
    rim.position.set(-6, 4, -6);
    scene.add(rim);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(16, 48),
      new THREE.MeshStandardMaterial({ color: "#0a0f18", roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.19;
    ground.receiveShadow = true;
    scene.add(ground);

    const group = new THREE.Group();
    scene.add(group);

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 3.75, 0.36, 56),
      new THREE.MeshStandardMaterial({ color: "#22314a", roughness: 0.6, metalness: 0.25 })
    );
    platform.position.y = 0;
    platform.receiveShadow = true;
    platform.castShadow = true;
    group.add(platform);

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.02, 0.34, 140, 24),
      new THREE.MeshStandardMaterial({ color: "#ffb020", roughness: 0.32, metalness: 0.15 })
    );
    knot.position.y = 2.0;
    knot.castShadow = true;
    group.add(knot);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.05, 1.05),
      new THREE.MeshStandardMaterial({ color: "#14b8a6", roughness: 0.4, flatShading: true })
    );
    cube.position.set(2.35, 0.72, 0.9);
    cube.castShadow = true;
    group.add(cube);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 1.45, 5),
      new THREE.MeshStandardMaterial({ color: "#fb7185", roughness: 0.45, flatShading: true })
    );
    cone.position.set(-2.3, 0.9, 1.15);
    cone.castShadow = true;
    group.add(cone);

    const icosa = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.62, 0),
      new THREE.MeshStandardMaterial({ color: "#a78bfa", roughness: 0.35, flatShading: true })
    );
    icosa.position.set(-1.55, 0.5, -2.15);
    icosa.castShadow = true;
    group.add(icosa);

    const orbiter = new THREE.Group();
    orbiter.position.y = 2.0;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 24, 18),
      new THREE.MeshStandardMaterial({ color: "#7dd3fc", roughness: 0.25 })
    );
    orb.position.set(2.15, 0, 0);
    orb.castShadow = true;
    orbiter.add(orb);
    group.add(orbiter);

    const bobColors = ["#f472b6", "#34d399", "#facc15"];
    const bobbers: THREE.Mesh[] = bobColors.map((c, i) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 24, 18),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 })
      );
      const a = (i / bobColors.length) * Math.PI * 2 + 0.6;
      m.position.set(Math.cos(a) * 2.9, 0.75, Math.sin(a) * 2.9);
      m.castShadow = true;
      group.add(m);
      return m;
    });

    stateRef.current = { renderer, scene, camera, group, knot, cube, cone, icosa, orbiter, bobbers };
    draw(0);
    continueRender(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    draw(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame]);

  const titleIn = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const subIn = spring({ frame: frame - 14, fps, config: { damping: 18, stiffness: 110 } });
  const pillIn = spring({ frame: frame - 30, fps, config: { damping: 18, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1522" }}>
      <canvas ref={canvasRef} width={width} height={height} style={{ width: "100%", height: "100%" }} />
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 150 }}>
        <div
          style={{
            color: "#ffffff",
            fontFamily: "sans-serif",
            fontWeight: 800,
            fontSize: 104,
            letterSpacing: 1,
            textAlign: "center",
            opacity: titleIn,
            transform: `translateY(${interpolate(titleIn, [0, 1], [46, 0])}px)`,
            textShadow: "0 6px 30px rgba(0,0,0,0.55)",
          }}
        >
          3D PERTAMA KITA
        </div>
        <div
          style={{
            color: "#7dd3fc",
            fontFamily: "sans-serif",
            fontWeight: 600,
            fontSize: 44,
            marginTop: 18,
            textAlign: "center",
            opacity: subIn,
            transform: `translateY(${interpolate(subIn, [0, 1], [30, 0])}px)`,
          }}
        >
          Three.js x Remotion, 100% kode
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 130 }}>
        <div
          style={{
            color: "#0d1522",
            backgroundColor: "#ffb020",
            fontFamily: "sans-serif",
            fontWeight: 700,
            fontSize: 38,
            padding: "16px 34px",
            borderRadius: 999,
            opacity: pillIn,
            transform: `scale(${interpolate(pillIn, [0, 1], [0.7, 1])})`,
          }}
        >
          Render di VM sendiri — Rp0, tanpa langganan
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
