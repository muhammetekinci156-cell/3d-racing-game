import * as THREE from 'three';

const canvas = document.querySelector('#game');
const startScreen = document.querySelector('#start-screen');
const finishScreen = document.querySelector('#finish');
const startButton = document.querySelector('#start-button');
const restartButton = document.querySelector('#restart-button');
const hud = document.querySelector('#hud');
const countdownEl = document.querySelector('#countdown');
const speedEl = document.querySelector('#speed');
const gearEl = document.querySelector('#gear');
const timerEl = document.querySelector('#timer');
const lapEl = document.querySelector('#lap');
const deltaEl = document.querySelector('#delta');
const finishTimeEl = document.querySelector('#finish-time');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91adc2);
scene.fog = new THREE.FogExp2(0x91adc2, 0.0018);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 2200);

const hemi = new THREE.HemisphereLight(0xbfdcff, 0x26331f, 1.7);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d2, 3.2);
sun.position.set(-180, 280, -120);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -180;
sun.shadow.camera.right = 180;
sun.shadow.camera.top = 180;
sun.shadow.camera.bottom = -180;
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(2200, 2200),
  new THREE.MeshStandardMaterial({ color: 0x4b6637, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.02;
ground.receiveShadow = true;
scene.add(ground);

function createTrack() {
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x272a2c, roughness: 0.88 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xe4e3dc, roughness: 0.7 });

  const road = new THREE.Mesh(new THREE.BoxGeometry(18, 0.12, 1700), roadMat);
  road.position.z = -700;
  road.receiveShadow = true;
  scene.add(road);

  for (let z = 60; z > -1450; z -= 18) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 9), new THREE.MeshBasicMaterial({ color: 0xdce5df }));
    stripe.position.set(0, 0.09, z);
    scene.add(stripe);

    const edgeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 18), curbMat);
    edgeL.position.set(-8.7, 0.08, z);
    scene.add(edgeL);
    const edgeR = edgeL.clone();
    edgeR.position.x = 8.7;
    scene.add(edgeR);
  }

  for (let i = 0; i < 220; i++) {
    const z = 80 - i * 7.2;
    if (i % 4 === 0) {
      const side = i % 8 === 0 ? -1 : 1;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(.35, .55, 3.2, 7),
        new THREE.MeshStandardMaterial({ color: 0x59412d, roughness: 1 })
      );
      trunk.position.y = 1.6;
      const crown = new THREE.Mesh(
        new THREE.ConeGeometry(2.2 + (i % 3) * .3, 6, 8),
        new THREE.MeshStandardMaterial({ color: i % 2 ? 0x314e2c : 0x3e6040, roughness: 1 })
      );
      crown.position.y = 5;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(side * (16 + (i % 5) * 4), 0, z);
      scene.add(tree);
    }
  }

  for (let i = 0; i < 10; i++) {
    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(90 + i * 8, 120 + i * 7, 7),
      new THREE.MeshStandardMaterial({ color: 0x66705e, roughness: 1 })
    );
    mountain.position.set(-420 + i * 95, 45, -1300 - (i % 3) * 120);
    scene.add(mountain);
  }

  const gate = new THREE.Group();
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x17191c, metalness: .45, roughness: .38 });
  for (const x of [-9.5, 9.5]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.7, 9, .7), gateMat);
    post.position.set(x, 4.5, 28);
    gate.add(post);
  }
  const banner = new THREE.Mesh(new THREE.BoxGeometry(20, 2.2, .5), new THREE.MeshStandardMaterial({ color: 0xd4ff34, roughness: .45 }));
  banner.position.set(0, 8.2, 28);
  gate.add(banner);
  scene.add(gate);
}

function createCar(color = 0xd8ff37) {
  const car = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: .55, roughness: .22, clearcoat: 1, clearcoatRoughness: .12 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x111418, roughness: .35, metalness: .35 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x162735, metalness: .2, roughness: .08, transmission: .15 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.7, .75, 7), paint);
  body.position.y = .75;
  body.castShadow = true;
  car.add(body);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(3.45, .55, 2), paint);
  nose.position.set(0, 1.05, -3.7);
  nose.rotation.x = -.12;
  nose.castShadow = true;
  car.add(nose);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.05, 1.15, 3.25), glass);
  cabin.position.set(0, 1.58, .15);
  cabin.castShadow = true;
  car.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.7, .15, 2.15), paint);
  roof.position.set(0, 2.18, .35);
  car.add(roof);

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(4, .12, .8), dark);
  splitter.position.set(0, .38, -4.25);
  car.add(splitter);

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(3.7, .12, .55), dark);
  spoiler.position.set(0, 1.35, 3.45);
  car.add(spoiler);

  for (const x of [-1.85, 1.85]) {
    for (const z of [-2.35, 2.35]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(.72, .72, .48, 20),
        new THREE.MeshStandardMaterial({ color: 0x080808, roughness: .72 })
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, .68, z);
      wheel.castShadow = true;
      car.add(wheel);
    }
  }

  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xdff9ff });
  for (const x of [-1.25, 1.25]) {
    const light = new THREE.Mesh(new THREE.BoxGeometry(.75, .12, .08), headlightMat);
    light.position.set(x, .95, -4.72);
    car.add(light);
  }
  return car;
}

createTrack();
const player = createCar();
scene.add(player);

const traffic = [
  { mesh: createCar(0xd83c32), z: -155, lane: -5.2, speed: 72 },
  { mesh: createCar(0x4e83d4), z: -330, lane: 5.2, speed: 62 },
  { mesh: createCar(0xf0eee7), z: -510, lane: 0, speed: 68 },
  { mesh: createCar(0xe6a11f), z: -760, lane: -5.2, speed: 58 },
  { mesh: createCar(0x7e3da8), z: -950, lane: 5.2, speed: 64 }
];
traffic.forEach((item) => {
  item.mesh.position.set(item.lane, 0, item.z);
  scene.add(item.mesh);
});

const keys = {};
let speed = 0;
let lateral = 0;
let distance = 0;
let lap = 1;
let raceStarted = false;
let raceFinished = false;
let raceStartTime = 0;
let countdown = false;

window.addEventListener('keydown', (event) => {
  keys[event.code] = true;
  if (event.code === 'KeyR') resetPlayer();
});
window.addEventListener('keyup', (event) => { keys[event.code] = false; });

function resetPlayer() {
  speed = 0;
  lateral = 0;
  player.position.set(0, 0, 18);
  player.rotation.set(0, 0, 0);
}

function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = Math.floor(ms % 1000);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

async function beginRace() {
  startScreen.classList.add('hidden');
  countdown = true;
  hud.classList.add('visible');
  const stages = ['3', '2', '1', 'GO'];
  for (const stage of stages) {
    countdownEl.textContent = stage;
    await new Promise((resolve) => setTimeout(resolve, stage === 'GO' ? 650 : 800));
  }
  countdownEl.textContent = '';
  countdown = false;
  raceStarted = true;
  raceStartTime = performance.now();
  resetPlayer();
}

startButton.addEventListener('click', beginRace);
restartButton.addEventListener('click', () => location.reload());

function updatePlayer(dt) {
  if (!raceStarted || countdown) return;

  const throttle = keys.KeyW || keys.ArrowUp;
  const brake = keys.KeyS || keys.ArrowDown;
  const left = keys.KeyA || keys.ArrowLeft;
  const right = keys.KeyD || keys.ArrowRight;

  if (throttle) speed += 38 * dt;
  else speed -= 8 * dt;
  if (brake) speed -= 58 * dt;
  speed = THREE.MathUtils.clamp(speed, 0, 82);

  const steerStrength = (0.24 + speed / 180) * dt * (speed > 1 ? 1 : 0);
  if (left) lateral -= steerStrength * 14;
  if (right) lateral += steerStrength * 14;
  lateral *= 1 - 2.3 * dt;
  lateral = THREE.MathUtils.clamp(lateral, -8.1, 8.1);

  distance += speed * dt;
  player.position.set(lateral, 0, 18);
  player.rotation.z = THREE.MathUtils.lerp(player.rotation.z, (lateral - player.position.x) * .012 - (left ? .07 : right ? -.07 : 0), .12);
  player.rotation.y = THREE.MathUtils.lerp(player.rotation.y, (right ? -.025 : left ? .025 : 0), .12);

  let worldShift = distance;
  for (const item of traffic) {
    item.mesh.position.z += (item.speed * dt);
    if (item.mesh.position.z > 120) item.mesh.position.z = -1200 - Math.random() * 300;
  }

  const lapDistance = 1500;
  const nextLap = Math.floor(worldShift / lapDistance) + 1;
  if (nextLap > lap && nextLap <= 3) {
    lap = nextLap;
    lapEl.textContent = `TUR ${lap}/3`;
  } else if (lap === 3 && worldShift >= lapDistance * 3) {
    finishRace();
  }

  for (const item of traffic) {
    const dx = Math.abs(item.mesh.position.x - lateral);
    const dz = Math.abs(item.mesh.position.z - 18);
    if (dx < 3.2 && dz < 6) {
      speed *= .82;
      item.mesh.position.z -= 6;
    }
  }

  const kmh = Math.round(speed * 3.8);
  speedEl.textContent = String(kmh).padStart(3, '0');
  const gear = kmh < 8 ? 'N' : Math.min(6, Math.ceil(kmh / 42));
  gearEl.textContent = gear;

  const elapsed = performance.now() - raceStartTime;
  timerEl.textContent = formatTime(elapsed);
  deltaEl.textContent = `${speed > 60 ? '-' : '+'}${(Math.abs(speed - 68) / 10).toFixed(3)}`;
}

function finishRace() {
  raceStarted = false;
  raceFinished = true;
  const elapsed = performance.now() - raceStartTime;
  finishTimeEl.textContent = formatTime(elapsed);
  finishScreen.classList.remove('hidden');
}

function updateCamera(dt) {
  const target = new THREE.Vector3(lateral * .35, 4.2, 24);
  camera.position.lerp(target, 1 - Math.pow(.001, dt));
  camera.lookAt(lateral * .18, 1, 1);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  const dt = Math.min(clock.getDelta(), .05);
  updatePlayer(dt);
  updateCamera(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

resetPlayer();
animate();
