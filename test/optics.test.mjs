import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const O = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the power of a lens in dioptres", () => {
  close(O.power(0.2), 5);
  close(O.power(-0.25), -4);
  close(O.power(1), 1);
  assert.throws(() => O.power(0), /صفر/);
  assert.throws(() => O.power("far"), /رقم/);
});

test("a real image from a converging lens", () => {
  const im = O.image(30, 10);
  close(im.imageDistance, 15);
  close(im.magnification, 0.5);
  assert.equal(im.real, true);
  assert.equal(im.inverted, true);
  assert.equal(im.enlarged, false);
  assert.equal(im.atInfinity, false);
});

test("a virtual image from the same lens when the object is inside the focus", () => {
  const im = O.image(5, 10);
  close(im.imageDistance, -10);
  close(im.magnification, 2);
  assert.equal(im.real, false);
  assert.equal(im.inverted, false);
  assert.equal(im.enlarged, true);
});

test("an object at twice the focal length gives an image the same size", () => {
  const im = O.image(20, 10);
  close(im.imageDistance, 20);
  close(im.magnification, 1);
  assert.equal(im.sameSize, true);
});

test("an object at the focus sends the image to infinity", () => {
  const im = O.image(10, 10);
  assert.equal(im.atInfinity, true);
  assert.equal(im.imageDistance, null);
});

test("a concave mirror focuses at half its radius", () => {
  close(O.mirrorFocal(30), 15);
  const im = O.image(45, O.mirrorFocal(30));
  close(im.imageDistance, 22.5);
  close(im.magnification, 0.5);
  assert.equal(im.real, true);
});

test("two lenses touching add their powers", () => {
  const pair = O.lensesInContact(0.2, 0.25);
  close(pair.power, 9);
  close(pair.focalLength, 1 / 9);
  close(pair.firstPower, 5);
  close(pair.secondPower, 4);
  assert.throws(() => O.lensesInContact(0.2, -0.2), /بيلغوا بعض/);
});

test("light bending into glass, out of glass, and the angle where it cannot get out", () => {
  const into = O.bend(1, 1.5, 30);
  close(into.refraction, 19.4712, 1e-4);
  assert.equal(into.totalInternalReflection, false);
  assert.equal(into.criticalAngle, null, "no critical angle going into the denser medium");
  const out = O.bend(1.5, 1, 30);
  close(out.refraction, 48.5904, 1e-4);
  close(out.criticalAngle, 41.8103, 1e-4);
  const trapped = O.bend(1.5, 1, 50);
  assert.equal(trapped.totalInternalReflection, true);
  assert.equal(trapped.refraction, null);
  close(O.criticalAngle(1.5, 1), 41.8103, 1e-4);
  assert.throws(() => O.criticalAngle(1, 1.5), /وسط أكثف/);
  assert.throws(() => O.bend(1, 1.5, 90), /أقل من 90/);
});

test("a pool looks shallower than it is", () => {
  close(O.apparentDepth(2, 1.33), 1.503759, 1e-6);
  close(O.apparentDepth(1.5, 1.5), 1);
  assert.throws(() => O.apparentDepth(2, 0), /معامل الانكسار/);
});

test("how far the image moves when the object moves", () => {
  const shift = O.imageShift(30, 15, 10);
  close(shift.from, 15);
  close(shift.to, 30);
  close(shift.shift, 15);
  assert.throws(() => O.imageShift(10, 15, 10), /اللانهاية/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.OpticsCalculator, "object");
  assert.ok(Math.abs(context.OpticsCalculator.power(0.2) - 5) < 1e-12);
});