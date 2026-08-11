import * as THREE from "three";
import {
  RACK_WIDTH,
  RACK_DEPTH,
  RACK_HEIGHT,
  RACK_SPACING,
  RACK_COUNT_PER_SIDE,
  CORRIDOR_HALF,
  START_Z,
  STATUS_COLORS,
} from "../constants";
import {SensorKey, RackData} from "../types";
import {
  createLabelSprite,
  createTempLabel,
  drawTempLabel,
} from "../utils/labels";

/** Urutan sensor yang konsisten dipakai di seluruh file ini. */
const SENSOR_KEYS: SensorKey[] = ["top", "middle", "bottom"];

/** Dimensi satu rack, dikumpulkan biar tidak lempar w/d/h terpisah ke tiap fungsi. */
interface RackDims {
  w: number; // lebar (sumbu Z rack)
  d: number; // kedalaman (sumbu X rack)
  h: number; // tinggi
}

/** Kumpulan material rack — satu tempat untuk atur palet warna & finish. */
interface RackMaterials {
  frame: THREE.MeshStandardMaterial; // panel body, warna gelap doff
  trim: THREE.MeshStandardMaterial; // aksen metalik (edge, handle, bingkai pintu)
  plinth: THREE.MeshStandardMaterial; // alas bawah, lebih gelap dari frame
  vent: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  slot: THREE.MeshStandardMaterial;
}

function createRackMaterials(): RackMaterials {
  return {
    frame: new THREE.MeshStandardMaterial({
      color: 0x1a1a1c,
      roughness: 0.6,
      metalness: 0.35,
    }),
    trim: new THREE.MeshStandardMaterial({
      color: 0x55575e,
      roughness: 0.3,
      metalness: 0.75,
    }),
    plinth: new THREE.MeshStandardMaterial({
      color: 0x0c0c0d,
      roughness: 0.85,
      metalness: 0.2,
    }),
    vent: new THREE.MeshStandardMaterial({
      color: 0x0f0f10,
      roughness: 0.8,
      metalness: 0.2,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbfe3f0,
      transparent: true,
      opacity: 0.2,
      roughness: 0.06,
      transmission: 0.6,
      clearcoat: 0.5,
      side: THREE.DoubleSide,
    }),
    slot: new THREE.MeshStandardMaterial({
      color: 0x2b2b2e,
      roughness: 0.6,
      metalness: 0.35,
    }),
  };
}

/**
 * Rangka utama: panel samping, belakang, atap/alas, plus plinth di bawah
 * dan trim aksen metalik di keempat tepi vertikal supaya cabinet terlihat
 * "terbingkai" dan tidak flat.
 */
function buildFrame(
  group: THREE.Group,
  mat: RackMaterials,
  {w, d, h}: RackDims,
) {
  const sideGeo = new THREE.BoxGeometry(d, h, 0.03);
  const sideL = new THREE.Mesh(sideGeo, mat.frame);
  sideL.position.set(d / 2, h / 2, -w / 2);
  group.add(sideL);

  const sideR = new THREE.Mesh(sideGeo, mat.frame);
  sideR.position.set(d / 2, h / 2, w / 2);
  group.add(sideR);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.03, h, w), mat.frame);
  back.position.set(d, h / 2, 0);
  group.add(back);

  const capGeo = new THREE.BoxGeometry(d, 0.03, w);
  const top = new THREE.Mesh(capGeo, mat.frame);
  top.position.set(d / 2, h, 0);
  group.add(top);

  // Plinth: alas gelap yang sedikit lebih lebar dari body, memberi kesan "berpijak".
  const plinthGeo = new THREE.BoxGeometry(d + 0.06, 0.06, w + 0.06);
  const plinth = new THREE.Mesh(plinthGeo, mat.plinth);
  plinth.position.set(d / 2, 0.03, 0);
  group.add(plinth);

  const bottom = new THREE.Mesh(capGeo, mat.frame);
  bottom.position.set(d / 2, 0.075, 0);
  group.add(bottom);

  // Trim vertikal di 4 sudut body (2 depan sudah jadi bingkai pintu, 2 belakang di sini).
  const cornerTrimGeo = new THREE.BoxGeometry(0.025, h, 0.025);
  const backTrimL = new THREE.Mesh(cornerTrimGeo, mat.trim);
  backTrimL.position.set(d - 0.02, h / 2, -w / 2);
  group.add(backTrimL);

  const backTrimR = new THREE.Mesh(cornerTrimGeo, mat.trim);
  backTrimR.position.set(d - 0.02, h / 2, w / 2);
  group.add(backTrimR);

  // Aksen tipis di tepi atap supaya top cap tidak polos.
  const topEdgeGeo = new THREE.BoxGeometry(d, 0.012, w);
  const topEdge = new THREE.Mesh(topEdgeGeo, mat.trim);
  topEdge.position.set(d / 2, h + 0.016, 0);
  group.add(topEdge);
}

/**
 * Pintu kaca dengan bingkai metalik penuh (kiri/kanan/atas/bawah) plus
 * garis pemisah tipis di tengah supaya terlihat seperti dua daun pintu.
 */
function buildDoor(
  group: THREE.Group,
  mat: RackMaterials,
  {w, d, h}: RackDims,
) {
  const frameSideGeo = new THREE.BoxGeometry(0.03, h, 0.04);
  const fL = new THREE.Mesh(frameSideGeo, mat.trim);
  fL.position.set(0, h / 2, -w / 2);
  group.add(fL);

  const fR = new THREE.Mesh(frameSideGeo, mat.trim);
  fR.position.set(0, h / 2, w / 2);
  group.add(fR);

  const frameCrossGeo = new THREE.BoxGeometry(0.03, 0.035, w);
  const fTop = new THREE.Mesh(frameCrossGeo, mat.trim);
  fTop.position.set(0, h - 0.005, 0);
  group.add(fTop);

  const fBottom = new THREE.Mesh(frameCrossGeo, mat.trim);
  fBottom.position.set(0, 0.09, 0);
  group.add(fBottom);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, h * 0.88, w * 0.9),
    mat.glass,
  );
  door.position.set(0, h / 2 + 0.005, 0);
  group.add(door);

  // Garis tengah tipis -> kesan dua daun pintu tanpa geometry tambahan yang berat.
  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.021, h * 0.88, 0.01),
    mat.trim,
  );
  seam.position.set(0, h / 2 + 0.005, 0);
  group.add(seam);

  const handleGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8);
  const handle = new THREE.Mesh(handleGeo, mat.trim);
  handle.position.set(-0.03, h / 2, w * 0.34);
  group.add(handle);

  // Plat kecil di belakang handle supaya tidak terlihat "menggantung" di kaca.
  const handlePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.5, 0.05),
    mat.trim,
  );
  handlePlate.position.set(-0.014, h / 2, w * 0.34);
  group.add(handlePlate);
}

function buildVents(
  group: THREE.Group,
  mat: RackMaterials,
  {w, d, h}: RackDims,
) {
  for (let v = 0; v < 5; v++) {
    const vent = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.05, w * 0.7),
      mat.vent,
    );
    vent.position.set(d + 0.02, h * 0.15 + v * ((h * 0.7) / 4), 0);
    group.add(vent);
  }
}

/**
 * ~42 slot server. Dibuat InstancedMesh untuk performa (40 rack x 42 slot
 * tetap ringan). Warna tiap slot digeser sedikit secara acak (deterministik
 * per rack) supaya tidak terlihat seperti satu blok plastik solid, dan
 * sebagian slot dapat "activity LED" kecil untuk kesan hidup.
 */
function buildServerSlots(
  group: THREE.Group,
  mat: RackMaterials,
  {w, d, h}: RackDims,
) {
  const slotCount = 42;
  const slotH = (h * 0.82) / slotCount;
  const slotGeo = new THREE.BoxGeometry(d * 0.8, slotH * 0.72, w * 0.8);
  const slots = new THREE.InstancedMesh(slotGeo, mat.slot, slotCount);

  const dummy = new THREE.Object3D();
  const baseColor = new THREE.Color(0x2b2b2e);
  const shadeColor = new THREE.Color();

  const ledGeo = new THREE.SphereGeometry(0.012, 6, 6);
  const ledMat = new THREE.MeshBasicMaterial({color: 0x2ecc71});
  const activityLeds = new THREE.InstancedMesh(ledGeo, ledMat, slotCount);
  let ledInstanceCount = 0;
  const ledDummy = new THREE.Object3D();
  const ledColor = new THREE.Color();

  for (let s = 0; s < slotCount; s++) {
    const y = h * 0.09 + s * slotH + slotH / 2;
    dummy.position.set(d / 2, y, 0);
    dummy.updateMatrix();
    slots.setMatrixAt(s, dummy.matrix);

    const shadeAmount = 0.85 + Math.random() * 0.3; // 0.85 - 1.15
    shadeColor.copy(baseColor).multiplyScalar(shadeAmount);
    slots.setColorAt(s, shadeColor);

    // ~40% slot dapat LED kecil (hijau/kuning/redup) di ujung depan, biar variatif.
    if (Math.random() < 0.4) {
      ledDummy.position.set(d * 0.78, y, w * 0.32);
      ledDummy.updateMatrix();
      activityLeds.setMatrixAt(ledInstanceCount, ledDummy.matrix);
      const r = Math.random();
      ledColor.set(r < 0.7 ? 0x2ecc71 : r < 0.9 ? 0xf1c40f : 0x4a4a4d);
      activityLeds.setColorAt(ledInstanceCount, ledColor);
      ledInstanceCount++;
    }
  }
  activityLeds.count = ledInstanceCount;

  group.add(slots);
  group.add(activityLeds);
}

/**
 * Satu "badge" sensor: plat kecil beraksen + LED + label suhu, dipasang di
 * tepi bingkai pintu (bukan mengambang di tengah kaca). Zone tint (pewarnaan
 * sepertiga rack sesuai suhu) tetap terpisah menutupi kaca seperti sebelumnya
 * — itu kontrak yang dipakai DataCenter3D.tsx, jadi bentuknya dijaga sama.
 */
function buildSensorBadge(
  group: THREE.Group,
  mat: RackMaterials,
  name: string,
  key: SensorKey,
  y: number,
  {w}: RackDims,
) {
  const badgeX = -0.03;
  const badgeZ = -w * 0.4; // dekat tepi kiri pintu, sejajar bingkai samping

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.09, 0.09),
    mat.trim,
  );
  plate.position.set(badgeX - 0.01, y, badgeZ);
  plate.userData = {isSensorLed: true, rackName: name, sensorKey: key};
  group.add(plate);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 10),
    new THREE.MeshBasicMaterial({color: STATUS_COLORS.offline}),
  );
  led.position.set(badgeX - 0.005, y, badgeZ);
  led.userData = {isSensorLed: true, rackName: name, sensorKey: key};
  group.add(led);

  const tempLabel = createTempLabel();
  tempLabel.sprite.position.set(badgeX - 0.01, y, badgeZ + 0.22);
  tempLabel.sprite.userData = {
    isSensorLed: true,
    rackName: name,
    sensorKey: key,
  };
  group.add(tempLabel.sprite);
  drawTempLabel(tempLabel, "—", "—", STATUS_COLORS.offline);

  return {led, tempLabel};
}

/** Tint transparan yang menutupi sepertiga tinggi rack sesuai status suhu zona itu. */
function buildZoneTint(
  group: THREE.Group,
  key: SensorKey,
  y: number,
  {w, h}: RackDims,
) {
  const zone = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.86, (h / 3) * 0.85),
    new THREE.MeshBasicMaterial({
      color: STATUS_COLORS.offline,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    }),
  );
  zone.rotation.y = -Math.PI / 2;
  zone.position.set(-0.015, y, 0);
  group.add(zone);
  return zone;
}

function buildSensors(
  group: THREE.Group,
  mat: RackMaterials,
  name: string,
  dims: RackDims,
) {
  const sensorY: Record<SensorKey, number> = {
    top: dims.h * 0.82,
    middle: dims.h * 0.5,
    bottom: dims.h * 0.18,
  };

  const sensors = {} as RackData["sensors"];

  for (const key of SENSOR_KEYS) {
    const y = sensorY[key];
    const {led, tempLabel} = buildSensorBadge(group, mat, name, key, y, dims);
    const zone = buildZoneTint(group, key, y, dims);

    sensors[key] = {
      led,
      zone,
      status: "offline",
      temp: null,
      humidity: null,
      _rackName: name,
      tempLabel,
    };
  }

  return sensors;
}

export function createRackBuilder(rackRegistry: Map<string, RackData>) {
  const materials = createRackMaterials();

  function createRack(name: string): THREE.Group {
    const group = new THREE.Group();
    group.name = name;

    const dims: RackDims = {w: RACK_WIDTH, d: RACK_DEPTH, h: RACK_HEIGHT};

    buildFrame(group, materials, dims);
    buildDoor(group, materials, dims);
    buildVents(group, materials, dims);
    buildServerSlots(group, materials, dims);

    const label = createLabelSprite(name);
    label.position.set(dims.d / 2, dims.h + 0.32, 0);
    group.add(label);

    const sensors = buildSensors(group, materials, name, dims);

    group.userData = {name, sensors};
    rackRegistry.set(name, group.userData as RackData);
    return group;
  }

  function createRacks(scene: THREE.Scene): THREE.Group {
    const container = new THREE.Group();
    container.name = "racks";

    for (let i = 0; i < RACK_COUNT_PER_SIDE; i++) {
      const z = START_Z + i * RACK_SPACING;

      const leftName = "RACK-" + String(i + 1).padStart(2, "0");
      const left = createRack(leftName);
      left.position.set(-CORRIDOR_HALF, 0, z);
      left.rotation.y = Math.PI;
      container.add(left);

      const rightName = "RACK-" + String(i + 21).padStart(2, "0");
      const right = createRack(rightName);
      right.position.set(CORRIDOR_HALF, 0, z);
      container.add(right);
    }

    scene.add(container);
    return container;
  }

  return {createRacks};
}
