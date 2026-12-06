import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function initLogoModelViewer() {
    const stage = document.getElementById('logo-model-stage');
    const canvas = document.getElementById('logo-3d-canvas');
    if (!stage || !canvas) return;

    const width = stage.clientWidth || 420;
    const height = stage.clientHeight || 260;

    // 1. Scene, Camera & Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 5.2);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // 2. Studio Environment & Balanced Arctic Mint / Tangerine Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);

    const mintFill = new THREE.DirectionalLight(0xB8F2E6, 0.9);
    mintFill.position.set(-5, 2, 4);
    scene.add(mintFill);

    const tangerineRim = new THREE.DirectionalLight(0xFF8552, 0.75);
    tangerineRim.position.set(3, -3, -5);
    scene.add(tangerineRim);

    // 3. OrbitControls (manual drag only — no autoRotate spinning)
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = false;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.72;

    // 4. Load 3D GLB Logo & Auto-Fit Bounding Box
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const loader = new GLTFLoader();
    canvas.style.opacity = '0';
    canvas.style.transition = 'opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1)';

    loader.load(
        'images/logo/1nkuss-logo-word-3d.glb',
        (gltf) => {
            const model = gltf.scene;

            // Compute bounding box & center at origin
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            model.position.sub(center);

            // Normalize scale so logo fits cleanly inside stage
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const targetScale = 3.25 / maxDim;
            model.scale.setScalar(targetScale);

            modelGroup.add(model);

            // Adjust camera distance proportionally to aspect ratio
            const updateFraming = (w, h) => {
                const aspect = w / h;
                camera.aspect = aspect;
                camera.position.z = 5.2 * Math.max(1, 1.35 / Math.max(aspect, 0.75));
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
            };
            updateFraming(stage.clientWidth || width, stage.clientHeight || height);

            // Smooth reveal
            requestAnimationFrame(() => {
                canvas.style.opacity = '1';
            });
        },
        undefined,
        (err) => {
            console.error('Failed to load 3D logo GLB:', err);
        }
    );

    // 5. IntersectionObserver so GPU pauses when scrolled off-screen
    let inView = true;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            inView = entry.isIntersecting;
        });
    }, { threshold: 0.05 });
    observer.observe(stage);

    // 6. Animation Loop
    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        if (!inView) return;

        const t = clock.getElapsedTime();
        modelGroup.position.y = Math.sin(t * 1.6) * 0.055;
        controls.update();
        renderer.render(scene, camera);
    }
    animate();

    // 7. Responsive Resize
    window.addEventListener('resize', () => {
        const w = stage.clientWidth || 420;
        const h = stage.clientHeight || 260;
        const aspect = w / h;
        camera.aspect = aspect;
        camera.position.z = 5.2 * Math.max(1, 1.35 / Math.max(aspect, 0.75));
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLogoModelViewer);
} else {
    initLogoModelViewer();
}
