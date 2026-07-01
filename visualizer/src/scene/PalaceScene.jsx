import { useEffect, useMemo, useRef, useState } from "react";

import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, PointerLockControls } from "@react-three/drei";
import {
  AdditiveBlending,
  CatmullRomCurve3,
  DoubleSide,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { FilmPass } from "three/examples/jsm/postprocessing/FilmPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { RGBShiftShader } from "three/examples/jsm/shaders/RGBShiftShader.js";

import { CAMERA_PRESETS } from "../lib/sceneControls";
import WingCluster from "./WingCluster";

extend({ EffectComposer, RenderPass, UnrealBloomPass, ShaderPass, OutputPass, FilmPass });

const VIGNETTE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    offset: { value: 1.08 },
    darkness: { value: 1.32 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float offset;
    uniform float darkness;
    varying vec2 vUv;

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
      float vignette = smoothstep(0.9, 0.1, dot(uv, uv));
      color.rgb *= mix(darkness, 1.0, vignette);
      gl_FragColor = color;
    }
  `,
};

function PostProcessing({ controls }) {
  const { gl, scene, camera, size } = useThree();

  const composer = useMemo(() => new EffectComposer(gl), [gl]);
  const renderPass = useMemo(() => new RenderPass(scene, camera), [scene, camera]);
  const bloomPass = useMemo(
    () => new UnrealBloomPass(new Vector2(size.width, size.height), 0.015, 0.38, 0.12),
    [size.height, size.width],
  );
  const filmPass = useMemo(() => new FilmPass(0.18, 0.32, 648, false), []);
  const rgbShiftPass = useMemo(() => new ShaderPass(RGBShiftShader), []);
  const vignettePass = useMemo(() => new ShaderPass(VIGNETTE_SHADER), []);
  const outputPass = useMemo(() => new OutputPass(), []);

  useEffect(() => {
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }, [composer, size.height, size.width]);

  useEffect(() => {
    while (composer.passes.length) {
      composer.removePass(composer.passes[composer.passes.length - 1]);
    }
    composer.addPass(renderPass);
    if (controls.bloomEnabled) {
      composer.addPass(bloomPass);
    }
    if (controls.filmEnabled) {
      composer.addPass(filmPass);
    }
    if (controls.rgbShiftEnabled) {
      composer.addPass(rgbShiftPass);
    }
    if (controls.vignetteEnabled) {
      composer.addPass(vignettePass);
    }
    composer.addPass(outputPass);
  }, [composer, renderPass, bloomPass, filmPass, rgbShiftPass, vignettePass, outputPass, controls]);

  useEffect(() => {
    bloomPass.strength = controls.bloomStrength;
    bloomPass.radius = controls.bloomRadius;
    bloomPass.threshold = controls.bloomThreshold;
    if (filmPass.uniforms?.nIntensity) {
      filmPass.uniforms.nIntensity.value = controls.filmNoise;
    }
    if (filmPass.uniforms?.sIntensity) {
      filmPass.uniforms.sIntensity.value = controls.filmScanlines;
    }
    if (rgbShiftPass.uniforms?.amount) {
      rgbShiftPass.uniforms.amount.value = controls.rgbShiftAmount;
    }
    if (vignettePass.uniforms?.offset) {
      vignettePass.uniforms.offset.value = controls.vignetteOffset;
    }
    if (vignettePass.uniforms?.darkness) {
      vignettePass.uniforms.darkness.value = controls.vignetteDarkness;
    }
  }, [bloomPass, filmPass, rgbShiftPass, vignettePass, controls]);

  useEffect(
    () => () => {
      composer.dispose();
    },
    [composer],
  );

  useFrame((_, delta) => {
    composer.render(delta);
  }, 1);

  return null;
}

function FlyCamera({ flyMode, pointerLocked, onLockChange }) {
  const { camera, gl } = useThree();
  const controlsRef = useRef();
  const keys = useRef({ w: false, a: false, s: false, d: false, shift: false });
  const moveSpeed = 8;

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (key in keys.current) {
        keys.current[key] = true;
      }
      if (e.key === "Shift") {
        keys.current.shift = true;
      }
    };
    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (key in keys.current) {
        keys.current[key] = false;
      }
      if (e.key === "Shift") {
        keys.current.shift = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    if (!flyMode || !pointerLocked) return;

    const speed = keys.current.shift ? moveSpeed * 2.5 : moveSpeed;
    const direction = new Vector3();

    if (keys.current.w) direction.z -= 1;
    if (keys.current.s) direction.z += 1;
    if (keys.current.a) direction.x -= 1;
    if (keys.current.d) direction.x += 1;

    if (direction.length() > 0) {
      direction.normalize();
      direction.applyQuaternion(camera.quaternion);
      direction.y = 0;
      direction.normalize();
      camera.position.addScaledVector(direction, speed * delta);
    }
  });

  if (!flyMode) return null;

  return (
    <PointerLockControls
      ref={controlsRef}
      args={[camera, gl.domElement]}
      onLock={() => onLockChange?.(true)}
      onUnlock={() => onLockChange?.(false)}
    />
  );
}

function CameraRig({ cameraPreset, flyMode, pointerLocked }) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const targetPosition = useRef(new Vector3());
  const targetLookAt = useRef(new Vector3());

  useEffect(() => {
    if (flyMode && pointerLocked) {
      if (controlsRef.current) {
        controlsRef.current.enabled = false;
      }
      return;
    }

    const preset = CAMERA_PRESETS.find((entry) => entry.key === cameraPreset) || CAMERA_PRESETS[0];
    targetPosition.current.set(...preset.position);
    targetLookAt.current.set(...preset.target);

    if (controlsRef.current) {
      controlsRef.current.enabled = !flyMode && !pointerLocked;
    }
  }, [cameraPreset, flyMode, pointerLocked]);

  useFrame(() => {
    if (flyMode && pointerLocked) return;

    camera.position.lerp(targetPosition.current, 0.06);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLookAt.current, 0.08);
      controlsRef.current.update();
    } else {
      camera.lookAt(targetLookAt.current);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      minDistance={8}
      maxDistance={42}
      maxPolarAngle={Math.PI / 2.02}
    />
  );
}

function Tunnel({ tunnel, controls, palette }) {
  const pulseRef = useRef(null);

  const { curve, geometry, pulseGeometry } = useMemo(() => {
    const start = new Vector3(...tunnel.start.point);
    const end = new Vector3(...tunnel.end.point);
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 2.2 + Math.min(6, tunnel.strength / 300);

    const curveValue = new CatmullRomCurve3([start, mid, end]);
    const geometryValue = new TubeGeometry(curveValue, 48, controls.tunnelThickness, 10, false);
    const pulseGeometryValue = new SphereGeometry(controls.tunnelThickness * 3.8, 12, 12);
    return { curve: curveValue, geometry: geometryValue, pulseGeometry: pulseGeometryValue };
  }, [controls.tunnelThickness, tunnel.end.point, tunnel.start.point, tunnel.strength]);

  useEffect(
    () => () => {
      geometry.dispose();
      pulseGeometry.dispose();
    },
    [geometry, pulseGeometry],
  );

  useFrame(({ clock }) => {
    if (!pulseRef.current) {
      return;
    }
    const point = curve.getPointAt((clock.elapsedTime * controls.tunnelPulseSpeed + tunnel.strength * 0.0004) % 1);
    pulseRef.current.position.copy(point);
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color={palette.tunnel}
          transparent
          opacity={controls.tunnelOpacity}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh ref={pulseRef} geometry={pulseGeometry}>
        <meshBasicMaterial color={palette.tunnelPulse} transparent opacity={0.95} blending={AdditiveBlending} />
      </mesh>
    </group>
  );
}

function ThemePlane({ theme }) {
  return (
    <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[36, 80]} />
      <meshBasicMaterial color={theme.palette.wingHalo} transparent opacity={0.08} side={DoubleSide} />
    </mesh>
  );
}

function SceneContent({ snapshot, selected, onSelect, controls, theme, cameraPreset, flyMode, pointerLocked, onLockChange }) {
  return (
    <>
      <color attach="background" args={[theme.palette.background]} />
      <fog attach="fog" args={[theme.palette.fog, 18, controls.fogFar]} />
      <ambientLight intensity={0.8} color={theme.palette.ambient} />
      <hemisphereLight intensity={0.9} color={theme.palette.fillLight} groundColor={theme.palette.background} />
      <directionalLight position={[8, 12, 6]} intensity={2.15} color={theme.palette.keyLight} />
      <directionalLight position={[-10, 6, -8]} intensity={1.2} color={theme.palette.fillLight} />
      <pointLight position={[0, 10, 0]} intensity={1.15} distance={40} color={theme.palette.accentLight} />
      <ThemePlane theme={theme} />
      <gridHelper args={[80, 40, theme.palette.gridMajor, theme.palette.gridMinor]} position={[0, -0.01, 0]} />
      <Stars radius={90} depth={40} count={controls.starsCount} factor={3} fade speed={controls.starsSpeed} saturation={0} />

      {controls.tunnelEnabled
        ? snapshot.tunnels.map((tunnel) => (
          <Tunnel key={tunnel.id} tunnel={tunnel} controls={controls} palette={theme.palette} />
        ))
        : null}

      {snapshot.wings.map((wing) => (
        <WingCluster
          key={wing.name}
          wing={wing}
          selected={selected}
          onSelect={onSelect}
          controls={controls}
          theme={theme}
        />
      ))}

      <PostProcessing controls={controls} />
      <FlyCamera flyMode={flyMode} pointerLocked={pointerLocked} onLockChange={onLockChange} />
      <CameraRig cameraPreset={cameraPreset} flyMode={flyMode} pointerLocked={pointerLocked} />
    </>
  );
}

export default function PalaceScene({ snapshot, selected, onSelect, controls, theme, cameraPreset, flyMode, pointerLocked, onLockChange }) {
  return (
    <Canvas camera={{ position: [0, 14, 22], fov: 46 }} dpr={[1, 2]} gl={{ antialias: true }}>
      <SceneContent
        snapshot={snapshot}
        selected={selected}
        onSelect={onSelect}
        controls={controls}
        theme={theme}
        cameraPreset={cameraPreset}
        flyMode={flyMode}
        pointerLocked={pointerLocked}
        onLockChange={onLockChange}
      />
    </Canvas>
  );
}
