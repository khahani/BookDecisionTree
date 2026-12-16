(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    $$ = (q, scope = document) => [...scope.querySelectorAll(q)];
  const icon = (window.icon = (name) =>
    '<svg class="glyph" aria-hidden="true"><use href="#i-' + name + '"></use></svg>');
  const make = (tag, cls = '', text = '') => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const putIcon = (el, name) => {
    el.innerHTML = icon(name);
  };
  $$('[data-icon]').forEach((e) => putIcon(e, e.dataset.icon));
  const L = window.Library,
    G = window.Diagrams;
  const md = window.markdownit({ html: false, linkify: false, typographer: false });
  const save = (key, value) => {
    try {
      localStorage.setItem('bdt:' + key, value);
    } catch {}
  };
  const recall = (key) => {
    try {
      return localStorage.getItem('bdt:' + key);
    } catch {
      return null;
    }
  };
  const mobile = matchMedia('(max-width: 850px)');
  const main = $('reading'),
    article = $('article'),
    library = $('library'),
    toc = $('toc'),
    viewer = $('viewer'),
    find = $('find');
  let data,
    doc,
    diagrams = [],
    jobs = [],
    stopFull = () => {},
    view = 0,
    mode = 'read',
    lastTop = 0,
    toastTimer,
    headingNodes = [];
  const folded = new Set();
  function say(text) {
    clearTimeout(toastTimer);
    $('toast').textContent = text;
    $('toast').hidden = false;
    toastTimer = setTimeout(() => ($('toast').hidden = true), 3600);
  }
  function navLink(text, d, id = '', cls = '', name = '') {
    const a = make('a', cls);
    a.href = L.route(d, id);
    if (name) a.innerHTML = icon(name);
    a.append(make('span', '', text));
    return a;
  }
  function setSidebar(open) {
    document.body.classList.toggle('sidebar-open', open && mobile.matches);
    document.body.classList.toggle('rail-off', !open && !mobile.matches);
    $('toggle').setAttribute('aria-expanded', String(open));
    $('sidebar').inert = !open;
    $('workspace').inert = open && mobile.matches;
    if (open && mobile.matches) $('closeNav').focus();
  }
  function opened() {
    return mobile.matches
      ? document.body.classList.contains('sidebar-open')
      : !document.body.classList.contains('rail-off');
  }
  function toggleNav() {
    setSidebar(!opened());
  }
  $('toggle').onclick = toggleNav;
  $('scrim').onclick = $('closeNav').onclick = () => {
    setSidebar(false);
    $('toggle').focus();
  };
  mobile.addEventListener('change', () => setSidebar(!mobile.matches));
  setSidebar(!mobile.matches);
  function theme(name) {
    document.documentElement.dataset.theme = name;
    const isDark = name === 'dark';
    putIcon($('theme'), isDark ? 'sun' : 'moon');
    $('theme').title = isDark ? 'Light mode' : 'Dark mode';
    $('theme').setAttribute('aria-label', $('theme').title);
    G.bindTheme();
  }
  theme(recall('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('theme').onclick = () => {
    const name = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const current = remember();
    theme(name);
    save('theme', name);
    if (doc) {
      render();
      restore(current);
    }
  };
  function routeFromLocation() {
    const r = L.readRoute(location.hash);
    return { doc: data.docs.get(r.path) || data.books[0]?.first, id: r.id };
  }
  function collapseButton(node, key, label, fn) {
    const b = make('button', 'fold icon');
    b.setAttribute('aria-label', label);
    const open = !folded.has(key);
    b.setAttribute('aria-expanded', open);
    putIcon(b, open ? 'down' : 'right');
    b.onclick = () => {
      open ? folded.add(key) : folded.delete(key);
      fn();
    };
    node.append(b);
  }
  function renderNav() {
    const pos = library.scrollTop;
    library.replaceChildren(make('div', 'caption', 'Library'));
    for (const b of data.books) {
      const wrap = make('section', 'book-group');
      const head = make('div', 'book-head');
      const openBook = navLink(b.title, b.first, '', 'book-name');
      const cover = make('span', 'cover');
      cover.innerHTML =
        '<svg viewBox="0 0 36 48" aria-hidden="true"><path d="M2 0v48M5 0v48M11 9h19M11 12h12M11 15h14" stroke="currentColor" opacity=".66"/><path d="M6 44 18 30 28 36 36 26M8 48l11-13 10 6 7-8M15 48l5-7 10 6 6-6" stroke="currentColor" fill="none" opacity=".8"/><circle cx="26" cy="24" r="3" fill="currentColor"/></svg>';
      cover.setAttribute('aria-hidden', 'true');
      openBook.prepend(cover);
      head.append(openBook);
      collapseButton(head, b.key, 'Toggle ' + b.title, renderNav);
      wrap.append(head);
      library.append(wrap);
      if (folded.has(b.key)) continue;
      const item = (d, parent, title, name, cls = '') => {
        const a = navLink(title, d, '', 'nav-link ' + cls, name);
        if (d === doc) a.setAttribute('aria-current', 'page');
        parent.append(a);
        return a;
      };
      for (const d of b.extra) {
        const x = {
          overview: ['Overview', 'book'],
          index: ['Topic index', 'list'],
          map: ['Book graph', 'graph'],
        }[d.kind] || [d.title, 'page'];
        item(d, wrap, x[0], x[1], 'extra');
      }
      if (b.chapters.length) wrap.append(make('div', 'caption chapters', 'Chapters'));
      for (const ch of b.chapters) {
        const key = b.key + '/' + ch.num;
        const row = make('div', 'chapter-head');
        const dest = ch.guide || ch.topics[0];
        const title = item(dest, row, ch.title, '', 'chapter-link');
        title.prepend(make('span', 'chapter-number', String(ch.num).padStart(2, '0')));
        if (ch.topics.length) collapseButton(row, key, 'Toggle ' + ch.label, renderNav);
        wrap.append(row);
        if (folded.has(key)) continue;
        const branch = make('div', 'branch');
        for (const d of ch.topics) item(d, branch, d.title, '', 'topic-link');
        if (ch.topics.length) wrap.append(branch);
      }
    }
    library.scrollTop = pos;
  }
  function crumbs() {
    const crumb = $('crumbs');
    crumb.replaceChildren();
    if (!doc) return;
    crumb.append(
      navLink(doc.book.title, doc.book.overview || doc.book.first, '', 'book-crumb', 'book'),
    );
    const sep = make('span', 'sep');
    putIcon(sep, 'right');
    crumb.append(sep);
    if (doc.chapter)
      crumb.append(navLink(doc.chapter.label, doc.chapter.guide || doc, '', 'chapter-crumb'));
    else
      crumb.append(
        make(
          'span',
          'chapter-crumb',
          doc.kind === 'map'
            ? 'Book graph'
            : doc.kind === 'index'
            ? 'Topic index'
            : doc.kind === 'overview'
            ? 'Overview'
            : doc.title,
        ),
      );
  }
  function viewportLabels() {
    const buttons = $$('a', toc);
    if (!buttons.length) return;
    const top = main.getBoundingClientRect().top + 55;
    let active = 0;
    headingNodes.forEach((h, i) => {
      if (h.getBoundingClientRect().top <= top) active = i;
    });
    if (Math.abs(main.scrollHeight - main.clientHeight - main.scrollTop) < 3)
      active = buttons.length - 1;
    buttons.forEach((a, i) => a.classList.toggle('active', i === active));
  }
  let scrollFrame;
  main.onscroll = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      viewportLabels();
      scrollFrame = 0;
    });
  };
  function remember() {
    const top = main.getBoundingClientRect().top;
    const h = $$('h1,h2,h3,h4', article)
      .filter((n) => n.getBoundingClientRect().top <= top + 38)
      .at(-1);
    return { offset: main.scrollTop, id: h?.id, dy: h?.getBoundingClientRect().top - top };
  }
  function restore(saved) {
    const h = saved?.id && document.getElementById('h-' + saved.id.slice(2));
    main.scrollTop = h
      ? main.scrollTop + h.getBoundingClientRect().top - main.getBoundingClientRect().top - saved.dy
      : saved?.offset || 0;
  }
  let pin;
  function jump(id, flash = true) {
    if (pin) {
      pin.disconnect();
      pin = null;
    }
    main.scrollTop = 0;
    if (!id) return;
    const dest = $('h-' + id) || $('h-' + L.slug(id));
    if (!dest) {
      say('This heading is no longer available.');
      return;
    }
    const align = () => {
      main.scrollTop += dest.getBoundingClientRect().top - main.getBoundingClientRect().top - 28;
    };
    align();
    // Keep a deep link aligned while diagrams above it finish rendering.
    const keeper = (pin = new ResizeObserver(align));
    keeper.observe(article);
    const release = () => {
      keeper.disconnect();
      if (pin === keeper) pin = null;
      for (const name of events) main.removeEventListener(name, release);
    };
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    events.forEach((n) => main.addEventListener(n, release, { once: true, passive: true }));
    setTimeout(release, 2400);
    if (flash) {
      dest.classList.remove('pulse');
      void dest.offsetWidth;
      dest.classList.add('pulse');
    }
  }
  function navigate(next, id = '', push = true) {
    if (!next) return;
    if (viewer.open) viewer.close();
    if (find.open) find.close();
    if (mobile.matches) setSidebar(false);
    const url = L.route(next, id);
    if (push && location.hash !== url) history.pushState({}, '', url);
    const changed = doc !== next || mode !== 'read';
    doc = next;
    mode = 'read';
    lastTop = 0;
    folded.delete(doc.book.key);
    if (doc.chapter) folded.delete(doc.book.key + '/' + doc.chapter.num);
    if (changed) {
      renderNav();
      crumbs();
      render();
    }
    jump(id);
    viewportLabels();
    const current = library.querySelector('[aria-current=page]');
    if (current && !mobile.matches) current.scrollIntoView({ block: 'nearest' });
    main.focus({ preventScroll: true });
  }
  function follow(dest) {
    if (dest.missing) say('No matching section in this library.');
    else navigate(dest.doc, dest.id);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (a.classList.contains('skip')) {
      e.preventDefault();
      main.focus();
      return;
    }
    if (a.hasAttribute('data-unavailable')) {
      e.preventDefault();
      say('This file is not in the book library.');
      return;
    }
    const href = a.getAttribute('href');
    if (!href?.startsWith('#/')) return;
    e.preventDefault();
    const r = L.readRoute(href);
    navigate(data.docs.get(r.path), r.id);
  });
  window.onpopstate = () => {
    const r = routeFromLocation();
    navigate(r.doc, r.id, false);
  };
  function dispose() {
    pin?.disconnect();
    pin = null;
    jobs.forEach((fn) => fn());
    jobs = [];
    headingNodes = [];
    article.replaceChildren();
    toc.replaceChildren();
  }
  function articleHTML() {
    const tokens = md.parse(doc.text, {});
    const next = L.slugger();
    tokens.forEach((t, i) => {
      if (t.type === 'heading_open')
        t.attrSet('id', 'h-' + next(L.tokenText(tokens[i + 1]) || tokens[i + 1].content));
    });
    const body = make('div', 'prose');
    body.innerHTML = md.renderer.render(tokens, md.options, {});
    for (const a of $$('a[href]', body)) {
      const href = a.getAttribute('href');
      if (/^https?:\/\//i.test(href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        continue;
      }
      const link = L.linkTo(data.docs, doc, href);
      if (link) a.href = L.route(link.doc, link.id);
      else {
        a.dataset.unavailable = '1';
        a.href = '#';
      }
    }
    for (const image of $$('img', body))
      if (!image.src.startsWith('data:')) image.replaceWith(make('em', '', image.alt));
    for (const table of $$('table', body)) {
      const div = make('div', 'table-wrap');
      table.replaceWith(div);
      div.append(table);
    }
    // Keep the chapter's original links and table key accessible in one disclosure.
    const first = body.querySelector('h1');
    if (first && doc.kind === 'topic') {
      const details = make('details', 'notes'),
        sum = make('summary', '', 'Reading key & links');
      let node = first.nextElementSibling;
      while (
        node?.tagName === 'P' &&
        (node.querySelector('a') ||
          /Advantage.*Drawback|^Index numbers refer/.test(node.textContent))
      ) {
        const next = node.nextElementSibling;
        details.append(node);
        node = next;
      }
      if (details.childElementCount) {
        details.prepend(sum);
        first.after(details);
      }
    }
    for (const p of $$('p', body)) {
      if (/^Index\s*·|^— Not specified/.test(p.textContent)) p.classList.add('source');
      if (/^↑ Chapter topics/.test(p.textContent)) p.classList.add('back');
    }
    return body;
  }
  function buildDiagrams(body) {
    const owner = doc;
    const blocks = [];
    let h = body.querySelector('h1');
    for (const el of $$('h1,h2,h3,h4,h5,h6,pre', body)) {
      if (el.tagName !== 'PRE') {
        h = el;
        continue;
      }
      const code = el.querySelector('code.language-mermaid');
      if (!code) continue;
      const i = blocks.length;
      const id = h?.id.slice(2) || '';
      const title = h?.textContent || owner.title;
      const opts = {
        title,
        source: code.textContent,
        id,
        follow,
        expand: () => expand(i),
        destination: (key, url, label) => {
          if (url) return L.linkTo(data.docs, owner, url) || { missing: true };
          if (owner.kind !== 'topic' && owner.book.aliases.has(key))
            return owner.book.aliases.get(key);
          const match = owner.heads.find((x) => L.slug(x.title) === L.slug(label));
          return { doc: owner, id: match?.id || id };
        },
      };
      const fig = make('figure', 'chart');
      fig.setAttribute('aria-label', title + ' diagram');
      const num = make('div', 'chart-caption');
      num.innerHTML = icon('graph');
      num.append(
        make(
          'span',
          '',
          owner.kind === 'map'
            ? 'Book graph'
            : /graph/i.test(title)
            ? 'Chapter graph'
            : 'Decision tree ' + String(i + 1).padStart(2, '0'),
        ),
      );
      const chart = make('div', 'stage');
      fig.append(num, chart);
      el.replaceWith(fig);
      blocks.push({ opts, chart });
    }
    return blocks;
  }
  function render() {
    dispose();
    article.classList.toggle('diagram-page', mode === 'gallery');
    if (!doc) {
      document.title = 'BookDecisionTree';
      $('layout').classList.remove('has-toc');
      article.append(
        make('h1', '', 'Your library is empty'),
        make('p', '', 'Add a book folder containing Markdown files to the project.'),
      );
      return;
    }
    document.title = doc.title + ' · BookDecisionTree';
    $('read').setAttribute('aria-pressed', mode === 'read');
    $('gallery').setAttribute('aria-pressed', mode === 'gallery');
    const body = articleHTML();
    const blocks = buildDiagrams(body);
    diagrams = blocks.map((x) => x.opts);
    const intro = make(
      'div',
      'kicker',
      doc.kind === 'topic'
        ? 'Topic ' + doc.number
        : doc.kind === 'chapter'
        ? doc.chapter.label
        : doc.kind === 'map'
        ? 'Book graph'
        : doc.kind === 'index'
        ? 'Topic index'
        : 'Book overview',
    );
    if (diagrams.length)
      intro.append(
        make('span', 'count', diagrams.length + ' diagram' + (diagrams.length === 1 ? '' : 's')),
      );
    article.append(intro);
    if (mode === 'read') {
      if (!body.querySelector('h1')) article.append(make('h1', '', doc.title));
      article.append(body);
      headingNodes = $$('h2,h3', body);
      if (headingNodes.length > 1) {
        toc.append(make('div', 'caption', 'On this page'));
        for (const h of headingNodes)
          toc.append(
            navLink(h.textContent, doc, h.id.slice(2), h.tagName === 'H3' ? 'subheading' : ''),
          );
      }
      for (const b of blocks) jobs.push(G.mount(b.chart, b.opts));
      if (doc.chapter && doc.kind === 'topic') {
        const topics = doc.book.chapters.flatMap((c) => c.topics),
          i = topics.indexOf(doc);
        const nav = make('nav', 'siblings');
        if (i > 0) nav.append(navLink(topics[i - 1].title, topics[i - 1], '', 'previous', 'left'));
        if (i + 1 < topics.length)
          nav.append(navLink(topics[i + 1].title, topics[i + 1], '', 'next', 'right'));
        article.append(nav);
      }
    } else {
      article.append(make('h1', '', doc.title));
      const grid = make('div', 'diagram-grid');
      article.append(grid);
      if (!blocks.length) {
        article.append(make('p', '', 'This document contains no Mermaid diagrams.'));
        if (doc.book.first.count)
          article.append(navLink('Read ' + doc.book.first.title, doc.book.first));
      }
      blocks.forEach(({ opts }, i) => {
        const card = make('button', 'thumb');
        card.title = 'Expand ' + opts.title;
        const area = make('div', 'thumb-body'),
          caption = make('div', 'thumb-caption');
        caption.innerHTML = icon('expand');
        caption.prepend(make('span', '', opts.title));
        card.append(area, caption);
        grid.append(card);
        card.onclick = () => expand(i);
        jobs.push(G.mount(area, opts, false, true));
      });
    }
    $('layout').classList.toggle('has-toc', toc.childElementCount > 1);
    viewportLabels();
  }
  $('read').onclick = () => {
    if (mode === 'read') return;
    mode = 'read';
    render();
    main.scrollTop = lastTop;
  };
  $('gallery').onclick = () => {
    if (!doc || mode === 'gallery') return;
    lastTop = main.scrollTop;
    mode = 'gallery';
    render();
    main.scrollTop = 0;
  };
  function expand(i) {
    const opts = diagrams[i];
    if (!opts) return;
    stopFull();
    view = i;
    $('viewerTitle').textContent = opts.title;
    $('position').textContent = i + 1 + ' / ' + diagrams.length;
    $('prev').disabled = i === 0;
    $('next').disabled = i === diagrams.length - 1;
    if (!viewer.open) viewer.showModal();
    stopFull = G.mount($('canvas'), opts, true);
  }
  $('next').onclick = () => expand(view + 1);
  $('prev').onclick = () => expand(view - 1);
  $('goText').onclick = () => navigate(doc, diagrams[view].id);
  viewer.addEventListener('close', () => {
    stopFull();
    $('canvas').replaceChildren();
  });
  if (!document.fullscreenEnabled) $('native').hidden = true;
  $('native').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (error) {
      $('native').hidden = true;
      $('viewerTitle').title = error.message;
      const tip = make(
        'span',
        'fullscreen-help',
        /Mac/i.test(navigator.platform)
          ? 'Use ⌃ ⌘ F for browser fullscreen'
          : 'Use F11 for browser fullscreen',
      );
      $('viewerTitle').after(tip);
      setTimeout(() => tip.remove(), 3600);
    }
  };
  function closeViewer() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    viewer.close();
  }
  viewer.addEventListener('close', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  });
  $$('[data-close]').forEach(
    (b) =>
      (b.onclick = () =>
        b.closest('dialog') === viewer ? closeViewer() : b.closest('dialog').close()),
  );
  $('help').onclick = () => $('shortcuts').showModal();
  for (const d of $$('dialog:not(#viewer)'))
    d.addEventListener('click', (e) => {
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)
          d.close();
      }
    });
  let selected = 0;
  function marked(el, text, q) {
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (!q || i < 0) {
      el.textContent = text;
      return;
    }
    el.append(
      text.slice(0, i),
      make('mark', '', text.slice(i, i + q.length)),
      text.slice(i + q.length),
    );
  }
  function results() {
    const q = $('query').value.trim(),
      hits = $('hits');
    hits.replaceChildren();
    selected = 0;
    const list = q
      ? L.search(data.books, q)
      : data.books.flatMap((b) => b.docs.map((d) => ({ doc: d, title: d.title, id: '' })));
    hits.append(make('div', 'caption', q ? list.length + ' results' : 'Browse documents'));
    if (!list.length) hits.append(make('p', 'muted', 'No matches. Try another term.'));
    for (const r of list) {
      const a = navLink('', r.doc, r.id, 'hit');
      a.replaceChildren();
      const path = [
        r.doc.book.title,
        r.doc.chapter?.label,
        r.doc.kind === 'topic' ? 'Topic ' + r.doc.number : '',
      ].filter(Boolean);
      const title = make('strong');
      marked(title, r.title, q);
      a.append(make('small', '', path.join('  /  ')), title);
      if (r.snippet) {
        const snippet = make('span');
        marked(snippet, r.snippet, q);
        a.append(snippet);
      }
      hits.append(a);
    }
    hits.scrollTop = 0;
    hits.querySelector('.hit')?.classList.add('selected');
  }
  function openFind() {
    if (find.open) return;
    $('query').value = '';
    results();
    find.showModal();
    $('query').focus();
  }
  $('searchBtn').onclick = $('smallSearch').onclick = openFind;
  $('query').oninput = results;
  $('query').onkeydown = (e) => {
    const items = $$('.hit', $('hits'));
    if (!items.length) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      items[selected].click();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    items[selected].classList.remove('selected');
    selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[selected].classList.add('selected');
    items[selected].scrollIntoView({ block: 'nearest' });
  };
  if (!/Mac/i.test(navigator.platform)) $('key').textContent = 'Ctrl K';
  document.addEventListener('keydown', (e) => {
    if (viewer.open) {
      if (e.key === 'ArrowLeft') expand(view - 1);
      if (e.key === 'ArrowRight') expand(view + 1);
      return;
    }
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && mobile.matches)
      setSidebar(false);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openFind();
      return;
    }
    if (e.target.matches('input,textarea') || document.querySelector('dialog[open]')) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      toggleNav();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'd') $('theme').click();
  });
  function load(files, initial = false) {
    const saved = remember(),
      path = doc?.path,
      old = doc?.text;
    data = L.parse(files, md);
    if (initial) {
      for (const b of data.books) if (b !== routeFromLocation().doc?.book) folded.add(b.key);
    }
    const r = routeFromLocation();
    doc = data.docs.get(path) || r.doc;
    renderNav();
    crumbs();
    if (doc && !folded.has(doc.book.key))
      library.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'nearest' });
    if (!initial && viewer.open) closeViewer();
    if (!doc) {
      mode = 'read';
      render();
      return;
    }
    if (path !== doc.path || initial) mode = 'read';
    render();
    if (initial || path !== doc.path) {
      history.replaceState({}, '', L.route(doc, initial ? r.id : ''));
      jump(initial ? r.id : '', false);
    } else restore(saved);
    if (find.open) results();
    if (!initial) say(old === doc.text ? 'Library updated' : 'Reading view updated');
  }
  load(window.initialBooks || [], true);
  const live = !!window.liveVersion;
  function status(text, on) {
    $('status').classList.toggle('online', on);
    $('status').textContent = text;
  }
  status(live ? 'Live preview' : 'Offline preview', live);
  function reload(name) {
    return new Promise((yes, no) => {
      const s = make('script');
      s.src = name + '.js?t=' + Date.now();
      s.onload = () => {
        s.remove();
        yes();
      };
      s.onerror = () => {
        s.remove();
        no(new Error('file unavailable'));
      };
      document.head.append(s);
    });
  }
  if (live) {
    let checking = false;
    setInterval(async () => {
      if (checking) return;
      checking = true;
      try {
        await reload('version');
        if (window.latestVersion > window.liveVersion) {
          await reload('books');
          load(window.initialBooks);
        }
        status('Live preview', true);
      } catch {
        status('Live preview paused', false);
      } finally {
        checking = false;
      }
    }, 1050);
  }
})();
