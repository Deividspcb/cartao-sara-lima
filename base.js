// Funções usadas pelas duas páginas.
(function () {

  var dentroDaPlanilha = !!(window.google && google.script && google.script.run);
  window.INICIO = window.INICIO || {
    c: new URLSearchParams(location.search).get('c') || '', i: new URLSearchParams(location.search).get('i') || ''
  };
  window.lembrarEndereco = function (id) {
    try {
      if (dentroDaPlanilha) google.script.history.replace(null, id ? { c: id } : {});
      else history.replaceState(null, '', id ? '?c=' + id : location.pathname);
    } catch (e) {}
  };

  window.$ = function (id) { return document.getElementById(id); };

  window.mostrar = function (id) {
    document.querySelectorAll('[data-tela]').forEach(function (el) { el.hidden = el.id !== id; });
  };

  window.guardar = function (k, v) {
    try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {}
  };
  window.pegar = function (k) {
    try { return localStorage.getItem(k) || ''; } catch (e) { return ''; }
  };

  // Sem cabeçalho de tipo, de propósito: o Apps Script não aceita a checagem prévia do navegador.
  window.api = async function (dados) {
    if (dentroDaPlanilha) {
      var resp = await new Promise(function (sim, nao) {
        google.script.run.withSuccessHandler(sim).withFailureHandler(function () {
          nao(new Error('Sem conexão com o servidor. Confira a internet e tente de novo.'));
        }).chamarServidor(dados);
      });
      return conferir(resp);
    }
    if (!/^https?:/.test(CONFIG.api)) throw new Error('Falta colocar a URL do Apps Script no config.js.');
    var r;
    try {
      r = await fetch(CONFIG.api, { method: 'POST', credentials: 'omit', body: JSON.stringify(dados) });
      r = await r.json();
    } catch (e) {
      throw new Error('Sem conexão com o servidor. Confira a internet e tente de novo.');
    }
    return conferir(r);
  };
  function conferir(r) {
    if (!r.ok) { var err = new Error(r.erro); err.codigo = r.codigo; throw err; }
    return r;
  }

  window.desenharQR = function (c, texto) {
    var q = qrcode(0, 'L');
    q.addData(texto); q.make();
    var n = q.getModuleCount(), px = 8, borda = 3, g = c.getContext('2d');
    c.width = c.height = (n + borda * 2) * px;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#000';
    for (var l = 0; l < n; l++) for (var k = 0; k < n; k++)
      if (q.isDark(l, k)) g.fillRect((k + borda) * px, (l + borda) * px, px, px);
  };

  window.desenharSelos = function (el, selos, meta) {
    el.innerHTML = '';
    el.style.setProperty('--colunas', meta <= 5 ? meta : meta % 4 === 0 && meta < 13 ? 4 : 5);
    for (var i = 0; i < meta; i++) {
      var s = document.createElement('span');
      s.className = i < selos ? 'selo cheio' : 'selo';
      s.textContent = i < selos ? CONFIG.icone : i + 1;
      s.style.setProperty('--giro', ((i * 37) % 29 - 14) + 'deg');
      el.appendChild(s);
    }
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', Math.min(selos, meta) + ' de ' + meta + ' selos');
  };
})();
