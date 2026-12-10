(function () {
  "use strict";

  var PESO_AV1 = 0.4;
  var PESO_AV2 = 0.6;
  var NOTA_APROVACAO = 7;
  var NOTA_MINIMA_AF = 4;
  var MEDIA_APROVACAO_AF = 5;

  var $ = function (id) { return document.getElementById(id); };

  var form = $("form-notas");
  var usarAols = $("usar-aols");
  var campoAv1 = $("campo-av1");
  var camposAols = $("campos-aols");
  var resultado = $("resultado");
  var inputAf = $("af");

  var notaFinalAtual = null;

  // Mostra números no formato brasileiro (vírgula decimal).
  function formatar(numero, casas) {
    return numero.toLocaleString("pt-BR", {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas
    });
  }

  // Arredonda para evitar erros de ponto flutuante (ex.: 6,999999).
  function arredondar(numero, casas) {
    var fator = Math.pow(10, casas);
    return Math.round((numero + Number.EPSILON) * fator) / fator;
  }

  // Lê uma nota de 0 a 10 aceitando vírgula ou ponto. Retorna { valor } ou { erro }.
  function lerNota(input, maximo) {
    if (maximo === undefined) maximo = 10;
    var texto = input.value.trim().replace(",", ".");
    if (texto === "") return { erro: "Informe a nota." };
    if (!/^(\d+\.?\d*|\.\d+)$/.test(texto)) {
      return { erro: "Digite apenas números (ex.: 7,5)." };
    }
    var valor = parseFloat(texto);
    if (valor < 0 || valor > maximo) {
      return { erro: "A nota deve ficar entre 0 e " + formatar(maximo, 0) + "." };
    }
    return { valor: valor };
  }

  function mostrarErro(input, mensagem) {
    var erro = input.parentElement.querySelector(".erro");
    input.classList.toggle("invalido", Boolean(mensagem));
    input.setAttribute("aria-invalid", mensagem ? "true" : "false");
    if (erro) erro.textContent = mensagem || "";
  }

  function validar(input) {
    var r = lerNota(input, input.id === "av1" ? PESO_AV1 * 10 : 10);
    mostrarErro(input, r.erro);
    return r;
  }

  function idsAtivos() {
    return usarAols.checked ? ["aol1", "aol2", "aol3", "aol4", "av2"] : ["av1", "av2"];
  }

  function calcularAv1() {
    if (!usarAols.checked) {
      var r = validar($("av1"));
      return r.erro ? null : { parte: r.valor, detalhe: "Valor do portal" };
    }
    var soma = 0;
    var ok = true;
    ["aol1", "aol2", "aol3", "aol4"].forEach(function (id) {
      var r = validar($(id));
      if (r.erro) ok = false; else soma += r.valor;
    });
    if (!ok) return null;
    var media = soma / 4;
    return { parte: media * PESO_AV1, detalhe: "Média das AOLs " + formatar(media, 2) + " × 0,4" };
  }

  function definirSituacao(tipo, icone, titulo, texto) {
    var caixa = $("situacao");
    caixa.className = "situacao situacao--" + tipo;
    $("situacao-icone").textContent = icone;
    $("situacao-titulo").textContent = titulo;
    $("situacao-texto").textContent = texto;
  }

  function atualizarBarra(notaFinal, cor) {
    var barra = $("barra-preenchida");
    barra.style.width = (notaFinal * 10) + "%";
    barra.style.background = cor;
  }

  function calcular(evento) {
    if (evento) evento.preventDefault();

    var av1 = calcularAv1();
    var av2r = validar($("av2"));

    if (!av1 || av2r.erro) {
      resultado.hidden = true;
      notaFinalAtual = null;
      var primeiroInvalido = form.querySelector("input.invalido");
      if (primeiroInvalido) primeiroInvalido.focus();
      return;
    }

    var parteAv1 = arredondar(av1.parte, 2);
    var parteAv2 = arredondar(av2r.valor * PESO_AV2, 2);
    var notaFinal = arredondar(parteAv1 + parteAv2, 2);
    notaFinalAtual = notaFinal;

    $("res-av1").textContent = formatar(parteAv1, 2);
    $("res-av1-detalhe").textContent = av1.detalhe;
    $("res-av2").textContent = formatar(parteAv2, 2);
    $("res-av2-detalhe").textContent = "AV2 = " + formatar(av2r.valor, 2);
    $("res-final").textContent = formatar(notaFinal, 2);

    var blocoAf = $("bloco-af");

    if (notaFinal >= NOTA_APROVACAO) {
      definirSituacao("aprovado", "✓", "Aprovado",
        "Parabéns! Sua nota final é igual ou maior que 7,0.");
      atualizarBarra(notaFinal, "#3fd68a");
      blocoAf.hidden = true;
    } else if (notaFinal >= NOTA_MINIMA_AF) {
      definirSituacao("af", "!", "Avaliação Final",
        "Sua nota ficou entre 4,0 e 7,0. Você poderá fazer a Avaliação Final (AF).");
      atualizarBarra(notaFinal, "#ffd505");
      var afMinima = arredondar(MEDIA_APROVACAO_AF * 2 - notaFinal, 2);
      $("af-minima").textContent = formatar(afMinima, 2);
      blocoAf.hidden = false;
      calcularAf();
    } else {
      definirSituacao("reprovado", "✕", "Reprovado",
        "Sua nota final ficou abaixo de 4,0.");
      atualizarBarra(notaFinal, "#ff5a72");
      blocoAf.hidden = true;
    }

    var estavaOculto = resultado.hidden;
    resultado.hidden = false;
    if (estavaOculto) {
      resultado.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function calcularAf() {
    var caixa = $("resultado-af");
    if (notaFinalAtual === null || inputAf.value.trim() === "") {
      mostrarErro(inputAf, "");
      caixa.hidden = true;
      return;
    }
    var r = validar(inputAf);
    if (r.erro) {
      caixa.hidden = true;
      return;
    }
    var media = arredondar((notaFinalAtual + r.valor) / 2, 2);
    var etiqueta = $("situacao-af");
    $("media-af").textContent = formatar(media, 2);
    if (media >= MEDIA_APROVACAO_AF) {
      etiqueta.textContent = "Aprovado";
      etiqueta.className = "etiqueta etiqueta--aprovado";
    } else {
      etiqueta.textContent = "Reprovado";
      etiqueta.className = "etiqueta etiqueta--reprovado";
    }
    caixa.hidden = false;
  }

  function alternarModo() {
    var aols = usarAols.checked;
    campoAv1.hidden = aols;
    camposAols.hidden = !aols;
    // Limpa os erros do modo que foi escondido.
    ["av1", "aol1", "aol2", "aol3", "aol4"].forEach(function (id) { mostrarErro($(id), ""); });
    if (!resultado.hidden) calcular();
  }

  function limpar() {
    form.reset();
    inputAf.value = "";
    form.querySelectorAll("input").forEach(function (i) { mostrarErro(i, ""); });
    alternarModo();
    resultado.hidden = true;
    $("resultado-af").hidden = true;
    notaFinalAtual = null;
    $("av1").focus();
  }

  form.addEventListener("submit", calcular);
  usarAols.addEventListener("change", alternarModo);
  $("limpar").addEventListener("click", limpar);
  inputAf.addEventListener("input", calcularAf);

  // Validação ao sair do campo e recálculo automático quando o resultado já está visível.
  form.addEventListener("focusout", function (e) {
    if (e.target.matches("input[type=text]") && e.target.value.trim() !== "") validar(e.target);
  });
  form.addEventListener("input", function (e) {
    if (!e.target.matches("input[type=text]")) return;
    if (e.target.classList.contains("invalido")) validar(e.target);
    if (!resultado.hidden) {
      var todosPreenchidos = idsAtivos().every(function (id) { return $(id).value.trim() !== ""; });
      if (todosPreenchidos) calcular();
    }
  });
})();
