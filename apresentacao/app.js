/* ============================================================
   PROSA — Apresentação Interativa + App Ao Vivo (6 Slides)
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

  // Live App Stage State
  let liveAppUrl = "http://127.0.0.1:8081/?present=1";
  let liveApiUrl = "http://127.0.0.1:3000/health";
  let stageExpanded = false;
  let planBActive = false;

  // Presenter Timer State (8 min default: ~3m slides + ~4.5m live app)
  let timerTotalSeconds = 480;
  let timerRemaining = 480;
  let timerRunning = false;
  let timerInterval = null;

  // Slide 1 — Mentors Data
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

  // Slide 2 — Pain Responses & Simulator
  const PAIN_RESPONSES = [
    "História inédita gerada pela IA a cada dia nos temas que o aluno escolheu (ex.: Cozinha e Viagens), no nível CEFR exato.",
    "Revisão espaçada (FSRS) ligada diretamente às 6–8 palavras extraídas da história — revisando só no momento certo.",
    "Meta realista de 10, 20 ou 30 minutos por dia com relógio adaptativo que recalcula o peso de cada etapa.",
  ];
  let simMinutes = 10;
  let simThemes = new Set(["Cozinha", "Viagens"]);

  // Slide 4 — Plan B Sandbox Flashcards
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

  // Slide 5 — 11 Real Test Scenarios (C1–C11)
  const TEST_SCENARIOS = [
    { code: "C1", label: "Cadastro sem nome: bloqueia envio", img: "./assets/evidencias/01-cadastro-sem-nome.png", note: "Validação no front impede chamada vazia à API." },
    { code: "C2", label: "Cadastro só nome, e-mail e senha", img: "./assets/evidencias/02-cadastro-com-nome.png", note: "Idioma removido do cadastro (evita duplicação no onboarding)." },
    { code: "C3", label: "E-mail do código com selo HTML", img: "./assets/evidencias/03-email-codigo.png", note: "Selo refeito em HTML para não virar quadrado preto." },
    { code: "C4", label: "Onboarding grava idioma/nível/temas", img: "./assets/evidencias/04-onboarding-idioma.png", note: "Preferências salvas no Postgres local para Ana Souza." },
    { code: "C5", label: "Hoje: “Olá, Ana” e sessão de 10 min", img: "./assets/evidencias/06-hoje.png", note: "Saudação nominal e régua calibrada em 10 min." },
    { code: "C6", label: "Trocar tempo em Você atualiza sessão", img: "./assets/evidencias/07-voce-ajustes.png", note: "Seção Ajustes no topo de Você persiste 10, 20 ou 30 min." },
    { code: "C7", label: "Nome de 1 letra: bloqueado (400)", img: "./assets/evidencias/08-ajustes-nome.png", note: "Antes gerava erro 500; agora valida 2 a 40 letras com HTTP 400." },
    { code: "C8", label: "Sem tema: Salvar travado (400)", img: "./assets/evidencias/09-temas-vazio.png", note: "Entrada vazia travada na UI e validada com Zod na API." },
    { code: "C9", label: "IA real: lição em 2,9 s, 8 cartões", img: "./assets/evidencias/12-licao-leitura.png", note: "Gemini 3.1 Flash-Lite gerou história A2, 8 cartões e tradução." },
    { code: "C10", label: "IA off (simulada): aviso + Tentar", img: "./assets/evidencias/14-falha-ia-simulada.png", note: "Interceptação 503 provou que o app não inventa lição falsa." },
    { code: "C11", label: "Par de idiomas igual: recusa (400)", img: "./assets/evidencias/04-onboarding-idioma.png", note: "Regra de negócio bloqueia estudar idioma por ele mesmo." },
  ];
  let selectedTestIdx = 8; // C9 default

  // Slide 5 — 9 Adjustments (M1–M9)
  const ADJUSTMENTS = [
    { id: "M1", before: "Cadastro pedia o idioma e o onboarding perguntava de novo.", after: "Cadastro enxuto: só nome, e-mail e senha." },
    { id: "M2", before: "Saudação usava o começo do e-mail (ana.souza).", after: "Saudação natural “Olá, Ana”, com nome real." },
    { id: "M3", before: "Aluno escolhia 10 min e a sessão abria com 20.", after: "Sessão, relógio e etapas seguem o tempo escolhido." },
    { id: "M4", before: "Não dava para mudar o tempo na aba Você.", after: "Seção Ajustes no topo de Você (10 / 20 / 30 min)." },
    { id: "M5", before: "Etapas da régua em Hoje ficavam quase invisíveis.", after: "Etapas legíveis com contraste claro e destaque." },
    { id: "M6", before: "Selo SVG do e-mail virava um quadrado preto.", after: "Selo reconstruído em HTML puro, fiel à tecla P." },
    { id: "M7", before: "Cota de e-mail esgotada devolvia erro 500.", after: "Suporte a outros canais e aviso claro ao aluno." },
    { id: "M8", before: "Nome de 1 letra causava erro 500 na API.", after: "Regra de 2 a 40 letras com retorno HTTP 400." },
    { id: "M9", before: "Textos da abertura prometiam 20 min fixos.", after: "Textos refletem dinamicamente 10, 20 ou 30 min." },
  ];
  let adjStates = ADJUSTMENTS.map(() => "after");

  // Presenter Teleprompter Scripts (6 Slides — App-First)
  const PRESENTER_NOTES = [
    {
      part: "BLOCO 1 · Abertura rápida",
      budget: "~25s",
      speech: "“Olá! Somos o grupo Prosa: Mateus, Israel, Marcus e Almir. Seguindo o pedido de ir direto ao ponto, reduzimos os slides para focar na aplicação rodando ao vivo com IA integrada — em 3 slides explicamos o problema e a arquitetura, e já abrimos o Prosa real na tela.”",
      cue: "Clique em Einstein/Curie se quiser dar vida à capa, confirme os LEDs verdes da API/App e avance.",
    },
    {
      part: "BLOCO 2 · Problema, Aluna & Recorte",
      budget: "~45s",
      speech: "“Autodidatas desistem por conteúdo genérico, falta de revisão e pouco tempo. No Prosa, a IA gera histórias nos temas da aluna fictícia Ana Souza (EN via PT, nível A2), ligadas à revisão espaçada FSRS e a um relógio que se adapta a 10, 20 ou 30 minutos.”",
      cue: "Clique em ‘Sem revisão’ → ‘⚡ FSRS (~94%)’ e clique em ‘20 min’ → ‘10 min’ para mostrar o relógio recalculando ao vivo.",
    },
    {
      part: "BLOCO 3 · Arquitetura & Guardrails",
      budget: "~50s",
      speech: "“A IA não decide sozinha: a entrada passa por Zod, vai ao Gemini 3.1 Flash-Lite com reserva automática no OpenRouter, volta em JSON validado e a conferência final é do aluno. Entrada vazia trava antes da IA (400), e se a IA cair (503) o app avisa sem inventar lição.”",
      cue: "Clique em ‘▶ Fluxo OK (200)’, depois em ‘⛔ Vazio (400)’ e clique em ‘{ } Ver JSON real’ para mostrar o contrato.",
    },
    {
      part: "BLOCO 4 · 🚀 PROSA AO VIVO (PALCO PRINCIPAL)",
      budget: "~4m 30s",
      speech: "“Agora vamos rodar a aplicação direto aqui na tela com a aluna fictícia Ana Souza: vamos mostrar o bloqueio sem tema, o ajuste de 10 minutos e, ao começar a sessão, o popup de personalização ao vivo — professor, pode até sugerir um tema na hora para a IA criar a lição! E na escrita usamos o texto pronto para mostrar a avaliação sem perder tempo digitando.”",
      cue: "Use o popup ‘Sobre o que você quer estudar hoje?’ com 1 cenário da plateia! Na etapa Escrever, clique em ‘📝 Resposta limpa’ ou ‘🔧 Com 1 erro A2’ aqui na lateral e dê Ctrl+V.",
    },
    {
      part: "BLOCO 5 · Provas Reais (Testes & Ajustes)",
      budget: "~45s",
      speech: "“Para fechar com evidências: rodamos 11 cenários com IA real e todos passaram (11/11), somando 381 testes na API e 418 no app. E o uso real revelou 9 problemas de fluxo e interface — todos corrigidos nesta versão.”",
      cue: "Mostre 1 evidência rápida (ex.: C10 falha 503), depois clique na aba ‘✨ 9 Ajustes’ e clique em ‘ANTES’ → ‘AGORA’!",
    },
    {
      part: "BLOCO 6 · Limitações & Perguntas",
      budget: "~30s",
      speech: "“Com total transparência, ainda temos 4 pontos no roadmap: reforçar o prompt para não misturar metáforas de física, validar o idioma do título na API, renovar a chave Groq + segundo e-mail e fechar os 5 pontos de contraste. Obrigado — ficamos abertos às perguntas!”",
      cue: "Passe o mouse nos itens à esquerda para acender os próximos passos. Se a banca pedir para ver algo no app, clique em ‘🚀 Voltar ao App Ao Vivo’!",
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
  // 3. TOAST & CLIPBOARD HELPERS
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
  // 4. LIVE SERVER HEALTH CHECK (API 3000 + APP 8081)
  // ============================================================

  async function probeEndpoint(url) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1600);
    try {
      await fetch(url, { mode: "no-cors", cache: "no-store", signal: controller.signal });
      clearTimeout(timeoutId);
      return true;
    } catch (_) {
      clearTimeout(timeoutId);
      return false;
    }
  }

  window.checkLiveServers = async function (notify) {
    const apiEl = document.getElementById("heroApiStatus");
    const appEl = document.getElementById("heroAppStatus");
    const stagePill = document.getElementById("stageStatusPill");
    const offlineBar = document.getElementById("offlineHintBar");
    const offlineLabel = document.getElementById("offlineUrlLabel");

    const [apiOk, appOk] = await Promise.all([
      probeEndpoint(liveApiUrl),
      probeEndpoint(liveAppUrl),
    ]);

    if (apiEl) {
      apiEl.innerHTML = `<span class="pulse-dot ${apiOk ? "online" : "offline"}"></span><span>API (3000): ${apiOk ? "online" : "offline"}</span>`;
    }
    if (appEl) {
      appEl.innerHTML = `<span class="pulse-dot ${appOk ? "online" : "offline"}"></span><span>App: ${appOk ? "pronto ao vivo" : "aguardando servidor"}</span>`;
    }
    if (stagePill) {
      stagePill.className = "pill " + (appOk ? "pill-green" : "pill-amber");
      stagePill.textContent = appOk ? "● App Online" : "● Servidor Offline";
    }
    if (offlineBar) {
      offlineBar.style.display = !appOk && !planBActive ? "flex" : "none";
      if (offlineLabel) offlineLabel.textContent = liveAppUrl;
    }
    if (notify) {
      playClick(appOk ? "success" : "tick");
      showToast(appOk ? "Servidor do Prosa online e pronto!" : "App local não detectado — você pode subir o servidor ou usar o Plano B.");
    }
  };

  // ============================================================
  // 5. CORE SLIDE NAVIGATION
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
          <span class="pill ${num === 4 ? "pill-amber" : "pill-teal"}" style="padding:2px 8px; font-size:11px;">Slide ${num}</span>
          <span style="font-size:11px; color:var(--muted); font-family:var(--font-mono);">${PRESENTER_NOTES[idx].budget}</span>
        </div>
        <div style="font-weight:800; font-size:14.5px; color:var(--ink);">${s.dataset.title}</div>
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

    document.getElementById("slideCounter").textContent = `${currentSlide} / ${TOTAL_SLIDES}`;
    document.getElementById("topProgressFill").style.width = `${(currentSlide / TOTAL_SLIDES) * 100}%`;

    const footerLiveBtn = document.getElementById("btnFooterLive");
    if (footerLiveBtn) footerLiveBtn.classList.toggle("active-ctrl", currentSlide === 4);

    document.querySelectorAll(".slide-dot").forEach((d, idx) => d.classList.toggle("active", idx + 1 === currentSlide));
    document.querySelectorAll(".overview-tile").forEach((t, idx) => t.classList.toggle("current", idx + 1 === currentSlide));

    updatePresenterView();
    window.location.hash = `slide-${currentSlide}`;
    if (currentSlide === 4) {
      checkLiveServers(false);
    }
  };

  window.nextSlide = function () {
    if (currentSlide < TOTAL_SLIDES) goToSlide(currentSlide + 1);
  };

  window.prevSlide = function () {
    if (currentSlide > 1) goToSlide(currentSlide - 1);
  };

  // ============================================================
  // 6. PRESENTER DRAWER, TIMER, MODALS & FULLSCREEN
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
    document.getElementById("btnMode8").classList.toggle("active", minutes === 8);
    document.getElementById("btnMode5").classList.toggle("active", minutes === 5);
    resetTimer();
    showToast(`Cronômetro ajustado para ${minutes} minutos`);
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
  // 7. SLIDE 1 — CLICKABLE MENTORS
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
  // 8. SLIDE 2 — PAIN TABS, FSRS CURVE, SCOPE DRAWER & SIMULATOR
  // ============================================================

  window.toggleOutScopeBox = function () {
    playClick("tick");
    const box = document.getElementById("scopeDrawer");
    const btn = document.getElementById("btnToggleOutScope");
    const visible = box.style.display === "none";
    box.style.display = visible ? "grid" : "none";
    btn.textContent = visible ? "✕ Ocultar recorte" : "📋 Ver recorte do MVP";
  };

  document.querySelectorAll("#problemGrid .pain-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      playClick("tick");
      document.querySelectorAll("#problemGrid .pain-tab").forEach((t) => t.classList.remove("active-pain"));
      tab.classList.add("active-pain");
      const idx = Number(tab.dataset.pain);
      document.getElementById("painResponseText").textContent = PAIN_RESPONSES[idx] || PAIN_RESPONSES[0];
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
      dot1.style.opacity = "0.2";
      dot2.style.opacity = "0.2";
    }
  };

  function renderUserSimulator() {
    const themesArr = Array.from(simThemes);
    const themeStr = themesArr.length > 0 ? themesArr.join(" e ") : "selecione ao menos 1 tema";

    document.getElementById("anaThemeSummary").textContent = themeStr;
    document.getElementById("simSessionHeadline").textContent = `${simMinutes} minutos de prosa`;
    document.getElementById("simTotalClock").textContent = `${simMinutes}:00 total`;
    document.getElementById("simSessionDesc").innerHTML = `História inédita sobre <strong>${themeStr}</strong>, 6 a 8 cartões FSRS, tradução em português, áudio neural e diário.`;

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
          showToast("Mínimo de 1 tema obrigatório (validação real do MVP!)");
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
  // 9. SLIDE 3 — PIPELINE SIMULATOR + AI/INTEGRATIONS SUBTABS
  // ============================================================

  function clearPipelineTimers() {
    pipelineTimerIds.forEach((id) => clearTimeout(id));
    pipelineTimerIds = [];
    document.querySelectorAll("#pipelineRow .pipe-node").forEach((n) => {
      n.classList.remove("is-running", "is-ok", "is-error");
    });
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
      2: "Etapa 2 (API + Zod): valida token de sessão, tema não vazio e par de idiomas válido.",
      3: "Etapa 3 (IA): API chama Gemini 3.1 Flash-Lite; em falha, aciona OpenRouter automaticamente.",
      4: "Etapa 4 (API): valida JSON com Zod e confere o idioma PT-BR das glosas.",
      5: "Etapa 5 (App): renderiza cartões FSRS, história A2, tradução e voz neural local.",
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
        { delay: 420, step: 1, cls: "is-ok" },
        { delay: 420, step: 2, cls: "is-running", log: "[2/6] API + Zod: sessão válida, temas preenchidos, par EN≠PT aprovado.", tag: "VALIDADO", st: "ok" },
        { delay: 900, step: 2, cls: "is-ok" },
        { delay: 900, step: 3, cls: "is-running", log: "[3/6] Gemini 3.1 Flash-Lite gerou história A2 + 8 cartões em 2,9s...", tag: "IA 2,9s", st: "ok" },
        { delay: 1450, step: 3, cls: "is-ok" },
        { delay: 1450, step: 4, cls: "is-running", log: "[4/6] API conferiu formato JSON (Zod) e idioma PT-BR das glosas.", tag: "CONFERIDO", st: "ok" },
        { delay: 1950, step: 4, cls: "is-ok" },
        { delay: 1950, step: 5, cls: "is-running", log: "[5/6] App exibe cartões FSRS, leitura, tradução e áudio neural local.", tag: "200 OK", st: "ok" },
        { delay: 2450, step: 5, cls: "is-ok" },
        { delay: 2450, step: 6, cls: "is-running", log: "[6/6] ✓ Conferência humana ativa: Ana avalia cada cartão da sessão!", tag: "SUCESSO", st: "ok", snd: "success" },
      ],
      empty: [
        { delay: 0, step: 1, cls: "is-running", log: "[1/6] Tentativa de salvar perfil com lista de temas vazia []...", tag: "PATCH /prefs", st: "warn" },
        { delay: 480, step: 1, cls: "is-ok" },
        { delay: 480, step: 2, cls: "is-error", log: "[2/6] ⛔ BLOQUEADO ANTES DA IA: Zod rejeita entrada sem tema (HTTP 400). Custo IA = R$ 0.", tag: "HTTP 400", st: "err", snd: "error" },
      ],
      down: [
        { delay: 0, step: 1, cls: "is-running", log: "[1/6] Ana toca em ‘Começar a sessão de hoje’...", tag: "POST /lesson", st: "ok" },
        { delay: 400, step: 1, cls: "is-ok" },
        { delay: 400, step: 2, cls: "is-ok", log: "[2/6] Entrada validada pela API.", tag: "VALIDADO", st: "ok" },
        { delay: 820, step: 3, cls: "is-error", log: "[3/6] ⚠️ IA indisponível (503). App exibe ‘A lição não abriu’ + botão ‘Tentar de novo’.", tag: "HTTP 503", st: "err", snd: "error" },
      ],
      badjson: [
        { delay: 0, step: 1, cls: "is-ok" },
        { delay: 0, step: 2, cls: "is-ok" },
        { delay: 0, step: 3, cls: "is-running", log: "[3/6] IA respondeu texto fora do contrato JSON esperado...", tag: "RETRY 1/1", st: "warn" },
        { delay: 650, step: 3, cls: "is-ok" },
        { delay: 650, step: 4, cls: "is-error", log: "[4/6] 🔄 API pediu nova versão 1x; persistindo inválido, recusa (HTTP 502) e não inventa lição.", tag: "HTTP 502", st: "err", snd: "error" },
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
        if (ev.snd) playClick(ev.snd);
      }, ev.delay);
      pipelineTimerIds.push(id);
    });
  };

  window.switchArchTab = function (tab) {
    playClick("tick");
    const isAi = tab === "ai";
    document.getElementById("tabBtnAi").classList.toggle("selected", isAi);
    document.getElementById("tabBtnInt").classList.toggle("selected", !isAi);
    document.getElementById("archTabAi").style.display = isAi ? "grid" : "none";
    document.getElementById("archTabInt").style.display = isAi ? "none" : "block";
    document.getElementById("toggleJsonBtn").style.display = isAi ? "inline-flex" : "none";
  };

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
    document.getElementById("jsonSummaryView").style.display = jsonExpanded ? "none" : "flex";
    document.getElementById("jsonCodeView").style.display = jsonExpanded ? "block" : "none";
    document.getElementById("toggleJsonBtn").textContent = jsonExpanded ? "☰ Ver resumo" : "{ } Ver JSON real";
  };

  // ============================================================
  // 10. SLIDE 4 — LIVE APP STAGE CONTROLS & PLAN B SANDBOX
  // ============================================================

  window.applyLiveUrl = function () {
    const input = document.getElementById("liveUrlInput");
    const val = (input.value || "").trim();
    if (!val) return;
    const normalized = /^https?:\/\//i.test(val) ? val : `http://${val}`;
    liveAppUrl = normalized;
    input.value = normalized;
    const frame = document.getElementById("liveAppFrame");
    if (frame) frame.src = normalized;
    playClick("tick");
    showToast(`Conectando em ${normalized}...`);
    checkLiveServers(false);
  };

  document.getElementById("liveUrlInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyLiveUrl();
    }
  });

  window.reloadLiveFrame = function () {
    playClick("tick");
    const frame = document.getElementById("liveAppFrame");
    if (frame) frame.src = liveAppUrl;
    checkLiveServers(false);
    showToast("Recarregando aplicação...");
  };

  window.resetLiveSession = function () {
    playClick("success");
    const frame = document.getElementById("liveAppFrame");
    try {
      const u = new URL(liveAppUrl);
      u.searchParams.set("present", "1");
      u.searchParams.set("reset", "1");
      u.searchParams.set("_t", String(Date.now()));
      if (frame) frame.src = u.toString();
    } catch (_) {
      if (frame) frame.src = "http://127.0.0.1:8081/?present=1&reset=1";
    }
    showToast("Sessão de hoje zerada! (Login da Ana mantido)");
  };

  window.setLiveViewport = function (mode) {
    playClick("tick");
    const wrap = document.getElementById("iframeViewportWrap");
    const isMobile = mode === "mobile";
    wrap.classList.toggle("mobile-mode", isMobile);
    document.getElementById("btnVpDesktop").classList.toggle("active", !isMobile);
    document.getElementById("btnVpMobile").classList.toggle("active", isMobile);
  };

  window.toggleStageExpand = function () {
    playClick("tick");
    stageExpanded = !stageExpanded;
    const ws = document.getElementById("liveWorkspace");
    const btn = document.getElementById("btnExpandStage");
    ws.classList.toggle("expanded", stageExpanded);
    btn.textContent = stageExpanded ? "⤡ Mostrar Roteiro" : "⤢ Expandir 100%";
  };

  window.openLiveInNewTab = function () {
    playClick("tick");
    window.open(liveAppUrl, "_blank", "noopener");
  };

  window.dismissOfflineOverlay = function () {
    playClick("tick");
    const bar = document.getElementById("offlineHintBar");
    if (bar) bar.style.display = "none";
  };

  window.togglePlanBSandbox = function () {
    playClick("tick");
    planBActive = !planBActive;
    document.getElementById("iframeViewportWrap").style.display = planBActive ? "none" : "flex";
    document.getElementById("planBSandbox").style.display = planBActive ? "block" : "none";
    document.getElementById("btnTogglePlanB").textContent = planBActive ? "🚀 Voltar ao App" : "🛡️ Plano B";
    showToast(planBActive ? "Plano B ativado: Sandbox interativo 100% offline" : "Voltando ao palco da aplicação real");
  };

  window.toggleDemoStep = function (el) {
    const isDone = el.classList.toggle("done");
    playClick(isDone ? "success" : "tick");
    const badge = el.querySelector(".num-badge");
    const idx = Array.from(el.parentElement.children).indexOf(el) + 1;
    badge.textContent = isDone ? "✓" : String(idx);
    const totalDone = document.querySelectorAll("#demoChecklist .demo-step-item.done").length;
    document.getElementById("demoProgressPill").textContent = `${totalDone} / 5`;
  };

  // Plan B Mini Flashcard & Story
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
        <span class="pill pill-green" style="padding:2px 8px; font-size:11px;">Glosa PT-BR</span>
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
    document.getElementById("toggleFailureDemoBtn").textContent = sandboxFailureMode ? "✓ Voltar à lição" : "⚠️ Simular Falha 503";
  };

  // ============================================================
  // 11. SLIDE 5 — PROOFS: 11 TESTS + 9 ADJUSTMENTS TOGGLE
  // ============================================================

  window.switchProofTab = function (tab) {
    playClick("tick");
    const isTests = tab === "tests";
    document.getElementById("proofTabTests").classList.toggle("selected", isTests);
    document.getElementById("proofTabAdj").classList.toggle("selected", !isTests);
    document.getElementById("proofPanelTests").style.display = isTests ? "grid" : "none";
    document.getElementById("proofPanelAdj").style.display = isTests ? "none" : "block";
  };

  function renderTests() {
    const list = document.getElementById("testList");
    list.innerHTML = TEST_SCENARIOS.map(
      (t, idx) => `
      <div class="test-row ${idx === selectedTestIdx ? "selected-test" : ""}" onclick="selectTest(${idx})">
        <div style="display:flex; align-items:center; gap:7px; min-width:0;">
          <span class="test-code">${t.code}</span>
          <span style="color:var(--ink); font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${t.label}</span>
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

  function renderAdjustments() {
    const grid = document.getElementById("adjGrid");
    grid.innerHTML = ADJUSTMENTS.map((a, idx) => {
      const isBefore = adjStates[idx] === "before";
      return `
        <div class="adj-card ${isBefore ? "show-before" : "show-after"}" onclick="toggleAdjustment(${idx})">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-family:var(--font-mono); font-weight:800; font-size:12px; color:${isBefore ? "var(--danger)" : "var(--primary-ink)"};">${a.id}</span>
            <span class="pill ${isBefore ? "pill-danger" : "pill-green"}" style="padding:2px 8px; font-size:10px;">
              ${isBefore ? "ANTES" : "✓ AGORA"}
            </span>
          </div>
          <div style="font-size:13px; line-height:1.4; font-weight:${isBefore ? "600" : "700"}; color:${isBefore ? "#7F1D1D" : "var(--ink)"};">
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
  // 12. SLIDE 6 — LIMITATIONS LINKED TO NEXT STEPS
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
  // 13. KEYBOARD & TOUCH NAVIGATION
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
    } else if (e.key === "a" || e.key === "A") {
      goToSlide(4);
    } else if (e.key === "d" || e.key === "D") {
      window.open(liveAppUrl, "_blank", "noopener");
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
  // 14. INITIALIZATION
  // ============================================================

  buildFooterDots();
  buildOverviewGrid();
  renderUserSimulator();
  renderMiniCard();
  renderTests();
  renderAdjustments();
  highlightLimitation(0);
  updatePresenterView();
  renderTimer();
  checkLiveServers(false);

  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  if (hashMatch) {
    const target = Number(hashMatch[1]);
    if (target >= 1 && target <= TOTAL_SLIDES) {
      goToSlide(target);
    }
  }
})();
