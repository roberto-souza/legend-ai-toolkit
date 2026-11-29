#!/usr/bin/env node
/**
 * Builds the single-reading message for the UX reader from the capture tool output, so the maestro never writes it by
 * hand. The message carries only facts: the files of the round (`cenarios.json`, `medidas.json`, `dados-criados.md`), the
 * screens the diff touches (names only), recorded PR sections copied verbatim and the seal commands. It never says what
 * the PR fixed, what is or is not blocking, nor the expected severity.
 *
 * A round with more images than `--max-images` is split into parts, one clean session each: every part writes its own
 * report file, and the last one also reads the earlier reports and writes the final one (`laudo.md`).
 *
 * With `--design <folder>` and `--artboards <list>` (the approved design of the ticket and its `Design artboards:`), the
 * reading is a conformity check instead of a UX score: every scenario with a `design` artboard name is paired with
 * `<folder>/<artboard>.png`, every listed artboard must have its scenario, the folder's `decisoes.md` is copied verbatim,
 * both seals are given on `APROVADO`, and a pair counts as two images when the round is split.
 *
 * Writes `<dir>/leitura-parte-<i>.md` and prints each path on its own line. Older parts and reports (`laudo.md`,
 * `laudo-parte-<i>.md`) are removed first, so a report in the folder always answers the current message.
 *
 * Usage: node maestro-ux-message.mjs --dir <round folder> --pr <n> --branch <branch> --sha <sha> --round <k>
 *   --root <main checkout> --screens <screen>[,<screen>...] [--stamps screen,ux|ux|none] [--pr-body <file>]
 *   [--mobile-first <app>[,<app>...]] [--audience <app>=<text>]... [--pontual <png>=<validator line>]...
 *   [--section <PR body heading>]... [--max-images 80] [--design <approved design folder> --artboards <artboard>[,<artboard>...]]
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPEATABLE = new Set(['audience', 'pontual', 'section']);
const REQUIRED = ['dir', 'pr', 'branch', 'sha', 'round', 'root', 'screens'];
const RECORDED_SECTIONS = [/^Decisions$/i, /^Decisões$/i, /^Sugestões futuras/i];
const UX_ROLE = '.claude/skills/pipeline-maestro/roles/ux.md';

/** Parses `--key value` pairs; repeatable keys collect into arrays. */
export function parseArgs(argv) {
  const flags = { audience: [], pontual: [], section: [] };
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key.startsWith('--') || value === undefined) throw new Error(`expected --<flag> <value>, got ${key}`);
    const name = key.slice(2);
    if (REPEATABLE.has(name)) flags[name].push(value);
    else flags[name] = value;
  }
  for (const name of REQUIRED) if (!flags[name]) throw new Error(`missing --${name}`);
  flags.stamps ??= 'screen,ux';
  if (!['screen,ux', 'ux', 'none'].includes(flags.stamps)) throw new Error(`--stamps must be screen,ux, ux or none`);
  if (flags.design && !flags.artboards) throw new Error('--design needs --artboards (the Design artboards: of the ticket)');
  if (flags.artboards && !flags.design) throw new Error('--artboards needs --design');
  flags.maxImages = Number(flags['max-images'] ?? 80);
  if (!Number.isInteger(flags.maxImages) || flags.maxImages < 1) throw new Error('--max-images must be a positive integer');
  return flags;
}

/** Splits `a=b` into `[a, b]` at the first `=`. */
function pair(value, flag) {
  const at = value.indexOf('=');
  if (at <= 0) throw new Error(`--${flag} expects <key>=<value>, got ${value}`);
  return [value.slice(0, at), value.slice(at + 1)];
}

/** Body of every `## <title>` section of a markdown text whose title matches one of `patterns`, verbatim. */
export function sections(markdown, patterns) {
  const found = [];
  const lines = markdown.split('\n');
  for (let index = 0; index < lines.length; index++) {
    const heading = lines[index].match(/^## (.+?)\s*$/);
    if (!heading || !patterns.some(pattern => pattern.test(heading[1]))) continue;
    let end = index + 1;
    while (end < lines.length && !/^#{1,2} /.test(lines[end])) end++;
    const body = lines.slice(index + 1, end).join('\n').trim();
    if (body) found.push({ title: heading[1], body });
  }
  return found;
}

function readJson(file) {
  if (!existsSync(file)) throw new Error(`missing ${file}`);
  return JSON.parse(readFileSync(file, 'utf8'));
}

/** One reading item per screenshot: the PR scenarios become numbered steps, siblings stay reference. */
export function collect(dir, flags) {
  const measures = readJson(path.join(dir, 'medidas.json'));
  const scenariosFile = path.join(dir, 'cenarios.json');
  const declared = existsSync(scenariosFile) ? readJson(scenariosFile).scenarios ?? [] : [];
  const byId = new Map(declared.map(scenario => [scenario.id, scenario]));
  const mobileFirst = new Set((flags['mobile-first'] ?? '').split(',').filter(Boolean));
  const screens = flags.screens.split(',').filter(Boolean);
  const items = (measures.scenarios ?? []).map(result => {
    const scenario = byId.get(result.id) ?? {};
    const kind = scenario.kind ?? (result.id.startsWith('irmas/') ? 'irma' : 'cenario');
    return { ...scenario, ...result, kind, file: path.join(dir, result.file ?? `${result.id}.png`) };
  });
  const rank = item => {
    const screen = screens.indexOf(item.screen);
    const phoneFirst = mobileFirst.has(item.app) ? (item.viewport === 'celular' ? 0 : 1) : 0;
    return [screen === -1 ? screens.length : screen, phoneFirst];
  };
  const steps = items
    .filter(item => item.kind !== 'irma')
    .map((item, order) => ({ item, order, rank: rank(item) }))
    .sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1] || a.order - b.order)
    .map(({ item }) => item);
  const siblings = items.filter(item => item.kind === 'irma');
  const createdFile = path.join(dir, 'dados-criados.md');
  const created = existsSync(createdFile) ? readFileSync(createdFile, 'utf8').trim() : '';
  return { steps: pairWithDesign(steps, flags), siblings, created, screens, designDecisions: designDecisions(flags.design) };
}

/**
 * Adds the approved artboard image to every step that names one. The pairs must match the ticket list both ways: an
 * unknown name, a listed artboard without its scenario or a missing image stops the message, so a round never approves
 * with fewer pairs than the design has.
 */
function pairWithDesign(steps, { design: folder, artboards }) {
  if (!folder) return steps;
  const listed = artboards.split(',').map(name => name.trim()).filter(Boolean);
  for (const step of steps) {
    if (step.design && !listed.includes(step.design)) throw new Error(`scenario ${step.id} names artboard ${step.design}, not in --artboards`);
  }
  for (const name of listed) {
    if (!steps.some(step => step.design === name)) throw new Error(`missing pair for artboard ${name}`);
  }
  return steps.map(step => {
    if (!step.design) return step;
    const designFile = path.join(folder, `${step.design}.png`);
    if (!existsSync(designFile)) throw new Error(`missing design reference ${designFile}`);
    return { ...step, designFile };
  });
}

/** The design's `decisoes.md`, verbatim, when the folder has one. */
function designDecisions(folder) {
  const file = folder ? path.join(folder, 'decisoes.md') : '';
  return file && existsSync(file) ? readFileSync(file, 'utf8').trim() : '';
}

/** Images a step opens: its capture, plus the approved artboard when it has one. */
const imagesOf = step => (step.designFile ? 2 : 1);

/** Packs the steps into parts by screen, each part under `max` images counting the siblings it repeats. */
export function split(steps, siblingCount, max) {
  if (siblingCount >= max) throw new Error(`${siblingCount} sibling and pontual images leave no room under --max-images ${max}`);
  const room = max - siblingCount;
  const groups = [];
  for (const step of steps) {
    const last = groups.at(-1);
    if (last && last.screen === step.screen) last.steps.push(step);
    else groups.push({ screen: step.screen, steps: [step] });
  }
  const parts = [{ steps: [], images: 0 }];
  const open = () => parts.push({ steps: [], images: 0 });
  for (const group of groups) {
    const images = group.steps.reduce((sum, step) => sum + imagesOf(step), 0);
    if (parts.at(-1).steps.length && parts.at(-1).images + images > room) open();
    for (const step of group.steps) {
      if (parts.at(-1).steps.length && parts.at(-1).images + imagesOf(step) > room) open();
      parts.at(-1).steps.push(step);
      parts.at(-1).images += imagesOf(step);
    }
  }
  return parts.map(part => part.steps);
}

function describeStep(number, step) {
  const lines = [`passo ${number} — ${step.file}`];
  const where = [step.kind, step.ref && step.ref !== step.kind ? `(${step.ref})` : '', step.screen ? `· tela ${step.screen}` : '',
    step.route ? `· rota ${step.route}` : '', step.viewport ?? '', step.theme ?? ''].filter(Boolean).join(' ');
  lines.push(`  ${where}`);
  if (step.expected) lines.push(`  descrição do cenário: ${step.expected}`);
  if (step.designFile) lines.push(`  desenho: ${step.designFile} (artboard ${step.design})`);
  if (step.transient) lines.push('  estado transitório: sim');
  if (step.result === 'FALHA DO SCRIPT') lines.push('  resultado da ferramenta: FALHA DO SCRIPT');
  for (const measure of step.measures ?? []) {
    const target = measure.selector ? ` ${measure.selector}` : '';
    lines.push(`  medida ${measure.type}${target}: valor ${measure.value} · limite ${measure.limit} · ${measure.result}`);
  }
  return lines.join('\n');
}

/** Double-quotes a value for a POSIX shell. */
const quote = value => `"${String(value).replace(/[\\"$`]/g, '\\$&')}"`;

function stampCommands(flags, report) {
  const gate = `node ${quote(`${flags.root}/.claude/pipeline/core/pipeline-gate.mjs`)}`;
  const reading = flags.design ? 'leitura de conformidade' : 'leitura única';
  const lines = [];
  const approved = flags.design ? 'só com APROVADO no laudo de tela e na CONFORMIDADE' : 'só no APROVADO';
  if (flags.stamps === 'screen,ux') {
    lines.push(`- ${approved}: ${gate} stamp screen --pr ${flags.pr} --sha ${flags.sha} --evidence ${quote(`${reading} rodada ${flags.round}: laudo ${report}`)}`);
  }
  if (flags.stamps !== 'none' && flags.design) {
    lines.push(`- ${approved}: ${gate} stamp ux --pr ${flags.pr} --sha ${flags.sha} --evidence ${quote(`${reading} rodada ${flags.round}: CONFORMIDADE <c>/<t> pares, laudo ${report}`)}`);
  } else if (flags.stamps !== 'none') {
    lines.push(`- só com APROVADO e PRONTO: ${gate} stamp ux --pr ${flags.pr} --sha ${flags.sha} --evidence ${quote(`${reading} rodada ${flags.round}: MÉDIA <n>/10, laudo ${report}`)}`);
  }
  return lines;
}

/** The text of every part. Pure: reads nothing, so the tests can check it. */
export function render(flags, { steps, siblings, created, screens, designDecisions = '' }, recorded) {
  const parts = split(steps, siblings.length + flags.pontual.length, flags.maxImages);
  const total = parts.length;
  const final = path.join(flags.dir, 'laudo.md');
  const reportOf = index => (total === 1 ? final : path.join(flags.dir, `laudo-parte-${index + 1}.md`));
  const audiences = flags.audience.map(value => pair(value, 'audience'));
  const pontuais = flags.pontual.map(value => pair(value, 'pontual'));
  const second = flags.design ? 'o de conformidade' : 'o de UX';
  let number = 0;
  return parts.map((part, index) => {
    const last = index === total - 1;
    const out = [];
    out.push(`Leitura única — PR #${flags.pr}, branch ${flags.branch}, SHA ${flags.sha}, rodada ${flags.round}${total > 1 ? `, parte ${index + 1} de ${total}` : ''}.`);
    out.push(`Siga ${UX_ROLE}, seção "Leitura única".`);
    if (flags.design) {
      out.push(`Leitura de conformidade com o desenho aprovado: siga também a seção "Conformidade com o desenho" de ${UX_ROLE}. O passo com desenho traz o PNG do artboard aprovado.`);
    }
    out.push(`Telas tocadas pelo diff: ${screens.join(', ')}.`);
    for (const [app, text] of audiences) out.push(`Público do front ${app}: ${text}`);
    for (const app of (flags['mobile-first'] ?? '').split(',').filter(Boolean)) {
      out.push(`No front ${app}, o celular é o uso principal: as capturas do celular vêm primeiro.`);
    }
    out.push('');
    if (total === 1) {
      out.push(`Laudo: antes de responder, grave o laudo de tela e ${second} completos em ${final}. A resposta repete só as linhas fixas.`);
    } else if (!last) {
      out.push(`Laudo: antes de responder, grave o laudo desta parte em ${reportOf(index)}. Nesta parte não há selo. A resposta repete só as linhas fixas da parte.`);
    } else {
      const earlier = parts.slice(0, -1).map((_, earlierIndex) => reportOf(earlierIndex)).join(', ');
      const merged = flags.design ? 'o de conformidade com os pares de todas as partes' : 'o de UX com a média de todas as telas';
      out.push(`Laudo: grave o laudo desta parte em ${reportOf(index)}. Depois leia os laudos das partes anteriores (${earlier}) e grave em ${final} os laudos das partes juntas: o de tela com todos os passos, APROVADO só com todos OK, e ${merged}. Só então rode os selos. A resposta repete só as linhas fixas do laudo final.`);
    }
    out.push('');
    out.push('Passos (telas do PR):');
    for (const step of part) out.push(describeStep(++number, step));
    if (last && pontuais.length) {
      out.push('');
      out.push(flags.design
        ? 'Passos pontuais já aprovados pelo validador de tela (referência, sem par de desenho):'
        : 'Passos pontuais já aprovados pelo validador de tela (entram só no laudo de UX):');
      for (const [file, line] of pontuais) out.push(`- ${file} — ${line}`);
    }
    out.push('');
    if (siblings.length) {
      out.push('Referência, sem nota (irmãs):');
      for (const sibling of siblings) {
        out.push(`- ${sibling.file} — ${sibling.id.replace(/^irmas\//, '')}${sibling.route ? ` — rota ${sibling.route}` : ''}`);
      }
    } else {
      out.push('Sem telas irmãs nesta rodada.');
    }
    if (created) {
      out.push('');
      out.push('Dados criados pelo executor no tenant de teste (dados-criados.md):');
      out.push(created);
    }
    if (designDecisions) {
      out.push('');
      out.push('Decisões do desenho (decisoes.md, texto copiado):');
      out.push(designDecisions);
    }
    for (const section of recorded) {
      out.push('');
      out.push(`Registrado no PR, seção "${section.title}" (texto copiado do corpo do PR):`);
      out.push(section.body);
    }
    const stamps = last ? stampCommands(flags, final) : [];
    if (stamps.length) {
      out.push('');
      out.push('Selos, cada comando sozinho numa chamada:');
      out.push(...stamps);
    }
    return `${out.join('\n')}\n`;
  });
}

function main(argv) {
  const flags = parseArgs(argv);
  flags.dir = path.resolve(flags.dir);
  if (flags.design) flags.design = path.resolve(flags.design);
  const extra = flags.section.map(title => new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'));
  const recorded = flags['pr-body'] ? sections(readFileSync(flags['pr-body'], 'utf8'), [...RECORDED_SECTIONS, ...extra]) : [];
  const texts = render(flags, collect(flags.dir, flags), recorded);
  for (const file of readdirSync(flags.dir)) {
    if (/^(leitura-parte-\d+\.(md|log)|laudo(-parte-\d+)?\.md)$/.test(file)) rmSync(path.join(flags.dir, file));
  }
  texts.forEach((text, index) => {
    const file = path.join(flags.dir, `leitura-parte-${index + 1}.md`);
    writeFileSync(file, text);
    console.log(file);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`maestro-ux-message: ${error.message}`);
    process.exit(1);
  }
}
