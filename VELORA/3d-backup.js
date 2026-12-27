
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('product-3d');

if (!container) {
    throw new Error('3D display not found');
}

// SCENE
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    35,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);
camera.position.set(0, 0, 7);

// RENDERER
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

// REFLECTION ENVIRONMENT
const pmrem = new THREE.PMREMGenerator(renderer);
const environment = new RoomEnvironment();
scene.environment = pmrem.fromScene(environment).texture;
environment.dispose();
pmrem.dispose();

// LIGHTS
scene.add(new THREE.AmbientLight(0xffe5d5, 0.7));

const redLight = new THREE.PointLight(0x9b1835, 35);
redLight.position.set(-3, 2, 3);
scene.add(redLight);

const goldLight = new THREE.PointLight(0xffd49a, 45);
goldLight.position.set(3, 3, 2);
scene.add(goldLight);

// BOTTLE
const bottle = new THREE.Group();
scene.add(bottle);

// BURGUNDY GLASS BODY
const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x570719,
    metalness: 0.15,
    roughness: 0.12,
    transmission: 0.18,
    thickness: 1.2,
    ior: 1.45,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.8
});

const body = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 96, 96),
    glassMaterial
);

body.scale.set(1, 0.94, 0.72);
body.position.y = -0.35;
bottle.add(body);

// GLASS BASE DETAIL
const baseMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x31030d,
    metalness: 0.3,
    roughness: 0.16,
    clearcoat: 1
});

const base = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    baseMaterial
);
base.scale.set(1.05, 0.12, 0.76);
base.position.y = -1.35;
bottle.add(base);

// GOLD MATERIAL
const gold = new THREE.MeshStandardMaterial({
    color: 0xc7a064,
    metalness: 0.9,
    roughness: 0.2,
    envMapIntensity: 2
});

// GOLD NECK
const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.34, 0.35, 64),
    gold
);
neck.position.y = 0.78;
bottle.add(neck);

// DECORATIVE GOLD RINGS
function addRing(radius, tube, y) {
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, tube, 16, 96),
        gold
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    bottle.add(ring);
}

addRing(0.32, 0.035, 0.92);
addRing(0.34, 0.025, 0.65);

// ORNATE CROWN STOPPER
const crown = new THREE.Group();
crown.position.y = 1.25;
bottle.add(crown);

// Crown central body
const crownBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.48, 0.48, 64),
    gold
);
crownBody.position.y = 0.25;
crown.add(crownBody);

// Crown top dome
const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 64, 32),
    gold
);
dome.scale.set(1, 0.55, 1);
dome.position.y = 0.52;
crown.add(dome);

// Decorative crown arches
for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;

    const ornament = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.035, 12, 32),
        gold
    );

    ornament.position.set(
        Math.cos(angle) * 0.43,
        0.48,
        Math.sin(angle) * 0.43
    );

    ornament.scale.set(1, 1.4, 0.7);
    crown.add(ornament);
}

// GOLD CROWN FINIAL
const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 32, 32),
    gold
);
finial.position.y = 0.85;
crown.add(finial);

// FRONT LABEL
const canvas = document.createElement('canvas');
canvas.width = 512;
canvas.height = 512;

const ctx = canvas.getContext('2d');

ctx.fillStyle = '#16070b';
ctx.fillRect(0, 0, 512, 512);

// Gold double border
ctx.strokeStyle = '#c9a56d';
ctx.lineWidth = 5;
ctx.strokeRect(18, 18, 476, 476);

ctx.lineWidth = 1.5;
ctx.strokeRect(29, 29, 454, 454);

// Emblem
ctx.textAlign = 'center';
ctx.fillStyle = '#d9b77e';
ctx.font = 'italic 105px Georgia';
ctx.fillText('V', 256, 165);

// Brand
ctx.font = '58px Georgia';
ctx.fillText('VELORA', 256, 275);

// Decorative divider
ctx.beginPath();
ctx.moveTo(100, 315);
ctx.lineTo(412, 315);
ctx.stroke();

// Product type
ctx.font = '22px Georgia';
ctx.fillText('EAU DE PARFUM', 256, 365);

const texture = new THREE.CanvasTexture(canvas);
texture.colorSpace = THREE.SRGBColorSpace;

const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.85),
    new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true
    })
);

label.position.set(0, -0.35, 0.91);
bottle.add(label);

// INITIAL ANGLE
bottle.rotation.y = -0.15;

// DRAG ROTATION
let dragging = false;
let previousX = 0;
let previousY = 0;

container.addEventListener('pointerdown', event => {
    dragging = true;
    previousX = event.clientX;
    previousY = event.clientY;
    container.setPointerCapture(event.pointerId);
});

container.addEventListener('pointermove', event => {
    if (!dragging) return;

    bottle.rotation.y += (event.clientX - previousX) * 0.008;
    bottle.rotation.x += (event.clientY - previousY) * 0.005;

    bottle.rotation.x = THREE.MathUtils.clamp(
        bottle.rotation.x,
        -0.4,
        0.4
    );

    previousX = event.clientX;
    previousY = event.clientY;
});

function stopDragging() {
    dragging = false;
}

container.addEventListener('pointerup', stopDragging);
container.addEventListener('pointercancel', stopDragging);

// RESPONSIVE
window.addEventListener('resize', () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
});

// ANIMATION
function animate() {
    requestAnimationFrame(animate);

    if (!dragging) {
        bottle.rotation.y += 0.0015;
    }

    renderer.render(scene, camera);
}

animate();
