// Amer Karim Optics Calculator - where the image forms, how big it is, and how light bends (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // The power of a lens in dioptres, which is one over the focal length in metres.
  function power(focalLength) {
    var f = num(focalLength, 'البعد البؤري');
    if (Math.abs(f) < 1e-12) throw new Error('البعد البؤري مش ممكن يكون صفر');
    return 1 / f;
  }

  // A concave mirror of this radius focuses at half of it.
  function mirrorFocal(radius) {
    var r = num(radius, 'نصف قطر التكوير');
    if (Math.abs(r) < 1e-12) throw new Error('نصف القطر مش ممكن يكون صفر');
    return r / 2;
  }

  // The image from the real-is-positive form of the lens and mirror equation: 1/f = 1/u + 1/v.
  // A positive image distance is a real image on the far side of a lens or in front of a mirror.
  function image(objectDistance, focalLength) {
    var u = positive(objectDistance, 'بُعد الجسم');
    var f = num(focalLength, 'البعد البؤري');
    if (Math.abs(f) < 1e-12) throw new Error('البعد البؤري مش ممكن يكون صفر');
    var inverse = 1 / f - 1 / u;
    if (Math.abs(inverse) < 1e-12) {
      return {
        objectDistance: u, focalLength: f, atInfinity: true, imageDistance: null,
        magnification: null, real: false, inverted: false, enlarged: false, sameSize: false
      };
    }
    var v = 1 / inverse;
    var m = Math.abs(v / u);
    var real = v > 0;
    return {
      objectDistance: u,
      focalLength: f,
      atInfinity: false,
      imageDistance: v,
      magnification: m,
      real: real,
      // a real image from one lens or mirror is upside down, a virtual one is the right way up
      inverted: real,
      enlarged: m > 1 + 1e-12,
      sameSize: Math.abs(m - 1) <= 1e-12
    };
  }

  // Two thin lenses touching each other add their powers.
  function lensesInContact(firstFocal, secondFocal) {
    var p1 = power(firstFocal);
    var p2 = power(secondFocal);
    var total = p1 + p2;
    if (Math.abs(total) < 1e-12) throw new Error('القوتين بيلغوا بعض، التركيب مش بيجمّع الضوء');
    return { power: total, focalLength: 1 / total, firstPower: p1, secondPower: p2 };
  }

  // Light crossing from one medium into another: n1 sin i = n2 sin r.
  function bend(n1, n2, incidence) {
    var a = positive(n1, 'معامل انكسار الوسط الأول');
    var b = positive(n2, 'معامل انكسار الوسط التاني');
    var i = num(incidence, 'زاوية السقوط');
    if (i < 0 || i >= 90) throw new Error('زاوية السقوط لازم تكون من صفر لأقل من 90 درجة');
    var sine = a * Math.sin(i * Math.PI / 180) / b;
    if (sine > 1) {
      return {
        incidence: i, refraction: null, totalInternalReflection: true,
        criticalAngle: a > b ? criticalAngle(a, b) : null
      };
    }
    return {
      incidence: i,
      refraction: Math.asin(sine) * 180 / Math.PI,
      totalInternalReflection: false,
      criticalAngle: a > b ? criticalAngle(a, b) : null
    };
  }

  // The angle past which light inside the denser medium cannot get out at all.
  function criticalAngle(n1, n2) {
    var a = positive(n1, 'معامل انكسار الوسط الأول');
    var b = positive(n2, 'معامل انكسار الوسط التاني');
    if (a <= b) throw new Error('مفيش زاوية حرجة لما الضوء رايح لوسط أكثف');
    return Math.asin(b / a) * 180 / Math.PI;
  }

  // A pool looks shallower than it is: the apparent depth is the real one over the refractive index.
  function apparentDepth(realDepth, refractiveIndex) {
    return positive(realDepth, 'العمق الحقيقي') / positive(refractiveIndex, 'معامل الانكسار');
  }

  // How far the image moves when the object moves, which is what a screen has to follow.
  function imageShift(fromDistance, toDistance, focalLength) {
    var first = image(fromDistance, focalLength);
    var second = image(toDistance, focalLength);
    if (first.atInfinity || second.atInfinity) throw new Error('الصورة في اللانهاية، مفيش إزاحة تتقاس');
    return { from: first.imageDistance, to: second.imageDistance, shift: second.imageDistance - first.imageDistance };
  }

  var api = {
    power: power,
    mirrorFocal: mirrorFocal,
    image: image,
    lensesInContact: lensesInContact,
    bend: bend,
    criticalAngle: criticalAngle,
    apparentDepth: apparentDepth,
    imageShift: imageShift
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.OpticsCalculator = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);