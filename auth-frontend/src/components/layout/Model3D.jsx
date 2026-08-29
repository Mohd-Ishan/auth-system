import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment, ContactShadows } from '@react-three/drei';

/**
 * Renders a .glb/.gltf model. Point `src` at a file in /public, e.g. "/characters/nova.glb".
 * Export your model from Blender/Mixamo with a reasonable scale (roughly 1-2 units tall)
 * and centered at the origin — adjust `scale`/`position` props below if it comes in
 * off-center or the wrong size.
 */
function Model({ src, excited, scale = 1.4, position = [0, -1.1, 0] }) {
  const { scene } = useGLTF(src);
  const group = useRef();

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();
    // idle breathing bob
    group.current.position.y = position[1] + Math.sin(t * (excited ? 2.2 : 1.1)) * 0.05;
    // gentle idle rotation, faster/wider when excited
    group.current.rotation.y = Math.sin(t * 0.4) * (excited ? 0.35 : 0.18);
  });

  return <primitive ref={group} object={scene} scale={scale} position={position} />;
}

export default function Model3D({ src, excited }) {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 3.2], fov: 35 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 2]} intensity={1.2} color="#7C5CFF" />
      <directionalLight position={[-3, 2, -2]} intensity={0.8} color="#33F2E0" />
      <Suspense fallback={null}>
        <Model src={src} excited={excited} />
        <Environment preset="city" />
        <ContactShadows position={[0, -1.4, 0]} opacity={0.35} scale={6} blur={2.4} far={2} />
      </Suspense>
    </Canvas>
  );
}

/**
 * Call this once (e.g. in main.jsx) with your model path to start loading it
 * before the auth page even mounts, so there's no pop-in on first paint:
 *   useGLTF.preload('/characters/nova.glb')
 */
export const preloadModel = (src) => useGLTF.preload(src);
