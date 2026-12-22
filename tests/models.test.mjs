/**
 * Keep the model ids in one place: `core/models.json` maps each family to its id, every shipped pin names a family,
 * and no other file of the toolkit spells a versioned id. The changelog of past versions is history and stays outside
 * the guard; the section of the current version is inside it.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import * as path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const TOOLKIT = fileURLToPath(new URL('..', import.meta.url));
const VERSIONED_ID = /claude-(?:opus|sonnet|haiku|fable)-\d+-\d+/g;
/** The files git tracks or would track: ignored local state (worktrees, agent folders) stays out. */
function files() {
  const listed = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: TOOLKIT, encoding: 'utf8' });
  assert.equal(listed.status, 0, listed.stderr);
  return listed.stdout.split('\n').filter(file => file && existsSync(path.join(TOOLKIT, file)));
}

function currentChangelog() {
  const version = readFileSync(path.join(TOOLKIT, 'VERSION'), 'utf8').trim();
  const text = readFileSync(path.join(TOOLKIT, 'CHANGELOG.md'), 'utf8');
  const start = text.indexOf(`\n## ${version} `);
  assert.notEqual(start, -1, `CHANGELOG.md has no section for ${version}`);
  const next = text.indexOf('\n## ', start + 1);
  return text.slice(0, next === -1 ? undefined : next);
}

test('core/models.json maps opus, sonnet and haiku to model ids', () => {
  const models = JSON.parse(readFileSync(path.join(TOOLKIT, 'core/models.json'), 'utf8'));
  for (const family of ['opus', 'sonnet', 'haiku']) assert.match(models[family], new RegExp(`^claude-${family}-\\d+-\\d+$`));
});

test('every model pin of a shipped skill or agent names a family of the map', () => {
  const models = JSON.parse(readFileSync(path.join(TOOLKIT, 'core/models.json'), 'utf8'));
  const pins = files()
    .filter(file => /^(agents|skills)\/pipeline-/.test(file) && file.endsWith('.md'))
    .flatMap(file => [...readFileSync(path.join(TOOLKIT, file), 'utf8').matchAll(/^model: (.*)$/gm)].map(([, value]) => [file, value]));
  assert.ok(pins.length > 0);
  const wrong = pins.filter(([, value]) => !/^\{\{models\.[a-z]+\}\}$/.test(value) || !(value.slice(9, -2) in models));
  assert.deepEqual(wrong, [], 'pin with `model: {{models.<family>}}`, a family of core/models.json');
});

test('no file outside core/models.json spells a versioned model id', () => {
  const found = files()
    .filter(file => file !== 'core/models.json' && !/\.(png|jpe?g|gif|webp|ico)$/.test(file))
    .flatMap(file => {
      const text = file === 'CHANGELOG.md' ? currentChangelog() : readFileSync(path.join(TOOLKIT, file), 'utf8');
      return [...new Set(text.match(VERSIONED_ID) ?? [])].map(id => `${file}: ${id}`);
    });
  assert.deepEqual(found, [], 'name the family and let core/models.json carry the id');
});

test('every recruit resolves {model} as it resolves {root}', () => {
  const schema = readFileSync(path.join(TOOLKIT, 'core/profile-schema.md'), 'utf8');
  const resolved = schema.split('\n').find(line => line.startsWith('- **Papel resolvido.**'));
  assert.match(resolved, /em todo `maestri recruit` \(inclusive com `--replace`\), vai com os placeholders trocados: `\{root\}` e `\{model\}`/);
  assert.match(schema, /\| `\{model\}` \| `command` de todo papel \|/);
  assert.ok(readFileSync(path.join(TOOLKIT, 'skills/pipeline-maestro/SKILL.md'), 'utf8').includes('parágrafo **Papel resolvido.**'));
});
