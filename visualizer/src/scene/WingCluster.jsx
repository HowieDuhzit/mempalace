import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";

const WING_COLORS = [
  "#5eead4",
  "#7dd3fc",
  "#c4b5fd",
  "#f9a8d4",
  "#fdba74",
  "#a7f3d0",
];

const WINDOW_OFFSETS = [
  { x: 0, z: 0.438, rotateY: 0 },
  { x: 0.438, z: 0, rotateY: Math.PI / 2 },
  { x: 0, z: -0.438, rotateY: Math.PI },
  { x: -0.438, z: 0, rotateY: -Math.PI / 2 },
];

function buildWindows(room) {
  const floors = Math.max(2, Math.min(12, Math.floor(room.height * 1.45)));
  const columns = room.drawerCount > 1200 ? 4 : 3;
  const maxWindows = floors * columns * WINDOW_OFFSETS.length;
  const litWindows = Math.max(4, Math.min(maxWindows, Math.ceil(room.drawerCount / 120)));
  const windows = [];
  let windowIndex = 0;

  for (const side of WINDOW_OFFSETS) {
    for (let floor = 0; floor < floors; floor += 1) {
      for (let column = 0; column < columns; column += 1) {
        const spread = columns === 1 ? 0 : (column / (columns - 1) - 0.5) * 0.48;
        windows.push({
          key: `${side.rotateY}-${floor}-${column}`,
          lit: windowIndex < litWindows,
          position: [
            side.x + (side.z === 0 ? 0 : spread),
            0.34 + floor * 0.54,
            side.z + (side.x === 0 ? 0 : spread),
          ],
          rotateY: side.rotateY,
        });
        windowIndex += 1;
      }
    }
  }

  return windows;
}

function FocusHalo({ room, color }) {
  const haloRef = useRef(null);

  useFrame(({ clock }) => {
    if (!haloRef.current) {
      return;
    }
    const scale = 1 + Math.sin(clock.elapsedTime * 2.2) * 0.08;
    haloRef.current.scale.set(scale, scale, scale);
    haloRef.current.material.opacity = 0.35 + ((Math.sin(clock.elapsedTime * 2.2) + 1) * 0.5) * 0.22;
  });

  return (
    <group position={[0, room.height + 0.14, 0]} ref={haloRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 0.92, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.18, 14, 14]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

function RoomNode({ room, color, controls, isSelected, onSelect, theme }) {
  const windows = useMemo(() => buildWindows(room), [room]);
  const litWindowRefs = useRef({});
  const pulseOffset = useMemo(() => (room.drawerCount % 17) * 0.37, [room.drawerCount]);

  useFrame(({ clock }) => {
    const phase = clock.elapsedTime * controls.pulseSpeed + pulseOffset;
    const animatedIntensity = 0.55 + ((Math.sin(phase) + 1) * 0.5) * controls.pulseIntensity;
    for (const material of Object.values(litWindowRefs.current)) {
      if (!material) {
        continue;
      }
      material.emissiveIntensity = isSelected ? 1.25 + animatedIntensity * 0.65 : animatedIntensity;
    }
  });

  return (
    <group position={room.position}>
      <group
        onClick={(event) => {
          event.stopPropagation();
          onSelect({ type: "room", data: room });
        }}
      >
        <mesh position={[0, room.height / 2, 0]}>
          <boxGeometry args={[0.85, room.height, 0.85]} />
          <meshStandardMaterial
            color={isSelected ? theme.palette.selection : "#10263c"}
            emissive={isSelected ? theme.palette.selection : color}
            emissiveIntensity={isSelected ? 0.34 : 0.08}
            roughness={0.32}
            metalness={0.24}
          />
        </mesh>

        <mesh position={[0, room.height + 0.08, 0]}>
          <boxGeometry args={[0.78, 0.14, 0.78]} />
          <meshStandardMaterial
            color={isSelected ? theme.palette.selection : color}
            emissive={color}
            emissiveIntensity={isSelected ? 0.58 : 0.22}
            roughness={0.24}
            metalness={0.16}
          />
        </mesh>

        {windows.map((window) => (
          <mesh
            key={window.key}
            position={window.position}
            rotation={[0, window.rotateY, 0]}
          >
            <planeGeometry args={[0.1, 0.24]} />
            <meshStandardMaterial
              ref={(material) => {
                if (window.lit) {
                  litWindowRefs.current[window.key] = material;
                }
              }}
              color={window.lit ? "#fef3c7" : "#16324c"}
              emissive={window.lit ? theme.palette.tunnelPulse : "#0b1624"}
              emissiveIntensity={window.lit ? (isSelected ? 1.5 : 0.95) : 0.06}
              roughness={0.2}
              metalness={0.05}
            />
          </mesh>
        ))}

        {isSelected ? <FocusHalo room={room} color={theme.palette.selection} /> : null}
      </group>

      <Html position={[0, room.height + 0.55, 0]} center distanceFactor={14}>
        <div className={`room-label${isSelected ? " room-label-selected" : ""}`}>{room.name}</div>
      </Html>
    </group>
  );
}

export default function WingCluster({ wing, selected, onSelect, controls, theme }) {
  const baseColor = WING_COLORS[wing.colorIndex % WING_COLORS.length];
  const color = theme.palette.wingHalo || baseColor;
  const wingSelected = selected?.type === "wing" && selected.data.name === wing.name;

  return (
    <group position={wing.position}>
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          onSelect({ type: "wing", data: wing });
        }}
      >
        <cylinderGeometry args={[wing.radius, wing.radius * 1.08, 0.42, 40]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={wingSelected ? 0.38 : 0.18}
          roughness={0.35}
          metalness={0.12}
          transparent
          opacity={0.88}
        />
      </mesh>

      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[wing.radius * 1.1, wing.radius * 1.24, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} />
      </mesh>

      <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[wing.radius * 1.04, 48]} />
        <meshBasicMaterial color={theme.palette.background} transparent opacity={0.22} />
      </mesh>

      {wing.rooms.map((room) => (
        <RoomNode
          key={`${wing.name}-${room.name}`}
          room={room}
          color={baseColor}
          controls={controls}
          theme={theme}
          isSelected={selected?.type === "room" && selected.data.wing === wing.name && selected.data.name === room.name}
          onSelect={onSelect}
        />
      ))}

      <Html position={[0, 0.8, 0]} center distanceFactor={11}>
        <div className={`wing-label${wingSelected ? " wing-label-selected" : ""}`}>
          <strong>{wing.name}</strong>
          <span>{wing.drawerCount.toLocaleString()} drawers</span>
        </div>
      </Html>
    </group>
  );
}
