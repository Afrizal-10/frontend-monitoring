import * as THREE from "three";
import {FRONT_DOOR_Z, BACK_DOOR_Z} from "../constants";

export function createFloor(scene: THREE.Scene) {
  const width = 14;
  const length = BACK_DOOR_Z - FRONT_DOOR_Z + 12;
  const centerZ = (BACK_DOOR_Z + FRONT_DOOR_Z) / 2;

  const geo = new THREE.PlaneGeometry(width, length);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd6d6d6,
    roughness: 0.95,
    metalness: 0.03,
  });
  const floor = new THREE.Mesh(geo, mat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  scene.add(floor);

  const divisions = Math.round(Math.max(width, length));
  const grid = new THREE.GridHelper(
    Math.max(width, length),
    divisions,
    0xaeaeae,
    0xaeaeae,
  );
  grid.position.set(0, 0.01, centerZ);
  (grid.material as THREE.Material).opacity = 0.4;
  (grid.material as THREE.Material).transparent = true;
  scene.add(grid);
}
