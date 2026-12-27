import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

document.querySelectorAll('.stage').forEach(stage => {
  try { build(stage); } catch (error) { console.warn('3D unavailable, showing photo', error); }
});

function build(stage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#16050a');
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0.5, 9.5);
  camera.lookAt(0, 0.25, 0);

  // Studio softboxes: these create the reflections on glass and metal
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#12070a');
  const softbox = (color, power, w, h, x, y, z) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  };
  softbox('#fff1e0', 5, 1, 8, -5, 1, 3);
  softbox('#ffd9b0', 3, 0.6, 8, 5, 1, 2);
  softbox('#ffffff', 2, 6, 2, 0, 6, 1);
  softbox('#8a1530', 4, 8, 6, 0, 0, -6);
  softbox('#ffe6cc', 1.6, 3, 5, -3, 2, 6);
  softbox('#c0405a', 1.2, 4, 4, 3, -1, 6);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.02).texture;

  const bottle = new THREE.Group();
  scene.add(bottle);
  const add = (geometry, material, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, y, z);
    bottle.add(mesh);
    return mesh;
  };

  const glass = new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0.03, ior: 1.5, thickness: 0.5,
    attenuationColor: new THREE.Color('#a3142f'), attenuationDistance: 0.7, clearcoat: 1 });
  const liquid = new THREE.MeshPhysicalMaterial({ color: '#8c0d28', emissive: '#2a0208', roughness: 0.12, metalness: 0.25, clearcoat: 1 });
  const gold = new THREE.MeshStandardMaterial({ color: '#c9a06a', metalness: 1, roughness: 0.22 });
  add(new RoundedBoxGeometry(2, 2.4, 0.9, 8, 0.14), glass, -0.3);
  add(new RoundedBoxGeometry(1.68, 1.85, 0.6, 6, 0.12), liquid, -0.27);
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.36, 64), gold, 1.07);
  const profile = [[0, 0], [0.34, 0], [0.42, 0.1], [0.68, 0.24], [0.71, 0.27], [0.71, 0.58], [0.67, 0.62], [0, 0.62]];
  // Each segment is built separately so the edges of the cap stay crisp
  profile.slice(1).forEach((point, i) => add(new THREE.LatheGeometry(
    [new THREE.Vector2(...profile[i]), new THREE.Vector2(...point)], 72), gold, 1.25));

  // Label drawn on a transparent canvas
  const art = document.createElement('canvas');
  art.width = 1024; art.height = 512;
  const texture = new THREE.CanvasTexture(art);
  texture.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    const c = art.getContext('2d');
    c.clearRect(0, 0, 1024, 512);
    c.fillStyle = '#dcb67c';
    c.textAlign = 'center';
    c.font = '80px serif';
    c.fillText('✦', 512, 160);
    c.font = "150px 'Cormorant Garamond', Georgia, serif";
    c.letterSpacing = '28px';
    c.fillText('VELORA', 526, 340);
    texture.needsUpdate = true;
  };
  draw();
  add(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: texture, transparent: true }), -0.15, 0.456);

  const floor = add(new THREE.CircleGeometry(1.7, 64), new THREE.MeshStandardMaterial({ color: '#12060a', metalness: 0.8, roughness: 0.3 }), -1.52);
  floor.rotation.x = -Math.PI / 2;

  stage.append(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', 'Rotatable 3D VELORA perfume bottle');

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let turn = 0, lastX = null, visible = true;
  renderer.domElement.addEventListener('pointerdown', e => { lastX = e.clientX; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener('pointermove', e => {
    if (lastX === null) return;
    turn += (e.clientX - lastX) * 0.01;
    lastX = e.clientX;
  });
  ['pointerup', 'pointercancel'].forEach(name => renderer.domElement.addEventListener(name, () => { lastX = null; }));

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.zoom = Math.min(1, camera.aspect * 1.2);
    camera.updateProjectionMatrix();
  }).observe(stage);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(stage);
  document.fonts.load("150px 'Cormorant Garamond'").then(draw);

  renderer.setAnimationLoop(time => {
    if (!visible) return;
    bottle.rotation.y = turn + (still ? -0.25 : Math.sin(time * 0.0005) * 0.45);
    renderer.render(scene, camera);
    stage.classList.add('ready');
  });
}
