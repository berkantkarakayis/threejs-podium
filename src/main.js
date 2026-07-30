import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import "./style.css";

const canvas = document.querySelector(".webgl");
const boot = document.querySelector(".boot");
const root = document.documentElement;
const body = document.body;
const carouselControls = document.querySelector(".carousel-controls");
const carouselButtons = document.querySelectorAll("[data-carousel-direction]");
const carouselCurrentLabel = document.querySelector("[data-carousel-current]");
const variantButtons = document.querySelectorAll("[data-variant]");
const introTitle = document.querySelector("[data-intro-title]");
const introLineOne = document.querySelector("[data-intro-line-one]");
const introLineTwo = document.querySelector("[data-intro-line-two]");
const editionLabel = document.querySelector("[data-edition-label]");
const carouselAction = document.querySelector("[data-carousel-action]");
const focusTitle = document.querySelector("[data-focus-title]");
const burstLineOne = document.querySelector("[data-burst-line-one]");
const burstLineTwo = document.querySelector("[data-burst-line-two]");
const finaleTitle = document.querySelector("[data-finale-title]");
const footerNote = document.querySelector("[data-footer-note]");
const spiderPicker = document.querySelector(".spider-picker");
const spiderOptions = document.querySelector(".spider-options");
const spiderLoader = document.querySelector(".spider-loader");
const spiderLoadingLabel = document.querySelector("[data-spider-loading-label]");
const spiderLoadingProgress = document.querySelector("[data-spider-loading-progress]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 14);

const world = new THREE.Group();
scene.add(world);

const CAN_HEIGHT = 3.62;
const INTRO_LABEL_YAW = THREE.MathUtils.degToRad(10);
const INGREDIENTS_PANEL = {
  x: 70,
  y: 132,
  width: 164,
  height: 250,
};
const INGREDIENTS_U =
  (INGREDIENTS_PANEL.x + INGREDIENTS_PANEL.width * 0.5) / 1024;
const INGREDIENTS_LOCAL_Y =
  (0.5 -
    (INGREDIENTS_PANEL.y + INGREDIENTS_PANEL.height * 0.5) / 512) *
  3.18;

const ambient = new THREE.HemisphereLight(0x566057, 0x010202, 0.42);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0x87958c, 0.75);
keyLight.position.set(-5, 6, 7);
scene.add(keyLight);

const spotTarget = new THREE.Object3D();
scene.add(spotTarget);

const heroSpot = new THREE.SpotLight(
  0xfff1d2,
  255,
  24,
  THREE.MathUtils.degToRad(13),
  0.62,
  1.35,
);
heroSpot.position.set(0, 9, 3.4);
heroSpot.target = spotTarget;
heroSpot.castShadow = true;
heroSpot.shadow.mapSize.set(2048, 2048);
heroSpot.shadow.camera.near = 1;
heroSpot.shadow.camera.far = 24;
heroSpot.shadow.bias = -0.00015;
scene.add(heroSpot);

const rimLight = new THREE.PointLight(0x9bb4ff, 19, 17, 2);
rimLight.position.set(5.5, 0.5, 3);
scene.add(rimLight);

const redLight = new THREE.PointLight(0xff304b, 13, 14, 2);
redLight.position.set(-5, -0.5, 2.5);
scene.add(redLight);

const cityLights = [
  { color: 0x55bfff, intensity: 34, position: [-4.8, 3.2, 5.2] },
  { color: 0xffb45a, intensity: 29, position: [4.5, 2.1, 4.6] },
  { color: 0xff416c, intensity: 25, position: [-3.4, -2.3, 3.8] },
  { color: 0x8f7dff, intensity: 23, position: [3.1, -1.8, 4.2] },
  { color: 0xe7f4ff, intensity: 18, position: [0, 5.5, 1.5] },
].map(({ color, intensity, position }) => {
  const light = new THREE.PointLight(color, 0, 13, 1.65);
  light.position.set(...position);
  light.userData.cityIntensity = intensity;
  scene.add(light);
  return light;
});

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({
    color: 0x050706,
    roughness: 0.92,
    metalness: 0.04,
  }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -2.16;
floor.receiveShadow = true;
scene.add(floor);

const assetPath = (path) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

const palette = [
  {
    name: "COCA-COLA",
    label: "Coca-Cola",
    calories: "140",
    ingredients:
      "CARBONATED WATER · SUGAR · CARAMEL COLOR · NATURAL FLAVORS · CAFFEINE",
    texture: "assets/brands/coca-cola.jpg",
  },
  {
    name: "7UP",
    label: "7UP",
    calories: "140",
    ingredients:
      "CARBONATED WATER · SUGAR · CITRIC ACID · LEMON AND LIME FLAVORS",
    texture: "assets/brands/7up.jpg",
  },
  {
    name: "DR-PEPPER",
    label: "Dr Pepper",
    calories: "150",
    ingredients:
      "CARBONATED WATER · SUGAR · CARAMEL COLOR · NATURAL FLAVORS · CAFFEINE",
    texture: "assets/brands/dr-pepper.jpg",
  },
  {
    name: "SPRITE",
    label: "Sprite",
    calories: "140",
    ingredients:
      "CARBONATED WATER · SUGAR · CITRIC ACID · NATURAL LEMON-LIME FLAVORS",
    texture: "assets/brands/sprite.jpg",
  },
  {
    name: "FANTA",
    label: "Fanta",
    calories: "160",
    ingredients:
      "CARBONATED WATER · SUGAR · ORANGE JUICE · CITRIC ACID · NATURAL FLAVORS",
    texture: "assets/brands/fanta.jpg",
  },
  {
    name: "PEPSI",
    label: "Pepsi",
    calories: "150",
    ingredients:
      "CARBONATED WATER · SUGAR · CARAMEL COLOR · NATURAL FLAVORS · CAFFEINE",
    texture: "assets/brands/pepsi.jpg",
  },
  {
    name: "MTN-DEW",
    label: "MTN Dew",
    calories: "170",
    ingredients:
      "CARBONATED WATER · SUGAR · CITRUS FLAVOR · NATURAL FLAVORS · CAFFEINE",
    texture: "assets/brands/mtn-dew.jpg",
  },
];

const variants = {
  can: {
    edition: "Podium variation 01 / 03",
    accent: "#b9ff2f",
    intro: ["Seven cans.", "Zero restraint."],
    introAria: "Seven cans. Zero restraint.",
    focus: "Main<br /><em>character</em><br />energy.",
    burst: ["Built to", "break boring."],
    finale: "Seven ways<br />to wake up.",
    action: "Drag to switch",
    footer: "“Soda Can” by Jeremy · CC-BY 3.0 · via Poly Pizza",
  },
  cars: {
    edition: "Podium variation 02 / 03 · CC0 Cars Bundle",
    accent: "#ff7a21",
    intro: ["Seven cars.", "No speed limit."],
    introAria: "Seven cars. No speed limit.",
    focus: "Low poly.<br /><em>High octane</em><br />energy.",
    burst: ["Built to", "own the road."],
    finale: "Seven rides.<br />One podium.",
    action: "Drag to change car",
    footer: "Cars Bundle by Quaternius · Public Domain CC0 · via Poly Pizza",
  },
  spidermans: {
    edition: "Podium variation 03 / 03 · Ten Spider-Verse models",
    accent: "#e62b3f",
    intro: ["Ten heroes.", "One Spider-Verse."],
    introAria: "Ten heroes. One Spider-Verse.",
    focus: "Every suit.<br /><em>Every universe.</em><br />One stage.",
    burst: ["Masks on.", "Limits off."],
    finale: "Ten legends.<br />Infinite worlds.",
    action: "Drag to change hero",
    footer: "Creator-supplied Spider-Man GLB collection · displayed with Three.js",
  },
};

const carModels = [
  { label: "Classic Car", file: "assets/cars/Car-unqqkULtRU.glb" },
  { label: "City Car", file: "assets/cars/Car.glb" },
  { label: "Police Car", file: "assets/cars/Police Car.glb" },
  { label: "SUV", file: "assets/cars/SUV.glb" },
  { label: "Sports Car 01", file: "assets/cars/Sports Car-1mkmFkAz5v.glb" },
  { label: "Sports Car 02", file: "assets/cars/Sports Car.glb" },
  { label: "Taxi", file: "assets/cars/Taxi.glb" },
];

const spiderModels = [
  { label: "No Way Home", file: "assets/spidermans/spiderman_-_no_way_home.glb" },
  { label: "Miles Morales", file: "assets/spidermans/spiderman_-_miles_morales.glb" },
  { label: "Classic Spider-Man", file: "assets/spidermans/spiderman.glb" },
  {
    label: "Spider-Man 2099",
    file: "assets/spidermans/spiderman_2099_spiderman_across_the_spider_verse.glb",
    materialTheme: "spider-2099",
  },
  { label: "Spider-Man Variant", file: "assets/spidermans/spiderman (1).glb" },
];

let carouselOrigin = 3;
let carouselMin = carouselOrigin - (palette.length - 1);
let carouselMax = carouselOrigin;

const textureLoader = new THREE.TextureLoader();

function wrapTextureText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(" ");
  let line = "";
  const lines = [];

  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
      return;
    }
    line = testLine;
  });
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((textLine, index) => {
    ctx.fillText(textLine, x, y + index * lineHeight);
  });
}

function drawIngredientsPanel(ctx, flavor) {
  const { x, y, width, height } = INGREDIENTS_PANEL;
  const inset = 10;

  ctx.save();
  ctx.fillStyle = "rgba(4, 6, 5, 0.84)";
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = "900 17px Arial Narrow, Arial, sans-serif";
  ctx.fillText("NUTRITION FACTS", x + inset, y + 9);

  ctx.fillRect(x + inset, y + 32, width - inset * 2, 3);
  ctx.font = "700 8px Arial, sans-serif";
  ctx.fillText("SERVING SIZE 1 CAN", x + inset, y + 41);
  ctx.fillText("AMOUNT PER SERVING", x + inset, y + 56);

  ctx.font = "900 11px Arial, sans-serif";
  ctx.fillText("CALORIES", x + inset, y + 70);
  ctx.textAlign = "right";
  ctx.font = "900 25px Arial Narrow, Arial, sans-serif";
  ctx.fillText(flavor.calories, x + width - inset, y + 62);
  ctx.textAlign = "left";

  ctx.fillRect(x + inset, y + 94, width - inset * 2, 3);
  ctx.font = "700 8px Arial, sans-serif";
  [
    ["TOTAL FAT", "0G"],
    ["SODIUM", "45MG"],
    ["TOTAL CARBOHYDRATE", "39G"],
    ["TOTAL SUGARS", "39G"],
  ].forEach(([label, value], index) => {
    const rowY = y + 103 + index * 13;
    ctx.fillText(label, x + inset, rowY);
    ctx.textAlign = "right";
    ctx.fillText(value, x + width - inset, rowY);
    ctx.textAlign = "left";
    ctx.fillRect(x + inset, rowY + 10, width - inset * 2, 1);
  });

  ctx.font = "900 10px Arial, sans-serif";
  ctx.fillText("INGREDIENTS", x + inset, y + 160);
  ctx.font = "700 8px Arial, sans-serif";
  wrapTextureText(
    ctx,
    flavor.ingredients,
    x + inset,
    y + 175,
    width - inset * 2,
    11,
    5,
  );

  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.font = "700 6px Arial, sans-serif";
  ctx.fillText(
    "DEMONSTRATION LABEL · NOT FOR RETAIL",
    x + inset,
    y + height - 16,
  );
  ctx.restore();
}

function loadSleeveTexture(flavor) {
  const label = document.createElement("canvas");
  label.width = 1024;
  label.height = 512;
  const ctx = label.getContext("2d");
  ctx.fillStyle = "#090b0a";
  ctx.fillRect(0, 0, label.width, label.height);

  const texture = new THREE.CanvasTexture(label);
  textureLoader.load(assetPath(flavor.texture), (sourceTexture) => {
    ctx.drawImage(sourceTexture.image, 0, 0, label.width, label.height);
    drawIngredientsPanel(ctx, flavor);
    texture.needsUpdate = true;
    sourceTexture.dispose();
  });
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function buildCan(source, flavor, index) {
  const can = new THREE.Group();
  can.name = `can-${flavor.name.toLowerCase()}`;

  const model = clone(source);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = CAN_HEIGHT / size.y;
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

  const metal = new THREE.MeshPhysicalMaterial({
    color: 0xaeb4b0,
    metalness: 0.62,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
  });
  model.traverse((child) => {
    if (!child.isMesh) return;
    child.material = metal;
    child.castShadow = true;
    child.receiveShadow = true;
  });
  can.add(model);

  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(1.112, 1.112, 3.18, 64, 1, true),
    new THREE.MeshPhysicalMaterial({
      map: loadSleeveTexture(flavor),
      roughness: 0.28,
      metalness: 0.18,
      clearcoat: 0.92,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide,
    }),
  );
  sleeve.rotation.y = Math.PI * 0.44;
  sleeve.castShadow = true;
  sleeve.userData.isSleeve = true;
  can.add(sleeve);

  const rimMaterial = new THREE.MeshStandardMaterial({
    color: 0xbec3bc,
    metalness: 0.92,
    roughness: 0.2,
  });

  [-1.7, 1.7].forEach((y) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.055, 12, 64), rimMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = y;
    rim.castShadow = true;
    can.add(rim);
  });

  const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, 0.035, 64), rimMaterial);
  lid.position.y = 1.7;
  lid.castShadow = true;
  can.add(lid);

  const tab = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11, 0.31, 5, 10),
    new THREE.MeshStandardMaterial({ color: 0x8c918c, metalness: 0.95, roughness: 0.22 }),
  );
  tab.scale.set(1.25, 0.34, 1);
  tab.rotation.x = Math.PI / 2;
  tab.rotation.z = 0.22;
  tab.position.set(0.03, 1.735, 0.08);
  tab.castShadow = true;
  can.add(tab);

  const gloss = new THREE.Mesh(
    new THREE.CylinderGeometry(1.124, 1.124, 3.02, 64, 1, true, -0.38, 0.16),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  gloss.userData.isGloss = true;
  can.add(gloss);

  can.userData.index = index;
  can.userData.flavor = flavor;
  // CylinderGeometry places the middle of the texture on its -Z side. Offset
  // the can by the sleeve's own rotation so the texture midpoint faces the
  // camera (+Z) whenever this can becomes the hero.
  can.userData.frontRotation = Math.PI - sleeve.rotation.y;
  const ingredientsTheta = INGREDIENTS_U * Math.PI * 2;
  can.userData.ingredientsRotation =
    THREE.MathUtils.euclideanModulo(
      -ingredientsTheta - sleeve.rotation.y + Math.PI,
      Math.PI * 2,
    ) - Math.PI;
  can.userData.ingredientsLocalPoint = new THREE.Vector3(
    Math.sin(ingredientsTheta + sleeve.rotation.y) * 1.13,
    INGREDIENTS_LOCAL_Y,
    Math.cos(ingredientsTheta + sleeve.rotation.y) * 1.13,
  );
  return can;
}

function buildCar(source, item, index) {
  const car = new THREE.Group();
  car.name = `car-${index + 1}`;
  const model = clone(source);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = 3.25 / Math.max(size.x, size.z);
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  model.rotation.y = Math.PI * 0.17;
  model.traverse((child) => {
    if (!child.isMesh) return;
    child.material = child.material.clone();
    child.castShadow = true;
    child.receiveShadow = true;
  });
  car.add(model);
  car.userData.index = index;
  car.userData.flavor = { label: item.label };
  car.userData.frontRotation = 0;
  car.userData.ingredientsRotation = Math.PI * 0.5;
  car.userData.ingredientsLocalPoint = new THREE.Vector3(0, 0.2, 0.4);
  return car;
}

function buildSpiderSlot(item, index) {
  const slot = new THREE.Group();
  slot.name = `spider-slot-${index + 1}`;

  const hologramMaterial = new THREE.MeshBasicMaterial({
    color: 0xe62b3f,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 18, 14),
    hologramMaterial,
  );
  head.position.y = 0.78;
  head.scale.set(0.82, 1.05, 0.8);
  const shoulders = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hologramMaterial.clone(),
  );
  shoulders.position.y = -0.25;
  shoulders.scale.set(1.25, 0.8, 0.62);
  slot.add(head, shoulders);

  slot.userData.index = index;
  slot.userData.flavor = { label: item.label };
  slot.userData.frontRotation = 0;
  slot.userData.ingredientsRotation = Math.PI * 0.16;
  slot.userData.ingredientsLocalPoint = new THREE.Vector3(0, 0.6, 0.35);
  slot.userData.placeholder = [head, shoulders];
  slot.userData.loadedModel = null;
  slot.userData.mixer = null;
  slot.userData.loading = false;
  return slot;
}

function disposeObject(object) {
  object.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry?.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => {
      Object.values(material || {}).forEach((value) => {
        if (value?.isTexture) value.dispose();
      });
      material?.dispose();
    });
  });
}

function unloadSpiderModel() {
  const slot = cans[0];
  if (!slot?.userData.loadedModel) return;
  slot.userData.mixer?.stopAllAction();
  slot.remove(slot.userData.loadedModel);
  disposeObject(slot.userData.loadedModel);
  slot.userData.loadedModel = null;
  slot.userData.mixer = null;
  slot.userData.placeholder.forEach((part) => {
    part.visible = true;
  });
}

async function loadSpiderModel(index) {
  if (activeVariant !== "spidermans") return;
  const slot = cans[0];
  const item = spiderModels[index];
  if (!slot || !item || slot.userData.loading) return;

  const requestId = ++spiderRequestId;
  unloadSpiderModel();
  slot.userData.loading = true;
  slot.userData.flavor = { label: item.label };
  spiderLoader.classList.add("is-loading", "is-indeterminate");
  spiderLoader.classList.remove("is-error");
  spiderLoader.setAttribute("aria-hidden", "false");
  spiderLoadingLabel.textContent = `Loading · ${item.label}`;
  spiderLoadingProgress.textContent = "Preparing";
  root.style.setProperty("--spider-load-progress", "0%");
  spiderOptions.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
    button.classList.toggle("is-active", Number(button.dataset.spiderIndex) === index);
  });
  try {
    const result = await new Promise((resolve, reject) => {
      loader.load(
        assetPath(item.file),
        resolve,
        (event) => {
          if (requestId !== spiderRequestId) return;
          if (event.total > 0) {
            const progress = Math.min(100, Math.round((event.loaded / event.total) * 100));
            spiderLoader.classList.remove("is-indeterminate");
            spiderLoadingProgress.textContent = `${progress}%`;
            root.style.setProperty("--spider-load-progress", `${progress}%`);
          }
        },
        reject,
      );
    });
    if (requestId !== spiderRequestId || activeVariant !== "spidermans") {
      disposeObject(result.scene);
      return;
    }

    const model = result.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    // Spider-Man is presented as a close, portrait-like hero instead of
    // sharing the smaller product scale used by cans.
    const scale = 5.15 / Math.max(size.y, 0.001);
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    model.traverse((child) => {
      if (!child.isMesh) return;
      child.material = child.material.clone();
      if (item.materialTheme === "spider-2099") {
        if (child.name === "Object_7") {
          child.material.color.set(0x071a3d);
          child.material.roughness = 0.48;
          child.material.metalness = 0.08;
        } else if (child.name === "Object_8") {
          child.material.color.set(0xd7193f);
          child.material.roughness = 0.42;
        } else {
          child.material.color.set(0xe9f7ff);
          child.material.emissive?.set(0x294d68);
          child.material.emissiveIntensity = 0.32;
        }
      }
      child.castShadow = true;
      child.receiveShadow = true;
    });
    slot.add(model);
    slot.userData.loadedModel = model;
    slot.userData.placeholder.forEach((part) => {
      part.visible = false;
    });

    if (result.animations.length) {
      const mixer = new THREE.AnimationMixer(model);
      mixer.clipAction(result.animations[0]).play();
      slot.userData.mixer = mixer;
    }
    activeSpiderIndex = index;
    carouselCurrentLabel.textContent = item.label;
    spiderLoadingProgress.textContent = "Ready";
    root.style.setProperty("--spider-load-progress", "100%");
    window.setTimeout(() => {
      if (requestId !== spiderRequestId) return;
      spiderLoader.classList.remove("is-loading", "is-indeterminate");
      spiderLoader.setAttribute("aria-hidden", "true");
    }, 260);
  } catch (error) {
    console.error(`Could not load ${item.label}.`, error);
    spiderLoader.classList.remove("is-loading", "is-indeterminate");
    spiderLoader.classList.add("is-error");
    spiderLoadingLabel.textContent = `Could not load · ${item.label}`;
    spiderLoadingProgress.textContent = "Retry";
  } finally {
    slot.userData.loading = false;
    spiderOptions.querySelectorAll("button").forEach((button) => {
      button.disabled = false;
      button.classList.toggle(
        "is-active",
        Number(button.dataset.spiderIndex) === activeSpiderIndex,
      );
    });
  }
}

spiderOptions.innerHTML = spiderModels
  .map(
    (item, index) =>
      `<button class="spider-option${index === 0 ? " is-active" : ""}" type="button" role="listitem" data-spider-index="${index}">${String(index + 1).padStart(2, "0")} · ${item.label}</button>`,
  )
  .join("");

spiderOptions.addEventListener("click", (event) => {
  const button = event.target.closest("[data-spider-index]");
  if (!button || button.disabled || activeVariant !== "spidermans") return;
  const index = Number(button.dataset.spiderIndex);
  if (index === activeSpiderIndex && cans[0]?.userData.loadedModel) return;
  loadSpiderModel(index);
});

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, value) => {
  const x = clamp((value - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const bgStops = [
  { at: 0, color: [7, 9, 9] },
  { at: 0.34, color: [8, 17, 12] },
  { at: 0.61, color: [5, 10, 8] },
  { at: 1, color: [3, 4, 4] },
];

function interpolateBackground(progress) {
  let left = bgStops[0];
  let right = bgStops.at(-1);
  for (let i = 0; i < bgStops.length - 1; i += 1) {
    if (progress >= bgStops[i].at && progress <= bgStops[i + 1].at) {
      left = bgStops[i];
      right = bgStops[i + 1];
      break;
    }
  }
  const t = smoothstep(left.at, right.at, progress);
  return left.color.map((value, i) => Math.round(lerp(value, right.color[i], t)));
}

const loader = new GLTFLoader();
const ingredientSpotPoint = new THREE.Vector3();
const pointerNdc = new THREE.Vector2(2, 2);
const pointerTarget = new THREE.Vector2();
const pointerCurrent = new THREE.Vector2();
const heroRaycaster = new THREE.Raycaster();
let cans = [];
let scrollTarget = 0;
let scrollCurrent = 0;
let previousScroll = 0;
let velocity = 0;
let clock = new THREE.Clock();
let previousTime = 0;
let carouselTarget = 0;
let carouselCurrent = 0;
let selectedIndex = carouselOrigin;
let isDraggingCarousel = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartOffset = 0;
let carouselSnapTimer;
let activeSpiderIndex = 0;
let spiderRequestId = 0;
let canSource;
let carSources = [];
let activeVariant = "can";

function clearPodium() {
  cans.forEach((item) => {
    if (item.userData.loadedModel) {
      item.userData.mixer?.stopAllAction();
      item.remove(item.userData.loadedModel);
      disposeObject(item.userData.loadedModel);
      item.userData.loadedModel = null;
      item.userData.mixer = null;
    }
    world.remove(item);
    item.traverse((child) => {
      if (!child.isMesh) return;
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => {
        material?.map?.dispose();
        material?.dispose();
      });
    });
  });
  cans = [];
}

function applyVariant(name, { resetScroll = true } = {}) {
  if (!variants[name] || !canSource || (name === "cars" && !carSources.length)) return;
  spiderRequestId += 1;
  activeVariant = name;
  const theme = variants[name];
  const isSpiderVariant = name === "spidermans";
  body.classList.toggle("is-spider-variant", isSpiderVariant);
  spiderPicker.setAttribute("aria-hidden", String(!isSpiderVariant));
  if (!isSpiderVariant) {
    spiderLoader.classList.remove("is-loading", "is-indeterminate", "is-error");
    spiderLoader.setAttribute("aria-hidden", "true");
  }
  clearPodium();
  if (name === "can") {
    cans = palette.map((flavor, index) => buildCan(canSource, flavor, index));
  } else if (name === "cars") {
    cans = carSources.map((source, index) => buildCar(source, carModels[index], index));
  } else {
    cans = [buildSpiderSlot(spiderModels[activeSpiderIndex], 0)];
  }
  cans.forEach((item) => world.add(item));
  carouselOrigin = Math.floor((cans.length - 1) * 0.5);
  carouselMin = carouselOrigin - (cans.length - 1);
  carouselMax = carouselOrigin;
  carouselTarget = 0;
  carouselCurrent = 0;
  selectedIndex = carouselOrigin;
  carouselCurrentLabel.textContent = cans[selectedIndex].userData.flavor.label;

  root.style.setProperty("--acid", theme.accent);
  editionLabel.textContent = theme.edition;
  introLineOne.textContent = theme.intro[0];
  introLineTwo.textContent = theme.intro[1];
  introTitle.setAttribute("aria-label", theme.introAria);
  focusTitle.innerHTML = theme.focus;
  burstLineOne.textContent = theme.burst[0];
  burstLineTwo.textContent = theme.burst[1];
  finaleTitle.innerHTML = theme.finale;
  carouselAction.textContent = theme.action;
  footerNote.textContent = theme.footer;
  variantButtons.forEach((button) => {
    const isActive = button.dataset.variant === name;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  if (isSpiderVariant) loadSpiderModel(activeSpiderIndex);
  if (resetScroll) window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
}

Promise.all([
  loader.loadAsync(assetPath("assets/soda-can.glb")),
  ...carModels.map((item) => loader.loadAsync(assetPath(item.file))),
])
  .then(([canResult, ...carResults]) => {
    canSource = canResult.scene;
    carSources = carResults.map((result) => result.scene);
    const requestedVariant = new URLSearchParams(location.search).get("variant");
    applyVariant(variants[requestedVariant] ? requestedVariant : "can", { resetScroll: false });
    requestAnimationFrame(() => boot.classList.add("is-ready"));
  })
  .catch((error) => {
    console.error("Could not load the podium models.", error);
    boot.querySelector(".boot__mark").textContent = "MODEL ERROR";
  });

variantButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.variant;
    if (name === activeVariant) return;
    applyVariant(name);
    const url = new URL(location.href);
    if (name === "can") url.searchParams.delete("variant");
    else url.searchParams.set("variant", name);
    history.replaceState({}, "", url);
  });
});

function setCanPose(can, index, progress, time) {
  const introEnd = smoothstep(0.07, 0.26, progress);
  const focusIn = easeInOut(smoothstep(0.21, 0.4, progress));
  const ingredientsIn = easeInOut(smoothstep(0.48, 0.64, progress));
  const returnScale = easeOut(smoothstep(0.68, 0.8, progress));
  const returnIn = easeOut(smoothstep(0.76, 0.94, progress));
  const ingredientsFocus = ingredientsIn * (1 - returnIn);
  const centered = index - carouselOrigin + carouselCurrent;
  const rememberedCentered = index - selectedIndex;
  const isHero = index === selectedIndex;

  const compact = innerWidth < 760;
  // On portrait screens the lineup is a horizontally browsable rail. Keeping
  // near-full can-width spacing prevents the seven models from being squeezed
  // into (and intersecting inside) the narrow viewport.
  const isCars = activeVariant === "cars";
  const spread = isCars
    ? compact ? 3.25 : 3.7
    : compact ? 2.62 : 2.78;
  const introX = centered * spread;
  const introY = -0.45 + Math.cos(centered * 0.8) * 0.38;
  const introZ = -Math.abs(centered) * 0.2;
  const introRotZ = centered * -0.13;
  const introRotX = Math.sin(centered * 0.9) * 0.14;

  const focusHeroX = compact ? 0.72 : 2.65;
  const focusDepth = compact ? 0.3 : 0.5;
  const visibleHeightAtFocus =
    2 *
    (camera.position.z - focusDepth) *
    Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const heightFittedScale = (visibleHeightAtFocus * 0.68) / CAN_HEIGHT;
  const focusScale = isCars
    ? compact ? 1.34 : 1.72
    : Math.min(compact ? 1.12 : 1.38, heightFittedScale);
  const outerDirection = rememberedCentered < 0 ? -1 : 1;
  const outerX = introX + outerDirection * (compact ? 8 : 12) * focusIn;
  const outerY = introY + Math.abs(centered) * 0.35 * focusIn;

  const finalScale = isCars
    ? compact ? 0.52 : 0.72
    : compact ? 0.54 : 0.82;
  const finalSpread = isCars
    ? compact ? 2.6 : 3.35
    : compact ? 2.05 : 2.55;
  const finalX = rememberedCentered * finalSpread;
  const finalY =
    -0.72 + Math.abs(rememberedCentered) * (compact ? 0.14 : 0.1);
  const finalRotZ = rememberedCentered * 0.055;
  const logoForwardRotation =
    can.userData.frontRotation +
    INTRO_LABEL_YAW +
    Math.sin(index * 1.7) * 0.025;

  let x = isHero ? lerp(introX, focusHeroX, focusIn) : outerX;
  let y = isHero ? lerp(introY, -0.1, focusIn) : outerY;
  let z = isHero ? lerp(introZ, focusDepth, focusIn) : introZ - focusIn * 3;
  let scale = isHero ? lerp(1, focusScale, focusIn) : lerp(1, 0.7, focusIn);
  let rotX = introRotX;
  // Present the front of every sleeve in the opening lineup. The shared
  // rightward yaw keeps the arrangement dimensional without hiding the logos.
  let rotY = logoForwardRotation;
  let rotZ = introRotZ;

  if (isHero) {
    const frontFacingRotation =
      can.userData.frontRotation + Math.PI * 4;
    rotY =
      lerp(rotY, frontFacingRotation, focusIn) +
      Math.sin(time * 0.7) * 0.018 * focusIn * (1 - returnIn);
    const ingredientsFacingRotation =
      can.userData.ingredientsRotation + Math.PI * 4;
    rotY = lerp(rotY, ingredientsFacingRotation, ingredientsIn);
    rotX =
      lerp(lerp(rotX, -0.12, focusIn), 0.06, ingredientsIn) +
      velocity * 0.0015;
    rotZ =
      lerp(lerp(rotZ, 0.11, focusIn), -0.1, ingredientsIn) +
      Math.sin(time * 1.2) * 0.015 * focusIn * (1 - returnIn);
    y += Math.sin(time * 1.35) * 0.045 * focusIn;
  }

  if (returnIn > 0) {
    x = lerp(x, finalX, returnIn);
    y = lerp(y, finalY, returnIn);
    z = lerp(z, 0, returnIn);
    rotX = lerp(rotX, 0, returnIn);
    rotY = lerp(rotY, logoForwardRotation + Math.PI * 4, returnIn);
    rotZ = lerp(rotZ, finalRotZ, returnIn);
  }
  scale = lerp(scale, finalScale, returnScale);

  const breathe = 1 + Math.sin(time * 0.9 + index) * 0.004;
  can.position.set(x, y, z);
  can.rotation.set(rotX, rotY, rotZ);
  can.scale.setScalar(scale * breathe);

  const opacityOut = isHero ? 1 : 1 - smoothstep(0.24, 0.34, progress);
  const opacityBack = smoothstep(0.74, 0.9, progress);
  can.visible = Math.max(opacityOut, opacityBack) > 0.02;
  can.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => {
      if (material.userData.baseOpacity === undefined) {
        material.userData.baseOpacity = material.opacity;
      }
      if (child.userData.isSleeve) {
        material.roughness = lerp(0.28, 0.43, ingredientsFocus);
        material.clearcoat = lerp(0.92, 0.38, ingredientsFocus);
      }
      const detailGloss =
        child.userData.isGloss && isHero
          ? 1 - ingredientsFocus * 0.84
          : 1;
      material.transparent = true;
      material.opacity =
        material.userData.baseOpacity *
        Math.max(opacityOut, opacityBack) *
        detailGloss;
    });
  });
}

function updateDOM(progress) {
  const [r, g, b] = interpolateBackground(progress);
  root.style.setProperty("--scene-r", r);
  root.style.setProperty("--scene-g", g);
  root.style.setProperty("--scene-b", b);
  root.style.setProperty("--progress", progress);

  const carouselIsActive = progress < 0.205 && activeVariant !== "spidermans";
  body.classList.toggle("is-carousel-active", carouselIsActive);
  carouselControls.setAttribute("aria-hidden", String(!carouselIsActive));
  carouselButtons.forEach((button) => {
    const direction = Number(button.dataset.carouselDirection);
    const atBoundary =
      (direction > 0 && selectedIndex === 0) ||
      (direction < 0 && selectedIndex === cans.length - 1);
    button.disabled = !carouselIsActive || atBoundary;
    button.tabIndex = carouselIsActive && !atBoundary ? 0 : -1;
  });

  document.querySelectorAll("[data-depth]").forEach((line) => {
    const depth = Number(line.dataset.depth);
    const amount = Math.min(scrollCurrent * innerHeight, innerHeight * 1.3);
    line.style.transform = `translate3d(${amount * depth}px, ${amount * -0.035}px, 0)`;
  });
}

function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  scrollTarget = maxScroll > 0 ? scrollY / maxScroll : 0;
}

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < 760 ? 42 : 32;
  camera.position.z = innerWidth < 760 ? 15 : 14;
  camera.updateProjectionMatrix();
}

function updateCarousel(direction) {
  carouselTarget = clamp(
    Math.round(carouselTarget) + direction,
    carouselMin,
    carouselMax,
  );
  syncSelectedCan();
}

function syncSelectedCan() {
  const nextIndex = clamp(
    carouselOrigin - Math.round(carouselTarget),
    0,
    cans.length - 1,
  );
  if (nextIndex === selectedIndex) return;
  selectedIndex = nextIndex;
  carouselCurrentLabel.textContent =
    cans[selectedIndex]?.userData.flavor.label ??
    palette[selectedIndex]?.label ??
    "";
}

function snapCarousel() {
  carouselTarget = clamp(
    Math.round(carouselTarget),
    carouselMin,
    carouselMax,
  );
  syncSelectedCan();
}

function scheduleCarouselSnap() {
  clearTimeout(carouselSnapTimer);
  carouselSnapTimer = setTimeout(snapCarousel, 140);
}

carouselButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateCarousel(Number(button.dataset.carouselDirection));
  });
});

addEventListener("pointerdown", (event) => {
  if (
    scrollCurrent >= 0.205 ||
    activeVariant === "spidermans" ||
    event.button !== 0 ||
    event.target.closest("a, button, input, textarea, select")
  ) {
    return;
  }

  isDraggingCarousel = true;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  dragStartOffset = carouselTarget;
  body.classList.add("is-dragging");
});

addEventListener("pointermove", (event) => {
  pointerNdc.set(
    (event.clientX / innerWidth) * 2 - 1,
    -(event.clientY / innerHeight) * 2 + 1,
  );
  if (!isDraggingCarousel) return;

  const deltaX = event.clientX - dragStartX;
  const deltaY = event.clientY - dragStartY;
  if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 5) {
    event.preventDefault();
  }
  carouselTarget = clamp(
    dragStartOffset + (deltaX / innerWidth) * 4.2,
    carouselMin,
    carouselMax,
  );
  syncSelectedCan();
});

addEventListener("pointerleave", () => {
  pointerNdc.set(2, 2);
});

function endCarouselDrag() {
  isDraggingCarousel = false;
  body.classList.remove("is-dragging");
  snapCarousel();
}

addEventListener("pointerup", endCarouselDrag);
addEventListener("pointercancel", endCarouselDrag);

addEventListener(
  "wheel",
  (event) => {
    if (scrollCurrent >= 0.205 || activeVariant === "spidermans") return;
    const lateralDelta = event.shiftKey ? event.deltaY : event.deltaX;
    if (Math.abs(lateralDelta) < Math.abs(event.deltaY) * 0.65) return;

    event.preventDefault();
    carouselTarget = clamp(
      carouselTarget - lateralDelta * 0.0028,
      carouselMin,
      carouselMax,
    );
    syncSelectedCan();
    scheduleCarouselSnap();
  },
  { passive: false },
);

addEventListener("keydown", (event) => {
  if (
    scrollCurrent >= 0.205 ||
    activeVariant === "spidermans" ||
    event.target.matches("input, textarea, select")
  ) {
    return;
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    updateCarousel(1);
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    updateCarousel(-1);
  }
});

addEventListener("scroll", updateScroll, { passive: true });
addEventListener("resize", resize);
updateScroll();

function render() {
  const time = clock.getElapsedTime();
  const frameDelta = Math.min(0.05, Math.max(0, time - previousTime));
  previousTime = time;
  const smoothing = reducedMotion ? 1 : 0.075;
  scrollCurrent = lerp(scrollCurrent, scrollTarget, smoothing);
  velocity = lerp(velocity, (scrollCurrent - previousScroll) * 10000, 0.12);
  previousScroll = scrollCurrent;
  carouselCurrent = lerp(
    carouselCurrent,
    carouselTarget,
    reducedMotion ? 1 : 0.12,
  );
  syncSelectedCan();

  updateDOM(scrollCurrent);
  cans.forEach((can, index) => setCanPose(can, index, scrollCurrent, time));
  if (activeVariant === "spidermans") {
    cans[selectedIndex]?.userData.mixer?.update(frameDelta);
  }

  const isSpiderScene = activeVariant === "spidermans";
  const lightingEase = reducedMotion ? 1 : 0.08;
  renderer.toneMappingExposure = lerp(
    renderer.toneMappingExposure,
    isSpiderScene ? 1.34 : 1.08,
    lightingEase,
  );
  ambient.intensity = lerp(ambient.intensity, isSpiderScene ? 1.05 : 0.42, lightingEase);
  keyLight.intensity = lerp(keyLight.intensity, isSpiderScene ? 1.55 : 0.75, lightingEase);
  cityLights.forEach((light, index) => {
    const pulse = 0.94 + Math.sin(time * 0.45 + index * 1.7) * 0.06;
    light.intensity = lerp(
      light.intensity,
      isSpiderScene ? light.userData.cityIntensity * pulse : 0,
      lightingEase,
    );
  });

  world.rotation.y = Math.sin(time * 0.28) * 0.015;
  camera.position.x = Math.sin(time * 0.22) * 0.04 + velocity * 0.0002;
  camera.lookAt(0, -0.1, 0);
  camera.updateMatrixWorld();

  const heroCan = cans[selectedIndex];
  const pointerPresence =
    smoothstep(0.2, 0.38, scrollCurrent) *
    (1 - smoothstep(0.68, 0.82, scrollCurrent));
  if (heroCan && pointerPresence > 0.01) {
    heroCan.updateWorldMatrix(true, true);
    heroRaycaster.setFromCamera(pointerNdc, camera);
    const isHoveringHero =
      heroRaycaster.intersectObject(heroCan, true).length > 0;
    if (isHoveringHero) {
      pointerTarget.set(pointerNdc.x, pointerNdc.y);
    } else {
      pointerTarget.set(0, 0);
    }
  } else {
    pointerTarget.set(0, 0);
  }
  pointerCurrent.lerp(
    pointerTarget,
    reducedMotion ? 1 : pointerTarget.lengthSq() > 0 ? 0.09 : 0.065,
  );
  if (heroCan) {
    const pointerStrength = pointerPresence * (innerWidth < 760 ? 0.72 : 1);
    heroCan.rotation.x += -pointerCurrent.y * 0.085 * pointerStrength;
    heroCan.rotation.y += pointerCurrent.x * 0.12 * pointerStrength;
    heroCan.rotation.z +=
      (-pointerCurrent.x * 0.045 + pointerCurrent.y * 0.02) *
      pointerStrength;
  }

  const ingredientsPresence =
    smoothstep(0.47, 0.64, scrollCurrent) *
    (1 - smoothstep(0.73, 0.86, scrollCurrent));
  if (heroCan) {
    const lightSmoothing = reducedMotion ? 1 : 0.16;
    ingredientSpotPoint.copy(heroCan.userData.ingredientsLocalPoint);
    heroCan.localToWorld(ingredientSpotPoint);
    spotTarget.position.x = lerp(
      spotTarget.position.x,
      lerp(heroCan.position.x, ingredientSpotPoint.x, ingredientsPresence),
      lightSmoothing,
    );
    spotTarget.position.y = lerp(
      spotTarget.position.y,
      lerp(
        heroCan.position.y + 0.35,
        ingredientSpotPoint.y,
        ingredientsPresence,
      ),
      lightSmoothing,
    );
    spotTarget.position.z = lerp(
      spotTarget.position.z,
      lerp(heroCan.position.z, ingredientSpotPoint.z, ingredientsPresence),
      lightSmoothing,
    );
    heroSpot.position.x = lerp(
      heroSpot.position.x,
      lerp(
        heroCan.position.x - 0.35,
        ingredientSpotPoint.x - 0.7,
        ingredientsPresence,
      ),
      reducedMotion ? 1 : 0.12,
    );
    heroSpot.position.y = lerp(
      heroSpot.position.y,
      lerp(9, ingredientSpotPoint.y + 3.2, ingredientsPresence),
      reducedMotion ? 1 : 0.12,
    );
    heroSpot.position.z = lerp(
      heroSpot.position.z,
      lerp(3.4, ingredientSpotPoint.z + 4.8, ingredientsPresence),
      reducedMotion ? 1 : 0.12,
    );
  }
  heroSpot.angle = lerp(
    THREE.MathUtils.degToRad(13),
    THREE.MathUtils.degToRad(10.5),
    ingredientsPresence,
  );

  // The hero can grows around its center. Lower the shadow receiver with it so
  // the plane never slices through the enlarged model's bottom rim.
  const focusPresence =
    smoothstep(0.18, 0.38, scrollCurrent) *
    (1 - smoothstep(0.68, 0.86, scrollCurrent));
  const finalePresence = smoothstep(0.74, 0.9, scrollCurrent);
  const restingFloorY = lerp(-2.16, -2.55, finalePresence);
  floor.position.y = lerp(restingFloorY, -2.92, focusPresence);
  heroSpot.intensity = isSpiderScene
    ? 0
    : lerp(lerp(255, 340, focusPresence), 195, ingredientsPresence);
  rimLight.intensity = isSpiderScene
    ? lerp(rimLight.intensity, 28, lightingEase)
    : lerp(13, 24, smoothstep(0.18, 0.48, scrollCurrent));
  redLight.intensity = isSpiderScene
    ? lerp(redLight.intensity, 22, lightingEase)
    : lerp(12, 6, smoothstep(0.35, 0.7, scrollCurrent));

  renderer.render(scene, camera);
  requestAnimationFrame(render);
}

render();
