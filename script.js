"use strict";

const TOTAL_PAIRS = 10;
const CARD_BACK_ID = "capa";

const IMAGE_SOURCES = Object.fromEntries([
  ...Array.from({ length: 20 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return [`img${number}`, `img${number}.jpg`];
  }),
  [CARD_BACK_ID, "capa.jpg"]
]);

const THEMES = [
  {
    firstImage: "img01",
    secondImage: "img02",
    name: "A Cadência da Verdade",
    subtitle: "Caminhar com firmeza sem perder a sensibilidade",
    description: "A verdade precisa ser procurada com reflexão, humildade e abertura ao diálogo. Ter convicções não significa rejeitar todas as ideias diferentes. Uma consciência amadurecida consegue defender valores e, ao mesmo tempo, continuar aprendendo."
  },
  {
    firstImage: "img03",
    secondImage: "img04",
    name: "Liberdade e Consciência",
    subtitle: "Ampliar horizontes sem perder as próprias referências",
    description: "A liberdade permite explorar ideias, lugares e possibilidades. Entretanto, liberdade também exige consciência sobre consequências, responsabilidades e vínculos. Crescer não significa abandonar todas as origens, mas compreender quais referências devem ser preservadas e quais precisam ser transformadas."
  },
  {
    firstImage: "img05",
    secondImage: "img06",
    name: "O Eco da Saudade",
    subtitle: "Recordar de onde viemos",
    description: "A saudade pode estar ligada a pessoas, lugares, experiências e versões anteriores de nós mesmos. Quando acolhida com equilíbrio, ela ajuda a compreender nossa identidade. Lembrar as origens não impede o crescimento; pode oferecer sentido para continuar a caminhada."
  },
  {
    firstImage: "img07",
    secondImage: "img08",
    name: "Ancestralidade e Gerações",
    subtitle: "Reconhecer aquilo que recebemos e aquilo que transmitimos",
    description: "Cada geração recebe histórias, conhecimentos, afetos e também dificuldades das gerações anteriores. Ao reconhecer essa herança, podemos preservar aquilo que fortalece a vida e transformar padrões que causam sofrimento. Nossas atitudes também influenciarão as pessoas que virão depois."
  },
  {
    firstImage: "img09",
    secondImage: "img10",
    name: "O Silêncio do Amor",
    subtitle: "Escutar aquilo que a dor procura revelar",
    description: "O silêncio pode ser necessário para organizar pensamentos e reconhecer sentimentos. Nem toda dor precisa de uma resposta imediata. Em muitos momentos, escutar, acolher e permanecer presente é mais importante do que tentar explicar ou corrigir rapidamente o que a outra pessoa sente."
  },
  {
    firstImage: "img11",
    secondImage: "img12",
    name: "A Verdade Depois da Dor",
    subtitle: "Reconstruir-se com sinceridade",
    description: "As dificuldades podem revelar sentimentos, necessidades e escolhas que estavam escondidos. Reconhecer essas verdades pode ser desconfortável, mas também abre caminhos para a mudança. A reconstrução exige responsabilidade, apoio e disposição para não repetir atitudes prejudiciais."
  },
  {
    firstImage: "img13",
    secondImage: "img14",
    name: "A Aurora da Humanidade",
    subtitle: "Despertar para uma convivência mais humana",
    description: "Uma nova humanidade começa quando as pessoas reconhecem a dignidade umas das outras. Gestos simples de respeito, justiça e solidariedade podem iluminar realidades marcadas por desigualdade e indiferença. Toda pessoa pode colaborar com esse despertar."
  },
  {
    firstImage: "img15",
    secondImage: "img16",
    name: "O Cuidado com os Pequenos",
    subtitle: "Reconhecer quem foi deixado à margem",
    description: "Uma sociedade justa precisa observar quem enfrenta abandono, pobreza, preconceito ou falta de oportunidades. Cuidar dos mais vulneráveis não é um favor, mas uma responsabilidade humana e coletiva. Inclusão significa garantir dignidade, participação e direitos."
  },
  {
    firstImage: "img17",
    secondImage: "img18",
    name: "A Onda da Transformação",
    subtitle: "Aprender a atravessar as mudanças",
    description: "Mudanças inesperadas podem provocar medo e insegurança, mas também podem abrir novas possibilidades. A adaptação não significa aceitar passivamente tudo o que acontece. Ela envolve avaliar a situação, buscar apoio e construir novas formas de continuar."
  },
  {
    firstImage: "img19",
    secondImage: "img20",
    name: "O Tempo Certo e o Encontro",
    subtitle: "Compreender que todo caminho precisa ser percorrido",
    description: "Nem todos os acontecimentos podem ser planejados ou antecipados. Algumas realizações dependem de preparação, amadurecimento e encontro com outras pessoas. Esperar o tempo adequado não significa abandonar os objetivos, mas continuar aprendendo e caminhando até que novas possibilidades se tornem visíveis."
  }
];

const CARDS = THEMES.flatMap((theme, index) => [
  { id: theme.firstImage, pair: index + 1, type: "first", alt: `${theme.name}: primeira imagem` },
  { id: theme.secondImage, pair: index + 1, type: "second", alt: `${theme.name}: segunda imagem` }
]);

const RESOURCES = [
  ...CARDS.map((card) => ({ id: card.id, src: IMAGE_SOURCES[card.id], alt: card.alt })),
  { id: CARD_BACK_ID, src: IMAGE_SOURCES[CARD_BACK_ID], alt: "Imagem da face fechada das cartas" }
];

const $ = (id) => document.getElementById(id);
const initialScreen = $("initialScreen");
const gameScreen = $("gameScreen");
const meaningScreen = $("meaningScreen");
const resultModal = $("resultModal");
const screens = [initialScreen, gameScreen, meaningScreen];
const previewImages = [$("previewImage1"), $("previewImage2"), $("previewImage3")];
const previewCards = [...document.querySelectorAll(".preview-card")];
const imageCache = new Map();

let resourcesReady = false;
let missingFilesCount = 0;
let firstCard = null;
let secondCard = null;
let boardLocked = false;
let moves = 0;
let matchedPairs = 0;
let elapsedSeconds = 0;
let timerInterval = null;
let timerStarted = false;
let meaningsRendered = false;
let previewTimeoutId = null;
let gameSessionId = 0;
const pendingGameTimeouts = new Set();

function scheduleGameTimeout(callback, delay) {
  const sessionId = gameSessionId;
  const timeoutId = window.setTimeout(() => {
    pendingGameTimeouts.delete(timeoutId);
    if (sessionId !== gameSessionId) return;
    callback();
  }, delay);
  pendingGameTimeouts.add(timeoutId);
  return timeoutId;
}

function clearPendingGameTimeouts() {
  pendingGameTimeouts.forEach((timeoutId) => {
    window.clearTimeout(timeoutId);
  });
  pendingGameTimeouts.clear();
}

function createFallbackImage(resourceId, isCardBack = false) {
  const mainText = isCardBack ? "✦" : resourceId.replace("img", "").toUpperCase();
  const footerText = isCardBack ? "ECOS DA ALMA" : resourceId.toUpperCase();

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#000000"/>
          <stop offset="45%" stop-color="#073546"/>
          <stop offset="72%" stop-color="#4a0a38"/>
          <stop offset="100%" stop-color="#0f5a42"/>
        </linearGradient>
      </defs>
      <rect width="960" height="540" rx="38" fill="url(#gradient)"/>
      <rect x="22" y="22" width="916" height="496" rx="28" fill="none" stroke="#4ec7ff" stroke-width="8"/>
      <rect x="34" y="34" width="892" height="472" rx="24" fill="none" stroke="#ff5bc8" stroke-width="4"/>
      <rect x="46" y="46" width="868" height="448" rx="22" fill="none" stroke="#2df4a3" stroke-width="2.5"/>
      <circle cx="480" cy="255" r="150" fill="#000000" fill-opacity="0.62" stroke="#ffffff" stroke-width="4"/>
      <text x="480" y="310" text-anchor="middle" font-family="Georgia, serif" font-size="${isCardBack ? 130 : 150}" font-weight="900" fill="#ffffff">${mainText}</text>
      <rect x="250" y="430" width="460" height="58" rx="29" fill="#000000" fill-opacity="0.72"/>
      <text x="480" y="468" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="4" fill="#ffffff">${footerText}</text>
    </svg>
  `;

  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function loadImageResource(resource) {
  return new Promise((resolve) => {
    const image = new Image();
    image.alt = resource.alt;
    image.decoding = "async";
    image.onload = () => {
      imageCache.set(resource.id, resource.src);
      resolve(false);
    };
    image.onerror = () => {
      missingFilesCount += 1;
      imageCache.set(resource.id, createFallbackImage(resource.id, resource.id === CARD_BACK_ID));
      resolve(true);
    };
    image.src = resource.src;
  });
}

async function preloadAllResources() {
  resourcesReady = false;
  missingFilesCount = 0;
  imageCache.clear();
  $("startButton").hidden = true;
  $("startButton").disabled = true;
  let completed = 0;
  updateLoadingProgress(completed);

  await Promise.all(
    RESOURCES.map(async (resource) => {
      $("loadingText").textContent = resource.id === CARD_BACK_ID ? "Preparando capa.jpg..." : `Preparando ${resource.src}...`;
      await loadImageResource(resource);
      completed += 1;
      updateLoadingProgress(completed);
    })
  );

  resourcesReady = true;
  finishLoading();
}

function updateLoadingProgress(completed) {
  const percentage = Math.round((completed / RESOURCES.length) * 100);
  $("loadingPercentage").textContent = `${percentage}%`;
  $("loadingCounter").textContent = `${completed} de ${RESOURCES.length} recursos preparados`;
  $("loadingBar").style.width = `${percentage}%`;
  $("loadingTrack").setAttribute("aria-valuenow", String(completed));
}

function finishLoading() {
  $("loadingPercentage").textContent = "100%";
  $("loadingBar").style.width = "100%";

  if (missingFilesCount === 0) {
    $("loadingText").textContent = "Todas as imagens estão prontas.";
    $("fileInformation").innerHTML = `
      <span aria-hidden="true">✓</span>
      <p>
        <strong>img01.jpg</strong> até <strong>img20.jpg</strong>
        e <strong>capa.jpg</strong> foram encontrados corretamente.
      </p>
    `;
  } else {
    $("loadingText").textContent = "O jogo está pronto com imagens provisórias.";
    $("fileInformation").innerHTML = `
      <span aria-hidden="true">!</span>
      <p>
        ${missingFilesCount} arquivo(s) não foram encontrados.
        Verifique os nomes e a extensão <strong>.jpg</strong>.
      </p>
    `;
  }

  refreshInitialPreview(false);
  $("startButton").hidden = false;
  $("startButton").disabled = false;
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function createImage(resourceId, altText) {
  const image = document.createElement("img");
  image.src = imageCache.get(resourceId) || IMAGE_SOURCES[resourceId];
  image.alt = altText;
  image.draggable = false;
  image.loading = "eager";
  return image;
}

function refreshInitialPreview(animate = true) {
  if (!resourcesReady) return;
  const selectedCards = shuffle(CARDS.filter((card) => card.type === "second")).slice(0, 3);

  if (previewTimeoutId !== null) {
    window.clearTimeout(previewTimeoutId);
    previewTimeoutId = null;
  }

  if (animate) {
    previewCards.forEach((card) => card.classList.add("preview-changing"));
  }

  previewTimeoutId = window.setTimeout(() => {
    selectedCards.forEach((card, index) => {
      previewImages[index].src = imageCache.get(card.id) || IMAGE_SOURCES[card.id];
      previewImages[index].alt = card.alt;
    });
    previewCards.forEach((card) => card.classList.remove("preview-changing"));
    previewTimeoutId = null;
  }, animate ? 250 : 0);
}

function syncBodyLock() {
  document.body.classList.toggle("page-locked", !initialScreen.hidden || !resultModal.hidden);
}

function showOnlyScreen(targetScreen) {
  screens.forEach((screen) => {
    const isTarget = screen === targetScreen;
    screen.hidden = !isTarget;
    screen.setAttribute("aria-hidden", isTarget ? "false" : "true");
    screen.classList.remove("is-visible");
  });

  if (targetScreen !== initialScreen) {
    window.requestAnimationFrame(() => targetScreen.classList.add("is-visible"));
  }

  syncBodyLock();
}

function openGameScreen() {
  if (!resourcesReady) return;
  closeResultModal();
  resetGameState();
  createBoard();
  showOnlyScreen(gameScreen);
  window.scrollTo({ top: 0, behavior: "auto" });
}

function restartGame() {
  closeResultModal();
  resetGameState();
  createBoard();
  showOnlyScreen(gameScreen);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function returnToInitialScreen() {
  resetGameState();
  closeResultModal();
  refreshInitialPreview(true);
  showOnlyScreen(initialScreen);
  $("loadingText").textContent = "As imagens continuam preparadas para uma nova partida.";
  window.scrollTo({ top: 0, behavior: "auto" });
}

function openMeaningScreen() {
  clearPendingGameTimeouts();
  closeResultModal();
  renderMeaningScreen();
  showOnlyScreen(meaningScreen);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function backToCompletedGame() {
  showOnlyScreen(gameScreen);
  window.setTimeout(() => {
    $("completionPanel").scrollIntoView({ behavior: "smooth", block: "center" });
  }, 100);
}

function createBoard() {
  const grid = $("memoryGrid");
  const fragment = document.createDocumentFragment();
  grid.innerHTML = "";

  shuffle(CARDS).forEach((cardData, index) => {
    const button = document.createElement("button");
    const inner = document.createElement("span");
    const back = document.createElement("span");
    const front = document.createElement("span");

    button.type = "button";
    button.className = `memory-card ${cardData.type}-card`;
    button.dataset.id = cardData.id;
    button.dataset.pair = String(cardData.pair);
    button.dataset.position = String(index + 1);
    button.setAttribute("aria-label", `Carta ${index + 1}, fechada`);

    inner.className = "memory-card-inner";

    back.className = "memory-card-face memory-card-back";
    back.setAttribute("aria-hidden", "true");
    back.appendChild(createImage(CARD_BACK_ID, ""));

    front.className = "memory-card-face memory-card-front";
    front.appendChild(createImage(cardData.id, cardData.alt));

    inner.append(back, front);
    button.appendChild(inner);

    /* A carta responde somente ao clique.
       Não existem eventos de hover para abrir ou fechar.
       Passar o mouse sobre carta aberta não a fecha. */
    button.addEventListener("click", () => flipCard(button));

    fragment.appendChild(button);
  });

  grid.appendChild(fragment);
}

function flipCard(card) {
  if (boardLocked || card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;

  startTimer();
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", `Carta aberta: ${card.dataset.id}`);

  if (!firstCard) {
    firstCard = card;
    $("gameInstruction").textContent = "Agora selecione a segunda carta.";
    return;
  }

  secondCard = card;
  moves += 1;
  updateGameStatus();

  if (firstCard.dataset.pair === secondCard.dataset.pair) {
    registerMatchedPair();
  } else {
    hideIncorrectCards();
  }
}

function registerMatchedPair() {
  boardLocked = true;
  const matchedCards = [firstCard, secondCard];

  matchedCards.forEach((card) => {
    card.classList.add("is-matched");
    card.disabled = true;
    card.setAttribute("aria-label", "Carta encontrada");
  });

  matchedPairs += 1;
  updateGameStatus();
  $("gameInstruction").textContent = "Combinação encontrada!";

  scheduleGameTimeout(() => {
    firstCard = null;
    secondCard = null;
    boardLocked = false;

    if (matchedPairs === TOTAL_PAIRS) {
      finishGame();
    } else {
      $("gameInstruction").textContent = "Continue procurando os pares restantes.";
    }
  }, 650);
}

function hideIncorrectCards() {
  boardLocked = true;
  const incorrectCards = [firstCard, secondCard];
  incorrectCards.forEach((card) => card.classList.add("is-wrong"));
  $("gameInstruction").textContent = "Essas imagens não formam uma combinação.";

  scheduleGameTimeout(() => {
    incorrectCards.forEach((card) => {
      card.classList.remove("is-flipped", "is-wrong");
      card.setAttribute("aria-label", `Carta ${card.dataset.position}, fechada`);
    });

    firstCard = null;
    secondCard = null;
    boardLocked = false;
    $("gameInstruction").textContent = "Selecione duas novas cartas.";
  }, 1000);
}

function startTimer() {
  if (timerStarted) return;
  timerStarted = true;
  timerInterval = window.setInterval(() => {
    elapsedSeconds += 1;
    $("timer").textContent = formatTime(elapsedSeconds);
  }, 1000);
}

function stopTimer() {
  if (timerInterval !== null) window.clearInterval(timerInterval);
  timerInterval = null;
  timerStarted = false;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateGameStatus() {
  $("movesCounter").textContent = String(moves);
  $("pairsCounter").textContent = String(matchedPairs);
  $("pairsProgressBar").style.width = `${(matchedPairs / TOTAL_PAIRS) * 100}%`;
  $("pairsProgress").setAttribute("aria-valuenow", String(matchedPairs));
}

function resetGameState() {
  clearPendingGameTimeouts();
  gameSessionId += 1;
  stopTimer();
  firstCard = null;
  secondCard = null;
  boardLocked = false;
  moves = 0;
  matchedPairs = 0;
  elapsedSeconds = 0;
  $("movesCounter").textContent = "0";
  $("timer").textContent = "00:00";
  $("pairsCounter").textContent = "0";
  $("pairsProgressBar").style.width = "0%";
  $("pairsProgress").setAttribute("aria-valuenow", "0");
  $("gameInstruction").textContent = "Selecione duas cartas para encontrar uma combinação.";
  $("completionPanel").hidden = true;
}

function finishGame() {
  stopTimer();
  $("finalMoves").textContent = String(moves);
  $("finalTime").textContent = formatTime(elapsedSeconds);
  $("gameInstruction").textContent = "Parabéns! Todos os pares foram encontrados.";
  $("completionPanel").hidden = false;
  scheduleGameTimeout(openResultModal, 500);
}

function openResultModal() {
  resultModal.hidden = false;
  resultModal.setAttribute("aria-hidden", "false");
  syncBodyLock();
  $("modalMeaningButton").focus();
}

function closeResultModal() {
  resultModal.hidden = true;
  resultModal.setAttribute("aria-hidden", "true");
  syncBodyLock();
}

function renderMeaningScreen() {
  if (meaningsRendered) return;
  meaningsRendered = true;

  const grid = $("meaningGrid");
  const fragment = document.createDocumentFragment();
  grid.innerHTML = "";

  THEMES.forEach((theme, index) => {
    const article = document.createElement("article");
    const images = document.createElement("div");
    const content = document.createElement("div");
    const number = document.createElement("p");
    const title = document.createElement("h3");
    const subtitle = document.createElement("p");
    const description = document.createElement("p");

    article.className = "meaning-card";
    images.className = "meaning-images";
    content.className = "meaning-content";
    number.className = "meaning-number";
    subtitle.className = "meaning-subtitle";
    description.className = "meaning-description";

    images.append(
      createMeaningFigure(theme.firstImage, `${theme.name}: primeira imagem`, "IMAGEM 1", true),
      createMeaningFigure(theme.secondImage, `${theme.name}: segunda imagem`, "IMAGEM 2", false)
    );

    number.textContent = `ECO ${String(index + 1).padStart(2, "0")}`;
    title.textContent = theme.name;
    subtitle.textContent = theme.subtitle;
    description.textContent = theme.description;

    content.append(number, title, subtitle, description);
    article.append(images, content);
    fragment.appendChild(article);
  });

  grid.appendChild(fragment);
}

function createMeaningFigure(imageId, altText, labelText, isFirst) {
  const figure = document.createElement("figure");
  const caption = document.createElement("figcaption");
  figure.className = isFirst ? "meaning-figure first" : "meaning-figure";
  caption.className = "meaning-label";
  caption.textContent = labelText;
  figure.append(createImage(imageId, altText), caption);
  return figure;
}

$("startButton").addEventListener("click", openGameScreen);
$("restartButton").addEventListener("click", restartGame);
$("homeButton").addEventListener("click", returnToInitialScreen);
$("accessMeaningButton").addEventListener("click", openMeaningScreen);
$("modalMeaningButton").addEventListener("click", openMeaningScreen);
$("playAgainButton").addEventListener("click", restartGame);
$("modalHomeButton").addEventListener("click", returnToInitialScreen);
$("backToGameButton").addEventListener("click", backToCompletedGame);
$("meaningHomeButton").addEventListener("click", returnToInitialScreen);
$("meaningPlayAgainButton").addEventListener("click", restartGame);
$("modalOverlay").addEventListener("click", closeResultModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !resultModal.hidden) closeResultModal();
});

preloadAllResources();
