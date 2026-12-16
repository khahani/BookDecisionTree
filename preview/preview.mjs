import { readdir, readFile, mkdir, writeFile, rename, stat, mkdtemp, rm } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';

const base = dirname(fileURLToPath(import.meta.url));
const skip = new Set(['node_modules', 'preview', 'vendor', 'dist', 'build', 'coverage']);
const byName = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true });

// Only read Markdown under immediate book directories. Ignore symlinks and private files.
export async function scan(root) {
  const entries = [];
  async function walk(dir, prefix) {
    const items = await readdir(dir, { withFileTypes: true });
    for (const file of items.sort(byName)) {
      if (file.name.startsWith('.') || file.isSymbolicLink()) continue;
      const disk = join(dir, file.name);
      const key = prefix + file.name;
      if (file.isDirectory()) {
        if (!skip.has(file.name)) await walk(disk, key + '/');
      } else if (
        prefix &&
        file.isFile() &&
        /\.md$/i.test(file.name) &&
        !/^agents(?:\.override)?\.md$/i.test(file.name)
      ) {
        const s = await stat(disk, { bigint: true });
        entries.push({ key, disk, stamp: [s.mtimeNs, s.ctimeNs, s.size, s.ino].join(':') });
      }
    }
  }
  await walk(root, '');
  return entries;
}

export async function collect(root, previous) {
  const first = !previous;
  previous ??= new Map();
  const inventory = await scan(root);
  const cache = new Map();
  let changed = inventory.length !== previous.size;
  for (const entry of inventory) {
    const old = previous.get(entry.key);
    if (old?.stamp === entry.stamp) {
      cache.set(entry.key, old);
      continue;
    }
    const text = await readFile(entry.disk, 'utf8');
    if (old?.text !== text) changed = true;
    cache.set(entry.key, { stamp: entry.stamp, text });
  }
  const files = changed || first ? Array.from(cache, ([path, { text }]) => ({ path, text })) : null;
  return { files, cache };
}

const scripts = [
  'vendor/markdown-it.min.js',
  'vendor/mermaid.min.js',
  'library.js',
  'graphs.js',
  'app.js',
];
const safe = (data) =>
  JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
const source = (name) => readFile(join(base, name), 'utf8');
const tag = (js) => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>';
export async function snapshot(files) {
  const [html, css, ...js] = await Promise.all(
    ['index.html', 'styles.css', ...scripts].map(source),
  );
  return html
    .replace('<link rel="stylesheet" href="styles.css">', () => '<style>' + css + '</style>')
    .replace(
      '<!-- scripts -->',
      () => tag('window.initialBooks=' + safe(files) + ';') + js.map(tag).join('\n'),
    );
}

const external = (js) => '<script src="' + js + '"></script>';
async function atomic(folder, file, text) {
  const target = join(folder, file);
  await writeFile(target + '.tmp', text, { mode: 0o600 });
  await rename(target + '.tmp', target);
}
export async function start(folder, files) {
  await mkdir(folder, { recursive: true, mode: 0o700 });
  for (const file of scripts.concat('styles.css')) {
    await atomic(folder, file.split('/').at(-1), await source(file));
  }
  await publish(folder, files, 1);
  const includes = ['books.js', ...scripts.map((n) => n.split('/').at(-1))].map(external);
  await atomic(
    folder,
    'index.html',
    (await source('index.html')).replace('<!-- scripts -->', includes.join('\n')),
  );
}

// A tiny local script signals updates. No web server, network access, or file:// fetch.
export async function publish(folder, files, version) {
  await atomic(
    folder,
    'books.js',
    `window.liveVersion=${version};window.initialBooks=${safe(files)};`,
  );
  await atomic(folder, 'version.js', `window.latestVersion=${version};`);
}

function openPage(file) {
  const [program, args] =
    process.platform === 'darwin'
      ? ['open', [file]]
      : process.platform === 'win32'
      ? ['explorer.exe', [file]]
      : ['xdg-open', [file]];
  const child = spawn(program, args, { detached: true, stdio: 'ignore' });
  const fallback = () => console.log('Open the preview address above in your browser.');
  child.on('error', fallback);
  child.on('exit', (n) => {
    if (n) fallback();
  });
  child.unref();
}

async function main() {
  const args = process.argv.slice(2);
  const option = (name) => {
    const i = args.indexOf(name);
    if (i < 0) return null;
    if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error('Missing path for ' + name);
    return resolve(args[i + 1]);
  };
  const root = option('--root') || dirname(base);
  const out = option('--snapshot');
  let { cache, files } = await collect(root);
  if (out) {
    if (!/\.html$/i.test(out)) throw new Error('Snapshot must have an .html extension.');
    await writeFile(out, await snapshot(files), { flag: 'wx', mode: 0o600 });
    console.log('Saved offline snapshot:', out);
    return;
  }
  const dir = await mkdtemp(join(tmpdir(), 'book-tree-'));
  await start(dir, files);
  const index = join(dir, 'index.html');
  console.log('BookDecisionTree · ' + files.length + ' documents\n' + pathToFileURL(index).href);
  console.log('Watching ' + root + ' · Ctrl+C to stop.');
  if (!args.includes('--no-open')) openPage(index);
  let version = 1,
    busy = false,
    failed = false;
  const loop = setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      const state = await collect(root, cache);
      if (state.files) {
        await publish(dir, state.files, ++version);
        console.log('Updated · ' + state.files.length + ' documents');
      }
      cache = state.cache;
      failed = false;
    } catch (e) {
      if (!failed) console.warn('Waiting for readable files:', e.message);
      failed = true;
    } finally {
      busy = false;
    }
  }, 800);
  const cleanup = async () => {
    clearInterval(loop);
    await rm(dir, { recursive: true, force: true });
    process.exit();
  };
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(sig, cleanup);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error('Preview:', e.message);
    process.exitCode = 1;
  });
}
