"use client";

/**
 * GPU Resource Ownership (Checkpoint 2):
 * - R3F-managed (automatic disposal): Declarative JSX geometries and standard materials
 *   (<sphereGeometry>, <icosahedronGeometry>, <torusGeometry>, <meshStandardMaterial>,
 *   <meshBasicMaterial>) are automatically disposed by React Three Fiber on unmount.
 * - Manually owned (explicit disposal):
 *   1) Edge `THREE.TubeGeometry` instances created via `useMemo` are mounted with
 *      `dispose={null}` and explicitly disposed in `useEffect` cleanup.
 *   2) Custom GLSL `THREE.ShaderMaterial` instances (edge pulse & node Fresnel halo)
 *      created via `useMemo` are mounted with `dispose={null}` and explicitly
 *      disposed in their owning component's `useEffect` cleanup.
 * - All shader `uTime`, `uReduceMotion`, camera parallax, and scroll-rotation updates
 *   run inside a single `useFrame` loop in `CameraAndClusterRig` with zero allocations.
 */

import { useCallback, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import {
  KNOWLEDGE_EDGES,
  KNOWLEDGE_NODE_MAP,
  KNOWLEDGE_NODES,
  type KnowledgeEdge,
  type KnowledgeNode,
} from "./knowledge-graph-data";
import {
  createEdgePulseMaterial,
  createNodeHaloMaterial,
} from "./knowledge-graph-shaders";

interface KnowledgeGraphSceneProps {
  selectedNodeId: string;
  hoveredNodeId: string | null;
  onSelectNode: (id: string) => void;
  onHoverNode: (id: string | null) => void;
  reduceMotion: boolean;
  isContextLost: boolean;
  isDark: boolean;
  scrollYProgress?: MotionValue<number>;
}

// Pre-allocated theme THREE.Color objects reused across renders/uniform updates (zero per-frame allocation)
const COLOR_BLACK = new THREE.Color("#000000");

const THEME_PALETTES = {
  light: {
    node: {
      indigo: new THREE.Color("#4F46E5"),
      teal: new THREE.Color("#0F766E"),
      lavender: new THREE.Color("#FFFFFF"),
    },
    emissive: {
      indigo: new THREE.Color("#4F46E5"),
      teal: new THREE.Color("#0F766E"),
      lavender: new THREE.Color("#6366F1"),
    },
    halo: {
      indigo: new THREE.Color("#818CF8"),
      teal: new THREE.Color("#0F766E"),
    },
    ring: {
      selectedIndigo: new THREE.Color("#4338CA"),
      selectedTeal: new THREE.Color("#0F766E"),
      hovered: new THREE.Color("#6366F1"),
      connected: new THREE.Color("#A5B4FC"),
      idle: new THREE.Color("#E6E2DA"),
    },
    edge: {
      indigoBase: new THREE.Color("#C7D2FE"),
      tealBase: new THREE.Color("#99F6E4"),
      indigoPulse: new THREE.Color("#4F46E5"),
      tealPulse: new THREE.Color("#0F766E"),
    },
    guide: {
      ringA: new THREE.Color("#C7D2FE"),
      ringB: new THREE.Color("#E6E2DA"),
    },
    light: {
      hemiSky: new THREE.Color("#FAF8F5"),
      hemiGround: new THREE.Color("#E6E2DA"),
      key: new THREE.Color("#FFFFFF"),
      rim: new THREE.Color("#CCFBF1"),
    },
  },
  dark: {
    node: {
      indigo: new THREE.Color("#6366F1"),
      teal: new THREE.Color("#14B8A6"),
      lavender: new THREE.Color("#E0E7FF"),
    },
    emissive: {
      indigo: new THREE.Color("#818CF8"),
      teal: new THREE.Color("#2DD4BF"),
      lavender: new THREE.Color("#818CF8"),
    },
    halo: {
      indigo: new THREE.Color("#818CF8"),
      teal: new THREE.Color("#2DD4BF"),
    },
    ring: {
      selectedIndigo: new THREE.Color("#818CF8"),
      selectedTeal: new THREE.Color("#2DD4BF"),
      hovered: new THREE.Color("#A5B4FC"),
      connected: new THREE.Color("#4F46E5"),
      idle: new THREE.Color("#3F3F4E"),
    },
    edge: {
      indigoBase: new THREE.Color("#4F46E5"),
      tealBase: new THREE.Color("#0F766E"),
      indigoPulse: new THREE.Color("#A5B4FC"),
      tealPulse: new THREE.Color("#2DD4BF"),
    },
    guide: {
      ringA: new THREE.Color("#4F46E5"),
      ringB: new THREE.Color("#3F3F4E"),
    },
    light: {
      hemiSky: new THREE.Color("#E0E7FF"),
      hemiGround: new THREE.Color("#1E1E28"),
      key: new THREE.Color("#F8FAFC"),
      rim: new THREE.Color("#2DD4BF"),
    },
  },
} as const;

function getNodeRadius(tier: KnowledgeNode["tier"]): number {
  if (tier === "hub") return 0.56;
  if (tier === "primary") return 0.28;
  return 0.16;
}

function getHitRadius(tier: KnowledgeNode["tier"]): number {
  if (tier === "hub") return 0.72;
  if (tier === "primary") return 0.46;
  return 0.34;
}

function CameraAndClusterRig({
  selectedNodeId,
  hoveredNodeId,
  reduceMotion,
  isContextLost,
  scrollYProgress,
  clusterGroupRef,
  hubRingARef,
  hubRingBRef,
  nodeGroupRefs,
  shaderMaterialsRef,
}: {
  selectedNodeId: string;
  hoveredNodeId: string | null;
  reduceMotion: boolean;
  isContextLost: boolean;
  scrollYProgress?: MotionValue<number>;
  clusterGroupRef: MutableRefObject<THREE.Group | null>;
  hubRingARef: MutableRefObject<THREE.Mesh | null>;
  hubRingBRef: MutableRefObject<THREE.Mesh | null>;
  nodeGroupRefs: MutableRefObject<Record<string, THREE.Group | null>>;
  shaderMaterialsRef: MutableRefObject<Set<THREE.ShaderMaterial>>;
}) {
  const { camera, gl, invalidate } = useThree();

  // Pre-allocated math & time refs to avoid per-frame allocations inside useFrame
  const targetCamPos = useRef(new THREE.Vector3(0, 0.22, 8.2));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const shaderTimeRef = useRef(0.35);

  useEffect(() => {
    const dom = gl.domElement;
    dom.style.cursor = hoveredNodeId && !isContextLost ? "pointer" : "auto";
    return () => {
      dom.style.cursor = "auto";
    };
  }, [gl, hoveredNodeId, isContextLost]);

  useEffect(() => {
    const reduceFlag = reduceMotion ? 1 : 0;
    shaderMaterialsRef.current.forEach((mat) => {
      if (mat.uniforms.uReduceMotion) {
        mat.uniforms.uReduceMotion.value = reduceFlag;
      }
    });
    invalidate();
  }, [invalidate, selectedNodeId, hoveredNodeId, reduceMotion, isContextLost, shaderMaterialsRef]);

  useFrame((state, rawDelta) => {
    if (isContextLost) return;

    const selected = KNOWLEDGE_NODE_MAP[selectedNodeId];
    const focusX = selected ? selected.position[0] * 0.14 : 0;
    const focusY = selected ? selected.position[1] * 0.12 : 0;

    if (reduceMotion) {
      targetLookAt.current.set(focusX, focusY, 0);
      camera.position.set(0, 0.22, 8.2);
      camera.lookAt(targetLookAt.current);

      if (clusterGroupRef.current) {
        clusterGroupRef.current.rotation.set(0, 0, 0);
      }

      for (const node of KNOWLEDGE_NODES) {
        const grp = nodeGroupRefs.current[node.id];
        if (grp) {
          grp.position.set(node.position[0], node.position[1], node.position[2]);
        }
      }

      shaderMaterialsRef.current.forEach((mat) => {
        if (mat.uniforms.uReduceMotion) {
          mat.uniforms.uReduceMotion.value = 1;
        }
      });
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    shaderTimeRef.current += dt;
    const elapsed = shaderTimeRef.current;

    shaderMaterialsRef.current.forEach((mat) => {
      if (mat.uniforms.uTime) {
        mat.uniforms.uTime.value = elapsed;
      }
      if (mat.uniforms.uReduceMotion) {
        mat.uniforms.uReduceMotion.value = 0;
      }
    });

    // Subtle scroll-driven cluster rotation (±0.14 rad max) via MotionValue.get()
    if (clusterGroupRef.current && scrollYProgress) {
      const progress = scrollYProgress.get();
      const targetRotY = (progress - 0.5) * 0.28;
      const targetRotX = (progress - 0.5) * 0.08;
      clusterGroupRef.current.rotation.y = THREE.MathUtils.damp(
        clusterGroupRef.current.rotation.y,
        targetRotY,
        4.5,
        dt
      );
      clusterGroupRef.current.rotation.x = THREE.MathUtils.damp(
        clusterGroupRef.current.rotation.x,
        targetRotX,
        4.5,
        dt
      );
    }

    // Gentle cursor-responsive camera sway
    const swayX = state.pointer.x * 0.55;
    const swayY = 0.22 + state.pointer.y * 0.32;
    targetCamPos.current.set(swayX, swayY, 8.2);
    targetLookAt.current.set(focusX, focusY, 0);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.current.x, 4, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.current.y, 4, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.current.z, 4, dt);

    currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, targetLookAt.current.x, 5, dt);
    currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, targetLookAt.current.y, 5, dt);
    currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, targetLookAt.current.z, 5, dt);
    camera.lookAt(currentLookAt.current);

    // Subtle breathing float per node without React setState
    for (const node of KNOWLEDGE_NODES) {
      const grp = nodeGroupRefs.current[node.id];
      if (!grp) continue;
      const amplitude = node.tier === "hub" ? 0.035 : node.tier === "primary" ? 0.05 : 0.038;
      grp.position.y = node.position[1] + Math.sin(elapsed * 0.85 + node.phase) * amplitude;
    }

    if (hubRingARef.current) {
      hubRingARef.current.rotation.z += dt * 0.14;
    }
    if (hubRingBRef.current) {
      hubRingBRef.current.rotation.y -= dt * 0.1;
    }
  });

  return null;
}

function EdgeMesh({
  edge,
  index,
  isSelectedEdge,
  isHoveredEdge,
  isDark,
  registerShaderMaterial,
}: {
  edge: KnowledgeEdge;
  index: number;
  isSelectedEdge: boolean;
  isHoveredEdge: boolean;
  isDark: boolean;
  registerShaderMaterial: (mat: THREE.ShaderMaterial) => () => void;
}) {
  const fromNode = KNOWLEDGE_NODE_MAP[edge.from];
  const toNode = KNOWLEDGE_NODE_MAP[edge.to];
  const invalidate = useThree((s) => s.invalidate);

  // Manually owned TubeGeometry & GLSL ShaderMaterial (mounted with dispose={null}).
  const tubeGeometry = useMemo(() => {
    if (!fromNode || !toNode) return null;
    const start = new THREE.Vector3(...fromNode.position);
    const end = new THREE.Vector3(...toNode.position);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    mid.y += 0.18;
    mid.z += 0.12;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    return new THREE.TubeGeometry(curve, 28, 0.017, 8, false);
  }, [fromNode, toNode]);

  const edgeMaterial = useMemo(() => {
    return createEdgePulseMaterial((index * 0.57) % (Math.PI * 2));
  }, [index]);

  useEffect(() => {
    const unregister = registerShaderMaterial(edgeMaterial);
    return () => {
      unregister();
      edgeMaterial.dispose();
    };
  }, [edgeMaterial, registerShaderMaterial]);

  useEffect(() => {
    return () => {
      tubeGeometry?.dispose();
    };
  }, [tubeGeometry]);

  useEffect(() => {
    const palette = isDark ? THEME_PALETTES.dark.edge : THEME_PALETTES.light.edge;
    const usesTeal = toNode?.accent === "teal" || (isHoveredEdge && !isSelectedEdge);
    edgeMaterial.uniforms.uActive.value = isSelectedEdge ? 1.0 : isHoveredEdge ? 0.65 : 0.0;
    (edgeMaterial.uniforms.uBaseColor.value as THREE.Color).copy(
      usesTeal ? palette.tealBase : palette.indigoBase
    );
    (edgeMaterial.uniforms.uPulseColor.value as THREE.Color).copy(
      usesTeal ? palette.tealPulse : palette.indigoPulse
    );
    invalidate();
  }, [edgeMaterial, isSelectedEdge, isHoveredEdge, isDark, toNode?.accent, invalidate]);

  if (!tubeGeometry) return null;

  return (
    <mesh
      geometry={tubeGeometry}
      material={edgeMaterial}
      dispose={null}
      scale={isSelectedEdge ? [1.22, 1.22, 1] : isHoveredEdge ? [1.1, 1.1, 1] : [1, 1, 1]}
    />
  );
}

function ConceptNodeMesh({
  node,
  isSelected,
  isHovered,
  isConnected,
  isContextLost,
  isDark,
  onSelectNode,
  onHoverNode,
  setGroupRef,
  registerShaderMaterial,
}: {
  node: KnowledgeNode;
  isSelected: boolean;
  isHovered: boolean;
  isConnected: boolean;
  isContextLost: boolean;
  isDark: boolean;
  onSelectNode: (id: string) => void;
  onHoverNode: (id: string | null) => void;
  setGroupRef: (el: THREE.Group | null) => void;
  registerShaderMaterial: (mat: THREE.ShaderMaterial) => () => void;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const palette = isDark ? THEME_PALETTES.dark : THEME_PALETTES.light;
  const radius = getNodeRadius(node.tier);
  const hitRadius = getHitRadius(node.tier);
  const baseColor = palette.node[node.accent];
  const emissiveTint = palette.emissive[node.accent];

  // Manually owned Fresnel halo ShaderMaterial created once; color/strength updated via uniforms
  const haloMaterial = useMemo(() => {
    return createNodeHaloMaterial("#818CF8");
  }, []);

  useEffect(() => {
    const unregister = registerShaderMaterial(haloMaterial);
    return () => {
      unregister();
      haloMaterial.dispose();
    };
  }, [haloMaterial, registerShaderMaterial]);

  useEffect(() => {
    const haloPalette = isDark ? THEME_PALETTES.dark.halo : THEME_PALETTES.light.halo;
    const targetStrength = isSelected
      ? 0.85
      : isHovered
        ? 0.58
        : node.tier === "hub"
          ? 0.34
          : isConnected
            ? 0.22
            : 0.0;
    haloMaterial.uniforms.uStrength.value = targetStrength;
    (haloMaterial.uniforms.uColor.value as THREE.Color).copy(
      node.accent === "teal" ? haloPalette.teal : haloPalette.indigo
    );
    invalidate();
  }, [haloMaterial, isSelected, isHovered, isConnected, isDark, node.tier, node.accent, invalidate]);

  const activeScale = isSelected ? 1.18 : isHovered ? 1.12 : isConnected ? 1.04 : 1;

  const ringColor = isSelected
    ? node.accent === "teal"
      ? palette.ring.selectedTeal
      : palette.ring.selectedIndigo
    : isHovered
      ? palette.ring.hovered
      : isConnected
        ? palette.ring.connected
        : palette.ring.idle;

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (isContextLost) return;
    e.stopPropagation();
    onHoverNode(node.id);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (isContextLost) return;
    e.stopPropagation();
    onHoverNode(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isContextLost) return;
    e.stopPropagation();
    onSelectNode(node.id);
  };

  const showHalo = node.tier === "hub" || isSelected || isHovered || isConnected;

  return (
    <group
      ref={setGroupRef}
      position={[node.position[0], node.position[1], node.position[2]]}
      scale={activeScale}
    >
      {/* Invisible forgiving raycast hit sphere */}
      <mesh
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <sphereGeometry args={[hitRadius, 14, 14]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Soft Fresnel halo shell (central hub + selected/hovered/connected nodes) */}
      <mesh material={haloMaterial} dispose={null} visible={showHalo}>
        <sphereGeometry args={[radius * 1.58, 24, 24]} />
      </mesh>

      {/* Visible academic node geometry (R3F-managed declarative disposal) */}
      <mesh>
        {node.tier === "hub" ? (
          <icosahedronGeometry args={[radius, 2]} />
        ) : (
          <sphereGeometry
            args={[
              radius,
              node.tier === "primary" ? 28 : 20,
              node.tier === "primary" ? 28 : 20,
            ]}
          />
        )}
        <meshStandardMaterial
          color={baseColor}
          emissive={emissiveTint}
          emissiveIntensity={
            isSelected ? 0.34 : isHovered ? 0.24 : node.tier === "hub" ? 0.14 : 0.05
          }
          roughness={node.accent === "lavender" ? 0.22 : 0.3}
          metalness={0.1}
        />
      </mesh>

      {/* Orbital selection/hierarchy ring */}
      {(node.tier !== "secondary" || isSelected || isHovered) && (
        <mesh rotation={[Math.PI * 0.42, 0.25, 0]}>
          <torusGeometry
            args={[radius * 1.42, node.tier === "hub" ? 0.018 : 0.013, 12, 48]}
          />
          <meshStandardMaterial
            color={ringColor}
            emissive={isSelected || isHovered ? ringColor : COLOR_BLACK}
            emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.2 : 0}
            roughness={0.35}
            metalness={0.1}
            transparent
            opacity={isSelected ? 0.95 : isHovered ? 0.85 : isConnected ? 0.72 : 0.45}
          />
        </mesh>
      )}
    </group>
  );
}

export function KnowledgeGraphScene({
  selectedNodeId,
  hoveredNodeId,
  onSelectNode,
  onHoverNode,
  reduceMotion,
  isContextLost,
  isDark,
  scrollYProgress,
}: KnowledgeGraphSceneProps) {
  const invalidate = useThree((s) => s.invalidate);
  const clusterGroupRef = useRef<THREE.Group | null>(null);
  const hubRingARef = useRef<THREE.Mesh | null>(null);
  const hubRingBRef = useRef<THREE.Mesh | null>(null);
  const nodeGroupRefs = useRef<Record<string, THREE.Group | null>>({});
  const shaderMaterialsRef = useRef<Set<THREE.ShaderMaterial>>(new Set());

  const palette = isDark ? THEME_PALETTES.dark : THEME_PALETTES.light;

  useEffect(() => {
    invalidate();
  }, [isDark, invalidate]);

  const registerShaderMaterial = useCallback((mat: THREE.ShaderMaterial) => {
    shaderMaterialsRef.current.add(mat);
    return () => {
      shaderMaterialsRef.current.delete(mat);
    };
  }, []);

  const connectedToSelected = useMemo(() => {
    const ids = new Set<string>();
    for (const edge of KNOWLEDGE_EDGES) {
      if (edge.from === selectedNodeId) ids.add(edge.to);
      if (edge.to === selectedNodeId) ids.add(edge.from);
    }
    return ids;
  }, [selectedNodeId]);

  return (
    <>
      <CameraAndClusterRig
        selectedNodeId={selectedNodeId}
        hoveredNodeId={hoveredNodeId}
        reduceMotion={reduceMotion}
        isContextLost={isContextLost}
        scrollYProgress={scrollYProgress}
        clusterGroupRef={clusterGroupRef}
        hubRingARef={hubRingARef}
        hubRingBRef={hubRingBRef}
        nodeGroupRefs={nodeGroupRefs}
        shaderMaterialsRef={shaderMaterialsRef}
      />

      {/* Theme-synchronized editorial lighting (no real-time shadow maps) */}
      <hemisphereLight args={[palette.light.hemiSky, palette.light.hemiGround, isDark ? 1.15 : 1.25]} />
      <directionalLight position={[4.5, 6, 5.5]} color={palette.light.key} intensity={isDark ? 1.4 : 1.35} />
      <directionalLight position={[-5, -2.5, 3]} color={palette.light.rim} intensity={isDark ? 0.65 : 0.6} />

      <group ref={clusterGroupRef}>
        {/* Subtle architectural coordinate guide rings around the knowledge cluster */}
        <mesh ref={hubRingARef} rotation={[Math.PI * 0.46, 0.16, 0]}>
          <torusGeometry args={[2.15, 0.008, 8, 96]} />
          <meshStandardMaterial color={palette.guide.ringA} roughness={0.6} transparent opacity={0.5} />
        </mesh>
        <mesh ref={hubRingBRef} rotation={[Math.PI * 0.34, -0.35, 0.18]}>
          <torusGeometry args={[3.15, 0.007, 8, 96]} />
          <meshStandardMaterial color={palette.guide.ringB} roughness={0.65} transparent opacity={isDark ? 0.55 : 0.65} />
        </mesh>

        {/* 12 meaningful concept-flow edges driven by GLSL pulse ShaderMaterial */}
        {KNOWLEDGE_EDGES.map((edge, index) => {
          const isSelectedEdge = edge.from === selectedNodeId || edge.to === selectedNodeId;
          const isHoveredEdge =
            hoveredNodeId !== null && (edge.from === hoveredNodeId || edge.to === hoveredNodeId);
          return (
            <EdgeMesh
              key={edge.id}
              edge={edge}
              index={index}
              isSelectedEdge={isSelectedEdge}
              isHoveredEdge={isHoveredEdge}
              isDark={isDark}
              registerShaderMaterial={registerShaderMaterial}
            />
          );
        })}

        {/* 13 nodes: 1 central hub + 5 primary + 7 secondary */}
        {KNOWLEDGE_NODES.map((node) => (
          <ConceptNodeMesh
            key={node.id}
            node={node}
            isSelected={node.id === selectedNodeId}
            isHovered={node.id === hoveredNodeId}
            isConnected={connectedToSelected.has(node.id)}
            isContextLost={isContextLost}
            isDark={isDark}
            onSelectNode={onSelectNode}
            onHoverNode={onHoverNode}
            setGroupRef={(el) => {
              nodeGroupRefs.current[node.id] = el;
            }}
            registerShaderMaterial={registerShaderMaterial}
          />
        ))}
      </group>
    </>
  );
}
