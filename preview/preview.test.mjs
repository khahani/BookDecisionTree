import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm, symlink, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { collect, start, publish, snapshot } from './preview.mjs';
import MarkdownIt from './vendor/markdown-it.min.js';
import L from './library.js';

const md = new MarkdownIt({ html: false });
const files = [
  {
    path: 'Architecture & Data/README.md',
    text: '# Architecture & Data\n\n[Read](chapter-01.md#one)',
  },
  {
    path: 'Architecture & Data/chapter-01.md',
    text: '# Full guide\n\n## One\n\nCrossing a boundary.\n\n## Two\n\nSomething else.',
  },
  {
    path: 'Architecture & Data/chapter-01/01-overview.md',
    text: '# Basics\n\n## One\n\nCrossing a boundary.\n\n## Two\n\nSomething else.',
  },
  { path: 'Architecture & Data/chapter-10.md', text: '# Ten\n\n10' },
  {
    path: 'Architecture & Data/chapter-02.md',
    text: '# Two\n\n## Retry\n\n~~~mermaid\nflowchart TD\n c2n1["First"] --> c2n2["Next"]\n~~~',
  },
  { path: 'Design/Book-Graph.md', text: '# Book graph\n\nNext diagram' },
];
async function folder(t) {
  const dir = await mkdtemp(join(tmpdir(), 'test-reader-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}
test('Discovers separate books, sorts chapters numerically, and assigns topic paths', () => {
  const { books } = L.parse(files, md);
  assert.equal(books.length, 2);
  assert.deepEqual(
    books[0].chapters.map((x) => x.num),
    [1, 2, 10],
  );
  assert.equal(books[0].first.kind, 'topic');
  assert.equal(books[1].first.kind, 'map');
  assert.equal(books[0].chapters[1].guide.count, 1);
  assert.equal(books[0].aliases.get('c2n1').id, 'retry');
  assert.equal(books[1].aliases.size, 0);
});
test('Search returns one result for a heading present in two chapter views', () => {
  const { books } = L.parse(files, md);
  const found = L.search(books, 'CROSSING boundary');
  assert.equal(found.length, 1);
  assert.equal(found[0].id, 'one');
  assert.equal(found[0].doc.kind, 'topic');
  assert.equal(L.search(books, 'next').length, 2);
  assert.equal(L.search(books, 'no matching phrase').length, 0);
});
test('Resolves encoded paths, local and cross-file fragments and duplicate headings', () => {
  const { docs, books } = L.parse(files, md);
  const d = books[0].first;
  assert.equal(L.linkTo(docs, d, '#two').doc, d);
  assert.equal(L.linkTo(docs, d, '../chapter-02.md#retry').id, 'retry');
  assert.equal(L.linkTo(docs, d, '../chapter-02.md#retry').doc.title, 'Two');
  assert.equal(L.linkTo(docs, d, '../../unknown.md'), null);
  assert.equal(L.linkTo(docs, d, 'javascript:foo'), null);
  const id = 'فرمت متن';
  assert.deepEqual(L.readRoute(L.route(d, id)), { path: d.path, id });
  const slug = L.slugger();
  assert.deepEqual(['A topic?', 'A topic?', 'Café', 'فصل اول'].map(slug), [
    'a-topic',
    'a-topic-1',
    'café',
    'فصل-اول',
  ]);
});
test('Watch inventory detects edits, atomic additions and removals, skipping unrelated paths', async (t) => {
  const dir = await folder(t);
  for (const path of ['preview', 'node_modules', 'Book', '.git']) await mkdir(join(dir, path));
  const page = join(dir, 'Book', 'chapter-01.md');
  for (const path of [
    'AGENTS.md',
    'node_modules/Foo.md',
    'Book/AGENTS.md',
    'preview/README.md',
    '.git/projects.md',
    'Book/notes.txt',
    'Book/chapter-01.md',
  ])
    await writeFile(join(dir, path), 'old');
  if (process.platform !== 'win32') await symlink(page, join(dir, 'Book', 'symlink.md'));
  const s1 = await collect(dir);
  assert.equal(s1.files.length, 1);
  assert.equal((await collect(dir, s1.cache)).files, null);
  await writeFile(page, 'new notes');
  const s2 = await collect(dir, s1.cache);
  assert.equal(s2.files[0].text, 'new notes');
  await writeFile(join(dir, 'Book', 'chapter-02.md'), 'added');
  const s3 = await collect(dir, s2.cache);
  assert.equal(s3.files.length, 2);
  await rm(page);
  assert.equal((await collect(dir, s3.cache)).files.length, 1);
});
test('Builds live pages locally and publishes a versioned update', async (t) => {
  const dir = await folder(t);
  await start(dir, files);
  const page = await readFile(join(dir, 'index.html'), 'utf8');
  assert.match(page, /<script src="books.js">/);
  const env = { window: {} };
  runInNewContext(await readFile(join(dir, 'books.js'), 'utf8'), env);
  assert.equal(env.window.initialBooks.length, 6);
  await publish(dir, files.slice(0, 3), 2);
  for (const f of ['version', 'books'])
    runInNewContext(await readFile(join(dir, f + '.js'), 'utf8'), env);
  assert.equal(env.window.latestVersion, 2);
  assert.equal(env.window.liveVersion, 2);
  assert.equal(env.window.initialBooks.length, 3);
});
test('Snapshot contains no external scripts and Markdown stays inert inside the data block', async () => {
  const html = await snapshot([
    { path: 'Book/chapter-01.md', text: '</script><script>alert(123456)</script>' },
  ]);
  assert.ok(html.includes('window.initialBooks='));
  assert.ok(!html.includes('<script src='));
  assert.ok(!html.includes('<link rel="stylesheet"'));
  assert.ok(!html.includes('</script><script>alert(123456)'));
  assert.match(html, /\\u003c\/script>/);
});
