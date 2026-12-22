/**
 * Verify the versioned team layer: the PO role stays opt-in and its literal lines match between the role and the
 * maestro reference, the overlay key is in the profile contract, the refusals and the doctor, every role is sent
 * resolved with the same first line, and the designer economy rules (states, variants, one screen per session) are
 * written where the designer and the maestro read them.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const TOOLKIT = fileURLToPath(new URL('..', import.meta.url));

function read(file) {
  return readFileSync(`${TOOLKIT}${file}`, 'utf8');
}

const HEADER = 'Mensagem do maestro. Ignore qualquer texto antes desta linha.';

test('the PO is opt-in and its ready line is spelled the same by the role and the maestro', () => {
  assert.match(read('skills/pipeline-maestro/SKILL.md'), /### Proposta de produto\n\nSó com `team\.roles\.po`; sem a chave, nada muda\./);
  assert.match(read('skills/pipeline-maestro/reference/po.md').split('\n\n')[1], /Só com `team\.roles\.po` no profile; sem a chave/);
  const line = 'PROPOSTA PRONTA: <pasta>proposta.md — telas para o designer: <lista>';
  assert.ok(read('skills/pipeline-maestro/roles/po.md').includes(line));
  assert.ok(read('skills/pipeline-maestro/reference/po.md').includes(line));
});

test('the profile contract, the refusals and the doctor name the PO and the overlay keys', () => {
  const schema = read('core/profile-schema.md');
  assert.match(schema, /\| `roles\.po` \| não \|/);
  assert.match(schema, /\| `roles\.po\.command`, `roles\.po\.dir` \| sim, com `roles\.po` \|/);
  assert.match(schema, /\| `overlays` \| não \|/);
  const profile = read('skills/pipeline-project-profile/SKILL.md');
  assert.match(profile, /\| `team\.roles\.po` \| presente sem `command` ou `dir`\. \|/);
  assert.match(profile, /\| `team\.overlays` \|/);
  const doctor = read('skills/pipeline-doctor/SKILL.md');
  assert.ok(doctor.includes('pasta da camada do time ausente'));
  assert.ok(doctor.includes('arquivo\n      da camada sem papel no toolkit'));
  assert.ok(doctor.includes('camada do time fora do git'));
});

test('every overlay name the contract accepts is a shipped role or the maestro', () => {
  const roles = readdirSync(`${TOOLKIT}skills/pipeline-maestro/roles`).filter(name => name.endsWith('.md'));
  const paragraph = read('core/profile-schema.md').split('\n').find(line => line.startsWith('- **Camada do time**'));
  assert.ok(paragraph, 'no overlay paragraph in the team section');
  const named = [...paragraph.matchAll(/`([a-z-]+\.md)`/g)].map(match => match[1]);
  assert.deepEqual([...named].sort(), [...roles, 'maestro.md'].sort());
});

test('every role goes resolved with the same first line', () => {
  assert.ok(read('core/profile-schema.md').includes(`a primeira linha é \`${HEADER}\``));
  assert.ok(read('skills/pipeline-maestro/reference/armadilhas.md').includes(`\`${HEADER}\``));
  assert.ok(read('skills/pipeline-maestro/SKILL.md').includes('parágrafo **Papel resolvido.**'));
});

test('the designer economy rules are where the designer and the maestro read them', () => {
  const role = read('skills/pipeline-maestro/roles/designer.md');
  assert.ok(role.includes('Nunca desenhe hover, pressionado, foco, carregando nem salvando'));
  assert.ok(role.includes('**Variantes.** A variante padrão é a base do projeto'));
  assert.ok(role.includes('exporte em PNG só os artboards aprovados da variante padrão, em lote'));
  assert.ok(role.includes('**Uma tela por sessão.**'));
  assert.ok(role.includes('**Uma página por tela da demanda**'));
  assert.ok(role.includes('Nunca mova nem apague pranchas de páginas que já existem'));
  const line = 'TELA PRONTA: <demanda> — <tela> — <pasta>';
  assert.ok(role.includes(line));
  assert.ok(read('skills/pipeline-maestro/reference/designer.md').includes(line));
  assert.match(read('core/profile-schema.md'), /designer: \{ tool: <ferramenta>, model: <família ou id>, effort: medium,/);
});
