const machineModels = (() => {
  const pages = [
    ['settings-version', '版本升级', '点击「AI模型」查看模型版本。角标表示待更新模型数量。'],
    ['ai-models', 'AI模型', '可展开更新内容，点击「立即更新」下载全部待更新模型。'],
    ['ai-downloading', '正在下载更新', '后台更新会收起弹窗并继续下载。取消下载会停止本次下载并返回模型列表。'],
    ['ai-background', '后台下载', '在系统状态栏或模型列表点击进度，可再次查看下载详情。'],
    ['ai-latest', '已是最新版本', '全部模型均为最新版本时，隐藏更新栏与待更新数量。'],
    ['ai-paused', '下载暂停', '断网时保留下载进度，网络恢复后继续下载。', true],
    ['ai-network', '网络设置', '恢复网络后继续下载。', true],
    ['ai-failed', '下载失败', '点击「重新下载」重新发起下载。', true],
    ['ai-registration-no-sn', '注册账号 · 未获取到 SN', '无法获取机器人序列号（SN）时，注册二维码和授权码均不可用。即使已保存二维码，也不显示。', true],
    ['ai-registration-offline', '注册账号 · 首次启动未联网', '已获取 SN，但首次启动未联网时，仅显示授权码。点击刷新图标提示「刷新失败，请联网后重试」。联网生成注册二维码后保存到本机，后续离线也可显示。', true],
  ];
  const models = [
    {name:'静态物识别模型', version:'1.0.0', next:'1.3.0', notes:'优化静态物体识别。'},
    {name:'2D障碍物识别模型', version:'1.0.0', next:'1.3.0', notes:'优化二维障碍物识别。'},
    {name:'3D障碍物识别模型', version:'RUBBISHDETECT-SC1.5.0.2611111400.pdmodel'},
    {name:'基座模型', version:'1.0.0'},
    {name:'应用模型', version:'1.0.0'}
  ];
  const pendingCount = models.filter(model => model.next).length;
  let state = 'ready', percent = 0, timer, entryFocus;
  let root, overlay, status, entry, navigate, notify, networkFromPause = false;
  const get = selector => document.querySelector(selector);
  const active = () => state === 'downloading' || state === 'paused';
  const format = version => 'V ' + version;
  function updateProgress() {
    const text = state === 'paused' ? '下载已暂停' : '下载中';
    const progress = get('[data-model-progress]');
    if (progress && active()) progress.textContent = pendingCount + ' 个模型' + text + ' ' + percent + '%';
    const amount = overlay.querySelector('output');
    if (amount) amount.textContent = percent;
    status.hidden = !active();
    status.textContent = '⤓ ' + percent + '%';
    status.setAttribute('aria-label', text + ' ' + percent + '%，查看详情');
    const badge = entry.querySelector('.model-count');
    badge.hidden = state === 'latest';
    badge.textContent = pendingCount;
    get('.nav[data-page="version"] .dot').hidden = state === 'latest';
  }
  function startTimer() {
    clearInterval(timer);
    if (state !== 'downloading') return;
    timer = setInterval(() => {
      percent = Math.min(percent + 2, 100);
      if (percent === 100) {
        clearInterval(timer);
        state = 'latest';
        closeDialog();
        renderList();
      }
      updateProgress();
    }, 1000);
  }
  function modelCard(model) {
    const available = state !== 'latest' && model.next;
    const version = state === 'latest' && model.next ? model.next : model.version;
    return '<article class="model-card"><div>' + model.name + '</div><div class="model-version">' +
      format(version) + (available ? ' <span>⟶ ' + format(model.next) + '</span>' : '') +
      '</div>' + (available ? '<details><summary>更新内容</summary><p>' + model.notes + '</p></details>' : '') + '</article>';
  }
  function renderList() {
    const action = active() ? '查看详情　›' : state === 'failed' ? '重新下载' : '立即更新';
    const label = state === 'failed' ? ' 个模型下载失败' : ' 个模型可更新';
    const banner = state === 'latest' ? '' : '<div class="model-banner"><span data-model-progress>' +
      pendingCount + label + '</span>' + (state === 'paused' ? '<small>网络恢复后继续下载</small>' : '') +
      '<button data-model-action="update">' + action + '</button></div>';
    const available = models.filter(model => model.next && state !== 'latest');
    const latest = models.filter(model => !available.includes(model));
    root.innerHTML = '<button class="model-back" data-model-action="home">‹　AI模型</button>' + banner +
      (available.length ? '<h3>可更新</h3>' + available.map(modelCard).join('') : '') +
      '<h3>已是最新版本</h3>' + latest.map(modelCard).join('') +
      '<button class="model-check" data-model-action="check">检查更新</button>';
    updateProgress();
  }
  function closeDialog() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    get('.app > .body').inert = false;
    get('.app > .topbar').inert = false;
    if (entryFocus?.isConnected) entryFocus.focus({preventScroll:true});
  }
  function dialog() {
    if (!active()) return;
    if (overlay.hidden) entryFocus = document.activeElement;
    const paused = state === 'paused';
    overlay.innerHTML = '<section role="dialog" aria-modal="true" aria-labelledby="model-dialog-title"><h2 id="model-dialog-title">' +
      (paused ? '提示' : '正在下载更新') + '</h2><div class="model-dialog-body">' +
      (paused ? '<strong>下载暂停</strong><p>网络不佳，请重新设置网络</p>' : '<strong><output>' + percent + '</output><small>%</small></strong>') +
      '</div><footer>' + (paused ? '<button data-model-action="hide">知道了</button><button data-model-action="network">网络设置</button>' :
      '<button data-model-action="hide">后台更新</button><button class="model-danger" data-model-action="cancel">取消下载</button>') +
      '</footer></section>';
    overlay.hidden = false;
    get('.app > .body').inert = true;
    get('.app > .topbar').inert = true;
    overlay.querySelector('button').focus({preventScroll:true});
  }
  const qrKey = 'p1.registration.qrReady';
  let qrReady = false;
  try { qrReady = localStorage.getItem(qrKey) === '1'; } catch {}
  let registrationVisuals;
  function registration(mode) {
    const box = get('.app-registration');
    const ready = mode === 'ready';
    const hint = box.querySelector(':scope > div:last-child .field-desc');
    if (!hint.dataset.normal) hint.dataset.normal = hint.textContent;
    const restoring = ready && box.dataset.mode === 'offline' && get('.content').scrollTop > 0;
    box.dataset.mode = mode;
    const visual = box.querySelector('.registration-visual');
    if (visual.firstElementChild !== registrationVisuals[mode]) visual.replaceChildren(registrationVisuals[mode]);
    box.querySelector('.registration-code').hidden = mode === 'no-sn';
    hint.textContent = mode === 'no-sn'
      ? '暂时无法生成注册二维码和授权码，可尝试重启机器人。'
      : hint.dataset.normal;
    if (restoring) get('.content').scrollTop = get('.content').scrollHeight;
    // The prototype QR image is bundled locally. Persist its availability across visits.
    if (ready && !qrReady) {
      qrReady = true;
      try { localStorage.setItem(qrKey, '1'); } catch {}
    }
  }
  function connection(online) {
    if (online && get('#version.active .app-registration[data-mode="offline"]')) registration('ready');
    if (online && state === 'paused') state = 'downloading';
    else if (!online && state === 'downloading') state = 'paused';
    else return;
    startTimer();
    renderList();
    if (!overlay.hidden) dialog();
  }
  function act(action) {
    switch (action) {
      case 'home': navigate('settings-version'); break;
      case 'models': navigate('ai-models'); break;
      case 'update':
        if (!active()) {
          state = navigator.onLine ? 'downloading' : 'paused';
          percent = 0;
          startTimer();
          renderList();
        }
        dialog(); break;
      case 'details': dialog(); break;
      case 'hide': closeDialog(); break;
      case 'cancel':
        clearInterval(timer);
        state = 'ready'; percent = 0;
        closeDialog(); renderList(); break;
      case 'network': closeDialog(); networkFromPause = true; navigate('ai-network'); break;
      case 'check': notify(active() ? '正在下载模型更新' : state === 'latest' ? '所有模型均为最新版本' : '有 ' + pendingCount + ' 个模型可更新'); break;
    }
  }
  function init(go, toast) {
    navigate = go; notify = toast;
    const fallbacks = get('#registration-fallbacks').content;
    registrationVisuals = {
      ready: get('.registration-visual img'),
      offline: fallbacks.querySelector('.registration-refresh'),
      'no-sn': fallbacks.querySelector('.registration-unavailable')
    };
    registrationVisuals.offline.onclick = () => notify('刷新失败，请联网后重试', 'center');
    root = get('#p1-models'); entry = get('[data-model-action="models"]');
    overlay = get('#p1-model-dialog'); status = get('.model-status');
    get('.app').addEventListener('click', event => {
      const button = event.target.closest('[data-model-action]');
      if (button) act(button.dataset.modelAction);
    });
    overlay.onkeydown = event => {
      if (event.key === 'Escape') closeDialog();
      if (event.key === 'Tab') {
        const buttons = [...overlay.querySelectorAll('button')];
        event.preventDefault();
        buttons.find(button => button !== document.activeElement)?.focus();
      }
    };
    window.addEventListener('offline', () => connection(false));
    window.addEventListener('online', () => connection(true));
    renderList();
  }
  function open(scene) {
    const network = scene === 'ai-network', home = scene === 'settings-version' || scene.startsWith('ai-registration-');
    const page = network ? 'network' : 'version';
    get('.app').classList.remove('map-mode','home-mode');
    get(network || home ? '#' + page : '#p1-models').classList.add('active');
    document.querySelectorAll('.app .nav').forEach(nav => nav.classList.toggle('active', nav.dataset.page === page));
    const selected = get('.app .nav.active'), sidebar = selected.parentElement;
    const item = selected.getBoundingClientRect(), frame = sidebar.getBoundingClientRect();
    const overflow = Math.min(0, item.top - frame.top) + Math.max(0, item.bottom - frame.bottom);
    if (frame.height) sidebar.scrollTop += overflow * sidebar.offsetHeight / frame.height;
    get('.content').scrollTop = 0;
    if (home) {
      // Explicit review scenarios simulate a fresh device without clearing saved state.
      registration(scene === 'ai-registration-no-sn' ? 'no-sn' :
        scene === 'ai-registration-offline' || (!qrReady && !navigator.onLine) ? 'offline' : 'ready');
      if (scene.startsWith('ai-registration-')) get('.content').scrollTop = get('.content').scrollHeight;
    }
    const previews = {'ai-downloading':'downloading','ai-background':'downloading','ai-latest':'latest','ai-paused':'paused','ai-failed':'failed','ai-network':'paused'};
    if (previews[scene] && !(network && networkFromPause)) {
      state = previews[scene];
      percent = active() ? 40 : 0;
      startTimer();
    }
    networkFromPause = false;
    renderList();
    if (scene === 'ai-downloading') dialog();
  }
  return {pages,init,open,closeDialog,connection};
})();
