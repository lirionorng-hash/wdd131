"use strict";
const CHAVE_FAVORITOS = "paranaEmFocoFavoritosV1";
const CHAVE_PLANO = "paranaEmFocoPlanoV1";

function lerFavoritos() {
  try {
    const salvos = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) ?? "[]");
    return Array.isArray(salvos) ? salvos.filter(id => destinos.some(destino => destino.id === id)) : [];
  } catch {
    return [];
  }
}

function gravarFavoritos(lista) {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista));
  } catch {
    alert("Não foi possível salvar os favoritos neste navegador.");
  }
}

function alternarFavorito(id) {
  const favoritos = lerFavoritos();
  const atualizados = favoritos.includes(id) ? favoritos.filter(item => item !== id) : [...favoritos, id];
  gravarFavoritos(atualizados);
  return atualizados;
}

function elemento(tag, classe, texto) {
  const novo = document.createElement(tag);
  if (classe) novo.className = classe;
  if (texto !== undefined) novo.textContent = texto;
  return novo;
}

function criarCartao(destino) {
  const card = elemento("article", "destino-card");
  const imagem = elemento("img");
  imagem.src = destino.imagem;
  imagem.alt = `Ilustração artística de ${destino.nome}, em ${destino.cidade}`;
  imagem.width = 960;
  imagem.height = 600;
  imagem.loading = "lazy";
  imagem.decoding = "async";
  card.append(imagem);
  const corpo = elemento("div", "destino-corpo");
  corpo.append(elemento("span", "categoria", destino.categoria), elemento("h3", "", destino.nome), elemento("p", "meta-card", destino.cidade), elemento("p", "", destino.resumo));
  const acoes = elemento("div", "card-acoes");
  const texto = elemento("span", "meta-card", destino.dica);
  const botao = elemento("button", "favorito");
  botao.type = "button";
  const atualizarBotao = () => {
    const salvo = lerFavoritos().includes(destino.id);
    botao.textContent = salvo ? "♥ Salvo" : "♡ Favoritar";
    botao.setAttribute("aria-pressed", String(salvo));
    botao.setAttribute("aria-label", `${salvo ? "Remover" : "Adicionar"} ${destino.nome} ${salvo ? "dos" : "aos"} favoritos`);
  };
  atualizarBotao();
  botao.addEventListener("click", () => {
    alternarFavorito(destino.id);
    const filtroAtivo = document.querySelector(".filtro.ativo");
    if (filtroAtivo?.dataset.filtro === "favoritos") {
      aplicarFiltro("favoritos");
    } else {
      document.querySelectorAll(".favorito").forEach(item => {
        const destinoCorrespondente = destinos.find(d => item.getAttribute("aria-label")?.includes(d.nome));
        if (destinoCorrespondente) {
          const marcado = lerFavoritos().includes(destinoCorrespondente.id);
          item.textContent = marcado ? "♥ Salvo" : "♡ Favoritar";
          item.setAttribute("aria-pressed", String(marcado));
          item.setAttribute("aria-label", `${marcado ? "Remover" : "Adicionar"} ${destinoCorrespondente.nome} ${marcado ? "dos" : "aos"} favoritos`);
        }
      });
    }
    atualizarBotao();
  });
  acoes.append(botao);
  corpo.append(acoes, texto);
  card.append(corpo);
  return card;
}

function renderizarCartoes(alvo, lista) {
  alvo.replaceChildren();
  if (lista.length === 0) {
    const vazio = elemento("p", "vazio", "Nenhum destino encontrado neste filtro. Experimente outra categoria ou adicione favoritos.");
    alvo.append(vazio);
    return;
  }
  lista.forEach(destino => alvo.append(criarCartao(destino)));
}

function aplicarFiltro(filtro) {
  const lista = document.querySelector("#lista-destinos");
  if (!lista) return;
  const filtrados = filtro === "todos" ? destinos : filtro === "favoritos" ? destinos.filter(d => lerFavoritos().includes(d.id)) : destinos.filter(d => d.categoria === filtro);
  renderizarCartoes(lista, filtrados);
  const contagem = document.querySelector("#contagem");
  if (contagem) contagem.textContent = `${filtrados.length} destino${filtrados.length === 1 ? "" : "s"} encontrado${filtrados.length === 1 ? "" : "s"}`;
  document.querySelectorAll(".filtro").forEach(botao => {
    const ativo = botao.dataset.filtro === filtro;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-pressed", String(ativo));
  });
}

function iniciarNavegacao() {
  const botao = document.querySelector(".menu-btn");
  const menu = document.querySelector("#menu-principal");
  if (botao && menu) {
    botao.addEventListener("click", () => {
      const aberto = menu.classList.toggle("aberto");
      botao.setAttribute("aria-expanded", String(aberto));
      botao.setAttribute("aria-label", aberto ? "Fechar menu de navegação" : "Abrir menu de navegação");
    });
  }
  const ano = document.querySelector("#ano-atual");
  if (ano) ano.textContent = `${new Date().getFullYear()}`;
  const ultima = document.querySelector("#ultima-modificacao");
  if (ultima) ultima.textContent = document.lastModified;
}

function iniciarFormulario() {
  const form = document.querySelector("#form-planeje");
  if (!form) return;
  try {
    const anteriores = JSON.parse(localStorage.getItem(CHAVE_PLANO) ?? "null");
    if (anteriores && typeof anteriores === "object") {
      ["nome", "email", "categoria", "mes", "mensagem"].forEach(campo => {
        if (typeof anteriores[campo] === "string" && form.elements.namedItem(campo)) form.elements.namedItem(campo).value = anteriores[campo];
      });
    }
  } catch { /* Navegador sem dados anteriores válidos. */ }
  form.addEventListener("submit", () => {
    const salvar = document.querySelector("#salvar").checked;
    try {
      if (salvar) {
        const valores = Object.fromEntries(new FormData(form).entries());
        localStorage.setItem(CHAVE_PLANO, JSON.stringify(valores));
      } else {
        localStorage.removeItem(CHAVE_PLANO);
      }
    } catch { /* A página de confirmação ainda pode funcionar sem armazenamento. */ }
  });
  const favoritos = destinos.filter(d => lerFavoritos().includes(d.id));
  const resumo = document.querySelector("#resumo-favoritos");
  if (resumo) resumo.textContent = favoritos.length ? `Você salvou ${favoritos.length} destino(s): ${favoritos.map(d => d.nome).join(", ")}.` : "Você ainda não marcou destinos favoritos.";
}

function iniciarObrigado() {
  const alvo = document.querySelector("#resumo-plano");
  if (!alvo) return;
  const params = new URLSearchParams(window.location.search);
  const nome = params.get("nome");
  if (!nome || !params.get("email") || !params.get("categoria")) {
    alvo.textContent = "Nenhum formulário foi enviado ainda. Preencha a página Planeje sua visita para visualizar o resumo.";
    return;
  }
  const dl = elemento("dl");
  const campos = [["Nome", "nome"], ["E-mail", "email"], ["Passeio preferido", "categoria"], ["Mês previsto", "mes"], ["Interesses", "mensagem"]];
  campos.forEach(([rotulo, chave]) => {
    dl.append(elemento("dt", "", rotulo), elemento("dd", "", params.get(chave) || "Não informado"));
  });
  alvo.replaceChildren(dl);
}

function iniciar() {
  iniciarNavegacao();
  const destaques = document.querySelector("#destaques");
  if (destaques) renderizarCartoes(destaques, destinos.slice(0, 3));
  if (document.querySelector("#lista-destinos")) {
    aplicarFiltro("todos");
    document.querySelectorAll(".filtro").forEach(botao => botao.addEventListener("click", () => aplicarFiltro(botao.dataset.filtro)));
  }
  iniciarFormulario();
  iniciarObrigado();
}

document.addEventListener("DOMContentLoaded", iniciar);
