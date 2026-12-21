(function () {
  'use strict';

  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var pctFmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  var rateFmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4, useGrouping: false });

  var DEMO_JC = { inicial: '1.000,00', aporte: '0,00', taxa: '1,00', meses: '12' };
  var DEMO_AV = { vista: '2.850,00', parcelas: '12', valorParcela: '250,00', taxa: '1,00' };

  function parsePtNumber(raw) {
    if (typeof raw !== 'string') return NaN;
    var s = raw.trim().replace(/\s+/g, '');
    if (!s) return NaN;
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    }
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    return Number(s);
  }

  function parsePtInt(raw) {
    if (typeof raw !== 'string') return NaN;
    var s = raw.trim();
    if (!/^\d+$/.test(s)) return NaN;
    return parseInt(s, 10);
  }

  function setError(inputEl, errEl, msg) {
    if (!inputEl || !errEl) return;
    if (msg) {
      inputEl.setAttribute('aria-invalid', 'true');
      errEl.textContent = msg;
    } else {
      inputEl.removeAttribute('aria-invalid');
      errEl.textContent = '';
    }
  }

  function formatSignedBrl(val) {
    var absStr = brl.format(Math.abs(val));
    if (Math.abs(val) < 0.005) return brl.format(0);
    return val < 0 ? '−' + absStr : '+' + absStr;
  }

  // Tema claro/escuro apenas em memória (sem localStorage)
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-ct-theme') === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-ct-theme', cur === 'dark' ? 'light' : 'dark');
    });
  }

  var tabJc = document.getElementById('tab-jc');
  var tabAv = document.getElementById('tab-av');
  var panelJc = document.getElementById('panel-jc');
  var panelAv = document.getElementById('panel-av');

  if (!tabJc || !tabAv || !panelJc || !panelAv) return;

  function activateTab(mode) {
    var isJc = mode !== 'av';
    tabJc.setAttribute('aria-selected', isJc ? 'true' : 'false');
    tabAv.setAttribute('aria-selected', isJc ? 'false' : 'true');
    panelJc.classList.toggle('hidden', !isJc);
    panelAv.classList.toggle('hidden', isJc);
    if (isJc) calcJc(); else calcAv();
  }

  tabJc.addEventListener('click', function () { activateTab('jc'); });
  tabAv.addEventListener('click', function () { activateTab('av'); });

  // Modo A — Juros Compostos
  var jcInicial = document.getElementById('jc-inicial');
  var jcAporte = document.getElementById('jc-aporte');
  var jcTaxa = document.getElementById('jc-taxa');
  var jcMeses = document.getElementById('jc-meses');
  var jcBadge = document.getElementById('jc-badge');
  var jcMontante = document.getElementById('jc-montante');
  var jcSummary = document.getElementById('jc-summary');
  var jcColocado = document.getElementById('jc-colocado');
  var jcRendimento = document.getElementById('jc-rendimento');

  function isDemoJc() {
    return jcInicial.value.trim() === DEMO_JC.inicial &&
      jcAporte.value.trim() === DEMO_JC.aporte &&
      jcTaxa.value.trim() === DEMO_JC.taxa &&
      jcMeses.value.trim() === DEMO_JC.meses;
  }

  function calcJc() {
    var C = parsePtNumber(jcInicial.value);
    var A = parsePtNumber(jcAporte.value);
    var taxaPct = parsePtNumber(jcTaxa.value);
    var n = parsePtInt(jcMeses.value);
    var valid = true;

    if (isNaN(C) || C < 0 || C > 10000000) {
      setError(jcInicial, document.getElementById('err-jc-inicial'), 'Informe um valor entre R$ 0,00 e R$ 10.000.000,00.');
      valid = false;
    } else setError(jcInicial, document.getElementById('err-jc-inicial'), '');

    if (isNaN(A) || A < 0 || A > 10000000) {
      setError(jcAporte, document.getElementById('err-jc-aporte'), 'Informe um aporte entre R$ 0,00 e R$ 10.000.000,00.');
      valid = false;
    } else setError(jcAporte, document.getElementById('err-jc-aporte'), '');

    if (isNaN(taxaPct) || taxaPct < 0 || taxaPct > 100) {
      setError(jcTaxa, document.getElementById('err-jc-taxa'), 'Informe uma taxa efetiva mensal entre 0% e 100%.');
      valid = false;
    } else setError(jcTaxa, document.getElementById('err-jc-taxa'), '');

    if (isNaN(n) || n < 1 || n > 600) {
      setError(jcMeses, document.getElementById('err-jc-meses'), 'Informe um período inteiro entre 1 e 600 meses.');
      valid = false;
    } else setError(jcMeses, document.getElementById('err-jc-meses'), '');

    if (!valid) {
      jcBadge.textContent = 'Corrija os campos indicados';
      jcMontante.textContent = '—';
      jcColocado.textContent = '—';
      jcRendimento.textContent = '—';
      jcSummary.textContent = 'Revise os valores destacados para calcular a projeção.';
      return;
    }

    var i = taxaPct / 100;
    var totalColocado = C + A * n;
    var montante;
    if (i === 0) {
      montante = totalColocado;
    } else {
      var fator = Math.pow(1 + i, n);
      montante = C * fator + A * ((fator - 1) / i);
    }
    var rendimento = montante - totalColocado;

    jcBadge.textContent = isDemoJc() ? 'Exemplo ilustrativo — edite os valores' : 'Simulação personalizada';
    jcMontante.textContent = brl.format(montante);
    jcColocado.textContent = brl.format(totalColocado);
    jcRendimento.textContent = brl.format(rendimento);
    jcSummary.textContent = 'Projeção com taxa efetiva de ' + pctFmt.format(taxaPct) + '% ao mês por ' + n + (n === 1 ? ' mês' : ' meses') + ' (aportes ao fim de cada mês).';
  }

  [jcInicial, jcAporte, jcTaxa, jcMeses].forEach(function (el) {
    el.addEventListener('input', calcJc);
  });

  document.getElementById('jc-restore').addEventListener('click', function () {
    jcInicial.value = DEMO_JC.inicial;
    jcAporte.value = DEMO_JC.aporte;
    jcTaxa.value = DEMO_JC.taxa;
    jcMeses.value = DEMO_JC.meses;
    calcJc();
  });

  document.getElementById('jc-clear').addEventListener('click', function () {
    jcInicial.value = '';
    jcAporte.value = '0,00';
    jcTaxa.value = '';
    jcMeses.value = '';
    calcJc();
    jcInicial.focus();
  });

  // Modo B — À vista ou parcelado
  var avVista = document.getElementById('av-vista');
  var avParcelas = document.getElementById('av-parcelas');
  var avValorParcela = document.getElementById('av-valor-parcela');
  var avTaxa = document.getElementById('av-taxa');
  var avBadge = document.getElementById('av-badge');
  var avDiff = document.getElementById('av-diff');
  var avSummary = document.getElementById('av-summary');
  var avNominal = document.getElementById('av-nominal');
  var avVp = document.getElementById('av-vp');

  function isDemoAv() {
    return avVista.value.trim() === DEMO_AV.vista &&
      avParcelas.value.trim() === DEMO_AV.parcelas &&
      avValorParcela.value.trim() === DEMO_AV.valorParcela &&
      avTaxa.value.trim() === DEMO_AV.taxa;
  }

  function calcAv() {
    var P = parsePtNumber(avVista.value);
    var N = parsePtInt(avParcelas.value);
    var V = parsePtNumber(avValorParcela.value);
    var rPct = parsePtNumber(avTaxa.value);
    var valid = true;

    if (isNaN(P) || P <= 0 || P > 10000000) {
      setError(avVista, document.getElementById('err-av-vista'), 'Informe um preço à vista maior que R$ 0,00 até R$ 10.000.000,00.');
      valid = false;
    } else setError(avVista, document.getElementById('err-av-vista'), '');

    if (isNaN(N) || N < 2 || N > 60) {
      setError(avParcelas, document.getElementById('err-av-parcelas'), 'Informe entre 2 e 60 parcelas iguais.');
      valid = false;
    } else setError(avParcelas, document.getElementById('err-av-parcelas'), '');

    if (isNaN(V) || V <= 0 || V > 10000000) {
      setError(avValorParcela, document.getElementById('err-av-valor-parcela'), 'Informe um valor de parcela maior que R$ 0,00 até R$ 10.000.000,00.');
      valid = false;
    } else setError(avValorParcela, document.getElementById('err-av-valor-parcela'), '');

    if (isNaN(rPct) || rPct < 0 || rPct > 100) {
      setError(avTaxa, document.getElementById('err-av-taxa'), 'Informe uma taxa líquida mensal entre 0% e 100%.');
      valid = false;
    } else setError(avTaxa, document.getElementById('err-av-taxa'), '');

    if (!valid) {
      avBadge.textContent = 'Corrija os campos indicados';
      avDiff.textContent = '—';
      avNominal.textContent = '—';
      avVp.textContent = '—';
      avSummary.textContent = 'Revise os valores destacados para comparar as opções.';
      return;
    }

    var r = rPct / 100;
    var totalNominal = V * N;
    var vp = r === 0 ? totalNominal : V * (1 - Math.pow(1 + r, -N)) / r;
    var diff = vp - P;

    avBadge.textContent = isDemoAv() ? 'Exemplo ilustrativo — edite os valores' : 'Comparação personalizada';
    avDiff.textContent = formatSignedBrl(diff);
    avNominal.textContent = brl.format(totalNominal);
    avVp.textContent = brl.format(vp);

    if (Math.abs(diff) < 0.005) {
      avSummary.textContent = 'Empate matemático sob taxa líquida de ' + pctFmt.format(rPct) + '% ao mês: o valor presente das parcelas equivale ao preço à vista.';
    } else if (diff < 0) {
      avSummary.textContent = 'Sob taxa líquida hipotética de ' + pctFmt.format(rPct) + '% ao mês, o valor presente das parcelas é menor que o preço à vista em ' + brl.format(Math.abs(diff)) + '.';
    } else {
      avSummary.textContent = 'Sob taxa líquida hipotética de ' + pctFmt.format(rPct) + '% ao mês, pagar à vista tem menor custo presente em ' + brl.format(diff) + '.';
    }
  }

  [avVista, avParcelas, avValorParcela, avTaxa].forEach(function (el) {
    el.addEventListener('input', calcAv);
  });

  document.getElementById('av-restore').addEventListener('click', function () {
    avVista.value = DEMO_AV.vista;
    avParcelas.value = DEMO_AV.parcelas;
    avValorParcela.value = DEMO_AV.valorParcela;
    avTaxa.value = DEMO_AV.taxa;
    calcAv();
  });

  document.getElementById('av-clear').addEventListener('click', function () {
    avVista.value = '';
    avParcelas.value = '';
    avValorParcela.value = '';
    avTaxa.value = '0,00';
    calcAv();
    avVista.focus();
  });

  // Micro-conversor opcional P2: taxa efetiva anual <-> mensal (sem persistir)
  var convAnual = document.getElementById('conv-anual');
  var convMensal = document.getElementById('conv-mensal');
  var convApply = document.getElementById('conv-apply');
  var convErr = document.getElementById('err-conv');
  var convStatus = document.getElementById('conv-status');

  if (convAnual && convMensal && convApply) {
    var lastValidMonthly = (Math.pow(1.12, 1 / 12) - 1) * 100;

    function clearConvStatus() {
      if (convStatus) convStatus.textContent = '';
    }

    convAnual.addEventListener('input', function () {
      clearConvStatus();
      var iaPct = parsePtNumber(convAnual.value);
      if (isNaN(iaPct) || iaPct < 0 || iaPct > 10000) {
        lastValidMonthly = NaN;
        setError(convAnual, convErr, 'Informe uma taxa efetiva anual entre 0% e 10.000%.');
        convMensal.value = '';
        return;
      }
      setError(convAnual, convErr, '');
      setError(convMensal, convErr, '');
      var imPct = (Math.pow(1 + iaPct / 100, 1 / 12) - 1) * 100;
      lastValidMonthly = imPct;
      convMensal.value = rateFmt.format(imPct);
    });

    convMensal.addEventListener('input', function () {
      clearConvStatus();
      var imPct = parsePtNumber(convMensal.value);
      if (isNaN(imPct) || imPct < 0 || imPct > 100) {
        lastValidMonthly = NaN;
        setError(convMensal, convErr, 'Informe uma taxa efetiva mensal entre 0% e 100%.');
        convAnual.value = '';
        return;
      }
      setError(convAnual, convErr, '');
      setError(convMensal, convErr, '');
      lastValidMonthly = imPct;
      var iaPct = (Math.pow(1 + imPct / 100, 12) - 1) * 100;
      convAnual.value = rateFmt.format(iaPct);
    });

    convApply.addEventListener('click', function () {
      if (isNaN(lastValidMonthly) || lastValidMonthly < 0 || lastValidMonthly > 100) {
        setError(convMensal, convErr, 'Informe uma taxa válida (0% a 100% ao mês) antes de aplicar.');
        return;
      }
      jcTaxa.value = rateFmt.format(lastValidMonthly);
      calcJc();
      if (convStatus) {
        convStatus.textContent = 'Taxa de ' + jcTaxa.value + '% ao mês aplicada na simulação.';
      }
    });
  }

  // Inicialização respeitando hash #comparador sem carregar dados pessoais
  if (window.location.hash === '#comparador') {
    activateTab('av');
  } else {
    activateTab('jc');
  }
})();
