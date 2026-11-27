(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const { profile, logs, projects } = window.SITE;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 主题 ---------- */
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('jz-theme');
  if (savedTheme) root.dataset.theme = savedTheme;
  $('#themeToggle').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('jz-theme', root.dataset.theme);
  });

  /* ---------- 个人信息 ---------- */
  $('#heroSub').textContent = profile.tagline + '。这里是我的个人介绍、学习记录与项目展示。';
  $('#aboutIntro').textContent = profile.intro;
  $('#aboutFacts').innerHTML = profile.facts
    .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
    .join('');
  $('#skillGrid').innerHTML = profile.skills
    .map(
      (g, i) => `
      <div class="skill-card card tone-${esc(g.tone)} reveal" style="transition-delay:${i * 70}ms">
        <h3>${esc(g.group)}</h3>
        <ul>${g.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
      </div>`
    )
    .join('');
  $('#heroStats').innerHTML = `
    <div><dt>Agent 工程项目</dt><dd>${projects.length - 1}</dd></div>
    <div><dt>学习记录</dt><dd>${logs.length}</dd></div>
    <div><dt>技术栈条目</dt><dd>${profile.skills.reduce((n, g) => n + g.items.length, 0)}</dd></div>`;
  const ghUrl = `https://github.com/${encodeURIComponent(profile.githubUsername)}`;
  $('#githubLink').href = ghUrl;

  /* ---------- 终端打字 ---------- */
  const termLines = [
    { html: '<span class="t-cmd">$ whoami</span>' },
    { html: '<span class="t-key">role</span>    : <span class="t-val">前端 → Agent 全栈（27 届）</span>' },
    { html: '<span class="t-key">stack</span>   : <span class="t-val">Vue3 / TS / Node / FastAPI / MCP</span>' },
    { html: '<span class="t-key">motto</span>   : <span class="t-val">效果声明必须有证据</span>' },
    { html: '<span class="t-comment"># 正在把两个真实项目当作后端教材…</span>' },
  ];
  const termEl = $('#terminalCode');
  if (reducedMotion) {
    termEl.innerHTML = termLines.map((l) => l.html).join('\n');
  } else {
    let li = 0;
    const typeLine = () => {
      if (li >= termLines.length) return;
      const line = termLines[li];
      const plain = line.html.replace(/<[^>]+>/g, '');
      let ci = 0;
      const tick = () => {
        ci++;
        const done = termLines.slice(0, li).map((l) => l.html).join('\n');
        termEl.innerHTML = done + (li ? '\n' : '') + esc(plain.slice(0, ci));
        if (ci < plain.length) {
          setTimeout(tick, 18);
        } else {
          termEl.innerHTML = done + (li ? '\n' : '') + line.html;
          li++;
          setTimeout(typeLine, 260);
        }
      };
      tick();
    };
    setTimeout(typeLine, 600);
  }

  /* ---------- 学习记录：筛选 + 搜索 + 展开 ---------- */
  const CATS = [
    { id: 'all', label: '全部' },
    { id: 'agent', label: 'Agent' },
    { id: 'rag', label: 'RAG 检索' },
    { id: 'backend', label: '后端' },
    { id: 'engineering', label: '工程化' },
    { id: 'frontend', label: '前端' },
  ];
  const catLabel = Object.fromEntries(CATS.map((c) => [c.id, c.label]));
  let activeCat = 'all';
  let query = '';

  $('#logFilter').innerHTML = CATS.map(
    (c) => `<button type="button" role="tab" data-cat="${c.id}" class="${c.id === 'all' ? 'is-on' : ''}" aria-selected="${c.id === 'all'}">${esc(c.label)}</button>`
  ).join('');

  const timeline = $('#timeline');
  const renderLogs = () => {
    const q = query.trim().toLowerCase();
    const matched = logs.filter((l) => {
      const inCat = activeCat === 'all' || l.cat === activeCat;
      const hay = (l.title + l.summary + l.tags.join(' ') + l.detail.join(' ')).toLowerCase();
      return inCat && (!q || hay.includes(q));
    });
    timeline.innerHTML = matched
      .map(
        (l) => `
        <li class="log-item is-in" data-cat="${esc(l.cat)}">
          <article class="log-card" role="button" tabindex="0" aria-expanded="false">
            <span class="log-card__meta">
              <span class="log-card__date">${esc(l.date)}</span>
              <span class="log-card__cat">${esc(catLabel[l.cat] || l.cat)}</span>
              <span class="log-card__chev" aria-hidden="true">▼</span>
            </span>
            <h3 class="log-card__title">${esc(l.title)}</h3>
            <p class="log-card__summary">${esc(l.summary)}</p>
            <span class="log-card__detail">
              <span class="log-card__detail-inner">
                <ul>${l.detail.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
                <span class="log-card__tags">${l.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}</span>
              </span>
            </span>
          </article>
        </li>`
      )
      .join('');
    $('#logCount').textContent = `// ${matched.length} / ${logs.length} 条记录`;
    $('#logEmpty').hidden = matched.length > 0;
    timeline.hidden = matched.length === 0;
  };
  renderLogs();

  $('#logFilter').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    $$('#logFilter button').forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderLogs();
  });
  $('#logSearch').addEventListener('input', (e) => {
    query = e.target.value;
    renderLogs();
  });
  $('#logReset').addEventListener('click', () => {
    activeCat = 'all';
    query = '';
    $('#logSearch').value = '';
    $$('#logFilter button').forEach((b) => {
      const on = b.dataset.cat === 'all';
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderLogs();
  });
  const toggleLogCard = (card) => {
    const item = card.closest('.log-item');
    const open = item.classList.toggle('is-open');
    card.setAttribute('aria-expanded', String(open));
  };
  timeline.addEventListener('click', (e) => {
    const card = e.target.closest('.log-card');
    if (card) toggleLogCard(card);
  });
  timeline.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.log-card');
    if (!card) return;
    e.preventDefault();
    toggleLogCard(card);
  });

  /* ---------- 项目卡片 + 抽屉 ---------- */
  $('#projectGrid').innerHTML = projects
    .map(
      (p, i) => `
      <article class="project-card card tone-${esc(p.tone)} reveal" data-id="${esc(p.id)}" tabindex="0" role="button"
        aria-label="查看 ${esc(p.name)} 详情" style="transition-delay:${i * 90}ms">
        <div class="project-card__top">
          <span class="project-card__status">${esc(p.status)}</span>
          <span class="project-card__period">${esc(p.period)}</span>
        </div>
        <h3 class="project-card__name"><em>▸</em> ${esc(p.name)}</h3>
        <p class="project-card__subtitle">${esc(p.subtitle)}</p>
        <p class="project-card__overview">${esc(p.overview)}</p>
        <div class="project-card__stack">${p.stack.slice(0, 6).map((s) => `<span>${esc(s)}</span>`).join('')}</div>
        <span class="project-card__more">架构与取舍</span>
      </article>`
    )
    .join('');

  const drawer = $('#drawer');
  const scrim = $('#drawerScrim');
  let lastFocus = null;

  const openDrawer = (p) => {
    lastFocus = document.activeElement;
    drawer.className = `drawer tone-${p.tone}`;
    $('#drawerKicker').textContent = `${p.status} · ${p.period} · ${p.role}`;
    $('#drawerTitle').textContent = p.name;
    $('#drawerBody').innerHTML = `
      <div class="drawer__meta"><span>${esc(p.subtitle)}</span></div>
      <p class="drawer__overview">${esc(p.overview)}</p>
      <h4 class="drawer__section-title">核心设计</h4>
      ${p.highlights.map((h) => `<div class="drawer__highlight"><h4>${esc(h.title)}</h4><p>${esc(h.text)}</p></div>`).join('')}
      <h4 class="drawer__section-title">技术栈</h4>
      <div class="drawer__stack">${p.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
      <h4 class="drawer__section-title">我的收获</h4>
      <p class="drawer__learning">${esc(p.learnings)}</p>`;
    drawer.hidden = false;
    scrim.hidden = false;
    requestAnimationFrame(() => {
      drawer.classList.add('is-open');
      scrim.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
    $('#drawerClose').focus();
  };
  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    scrim.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      drawer.hidden = true;
      scrim.hidden = true;
    }, reducedMotion ? 0 : 420);
    if (lastFocus) lastFocus.focus();
  };

  $('#projectGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.project-card');
    if (!card) return;
    openDrawer(projects.find((p) => p.id === card.dataset.id));
  });
  $('#projectGrid').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.project-card');
    if (!card) return;
    e.preventDefault();
    openDrawer(projects.find((p) => p.id === card.dataset.id));
  });
  $('#drawerClose').addEventListener('click', closeDrawer);
  scrim.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) closeDrawer();
  });

  /* 卡片视差倾斜（桌面指针） */
  if (!reducedMotion && matchMedia('(pointer: fine)').matches) {
    $$('.project-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 滚动：进度条 / 导航态 / scrollspy ---------- */
  const nav = $('#nav');
  const spyLinks = $$('#navLinks a[data-spy]');
  const sections = spyLinks.map((a) => $('#' + a.dataset.spy));
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      $('#progressBar').style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
      nav.classList.toggle('is-scrolled', y > 8);
      let current = -1;
      sections.forEach((sec, i) => {
        if (sec.getBoundingClientRect().top <= innerHeight * 0.4) current = i;
      });
      if (y + innerHeight >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
      spyLinks.forEach((a, i) => a.classList.toggle('is-active', i === current));
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 入场序列 ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  $$('.reveal').forEach((el) => io.observe(el));
  // Hero 元素按序入场
  $$('.hero .reveal').forEach((el, i) => {
    el.style.transitionDelay = `${120 + i * 110}ms`;
  });

  /* ---------- 移动端菜单 ---------- */
  const burger = $('#burger');
  const navLinks = $('#navLinks');
  const setMenu = (open) => {
    navLinks.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  };
  burger.addEventListener('click', () => setMenu(!navLinks.classList.contains('is-open')));
  navLinks.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });

  /* ---------- Toast / 复制 / 回顶 ---------- */
  let toastTimer = null;
  const toast = (msg) => {
    const el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-show');
      setTimeout(() => (el.hidden = true), 320);
    }, 2200);
  };
  $('#copyLink').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    try {
      await navigator.clipboard.writeText(url);
      toast('链接已复制到剪贴板');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast('链接已复制到剪贴板');
    }
  });
  $('#backTop').addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
})();