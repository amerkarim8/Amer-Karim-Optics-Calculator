# Amer Karim - Optics Calculator

The optics of the physics course as a working page: where the image forms, how big it is and what kind it
is, the power of a lens in dioptres, two thin lenses touching each other, light bending as it crosses into
another medium, the angle past which it cannot get out, and how shallow water looks.

Every number on the page comes from `lib.js`, the same file the test suite runs.

- Live page: https://amerkarim8.github.io/Amer-Karim-Optics-Calculator/
- Source: https://github.com/amerkarim8/Amer-Karim-Optics-Calculator

## What it does

- **The image**: from the object distance and the focal length it gives the image distance, the
  magnification, and whether the image is real or virtual, upside down or the right way up, larger, smaller
  or the same size. The convention is written on the page: real distances are positive and `1/f = 1/u + 1/v`,
  so a positive image distance is a real image. An object sitting exactly at the focus is reported as an
  image at infinity rather than as a division by zero.
- **A concave mirror**: give the radius of curvature and the focal length is half of it, then the same
  equation answers.
- **The power of a lens**: one over the focal length in metres, in dioptres, negative for a diverging lens.
- **Two lenses touching**: their powers add, so 0.2 m and 0.25 m together are 9 dioptres and a focal length
  of 1/9 m. Two lenses that cancel each other are refused rather than given an infinite focal length.
- **Refraction**: `n1 sin i = n2 sin r` for light crossing between media, with the critical angle reported
  whenever the light is coming from the denser side, and total internal reflection named when the sine comes
  out above one instead of an impossible angle.
- **Apparent depth**: how deep a pool looks, the real depth over the refractive index.
- **The image shift**: how far the image moves when the object moves, which is what a screen has to follow.
- Refusals: a zero focal length or radius, a zero or negative distance or refractive index, an incidence
  angle of 90 degrees or more, a critical angle asked for in the wrong direction, and an image shift from a
  position at the focus.

## Run the tests

```bash
npm test
```

Eleven groups cover the power, the real image, the virtual image, the same-size image, the object at the
focus, the concave mirror, the lenses in contact, refraction and the critical angle, the apparent depth, the
image shift, and the file defining the global the page calls.

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module, because Node takes the
`module.exports` path and would otherwise hide a broken browser global.

## Files

- `lib.js` - the image, the power, the lenses in contact, the refraction and the depth, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/optics.test.mjs` - the suite.

## License

MIT, Amer Karim.