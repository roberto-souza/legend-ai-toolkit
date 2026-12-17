# Desenho antes do ticket

Passos e motivos do desenho no lugar da proposta visual, de `.claude/skills/pipeline-write-ticket/SKILL.md`, seção "Fase 2 — Perguntar o que só o usuário sabe", passo 6.

## Fase de desenho

Só com `design:` no profile; sem a chave, vale a proposta visual de `.claude/skills/pipeline-write-ticket/SKILL.md`, seção "Fase 2 — Perguntar o que só o usuário sabe", passo 6, e nada muda.

1. **Quando.** Tela nova, fluxo novo ou mudança de layout passa pelo desenho. Correção pequena (texto, um elemento, comportamento sem mudar o layout) segue a proposta de hoje, e você diz ao solicitante qual escolheu.
2. **Desenho já aprovado.** A demanda (ou o maestro) dá o caminho `<design.references>/<demanda>/desenho/decisoes.md`. Leia-o inteiro: a página, a linha **Aprovação:** com a data, os artboards e as decisões. Sem a linha **Aprovação:** → o desenho não está aprovado: pare e diga ao solicitante. Nunca chame o MCP para reler o desenho aprovado: o `decisoes.md`, os PNG e os JSX da pasta bastam, e cada chamada gasta a cota.
3. **Sem desenho, com `team:` no profile.** O desenho é do designer, pela fase de desenho do maestro (`.claude/skills/pipeline-maestro/reference/designer.md`, seção "Fase de desenho"). Pergunte ao solicitante, na mesma chamada de `AskUserQuestion` das outras perguntas: (1) pedir ao maestro a fase de desenho e voltar com o `decisoes.md` (recomendada: o designer é o especialista, e o time já tem um); (2) você desenha nesta sessão (passo 4).
4. **Sem `team:`, ou com a escolha (2).** Você é o designer desta demanda, só no desenho: leia `.claude/skills/pipeline-maestro/roles/designer.md` e siga, nesta sessão e pelo MCP `<design.mcp>`, as seções das leituras ao `decisoes.md` (das "Leia antes de desenhar" à "O `decisoes.md`"). Os avisos ao maestro e as "Proibições" do papel não se aplicam: esta sessão segue as regras do `/pipeline-ticket`, e o ticket é o produto dela. O humano aprova no arquivo de design ou nesta conversa.
5. **Recorte.** Com o desenho aprovado, a Fase 3 põe cada artboard num ticket e a tabela do recorte lista os artboards de cada um. O mesmo artboard em dois tickets só quando os dois mudam a mesma tela, dito na tabela; artboard sem ticket → pergunte ao solicitante se fica fora.
6. **Corpo.** O brief de cada escritor leva a página, os artboards do ticket, a pasta de referência e a data da linha **Aprovação:**; o corpo segue `.claude/skills/pipeline-write-ticket/reference/corpo-do-ticket.md`, seção "Desenho no corpo".

## Por que o desenho antes

- A rodada de UX depois do código discutia gosto no PR, quando mudar a tela custa correção, revisão delta e revalidação; no desenho, a mesma mudança custa um ajuste no arquivo.
- Um arquivo por projeto, com uma página de referência por app e uma página por tela de demanda, é o repositório oficial das telas: o ticket aponta as páginas e os artboards, nunca uma cópia.
- O PNG exportado na aprovação congela o que o humano aprovou. O arquivo de design pode mudar depois; a validação compara com o aprovado, e a mudança passa pelo `decisoes.md`.
- Sem time, a sessão do ticket desenha pelo mesmo papel do designer: as regras de sistema, de artboard e de economia de chamadas são as mesmas.
