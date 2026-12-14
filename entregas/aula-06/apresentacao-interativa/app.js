/* ============================================================
   PROSA — Apresentação Interativa Ao Vivo (Engine & Widgets)
   ============================================================ */

(function () {
  "use strict";

  // ============================================================
  // 1. STATE & DATA
  // ============================================================

  const slides = Array.from(document.querySelectorAll(".slide"));
  const TOTAL_SLIDES = slides.length;
  let currentSlide = 1;
  let soundEnabled = true;
  let audioCtx = null;
  let pipelineTimerIds = [];

  // Presenter Timer State
  let timerTotalSeconds = 600; // 10 min default
  let timerRemaining = 600;
  let timerRunning = false;
  let timerInterval = null;

  // Slide 1 Mentors Data (from mobile/src/design/minds.ts)
  const MENTORS = {
    einstein: {
      role: "Leitura · Einstein",
      quote: "“Se não dá para desenhar, ainda não entendeu.” — guia a história diária no nível do aluno.",
    },
    curie: {
      role: "Memória · Curie",
      quote: "“Nada a temer. Só a medir de novo.” — conduz a repetição espaçada (FSRS) e os cartões.",
    },
    feynman: {
      role: "Fala · Feynman",
      quote: "“Se não sai simples da boca, ainda não sabe.” — estimula a escuta e a pronúncia em voz alta.",
    },
    davinci: {
      role: "Diário · Da Vinci",
      quote: "“Desenhe, depois escreva. O caderno é a mente.” — fecha a sessão com escrita ativa curta.",
    },
  };

  // Slide 3 Simulator State
  let simMinutes = 10;
  let simThemes = new Set(["Cozinha", "Viagens"]);

  // Slide 9 Gallery Data (Real screenshots from entregas/aula-05/evidencias/)
  const GALLERIES = {
    main: [
      {
        src: "./assets/evidencias/02-cadastro-com-nome.png",
        caption: "Cadastro: só nome, e-mail e senha (C2)",
      },
      {
        src: "./assets/evidencias/06-hoje.png",
        caption: "Hoje: “Olá, Ana”, 10 min e etapas legíveis (C5)",
      },
      {
        src: "./assets/evidencias/07-voce-ajustes.png",
        caption: "Você → Ajustes: tempo da sessão no topo (C6)",
      },
    ],
    onboarding: [
      {
        src: "./assets/evidencias/03-email-codigo.png",
        caption: "E-mail do código com selo HTML do Prosa (C3)",
      },
      {
        src: "./assets/evidencias/04-onboarding-idioma.png",
        caption: "Onboarding: idioma estudado e de apoio (C4)",
      },
      {
        src: "./assets/evidencias/05-onboarding-tempo.png",
        caption: "Onboarding: meta diária de 10, 20 ou 30 min (C4)",
      },
    ],
    guards: [
      {
        src: "./assets/evidencias/01-cadastro-sem-nome.png",
        caption: "Bloqueio: cadastro sem nome não envia (C1)",
      },
      {
        src: "./assets/evidencias/09-temas-vazio.png",
        caption: "Bloqueio: sem tema, Salvar fica travado (C8)",
      },
      {
        src: "./assets/evidencias/14-falha-ia-simulada.png",
        caption: "Falha 503 simulada: aviso e Tentar de novo (C10)",
      },
    ],
  };

  // Slide 10 Mini Flashcards
  const MINI_CARDS = [
    {
      front: "yesterday",
      back: "ontem",
      context: "“Yesterday, I visited a small local market in Rome.”",
    },
    {
      front: "cooking",
      back: "culinária / cozinhar",
      context: "“Last weekend, I traveled to Italy to learn about cooking.”",
    },
    {
      front: "fresh tomatoes",
      back: "tomates frescos",
      context: "“I bought fresh tomatoes and pasta for a cooking class.”",
    },
  ];
  let currentMiniCardIdx = 0;
  let sandboxFailureMode = false;

  // Slide 11 — 11 Real Test Scenarios (C1–C11)
  const TEST_SCENARIOS = [
    { code: "C1", label: "Cadastro sem nome: pede o nome, nada é enviado", img: "./assets/evidencias/01-cadastro-sem-nome.png", note: "Validação no front impede chamada vazia à API." },
    { code: "C2", label: "Cadastro só com nome, e-mail e senha", img: "./assets/evidencias/02-cadastro-com-nome.png", note: "Idioma removido do cadastro (evita duplicação no onboarding)." },
    { code: "C3", label: "E-mail do código com o selo do Prosa", img: "./assets/evidencias/03-email-codigo.png", note: "Selo refeito em HTML para não virar quadrado preto no Gmail/Mailpit." },
    { code: "C4", label: "Onboarding grava idioma, nível, temas e tempo", img: "./assets/evidencias/04-onboarding-idioma.png", note: "Preferências salvas no banco local para a aluna Ana Souza." },
    { code: "C5", label: "Hoje: “Olá, Ana” e sessão de 10 minutos", img: "./assets/evidencias/06-hoje.png", note: "Saudação usa o nome real do cadastro e exibe régua proporcional a 10 min." },
    { code: "C6", label: "Trocar o tempo em Você atualiza a sessão", img: "./assets/evidencias/07-voce-ajustes.png", note: "Seção Ajustes no topo de Você persiste 10, 20 ou 30 min." },
    { code: "C7", label: "Nome de 1 letra: bloqueado, API 400", img: "./assets/evidencias/08-ajustes-nome.png", note: "Antes gerava erro 500; agora valida 2 a 40 letras com HTTP 400 claro." },
    { code: "C8", label: "Sem tema: Salvar bloqueado, API 400", img: "./assets/evidencias/09-temas-vazio.png", note: "Entrada vazia é travada na interface e também validada na API." },
    { code: "C9", label: "IA real: lição em 2,9 s, 8 cartões, tradução", img: "./assets/evidencias/12-licao-leitura.png", note: "Gemini 3.1 Flash-Lite gerou história A2, 8 cartões e tradução completa." },
    { code: "C10", label: "IA fora do ar (simulada): aviso e Tentar de novo", img: "./assets/evidencias/14-falha-ia-simulada.png", note: "Interceptação 503 provou que o app avisa e não inventa lição falsa." },
    { code: "C11", label: "Par de idiomas igual: API recusa (HTTP 400)", img: "./assets/evidencias/04-onboarding-idioma.png", note: "Estudar um idioma através dele mesmo é bloqueado na regra de negócio." },
  ];
  let selectedTestIdx = 8; // C9 default

  // Slide 12 — 9 Adjustments (M1–M9)
  const ADJUSTMENTS = [
    { id: "M1", before: "O cadastro pedia o idioma e o onboarding perguntava de novo.", after: "Cadastro simplificado: só nome, e-mail e senha." },
    { id: "M2", before: "A saudação usava o começo do e-mail (ex.: ana.souza).", after: "Saudação natural “Olá, Ana”, com o nome do cadastro." },
    { id: "M3", before: "O aluno escolhia 10 minutos e a sessão abria com 20.", after: "Sessão, relógio e etapas seguem o tempo escolhido." },
    { id: "M4", before: "Não dava para mudar o tempo da sessão na aba Você.", after: "Nova seção Ajustes no topo de Você (10 / 20 / 30 min)." },
    { id: "M5", before: "Etapas da régua na tela Hoje ficavam quase invisíveis.", after: "Etapas legíveis com contraste claro e etapa atual destacada." },
    { id: "M6", before: "O selo SVG do e-mail virava um quadrado preto.", after: "Selo reconstruído em HTML puro, fiel à tecla P do app." },
    { id: "M7", before: "Cota de e-mail esgotada devolvia “Internal server error”.", after: "Suporte a outros canais e mensagem de aviso clara." },
    { id: "M8", before: "Nome de 1 letra causava erro 500 inesperado na API.", after: "Regra explícita de 2 a 40 letras com retorno HTTP 400." },
    { id: "M9", before: "Textos da abertura prometiam sempre 20 minutos fixos.", after: "Todos os textos refletem dinamicamente 10, 20 ou 30 min." },
  ];
  let adjStates = ADJUSTMENTS.map(() => "after");

  // Presenter Teleprompter Scripts per Slide
  const PRESENTER_NOTES = [
    {
      part: "PARTE 1 · Abertura, problema e usuário",
      budget: "~25s",
      speech: "“Olá, somos o grupo Prosa: Mateus, Israel, Marcus e Almir. Em 10 minutos vamos mostrar o problema real de quem estuda idioma sozinho, nosso MVP funcionando ao vivo com IA de verdade, os 11 testes realizados e o que ainda precisa evoluir.”",
      cue: "Clique em 1 ou 2 mentores (ex.: Einstein e Curie) para mostrar o elenco e clique em ‘Começar apresentação’.",
    },
    {
      part: "PARTE 1 · Abertura, problema e usuário",
      budget: "~35s",
      speech: "“Quem estuda idioma por conta própria costuma desistir por três motivos claros: conteúdo genérico que gera tédio, pouca retenção porque o vocabulário novo some sem revisão, e falta de tempo para aulas longas.”",
      cue: "Clique nos 3 cartões de dor e depois clique em ‘Estudo solto’ → ‘Com FSRS Prosa (~94%)’ para animar a curva de retenção!",
    },
    {
      part: "PARTE 1 · Abertura, problema e usuário",
      budget: "~35s",
      speech: "“Nosso usuário é o estudante ou profissional autodidata que quer fluência funcional com 10 a 30 minutos por dia. Usamos a aluna fictícia Ana Souza: inglês via português, nível A2, temas Cozinha e Viagens, 10 minutos.”",
      cue: "Clique em ‘20 min’ e depois volte para ‘10 min’ (ou adicione ‘Cinema’) para mostrar o relógio adaptativo recalculando ao vivo.",
    },
    {
      part: "PARTE 2 · MVP, fluxo, papel da IA e integrações",
      budget: "~30s",
      speech: "“A função principal do MVP é a sessão diária personalizada: perfil, par válido, lição gerada pela IA ou cache, história com tradução e áudio, e revisão espaçada. O app tem outras telas da visão da aula 1, mas ficam fora desta avaliação.”",
      cue: "Mantenha objetivo e transparente: destaque a coluna verde ‘Dentro do MVP’ e mencione rapidamente o recorte honesto.",
    },
    {
      part: "PARTE 2 · MVP, fluxo, papel da IA e integrações",
      budget: "~45s",
      speech: "“Nosso fluxo tem 6 etapas: entrada, verificação com Zod, geração na IA, conferência pela API, exibição no app e conferência humana. O ponto chave: entrada vazia é bloqueada antes da IA, e se a IA falhar o app avisa sem inventar lição.”",
      cue: "Clique em ‘▶ Simular Fluxo Completo (200 OK)’ e depois em ‘⛔ Simular Entrada Vazia (400)’ para demonstrar o bloqueio na Etapa 2.",
    },
    {
      part: "PARTE 2 · MVP, fluxo, papel da IA e integrações",
      budget: "~40s",
      speech: "“A IA recebe idioma, nível, unidade e temas de interesse e devolve a lição estruturada em JSON via Gemini 3.1 Flash-Lite, com reserva automática no OpenRouter. A IA não decide sozinha: a API valida formato e glosas antes de gravar.”",
      cue: "Clique em ‘{ } Ver JSON real’ para mostrar o contrato estruturado à banca e clique em ‘OpenRouter’ para mostrar a reserva.",
    },
    {
      part: "PARTE 2 · MVP, fluxo, papel da IA e integrações",
      budget: "~35s",
      speech: "“Aqui separamos com clareza o que é integrado, simulado ou manual. A geração da lição, a validação Zod, a voz neural no navegador e o e-mail são integrados. Só a falha 503 foi simulada nos testes, e a conferência humana é manual.”",
      cue: "Use as pílulas ‘Integrada (4)’, ‘Simulada (1)’ e ‘Manual (1)’ se quiser filtrar e dar ênfase visual a cada categoria.",
    },
    {
      part: "PARTE 3 · Demonstração ao vivo (App)",
      budget: "~3m 30s",
      speech: "“Agora vamos ao aplicativo rodando ao vivo com a aluna fictícia Ana Souza. Vamos mostrar a entrada, o bloqueio sem tema, o ajuste de 10 minutos, a IA gerando a lição em tempo real, os cartões FSRS e a história com tradução e áudio.”",
      cue: "Clique em ‘🚀 Abrir Prosa ao Vivo (127.0.0.1:8081)’. Se precisar copiar login/senha, use os botões Copiar. Se falhar internet, use o botão ‘Plano B’!",
    },
    {
      part: "PARTE 4 · Telas, testes, ajustes e encerramento",
      budget: "~25s",
      speech: "“Estas são as telas capturadas da versão revisada — cadastro enxuto, tela Hoje com o tempo escolhido e Ajustes no topo de Você. Como já vimos ao vivo, passo rápido por aqui.”",
      cue: "Se a demo ao vivo correu bem, passe rápido (~15s). Se usou Plano B, clique nas imagens para ampliar no Lightbox e navegue nas abas.",
    },
    {
      part: "PARTE 4 · Telas, testes, ajustes e encerramento",
      budget: "~30s",
      speech: "“Aqui temos um recorte interativo da saída real que a IA escreveu no teste C9: cartão FSRS com conferência humana, história A2 com vocabulário destacado e tradução, além da tela de tratamento quando simulamos a falha 503.”",
      cue: "Vire o cartão ‘yesterday’, clique em uma palavra destacada (‘cooking’) e clique em ‘⚠️ Simular Falha 503’ para mostrar o tratamento de erro (C10)!",
    },
    {
      part: "PARTE 4 · Telas, testes, ajustes e encerramento",
      budget: "~35s",
      speech: "“Testamos 11 situações completas na versão revisada com IA real e a aluna fictícia Ana Souza — 11 de 11 passaram, somando 381 testes passando na API e 418 no app. Registramos com transparência o desvio de metáforas de física.”",
      cue: "Clique em C8 (Sem tema) ou C10 (Falha 503) na lista para atualizar a foto de evidência real ao lado na frente da banca.",
    },
    {
      part: "PARTE 4 · Telas, testes, ajustes e encerramento",
      budget: "~35s",
      speech: "“O uso real revelou 9 problemas de fluxo e interface, e todos foram corrigidos: tiramos a pergunta duplicada de idioma do cadastro, ajustamos a sessão para obedecer aos 10 minutos escolhidos, corrigimos o selo do e-mail e o erro 400.”",
      cue: "Clique em ‘Mostrar todos: ANTES’ e logo depois em ‘✓ Mostrar todos: AGORA’ para um efeito visual marcante de evolução!",
    },
    {
      part: "PARTE 4 · Telas, testes, ajustes e encerramento",
      budget: "~30s",
      speech: "“Por fim, nossas limitações conhecidas e próximos passos: corrigir o desvio de tema no prompt, validar o idioma do título na API, renovar a chave Groq, configurar um segundo provedor de e-mail e fechar os 5 pontos de contraste.”",
      cue: "Passe o mouse nos itens à esquerda para acender os respectivos próximos passos à direita enquanto fala.",
    },
    {
      part: "PARTE 4 · Encerramento & Perguntas",
      budget: "~15s",
      speech: "“Esse é o Prosa: um problema real, MVP funcionando, IA integrada e validada, e testado com dados fictícios. Muito obrigado! Ficamos à disposição para as perguntas da banca.”",
      cue: "Na hora das perguntas, aperte ‘G’ se quiser abrir o mapa de slides e saltar instantaneamente para qualquer tela de apoio!",
    },
  ];

  // ============================================================
  // 2. TACTILE AUDIO FEEDBACK (WEB AUDIO API — 100% OFFLINE)
  // ============================================================

  function playClick(type) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      if (type === "success") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "error") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.1);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      } else {
        // Soft mechanical keycap tick
        osc.type = "sine";
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
      }
    } catch (_) {
      // Ignore audio errors on restricted environments
    }
  }

  window.toggleSound = function () {
    soundEnabled = !soundEnabled;
    const btn = document.getElementById("btnSound");
    btn.textContent = soundEnabled ? "🔊" : "🔇";
    btn.classList.toggle("active-ctrl", !soundEnabled);
    showToast(soundEnabled ? "Som tátil ativado" : "Som tátil silenciado");
  };

  // ============================================================
  // 3. TOAST HELPER
  // ============================================================

  let toastTimer = null;
  window.showToast = function (msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  };

  window.copyText = function (text, feedback) {
    playClick("success");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(feedback || "Copiado!"));
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(feedback || "Copiado!");
    }
  };

  // ============================================================
  // 4. CORE SLIDE NAVIGATION
  // ============================================================

  function buildFooterDots() {
    const container = document.getElementById("footerDots");
    container.innerHTML = "";
    for (let i = 1; i <= TOTAL_SLIDES; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slide-dot" + (i === currentSlide ? " active" : "");
      dot.title = `Slide ${i}: ${slides[i - 1].dataset.title || ""}`;
      dot.setAttribute("aria-label", `Ir para slide ${i}`);
      dot.onclick = () => goToSlide(i);
      container.appendChild(dot);
    }
  }

  function buildOverviewGrid() {
    const grid = document.getElementById("overviewGrid");
    grid.innerHTML = "";
    slides.forEach((s, idx) => {
      const num = idx + 1;
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "overview-tile" + (num === currentSlide ? " current" : "");
      tile.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span class="pill pill-teal" style="padding:2px 8px; font-size:11px;">Slide ${num}</span>
          <span style="font-size:11px; color:var(--muted); font-family:var(--font-mono);">${PRESENTER_NOTES[idx].budget}</span>
        </div>
        <div style="font-weight:800; font-size:14px; color:var(--ink);">${s.dataset.title}</div>
      `;
      tile.onclick = () => {
        goToSlide(num);
        toggleOverview(false);
      };
      grid.appendChild(tile);
    });
  }

  function updatePresenterView() {
    const note = PRESENTER_NOTES[currentSlide - 1];
    if (!note) return;
    document.getElementById("presenterPartBadge").textContent = note.part;
    document.getElementById("presenterSlideName").textContent = `Slide ${currentSlide}/${TOTAL_SLIDES}`;
    document.getElementById("slideTimeBudget").textContent = note.budget;
    document.getElementById("presenterSpeechText").textContent = note.speech;
    document.getElementById("presenterCueText").textContent = note.cue;
  }

  window.goToSlide = function (num) {
    const clamped = Math.max(1, Math.min(TOTAL_SLIDES, num));
    if (clamped === currentSlide) return;

    playClick("tick");
    const prevEl = slides[currentSlide - 1];
    const nextEl = slides[clamped - 1];

    prevEl.classList.remove("active");
    prevEl.classList.add("exiting");
    setTimeout(() => prevEl.classList.remove("exiting"), 380);

    nextEl.classList.add("active");
    nextEl.scrollTop = 0;
    currentSlide = clamped;

    // Update UI indicators
    document.getElementById("slideCounter").textContent = `${currentSlide} / ${TOTAL_SLIDES}`;
    document.getElementById("topProgressFill").style.width = `${(currentSlide / TOTAL_SLIDES) * 100}%`;

    const dots = document.querySelectorAll(".slide-dot");
    dots.forEach((d, idx) => d.classList.toggle("active", idx + 1 === currentSlide));

    const tiles = document.querySelectorAll(".overview-tile");
    tiles.forEach((t, idx) => t.classList.toggle("current", idx + 1 === currentSlide));

    updatePresenterView();
    window.location.hash = `slide-${currentSlide}`;
  };

  window.nextSlide = function () {
    if (currentSlide < TOTAL_SLIDES) goToSlide(currentSlide + 1);
  };

  window.prevSlide = function () {
    if (currentSlide > 1) goToSlide(currentSlide - 1);
  };

  // ============================================================
  // 5. PRESENTER DRAWER, TIMER, MODALS & FULLSCREEN
  // ============================================================

  window.togglePresenter = function () {
    playClick("tick");
    const open = document.body.classList.toggle("presenter-open");
    document.getElementById("btnPresenter").classList.toggle("active-ctrl", open);
    updatePresenterView();
  };

  function renderTimer() {
    const mins = Math.floor(Math.max(0, timerRemaining) / 60);
    const secs = Math.max(0, timerRemaining) % 60;
    const disp = document.getElementById("timerDisplay");
    disp.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    disp.classList.remove("warn", "danger");
    if (timerRemaining <= 60) disp.classList.add("danger");
    else if (timerRemaining <= 150) disp.classList.add("warn");
  }

  window.toggleTimer = function () {
    playClick("tick");
    const btn = document.getElementById("btnTimerToggle");
    if (timerRunning) {
      clearInterval(timerInterval);
      timerRunning = false;
      btn.textContent = "▶ Retomar";
    } else {
      timerRunning = true;
      btn.textContent = "⏸ Pausar";
      timerInterval = setInterval(() => {
        if (timerRemaining > 0) {
          timerRemaining--;
          renderTimer();
        } else {
          clearInterval(timerInterval);
          timerRunning = false;
          btn.textContent = "Tempo esgotado";
          showToast("⏰ Tempo da apresentação concluído!");
        }
      }, 1000);
    }
  };

  window.resetTimer = function () {
    playClick("tick");
    clearInterval(timerInterval);
    timerRunning = false;
    timerRemaining = timerTotalSeconds;
    document.getElementById("btnTimerToggle").textContent = "▶ Iniciar";
    renderTimer();
  };

  window.setTimerPreset = function (minutes) {
    playClick("tick");
    timerTotalSeconds = minutes * 60;
    document.getElementById("btnMode10").classList.toggle("active", minutes === 10);
    document.getElementById("btnMode5").classList.toggle("active", minutes === 5);
    resetTimer();
    showToast(`Cronômetro ajustado para versão de ${minutes} minutos`);
  };

  window.toggleOverview = function (force) {
    const modal = document.getElementById("overviewModal");
    const shouldOpen = typeof force === "boolean" ? force : !modal.classList.contains("open");
    modal.classList.toggle("open", shouldOpen);
    if (shouldOpen) playClick("tick");
  };

  window.openLightbox = function (src, caption) {
    playClick("tick");
    document.getElementById("lightboxImg").src = src;
    document.getElementById("lightboxCaption").textContent = caption || "";
    document.getElementById("lightboxModal").classList.add("open");
  };

  window.closeLightbox = function () {
    document.getElementById("lightboxModal").classList.remove("open");
  };

  window.toggleFullscreen = function () {
    playClick("tick");
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // ============================================================
  // 6. SLIDE 1 — CLICKABLE MENTORS
  // ============================================================

  document.querySelectorAll("#castGrid .cast-card").forEach((card) => {
    card.addEventListener("click", () => {
      playClick("tick");
      document.querySelectorAll("#castGrid .cast-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      const m = MENTORS[card.dataset.mentor];
      if (m) {
        document.getElementById("mentorRoleTag").textContent = m.role;
        document.getElementById("mentorQuoteText").textContent = m.quote;
      }
    });
  });

  // ============================================================
  // 7. SLIDE 2 — PAIN CARDS + RETENTION CURVE
  // ============================================================

  document.querySelectorAll("#problemGrid .problem-card").forEach((card) => {
    card.addEventListener("click", () => {
      playClick("tick");
      document.querySelectorAll("#problemGrid .problem-card").forEach((c) => c.classList.remove("active-pain"));
      card.classList.add("active-pain");
    });
  });

  window.setRetentionMode = function (withFsrs) {
    playClick(withFsrs ? "success" : "tick");
    const btnNo = document.getElementById("btnCurveNoSrs");
    const btnYes = document.getElementById("btnCurveFsrs");
    const badge = document.getElementById("curvePercentBadge");
    const decay = document.getElementById("curveDecay");
    const fsrs = document.getElementById("curveFsrs");
    const dot1 = document.getElementById("revDot1");
    const dot2 = document.getElementById("revDot2");

    if (withFsrs) {
      btnYes.className = "t-btn t-btn-sm t-btn-primary";
      btnNo.className = "t-btn t-btn-sm t-btn-secondary";
      badge.textContent = "94% retido (FSRS)";
      badge.style.color = "#5EEAD4";
      fsrs.style.opacity = "1";
      fsrs.style.strokeWidth = "3.5";
      decay.style.opacity = "0.35";
      dot1.style.opacity = "1";
      dot2.style.opacity = "1";
    } else {
      btnNo.className = "t-btn t-btn-sm t-btn-danger";
      btnYes.className = "t-btn t-btn-sm t-btn-secondary";
      badge.textContent = "22% retido (sem revisão)";
      badge.style.color = "#FB7185";
      fsrs.style.opacity = "0.18";
      decay.style.opacity = "1";
      decay.style.strokeWidth = "3.5";
      dot1.style.opacity = "0.2";
      dot2.style.opacity = "0.2";
    }
  };

  // ============================================================
  // 8. SLIDE 3 — ADAPTIVE CLOCK & THEME SIMULATOR
  // ============================================================

  function renderUserSimulator() {
    const themesArr = Array.from(simThemes);
    const themeStr = themesArr.length > 0 ? themesArr.join(" e ") : "selecione ao menos 1 tema";

    document.getElementById("anaThemeSummary").textContent = themeStr;
    document.getElementById("anaTimeSummary").textContent = `${simMinutes} minutos por dia`;
    document.getElementById("simSessionHeadline").textContent = `${simMinutes} minutos de prosa`;
    document.getElementById("simTotalClock").textContent = `${simMinutes}:00 total`;
    document.getElementById("simSessionDesc").innerHTML = `História inédita sobre <strong>${themeStr}</strong>, 6 a 8 cartões de vocabulário FSRS, tradução completa em português, áudio neural e pergunta de diário.`;

    // Proportional adaptive minutes matching Prosa logic
    const mem = +(simMinutes * 0.14).toFixed(1);
    const lis = +(simMinutes * 0.16).toFixed(1);
    const read = +(simMinutes * 0.36).toFixed(1);
    const jour = +(simMinutes * 0.26).toFixed(1);
    const note = +(simMinutes - mem - lis - read - jour).toFixed(1);

    const fmt = (n) => `${String(n).replace(".", ",")} min`;
    document.getElementById("valMem").textContent = fmt(mem);
    document.getElementById("valLis").textContent = fmt(lis);
    document.getElementById("valRead").textContent = fmt(read);
    document.getElementById("valJour").textContent = fmt(jour);
    document.getElementById("valNote").textContent = fmt(note);
  }

  document.querySelectorAll("#timeChips .choice-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      playClick("tick");
      document.querySelectorAll("#timeChips .choice-chip").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      simMinutes = Number(btn.dataset.minutes);
      renderUserSimulator();
    });
  });

  document.querySelectorAll("#themeChips .choice-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.theme;
      if (simThemes.has(t)) {
        if (simThemes.size === 1) {
          playClick("error");
          showToast("Mínimo de 1 tema obrigatório (validação do MVP!)");
          return;
        }
        simThemes.delete(t);
        btn.classList.remove("selected");
      } else {
        simThemes.add(t);
        btn.classList.add("selected");
      }
      playClick("tick");
      renderUserSimulator();
    });
  });

  // ============================================================
  // 9. SLIDE 5 — PIPELINE SIMULATOR (6 STAGES + FAULT INJECTION)
  // ============================================================

  function clearPipelineTimers() {
    pipelineTimerIds.forEach((id) => clearTimeout(id));
    pipelineTimerIds = [];
    document.querySelectorAll("#pipelineRow .pipe-node").forEach((n) => {
      n.classList.remove("is-running", "is-ok", "is-error");
    });
    document.querySelectorAll(".guard-pill").forEach((g) => g.classList.remove("highlighted"));
  }

  function setSimLog(text, httpTag, status) {
    document.getElementById("simLogText").textContent = text;
    document.getElementById("simHttpTag").textContent = httpTag;
    const dot = document.getElementById("simDot");
    dot.classList.remove("err", "warn");
    if (status === "err") dot.classList.add("err");
    else if (status === "warn") dot.classList.add("warn");
  }

  window.inspectPipelineStep = function (stepNum) {
    playClick("tick");
    clearPipelineTimers();
    const node = document.querySelector(`#pipelineRow .pipe-node[data-step="${stepNum}"]`);
    if (node) node.classList.add("is-running");
    const info = {
      1: "Etapa 1 (App): Ana informa inglês via português, A2, Cozinha e Viagens, 10 min.",
      2: "Etapa 2 (API + Zod): valida token de sessão, tema não vazio e par de idiomas diferente.",
      3: "Etapa 3 (IA): API chama Gemini 3.1 Flash-Lite; em falha, tenta OpenRouter automaticamente.",
      4: "Etapa 4 (API): valida JSON com Zod e confere se as glosas estão no idioma de apoio.",
      5: "Etapa 5 (App): renderiza cartões FSRS, história A2, tradução e síntese de voz neural.",
      6: "Etapa 6 (Humano): o aluno avalia cada cartão (Errei / Difícil / Bom / Fácil).",
    };
    setSimLog(info[stepNum], `ETAPA ${stepNum}/6`, "ok");
  };

  window.runPipelineSim = function (mode) {
    clearPipelineTimers();
    playClick("tick");
    const nodes = (step) => document.querySelector(`#pipelineRow .pipe-node[data-step="${step}"]`);

    const scenarios = {
      happy: [
        { delay: 0, step: 1, cls: "is-running", log: "[1/6] App envia perfil de Ana (EN/PT, A2, Cozinha & Viagens, 10m)...", tag: "POST /lesson", st: "ok" },
        { delay: 500, step: 1, cls: "is-ok" },
        { delay: 500, step: 2, cls: "is-running", log: "[2/6] API + Zod: sessão válida, temas preenchidos, par EN≠PT aprovado.", tag: "VALIDADO", st: "ok" },
        { delay: 1050, step: 2, cls: "is-ok" },
        { delay: 1050, step: 3, cls: "is-running", log: "[3/6] Gemini 3.1 Flash-Lite gerou história A2 + 8 cartões em 2,9s...", tag: "IA 2,9s", st: "ok" },
        { delay: 1700, step: 3, cls: "is-ok" },
        { delay: 1700, step: 4, cls: "is-running", log: "[4/6] API conferiu formato JSON (Zod) e idioma PT-BR das glosas.", tag: "CONFERIDO", st: "ok" },
        { delay: 2250, step: 4, cls: "is-ok" },
        { delay: 2250, step: 5, cls: "is-running", log: "[5/6] App exibe cartões FSRS, leitura, tradução e áudio neural local.", tag: "200 OK", st: "ok" },
        { delay: 2800, step: 5, cls: "is-ok" },
        { delay: 2800, step: 6, cls: "is-running", log: "[6/6] ✓ Conferência humana ativa: Ana avalia cada cartão da sessão!", tag: "SUCESSO", st: "ok", snd: "success" },
      ],
      empty: [
        { delay: 0, step: 1, cls: "is-running", log: "[1/6] Tentativa de salvar perfil com lista de temas vazia []...", tag: "PATCH /prefs", st: "warn" },
        { delay: 550, step: 1, cls: "is-ok" },
        { delay: 550, step: 2, cls: "is-error", log: "[2/6] ⛔ BLOQUEADO ANTES DA IA: Zod rejeita entrada sem tema (HTTP 400). Custo de IA = R$ 0.", tag: "HTTP 400", st: "err", guard: "guard400", snd: "error" },
      ],
      down: [
        { delay: 0, step: 1, cls: "is-running", log: "[1/6] Ana toca em ‘Começar a sessão de hoje’...", tag: "POST /lesson", st: "ok" },
        { delay: 450, step: 1, cls: "is-ok" },
        { delay: 450, step: 2, cls: "is-ok", log: "[2/6] Entrada validada pela API.", tag: "VALIDADO", st: "ok" },
        { delay: 900, step: 3, cls: "is-error", log: "[3/6] ⚠️ IA indisponível (503). App exibe ‘A lição não abriu’ + botão ‘Tentar de novo’.", tag: "HTTP 503", st: "err", guard: "guard503", snd: "error" },
      ],
      badjson: [
        { delay: 0, step: 1, cls: "is-ok" },
        { delay: 0, step: 2, cls: "is-ok" },
        { delay: 0, step: 3, cls: "is-running", log: "[3/6] IA respondeu texto fora do contrato JSON esperado...", tag: "RETRY 1/1", st: "warn" },
        { delay: 750, step: 3, cls: "is-ok" },
        { delay: 750, step: 4, cls: "is-error", log: "[4/6] 🔄 API pediu nova versão 1x; persistindo inválido, recusa (HTTP 502) e não inventa lição.", tag: "HTTP 502", st: "err", guard: "guard502", snd: "error" },
      ],
    };

    const seq = scenarios[mode] || scenarios.happy;
    seq.forEach((ev) => {
      const id = setTimeout(() => {
        const el = nodes(ev.step);
        if (el) {
          el.classList.remove("is-running", "is-ok", "is-error");
          el.classList.add(ev.cls);
        }
        if (ev.log) setSimLog(ev.log, ev.tag, ev.st);
        if (ev.guard) {
          const g = document.getElementById(ev.guard);
          if (g) g.classList.add("highlighted");
        }
        if (ev.snd) playClick(ev.snd);
      }, ev.delay);
      pipelineTimerIds.push(id);
    });
  };

  // ============================================================
  // 10. SLIDE 6 — AI PROVIDERS & JSON INSPECTOR
  // ============================================================

  window.selectProvider = function (prov) {
    playClick("tick");
    document.querySelectorAll(".provider-row").forEach((r) => {
      r.classList.toggle("selected-prov", r.dataset.prov === prov);
    });
    const msgs = {
      gemini: "Primário: Gemini 3.1 Flash-Lite — lição A2 gerada em 2,9s nos testes reais (C9).",
      openrouter: "Reserva automática #1: OpenRouter (GPT-4o mini) entra sozinho se o Gemini falhar.",
      groq: "Reserva #2: Groq (Llama 3.3 70B) — mapeado como pendência para renovação de chave.",
    };
    showToast(msgs[prov]);
  };

  let jsonExpanded = false;
  window.toggleJsonView = function () {
    playClick("tick");
    jsonExpanded = !jsonExpanded;
    document.getElementById("jsonSummaryView").style.display = jsonExpanded ? "none" : "block";
    document.getElementById("jsonCodeView").style.display = jsonExpanded ? "block" : "none";
    document.getElementById("toggleJsonBtn").textContent = jsonExpanded ? "☰ Ver resumo" : "{ } Ver JSON real";
  };

  // ============================================================
  // 11. SLIDE 7 — INTEGRATIONS FILTER
  // ============================================================

  document.querySelectorAll("#intFilterBar .choice-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      playClick("tick");
      document.querySelectorAll("#intFilterBar .choice-chip").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      const filter = btn.dataset.filter;
      document.querySelectorAll("#intTableBody .int-row").forEach((row) => {
        const show = filter === "all" || row.dataset.type === filter;
        row.classList.toggle("hidden-row", !show);
      });
    });
  });

  // ============================================================
  // 12. SLIDE 8 — LIVE DEMO CHECKLIST
  // ============================================================

  window.toggleDemoStep = function (el) {
    const isDone = el.classList.toggle("done");
    playClick(isDone ? "success" : "tick");
    const badge = el.querySelector(".num-badge");
    const idx = Array.from(el.parentElement.children).indexOf(el) + 1;
    badge.textContent = isDone ? "✓" : String(idx);
    const totalDone = document.querySelectorAll("#demoChecklist .demo-step-item.done").length;
    document.getElementById("demoProgressPill").textContent = `${totalDone} / 6 concluídos`;
  };

  // ============================================================
  // 13. SLIDE 9 — GALLERY TABS
  // ============================================================

  function renderGallery(tabKey) {
    const grid = document.getElementById("galleryGrid");
    const items = GALLERIES[tabKey] || GALLERIES.main;
    grid.innerHTML = items
      .map(
        (it) => `
      <div class="shot-card" onclick="openLightbox('${it.src}', '${it.caption.replace(/'/g, "\\'")}')">
        <div class="shot-frame">
          <img src="${it.src}" alt="${it.caption}" />
        </div>
        <div class="shot-caption">
          <span>${it.caption}</span>
          <span style="color:var(--primary); font-size:12px;">🔍 Ampliar</span>
        </div>
      </div>`
      )
      .join("");
  }

  document.querySelectorAll("#galleryTabs .choice-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      playClick("tick");
      document.querySelectorAll("#galleryTabs .choice-chip").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      renderGallery(btn.dataset.gallery);
    });
  });

  // ============================================================
  // 14. SLIDE 10 — MINI-PROSA INTERACTIVE SANDBOX
  // ============================================================

  function renderMiniCard() {
    const card = MINI_CARDS[currentMiniCardIdx];
    document.getElementById("miniFlipCard").classList.remove("flipped");
    document.getElementById("fcCounter").textContent = `Cartão ${currentMiniCardIdx + 1} / ${MINI_CARDS.length}`;
    document.getElementById("fcFront").textContent = card.front;
    document.getElementById("fcBack").textContent = card.back;
    document.getElementById("fcContext").textContent = card.context;
  }

  window.flipFlashcard = function () {
    playClick("tick");
    document.getElementById("miniFlipCard").classList.toggle("flipped");
  };

  window.rateMiniCard = function (label) {
    playClick("success");
    showToast(`Conferência humana registrada: ${label}`);
    currentMiniCardIdx = (currentMiniCardIdx + 1) % MINI_CARDS.length;
    renderMiniCard();
  };

  document.querySelectorAll(".gloss-word").forEach((span) => {
    span.addEventListener("click", () => {
      playClick("tick");
      document.querySelectorAll(".gloss-word").forEach((s) => s.classList.remove("active-gloss"));
      span.classList.add("active-gloss");
      document.getElementById("glossPopover").innerHTML = `
        <span><strong>${span.dataset.word}</strong> → <span style="color:var(--primary-ink); font-weight:800;">${span.dataset.pt}</span></span>
        <span class="pill pill-green" style="padding:2px 8px; font-size:11px;">Glosa PT-BR validada</span>
      `;
    });
  });

  let translationVisible = false;
  window.toggleStoryTranslation = function () {
    playClick("tick");
    translationVisible = !translationVisible;
    document.getElementById("storyPortuguese").style.display = translationVisible ? "block" : "none";
    document.getElementById("btnToggleTranslation").textContent = translationVisible ? "🙈 Ocultar tradução" : "🌐 Ver a tradução";
  };

  window.toggleSandboxFailure = function () {
    sandboxFailureMode = !sandboxFailureMode;
    playClick(sandboxFailureMode ? "error" : "success");
    document.getElementById("sandboxNormal").style.display = sandboxFailureMode ? "none" : "grid";
    document.getElementById("sandboxFailure").style.display = sandboxFailureMode ? "block" : "none";
    document.getElementById("toggleFailureDemoBtn").textContent = sandboxFailureMode ? "✓ Voltar à lição gerada" : "⚠️ Simular Falha 503";
  };

  // ============================================================
  // 15. SLIDE 11 — 11 TEST SCENARIOS EXPLORER
  // ============================================================

  function renderTests() {
    const list = document.getElementById("testList");
    list.innerHTML = TEST_SCENARIOS.map(
      (t, idx) => `
      <div class="test-row ${idx === selectedTestIdx ? "selected-test" : ""}" onclick="selectTest(${idx})">
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="test-code">${t.code}</span>
          <span style="color:var(--ink); font-weight:600;">${t.label}</span>
        </div>
        <span class="test-pass">✓</span>
      </div>`
    ).join("");
    updateSelectedTestPanel();
  }

  function updateSelectedTestPanel() {
    const t = TEST_SCENARIOS[selectedTestIdx];
    document.getElementById("selectedTestTitle").textContent = `${t.code} · ${t.label}`;
    document.getElementById("selectedTestImg").src = t.img;
    document.getElementById("selectedTestNote").textContent = t.note;
  }

  window.selectTest = function (idx) {
    playClick("tick");
    selectedTestIdx = idx;
    renderTests();
  };

  window.openCurrentTestLightbox = function () {
    const t = TEST_SCENARIOS[selectedTestIdx];
    openLightbox(t.img, `${t.code} — ${t.label}`);
  };

  // ============================================================
  // 16. SLIDE 12 — BEFORE / AFTER 9 ADJUSTMENTS
  // ============================================================

  function renderAdjustments() {
    const grid = document.getElementById("adjGrid");
    grid.innerHTML = ADJUSTMENTS.map((a, idx) => {
      const isBefore = adjStates[idx] === "before";
      return `
        <div class="adj-card ${isBefore ? "show-before" : "show-after"}" onclick="toggleAdjustment(${idx})">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-family:var(--font-mono); font-weight:800; font-size:12px; color:${isBefore ? "var(--danger)" : "var(--primary-ink)"};">${a.id}</span>
            <span class="pill ${isBefore ? "pill-danger" : "pill-green"}" style="padding:2px 8px; font-size:10.5px;">
              ${isBefore ? "ANTES (problema)" : "✓ AGORA (corrigido)"}
            </span>
          </div>
          <div style="font-size:13.5px; line-height:1.45; font-weight:${isBefore ? "600" : "700"}; color:${isBefore ? "#7F1D1D" : "var(--ink)"};">
            ${isBefore ? a.before : a.after}
          </div>
        </div>
      `;
    }).join("");
  }

  window.toggleAdjustment = function (idx) {
    playClick("tick");
    adjStates[idx] = adjStates[idx] === "after" ? "before" : "after";
    renderAdjustments();
  };

  window.setAllAdjustments = function (mode) {
    playClick(mode === "after" ? "success" : "error");
    adjStates = ADJUSTMENTS.map(() => mode);
    renderAdjustments();
  };

  // ============================================================
  // 17. SLIDE 13 — LIMITATIONS LINKED TO NEXT STEPS
  // ============================================================

  window.highlightLimitation = function (linkIdx) {
    document.querySelectorAll("[data-link]").forEach((el) => {
      el.classList.toggle("linked-active", Number(el.dataset.link) === linkIdx);
    });
    document.querySelectorAll("[data-step-link]").forEach((el) => {
      el.classList.toggle("linked-active", Number(el.dataset.stepLink) === linkIdx);
    });
  };

  // ============================================================
  // 18. KEYBOARD & TOUCH NAVIGATION
  // ============================================================

  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

    const overviewOpen = document.getElementById("overviewModal").classList.contains("open");
    const lbOpen = document.getElementById("lightboxModal").classList.contains("open");

    if (e.key === "Escape") {
      if (lbOpen) closeLightbox();
      else if (overviewOpen) toggleOverview(false);
      return;
    }

    if (overviewOpen || lbOpen) return;

    if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && e.target === document.body)) {
      e.preventDefault();
      nextSlide();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      prevSlide();
    } else if (e.key === "Home") {
      goToSlide(1);
    } else if (e.key === "End") {
      goToSlide(TOTAL_SLIDES);
    } else if (e.key === "p" || e.key === "P") {
      togglePresenter();
    } else if (e.key === "g" || e.key === "G") {
      toggleOverview();
    } else if (e.key === "f" || e.key === "F") {
      toggleFullscreen();
    } else if (e.key === "m" || e.key === "M") {
      toggleSound();
    } else if (e.key === "d" || e.key === "D") {
      window.open("http://127.0.0.1:8081", "_blank", "noopener");
    }
  });

  // Basic touch swipe support
  let touchStartX = 0;
  document.getElementById("deckStage").addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );
  document.getElementById("deckStage").addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 65) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }
    },
    { passive: true }
  );

  // ============================================================
  // 19. INITIALIZATION
  // ============================================================

  buildFooterDots();
  buildOverviewGrid();
  renderUserSimulator();
  renderGallery("main");
  renderMiniCard();
  renderTests();
  renderAdjustments();
  highlightLimitation(0);
  updatePresenterView();
  renderTimer();

  // Support URL hash like #slide-5
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  if (hashMatch) {
    const target = Number(hashMatch[1]);
    if (target >= 1 && target <= TOTAL_SLIDES) {
      goToSlide(target);
    }
  }
})();
