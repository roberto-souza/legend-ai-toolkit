# Por que o profile recusa

Os motivos das recusas e da trava do `pipeline-project-profile`; as ações estão no checklist da skill.

## Combinações obrigatórias

- `topology: polyrepo` exige `workspace.repos`, com `repo` em cada item: sem a lista não há como saber qual issue é deste repositório nem onde estão as outras.
- `issues.titleUnit: repo` exige `topology: polyrepo`: a unidade só pode ser o repositório quando há mais de um sob o board.
- `branches.base` diferente de `branches.default` exige `closing.mode: close-references-mutation`: com base fora da default o GitHub ignora o `Closes #N`, e o PR nasceria sem vínculo.
- `closing.mode: close-references-mutation` exige `closing.workflow`: quem fecha a issue no merge é aquele workflow, não o GitHub.
- Com `topology: polyrepo`, `<repo>` precisa estar em `workspace.repos`: profile que não se declara entre os irmãos deixa o executor sem como decidir o que é deste repositório.

## Trava de repositório

- Pode haver vários projetos na mesma máquina com a mesma estrutura de pipeline.
- Um comando de Project carrega `--owner` e um número, e nenhum dos dois é derivado de onde você está: o comando certo na pasta errada escreve no board errado, com exit 0 e sem sintoma.
- `gh repo view` resolve pelo remote do diretório atual: é a única coisa na cadeia que sabe onde você está de verdade.

## Polyrepo

- A trava vale ainda mais: o board é compartilhado, os números de issue colidem entre os irmãos e um comando de Project não sabe de onde foi chamado.

## Landing

- `landing.taste` aceita só `default` (o `taste` padrão do core) ou um caminho `.md` do projeto, que **substitui** o padrão por inteiro: mesclar dois arquivos de gosto cria o caso "qual linha vale", e quem quer só acrescentar copia o padrão e edita. Valor que não é nem um nem outro é erro de digitação.
- `landing.formatCommand` exige `{files}`: comando de projeto sem o lugar do argumento é a falha silenciosa mais provável (formata tudo, ou nada), e a recusa é barata, como em `{udid}` e `{bodyFile}`.
- `landing.lineBudget` aceita só `logic` e `section`: chave de outro nome é erro de digitação (`sections`) que, sem recusa, vira o default em silêncio.
- `landing.app` e `landing.handoff` são relativos, sem `..`, e diferentes: o profile é versionado, e o handoff pode ser ignorado pelo git enquanto o app não; apontar os dois para o mesmo lugar mistura ou versiona o que não devia.

## Observabilidade

- `observability.provider` aceita só `sentry`: o processo da triagem é genérico, mas a leitura pelo MCP, o formato do id e o vínculo pelo PR foram conferidos só nesse provedor. Outro valor seria um provedor que o core nunca leu, e a triagem falharia no meio, depois de gastar a sessão.
- Os fatos ficam na extensão `observability.md`, e não no profile, como os do `landing.md`: são prosa e rótulos que só o módulo lê.

## Teto do arquivo de instruções

- `knowledge.instructionsBudget` é um inteiro positivo, em bytes: o guard `document-budget.mjs` compara o tamanho do arquivo com ele. Texto, zero, negativo ou fração é erro de digitação que, sem a recusa, só apareceria no gate, como falha do guard.

## Ferramenta de captura

- `team.capture.command` exige `{scenarios}`, `{sha}`, `{out}` e `{root}`: sem um deles, a ferramenta captura o arquivo errado, o SHA errado, grava fora da pasta da rodada ou não acha a credencial do checkout principal, sem sintoma, como em `{udid}` e `{bodyFile}`.
- `team.capture` exige `team.roles.ux`: com a ferramenta, quem lê as capturas e grava os selos `screen` e `ux` é a UX, e as capturas vão para `team.roles.ux.dir`.

## Desenho

- `design.tool` aceita só `paper`: o processo do desenho é genérico, mas as ferramentas de MCP, a URL do arquivo e da página e a exportação foram conferidas só nessa ferramenta. Outro valor seria uma ferramenta que o core nunca leu, e o designer falharia no meio, depois de gastar a cota de chamadas.
- `design.file` com `paper` precisa da URL do arquivo: é dela que sai o id que o doctor e o designer passam ao MCP, e é ela que o ticket completa com a página.
- `design.references` é relativo, sem `..`: o profile é versionado, e caminho absoluto morre na máquina seguinte (a mesma razão de `landing.handoff`).
- `team.roles.designer` é obrigatória com `design:` e `team:`: com o time, quem desenha é o designer, e o maestro não tem a quem pedir a fase de desenho sem ele. Sem `team:`, quem desenha é a própria sessão do `/pipeline-ticket`, pelo mesmo papel.

## Camada do time

- `team.overlays` dentro de `.claude/pipeline/core/` seria apagado ou acusado de deriva pelo `verify.mjs` na próxima atualização: a camada é do projeto, e o core é do toolkit.
- Caminho absoluto ou com `..` aponta para fora do repositório, e a camada deixa de ser versionada com o projeto.
