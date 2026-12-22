/**
 * Verify the 0.10.1 additions: token login for the API E2E (`team.e2e.auth`, `team.e2e.tokens`), the optional
 * `team.dev.install`, and the polyrepo floor outside git. The profile contract, the refusals, the doctor and the maestro
 * must name the same keys, the cookie login stays the default, and the token script keeps the roteiro rules (no `$(`,
 * no `rm`, no glob).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const TOOLKIT = fileURLToPath(new URL('..', import.meta.url));

function read(file) {
  return readFileSync(`${TOOLKIT}${file}`, 'utf8');
}

function section(text, heading) {
  const start = text.indexOf(`\n${heading}\n`);
  assert.notEqual(start, -1, `missing section ${heading}`);
  const rest = text.slice(start + heading.length + 2);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
}

test('the profile contract makes cookie the default and tokens the alternative', () => {
  const schema = read('core/profile-schema.md');
  assert.match(schema, /\| `e2e\.auth` \| não \| `cookie` \|/);
  assert.match(schema, /\| `e2e\.cookie` \| sim, com `auth: cookie` \|/);
  assert.match(schema, /\| `e2e\.tokens` \| sim, com `auth: tokens` \|/);
  assert.match(schema, /\| `e2e\.baseUrl`, `e2e\.login\.method` \| sim, com `e2e` \|/);
  assert.doesNotMatch(schema, /`e2e\.cookie`, `e2e\.login\.method` \| sim, com `e2e`/);
  assert.match(schema, /\| `\{value\}` \| `e2e\.tokens` \|/);
  assert.match(schema, /\| `dev\.install` \| não \|/);
  assert.match(section(schema, '## Mudança de formato'), /\*\*Sem bump \(0\.10\.1, 2026-12-22\)\.\*\* `team\.e2e\.auth`/);
});

test('the refusals and the doctor follow the contract', () => {
  const profile = read('skills/pipeline-project-profile/SKILL.md');
  assert.match(profile, /\| campos \| falta `baseUrl`, `login\.method`,/);
  assert.match(profile, /\| `team\.e2e\.auth` \| presente fora de `cookie`\/`tokens`/);
  assert.match(profile, /\| `team\.e2e\.cookie`, `team\.e2e\.tokens` \|/);
  assert.match(profile, /`team\.e2e\.tokens\.<campo>`\) a mensagem \*\*nunca repete o valor suspeito\*\*/);
  assert.match(profile, /\| `team\.dev\.install` \| presente e vazio\. \|/);
  const doctor = read('skills/pipeline-doctor/SKILL.md');
  assert.ok(doctor.includes('worktree novo sem instalação de dependências'));
  assert.ok(doctor.includes('"o clone já tem as dependências"'));
  assert.ok(read('skills/pipeline-doctor/reference/polyrepo.md').includes('\n## Floor sem git (item 23)\n'));
});

test('the token login writes the auth headers file without command substitution or rm', () => {
  const steps = read('skills/pipeline-maestro/reference/validacao-api.md');
  const tokens = steps.slice(steps.indexOf('Com `<team.e2e.auth>` = `tokens`'), steps.indexOf('\n8. '));
  assert.match(tokens, /jq -er '\."<campo>" \| strings \| "<modelo>"'/);
  assert.match(tokens, /-H @<raiz do checkout principal>\/\.maestri\/e2e\/pr<pr>\/<papel>\.auth\.headers/);
  assert.doesNotMatch(tokens, /\$\(|\brm\b|-delete/);
  const e2e = read('skills/pipeline-maestro/reference/e2e.md');
  assert.ok(e2e.includes('\n## Login por tokens\n'));
  assert.ok(e2e.includes('`<papel>.auth.headers` (com `tokens`)'));
  assert.ok(read('skills/pipeline-maestro/roles/validador-api.md').includes('arquivo de cabeçalhos de autenticação (os tokens)'));
});

test('the polyrepo floor outside git creates one worktree and one executor per repository', () => {
  assert.ok(read('skills/pipeline-maestro/SKILL.md').includes('seção "Floor polyrepo fora do git", e siga os passos'));
  const floor = section(read('skills/pipeline-maestro/reference/setup.md'), '## Floor polyrepo fora do git');
  assert.ok(floor.includes('maestri floor create "<nome>" --no-git` e logo depois `maestri floor set-dir "<nome>" worktrees/<nome>`'));
  assert.ok(floor.includes('worktree add --detach <raiz do floor>/<dir> origin/<branches.base>'));
  assert.ok(floor.includes('`<ground>/<dir>/.claude/pipeline/profile.yml`'));
  assert.ok(floor.includes('switch --detach origin/<branch>'));
  assert.ok(floor.includes('gh pr view <pr> -R <repo do PR>'));
  assert.ok(floor.includes('maestri floor delete "<nome>" --keep-branch'));
  assert.ok(floor.includes('`[EXECUTOR <dir>] <team.roles.executor.tool>`'));
  assert.ok(floor.includes('worktree remove --force <raiz do floor>/<dir>'));
  assert.match(read('skills/pipeline-maestro/roles/executor.md').split('\n')[0], /só no worktree do seu/);
});
