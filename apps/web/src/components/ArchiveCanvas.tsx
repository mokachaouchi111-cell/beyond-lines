import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Mesh, Vector3 } from "three";

import type { GhostPresence, Story } from "../types";

interface ArchiveCanvasProps {
  stories: Story[];
  selectedSlug?: string;
  ghosts: GhostPresence[];
  onSelect: (story: Story) => void;
}

function layerFromStory(story: Story) {
  const ageHours = (Date.now() - new Date(story.created_at).getTime()) / 36e5;
  if (ageHours <= 24) {
    return "hot-core";
  }
  if (ageHours <= 24 * 30) {
    return "outer-orbit";
  }
  return "deep-archive";
}

function Particles() {
  const points = useMemo(
    () =>
      Array.from({ length: 280 }, (_, index) => {
        const factor = index / 280;
        return [
          Math.sin(factor * 12.4) * (3.5 + (index % 7) * 0.22),
          Math.cos(factor * 18.6) * (2.6 + (index % 9) * 0.17),
          -4 + (index % 20) * 0.36,
        ] as [number, number, number];
      }),
    [],
  );

  return (
    <group>
      {points.map((position, index) => (
        <mesh key={index} position={position} frustumCulled>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color={index % 5 === 0 ? "#9ad1ff" : "#44607d"} transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function OrbitGuides() {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {[1.4, 2.4, 3.3].map((radius) => (
        <mesh key={radius} frustumCulled>
          <ringGeometry args={[radius - 0.015, radius, 64]} />
          <meshBasicMaterial color="#34506f" transparent opacity={0.45} side={2} />
        </mesh>
      ))}
    </group>
  );
}

function StoryOrb({
  story,
  position,
  selected,
  onSelect,
}: {
  story: Story;
  position: [number, number, number];
  selected: boolean;
  onSelect: (story: Story) => void;
}) {
  const meshRef = useRef<Mesh>(null);
  const layer = layerFromStory(story);
  const radius = layer === "hot-core" ? 0.34 : layer === "outer-orbit" ? 0.25 : 0.18;

  useFrame((state) => {
    if (!meshRef.current) {
      return;
    }
    meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.08;
    meshRef.current.rotation.y += 0.004;
  });

  return (
    <mesh ref={meshRef} position={position} onClick={() => onSelect(story)} onPointerEnter={() => onSelect(story)} frustumCulled>
      <sphereGeometry args={[selected ? radius + 0.06 : radius, 28, 28]} />
      <meshStandardMaterial color={story.orb_color} emissive={story.orb_color} emissiveIntensity={selected ? 1.5 : 0.9} transparent opacity={layer === "deep-archive" ? 0.48 : 0.95} />
    </mesh>
  );
}

function ClusterNebula({
  stories,
}: {
  stories: Array<{ story: Story; position: [number, number, number] }>;
}) {
  if (stories.length < 2) {
    return null;
  }
  const center = stories.reduce(
    (acc, item) => [acc[0] + item.position[0], acc[1] + item.position[1], acc[2] + item.position[2]] as [number, number, number],
    [0, 0, 0] as [number, number, number],
  );
  center[0] /= stories.length;
  center[1] /= stories.length;
  center[2] /= stories.length;

  return (
    <mesh position={center} frustumCulled>
      <sphereGeometry args={[0.72, 24, 24]} />
      <meshBasicMaterial color={stories[0].story.orb_color} transparent opacity={0.08} />
    </mesh>
  );
}

function GhostOrb({ ghost }: { ghost: GhostPresence }) {
  return (
    <mesh position={[ghost.x, ghost.y, ghost.z]} frustumCulled>
      <sphereGeometry args={[0.08, 10, 10]} />
      <meshBasicMaterial color="#c5efff" transparent opacity={0.4} />
    </mesh>
  );
}

function CameraRig({ target }: { target?: [number, number, number] }) {
  const { camera } = useThree();
  useFrame(() => {
    const desiredX = (target?.[0] ?? 0) * 0.32;
    const desiredY = (target?.[1] ?? 0) * 0.22;
    camera.position.x += (desiredX - camera.position.x) * 0.04;
    camera.position.y += (desiredY - camera.position.y) * 0.04;
    camera.position.z += (6.1 - camera.position.z) * 0.04;
    camera.lookAt(desiredX, desiredY, 0);
  });
  return null;
}

function Scene({ stories, selectedSlug, ghosts, onSelect }: ArchiveCanvasProps) {
  const positions = useMemo(
    () =>
      stories.map((story, index) => {
        const angle = (index / Math.max(stories.length, 1)) * Math.PI * 2;
        const radius = layerFromStory(story) === "hot-core" ? 1.35 : layerFromStory(story) === "outer-orbit" ? 2.4 : 3.1;
        const hasManualPosition = story.space_x !== 0 || story.space_y !== 0 || story.space_z !== 0;
        return {
          story,
          position: hasManualPosition
            ? ([story.space_x, story.space_y, story.space_z] as [number, number, number])
            : ([Math.cos(angle) * radius, (index % 3) * 0.5 - 0.6, Math.sin(angle) * radius] as [number, number, number]),
        };
      }),
    [stories],
  );

  const selectedPosition = positions.find((item) => item.story.slug === selectedSlug)?.position;
  const clusters = useMemo(() => {
    const grouped = new Map<string, Array<{ story: Story; position: [number, number, number] }>>();
    positions.forEach((entry) => {
      const current = grouped.get(entry.story.cluster_key) ?? [];
      current.push(entry);
      grouped.set(entry.story.cluster_key, current);
    });
    return Array.from(grouped.values());
  }, [positions]);

  return (
    <>
      <CameraRig target={selectedPosition} />
      <ambientLight intensity={0.55} />
      <pointLight position={[3, 2, 4]} intensity={16} color="#8fb6ff" />
      <pointLight position={[-4, -2, -3]} intensity={8} color="#ffb07e" />
      <Particles />
      <OrbitGuides />
      {clusters.map((cluster, index) => (
        <ClusterNebula key={index} stories={cluster} />
      ))}
      {positions.map(({ story, position }) => (
        <StoryOrb key={story.slug} story={story} position={position} selected={story.slug === selectedSlug} onSelect={onSelect} />
      ))}
      {ghosts.map((ghost) => (
        <GhostOrb key={ghost.id} ghost={ghost} />
      ))}
    </>
  );
}

export function ArchiveCanvas(props: ArchiveCanvasProps) {
  return (
    <div className="archive-canvas-shell">
      <Canvas camera={{ position: [0, 0, 6.1], fov: 52 }}>
        <Scene {...props} />
      </Canvas>
      <div className="canvas-caption">
        <span>الأرشيف الفضائي</span>
        <small>المدار المركزي يعرض الأحدث، والمدارات الخارجية تحتفظ بالأقدم.</small>
      </div>
    </div>
  );
}
