# Setup do time: motivos

Os motivos dos passos de `.claude/skills/pipeline-maestro/SKILL.md`, seção "Setup do time". Os passos e os comandos moram lá.

## Os papéis do time

- O maestro é a sessão que invoca a skill: despacha, acompanha e mantém a nota de estado, e nunca edita código.
- O executor roda o `/pipeline-execute` num clone isolado.
- O validador de API percorre um roteiro E2E; o validador de tela confere as capturas que o executor grava e percorre só os passos pontuais de portal; no app, percorre o roteiro de aparelho. É sempre um roteiro fechado por PR.
- O critério de cada roteiro é o de `<knowledge.verification>`; a skill é só a mecânica.
- A especialista de UX e o validador de reserva entram quando o profile os declara.

## Modelo do maestro

- A checagem do modelo da sessão na entrada é aviso, não parada, porque a skill não tem pin de modelo.
- `model` de papel com família (`opus`, `sonnet`, `haiku`) vale o ID de `.claude/pipeline/core/models.json`: é esse ID que o maestro põe no `{model}` do `command` ao recrutar e confere no cabeçalho do `maestri check`. Detalhe: `.claude/pipeline/core/profile-schema.md`, seção "`team`".

## Executor sem role e com dir

- O executor sobe sem `--role` e com `--dir` na raiz do clone: o papel entra por mensagem, porque o diretório do papel faz o Claude Code perder as settings e as skills do projeto. A armadilha completa, com o sintoma, está em `.claude/skills/pipeline-maestro/reference/armadilhas.md`, seção "Terminais e papéis".

## O floor não se apaga

- Apagar o floor apaga o clone onde o executor trabalha.
- A raiz do clone vai para `## Decisões`, para uma sessão nova achá-la sem o histórico (os `udid` e o slug do tenant já estão lá).
- Floor que já existe (retomada, demanda nova) se reaproveita. Antes do primeiro despacho, deixe o clone na base atualizada: `git switch <branches.base> && git pull --ff-only` na raiz do clone. Clone com mudança local → pare e pergunte ao humano; nunca descarte.

## Floor polyrepo fora do git

Passos dos passos 2 e 3 de `.claude/skills/pipeline-maestro/SKILL.md`, seção "Setup do time", quando o diretório de trabalho do Maestri (o pai dos checkouts) não está em nenhum repositório git e `maestri floor create` não tem o que clonar. Monorepo, ou polyrepo cujo diretório de trabalho é um repositório git: o passo 2 da skill, sem nada daqui.

Notação: `<ground>` é o diretório de trabalho do Maestri, o pai de `<raiz>`; `<dir>` é o `dir` do item de `workspace.repos` (ou o nome curto do `repo`), e o checkout principal de cada repositório é `<ground>/<dir>`; `<raiz do floor>` é `<ground>/worktrees/<nome>`, a pasta só de worktrees onde o floor trabalha.

1. **Repositórios.** Os da pilha: o de cada ticket dela (um ticket, um repositório). A fila (passo **Fila.** de "Fila e despacho") lê os itens `Ready` cujo `.content.repository` é o `repo` de qualquer item de `workspace.repos`, e o repositório de cada item da pilha ganha worktree; os bloqueadores se leem com `gh issue view <n> --repo <repo do item> --json blockedBy`. Ticket com `blockedBy` aberto em outro repositório espera o merge do blocker, como na fila de um repositório só: a pilha do cliente vem depois do merge da API de que ela depende. Pilha seguinte com repositório ainda sem worktree → rode os passos 2, 3 e 5 para ele antes do despacho.
2. **Worktree.** Para cada repositório da pilha, a partir da base buscada:
   ```bash
   git -C <ground>/<dir> fetch origin
   git -C <ground>/<dir> worktree add --detach <raiz do floor>/<dir> origin/<branches.base>
   ```
   `<branches.base>` é a do profile daquele repositório.
   `--detach` porque a branch da pilha quem cria é o `/pipeline-execute`, e porque o git não põe a mesma branch em dois worktrees (a `<branches.base>` já está no checkout principal). Worktree que já existe (retomada, demanda nova): primeiro `git -C <raiz do floor>/<dir> status --short`; mudança local → pare e pergunte ao humano, nunca descarte; limpo → `git -C <raiz do floor>/<dir> fetch origin` e `git -C <raiz do floor>/<dir> switch --detach origin/<branches.base>`.
3. **Dependências.** O `team.dev.install` de cada worktree é o do profile daquele repositório (`<ground>/<dir>/.claude/pipeline/profile.yml`), porque cada irmão tem a própria pilha técnica; rode-o dentro de `<raiz do floor>/<dir>`. A chave só existe dentro de `team:`: irmão sem `team:` (ou sem a chave) não a declara, e o maestro pergunta ao humano o comando de instalação daquele repositório, ou se o worktree dispensa, e grava a resposta em `## Decisões`; nunca roda ali o comando de outro repositório. O `worktree add` só traz o versionado: configuração local não versionada que o repositório exige para rodar teste (como `.env`) e a do agente (`.claude/settings.local.json`, que libera os comandos do executor) entram pelo mesmo comando; sem ele, pergunte ao humano. Falha → pare e mostre a saída. Arquivo local que o checkout principal `<ground>/<dir>` tem e o worktree ainda não tem depois do comando → pare e pergunte ao humano.
4. **Floor.** Com os worktrees prontos, `maestri floor create "<nome>" --no-git` e logo depois `maestri floor set-dir "<nome>" worktrees/<nome>`, antes de qualquer recrutamento: só com `--no-git` o floor trabalha no próprio `<ground>`, sem isolar nada, e o `set-dir` o move para a pasta dos worktrees. Confira a pasta em `maestri floor list` e grave `<raiz do floor>` em `## Decisões`.
5. **Executor por repositório.** Um por repositório da pilha, porque o `/pipeline-execute` só trabalha issue do repositório em que roda: terminal `[EXECUTOR <dir>] <team.roles.executor.tool>`, recrutado como no passo 3 da skill com `--dir <raiz do floor>/<dir>`, **sem `--role`**; os passos 4 e 5 da skill valem para cada um, e o `maestri check` confirma `<raiz do floor>/<dir>` no cabeçalho. Na skill e nas referências dela, todo `<EXEC>` e todo `[EXECUTOR] <team.roles.executor.tool>` é o executor do repositório do ticket ou do PR (despacho, reinício, correção, sentinela, pedido de capturas, desenho), `<raiz do clone>` é o `<raiz do floor>/<dir>` dele, e o `--parent` só nomeia branch do mesmo repositório.
6. **PR de um repositório da pilha.** Os comandos de checkout principal de "PR aberto pelo executor" rodam no repositório do PR: `git -C <ground>/<dir> fetch origin` e `git -C <ground>/<dir> switch --detach origin/<branch>` (nunca `switch <branch>`: a branch está aberta no worktree do executor, e o git a recusa em dois worktrees; a correção do executor também precisa dela livre); o SHA é `git -C <ground>/<dir> rev-parse HEAD`, conferido com `gh pr view <pr> -R <repo do PR> --json headRefOid --jq .headRefOid`. Ambiente de dev e roteiros seguem o profile do repositório do PR (`team.dev.*`, `team.e2e`, `team.credentials`, `team.portals`), e `<raiz do checkout principal>` (e `<raiz>`) passa a ser `<ground>/<dir>`; irmão sem `team:` → pergunte ao humano como validar antes de despachar roteiro. Os validadores e a UX sobem presos a uma raiz (`{root}` e as permissões do `command`): antes do primeiro roteiro de PR do irmão, recrute de novo (`--replace`) `<VAL-API>`, `<VAL-UI>` e, com `team.roles.ux` lá, `<UX>`, com o `command` do profile do irmão, `{root}` = `<ground>/<dir>` e `{model}` do `model` do papel no profile do irmão, como nos passos 6 a 12 da skill, e crie os portais do `team.portals` dele; ao voltar a PR de outro repositório, o mesmo com o profile dele. Registre em `## Decisões` de qual repositório estão os validadores. `<gate>` é `node <ground>/<dir>/.claude/pipeline/core/pipeline-gate.mjs`, inclusive no comando de selo dos roteiros, porque o gate lê o `repo` do profile da raiz onde mora. No "Merge", o `gh pr edit` leva `-R <repo do PR>`, e o maestro nunca roda `gh pr merge` em PR de irmão: o gancho do gate e a autorização são do repositório de `<raiz>`. O merge do PR de irmão é do humano, ou de uma sessão aberta em `<ground>/<dir>`, com o gate e a autorização daquele repositório. Antes de apagar as branches locais da pilha (passo 6 de "Merge"), destaque o worktree: `git -C <raiz do floor>/<dir> switch --detach origin/<branches.base>`.
7. **Desmontagem**, só a pedido do humano (o floor não se apaga por conta do maestro; seção "O floor não se apaga"). Antes, em cada worktree, confira `git -C <raiz do floor>/<dir> status --short` e os commits sem push (`git -C <raiz do floor>/<dir> log --oneline HEAD --not --remotes`); trabalho não empurrado → pare e pergunte. Depois, `git -C <ground>/<dir> worktree remove --force <raiz do floor>/<dir>` em cada worktree (sem ele, o repositório guarda referência a um worktree morto) e, do Ground, `maestri floor delete "<nome>" --keep-branch`: sem `--keep-branch`, o Maestri apaga as branches dos worktrees, que são a pilha.

## Quem cria os portais

- O validador de tela cria cada portal porque `portal create` liga o portal a quem o cria, e é ele quem o usa. O maestro e o validador de API nunca criam portal.
- O serial do emulador Android só existe depois que o portal o liga, e o maestro não está ligado ao portal; por isso o `udid` vem pela resposta do validador, não de um comando do maestro.
- O `udid` é fato da máquina: vai para `## Decisões` da nota e nunca entra no profile.

## A pasta de capturas da UX

- O `--dir` da especialista é a pasta de capturas, para ela ler os PNGs sem sair do diretório dela. Ela não se conecta à nota: quem registra é o maestro.

## Conexões só validador e nota

- O recrutado já nasce ligado ao maestro, e a nota nasce ligada ao maestro, que a criou. `maestri connect` liga só agente e nota, então as únicas conexões a fazer são validador ↔ nota.

## Portais e especialista de UX

Passos dos passos (os números são os de `.claude/skills/pipeline-maestro/SKILL.md`):

9. **Portais de navegador.** Resolva `<team.portals>` (todos os itens) numa lista com um `maestri portal create <url> "<name>"` por item, `{slug}` trocado pelo slug de `## Decisões`.
10. **Portais de aparelho** (só com `<team.devices>` declarado). Rode `maestri portal devices` e escolha, para cada item de `<team.devices>`, um aparelho **livre** da `platform` e do `formFactor` declarados.
    - Acrescente à lista, um por item, `maestri portal create --simulator <id> "<name>"` seguido de `maestri portal info "<name>"`.
    - → nenhum aparelho livre que sirva: pergunte ao usuário (criar aparelho é dele).
11. **Enviar os portais.** Uma só mensagem: `maestri ask "[VALIDADOR UI] <team.roles.validatorUi.tool>" "<lista>"`, com os passos 9 e 10, pedindo ao validador que responda com o `udid` da primeira linha de cada portal de aparelho.
    - O validador de tela cria cada portal com o nome exato; o maestro não cria portal, e o validador de API também não.
    - Grave cada `udid` em `## Decisões`, nunca no profile.
    - Detalhe: `.claude/skills/pipeline-maestro/reference/setup.md`, seção "Quem cria os portais".
12. **Especialista de UX** (só com `<team.roles.ux>` declarado). `mkdir -p <raiz do checkout principal>/<team.roles.ux.dir>`, depois recrute **sem `--role`**:
    - `maestri recruit "[UX] <team.roles.ux.tool>" --command "<team.roles.ux.command>" --dir <raiz do checkout principal>/<team.roles.ux.dir>`, com `{root}` e `{model}` trocados (`{root}` pela raiz do checkout principal, `git rev-parse --show-toplevel` no Ground)
    - O "trust this folder" se responde como no passo 7; mande `.claude/skills/pipeline-maestro/roles/ux.md` com `<team.roles.ux.audience>` resolvido: `maestri ask "[UX] <team.roles.ux.tool>" "<conteúdo>"`.
    - Sem a chave: registre na nota "validação de UX não configurada" e siga.
    - A especialista não se conecta à nota: quem registra é o maestro.
    - Detalhe: `.claude/skills/pipeline-maestro/reference/setup.md`, seção "A pasta de capturas da UX".

## Recrutar os validadores

Passos dos passos 6 e 7 de `.claude/skills/pipeline-maestro/SKILL.md`, seção "Setup do time":

6. **Validador de API.** Resolva as `<team.…>` de `.claude/skills/pipeline-maestro/roles/validador-api.md` num arquivo do scratchpad, `maestri role create "Validador API" "$(cat <arquivo>)"` (existe → `role write`) e `maestri recruit "<VAL-API>" --role "Validador API" --command "<team.roles.validatorApi.command>"` (`{root}` = `<raiz>`, `{model}` resolvido). Sem lista de portais.
7. **Validador de tela.** `maestri recruit "<VAL-UI>" --command "<team.roles.validatorUi.command>" --dir <raiz>` (`{root}` = `<raiz>`, `{model}` resolvido), **sem `--role`**; "trust this folder" → `maestri ask "<terminal>" --raw "\n"`; mande `.claude/skills/pipeline-maestro/roles/validador-ui.md` resolvido por `maestri ask`.
