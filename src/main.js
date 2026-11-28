import "./style.css";            // css import
import * as THREE from "three";  // load Three.js from node_modules 
import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

//Bloom
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

console.log("Three.js version:", THREE.REVISION);

//scene
const scene = new THREE.Scene();

//camera
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 2, 17); //from top
camera.lookAt(0, 0, 0); // camera focus center

//render: put 3d scene on the canva

const renderer = new THREE.WebGLRenderer({
  antialias: true
});
renderer.setSize(innerWidth, innerHeight); //Full 
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); //affect performance
document.body.appendChild(renderer.domElement);

//fog

scene.fog = new THREE.FogExp2(0x04060c, 0.025);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.9, 0.6, 0.3);
composer.addPass(bloom);
composer.addPass(new OutputPass());






//Light

//environment light

scene.add(new THREE.AmbientLight(0xffffff, 0.4));

//PointLight

const light = new THREE.PointLight(0xffffff, 30, 30); //color,strength, distance
light.position.set(3, 3, 3); // right top

scene.add(light);


//Object = Geometry + Material

// const geometry = new THREE.ConeGeometry(1,2,32); //width,Heigh,deep (x,y,z)
// const material = new THREE.MeshStandardMaterial({ color: 0x46d27a }); 
// const cube = new THREE.Mesh(geometry,material);

// scene.add(cube);


//test picture
// renderer.render(scene, camera);

//light dots
//texture - gradient
function makeDotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);

  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.3, "rgba(255,255,255,0.8)");
  grd.addColorStop(1, "rgba(255,255,255,0)");

  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);

  return new THREE.CanvasTexture(c); //make canvas become Three.js sticker

}

const dotTex = makeDotTexture();

const COUNT = 7000; //how many light dots
const positions = new Float32Array(COUNT * 3); //every dots have x,y,z
const colors = new Float32Array(COUNT * 3); //every dots have r,g,b 0-1
const tmpColor = new THREE.Color();




// for (let i = 0; i < COUNT; i++){
//   positions[i * 3] = (Math.random() - 0.5)* 6; // x=3 to -3
//   positions[i * 3 + 1] = (Math.random() - 0.5) * 6; // y
//   positions[i * 3 + 2] = (Math.random() - 0.5)* 6; // z
// }

const TREE_H = 10; //tree heigh
const TREE_R = 3.6; //tree radius
const BASE_Y = -5; //y coordinate - make tree is center



for (let i = 0; i < COUNT; i++) {

  const t = 1 - Math.sqrt(Math.random()); //0-bottom 1-top
  const y = BASE_Y + t * TREE_H; // tree's heigh
  const r = TREE_R * (1 - t); // cone


  let rr;
  if (Math.random() < 0.15) {
    rr = r * Math.random();                 // 15% inside
  } else {
    rr = r * (0.85 + 0.25 * Math.random()); // 85% outside
  }

  //dots color
  const p = Math.random();
  if (p < 0.06)
    tmpColor.setRGB(1, 0.8, 0.3); //6% Goldon
  else if (p < 0.09)
    tmpColor.setRGB(1, 0.25, 0.3); //3% Red
  else if (p < 0.12)
    tmpColor.setRGB(1, 1, 1); //3% white
  else tmpColor.setHSL(0.33 + Math.random() * 0.05, 0.8, 0.3 + Math.random() * 0.3); //different green

  colors.set([tmpColor.r, tmpColor.g, tmpColor.b], i * 3)




  const angle = Math.random() * Math.PI * 2; //random turn around

  positions[i * 3] = Math.cos(angle) * rr;
  positions[i * 3 + 1] = y;
  positions[i * 3 + 2] = Math.sin(angle) * rr;
};

const treeGeo = new THREE.BufferGeometry(); //empty shape
treeGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3)); // every 3 numbers is a dot
treeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

// glowing effect
const treeMat = new THREE.PointsMaterial({
  size: 0.13,
  map: dotTex,
  vertexColors: true,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  //Overlapping colors add up — the denser it gets, the brighter it becomes, creating a glowing effect.

});


//Light Band
const SP = 700;
const spiralPos = new Float32Array(SP * 3); // x,y,z

for (let i = 0; i < SP; i++) {
  const s = i / SP; //Increase uniformly to 1
  const r = TREE_R * (1 - s) + 0.45; //bigger than tree

  // Math.PI = 180°，360° is Math.PI * 2
  //Angle increases with height(s). 6 = Number of turns 
  const a = s * Math.PI * 2 * 6;
  spiralPos.set([Math.cos(a) * r, BASE_Y + s * TREE_H, Math.sin(a) * r], i * 3);
}

const spiralGeo = new THREE.BufferGeometry();
spiralGeo.setAttribute("position", new THREE.BufferAttribute(spiralPos, 3));

const spiral = new THREE.Points(spiralGeo, new THREE.PointsMaterial({
  size: 0.09,
  map: dotTex,
  color: 0xcff4ff,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,

}));


//star

function starGeometry(outer, inner, depth, points = 5, round = 0.3) {
  const n = points * 2

  //count point
  const v = [];

  for (let i = 0; i < n; i++) { // 5 points = 10 vertices (outer, inner, outer, inner...)
    const r = i % 2 === 0 ? outer : inner;  // Even points on the outer ring, odd points on the inner ring
    const a = (i / n) * Math.PI * 2 + Math.PI / 2;
    v.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }

  const shape = new THREE.Shape();

  for (let i = 0; i < n; i++) {
    const cur = v[i];
    const prev = v[(i - 1 + n) % n];
    const next = v[(i + 1) % n];
    const A = cur.clone().lerp(prev, round);
    const B = cur.clone().lerp(next, round);


    if (i === 0) shape.moveTo(A.x, A.y);
    else shape.lineTo(A.x, A.y);
    shape.quadraticCurveTo(cur.x, cur.y, B.x, B.y);
  }


  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.03,
    bevelSegments: 6,
  });
  g.center();
  return g;
}

const topStar = new THREE.Mesh(
  starGeometry(0.6, 0.25, 0.15, 5, 0.35),
  new THREE.MeshStandardMaterial({
    color: 0xffd34d,
    emissive: 0xffbb22,
    emissiveIntensity: 1.5
  })
);

topStar.position.y = BASE_Y + TREE_H + 0.35;

//star glowing material

const glowMat = (c, intensity = 0.3) => new THREE.MeshStandardMaterial({
  color: c,
  emissive: c,
  emissiveIntensity: intensity,
  metalness: 0.4,
  roughness: 0.3,
});


//make shocks Shape → Extrude  → add white flur


function makeStocking() {
  const s = new THREE.Shape();
  s.moveTo(-0.15, 0.35);                             //left top
  s.lineTo(-0.15, -0.12);                            // go to bottom
  s.quadraticCurveTo(-0.15, -0.35, 0.08, -0.35);     // turn right
  s.lineTo(0.22, -0.35);                             // bottom
  s.quadraticCurveTo(0.38, -0.35, 0.38, -0.22);      // toe part go up
  s.quadraticCurveTo(0.38, -0.08, 0.2, -0.08);       // go left
  s.quadraticCurveTo(0.15, -0.08, 0.15, 0.0);        // 
  s.lineTo(0.15, 0.35);                              //

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.12,
    bevelEnabled: true,      // round
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  geo.translate(0, 0, -0.06);

  const sock = new THREE.Mesh(geo, glowMat(0xb98cff, 0.9));


  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.22), glowMat(0xffffff, 0.5));
  cuff.position.y = 0.33;
  sock.add(cuff);
  return sock;
}

//Decoration Factory, take one creat one

const ORNAMENT_TYPES = [
  makeStocking,
  () => new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), glowMat(0xff8fb3, 0.9)), //rose pink ball
  () => new THREE.Mesh(starGeometry(0.42, 0.18, 0.12), glowMat(0x9fe8ff, 0.7)), //Blue star
  () => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), glowMat(0x46d27a, 0.7)); //Gift Box
    const ribbonMat = glowMat(0xffffff);
    const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.57, 0.57), ribbonMat); //Ribbon on the box
    const ribbonB = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.57, 0.12), ribbonMat); //Ribbon on the box
    box.add(ribbonA, ribbonB); //move together

    const bowGeo = new THREE.TorusGeometry(0.09, 0.03, 8, 16);
    const bowL = new THREE.Mesh(bowGeo, ribbonMat);
    const bowR = new THREE.Mesh(bowGeo, ribbonMat);

    bowL.position.set(-0.08, 0.33, 0);
    bowR.position.set(0.08, 0.33, 0);
    bowL.rotation.z = Math.PI / 4;
    bowR.rotation.z = -Math.PI / 4;
    box.add(bowL, bowR);

    return box;
  },
];

//Decoration container
const slots = ORNAMENT_TYPES.map((make, i) => ({
  make,
  home: new THREE.Vector3(8.5, 3 - i * 2, 0), // y=3, gap:2
}));

const ornaments = []; //Put every desoration here

//responsive position
function layoutTray() {
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const halfW = halfH * camera.aspect;
  const n = slots.length;

  const roomOnRight = halfW > TREE_R + 5;   // check the space on the right side of tree
  slots.forEach((s, i) => {
    if (roomOnRight) {
      s.home.set(halfW - 1.5, 3 - i * 2, 0);                    //wide screen: right
    } else {
      s.home.set((i - (n - 1) / 2) * 1.6, -halfH + 1.2, 0);     // Small screen : center
    }
  });
}


function spawn(slot) {
  const m = slot.make(); //creat new one from factory
  m.position.copy(slot.home);
  m.scale.setScalar(0.01); //small-big pop-up
  m.userData = {
    slot,
    state: "tray", //tray-held-return-placed
    target: null,
    seed: Math.random() * 10
  }; //flow
  scene.add(m);
  ornaments.push(m);
}

layoutTray();
slots.forEach(spawn); // default one



//Cursor
const cursor = new THREE.Vector3(); //cursor's position
const cursorTarget = new THREE.Vector3(); //point the real position
const raycaster = new THREE.Raycaster(); //Raycaster - find the z from cursor

const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); //z=0 face to camera

//nx, ny : 0~1 
function setCursorFromNormalized(nx, ny) {
  const ndc = new THREE.Vector2(nx * 2 - 1, -(ny * 2 - 1)); //switch to -1 ~ 1(NDC=Normalized Device Coordinates)
  raycaster.setFromCamera(ndc, camera);
  // save the position of points which are on the ZPlane in the cursorTarget
  raycaster.ray.intersectPlane(zPlane, cursorTarget);

}

//custom cursor 
const cursorSprite = new THREE.Sprite(new THREE.SpriteMaterial({
  map: dotTex,
  color: 0xffffff,
  transparent: true,
  depthWrite: false,
  depthTest: false,
  blending: THREE.AdditiveBlending,
}));

cursorSprite.scale.setScalar(0.9);
scene.add(cursorSprite);

//Check if the item is put on the tree

function treeHitPoint(p) {
  if (p.y < BASE_Y || p.y > BASE_Y + TREE_H) // too high or too low?
    return null;
  const r = TREE_R * (1 - (p.y - BASE_Y) / TREE_H); // Check the width of tree

  if (Math.abs(p.x) > r + 0.7) //offset 0.7
    return null;
  const x = THREE.MathUtils.clamp(p.x, -r * 0.95, r * 0.95); // limit x in the tree's range
  const z = Math.sqrt(Math.max(r * r - x * x, 0)) + 0.15; // a² + b² = c² , 0.15 - on the surface
  return new THREE.Vector3(x, p.y, z);
}

//Grab or press
let grabbed = null;
let pressed = false;
let rotVel = 0;               // User Rotation speed
const AUTO_ROTATE = 0.15;     // Automatic Rotation speed
const tmpPos = new THREE.Vector3();

//Hand Tracker

let pinching = false; //check if the user is pinching
let lastHandSeen = 0;
let prevPalm = null; //check the palm position
const palmVel = { x: 0, y: 0 }; //palm speed

function grabStart() {
  let best = null, bestD = 1.4; //only grab the closest one
  for (const m of ornaments) {
    const s = m.userData.state;
    if (s !== "tray" && s !== "returning" && s !== "placed") continue;   // new placed
    m.getWorldPosition(tmpPos);                       // new world position
    if (s === "placed" && tmpPos.z < 0) continue;     // can't grab when it's behind the tree
    const d = Math.hypot(tmpPos.x - cursor.x, tmpPos.y - cursor.y);
    if (d < bestD) { best = m; bestD = d; }
  }
  if (best) {
    if (best.userData.state === "placed") scene.attach(best);   // take off from tree
    grabbed = best;
    grabbed.userData.state = "held";
  }
}

function grabEnd() {
  if (!grabbed) return;
  const m = grabbed;
  grabbed = null;
  const hit = treeHitPoint(m.position);
  if (hit) {
    m.userData.state = "placed";
    treeGroup.attach(m); //keep the place on the tree 
    m.userData.target = treeGroup.worldToLocal(hit);
    const trayHasOne = ornaments.some(
      (o) => o.userData.slot === m.userData.slot && o.userData.state === "tray"
    );
    if (!trayHasOne) spawn(m.userData.slot)
  } else {
    m.userData.state = "returning";
  }
}

addEventListener("pointerdown", () => {
  pressed = true;
  grabStart();
});

addEventListener("pointerup", () => {
  pressed = false;
  grabEnd();
});
addEventListener("pointermove", (e) => {
  //hand first
  if (performance.now() - lastHandSeen < 500)
    return;
  setCursorFromNormalized(e.clientX / innerWidth, e.clientY / innerHeight);
  if (pressed && !grabbed) rotVel = e.movementX * 0.05; //hold withoet the item then shake the tree
});




//Ring in the bottom

const rings = new THREE.Group();
[4.2, 5.0, 5.8].forEach((radius, i) => { //3 rings
  const pts = [];
  for (let k = 0; k <= 128; k++) { //128 points = circle
    const a = (k / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  rings.add(new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({
      color: 0xcfefff,
      transparent: true,
      opacity: 0.55 - i * 0.12
    })

  ));

});

rings.position.y = BASE_Y - 0.2;

//Background: Snowing

const SNOW = 1500;
const snowPos = new Float32Array(SNOW * 3);
const snowSpeed = new Float32Array(SNOW);

for (let i = 0; i < SNOW; i++) {
  snowPos.set([
    (Math.random() - 0.5) * 40, //x left and right
    Math.random() * 22 - 10, //y= -10 to 12
    Math.random() * 23 - 15,
  ], i * 3);
  snowSpeed[i] = 0.4 + Math.random();
}

const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));


const tree = new THREE.Points(treeGeo, treeMat);
const treeGroup = new THREE.Group();


treeGroup.add(tree);
treeGroup.add(spiral);
treeGroup.add(topStar);
scene.add(treeGroup);
scene.add(rings);
scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({
  size: 0.07,
  map: dotTex,
  color: 0xffffff,
  transparent: true,
  opacity: 0.8,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
})));










//Hand Tracker

const statusEl = document.getElementById("status");
const video = document.getElementById("video");
const preview = document.getElementById("preview");
const pctx = preview.getContext("2d");

let landmarker = null; //Before loading the model, landmarker is null
let lastVideoTime = -1; //Check if the last video time


//async use before await = wait for the promise to finish, then continue
//try/catch = if error, catch it and do something
async function initHands() {
  try {

    // 1. lOADING WASM engine
    const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");

    // 2. Load the hand model: fetch it ourselves, then hand the bytes to MediaPipe
    const res = await fetch("/models/hand_landmarker.task");
    const modelBytes = new Uint8Array(await res.arrayBuffer());

    landmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetBuffer: modelBytes,   // ← modelAssetPath
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numHands: 1,
    });

    // 3. start the camera (Ask permission)
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: {
        width: 640,
        height: 480
      }
    });

    await video.play();
    statusEl.textContent = "Hand tracking on";
    // if fail use mouse
  } catch (err) {
    console.error(err);
    landmarker = null;
    statusEl.textContent = "Camera unavailable ·  Mouse Mode";
  }
}

// Run detection once per new video frame

function updateHands(now) { // 
  //don't update if the video is not ready or the time is not changed
  if (!landmarker || video.readyState < 2 || video.currentTime === lastVideoTime)
    return;
  lastVideoTime = video.currentTime;
  const result = landmarker.detectForVideo(video, now); //real tracking
  handleHands(result, now); //reading Handmarker result
  drawPreview(result); //draw the preview

}

//handtracker
//report position, result.landmarks[0] = 21 points /every points has xy same as setCursorFromNormalized
//0 = wrist, 4 = thumb tip, 8 = index tip, 12 = middle tip, 16 = ring tip, 20 = pinky tip 


const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); //distance between two points

function handleHands(result, now) {
  // No hand → if it disappears while pinching for 300ms, drop the ornament
  if (!result.landmarks.length) {
    if (pinching && now - lastHandSeen > 300) {
      pinching = false;
      grabEnd();
    }
    prevPalm = null;
    return;  // ← stop here, nothing else to do without a hand
  }

  //Hand found
  lastHandSeen = now;

  const lm = result.landmarks[0];
  const wrist = lm[0], thumb = lm[4], index = lm[8], palm = lm[9];
  const handSize = dist(wrist, palm); //hand size = distance between wrist and palm

  //pinching = distance between thumb and index < 0.4  ÷  hand size 
  //0.35, 0.55 = offset, prevent the pinching state from switching too frequently
  const pinchRatio = dist(thumb, index) / handSize;
  if (!pinching && pinchRatio < 0.35) {
    pinching = true;
    if (!grabbed) grabStart();
  } else if (pinching && pinchRatio > 0.55) {
    pinching = false;
    grabEnd();

  }

  // Cursor position = thumb tip + index tip ÷ 2; 1 - x = mirror, 
  // scale up 1.4 times ,so hand can reach the edge of the screen
  const amp = (v) => THREE.MathUtils.clamp((v - 0.5) * 1.4 + 0.5, 0, 1);
  setCursorFromNormalized(amp(1 - (thumb.x + index.x) / 2),
    amp((thumb.y + index.y) / 2));

  updatePalm(lm, wrist, palm, now);
}



//turn the tree by spread fingers and wave

function updatePalm(lm, wrist, palm, now) {
  //are four fingers spread? tips are farther than second joint = strength
  const extended = [[8, 6], [12, 10], [16, 14], [20, 18]].filter(([tip, pip]) =>
    dist(lm[tip], wrist) > dist(lm[pip], wrist) * 1.1).length;
  const openPalm = extended >= 4 && !pinching;

  //palm speed = moving dist / time (moving how many screen units every second)
  const p = { x: 1 - palm.x, y: palm.y, t: now };
  if (prevPalm) {
    const sec = Math.max((now - prevPalm.t) / 1000, 0.001);
    palmVel.x = THREE.MathUtils.lerp(palmVel.x, (p.x - prevPalm.x) / sec, 0.5);
    palmVel.y = THREE.MathUtils.lerp(palmVel.y, (p.y - prevPalm.y) / sec, 0.5); //y speed for explosion
  }
  prevPalm = p;

  //if the palm is open and moving fast enough, shake the tree
  if (openPalm && !grabbed && Math.abs(palmVel.x) > 0.6) {
    rotVel = THREE.MathUtils.lerp(rotVel, palmVel.x * 6, 0.1);
  }
}

//left bottom corner: show the hand preview

function drawPreview(result) {
  pctx.save();
  pctx.scale(-1, 1); //mirror
  pctx.drawImage(video, -preview.width, 0, preview.width, preview.height);
  pctx.restore();
  const W = preview.width, H = preview.height;
  const toX = (pt) => (1 - pt.x) * W;   // 0~1 換成 canvas 座標（同時鏡像）
  const toY = (pt) => pt.y * H;

  for (const hand of result.landmarks) {
    // 2. draw the stroke
    pctx.strokeStyle = pinching ? "#ffc533" : "#7fffd4";   // 捏合時變金色
    pctx.lineWidth = 2;
    pctx.beginPath();

    //const start = connection.start; const end = connection.end;
    for (const { start, end } of HandLandmarker.HAND_CONNECTIONS) {
      pctx.moveTo(toX(hand[start]), toY(hand[start]));   // 筆移到起點
      pctx.lineTo(toX(hand[end]), toY(hand[end]));       // 畫線到終點
    }
    pctx.stroke();   // line

    // 3. joint points
    pctx.fillStyle = "#ffffff";
    for (const pt of hand) {
      pctx.beginPath();
      pctx.arc(toX(pt), toY(pt), 2.5, 0, Math.PI * 2);
      pctx.fill();
    }

    // pinching bigger
    pctx.fillStyle = pinching ? "#ffc533" : "#ff8fb3";
    for (const i of [4, 8]) {
      pctx.beginPath();
      pctx.arc(toX(hand[i]), toY(hand[i]), 5, 0, Math.PI * 2);
      pctx.fill();
    }
  }
}



//------------animation ------------------
const timer = new THREE.Timer(); //timer

function animate(timestamp) {
  requestAnimationFrame(animate); // loop
  timer.update(timestamp);
  const dt = timer.getDelta();
  const t = timer.getElapsed(); //From start to end (time)


  // Math.PI = 180°，360° is Math.PI * 2
  // cube.rotation.x += dt * 0.5 //x  rotated per sec
  // cube.rotation.y += dt * 1 //y rotated  per sec


  rotVel *= 0.96; //slowly stop

  treeGroup.rotation.y += (AUTO_ROTATE + rotVel) * dt;
  spiral.rotation.y += dt * 0.6;
  topStar.rotation.y += dt * 1.2;
  rings.rotation.y -= dt * 0.1;


  //snow

  for (let i = 0; i < SNOW; i++) {
    snowPos[i * 3 + 1] -= snowSpeed[i] * dt; //drop
    snowPos[i * 3] += Math.sin(t + i) * 0.002; //swing

    if (snowPos[i * 3 + 1] < -10) snowPos[i * 3 + 1] = 12;
  }

  snowGeo.attributes.position.needsUpdate = true;

  // Hand tracking (only CALL it here — the functions live outside)
  updateHands(performance.now());


  //Cursor : every grid close 35% and smooth
  cursor.lerp(cursorTarget, 0.35); // lerp like ease out
  cursorSprite.position.copy(cursor);
  cursorSprite.material.color.set(pressed ? 0xffc533 : 0xffffff); //pressed - Golden
  cursorSprite.scale.setScalar(pressed ? 0.6 : 0.9); //pressed - smaller

  //Decoration
  for (const m of [...ornaments]) { // copy the list, prevent the loop deleting it
    const u = m.userData;
    m.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);

    if (u.state === "tray") {
      m.position.set(u.slot.home.x, u.slot.home.y + Math.sin(t * 2 + u.seed) * 0.12, 0); // Floating up and down
      m.rotation.y += dt;
    } else if (u.state === "held") {
      m.position.lerp(cursor, 0.5); // Follow the Cursor
      m.rotation.y += dt * 2;
    } else if (u.state === "returning") {
      m.position.lerp(u.slot.home, 0.12); //Fly back home

      //If there is the new one when it return and delete itself
      if (m.position.distanceTo(u.slot.home) < 0.05) {
        const dup = ornaments.some((o) => o !== m && o.userData.slot === u.slot && o.userData.state === "tray");

        if (dup) {
          scene.remove(m);
          ornaments.splice(ornaments.indexOf(m), 1);
        }
        else u.state = "tray";
      }
    } else if (u.state === "placed") {
      m.position.lerp(u.target, 0.15);
    }
  }


  composer.render();
}



//responsive

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; //updated the window's ratio
  camera.updateProjectionMatrix(); //MUST add after chage the camera setting
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight); //cava change size too
  layoutTray();
});


//------------ Start (always last) ------------------
initHands();
animate();