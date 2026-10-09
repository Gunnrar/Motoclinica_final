import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  HONDA_CLICK_FEATURES, 
  CAMERA_POSITIONS, 
  CameraPresetKey, 
  BodyColorKey 
} from './motorcycle3d/showroomConstants';
import { createShowroomMaterials } from './motorcycle3d/createMaterials';
import { setupShowroomScene } from './motorcycle3d/setupShowroomScene';
import { buildMotorcycleModel } from './motorcycle3d/buildMotorcycleModel';
import { ShowroomControls } from './motorcycle3d/ShowroomControls';
import { FeatureShelf } from './motorcycle3d/FeatureShelf';
import { VideoModal, VideoModalState } from './motorcycle3d/VideoModal';

export interface Motorcycle3DLabProps {
  onOpenFixCard?: (cardId: number) => void;
}

export const Motorcycle3DLab: React.FC<Motorcycle3DLabProps> = ({ onOpenFixCard }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedFeatureId, setSelectedFeatureId] = useState<string>('continuous_bodywork');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('side_profile_right');
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const [bodyColor, setBodyColor] = useState<BodyColorKey>('matte_red');
  const [headlightOn, setHeadlightOn] = useState<boolean>(true);

  // Video Teardown Modal State
  const [activeVideoModal, setActiveVideoModal] = useState<VideoModalState>({
    isOpen: false,
    title: '',
    subtitle: '',
    videoId: '',
    description: '',
    cardId: 6
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Scene references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const scooterGroupRef = useRef<THREE.Group | null>(null);
  const paintedMeshesRef = useRef<THREE.Mesh[]>([]);
  const headlightBeamLightRef = useRef<THREE.SpotLight | null>(null);
  const headlightHaloMeshRef = useRef<THREE.Mesh | null>(null);
  const headlightCoreMeshRef = useRef<THREE.Mesh | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Smooth camera interpolation targets
  const cameraTargetPosRef = useRef<THREE.Vector3>(CAMERA_POSITIONS['side_profile_right'].pos.clone());
  const cameraLookAtRef = useRef<THREE.Vector3>(CAMERA_POSITIONS['side_profile_right'].look.clone());

  // Mouse & Touch Orbit Drag Controls
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isRotatingRef = useRef<boolean>(isRotating);

  // Keep isRotatingRef in sync so animate loop never uses stale closure
  useEffect(() => {
    isRotatingRef.current = isRotating;
  }, [isRotating]);

  // Change camera position smoothly
  const applyCameraPreset = (preset: CameraPresetKey) => {
    setCameraPreset(preset);
    const target = CAMERA_POSITIONS[preset];
    if (target) {
      cameraTargetPosRef.current.copy(target.pos);
      cameraLookAtRef.current.copy(target.look);
    }
  };

  const resetCamera = () => {
    applyCameraPreset('side_profile_right');
    if (scooterGroupRef.current) {
      scooterGroupRef.current.rotation.y = 0;
    }
  };

  // Build the complete finished motorcycle 3D model
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    setIsLoading(true);

    // 1. Initialize Scene, Camera, Lighting & Pedestal
    const initialCam = CAMERA_POSITIONS['side_profile_right'];
    const { scene, camera, renderer } = setupShowroomScene(
      container,
      initialCam.pos,
      initialCam.look
    );

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    paintedMeshesRef.current = [];

    // 2. Setup OEM Materials
    const materials = createShowroomMaterials(bodyColor, headlightOn);

    // 3. Build Motorcycle Model Hierarchy
    const {
      scooterGroup,
      paintedMeshes,
      headlightHaloMesh,
      headlightCoreMesh,
      headlightBeamLight
    } = buildMotorcycleModel(materials, headlightOn);

    scene.add(scooterGroup);
    scooterGroupRef.current = scooterGroup;
    paintedMeshesRef.current = paintedMeshes;
    headlightHaloMeshRef.current = headlightHaloMesh;
    headlightCoreMeshRef.current = headlightCoreMesh;
    headlightBeamLightRef.current = headlightBeamLight;

    setIsLoading(false);

    // 4. Render loop with smooth damping
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      // Smooth camera interpolation
      camera.position.lerp(cameraTargetPosRef.current, 0.05);
      camera.lookAt(cameraLookAtRef.current);

      // Showroom turntable auto-rotate (reads ref to avoid stale closure)
      if (isRotatingRef.current && scooterGroupRef.current) {
        scooterGroupRef.current.rotation.y += 0.008;
      }

      renderer.render(scene, camera);
    };
    animate();

    // 5. Mouse & Touch Drag Rotation Interaction
    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current || !scooterGroupRef.current) return;
      const deltaX = e.clientX - previousMousePosRef.current.x;
      const deltaY = e.clientY - previousMousePosRef.current.y;

      scooterGroupRef.current.rotation.y += deltaX * 0.01;
      cameraTargetPosRef.current.y = Math.max(0.2, Math.min(2.2, cameraTargetPosRef.current.y + deltaY * 0.005));

      previousMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDraggingRef.current = true;
        previousMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || !scooterGroupRef.current || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMousePosRef.current.x;
      const deltaY = e.touches[0].clientY - previousMousePosRef.current.y;

      scooterGroupRef.current.rotation.y += deltaX * 0.01;
      cameraTargetPosRef.current.y = Math.max(0.2, Math.min(2.2, cameraTargetPosRef.current.y + deltaY * 0.005));

      previousMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = () => {
      isDraggingRef.current = false;
    };

    // Zoom on wheel
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = e.deltaY * 0.002;
      const currentPos = cameraTargetPosRef.current;
      currentPos.multiplyScalar(1 + zoomFactor);
      const dist = currentPos.length();
      if (dist < 2.0) currentPos.setLength(2.0);
      if (dist > 6.5) currentPos.setLength(6.5);
    };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);
    container.addEventListener('wheel', handleWheel, { passive: false });

    // 6. Window Resize Handling
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);

      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Update Body Color dynamically without rebuilding scene
  useEffect(() => {
    const colorHex = bodyColor === 'matte_red' ? 0xd32f2f : bodyColor === 'pearl_white' ? 0xf8fafc : 0x18181b;
    paintedMeshesRef.current.forEach(mesh => {
      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.color.setHex(colorHex);
      }
    });
  }, [bodyColor]);

  // Update Headlight State dynamically
  useEffect(() => {
    if (headlightBeamLightRef.current) {
      headlightBeamLightRef.current.intensity = headlightOn ? 4.5 : 0;
    }
    if (headlightCoreMeshRef.current && headlightCoreMeshRef.current.material instanceof THREE.MeshStandardMaterial) {
      headlightCoreMeshRef.current.material.emissive.setHex(headlightOn ? 0xffffff : 0x334155);
      headlightCoreMeshRef.current.material.emissiveIntensity = headlightOn ? 2.5 : 0.1;
    }
    if (headlightHaloMeshRef.current && headlightHaloMeshRef.current.material instanceof THREE.MeshStandardMaterial) {
      headlightHaloMeshRef.current.material.emissive.setHex(headlightOn ? 0x0284c7 : 0x0f172a);
      headlightHaloMeshRef.current.material.emissiveIntensity = headlightOn ? 2.0 : 0.05;
    }
  }, [headlightOn]);

  return (
    <div className="flex flex-col bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* 3D Interactive Viewport Container */}
      <div className="relative w-full h-[540px] bg-slate-950 select-none overflow-hidden cursor-grab active:cursor-grabbing">
        <div ref={mountRef} className="w-full h-full" />

        {/* Loading Spinner */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 z-20 backdrop-blur-xs">
            <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mb-2" />
            <span className="text-xs font-medium text-slate-400">Loading 3D Showroom...</span>
          </div>
        )}

        {/* Viewport Overlay Controls */}
        <ShowroomControls
          bodyColor={bodyColor}
          setBodyColor={setBodyColor}
          isRotating={isRotating}
          setIsRotating={setIsRotating}
          headlightOn={headlightOn}
          setHeadlightOn={setHeadlightOn}
          cameraPreset={cameraPreset}
          onApplyCameraPreset={applyCameraPreset}
          onResetView={resetCamera}
        />
      </div>

      {/* Exterior Feature Inspection Shelf */}
      <FeatureShelf
        selectedFeatureId={selectedFeatureId}
        onSelectFeature={(id, preset) => {
          setSelectedFeatureId(id);
          applyCameraPreset(preset);
        }}
        onOpenVideoModal={(modal) => {
          setActiveVideoModal(prev => ({
            ...prev,
            ...modal,
            isOpen: true
          }));
        }}
      />

      {/* Embedded YouTube Video Teardown Modal */}
      <VideoModal
        modalState={activeVideoModal}
        onClose={() => setActiveVideoModal(prev => ({ ...prev, isOpen: false }))}
        onOpenFixCard={onOpenFixCard}
      />
    </div>
  );
};
