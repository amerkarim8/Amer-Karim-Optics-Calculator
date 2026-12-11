# Amer Karim - Optics Calculator

The Thanawiya optics chapter as a working page: the thin lens and spherical mirror equation with the
magnification and the nature of the image, the lens maker equation, Snell's law and the critical angle
for total internal reflection. Every number on the page comes from `lib.js`, the file the test suite
runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Optics-Calculator/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Optics-Calculator

## The formulas

```
1/f = 1/do + 1/di        m = −di/do
1/f = (n − 1)(1/R1 − 1/R2)        f = R / 2 for a mirror
n1 sin θ1 = n2 sin θ2             sin θc = n2 / n1   (only when n1 > n2)
```

## Worked examples the tests assert

- **Converging lens, f = 10 cm, object at 20 cm:** image at **20 cm**, magnification **−1**, real,
  inverted, same size.
- **The same lens with the object at 5 cm (inside the focus):** image at **−10 cm**, magnification
  **+2**, virtual, upright, magnified.
- **Diverging lens, f = −10 cm, object at 20 cm:** image at **−6.67 cm**, magnification **+1/3**,
  virtual, upright, reduced.
- **Lens maker, n = 1.5 with radii +0.2 and −0.2 m:** f = **0.2 m**.
- **Mirror of radius 0.4 m:** focal length **0.2 m** (and −0.2 m for the convex side).
- **Air to glass at 30°:** **19.47°**; glass to air at 30°: **48.59°**.
- **Glass to air at 45°:** refused as total internal reflection, and the critical angle
  (**41.81°**) is named in the message.

## What the tests also check

- Every image the solver returns satisfies 1/f = 1/do + 1/di and m = −di/do.
- Snell's law is reversible: light sent back through the same surfaces returns to the angle it started
  at, over 200 seeded random pairs of refractive indices.
- The labels never contradict the numbers: "inverted" means m < 0, "real" means di > 0, "same size"
  means |m| = 1, "magnified" means |m| > 1, over 200 seeded random cases.
- Refusals: f = 0, an object at zero distance, an object exactly at the focus (image at infinity), a
  refractive index of zero or less, a radius of zero, an index of 1 in the lens maker (no power), and
  an angle of incidence outside 0 to 90.

This repo needed no bug fix in the library: the suite passed against the shipped code. The page also
shipped its own `test.js` with 500 random images and 300 reversibility checks; it is kept and CI runs
it alongside the new suite.

## Tests

```bash
npm test          # node --test, 10 groups
node test.js      # the original quick check, 500 random images
```

## Layout

```
index.html   the page: lens/mirror, lens maker, refraction, with a ray diagram
lib.js       the library (browser global OpticsCore, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Thin lens and paraxial approximation only: no spherical aberration, no thick lenses.
- A single refracting surface pair; no prisms or dispersion.
- Sign conventions follow the school textbook (real image positive, virtual negative).

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).