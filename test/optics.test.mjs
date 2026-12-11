import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const O = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a converging lens with the object beyond 2f", () => {
  const i = O.image(10, 20);
  close(i.di, 20, 1e-12, "image distance");
  close(i.m, -1, 1e-12, "magnification");
  assert.equal(i.real, true);
  assert.equal(i.inverted, true);
  assert.equal(i.sameSize, true);
  assert.equal(i.kind, "حقيقية");
  assert.equal(i.orientation, "مقلوبة");
});

test("the object inside the focal length gives a virtual, magnified, upright image", () => {
  const i = O.image(10, 5);
  close(i.di, -10, 1e-12, "image distance is negative");
  close(i.m, 2, 1e-12, "magnification");
  assert.equal(i.real, false);
  assert.equal(i.inverted, false);
  assert.equal(i.magnified, true);
  assert.equal(i.kind, "تقديرية");
  assert.equal(i.orientation, "معتدلة");
});

test("a diverging lens always gives a virtual, reduced, upright image", () => {
  const i = O.image(-10, 20);
  close(i.di, -20 / 3, 1e-12, "image distance");
  assert.equal(i.real, false);
  assert.equal(i.magnified, false);
  close(i.m, 1 / 3, 1e-12, "magnification is a third");
});

test("the lens equation is satisfied for every image it returns", () => {
  for (const [f, d] of [[10, 20], [10, 5], [-10, 20], [15, 30], [-15, 40], [25, 60]]) {
    const i = O.image(f, d);
    close(1 / f, 1 / d + 1 / i.di, 1e-12, `1/f = 1/do + 1/di for f=${f}, do=${d}`);
    close(i.m, -i.di / d, 1e-12, "magnification relation");
  }
});

test("the lens maker equation and the mirror focal length", () => {
  close(O.lensMaker(1.5, 0.2, -0.2), 0.2, 1e-12, "equiconvex crown glass");
  close(O.lensMaker(1.5, 0.1, -0.1), 0.1, 1e-12, "steeper curves, shorter focus");
  close(O.mirrorFocal(0.4), 0.2, 1e-12, "a concave mirror of radius 0.4 m");
  close(O.mirrorFocal(-0.4), -0.2, 1e-12, "a convex mirror");
});

test("Snell's law in both directions", () => {
  close(O.snell(1, 30, 1.5), Math.asin(0.5 / 1.5) * 180 / Math.PI, 1e-12, "air into glass");
  close(O.snell(1.5, 30, 1), Math.asin(0.75) * 180 / Math.PI, 1e-12, "glass into air");
  close(O.snell(1, 0, 1.5), 0, 1e-12, "straight through");
  close(O.snell(1.33, 40, 1), Math.asin((1.33 * Math.sin(40 * Math.PI / 180)) / 1) * 180 / Math.PI, 1e-12, "water into air");
});

test("total internal reflection is refused and the critical angle is named", () => {
  assert.throws(() => O.snell(1.5, 45, 1), /انعكاس كلي/);
  close(O.criticalAngle(1.5, 1), Math.asin(1 / 1.5) * 180 / Math.PI, 1e-12, "critical angle for glass to air");
  close(O.criticalAngle(1.33, 1), Math.asin(1 / 1.33) * 180 / Math.PI, 1e-12, "water to air");
  assert.equal(O.criticalAngle(1, 1.5), null, "no critical angle going into a denser medium");
});

test("refusals", () => {
  assert.throws(() => O.image(0, 20), /البعد البؤري/);
  assert.throws(() => O.image(10, 0), /أكبر من صفر/);
  assert.throws(() => O.image(10, 10), /اللانهاية/);
  assert.throws(() => O.lensMaker(0, 0.2, -0.2), /أكبر من صفر/);
  assert.throws(() => O.lensMaker(1.5, 0, -0.2), /لا يساوي صفر/);
  assert.throws(() => O.lensMaker(1, 0.2, -0.2), /مستوية القوة/, "n = 1 gives no power");
  assert.throws(() => O.mirrorFocal(0), /لا يساوي صفر/);
  assert.throws(() => O.snell(1, 90, 1.5), /بين 0 و 90/);
  assert.throws(() => O.snell(1, -5, 1.5), /بين 0 و 90/);
  assert.throws(() => O.snell(0, 30, 1.5), /أكبر من صفر/);
});

test("Snell is reversible: light retracing its path comes back to the same angle", () => {
  let seed = 4711;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const n1 = 1 + rnd() * 0.8;
    const n2 = 1 + rnd() * 0.8;
    const theta = rnd() * 80;
    let theta2;
    try { theta2 = O.snell(n1, theta, n2); } catch { continue; }
    close(O.snell(n2, theta2, n1), theta, 1e-9, `reversible at n1=${n1}, n2=${n2}`);
  }
});

test("magnification sign and size labels agree with each other", () => {
  let seed = 999;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const f = (rnd() > 0.5 ? 1 : -1) * (5 + rnd() * 50);
    const d = 1 + rnd() * 100;
    let img;
    try { img = O.image(f, d); } catch { continue; }
    assert.equal(img.inverted, img.m < 0, "inverted means negative magnification");
    assert.equal(img.real, img.di > 0, "real means a positive image distance");
    if (img.sameSize) assert.ok(Math.abs(Math.abs(img.m) - 1) < 1e-12);
    if (img.magnified) assert.ok(Math.abs(img.m) > 1);
  }
});