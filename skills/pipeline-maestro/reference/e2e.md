# E2E de API

## Arquivos temporários

Cada rodada tem a pasta `<raiz do checkout principal>/.maestri/e2e/pr<pr>/`, com `<papel>.cookies` (com `team.e2e.auth` `cookie`) ou `<papel>.auth.headers` (com `tokens`), `<papel>.login.out`, `<papel>.<nome da credencial>` e, no login assinado, `<papel>.body.json` e `<papel>.headers`. A pasta precisa continuar ignorada pelo git: os arquivos de credencial e o corpo do login guardam segredo, e com `tokens` a resposta do login e o `auth.headers` guardam o token.

O maestro apaga e cria a pasta (`rm -rf`, depois `mkdir -p`) antes de despachar e a apaga depois de cada resposta; o validador não apaga nada, porque a regra de permissão de `rm` não limita os argumentos.

## Login assinado

Os três comandos (corpo por `jq -n --rawfile …`, com cada credencial entrando como `($<nome> | rtrimstr("\n"))`, porque o `grep | cut >` grava o `\n` final e a senha sairia com ele, assinatura e envio) ficam numa linha de shell com `&&`, para nada rodar entre assinar e enviar. `{bodyFile}` é absoluto, porque o comando de assinatura pode rodar em outro diretório. `--data-binary @file` envia os bytes assinados; `-d` com string os recodifica.

O login é novo a cada rodada porque jar (ou `auth.headers`) reaproveitado devolve 401 depois de `migrate` ou `seed`. O `{slug}` vem do papel, não de `## Decisões`, e a credencial vai do arquivo de credencial ao arquivo da rodada por `grep | cut >`, e o curl (ou o `jq`) a lê do arquivo; ela não chega a roteiro, nota nem resposta. Passos: `.claude/skills/pipeline-maestro/SKILL.md`, seção "Validação de API por E2E".

Sem `-v`/`--trace` e com `-sS -o …login.out -w '%{http_code}'`, o corpo e o cookie não chegam à saída. As proibições do validador vivem em `.claude/skills/pipeline-maestro/roles/validador-api.md`, seção "Proibições".

## Login por tokens

Com `team.e2e.auth: tokens`, a sessão não volta em cookie: a resposta do login traz os tokens, e cada passo autenticado os reenvia por cabeçalho. Não há jar; o arquivo `<papel>.auth.headers` faz o papel dele, uma linha `Nome-do-Cabeçalho: valor` por entrada de `team.e2e.tokens`, e entra no `curl` por `-H @arquivo`.

- A extração é um `jq -er '."<campo>" | strings | …'` por entrada, unida ao login por `&&`: campo ausente, nulo ou fora de texto não produz saída, o `-e` sai diferente de 0 e a cadeia para sem escrever cabeçalho vazio nem imprimir valor. Uma chamada por entrada, porque o `-e` só olha a última saída de uma chamada.
- O `jq` monta a linha inteira (`"<texto>\(.)<texto>"`), e não `printf` com `$(…)`, porque o roteiro não leva `$(…)` (passo 5 de `.claude/skills/pipeline-maestro/reference/validacao-api.md`).
- O `>` da primeira extração zera o arquivo: um segundo login do mesmo papel não duplica cabeçalho.
- O `curl` não falha por status HTTP: login recusado imprime o status pelo `-w`, a extração falha por falta do campo, e o validador reporta o status obtido contra o esperado; só com o status esperado e a extração falhando ele responde `login sem token`.
- O status de sucesso do login é o do ambiente (200 e 201 não se confundem): o maestro o escreve a partir do PR ou dos testes da rota.
- O passo sem sessão é o pedido sem o arquivo, porque token adulterado prova outra guarda (assinatura, formato), não a ausência de sessão.

## Nome único por rodada

O sufixo `e2e-<pr>-<epoch>`, com o epoch literal que o maestro escreve a cada rodada, impede que a segunda rodada, depois de uma correção, bata no 409 da primeira.

## Dado determinístico

- O roteiro cria o próprio dado, com o sufixo da rodada, e calcula o esperado a partir dele: data de nascimento de hoje há 36 anos prova "idade 36" em qualquer dia; dado do seed que muda com o tempo não prova nada.

## Usuários do seed

Os usuários de `team.e2e.users` existem depois de `<team.dev.seed>`, quando declarado. Um 401 no login de `otherRole`, `member` ou `otherTenant` no primeiro roteiro é dado ausente, não defeito.

## Armadilhas

- **Temporários fora do workspace.** Sandbox restrito ao workspace bloqueia escrita ou limpeza em `/tmp`; a rodada parece reprovar o PR. A pasta de trabalho e sua proteção por gitignore são as de `.claude/skills/pipeline-maestro/reference/e2e.md`, seção "Arquivos temporários".
- **Assinatura cedo demais.** Cabeçalhos gerados antes do login ou reaproveitados saem da janela anti-replay: 401 com credencial certa. O maestro confere que assinatura e envio estão na mesma linha; detalhe: `.claude/skills/pipeline-maestro/reference/e2e.md`, seção "Login assinado".
- **Cabeçalho ausente ou tenant errado.** `<team.e2e.login.headers>` resolvido errado produz o mesmo 401 de credencial errada. O maestro confere os cabeçalhos antes de reprovar.
- **Jar ou `auth.headers` reaproveitado depois de migrate ou seed.** Sessões recriadas, ou token vencido, fazem um passo autenticado voltar 401; o roteiro começa sem jar nem arquivo de cabeçalhos de autenticação e faz login novo, como em `.claude/skills/pipeline-maestro/reference/e2e.md`, seções "Login assinado" e "Login por tokens".
- **Extração sem campo.** Login com status de sucesso e saída diferente de 0: o campo de `team.e2e.tokens` não está no topo da resposta, ou o roteiro o escreveu errado. É erro do roteiro ou do profile, não do PR, a menos que o PR mude a resposta do login: confira o campo contra a rota e corrija o passo ou o profile antes de reprovar.
- **403 que não prova a permissão da rota.** `otherRole` precisa de cargo vigente com outras chaves, sem a da rota; sem cargo pode receber 403 de outra guarda, com a chave pode receber 2xx após mudança no seed. O passo 7 confere mensagem, e o maestro usa o cargo nomeado no ticket.
- **Esperado errado no roteiro.** O maestro escreveu um status ou um corpo que a rota nunca devolveu (o login responde 204, não 200). Antes de escrever o esperado, confira o status real no PR (`## Test plan`, testes da rota) ou no module map. Erro do roteiro não reprova o PR: corrija o passo e redespache.
- **Login 429 por tentativas seguidas.** Parece credencial errada, mas é limite de taxa após executor e validador repetirem login. O maestro espera a janela e não reprova o PR por isso.
- **500 com branch e migration certas.** Detalhe: parágrafo **Extensão nova do Postgres ausente no volume existente.** de `.claude/skills/pipeline-maestro/reference/armadilhas.md`, seção "Ambiente de dev".
