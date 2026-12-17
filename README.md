<a id="topo"></a>

<p align="center">
  <img src="docs/assets/readme/hero.svg" alt="Brasão do Legend AI Toolkit: escudo vinho com pergaminho e lacre, espadas cruzadas e o estandarte com o nome do kit" width="100%">
</p>

<p align="center">
  <strong>Kit de Ferramentas das Lendas da IA.</strong><br>
  Um pipeline de agentes que leva a demanda do ticket ao merge, com revisão em contexto limpo, selos no commit e merge só quando o humano pede.
</p>

<p align="center">
  <a href="#02--instale-o-códice"><strong>INSTALAR NUM REINO →</strong></a>
  &nbsp;·&nbsp;
  <a href="#07--mude-o-códice"><strong>ATUALIZAR O CÓDICE</strong></a>
  &nbsp;·&nbsp;
  <a href="#03--a-campanha"><strong>CONHECER AS ORDENS</strong></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-7a1f2b" alt="Licença MIT"></a>
  <img src="https://img.shields.io/badge/vers%C3%A3o-0.10.0-c9a227" alt="Versão 0.10.0">
  <img src="https://img.shields.io/badge/node-%E2%89%A522-3b2a1a" alt="Node 22 ou mais novo">
  <img src="https://img.shields.io/badge/idioma-pt--BR-2f5d50" alt="Em português do Brasil">
</p>

---

Toda lenda começa com um códice. Este é o nosso: as regras, as ordens e os ritos que um time de agentes de IA segue para transformar um pedido em código mergeado, sem atalho e sem esquecer etapa. O códice é um só, e cada reino (cada projeto) o copia inteiro, acrescentando apenas as suas próprias leis.

Na prática, este repositório é a **fonte única** de um pipeline para o Claude Code (e agentes compatíveis): o core com o contrato e o gate de selos, as skills `pipeline-*`, os subagentes e o instalador que leva tudo para o seu projeto.

## 00 / Escolha sua jornada

| Você quer... | Vá para |
| --- | --- |
| Levar o pipeline para um projeto que ainda não o tem | [02 / Instale o códice](#02--instale-o-códice) |
| Trazer a versão nova para um projeto que já o tem | [07 / Mude o códice](#07--mude-o-códice), passo "Atualizar um reino" |
| Entender o fluxo do ticket ao merge | [03 / A campanha](#03--a-campanha) |
| Saber por que o merge foi bloqueado | [04 / Os selos e o portão](#04--os-selos-e-o-portão) |
| Orquestrar um time inteiro de agentes | [05 / A távola](#05--a-távola) |
| Saber o que é do toolkit e o que é do seu projeto | [06 / O que é do códice e o que é do reino](#06--o-que-é-do-códice-e-o-que-é-do-reino) |
| Mudar uma regra do pipeline | [07 / Mude o códice](#07--mude-o-códice) |
| Medir quanto cada ticket custou | [08 / Conte o tesouro](#08--conte-o-tesouro) |

## 01 / Prepare o reino

Antes de chamar os agentes, o reino precisa de:

- **Node 22 ou mais novo** (o instalador e o gate não têm dependência npm);
- **git**, com o projeto num repositório;
- **[GitHub CLI](https://cli.github.com/)** (`gh`) autenticado, e um GitHub Project com as colunas `Backlog`, `Ready`, `In progress`, `In review` e `Done` (sem board, só a revisão de diff funciona);
- **[Claude Code](https://claude.com/claude-code)** — Codex, Gemini e Grok leem as mesmas skills por symlink;
- um **gate local**: o comando que roda lint, tipos e testes do projeto (o pipeline não inventa um; ele usa o seu).

## 02 / Instale o códice

<p align="center">
  <img src="docs/assets/readme/instalacao.svg" alt="Do códice ao reino: o repositório do toolkit, o install.mjs que copia e mescla os ganchos, o projeto com toolkit.lock e o verify.mjs que falha se o core for editado à mão" width="100%">
</p>

**Pelo agente (recomendado).** Na raiz do seu projeto, cole na sessão do agente:

```text
Leia https://raw.githubusercontent.com/roberto-souza/legend-ai-toolkit/main/prompts/01-instalar.md e execute a seção "O que o agente faz" neste repositório.
```

O agente confere o terreno, mostra o que vai mudar, instala, monta o `profile.yml` **lendo os fatos reais do projeto** (perguntando o que não souber), põe a guarda de deriva no seu gate, roda o `/pipeline-doctor` e abre o PR. O merge é seu. O agente clona o toolkit numa pasta temporária; com um clone seu, troque a URL pelo caminho local. O roteiro completo está em [`prompts/01-instalar.md`](prompts/01-instalar.md).

**Direto pelo script.** Se você só quer os arquivos, com um clone de `https://github.com/roberto-souza/legend-ai-toolkit`:

```bash
node ~/caminho/do/legend-ai-toolkit/scripts/install.mjs --to . --check   # mostra o que mudaria, sem escrever
node ~/caminho/do/legend-ai-toolkit/scripts/install.mjs --to .           # instala
```

O `install.mjs`:

- copia `core/` para `.claude/pipeline/core/`, `skills/pipeline-*` para `.claude/skills/` e `agents/pipeline-*.md` para `.claude/agents/`;
- grava `.claude/pipeline/toolkit.lock` com a versão e o sha256 de cada arquivo;
- remove do espaço do toolkit (`.claude/pipeline/core/`, `.claude/skills/pipeline-*`, `.claude/agents/pipeline-*.md`) tudo o que ele não traz, inclusive sobra de um core copiado à mão;
- recusa escrever através de link simbólico e confere o `settings.json` antes de escrever qualquer coisa;
- mescla os três ganchos do gate no `.claude/settings.json`, sem duplicar e sem apagar o que já está lá;
- põe `env.CLAUDE_CODE_AUTO_COMPACT_WINDOW` (250000) no mesmo arquivo, sem trocar o valor que o projeto já tenha;
- com `team:` no profile, mescla o gancho `SessionStart` (`compact`) que manda o orquestrador reler a nota do time; sem `team:`, não põe e tira o que tiver posto;
- lê o `profile.yml`, mas **nunca escreve** nele, nas extensões nem em skill que não seja `pipeline-*`.

Rodar duas vezes não muda nada na segunda vez.

## 03 / A campanha

<p align="center">
  <img src="docs/assets/readme/campanha.svg" alt="A campanha em cinco marcos: Ticket, Execução, Revisão em contexto limpo, Selos no commit e Merge pedido pelo humano" width="100%">
</p>

| Fase | Comando | O que acontece | Entrega |
| --- | --- | --- | --- |
| 1 · Ticket | `/pipeline-ticket` | a demanda vira uma ou mais issues prontas para um agente executar sozinho, fatiadas e com critério de aceite | issues no board, em `Backlog` |
| 2 · Execução | `/pipeline-execute #26 #27` | uma branch por ticket, no checkout local; a sessão orquestra e o `pipeline-implementer` escreve o código | commits locais com o gate verde |
| 3 · Revisão | (interna) | o `pipeline-reviewer` lê o diff em contexto limpo, **antes de existir PR**; o revisor de segurança entra quando o gatilho dispara | laudo `APPROVED` |
| 4 · Selos | (interna) | o push, o PR e o selo `pipeline/review` no SHA da cabeça; os validadores gravam os demais | PR selado |
| 5 · Merge | o humano pede | o portão confere os selos e o pedido em texto livre | PR mergeado |

Outros comandos: `/pipeline-doctor` (o reino está pronto?), `/pipeline-security` (varredura da superfície inteira, com prova de exploração; o eixo `supply-chain`, opt-in, audita dependências, runtime e imagens pela saída das ferramentas do projeto, sem prova de exploração), `/pipeline-maestro` (a távola, na seção 05) `/pipeline-landing` (módulo opt-in de landing page: do briefing aos tickets e à validação da página construída, com `landing:` no profile) e `/pipeline-triage` (módulo opt-in de triagem de erros de produção, abaixo). Várias issues viram uma pilha, executada na ordem pedida; um `blockedBy` aberto espera o merge do bloqueador.

**Os batedores: triagem de erros de produção (opt-in).** Com `observability: { provider: sentry }` no profile e a extensão `observability.md` preenchida pelo [template](templates/pipeline/observability.md), o `/pipeline-triage` lê pelo MCP do Sentry as issues não resolvidas do ambiente padrão na janela padrão (ou só a issue cujo id você passar), localiza o código, classifica cada uma em bug, cenário de negócio tratado como 5xx ou ruído, agrupa por causa e mostra um laudo. Só com o seu OK ele chama o `/pipeline-ticket`, e o id do Sentry vai no corpo da issue e, como `Fixes <ID>`, no corpo do PR. Ele nunca resolve, arquiva, ignora nem comenta nada no Sentry, e dado pessoal não entra no laudo nem no ticket. Para ligar o MCP, uma vez por projeto:

1. declare o servidor no `.mcp.json` da raiz do projeto (escopo de projeto, versionado, sem token; nunca no `~/.claude.json`), com o transporte HTTP e a URL do MCP remoto oficial do Sentry, escopada à organização e ao projeto (com mais de um projeto em **Projetos**, escope só à organização, `https://mcp.sentry.dev/mcp/<organização>`, ou o servidor não alcança os outros):

   ```json
   { "mcpServers": { "sentry": { "type": "http", "url": "https://mcp.sentry.dev/mcp/<organização>/<projeto>" } } }
   ```

   ou, pelo terminal, `claude mcp add --scope project --transport http sentry https://mcp.sentry.dev/mcp/<organização>/<projeto>`. O nome do servidor (`sentry`) é o mesmo do rótulo **Servidor MCP** do `observability.md`;
2. abra o Claude Code no projeto, aprove o servidor do `.mcp.json` quando ele perguntar e rode `/mcp` → o servidor → autenticar: o login é OAuth, no navegador, com a sua conta do Sentry, e a credencial fica no Claude Code, fora do repositório;
3. no consentimento, a triagem precisa só de leitura de issues e eventos. Para travar a escrita também do lado do Claude Code, ponha em `permissions.deny` do `.claude/settings.json` as ferramentas do servidor que mudam issue, pelos nomes que o `/mcp` lista;
4. rode o `/pipeline-doctor`: o item 30 confere o `.mcp.json`, a extensão e que nenhum token ficou em arquivo versionado nem em `.claude/settings*.json`.

**O traço antes da forja: desenho antes do ticket (opt-in).** Com `design:` no profile, a tela nasce desenhada no [Paper](https://paper.design), pelo MCP dele, e aprovada pelo humano **antes** do ticket. Um arquivo do Paper por projeto, com uma página de referência por app e uma página por tela de demanda, é o repositório oficial das telas. Com o time, o **designer** (`team.roles.designer`) desenha a partir dos tokens e dos componentes reais do projeto, um artboard por tela e estado (`<tela>/<estado>/<viewport>`), e, na aprovação, exporta os PNG, grava o JSX de cada artboard e escreve o `decisoes.md` em `<design.references>/<demanda>/desenho/`; sem time, a própria sessão do `/pipeline-ticket` desenha pelo mesmo papel. O ticket aponta a página, os artboards e a pasta; a execução lê os PNG e os JSX dessa pasta, sem gastar MCP, e traduz para os componentes do projeto. Com `team.capture`, a validação de tela da parte web deixa de dar nota: confere, par a par, a captura contra o artboard aprovado (`CONFORME`, `DIVERGE POR DECISÃO` ou `DIVERGE`), mais as medidas da ferramenta, e a melhoria notada vai para as sugestões futuras, sem rodada nova. O que o código não consegue cumprir volta ao designer. O app móvel segue com nota de UX, com o desenho como decisão do solicitante. Para ligar, uma vez por máquina e por projeto:

1. instale o Paper Desktop, abra o arquivo do projeto e ligue o MCP local: no Claude Code, `claude plugin marketplace add paper-design/agent-plugins` e `claude plugin install paper-desktop@paper` (servidor `paper`); no Codex, `codex mcp add paper -- ~/.paper/bin/paper mcp`. O MCP remoto (`https://mcp.paper.design`) é opcional;
2. o plano grátis do Paper tem 100 chamadas de MCP por semana: as instruções do fluxo economizam (clone de estado, captura de tela só nos checkpoints, exportação e JSX gravados uma vez, na aprovação), mas uma demanda grande pede o plano Pro;
3. declare `design:` no profile (`tool: paper`, `mcp`, `file`, `pages`, `references` e, se quiser, `foundations`) e, com `team:`, `team.roles.designer`;
4. rode o `/pipeline-doctor`: o item 31 chama o MCP uma vez e confere que as páginas de `design.pages` existem no arquivo.

## 04 / Os selos e o portão

<p align="center">
  <img src="docs/assets/readme/selos.svg" alt="Quatro lacres de cera: review, para todo PR; e2e, para PR de API; screen e ux, para PR de tela; e o portão que só abre para o comando de merge com número" width="100%">
</p>

Um **selo** é um status de commit `pipeline/<selo>` com `success` no SHA da cabeça do PR. Que selos cada PR exige depende dos caminhos que ele toca (`seals.kinds` no profile): todo PR exige `review`; PR de API exige `e2e`; PR de tela exige `screen` e `ux`. Commit novo zera os selos, e um selo de validação só é herdado (`carry`) quando o delta não toca o tipo que o exige.

O **portão** é um gancho do Claude Code (`pipeline-gate.mjs hook`): só a forma exata de merge com número passa, e só com todos os selos **e** o pedido do humano. O pedido é uma mensagem curta, que abre com ele: `pode mergear o #12 e o #13`, `segue com o merge da pilha`. Negação, pergunta, condição ou exceção (`menos o #14`, `se der`) não autorizam. Não existe flag para pular. Contrato e risco residual: [`core/seals.md`](core/seals.md) e [`core/seals-reference.md`](core/seals-reference.md).

## 05 / A távola

<p align="center">
  <img src="docs/assets/readme/tavola.svg" alt="A távola: o maestro na cabeceira, o executor, o validador de API, o validador de tela e a UX ao redor do board" width="100%">
</p>

Opcional. Com a chave `team:` no profile, a skill `pipeline-maestro` monta um time de agentes em terminais separados: o **maestro** despacha a fila do board, o **executor** implementa e abre o PR, o **validador de API** roda o roteiro na rota real e grava `e2e`, o **validador de tela** percorre as telas e grava `screen`, e a **UX** dá a nota e grava `ux`. Cada papel declara a ferramenta e o modelo; os validadores podem ser de outro fornecedor. Sem `team:`, o pipeline funciona inteiro numa sessão só, e o PR exige apenas `review`. Com `team.capture`, o projeto declara a própria ferramenta de captura: o executor escreve só os cenários, as medidas (alvo de toque, contraste, estouro, `aria-*`) reprovam sozinhas, e a UX lê cada captura uma vez e grava `screen` e `ux`. No módulo de landing, o **ilustrador** (`team.roles.illustrator`) é um papel opcional, sem selo: gera as imagens que a skill de landing pede. Com `design:`, o **designer** (`team.roles.designer`) desenha as telas no Paper antes do ticket, também sem selo: uma tela por sessão, todo estado na variante padrão e as outras variantes só na tela principal de cada fluxo. Com `team.roles.po`, o **PO** escreve e discute com o humano a proposta de produto antes do desenho e do ticket, sem selo.

## 06 / O que é do códice e o que é do reino

| Camada | Onde vive | Quem muda |
| --- | --- | --- |
| **Core** — contrato, formato dos arquivos, princípios, gate de selos, guarda de deriva, guarda do teto do arquivo de instruções e os modelos do módulo de landing | `.claude/pipeline/core/` | só o toolkit |
| **Skills e agents `pipeline-*`** | `.claude/skills/pipeline-*`, `.claude/agents/pipeline-*.md` | só o toolkit |
| **Profile** — repositório, board, gate, idioma, stack, time, desenho | `.claude/pipeline/profile.yml` | o projeto |
| **Desenho (opt-in)** — o arquivo de design do projeto e os PNG aprovados de cada demanda, ligado por `design:` no profile e pelo MCP da ferramenta | o arquivo no Paper; `<design.references>` | o projeto, pelo designer |
| **Camada do time (opt-in)** — o que o projeto acrescenta a cada papel do time (fontes, telas irmãs, regras de texto, scripts de ambiente), um `<papel>.md` por papel e o `maestro.md`, ligada por `team.overlays` no profile; o maestro a anexa ao papel do toolkit ao recrutar | `<team.overlays>`, ex.: `.claude/pipeline/team/` | o projeto |
| **Extensões** — `rules.md`, `ticket.md`, `security.md`, `verification.md`, `landing.md` e `observability.md` (opt-in) | `.claude/pipeline/` | o projeto |
| **Módulo de landing (opt-in)** — comando e skill `pipeline-landing`, ligado por `landing:` no profile e pela extensão `landing.md` | `.claude/skills/pipeline-landing*`, `.claude/pipeline/core/landing/` | só o toolkit; os fatos, o projeto |
| **Módulo de triagem (opt-in)** — comando `pipeline-triage` e skill `pipeline-triage-errors`, ligado por `observability:` no profile, pela extensão `observability.md` e pelo servidor MCP no `.mcp.json` | `.claude/skills/pipeline-triage*` | só o toolkit; os fatos e o `.mcp.json`, o projeto |
| **Skills de stack e as demais** | `.claude/skills/<outra>` | o projeto |

As ferramentas opcionais de landing, em [`tools/landing/`](tools/landing/), não são instaladas: rodam do clone do toolkit, e nada no core depende delas. O prefixo `pipeline-` é do toolkit: o instalador remove dali o que ele não traz. **Extensão acrescenta regra, nunca remove gate do core.** Opcional: com `knowledge.instructionsBudget` no profile, o `document-budget.mjs` no gate do projeto reprova o arquivo de instruções acima do teto, porque ele é índice (regra em uma linha e ponteiro; o detalhe mora fora). O schema do profile está em [`core/profile-schema.md`](core/profile-schema.md), e os templates em branco, em [`templates/pipeline/`](templates/pipeline/).

## 07 / Mude o códice

**Mudar uma regra.** Toda mudança no core, numa skill ou num agent nasce **aqui**, nunca no projeto: o `verify.mjs` que o projeto roda no gate falha quando um arquivo do lock é editado à mão. O ciclo:

1. PR neste repositório, com `npm test` e `npm run guard` verdes (o workflow `Validate` confere de novo);
2. versão nova em `VERSION`, `package.json`, `CHANGELOG.md` e no badge do README — quebra do contrato do profile sobe o major, recurso novo sobe o minor, correção sobe o patch;
3. depois do merge, uma [release do GitHub](https://github.com/roberto-souza/legend-ai-toolkit/releases) `vX.Y.Z`, com a seção do changelog como notas:

```bash
node scripts/release-notes.mjs X.Y.Z > notas.md
gh release create vX.Y.Z --target main --title vX.Y.Z --notes-file notas.md
```

O workflow `Release` roda depois da publicação e fica vermelho com a release fora de `vX.Y.Z`, fora da `main`, com `VERSION` diferente ou sem seção no changelog; aí apague a release e a tag e refaça.

**Atualizar um reino.** Na raiz do projeto, cole na sessão do agente:

```text
Leia https://raw.githubusercontent.com/roberto-souza/legend-ai-toolkit/main/prompts/02-atualizar.md e execute a seção "O que o agente faz" neste repositório.
```

O agente confere a deriva, lê o changelog entre as versões, reinstala, roda o doctor e abre o PR. Roteiro: [`prompts/02-atualizar.md`](prompts/02-atualizar.md).

**Guarda de neutralidade.** O códice serve a todos os reinos, então nenhum arquivo dele cita um projeto: `npm run guard` recusa os nomes listados em [`scripts/neutrality.json`](scripts/neutrality.json).

## 08 / Conte o tesouro

```bash
node ~/caminho/do/legend-ai-toolkit/scripts/token-usage.mjs --since 2026-10-16T09:00   # na raiz do projeto
node ~/caminho/do/legend-ai-toolkit/scripts/token-usage.mjs --project meu-projeto --days 7
```

Estima o custo dos transcritos locais do Claude Code por papel (sessão principal, implementer, reviewer…), por sessão e por ticket. Sem `--project`, usa o projeto da pasta atual e os worktrees dele em `.claude/worktrees/`. É estimativa, pelos preços públicos por milhão de tokens; não é guarda.

---

## Créditos

O formato deste README, com as seções numeradas e a instalação por prompt, é inspirado no [vibe-coding-toolkit](https://github.com/soumatheusgomes/vibe-coding-toolkit), de Matheus Gomes.

## Licença

[MIT](LICENSE) © 2026 Roberto Pedroso de Souza.

<p align="right"><a href="#topo">Voltar ao topo ↑</a></p>
