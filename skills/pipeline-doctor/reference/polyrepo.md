# Doctor em polyrepo

Os motivos das checagens que só existem com `topology: polyrepo` ou `closing.mode: close-references-mutation`. O checklist está em `.claude/skills/pipeline-doctor/SKILL.md`.

## Irmãos (item 7)

- Clone de irmão ausente é `AVISO`, não `FALHA`: o pipeline deste repositório continua funcionando sem ele.
- Diretório que existe com outro remote é `FALHA`: o `dir` do profile aponta para o clone errado.

## Workflow de fechamento (item 8)

- Sem o workflow a issue não fecha no merge, porque o GitHub ignora o `Closes #N` quando a base não é a branch default.
- Por isso o workflow precisa reagir a `pull_request` `closed` na `<branches.base>`.

## Floor sem git (item 23)

- Em polyrepo com o diretório de trabalho do Maestri fora de qualquer repositório git, o floor nasce com `--no-git`, e o maestro cria um worktree de cada repositório da pilha dentro dele. Passos: `.claude/skills/pipeline-maestro/reference/setup.md`, seção "Floor polyrepo fora do git".
- Worktree novo não tem `node_modules` nem outra dependência instalada: sem `team.dev.install`, o executor trava no primeiro teste. A ausência é `AVISO`, não `FALHA`, porque há repositório sem passo de instalação. O aviso vale para todo polyrepo, mesmo com o diretório de trabalho num repositório git, porque o doctor não vê o diretório de trabalho do Maestri.
