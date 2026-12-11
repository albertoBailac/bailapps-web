import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const locales = {
  en: { home: 'index.html', notes: 'notes/index.html', projectLink: 'View project', noteLink: 'Read more' },
  es: { home: 'es/index.html', notes: 'es/notas/index.html', projectLink: 'Ver proyecto', noteLink: 'Leer más' },
};

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = text => text.replace(/[&<>"']/g, character => entities[character]);

function readEntries(collection) {
  const directory = path.join(root, 'content', collection);
  const files = readdirSync(directory, { withFileTypes: true });
  const filenames = files.filter(file => file.isFile() && file.name.endsWith('.json')).map(file => file.name);
  return filenames.sort().reverse().map(filename => {
    const id = path.basename(filename, '.json');
    const file = path.join(directory, filename);
    const label = path.relative(root, file);
    try {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('use lowercase letters, digits and hyphens in the filename');
      const entry = JSON.parse(readFileSync(file, 'utf8'));
      for (const field of ['title_es', 'body_es', 'title_en', 'body_en']) {
        if (typeof entry?.[field] !== 'string' || !entry[field].trim()) {
          throw new Error(`${field} is required`);
        }
        entry[field] = entry[field].trim();
      }
      if (collection === 'projects' && !['own', 'client'].includes(entry.category)) {
        throw new Error('category must be own or client');
      }
      if (entry.url != null && typeof entry.url !== 'string') throw new Error('url must be text');
      entry.url = entry.url?.trim() || '';
      if (entry.url) {
        const url = URL.canParse(entry.url) && new URL(entry.url);
        if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
          throw new Error('url must be an HTTP(S) link without credentials');
        }
        entry.url = url.href;
      }
      return { ...entry, id };
    } catch (error) {
      throw new Error(`${label}: ${error.message}`);
    }
  });
}

function insertRows(html, marker, rows, page, placement = 'before') {
  if (!rows.length) return html;
  const position = html.indexOf(marker);
  if (position === -1 || position !== html.lastIndexOf(marker)) {
    throw new Error(`${page}: expected one ${marker.trim()} insertion point`);
  }
  const offset = placement === 'after' ? position + marker.length : position;
  return html.slice(0, offset) + rows.join('\n') + '\n' + html.slice(offset);
}

function body(entry, language, linkLabel, indent) {
  const paragraphs = entry[`body_${language}`].split(/\r?\n[\t ]*\r?\n/).map(text => text.trim()).filter(Boolean);
  const lines = paragraphs.map(paragraph => `${indent}<p>${escape(paragraph)}</p>`);
  if (entry.url) lines.push(`${indent}<a class="text-link" href="${escape(entry.url)}">${linkLabel}</a>`);
  return lines.join('\n');
}

function renderContent(site) {
  const projects = readEntries('projects');
  const owned = projects.filter(project => project.category === 'own');
  const clients = projects.filter(project => project.category === 'client');
  const notes = readEntries('notes');
  if (!projects.length && !notes.length) return;

  for (const [language, locale] of Object.entries(locales)) {
    const title = entry => escape(entry[`title_${language}`]);
    const home = path.join(site, locale.home);
    let markup = readFileSync(home, 'utf8');

    markup = insertRows(markup, '        <section class="app-collection"', owned.map(project => [
      `        <article class="app-collection" id="project-${project.id}">`,
      `          <h3>${title(project)}</h3>`,
      body(project, language, locale.projectLink, '          '),
      '        </article>',
    ].join('\n')), locale.home);

    const clientProjects = clients.map(project => [
      `            <div id="project-${project.id}">`,
      `              <dt>${title(project)}</dt>`,
      '              <dd>',
      body(project, language, locale.projectLink, '                '),
      '              </dd>',
      '            </div>',
    ].join('\n'));
    if (clientProjects.length) {
      markup = insertRows(markup, '          <dl class="skills">', [
        '          <dl class="experience-grid">', ...clientProjects, '          </dl>',
      ], locale.home);
    }

    const notesHref = path.posix.relative(path.posix.dirname(locale.home), locale.notes);
    const links = notes.map(note => `          <li><a href="${notesHref}#note-${note.id}">${title(note)}</a></li>`);
    markup = insertRows(markup, '        <ul class="note-index">\n', links, locale.home, 'after');
    writeFileSync(home, markup);

    if (notes.length) {
      const notebook = path.join(site, locale.notes);
      markup = readFileSync(notebook, 'utf8');
      markup = insertRows(markup, '      </nav>\n      <div class="reading-body notebook">', notes.map(note =>
        `        <a href="#note-${note.id}">${title(note)}</a>`), locale.notes);
      markup = insertRows(markup, '        <section id="learning">', notes.map(note => [
        `        <article id="note-${note.id}">`,
        `          <h2>${title(note)}</h2>`,
        body(note, language, locale.noteLink, '          '),
        '        </article>',
      ].join('\n')), locale.notes);
      writeFileSync(notebook, markup);
    }
  }
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.signal ?? result.status}`);
}

const [mode, ...options] = process.argv.slice(2);
const workspace = mkdtempSync(path.join(tmpdir(), 'bailapps-site-'));
try {
  if (!['check', 'dev', 'deploy'].includes(mode)) throw new Error('Choose check, dev or deploy');
  const output = path.join(workspace, 'site');
  cpSync(path.join(root, 'dist'), output, { recursive: true });
  renderContent(output);
  run(process.execPath, ['scripts/validate.mjs', output]);
  run(process.execPath, ['--check', path.join(output, 'assets/focus-timer.js')]);
  if (mode !== 'check') run('npx', ['--yes', 'wrangler@4', mode, '--assets', output, ...options]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
