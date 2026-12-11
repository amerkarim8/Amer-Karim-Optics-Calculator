const O = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// converging lens, object beyond 2f
let r = O.image(10, 30);
close(r.di, 15); close(r.m, -0.5);
a.strictEqual(r.real, true); a.strictEqual(r.inverted, true); a.strictEqual(r.magnified, false);

// object inside the focal length -> virtual, upright, magnified
r = O.image(10, 5);
close(r.di, -10); close(r.m, 2);
a.strictEqual(r.real, false); a.strictEqual(r.inverted, false); a.strictEqual(r.magnified, true);

// diverging lens
r = O.image(-10, 20);
close(r.di, -200 / 30); close(r.m, 1 / 3);
a.strictEqual(r.real, false);

// object at 2f -> image at 2f, same size, inverted
r = O.image(10, 20);
close(r.di, 20); close(r.m, -1); a.strictEqual(r.sameSize, true);

// mirror: f = R/2
close(O.mirrorFocal(30), 15);
r = O.image(O.mirrorFocal(30), 45);
close(r.di, 22.5); close(r.m, -0.5);

// lens maker: symmetric biconvex glass lens
close(O.lensMaker(1.5, 20, -20), 20);
close(O.lensMaker(1.5, 10, -30), 15);

// refraction
close(O.snell(1, 30, 1.5), Math.asin(Math.sin(30 * Math.PI / 180) / 1.5) * 180 / Math.PI);
close(O.snell(1.5, 20, 1), Math.asin(1.5 * Math.sin(20 * Math.PI / 180)) * 180 / Math.PI);
a.throws(() => O.snell(1.5, 60, 1));                    // total internal reflection
close(O.criticalAngle(1.5, 1), Math.asin(1 / 1.5) * 180 / Math.PI);
a.strictEqual(O.criticalAngle(1, 1.5), null);           // no TIR from low to high n

// validation
a.throws(() => O.image(0, 10));
a.throws(() => O.image(10, 0));
a.throws(() => O.image(10, 10));
a.throws(() => O.image('x', 10));

// random: the lens equation and magnification hold, and the sign rules agree
let seed = 777;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
let n = 0;
for (let i = 0; i < 500; i++) {
  const f = (rnd() < 0.5 ? 1 : -1) * (0.5 + rnd() * 200);
  const d0 = 0.2 + rnd() * 400;
  if (Math.abs(d0 - f) < 1e-6) continue;
  const out = O.image(f, d0);
  close(1 / f, 1 / d0 + 1 / out.di, 1e-9);          // lens equation
  close(out.m, -out.di / d0, 1e-12);                 // magnification
  a.strictEqual(out.real, out.di > 0);
  a.strictEqual(out.inverted, out.m < 0);
  if (f < 0) a.strictEqual(out.di < 0, true);        // diverging lens always gives a virtual image
  n++;
}
// refraction is reversible: air->glass->air returns the original angle
for (let i = 0; i < 300; i++) {
  const th = 1 + rnd() * 80;
  const inside = O.snell(1, th, 1.5);
  close(O.snell(1.5, inside, 1), th, 1e-9);
}
console.log('optics tests passed (' + n + ' random images, 300 reversibility checks)');