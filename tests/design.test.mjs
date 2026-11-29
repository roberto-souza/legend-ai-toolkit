/**
 * Verify the design flow stays opt-in and consistent: every section of the shipped prose that adds the design step is
 * gated on `design:`, the profile contract names the keys and the refusals, the doctor checks the MCP with a single call,
 * and the literal lines that one role writes and another greps (ticket body, designer messages, conformity verdict) are
 * spelled the same everywhere.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const TOOLKIT = fileURLToPath(new URL('..', import.meta.url));

function read(file) {
  return readFileSync(`${TOOLKIT}${file}`, 'utf8');
}

/** The body of the markdown section whose heading text is `title`, up to the next heading of the same or higher level. */
function section(file, title) {
  const lines = read(file).split('\n');
  const start = lines.findIndex(line => /^#+ /.test(line) && line.replace(/^#+ /, '') === title);
  assert.notEqual(start, -1, `${file}: no section "${title}"`);
  const level = lines[start].match(/^#+/)[0].length;
  const end = lines.findIndex((line, index) => index > start && /^#+ /.test(line) && line.match(/^#+/)[0].length <= level);
  return lines.slice(start + 1, end === -1 ? undefined : end).join('\n');
}

const GATED = [
  ['skills/pipeline-maestro/reference/validacao-ux.md', 'Conformidade com o desenho'],
  ['skills/pipeline-write-ticket/reference/desenho.md', 'Fase de desenho'],
  ['skills/pipeline-write-ticket/reference/corpo-do-ticket.md', 'Desenho no corpo'],
  ['skills/pipeline-execute-ticket/reference/implementacao.md', 'Desenho do ticket'],
  ['core/ux-reference.md', 'Conformidade com o desenho'],
];

test('every section of the design flow opens gated on design:', () => {
  for (const [file, title] of GATED) {
    const opening = section(file, title).trim().split('\n\n')[0];
    assert.match(opening, /Só com `design:`/, `${file}, "${title}": the first paragraph is not gated on design:`);
  }
  assert.match(read('skills/pipeline-maestro/reference/designer.md').split('\n\n')[1], /Só com `design:` no profile; sem a chave/);
});

test('the design sentences in the main files are gated on design:', () => {
  const maestro = read('skills/pipeline-maestro/SKILL.md');
  assert.match(section('skills/pipeline-maestro/SKILL.md', 'Desenho antes do ticket'), /^\nSó com `design:` no profile; sem a chave, nada muda\./);
  assert.ok(maestro.includes('**Com `design:`.** Ticket com `Design references:`'));
  assert.ok(read('skills/pipeline-write-ticket/SKILL.md').includes('**Com `design:` no profile**'));
  assert.ok(read('skills/pipeline-execute-ticket/SKILL.md').includes('Ticket com `Design page:` (`design:` no profile)'));
});

test('the profile contract names the design keys, the designer role and the refusals', () => {
  const schema = read('core/profile-schema.md');
  assert.match(section('core/profile-schema.md', '`design`'), /^\n- Opcional\. Ausente = sem desenho antes do ticket, e nada muda no projeto/);
  for (const key of ['tool', 'mcp', 'file', 'pages', 'references']) {
    assert.match(schema, new RegExp(`\\| \`design\\.${key}\` \\| sim, com \`design\` \\|`), key);
  }
  assert.match(schema, /\| `design\.foundations` \| não \|/);
  assert.match(schema, /\| `design\.tool` \| sim, com `design` \| — \| `paper` \|/);
  assert.match(schema, /\| `roles\.designer` \| sim, com `design` no profile \|/);
  const profile = read('skills/pipeline-project-profile/SKILL.md');
  for (const row of ['design', 'design.tool', 'design.file', 'design.pages', 'design.references', 'team.roles.designer']) {
    assert.match(profile, new RegExp(`\\| \`${row.replaceAll('.', '\\.')}\` \\|`), row);
  }
  assert.match(profile, /`observability` ou `design`, nada a conferir naquele grupo/);
  assert.match(section('skills/pipeline-project-profile/reference/motivos.md', 'Desenho'), /só `paper`/);
});

test('the doctor checks the design MCP with a single read-only call', () => {
  const doctor = read('skills/pipeline-doctor/SKILL.md');
  const item = doctor.slice(doctor.indexOf('31. **Desenho (`design`).**'));
  assert.notEqual(doctor.indexOf('31. **Desenho (`design`).**'), -1);
  assert.match(item, /\*\*uma\*\* chamada, `get_basic_info`/);
  assert.match(item, /página ausente no arquivo/);
  assert.match(doctor, /itens 23, 24, 27, 30 e 31/);
});

test('the ticket design lines are the ones the executor, the maestro and the reviewer look for', () => {
  const body = section('skills/pipeline-write-ticket/reference/corpo-do-ticket.md', 'Desenho no corpo');
  for (const line of ['Design page:', 'Design artboards:', 'Design references:', 'Visual proposal approved by the requester on']) {
    assert.ok(body.includes(line), line);
  }
  assert.ok(read('skills/pipeline-execute-ticket/SKILL.md').includes('`Design page:`'));
  assert.ok(read('skills/pipeline-review-diff/SKILL.md').includes('`Design page:`'));
  assert.ok(section('skills/pipeline-maestro/reference/validacao-ux.md', 'Conformidade com o desenho').includes('`Design references:`'));
  assert.ok(read('skills/pipeline-maestro/reference/validacao-tela.md').includes('`Design artboards:`'));
  assert.match(read('skills/pipeline-maestro/roles/executor.md'), /"design": "<tela>\/<estado>\/<viewport>"/);
  assert.match(read('core/capture.md'), /\| `design` \|/);
});

test('the designer messages and the conformity verdict are spelled the same by who writes and who reads them', () => {
  const role = read('skills/pipeline-maestro/roles/designer.md');
  const maestro = read('skills/pipeline-maestro/reference/designer.md');
  for (const line of ['DESENHO PRONTO: <demanda> — <q> artboards — <pasta>', 'DESENHO REVISTO: <demanda> — <artboards> — <pasta>', 'EXPORTAÇÃO PRONTA: <demanda> — <artboards> — <pasta>']) {
    assert.ok(role.includes(line), `role: ${line}`);
    assert.ok(maestro.includes(line), `maestro: ${line}`);
  }
  for (const title of ['Sistema antes de gosto', 'Artboards', 'Economia de chamadas', 'O `decisoes.md`', 'Mudança de desenho']) section('skills/pipeline-maestro/roles/designer.md', title);
  assert.match(role, /\*\*Aprovação:\*\*/);
  assert.match(maestro, /\*\*Aprovação:\*\*/);
  const reader = section('skills/pipeline-maestro/roles/ux.md', 'Conformidade com o desenho');
  for (const word of ['`CONFORME`', '`DIVERGE POR DECISÃO: <fonte>`', '`DIVERGE: <o que difere do desenho>`', '## Sugestões futuras']) {
    assert.ok(reader.includes(word), word);
  }
  assert.match(role, /<pasta><tela>\/<estado>\/<viewport>\.jsx/, 'the designer freezes the JSX next to the PNG');
  assert.match(section('skills/pipeline-execute-ticket/reference/implementacao.md', 'Desenho do ticket'), /sem chamar o MCP/);
  assert.match(section('skills/pipeline-maestro/reference/designer.md', 'Mudança de desenho'), /`TRAVADO` antes do PR[^\n]*\*\*mesmo\*\* executor/);
  const conformity = section('skills/pipeline-maestro/reference/validacao-ux.md', 'Conformidade com o desenho');
  assert.ok(conformity.includes('--artboards <artboards da rodada>'));
  assert.match(conformity, /revalidação parcial[^\n]*só os das telas recapturadas/);
  assert.match(role, /`<tela>\/<estado>\/<viewport>` \(<app>\)/, 'each artboard names its app');
  const verdict = 'CONFORMIDADE <c>/<t> pares — APROVADO|REPROVADO';
  assert.ok(reader.includes(verdict));
  assert.ok(section('skills/pipeline-maestro/reference/validacao-ux.md', 'Conformidade com o desenho').includes(verdict));
});
