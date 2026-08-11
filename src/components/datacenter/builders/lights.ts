import * as THREE from "three";
import {FRONT_DOOR_Z, BACK_DOOR_Z} from "../constants";

export function createLights(scene: THREE.Scene) {
  const ambient = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 0.55);
  scene.add(hemi);

  const dir1 = new THREE.DirectionalLight(0xffffff, 0.55);
  dir1.position.set(8, 12, 6);
  scene.add(dir1);

  const dir2 = new THREE.DirectionalLight(0xffffff, 0.45);
  dir2.position.set(-8, 12, -6);
  scene.add(dir2);

  const dir3 = new THREE.DirectionalLight(0xffffff, 0.3);
  dir3.position.set(0, 10, (FRONT_DOOR_Z + BACK_DOOR_Z) / 2);
  scene.add(dir3);
}
