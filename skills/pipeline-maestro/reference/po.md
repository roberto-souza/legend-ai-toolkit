# PO

Recrutamento e fase de proposta do papel `.claude/skills/pipeline-maestro/roles/po.md`. Só com `team.roles.po` no profile; sem a chave, não há PO nem fase de proposta, e nada muda. O PO não é papel de PR: sem selo, sem roteiro de validação e sem entrada no roteamento do maestro.

Notação: `<raiz>` é a raiz do checkout principal (`git rev-parse --show-toplevel`, no Ground); `<PO>` é o terminal `[PO] <team.roles.po.tool>`; `<pasta>` é `<raiz>/<team.roles.po.dir>/<demanda>/`.

## Quando vale

- Demanda que muda regra de negócio, tem várias partes ou deixa o comportamento em aberto passa pelo PO antes do desenho e do escritor de tickets.
- Demanda pequena e já decidida (correção, texto, uma regra que o humano escreveu inteira) vai direto ao desenho ou ao escritor.
- Na dúvida, pergunte ao humano, com a fase de proposta como recomendação quando há dinheiro ou regra nova.

## Recrutar o PO

1. `mkdir -p <pasta>`.
2. Recrute **sem `--role`**, na raiz do checkout principal (ele lê o código): `maestri recruit "<PO>" --command "<team.roles.po.command>" --dir <raiz>`, com `{root}` e `{model}` trocados (`{root}` por `<raiz>`).
3. O "trust this folder" se responde como nos validadores: `maestri ask "<PO>" --raw "\n"`.
4. Com `<team.roles.po.model>` declarado, rode `maestri check "<PO>"` e confira no cabeçalho que o modelo é o ID resolvido dele (`.claude/skills/pipeline-maestro/reference/setup.md`, seção "Modelo do maestro"); não é → dispense e recrute de novo.
5. Mande o papel resolvido (`.claude/pipeline/core/profile-schema.md`, seção "`team`", parágrafo **Papel resolvido.**), com `<demanda>`, `<maestro>` e a pasta: `maestri ask "<PO>" "<papel>"`; só depois, a demanda completa, com os caminhos das capturas e o recorte sugerido.
6. O PO não se conecta à nota: quem registra é o maestro.

## Fase de proposta

1. Dê à demanda um nome curto em kebab-case (`<demanda>`) e registre em `## Decisões` da nota, com a data.
2. Recrute o PO (seção "Recrutar o PO"), se ele não está de pé, e mande a demanda.
3. O humano conversa com o PO no terminal dele. O maestro não responde pelo humano. Pergunta do PO esperando o humano (`Enter to select` na tela) → `maestri notify` curto e uma linha no chat.
4. `TRAVADO` do PO → `maestri notify` e a pergunta ao humano.
5. Espere `PROPOSTA PRONTA: <pasta>proposta.md — telas para o designer: <lista>`. Confira que o arquivo existe e que cada parte tem **Como é hoje**, **Proposta**, **Fora** e **Dúvidas**; falta → devolva ao PO com o que falta.
6. Dispense o PO: `maestri dismiss "<PO>"`. A proposta fica no arquivo.
7. Siga, com a proposta como parte da demanda:
   - com `design:` e lista de telas não vazia → `.claude/skills/pipeline-maestro/reference/designer.md`, seção "Fase de desenho", com o mesmo `<demanda>`, as telas da lista e a proposta;
   - senão → "Escritor de tickets sob demanda" (`.claude/skills/pipeline-maestro/SKILL.md`), com `/pipeline-ticket <demanda>. Proposta aprovada: <pasta>proposta.md`.
