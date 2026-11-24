// three.js r187 parity: Euler.setFromQuaternion / setFromRotationMatrix in all six orders, and an object's rotation
// keeps its order when its quaternion changes or it is copied.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/index.ts";

const ORDERS = ["XYZ", "YXZ", "ZXY", "ZYX", "YZX", "XZY"] as const;
const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} vs ${b}`);
const angles = (e: THREE.Euler) => [e.x, e.y, e.z];

test("Euler.setFromQuaternion gives back the angles in each of the six orders, as three.js does", () => {
  for (const order of ORDERS) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, -0.5, 0.9, order));
    const e = new THREE.Euler().setFromQuaternion(q, order);
    assert.equal(e.order, order);
    angles(e).forEach((v, i) => near(v, [0.3, -0.5, 0.9][i], `${order}[${i}]`));
  }
});

test("Euler.setFromQuaternion keeps the Euler's own order when none is given", () => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0.4, -0.6, "ZYX"));
  const e = new THREE.Euler(0, 0, 0, "ZYX").setFromQuaternion(q);
  assert.equal(e.order, "ZYX");
  angles(e).forEach((v, i) => near(v, [0.2, 0.4, -0.6][i], `[${i}]`));
});

test("Euler.setFromRotationMatrix reads a rotation matrix in the order asked for", () => {
  const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.7, 0.1, 0.25, "YZX")));
  const e = new THREE.Euler().setFromRotationMatrix(m, "YZX");
  assert.equal(e.order, "YZX");
  angles(e).forEach((v, i) => near(v, [-0.7, 0.1, 0.25][i], `[${i}]`));
});

test("Object3D.rotation keeps its order when the quaternion changes (a first-person YXZ camera)", () => {
  const camera = new THREE.Object3D();
  camera.rotation.order = "YXZ";
  camera.rotateY(0.8);
  camera.rotateX(-0.3);
  assert.equal(camera.rotation.order, "YXZ");
  near(camera.rotation.y, 0.8, "yaw");
  near(camera.rotation.x, -0.3, "pitch");
  near(camera.rotation.z, 0, "roll");
});

test("Object3D.clone and copy keep rotation.order and the angles in it, as three.js does", () => {
  const source = new THREE.Group();
  source.rotation.set(-0.2, 1.1, 0.4, "ZYX");
  const target = new THREE.Group();
  target.rotation.set(0.7, 0, 0, "XZY");
  for (const c of [source.clone(), target.copy(source)]) {
    assert.equal(c.rotation.order, "ZYX");
    angles(c.rotation).forEach((v, i) => near(v, [-0.2, 1.1, 0.4][i], `[${i}]`));
    near(Math.abs(c.quaternion.dot(source.quaternion)), 1, "the same orientation");
  }
});
