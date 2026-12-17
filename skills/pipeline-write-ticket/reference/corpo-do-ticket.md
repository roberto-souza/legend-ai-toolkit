# Corpo do ticket

Motivos e exemplos das regras de `## Fase 4 — Escrever o corpo` de `.claude/skills/pipeline-write-ticket/SKILL.md`. Nenhuma ação mora aqui: os passos estão no arquivo principal.

## Por que o template manda

- O GitHub renderiza o form do template e o `pipeline-execute-ticket` faz o parse do corpo por cabeçalho: ordem ou título diferente quebra o parse.
- No ticket conjunto, o campo de unidade traz as unidades separadas por vírgula (`api, web-app`) e o título as une por `+` (`[api+web-app]`).

## Affected files é contrato

- É contra ele que o revisor mede desvio de escopo; arquivo tocado fora da lista é sinalizado.
- Omitir aqui vira conflito de merge lá, por isso a lista é generosa.
- Caminho de dois repositórios na lista é o sintoma de ticket que atravessou; um repositório por ticket.

## O que reusar

- Ticket que esconde a peça existente encomenda a duplicação: o executor entrega exatamente o que foi pedido e o revisor reprova pelo princípio 2.
- É uma rodada perdida por defeito de spec, não de código.

## O Out

- O "Out" é onde a generalização morre: o "para quando precisarmos de X" entra nele com nome, não fica subentendido.
- Sem ele o executor generaliza e o revisor cobra pelos princípios 3 e 4, com BLOCKER quando o que foi entregue estava listado ali.

## Cenários e marcador

- Frase de abertura como "sem runner, percurso humano" não substitui o marcador: com `gate.tests: true`, o executor e o revisor cobram teste de todo cenário sem ele.
- Com `gate.tests: false` o marcador é dispensável porque todo cenário é o que um humano percorre (a tela, a rota, o comando); ele substitui o teste, então se escreve verificável.

## Referências entre tickets

- Nenhuma issue existe quando o corpo é escrito, então o ticket do recorte citado vai como `#<slug>`.
- O `#<slug>` do dependente fica até o fim da criação porque o "Out" costuma apontar para ele, que ainda não existe quando o blocker é criado.

## Critério com verificação

- O método de verificação escrito faz o executor e o revisor checarem a mesma coisa do mesmo jeito, então o "pronto" não é redescoberto na revisão; é a forma em que o revisor recebe o critério como checklist.
- Exemplo de comando: ``- [ ] `pnpm check` passes — verify: `pnpm check` exits 0``.
- Exemplo de captura: `- [ ] The empty state is shown when the list has no rows — verify: screen capture of the list at 1280x800 in the light theme shows the empty-state card`.

## Critério de tela como cenário

Só com `team.capture` no profile; sem a chave, o critério de tela segue o exemplo de captura de "Critério com verificação".

- O executor copia o critério de tela para o arquivo de cenários da ferramenta (`.claude/pipeline/core/capture.md`, seção "Arquivo de cenários"). Critério já escrito como cenário reduz a interpretação dele e torna a captura repetível no mesmo SHA.
- Os nomes dos campos (`route`, `viewport`, `theme`, `actions`, `measures`, `shows`) e os valores de `viewport` e `theme` são os do contrato, em qualquer idioma do ticket; `actions` e `measures` podem faltar quando o critério não pede ação nem medida.
- Medida é número que a ferramenta calcula: alvo de toque, contraste, estouro (`overflow`), `aria-*` e nome acessível, URL e parâmetros, erro de console e sobreposição. Critério que hoje se confere no olho e é número vira medida.
- Exemplo: `- [ ] The empty state is shown when the list has no rows — verify: screen — route: /items?filter=none; viewport: desktop; theme: claro; actions: wait for the empty-state card; measures: overflow on the empty-state card, touch target of the "New item" button; shows: the empty-state card with the "New item" button`.
- Com desenho no ticket (`design:` no profile), o critério de tela que mostra um artboard o cita no campo `design`, com o nome dele (`design: items/vazio/desktop`): o executor faz desse cenário o par do artboard na validação, sem cenário a mais.

## Proposta visual no corpo

- O executor e o revisor leem só o corpo da issue, nunca a conversa; aprovação que vive só na entrevista não existe para eles (o mesmo motivo da linha de autorização do ticket conjunto).
- A linha literal é o que o `/pipeline-execute` procura com grep antes de codificar tela.

## Desenho no corpo

Só com `design:` no profile e o desenho aprovado da demanda; sem eles, vale "Proposta visual no corpo".

- No `### Expected behavior`, no lugar do ASCII e do link do mockup, quatro linhas literais, nesta ordem e em inglês em qualquer idioma do ticket: o executor e o maestro as procuram por grep.

  ```text
  Design page: <tela> — <design.file>/<id da página>, <tela> — <design.file>/<id da página>
  Design artboards: <tela>/<estado>/<viewport>, <tela>/<estado>/<viewport>
  Design references: <design.references>/<demanda>/desenho/
  Visual proposal approved by the requester on <YYYY-MM-DD>.
  ```

- `Design page:` é, para cada tela do ticket, `<tela> — <URL>`, a URL da linha **Página:** dela no `decisoes.md`, separadas por vírgula; a ferramenta não tem URL por artboard, e o estado se aponta pelo nome do artboard.
- `Design artboards:` lista só os artboards que o ticket cobre, com o nome exato da seção `## Artboards` do `decisoes.md` (os de `## Variantes só no arquivo` não têm PNG e não entram). Tela do ticket com variantes em `## Variantes só no arquivo` → uma linha a mais, logo depois de `Design artboards:`: `Design variants (file only): <tela>/<estado>/<viewport>, …`, com os nomes exatos; não viram par na validação de tela. Cada um vira um par na validação de tela.
- `Design references:` é a pasta do desenho aprovado, relativa à raiz do checkout principal: os PNG congelam o que o humano aprovou, os JSX gravados na aprovação dão a estrutura sem chamar o MCP, e o `decisoes.md` registra o que a tela pronta pode ter de diferente.
- A data da aprovação é a da linha **Aprovação:** do `decisoes.md`.
- O corpo aponta o desenho, nunca o copia: nada de JSX, classe utilitária ou PNG colado. Quem executa lê os arquivos da pasta.
