import { useAvatarStore } from '../store/useAvatarStore';
import { Users, ArrowRight, Loader2 } from 'lucide-react';
import { AVATARS, AvatarType } from '../lib/assets';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { avatarApi } from '../services/avatarApi';

export function ControlPanel() {
  const { avatar, setAvatar, isSaving, setSaving, adUserId } = useAvatarStore();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const maleAvatars = (Object.keys(AVATARS) as AvatarType[]).filter(
    (key) => AVATARS[key].gender === 'male'
  );
  const femaleAvatars = (Object.keys(AVATARS) as AvatarType[]).filter(
    (key) => AVATARS[key].gender === 'female'
  );

  const handleProceed = async () => {
    try {
      setSaving(true);
      setSaveError(null);
      setSaveSuccess(false);

      // Get user ID from URL params or use test ID
      const urlParams = new URLSearchParams(window.location.search);
      const userId = urlParams.get('userId') || adUserId || 'test-user-' + Date.now();

      const selectedAvatar = AVATARS[avatar];
      const avatarData = {
        adUserId: userId,
        avatar: avatar,
        avatarUrl: selectedAvatar.url,
        gender: selectedAvatar.gender,
      };

      // Try to create or update
      try {
        await avatarApi.createAvatar(avatarData);
      } catch (error: any) {
        // If avatar exists, update it
        if (error.message.includes('already exists')) {
          await avatarApi.updateAvatar(userId, {
            avatar: avatar,
            avatarUrl: selectedAvatar.url,
            gender: selectedAvatar.gender,
          } as any);
        } else {
          throw error;
        }
      }

      setSaveSuccess(true);
      
      // Navigate to lobby after 1 second
      setTimeout(() => {
        // Get lobby URL from environment or use default
        const lobbyUrl = import.meta.env.VITE_LOBBY_URL || '/lobby';
        window.location.href = `${lobbyUrl}?userId=${userId}&avatar=${avatar}`;
      }, 1000);

    } catch (error: any) {
      console.error('Error saving avatar:', error);
      setSaveError(error.message || 'Failed to save avatar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-full bg-gradient-to-b from-[#0f1419] via-[#1a1f2e] to-[#0f1419] text-white overflow-y-auto flex flex-col">
      <div className="flex-1 p-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center mb-2">
            <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
              CHARACTER
            </h1>
          </div>
          <div className="h-1 w-12 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"></div>
        </div>

        {/* Avatar Selection */}
        <div className="space-y-6">
          {/* Male Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30">
                <Users size={16} className="text-blue-400" />
              </div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Male</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {maleAvatars.map((avatarKey, index) => (
                <AvatarBox
                  key={avatarKey}
                  avatarKey={avatarKey}
                  active={avatar === avatarKey}
                  onClick={() => setAvatar(avatarKey)}
                  color="blue"
                  index={index}
                />
              ))}
            </div>
          </div>

          {/* Female Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-pink-500/10 border border-pink-500/30">
                <Users size={16} className="text-pink-400" />
              </div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Female</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {femaleAvatars.map((avatarKey, index) => (
                <AvatarBox
                  key={avatarKey}
                  avatarKey={avatarKey}
                  active={avatar === avatarKey}
                  onClick={() => setAvatar(avatarKey)}
                  color="pink"
                  index={index + 3}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Proceed Button - Fixed at bottom */}
      <div className="p-4 border-t border-slate-700 bg-[#0f1419]">
        {saveError && (
          <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {saveError}
          </div>
        )}
        
        {saveSuccess && (
          <div className="mb-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
            Avatar saved! Redirecting to lobby...
          </div>
        )}

        <button
          onClick={handleProceed}
          disabled={isSaving || saveSuccess}
          className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg"
        >
          {isSaving ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>Saving Avatar...</span>
            </>
          ) : saveSuccess ? (
            <>
              <span>✓ Saved! Redirecting...</span>
            </>
          ) : (
            <>
              <span>Proceed with Avatar</span>
              <ArrowRight size={20} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function AvatarBox({ 
  avatarKey, 
  active, 
  onClick,
  color,
  index
}: { 
  avatarKey: AvatarType; 
  active: boolean; 
  onClick: () => void;
  color: 'blue' | 'pink';
  index: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1f2e);
    sceneRef.current = scene;

    // Create camera
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.6, 2.5);
    camera.lookAt(0, 0.5, 0);

    // Create renderer
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true
    });
    renderer.setSize(150, 150);
    renderer.setPixelRatio(window.devicePixelRatio);
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight.position.set(-5, 0, -5);
    scene.add(fillLight);

    // Load GLB
    const loader = new GLTFLoader();
    const avatarUrl = AVATARS[avatarKey].url;
    
    loader.load(
      avatarUrl,
      (gltf) => {
        const model = gltf.scene;
        
        // Center and scale model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        model.position.sub(center);
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 1.3 / maxDim;
        model.scale.setScalar(scale);
        model.position.y = -0.1;
        
        // Handle skeleton
        model.traverse((child) => {
          if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
            const skinnedMesh = child as THREE.SkinnedMesh;
            if (skinnedMesh.skeleton) {
              skinnedMesh.skeleton.pose();
            }
          }
        });
        
        scene.add(model);
        setLoading(false);

        // Slow rotation animation
        let rotation = 0;
        const animate = () => {
          if (!sceneRef.current) return;
          rotation += 0.005;
          model.rotation.y = rotation;
          renderer.render(scene, camera);
          requestAnimationFrame(animate);
        };
        animate();
      },
      undefined,
      (error) => {
        console.error('Error loading avatar preview:', error);
        setLoading(false);
      }
    );

    return () => {
      // Cleanup
      if (rendererRef.current) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
      if (sceneRef.current) {
        sceneRef.current.traverse((obj) => {
          if ((obj as THREE.Mesh).geometry) {
            (obj as THREE.Mesh).geometry.dispose();
          }
          if ((obj as THREE.Mesh).material) {
            const material = (obj as THREE.Mesh).material;
            if (Array.isArray(material)) {
              material.forEach(m => m.dispose());
            } else {
              material.dispose();
            }
          }
        });
      }
    };
  }, [avatarKey]);

  return (
    <button
      onClick={onClick}
      className={`
        group relative aspect-square rounded-lg overflow-hidden
        transition-all duration-300 transform
        ${active 
          ? 'ring-2 ring-purple-500 shadow-lg shadow-purple-500/50' 
          : 'ring-1 ring-gray-700 hover:ring-gray-600'
        }
      `}
    >
      {/* 3D Canvas Container */}
      <div 
        ref={containerRef}
        className="absolute inset-0 w-full h-full"
      />
      
      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
          <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      
      {/* Gradient overlay on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${color === 'blue' ? 'from-blue-500/10 to-cyan-500/10' : 'from-pink-500/10 to-purple-500/10'} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
      
      {/* Active indicator */}
      {active && (
        <>
          <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
          </div>
          <div className={`absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r ${color === 'blue' ? 'from-cyan-500 to-blue-500' : 'from-pink-500 to-purple-500'}`} />
        </>
      )}
    </button>
  );
}
