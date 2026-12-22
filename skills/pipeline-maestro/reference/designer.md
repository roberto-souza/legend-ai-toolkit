# Designer

Recrutamento, fase de desenho, mudança de desenho e armadilhas do papel `.claude/skills/pipeline-maestro/roles/designer.md`. Só com `design:` no profile; sem a chave, não há designer nem fase de desenho, e nada muda. O designer não é papel de PR: sem selo, sem roteiro de validação e sem entrada no roteamento do maestro.

Notação: `<raiz>` é a raiz do checkout principal (`git rev-parse --show-toplevel`, no Ground); `<DESIGNER>` é o terminal `[DESIGNER] <team.roles.designer.tool>`.

## Recrutar o designer

1. `mkdir -p <raiz>/<design.references>`.
2. Recrute **sem `--role`**, na raiz do checkout principal (ele lê os tokens e os componentes do código): `maestri recruit "<DESIGNER>" --command "<team.roles.designer.command>" --dir <raiz>`, com `{root}` e `{model}` trocados (`{root}` por `<raiz>`). O esforço recomendado no profile é `effort: medium`.
3. O "trust this folder" se responde como nos validadores: `maestri ask "<DESIGNER>" --raw "\n"`.
4. Com `<team.roles.designer.model>` declarado, rode `maestri check "<DESIGNER>"` e confira no cabeçalho que o modelo é o ID resolvido dele (`.claude/skills/pipeline-maestro/reference/setup.md`, seção "Modelo do maestro"); não é → dispense e recrute de novo.
5. Mande o papel `.claude/skills/pipeline-maestro/roles/designer.md` resolvido (`.claude/pipeline/core/profile-schema.md`, seção "`team`", parágrafo **Papel resolvido.**; `<design.*>`, `<team.roles.ux.audience>`, `<raiz>` e `<maestro>`, o nome do seu terminal em `maestri list`): `maestri ask "<DESIGNER>" "<conteúdo do papel>"`; só depois, a demanda.
6. O designer não se conecta à nota: quem registra é o maestro.

## Fase de desenho

Antes do escritor de tickets (`.claude/skills/pipeline-maestro/SKILL.md`, seção "Escritor de tickets sob demanda").

1. Vale para demanda com tela nova, fluxo novo ou mudança de layout. Correção pequena de tela (texto, um elemento, comportamento sem mudar o layout) vai direto ao escritor, com a proposta visual de hoje.
2. Dê à demanda um nome curto em kebab-case (`<demanda>`) e registre em `## Decisões` da nota, com a data; com PO, reuse o `<demanda>` dele.
3. Liste as telas da demanda, na ordem (com PO, a lista do `PROPOSTA PRONTA`), e registre-as na nota. Recrute o designer ("Recrutar o designer"), se ele não está de pé, e mande a primeira tela: `maestri ask "<DESIGNER>" "Demanda <demanda>: <texto da demanda>. Tela desta sessão: <tela>. Apps: <apps que ela toca>. Páginas de referência: <design.pages de cada app>."`.
4. **Uma tela por sessão.** A cada `TELA PRONTA: <demanda> — <tela> — <pasta>`, registre na nota e reinicie o designer: `maestri recruit "<DESIGNER>" --command "<team.roles.designer.command>" --dir <raiz> --replace "<DESIGNER>"`, com `{root}` e `{model}` trocados como no passo 2 (recusa de `--command`/`--dir` ou diretório errado → dispense e recrute sem `--replace`, `.claude/skills/pipeline-maestro/reference/armadilhas.md`, seção "Terminais e papéis"); repita os passos 3 a 5 de "Recrutar o designer" e mande a tela seguinte, com a mesma mensagem do passo 3. O contexto de uma tela não vai para a outra.
5. O humano conversa com o designer no terminal dele e aprova no arquivo de design, tela a tela. O maestro não aprova, não opina sobre gosto e não responde pelo humano.
6. `TRAVADO` do designer → `maestri notify` e a pergunta ao humano; MCP que não responde quase sempre é a ferramenta fechada ou outro arquivo aberto.
7. Espere, depois da última tela, a mensagem `DESENHO PRONTO: <demanda> — <q> artboards — <pasta>`. Confira: `<pasta>decisoes.md` existe, com a linha **Aprovação:**, uma linha **Página:** por tela da demanda e o app de cada artboard em `## Artboards`, e `find <pasta> -name '*.png' | wc -l` e `find <pasta> -name '*.jsx' | wc -l` são `<q>`, igual ao número de artboards em `## Artboards`. Falta → devolva ao designer com o que falta.
8. Siga "Escritor de tickets sob demanda" com `/pipeline-ticket <demanda>. Desenho aprovado: <pasta>decisoes.md`, mais `Proposta aprovada: <pasta do PO>proposta.md` quando o PO passou. Sem `team.roles.ticketWriter`, diga ao humano para rodar `/pipeline-ticket` com esse caminho.
9. Dispense o designer só quando o humano disser: ele volta na mudança de desenho.

## Mudança de desenho

1. Vale quando o executor para com `TRAVADO: mudança de desenho <artboard>: <motivo>` (o código não cumpre o desenho: componente que não existe, regra do repositório, dado que a tela não tem) ou quando o humano decide outra tela depois do ticket. Nunca para remendar gosto nem para resolver um `DIVERGE` que o código consegue cumprir.
2. Leve ao designer, por `maestri ask "<DESIGNER>"`, a demanda, o artboard, o motivo e a evidência (a linha do executor, a captura). O humano aprova o ajuste no arquivo de design.
3. Com `DESENHO REVISTO: <demanda> — <artboards> — <pasta>`, registre na nota e devolva ao executor, contra o desenho revisto (a decisão nova já está no `decisoes.md`):
   - `TRAVADO` antes do PR (o executor ainda implementa): responda ao **mesmo** executor, sem reiniciar, `maestri ask "[EXECUTOR] <team.roles.executor.tool>" "desenho revisto: <artboards> em <pasta>; siga o ticket"`, e re-arme o sentinela;
   - depois do PR: a correção vai ao executor reiniciado (`.claude/skills/pipeline-maestro/SKILL.md`, seção "Fila e despacho", passo 5), com o PR, a branch e os artboards revistos.

## Exportação que falta

1. Vale quando a mensagem da leitura para com `missing design reference <arquivo>`, ou quando o executor para com `TRAVADO: desenho sem PNG: <artboards>`. O JSX que falta o executor lê sozinho, pelo MCP.
2. Confira o nome do artboard contra o `Design artboards:` do ticket. Nome diferente → o defeito é do cenário: novo pedido de capturas ao executor, na mesma rodada, com o nome certo.
3. Nome certo e arquivo ausente → peça ao designer a exportação: `maestri ask "[DESIGNER] <team.roles.designer.tool>" "Exportação que falta: <artboards> em <pasta>"` (`.claude/skills/pipeline-maestro/roles/designer.md`, seção "Exportação que falta"); sem mudança de desenho e sem aprovação nova. Com `EXPORTAÇÃO PRONTA: <demanda> — <artboards> — <pasta>`, gere a mensagem de novo ou, no `TRAVADO` do executor, responda ao **mesmo** executor, sem reiniciar: `maestri ask "[EXECUTOR] <team.roles.executor.tool>" "PNG exportado: <artboards> em <pasta>; siga o ticket"`, e re-arme o sentinela.

## Armadilhas do designer

- Ferramenta de design fechada, ou com outro arquivo aberto: o MCP local não responde, ou responde sobre o arquivo errado. O `get_basic_info` mostra o nome do arquivo.
- Cota de chamadas do plano grátis: o designer economiza, e o maestro nunca pede captura de tela ao designer para conferir o que o PNG exportado já mostra.
- Desenho que multiplica variantes: todo estado em quatro variantes, com PNG de cada uma, numa sessão que acumula todas as telas, já custou dezenas de milhões de tokens e centenas de PNG numa demanda só. A regra das variantes e a de uma tela por sessão (`.claude/skills/pipeline-maestro/roles/designer.md`, seções "Artboards" e "Economia de chamadas") existem por isso.
- Exportação que fica em `~/Downloads`: quem move para a `<pasta>` é o designer; o maestro só confere.
- Desenho sem a linha **Aprovação:** não é desenho aprovado: o escritor de tickets para nele.
