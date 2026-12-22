/* Figura viva: redesenha a cada cálculo com os números que app.js já calculou. */
(function () {
  'use strict';
  var fig = function (id, inner, box) { var el = document.getElementById(id || 'fig'); if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 180') + '">' + inner + '</svg>'; };
  var R = function (x, y, w, h, c, r, more) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" rx="' + (r == null ? 6 : Math.min(r, w / 2, h / 2)).toFixed(1) + '" class="' + c + '"' + (more || '') + '/>'; };
  var X = function (x, y, s, c, a) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>'; };
  var nf = function (n, d) { return n.toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 2 : d }); };
  var brl = function (n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  // Colunas: o que você colocou (cor da ferramenta) e o que o juro somou (sol).
  function growth(d) {
    var C = d ? d.C : 1000, A = d ? d.A : 0, i = d ? d.i : 0.03, n = d ? d.n : 12;
    var bars = Math.min(n + 1, 25), pts = [], max = 0;
    for (var k = 0; k < bars; k++) {
      var t = bars === 1 ? n : Math.round(k * n / (bars - 1)), f = Math.pow(1 + i, t);
      var put = C + A * t, tot = i === 0 ? put : C * f + A * ((f - 1) / i);
      pts.push([t, put, tot]); max = Math.max(max, tot);
    }
    max = max || 1;
    var W = 480 / bars, g = Math.min(10, W * 0.24), H = 150, s = '';
    pts.forEach(function (p, k) {
      var hp = p[1] / max * H, ht = p[2] / max * H, x = k * W + g / 2, w = W - g;
      s += '<clipPath id="g' + k + '"><rect x="' + x + '" y="' + (H - ht).toFixed(1) + '" width="' + w + '" height="' + Math.max(ht, 1).toFixed(1) + '" rx="' + Math.min(5, w / 2) + '"/></clipPath><g clip-path="url(#g' + k + ')">' + R(x, H - ht, w, ht - hp, d ? 'f2' : 'fg', 0) + R(x, H - hp, w, hp, d ? 'f1' : 'fg', 0) + '</g>';
    });
    s += X(0, 172, 'hoje') + X(480, 172, n + (n === 1 ? ' mês' : ' meses'), '', 'end');
    if (d) s += R(112, 162, 11, 11, 'f1', 3) + X(129, 172, 'colocado') + R(232, 162, 11, 11, 'f2', 3) + X(249, 172, 'juros');
    fig('fig-jc', s);
  }
  function compare(d) {
    var v = d ? [d.vista, d.vp, d.nominal] : [2, 2, 2.4], m = Math.max.apply(null, v) || 1;
    var names = ['À vista hoje', 'Parcelas trazidas para hoje', 'Soma das parcelas'];
    var best = d ? (Math.abs(d.vp - d.vista) < 0.005 ? -1 : d.vp < d.vista ? 1 : 0) : -2;
    fig('fig-av', v.map(function (x, k) {
      var y = k * 60;
      return X(0, y + 14, names[k], k === best ? 'b' : '') + (d ? X(480, y + 14, brl(x), 'd', 'end') : '') + R(0, y + 22, 480, 22, 'fs', 8) + R(0, y + 22, 480 * x / m, 22, (!d ? 'fg' : k === best ? 'f1' : k === 2 ? 'fl' : 'f2') + ' m', 8);
    }).join(''), '480 168');
  }
  Kit.onCalc(function (d) {
    if (!document.getElementById('panel-av').hidden) compare(d && d.mode === 'av' ? d : null);
    else growth(d && d.mode === 'jc' ? d : null);
  });
})();
