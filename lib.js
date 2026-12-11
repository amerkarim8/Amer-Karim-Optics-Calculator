// Amer Karim Optics Calculator - thin lens, spherical mirror, refraction (no DOM)
(function (root) {
  'use strict';
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  // Thin lens / mirror: 1/f = 1/do + 1/di, m = -di/do
  function image(f, doDist) {
    f = num(f, 'f'); doDist = num(doDist, 'do');
    if (f === 0) throw new Error('البعد البؤري لا يساوي صفر');
    if (doDist <= 0) throw new Error('بعد الجسم لازم يكون أكبر من صفر');
    if (Math.abs(doDist - f) < 1e-12) throw new Error('الجسم عند البؤرة: الصورة في اللانهاية');
    var di = (doDist * f) / (doDist - f);
    var m = -di / doDist;
    return {
      f: f, do: doDist, di: di, m: m,
      real: di > 0,
      inverted: m < 0,
      magnified: Math.abs(m) > 1,
      sameSize: Math.abs(Math.abs(m) - 1) < 1e-12,
      kind: di > 0 ? 'حقيقية' : 'تقديرية',
      orientation: m < 0 ? 'مقلوبة' : 'معتدلة',
      size: Math.abs(m) > 1 ? 'مكبرة' : (Math.abs(Math.abs(m) - 1) < 1e-12 ? 'بنفس الحجم' : 'مصغرة')
    };
  }

  function lensMaker(n, R1, R2) {
    n = num(n, 'n'); R1 = num(R1, 'R1'); R2 = num(R2, 'R2');
    if (n <= 0) throw new Error('معامل الانكسار لازم يكون أكبر من صفر');
    if (R1 === 0 || R2 === 0) throw new Error('نصف قطر التحدب لا يساوي صفر');
    var inv = (n - 1) * (1 / R1 - 1 / R2);
    if (Math.abs(inv) < 1e-15) throw new Error('العدسة مستوية القوة (f لا نهائي)');
    return 1 / inv;
  }

  function mirrorFocal(radius) {
    var R = num(radius, 'R');
    if (R === 0) throw new Error('نصف قطر التحدب لا يساوي صفر');
    return R / 2;
  }

  function snell(n1, theta1, n2) {
    n1 = num(n1, 'n1'); n2 = num(n2, 'n2'); theta1 = num(theta1, 'theta1');
    if (n1 <= 0 || n2 <= 0) throw new Error('معامل الانكسار لازم يكون أكبر من صفر');
    if (theta1 < 0 || theta1 >= 90) throw new Error('زاوية السقوط لازم تكون بين 0 و 90');
    var s = n1 * Math.sin(theta1 * RAD) / n2;
    if (s > 1 + 1e-12) {
      var c = criticalAngle(n1, n2);
      throw new Error('انعكاس كلي داخلي: الزاوية أكبر من الزاوية الحرجة' + (c ? ' (' + c.toFixed(2) + '°)' : ''));
    }
    return Math.asin(Math.min(1, s)) * DEG;
  }

  function criticalAngle(n1, n2) {
    n1 = num(n1, 'n1'); n2 = num(n2, 'n2');
    if (n1 <= n2) return null;   // no total internal reflection possible
    return Math.asin(n2 / n1) * DEG;
  }

  var api = { image: image, lensMaker: lensMaker, mirrorFocal: mirrorFocal, snell: snell, criticalAngle: criticalAngle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.OpticsCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);