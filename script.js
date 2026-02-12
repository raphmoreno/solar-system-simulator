// Three.js Scene Setup
let scene, camera, renderer, controls;
let bodies = [];
let stars = [];
let raycaster, mouse;
let hoveredBody = null;
let isPaused = false;
let selectedBodyForMoon = null;

const container = document.getElementById('solarSystem');

// System state
const system = {
    createdDate: localStorage.getItem('systemCreatedDate') || Date.now()
};

// Store creation date
if (!localStorage.getItem('systemCreatedDate')) {
    localStorage.setItem('systemCreatedDate', system.createdDate);
}

// Body type configurations
const BODY_TYPES = {
    rocky: {
        baseSize: 8,
        colors: ['#8b4513', '#a0522d', '#d2691e'],
        emissive: 0.1
    },
    superearth: {
        baseSize: 12,
        colors: ['#4169e1', '#1e90ff', '#00bfff'],
        emissive: 0.2
    },
    ice: {
        baseSize: 18,
        colors: ['#87ceeb', '#b0e0e6', '#afeeee'],
        emissive: 0.3
    },
    gas: {
        baseSize: 24,
        colors: ['#ffa500', '#ff8c00', '#ff6347', '#daa520'],
        emissive: 0.4
    },
    star: {
        baseSize: 35,
        colors: ['#ffff00', '#ffaa44', '#ff6600', '#ff0000'],
        emissive: 1.0
    }
};

// Initialize Three.js
function init() {
    // Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.0008);

    // Camera
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        10000
    );
    camera.position.set(0, 300, 500);
    camera.lookAt(0, 0, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 50;
    controls.maxDistance = 3000;
    controls.maxPolarAngle = Math.PI;

    // Raycaster for mouse interaction
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Lights
    const ambientLight = new THREE.AmbientLight(0x222244, 0.3);
    scene.add(ambientLight);

    // Create starfield
    createStarfield();

    // Create initial star (the player)
    createInitialStar();

    // Window resize
    window.addEventListener('resize', onWindowResize);

    // Mouse events
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onMouseClick);

    // Load saved bodies
    loadBodies();
    updateStats();
}

// Create starfield
function createStarfield() {
    const starsGeometry = new THREE.BufferGeometry();
    const starCount = 3000;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    const colorPalette = [
        new THREE.Color(0xffffff),
        new THREE.Color(0x00f0ff),
        new THREE.Color(0xff00ff),
        new THREE.Color(0x8800ff),
        new THREE.Color(0x00ff88)
    ];

    for (let i = 0; i < starCount * 3; i += 3) {
        const radius = 2000 + Math.random() * 3000;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);

        positions[i] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i + 2] = radius * Math.cos(phi);

        const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i] = color.r;
        colors[i + 1] = color.g;
        colors[i + 2] = color.b;
    }

    starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starsMaterial = new THREE.PointsMaterial({
        size: 3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
    });

    const starsPoints = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(starsPoints);
}

// Create initial star
function createInitialStar() {
    const starData = {
        type: 'star',
        name: 'Rapha',
        scale: 1,
        color: 'auto',
        isCenter: true,
        id: 'center-star'
    };

    const star = new CelestialBody(starData);
    bodies.push(star);
    stars.push(star);
}

// Celestial Body class
class CelestialBody {
    constructor(data) {
        this.type = data.type || 'rocky';
        this.name = data.name;
        this.scale = data.scale || 1;
        this.color = data.color === 'auto' ? null : data.color;
        this.orbitType = data.orbitType || 'elliptical';
        this.orbitDistance = data.orbitDistance || 'medium';
        this.id = data.id || Date.now() + Math.random();
        this.isCenter = data.isCenter || false;
        this.moons = [];

        // Get type configuration
        this.config = BODY_TYPES[this.type];
        this.radius = this.config.baseSize * this.scale;

        // Mass for gravity (affects other bodies)
        this.mass = this.radius * this.radius * (this.type === 'star' ? 100 : 1);

        // Create 3D mesh
        this.createMesh();

        // Setup orbit (if not center)
        if (!this.isCenter) {
            this.setupOrbit();
            this.angle = Math.random() * Math.PI * 2;
            this.speed = 0.0003 + Math.random() * 0.0005;
            this.orbitRotationY = Math.random() * Math.PI * 2;
            this.orbitRotationZ = (Math.random() - 0.5) * Math.PI * 0.5;
        } else {
            this.angle = 0;
            this.speed = 0;
        }
    }

    createMesh() {
        const geometry = new THREE.SphereGeometry(this.radius, 64, 64);

        // Determine color
        let bodyColor;
        if (this.color) {
            bodyColor = new THREE.Color(this.color);
        } else {
            const colors = this.config.colors;
            bodyColor = new THREE.Color(colors[Math.floor(Math.random() * colors.length)]);
        }

        // Material based on type
        let material;
        if (this.type === 'star') {
            material = new THREE.MeshBasicMaterial({
                color: bodyColor,
                emissive: bodyColor,
                emissiveIntensity: 1
            });
        } else {
            material = new THREE.MeshStandardMaterial({
                color: bodyColor,
                emissive: bodyColor,
                emissiveIntensity: this.config.emissive,
                metalness: 0.3,
                roughness: 0.7
            });
        }

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.mesh.userData.body = this;

        // Add glow for stars and gas giants
        if (this.type === 'star' || this.type === 'gas') {
            const glowIntensity = this.type === 'star' ? 0.4 : 0.2;
            for (let i = 1; i <= 2; i++) {
                const glowGeometry = new THREE.SphereGeometry(this.radius * (1 + i * 0.15), 32, 32);
                const glowMaterial = new THREE.MeshBasicMaterial({
                    color: bodyColor,
                    transparent: true,
                    opacity: glowIntensity / i,
                    side: THREE.BackSide
                });
                const glow = new THREE.Mesh(glowGeometry, glowMaterial);
                this.mesh.add(glow);
            }
        }

        // Add light for stars
        if (this.type === 'star') {
            this.light = new THREE.PointLight(bodyColor.getHex(), 2, 2000);
            this.light.castShadow = true;
            this.light.shadow.mapSize.width = 1024;
            this.light.shadow.mapSize.height = 1024;
            this.mesh.add(this.light);

            // Pulsation
            this.mesh.userData.animate = () => {
                const scale = 1 + Math.sin(Date.now() * 0.001) * 0.05;
                this.mesh.scale.set(scale, scale, scale);
            };
        }

        // Create orbit line (if not center)
        if (!this.isCenter) {
            this.createOrbitLine(bodyColor);
        }

        scene.add(this.mesh);

        // Position at center if it's the center body
        if (this.isCenter) {
            this.mesh.position.set(0, 0, 0);
        }
    }

    setupOrbit() {
        const distances = {
            close: 100 + Math.random() * 100,
            medium: 200 + Math.random() * 200,
            far: 400 + Math.random() * 250
        };

        const baseDistance = distances[this.orbitDistance] || distances.medium;

        const orbitTypes = {
            circular: { a: baseDistance, b: baseDistance },
            elliptical: { a: baseDistance, b: baseDistance * 0.75 },
            eccentric: { a: baseDistance, b: baseDistance * 0.5 }
        };

        const orbit = orbitTypes[this.orbitType] || orbitTypes.elliptical;
        this.semiMajorAxis = orbit.a;
        this.semiMinorAxis = orbit.b;
    }

    createOrbitLine(color) {
        const points = [];
        const segments = 128;

        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const x = this.semiMajorAxis * Math.cos(angle);
            const z = this.semiMinorAxis * Math.sin(angle);
            points.push(new THREE.Vector3(x, 0, z));
        }

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineDashedMaterial({
            color: color,
            transparent: true,
            opacity: 0.6,
            dashSize: 10,
            gapSize: 5,
            linewidth: 1
        });

        this.orbitLine = new THREE.Line(geometry, material);
        this.orbitLine.computeLineDistances();
        this.orbitLine.rotation.y = this.orbitRotationY;
        this.orbitLine.rotation.z = this.orbitRotationZ;
        scene.add(this.orbitLine);
    }

    update(deltaTime) {
        if (!isPaused && !this.isCenter) {
            this.angle += this.speed * deltaTime * 0.06;

            // Calculate position on elliptical orbit
            const x = this.semiMajorAxis * Math.cos(this.angle);
            const y = 0;
            const z = this.semiMinorAxis * Math.sin(this.angle);

            // Apply orbit rotations
            const pos = new THREE.Vector3(x, y, z);
            pos.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.orbitRotationY);
            pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), this.orbitRotationZ);

            this.mesh.position.copy(pos);
        }

        // Rotate body on its axis
        this.mesh.rotation.y += 0.01;

        // Animate if has custom animation
        if (this.mesh.userData.animate) {
            this.mesh.userData.animate();
        }

        // Update moons
        this.moons.forEach(moon => moon.updateMoon(this.mesh.position, deltaTime));
    }

    addMoon(moonData) {
        const moon = new Moon(moonData, this);
        this.moons.push(moon);
        return moon;
    }

    dispose() {
        scene.remove(this.mesh);
        if (this.orbitLine) scene.remove(this.orbitLine);
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
        if (this.orbitLine) {
            this.orbitLine.geometry.dispose();
            this.orbitLine.material.dispose();
        }
        this.moons.forEach(moon => moon.dispose());
    }
}

// Moon class
class Moon {
    constructor(data, parentBody) {
        this.name = data.name;
        this.scale = data.scale || 0.3;
        this.color = data.color === 'auto' ? null : data.color;
        this.id = data.id || Date.now() + Math.random();
        this.parent = parentBody;

        // Moon size relative to parent
        this.radius = parentBody.radius * this.scale;
        this.orbitRadius = parentBody.radius * (2 + Math.random());
        this.angle = Math.random() * Math.PI * 2;
        this.speed = 0.001 + Math.random() * 0.002;
        this.orbitRotationY = Math.random() * Math.PI * 2;
        this.orbitRotationZ = (Math.random() - 0.5) * Math.PI * 0.3;

        this.createMesh();
    }

    createMesh() {
        const geometry = new THREE.SphereGeometry(this.radius, 32, 32);

        let moonColor;
        if (this.color) {
            moonColor = new THREE.Color(this.color);
        } else {
            moonColor = new THREE.Color(0x999999);
        }

        const material = new THREE.MeshStandardMaterial({
            color: moonColor,
            emissive: moonColor,
            emissiveIntensity: 0.1,
            metalness: 0.1,
            roughness: 0.9
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.mesh.userData.moon = this;

        scene.add(this.mesh);
    }

    updateMoon(parentPosition, deltaTime) {
        if (!isPaused) {
            this.angle += this.speed * deltaTime * 0.06;
        }

        // Calculate moon position relative to parent
        const x = this.orbitRadius * Math.cos(this.angle);
        const y = 0;
        const z = this.orbitRadius * Math.sin(this.angle);

        const pos = new THREE.Vector3(x, y, z);
        pos.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.orbitRotationY);
        pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), this.orbitRotationZ);

        // Position relative to parent
        this.mesh.position.copy(parentPosition).add(pos);

        // Rotate moon
        this.mesh.rotation.y += 0.02;
    }

    dispose() {
        scene.remove(this.mesh);
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}

// Animation loop
let lastTime = Date.now();
function animate() {
    requestAnimationFrame(animate);

    const currentTime = Date.now();
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    // Update controls
    controls.update();

    // Update all bodies
    bodies.forEach(body => body.update(deltaTime));

    // Render
    renderer.render(scene, camera);
}

// Mouse interaction
function onMouseMove(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const allMeshes = bodies.map(b => b.mesh);
    bodies.forEach(body => {
        body.moons.forEach(moon => allMeshes.push(moon.mesh));
    });

    const intersects = raycaster.intersectObjects(allMeshes);

    const hoverInfo = document.getElementById('hoverInfo');

    if (intersects.length > 0) {
        const obj = intersects[0].object;
        const body = obj.userData.body || obj.userData.moon;

        if (body !== hoveredBody) {
            hoveredBody = body;
            renderer.domElement.style.cursor = 'pointer';

            hoverInfo.classList.add('active');

            if (obj.userData.body) {
                const b = obj.userData.body;
                hoverInfo.innerHTML = `
                    <h3>${b.name}</h3>
                    <p>Type: ${b.type}</p>
                    <p>Moons: ${b.moons.length}</p>
                `;
            } else if (obj.userData.moon) {
                const m = obj.userData.moon;
                hoverInfo.innerHTML = `
                    <h3>${m.name}</h3>
                    <p>Moon of ${m.parent.name}</p>
                `;
            }
        }
        hoverInfo.style.left = event.clientX + 15 + 'px';
        hoverInfo.style.top = event.clientY + 15 + 'px';
    } else {
        hoveredBody = null;
        renderer.domElement.style.cursor = 'default';
        hoverInfo.classList.remove('active');
    }
}

function onMouseClick(event) {
    if (hoveredBody && hoveredBody.type) {
        showBodyDetails(hoveredBody);
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Modal functionality
const bodyModal = document.getElementById('bodyModal');
const moonModal = document.getElementById('moonModal');
const detailModal = document.getElementById('detailModal');
const addBodyBtn = document.getElementById('addBodyBtn');
const closeButtons = document.querySelectorAll('.close');

addBodyBtn.addEventListener('click', () => {
    bodyModal.classList.add('active');
});

closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        bodyModal.classList.remove('active');
        moonModal.classList.remove('active');
        detailModal.classList.remove('active');
    });
});

document.querySelector('.moon-close').addEventListener('click', () => {
    moonModal.classList.remove('active');
});

window.addEventListener('click', (e) => {
    if (e.target === bodyModal) bodyModal.classList.remove('active');
    if (e.target === moonModal) moonModal.classList.remove('active');
    if (e.target === detailModal) detailModal.classList.remove('active');
});

// Scale slider updates
document.getElementById('bodyScale').addEventListener('input', (e) => {
    document.getElementById('scaleValue').textContent = e.target.value;
});

document.getElementById('moonScale').addEventListener('input', (e) => {
    document.getElementById('moonScaleValue').textContent = e.target.value;
});

// Color picker for body
const bodyColorOptions = document.querySelectorAll('#bodyModal .color-option');
const bodyColorInput = document.getElementById('bodyColor');

bodyColorOptions.forEach(option => {
    option.addEventListener('click', () => {
        bodyColorOptions.forEach(o => o.classList.remove('selected'));
        option.classList.add('selected');
        bodyColorInput.value = option.dataset.color;
    });
});

// Color picker for moon
const moonColorOptions = document.querySelectorAll('#moonModal .color-option');
const moonColorInput = document.getElementById('moonColor');

moonColorOptions.forEach(option => {
    option.addEventListener('click', () => {
        moonColorOptions.forEach(o => o.classList.remove('selected'));
        option.classList.add('selected');
        moonColorInput.value = option.dataset.color;
    });
});

// Body form submission
const bodyForm = document.getElementById('bodyForm');
bodyForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const bodyData = {
        type: document.getElementById('bodyType').value,
        name: document.getElementById('bodyName').value,
        scale: parseFloat(document.getElementById('bodyScale').value),
        orbitType: document.getElementById('orbitType').value,
        orbitDistance: document.getElementById('orbitDistance').value,
        color: document.getElementById('bodyColor').value
    };

    const newBody = new CelestialBody(bodyData);
    bodies.push(newBody);

    // If it's a star, add to stars array
    if (newBody.type === 'star') {
        stars.push(newBody);
    }

    saveBodies();
    updateStats();

    bodyForm.reset();
    document.getElementById('scaleValue').textContent = '1.0';
    bodyModal.classList.remove('active');

    // Reset color picker
    bodyColorOptions.forEach(o => o.classList.remove('selected'));
    bodyColorOptions[0].classList.add('selected');
    bodyColorInput.value = 'auto';
});

// Moon form submission
const moonForm = document.getElementById('moonForm');
moonForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!selectedBodyForMoon) return;

    const moonData = {
        name: document.getElementById('moonName').value,
        scale: parseFloat(document.getElementById('moonScale').value),
        color: document.getElementById('moonColor').value
    };

    selectedBodyForMoon.addMoon(moonData);
    saveBodies();
    updateStats();

    moonForm.reset();
    document.getElementById('moonScaleValue').textContent = '0.3';
    moonModal.classList.remove('active');

    // Reset color picker
    moonColorOptions.forEach(o => o.classList.remove('selected'));
    moonColorOptions[0].classList.add('selected');
    moonColorInput.value = 'auto';

    // Refresh detail view
    showBodyDetails(selectedBodyForMoon);
});

// Show body details
function showBodyDetails(body) {
    const detailContent = document.getElementById('detailContent');

    const moonsHtml = body.moons.length > 0
        ? `<p><strong>Moons:</strong> ${body.moons.map(m => m.name).join(', ')}</p>`
        : '<p><strong>Moons:</strong> None</p>';

    detailContent.innerHTML = `
        <h2>${body.name}</h2>
        <p><strong>Type:</strong> ${body.type}</p>
        <p><strong>Scale:</strong> ${body.scale.toFixed(1)}x</p>
        ${!body.isCenter ? `<p><strong>Orbit:</strong> ${body.orbitType}</p>` : ''}
        ${moonsHtml}
        ${body.type !== 'star' ? `
            <button class="neon-button" onclick="openMoonModal('${body.id}')">
                <span>+ ADD MOON</span>
            </button>
        ` : ''}
        ${!body.isCenter ? `
            <button class="neon-button delete-btn" onclick="deleteBody('${body.id}')">
                <span>DELETE BODY</span>
            </button>
        ` : ''}
    `;

    detailModal.classList.add('active');
}

// Open moon modal
function openMoonModal(bodyId) {
    selectedBodyForMoon = bodies.find(b => b.id === bodyId);
    if (selectedBodyForMoon) {
        detailModal.classList.remove('active');
        moonModal.classList.add('active');
    }
}

// Delete body
function deleteBody(bodyId) {
    const body = bodies.find(b => b.id === bodyId);
    if (body) {
        body.dispose();
        bodies = bodies.filter(b => b.id !== bodyId);
        stars = stars.filter(s => s.id !== bodyId);
        saveBodies();
        updateStats();
    }
    detailModal.classList.remove('active');
}

// Save/Load bodies
function saveBodies() {
    const bodiesData = bodies.filter(b => !b.isCenter).map(b => ({
        type: b.type,
        name: b.name,
        scale: b.scale,
        orbitType: b.orbitType,
        orbitDistance: b.orbitDistance,
        color: b.color || 'auto',
        id: b.id,
        moons: b.moons.map(m => ({
            name: m.name,
            scale: m.scale,
            color: m.color || 'auto',
            id: m.id
        }))
    }));
    localStorage.setItem('bodies', JSON.stringify(bodiesData));
}

function loadBodies() {
    const saved = localStorage.getItem('bodies');
    if (saved) {
        const bodiesData = JSON.parse(saved);
        bodiesData.forEach(data => {
            const body = new CelestialBody(data);
            bodies.push(body);

            if (body.type === 'star') {
                stars.push(body);
            }

            // Add moons
            if (data.moons) {
                data.moons.forEach(moonData => {
                    body.addMoon(moonData);
                });
            }
        });
        updateStats();
    }
}

// Control buttons
function togglePause() {
    isPaused = !isPaused;
    const pauseText = document.getElementById('pauseText');
    pauseText.textContent = isPaused ? '▶ PLAY' : '⏸ PAUSE';
}

document.getElementById('togglePauseBtn').addEventListener('click', togglePause);

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
    }
});

document.getElementById('resetViewBtn').addEventListener('click', () => {
    camera.position.set(0, 300, 500);
    camera.lookAt(0, 0, 0);
    controls.target.set(0, 0, 0);
    controls.update();
});

// Stats
function updateStats() {
    const totalMoons = bodies.reduce((sum, body) => sum + body.moons.length, 0);
    const totalBodies = bodies.length + totalMoons;
    document.getElementById('bodyCount').textContent = `${totalBodies} ${totalBodies === 1 ? 'Body' : 'Bodies'}`;

    const daysSinceCreation = Math.floor((Date.now() - system.createdDate) / (1000 * 60 * 60 * 24));
    document.getElementById('systemAge').textContent = `System Age: ${daysSinceCreation}d`;
}

// Initialize and start
init();
animate();
updateStats();

// Update stats every minute
setInterval(updateStats, 60000);
