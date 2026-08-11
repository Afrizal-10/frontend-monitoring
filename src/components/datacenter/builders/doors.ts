import * as THREE from "three";
import {CORRIDOR_HALF, FRONT_DOOR_Z, BACK_DOOR_Z} from "../constants";

export type DoorPortal = {
  z: number;
  leftLeaf: THREE.Mesh;
  rightLeaf: THREE.Mesh;
  closedLeftX: number;
  closedRightX: number;
  openLeftX: number;
  openRightX: number;
};

export function createDoors(scene: THREE.Scene) {
  const doorPortals: DoorPortal[] = [];

  function createPortal(zPos: number) {
    const group = new THREE.Group();
    const leafW = CORRIDOR_HALF;
    const leafH = 2.6;

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbfe0f5,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.0,
      transmission: 0.6,
      clearcoat: 0.5,
      side: THREE.DoubleSide,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x2a2a2e,
      roughness: 0.6,
      metalness: 0.5,
    });

    const leafGeo = new THREE.BoxGeometry(leafW - 0.06, leafH, 0.04);
    const leftLeaf = new THREE.Mesh(leafGeo, glassMat);
    const rightLeaf = new THREE.Mesh(leafGeo, glassMat);

    const closedLeftX = -leafW / 2;
    const closedRightX = leafW / 2;
    const openLeftX = closedLeftX - leafW * 0.92;
    const openRightX = closedRightX + leafW * 0.92;

    leftLeaf.position.set(closedLeftX, leafH / 2, zPos);
    rightLeaf.position.set(closedRightX, leafH / 2, zPos);
    group.add(leftLeaf, rightLeaf);

    const lintelGeo = new THREE.BoxGeometry(leafW * 2 + 0.3, 0.08, 0.08);
    const lintel = new THREE.Mesh(lintelGeo, frameMat);
    lintel.position.set(0, leafH + 0.04, zPos);
    group.add(lintel);

    const postGeo = new THREE.BoxGeometry(0.08, leafH + 0.1, 0.08);
    const postL = new THREE.Mesh(postGeo, frameMat);
    postL.position.set(-leafW - 0.1, leafH / 2, zPos);
    group.add(postL);

    const postR = new THREE.Mesh(postGeo, frameMat);
    postR.position.set(leafW + 0.1, leafH / 2, zPos);
    group.add(postR);

    scene.add(group);

    doorPortals.push({
      z: zPos,
      leftLeaf,
      rightLeaf,
      closedLeftX,
      closedRightX,
      openLeftX,
      openRightX,
    });
  }

  createPortal(FRONT_DOOR_Z);
  createPortal(BACK_DOOR_Z);

  return doorPortals;
}

export function updateDoors(doorPortals: DoorPortal[], cameraZ: number) {
  const openDist = 3.2;
  for (const p of doorPortals) {
    const dist = Math.abs(cameraZ - p.z);
    const opening = dist < openDist;
    const targetLeftX = opening ? p.openLeftX : p.closedLeftX;
    const targetRightX = opening ? p.openRightX : p.closedRightX;
    p.leftLeaf.position.x += (targetLeftX - p.leftLeaf.position.x) * 0.08;
    p.rightLeaf.position.x += (targetRightX - p.rightLeaf.position.x) * 0.08;
  }
}
