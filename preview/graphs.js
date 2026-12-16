window.Diagrams = (() => {
  let serial = 0,
    dark = false;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls) => {
    const x = document.createElement(tag);
    x.className = cls;
    return x;
  };
  function bindTheme() {
    dark = document.documentElement.dataset.theme === 'dark';
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      maxTextSize: 2500000,
      maxEdges: 25000,
      secure: [
        'secure',
        'securityLevel',
        'startOnLoad',
        'maxTextSize',
        'maxEdges',
        'suppressErrorRendering',
        'htmlLabels',
      ],
      theme: 'base',
      htmlLabels: false,
      flowchart: {
        htmlLabels: false,
        curve: 'basis',
        useMaxWidth: false,
        padding: 13,
        rankSpacing: 47,
        nodeSpacing: 38,
      },
      themeVariables: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif',
        fontSize: '15px',
        primaryColor: dark ? '#254939' : '#e0f3ea',
        primaryTextColor: dark ? '#ecf8f1' : '#193e33',
        primaryBorderColor: '#519682',
        lineColor: dark ? '#b8cac3' : '#58716a',
        textColor: dark ? '#f7fbf9' : '#273f39',
        edgeLabelBackground: dark ? '#24312f' : '#f7f9f8',
        clusterBkg: dark ? '#263836' : '#eff6f2',
        clusterBorder: dark ? '#668b7e' : '#afc7bb',
        secondaryColor: '#dbeafe',
        tertiaryColor: dark ? '#38443e' : '#eef6f0',
        darkMode: dark,
      },
    });
  }
  // Parse only link directives. Never execute a callback from a book.
  function sourceOf(raw) {
    const links = new Map();
    const text = raw.replace(/^[ \t]*click\s+([a-zA-Z0-9_-]+)\s+([^\r\n]*)/gm, (_, node, rest) => {
      const url = rest.match(/^(?:href\s+)?(?:"([^"]+)"|'([^']+)')/i);
      if (url) links.set(node, url[1] || url[2]);
      return '';
    });
    return { text, links };
  }
  function control(name, label, fn) {
    const b = el('button', 'icon');
    b.title = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = window.icon(name);
    b.onclick = fn;
    return b;
  }
  function stage(root, svg, opts, full) {
    const box = svg.viewBox.baseVal;
    const w = box.width || 600,
      h = box.height || 360;
    const panel = el('div', 'viewport');
    panel.setAttribute('tabindex', '0');
    panel.setAttribute('role', 'group');
    panel.setAttribute(
      'aria-label',
      'Diagram. Drag to pan, use plus or minus to zoom, zero to fit.',
    );
    const tools = el('div', 'chart-tools'),
      pct = el('button', 'percent');
    pct.title = 'Fit diagram';
    pct.setAttribute('aria-label', 'Fit diagram');
    let scale = 1,
      base = 1,
      x = 0,
      y = 0,
      sw = 0,
      sh = 0,
      moved = false;
    svg.removeAttribute('style');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    const paint = () => {
      svg.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      pct.textContent = Math.round((100 * scale) / base) + '%';
    };
    const fit = () => {
      sw = panel.clientWidth;
      sh = panel.clientHeight;
      if (!sw || !sh) return;
      base = Math.min((sw - 24) / w, (sh - 18) / h, full ? 2.2 : 1.17);
      base = Math.max(0.0001, base);
      scale = base;
      x = (sw - w * scale) / 2;
      y = (sh - h * scale) / 2;
      paint();
    };
    function zoom(factor, px = sw / 2, py = sh / 2) {
      const z = Math.min(Math.max(6, base * 8), Math.max(base / 4, scale * factor));
      x = px - ((px - x) * z) / scale;
      y = py - ((py - y) * z) / scale;
      scale = z;
      paint();
    }
    const points = new Map();
    let dragged = false;
    const span = () => {
      const [a, b] = points.values();
      return Math.hypot(a.x - b.x, a.y - b.y) || 1;
    };
    panel.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (!points.size) {
        moved = false;
        dragged = false;
      }
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (points.size > 1) moved = true;
    });
    panel.addEventListener('pointermove', (e) => {
      const p = points.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      moved = dragged = true;
      panel.setPointerCapture(e.pointerId);
      const dist = points.size === 2 ? span() : 0;
      p.x = e.clientX;
      p.y = e.clientY;
      if (dist) {
        const r = panel.getBoundingClientRect();
        zoom(span() / dist, p.x - r.left, p.y - r.top);
      } else {
        x += dx;
        y += dy;
        paint();
      }
      panel.classList.add('dragging');
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
      panel.addEventListener(name, (e) => {
        if (name === 'pointerleave' && panel.hasPointerCapture(e.pointerId)) return;
        points.delete(e.pointerId);
        if (!points.size) panel.classList.remove('dragging');
      });
    }
    panel.addEventListener(
      'click',
      (e) => {
        if (dragged && e.detail) {
          e.stopPropagation();
          e.preventDefault();
          dragged = false;
        }
      },
      true,
    );
    panel.addEventListener(
      'wheel',
      (e) => {
        if (!full && !e.ctrlKey && !e.metaKey && !panel.contains(document.activeElement)) return;
        e.preventDefault();
        const r = panel.getBoundingClientRect();
        zoom(
          Math.exp(-Math.min(100, Math.max(-100, e.deltaY)) * 0.006),
          e.clientX - r.left,
          e.clientY - r.top,
        );
      },
      { passive: false },
    );
    panel.onkeydown = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      switch (e.key) {
        case '+':
        case '=':
          zoom(1.3);
          break;
        case '-':
          zoom(1 / 1.3);
          break;
        case '0':
          fit();
          break;
        case 'f':
        case 'F':
          if (!full) opts.expand();
          break;
        case 'ArrowLeft':
          x += 42;
          break;
        case 'ArrowRight':
          x -= 42;
          break;
        case 'ArrowUp':
          y += 42;
          break;
        case 'ArrowDown':
          y -= 42;
          break;
        default:
          return;
      }
      e.preventDefault();
      e.stopPropagation();
      paint();
    };
    pct.onclick = fit;
    tools.append(
      control('minus', 'Zoom out', () => zoom(0.8)),
      pct,
      control('plus', 'Zoom in', () => zoom(1.25)),
    );
    if (full) tools.append(control('fit', 'Reset zoom and position', fit));
    if (!full) tools.append(control('expand', 'Expand diagram', opts.expand));
    panel.append(svg);
    root.replaceChildren(panel, tools);
    if (!full) {
      root.style.setProperty('--optimal', Math.min(594, Math.max(300, h * 1.13 + 42)) + 'px');
    }
    fit();
    const ro = new ResizeObserver(() => {
      if (panel.clientWidth !== sw || panel.clientHeight !== sh) fit();
    });
    ro.observe(panel);
    return () => ro.disconnect();
  }
  function mount(root, opts, full = false, thumb = false) {
    let cancelled = false,
      dispose = () => {};
    const render = async () => {
      if (cancelled || !root.isConnected) return;
      const { text, links } = sourceOf(opts.source);
      try {
        if (!window.mermaid) throw new Error('The offline Mermaid bundle is missing.');
        const id = 'chart' + ++serial;
        const output = await mermaid.render(id, text);
        if (cancelled || !root.isConnected) return;
        const t = document.createElement('template');
        t.innerHTML = output.svg;
        const svg = t.content.querySelector('svg');
        if (!svg) throw new Error('Mermaid did not return an SVG.');
        svg.setAttribute('aria-label', opts.title);
        if (thumb) svg.setAttribute('aria-hidden', 'true');
        svg.querySelectorAll('a').forEach((a) => a.replaceWith(...a.childNodes));
        svg.querySelectorAll('script,iframe,object,embed').forEach((e) => e.remove());
        if (thumb) {
          svg.style.cssText = 'width:100%;height:100%;max-width:none';
          root.replaceChildren(svg);
          return;
        }
        svg.querySelectorAll('g.node').forEach((n) => {
          const key =
            n.getAttribute('data-id') || n.id.replace(/^.*?flowchart-/, '').replace(/-\d+$/, '');
          const lines = [...n.querySelectorAll('.nodeLabel > tspan, .label text > tspan')];
          const label =
            (lines.length
              ? lines.map((line) => line.textContent.trim()).join(' ')
              : n.querySelector('.nodeLabel,.label')?.textContent.trim()) || key;
          const dest = opts.destination(key, links.get(key), label);
          if (!dest) return;
          n.setAttribute('tabindex', 0);
          n.setAttribute('role', 'link');
          n.setAttribute('aria-label', 'Read about ' + label);
          n.classList.add('linked');
          const go = (e) => {
            e.preventDefault();
            e.stopPropagation();
            opts.follow(dest);
          };
          n.addEventListener('click', go);
          n.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') go(e);
          });
        });
        dispose = stage(root, svg, opts, full);
      } catch (error) {
        if (cancelled || !root.isConnected) return;
        const msg = el('div', 'chart-error');
        msg.textContent = 'Diagram unavailable. ' + String(error.message || error).slice(0, 220);
        const details = el('details', '');
        const pre = el('pre', '');
        pre.textContent = opts.source;
        const sum = el('summary', '');
        sum.textContent = 'View Mermaid source';
        details.append(sum, pre);
        msg.append(details);
        root.replaceChildren(msg);
      }
    };
    root.innerHTML = '<div class="loading">Drawing diagram…</div>';
    const io = new IntersectionObserver(
      (items) => {
        if (items.some((e) => e.isIntersecting)) {
          io.disconnect();
          render();
        }
      },
      { rootMargin: '660px 0px' },
    );
    if (full) render();
    else io.observe(root);
    return () => {
      cancelled = true;
      io.disconnect();
      dispose();
    };
  }
  return { mount, bindTheme };
})();
