# Implementar — referência

Motivos da `## Fase 4 — Implementar` de `.claude/skills/pipeline-execute-ticket/SKILL.md`. Nenhuma ação nova mora aqui.

## Divisão de papéis

- O desenho fica com o modelo mais forte porque erro de abordagem é o mais caro e o que o revisor menos pega.
- O volume de leitura, edição e gate fica com o mais barato.
- O revisor roda num esforço maior porque é o julgamento dele que acha o defeito; o valor mora só no frontmatter.
- Revisão de prosa é julgamento sobre texto e regras escritas, não sobre comportamento em execução; o modelo caro fica onde o defeito é caro, em código e segurança. Por isso a decisão olha o ticket inteiro, nunca o delta, e o revisor de segurança não troca de modelo. O modelo só vai de Sonnet para o do frontmatter: uma correção pode acrescentar código, e se o ticket deixa de ser só prosa a rodada seguinte sobe revisor novo no frontmatter em vez de reusar o Sonnet. Revisor novo com delta pequeno (menos de 80 linhas, sem gatilho de segurança) roda em Sonnet.

## Skill de stack e ticket conjunto

- A skill de stack não é resumo, é o padrão obrigatório: implementar sem o padrão da stack é como implementar sem o ticket.
- Indisponível na sessão quer dizer, por exemplo, arquivo ausente ou plugin da skill desabilitado.
- Ticket conjunto: uma unidade a menos na leitura é padrão de stack inventado no diff.

## Por que o brief é inteiro

- O implementador não viu a conversa, o ticket nem a sua leitura: ele sabe o que o brief diz, e nada além.
- Commit e brief são seus: você responde pelo que entra na branch, mesmo quando o código é do implementador.
- Brief vago é a origem do retrabalho, e cada rodada de revisão perdida custa mais que um parágrafo a mais no brief.

## Os dois freios

- PR que o revisor não consegue separar entre ticket e reparo derruba o gate da Fase 5; por isso a correção maior que o ticket é pergunta, não commit.
- Se o humano disser para não corrigir agora, é ele quem decide se e quando isso vira ticket.

## Reuso, escopo e escoteiro

- Abstração nova sem segundo consumidor nomeado é achado IMPORTANT na Fase 5 e uma rodada de revisão a mais, e a rodada custa mais que a busca por reuso.
- Parâmetro ou ramo que nenhum cenário exercita não tem comportamento esperado conhecido; por isso não entra.
- Arquivo tocado sai no padrão do repositório e o intocado fica fora, para o PR não virar caçada ao legado.

## Armadilhas

- **Brief que presume a conversa.** O implementador não viu o ticket nem a sua leitura; "segue o padrão do módulo" sem caminho vira o padrão que ele inventar.
- **Dois implementadores no mesmo checkout.** A árvore é uma só: um sobrescreve o outro. Um por ticket, e você não edita enquanto ele roda.
- **Deixar o implementador commitar.** O commit é seu: é na 4.3 que o escopo do diff é conferido.
- **Abrir card no meio da execução.** Defeito encontrado é corrigido no mesmo PR e explicado em `Also fixed`; decisão que não é sua é pergunta na sessão. Issue nova só nasce pelo `/pipeline-ticket`, pedida pelo humano.
- **Corrigir fora do ticket sem registrar.** Arquivo extra sem item em `Also fixed` é desvio de escopo para o revisor e mistério para quem lê o PR depois.

## Os cinco itens do brief

Passos do passo 1 do 4.2 de `.claude/skills/pipeline-execute-ticket/SKILL.md`:

1. Escreva o brief inteiro: o implementador sabe o que ele diz e nada além (nunca "segue o padrão do módulo" sem caminho), com cada item do 4.1 resolvido, a resposta a um freio inclusive. Cinco itens: (1) **o ticket** inteiro, inline, com "Out", critérios e cenários; (2) **as leituras**: skill de stack, module map, arquivos de padrão; (3) **a abordagem**: onde entra, o que reusar (com caminho), o que não criar, armadilhas do module map; (4) **os arquivos** esperados e o que fica fora; (5) **o pronto**: `<gate.loop>` verde, module map atualizado, cada cenário coberto (teste com `gate.tests: true`; percorrido, com evidência, com `false`; o cenário com o marcador de `ticket.md` fica por conta da evidência).

## Desenho do ticket

Passos do passo 9 do 4.1 de `.claude/skills/pipeline-execute-ticket/SKILL.md`. Só com `design:` no profile e as linhas `Design page:`, `Design artboards:` e `Design references:` no `### Expected behavior`; sem elas, o ticket segue a proposta visual de sempre.

1. **Arquivos do desenho.** A pasta de `Design references:`, relativa à raiz do checkout principal (sob o maestro, a que o papel do executor dá; fora dele, este checkout), tem por artboard de `Design artboards:` o PNG aprovado e o JSX gravado na aprovação: `<tela>/<estado>/<viewport>.png` e `.jsx`. O PNG é o que o humano aprovou; o JSX é como o desenho está montado. Leia os dois daí, sem chamar o MCP: o arquivo de design pode ter mudado depois da aprovação, e cada chamada gasta a cota semanal da ferramenta, de novo a cada correção.
2. **JSX que falta.** Artboard sem `.jsx` na pasta → só para ele, pelo MCP `<design.mcp>`: `get_guide({ topic: "paper-mcp-instructions" })` uma vez, `get_basic_info` com o id da página da tela do artboard (o item `<tela> — <URL>` de `Design page:`) e um `get_jsx` (estilo inline, `includeNodeIds: false`), gravado em `<scratchpad>/desenho-<n>/<tela>/<estado>/<viewport>.jsx`. Só leitura: nenhuma ferramenta que escreve (`write_html`, `update_styles`, `set_text_content`, `delete_nodes`), porque o desenho é do designer. MCP que não responde → siga com o PNG e diga no `## Test plan` qual artboard ficou sem JSX.
3. **Variantes só no arquivo.** Cada artboard de `Design variants (file only):` não tem PNG nem JSX na pasta: leia o JSX dele pelo MCP, como no passo 2, só leitura, e ponha-o no brief como a variante que o código também reproduz.
4. **PNG que falta.** Artboard sem PNG na pasta → pergunte ao humano (sob o maestro, `TRAVADO: desenho sem PNG: <artboards>`); nunca codifique a tela sem o que foi aprovado.
5. **Brief.** O item (3) leva os caminhos dos JSX e dos PNG e a regra: cada artboard é um estado que o código reproduz, com os componentes e os tokens do projeto; o JSX e as classes utilitárias descrevem a tela, nunca se copiam; componente existente vence o desenho, e a diferença vai ao `## Decisions` do PR.
6. **O código não cumpre o desenho** (componente que não existe e passa do ticket, regra do repositório, dado que a tela não tem) → é o freio (1) do passo 7 do 4.1: pergunte ao humano; sob o maestro, `TRAVADO: mudança de desenho <artboard>: <motivo>`, que ele leva ao designer. Nunca redesenhe no código nem no arquivo de design.
