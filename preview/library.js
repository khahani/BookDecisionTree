/* Pure helpers shared by the reader and its offline tests. */
(function (api) {
  const collate = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
  const clean = (str) =>
    str
      .replace(/[*_`]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();
  const slug = (str) =>
    str
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{M}\p{N}_\s-]/gu, '')
      .replace(/\s/g, '-');
  function slugger() {
    const seen = new Set();
    return (text) => {
      const base = slug(text) || 'section';
      let id = base,
        n = 1;
      while (seen.has(id)) id = base + '-' + n++;
      seen.add(id);
      return id;
    };
  }
  const decode = (text) => {
    try {
      return decodeURIComponent(text);
    } catch {
      return text;
    }
  };
  const route = (doc, id = '') =>
    '#/' +
    doc.path.split('/').map(encodeURIComponent).join('/') +
    (id ? '#' + encodeURIComponent(id) : '');
  function readRoute(hash) {
    const [file, ...rest] = hash.slice(2).split('#');
    return { path: decode(file), id: decode(rest.join('#')) };
  }
  function linkTo(files, doc, value) {
    const [raw, ...hash] = value.trim().split('#');
    const path = decode(raw.split('?')[0]).replaceAll('\\', '/');
    if (/^[a-z][a-z\d+.-]*:/i.test(path) || path.startsWith('//')) return null;
    const parts = path.startsWith('/') ? [] : doc.path.split('/').slice(0, -1);
    for (const item of path.split('/')) {
      if (item === '..') {
        if (!parts.length) return null;
        parts.pop();
      } else if (item && item !== '.') parts.push(item);
    }
    const file = path ? parts.join('/') : doc.path;
    let target = files.get(file) || files.get(file + '/README.md');
    if (!target)
      target = Array.from(files.values()).find((t) => t.path.toLowerCase() === file.toLowerCase());
    return target ? { doc: target, id: decode(hash.join('#')) } : null;
  }
  const tokenText = (t) =>
    (t?.children || [])
      .filter((x) => x.type !== 'html_inline')
      .map((x) => x.content)
      .join('')
      .trim();
  function parse(files, md) {
    const books = new Map(),
      docs = new Map();
    for (const file of files) {
      const [folder, ...sub] = file.path.split('/');
      if (!folder || !sub.length) continue;
      const path = sub.join('/'),
        base = sub.at(-1);
      let b = books.get(folder);
      if (!b) {
        b = { title: folder, key: folder, docs: [], chapters: [], extra: [], aliases: new Map() };
        books.set(folder, b);
      }
      const match = path.match(/^chapter-(\d+)(?:\.md$|\/)/i);
      const kind = match
        ? sub.length > 1
          ? 'topic'
          : 'chapter'
        : /^readme\.md$/i.test(path)
        ? 'overview'
        : /^book-graph\.md$/i.test(path)
        ? 'map'
        : /^topics\.md$/i.test(path)
        ? 'index'
        : 'other';
      const d = {
        path: file.path,
        title: base.replace(/\.md$/i, '').replace(/[-_]/g, ' '),
        text: file.text,
        book: b,
        kind,
        heads: [],
        sections: [],
        count: 0,
        links: [],
      };
      let section = { id: '', title: '', words: [] };
      d.sections.push(section);
      const next = slugger();
      const tokens = md.parse(file.text, {});
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        if (t.type === 'heading_open') {
          const title = tokenText(tokens[i + 1]) || clean(tokens[i + 1].content);
          const id = next(title);
          if (!d.heads.length) d.title = title;
          d.heads.push({ id, title, level: Number(t.tag[1]) });
          section = { id, title, words: [] };
          d.sections.push(section);
          i++;
        } else if (t.type === 'inline') {
          section.words.push(tokenText(t));
        } else if (t.type === 'fence' && /^mermaid\b/i.test(t.info.trim())) {
          d.count++;
          section.words.push(...Array.from(t.content.matchAll(/"([^"\n]+)"/g), (x) => x[1]));
          if (kind === 'topic' || kind === 'chapter') {
            for (const m of t.content.matchAll(/\b(c\d+n\d+)\s*(?:\[|\(|\{)/g)) {
              if (!b.aliases.has(m[1]) || kind === 'topic')
                b.aliases.set(m[1], { doc: d, id: section.id });
            }
          }
        } else if (t.type === 'fence' || t.type === 'code_block') section.words.push(t.content);
      }
      for (const s of d.sections) {
        s.body = s.words.join(' ').replace(/\s+/g, ' ').trim();
        delete s.words;
      }
      d.sections = d.sections.filter((s) => s.title || s.body);
      docs.set(d.path, d);
      b.docs.push(d);
      if (kind === 'overview') {
        b.overview = d;
        if (d.heads.length && !/^overview$/i.test(d.title)) b.title = d.title;
      }
      if (match) {
        let ch = b.chapters.find((x) => x.num === Number(match[1]));
        if (!ch) {
          ch = {
            num: Number(match[1]),
            topics: [],
            label: 'Chapter ' + String(Number(match[1])).padStart(2, '0'),
          };
          b.chapters.push(ch);
        }
        d.chapter = ch;
        if (kind === 'chapter') ch.guide = d;
        else ch.topics.push(d);
      } else b.extra.push(d);
    }
    for (const b of books.values()) {
      b.chapters.sort((a, b) => a.num - b.num);
      b.extra.sort(
        (a, c) =>
          ['overview', 'map', 'index', 'other'].indexOf(a.kind) -
          ['overview', 'map', 'index', 'other'].indexOf(c.kind),
      );
      for (const ch of b.chapters) {
        ch.topics.sort((a, c) => collate.compare(a.path, c.path));
        ch.title = ch.guide?.title.replace(/^chapter\s+\d+\s*[:·—-]?\s*/i, '') || ch.label;
        ch.topics.forEach((d, i) => (d.number = String(i + 1).padStart(2, '0')));
      }
      const first = b.chapters[0];
      b.first = first?.topics[0] || first?.guide || b.overview || b.docs[0];
    }
    return { docs, books: [...books.values()].sort((a, b) => collate.compare(a.title, b.title)) };
  }
  function search(books, q) {
    const query = q.toLocaleLowerCase().trim();
    const terms = query.split(/\s+/);
    const matches = [];
    for (const b of books) {
      const duplicates = new Set();
      const ordered = [...b.docs].sort(
        (a, c) => Number(a.kind === 'chapter') - Number(c.kind === 'chapter'),
      );
      for (const d of ordered) {
        for (const s of d.sections) {
          const title = s.title || d.title;
          const low = title.toLocaleLowerCase();
          const body = s.body.toLocaleLowerCase();
          if (!terms.every((t) => low.includes(t) || body.includes(t))) continue;
          const key = JSON.stringify([d.chapter?.num || d.path, low, body.slice(0, 150)]);
          if (duplicates.has(key)) continue;
          duplicates.add(key);
          const index = body.includes(query)
            ? body.indexOf(query)
            : Math.max(0, body.indexOf(terms[0]));
          const offset = Math.max(0, index - 42);
          const snippet =
            (offset ? '…' : '') +
            s.body.slice(offset, offset + 155) +
            (s.body.length > offset + 155 ? '…' : '');
          const occurrences = Math.min(body.split(query).length - 1, 8);
          const score =
            (low === query ? 130 : low.includes(query) ? 80 : 0) +
            (occurrences ? 20 + occurrences * 4 : 0) +
            (d.kind === 'topic' ? 3 : 0);
          matches.push({ doc: d, id: s.id, title, snippet, score });
        }
      }
    }
    return matches.sort((a, b) => b.score - a.score);
  }
  Object.assign(api, { route, readRoute, slugger, slug, tokenText, linkTo, parse, search });
})(typeof module === 'object' ? module.exports : (window.Library = {}));
