(() => {
  'use strict';

  const lab = document.querySelector('[data-sqli-lab]');
  const postsElement = document.getElementById('sqli-posts');
  if (!lab || !postsElement) return;

  const phases = [
    {
      id: 'get',
      number: '01',
      title: '基础 GET 注入',
      start: 1,
      end: 10,
      color: 'cyan',
      focus: '闭合方式 · 回显 · 联合查询',
      description: '从最直观的 GET 参数开始，练习判断注入点、闭合字符、错误回显以及布尔和时间差异。'
    },
    {
      id: 'post-request',
      number: '02',
      title: 'POST 与请求载体',
      start: 11,
      end: 22,
      color: 'blue',
      focus: 'POST · Header · Cookie',
      description: '把判断方法迁移到表单、请求头和 Cookie，理解注入点不只存在于 URL 参数。'
    },
    {
      id: 'bypass',
      number: '03',
      title: '过滤与编码绕过',
      start: 23,
      end: 37,
      color: 'violet',
      focus: '过滤规则 · 编码 · 宽字节',
      description: '观察关键字、空格、注释和转义过滤，练习根据限制改变语句结构与编码方式。'
    },
    {
      id: 'stacked',
      number: '04',
      title: '堆叠与特殊场景',
      start: 38,
      end: 53,
      color: 'orange',
      focus: '堆叠查询 · 排序参数 · 无回显',
      description: '进入堆叠查询和特殊参数位置，综合使用报错、布尔、时间等方式验证执行结果。'
    },
    {
      id: 'challenge',
      number: '05',
      title: '综合挑战',
      start: 54,
      end: 65,
      color: 'green',
      focus: '独立判断 · 技术选择 · 完整复盘',
      description: '减少提示，独立完成从识别注入类型到获取目标信息的全过程，并形成自己的检查顺序。'
    }
  ];

  let posts = [];
  try {
    posts = JSON.parse(postsElement.textContent);
  } catch (error) {
    console.error('sqli-labs Writeup data could not be read.', error);
  }

  function lessNumber(value) {
    if (typeof value === 'number' && value >= 1 && value <= 65) return value;
    const match = String(value || '').match(/(?:less\s*[-_#：:]?\s*)?(\d{1,2})/i);
    const number = match ? Number(match[1]) : 0;
    return number >= 1 && number <= 65 ? number : null;
  }

  const postMap = new Map();
  [...posts]
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .forEach((post) => {
      const number = lessNumber(post.less) || lessNumber(post.title);
      if (!number) return;
      if (!postMap.has(number)) postMap.set(number, []);
      postMap.get(number).push(post);
    });

  const completed = new Set();
  postMap.forEach((items, number) => {
    if (items.some((post) => post.completed !== false && post.completed !== 'false')) completed.add(number);
  });

  const total = 65;
  const percent = Math.round((completed.size / total) * 100);
  const phaseList = lab.querySelector('[data-phase-list]');
  const empty = lab.querySelector('[data-empty]');
  const search = lab.querySelector('[data-search]');
  const filters = [...lab.querySelectorAll('[data-filter]')];
  const live = lab.querySelector('[data-live]');
  let activeFilter = 'all';
  let selected = 1;

  const setText = (selector, value) => {
    const element = lab.querySelector(selector);
    if (element) element.textContent = value;
  };

  setText('[data-progress-count]', completed.size + ' / ' + total);
  setText('[data-progress-percent]', percent + '%');
  const progressBar = lab.querySelector('[data-progress-bar]');
  if (progressBar) progressBar.style.width = percent + '%';

  function phaseFor(number) {
    return phases.find((phase) => number >= phase.start && number <= phase.end);
  }

  function matches(number) {
    if (activeFilter === 'done' && !completed.has(number)) return false;
    if (activeFilter === 'open' && completed.has(number)) return false;
    const query = search.value.trim().toLowerCase().replace(/\s+/g, '');
    if (!query) return true;
    const label = ('less-' + number).toLowerCase();
    return label.includes(query.replace(/_/g, '-')) || String(number) === query;
  }

  function select(number, updateHash = true) {
    if (!number || number < 1 || number > 65) return;
    selected = number;
    if (updateHash) history.replaceState(null, '', '#less-' + number);
    updateCurrent();
    lab.querySelectorAll('[data-less]').forEach((button) => {
      const current = Number(button.dataset.less) === selected;
      button.classList.toggle('is-current', current);
      button.setAttribute('aria-pressed', String(current));
    });
  }

  function updateCurrent() {
    const phase = phaseFor(selected);
    const article = (postMap.get(selected) || [])[0];
    setText('[data-current-less]', 'Less-' + selected);
    setText('[data-current-phase]', phase.title);
    setText('[data-current-description]', phase.description);
    setText('[data-current-range]', 'Less-' + phase.start + ' ～ Less-' + phase.end);
    setText('[data-current-focus]', phase.focus);
    setText('[data-current-status]', completed.has(selected) ? '已完成' : '待学习');

    const link = lab.querySelector('[data-current-link]');
    if (article) {
      link.href = article.url;
      link.textContent = '查看 Writeup';
      link.classList.remove('is-disabled');
    } else {
      link.href = '#';
      link.textContent = '尚未发布 Writeup';
      link.classList.add('is-disabled');
    }
    live.textContent = '当前关卡：Less-' + selected + '，' + phase.title;
  }

  function render() {
    phaseList.replaceChildren();
    let visibleTotal = 0;

    phases.forEach((phase) => {
      const numbers = [];
      for (let number = phase.start; number <= phase.end; number += 1) {
        if (matches(number)) numbers.push(number);
      }
      if (!numbers.length) return;
      visibleTotal += numbers.length;

      let phaseDone = 0;
      for (let number = phase.start; number <= phase.end; number += 1) {
        if (completed.has(number)) phaseDone += 1;
      }

      const section = document.createElement('section');
      section.className = 'sqli-phase sqli-phase--' + phase.color;
      section.innerHTML = `
        <header class="sqli-phase-header">
          <div class="sqli-phase-index">${phase.number}</div>
          <div>
            <span>Less-${phase.start} ～ Less-${phase.end}</span>
            <h2>${phase.title}</h2>
            <p>${phase.description}</p>
          </div>
          <strong>${phaseDone} / ${phase.end - phase.start + 1}</strong>
        </header>
        <div class="sqli-less-grid"></div>`;

      const grid = section.querySelector('.sqli-less-grid');
      numbers.forEach((number) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.less = String(number);
        button.className = 'sqli-less' + (completed.has(number) ? ' is-done' : '') + (number === selected ? ' is-current' : '');
        button.setAttribute('aria-pressed', String(number === selected));
        button.innerHTML = '<span>LESS</span><strong>' + String(number).padStart(2, '0') + '</strong>' +
          (completed.has(number) ? '<i aria-label="已完成">✓</i>' : '<i aria-hidden="true">·</i>');
        button.addEventListener('click', () => select(number));
        grid.appendChild(button);
      });
      phaseList.appendChild(section);
    });

    empty.hidden = visibleTotal !== 0;
  }

  search.addEventListener('input', render);
  filters.forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      filters.forEach((item) => item.classList.toggle('is-active', item === button));
      render();
    });
  });

  const hashNumber = lessNumber(location.hash);
  if (hashNumber) selected = hashNumber;
  window.addEventListener('hashchange', () => {
    const number = lessNumber(location.hash);
    if (number) select(number, false);
  });

  render();
  updateCurrent();
})();

