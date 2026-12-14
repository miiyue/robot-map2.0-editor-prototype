(() => {
  const groups = [
    ['normal', '入口', [
      ['devices', '首页 · 设备列表', '进入设备详情', '点击设备卡片，查看设备状态与任务入口。'],
      ['device-detail', '设备详情 · 任务', '选择任务入口', '从设备详情进入「拍哪扫哪」「清洁任务」或「定时任务」。'],
      ['pin-task', '新建拍哪扫哪任务', '选择清洁位置', '在地图上选点后，设置任务参数。'],
    ]],
    ['normal', '清洁任务', [
      ['clean-list', '清洁任务列表', '管理清洁任务', '点击加号新建任务，点击云朵查看并下载云端任务。卡片上的「编辑」可载入已有参数。'],
      ['clean-create', '新建清洁任务', '配置并保存', '填写任务名称，选择清洁区域和清洁模式，再点击「保存任务」。'],
      ['clean-edit', '编辑清洁任务', '修改已有任务', '打开时载入已保存的任务参数。保存后返回列表，放弃修改前需确认。'],
      ['clean-area', '设置清洁区域', '选择地图和区域', '第 1 步选中地图并点击「下一步」，第 2 步选择清洁区域。在全部区域列表中原地勾选。点击底部已选摘要，在弹窗中查看并调整清洁顺序。'],
    ]],
    ['normal', '定时任务', [
      ['schedule-list', '定时任务列表', '管理定时任务', '可从列表新建定时任务，或打开已有任务进行编辑。'],
      ['schedule-create', '新建定时任务', '配置定时规则', '设置执行时间、重复规则和关联的清洁任务，再保存定时任务。'],
      ['schedule-create-no-clean-task', '新建定时任务（无清洁任务）', '快速新建清洁任务', '在新建定时任务页点击「选择清洁任务」。设置清洁区域和模式后，点击「保存任务」返回定时任务。'],
      ['schedule-edit', '编辑定时任务', '调整任务安排', '打开时载入已有的执行时间、重复规则和关联任务。保存后更新原任务并返回列表。'],
      ['schedule-bind', '选择清洁任务', '选择清洁任务', '从清洁任务中选择要定时执行的任务。'],
    ]],
    ['exception', '清洁任务', [
      ['clean-missing-area', '未选择地图与清洁区域', [
        ['触发条件', '新建或编辑清洁任务时，尚未选定地图与清洁区域，点击「保存任务」。'],
        ['操作结果', '留在当前表单，居中提示「请先选择地图与清洁区域」。已填写的内容保留。'],
        ['重新校验', '选择地图与清洁区域并确认后，返回表单，再次点击「保存任务」。'],
      ]],
      ['clean-discard', '放弃修改', [
        ['触发条件', '清洁任务表单有未保存的修改时，点击左上角返回。'],
        ['操作结果', '居中显示「放弃修改？」。点「取消」或关闭弹窗，回到当前表单并保留修改。点「放弃」，丢弃本次修改并返回进入表单前的页面。'],
        ['重新校验', '只要修改仍未保存，再次点击返回时会重新检查并弹出确认。'],
      ]],
    ]],
    ['exception', '定时任务', [
      ['schedule-map-disconnected', '地图无法连通', [
        ['触发条件', '选择清洁任务时，点选的任务与已选任务之间没有共用的电梯或切换点。'],
        ['操作结果', '居中显示「地图无法连通」。点「我知道了」关闭弹窗，留在选择页，已选任务和执行顺序保留。'],
        ['重新校验', '选择可连通的任务，或在机器人端编辑相关地图后重试。每次点选都会检查是否可加入。'],
      ]],
      ['schedule-min-duration', '清洁持续时长不足', [
        ['触发条件', '开启「清洁持续时长」后，在时长弹窗中选择少于 10 分钟的时长并点击「确定」。'],
        ['操作结果', '弹窗保持打开，居中提示「最小持续时间为 10 分钟」。原来确认过的时长保留。'],
        ['重新校验', '滚动选择至少 10 分钟，再点「确定」，弹窗关闭，表单更新为新时长。'],
      ]],
      ['schedule-missing-task', '未选择清洁任务', [
        ['触发条件', '定时任务没有已选的清洁任务时，点击「保存定时任务」。'],
        ['操作结果', '留在定时任务表单，居中提示「请先选择清洁任务」，入口的蓝色描边闪一次。'],
        ['重新校验', '点「选择清洁任务」，完成选择并确认后返回表单，再点击「保存定时任务」。'],
      ]],
    ]],
  ];
  const pages = groups.flatMap(([flow, group, items]) => items.map(
    ([id, title, noteTitle, note]) => ({
      id, title, flow, group, notes: flow === 'exception' ? noteTitle : [[noteTitle, note]],
    })
  ));
  const byId = new Map(pages.map(page => [page.id, page]));
  const flowNames = { normal: '正常流程', exception: '异常与中断' };
  const screens = {
    sList: 'devices', sDetail: 'device-detail', sTplList: 'clean-list', sSchList: 'schedule-list',
    sMapList: 'clean-area', sAreaPick: 'clean-area', sBindPick: 'schedule-bind',
  };
  const select = selector => document.querySelector(selector);
  const layout = select('.layout');
  const tree = select('#flowNav');
  const search = select('#reviewSearch');
  const previous = select('#reviewPrev');
  const next = select('#reviewNext');
  const tabs = [...document.querySelectorAll('[data-review-flow]')];
  let active = byId.get('devices');
  let flow = active.flow;
  let navigating = false;

  function render() {
    const query = search.value.trim().toLowerCase();
    const inFlow = pages.filter(page => page.flow === flow);
    const matches = inFlow.filter(page => [page.title, page.group, flowNames[flow]].some(text => text?.toLowerCase().includes(query)));
    tabs.forEach(tab => tab.setAttribute('aria-pressed', tab.dataset.reviewFlow === flow));
    tree.innerHTML = `<h3>${flowNames[flow]}<span>${matches.length}</span></h3>`;
    for (const group of new Set(matches.map(page => page.group))) {
      const section = document.createElement('section');
      section.innerHTML = `<h4>${group}</h4>`;
      for (const page of matches.filter(page => page.group === group)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.page = page.id;
        button.innerHTML = `<span>${String(inFlow.indexOf(page) + 1).padStart(2, '0')}</span>${page.title}`;
        if (page === active) button.setAttribute('aria-current', 'page');
        section.append(button);
      }
      tree.append(section);
    }
    if (!matches.length) tree.insertAdjacentHTML('beforeend', '<p class="review-empty">未找到匹配页面</p>');

    select('#reviewCrumb').innerHTML = ['远程创建和编辑任务', flowNames[active.flow], active.group, active.title]
      .filter(Boolean).map((text, index, items) => index === items.length - 1 ? `<strong aria-current="page">${text}</strong>` : `<span>${text}</span>`)
      .join('<span class="review-separator" aria-hidden="true">›</span>');
    select('#reviewNotes').innerHTML = active.notes
      .map(([title, text]) => `<article><h3>${title}</h3><p>${text}</p></article>`).join('');
    const siblings = pages.filter(page => page.flow === active.flow);
    const current = siblings.indexOf(active);
    previous.disabled = current === 0;
    next.disabled = current === siblings.length - 1;
    previous.dataset.page = siblings[current - 1]?.id || '';
    next.dataset.page = siblings[current + 1]?.id || '';
  }

  function sync(page, replace) {
    active = page;
    flow = page.flow;
    const hash = '#/' + page.id;
    if (location.hash !== hash) history[replace ? 'replaceState' : 'pushState'](null, '', hash);
    render();
  }

  function open(id) {
    const page = byId.get(id);
    if (!page) return;
    navigating = true;
    try {
      document.dispatchEvent(new CustomEvent('pudulink-preview', { detail: id }));
    } finally {
      navigating = false;
    }
    sync(page, false);
  }

  document.addEventListener('pudulink-screen', ({ detail: { screen, mode, editing, quickClean, scheduleNoCleanPreview } }) => {
    if (navigating) return;
    const form = quickClean || (mode === 'sched' && scheduleNoCleanPreview) ? 'schedule-create-no-clean-task'
      : mode === 'pin' ? 'pin-task' : `${mode === 'sched' ? 'schedule' : 'clean'}-${editing ? 'edit' : 'create'}`;
    const id = screen === 'sCreate' ? form : screens[screen];
    if (id) sync(byId.get(id), true);
  });
  tabs.forEach(tab => tab.addEventListener('click', () => {
    flow = tab.dataset.reviewFlow;
    render();
  }));
  search.addEventListener('input', render);
  tree.addEventListener('click', event => open(event.target.closest('[data-page]')?.dataset.page));
  [previous, next].forEach(button => button.addEventListener('click', () => open(button.dataset.page)));

  const navToggle = select('#navToggle');
  const notesToggle = select('#notesToggle');
  navToggle.addEventListener('click', () => {
    const collapsed = layout.classList.toggle('nav-collapsed');
    navToggle.textContent = collapsed ? '›' : '‹';
    navToggle.setAttribute('aria-label', collapsed ? '展开页面导航' : '收起页面导航');
    navToggle.setAttribute('aria-expanded', String(!collapsed));
  });
  notesToggle.addEventListener('click', () => {
    const collapsed = layout.classList.toggle('notes-collapsed');
    notesToggle.textContent = collapsed ? '展开说明' : '收起说明';
    notesToggle.setAttribute('aria-expanded', String(!collapsed));
  });
  function followHash() {
    const id = location.hash.slice(2);
    if (byId.has(id)) open(id);
    else if (!location.hash) open('devices');
  }
  window.addEventListener('hashchange', followHash);
  document.addEventListener('DOMContentLoaded', () => {
    render();
    if (location.hash.startsWith('#/')) followHash();
  });
})();
