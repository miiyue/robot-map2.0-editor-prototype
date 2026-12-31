// Local caller and gateway examples for the robot review canvas.
const callerClean = (() => {
  const root = document.querySelector('#caller-clean');
  const gateways = [
    { id: '3241000000', name: '主网关', connected: true }
  ];
  const callers = [
    { pid: 'AJ105511600116', name: '呼叫器 1', gateway: '3241000000' },
    { pid: 'AJ105511600098', name: '呼叫器 2', gateway: '3241000000' },
    { pid: 'AJ105511600125', name: '呼叫器 3', gateway: '3241000000' }
  ];
  const requirement = 'caller-clean';
  const exceptionPrompts = {
    'caller-entry-no-lora': '请先安装 2.4 GHz LoRA',
    'caller-refresh-offline': '机器人未联网，请联网后再刷新',
    'caller-pick-unselected': '请先选择清洁任务'
  };
  const definitions = [
    ['normal', 'caller-list', '呼叫器列表', [
      ['任务状态', [
        '待绑定：点击「绑定任务」，选择一项本机清洁任务。',
        '绑定任务：卡片显示任务名称，可更换任务或解除绑定。',
        '任务已删除：卡片显示「任务已删除」标签，只提供「重新绑定」。'
      ]],
      ['刷新列表', [
        '在 PUDU Link 或 PUDU Assist 绑定新呼叫器后，点击右上角刷新图标同步列表。',
        '新同步的呼叫器显示「待绑定」，已有呼叫器保留任务绑定。'
      ]]
    ]],
    ['normal', 'caller-list-empty', '呼叫器列表（呼叫器未绑定）', [
      ['门店尚未绑定呼叫器', [
        '本机 LoRa 已注网，列表显示「暂无呼叫器」。',
        '前往 PUDU Link 或 PUDU Assist 绑定呼叫器，再点击刷新图标同步列表。',
        '点击「检查网关状态」，查看主网关和呼叫器的绑定情况。'
      ]]
    ]],
    ['normal', 'caller-offline', '呼叫器列表（LoRa 未注网）', [
      ['本机未注网', [
        '本机暂时无法接收呼叫，列表显示「暂无呼叫器」。',
        '右上角「网关详情」旁显示红色圆圈感叹号。',
        '点击「网关详情」或「检查网关状态」，查看未注网的排查步骤。'
      ]]
    ]],
    ['normal', 'caller-pick', '选择清洁任务', [
      ['选择任务', [
        '首次绑定或重新绑定：默认不选中任何任务，「保存」按钮置灰。',
        '未选任务时点击「保存」，提示「请先选择清洁任务」。',
        '可按楼层筛选任务，每次只能选择一项。选中后即可保存。',
        '更换任务时，默认选中当前绑定的任务。'
      ]],
      ['绑定成功', [
        '保存后返回呼叫器列表，卡片显示所选任务。',
        '页面居中提示「绑定成功」。'
      ]]
    ]],
    ['normal', 'caller-pick-empty', '选择清洁任务（暂无任务）', [
      ['暂无清洁任务', [
        '本机没有清洁任务时，隐藏楼层筛选和「保存」按钮。',
        '可前往「任务管理」创建清洁任务，再返回绑定。'
      ]]
    ]],
    ['normal', 'caller-unbind', '解除绑定', [
      ['解除绑定', [
        '点击「取消」，保留当前绑定。',
        '确认解绑后，卡片回到「待绑定」，原清洁任务仍保留在本机。',
        '页面居中提示「解绑成功」。'
      ]]
    ]],
    ['normal', 'caller-details', '网关详情', [
      ['连接信息', [
        '查看本机 LoRa 注网状态和主网关连接状态。',
        '按主网关列出绑定的呼叫器，设备编号统一显示为 SN。'
      ]],
      ['返回', ['标题左侧箭头返回呼叫器列表。', '顶部「返回」回到机器人首页。']]
    ]],
    ['normal', 'caller-details-empty', '网关详情（呼叫器未绑定）', [
      ['呼叫器未绑定', ['本机 LoRa 显示「已注网」。', '主网关照常显示，「绑定呼叫器」一栏显示「未绑定」。']]
    ]],
    ['normal', 'caller-details-offline', '网关详情（LoRa 未注网）', [
      ['未注网', ['本机 LoRa 显示「未注网」。', '隐藏网关与呼叫器列表，显示排查步骤。']],
      ['排查步骤', ['确认本机已安装 2.4G LoRa 模块。', '在 PUDU Link 或 PUDU Assist 中检查网关通信是否正常。']]
    ]],
    ['exception', 'caller-entry-no-lora', '高级设置（未配置 LoRA）', [
      ['开启受阻', ['进入示例即提示「请先安装 2.4 GHz LoRA」。', '开关保持关闭。']]
    ]],
    ['exception', 'caller-refresh-offline', '刷新列表（机器人未联网）', [
      ['刷新受阻', [
        '机器人未联网时，列表保留上次同步的呼叫器。',
        '进入示例即提示「机器人未联网，请联网后再刷新」。再次点击刷新可重看提示。',
        '联网后再次刷新，可同步新绑定的呼叫器。'
      ]]
    ]],
    ['exception', 'caller-deleted', '呼叫器列表（绑定任务已删除）', [
      ['任务已删除', ['进入示例即可看到「任务已删除」标签。', '点击「重新绑定」，选择新的清洁任务。', '保存后，卡片用新任务名称替换「任务已删除」标签。']]
    ]],
    ['exception', 'caller-pick-unselected', '未选择清洁任务', [
      ['未选择任务', [
        '「保存」按钮置灰。',
        '进入示例即提示「请先选择清洁任务」。未选择时再次点击「保存」可重看提示。',
        '选中一项任务后即可保存。'
      ]]
    ]]
  ];
  const scenes = { normal: [], exception: [] };
  const notes = { 'settings-collab': [['呼叫器清洁', [
    '评审时，此页始终显示「呼叫器清洁」。',
    '点击「呼叫器清洁」，进入呼叫器列表。',
    '每个呼叫器可绑定一项本机清洁任务。'
  ]]] };
  notes['caller-entry-settings'] = [
    ['原型评审', ['可直接从「人机协作」进入「呼叫器清洁」，无需先打开开关。']],
    ['设备上的入口开关', [
      '默认关闭，「设置 → 人机协作」中隐藏「呼叫器清洁」入口。',
      '点击开关时，系统检查本机是否已安装 2.4 GHz LoRA 模块。'
    ]],
    ['未安装模块', [
      '提示「请先安装 2.4 GHz LoRA」，开关保持关闭。'
    ]],
    ['已安装模块', [
      '弹窗请用户核对两项条件：模块专用于呼叫器清洁（未被消防、梯控等占用），且网关已设为业务模式 3。',
      '点击「确定」后打开开关并显示入口；点击「取消」则保持关闭。'
    ]],
    ['关闭入口', [
      '关闭开关后，入口隐藏，已有的任务绑定保留。'
    ]]
  ];
  for (const [flow, scene, label, sections] of definitions) {
    scenes[flow].push({ group: flow === 'normal' ? '呼叫器清洁' : '连接与绑定', scene, label, requirement });
    notes[scene] = sections;
  }
  const bindings = { [callers[0].pid]: '任务2', [callers[1].pid]: null };
  const storeKey = 'cr-caller-clean-bindings-v2';
  // The third device models a new store binding made after the initial sync.
  const syncKey = 'cr-caller-clean-synced-sns';
  let cachedCallers = callers.slice(0, 2);
  try {
    const sns = JSON.parse(localStorage.getItem(syncKey));
    if (Array.isArray(sns)) cachedCallers = callers.filter(item => sns.includes(item.pid));
  } catch {}
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey));
    const previous = saved ? null : JSON.parse(localStorage.getItem('cr-caller-clean-bindings'));
    for (const { pid } of callers) {
      const value = saved ? saved[pid] : pid === callers[0].pid ? previous?.[pid] : undefined;
      if (value === null || typeof value === 'string') bindings[pid] = value;
    }
  } catch {}
  const escapeText = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const taskNames = () => [...new Set(Array.from(document.querySelectorAll('#tasks .task-name'), node => node.textContent.trim()))];
  const params = () => new URLSearchParams(location.hash.split('?')[1]);
  const current = () => location.hash.split('?')[0].split('/').pop();
  const selectedCaller = () => callers.find(item => item.pid === params().get('pid')) || callers[current() === 'caller-unbind' ? 0 : 1];
  const detailForList = new Map([
    ['caller-list-empty', 'caller-details-empty'],
    ['caller-offline', 'caller-details-offline']
  ]);
  function sourceList() {
    for (const [list, detail] of detailForList) {
      if (current() === detail) return list;
    }
    const from = params().get('from');
    return detailForList.has(from) || ['caller-deleted','caller-refresh-offline'].includes(from) ? from : 'caller-list';
  }
  let feedback = null;
  function route(scene, pid, from) {
    const query = new URLSearchParams({ view: 'requirement', requirement });
    if (pid) query.set('pid', pid);
    if (from && from !== 'caller-list') query.set('from', from);
    return '#/machine/' + scene + '?' + query;
  }
  function go(scene, pid, from) {
    location.hash = route(scene, pid, from);
  }
  const entrySettings = document.querySelector('#caller-entry-settings');
  const entrySwitch = entrySettings.querySelector('#caller-entry-switch');
  const entryKey = 'cr-caller-clean-entry-visible';
  let entryEnabled = false;
  try { entryEnabled = localStorage.getItem(entryKey) === 'true'; } catch {}

  function setEntryEnabled(enabled) {
    entryEnabled = enabled;
    entrySwitch.classList.toggle('on', enabled);
    entrySwitch.setAttribute('aria-checked', String(enabled));
    try { localStorage.setItem(entryKey, String(enabled)); } catch {}
  }
  function openEntrySettings(scene, showToast) {
    const floor = scene === 'cc1-floor-marks';
    const configured = floor || scene === 'caller-entry-settings';
    const tabs = entrySettings.querySelectorAll('[data-advanced-tab]');
    function selectTab(key) {
      tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.advancedTab === key)));
      entrySettings.querySelectorAll('[data-advanced-panel]').forEach(panel => panel.hidden = panel.dataset.advancedPanel !== key);
      entrySettings.scrollTop = 0;
    }
    tabs.forEach(tab => tab.onclick = () => selectTab(tab.dataset.advancedTab));
    selectTab(floor ? 'site' : 'quick');
    const overlay = entrySettings.querySelector('[data-entry-confirm]');
    const content = entrySettings.querySelector('[data-entry-settings-body]');
    const cancel = overlay.querySelector('[data-entry-cancel]');
    const enable = overlay.querySelector('[data-entry-enable]');
    entrySettings.classList.add('active');
    entrySettings.scrollTop = 0;
    overlay.classList.remove('open');
    content.inert = false;
    entrySwitch.classList.toggle('on', configured && entryEnabled);
    entrySwitch.setAttribute('aria-checked', String(configured && entryEnabled));
    entrySettings.querySelector('[data-entry-back]').onclick = () => {
      if (floor) location.href = 'robot-ui-prototype.html#/library';
      else go('settings-collab');
    };
    if (!configured) showToast(exceptionPrompts[scene], 'center');
    entrySwitch.onclick = () => {
      if (!configured) return showToast(exceptionPrompts[scene], 'center');
      if (entryEnabled) return setEntryEnabled(false);
      content.inert = true;
      overlay.classList.add('open');
      cancel.focus();
    };
    function closeConfirm() {
      overlay.classList.remove('open');
      content.inert = false;
      entrySwitch.focus();
    }
    cancel.onclick = closeConfirm;
    enable.onclick = () => { setEntryEnabled(true); closeConfirm(); };
    overlay.onkeydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); closeConfirm(); }
      if (event.key === 'Tab') {
        event.preventDefault();
        (document.activeElement === cancel ? enable : cancel).focus();
      }
    };
  }
  function back() {
    if (detailForList.has(current()) || ['caller-list','caller-deleted','caller-refresh-offline'].includes(current())) go('settings-collab');
    else go(sourceList());
  }
  function save(pid, task) {
    bindings[pid] = task;
    try { localStorage.setItem(storeKey, JSON.stringify(bindings)); } catch {}
  }
  const button = (action, label, pid = '', style = 'account-action') =>
    `<button type="button" class="${style}" data-caller-action="${action}" data-pid="${pid}">${label}</button>`;
  const emptyState = list => `<div class="caller-empty caller-empty-list">
    <div class="caller-empty-art" aria-hidden="true"><i class="caller-empty-signal"></i><i class="caller-empty-button"></i></div>
    <h3>暂无呼叫器</h3>
    <p>请前往 PUDU Link 或 PUDU Assist 绑定呼叫器</p>
    <p>或 <a href="${escapeText(route(detailForList.get(list), null, list))}">检查网关状态</a></p>
  </div>`;
  function render(scene, showToast, enteringScene = false) {
    const caller = selectedCaller();
    const tasks = taskNames();
    const offline = scene === 'caller-offline' || sourceList() === 'caller-offline';
    const visibleCallers = offline || scene === 'caller-list-empty' || sourceList() === 'caller-list-empty' ? [] : cachedCallers;
    const deleted = scene === 'caller-deleted' || sourceList() === 'caller-deleted';
    function bindingFor(item) {
      if (deleted && item === callers[0]) return '已删除的任务';
      return bindings[item.pid];
    }
    const subheading = (title, action = '', backLabel = '返回呼叫器列表', device = null) => `<header class="voice-playback-header${device ? ' caller-picker-heading' : ''}">
        <button type="button" class="p1-section-back" data-caller-action="back" aria-label="${backLabel}"></button>
        <h2>${title}</h2>${action}
        ${device ? `<p class="caller-pick-device"><span>${device.name}</span><span>SN：${device.pid}</span></p>` : ''}</header>`;
    let body;
    if (scene === 'caller-details' || scene === 'caller-details-empty' || scene === 'caller-details-offline') {
      const gatewayRows = gateways.map(gateway => {
        const devices = visibleCallers.filter(item => item.gateway === gateway.id);
        const entries = devices.map(item => `<li>${item.name}<span class="device-id">SN：${item.pid}</span></li>`).join('');
        return `<tr><th scope="row"><div class="gateway-name">${gateway.name}<span class="gateway-status${gateway.connected ? ' connected' : ''}">${gateway.connected ? '已连接' : '未连接'}</span></div><span class="device-id">SN：${gateway.id}</span></th>
          <td>${entries ? `<ul class="gateway-callers">${entries}</ul>` : '<span class="device-id">未绑定</span>'}</td></tr>`;
      }).join('');
      body = subheading('网关详情') + `
        <p class="caller-source">自动获取本机所在门店已绑定的网关及呼叫器。</p>
        <section class="card">
          <div class="caller-registration"><h3>本机 LoRa 注网状态</h3><span${offline ? ' class="offline"' : ''}>${offline ? '未注网' : '已注网'}</span></div>
          ${offline ? `<ol class="caller-troubleshooting">
            <li>请确认本机已安装 2.4G LoRa 模块；</li>
            <li>请在 PUDU Link 或 PUDU Assist 中检查网关通信是否正常。</li>
          </ol>` : ''}
        </section>
        ${offline ? '' : `<div class="card"><table class="caller-gateways" aria-label="网关及绑定呼叫器">
          <thead><tr><th scope="col">网关（${gateways.length}）</th><th scope="col">绑定呼叫器</th></tr></thead>
          <tbody>${gatewayRows}</tbody>
        </table></div>`}`;
    } else if (['caller-pick', 'caller-pick-unselected', 'caller-pick-empty'].includes(scene)) {
      const cards = scene === 'caller-pick-empty' ? [] : [...document.querySelectorAll('#tasks .task-card')];
      const floors = [...new Set(cards.flatMap(card => card.dataset.taskFloors.split(',')))];
      const filters = ['全部', ...floors].map((floor, index) => {
        const label = index === 0 ? floor : floor.replace(/F$/, '') + ' 楼';
        return `<button type="button" data-caller-floor="${escapeText(floor)}" aria-pressed="${index === 0}">${escapeText(label)}</button>`;
      }).join('');
      const boundTask = bindingFor(caller);
      const selectedTask = scene === 'caller-pick-unselected' ? null : boundTask;
      const options = cards.map(card => {
        const name = card.querySelector('.task-name').textContent.trim();
        const checked = name === selectedTask;
        const method = card.querySelector('.task-method').textContent.trim();
        const area = card.querySelector('.task-size').textContent.trim();
        const place = card.querySelector('.task-place').textContent.trim();
        const details = `<small>${escapeText(method)}　${escapeText(area)}</small><small>${escapeText(place)}</small>`;
        return `<label class="card caller-choice" data-floors="${escapeText(card.dataset.taskFloors)}"><input type="radio" name="caller-task" value="${escapeText(name)}" ${checked ? 'checked' : ''}><span>${escapeText(name)}${details}</span></label>`;
      }).join('');
      const title = cards.length && tasks.includes(boundTask) ? '更换清洁任务' : '绑定清洁任务';
      const saveButton = cards.length ? button('save','保存','','pill') : '';
      body = subheading(title, saveButton, '返回呼叫器列表', caller);
      body += cards.length
        ? `<div class="task-filter" aria-label="按楼层筛选">${filters}</div>
           <div role="radiogroup" aria-label="本机清洁任务">${options}</div>`
        : `<div class="caller-empty caller-empty-list">
            <svg width="150" height="116" viewBox="0 0 150 116" fill="none" aria-hidden="true">
              <ellipse cx="75" cy="105" rx="43" ry="5" fill="#c5cdd6"/>
              <g transform="rotate(-7 75 58)">
                <rect x="41" y="18" width="70" height="84" rx="9" fill="#c1cedd"/>
                <rect x="38" y="14" width="70" height="84" rx="9" fill="#f4f7fb" stroke="#9daec3" stroke-width="2"/>
                <rect x="60" y="9" width="26" height="10" rx="4" fill="#cbd9e8" stroke="#9daec3" stroke-width="2"/>
                <g stroke="#b1c1d3" stroke-width="2.5" stroke-linecap="round">
                  <rect x="50" y="34" width="9" height="9" rx="2"/>
                  <rect x="50" y="53" width="9" height="9" rx="2"/>
                  <rect x="50" y="72" width="9" height="9" rx="2"/>
                  <path d="M68 39h25M68 58h21M68 77h16"/>
                </g>
              </g>
            </svg>
            <h3>暂无清洁任务</h3><p>请先前往「任务管理」创建清洁任务</p>
          </div>`;
    } else {
      const cards = visibleCallers.map(item => {
        const name = bindingFor(item);
        const missing = name && !tasks.includes(name);
        const taskText = missing ? '<span class="caller-deleted-tag">任务已删除</span>' : name ? escapeText(name) : '待绑定';
        const pickLabel = missing ? '重新绑定' : name ? '更换任务' : '绑定任务';
        return `<article class="card caller-device">
          <header><h3>${item.name}</h3><span>SN：${escapeText(item.pid)}</span></header>
          <dl class="caller-binding"><dt>绑定任务</dt><dd class="${!name ? 'caller-unassigned' : ''}">${taskText}</dd></dl>
          <div class="caller-actions">${name && !missing ? button('unbind','解除绑定',item.pid) : ''}${button('pick',pickLabel,item.pid,'pill')}</div>
        </article>`;
      }).join('');
      const detailLink = offline
        ? '<button type="button" class="account-action caller-connection-error" data-caller-action="details" aria-label="网关详情，LoRa 未注网">网关详情<span class="caller-warning-icon" aria-hidden="true">!</span></button>'
        : button('details','网关详情');
      const refreshButton = '<button type="button" class="account-action caller-refresh" data-caller-refresh aria-label="刷新呼叫器列表" title="刷新呼叫器列表"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4v6h-6"/><path d="M20 10a8 8 0 1 0-.6 6"/></svg></button>';
      body = subheading('呼叫器清洁', refreshButton + detailLink, '返回人机协作') +
        (cards ? cards + '<p class="caller-add-hint">如需绑定新的呼叫器，请前往 PUDU Link 或 PUDU Assist。</p>' : emptyState(offline ? 'caller-offline' : 'caller-list-empty'));
      if (scene === 'caller-unbind' && tasks.includes(bindingFor(caller))) {
        const name = bindingFor(caller);
        const impact = `解绑后，按下${escapeText(caller.name)}，机器人将不再执行${escapeText(name)}。`;
        body += `<div class="scenario-overlay open"><section class="scenario-dialog" role="alertdialog" aria-modal="true" aria-labelledby="caller-confirm-title" aria-describedby="caller-confirm-impact">
          <h2 id="caller-confirm-title">解除绑定？</h2><p id="caller-confirm-impact">${impact}</p>
          <div class="scenario-actions">${button('back','取消','','')}${button('remove','解除绑定',caller.pid,'danger')}</div>
        </section></div>`;
      }
    }
    root.innerHTML = body;
    const refresh = root.querySelector('[data-caller-refresh]');
    if (refresh) refresh.onclick = () => {
      if (scene === 'caller-refresh-offline' || !navigator.onLine) {
        showToast(exceptionPrompts['caller-refresh-offline'], 'center');
        return;
      }
      cachedCallers = callers.slice();
      try { localStorage.setItem(syncKey, JSON.stringify(cachedCallers.map(item => item.pid))); } catch {}
      feedback = '呼叫器列表已刷新';
      if (scene === 'caller-list-empty') return go('caller-list');
      render(scene, showToast);
      root.querySelector('[data-caller-refresh]').focus({preventScroll:true});
    };
    root.querySelector('.scenario-actions button')?.focus({preventScroll:true});
    const submit = root.querySelector('[data-caller-action="save"]');
    if (submit) {
      submit.setAttribute('aria-disabled', String(!root.querySelector('input:checked')));
      submit.onclick = () => {
        const selected = root.querySelector('input:checked');
        if (!selected || !taskNames().includes(selected.value)) {
          if (selected) render(scene, showToast);
          showToast(exceptionPrompts['caller-pick-unselected'], 'center');
          return;
        }
        save(caller.pid, selected.value);
        feedback = '绑定成功';
        go(deleted && caller === callers[0] ? 'caller-list' : sourceList());
      };
    }
    if (feedback) {
      showToast(feedback, 'center');
      feedback = null;
    } else if (enteringScene && exceptionPrompts[scene]) {
      showToast(exceptionPrompts[scene], 'center');
    }
  }
  root.addEventListener('keydown', event => {
    const dialog = event.target.closest('[role="alertdialog"]');
    if (!dialog) return;
    if (event.key === 'Escape') { event.preventDefault(); back(); }
    if (event.key === 'Tab') {
      event.preventDefault();
      const buttons = dialog.querySelectorAll('button');
      buttons[event.target === buttons[0] ? 1 : 0].focus();
    }
  });
  root.addEventListener('change', () => {
    const submit = root.querySelector('[data-caller-action="save"]');
    if (submit) submit.setAttribute('aria-disabled', String(!root.querySelector('input:checked')));
  });
  root.addEventListener('click', event => {
    const filter = event.target.closest('[data-caller-floor]');
    if (filter) {
      const floor = filter.dataset.callerFloor;
      root.querySelectorAll('[data-caller-floor]').forEach(item => item.setAttribute('aria-pressed', String(item === filter)));
      root.querySelectorAll('.caller-choice').forEach(item => {
        item.hidden = floor !== '全部' && !item.dataset.floors.split(',').includes(floor);
      });
      return;
    }
    const target = event.target.closest('[data-caller-action]');
    if (!target) return;
    const action = target.dataset.callerAction;
    if (action === 'back') return back();
    if (action === 'details') return go(detailForList.get(current()) || 'caller-details', null, current());
    if (action === 'pick' || action === 'unbind') return go(action === 'pick' ? 'caller-pick' : 'caller-unbind', target.dataset.pid, current());
    if (action === 'remove') {
      save(selectedCaller().pid, null);
      feedback = '解绑成功';
      go(sourceList());
    }
  });
  return { scenes, notes, has: scene => scene === 'caller-entry-settings' || definitions.some(item => item[1] === scene), go, back, render, openEntrySettings };
})();
