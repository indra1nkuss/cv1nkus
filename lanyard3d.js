import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

function getAdminProfilePhotoUrl() {
    try {
        const raw = localStorage.getItem('cv1nkus_site_config');
        if (raw) {
            const cfg = JSON.parse(raw);
            if (cfg && cfg.media && cfg.media.profileImg) {
                return cfg.media.profileImg;
            }
        }
    } catch (e) { }
    const el = document.getElementById('profile-img');
    return (el && el.getAttribute('src')) || 'images/indra.webp';
}

function initLanyard3D() {
    const stage = document.getElementById('lanyard-stage');
    const canvas = document.getElementById('lanyard-canvas');
    if (!stage || !canvas) return;

    const width = stage.clientWidth || 420;
    const height = stage.clientHeight || 580;

    // 1. Scene, Camera & Renderer (near=1 to maximize depth buffer precision & prevent Z-fighting)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, width / height, 1, 40);
    camera.position.set(0, -0.15, 10.4);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
    });
    const updateCameraFraming = (w, h) => {
        const aspect = w / h;
        camera.aspect = aspect;
        camera.position.z = 10.4 * Math.max(1, 0.62 / Math.max(aspect, 0.45));
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    };
    updateCameraFraming(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.NoToneMapping;

    // 2. Balanced Lighting (prevents washed-out / overexposed photo)
    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.9);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xB8F2E6, 0.55);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);

    // 3. High-Res Canvas Texture Builders
    const frontCanvas = document.createElement('canvas');
    frontCanvas.width = 768;
    frontCanvas.height = 1080;
    const frontCtx = frontCanvas.getContext('2d');
    const frontTex = new THREE.CanvasTexture(frontCanvas);
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = 8;

    let currentLoadedPhotoUrl = '';

    function renderFrontCanvas(photoImg) {
        const w = frontCanvas.width;
        const h = frontCanvas.height;
        const ctx = frontCtx;

        // Vibrant Arctic Mint -> Ice White -> Soft Peach gradient (bright, lively & crisp)
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#F6FCF8');
        grad.addColorStop(0.55, '#D9F7EF');
        grad.addColorStop(1, '#FFE8DC');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Subtle technical grid pattern
        ctx.strokeStyle = 'rgba(23, 59, 63, 0.05)';
        ctx.lineWidth = 1.5;
        for (let gx = 0; gx < w; gx += 48) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += 48) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }

        // Lively Tangerine & Arctic Mint ambient radial accents
        const rad1 = ctx.createRadialGradient(w * 0.88, h * 0.14, 15, w * 0.88, h * 0.14, 300);
        rad1.addColorStop(0, 'rgba(255, 133, 82, 0.28)');
        rad1.addColorStop(1, 'transparent');
        ctx.fillStyle = rad1;
        ctx.fillRect(0, 0, w, h);

        const rad2 = ctx.createRadialGradient(w * 0.12, h * 0.78, 15, w * 0.12, h * 0.78, 300);
        rad2.addColorStop(0, 'rgba(184, 242, 230, 0.55)');
        rad2.addColorStop(1, 'transparent');
        ctx.fillStyle = rad2;
        ctx.fillRect(0, 0, w, h);

        // Top-left geometric Indra mark
        ctx.save();
        ctx.translate(50, 44);
        ctx.scale(0.36, 0.36);
        ctx.strokeStyle = '#173B3F';
        ctx.lineWidth = 6;
        const drawPoly = (pts, fill) => {
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
            ctx.stroke();
        };
        drawPoly([[100, 10], [170, 10], [100, 50]], '#B8F2E6');
        drawPoly([[70, 58], [130, 58], [70, 142]], '#B8F2E6');
        drawPoly([[130, 58], [130, 142], [70, 142]], '#D9F7EF');
        drawPoly([[100, 190], [30, 190], [100, 150]], '#B8F2E6');
        ctx.fillStyle = '#FF8552';
        ctx.beginPath();
        ctx.moveTo(100, 10); ctx.lineTo(70, 10); ctx.arc(70, 50, 40, -Math.PI / 2, Math.PI, true); ctx.lineTo(100, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(100, 190); ctx.lineTo(130, 190); ctx.arc(130, 150, 40, Math.PI / 2, 0, true); ctx.lineTo(100, 150); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Top-right handle pill
        ctx.fillStyle = '#173B3F';
        ctx.font = '700 28px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('@indra1nkuss', w - 50, 88);

        // Portrait image rendered 100% normal (zero filter/effect)
        if (photoImg) {
            const targetW = w - 64;
            const targetH = 775;
            const scale = Math.max(targetW / photoImg.width, targetH / photoImg.height);
            const dw = photoImg.width * scale;
            const dh = photoImg.height * scale;
            const dx = (w - dw) / 2;
            const dy = 148;

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(32, 145, targetW, 790, 28);
            ctx.clip();
            ctx.drawImage(photoImg, dx, dy, dw, dh);
            ctx.restore();

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(32, 145, targetW, 790, 28);
            ctx.stroke();
        }

        // Bottom Deep Teal identity strip (high contrast & vibrant)
        ctx.fillStyle = '#173B3F';
        ctx.fillRect(0, h - 135, w, 135);
        ctx.fillStyle = '#FF8552';
        ctx.fillRect(0, h - 139, w, 4);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Indra Nurul Kusuma', 48, h - 76);

        ctx.fillStyle = '#B8F2E6';
        ctx.font = '600 22px "JetBrains Mono", monospace';
        ctx.fillText('Energy Data Analyst & Fullstack Dev', 48, h - 38);

        frontTex.needsUpdate = true;
    }

    function loadFrontPhoto(url) {
        if (!url || url === currentLoadedPhotoUrl) return;
        currentLoadedPhotoUrl = url;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => renderFrontCanvas(img);
        img.onerror = () => {
            // Retry without crossOrigin if external host lacks CORS header
            const fallbackImg = new Image();
            fallbackImg.onload = () => renderFrontCanvas(fallbackImg);
            fallbackImg.src = url;
        };
        img.src = url;
    }

    renderFrontCanvas(null);
    loadFrontPhoto(getAdminProfilePhotoUrl());

    // Watch #profile-img changes triggered by Admin Firebase sync
    const profileImgEl = document.getElementById('profile-img');
    if (profileImgEl) {
        const imgObserver = new MutationObserver(() => {
            const updatedSrc = profileImgEl.getAttribute('src');
            if (updatedSrc) loadFrontPhoto(updatedSrc);
        });
        imgObserver.observe(profileImgEl, { attributes: true, attributeFilter: ['src'] });
    }
    window.updateLanyardPhoto = loadFrontPhoto;

    function createBackTexture() {
        const c = document.createElement('canvas');
        c.width = 768;
        c.height = 1080;
        const ctx = c.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
        grad.addColorStop(0, '#D9F7EF');
        grad.addColorStop(0.55, '#B8F2E6');
        grad.addColorStop(1, '#FFD5C2');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, c.width, c.height);

        ctx.save();
        ctx.translate(c.width / 2 - 110, c.height / 2 - 140);
        ctx.scale(1.1, 1.1);
        ctx.strokeStyle = '#0B1E21';
        ctx.lineWidth = 4.5;
        const drawPoly = (pts, fill) => {
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
            ctx.stroke();
        };
        drawPoly([[100, 10], [170, 10], [100, 50]], '#B8F2E6');
        drawPoly([[70, 58], [130, 58], [70, 142]], '#B8F2E6');
        drawPoly([[130, 58], [130, 142], [70, 142]], '#D9F7EF');
        drawPoly([[100, 190], [30, 190], [100, 150]], '#B8F2E6');
        ctx.fillStyle = '#FF8552';
        ctx.beginPath();
        ctx.moveTo(100, 10); ctx.lineTo(70, 10); ctx.arc(70, 50, 40, -Math.PI / 2, Math.PI, true); ctx.lineTo(100, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(100, 190); ctx.lineTo(130, 190); ctx.arc(130, 150, 40, Math.PI / 2, 0, true); ctx.lineTo(100, 150); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#173B3F';
        ctx.font = '700 28px "JetBrains Mono", monospace';
        ctx.fillText('indra1nkuss.github.io/cv1nkus', c.width / 2, c.height - 95);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        return tex;
    }
    const backTex = createBackTexture();

    // 4. Build Enlarged 3D Rounded Card + Metal Clip (pivoted at the ring center (0,0,0))
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    const cardW = 2.15;
    const cardH = 3.02;
    const cardD = 0.05;
    const r = 0.13;
    const cardCenterY = -(cardH / 2 + 0.22);

    const shape = new THREE.Shape();
    shape.moveTo(-cardW / 2 + r, -cardH / 2);
    shape.lineTo(cardW / 2 - r, -cardH / 2);
    shape.quadraticCurveTo(cardW / 2, -cardH / 2, cardW / 2, -cardH / 2 + r);
    shape.lineTo(cardW / 2, cardH / 2 - r);
    shape.quadraticCurveTo(cardW / 2, cardH / 2, cardW / 2 - r, cardH / 2);
    shape.lineTo(-cardW / 2 + r, cardH / 2);
    shape.quadraticCurveTo(-cardW / 2, cardH / 2, -cardW / 2, cardH / 2 - r);
    shape.lineTo(-cardW / 2, -cardH / 2 + r);
    shape.quadraticCurveTo(-cardW / 2, -cardH / 2, -cardW / 2 + r, -cardH / 2);

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: cardD,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 3
    });
    extrudeGeo.center();

    const edgeMat = new THREE.MeshStandardMaterial({
        color: 0x173B3F,
        roughness: 0.3,
        metalness: 0.2
    });
    const cardBody = new THREE.Mesh(extrudeGeo, edgeMat);
    cardBody.position.y = cardCenterY;
    cardGroup.add(cardBody);

    // MeshBasicMaterial renders exact true photo colors without darkening or overexposure
    const planeGeo = new THREE.PlaneGeometry(cardW - 0.05, cardH - 0.05);
    const frontMat = new THREE.MeshBasicMaterial({
        map: frontTex,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
    });
    const frontPlane = new THREE.Mesh(planeGeo, frontMat);
    frontPlane.position.set(0, cardCenterY, cardD / 2 + 0.0165);
    cardGroup.add(frontPlane);

    const backMat = new THREE.MeshBasicMaterial({
        map: backTex,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
    });
    const backPlane = new THREE.Mesh(planeGeo, backMat);
    backPlane.rotation.y = Math.PI;
    backPlane.position.set(0, cardCenterY, -(cardD / 2 + 0.0165));
    cardGroup.add(backPlane);

    // Metallic Clip, Swivel, Ring & Strap Collar (ring centered at (0,0,0) to lock with strap tip)
    const metalMat = new THREE.MeshStandardMaterial({
        color: 0xCBD5E1,
        metalness: 0.88,
        roughness: 0.18
    });
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.17, 0.14), metalMat);
    clamp.position.set(0, -0.20, 0);
    cardGroup.add(clamp);

    const swivel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.11, 16), metalMat);
    swivel.position.set(0, -0.10, 0);
    cardGroup.add(swivel);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.025, 16, 32), metalMat);
    ring.position.set(0, 0, 0);
    cardGroup.add(ring);

    const collarMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.6,
        metalness: 0.15
    });
    const strapCollar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.068), collarMat);
    strapCollar.position.set(0, 0.085, 0);
    cardGroup.add(strapCollar);

    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.076, 16), metalMat);
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(0, 0.095, 0);
    cardGroup.add(rivet);

    // 5. Lanyard Strap Texture & Dynamic Smooth Ribbon
    const texLoader = new THREE.TextureLoader();
    const strapTexture = texLoader.load('public/assets/lanyard/lanyard.png', (t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        t.repeat.set(1, 3);
    });

    const strapMat = new THREE.MeshStandardMaterial({
        map: strapTexture,
        roughness: 0.55,
        metalness: 0.1,
        side: THREE.DoubleSide
    });

    // 6. Smooth Verlet Rope Physics
    const numNodes = 8;
    const anchorPos = new THREE.Vector3(0, 3.25, 0);
    const segLen = 0.29;
    const nodes = [];
    for (let i = 0; i < numNodes; i++) {
        const y = anchorPos.y - i * segLen;
        nodes.push({
            pos: new THREE.Vector3(0, y, 0),
            oldPos: new THREE.Vector3(i === numNodes - 1 ? 0.25 : 0, y, 0)
        });
    }

    const strapSegs = 28;
    const strapGeo = new THREE.BufferGeometry();
    const positions = new Float32Array((strapSegs + 1) * 2 * 3);
    const uvs = new Float32Array((strapSegs + 1) * 2 * 2);
    const indices = [];
    for (let i = 0; i <= strapSegs; i++) {
        const v = i / strapSegs;
        uvs[i * 4 + 0] = 0; uvs[i * 4 + 1] = v;
        uvs[i * 4 + 2] = 1; uvs[i * 4 + 3] = v;
        if (i < strapSegs) {
            const a = i * 2, b = i * 2 + 1, c = (i + 1) * 2, d = (i + 1) * 2 + 1;
            indices.push(a, b, c, b, d, c);
        }
    }
    strapGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    strapGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    strapGeo.setIndex(indices);

    const strapMesh = new THREE.Mesh(strapGeo, strapMat);
    strapMesh.frustumCulled = false;
    scene.add(strapMesh);

    // 7. Pointer Drag & Smooth Spin Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const dragTarget = new THREE.Vector3();
    const dragOffset = new THREE.Vector3();
    let activePointerId = null;
    let isDragging = false;
    let isHovered = false;
    let spinY = 0;
    let spinVel = 0;
    let hasDropped = false;
    let lanyardInView = true;
    let smoothSwingZ = 0;
    let smoothRotX = 0;

    // ... observer updates lanyardInView so WebGL pauses when off-screen
    const aboutObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            lanyardInView = entry.isIntersecting;
            if (entry.isIntersecting && !hasDropped) {
                hasDropped = true;
                nodes.forEach((n, idx) => {
                    n.pos.y += 2.1;
                    n.oldPos.y += 2.1;
                    n.oldPos.x -= idx * 0.035;
                });
                spinVel = 0.08;
            }
        });
    }, { threshold: 0.05 });
    aboutObs.observe(stage);

    const updatePointer = (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    canvas.addEventListener('pointerdown', (e) => {
        updatePointer(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(cardGroup, true);
        if (hits.length > 0) {
            isDragging = true;
            activePointerId = e.pointerId;
            raycaster.ray.intersectPlane(dragPlane, dragTarget);
            dragOffset.copy(nodes[numNodes - 1].pos).sub(dragTarget);
            canvas.setPointerCapture(e.pointerId);
            canvas.style.cursor = 'grabbing';
        }
    });

    canvas.addEventListener('pointermove', (e) => {
        updatePointer(e);
        raycaster.setFromCamera(pointer, camera);
        if (isDragging) {
            raycaster.ray.intersectPlane(dragPlane, dragTarget);
            const last = nodes[numNodes - 1];
            const nextX = Math.max(-2.2, Math.min(2.2, dragTarget.x + dragOffset.x));
            const nextY = Math.max(-0.5, Math.min(2.8, dragTarget.y + dragOffset.y));
            const dx = nextX - last.pos.x;
            spinVel += dx * 0.12;
            last.pos.x += (nextX - last.pos.x) * 0.65;
            last.pos.y += (nextY - last.pos.y) * 0.65;
            last.pos.z = 0.2;
        } else {
            const hits = raycaster.intersectObject(cardGroup, true);
            isHovered = hits.length > 0;
            canvas.style.cursor = isHovered ? 'grab' : 'auto';
        }
    });

    const stopDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        if (activePointerId !== null && canvas.hasPointerCapture(activePointerId)) {
            canvas.releasePointerCapture(activePointerId);
        }
        activePointerId = null;
        canvas.style.cursor = isHovered ? 'grab' : 'auto';
    };
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    // (Observer moved above for lanyardInView tracking)

    // 8. Smooth Fixed-Timestep Physics & Render Loop
    const strapHalfW = 0.16;
    const curvePts = new Array(numNodes);

    function animate() {
        requestAnimationFrame(animate);
        if (!lanyardInView && !isDragging) return;

        // Verlet step with higher damping for silky-smooth motion
        for (let i = 1; i < numNodes; i++) {
            if (isDragging && i === numNodes - 1) continue;
            const n = nodes[i];
            const vx = (n.pos.x - n.oldPos.x) * 0.965;
            const vy = (n.pos.y - n.oldPos.y) * 0.965;
            const vz = (n.pos.z - n.oldPos.z) * 0.94;
            n.oldPos.copy(n.pos);
            n.pos.x += vx;
            n.pos.y += vy - 0.015;
            n.pos.z += vz;
        }

        // Distance constraints
        for (let iter = 0; iter < 8; iter++) {
            nodes[0].pos.copy(anchorPos);
            for (let i = 0; i < numNodes - 1; i++) {
                const a = nodes[i];
                const b = nodes[i + 1];
                const dx = b.pos.x - a.pos.x;
                const dy = b.pos.y - a.pos.y;
                const dz = b.pos.z - a.pos.z;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.0001;
                const diff = (segLen - dist) / dist;
                if (i === 0) {
                    b.pos.x += dx * diff;
                    b.pos.y += dy * diff;
                    b.pos.z += dz * diff;
                } else if (isDragging && i + 1 === numNodes - 1) {
                    a.pos.x -= dx * diff;
                    a.pos.y -= dy * diff;
                    a.pos.z -= dz * diff;
                } else {
                    a.pos.x -= dx * diff * 0.5;
                    a.pos.y -= dy * diff * 0.5;
                    a.pos.z -= dz * diff * 0.5;
                    b.pos.x += dx * diff * 0.5;
                    b.pos.y += dy * diff * 0.5;
                    b.pos.z += dz * diff * 0.5;
                }
            }
        }

        const tip = nodes[numNodes - 1].pos;
        const prev = nodes[numNodes - 2].pos;
        const ropeDx = tip.x - prev.x;
        const ropeDy = tip.y - prev.y;
        const targetSwingZ = Math.atan2(ropeDx, -ropeDy) * 0.85;
        const targetRotX = (tip.z - prev.z) * 0.45;

        // Low-pass lerp smoothing eliminates any micro-jitter
        smoothSwingZ += (targetSwingZ - smoothSwingZ) * 0.25;
        smoothRotX += (targetRotX - smoothRotX) * 0.25;

        spinVel = (spinVel - spinY * 0.018) * 0.93;
        spinY += spinVel;

        cardGroup.position.copy(tip);
        cardGroup.rotation.z = smoothSwingZ;
        cardGroup.rotation.y = spinY + ropeDx * 0.4;
        cardGroup.rotation.x = smoothRotX;

        // Smooth 3D Strap Ribbon with gradual twist into the clasp collar
        const endRotY = cardGroup.rotation.y;
        const collarAttachOffset = new THREE.Vector3(0, 0.09, 0).applyEuler(cardGroup.rotation);
        const endPt = tip.clone().add(collarAttachOffset);

        for (let i = 0; i < numNodes - 1; i++) curvePts[i] = nodes[i].pos;
        curvePts[numNodes - 1] = endPt;
        const curve = new THREE.CatmullRomCurve3(curvePts);
        const posAttr = strapGeo.attributes.position;

        for (let i = 0; i <= strapSegs; i++) {
            const t = i / strapSegs;
            const pt = curve.getPoint(t);
            const tan = curve.getTangent(t).normalize();
            const baseSide = new THREE.Vector3(-tan.y, tan.x, 0).normalize();
            const twistWeight = t * t * (3 - 2 * t); // smoothstep from top (0) to collar (1)
            baseSide.applyAxisAngle(tan, endRotY * twistWeight).multiplyScalar(strapHalfW);
            posAttr.setXYZ(i * 2, pt.x - baseSide.x, pt.y - baseSide.y, pt.z - baseSide.z);
            posAttr.setXYZ(i * 2 + 1, pt.x + baseSide.x, pt.y + baseSide.y, pt.z + baseSide.z);
        }
        posAttr.needsUpdate = true;
        strapGeo.computeVertexNormals();

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        const w = stage.clientWidth || 420;
        const h = stage.clientHeight || 580;
        updateCameraFraming(w, h);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLanyard3D);
} else {
    initLanyard3D();
}
