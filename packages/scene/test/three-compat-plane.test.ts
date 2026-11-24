// Plane, and Ray against a plane, parity with three.js r187.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/index.ts";

const near = (a: number[], b: number[]) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-9, `${a} vs ${b}`));

test("Plane: setters, distances, projection and its coplanar point", () => {
  const p = new THREE.Plane();
  assert.equal(p.isPlane, true);
  assert.deepEqual([...p.normal.toArray(), p.constant], [1, 0, 0, 0]);
  p.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(5, 2, -3));
  assert.equal(p.constant, -2);
  assert.equal(p.distanceToPoint(new THREE.Vector3(0, 7, 0)), 5);
  assert.equal(p.distanceToSphere(new THREE.Sphere(new THREE.Vector3(0, 7, 0), 1)), 4);
  assert.deepEqual(p.projectPoint(new THREE.Vector3(4, -1, 9), new THREE.Vector3()).toArray(), [4, 2, 9]);
  assert.deepEqual(p.coplanarPoint(new THREE.Vector3()).toArray(), [0, 2, 0]);
  const q = p.clone();
  assert.equal(q.equals(p), true);
  assert.notStrictEqual(q.normal, p.normal);
  q.negate();
  assert.deepEqual([...q.normal.toArray(), q.constant], [-0, -1, -0, 2]);
  assert.equal(q.equals(p), false);
  q.setComponents(0, 0, 2, 4).normalize();
  assert.deepEqual([...q.normal.toArray(), q.constant], [0, 0, 1, 2]);
  q.translate(new THREE.Vector3(1, 1, 3));
  assert.equal(q.constant, -1);
  const r = new THREE.Plane().setFromCoplanarPoints(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 1), new THREE.Vector3(0, 1, 1));
  assert.deepEqual([...r.normal.toArray(), r.constant], [0, 0, 1, -1]);
});

test("Plane.applyMatrix4 moves the plane with a rotated, scaled, translated matrix", () => {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(0, 0, 5),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 4),
    new THREE.Vector3(2, 1, 1),
  );
  const p = new THREE.Plane(new THREE.Vector3(1, 1, 0).normalize(), -1);
  const on = [new THREE.Vector3(1, 1, 0).normalize(), new THREE.Vector3(1, 1, 0).normalize().add(new THREE.Vector3(1, -1, 3))];
  assert.strictEqual(p.applyMatrix4(m), p);
  assert.ok(Math.abs(p.normal.length() - 1) < 1e-12);
  for (const v of on) assert.ok(Math.abs(p.distanceToPoint(v.applyMatrix4(m))) < 1e-12);
  near([...p.normal.toArray(), p.constant], [-0.31622776601683794, 0.9486832980505138, 0, -1.2649110640673515]);
});

test("Ray.distanceToPlane, intersectPlane and intersectsPlane", () => {
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ray = new THREE.Ray(new THREE.Vector3(1, 4, 2), new THREE.Vector3(0, -1, 0));
  assert.equal(ray.distanceToPlane(ground), 4);
  assert.deepEqual(ray.intersectPlane(ground, new THREE.Vector3())!.toArray(), [1, 0, 2]);
  assert.equal(ray.intersectsPlane(ground), true);
  const away = new THREE.Ray(new THREE.Vector3(1, 4, 2), new THREE.Vector3(0, 1, 0));
  assert.equal(away.distanceToPlane(ground), null);
  assert.equal(away.intersectPlane(ground, new THREE.Vector3()), null);
  assert.equal(away.intersectsPlane(ground), false);
  const parallel = new THREE.Ray(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0));
  assert.equal(parallel.distanceToPlane(ground), null);
  const inside = new THREE.Ray(new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0));
  assert.equal(inside.distanceToPlane(ground), 0);
  assert.equal(inside.intersectsPlane(ground), true);
});
