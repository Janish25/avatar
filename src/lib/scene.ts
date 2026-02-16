import { Scene, Group, Mesh, MeshStandardMaterial, Object3D, Box3, Vector3, SkinnedMesh } from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { loadGLB } from './loaders';

export async function mountBase(scene: Scene, url: string): Promise<Group> {
  const model = await loadGLB(url);
  
  // Ensure all skinned meshes have their skeletons in the correct pose
  model.traverse((child) => {
    if (child instanceof SkinnedMesh && child.skeleton) {
      child.skeleton.pose();
      child.frustumCulled = false;
    }
  });
  
  // Calculate bounding box to properly scale and center the model
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  
  // Position model so its bottom is at y=0 (standing on ground)
  model.position.x = -center.x;
  model.position.y = -box.min.y; // Place bottom at ground level
  model.position.z = -center.z;
  
  // Scale to fit nicely in view (target height of 1.5 units - smaller)
  const height = size.y;
  if (height > 0) {
    const targetHeight = 1.5;
    const scale = targetHeight / height;
    model.scale.set(scale, scale, scale);
  }
  
  console.log('Avatar loaded - Size:', size, 'Center:', center);
  
  scene.add(model);
  return model;
}

export async function exportAsGLB(root: Object3D): Promise<Blob> {
  const exporter = new GLTFExporter();

  return new Promise((resolve, reject) => {
    exporter.parse(
      root,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(new Blob([result], { type: 'model/gltf-binary' }));
        } else {
          const output = JSON.stringify(result, null, 2);
          resolve(new Blob([output], { type: 'application/json' }));
        }
      },
      (error) => {
        console.error('Export failed:', error);
        reject(error);
      },
      { binary: true }
    );
  });
}
