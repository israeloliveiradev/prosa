# PROSA — Roteiro Ao Vivo (Versão Enxuta: 6 Slides + Aplicação Direta)

> **Disciplina:** Sistemas Inteligentes II – Projetos Variados de Inteligência Artificial · Centro Universitário Senac · 2026  
> **Grupo Prosa:** Mateus Oliveira · Israel Oliveira · Marcus Vinicius de Lima · Almir Carlos de Araujo  
> **Arquivo da apresentação:** `apresentacao/index.html` (6 slides enxutos + palco com o app rodando ao vivo dentro do deck)

---

## 1. Visão Geral & Divisão de Palco (~8 minutos — foco total no app ao vivo)

| Bloco | Slide | Duração | Responsável (sugestão) | Foco no Palco |
| :--- | :---: | :---: | :--- | :--- |
| **1. Abertura + Problema & Aluna** | 1 e 2 | **1m 10s** | Integrante 1 | Capa com mentores + curva FSRS + simulador do relógio da Ana Souza. |
| **2. Arquitetura, IA & Guardrails** | 3 | **0m 50s** | Integrante 2 | Simulador ao vivo das 6 etapas (200 OK + bloqueio 400) e contrato JSON real. |
| **3. 🚀 PROSA AO VIVO (Principal)** | 4 | **4m 30s** | Integrante 3 (piloto) | **App rodando direto na tela** (`Expandir 100%`, Desktop/Mobile e fluxo completo). |
| **4. Provas, Evolução & Fecho** | 5 e 6 | **1m 15s** | Integrante 4 | 11/11 testes + efeito Antes→Agora dos 9 ajustes + limitações transparentes. |

### Atalhos Rápidos no Teclado
- `→` / `Espaço` — Próximo slide
- `←` — Slide anterior
- `A` — **Saltar imediatamente para o Slide 4 (App Ao Vivo)** de qualquer lugar
- `D` — Abrir o app (`http://127.0.0.1:8081`) em uma nova aba dedicada
- `P` — Teleprompter + cronômetro regressivo (`8m` / `5m`)
- `G` — Mapa dos 6 slides
- `F` — Tela cheia (*Fullscreen*)
- `M` — Ligar/silenciar som tátil de clique

---

## 2. Roteiro Passo a Passo (Fala + Ação Interativa)

### Slide 1 — Capa Viva (`~25s`)
- **Ação na tela:** Confira os LEDs verdes `API (3000): online` e `App: pronto ao vivo`. Se quiser, clique em **Einstein** ou **Curie** nos cartões à direita.
- **Fala:**
  > “Olá! Somos o grupo Prosa: Mateus, Israel, Marcus e Almir. Seguindo o pedido de ir direto ao ponto, enxugamos os slides para 6 telas e colocamos o aplicativo para rodar ao vivo direto na apresentação.”

### Slide 2 — Problema, Aluna & Relógio Adaptativo (`~45s`)
- **Ação na tela:**
  1. Clique em **`Sem revisão (~22%)`** → **`⚡ FSRS (~94%)`** para animar a curva de retenção.
  2. À direita, clique em **`20 min`** e volte para **`10 min`** para mostrar o relógio adaptativo recalculando ao vivo.
  3. *(Opcional)* Se quiser citar o escopo, clique rapidamente em **`📋 Ver recorte do MVP`**.
- **Fala:**
  > “Quem estuda idioma sozinho desiste por três dores: conteúdo genérico, vocabulário que evapora sem revisão e falta de tempo. No Prosa, a IA escreve histórias nos temas da aluna fictícia Ana Souza — inglês via português, nível A2 — ligadas à revisão espaçada FSRS e a um relógio que se adapta a 10, 20 ou 30 minutos.”

### Slide 3 — Fluxo da IA, Guardrails & Integrações (`~50s`)
- **Ação na tela:**
  1. Clique em **`▶ Fluxo OK (200)`** e depois em **`⛔ Vazio (400)`** para provar o bloqueio na etapa 2 antes de gastar IA.
  2. Clique em **`{ } Ver JSON real`** para exibir o contrato estruturado validado pelo Zod.
  3. *(Opcional)* Clique na aba **`🔌 O que é Integrado × Simulado × Manual`** para destacar voz neural local e conferência humana.
- **Fala:**
  > “A IA não decide sozinha: a entrada passa pelo Zod, vai ao Gemini 3.1 Flash-Lite com reserva automática no OpenRouter, volta em JSON conferido pela API e o aluno valida os cartões. Se a entrada vier vazia, trava antes da IA (HTTP 400); se a IA cair (503), o app avisa e nunca inventa lição.”

### Slide 4 — 🚀 PROSA AO VIVO (`4m 30s` — Coração da Apresentação)
- **Ação na tela:**
  1. O Prosa já carrega **embutido ao vivo** em `http://127.0.0.1:8081/?present=1` (o parâmetro `?present=1` ativa o **popup de cenário livre** exclusivo da apresentação, sem afetar testes nem o app padrão).
  2. Clique em **`⤢ Expandir 100%`** para o app ocupar praticamente a tela inteira do projetor (e, se quiser impressionar, alterne **`🖥️ Desktop`** ↔ **`📱 Mobile`**).
  3. Execute os 5 passos reais com a aluna fictícia **Ana Souza** (`ana.souza@prosa.test` / `senha-ficticia-123` — botões de copiar em 1 clique):
     - **Passo 1 (Entrada):** **Você → Editar** em *Meus temas e objetivo* (EN via PT, A2, Cozinha e Viagens).
     - **Passo 2 (Trava):** desmarcar os temas (**sem salvar**) e mostrar o botão *Salvar* bloqueado antes da IA.
     - **Passo 3 (Tempo):** mostrar **Ajustes (10 min)** calibrando a sessão.
     - **Passo 4 (IA Ao Vivo + Cenário Livre):** **Hoje → Começar a sessão de hoje** → abre o popup **"Sobre o que você quer estudar hoje?"**! Escolha um dos 6 cenários prontos (*Café em Roma, Entrevista de TI, Futebol...*) ou **peça ao professor/turma um tema na hora** e clique em **Gerar lição com a IA**!
     - **Passo 5 (Conferência + Voz + Escrita Rápida):** virar 2 cartões FSRS, abrir leitura/tradução/áudio neural e, ao chegar na etapa **Escrever**, clicar em **`📝 Resposta limpa (fecha de 1ª)`** (ou **`🔧 Com 1 erro A2`** para mostrar correção) na barra lateral do Slide 4 e dar **`Ctrl+V`** — sem perder tempo digitando em sala!
  4. **Rede de segurança (Plano B):** se o Wi-Fi da sala ou o servidor local falhar na hora, clique em **`🛡️ Plano B`** na barra superior — o palco vira instantaneamente um **Mini-Prosa interativo offline** com flashcard 3D FSRS, história A2 com glosas clicáveis, tradução e simulação de falha 503!

### Slide 5 — Provas Reais: 11/11 Testes & 9 Ajustes (`~45s`)
- **Ação na tela:**
  1. Na aba **`🧪 11 Testes`**, clique em **C10 (IA off 503)** para exibir a captura real de recuperação de erro (já que na demo ao vivo rodamos o caminho feliz).
  2. Clique na aba **`✨ 9 Ajustes Antes × Agora`** → clique em **`Mostrar todos: ANTES`** (tudo vermelho) e após 2 segundos clique em **`✓ Mostrar todos: AGORA`** (tudo verde!).
- **Fala:**
  > “Além do que vimos ao vivo, rodamos 11 cenários com IA real — 11 de 11 passaram, com 381 testes passando na API e 418 no app. E o uso real revelou 9 ajustes de interface e fluxo, todos corrigidos nesta versão revisada.”

### Slide 6 — Limitações, Próximos Passos & Perguntas (`~30s`)
- **Ação na tela:** Passe o mouse sobre as limitações à esquerda para acender os próximos passos à direita. Se a banca pedir para ver alguma tela específica na hora das perguntas, clique em **`🚀 Voltar ao App Ao Vivo`** (ou aperte **`A`**).
- **Fala:**
  > “Com transparência, mapeamos 4 próximos passos: reforçar o prompt para não misturar metáforas de física, validar o idioma do título na API, renovar a chave Groq + segundo provedor de e-mail e fechar os 5 pontos de contraste. Muito obrigado — ficamos abertos às perguntas!”

---

## 3. Checklist 15 Minutos Antes da Aula
- [ ] Subir o backend com `docker compose up -d` e checar `http://127.0.0.1:3000/health`.
- [ ] Em `mobile/`, subir o app com `npm run audit:serve` (sobe em `http://127.0.0.1:8081`).
- [ ] Abrir `apresentacao/index.html` no Chrome/Edge e apertar **`F`** (tela cheia).
- [ ] Confirmar no Slide 1 que ambos os LEDs estão verdes (`API: online` e `App: pronto ao vivo`).
- [ ] Dar 1 passada rápida no Slide 4 para confirmar o login da Ana Souza já ativo no iframe.
