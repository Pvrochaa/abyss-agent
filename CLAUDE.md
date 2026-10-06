# ABYSS — Documento do Projeto

> Este arquivo reúne tudo o que foi definido sobre o projeto até agora. Serve como contexto/memória para continuar o desenvolvimento no Claude Code.

---

## 1. O que é o ABYSS

**Uma frase:** ABYSS é um agente de IA que mergulha nos tokens da pump.fun que chegam à reta final da curva de ligação (*final stretch*) ou que já migraram para a PumpSwap, analisa os dados públicos on-chain e publica, ao vivo, os sinais de risco encontrados — com histórico aberto de acertos e erros.

**Em inglês (para site/bio):**
> "An AI agent that dives into pump.fun tokens in the final stretch of the bonding curve, and again after they migrate. It reports the risk signals it can prove. Every call is logged. Wins and misses, public."

**Para quem é:**
- Traders de memecoin que querem checar um token em segundos.
- Streamers/criadores de conteúdo que querem mostrar análises ao vivo.
- Devs que no futuro vão usar a API pública.

**O que é / o que não é:**

| É | Não é |
|---|---|
| Ferramenta de análise de sinais de risco | Sinal de compra ou venda |
| Dados verificáveis (holders, dev, liquidez) | Opinião ou acusação sem prova |
| Histórico público de acertos e erros | Promessa de acertar sempre |
| Moeda que financia o projeto | Investimento com retorno prometido |

---

## 2. Escopo de análise (decisão importante)

O agente **não analisa todo token novo**. Ele só atua em dois momentos:

1. **Final Stretch** — o token ainda está na bonding curve, perto de completar (limite configurável, ex.: curva acima de X%; a pump.fun gradua em torno de 85 SOL depositados / ~US$69 mil de market cap).
2. **Migrated** — o token completou a curva e migrou para a **PumpSwap** (DEX nativa da pump.fun).

Um mesmo token pode gerar **dois relatórios** (um em cada estágio), e o Ledger mostra como o risco mudou entre eles.

**Por que esse recorte:**
- Menos de 2% dos tokens da pump.fun chegam a graduar — o recorte reduz MUITO o volume de chamadas de IA (cabe no free tier).
- Relatórios mais úteis: nesses estágios já existe dinheiro, holders e liquidez real para analisar.
- Menos ruído no feed.

**Trade-offs aceitos:**
- Menos tempo de aviso (o agente "chega mais tarde", mas com análise mais relevante).
- A reputação de deployers fica mais completa registrando **todos os deployers e destino dos tokens**, mesmo sem rodar IA neles (só contagem, custo quase zero).
- O Ledger mede apenas os tokens que chegaram a esses estágios — isso precisa estar explícito na página Docs (não é uma taxa geral de rug da pump.fun).

**Canal de publicação:** só o **site (abyss.pro)**. Não há bot de Telegram. X é opcional/complementar (post curto + link para o relatório completo no site).

---

## 3. Fluxo do agente

1. **Detecta** — acompanha o progresso da bonding curve e os eventos de migração via WebSocket (PumpPortal e/ou Helius).
2. **Coleta** — dados on-chain públicos:
   - **Final Stretch:** progresso da curva, concentração de holders, carteira do dev, wallets de snipers/bundles, wallets ligadas entre si, histórico do deployer, idade do site e das redes sociais.
   - **Migrated:** profundidade do pool na PumpSwap, se o dev/top holders venderam após a migração, mudança na concentração, se a atividade de trading é real ou circular.
3. **Pontua** — regras determinísticas e versionadas (não é a IA que decide o nível; a IA só escreve o texto a partir da pontuação).
4. **Escreve** — um modelo de linguagem transforma os números num relatório curto, só com fatos verificáveis ("dev detém 38% do supply"), nunca "isso é golpe" e nunca "compre/venda".
5. **Publica** — no feed ao vivo do site, com página própria por relatório (`abyss.pro/dive/<endereço>`); opcionalmente um post curto no X apontando para o link.
6. **Acompanha** — volta ao mesmo token em 24h, 7 dias e 30 dias e registra o resultado real no Ledger.

---

## 4. Níveis de risco

Um nível resume os sinais encontrados — não é previsão nem veredito.

| Nível | Cor oficial | Significado |
|---|---|---|
| **SURFACE** | Ciano neon `#0cf7f7` | Holders espalhados, dev sem posição fora do padrão, liquidez condizente com a curva. |
| **TWILIGHT** | Amarelo dourado `#e3b246` | Alguns sinais a observar: concentração leve, redes sociais recentes, histórico curto. |
| **MIDNIGHT** | Dourado queimado `#9e7a2e` | Vários sinais somados: wallets ligadas, bag do dev pesada, deployer com padrão ruim. |
| **ABYSS** | **Preto `#000000` com anel creme `#fffbea`** | O conjunto mais forte de sinais que as regras conseguem encontrar. Conceito: "o token desaparece no vazio" — não existe vermelho na paleta oficial, então o nível mais alto é representado pelo preto absoluto com um anel de destaque, reforçando o próprio nome do projeto. |

As regras de pontuação (pesos de cada sinal) ainda precisam ser detalhadas e devem ficar documentadas, abertas, na página Docs do site — incluindo um changelog de versões (se as regras mudarem, um relatório antigo pode ser reavaliado com a régua da época em que foi feito).

---

## 5. Ledger (histórico público)

- Cada relatório é guardado com timestamp.
- Depois de 24h / 7d / 30d, o sistema registra o que realmente aconteceu com o token (liquidez, preço, se "morreu").
- A página pública mostra acertos **e erros**, no mesmo tamanho — isso é o principal argumento de credibilidade do projeto.
- Deixar explícito que o Ledger cobre só os tokens que chegaram a Final Stretch ou Migrated (viés de amostra).

## 6. Reputação de deployers

- Banco de dados próprio: carteira do deployer → quantos tokens lançou, quantos chegaram ao final stretch, quantos migraram, quantos foram a zero, se a wallet vendeu cedo.
- Registrar **todo** deployer visto (mesmo sem gerar relatório de IA), para manter o histórico completo a baixo custo.
- Ao aparecer um relatório novo, mostrar algo como: "este deployer lançou 14 tokens, 11 perderam a maior parte do valor em menos de 1h."
- É o ativo mais difícil de copiar — cresce sozinho com o tempo.

---

## 7. Identidade de marca

- **Nome:** ABYSS
- **Domínio pretendido:** abyss.pro (confirmar disponibilidade e registrar com WHOIS privado + 2FA)
- **Mascote:** polvo cibernético em pixel art, com circuitos brilhantes na cabeça, olhos ciano, placa "ABYSS" integrada ao design (arquivos `abyss transparente.jpg` e `alta resolução 2000x2000.jpg` na raiz do repo).
  - Existe também uma versão alternativa "fantasma/capuz" (não escolhida como principal, mas disponível como variação futura).
- **Slogan de rua / redes:** "Dive first. Buy later."
- **Slogan do site:** "See what's below the surface."
- **Tom de voz:** seco, técnico, levemente sombrio, humor discreto. Logs do agente em primeira pessoa (`> descending... depth 4,200m`).
- **Regra de linguagem:** nunca usar termos de promessa ("moon", "100x", "safe"); sempre "sinais de risco", nunca "isso é golpe/rug" como afirmação categórica.

### Paleta oficial de cores

**Oceânica e Neon (principal):**
- Azul Escuro Profundo (fundo): `#04091c`
- Azul Médio (corpo): `#1e3a6e`
- Azul Claro (destaques e tentáculos): `#5eb8e8`
- Ciano Neon (luzes e circuitos): `#0cf7f7`
- Azul Esbranquiçado (circuitos superiores): `#99d9f1`
- Branco Gelo (contorno): `#effdfa`

**Dourado e Amarelo (destaque / níveis de risco):**
- Dourado Queimado: `#9e7a2e`
- Amarelo Dourado: `#e3b246`
- Amarelo Pálido: `#f2e1a3`
- Creme Esbranquiçado: `#fffbea`

**Sombra e detalhes:**
- Preto Profundo: `#000000`
- Azul Escuro Sombreado: `#0a142e`

> Observação: a paleta não inclui um vermelho. A solução adotada no site foi usar preto + anel creme para o nível de risco mais alto (ABYSS), em vez de inventar uma cor fora da paleta.

---

## 8. Stack técnica proposta

| Parte | Ferramenta |
|---|---|
| Detecção on-chain | PumpPortal (WebSocket) e/ou Helius |
| Dados on-chain (holders, wallets, pool) | Helius RPC — **somente leitura**, o agente nunca guarda chaves nem assina transações |
| Pontuação de risco | Regras determinísticas em Node.js, versionadas |
| Geração do texto do relatório | 1 chamada de modelo por relatório, atrás de **uma função única e trocável** (`generateReport(data)`) — começar com Gemini Flash (free tier) por ser gratuito no início; pode trocar para Claude ou outro provedor sem mexer no resto do sistema |
| Banco de dados | Postgres (Supabase) — relatórios, deployers, follow-ups |
| Site | Next.js, feed ao vivo via WebSocket, uma página fixa por relatório (`/dive/<endereço>`) |
| Monitoramento | UptimeRobot (uptime do agente e do site) |
| Hospedagem sugerida | Vercel (site) + Railway/Render (back-end) |

**Notas importantes de implementação:**
- Tratar erro 429 da API do Gemini com backoff exponencial + fila.
- Cachear relatório por token (não regenerar à toa).
- Confirmar limites de uso/rate limit atuais no Google AI Studio antes de depender deles (mudam com frequência).
- Ler os termos da API antes de qualquer uso comercial (o free tier pode excluir uso comercial e usa os dados para treinar modelos).

---

## 9. Estrutura do site (abyssagent.pro)

> Nome no site: **Abyss Agent** (o token continua **$ABYSS**; o nível de risco mais alto continua se chamando "Abyss"). Domínio em vista: `abyssagent.pro` (configurável via `NEXT_PUBLIC_SITE_URL`).

Implementado em `site/` (Next.js 16 + TypeScript + Tailwind v4, App Router). Página única (scroll) para o pitch + páginas dedicadas de URL fixa.

**Home (`/`)** — rail de profundidade lateral (0m–6000m); o fundo da página escurece conforme desce (gradiente do azul ao preto absoluto):
1. **Hero** (0m) — neve marinha (canvas), mascote com pulso de sonar, terminal rotulado "Simulated preview", contadores vazios + status "Agent in development — Phase 1".
2. **#how** (700m) — pipeline de 5 passos.
3. **#levels** (1500m) — régua de profundidade + 4 níveis. Não existe nível "safe".
4. **#sample** (2300m) — relatório de exemplo interativo (abas Final stretch / Migrated, sinais, texto do relatório, trilha do Ledger mostrando o risco mudando). Claramente marcado como exemplo.
5. **#deployers** (3000m) — reputação de deployers + ilustração do grafo de carteiras (funder → deployer → snipers → tokens).
6. **#infra** (3700m) — API, selo incorporável, oráculo on-chain, triagem para times, com schema JSON planejado.
7. **#tech** (4400m) — stack, com camadas planejadas marcadas.
8. **#roadmap** (5200m) — linha do tempo das 4 fases + "token gate".
9. **#limits** (6000m) — 6 regras fixas.

**Páginas dedicadas** (via `PageShell`: Nav + `main#main` + Footer):
- `/scan` — campo desabilitado até a Fase 2.
- `/ledger` — blocos de estatística, filtros por nível/estágio (funcionais, sobre lista vazia), tabela, backtest por nível. Tipo `LedgerEntry` já definido em `components/Ledger.tsx`.
- `/developers` — prévia da API (endpoints + schema), selo, struct do oráculo, triagem para times, regras de exibição para integradores.
- `/vault`, `/methodology` (inclui "regras → dataset → classificador" e viés de amostra), `/about`, `/privacy`.
- `/dive/[address]` — estado vazio + o relatório de exemplo mostrando o formato.
- `not-found` com tom da marca ("Depth 404m").
- Favicon (`app/icon.png`, fundo removido), OG image gerada (`app/opengraph-image.tsx`), `robots.ts`, `sitemap.ts`.

**Código compartilhado:** `lib/levels.ts` (os 4 níveis, cores, `levelChipStyle`), `lib/sections.ts` (profundidades do rail). Tokens de cor/tipo em `app/globals.css` (`@theme inline`); estilos base ficam dentro de `@layer base` — regra solta fora de layer sobrescreve utilitários do Tailwind v4.

**Pendências de infraestrutura/ops que não são código** (ação do usuário): comprar e proteger o domínio (WHOIS privado + 2FA), deploy (SSL vem automático na Vercel), conta Plausible/Umami, backup automático do banco (quando o backend existir).

## 9b. Agente de detecção (`agent/`)

Serviço Node/TypeScript separado do site (não roda em serverless — precisa manter conexão aberta o tempo todo; hospedagem futura: Railway/Render). Testado com dados reais em produção do pump.fun: ~25 tokens criados em 33s, e um `final_stretch` real detectado + snapshot de holders puxado em menos de 1 minuto de execução.

- **Detecção** (`pumpportal.ts`): WebSocket pro PumpPortal (`wss://pumpportal.fun/api/data`), só os eventos **grátis** `subscribeNewToken` e `subscribeMigration`. Reconecta sozinho com backoff.
- **Decisão de custo importante:** `subscribeTokenTrade` do PumpPortal é **pago** (0.01 SOL/10k eventos) — inviável assinar em todo token novo só pra saber o progresso da curva. Em vez disso, o progresso é calculado por conta própria.
- **Progresso da curva** (`bondingCurve.ts` + `curveTracker.ts`): decodifica a conta da bonding curve direto (layout Anchor: discriminator + reservas virtuais/reais + supply + `complete`, little-endian) via `getAccountInfo` da Helius, com polling a cada 20s por token rastreado. Para de rastrear um token depois de 2h sem migrar (a maioria morre rápido — não vale gastar crédito poll eterno).
- **Limite do Final Stretch:** **85% dos ~85 SOL** de reserva real (threshold de migração do pump.fun), configurável via `FINAL_STRETCH_THRESHOLD` no `.env`. Resolve o item que estava em aberto.
- Ao disparar `final_stretch` ou `token_migrated`, já puxa concentração de holders (reaproveita a mesma lógica do `/api/dive` do site) e loga tudo em JSON estruturado no console.
- **Persistência (feita):** Postgres no Supabase, conectado via **pooler** (`aws-0-us-east-1.pooler.supabase.com:6543`), não pela conexão direta (`db.xxx.supabase.co`) — essa só resolve em IPv6 e falhou na rede de desenvolvimento. Schema em `src/schema.sql`, migração via `npm run migrate`:
  - `deployers` — wallet, contagem de launches/final_stretch/migrated (reputação)
  - `tokens` — um por mint, com `creator`, `bonding_curve_key`, timestamps de cada estágio
  - `dives` — um por (mint, stage), com `signals` em jsonb, `level`/`report` ainda nulos (aguardando a pontuação)
  - `follow_ups` — estrutura pronta pro Ledger (+24h/+7d/+30d), ainda não alimentada
  - Testado com dado real: 17 tokens e 14 deployers salvos numa janela curta de execução.
- **Carteira do dev, histórico do deployer, snipers/bundles e grafo de carteiras (feito):** tudo em `src/wallets.ts`, calculado e salvo em `dives.signals` (jsonb) sempre que um `final_stretch` dispara.
  - `getDevHoldingPct` — resolve o dono de cada uma das maiores contas do token (via `getAccountInfo` jsonParsed) e confere se é o criador.
  - `getEarlyBuyers` — percorre o histórico da bonding curve desde o início (via `getSignaturesForAddress` + `getTransaction` jsonParsed padrão da Solana — **não** a "Enhanced Transactions API" da Helius, que está em modo legado e custa 100 créditos/chamada; o RPC padrão custa 1 crédito e tem schema estável), identificando quem comprou (saldo de token subiu) e em qual slot.
  - `detectBundles` — agrupa compradores pelo mesmo slot (bundle = mesma transação).
  - `getFunder` / `buildFunderGraph` — acha quem financiou com SOL cada carteira compradora (primeira transferência recebida) e agrupa compradores que compartilham financiador.
  - Histórico do deployer já vem de graça da própria tabela `deployers`, que cresce sozinha desde que a persistência existe.
  - Validado com dado real: achou de fato o financiador de uma carteira, e um caso real onde o dev comprou na criação mas não aparece mais entre os holders hoje (vendeu ou ficou com posição pequena).
- **4 bugs reais encontrados e corrigidos testando ao vivo** (vale a pena documentar porque não são óbvios):
  1. Tokens em **"mayhem mode"** vêm do PumpPortal com um `bondingCurveKey` que não pertence de fato àquele mint (valor repetido entre tokens diferentes) — esses tokens agora são registrados (deployer/token) mas não entram no polling de progresso. `curveTracker` também ganhou uma trava que recusa rastrear duas mints com a mesma bonding curve, por segurança.
  2. Logo após uma migração, a Helius às vezes ainda não indexou as novas contas de token ("could not find account" / "not a Token mint") — o agente agora tenta de novo uma vez após 4s antes de desistir.
  3. Mesmo quando a busca de holders falha de vez, a migração **ainda é salva** (com `top10_supply_pct = null`) em vez de perder o registro inteiro — antes, qualquer falha na parte de enriquecimento descartava o evento todo.
  4. Uma migração pode chegar pra um mint cuja criação o agente nunca viu (token lançado antes do processo subir) — `tokens.creator`/`bonding_curve_key` viraram opcionais e existe `ensureTokenExists` pra nunca quebrar a foreign key do `dives`.
- **2 bugs de escala encontrados e corrigidos depois, testando janelas mais longas (5-6 min em vez de poucos segundos):**
  5. O `pollAll` fazia uma chamada **de cada vez** (sequencial). Com dezenas de tokens novos por minuto, em poucos minutos o número rastreado passa de 100+ e um ciclo inteiro demora mais que o intervalo de 20s entre ciclos — os ciclos começam a se sobrepor e tudo atrasa cada vez mais. Corrigido com lotes paralelos (`POLL_CONCURRENCY = 20`) + uma trava que pula o ciclo se o anterior ainda não terminou, em vez de empilhar.
  6. Mesmo paralelizado, sem limite nenhum isso estoura o rate limit da Helius assim que o número rastreado cresce — **confirmado ao vivo**: depois de ~5 min, 100% dos polls passaram a falhar com HTTP 429. Três correções juntas resolveram:
     - `rateLimiter.ts` — um limitador de taxa (token bucket, ~5 req/s) por onde passa toda chamada à Helius do agente.
     - **Backoff adaptativo** por token em `curveTracker.ts`: quem não anda por 3 ciclos seguidos passa a ser checado com intervalo crescente (até 10min), em vez de sempre a cada 20s — reduz o volume de chamadas, não só a velocidade.
     - **Jitter** no agendamento — sem isso, tokens descobertos juntos ficavam sincronizados no mesmo ciclo pra sempre, criando picos (o "due" oscilava entre ~5 e 120+ mesmo com poucos tokens realmente ativos). Também: se a Helius devolver 429 mesmo assim, o limitador agora pausa tudo por 3s (`reportRateLimited`) em vez de só deixar a chamada falhar.
     - Validado numa segunda rodada de 6 minutos: **zero 429**, e um `final_stretch` real disparou o pipeline inteiro (holders + dev + deployer + 15 early buyers + 4 bundles + 1 grupo de financiador compartilhado) de ponta a ponta.
  - Comportamento em janelas de horas (não só minutos) ainda não foi observado — o backoff deveria estabilizar o volume de polls mesmo com o tracked set sempre crescendo, mas isso é projeto, não teste.
- **Site ligado no banco real (feito):** `site/src/lib/db.ts` usa o mesmo `DATABASE_URL` (pooler) do agente, só leitura. `/ledger` virou Server Component (`getRecentDives` + `getLedgerStats`, `revalidate = 30`) passando dado real pro componente interativo `Ledger`; `/dive/[address]` busca `getDivesForMint` e mostra os sinais reais coletados (sem inventar nível — mostra "Scoring pending" enquanto o motor de pontuação não existir). Testado com tokens reais: $GTA 6 Coin, $Agents, $Grok etc. aparecendo no Ledger com dado genuíno do agente.
- **Motor de pontuação v0.1 (feito):** `src/scoring.ts` — função pura `score(input) -> {level, points, rulesetVersion, reasons[]}`, determinística, sem LLM nenhum envolvido. `RULESET_VERSION = "v0.1"`, exportado e gravado em `dives.ruleset_version` em cada dive, exatamente pra viabilizar o que o §4 pede (relatório antigo permanece legível contra a régua da época mesmo se os pesos mudarem depois).
  - **Pesos atuais** (soma de pontos → nível: 0-15 Surface, 16-35 Twilight, 36-60 Midnight, 61+ Abyss):
    - `top10SupplyPct`: >50% = 20pts, >35% = 12pts, >20% = 5pts
    - `devHoldingPct`: >30% = 25pts, >15% = 15pts, >5% = 8pts
    - `deployerHistory`: primeiro launch da wallet = 0pts (neutro, não premia por "não ter histórico"); ≥5 launches = +10pts; ≥3 launches com 0 migrados = +15pts
    - `bundleCount`: ≥3 = 18pts, ≥1 = 8pts
    - `funderGroupCount`: ≥2 = 20pts, ≥1 = 10pts
  - Essas pesos são o **v0.1** chutado por mim a partir do que faz sentido com os sinais que já existem — não foram validados contra resultado real ainda (precisa dos follow-ups +24h/+7d/+30d rodando por um tempo pra calibrar de verdade, que é literalmente o próximo passo do roadmap/Fase 2). Mudar um peso = subir a versão e rodar `npm run backfill-scores` (`src/backfillScores.ts`) pra re-pontuar o histórico.
  - **Bug de metodologia achado e corrigido durante a validação:** testei a pontuação contra os dives reais já salvos (`backfill-scores`, rodado como dry-run primeiro) e quase todo token **migrado** deu concentração de 90-100% nos top 10 holders — não é whale, é o **próprio pool da PumpSwap** aparecendo como maior conta do token (assim que uma AMM pool funciona). O evento de migração do PumpPortal só manda o *tipo* do pool (`"pump-amm"`), não o endereço — não dá pra excluir por identidade. Solução adotada: `getHolderConcentrationExcludingLargest` (`helius.ts`) descarta sempre o **maior holder** antes de somar o top 10, assumindo que é o pool quando ele domina (confirmado contra 6 tokens reais: ex. um caso foi de 100% bruto pra 0.6% excluindo o #1). Usado só no estágio `migrated` — no `final_stretch` a curva de bonding já está com pouco saldo perto da migração, então a concentração bruta já é significativa sem ajuste.
  - Validado: 16 dives reais re-pontuados (`npm run backfill-scores`), níveis aparecendo de verdade no site (`/ledger`, `/dive/[endereço]`) em vez de "Scoring pending".
- **Geração do relatório com IA (feito):** `src/report.ts` — a "função única e trocável" do §8. `generateReport(input)` recebe o `ScoreResult` e devolve `{text, source: "model"|"fallback", note?}`. **Nunca lança exceção**: qualquer falha degrada pro `deterministicReport()`, que é só a concatenação das frases dos `reasons` — um dive sem parágrafo bonito ainda é um dive, mas um dive sem registro é um dive perdido.
  - **Provedor:** Gemini via REST (sem SDK, mesmo padrão do Helius/PumpPortal). Modelo em `GEMINI_MODEL`, chave em `GEMINI_API_KEY`.
  - **A IA não decide nada.** O prompt recebe só as frases já prontas dos `reasons` (que vêm da pontuação determinística), ordenadas por peso, e a instrução é costurar em 2-3 frases. Os valores de pontos **não** são passados — relatório que narra a própria aritmética lê como log de debug, e nível/ruleset já são campos separados na interface.
  - **O guard é código, não prompt** (`violatesRules`, exportado pra ser testável): palavras sempre proibidas (scam, rug, safe, moon, bullish/bearish…) + padrões de recomendação/previsão por regex. Se o modelo violar, o texto é descartado e cai no fallback. As regras do §12 são regra de produto — prompt é pedido, não garantia.
  - **Falsos positivos importam tanto quanto falsos negativos:** a primeira versão barrava "buy" como palavra solta, o que rejeitava a nossa própria frase de sinal *"4 bundled buy groups detected"* — todo token com bundle cairia pro fallback silenciosamente. Por isso o guard tem suíte de casos nos dois sentidos (18 casos, deve-rejeitar e deve-permitir).
  - **Dois bugs achados testando contra a API real:**
    1. `gemini-2.0-flash` foi aposentado — a API devolve 404 nomeando o substituto. Por isso o modelo é configurável por env em vez de fixo no código.
    2. O modelo novo **raciocina antes de responder, e os tokens de pensamento saem do mesmo orçamento**: com `maxOutputTokens: 300` ele gastou 285 pensando e devolveu meia frase (`finishReason: MAX_TOKENS`). Corrigido com `thinkingConfig.thinkingBudget: 0` (costurar 3 fatos dados não precisa de raciocínio) + folga no limite. E agora **qualquer `finishReason` diferente de `STOP` é tratado como falha** — relatório truncado é pior que relatório nenhum, porque corta no meio de um fato e ainda parece frase completa.
  - Retry com backoff exponencial em **429 (nossa cota) e 503 (capacidade deles)** — ambos significam "volte depois". Cache: `insertDive` usa `coalesce(dives.report, excluded.report)`, então um report existente nunca é regerado (§8).
  - **Limite real descobrido contra a API de produção:** `gemini-3.8-flash` no free tier permite só **20 requisições por dia** (não por minuto — confirmado no corpo do próprio erro 429, que nomeia a métrica `GenerateRequestsPerDayPerProjectPerModel-FreeTier` e o horário exato do reset). É pouquíssimo pra um agente que roda o dia inteiro; qualquer volume real de `final_stretch`/`migrated` vai estourar isso rápido. Decisão pendente: trocar pra um modelo/tier com cota maior, ou aceitar pagar assim que o volume justificar (§8 já previa isso: "confirmar limites antes de depender deles, mudam com frequência" — confirmado na prática).
  - **Bug sério achado por causa desse limite, e corrigido:** `generateReport` agora devolve `transient: true` quando a falha foi 429/503/esgotamento de tentativas (vs. permanente: sem chave, saída banida, resposta cortada). `index.ts` só grava `report` no banco quando `transient` é falso — do contrário deixa `null`. Sem isso, o texto seco do fallback teria sido gravado **para sempre** no primeiro dive que calhasse de pontuar durante uma cota esgotada (o `coalesce` do cache nunca deixaria regenerar depois). `src/backfillReports.ts` preenche os `report` que ficaram `null`, pulando de novo qualquer falha transitória — rodar com `npm run backfill-reports` assim que a cota resetar.
  - **Validado com conta/key real:** dos 16 dives históricos, 5 saíram com texto real do modelo antes de bater a cota diária; os outros 11 ficaram `null` (nunca gravados como fallback) esperando o próximo `backfill-reports`.
- **Bug achado no site, corrigido junto:** a página `/dive/[endereço]` já buscava `dive.report` do banco desde que a pontuação entrou no ar, mas **nunca renderizava** — o parágrafo do relatório simplesmente não aparecia em lugar nenhum. Aproveitei pra corrigir mais 3 problemas na mesma tela: o chip de nível usava cinza genérico em vez das cores da marca (`levelChipStyle`, igual ao Ledger); campos internos da pontuação (`scoreReasons`, `reportSource`) vazavam pra grade pública de sinais; e `curveProgress`/`devHoldingPct`/`deployerHistory` apareciam como número cru (`0.93`) ou objeto despejado em vez de formatados (`93%`, "9 launched · 0 final stretch · 0 migrated"). O texto que avisava "scoring e relatório ainda não existem" também tinha ficado mentiroso depois que o item 4 entrou no ar — atualizado.
- **O que ainda falta:** dados pós-migração além da concentração (venda do dev depois de migrar — hoje recalcula `devHoldingPct` no momento da migração mas não compara com o valor do final_stretch pra detectar dump), follow-ups +24h/+7d/+30d (tabela `follow_ups` existe mas nada escreve nela ainda — são esses dados que vão validar/recalibrar os pesos do v0.1), e a página `/developers` ainda mostra o exemplo ilustrativo em vez de dado real da tabela `deployers`.

## 9c. Deploy (Vercel)

Live em **https://abyss-agent.vercel.app** (conta `rochaacorporation`, projeto `abyss-agent`). Repo no GitHub: `Pvrochaa/abyss-agent` (privado), monorepo com `site/` e `agent/` juntos — `.vercel/` só existe dentro de `site/`.

**Bug real que travou o primeiro deploy, documentado porque não é óbvio:** o projeto foi criado via `vercel project add` (em branco) em vez de importado com detecção automática — isso deixou `framework: null` nas configurações do projeto. O `next build` rodava perfeito (local e remoto), mas a Vercel servia **404 em toda rota**, até `/robots.txt`, porque sem o framework declarado ela não aplica o adaptador de rotas do Next.js corretamente, mesmo com o build output tecnicamente correto. Resolvido com um `site/vercel.json`:
```json
{ "framework": "nextjs" }
```
Sinal de alerta pra reconhecer isso de novo: `vercel pull` mostrando `"framework": null` em `.vercel/project.json`, ou builds limpos que mesmo assim resultam em 404 universal.

**Quase-acidente a evitar:** `vercel link` sem especificar `--project` faz auto-match pelo nome da pasta + conta — nessa conta (cheia de projetos de clientes), isso quase vinculou nosso deploy a um projeto não relacionado chamado `site` (de outro cliente). Sempre usar `vercel project add <nome-específico>` + `vercel link --project <nome-específico>` nessa conta.

**Variáveis de ambiente em produção:** `HELIUS_API_KEY`, `DATABASE_URL` (mesmo banco do agente, via pooler) e `NEXT_PUBLIC_SITE_URL=https://abyss-agent.vercel.app` (trocar quando o domínio `abyssagent.pro` existir).

**Deployment Protection** (SSO da Vercel) estava ativa por padrão na conta/projeto e bloqueava acesso público — desativada manualmente no painel (Settings → Deployment Protection).
- **Risco de escala conhecido, ainda não resolvido:** com dezenas de tokens novos por minuto, o número de tokens sendo "pollados" a cada 20s cresce rápido — pode esbarrar em rate limit da Helius em volume alto. Provável próximo ajuste: filtrar o que entra no tracking (ex. só tokens com alguma atividade mínima) antes de gastar polling neles.

**Primeira integração real (Helius):** `lib/helius.ts` chama a RPC da Helius (supply, `getTokenLargestAccounts`, DAS `getAsset`) via `HELIUS_API_KEY` em `site/.env.local` (fora do git; `.env.example` documenta as chaves esperadas). Rota `app/api/dive/route.ts` expõe isso como `GET /api/dive?mint=<endereço>`, e `/scan` já usa de verdade — mostra supply, metadata e concentração do top 10 holders. É só a primeira fatia: ainda falta carteira do dev, histórico do deployer, wallets ligadas e a pontuação em si (isso continua precisando do PumpPortal + das regras determinísticas, não dá pra fazer só com RPC). `getTokenLargestAccounts` falha para tokens com holder count gigantesco (ex. USDC) — não é bug, é limite da Helius pra esse método; não afeta tokens pump.fun reais (poucos holders).

---

## 10. Papel da moeda $ABYSS

- A moeda é **combustível, não o produto**. O MVP deve rodar barato, pago do bolso, para o projeto existir mesmo que a moeda não renda.
- As fees financiam: RPC, API de IA, hospedagem, ferramentas — com **recibo público no Vault**.
- Benefícios para holders: mais scans por dia, alertas/acesso antecipado a relatórios de nível alto. **Sem promessa de retorno ou repasse de receita.**
- O dev deve declarar publicamente o que possui e o que pretende fazer (travar/vender) antes do lançamento.
- O ABYSS deve **auto-auditar o próprio token** e publicar esse relatório no dia 1, sem edição — ponto central de credibilidade.
- Lançar a moeda **só depois** de o MVP (Fase 2) estar rodando com dados reais — nunca antes.

---

## 11. Roadmap

1. **Fase 1 — Live MVP (sem moeda):** detecção, pontuação determinística, relatório com IA, feed ao vivo. O Ledger começa a acumular resultados reais.
2. **Fase 2 — Prova:** follow-ups reais 24h/7d/30d, backtests públicos por nível, reputação de deployers + grafo de carteiras, página de scan aberta, primeiro classificador treinado com os resultados do Ledger.
3. **Fase 3 — Distribuição:** API pública, selo incorporável, login com wallet e benefícios para holders.
4. **Fase 4 — Infraestrutura:** oráculo on-chain (programa Solana), licenciamento para agregadores, triagem para exchanges/fundos.

**Token gate:** $ABYSS só lança depois de a Fase 2 estar rodando com dados reais. Nunca antes.

---

## 11b. Tese estratégica — a "agência de rating" da pump.fun

Não existe uma Moody's/Chainalysis para memecoins. Quem virar a referência de confiança nesse nicho tem um produto **licenciável** (B2B), não só um site. Isso decide o que construir primeiro.

- **Moat = dados próprios:** (1) dataset rotulado — cada entrada do Ledger (sinais no momento da análise + resultado real depois) vira linha de treino para um classificador próprio (XGBoost/random forest); (2) grafo de carteiras próprio (quem financiou quem, quem já apareceu em outro rug); (3) oráculo on-chain — score publicado num programa Solana com `report_hash` para verificação.
- **Receita B2B:** API paga por volume (bots de trading), licenciamento para agregadores (DexScreener, Photon, Axiom…), selo incorporável (distribuição orgânica), plano enterprise (triagem automatizada para exchanges/fundos/compliance).
- **Camadas avançadas:** backtesting público e honesto (estatística retrospectiva, nunca recomendação), detecção de shilling coordenado (atenção aos termos das plataformas), visualização de grafo de carteiras estilo Arkham/Nansen focada em pump.fun, replay temporal do score.
- **Classificador vs. regras:** o classificador entra como evidência adicional, versionada e com backtest público; as regras determinísticas continuam como base auditável. Um LLM nunca decide o nível.
- **Ordem de execução:** MVP com volume real no Ledger → dataset + primeiro classificador (algumas centenas de casos) → widget + API pública → oráculo on-chain + parcerias B2B.

---

## 12. Limites éticos e legais (regras fixas do produto)

- **Nunca** dizer "compre" ou "venda", nem prever alta/queda de preço.
- **Nunca** acusar um projeto de golpe sem fato verificável — reportar o dado ("dev detém X% do supply"), não o veredito.
- **Nunca** prometer acertar sempre — o Ledger expõe os erros.
- **Nunca** prometer repasse de fees/receita a holders (quanto mais sério o projeto, mais isso parece valor mobiliário não registrado).
- **Nunca** criar pool de seguro/reembolso para quem perdeu dinheiro (produto financeiro regulado).
- **Nunca** rotular um token como "safe" — nem no site, nem no selo, nem na API ou em integrações de parceiros. O nível mais leve é Surface.
- Avisos fixos: "não é conselho financeiro", "ferramenta de pesquisa", "dados públicos on-chain" — no rodapé do site, na bio do X e em cada relatório.
- Considerar consulta a contador/advogado quando o projeto movimentar valor relevante.

---

## 13. Em aberto / próximas decisões

- Decidir se o X entra no lançamento ou só o site.
- Registrar `abyssagent.pro` (escolhido no lugar de abyss.pro), reservar o @ no X e checar o ticker $ABYSS.
- Definir canal de contato para B2B/enterprise (hoje a página `/developers` diz que não aceita cadastros ainda).
- Gerar sprite sheet do mascote (múltiplos quadros) para animação de verdade no site, se desejado.
