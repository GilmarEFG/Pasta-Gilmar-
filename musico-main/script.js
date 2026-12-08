// =====================================================
// 1) DADOS: lista de artistas (cada {} é um artista)
// =====================================================
const artistas = [
  { nome: "Quarteto Cordas Douradas", tipo: "Banda",  formacao: "Quarteto de cordas", cidade: "São Paulo",              lat: -23.55, lng: -46.63, nota: 5.0, avaliacoes: 63,  preco: 1260, curtidas: 867,  texto: "Entrada de noivos e Clássicos eruditos", estilos: "Clássico · Casamentos · Instrumental", foto: "caio-sax" },
  { nome: "Gilmar",                   tipo: "Músico", formacao: "Piano/Teclado",      cidade: "Valparaíso de Goiás/Brasília", lat: -16.07, lng: -47.98, nota: 5.0, avaliacoes: 0,   preco: 590,  curtidas: 300,  texto: "Repertório gospel e Músicas para casamentos", estilos: "Gospel · Casamentos · Bailes", foto: "trio-aurora", seguindo: false },
  { nome: "Trio Aurora",              tipo: "Banda",  formacao: "Trio acústico",      cidade: "São Paulo, SP",          lat: -23.55, lng: -46.63, nota: 5.0, avaliacoes: 89,  preco: 780,  curtidas: 1101, texto: "Celebração brasileira e Brasilidades", estilos: "MPB · Samba · Pop brasileiro", foto: "trio-aurora" },
  { nome: "Marina Luz",               tipo: "Músico", formacao: "Voz e violão",       cidade: "Rio de Janeiro, RJ",     lat: -22.91, lng: -43.17, nota: 4.9, avaliacoes: 127, preco: 480,  curtidas: 1444, texto: "Bossa solar e Clássicos da MPB", estilos: "MPB · Bossa nova", foto: "marina-bossa" },
  { nome: "Helena Violino",           tipo: "Músico", formacao: "Violino",            cidade: "Belo Horizonte",         lat: -19.92, lng: -43.94, nota: 4.9, avaliacoes: 38,  preco: 560,  curtidas: 642,  texto: "Cerimônias e Coquetéis", estilos: "Clássico · Pop · Casamentos", foto: "marina-bossa" },
  { nome: "Banda Maré Alta",          tipo: "Banda",  formacao: "Banda completa",     cidade: "Rio de Janeiro",         lat: -22.91, lng: -43.17, nota: 4.9, avaliacoes: 87,  preco: 1680, curtidas: 1083, texto: "Samba de roda e Clássicos da MPB", estilos: "Samba · MPB · Pop", foto: "trio-aurora" },
  { nome: "Coral Vozes do Planalto",  tipo: "Banda",  formacao: "Coral",              cidade: "Brasília",               lat: -15.79, lng: -47.88, nota: 4.8, avaliacoes: 29,  preco: 1800, curtidas: 561,  texto: "Cerimônias religiosas e Gospel", estilos: "Gospel · Clássico · Casamentos", foto: "trio-aurora" },
  { nome: "Caio Nascimento",          tipo: "Músico", formacao: "Saxofone",           cidade: "Niterói, RJ",            lat: -22.88, lng: -43.10, nota: 4.8, avaliacoes: 64,  preco: 520,  curtidas: 876,  texto: "Jazz brasileiro e Coquetel elegante", estilos: "Jazz · Soul · Bossa nova", foto: "caio-sax" },
  { nome: "Forró Pé de Serra Brasa",  tipo: "Banda",  formacao: "Trio de forró",      cidade: "Brasília",               lat: -15.79, lng: -47.88, nota: 4.8, avaliacoes: 54,  preco: 950,  curtidas: 786,  texto: "Forró tradicional e Festa junina", estilos: "Forró · Xote · Baião", foto: "trio-aurora" },
  { nome: "DJ Lua Nova",              tipo: "Músico", formacao: "DJ",                 cidade: "Goiânia",                lat: -16.68, lng: -49.25, nota: 4.7, avaliacoes: 41,  preco: 650,  curtidas: 669,  texto: "Festas e Formaturas", estilos: "Eletrônica · Pop · Funk", foto: "marina-bossa" }
];

// Valor da hora de cada formação (usado na calculadora)
const valorHora = {
  "Voz e violão": 480, "Cantor(a) solo": 420, "Violão": 390, "Guitarra": 450,
  "Contrabaixo": 440, "Saxofone": 520, "Flauta": 470, "Trompete": 500,
  "Violino": 560, "Violoncelo": 620, "Piano": 590, "Teclado": 490,
  "Acordeon / sanfona": 560, "Bateria": 520, "Percussão": 460, "DJ": 650,
  "Duo acústico": 720, "Trio acústico": 980, "Quarteto": 1260,
  "Banda completa": 1680, "Coral": 1800
};

let filtro = "";       // filtro escolhido nos botões
let textoEvento = "";  // texto digitado em "Conte como será seu evento"
let usuario = null;    // posição do usuário (depois de clicar em "Usar minha localização")

// =====================================================
// 2) FILTRAR a lista de artistas
// =====================================================
function listaFiltrada() {
  const busca = document.getElementById("busca").value.toLowerCase();

  return artistas.filter(function (a) {
    const texto = (a.nome + " " + a.formacao + " " + a.estilos + " " + a.cidade).toLowerCase();

    if (busca && !texto.includes(busca)) return false;

    // "km" = botão "Até 20 km": só funciona depois de pegar a localização
    if (filtro === "km") return a.dist === undefined || a.dist <= 20;
    if (filtro && !texto.includes(filtro)) return false;

    // Se escreveu o evento, procura as 5 primeiras letras de cada estilo no texto
    if (textoEvento) {
      return a.estilos.toLowerCase().split(" · ").some(function (estilo) {
        return textoEvento.includes(estilo.slice(0, 5));
      });
    }
    return true;
  });
}

function filtrar(valor, botao) {
  filtro = valor;
  document.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("ativo"); });
  botao.classList.add("ativo");
  desenhar();
}

function encontrar() {
  textoEvento = document.getElementById("evento").value.toLowerCase();
  desenhar();
  document.getElementById("feed").scrollIntoView({ behavior: "smooth" });
}

document.getElementById("busca").addEventListener("input", desenhar);

// =====================================================
// 3) DESENHAR a tela (carrossel, posts e "mais próximo")
// =====================================================
function textoDistancia(a) {
  return a.dist === undefined ? "ative a localização" : a.dist + " km de você";
}

function nota(a) {
  return a.nota.toFixed(1).replace(".", ",");
}

function desenhar() {
  const lista = listaFiltrada();

  // Posts do feed
  let html = "";
  lista.forEach(function (a) {
    const i = artistas.indexOf(a); // posição na lista original
    const handle = a.nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

    html += `
      <article class="card post">
        <div class="post-topo">
          <img src="img/${a.foto}.jpg" alt="${a.nome}">
          <div>
            <b>${a.nome}</b> <span class="verificado">✓</span>
            <small>${a.cidade} · 0 seguidores</small>
          </div>
          ${a.seguindo === undefined ? "" : `<button class="btn laranja" onclick="seguir(${i})">${a.seguindo ? "Seguindo" : "Seguir"}</button>`}
        </div>

        <div class="foto">
          <img src="img/${a.foto}.jpg" alt="${a.nome} se apresentando">
          <span class="disponivel">Disponível este mês</span>
        </div>

        <div class="acoes">
          <button class="${a.curtido ? "ativo" : ""}" onclick="curtir(${i})">${a.curtido ? "♥" : "♡"}</button>
          <button onclick="alert('Comentários em breve!')">💬</button>
          <button onclick="alert('Compartilhar em breve!')">➤</button>
          <button class="salvar ${a.salvo ? "ativo" : ""}" onclick="salvar(${i})">${a.salvo ? "★" : "☆"}</button>
        </div>

        <div class="post-texto">
          <b>${a.curtidas} curtidas</b>
          <p><b>@${handle}</b> ${a.texto} — agenda aberta para o seu evento.</p>
        </div>

        <div class="post-rodape">
          <div style="flex:1">
            <b>${a.formacao}</b><br>
            <small>${a.estilos}</small><br>
            <small>★ <b>${nota(a)}</b> (${a.avaliacoes})</small>
          </div>
          <div class="preco">
            <small>A PARTIR DE</small><br>
            <b>R$ ${a.preco}</b>
          </div>
          <button class="btn laranja" style="margin-left:12px" onclick="verAgenda(${i})">Ver agenda</button>
        </div>
      </article>`;
  });
  document.getElementById("feed").innerHTML = html || "<p class='muted'>Nenhum artista encontrado.</p>";

  // Carrossel: do mais perto para o mais longe (se já tiver localização)
  const ordenados = artistas.slice().sort(function (x, y) { return (x.dist || 0) - (y.dist || 0); });
  let mini = "";
  ordenados.forEach(function (a) {
    mini += miniCard(a);
  });
  document.getElementById("carrossel").innerHTML = mini;

  // "Mais próximo": o primeiro da lista ordenada
  document.getElementById("proximo").innerHTML = miniCard(ordenados[0]);
}

function miniCard(a) {
  const i = artistas.indexOf(a);
  return `
    <div class="mini">
      <img src="img/${a.foto}.jpg" alt="${a.nome}">
      <div>
        <b>${a.nome}</b> <span class="selo-tipo">${a.tipo}</span>
        <p>${a.formacao} · ${a.cidade}</p>
        <p>★ ${nota(a)} · ${textoDistancia(a)} · R$ ${a.preco}/h</p>
      </div>
      <button onclick="verAgenda(${i})">›</button>
    </div>`;
}

// =====================================================
// 4) BOTÕES dos posts
// =====================================================
function curtir(i) {
  const a = artistas[i];
  a.curtido = !a.curtido;
  a.curtidas += a.curtido ? 1 : -1;
  desenhar();
}

function salvar(i) {
  artistas[i].salvo = !artistas[i].salvo;
  desenhar();
}

function seguir(i) {
  artistas[i].seguindo = !artistas[i].seguindo;
  desenhar();
}

function verAgenda(i) {
  alert("Agenda de " + artistas[i].nome + ": abrimos o calendário em breve!");
}

// =====================================================
// 5) LOCALIZAÇÃO: calcula a distância até cada artista
// =====================================================
function distanciaKm(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180; // converte graus em radianos
  const a = Math.sin((lat2 - lat1) * rad / 2) ** 2 +
            Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lng2 - lng1) * rad / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(a)));
}

function pegarLocalizacao() {
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      usuario = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      artistas.forEach(function (a) {
        a.dist = distanciaKm(usuario.lat, usuario.lng, a.lat, a.lng);
      });
      desenhar();
    },
    function () {
      alert("Não consegui pegar sua localização. Verifique a permissão do navegador.");
    }
  );
}

// =====================================================
// 6) CALCULADORA DE CACHÊ
// =====================================================
const duracao = document.getElementById("duracao");
const instrumento = document.getElementById("instrumento");
const distancia = document.getElementById("distancia");
const repertorio = document.getElementById("repertorio");
const musicas = document.getElementById("musicas");

// Preenche o <select> de instrumentos a partir do objeto valorHora
for (const nome in valorHora) {
  instrumento.innerHTML += `<option>${nome}</option>`;
}

function dinheiro(valor) {
  return "R$ " + valor.toLocaleString("pt-BR");
}

function calcular() {
  const minutos = Number(duracao.value);
  const horas = minutos / 60;

  const tempo = valorHora[instrumento.value] * horas;      // hora x duração
  const deslocamento = Number(distancia.value) * 3.5;      // R$ 3,50 por km
  const extras = Math.max(0, musicas.value - 12) * 11;     // R$ 11 por música acima de 12
  const repertorioValor = Number(repertorio.value) + extras;

  // O total é arredondado para dezena. O repertório mostra o que sobra.
  const total = Math.round((tempo + deslocamento + repertorioValor) / 10) * 10;

  document.getElementById("txtDuracao").textContent = Math.floor(minutos / 60) + "h" + (minutos % 60 || "");
  document.getElementById("txtDistancia").textContent = distancia.value + " km";
  document.getElementById("txtMusicas").textContent = musicas.value;

  document.getElementById("total").textContent = dinheiro(total);
  document.getElementById("valTempo").textContent = dinheiro(tempo);
  document.getElementById("valDesl").textContent = dinheiro(deslocamento);
  document.getElementById("valRep").textContent = dinheiro(total - tempo - deslocamento);
}

// Recalcula sempre que mexer em qualquer campo
[duracao, instrumento, distancia, repertorio, musicas].forEach(function (campo) {
  campo.addEventListener("input", calcular);
});

// =====================================================
// 7) COMEÇAR
// =====================================================
calcular();
desenhar();
