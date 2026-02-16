import { useEffect, useRef, useState } from 'react';
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  DirectionalLight,
  AmbientLight,
  GridHelper,
  Group,
  Mesh,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useAvatarStore } from '../store/useAvatarStore';
import { AVATARS } from '../lib/assets';
import { mountBase, exportAsGLB } from '../lib/scene';
import { buildShareUrl } from '../lib/share';
import { Share2, RotateCcw, Camera, Focus } from 'lucide-react';

export function AvatarCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const cameraRef = useRef<PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const avatarRef = useRef<Group | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [loading, setLoading] = useState(false);
  const gridRef = useRef<GridHelper | null>(null);

  const { avatar, focusTrigger } = useAvatarStore();
  const [error, setError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new Scene();
    sceneRef.current = scene;

    const camera = new PerspectiveCamera(
      50,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0.75, 3.6);
    cameraRef.current = camera;

    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new AmbientLight(0xffffff, 1.0);
    scene.add(ambientLight);

    const directionalLight1 = new DirectionalLight(0xffffff, 1.0);
    directionalLight1.position.set(5, 10, 7.5);
    scene.add(directionalLight1);
    
    const directionalLight2 = new DirectionalLight(0xffffff, 0.5);
    directionalLight2.position.set(-5, 5, -5);
    scene.add(directionalLight2);

    const grid = new GridHelper(10, 10, 0x888888, 0x444444);
    grid.visible = showGrid;
    scene.add(grid);
    gridRef.current = grid;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 0.5, 0);
    controls.minDistance = 1.5;
    controls.maxDistance = 8;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI / 1.5;
    controls.enablePan = false;
    controls.update();
    controlsRef.current = controls;

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.visible = showGrid;
    }
  }, [showGrid]);

  useEffect(() => {
    if (!sceneRef.current) return;

    const loadAvatar = async () => {
      setLoading(true);
      setError(null);
      try {
        // Remove and dispose old avatar if exists
        if (avatarRef.current) {
          sceneRef.current!.remove(avatarRef.current);
          
          // Dispose of geometries and materials to prevent memory leaks
          avatarRef.current.traverse((child) => {
            if (child instanceof Mesh) {
              if (child.geometry) child.geometry.dispose();
              if (child.material) {
                if (Array.isArray(child.material)) {
                  child.material.forEach(mat => mat.dispose());
                } else {
                  child.material.dispose();
                }
              }
            }
          });
          
          avatarRef.current = null;
        }
        
        const avatarModel = await mountBase(sceneRef.current!, AVATARS[avatar].url);
        avatarRef.current = avatarModel;
      } catch (err) {
        console.error('Failed to load avatar:', err);
        setError('Failed to load avatar. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadAvatar();
  }, [avatar]);

  // Handle focus trigger
  useEffect(() => {
    if (focusTrigger === 0) return;
    if (!cameraRef.current || !controlsRef.current) return;

    const camera = cameraRef.current;
    const controls = controlsRef.current;
    
    if (!isFocused) {
      // Focus mode - zoom in to show head to waist
      const targetPosition = { x: 0, y: 1.1, z: 1.8 };
      const targetLookAt = { x: 0, y: 1.0, z: 0 };
      const duration = 800; // ms
      const startTime = Date.now();
      const startPosition = { ...camera.position };
      const startTarget = { ...controls.target };

      const animateFocus = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic

        camera.position.x = startPosition.x + (targetPosition.x - startPosition.x) * easeProgress;
        camera.position.y = startPosition.y + (targetPosition.y - startPosition.y) * easeProgress;
        camera.position.z = startPosition.z + (targetPosition.z - startPosition.z) * easeProgress;

        controls.target.x = startTarget.x + (targetLookAt.x - startTarget.x) * easeProgress;
        controls.target.y = startTarget.y + (targetLookAt.y - startTarget.y) * easeProgress;
        controls.target.z = startTarget.z + (targetLookAt.z - startTarget.z) * easeProgress;

        controls.update();

        if (progress < 1) {
          requestAnimationFrame(animateFocus);
        } else {
          setIsFocused(true);
        }
      };
      animateFocus();
    } else {
      // Unfocus mode - return to normal view
      const targetPosition = { x: 0, y: 0.75, z: 3.6 };
      const targetLookAt = { x: 0, y: 0.5, z: 0 };
      const duration = 800; // ms
      const startTime = Date.now();
      const startPosition = { ...camera.position };
      const startTarget = { ...controls.target };

      const animateUnfocus = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic

        camera.position.x = startPosition.x + (targetPosition.x - startPosition.x) * easeProgress;
        camera.position.y = startPosition.y + (targetPosition.y - startPosition.y) * easeProgress;
        camera.position.z = startPosition.z + (targetPosition.z - startPosition.z) * easeProgress;

        controls.target.x = startTarget.x + (targetLookAt.x - startTarget.x) * easeProgress;
        controls.target.y = startTarget.y + (targetLookAt.y - startTarget.y) * easeProgress;
        controls.target.z = startTarget.z + (targetLookAt.z - startTarget.z) * easeProgress;

        controls.update();

        if (progress < 1) {
          requestAnimationFrame(animateUnfocus);
        } else {
          setIsFocused(false);
        }
      };
      animateUnfocus();
    }
  }, [focusTrigger]);


  const handleDownloadGLB = async () => {
    if (!avatarRef.current) return;

    setLoading(true);
    try {
      const blob = await exportAsGLB(avatarRef.current);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'avatar.glb';
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyShareLink = () => {
    const selection = { avatar };
    const url = buildShareUrl(selection);
    navigator.clipboard.writeText(url);
    alert('Share link copied to clipboard!');
  };

  const handleResetView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0, 0.75, 3.6);
    controlsRef.current.target.set(0, 0.5, 0);
    controlsRef.current.update();
  };

  const handleSnapshot = () => {
    if (!rendererRef.current) return;
    const dataURL = rendererRef.current.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = 'avatar-snapshot.png';
    a.click();
  };

  return (
    <div className="relative h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div ref={containerRef} className="w-full h-full" />

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="text-white text-lg font-medium">Loading...</div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-red-900 text-white px-6 py-4 rounded-lg text-center">
            <p className="font-medium">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-4 bg-red-600 hover:bg-red-700 px-4 py-2 rounded transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => setShowGrid(!showGrid)}
          className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg shadow-lg transition-colors duration-200 text-sm font-medium"
        >
          {showGrid ? 'Hide Grid' : 'Show Grid'}
        </button>
        <button
          onClick={handleResetView}
          className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg shadow-lg transition-colors duration-200"
          title="Reset View"
        >
          <RotateCcw size={20} />
        </button>
        <button
          onClick={handleSnapshot}
          className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg shadow-lg transition-colors duration-200"
          title="Take Snapshot"
        >
          <Camera size={20} />
        </button>
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex gap-3">
        <button
          onClick={() => useAvatarStore.getState().focusAvatar()}
          className="flex-1 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl hover:shadow-purple-500/50 transition-all duration-300 flex items-center justify-center gap-2 font-bold"
        >
          <Focus size={20} />
          {isFocused ? 'Unfocus Avatar' : 'Focus Avatar'}
        </button>
        <button
          onClick={handleCopyShareLink}
          className="flex-1 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg transition-all duration-200 flex items-center justify-center gap-2 font-medium"
        >
          <Share2 size={20} />
          Copy Share Link
        </button>
      </div>
    </div>
  );
}
