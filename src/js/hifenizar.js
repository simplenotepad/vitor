// Evita linhas com espaços muito grandes no texto justificado (no computador).
// Só onde uma linha ficaria esticada demais, a primeira palavra da linha seguinte
// passa a poder ser dividida com hífen. O resto do texto fica intacto.
(function () {
  var LIMITE = 0.66; // espaço máximo entre palavras, em "em" (≈14px no corpo de 21px)

  function desfazer(par) {
    par.querySelectorAll(".hif").forEach(function (s) { s.replaceWith(s.firstChild); });
    par.normalize();
  }

  function linhas(par) {
    var w = document.createTreeWalker(par, NodeFilter.SHOW_TEXT), n, lista = [], atual = null;
    while ((n = w.nextNode())) {
      var t = n.textContent;
      for (var i = 0; i < t.length; i++) {
        if (t[i] !== " ") continue;
        var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
        var rc = r.getBoundingClientRect();
        if (!rc.width) continue;
        if (!atual || Math.abs(atual.topo - rc.top) > 3) { atual = { topo: rc.top, maior: 0, espacos: [] }; lista.push(atual); }
        atual.maior = Math.max(atual.maior, rc.width);
        atual.espacos.push([n, i]);
      }
    }
    return lista;
  }

  function ajustar(par) {
    var limite = parseFloat(getComputedStyle(par).fontSize) * LIMITE;
    for (var volta = 0; volta < 30; volta++) {
      var ls = linhas(par), mudou = false;
      for (var k = 0; k < ls.length - 1; k++) {
        if (ls[k].maior <= limite) continue;
        var no = ls[k + 1].espacos[0][0], i = ls[k + 1].espacos[0][1];
        if (no.parentElement.classList.contains("hif")) continue;
        var m = no.textContent.slice(0, i).match(/\S+$/);
        if (!m) continue;
        var palavra = no.splitText(i - m[0].length); palavra.splitText(m[0].length);
        var s = document.createElement("span"); s.className = "hif";
        palavra.replaceWith(s); s.appendChild(palavra);
        mudou = true; break;
      }
      if (!mudou) break;
    }
  }

  function tudo() {
    document.querySelectorAll(".corpo").forEach(function (corpo) {
      var manual = getComputedStyle(corpo).hyphens === "manual";
      corpo.querySelectorAll("p").forEach(function (par) {
        if (par.closest(".verso, .fonte")) return;
        desfazer(par);
        if (manual) ajustar(par);
      });
    });
  }

  var largura = window.innerWidth, espera;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(tudo);
  window.addEventListener("resize", function () {
    if (window.innerWidth === largura) return;
    largura = window.innerWidth;
    clearTimeout(espera); espera = setTimeout(tudo, 250);
  });
})();
