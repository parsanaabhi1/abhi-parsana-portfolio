# Model asset slot

No cheetah file is bundled in this directory. A reviewed listing for a CC0 cheetah reported zero animations, so it does not satisfy the running-cycle requirement and was not used: https://3dassets.dev/assets/savanna-wildlife-cheetah-8855b8b6. The current website uses the procedural, stylized wireframe cheetah in `src/components/Scene3D.tsx`.

For the intended final art direction, supply a properly licensed animated cheetah GLB with a looping sprint/run action. Preferred file path: `public/models/cheetah-running.glb`.

Before adding it, record:
- the original creator/source URL;
- the exact license and any attribution requirements;
- confirmation that commercial portfolio use and web redistribution are allowed;
- expected model scale/orientation and the name of the running animation clip.

Then integrate the asset with React Three Fiber / Drei `useGLTF` and `useAnimations`, and test both the animation and a wireframe overlay. A static model without a run cycle does not satisfy the animated-cheetah requirement.
