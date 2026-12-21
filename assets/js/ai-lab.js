(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const setActive = (buttons, active) => buttons.forEach(b => b.setAttribute('aria-pressed', b === active));

  // Rows stay readable without JavaScript. Filtering never changes stored progress.
  function limitList(root, rows, count, title) {
    const more = $('.show-all', root);
    let expanded = false;
    let visible = rows;
    function render() {
      const shown = new Set(expanded ? visible : visible.slice(0, count));
      rows.forEach(row => { row.hidden = !shown.has(row); });
      $('.empty', root).hidden = visible.length !== 0;
      more.hidden = visible.length <= count;
      more.setAttribute('aria-expanded', expanded);
      more.textContent = expanded ? '收起' : '查看全部 ' + visible.length + ' ' + title;
    }
    more.addEventListener('click', () => {
      expanded = !expanded;
      render();
      if (!expanded) root.scrollIntoView({block:'start'});
    });
    render();
    return (matches, showAll = false) => {
      visible = matches;
      expanded = showAll;
      render();
    };
  }
  const ledger = $('.ledger');
  let clearLedger;
  if (ledger) {
    const rows = all('.task', ledger);
    const rank = { completed: 0, in_progress: 1, not_started: 2 };
    rows.sort((a, b) => rank[a.dataset.state] - rank[b.dataset.state]
      || ($('time', b)?.textContent || '').localeCompare($('time', a)?.textContent || ''));
    $('.task-list', ledger).append(...rows);
    const filter = limitList(ledger, rows, 5, '项');
    const buttons = all('[data-type]', ledger);
    const status = $('select', ledger);
    const update = (expand = false) => {
      const type = $('.filters [aria-pressed="true"]', ledger).dataset.type;
      filter(rows.filter(r => (type === 'all' || type === r.dataset.kind)
        && (status.value === 'all' || status.value === r.dataset.state)), expand);
    };
    clearLedger = expand => { setActive(buttons, buttons[0]); status.value = 'all'; update(expand); };
    $('.filters', ledger).hidden = $('.status-filter', ledger).hidden = false;
    status.addEventListener('change', () => update());
    buttons.forEach(button => button.addEventListener('click', () => { setActive(buttons, button); update(); }));
    $('.empty button', ledger).addEventListener('click', () => clearLedger(false));
  }
  const log = $('.journal');
  if (log) {
    const rows = all('[data-log-date]', log);
    rows.sort((a, b) => Date.parse(b.dataset.logDate) - Date.parse(a.dataset.logDate));
    $('.timeline', log).append(...rows);
    const filter = limitList(log, rows, 4, '条记录');
    const period = $('select', log);
    period.hidden = false;
    period.addEventListener('change', () => {
      const cutoff = Date.now() - Number(period.value) * 86400000;
      filter(rows.filter(row => period.value === '0' || Date.parse(row.dataset.logDate) >= cutoff));
    });
  }

  // Resolve old unit links and open every enclosing chapter for a bookmarked task.
  function reveal() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    let target = document.getElementById(id);
    if (!target) return;
    if (target.matches('.path-menu a')) target = document.getElementById(target.hash.slice(1));
    if (!target) return;
    if (target.hidden && ledger?.contains(target)) clearLedger(true);
    for (let el = target; el; el = el.parentElement) {
      if (el.tagName === 'DETAILS') el.open = true;
    }
    requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
  }
  window.addEventListener('hashchange', reveal);
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash && link.href === location.href) reveal();
  });
  reveal();

  const dialog = $('.search-dialog');
  const trigger = $('.search-open');
  const input = $('input', dialog);
  const links = all('.search-list a', dialog);
  function search() {
    const query = input.value.trim().toLowerCase();
    let hits = 0;
    links.forEach(link => {
      link.hidden = !(link.textContent + ' ' + (link.dataset.terms || '')).toLowerCase().includes(query);
      if (!link.hidden) hits++;
    });
    $('output', dialog).textContent = query ? (hits ? hits + ' 项匹配' : '没有匹配的章节、笔记或实验') : '快速跳转';
    $('.search-list', dialog).scrollTop = 0;
  }
  trigger.hidden = false;
  trigger.addEventListener('click', () => { dialog.showModal(); input.select(); search(); });
  dialog.addEventListener('click', e => {
    if (e.target.closest('button,a') || e.target === dialog) dialog.close();
  });
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) $('.search-list a:not([hidden])', dialog)?.click();
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !dialog.open && !e.altKey && !e.ctrlKey && !e.metaKey
        && !e.target.matches('input,select,textarea,[contenteditable]')) {
      e.preventDefault();
      trigger.click();
    }
  });

  const weights = $('.weights');
  if (weights) {
    const tokens = all('.tokens button', weights);
    const values = tokens.map(t => Number(t.value));
    const sum = values.reduce((a, b) => a + b, 0);
    tokens.forEach(token => token.addEventListener('click', () => {
      setActive(tokens, token);
      $('output', weights).textContent = '“' + $('span', token).textContent + '”的权重为 '
        + token.value + ' ÷ (' + values.join(' + ') + ') = ' + Number(token.value) * 100 / sum + '%';
    }));
  }
  // Use the date of writing, even when the site was built weeks earlier.
  var today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai'}).format(new Date());
  document.querySelectorAll('a.review-link,a.study-new,a.ai-write-note[href*="/new/"]').forEach(function(link) {
    var draft = new URL(link.href);
    var filename = draft.searchParams.get('filename');
    var note = draft.searchParams.get('value');
    if (!filename || !note) return;
    draft.searchParams.set('filename', today + filename.slice(10));
    draft.searchParams.set('value', note.replace(/^date: .{10} .+$/m, 'date: ' + today + ' 00:00:00 +0800')
      .replace(/^# completed_at: .+$/m, '# completed_at: "' + today + '"'));
    link.href = draft.toString();
  });
  document.querySelectorAll('.study-picker').forEach(function (box) {
    var link = box.querySelector('.review-link');
    var url = new URL(link.href), original = url.searchParams.get('value');
    function fill() {
      var ids = Array.from(box.querySelectorAll('input:checked'), function (item) { return item.value; });
      var value = original.replace('mastery_level: 0', 'mastery_level: ' + box.querySelector('select').value)
                          .replace('official_done: []', 'official_done: ' + JSON.stringify(ids));
      url.searchParams.set('value', value);
      link.href = url.toString();
    }
    box.addEventListener('change', fill);
    fill();
  });
})();
