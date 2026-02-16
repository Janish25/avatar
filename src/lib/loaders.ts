import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { 
  Group, 
  Mesh, 
  BoxGeometry, 
  SphereGeometry, 
  CylinderGeometry, 
  ConeGeometry, 
  TorusGeometry,
  MeshStandardMaterial,
  AnimationMixer,
  SkinnedMesh
} from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map<string, GLTF>();

// Create procedural models as fallback
export function createProceduralModel(type: string): Group {
  const group = new Group();
  let geometry;
  
  switch (type) {
    case 'box':
      geometry = new BoxGeometry(1, 1, 1);
      break;
    case 'sphere':
      geometry = new SphereGeometry(0.5, 32, 32);
      break;
    case 'cylinder':
      geometry = new CylinderGeometry(0.5, 0.5, 1, 32);
      break;
    case 'cone':
      geometry = new ConeGeometry(0.5, 1, 32);
      break;
    case 'torus':
      geometry = new TorusGeometry(0.5, 0.2, 16, 100);
      break;
    default:
      geometry = new BoxGeometry(1, 1, 1);
  }
  
  const material = new MeshStandardMaterial({ 
    color: 0xcccccc,
    metalness: 0.3,
    roughness: 0.7
  });
  
  const mesh = new Mesh(geometry, material);
  group.add(mesh);
  return group;
}

export async function loadGLB(url: string, retries = 3): Promise<Group> {
  // Check if it's a procedural model URL
  if (url.startsWith('procedural://')) {
    const type = url.replace('procedural://', '');
    return createProceduralModel(type);
  }

  if (cache.has(url)) {
    const gltf = cache.get(url)!;
    const clone = gltf.scene.clone();
    
    // Ensure skinned meshes are properly set up on clone
    clone.traverse((child) => {
      if (child instanceof SkinnedMesh) {
        child.frustumCulled = false;
        if (child.skeleton) {
          child.skeleton.pose();
        }
      }
    });
    
    return clone;
  }

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const result = await new Promise<Group>((resolve, reject) => {
        loader.load(
          url,
          (gltf) => {
            // Store the full GLTF object in cache
            cache.set(url, gltf);
            
            const scene = gltf.scene;
            
            // Ensure all skinned meshes are properly initialized
            scene.traverse((child) => {
              if (child instanceof SkinnedMesh) {
                child.frustumCulled = false;
                if (child.skeleton) {
                  // Reset skeleton to bind pose (T-pose or A-pose)
                  child.skeleton.pose();
                }
              }
            });
            
            // If there are animations, play the first one or set to bind pose
            if (gltf.animations && gltf.animations.length > 0) {
              const mixer = new AnimationMixer(scene);
              const action = mixer.clipAction(gltf.animations[0]);
              action.play();
              action.paused = true; // Pause at first frame for static pose
            }
            
            resolve(scene.clone());
          },
          (progress) => {
            if (progress.lengthComputable) {
              const percent = (progress.loaded / progress.total) * 100;
              console.log(`Loading ${url.split('/').pop()}: ${percent.toFixed(0)}%`);
            }
          },
          (error) => {
            console.error(`Failed to load ${url} (attempt ${attempt + 1}/${retries}):`, error);
            reject(error);
          }
        );
      });
      return result;
    } catch (error) {
      if (attempt === retries - 1) {
        // Fallback to procedural model
        console.warn(`Using fallback procedural model for ${url}`);
        return createProceduralModel('box');
      }
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  return createProceduralModel('box');
}
