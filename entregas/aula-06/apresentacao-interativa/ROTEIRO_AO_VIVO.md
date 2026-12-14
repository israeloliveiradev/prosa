# PROSA — Roteiro Completo para Apresentação Ao Vivo (HTML Interativo)

> **Disciplina:** Sistemas Inteligentes II – Projetos Variados de Inteligência Artificial · Aula 6  
> **Grupo Prosa:** Mateus Oliveira · Israel Oliveira · Marcus Vinicius de Lima · Almir Carlos de Araujo  
> **Instituição:** Centro Universitário Senac · 2026  
> **Arquivo da apresentação:** `apresentacao/index.html` (abre direto no navegador, 100% funcional inclusive offline)

---

## 1. Visão Geral & Divisão de Palco (10 minutos + Perguntas)

| Parte | Slides | Duração | Responsável (sugestão) | Objetivo no Palco |
| :--- | :---: | :---: | :--- | :--- |
| **Parte 1 — Abertura, Problema e Usuário** | 1 a 3 | **1m 35s** | Integrante 1 | Prender a atenção com o elenco interativo, curva FSRS e simulador da Ana Souza. |
| **Parte 2 — MVP, Fluxo, IA e Integrações** | 4 a 7 | **2m 30s** | Integrante 2 | Mostrar rigor técnico: recorte do MVP, simulador ao vivo de falhas (400/502/503) e JSON real. |
| **Parte 3 — Demonstração Ao Vivo no App** | 8 + App | **3m 30s** | Integrante 3 (piloto) | Rodar o Prosa real (`http://127.0.0.1:8081`) com a aluna fictícia **Ana Souza**. |
| **Parte 4 — Evidências, Testes, Ajustes e Fecho** | 9 a 14 | **2m 25s** | Integrante 4 | Provar maturidade: 11/11 testes reais, 9 correções Antes×Agora e transparência nas limitações. |

> **Dica de Ouro:** A própria apresentação HTML já tem um **Teleprompter + Cronômetro Regressivo embutido**! Aperte **`P`** para mostrar/ocultar durante os ensaios (na hora do projetor com 1 tela só, mantenha o **`P`** fechado para o público e use este roteiro impresso/no celular).

### Atalhos de Teclado da Apresentação
- `→` / `Espaço` — Próximo slide
- `←` — Slide anterior
- `F` — Tela cheia (*Fullscreen*)
- `P` — Abrir/fechar Teleprompter + Cronômetro (`10m` / `5m`)
- `G` — Mapa visual dos 14 slides (ideal para saltar na hora das perguntas!)
- `D` — Abrir o app ao vivo (`http://127.0.0.1:8081`) em nova aba
- `M` — Ligar/mutar o som tátil suave de clique
- `Esc` — Fechar qualquer modal ou zoom de imagem

---

## 2. Roteiro Detalhado: Fala + Ação Interativa (Slide a Slide)

### Parte 1 — Abertura, Problema e Usuário (`1m 35s`)

#### Slide 1 — Capa Viva (`~25s`)
- **O que fazer na tela:** Antes de avançar, clique em **Einstein** e em **Curie** nos cartões à direita para mostrar os papéis (Leitura / Memória) e as frases mudando ao vivo.
- **Fala sugerida:**
  > “Boa noite/bom dia a todos! Somos o grupo Prosa: Mateus, Israel, Marcus e Almir. Em 10 minutos vamos mostrar o problema real de quem estuda idioma sozinho, o nosso MVP funcionando ao vivo com Inteligência Artificial integrada e validada, os 11 testes que rodamos e o que ainda falta evoluir.”

#### Slide 2 — O Problema + Simulador de Retenção (`~35s`)
- **O que fazer na tela:** Clique rapidamente nos cartões **1, 2 e 3**. Em seguida, clique em **`Estudo solto (~22%)`** e depois em **`⚡ Com FSRS Prosa (~94%)`** para a banca ver a curva de esquecimento subir na tela.
- **Fala sugerida:**
  > “Quem tenta aprender idioma sozinho costuma desistir por três motivos muito claros: primeiro, conteúdo genérico que não conversa com a vida da pessoa e gera tédio; segundo, pouca retenção — sem revisão no momento certo, o vocabulário novo evapora em dias, como vemos aqui na curva de esquecimento; e terceiro, falta de tempo para aulas longas. No Prosa, atacamos os três pontos juntos com histórias personalizadas pela IA e repetição espaçada FSRS.”

#### Slide 3 — O Usuário & Relógio Adaptativo (`~35s`)
- **O que fazer na tela:** Com a ficha da **Ana Souza** aberta, clique no chip **`20 min`** (mostre a barra de etapas recalculando ao vivo) e clique de volta em **`10 min`**. Se quiser, clique em **`🎬 Cinema`** e desmarque em seguida.
- **Fala sugerida:**
  > “Nosso usuário é o estudante ou profissional autodidata que quer fluência funcional e tem de 10 a 30 minutos livres por dia. Em toda a demonstração usamos uma aluna 100% fictícia, a Ana Souza: ela estuda inglês através do português, nível A2, gosta de Cozinha e Viagens e escolheu 10 minutos. Reparem que ao mudar o tempo ou os temas, a própria distribuição do relógio se adapta.”

---

### Parte 2 — MVP, Fluxo, Papel da IA e Integrações (`2m 30s`)

#### Slide 4 — O MVP (`~30s`)
- **O que fazer na tela:** Deixe visível o contraste entre a coluna verde (**Dentro do MVP**) e a coluna neutra (**Fora do MVP**).
- **Fala sugerida:**
  > “Para esta disciplina, definimos um recorte bem claro de MVP: o núcleo é a sessão diária personalizada — perfil, validação de par de idiomas, geração real pela IA com cache, história com tradução e áudio, revisão espaçada e registro de progresso. O aplicativo tem outras telas da visão da Aula 1, como notícias, duelo e dossiê, mas elas ficaram deliberadamente fora desta avaliação.”

#### Slide 5 — O Fluxo Ponta a Ponta (`~45s`) — *Momento Uau #1*
- **O que fazer na tela:**
  1. Clique em **`▶ Simular Fluxo Completo (200 OK)`** e acompanhe o pacote correndo das etapas 1 a 6 (~3 segundos).
  2. Em seguida, clique em **`⛔ Simular Entrada Vazia (400)`** para mostrar o bloqueio imediato na Etapa 2 antes de gastar IA.
- **Fala sugerida:**
  > “Nosso caminho principal tem 6 etapas: entrada no app, verificação na API com Zod, geração na IA, conferência da resposta, exibição e conferência humana. *(Clica em Fluxo Completo)* No caminho feliz, o pedido passa por todas as validações até chegar aos cartões que o aluno avalia. *(Clica em Entrada Vazia)* E se o usuário mandar entrada vazia? A API trava na etapa 2 com HTTP 400 antes mesmo de chamar a IA. Da mesma forma, se a IA cair (503) ou responder JSON quebrado (502), o app avisa sem inventar lição.”

#### Slide 6 — O Papel da IA (`~40s`) — *Momento Uau #2*
- **O que fazer na tela:** Clique em **`{ } Ver JSON real`** no cartão da direita para revelar o contrato JSON real validado pela API, e clique na linha **`2º OpenRouter`** para destacar a reserva automática.
- **Fala sugerida:**
  > “A IA recebe idioma estudado e de apoio, nível CEFR, tema da unidade e interesses do aluno, e devolve um contrato JSON rígido via Gemini 3.1 Flash-Lite — com reserva automática no OpenRouter caso o primário falhe. *(Clica em Ver JSON real)* Aqui está exatamente o formato que ela entrega: título, história de 130 a 170 palavras, tradução completa, 6 a 8 vocábulos e pergunta do diário. A regra de ouro é: a IA escreve, mas não decide sozinha — a API valida o esquema com Zod e o idioma das glosas antes de gravar.”

#### Slide 7 — Integrações (`~35s`)
- **O que fazer na tela:** Clique rapidamente nos filtros **`🟢 Integrada (4)`** → **`🟡 Simulada (1)`** → **`🟣 Manual (1)`** → **`Todos (6)`**.
- **Fala sugerida:**
  > “Para deixar totalmente transparente o que é integrado, simulado ou manual: geração da lição, validação Zod, voz neural rodando no navegador com Kokoro e Piper, e envio do código por e-mail são integrados. Apenas a simulação de queda da IA (HTTP 503) foi simulada no teste C10. E a conferência humana é manual: o aluno avalia cada cartão e nossa equipe revisou amostras reais das lições.”

---

### Parte 3 — Demonstração Ao Vivo no App (`3m 30s`)

#### Slide 8 — Central de Palco + Troca para o App (`http://127.0.0.1:8081`)
- **Estado inicial antes de começar:** Docker ligado (`docker compose up -d`), app aberto em `http://127.0.0.1:8081` já logado como **Ana Souza**, na tela **Hoje**, zoom 100%.
- **Fala de transição:**
  > “Agora vamos sair dos slides e mostrar o Prosa rodando ao vivo com a nossa aluna fictícia, Ana Souza.”
- **Ação:** Clique em **`🚀 Abrir Prosa ao Vivo (127.0.0.1:8081)`** (ou dê `Alt+Tab` para a aba já aberta).

#### Passo a passo no App Ao Vivo

| Passo | Fazer no App | O que dizer à banca | Se algo der errado (Plano B) |
| :---: | :--- | :--- | :--- |
| **1** | Clicar em **Você** → **Editar** em *Meus temas e objetivo*. | “Aqui está a entrada do MVP da Ana: inglês pelo português, nível A2, temas Cozinha e Viagens.” | Ir ao Slide 9 (aba *Onboarding*) e ampliar prints reais. |
| **2** | Desmarcar **Cozinha** e **Viagens** (**NÃO salvar**). | “Verificação na prática: sem nenhum tema marcado, o botão Salvar fica bloqueado e a IA nem é chamada.” | Ir ao Slide 9 (aba *Validações*, print C8). |
| **3** | Voltar a **Você** e apontar a seção **Ajustes (10 min)**. | “O aluno escolhe 10, 20 ou 30 minutos e a sessão inteira respeita esse tempo.” | Mostrar Slide 9 (`Você → Ajustes`). |
| **4** | Ir a **Hoje** e clicar em **Começar a sessão de hoje**. | “A API valida a entrada, chama o Gemini ao vivo e confere o JSON. *(Se demorar >15s: ‘a reserva automática está sendo acionada’)*.” | Se aparecer *“A lição não abriu”*: destacar que é o tratamento real de falha, clicar **Tentar de novo** 1x; se persistir, ir ao Slide 10 interativo! |
| **5** | Virar **2 cartões** e avaliar como **Bom**. Apontar o relógio **`/ 10:00`**. | “Saída e conferência humana: o vocabulário veio direto da história gerada e o aluno avalia cada cartão. Notem o relógio calibrado em `/ 10:00`.” | Usar o Flashcard 3D interativo do Slide 10! |
| **6** | Finalizar os cartões → **Continuar** → **Já ouvi** → abrir a **Leitura**. Clicar em **Ver a tradução** e **Ouvir a história**. | “Aqui a história no nível A2 com o vocabulário destacado, tradução completa no idioma de apoio e áudio neural rodando no navegador.” | Se o áudio não sair, mostrar texto + tradução e explicar o download inicial do modelo neural no navegador. |
| **7** | Voltar para a aba da apresentação HTML e avançar para o **Slide 9**. | “Voltando aos slides, vamos mostrar rapidamente os testes e o que aprendemos no uso real.” | — |

---

### Parte 4 — Telas, Testes, Ajustes, Limitações e Encerramento (`2m 25s`)

#### Slide 9 — Versão Revisada (`~15s` se demo funcionou / `~40s` no Plano B)
- **O que fazer na tela:** Se a demo ao vivo correu bem, apenas passe os olhos nas 3 telas principais. Se precisou do Plano B, clique nos prints para abrir o **Zoom Lightbox** e navegue pelas abas *Onboarding* e *Validações*.
- **Fala sugerida:**
  > “Aqui ficam registradas as telas reais da versão revisada — cadastro limpo, tela Hoje e Ajustes — como acabamos de ver ao vivo.”

#### Slide 10 — A Saída que a IA Escreveu (`~30s`) — *Momento Uau #3*
- **O que fazer na tela:** Clique em **`⚠️ Simular Falha 503`** para exibir a tela real de tratamento de erro (`A lição não abriu` + `Tentar de novo`), já que não simulamos a queda da rede na demo ao vivo! *(Se a demo ao vivo falhou, use também o flashcard 3D e as palavras destacadas da história aqui!)*
- **Fala sugerida:**
  > “Além da saída da lição com cartões e tradução, queremos destacar aqui o tratamento de falha que testamos no cenário C10 *(clica em Simular Falha 503)*: quando a IA fica indisponível, o sistema informa o aluno com clareza, oferece ‘Tentar de novo’ e nunca fabrica conteúdo falso.”

#### Slide 11 — 11 Situações Testadas (`~35s`)
- **O que fazer na tela:** Clique rapidamente em **C8** (*Sem tema*) e em **C10** (*IA fora do ar*) para a banca ver as evidências trocarem dinamicamente ao lado.
- **Fala sugerida:**
  > “Testamos 11 situações completas na versão revisada com a IA real e a aluna fictícia: 11 de 11 passaram. Na suíte automatizada, temos 381 de 381 testes passando na API e 418 de 423 no app, restando 5 pendências de contraste de cor. E registramos com transparência um desvio encontrado: em parte das histórias, a IA ainda mistura metáforas de física com o tema escolhido.”

#### Slide 12 — 9 Ajustes Pós-Uso Real (`~35s`) — *Momento Uau #4*
- **O que fazer na tela:** Clique em **`Mostrar todos: ANTES`** (todos os 9 cartões ficam vermelhos mostrando os problemas encontrados) e, após 3 segundos, clique em **`✓ Mostrar todos: AGORA`** (todos viram verde com as soluções entregues)!
- **Fala sugerida:**
  > “Testar de verdade como usuário revelou 9 problemas reais de interface e fluxo *(clica em ANTES)*: o cadastro pedia o idioma duas vezes, a sessão ignorava a escolha de 10 minutos, o selo do e-mail virava um quadrado preto e nome de 1 letra dava erro 500. *(Clica em AGORA)* Todos os 9 foram corrigidos nesta versão revisada.”

#### Slide 13 — Limitações & Próximos Passos (`~25s`)
- **O que fazer na tela:** Passe o mouse sobre as duas primeiras limitações à esquerda para acender os próximos passos ligados à direita.
- **Fala sugerida:**
  > “Como próximos passos objetivos: reforçar o prompt para eliminar o desvio de metáforas de física, validar o idioma do título na API, renovar a chave da reserva Groq, configurar um segundo provedor de e-mail para além da cota gratuita de 200/dia e corrigir os 5 pontos de contraste.”

#### Slide 14 — Encerramento (`~10s`)
- **O que fazer na tela:** Deixe o encerramento limpo na tela. Se a banca perguntar algo sobre um slide específico, aperte **`G`** para saltar direto para ele!
- **Fala sugerida:**
  > “Esse é o Prosa: problema real, MVP funcionando com IA integrada e validada, e testado ponta a ponta com dados fictícios. Muito obrigado! Ficamos abertos às perguntas.”

---

## 3. Versão Expressa de 5 Minutos (se a aula estiver apertada)

No Teleprompter (`P`), clique no botão **`5m`** para calibrar o cronômetro e siga este corte direto:
1. **Slides 1 a 3 juntos (`1 min`):** Problema + curva FSRS (Slide 2) + Ana Souza em 10 min (Slide 3).
2. **Slides 5 e 6 (`1 min`):** Simular 1 fluxo completo + 1 erro 400 no Slide 5; mostrar `{ } Ver JSON real` no Slide 6.
3. **Demo curta no app (`2 min`):** Hoje → Começar sessão → virar 2 cartões → abrir leitura + tradução.
4. **Slides 11, 12 e 13 (`1 min`):** 11/11 testes → botão Antes/Agora nos 9 ajustes → limitações e agradecimento.

---

## 4. Checklist de Preparação (Véspera e 30 Minutos Antes)

### Na véspera
- [ ] Ensaiar os 4 integrantes com o cronômetro do Teleprompter (`P`) ligado.
- [ ] Abrir `apresentacao/index.html` no navegador que será usado na sala e testar todos os cliques.
- [ ] Confirmar o login da **Ana Souza** (`ana.souza@prosa.test` / `senha-ficticia-123`) e abrir a sessão 1 vez para deixar a voz neural em cache no navegador.
- [ ] Copiar toda a pasta `apresentacao/` (HTML + `assets/`) + `entregas/aula-06/PROSA - APRESENTACAO FINAL.pdf` para um pendrive (Plano B garantido).

### 30 minutos antes da apresentação
- [ ] Abrir o **Docker Desktop** e rodar na raiz do projeto:
  ```bash
  docker compose up -d
  ```
- [ ] Verificar saúde da API: `http://127.0.0.1:3000/health`
- [ ] Na pasta `mobile/`, subir o app:
  ```bash
  npm run audit:serve
  ```
- [ ] Deixar 2 abas abertas lado a lado (zoom **100%**, notificações do Windows no modo *Não Perturbe*):
  - **Aba 1:** `apresentacao/index.html` em tela cheia (`F`) no Slide 1.
  - **Aba 2:** `http://127.0.0.1:8081` já logado como Ana Souza na tela **Hoje**.
- [ ] Testar internet (a chamada ao Gemini é externa) e volume do áudio do computador.

---

## 5. Guia Privado de Preparação para Perguntas da Banca (estudo prévio — não aparece nos slides)

1. **A IA é integrada ou simulada?**  
   Integrada: a API Fastify chama o Gemini 3.1 Flash-Lite com reserva automática no OpenRouter (GPT-4o mini). Apenas a falha 503 (C10) foi simulada nos testes.
2. **E se a IA responder fora do formato ou no idioma errado?**  
   A API valida o retorno com Zod e confere o idioma das glosas. Se falhar, tenta novamente 1 vez automaticamente e, se continuar fora do contrato, responde HTTP 502 — o app avisa e nunca inventa lição.
3. **Onde está a conferência humana?**  
   O aluno avalia cada cartão (FSRS) e usa a história; além disso, nossa equipe revisou manualmente amostras reais das lições geradas (inclusive detectando e registrando o desvio para metáforas de física).
4. **Que dados foram usados?**  
   100% fictícios: a aluna Ana Souza (`ana.souza@prosa.test`), criada pelo próprio fluxo de cadastro do aplicativo.
5. **Por que o app tem mais telas do que o MVP?**  
   O projeto nasceu com uma visão ampliada na Aula 1; para a avaliação do MVP recortamos o núcleo da sessão diária personalizada.
6. **O que mudou depois dos testes?**  
   9 ajustes reais (`M1–M9`): cadastro simplificado com nome, saudação nominal, tempo da sessão respeitando 10/20/30 min em todos os textos e relógio, Ajustes no topo de Você, régua legível em Hoje, selo do e-mail em HTML e erros 400/cota tratados.
7. **O que ainda falta?**  
   Eliminar o desvio de tema no prompt, validar o idioma do título na API, renovar a chave Groq, configurar um segundo provedor de e-mail e ajustar 5 pontos de contraste de cor.
