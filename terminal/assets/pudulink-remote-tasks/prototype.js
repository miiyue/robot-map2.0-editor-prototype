
(function(){
  'use strict';
  const systemBar = document.querySelector('#sDetail .dd2-sb');
  document.querySelectorAll('.statusbar').forEach(slot => {
    const bar = systemBar.cloneNode(true);
    bar.classList.add('statusbar');
    bar.removeAttribute('data-inspector-id');
    bar.querySelectorAll('[data-inspector-id]').forEach(el => el.removeAttribute('data-inspector-id'));
    slot.replaceWith(bar);
  });
  var $ = function(s,r){ return (r||document).querySelector(s); };
  var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var FLOORS = {
    '1F':{ name:'1F 大厅', total:320, robot:{x:57,y:269},
      path:'M57 264V212H112V86H176',
      zones:[
        {k:'hall', n:'大厅中庭', a:118, pts:'12,8 230,8 230,88 12,88', lx:121, ly:52},
        {k:'front', n:'收银前台', a:52, pts:'10,90 130,90 130,206 96,206 96,292 10,292', lx:64, ly:152},
        {k:'wait', n:'等位区', a:46, pts:'238,90 330,90 330,174 238,174', lx:284, ly:134},
        {k:'seat', n:'卡座区', a:104, pts:'96,214 264,214 264,302 96,302', lx:180, ly:260}
      ]},
    '2F':{ name:'2F 餐区', total:300, robot:{x:57,y:269},
      path:'M57 264V212H112V86H176',
      zones:[
        {k:'hall', n:'开放餐区', a:120, pts:'12,8 230,8 230,88 12,88', lx:121, ly:52},
        {k:'front', n:'传菜通道', a:50, pts:'10,90 130,90 130,206 96,206 96,292 10,292', lx:64, ly:152},
        {k:'wait', n:'包间区', a:46, pts:'238,90 330,90 330,174 238,174', lx:284, ly:134},
        {k:'seat', n:'后厨', a:84, pts:'96,214 264,214 264,302 96,302', lx:180, ly:260}
      ]},
    'B1':{ name:'B1 车库', total:330, robot:{x:57,y:269},
      path:'M57 264V212H112V86H176',
      zones:[
        {k:'hall', n:'仓储区', a:110, pts:'12,8 230,8 230,88 12,88', lx:121, ly:52},
        {k:'front', n:'行车通道', a:60, pts:'10,90 130,90 130,206 96,206 96,292 10,292', lx:64, ly:152},
        {k:'wait', n:'电梯厅', a:30, pts:'238,90 330,90 330,174 238,174', lx:284, ly:134},
        {k:'seat', n:'停车区', a:130, pts:'96,214 264,214 264,302 96,302', lx:180, ly:260}
      ]}
  };

  /* ---------- 地图库：1F 全量枚举区域，其余地图仅示意；含返航点 / 维护点 ---------- */
  var ZONE_DB = {};
  var MAPS = [
    {id:'1F', name:'1F 大厅',   total:320, src:'1F', imgCls:'f-1F', count:128,
      home:[{id:'h1',n:'充电桩 · A口',x:30,y:34},{id:'h2',n:'充电桩 · 中庭',x:170,y:36},
        {id:'h3',n:'工作站',kind:'station',x:250,y:260},{id:'h4',n:'自建返航点 1',kind:'custom',x:105,y:112}],
      dump:[{id:'d1',n:'自倾倒工作站 A',x:88,y:65},{id:'d2',n:'自倾倒工作站 B',x:170,y:242}],
      maint:[{id:'m1',n:'污水排放口',x:306,y:70},{id:'m2',n:'维护工位',x:306,y:250},{id:'m3',n:'耗材货架',x:66,y:162}]},
    {id:'2F', name:'2F 餐区', dump:[{id:'d1',n:'自倾倒工作站',x:104,y:135}], total:300, src:'2F', imgCls:'f-2F', count:4},
    {id:'B1', name:'B1 车库', scene:'室内停车场',   total:330, src:'B1', imgCls:'f-B1', count:4},
    {id:'3F', name:'3F 办公区', total:280, src:'1F', imgCls:'f-2F', count:4},
    {id:'4F', name:'4F 展厅',   total:360, src:'2F', imgCls:'f-1F', count:4},
  ].map(function(m){
    var zones = [];
    var src = FLOORS[m.src];
    if(src) src.zones.slice(0, m.count).forEach(function(z){ zones.push({k:z.k,n:z.n,a:z.a,pts:z.pts,lx:z.lx,ly:z.ly}); });
    if(m.id === '2F'){
      zones.push({k:'buffet', n:'自助取餐区', a:30, pts:'170,54 288,54 288,115 170,115', lx:223, ly:104});
      m.count = zones.length;
    }
    while(zones.length < m.count){
      var idx = zones.length + 1;
      zones.push({k:'g'+idx, n:'清洁区 '+String(idx).padStart(2,'0'), a:8 + (idx*7)%16, pts:''});
    }
    m.zones = zones;
    /* 未单独配置的地图使用默认点位（示意） */
    if(!m.home) m.home = [{id:'h1', n:'充电桩', x:30, y:34}];
    if(!m.maint) m.maint = [{id:'m1', n:'污水排放口', x:306, y:70}, {id:'m2', n:'维护工位', x:306, y:250}];
    zones.forEach(function(z){
      var key = m.id + ':' + z.k;
      ZONE_DB[key] = {key:key, map:m.id, k:z.k, n:m.id + ' · ' + z.n, area:z.a, z:z};
    });
    return m;
  });
  function mapById(id){ return MAPS.filter(function(m){ return m.id === id; })[0]; }
  function zoneKey(mid, k){ return mid + ':' + k; }
  function pad2(n){ return String(n).padStart(2, '0'); }

  var TYPE = {sweep:'扫地', wash:'洗地'};
  var S = {
    floor:'1F', zone:'hall', mode:'normal', areas:[], areaSort:'smart', mapOrder:{}, pickMap:'1F', areaMap:'',
    pickTab:'area', pointSel:{home:['1F:h1'], maint:'1F:m1', dump:''},
    status:'idle', paused:false, progress:62, trail:true,
    type:'sweep', level:'std', pin:null, rad:2, pinLabel:'', pinArea:0, pinStain:'',
    sweepMode:'std', carpet:'pure', spec:'jump', washMode:'wstd', washSpec:'strong',
    lv:{brush:'std',suction:'std',dustbrush:'std',disk:'std',press:'std',water:'mid'},
    sw:{brush:true,suction:true,dustbrush:true,disk:true,press:true,water:true,detergL:false,detergR:false},
    rep:'daily', days:[0,1,2,3,4,5,6], dates:null, time:null, timeStart:null, schedBind:[], schedBindFloor:null, bindOpen:false, workMode:'cover',
    repeatDur:{on:false, h:0, m:null}, taskWindow:{on:false, min:30}, taskName:'',
    adv:{obsHVal:7.5, ai:false, cleaner:false}, advOpen:false,
    taskLabel:'洗地 · 1F 大厅', taskArea:118, taskMin:42, taskWater:12,
    wasRun:false, saved:false, robotModel:'CC1', devName:'PUDU CC1', loc:'away'
  };
  /* ---------- 计算 ---------- */
  function zoneOf(){
    var f = FLOORS[S.floor];
    if(S.zone === 'all') return {k:'all', n:'全部区域', a:f.total, pts:'8,8 328,8 328,312 8,312'};
    for(var i=0;i<f.zones.length;i++){ if(f.zones[i].k === S.zone) return f.zones[i]; }
    return {k:'all', n:'全部区域', a:f.total, pts:'8,8 328,8 328,312 8,312'};
  }
  function lvMult(v, on){ return on ? (v==='eco' ? .9 : (v==='boost' ? 1.25 : 1)) : .85; }
  function pinSqm(){ return Math.round(Math.PI * Math.pow(S.rad,2)); } // 按清洁范围半径估算（1m≈3㎡ / 2m≈13㎡ / 3m≈28㎡）
  function leftMin(){ return Math.max(1, Math.round(S.taskMin*(100-S.progress)/100)); }

  /* ---------- 运行中机器人巡航动画 ---------- */
  var MOTION = { timer:null, k:0 };
  function ensureMotion(){
    if(MOTION.timer) return;
    MOTION.timer = setInterval(function(){
      if(S.status !== 'running' || S.paused){ stopMotion(); return; }
      var p = $('#pathP');
      var total;
      try { total = p.getTotalLength(); } catch(err){ return; }
      if(!total) return;
      MOTION.k += 0.05 / 11;               // 约 11 秒走完一趟
      if(MOTION.k >= 1){ MOTION.k = 0; }   // 到头后重新出发
      var pt  = p.getPointAtLength(total * MOTION.k);
      var pt2 = p.getPointAtLength(Math.min(total, total * MOTION.k + 8));
      var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      $('#robotG').setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')');
      $('#botInner').setAttribute('transform', 'rotate(' + ang.toFixed(1) + ')');
      var tp = $('#trailP');
      tp.setAttribute('stroke-dasharray', total.toFixed(1));
      tp.setAttribute('stroke-dashoffset', (total * (1 - MOTION.k)).toFixed(1));
    }, 50);
  }
  function stopMotion(){
    if(!MOTION.timer) return;
    clearInterval(MOTION.timer); MOTION.timer = null; MOTION.k = 0;
  }

  /* ---------- 地图 ---------- */
  function renderMap(){
    var f = FLOORS[S.floor];
    var mi = $('#mapImg');
    mi.classList.toggle('f-2F', S.floor === '2F');
    mi.classList.toggle('f-B1', S.floor === 'B1');
    $('#robotG').setAttribute('transform','translate('+f.robot.x+','+f.robot.y+')');
    $('#pathP').setAttribute('d', f.path);
    $('#trailP').setAttribute('d', f.path);
    $('#pathLayer').style.visibility = S.trail ? '' : 'hidden';
    $('#btnTrail').classList.toggle('off', !S.trail);

    var moving = (S.status === 'running' && !S.paused);
    $('#pathP').style.display = moving ? 'none' : '';
    $('#trailP').style.display = (moving && S.trail) ? '' : 'none';
    if(moving){
      ensureMotion();
    } else {
      stopMotion();
      if(S.status !== 'running'){
        $('#robotG').setAttribute('transform','translate('+f.robot.x+','+f.robot.y+')');
        $('#botInner').setAttribute('transform','rotate(0)');
        $('#trailP').setAttribute('stroke-dashoffset','');
      }
    }

    var z = zoneOf();
    $('#mapName').textContent = f.name + ' · ' + (S.zone==='all' ? '全部区域' : z.n + ' ' + z.a + '㎡');
    $('#mtAll').classList.toggle('on', S.zone === 'all');
    var zl = $('#zoneLayer');
    zl.style.pointerEvents = (S.mode === 'pin') ? 'none' : 'auto';
    zl.classList.toggle('dim', S.mode === 'pin');

    var show = S.pin && S.pin.floor===S.floor && S.mode==='pin';
    var pg = $('#pinG');
    if(show){
      pg.style.display = '';
      pg.setAttribute('transform','translate('+S.pin.x+','+S.pin.y+')');
      $('#pinR').setAttribute('r', 8 + S.rad*9);
    } else {
      pg.style.display = 'none';
    }
    $('#mapHint').classList.toggle('on', S.mode==='pin' && !show);
  }
  function bindMapTap(){
    $('#mapSvg').addEventListener('click', function(e){
      if(S.mode !== 'pin') return;
      var svg = $('#mapSvg');
      var pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      S.pin = { floor:S.floor, x:Math.max(16, Math.min(320, p.x)), y:Math.max(16, Math.min(304, p.y)) };
      S.pinLabel = '地图选点';
      renderMap();
      renderPinSel();
    });
  }

  function renderPinSel(){
    var has = !!(S.pin && S.pin.floor === S.floor);
    var el = $('#pinSel'); if(!el) return;
    el.classList.toggle('empty', !has);
    el.innerHTML = '<span>已选位置</span><b>' + (has
      ? FLOORS[S.floor].name + ' · ' + (S.pinLabel || '地图选点') + ' · 约 ' + pinSqm() + '㎡'
      : '还没有选点') + '</b>';
    $('#btnPinGo').disabled = !has;
    $('#btnPinGo').textContent = tkBusy() ? '加入队列' : '清扫此处';
  }

  /* ---------- 区域 / 参数 ---------- */
  function renderArea(){
    var f = FLOORS[S.floor], html = '';
    f.zones.forEach(function(z){
      html += '<polygon class="zone-shape' + (S.zone===z.k ? ' on' : '') + '" data-k="' + z.k + '" points="' + z.pts + '"/>';
      html += '<text class="zone-lb" x="' + z.lx + '" y="' + z.ly + '">' + z.n + '</text>';
    });
    $('#zoneLayer').innerHTML = html;
  }

  /* ---------- 其他设置 ---------- */
  function normalizeObstacleHeight(value){
    var height = parseFloat(value);
    if(!Number.isFinite(height)) return 7.5;
    return Math.min(10, Math.max(3, Math.round(height * 2) / 2));
  }
  function paintAdvanced(){
    var set = $('#advSet'), body = $('#advBody');
    if(set) set.classList.toggle('open', !!S.advOpen);
    if(body) body.style.display = S.advOpen ? '' : 'none';
    $$('.sw[data-adv]').forEach(function(x){
      var k = x.getAttribute('data-adv');
      x.classList.toggle('on', !!S.adv[k]);
      var card = x.closest('.dcard');
      if(card) card.classList.toggle('off', !S.adv[k]);
    });
    $('#advObsH').textContent = S.adv.obsHVal.toFixed(1) + ' cm';
  }

  var taskPresets = {
    sweepTab: {state:'sweepMode', options:[['std','默认'],['carpet','地毯吸尘'],['dust','静音尘推'],['spec','特殊场景']]},
    washTab: {state:'washMode', options:[['wstd','默认'],['wspec','特殊场景']]}
  };
  var speedOptions = [['eco','节能'],['std','标准'],['boost','强劲']];
  var waterOptions = [['low','低'],['mid','中'],['high','高']];
  var taskSettingIconPaths = {
    off: 'M9 5.7A7 7 0 0 1 18.3 15M15 18.3A7 7 0 0 1 5.7 9M4 4l16 16',
    brush: {
      eco: 'M11 4c-4.3 0-7 2.1-7 5 0 1.4 1 2.4 2.6 2.4C9.2 11.4 11 8.5 11 4ZM4 11l3.5-3.5M6 15h12a2 2 0 0 1 0 4H6a2 2 0 0 1 0-4Zm4 0 2 4m2-4 2 4',
      std: 'M6 9h12a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Zm2 0 3 6m2-6 3 6M2 12h2m16 0h2',
      boost: 'M9 9h11a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Zm2 0 3 6m2-6 3 6M3 7h4m-5 5h3m-2 5h4'
    },
    suction: {
      eco: 'M4 18h16v2H4zM12 5v9m-2-2 2 2 2-2',
      std: 'M4 18h16v2H4zM5 6c0 4 4 3 4 8m10-8c0 4-4 3-4 8m-8-2 2 2 2-2m2 0 2 2 2-2',
      boost: 'M4 18h16v2H4zM3 5h3l2 9m4-10v10m9-9h-3l-2 9M6 12l2 2 1-2m1 0 2 2 2-2m1 0 1 2 2-2'
    },
    water: {
      low: 'M12 8c1.6 2.2 4 4.7 4 7a4 4 0 1 1-8 0c0-2.3 2.4-4.8 4-7Z',
      mid: 'M12 3c2.5 3.7 6 7.4 6 11a6 6 0 1 1-12 0c0-3.6 3.5-7.3 6-11Zm-3 12c.2 1.5 1.2 2.5 2.4 2.8',
      high: 'M10 3c2.5 3.7 6 7.4 6 11a6 6 0 1 1-12 0c0-3.6 3.5-7.3 6-11Zm8 2c1.6 2.2 3 3.7 3 5.1 0 1.3-.8 2.3-2 2.7'
    }
  };
  var activeTaskSetting = null;

  function taskSettingOptions(key){
    if(key === 'obsHVal') return Array.from({length:15}, function(_, i){
      var cm = (3 + i / 2).toFixed(1);
      return [cm, cm + ' cm'];
    });
    return [['off','关闭']].concat(key === 'water' ? waterOptions : speedOptions);
  }
  function taskSettingValue(key){
    if(key === 'obsHVal') return S.adv.obsHVal.toFixed(1);
    return S.sw[key] ? S.lv[key] : 'off';
  }
  function taskSettingIcon(key, value){
    if(key === 'obsHVal') return '';
    var family = key === 'dustbrush' ? 'brush' : key;
    var path = value === 'off' ? taskSettingIconPaths.off : taskSettingIconPaths[family][value];
    return '<svg class="task-option-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"></path></svg>';
  }
  $$('[data-preset-group]').forEach(function(group){
    var preset = taskPresets[group.dataset.presetGroup];
    group.innerHTML = preset.options.map(function(option){
      return '<button type="button" data-preset="' + option[0] + '">' + option[1] + '</button>';
    }).join('');
    group.addEventListener('click', function(event){
      var button = event.target.closest('[data-preset]');
      if(!button) return;
      S[preset.state] = button.dataset.preset;
      renderCfg();
    });
  });
  function renderTaskSettings(){
    $$('[data-preset-group] [data-preset]').forEach(function(button){
      var preset = taskPresets[button.parentElement.dataset.presetGroup];
      button.setAttribute('aria-pressed', String(button.dataset.preset === S[preset.state]));
    });
    $$('[data-task-setting]').forEach(function(row){
      var key = row.dataset.taskSetting;
      var value = taskSettingOptions(key).find(function(option){ return option[0] === taskSettingValue(key); });
      row.querySelector('.task-setting-value').textContent = value ? value[1] : '';
    });
  }
  function closeTaskSetting(){
    var picker = $('#taskSettingPicker');
    picker.classList.remove('on');
    picker.inert = true;
    Array.from(picker.parentElement.children).forEach(function(child){ child.inert = child === picker; });
    activeTaskSetting?.focus({preventScroll:true});
    activeTaskSetting = null;
  }
  function openTaskSetting(row){
    activeTaskSetting = row;
    var key = row.dataset.taskSetting, value = taskSettingValue(key);
    $('#taskSettingTitle').textContent = (key === 'obsHVal' ? $('#advObsHTitle') : row.querySelector('.task-setting-label')).textContent;
    var options = $('#taskSettingOptions');
    options.innerHTML = taskSettingOptions(key).map(function(option){
      var selected = option[0] === value;
      return '<button type="button" class="task-setting-option" data-value="' + option[0] + '" aria-pressed="' + selected + '">'
        + '<span class="task-option-label">' + taskSettingIcon(key, option[0])
        + '<span>' + option[1] + (option[2] ? '<small>' + option[2] + '</small>' : '') + '</span></span>'
        + (selected ? '<svg class="task-option-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"></path></svg>' : '') + '</button>';
    }).join('');
    var picker = $('#taskSettingPicker');
    picker.classList.add('on');
    Array.from(picker.parentElement.children).forEach(function(child){ child.inert = child !== picker; });
    options.querySelector('[aria-pressed="true"]')?.focus();
  }
  $('#taskSettingOptions').addEventListener('click', function(event){
    var option = event.target.closest('[data-value]');
    if(!option || !activeTaskSetting) return;
    var key = activeTaskSetting.dataset.taskSetting, value = option.dataset.value;
    if(key === 'obsHVal'){
      S.adv.obsHVal = Number(value);
      paintAdvanced();
      closeTaskSetting();
      return;
    }
    S.sw[key] = value !== 'off';
    if(S.sw[key]) S.lv[key] = value;
    renderCfg();
    closeTaskSetting();
  });
  $('#taskSettingCancel').addEventListener('click', closeTaskSetting);
  $('#taskSettingPicker').addEventListener('click', function(event){
    if(event.target === this) closeTaskSetting();
  });
  $('#taskSettingPicker').addEventListener('keydown', function(event){
    if(event.key === 'Escape'){ event.preventDefault(); closeTaskSetting(); }
  });

  function renderCfg(){
    var lock = (S.status === 'fault');

    $$('#typeSeg button').forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-v') === S.type);
      b.classList.toggle('lock', lock && b.getAttribute('data-v') !== 'sweep');
    });
    $('#lockTip').classList.toggle('on', lock);
    $('#sweepPane').style.display = S.type === 'sweep' ? '' : 'none';
    $('#washPane').style.display = S.type === 'wash' ? '' : 'none';
    $$('#sweepPane .sp').forEach(function(p){
      p.style.display = p.getAttribute('data-p') === S.sweepMode ? '' : 'none';
    });
    $$('#washPane .sp').forEach(function(p){
      p.style.display = p.getAttribute('data-p') === S.washMode ? '' : 'none';
    });
    [['#specCards', S.spec], ['#washSpecCards', S.washSpec]].forEach(function(group){
      $$(group[0] + ' .scard').forEach(function(card){
        var selected = card.dataset.v === group[1];
        card.classList.toggle('on', selected);
        card.setAttribute('aria-pressed', String(selected));
      });
    });
    /* 模板载入时同步档位 / 开关状态 */
    renderTaskSettings();
    $$('.sw[data-key]').forEach(function(x){
      var k = x.getAttribute('data-key');
      x.classList.toggle('on', !!S.sw[k]);
      var card = x.closest('.dcard');
      if(card) card.classList.toggle('off', !S.sw[k]);
    });
    $$('#carpetSeg [data-carpet]').forEach(function(card){
      var selected = card.dataset.carpet === S.carpet;
      card.classList.toggle('on', selected);
      card.querySelector('.carpet-card-choice').setAttribute('aria-pressed', String(selected));
      card.querySelector('.carpet-settings').hidden = !selected;
    });
    paintAdvanced();
  }


  /* ---------- 清洁区域：地图列表 + 勾选 / 全选 / 拖拽排序 ---------- */
  function areaInfo(key){ return ZONE_DB[key] || null; }
  function mapOrderOf(mid){
    if(!S.mapOrder[mid]){
      var m = mapById(mid);
      S.mapOrder[mid] = m ? m.zones.map(function(z){ return zoneKey(mid, z.k); }) : [];
    }
    return S.mapOrder[mid];
  }
  var MLF = {floor:'all', kw:''};
  var selectedMap = '';
  var noMapsPreview = false;
  function availableMaps(){ return noMapsPreview ? [] : MAPS.filter(m => m.zones.length > 0); }
  function updateMapSelection(){
    $('#mlNext').toggleAttribute('data-unselected', !selectedMap);
    $('#mlNext').disabled = availableMaps().length === 0;
    $('#mlFloor').disabled = $('#mlNext').disabled;
    $$('#mlBody .ml-card').forEach(function(card){
      card.setAttribute('aria-pressed', String(card.dataset.m === selectedMap));
    });
  }
  function renderMapList(){
    var host = $('#mlBody'); if(!host) return;
    var kw = MLF.kw.toLowerCase();
    var maps = availableMaps();
    var list = maps.filter(function(m){
      if(MLF.floor !== 'all' && m.id !== MLF.floor) return false;
      if(kw && m.name.toLowerCase().indexOf(kw) < 0 && m.id.toLowerCase().indexOf(kw) < 0) return false;
      return true;
    });
    if(!list.length){
      host.innerHTML = maps.length
        ? '<div class="ml-empty"><b>未找到匹配的地图</b></div>'
        : '<div class="ml-empty" role="status"><b>暂无地图</b><span>请先在机器人端上传地图</span></div>';
      updateMapSelection();
      return;
    }
    host.innerHTML = list.map(function(m){
      return '<button type="button" class="ml-card" data-m="' + m.id + '"' + '>'
        + '<span class="ml-thumb"><img class="map-img ' + m.imgCls + '" src="assets/map-1f.jpg" alt="" draggable="false"></span>'
        + '<span class="ml-info"><b>' + m.name + '</b>'
        + '<small>' + m.total + '㎡</small>'
        + '</span>'
        + '<span class="ml-radio single-choice-dot" aria-hidden="true"></span></button>';
    }).join('');
    updateMapSelection();
  }
  var HOME_IC_SM = '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 4.5l8 7"/><path d="M6.5 10.5V19h11v-8.5"/></svg>';
  var DUMP_IC_SM = '<svg viewBox="0 0 24 24"><path d="M4 10l2 11h12l2-11M12 3v11m-4-4 4 4 4-4"/></svg>';
  var MAINT_IC_SM = '<svg viewBox="0 0 24 24"><path d="M10.5 4h3v6.5H20v3h-6.5V20h-3v-6.5H4v-3h6.5z"/></svg>';
  var areaStep = 0;
  function setAreaStep(step){
    areaStep = step;
    S.pickTab = ['area', 'order', 'points'][step];
    $('#apAreaList').scrollTop = 0;
    apzApply();
    renderPickList();
    document.dispatchEvent(new Event('pudulink-area-step'));
  }
  $('#apSortModes').addEventListener('click', function(e){
    const button = e.target.closest('button[data-sort]');
    if(!button || button.dataset.sort === S.areaSort) return;
    S.areaSort = button.dataset.sort;
    $('#apAreaList').scrollTop = 0;
    renderPickList();
    syncMapZones();
  });
  function renderPickStep(){
    $('#apFrame').dataset.sort = S.areaSort;
    $('#apSortModes').hidden = areaStep !== 1;
    $$('#apSortModes button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sort === S.areaSort)));
    $('#apSmartAreas').hidden = $('#apSmartHint').hidden = areaStep !== 1 || S.areaSort !== 'smart';
    $('#apFrame').dataset.pickTab = S.pickTab;
    $('#apPrev').hidden = areaStep === 0;
    $('#apSelCount').hidden = areaStep === 2;
    $('#apDone').textContent = areaStep === 2 ? '确认' : '下一步';
    $$('#apSteps li').forEach(function(item, index){
      item.classList.toggle('complete', index < areaStep);
      if(index === areaStep) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    $('#apOverviewHint').textContent = {
      area:'点击区域可勾选或取消，下一步可调整清洁顺序。',
      order:S.areaSort === 'smart' ? $('#apSmartHint').textContent : '',
      points:'点击地图上的点位进行选择。'
    }[S.pickTab];
    $('#apSelBar').hidden = S.pickTab !== 'area';
    $('#apCheckAll').hidden = S.pickTab !== 'area';
    $('#apPickedList').hidden = areaStep !== 1 || S.areaSort !== 'custom';
    $('#apAreaListItems').hidden = areaStep === 1;
  }
  function selectAreaPoint(type, id){
    var key = S.pickMap + ':' + id;
    if(type === 'home'){
      S.pointSel.home = [key];
    } else S.pointSel[type] = S.pointSel[type] === key ? '' : key;
    renderPickList();
  }
  function syncPointSel(){
    $$('#apFrame .ap-pt').forEach(function(g){
      var type = g.getAttribute('data-pt'), pid = g.getAttribute('data-pid');
      const key = S.pickMap + ':' + pid;
      g.classList.toggle('on', type === 'home' ? S.pointSel.home.includes(key) : S.pointSel[type] === key);
    });
  }
  function matchingAreaKeys(){
    var query = $('#apSearch').value.trim().toLowerCase();
    return mapOrderOf(S.pickMap).filter(function(key){
      return !query || areaInfo(key).z.n.toLowerCase().includes(query);
    });
  }
  function setAreaSheetState(state){
    var screen = $('#sAreaPick');
    var stage = $('#apStage');
    var grip = $('#apSheetGrip');
    screen.dataset.sheetState = state;
    stage.inert = state === 'expanded';
    grip.setAttribute('aria-expanded', String(state !== 'overview'));
    grip.setAttribute('aria-label', {
      overview:'展开区域面板',
      split:'上拉展开区域，下拉全览地图',
      expanded:'下拉显示地图'
    }[state]);
    apzApply();
  }
  function renderPickList(){
    var host = $('#apAreaListItems'); if(!host) return;
    var m = mapById(S.pickMap); if(!m) return;
    renderPickStep();
    if(areaStep === 2){
      var summaries = [];
      host.innerHTML = ['home', 'dump', 'maint'].map(function(type){
        var home = type === 'home';
        var dump = type === 'dump';
        if(dump && !m.dump?.length) return '';
        var title = home ? '返航点' : dump ? '自倾倒工作站' : '维护点';
        var points = m[type] || [];
        var selected = points.filter(function(point){
          const key = m.id + ':' + point.id;
          return home ? S.pointSel.home.includes(key) : S.pointSel[type] === key;
        });
        summaries.push(title + '：' + (selected[0]?.n || '未选择'));
        var rows = points.map(function(point){
          var on = selected.includes(point);
          return '<button type="button" class="area-item pt-item' + (on ? ' on' : '') + '" data-pt="' + type + '" data-pid="' + point.id + '" aria-pressed="' + on + '">'
            + '<span class="pt-dot ' + type + '">' + (home ? HOME_IC_SM : dump ? DUMP_IC_SM : MAINT_IC_SM) + '</span>'
            + '<span class="ai-name"><b>' + point.n + '</b></span>'
            + '<span class="pt-radio' + (on ? ' on' : '') + '"></span></button>';
        }).join('');
        if(home && !rows) rows = '<p class="ap-empty">暂无可用返航点</p>';
        return '<section class="ap-point-group"><h3>' + title + (home ? '' : '（非必选）') + '</h3>' + rows + '</section>';
      }).join('');
      var summary = summaries.join(' · ');
      $('#apOverviewSummary').textContent = summary;
      syncPointSel();
      return;
    }
    var keys = matchingAreaKeys();
    var active = document.activeElement;
    var pickedList = $('#apPickedList');
    var sorting = areaStep === 1;
    var focusList = pickedList.contains(active) ? pickedList : host;
    var focusedKey = focusList.contains(active) ? active.closest('[data-k]')?.dataset.k : null;
    function areaRow(key, allowReorder){
      var a = areaInfo(key);
      var rank = S.areas.indexOf(key) + 1;
      var rankMarkup = rank ? '<span class="ai-rank" aria-label="清洁顺序 ' + rank + '">' + rank + '</span>' : '';
      var nameMarkup = '<span class="ai-name"><b>' + a.z.n + '</b><small>' + a.area + ' m²</small></span>';
      var choice = allowReorder
        ? '<div class="ap-picked-row-info">' + rankMarkup + nameMarkup + '</div>'
        : '<label class="ap-choice-label"><span class="ai-ck ap-area-choice"><input type="checkbox"' + (rank ? ' checked' : '') + ' aria-label="' + a.z.n + '"></span>' + nameMarkup + '</label>';
      return '<div class="area-item' + (rank ? ' on' : '') + '" data-k="' + key + '">' + choice
        + (rank && allowReorder && S.areas.length > 1 ? '<button type="button" class="ai-drag" aria-label="调整 ' + a.z.n + ' 的顺序，可用上下方向键" title="拖拽或用上下方向键调整">☰</button>' : '')
        + '</div>';
    }
    const smartAreas = $('#apSmartAreas');
    if(!smartAreas.hidden){
      const selected = new Set(S.areas);
      smartAreas.innerHTML = mapOrderOf(S.pickMap).filter(key => selected.has(key)).map(key => {
        const a = areaInfo(key);
        return '<div role="listitem" class="area-item on"><span class="ai-name"><b>' + escapeScheduleText(a.z.n) + '</b><small>' + a.area + ' m²</small></span></div>';
      }).join('');
    }
    pickedList.innerHTML = sorting && S.areaSort === 'custom'
      ? S.areas.map(function(key){ return areaRow(key, true); }).join('') || '<p class="ap-empty">暂无已选区域</p>'
      : '';
    host.innerHTML = sorting ? '' : keys.map(function(key){ return areaRow(key, false); }).join('')
      || '<p class="ap-empty">未找到匹配的区域</p>';
    if(focusedKey){
      var selector = '[data-k="' + focusedKey + '"] ' + (focusList === pickedList ? '.ai-drag' : 'input');
      (focusList.querySelector(selector) || (sorting ? $('#apDone') : null))?.focus({preventScroll:true});
    }
    var all = $('#apAll');
    var matchedSelected = keys.filter(function(key){ return S.areas.includes(key); }).length;
    all.disabled = !keys.length;
    all.checked = keys.length > 0 && matchedSelected === keys.length;
    all.indeterminate = matchedSelected > 0 && matchedSelected < keys.length;
    var estimate = S.areas.length ? estOf(S) : {sqm:0};
    var summary = '已选 ' + S.areas.length + ' 个区域 · ' + estimate.sqm + ' m²';
    $('#apSelCount').textContent = summary;
    $('#apOverviewSummary').textContent = summary;
    syncPointSel();
  }
  function refreshPick(){ renderPickList(); renderMapList(); syncMapZones(); syncPointSel(); renderCfg(); }
  function syncMapZones(){
    $$('#apFrame .fm-zone').forEach(function(p){
      p.classList.toggle('on', S.areas.indexOf(p.getAttribute('data-k')) >= 0);
    });
    $$('#apFrame .area-map-rank').forEach(function(badge){
      var rank = S.areas.indexOf(badge.dataset.k) + 1;
      badge.classList.toggle('on', rank > 0);
      badge.querySelector('text').textContent = rank || '';
    });
  }
  function renderPickMap(){
    var m = mapById(S.pickMap); if(!m) return;
    var src = FLOORS[m.src];
    if(!src){ $('#apStage').style.display = 'none'; return; }
    $('#apStage').style.display = '';
    var drawableZones = m.zones.filter(function(z){ return z.pts; });
    var zs = drawableZones.map(function(z){
      var key = zoneKey(m.id, z.k);
      return '<polygon class="fm-zone" data-k="' + key + '" points="' + z.pts + '"/>'
        + '<text class="zone-lb" x="' + z.lx + '" y="' + z.ly + '">' + z.n + '</text>';
    }).join('');
    var ranks = drawableZones.map(function(z){
      return '<g class="area-map-rank" data-k="' + zoneKey(m.id, z.k) + '" transform="translate(' + z.lx + ',' + (z.ly - 16) + ')" aria-hidden="true">'
        + '<circle r="10"/><text y=".35em"></text></g>';
    }).join('');
    /* 返航点 / 维护点标记 */
    var HOME_IC = '<path class="pt-ic" d="M-3.4 .4 L0 -2.8 L3.4 .4 M-2.2 -.4 V3 H2.2 V-.4"/>';
    var STATION_IC = '<path class="pt-ic" d="M-3.5 -3 H3.5 V3 H-3.5 Z M-3.5 0 H3.5"/>';
    var CUSTOM_IC = '<path class="pt-ic" d="M-3 4 V-4 H3 L1.4 -1 H-3"/>';
    var MAINT_IC = '<path class="pt-ic" d="M-1.2 -3 H1.2 V-1.2 H3 V1.2 H1.2 V3 H-1.2 V1.2 H-3 V-1.2 H-1.2 Z"/>';
    var mk = '';
    (m.home || []).forEach(function(p){
      mk += '<g class="ap-pt home" data-pt="home" data-pid="' + p.id + '" transform="translate(' + p.x + ',' + p.y + ')">'
        + '<circle class="pt-ring" r="12"/><circle class="pt-core" r="8"/>' + (p.kind === 'station' ? STATION_IC : p.kind === 'custom' ? CUSTOM_IC : HOME_IC)
        + '<text class="pt-lb" y="21">' + p.n + '</text></g>';
    });
    (m.dump || []).forEach(function(p){
      mk += '<g class="ap-pt dump" data-pt="dump" data-pid="' + p.id + '" transform="translate(' + p.x + ',' + p.y + ')">'
        + '<circle class="pt-ring" r="12"/><circle class="pt-core" r="8"/><path class="pt-ic" d="M-4 0l1 4h6l1-4M0-4v5m-2-2 2 2 2-2"/>'
        + '<text class="pt-lb" y="21">' + p.n + '</text></g>';
    });
    (m.maint || []).forEach(function(p){
      mk += '<g class="ap-pt maint" data-pt="maint" data-pid="' + p.id + '" transform="translate(' + p.x + ',' + p.y + ')">'
        + '<circle class="pt-ring" r="12"/><circle class="pt-core" r="8"/>' + MAINT_IC
        + '<text class="pt-lb" y="21">' + p.n + '</text></g>';
    });
    $('#apFrame').innerHTML = '<div class="ap-zoom" id="apZoom">'
      + '<img class="map-img ' + m.imgCls + '" src="assets/map-1f.jpg" alt="' + m.name + '" draggable="false">'
      + '<svg viewBox="0 0 336 320" preserveAspectRatio="none"><g>' + zs + '</g>'
      + '<g transform="translate(' + src.robot.x + ',' + src.robot.y + ')">'
      + '<circle r="22" fill="url(#botHalo)"/><circle r="14" fill="#fff" stroke="rgba(18,32,58,.10)"/>'
      + '<rect x="-7" y="-7" width="14" height="14" rx="4" fill="#12203a"/>'
      + '<rect x="-3.5" y="-3.5" width="7" height="7" rx="2" fill="#4d8cff"/></g>'
      + '<g>' + mk + '</g><g>' + ranks + '</g></svg></div>';
    APZ = {z:1, x:0, y:0, moved:false};
    apzApply();
    syncMapZones();
    syncPointSel();
  }
  function renderAreaList(){
    var val = $('#areaEntryVal'), entry = $('#btnSetArea');
    $('#taskAreaHeading').hidden = S.mode !== 'normal';
    $('#taskModeHeading').hidden = S.mode !== 'normal';
    if(entry) entry.style.display = (S.mode === 'normal') ? '' : 'none';
    if(val) val.textContent = areaSelText();
    var thumb = $('#areaEntryThumb');
    var map = S.areas.length ? mapById(S.areaMap) : null;
    thumb.hidden = !map;
    thumb.className = 'map-img' + (map ? ' ' + map.imgCls : '');
    renderPickList();
  }
  /* 「设置清洁区域」回显：已选地图则展示「地图名 · N 个区域」，未选则为空态 */
  function areaSelText(){
    var m = S.areaMap ? mapById(S.areaMap) : null;
    if(!m) return '未选择区域';
    var n = S.areas ? S.areas.length : 0;
    return n ? ('已选：' + m.name + ' · ' + n + ' 个区域') : '未选择区域';
  }
  function updateAreaSelection(keys, on){
    var selected = new Set(S.areas);
    keys.forEach(function(key){
      if(on) selected.add(key);
      else selected.delete(key);
    });
    S.areas = Array.from(selected);
    refreshPick();
  }
  function toggleArea(key, force){
    updateAreaSelection([key], typeof force === 'boolean' ? force : !S.areas.includes(key));
  }
  function toggleAll(on){
    updateAreaSelection(matchingAreaKeys(), on);
  }
  function openMapList(previousMap){
    selectedMap = availableMaps().length ? previousMap || S.areaMap || '' : '';
    MLF = {floor:'all', kw:''};
    syncFloorMenu();
    closeFloorMenu();
    var inp = $('#mlSearch'); if(inp){ inp.value = ''; var box = inp.closest('.tk-search'); if(box) box.classList.remove('has-val'); }
    renderMapList();
    only('sMapList');
    var list = $('#mlBody');
    list.scrollTop = 0;
    var card = list.querySelector('.ml-card[aria-pressed="true"]');
    if(!card) return;
    var viewport = list.getBoundingClientRect();
    var bounds = card.getBoundingClientRect();
    if(bounds.top >= viewport.top && bounds.bottom <= viewport.bottom) return;
    var scale = viewport.height / list.clientHeight || 1;
    list.scrollTop += (bounds.bottom - viewport.bottom) / scale + 8;
    card.focus({preventScroll:true});
  }
  /* ---------- 地图缩放：+/− 按钮、滚轮、拖动平移 ---------- */
  var APZ = {z:1, x:0, y:0, moved:false};
  function apzApply(){
    var el = $('#apZoom'); if(!el) return;
    var fr = $('#apFrame');
    var w = fr ? fr.clientWidth : 358, h = fr ? fr.clientHeight : 260;
    APZ.x = Math.min(0, Math.max((1 - APZ.z) * w, APZ.x));
    APZ.y = Math.min(0, Math.max((1 - APZ.z) * h, APZ.y));
    el.style.transform = 'translate(' + APZ.x + 'px,' + APZ.y + 'px) scale(' + APZ.z + ')';
  }
  function apzSet(z){
    APZ.z = Math.min(3.6, Math.max(1, z));
    apzApply();
  }
  var areaBeforePick;
  function openAreaPick(mid){
    var map = mapById(mid) || MAPS[0];
    if(!map.zones.length){ toast(map.name + '没有清洁区域'); return; }
    areaBeforePick = captureArea();
    areaStep = 0;
    S.pickTab = 'area';
    $('#apSearch').value = '';
    $('#apAreaList').scrollTop = 0;
    S.pickMap = map.id;
    /* 默认全选时，按列表顺序初始化自定义排序。 */
    if(S.areaMap !== S.pickMap){
      S.areaMap = S.pickMap;
      S.areaSort = 'smart';
      S.areas = mapOrderOf(S.pickMap).slice();
    }
    ['home','dump','maint'].forEach(function(type){
      var points = map[type] || [];
      const keys = points.map(point => map.id + ':' + point.id);
      if(type === 'home'){
        const saved = [].concat(S.pointSel.home || []).filter(key => keys.includes(key));
        S.pointSel.home = saved.length ? saved.slice(0, 1) : keys.slice(0, 1);
      } else if(!keys.includes(S.pointSel[type])) S.pointSel[type] = '';
    });
    renderPickMap();
    setAreaSheetState('split');
    $('#apFrame').dataset.pickTab = S.pickTab;
    only('sAreaPick');
    renderPickList();
  }
  function syncFloorMenu(){
    $$('#mlFloorMenu button').forEach(function(button){
      var selected = button.dataset.floor === MLF.floor;
      button.classList.toggle('on', selected);
      button.setAttribute('aria-pressed', String(selected));
      if(selected) $('#mlFloor').textContent = button.textContent;
    });
  }
  function closeFloorMenu(){
    $('#mlFloorMenu').classList.remove('on');
    $('#mlFloor').setAttribute('aria-expanded', 'false');
  }
  (function bindAreaFlow(){
    /* 入口与地图卡片改用事件委托：节点被重建 / 重绘后依然可点 */
    document.addEventListener('click', function(e){
      if(!e.target || !e.target.closest) return;
      if(e.target.closest('#btnSetArea')){ openMapList(); return; }
      var c = e.target.closest('#mlBody .ml-card');
      if(c){
        var map = mapById(c.dataset.m);
        if(!map.zones.length){ toast(map.name + '没有清洁区域'); return; }
        selectedMap = selectedMap === c.dataset.m ? '' : c.dataset.m;
        updateMapSelection();
      }
    });
    var floorTrigger = $('#mlFloor'), floorMenu = $('#mlFloorMenu');
    var floors = new Set(['all'].concat(MAPS.map(function(map){ return map.id; })));
    floors.forEach(function(floor){
      var button = document.createElement('button');
      button.type = 'button';
      button.dataset.floor = floor;
      button.textContent = floor === 'all' ? '全部楼层' : floor;
      floorMenu.appendChild(button);
    });
    floorTrigger.addEventListener('click', function(){
      if(floorMenu.classList.contains('on')){ closeFloorMenu(); return; }
      floorMenu.classList.add('on');
      floorTrigger.setAttribute('aria-expanded', 'true');
      floorMenu.querySelector('.on')?.focus();
    });
    document.addEventListener('click', function(e){
      if(!e.target.closest('.ml-floor')) closeFloorMenu();
    });
    $('#sMapList').addEventListener('keydown', function(e){
      if(e.key !== 'Escape' || !floorMenu.classList.contains('on')) return;
      closeFloorMenu();
      floorTrigger.focus();
    });
    $('#mlSearch').addEventListener('input', function(){
      MLF.kw = this.value.trim();
      var box = this.closest('.tk-search'); if(box) box.classList.toggle('has-val', !!MLF.kw);
      renderMapList();
    });
    $('#mlSClear').addEventListener('click', function(){
      MLF.kw = '';
      var inp = $('#mlSearch'); if(inp){ inp.value = ''; inp.focus(); var box = inp.closest('.tk-search'); if(box) box.classList.remove('has-val'); }
      renderMapList();
    });
    floorMenu.addEventListener('click', function(e){
      var option = e.target.closest('button[data-floor]');
      if(!option) return;
      MLF.floor = option.dataset.floor;
      syncFloorMenu();
      closeFloorMenu();
      floorTrigger.focus();
      renderMapList();
    });
    $('#mlNext').addEventListener('click', function(){
      if(!selectedMap){ toast('请先选择地图'); return; }
      openAreaPick(selectedMap);
    });
    $('#mlBack').addEventListener('click', function(){ only('sCreate'); renderAreaList(); renderCfg(); });
    $('#apBack').addEventListener('click', function(){
      if(areaBeforePick) restoreArea(areaBeforePick);
      areaBeforePick = null;
      openMapList(S.pickMap);
    });
    $('#apPrev').addEventListener('click', function(){ setAreaStep(areaStep - 1); });
    $('#apDone').addEventListener('click', function(){
      if(areaStep === 2 && !requireRobotOnline()) return;
      if(!S.areas.length){ toast('请至少选择一个清洁区域'); return; }
      if(areaStep < 2){ setAreaStep(areaStep + 1); return; }
      if(!S.pointSel.home.length){ if($('#sAreaPick').dataset.sheetState === 'overview') setAreaSheetState('split'); $('#apAreaList').scrollTop = 0; toast('请选择返航点'); return; }
      areaBeforePick = null;
      var m = mapById(S.pickMap);
      S.floor = m.src;
      var selected = areaInfo(S.areas[0]);
      S.zone = S.areas.length === 1 && selected && FLOORS[S.floor].zones.some(function(zone){ return zone.k === selected.k; }) ? selected.k : 'all';
      only('sCreate'); renderAreaList(); renderCfg();
    });
    var sheetGrip = $('#apSheetGrip'), sheet = $('#apSheet'), sheetDrag = null;
    var swallowGripClick = false;
    sheetGrip.addEventListener('click', function(){
      if(swallowGripClick) return;
      var state = $('#sAreaPick').dataset.sheetState;
      setAreaSheetState(state === 'split' ? 'expanded' : 'split');
    });
    sheetGrip.addEventListener('pointerdown', function(e){
      if(e.button !== 0 || sheetDrag) return;
      var state = $('#sAreaPick').dataset.sheetState;
      sheetDrag = {id:e.pointerId, start:e.clientY, state:state};
      sheetGrip.setPointerCapture(e.pointerId);
    });
    sheetGrip.addEventListener('pointermove', function(e){
      if(sheetDrag?.id !== e.pointerId) return;
      var delta = e.clientY - sheetDrag.start;
      if(Math.abs(delta) < 5 && !sheet.classList.contains('dragging')) return;
      var height = $('#apStage').offsetHeight;
      sheet.classList.add('dragging');
      if(sheetDrag.state !== 'overview'){
        var offset = (sheetDrag.state === 'expanded' ? -height : -8) + delta;
        sheet.style.marginTop = Math.max(-height, Math.min(height, offset)) + 'px';
      }
    });
    function endSheetDrag(e){
      if(sheetDrag?.id !== e.pointerId) return;
      var delta = e.clientY - sheetDrag.start;
      var moved = sheet.classList.contains('dragging');
      if(moved){
        swallowGripClick = true;
        setTimeout(function(){ swallowGripClick = false; }, 0);
      }
      if(e.type === 'pointerup' && Math.abs(delta) >= 28){
        var stops = ['expanded','split','overview'];
        var index = stops.indexOf(sheetDrag.state) + (delta > 0 ? 1 : -1);
        setAreaSheetState(stops[Math.max(0, Math.min(stops.length - 1, index))]);
      }
      sheetDrag = null;
      sheet.classList.remove('dragging');
      sheet.style.removeProperty('margin-top');
    }
    sheetGrip.addEventListener('pointerup', endSheetDrag);
    sheetGrip.addEventListener('pointercancel', endSheetDrag);
    $('#apSearch').addEventListener('input', function(){
      renderPickList();
    });
    $('#apAll').addEventListener('change', function(e){ toggleAll(!!e.target.checked); });
    $('#sAreaPick').addEventListener('change', function(e){
      var cb = e.target.closest('input[type=checkbox]'); if(!cb) return;
      var row = cb.closest('.area-item'); if(!row) return;
      toggleArea(row.getAttribute('data-k'), cb.checked);
    });
    var overlapDialog = $('#apOverlapDialog');
    var overlapOptions = $('#apOverlapOptions');
    var overlapSelectionSnapshot;
    const overlapGrip = $('#apOverlapGrip');
    let overlapStops, overlapDrag, overlapIndex, skipOverlapClick;
    function sizeOverlap(height){
      overlapDialog.style.setProperty('--ap-overlap-height', height + 'px');
    }
    function snapOverlap(index){
      overlapIndex = Math.max(0, Math.min(2, index));
      const compact = overlapIndex === 0;
      overlapDialog.classList.toggle('compact', compact);
      overlapGrip.setAttribute('aria-expanded', String(!compact));
      overlapGrip.setAttribute('aria-label', compact ? '展开候选面板' : '收起候选面板');
      sizeOverlap(overlapStops[overlapIndex]);
    }
    overlapGrip.addEventListener('pointerdown', function(e){
      if(e.button !== 0 || !e.isPrimary) return;
      skipOverlapClick = false;
      overlapGrip.setPointerCapture(e.pointerId);
      overlapDrag = {id:e.pointerId, y:e.clientY, scale:overlapDialog.getBoundingClientRect().width / overlapDialog.offsetWidth || 1};
    });
    function moveOverlap(e){
      if(!overlapDrag || overlapDrag.id !== e.pointerId) return;
      const delta = (overlapDrag.y - e.clientY) / overlapDrag.scale;
      if(Math.abs(delta) > 5) skipOverlapClick = true;
      if(skipOverlapClick){
        const height = Math.max(overlapStops[0], Math.min(overlapStops[2], overlapStops[overlapIndex] + delta));
        overlapDialog.classList.toggle('compact', height < 145);
        sizeOverlap(height);
      }
      if(e.type !== 'pointermove'){
        overlapDrag = null;
        snapOverlap(overlapIndex + (e.type === 'pointerup' && Math.abs(delta) >= 20 ? Math.sign(delta) : 0));
      }
    }
    ['pointermove','pointerup','pointercancel'].forEach(type => overlapGrip.addEventListener(type, moveOverlap));
    overlapGrip.addEventListener('click', function(e){
      if(!e.detail || !skipOverlapClick) snapOverlap(overlapIndex ? 0 : 1);
      skipOverlapClick = false;
    });
    function closeAreaOverlap(restoreFocus = true){
      overlapDrag = null;
      overlapDialog.classList.remove('on', 'compact');
      overlapDialog.style.removeProperty('--ap-overlap-height');
      overlapDialog.inert = true;
      $('#apOverlapHighlight')?.remove();
      $$('#apFrame .overlap-candidate').forEach(function(zone){
        zone.classList.remove('overlap-candidate');
      });
      overlapSelectionSnapshot = null;
      if(restoreFocus) $('#apSheetGrip').focus({preventScroll:true});
    }
    function cancelAreaOverlap(){
      if(!overlapSelectionSnapshot) return;
      S.areas = overlapSelectionSnapshot;
      closeAreaOverlap();
      refreshPick();
    }
    function syncOverlapSelection(){
      $$('#apOverlapOptions input').forEach(function(checkbox){
        checkbox.checked = S.areas.includes(checkbox.dataset.areaKey);
        var outline = $$('#apOverlapHighlight polygon').find(function(zone){
          return zone.dataset.k === checkbox.dataset.areaKey;
        });
        outline?.classList.toggle('on', checkbox.checked);
      });
    }
    function openAreaOverlap(zones, point){
      var areaScreen = $('#sAreaPick');
      if(areaScreen.dataset.sheetState !== 'overview'){
        var screenBounds = areaScreen.getBoundingClientRect();
        var sheetTop = $('#apSheet').getBoundingClientRect().top;
        var scale = screenBounds.height / areaScreen.offsetHeight || 1;
        overlapDialog.style.setProperty('--ap-overlap-height', (screenBounds.bottom - sheetTop) / scale + 'px');
      }
      overlapSelectionSnapshot = S.areas.slice();
      $('#apOverlapHighlight')?.remove();
      overlapOptions.replaceChildren();
      var namespace = 'http://www.w3.org/2000/svg';
      var highlight = document.createElementNS(namespace, 'g');
      highlight.id = 'apOverlapHighlight';
      highlight.setAttribute('aria-hidden', 'true');
      zones.forEach(function(zone){
        var key = zone.dataset.k;
        zone.classList.add('overlap-candidate');
        var outline = document.createElementNS(namespace, 'polygon');
        outline.dataset.k = key;
        outline.setAttribute('points', zone.getAttribute('points'));
        highlight.append(outline);
        var row = document.createElement('label');
        var checkbox = document.createElement('input');
        var name = document.createElement('span');
        var area = document.createElement('small');
        checkbox.type = 'checkbox';
        checkbox.dataset.areaKey = key;
        row.className = 'task-setting-option ap-overlap-option';
        name.className = 'ap-overlap-name';
        name.textContent = areaInfo(key).z.n;
        area.textContent = areaInfo(key).area + ' m²';
        name.append(area);
        var choice = document.createElement('span');
        choice.className = 'ap-area-choice';
        choice.append(checkbox);
        row.append(name, choice);
        overlapOptions.append(row);
      });
      var parent = zones[0].parentElement;
      var position = point.matrixTransform(parent.getScreenCTM().inverse());
      var marker = document.createElementNS(namespace, 'circle');
      marker.setAttribute('cx', position.x);
      marker.setAttribute('cy', position.y);
      marker.setAttribute('r', 4);
      highlight.append(marker);
      parent.append(highlight);
      syncOverlapSelection();
      overlapDialog.inert = false;
      overlapDialog.classList.add('on');
      const initial = overlapDialog.offsetHeight;
      const available = initial + $('#apStage').offsetHeight;
      overlapStops = [overlapGrip.offsetHeight + overlapDialog.querySelector('.sh-h').offsetHeight + 10, Math.min(initial, available - 40), available];
      snapOverlap(1);
      overlapOptions.querySelector('input').focus({preventScroll:true});
    }
    overlapOptions.addEventListener('change', function(event){
      var option = event.target.closest('[data-area-key]');
      if(!option) return;
      toggleArea(option.dataset.areaKey, option.checked);
      syncOverlapSelection();
    });
    $('#apOverlapDone').addEventListener('click', closeAreaOverlap);
    $('#apOverlapCancel').addEventListener('click', cancelAreaOverlap);
    document.addEventListener('click', function(event){
      if(APZ.moved && event.target.closest('#apStage')){
        APZ.moved = false;
        event.stopPropagation();
        return;
      }
    }, true);
    overlapDialog.addEventListener('keydown', function(event){
      if(event.key === 'Escape') cancelAreaOverlap();
    });
    document.addEventListener('pudulink-screen', function(){
      if(!overlapDialog.inert) closeAreaOverlap(false);
    });
    $('#apFrame').addEventListener('click', function(e){
      if(APZ.moved){ APZ.moved = false; return; }
      if(!overlapDialog.inert) return;
      /* 点位仅在设置点位步骤可选。 */
      var pt = e.target.closest('.ap-pt');
      if(pt){
        var type = pt.getAttribute('data-pt'), pid = pt.getAttribute('data-pid');
        if(areaStep !== 2) return;
        selectAreaPoint(type, pid);
        return;
      }
      /* 清洁区域多边形：仅在选择区域步骤可选 */
      if(S.pickTab !== 'area') return;
      var z = e.target.closest('.fm-zone'); if(!z) return;
      var point = new DOMPoint(e.clientX, e.clientY);
      var zones = $$('#apFrame .fm-zone').filter(function(zone){
        var matrix = zone.getScreenCTM();
        return zone === z || (matrix && zone.isPointInFill(point.matrixTransform(matrix.inverse())));
      });
      if(zones.length > 1) openAreaOverlap(zones, point);
      else toggleArea(z.dataset.k);
    });
    /* 点位列表：返航点必选，维护点和自倾倒工作站可取消 */
    $('#apAreaListItems').addEventListener('click', function(e){
      var row = e.target.closest('.pt-item'); if(!row) return;
      var type = row.getAttribute('data-pt'), pid = row.getAttribute('data-pid');
      if(areaStep !== 2) return;
      selectAreaPoint(type, pid);
    });
    /* 缩放控件 / 滚轮 / 拖动平移 */
    $('#apStage').addEventListener('wheel', function(e){
      e.preventDefault();
      apzSet(APZ.z + (e.deltaY < 0 ? 0.4 : -0.4));
    }, {passive:false});
    (function(){
      var st = $('#apStage'), drag = null, pinch = null;
      var pointers = new Map();
      function distance(){
        var pair = Array.from(pointers.values());
        return Math.hypot(pair[0].clientX - pair[1].clientX, pair[0].clientY - pair[1].clientY);
      }
      st.addEventListener('pointerdown', function(e){
        if(e.button !== 0) return;
        pointers.set(e.pointerId, e);
        if(pointers.size === 1){
          APZ.moved = false;
          drag = {x:e.clientX, y:e.clientY, ox:APZ.x, oy:APZ.y};
        } else if(pointers.size === 2){
          pinch = {distance:Math.max(1, distance()), zoom:APZ.z};
          drag = null;
          APZ.moved = true;
        }
      });
      st.addEventListener('pointermove', function(e){
        if(!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, e);
        if(pinch && pointers.size >= 2){
          apzSet(pinch.zoom * distance() / pinch.distance);
          return;
        }
        if(!drag || APZ.z <= 1) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if(!APZ.moved && Math.abs(dx) + Math.abs(dy) <= 8) return;
        APZ.moved = true;
        if(!st.hasPointerCapture(e.pointerId)) st.setPointerCapture(e.pointerId);
        APZ.x = drag.ox + dx; APZ.y = drag.oy + dy;
        apzApply();
      });
      function up(e){
        if(!pointers.delete(e.pointerId)) return;
        if(pointers.size >= 2){
          pinch = {distance:Math.max(1, distance()), zoom:APZ.z};
          return;
        }
        pinch = null;
        if(pointers.size) return;
        drag = null;
      }
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    })();
    /* 仅在已选区域分组内排序。 */
    var list = $('#apPickedList');
    list.addEventListener('keydown', function(e){
      var handle = e.target.closest('.ai-drag');
      var offset = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
      if(!handle || !offset) return;
      e.preventDefault();
      var key = handle.closest('[data-k]').dataset.k;
      var from = S.areas.indexOf(key), to = from + offset;
      if(to < 0 || to >= S.areas.length) return;
      S.areas.splice(from, 1);
      S.areas.splice(to, 0, key);
      refreshPick();
      list.querySelector('[data-k="' + key + '"] .ai-drag').focus();
    });
    bindSortDrag('#apPickedList', '.area-item', function(rows){
      S.areas = rows.map(function(row){ return row.dataset.k; });
      refreshPick();
    });
  })();

  /* ---------- 提示条 / 运行 ---------- */
  function renderAlert(){
    var running = (S.status === 'running');
    $('#alertRun').classList.add('hide');
    $('#alertFault').classList.toggle('hide', S.status !== 'fault');
    if(running){
      $('#runTitle').textContent = (S.paused ? '已暂停 ' : '正在执行 ') + S.taskLabel;
      $('#runSub').textContent = '已完成 ' + Math.round(S.progress) + '% · 剩余 ' + leftMin() + ' 分钟';
      $('#runProg').style.width = S.progress + '%';
      $('#btnPauseTop').textContent = S.paused ? '继续' : '暂停';
    }
  }

  function renderRun(){
    if(curScreen === 'sTaskProgress') renderTaskProgress();
    var pct = Math.round(S.progress);
    $('#runPct').textContent = pct + '%';
    $('#runArc').setAttribute('stroke-dashoffset', (163.4*(1-S.progress/100)).toFixed(1));
    $('#runArc').style.stroke = (S.paused || S.status==='fault') ? '#ff8a1f' : '#0a72ff';
    $('#rpArea').textContent = Math.round(S.taskArea*S.progress/100) + ' ㎡';
    $('#rpLeft').textContent = leftMin() + ' 分钟';
    $('#rpWater').textContent = Math.round(S.taskWater*S.progress/100) + '%';
    $('#runTaskName').textContent = S.taskLabel;
    var paused = S.paused || S.status==='fault';
    $('#runPill').className = 'pill ' + (paused ? 'pause' : 'run');
    $('#runPillT').textContent = paused ? '已暂停' : '执行中';
    $('#pauseT').textContent = S.paused ? '继续任务' : '暂停任务';
    $('#runMeta').textContent = S.status==='fault'
      ? '因污水箱已满暂停 · 处理后自动继续'
      : '13:02 开始 · 预计 13:44 完成';
  }

  var runDetailOpen = false;
  function renderLiveStrip(){
    var el = $('#liveStrip'); if(!el) return;
    var busy = tkBusy();
    el.style.display = busy ? '' : 'none';
    var tip = $('#csBusyTip'); if(tip) tip.style.display = busy ? '' : 'none';
    if(!busy) return;
    var p = Math.max(0, Math.min(100, S.progress));
    $('#liveMin').textContent = Math.round(S.taskMin * p / 100);
    $('#liveArea').textContent = Math.round(S.taskArea * p / 100);
    $('#liveFill').style.width = p + '%';
    el.style.setProperty('--p', p + '%');
    var paused = S.paused || S.status === 'fault';
    var tag = $('#liveTag');
    tag.classList.toggle('pause', paused);
    tag.innerHTML = '<i></i>' + (S.status === 'fault' ? '需处理' : (paused ? '已暂停' : '执行中'));
  }

  /* 底部常驻操作栏：常规显示「保存任务」，定时显示「保存定时任务」，拍哪扫哪保留面板内按钮 */
  function syncFootBar(){
    var footBar = $('#csFootBar'), footNormal = $('#footNormal'), footSched = $('#btnSaveSched');
    if(footBar) footBar.style.display = (S.mode === 'pin') ? 'none' : '';
    if(footNormal) footNormal.style.display = (S.mode === 'normal') ? '' : 'none';
    if(footSched) footSched.style.display = (S.mode === 'sched') ? '' : 'none';
  }

  function renderPanels(){
    var showRun = tkBusy();
    if(!showRun) runDetailOpen = false;
    $('#panelRun').style.display = (showRun && runDetailOpen) ? '' : 'none';
    $('#panelCfg').style.display = '';
    $('#entryRow').style.display = '';
    $$('#entryRow .entry').forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-m') === S.mode);
    });
    $$('#panelCfg .m').forEach(function(m){
      m.classList.toggle('on', m.getAttribute('data-m') === S.mode);
    });
    syncFootBar();
    renderCfg();
    /* 底部按钮恒定为主入口，不在按钮上显示进度 */
    $('#createDock').classList.remove('running');
    $('#dkPlus').textContent = '+';
    $('#dkCreateT').textContent = '创建任务';
    renderAreaList();
    renderLiveStrip();
  }

  function renderStat(){
    var st = $('#stState'), sti = $('#stiState');
    st.textContent = (S.status==='running' && S.paused) ? '已暂停'
      : (S.status==='running' ? '工作中' : (S.status==='fault' ? '故障' : '待机'));
    sti.classList.toggle('ok', S.status==='running' && !S.paused);
    sti.classList.toggle('warn', S.status==='fault');
    var sew = $('#stiSew');
    sew.classList.toggle('warn', S.status==='fault');
    $('#stSew').textContent = S.status==='fault' ? '100%' : '60%';
    $('#stMap').textContent = FLOORS[S.floor].name;
    var setState = $('#setDevState');
    if(setState) setState.textContent = st.textContent;
  }

  /* ---------- 机器名称：设置页修改，全页面同步 ---------- */
  function renderName(){
    $$('.js-devname').forEach(function(el){ el.textContent = S.devName; });
    var inp = $('#devNameInput');
    if(inp) inp.value = S.devName;
  }
  function toggleRename(on){
    var inp = $('#devNameInput'), txt = $('#devNameText');
    inp.style.display = on ? '' : 'none';
    txt.style.display = on ? 'none' : '';
    if(on){ inp.value = S.devName; inp.focus(); inp.select(); }
  }
  function commitRename(){
    var inp = $('#devNameInput');
    var v = inp.value.trim();
    toggleRename(false);
    if(!v || v === S.devName) return;
    S.devName = v;
    renderName();
    toast('名称已修改，各页面已同步');
  }
  function renderAll(){
    renderMap();
    renderArea();
    renderPanels();
    renderAlert();
    renderRun();
    if(curScreen === 'sPinVideo' && pinVideoStage === 'queue') renderPinVideo();
    renderPinSel();
    renderStat();
    renderHome();
    renderHub();
    renderPinQueue();
    renderTasks();

  }
  /* ---------- 任务动作 ---------- */
  function startTask(label, area, min, water, tplId, schedule){
    S.activeTplId = tplId;
    S.activeScheduleBindings = schedule?.binds?.length
      ? scheduleExecutionOrder(schedule.binds).map(function(task){ return task.id; })
      : schedule?.bindId ? [schedule.bindId] : [];
    S.status='running'; S.paused=false; S.progress=0; S.wasRun=true;
    S.taskLabel=label; S.taskArea=area; S.taskMin=min; S.taskWater=water;
    renderAll();
    $('#btnPauseTop').textContent = '暂停';
  }

  /* ---------- 事件 ---------- */
  $('#floorSeg').addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var f = b.getAttribute('data-f');
    if(f === S.floor) return;
    S.floor = f;
    var has = FLOORS[f].zones.some(function(z){ return z.k === S.zone; });
    if(!has) S.zone = FLOORS[f].zones[0].k;
    if(S.pin && S.pin.floor !== f) S.pin = null;
    $$('#floorSeg button').forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-f')===f); });
    renderMap(); renderArea(); renderCfg(); renderPinSel(); renderStat();
  });

  $('#btnTrail').addEventListener('click', function(){
    S.trail = !S.trail; renderMap();
  });

  $('#entryRow').addEventListener('click', function(e){
    var b = e.target.closest('.entry'); if(!b) return;
    S.mode = b.getAttribute('data-m');
    if(S.mode !== 'normal') exitTplEdit();
    if(S.mode !== 'pin'){ /* 保留落点，返回时仍在 */ }
    renderPanels(); renderMap(); renderPinSel();
  });

  $('#zoneLayer').addEventListener('click', function(e){
    var p = e.target.closest('.zone-shape'); if(!p) return;
    var k = p.getAttribute('data-k');
    S.zone = (S.zone === k) ? 'all' : k;
    renderArea(); renderCfg(); renderMap();
  });
  $('#typeSeg').addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b || b.classList.contains('lock')) return;
    S.type = b.getAttribute('data-v');
    renderCfg();
  });
  $('#carpetSeg').addEventListener('click', function(e){
    var button = e.target.closest('.carpet-card-choice'); if(!button) return;
    S.carpet = button.dataset.v;
    renderCfg();
  });
  [['#specCards','spec'], ['#washSpecCards','washSpec']].forEach(function(group){
    $(group[0]).addEventListener('click', function(e){
      var card = e.target.closest('.scard'); if(!card) return;
      S[group[1]] = card.dataset.v;
      renderCfg();
    });
  });
  $('#panelCfg').addEventListener('click', function(e){
    var setting = e.target.closest('[data-task-setting]');
    if(setting){ openTaskSetting(setting); return; }
    var asw = e.target.closest('.sw[data-adv]');
    if(asw){
      var ak = asw.getAttribute('data-adv');
      S.adv[ak] = !S.adv[ak];
      paintAdvanced();
      return;
    }
    var sw = e.target.closest('.sw[data-key]');
    if(sw){
      var k = sw.getAttribute('data-key');
      S.sw[k] = !S.sw[k];
      $$('.sw[data-key="' + k + '"]').forEach(function(x){ x.classList.toggle('on', S.sw[k]); });
      $$('.dcard').forEach(function(c){
        var s = c.querySelector('.sw[data-key]');
        if(s) c.classList.toggle('off', !S.sw[s.getAttribute('data-key')]);
      });
      renderCfg();
      return;
    }

  });
  $('#advHead').addEventListener('click', function(){
    S.advOpen = !S.advOpen;
    paintAdvanced();
  });
  $('#btnPinGo').addEventListener('click', function(){
    if(!S.pin) return;
    var sqm = pinSqm();
    pushPinTask({label:'局部清洁 · ' + FLOORS[S.floor].name,
      area:sqm, min:Math.max(1, Math.round(sqm/7)), water:Math.max(1, Math.round(sqm*0.05)),
      pin:S.pin, pinLabel:S.pinLabel});
    renderPinSel();
  });

  /* ---------- 地图点选 ---------- */
  $('#btnCam').addEventListener('click', function(){ $('#camMask').classList.add('on'); });
  $('#btnUseCam').addEventListener('click', function(){
    $('#camMask').classList.remove('on');
    S.mode = 'pin';
    S.pin = {floor:S.floor, x:168, y:118};
    S.pinLabel = '拍照识别 · 咖啡渍';
    renderAll();
  });
  $('#btnRetake').addEventListener('click', function(){
    var v = $('.cam-view');
    v.style.opacity = '.35';
    setTimeout(function(){ v.style.opacity = ''; }, 260);
  });
  $('#radSeg').addEventListener('click', function(e){
    var b = e.target.closest('.chip2'); if(!b) return;
    S.rad = parseInt(b.getAttribute('data-v'), 10);
    $$('#radSeg .chip2').forEach(function(x){ x.classList.toggle('on', x===b); });
    renderMap(); renderPinSel();
  });

  $('#btnPause').addEventListener('click', function(){
    if(S.status === 'fault') return;
    S.paused = !S.paused; renderAlert(); renderRun();
  });
  $('#btnPauseTop').addEventListener('click', function(){
    if(S.status === 'fault') return;
    S.paused = !S.paused; renderAlert(); renderRun();
  });
  $('#btnEnd').addEventListener('click', function(){
    var fromTaskProgress = curScreen === 'sTaskProgress';
    finishPinVideoTask('已取消');
    S.status='idle'; S.paused=false; S.progress=0; S.wasRun=false;
    renderAll();
    if($('#dscroll').scrollTo) $('#dscroll').scrollTo({top:0, behavior:'smooth'});
    if(QUEUE.length){ tkNext(); }
    else { toast(fromTaskProgress ? '任务已取消' : '任务已结束，已返回任务配置'); }
  });

  $('#btnFix').addEventListener('click', function(){ $('#fixMask').classList.add('on'); });
  $('#btnFixed').addEventListener('click', function(){
    $('#fixMask').classList.remove('on');
    if(S.wasRun){ S.status='running'; S.paused=false; }
    else { S.status='idle'; }
    renderAll();
  });

  function setSchedRepeat(r, keep){
    S.rep = r;
    $$('#repSeg .chip2').forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-v') === r); });
    var week = $('#schedWeek'), dates = $('#schedDates');
    if(week) week.style.display = (r === 'work') ? '' : 'none';
    if(dates) dates.style.display = (r === 'custom') ? '' : 'none';
    if(!keep){
      if(r === 'daily') S.days = [0,1,2,3,4,5,6];
      else if(r === 'work') S.days = [1,2,3,4,5];
      else if(r === 'custom' && !S.dates){ var td = scdISO(new Date()); S.dates = [td, td]; }
    }
    paintSchedWeek();
    paintSchedDates();
  }
  function schedDraftReset(){
    S.rep = 'daily'; S.days = [0,1,2,3,4,5,6]; S.dates = null;
    S.time = null; S.timeStart = null;
    S.workMode = 'cover';
    S.schedBind = []; S.schedBindFloor = null; S.bindOpen = false;
    S.repeatDur = {on:false, h:0, m:null}; S.taskWindow = {on:false, min:30};
    if(typeof paintNp === 'function') paintNp();
  }
  function paintWorkMode(){
    $$('#wmSeg .chip2').forEach(function(b){
      var selected = b.dataset.v === S.workMode;
      b.classList.toggle('on', selected);
      b.setAttribute('aria-pressed', String(selected));
    });
    $('#schedWorkModeHelp').textContent = S.workMode === 'patrol'
      ? '在所有清洁区域巡检一次，自动识别并清理沿途脏污。'
      : '清洁所选任务中的全部清洁区域。';
  }
  $('#wmSeg').addEventListener('click', function(e){
    var b = e.target.closest('.chip2'); if(!b) return;
    S.workMode = b.getAttribute('data-v'); paintWorkMode();
  });
  function paintSchedWeek(){
    $$('#schedWeek button').forEach(function(b){ b.classList.toggle('on', S.days.indexOf(+b.getAttribute('data-d')) >= 0); });
  }
  function paintSchedDates(){
    var s = $('#schedDateS'), e = $('#schedDateE');
    if(s) s.textContent = S.dates ? S.dates[0].replace(/-/g, '/') : '请选择';
    if(e) e.textContent = S.dates ? S.dates[1].replace(/-/g, '/') : '请选择';
  }
  $('#repSeg').addEventListener('click', function(e){
    var b = e.target.closest('.chip2'); if(!b) return;
    setSchedRepeat(b.getAttribute('data-v'));
  });
  $('#schedWeek').addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var d = +b.getAttribute('data-d');
    S.days = S.days.indexOf(d) >= 0 ? S.days.filter(function(x){ return x !== d; }) : S.days.concat([d]);
    paintSchedWeek();
  });
  /* ============ 任务中心：常规任务 / 定时任务 / 执行与队列 ============ */
  /* 任务归属：shared=true 表示来自云端共享；downloaded=true 表示已下载到本机。
     本机任务 = 自建任务 + 已下载的云端任务；云端任务 = 尚未下载的同门店同机型共享任务。 */
  function nowStamp(){
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth()+1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function stampDaysAgo(n, hm){
    var d = new Date(); d.setDate(d.getDate() - n);
    return d.getFullYear() + '-' + pad2(d.getMonth()+1) + '-' + pad2(d.getDate()) + ' ' + hm;
  }
  var TPL = [
    {id:'n1', name:'大厅日常扫地', type:'sweep', sub:'std',  spec:'jump', floor:'1F', zone:'hall',  last:'今天 09:12', created:stampDaysAgo(0,'16:04'), shared:true, downloaded:true,  dl:2, fav:true},
    {id:'n2', name:'前台收边补扫', type:'sweep', sub:'spec', spec:'edge', floor:'1F', zone:'front', last:'昨天 18:40', created:stampDaysAgo(3,'15:46')},
    {id:'n3', name:'餐区夜间洗地', type:'wash',  sub:'wstd', floor:'2F', zone:'hall',  last:'昨天 22:05', created:stampDaysAgo(12,'20:11'), shared:true, downloaded:true,  dl:1, fav:true},
    {id:'n4', name:'云端 · 大厅夜间洗地', type:'wash', sub:'wstd', floor:'1F', zone:'all', last:'尚未执行', created:stampDaysAgo(1,'21:30'), shared:true, downloaded:false, dl:3},
    {id:'n5', name:'云端 · 餐区深度清扫', type:'sweep', sub:'carpet', floor:'2F', zone:'seat', last:'尚未执行', created:stampDaysAgo(2,'10:15'), shared:true, downloaded:false, dl:1},
    {id:'coop1', name:'一楼清洁洗地任务', partnerMap:{robot:'MT1', id:'mt1-qwe', name:'1F 大厅'}, type:'wash', sub:'wstd', floor:'1F', zone:'all', last:'尚未执行', created:stampDaysAgo(3,'10:00'), shared:true, downloaded:false}
  ];
  var FAV_KEY = 'pudu_tpl_favs_v2';
  var FAVS = (function(){
    var ids = TPL.filter(t => t.fav).map(t => t.id);
    try{
      var saved = JSON.parse(localStorage.getItem(FAV_KEY));
      if(!Array.isArray(saved)) saved = JSON.parse(localStorage.getItem('pudu_tpl_favs_v1'));
      if(Array.isArray(saved)) ids = saved;
    }catch(e){}
    // 每次加载原型时恢复历史云端收藏示例，便于重复演示取消收藏。
    if(!ids.includes('n4')) ids.push('n4');
    try{ localStorage.setItem(FAV_KEY, JSON.stringify(ids)); }catch(e){}
    return ids;
  })();
  function saveFavs(){ try{ localStorage.setItem(FAV_KEY, JSON.stringify(FAVS)); }catch(e){} }
  function isFav(t){ return !!t && FAVS.indexOf(t.id) >= 0; }
  function toggleFav(t){
    if(!t || (!isLocalTask(t) && !isFav(t))) return null;
    var i = FAVS.indexOf(t.id);
    if(i >= 0) FAVS.splice(i, 1); else FAVS.push(t.id);
    saveFavs();
    return i < 0;
  }
  function isLocalTask(t){ return !!t && (!t.shared || !!t.downloaded); }
  function isSharedTask(t){ return !!t && !!t.shared; }
  function isCloudTask(t){ return !!t && !!t.shared && !t.downloaded; }
  /* 云端任务页只展示尚未下载到本机的云端任务；下载后自动进入本机任务 */
  // 本机已拉取的协作地图，按来源机器人和地图 ID 匹配。
  const pulledPartnerMaps = new Map([['MT1', new Set(['mt1-hall'])]]);
  const pendingDownloads = new Set();
  function startCloudDownload(task){
    if(!isCloudTask(task) || pendingDownloads.has(task.id)) return;
    const map = task.partnerMap;
    if(map && !pulledPartnerMaps.get(map.robot)?.has(map.id)){
      askConfirm('提示', '请先在机器人端下载地图【' + map.name + '】', '确认', null, {cancelText:'', danger:false});
      return;
    }
    pendingDownloads.add(task.id);
    const online = taskOnline();
    setTimeout(function(){
      pendingDownloads.delete(task.id);
      const success = online && taskOnline() && TPL.includes(task);
      if(success){
        task.downloaded = true;
        task.dl = Math.max(1, task.dl || 1);
        delete tkSel.set[task.id];
        renderHub();
      }
      if((curScreen === 'sTplList' || curScreen === 'sTasks') && tkTab === 'tpl') renderTkList();
      toast(success ? '已添加至本机任务' : '下载失败，请重试');
    }, 600);
  }
  var SCH = [
    {id:'c1', name:'开档前洗地',   time:'09:00', rep:'daily', type:'wash',  sub:'wstd', floor:'1F', zone:'all',  bindId:'n3', on:true,  last:'今天 09:00'},
    {id:'c4', name:'大厅日常扫地', time:'09:15', rep:'daily', type:'sweep', sub:'std', floor:'1F', zone:'hall', bindId:'n1', on:true, last:'尚未执行', binds:[
      {...TPL.find(function(task){ return task.id === 'n1'; }), estimatedMinutes:300}
    ]},
    {id:'c2', name:'午后餐区扫地', time:'14:00', rep:'work',  days:[1,2,3,4,5], type:'sweep', sub:'std',  floor:'2F', zone:'hall', bindId:'n1', on:true,  last:'昨天 14:00'},
    {id:'c3', name:'闭店全场洗地', time:'22:00', rep:'daily', type:'wash',  sub:'wstd', floor:'1F', zone:'all',  bindId:'n3', on:true,  last:'10-31 22:00', binds:[
      {id:'n3', name:'闭店全场洗地', type:'wash', sub:'wstd', floor:'1F', zone:'all'},
      {...TPL.find(function(task){ return task.id === 'n4'; })}
    ]}
  ];
  var QUEUE = [];
  /* 历史任务：执行结束的任务自动进这里；已完成可打开清洁报告 */
  var HISTORY = [
    {id:'h1', label:'4F 全区日常洗地', src:'sch', time:'今天 11:19', status:'done', reason:'', reportId:3, area:'548.62 ft²', min:7},
    {id:'h2', label:'4F 电梯厅快速清洁', src:'pin', time:'今天 11:08', status:'done', reason:'', reportId:4, area:'27.17 ft²', min:1},
    {id:'h3', label:'4F 4#211#液位测试', src:'sch', time:'今天 09:02', status:'cancel', reason:'清洁中途人为取消，任务未完成', reportId:1, area:'0.00 ft²', min:0},
    {id:'h4', label:'4F 4#211#过道补扫', src:'tpl', time:'昨天 18:55', status:'cancel', reason:'清洁中途人为取消，任务未完成', reportId:2, area:'3.29 ft²', min:0},
    {id:'h5', label:'2F 餐区夜间洗地', src:'tpl', time:'11-18 22:31', status:'fault', reason:'污水箱已满，任务自动中断', reportId:5, area:'124.00 ft²', min:16},
    {id:'h6', label:'3F 走廊污渍点扫', src:'pin', time:'11-17 08:00', status:'unexec', reason:'识别失败，任务未下发', reportId:null, area:'—', min:0}
  ];
  var HRSTATUS = {done:'已完成', cancel:'已取消', fault:'异常中断', unexec:'未执行'};
  var SRCNAME = {pin:'拍哪扫哪', tpl:'常规', sch:'定时'};
  var REPN = {daily:'每天', work:'每周', custom:'自定义'};
  var WORKN = {cover:'覆盖清洁', patrol:'巡检清洁'};
  var WEEK1 = ['日','一','二','三','四','五','六'];
  function schedRepText(s){
    if(!s) return '';
    if(s.rep === 'custom'){
      if(s.dates && s.dates[0] && s.dates[1]){
        return s.dates[0] === s.dates[1] ? (s.dates[0].slice(5).replace('-','/')) : (s.dates[0].slice(5).replace('-','/') + '–' + s.dates[1].slice(5).replace('-','/'));
      }
      return '自定义';
    }
    if(s.rep === 'daily' || s.rep === 'work'){
      var d = s.days && s.days.length ? s.days.slice().sort() : (s.rep === 'work' ? [1,2,3,4,5] : [0,1,2,3,4,5,6]);
      if(d.length === 7) return '每天';
      return d.map(function(x){ return '周' + WEEK1[x]; }).join('、');
    }
    return REPN[s.rep] || '';
  }
  var SMODEN = {std:'默认', carpet:'地毯吸尘', dust:'静音尘推', spec:'特殊场景'};
  var WMODEN = {wstd:'默认', wabs:'吸水', wspec:'特殊场景'};
  var WASH_SPEC_NAMES = {strong:'强效洗地',water:'大水量洗地',fast:'快速洗地',splash:'防弹水洗地',endurance:'长续航洗地'};
  var tkTab = 'tpl', TPLEDIT = null;
  var tkHost = 'tkList'; /* 当前列表容器：任务中心 / 独立清洁任务页 / 独立定时任务页 */
  var tkSel = {mode:false, set:{}};
  var UID = 0;
  function uid(p){ UID++; return p + Date.now() + '_' + UID; }

  function tkBusy(){ return S.status === 'running' || (S.status === 'fault' && S.wasRun); }
  /* 生成一条历史任务；除未执行外均同步生成一份清洁报告供详情页读取 */
  function pushHistory(status, reason, pct){
    var d = new Date();
    var ts = d.getFullYear() + '-' + pad2(d.getMonth()+1) + '-' + pad2(d.getDate()) + ' '
      + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var label = S.taskLabel || '清洁任务';
    var h = {id:uid('h'), label:label, src:S.taskSrc || 'tpl', time:ts, status:status,
      reason:reason || '', reportId:null,
      area:Math.round(S.taskArea || 0) + '㎡', min:S.taskMin || 0, pct:Math.round(pct || 0)};
    if(status !== 'unexec'){
      var ids = CLEANLOGS.map(function(c){ return c.id; });
      var newId = ids.length ? Math.max.apply(null, ids) + 1 : 1;
      var mode = (TYPE[S.type] || '洗地') + '模式 - 默认';
      var rpct = status === 'done' ? 100 : Math.round(pct || 0);
      var rsCls = status === 'done' ? 'ok' : 'bad';
      var rsTxt = status === 'done' ? '已完成' : (status === 'fault' ? '异常中断' : '任务取消');
      var lastRec = status === 'done'
        ? {t:ts + ':01', title:'清洁完成', sub:'实际清洁 ' + h.area + ' · 覆盖率 100%'}
        : {t:ts + ':01', title:(status === 'fault' ? '污水箱已满，任务自动中断' : '清洁任务已人为取消'), cls:'o', subCls:'o'};
      CLEANLOGS.push({id:newId, name:'PUDU CC1', time:ts, dur:(S.taskMin || 0) + ' min', mode:mode,
        area:h.area, status:rsTxt, statusCls:rsCls, task:label, batt:'86%', eff:'—',
        start:ts, end:ts, pct:rpct, plan:h.area, act:h.area, water:'0.12 gal', buckets:'0 桶（5.02 gal/桶）',
        records:[
          {t:ts + ':00', title:'开始清洁', sub:'手动任务｜' + (TYPE[S.type] || '洗地') + '｜默认'},
          lastRec
        ]});
      h.reportId = newId;
    }
    HISTORY.unshift(h);
    renderTasks(); renderHub();
    return h;
  }
  function zoneName(fl, zk){
    if(zk === 'all') return '全部区域';
    var f = FLOORS[fl], r = '全部区域';
    if(f) f.zones.forEach(function(z){ if(z.k === zk) r = z.n; });
    return r;
  }
  function modeText(o){
    if(o.type === 'dust') return '地毯尘推';
    if(o.type === 'wash' && o.sub === 'wspec') return '洗地 · ' + (WASH_SPEC_NAMES[o.spec] || '强效洗地');
    if(o.type === 'wash') return '洗地 · ' + (WMODEN[o.sub] || '默认');
    if(o.sub === 'spec') return '扫地 · ' + (o.spec === 'edge' ? '降噪吸尘' : '降噪扫吸');
    return '扫地 · ' + (SMODEN[o.sub] || '默认');
  }
  function estOf(o){
    var f = FLOORS[o.floor] || FLOORS['1F'], a = f.total;
    if(o.areas && o.areas.length){
      a = o.areas.reduce(function(sum, key){ return sum + (areaInfo(key)?.area || 0); }, 0);
    } else if(o.zone !== 'all') f.zones.forEach(function(z){ if(z.k === o.zone) a = z.a; });
    return {sqm:a, min:o.estimatedMinutes ?? Math.max(2, Math.round(a/7.6)), water: o.type === 'sweep' ? 0 : Math.max(1, Math.round(a*0.0375))};
  }
  function taskLabelOf(o){
    return TYPE[o.type] + ' · ' + (FLOORS[o.floor] ? FLOORS[o.floor].name : '1F 大厅') + ' · ' + zoneName(o.floor, o.zone);
  }
  function srcTag(src){
    return '<span class="tk-tag ' + (src === 'pin' ? 'pin' : (src === 'sch' ? 'sch' : 'tpl')) + '">' + (SRCNAME[src] || '常规') + '</span>';
  }

  /* ---------- 详情页「任务中心」入口卡 ---------- */
  function renderHub(){
    var badge = $('#tkHubBadge'); if(!badge) return;
    var n = TPL.length + SCH.length + QUEUE.length;
    if(n > 0){
      badge.style.display = '';
      badge.textContent = n > 99 ? '99+' : n;
      badge.classList.toggle('q', QUEUE.length > 0);
    } else {
      badge.style.display = 'none';
    }
  }

  /* ---------- 拍哪扫哪面板内的队列 ---------- */
  function renderPinQueue(){
    var el = $('#pinQList'); if(!el) return;
    var now = tkBusy(), h = '';
    if(now){
      h += '<div class="tk-q now"><span class="n">1</span><div class="tk-q-t"><b>' + S.taskLabel + '</b>'
        + '<span>' + (S.status === 'fault' ? '污水箱已满暂停' : (S.paused ? '已暂停' : '执行中')) + ' · 已完成 ' + Math.round(S.progress) + '%</span></div></div>';
    }
    QUEUE.forEach(function(q, i){
      h += '<div class="tk-q" data-qid="' + q.id + '"><span class="n">' + (i + (now ? 2 : 1)) + '</span>'
        + '<div class="tk-q-t"><b>' + q.label + '</b><span>' + srcTag(q.src) + ' ' + q.area + '㎡ · 约 ' + q.min + ' 分钟</span></div>'
        + '<button class="tk-ic del" data-qdel aria-label="移除"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    });
    if(!h) h = '<div class="tk-empty" style="padding:14px 6px"><b>队列是空的</b><span>点「清扫此处」后，任务会排在这里</span></div>';
    el.innerHTML = h;
    $('#pinQn').textContent = (now ? 1 + QUEUE.length : QUEUE.length) + ' 个任务';
  }

  /* ---------- 任务中心：检索 / 筛选 ---------- */
  var tkFlt = {kw:'', dim:'created', own:'local', tplR:'all', schR:'all', hisR:'all'};
  var RANGE_LBL = {all:'全部', t:'今天', w7:'最近 7 天', w30:'最近 30 天'};
  var SCHBAND = {all:'全部时段', am:'上午 06–12', pm:'下午 12–18', nt:'夜间 18–06'};
  /* 把「今天 09:12 / 昨天 18:40 / 2026-11-03 11:19 / 10-31 22:00」换算成距今天数 */
  function relDays(s){
    if(!s) return 9999;
    if(s.indexOf('今天') === 0) return 0;
    if(s.indexOf('昨天') === 0) return 1;
    var d = new Date();
    var today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if(m) return Math.floor((today - new Date(+m[1], +m[2]-1, +m[3])) / 864e5);
    m = s.match(/^(\d{1,2})-(\d{1,2})/);
    if(m){
      var t = new Date(d.getFullYear(), +m[1]-1, +m[2]);
      if(t > today) t.setFullYear(d.getFullYear()-1);
      return Math.floor((today - t) / 864e5);
    }
    return 9999;
  }
  function rangeLim(r){ return r === 't' ? 1 : (r === 'w7' ? 7 : 30); }
  function chipHTML(key, val){
    return '<button class="tk-fchip' + (tkFlt[key] === val ? ' on' : '') + '" data-tkflt="' + key + '" data-val="' + val + '">' + RANGE_LBL[val] + '</button>';
  }
  function bandChip(val){
    return '<button class="tk-fchip' + (tkFlt.schR === val ? ' on' : '') + '" data-tkflt="schR" data-val="' + val + '">' + SCHBAND[val] + '</button>';
  }
  function fltEmptyHTML(){
    return '<div class="tk-card"><div class="tk-empty"><b>没有符合条件的任务</b><span>换个关键词或筛选条件试试</span></div></div>';
  }
  function fltCnt(n, total){
    return (tkFlt.kw || tkFlt.tplR !== 'all' || tkFlt.schR !== 'all' || tkFlt.hisR !== 'all')
      ? '命中 ' + n + ' / ' + total : ('共 ' + total);
  }

  /* ---------- 任务中心页 ---------- */
  function renderTasks(){
    var body = $('#tkBody'); if(!body) return;
    $('#tkNt').textContent = TPL.length;
    $('#tkNs').textContent = SCH.length;
    $('#tkNh').textContent = HISTORY.length;
    $$('#tkTabs button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-t') === tkTab); });
    /* 视图切换图标仅定时任务显示；加号仅常规/定时任务显示；搜索图标各 tab 通用 */
    var viewIco = $('#tkViewIcon');
    if(viewIco) viewIco.style.display = (tkTab === 'sch') ? '' : 'none';
    var sortIco = $('#tkSortIcon');
    if(sortIco) sortIco.style.display = (tkTab === 'tpl') ? '' : 'none';
    var addIco = $('#tkAddIcon');
    if(addIco) addIco.style.display = (tkTab === 'sch' || tkTab === 'tpl') ? '' : 'none';
    /* 排序弹层选项高亮同步 */
    $$('#tkSortPop button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-tkdim') === tkFlt.dim); });
    /* 切换 tab 时收起排序弹层 */
    var sortPop = $('#tkSortPop'); if(sortPop) sortPop.classList.remove('on');
    /* 选择栏为 #sTasks 底部静态元素，仅常规/定时任务 tab 可用 */
    var selBar = $('#tkSelBar');
    if(selBar) selBar.style.visibility = (tkTab === 'tpl' || tkTab === 'sch') ? '' : 'hidden';
    body.innerHTML = '<div id="tkList"></div>';
    renderTkList('tkList');
  }
  let guideScreen = '';
  let guideStep = 0;
  function endTaskGuide(){
    guideStep = 2;
    $('.task-coach')?.remove();
  }
  function renderTaskHint(){
    $('.task-coach')?.remove();
    if(!guideScreen || guideScreen !== curScreen || guideStep > 1 || !taskOnline()) return;
    const screen = document.getElementById(curScreen);
    const clean = curScreen === 'sTplList';
    const card = screen.querySelector('.sw-wrap');
    const target = guideStep ? card : $(clean ? '#tplPageAdd' : '#schPageAdd');
    if(!target || target.hidden) return;
    const overlay = document.createElement('div');
    overlay.className = 'task-coach';
    overlay.dataset.step = guideStep;
    overlay.innerHTML = '<div class="coach-shade"></div><div class="coach-tip" role="group" aria-label="任务功能引导"><button type="button" class="coach-close" aria-label="关闭引导">×</button><p role="status"></p><div class="coach-footer"><span class="coach-progress"></span><button type="button" class="coach-prev" hidden>上一步</button><button type="button" class="coach-next"></button></div></div>';
    screen.append(overlay);
    const tip = overlay.querySelector('.coach-tip');
    const total = card ? 2 : 1;
    const hasNext = guideStep + 1 < total;
    const message = guideStep
      ? (clean ? '长按任务卡片，可编辑、复制或删除任务' : '长按定时任务卡片，可编辑或删除任务')
      : (clean ? '在这里，新建清洁任务' : '在这里，新建定时任务');
    tip.querySelector('p').textContent = message;
    tip.querySelector('.coach-progress').textContent = (guideStep + 1) + ' / ' + total;
    tip.querySelector('.coach-close').onclick = endTaskGuide;
    const prev = tip.querySelector('.coach-prev');
    prev.hidden = guideStep === 0;
    prev.onclick = () => {
      guideStep = 0;
      renderTaskHint();
    };
    const next = tip.querySelector('.coach-next');
    next.textContent = hasNext ? '下一步' : '知道了';
    next.onclick = () => {
      if (!hasNext) return endTaskGuide();
      guideStep = 1;
      renderTaskHint();
    };
    function position(){
      if(!overlay.isConnected) return;
      const base = overlay.getBoundingClientRect(), box = target.getBoundingClientRect();
      if(!base.width) return;
      const scale = overlay.offsetWidth / base.width;
      const left = (box.left-base.left)*scale, top = (box.top-base.top)*scale;
      const width = box.width*scale, height = box.height*scale;
      for(const [key,value] of Object.entries({left,top,width,height})) overlay.style.setProperty('--'+key,value+'px');
      const anchor = guideStep ? left + Math.min(38, width / 2) : left + width / 2;
      const align = guideStep ? left : left + width - tip.offsetWidth;
      const tipLeft = Math.max(14,Math.min(overlay.clientWidth-tip.offsetWidth-14,align));
      const above = top+height+14+tip.offsetHeight > overlay.clientHeight-14;
      tip.classList.toggle('above',above);
      tip.style.left = tipLeft+'px';
      tip.style.top = (above ? Math.max(12,top-tip.offsetHeight-14) : top+height+14)+'px';
      tip.style.setProperty('--arrow',Math.max(14,Math.min(tip.offsetWidth-22,anchor-tipLeft))+'px');
    }
    if(guideStep) card.scrollIntoView({block:'nearest'});
    position();
    requestAnimationFrame(position);
    screen.addEventListener('transitionend',position,{once:true});
  }
  window.addEventListener('resize',()=>{ if($('.task-coach')) renderTaskHint(); });
  function renderTkList(host){
    var el = document.getElementById(host || tkHost); if(!el) return;
    if(tkTab === 'sch'){
      var showCards = schView === 'cal';
      if(el.id === 'schList'){
        $('#schPageFilters').innerHTML = showCards ? '' : schSegHTML();
        $('#schSearchPop').hidden = showCards;
      }
      $$('#tkViewIcon,#schPageView').forEach(function(button){
        var label = showCards ? '切换到卡片视图' : '切换到日历视图';
        button.setAttribute('aria-label', label);
        button.title = label;
        button.querySelector('svg').innerHTML = showCards
          ? '<rect x="3.5" y="4" width="17" height="6.5" rx="1.5"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.5"/>'
          : '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9h17M8 4.5v4.5M16 4.5v4.5"/>';
      });
    }
    el.innerHTML = tkTab === 'tpl' ? tplListHTML(el.id === 'tplList')
      : (tkTab === 'sch' ? (schView === 'cal' ? schCalHTML() : schListHTML(el.id === 'schList')) : hisListHTML());
    syncTaskAvailability();
    el.classList.toggle('sel-mode', tkSel.mode && (tkTab === 'tpl' || tkTab === 'sch'));
    tkRefreshSelBar();
    renderTaskHint();
  }
  /* 在独立列表页里操作后，只刷新当前页，不跳回任务中心 */
  function refreshCurrentList(){
    if(tkHost === 'tkList'){ renderTasks(); return; }
    renderTkList(); renderHub();
  }
  /* ---------- 云端多选与单项删除 ---------- */
  function tkSelIds(wrap){
    if(!wrap) return [];
    if(wrap.getAttribute('data-kind') === 'tpl') return [wrap.getAttribute('data-id')];
    return (wrap.getAttribute('data-ids') || '').split(',').filter(Boolean);
  }
  function tkActiveSelBar(){
    return document.getElementById(tkHost === 'tplList' ? 'tplSelBar' : (tkHost === 'schList' ? 'schSelBar' : 'tkSelBar'));
  }
  function tkRefreshSelBar(){
    var bar = tkActiveSelBar(); if(!bar) return;
    bar.classList.toggle('on', tkSel.mode);
    var n = Object.keys(tkSel.set).length;
    var info = bar.querySelector('.sbt'); if(info) info.textContent = tkSel.mode ? ('已选 ' + n + ' 项') : '已选 0 项';
    var allTotal = tkTab === 'tpl' ? tplFiltered().length : SCH.length;
    var all = bar.querySelector('[data-sel="all"]'); if(all) all.textContent = (n && n === allTotal) ? '取消全选' : '全选';
  }
  function tkExitSel(){
    tkSel.mode = false; tkSel.set = {};
    renderTkList();
  }
  function blockRunningDelete(ids, source = tkTab){
    if(!ids.some(id => taskEditBlocked(id, source))) return false;
    toast('任务正在执行，暂不支持删除');
    return true;
  }
  function doDeleteIds(ids){
    if(blockRunningDelete(ids)) return;
    if(!requireRobotOnline()) return;
    if(tkTab === 'tpl'){
      TPL = TPL.filter(function(x){ return !ids.includes(x.id); });
      FAVS = FAVS.filter(function(id){ return !ids.includes(id); });
      saveFavs();
    }
    else SCH = SCH.filter(function(x){ return ids.indexOf(x.id) < 0; });
    ids.forEach(function(id){ delete tkSel.set[id]; });
    refreshCurrentList(); renderHub();
    toast(ids.length === 1 ? '任务已删除' : '已删除 ' + ids.length + ' 个任务');
  }
  function isRunningTaskIn(ids, source){
    return tkBusy() && (S.taskSrc || 'tpl') === source && ids.includes(S.activeTplId);
  }
  function taskEditBlocked(id, source){
    return isRunningTaskIn([id], source)
      || (source === 'tpl' && tkBusy() && S.activeScheduleBindings?.includes(id));
  }
  function taskEditDisabledAttr(id, source){
    return taskEditBlocked(id, source) ? ' aria-disabled="true"' : '';
  }
  function notifyTaskEditBlocked(){
    toast('任务正在执行，暂不支持编辑');
  }
  function tkDeleteIds(ids, name){
    if(!requireRobotOnline()) return;
    ids = ids.filter(Boolean);
    if(!ids.length) return;
    if(blockRunningDelete(ids)) return;
    if(tkTab === 'tpl' && ids.length === 1){
      var taskName = name || TPL.find(function(task){ return task.id === ids[0]; })?.name;
      if(taskName){
        askConfirm('删除本机任务？', '将在本机删除“' + taskName + '”任务，且无法恢复。', '删除', function(){ doDeleteIds(ids); });
        return;
      }
    }
    askConfirm('确认删除', (name ? '将删除「' + name + '」' : '将删除 ' + ids.length + ' 个任务') + '，删除后无法恢复。', '删除', function(){ doDeleteIds(ids); });
  }
  function hisListHTML(){
    var kw = tkFlt.kw.toLowerCase();
    var list = HISTORY.filter(function(r){
      if(kw && r.label.toLowerCase().indexOf(kw) < 0 && r.time.toLowerCase().indexOf(kw) < 0) return false;
      if(tkFlt.hisR !== 'all' && relDays(r.time) >= rangeLim(tkFlt.hisR)) return false;
      return true;
    });
    var h = '<div class="tk-filters">' + chipHTML('hisR','all') + chipHTML('hisR','t') + chipHTML('hisR','w7') + chipHTML('hisR','w30') + '</div>';
    h += '<div class="tk-sec"><b>历史任务</b><span>按任务时间筛选 · ' + fltCnt(list.length, HISTORY.length) + ' 条</span></div>';
    if(!HISTORY.length){
      h += '<div class="tk-card"><div class="tk-empty"><b>暂无历史任务</b><span>任务执行结束后会自动记录在这里</span></div></div>';
      return h;
    }
    if(!list.length){ return h + fltEmptyHTML(); }
    list.forEach(function(r){
      var done = r.status === 'done';
      var canReport = r.status !== 'unexec' && !!r.reportId; /* 仅未执行无报告，其余均可查看 */
      var cls = done ? 'tpl' : (r.status === 'fault' ? 'pin' : 'off');
      h += '<div class="tk-card his' + (done ? '' : ' off') + '" data-hid="' + r.id + '">'
        + '<div class="tk-r1"><div class="tk-t"><b>' + r.label + '</b><p>' + srcTag(r.src) + ' ' + r.area + ' · 约 ' + r.min + ' 分钟</p></div>'
        + '<span class="tk-tag ' + cls + '">' + (HRSTATUS[r.status] || '已结束') + '</span></div>'
        + '<div class="tk-row2"><span class="tk-hint" title="' + r.time + ' · ' + (done ? '清洁完成' : r.reason) + '">' + r.time + ' · ' + (done ? '清洁完成' : r.reason) + '</span>'
        + (canReport ? '<button class="tk-btn pri" data-ha="report">查看清洁报告</button>' : '') + '</div></div>';
    });
    return h;
  }
  function tplSortVal(t, dim){
    /* 返回用于排序的时间戳（越大越靠前）。created 为完整日期，last 为相对时间 */
    if(dim === 'created'){
      var c = (t.created || '').replace(/-/g, '/');
      var ts = Date.parse(c);
      return isNaN(ts) ? 0 : ts;
    }
    return -relDays(t.last); /* last：越接近今天 relDays 越小，取负后越大越靠前 */
  }
  var ICO_TPL_SWEEP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3h4v5h5l2.5 12h-19L5 8h5zM4 12h16M8 16v4M16 16v4"/></svg>';
  var ICO_TPL_WASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3c3.5 4.6 6.5 8.2 6.5 12A6.5 6.5 0 0 1 2.5 15C2.5 11.2 5.5 7.6 9 3zM11.8 15.5a3 3 0 0 1-1.8 2.8M19 4c1.6 2.1 2.8 3.6 2.8 5.1a2.8 2.8 0 0 1-5.6 0c0-1.5 1.2-3 2.8-5.1z"/></svg>';
  var ICO_TPL_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var ICO_TPL_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>';
  var ICO_TPL_CLOCK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/></svg>';
  var ICO_TPL_AREA = '<svg viewBox="0 0 24 24"><path d="M5 5.5h14v13H5z"/><path d="M8 9h8M8 12h8M8 15h5"/></svg>';
  var ICO_TPL_STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.4l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.8l6.1-.9z"/></svg>';
  var ICO_TPL_CLOUD_DL = '<svg viewBox="0 0 24 24"><path d="M7 18.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.6 5.6 0 0 0-10.8-1.1A4.4 4.4 0 0 0 7 18.5z"/><path d="M12 11.5v5M9.8 14.5L12 16.7l2.2-2.2"/></svg>';
  function tplFiltered(){
    var kw = tkFlt.kw.toLowerCase();
    return TPL.filter(function(t){
      if(kw && t.name.toLowerCase().indexOf(kw) < 0 && (t.last || '').toLowerCase().indexOf(kw) < 0 && (t.created || '').toLowerCase().indexOf(kw) < 0) return false;
      if(tkFlt.own === 'local' && !isLocalTask(t)) return false;
      if(tkFlt.own === 'shared' && !isCloudTask(t)) return false;
      if(tkFlt.own === 'fav' && !isFav(t)) return false;
      /* 时间筛选固定按创建时间，不随排序维度切换 */
      if(tkFlt.tplR !== 'all' && relDays(t.created) >= rangeLim(tkFlt.tplR)) return false;
      return true;
    });
  }
  function tplMapLabel(t){
    var map = t.areaMap ? mapById(t.areaMap) : null;
    return map && Array.isArray(t.areas)
      ? map.name + ' · ' + t.areas.length + ' 个区域'
      : t.floor + ' ' + zoneName(t.floor, t.zone) + ' · 返航点 1';
  }
  function taskTitleHTML(name){
    var chars = Array.from(name);
    var suffix = name.match(/_副本(?: [0-9]+)?$/);
    var split = Math.max(1, chars.length - (suffix ? suffix[0].length + 1 : 4));
    return '<b class="task-title-parts"><span>' + escapeScheduleText(chars.slice(0, split).join(''))
      + '</span><span>' + escapeScheduleText(chars.slice(split).join('')) + '</span></b>';
  }
  function tplCardHTML(t, controls){
    var mt = modeText(t).split(' · ');
    var modeLabel = mt.length > 1 ? (mt[0] + '（' + mt[1] + '）') : mt[0];
    var modeIcon = t.type === 'wash' ? ICO_TPL_WASH : ICO_TPL_SWEEP;
    var estimate = estOf(t);
    var hours = Math.floor(estimate.min / 60);
    var minutes = estimate.min % 60;
    var duration = (hours ? hours + '小时' : '') + (minutes || !hours ? minutes + '分' : '');
    return '<div class="tk-card tpl-card' + (controls.classes || '') + '" data-tid="' + t.id + '"'
      + (controls.cardEdit ? ' data-card-edit="tpl" tabindex="0"' : '') + '>'
      + '<span class="tpl-ico" aria-hidden="true">' + modeIcon + '</span>'
      + '<div class="tpl-heading"><div class="tpl-title-group"><div class="tpl-name">' + taskTitleHTML(t.name)
      + (controls.cloudTag ? '<span class="tpl-cloud-tag">云端任务</span>' : '')
      + (controls.status || '') + '</div><div class="tpl-map"><span>' + (controls.mapLabel || tplMapLabel(t)) + '</span></div>'
      + (t.partnerMap ? '<span class="tpl-coop-tag">先扫后洗</span>' : '') + '</div>'
      + (controls.more || '') + '</div>'
      + '<div class="tpl-meta"><span class="tpl-mode">' + modeIcon + modeLabel + '</span>'
      + '<span>' + ICO_TPL_CLOCK + duration + '</span>'
      + '<span>' + ICO_TPL_AREA + Math.round(estimate.sqm) + ' m²</span></div>'
      + (controls.favorite || '') + (controls.primary ? '<div class="tpl-actions">' + controls.primary + '</div>' : '')
      + '</div>';
  }
  function taskEmptyHTML(emptyLabel){
    return '<div class="tpl-empty-state"><svg viewBox="0 0 96 80" aria-hidden="true" focusable="false">'
        + '<ellipse cx="48" cy="69" rx="31" ry="6" fill="#e1e9f5"/>'
        + '<rect x="27" y="13" width="42" height="52" rx="9" fill="#fff" stroke="#a8c6ee" stroke-width="2"/>'
        + '<rect x="37" y="9" width="22" height="12" rx="5" fill="#dceafe" stroke="#a8c6ee" stroke-width="2"/>'
        + '<path d="M37 34h22M37 43h17M37 52h12" stroke="#c1d4ee" stroke-width="3" stroke-linecap="round"/>'
        + '<path d="M17 28v8m-4-4h8m56 15v8m-4-4h8" stroke="#a5c8fb" stroke-width="2" stroke-linecap="round"/>'
        + '</svg><p>' + emptyLabel + '</p></div>';
  }
  function tplListHTML(standalone){
    var nShared = TPL.filter(isCloudTask).length;
    var nLocal = TPL.filter(isLocalTask).length;
    var nFav = TPL.filter(isFav).length;
    var list = tplFiltered();
    list.sort(function(a, b){ return tplSortVal(b, tkFlt.dim) - tplSortVal(a, tkFlt.dim); });
    var dates = '<div class="tk-filters">' + chipHTML('tplR','all') + chipHTML('tplR','t') + chipHTML('tplR','w7') + chipHTML('tplR','w30') + '</div>';
    var h = standalone ? '' : dates;
    if(standalone){
      var tabs = $('#tplPageTabs');
      tabs.hidden = tkFlt.own === 'shared';
      $('#tplPageTitle').innerHTML = tabs.hidden ? '云端任务<span class="cloud-count">' + list.length + '</span>' : '清洁任务';
      $$('button[data-own]', tabs).forEach(function(button){
        var active = button.dataset.own === tkFlt.own;
        button.classList.toggle('on', active);
        button.setAttribute('aria-pressed', String(active));
        button.querySelector('.n').textContent = button.dataset.own === 'local' ? nLocal : nFav;
      });
    } else {
      h += '<div class="sgmt own-seg three" id="tplOwnSeg">'
        + '<button data-own="local" class="' + (tkFlt.own === 'local' ? 'on' : '') + '">本机任务<span class="n">' + nLocal + '</span></button>'
        + '<button data-own="shared" class="' + (tkFlt.own === 'shared' ? 'on' : '') + '">云端任务<span class="n">' + nShared + '</span></button>'
        + '<button data-own="fav" class="' + (tkFlt.own === 'fav' ? 'on' : '') + '">收藏任务<span class="n">' + nFav + '</span></button>'
        + '</div>';
    }
    if(tkFlt.own === 'shared'){
      h += '<div class="tk-flt-note">同门店创建的清洁任务自动上传至云端，下载后可在本机任务中使用。</div>';
    }
    var counts = {local:nLocal, shared:nShared, fav:nFav};
    if(!list.length){
      var emptyLabel = counts[tkFlt.own] ? '未找到匹配的任务' : (tkFlt.own === 'shared' ? '暂无可下载的任务' : '暂无任务');
      return h + taskEmptyHTML(emptyLabel);
    }
    list.forEach(function(t){
      var picked = !!tkSel.set[t.id];
      var fav = isFav(t);
      var cloudLock = tkFlt.own === 'shared' || isCloudTask(t);
      var active = !cloudLock && isRunningTaskIn([t.id], 'tpl');
      var primary = cloudLock
        ? '<button type="button" class="tk-btn dl" data-cdl' + (pendingDownloads.has(t.id) ? ' disabled' : '') + '>' + ICO_TPL_CLOUD_DL + '下载</button>'
        : '<button class="tk-btn pri tpl-run" data-ta="' + (active ? 'pause' : 'run') + '"'
          + (active && S.status === 'fault' ? ' disabled' : '')
          + (!active && tkBusy() ? ' aria-disabled="true"' : '')
          + ' aria-label="' + (active ? (S.paused ? '继续任务' : '暂停任务') : '启动任务') + '">'
          + (active && !S.paused ? ICO_TPL_PAUSE : ICO_TPL_PLAY)
          + (active ? (S.paused ? '继续' : '暂停') : '') + '</button>';
      var statusAction = active ? '<button type="button" class="tpl-task-status" data-ta="detail" aria-label="任务中，查看任务进度">任务中 <span aria-hidden="true">›</span></button>' : '';
      var favorite = cloudLock && !fav ? '' : '<button type="button" class="tpl-fav-mark' + (fav ? ' on' : '') + '" data-fav aria-pressed="' + fav
        + '" aria-label="' + (fav ? '取消收藏' : '收藏任务') + '" title="' + (fav ? '取消收藏' : '收藏任务') + '">' + ICO_TPL_STAR + '</button>';
      h += '<div class="sw-wrap tpl-wrap' + (picked ? ' sel' : '') + '" data-kind="tpl" data-id="' + t.id + '">'
        + '<div class="sw-body"><span class="sw-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
        + tplCardHTML(t, {primary:primary, status:statusAction, cloudTag:tkFlt.own === 'fav' && isCloudTask(t), favorite:favorite, cardEdit:!cloudLock && !tkSel.mode}) + '</div></div>';
    });
    return h;
  }
  /* 定时任务：启用状态分段（全部/已启用/未启用） */
  var schOnFlt = 'all';
  function schSegHTML(){
    var l = [['all','全部'],['on','已启用'],['off','未启用']];
    return '<div class="sgmt">' + l.map(function(x){
      return '<button data-schon="' + x[0] + '" class="' + (schOnFlt === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    }).join('') + '</div>';
  }
  function schedTaskNames(schedule){
    return schedule.binds?.length ? schedule.binds.map(function(task){ return task.name; }).join('、') : schedule.name;
  }
  function schListHTML(standalone){
    var kw = tkFlt.kw.toLowerCase();
    var list = (scheduleNoCleanPreview ? [] : SCH).filter(function(s){
      var tw = s.time;
      if(kw && schedTaskNames(s).toLowerCase().indexOf(kw) < 0 && tw.indexOf(kw) < 0 && (REPN[s.rep] || '').indexOf(kw) < 0 && schedRepText(s).indexOf(kw) < 0) return false;
      if(schOnFlt === 'on' && !s.on) return false;
      if(schOnFlt === 'off' && s.on) return false;
      return true;
    });
    var h = standalone ? '' : schSegHTML();
    h += '<div class="tk-sec"><b>定时任务</b><span>共 ' + list.length + ' 个</span></div>';
    if(!list.length){
      return h + taskEmptyHTML(!scheduleNoCleanPreview && SCH.length ? '未找到匹配的任务' : '暂无定时任务');
    }
    list.sort(function(a, b){ return a.time.localeCompare(b.time); });
    list.forEach(function(task){
      var binds = task.binds?.length ? task.binds : [task];
      var schedule = '<div><div class="sch-list-time"><b>' + task.time + '</b>'
        + '</div><span>' + schedRepText(task) + '</span></div>';
      var primary = '<button type="button" class="sw' + (task.on ? ' on' : '') + '" data-sa="sw" role="switch" aria-checked="' + !!task.on + '" aria-label="启用定时任务"></button>';
      h += '<div class="sw-wrap tpl-wrap' + (tkSel.set[task.id] ? ' sel' : '') + '" data-kind="sch" data-ids="' + task.id + '">'
        + '<div class="sw-body"><span class="sw-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
        + '<div class="tk-card sched-task-card" data-sid="' + task.id + '"'
        + (tkSel.mode ? '' : ' data-card-edit="sch" tabindex="0"') + '>'
        + '<div class="tpl-schedule">' + schedule + '<div class="sched-card-controls">' + primary + '</div></div>'
        + '<ol class="sched-clean-list">' + binds.map(function(bind){
          return '<li>' + tplCardHTML(bind, {classes:' sched-clean-card', mapLabel:bind.mapLabel}) + '</li>';
        }).join('') + '</ol></div></div></div>';
    });
    return h;
  }

  /* ---------- 定时任务：日历视图 ---------- */
  var schView = 'list'; /* list / cal */
  var schCalendarOptionTwo = false;
  var schCalDate = scdISO(new Date());
  var schCalMonth = new Date().getFullYear() * 12 + new Date().getMonth(); /* 年*12+月 */
  var schCalExpanded = false; /* 日历默认只显示一周，展开后显示整月 */
  function schTaskOnDate(s, iso){
    /* 判断定时任务是否在某日执行：每天/每周按星期，自定义按日期区间 */
    var d = new Date(iso + 'T00:00:00'), wd = d.getDay();
    if(s.rep === 'custom'){
      if(!s.dates || !s.dates[0]) return false;
      var a = s.dates[0], b = s.dates[1] || a;
      return iso >= a && iso <= b;
    }
    var days = s.days && s.days.length ? s.days : [0,1,2,3,4,5,6];
    return days.indexOf(wd) >= 0;
  }
  function schCalHTML(){
    var kw = tkHost === 'schList' ? '' : tkFlt.kw.toLowerCase();
    var year = Math.floor(schCalMonth / 12), mon = schCalMonth % 12;
    var h = '<div class=" sch-cal">';
    h += '<div class="sch-cal-m"><button type="button" data-calmo="-1" aria-label="上月"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>'
      + '<button type="button" data-calday="-1">前一天</button>'
      + '<b>' + year + '.' + pad2(mon + 1) + '</b>'
      + '<button type="button" data-calday="1">后一天</button>'
      + '<button type="button" data-calmo="1" aria-label="下月"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button></div>';
    /* 星期行 */
    h += '<div class="sch-cal-wk">' + ['日','一','二','三','四','五','六'].map(function(w){ return '<span>' + w + '</span>'; }).join('') + '</div>';
    /* 日期行：默认只显示选中日期所在周（一行）；展开后显示整月 */
    var cells = [];
    if(schCalExpanded){
      var first = new Date(year, mon, 1), startWd = first.getDay();
      var daysInMon = new Date(year, mon + 1, 0).getDate();
      for(var i = 0; i < startWd; i++){
        var pd = new Date(year, mon, 1 - (startWd - i));
        cells.push({iso:scdISO(pd), d:pd.getDate(), mut:true});
      }
      for(var dnum = 1; dnum <= daysInMon; dnum++){
        var iso = scdISO(new Date(year, mon, dnum));
        cells.push({iso:iso, d:dnum, mut:false});
      }
      while(cells.length % 7 !== 0){
        var nd = new Date(year, mon + 1, cells.length - startWd - daysInMon + 1);
        cells.push({iso:scdISO(nd), d:nd.getDate(), mut:true});
      }
    } else {
      var sel = new Date(schCalDate + 'T00:00:00');
      var weekStart = new Date(sel); weekStart.setDate(sel.getDate() - sel.getDay()); /* 周日为起点 */
      for(var k = 0; k < 7; k++){
        var cd = new Date(weekStart); cd.setDate(weekStart.getDate() + k);
        cells.push({iso:scdISO(cd), d:cd.getDate(), mut:(cd.getMonth() !== mon || cd.getFullYear() !== year)});
      }
    }
    var today = scdISO(new Date());
    h += '<div class="sch-cal-days">' + cells.map(function(c){
      var has = scheduleCalendarWindows(c.iso).length > 0;
      var isSel = c.iso === schCalDate;
      var isToday = c.iso === today;
      return '<button data-caldate="' + c.iso + '" class="' + (c.mut ? 'mut ' : '') + (isSel ? 'sel' : '') + (isToday ? ' today' : '') + '"'
        + (isToday ? ' aria-current="date"' : '') + '>' + c.d
        + (has ? '<i></i>' : '') + '</button>';
    }).join('') + '</div>';
    h += '<button class="sch-cal-expand" data-calexp>' + (schCalExpanded ? '收起 ∧' : '展开 ∨') + '</button>';
    var windows = scheduleCalendarWindows(schCalDate);
    var visibleWindows = windows.filter(function(window){
      var task = window.task;
      return !kw || schedTaskNames(task).toLowerCase().includes(kw)
        || task.time.includes(kw) || schedRepText(task).toLowerCase().includes(kw);
    });
    var warnings = scheduleWarningWindows(visibleWindows);
    h += (schCalendarOptionTwo ? renderScheduleTimeline(visibleWindows, schCalDate, kw, warnings)
      : renderScheduleStartGroups(visibleWindows, schCalDate, kw, warnings)) + '</div>';
    return h;
  }
  function scheduleTimelineLanes(windows){
    var groups = [], group, laneEnds;
    windows.forEach(function(window){
      var start = Math.max(0, window.start);
      var end = Math.min(1440, window.end);
      if(!group || start >= Math.max(...laneEnds)){
        group = [];
        laneEnds = [];
        groups.push(group);
      }
      var lane = laneEnds.findIndex(function(laneEnd){ return start >= laneEnd; });
      if(lane < 0) lane = laneEnds.length;
      laneEnds[lane] = end;
      group.push({window:window, start:start, end:end, lane:lane});
    });
    return groups;
  }
  function escapeScheduleText(text){
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  }
  function scheduleWarningWindows(windows){
    var warnings = new Set();
    windows.forEach(function(later, index){
      var delay = later.task.taskWindow;
      for(var i = 0; i < index; i++){
        var earlier = windows[i];
        var wait = earlier.end - later.start;
        if(wait <= 0 || (delay?.on && wait <= delay.min)) continue;
        warnings.add(earlier);
        warnings.add(later);
      }
    });
    return warnings;
  }
  function renderScheduleStartGroups(windows, date, query, warnings){
    if(!windows.length) return taskEmptyHTML(query ? '未找到匹配的任务' : '暂无任务');
    var groups = new Map();
    windows.forEach(function(window){
      var start = window.start;
      if(!groups.has(start)) groups.set(start, []);
      groups.get(start).push(window);
    });
    var rows = Array.from(groups, function([start, items]){
      var cards = items.map(function(window){
        var task = window.task;
        var overlaps = warnings.has(window);
        var range = scheduleCalendarTime(date, window.start) + '–' + scheduleCalendarTime(date, window.end);
        var icons = new Set((task.binds?.length ? task.binds : [task]).map(function(bind){
          return bind.type === 'wash' ? ICO_TPL_WASH : ICO_TPL_SWEEP;
        }));
        return '<button type="button" class="sch-hour-card" data-sid="' + task.id + '" data-sa="edit"'
          + (overlaps ? ' aria-label="' + escapeScheduleText(range + ' ' + schedTaskNames(task) + '，时间重叠') + '"' : '')
          + taskEditDisabledAttr(task.id, 'sch') + '><span class="sch-hour-range">' + range
          + '</span>'
          + '<span class="sch-blk-task"><span class="sch-blk-icons" aria-hidden="true">' + Array.from(icons).join('') + '</span>'
          + '<span>' + escapeScheduleText(schedTaskNames(task)) + '</span></span></button>';
      }).join('');
      return '<div class="sch-hour-group"><span class="sch-hour-label">' + scheduleCalendarTime(date, start) + '</span>'
        + '<div class="sch-hour-items">' + cards + '</div></div>';
    }).join('');
    return '<div class="sch-hour-groups">' + rows + '</div>';
  }
  var expandedScheduleGaps = new Set();
  function renderScheduleTimeline(windows, date, query, warnings){
    if(!windows.length) return taskEmptyHTML(query ? '未找到匹配的任务' : '暂无任务');
    var minuteHeight = 1.4;
    var occupiedHours = Array.from({length:24}, function(_, hour){ return hour; }).filter(function(hour){
      return windows.some(function(window){ return window.start < (hour + 1) * 60 && window.end > hour * 60; });
    });
    var hourOffsets = new Map(), timelineHeight = 0;
    function timelineTick(hour, top){
      return '<div class="sch-tl-tick" style="top:' + top + 'px"><span>' + pad2(hour) + ':00</span></div>';
    }
    var ticks = occupiedHours.map(function(hour, index){
      hourOffsets.set(hour, timelineHeight);
      var markup = timelineTick(hour, timelineHeight);
      timelineHeight += 60 * minuteHeight;
      var nextHour = occupiedHours[index + 1];
      if(nextHour === undefined || nextHour === hour + 1) return markup;

      var key = date + ':' + (hour + 1) + ':' + nextHour;
      var expanded = expandedScheduleGaps.has(key);
      if(!expanded){
        var hourEnd = (hour + 1) * 60;
        var lastTaskEnd = Math.max(...windows.filter(function(window){
          return window.start < hourEnd && window.end > hour * 60;
        }).map(function(window){ return Math.min(window.end, hourEnd); }));
        timelineHeight -= (hourEnd - lastTaskEnd) * minuteHeight;
      }
      var label = (expanded ? '折叠' : '展开') + '空档 ' + pad2(hour + 1) + ':00–' + pad2(nextHour) + ':00';
      markup += '<button type="button" class="sch-tl-gap" data-cal-gap="' + key + '" aria-expanded="' + expanded
        + '" aria-label="' + label + '" title="' + label + '" style="top:' + (timelineHeight + 3) + 'px">'
        + '<span aria-hidden="true">' + (expanded ? '⌃' : '⌄') + '</span></button>';
      timelineHeight += 34;
      if(expanded){
        for(var emptyHour = hour + 1; emptyHour < nextHour; emptyHour++){
          markup += timelineTick(emptyHour, timelineHeight + (emptyHour - hour - 1) * 60 * minuteHeight);
        }
      }
      if(expanded) timelineHeight += (nextHour - hour - 1) * 60 * minuteHeight;
      return markup;
    }).join('');
    var blocks = scheduleTimelineLanes(windows).map(function(group){
      var columns = Math.max(...group.map(function(slot){ return slot.lane; })) + 1;
      return group.map(function(slot){
        var window = slot.window, task = window.task;
        var overlaps = warnings.has(window);
        var range = scheduleCalendarTime(date, window.start) + '–' + scheduleCalendarTime(date, window.end);
        var name = schedTaskNames(task);
        var label = escapeScheduleText(range + ' ' + name + (overlaps ? '，时间重叠' : ''));
        var icons = new Set((task.binds?.length ? task.binds : [task]).map(function(bind){
          return bind.type === 'wash' ? ICO_TPL_WASH : ICO_TPL_SWEEP;
        }));
        var hour = Math.floor(slot.start / 60);
        var top = hourOffsets.get(hour) + (slot.start % 60) * minuteHeight;
        var style = 'top:' + top + 'px;height:' + (slot.end - slot.start) * minuteHeight
          + 'px;--lane-start:' + slot.lane / columns * 100 + '%;--lane-width:' + 100 / columns + '%';
        var layout = columns === 1 ? '' : slot.end - slot.start >= 28 ? ' sch-blk-narrow' : ' sch-blk-short';
        return '<button type="button" class="sch-blk' + layout + '" data-sid="' + task.id
          + '" data-sa="edit" title="' + label + '" aria-label="' + label + '"' + taskEditDisabledAttr(task.id, 'sch')
          + ' style="' + style + '"><span class="sch-blk-task"><span class="sch-blk-icons" aria-hidden="true">'
          + Array.from(icons).join('') + '</span><span class="sch-blk-name">' + escapeScheduleText(name) + '</span></span>'
          + '<small class="sch-blk-range">' + range
          + '</small></button>';
      }).join('');
    }).join('');
    return '<div class="sch-tl" style="height:' + timelineHeight + 'px">'
      + ticks + '<div class="sch-tl-track">' + blocks + '</div></div>';
  }
  function openTasks(tab){
    if(tab) tkTab = tab;
    tkHost = 'tkList';
    tkFlt.kw = '';
    var sp = $('#tkSearchPop'); if(sp) sp.classList.remove('on');
    var inp = $('#tkSearch'); if(inp){ inp.value = ''; var box = inp.closest('.tk-search'); if(box) box.classList.remove('has-val'); }
    renderTasks();
    only('sTasks');
  }
  /* 设备详情 → 独立的清洁任务 / 定时任务列表页 */
  var tplReturnFilter = 'local';
  function setTplPageFilter(filter){
    tkFlt.own = filter;
    tkFlt.kw = '';
    tkFlt.tplR = 'all';
    tkSel.mode = false;
    tkSel.set = {};
    $('#tplSearchPop').classList.remove('on');
    $('#tplSearch').value = '';
    $('#tplSearchBox').classList.remove('has-val');
    var cloud = filter === 'shared';
    $('#sTplList').classList.toggle('tpl-cloud', cloud);
    $('#tplPageBack').setAttribute('aria-label', cloud ? '返回清洁任务' : '返回设备详情');
    $('#tplPageCloud').hidden = cloud;
    $('#tplPageAdd').hidden = cloud;
    $('#tplList').scrollTop = 0;
    renderTkList();
    document.dispatchEvent(new Event('pudulink-list-change'));
  }
  function openTplPage(){
    tkTab = 'tpl'; tkHost = 'tplList';
    setTplPageFilter(tkFlt.own === 'fav' ? 'fav' : 'local');
    only('sTplList');
  }
  function openSchPage(){
    tkTab = 'sch'; tkHost = 'schList';
    tkFlt.kw = ''; tkSel.mode = false; tkSel.set = {};
    var si = $('#schSearch'); if(si){ si.value = ''; var sb = si.closest('.tk-search'); if(sb) sb.classList.remove('has-val'); }
    renderTkList();
    only('sSchList');
  }

  /* ---------- 执行 / 编辑 ---------- */
  function applyCfg(o){
    S.type = o.type || 'sweep';
    if(o.floor && FLOORS[o.floor]) S.floor = o.floor;
    if(o.zone) S.zone = o.zone;
    if(S.type === 'sweep'){ S.sweepMode = o.sub || 'std'; S.spec = o.spec || 'jump'; }
    else { S.washMode = o.sub === 'wspec' ? 'wspec' : 'wstd'; S.washSpec = WASH_SPEC_NAMES[o.spec] ? o.spec : 'strong'; }
    S.mode = 'normal'; S.pin = null; S.pinLabel = ''; S.pinArea = 0; S.pinStain = '';
    $$('#floorSeg button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-f') === S.floor); });
    renderAll();
  }
  function runTask(o){
    var e = estOf(o), label = taskLabelOf(o);
    if(tkBusy()){
      QUEUE.push({id:uid('q'), tplId:o.id, label:label, src:o.src || 'tpl', area:e.sqm, min:e.min, water:e.water,
        floor:o.floor, zone:o.zone, type:o.type, sub:o.sub, spec:o.spec, config:JSON.parse(JSON.stringify(o))});
      renderHub(); renderPinQueue(); renderTasks();
      toast('机器正在执行任务，已加入队列（第 ' + QUEUE.length + ' 位）');
      return;
    }
    if(o.areaMap) restoreArea(o);
    loadCleanOptions(o);
    applyCfg(o);
    S.taskSrc = o.src || 'tpl';
    startTask(label, e.sqm, e.min, e.water, o.id, o.src === 'sch' ? o : null);
    renderHub(); renderPinQueue(); renderTasks();
  }
  function pushPinTask(o){
    if(tkBusy()){
      QUEUE.push({id:uid('q'), label:o.label, src:'pin', area:o.area, min:o.min, water:o.water,
        floor:S.floor, zone:S.zone, type:S.type, sub:(S.type === 'sweep' ? S.sweepMode : S.washMode),
        pin:o.pin, pinLabel:o.pinLabel, video:o.video});
      renderPinQueue(); renderHub(); renderTasks();
      toast('已加入队列（第 ' + QUEUE.length + ' 位）');
      return QUEUE[QUEUE.length - 1];
    }
    S.taskSrc = 'pin';
    pinVideoExecuting = o.video ? {...o.video, floor:S.floor, startedAt:Date.now()} : null;
    startTask(o.label, o.area, o.min, o.water);
    renderPinQueue(); renderHub(); renderTasks();
  }
  function tkNext(){
    if(!QUEUE.length) return;
    var q = QUEUE.shift();
    S.taskSrc = q.src || 'tpl';
    if(q.src === 'pin' && q.pin){
      pinVideoExecuting = q.video ? {...q.video, floor:q.floor, startedAt:Date.now()} : null;
      if(q.video){
        applyCfg(q);
        pinVideoArrivalUntil = Date.now() + 3000;
      }
      S.mode = 'pin'; S.floor = q.floor || S.floor; S.pin = q.pin; S.pinLabel = q.pinLabel || '视频识别';
      $$('#floorSeg button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-f') === S.floor); });
      renderAll();
      startTask(q.label, q.area, q.min, q.water);
    } else {
      if(q.config?.areaMap) restoreArea(q.config);
      loadCleanOptions(q.config || q);
      applyCfg(q);
      startTask(q.label, q.area, q.min, q.water, q.tplId, q.src === 'sch' ? q.config : null);
    }
    renderPinQueue(); renderHub(); renderTasks();
    toast('已开始队列中的下一个任务');
  }
  function exitTplEdit(){
    TPLEDIT = null;
    var bar = $('#tplEditBar'); if(bar) bar.style.display = 'none';
    var t = $('#saveTplT'); if(t) t.textContent = '保存任务';
  }
  function captureArea(){
    return {areaMap:S.areaMap, areaSort:S.areaSort, areas:S.areas.slice(), pointSel:Object.assign({}, S.pointSel)};
  }
  function restoreArea(area){
    S.areaMap = area.areaMap || '';
    S.areaSort = area.areaSort || 'smart';
    S.areas = (area.areas || []).slice();
    S.pointSel = Object.assign({}, area.pointSel, {home:[].concat(area.pointSel?.home || [])});
  }
  function cleanDraft(){
    return Object.assign(captureArea(), {
      name:S.taskName.trim(), type:S.type, floor:S.floor, zone:S.zone, spec:S.type === 'wash' ? S.washSpec : S.spec,
      sub:S.type === 'sweep' ? S.sweepMode : S.washMode,
      lv:Object.assign({}, S.lv), sw:Object.assign({}, S.sw),
      adv:Object.assign({}, S.adv), carpet:S.carpet
    });
  }
  var defaultCleanOptions = {lv:Object.assign({}, S.lv), sw:Object.assign({}, S.sw), adv:Object.assign({}, S.adv), carpet:S.carpet};
  function loadCleanOptions(task){
    ['lv','sw','adv'].forEach(function(key){
      S[key] = Object.assign({}, defaultCleanOptions[key], task[key]);
    });
    delete S.adv.obsH;
    S.adv.obsHVal = normalizeObstacleHeight(S.adv.obsHVal);
    S.carpet = task.carpet || defaultCleanOptions.carpet;
    S.advOpen = false;
  }
  const copyTimeoutMs = 10000; // 演示值，待确认
  let pendingCopy = null;
  function cancelPendingCopy(){
    if(!pendingCopy) return;
    clearTimeout(pendingCopy.response);
    clearTimeout(pendingCopy.timeout);
    pendingCopy = null;
    $('#copyLoading').hidden = true;
  }
  function copyTpl(task, outcome = 'success'){
    if(pendingCopy || !requireRobotOnline()) return;
    const request = pendingCopy = {};
    $('#copyLoading').hidden = false;
    function finish(ok){
      if(pendingCopy !== request) return;
      cancelPendingCopy();
      if(!ok || !taskOnline()){ toast('复制失败，请重试'); return; }
      addTaskCopy(task);
    }
    request.timeout = setTimeout(() => finish(false), copyTimeoutMs);
    // 本地模拟请求。超时场景不返回结果。
    if(outcome !== 'timeout') request.response = setTimeout(() => finish(outcome === 'success'), 900);
  }
  function addTaskCopy(task){
    var {shared, downloaded, dl, fav, ...copy} = structuredClone(task);
    var baseName = task.copyBaseName || task.name;
    copy.copyBaseName = baseName;
    var index = 1;
    do {
      var suffix = index === 1 ? '_副本' : '_副本 ' + index;
      copy.name = baseName.slice(0, 30 - suffix.length) + suffix;
      index++;
    } while(TPL.some(function(item){ return item.name === copy.name; }));
    Object.assign(copy, {id:uid('n'), created:nowStamp(), last:'尚未执行'});
    TPL.push(copy);
    tkFlt.own = 'local';
    refreshCurrentList(); renderHub(); renderTplBadge();
  }
  function editTpl(id){
    if(!requireRobotOnline()) return;
    if(taskEditBlocked(id, 'tpl')){ notifyTaskEditBlocked(); return; }
    var t = TPL.filter(function(x){ return x.id === id; })[0]; if(!t) return;
    formOrigin = curScreen;
    TPLEDIT = id;
    S.taskName = t.name;
    restoreArea(t.areaMap ? t : {
      areaMap:t.floor, areas:t.zone === 'all' ? mapOrderOf(t.floor).slice() : [zoneKey(t.floor, t.zone)]
    });
    loadCleanOptions(t);
    applyCfg(t);
    $('#tplEditBar').style.display = '';
    $('#tplEditName').textContent = t.name;
    $('#saveTplT').textContent = '保存任务';
    openCreate('normal');
  }
  function editSched(id){
    if(!requireRobotOnline()) return;
    if(taskEditBlocked(id, 'sch')){ notifyTaskEditBlocked(); return; }
    var s = SCH.filter(function(x){ return x.id === id; })[0]; if(!s) return;
    scheduleNoCleanPreview = false;
    formOrigin = curScreen;
    scheduleEditId = id;
    exitTplEdit();
    applyCfg({type:s.type, sub:s.sub, spec:s.spec, floor:s.floor, zone:s.zone});
    S.mode = 'sched'; S.rep = s.rep; S.time = s.timeStart || s.time;
    S.timeStart = s.timeStart || s.time;
    S.days = s.days ? s.days.slice() : (s.rep === 'work' ? [1,2,3,4,5] : [0,1,2,3,4,5,6]);
    S.dates = s.dates ? s.dates.slice() : null;
    S.workMode = s.workMode || 'cover';
    S.repeatDur = s.repeatDur ? {on:s.repeatDur.on, h:s.repeatDur.h, m:s.repeatDur.m} : {on:false, h:0, m:null};
    S.taskWindow = s.taskWindow ? {on:s.taskWindow.on, min:s.taskWindow.min} : {on:false, min:30};
    if(s.binds && s.binds.length){
      S.schedBind = s.binds.map(function(task){ return {...task, _uid:uid('b')}; });
      S.schedBindFloor = S.schedBind[0].floor;
    } else {
      S.schedBind = [{id:s.bindId || 'cur', name:s.name, type:s.type, sub:s.sub, spec:s.spec, floor:s.floor, zone:s.zone, last:s.last, _uid:uid('b')}];
      S.schedBindFloor = S.schedBind[0].floor;
    }
    S.bindOpen = false;
    renderAll(); openCreate('sched');
  }
  var robotOnline = true;
  function taskOnline(){ return robotOnline && navigator.onLine !== false; }
  function syncTaskAvailability(){
    const offline = !taskOnline();
    document.querySelectorAll('#schPageAdd,[data-sa="new"],#tkAddIcon').forEach(button => {
      const unavailable = (button.id !== 'tkAddIcon' || tkTab === 'sch') && noLocalCleanTasks();
      button.classList.toggle('no-clean-task', unavailable);
      if(unavailable) button.setAttribute('aria-haspopup','dialog');
      else button.removeAttribute('aria-haspopup');
    });
    document.querySelectorAll('#tplPageAdd,#schPageAdd,#tkAddIcon,[data-ta="new"],[data-sa="new"],[data-ta="edit"],[data-ta="copy"],[data-ta="delete"],[data-sa="edit"],[data-sa="del"],[data-swdel]').forEach(button => {
      if(offline && !button.disabled){
        button.dataset.offlineLock = 'true';
        button.disabled = true;
      } else if(!offline && button.dataset.offlineLock){
        delete button.dataset.offlineLock;
        button.disabled = false;
      }
    });
  }
  function setRobotOnline(value){
    robotOnline = value;
    syncTaskAvailability();
  }
  window.addEventListener('online', syncTaskAvailability);
  window.addEventListener('offline', syncTaskAvailability);
  syncTaskAvailability();
  function requireRobotOnline(){
    // The prototype has no live robot connection. Preview routes simulate robot offline.
    if(taskOnline()) return true;
    toast('机器人已离线，请检查机器人网络后重试。');
    return false;
  }
  function noLocalCleanTasks(){
    return scheduleNoCleanPreview || !TPL.some(isLocalTask);
  }
  function newTask(m){
    if(m !== 'pin' && !requireRobotOnline()) return;
    if(m === 'sched' && noLocalCleanTasks()){
      askConfirm('暂无清洁任务', '请先创建清洁任务，再新建定时任务。', '去创建', function(){
        scheduleNoCleanPreview = false;
        openTplPage();
        newTask('normal');
      }, {danger:false});
      return;
    }
    formOrigin = curScreen;
    scheduleEditId = null;
    exitTplEdit();
    S.mode = m || 'normal';
    if(S.mode === 'pin'){ S.pin = null; S.pinLabel = ''; S.pinArea = 0; S.pinStain = ''; }
    if(S.mode === 'sched'){
      schedDraftReset();
    }
    if(S.mode === 'normal'){
      restoreArea({});
      loadCleanOptions({});
      S.type = 'sweep'; S.sweepMode = 'std'; S.washMode = 'wstd'; S.spec = 'jump'; S.washSpec = 'strong';
    }
    S.taskName = S.mode === 'normal' ? nextTaskName() : '';
    renderAll();
    openCreate(S.mode);
  }
  /* ---------- 定时任务：iOS 风格滚轮时间 / 自定义日期日历 / 保存 ---------- */
  function scPad2(n){ return (n < 10 ? '0' : '') + n; }
  function scdISO(d){ return d.getFullYear() + '-' + scPad2(d.getMonth() + 1) + '-' + scPad2(d.getDate()); }
  function scdParse(s){ var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function scdnum(d){ return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function scMakeWheel(el, count, init, cb){
    var arr = [], i;
    for(i = 0; i < count; i++) arr.push(i);
    el.innerHTML = arr.map(function(v){ return '<div class="wi">' + scPad2(v) + '</div>'; }).join('');
    var t;
    el.addEventListener('scroll', function(){
      clearTimeout(t);
      t = setTimeout(function(){
        var k = Math.max(0, Math.min(count - 1, Math.round(el.scrollTop / 34)));
        if(el.scrollTop !== k * 34) el.scrollTop = k * 34;
        scPaintWheel(el, k);
        if(cb) cb(k);
      }, 110);
    });
  }
  function scPaintWheel(el, i){
    var ch = el.children;
    for(var k = 0; k < ch.length; k++) ch[k].classList.toggle('cur', k === i);
  }
  function scWheelSet(el, v){
    el.scrollTop = v * 34;
    scPaintWheel(el, v);
  }
  function scWheelValue(el){
    return Math.max(0, Math.min(el.children.length - 1, Math.round(el.scrollTop / 34)));
  }
  var scSH = $('#scSH'), scSM = $('#scSM');
  scMakeWheel(scSH, 24, 9);
  scMakeWheel(scSM, 60, 0);
  var schedTimeTrigger = null;
  var defaultRobotTimeZone = 'Asia/Shanghai';
  var robotTimeZone = defaultRobotTimeZone;
  function scheduleTimeZoneHint(robotZone, phoneZone){
    if(!robotZone) return '暂无法获取机器人时区，将按机器人时区执行。';
    if(robotZone === phoneZone) return '';
    var formatter = new Intl.DateTimeFormat('en', {timeZone:robotZone, timeZoneName:'longOffset'});
    var offset = formatter.formatToParts(new Date()).find(function(part){ return part.type === 'timeZoneName'; }).value.replace('GMT', 'UTC');
    return '将按机器人时区 ' + offset + ' 执行。';
  }
  function paintSchedTime(){
    var value = $('#schedTimeStart');
    value.textContent = S.timeStart || '请选择';
    value.classList.toggle('is-placeholder', !S.timeStart);
    var hint = $('#schedTimezoneHint');
    var phoneZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    hint.textContent = scheduleTimeZoneHint(robotTimeZone, phoneZone);
    hint.hidden = !hint.textContent;
  }
  function closeSchedTime(){
    var mask = $('#schedTimeMask');
    mask.classList.remove('on');
    mask.inert = true;
    $('#sCreate').inert = false;
    schedTimeTrigger?.focus({preventScroll:true});
    schedTimeTrigger = null;
  }
  $$('[data-sched-time]').forEach(function(button){
    button.addEventListener('click', function(){
      schedTimeTrigger = button;
      var mask = $('#schedTimeMask');
      mask.inert = false;
      mask.classList.add('on');
      $('#sCreate').inert = true;
      var time = (S.timeStart || '00:00').split(':').map(Number);
      scWheelSet(scSH, time[0]); scWheelSet(scSM, time[1]);
      $('#schedTimeCancel').focus({preventScroll:true});
    });
  });
  $('#schedTimeCancel').addEventListener('click', closeSchedTime);
  $('#schedTimeMask').addEventListener('click', function(e){ if(e.target === this) closeSchedTime(); });
  $('#schedTimeMask').addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ e.preventDefault(); closeSchedTime(); }
  });
  $('#schedTimeOk').addEventListener('click', function(){
    S.time = S.timeStart = scPad2(scWheelValue(scSH)) + ':' + scPad2(scWheelValue(scSM));
    paintSchedTime();
    closeSchedTime();
  });
  /* 自定义日期：复用勿扰模式的日历范围选择 */
  var SCHCAL = {s:null, e:null};
  function renderSchedCal(){
    var today = new Date(); today.setHours(0,0,0,0);
    var t0 = scdnum(today), html = '';
    for(var i = 0; i < 12; i++){
      var first = new Date(today.getFullYear(), today.getMonth() + i, 1);
      var dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      html += '<div class="cal-m"><div class="cal-mt">' + first.getFullYear() + '年' + (first.getMonth() + 1) + '月</div><div class="cal-grid">';
      for(var b0 = 0; b0 < first.getDay(); b0++) html += '<span></span>';
      for(var d = 1; d <= dim; d++){
        var dt = new Date(first.getFullYear(), first.getMonth(), d);
        var n = scdnum(dt), past = n < t0;
        html += '<button type="button" class="cal-d' + (past ? ' dim' : '') + '"'
          + (past ? ' disabled' : ' data-d="' + scdISO(dt) + '"')
          + (n === t0 ? ' data-t="1"' : '') + ' data-n="' + d + '">' + d + '</button>';
      }
      html += '</div></div>';
    }
    $('#schedCalScroll').innerHTML = html;
    paintSchedCal();
  }
  function paintSchedCal(){
    var s = SCHCAL.s, e = SCHCAL.e;
    $$('#schedCalScroll .cal-d').forEach(function(b){
      if(!b.getAttribute('data-d')) return;
      var v = b.getAttribute('data-d'), isS = v === s, isE = v === e;
      var inR = s && e && v > s && v < e;
      b.classList.toggle('inr', !!inR);
      b.classList.toggle('sel-s', isS);
      b.classList.toggle('sel-e', isE);
      var lab = isS ? '开始' : (isE ? '结束' : (b.getAttribute('data-t') ? '今天' : ''));
      b.innerHTML = b.getAttribute('data-n') + (lab ? '<i>' + lab + '</i>' : '');
    });
    $('#schedCalS').textContent = s ? s.slice(5).replace('-', '/') : '—';
    $('#schedCalE').textContent = e ? e.slice(5).replace('-', '/') : '—';
    $('#schedCalN').textContent = (s && e) ? '共' + (Math.round((scdParse(e) - scdParse(s)) / 86400000) + 1) + '天' : '共—天';
  }
  function openSchedCal(){
    SCHCAL.s = S.dates ? S.dates[0] : null;
    SCHCAL.e = S.dates ? S.dates[1] : null;
    renderSchedCal();
    $('#schedCalMask').classList.add('on');
  }
  $('#schedDateS').addEventListener('click', openSchedCal);
  $('#schedDateE').addEventListener('click', openSchedCal);
  $('#schedCalScroll').addEventListener('click', function(e){
    var b = e.target.closest('.cal-d'); if(!b || b.disabled) return;
    var v = b.getAttribute('data-d');
    if(!SCHCAL.s || (SCHCAL.s && SCHCAL.e)){ SCHCAL.s = v; SCHCAL.e = null; }
    else if(v >= SCHCAL.s){ SCHCAL.e = v; }
    else { SCHCAL.s = v; }
    paintSchedCal();
  });
  $('#schedCalOk').addEventListener('click', function(){
    if(!SCHCAL.s || !SCHCAL.e){ toast('请选择开始和结束日期'); return; }
    S.dates = [SCHCAL.s, SCHCAL.e];
    paintSchedDates();
    $('#schedCalMask').classList.remove('on');
  });
  $('#schedCalMask').addEventListener('click', function(e){
    if(e.target.closest('[data-close]') || e.target.id === 'schedCalMask') $('#schedCalMask').classList.remove('on');
  });
  var drainDemo = false;
  var drainTask = {id:'drain-demo', name:'大厅洗地及清水排放', type:'wash', sub:'wstd', floor:'1F', zone:'hall', hasDrainArea:true};
  function bindCandidates(){
    var arr = TPL.slice();
    if(drainDemo || S.schedBind?.some(t => t.id === drainTask.id)) arr.push(drainTask);
    arr.push({id:'dust1', name:'大厅地毯尘推', type:'dust', floor:'1F', zone:'hall'});
    arr.unshift({id:'cur', name:'当前清洁配置', areaMap:S.areaMap, type:S.type, sub:(S.type === 'sweep' ? S.sweepMode : S.washMode), spec:S.spec, floor:S.floor, zone:S.zone, last:'实时参数'});
    return arr;
  }
  function scheduleExecutionOrder(tasks){
    return tasks.filter(task => !task.hasDrainArea).concat(tasks.filter(task => task.hasDrainArea));
  }
  function renderSchedBind(){
    var nameEl = $('#schedBindName'), subEl = $('#schedBindSub');
    var sel = S.schedBind || [];
    if(nameEl) nameEl.textContent = '选择清洁任务';
    if(subEl) subEl.textContent = sel.length ? '已选 ' + sel.length + ' 项' : '未选择';
    $('#schedDrainHelp').hidden = sel.length < 2 || !sel.some(task => task.hasDrainArea);
    var selList = $('#bpSelList');
    selList.hidden = !sel.length;
    selList.innerHTML = sel.map(function(x, i){
      if(!x._uid) x._uid = uid('b');
      return '<div class="bsi" data-uid="' + x._uid + '">'
        + '<button type="button" class="picked-remove" data-bpr="' + x._uid + '" aria-label="移除 ' + x.name + '"><span aria-hidden="true"></span></button>'
        + '<span class="ai-rank">' + (i + 1) + '</span>'
        + '<span class="tpl-ico" role="img" aria-label="' + (x.type === 'wash' ? '洗地' : '扫地') + '">' + (x.type === 'wash' ? ICO_TPL_WASH : ICO_TPL_SWEEP) + '</span>'
        + '<div class="bp-picked-info"><b>' + x.name + '</b>'
        + '<small>' + (x.mapLabel || tplMapLabel(x)) + '</small></div>'
        + '<button type="button" class="ai-drag" aria-label="调整顺序，可用上下方向键" title="拖拽排序">☰</button></div>';
    }).join('');
    $('#btnSchedBind').classList.remove('needs-selection');
  }

  /* ---------- 选择清洁任务：独立页 ---------- */
  var BPD = [], BPKW = '';
  function openBindPick(preview){
    BPD = S.schedBind.map(function(task){ return {...task, _uid:task._uid || uid('b')}; });
    BPKW = '';
    var inp = $('#bpSearch'); if(inp) inp.value = '';
    $('#bpSearchBox').classList.remove('has-val');
    renderBindPick(); only('sBindPick');
  }
  function previewBindBlock(reason){
    openSchPage(); newTask('sched'); openBindPick(true);
    if(reason !== 'coop') bpAdd('n1');
    var trigger = $('#bpList').querySelector('[data-bp-blocked="' + reason + '"]');
    trigger?.closest('.bp-task-card')?.scrollIntoView({block:'center'});
  }
  function bindBlock(t){
    if(S.robotModel === 'CC1' && t.partnerMap) return 'coop';
    if(BPD.some(x => x.type === 'sweep' && t.type === 'wash' || x.type === 'wash' && t.type === 'sweep')) return 'wash';
    if(BPD.some(x => x.type === 'sweep' && t.type === 'dust' || x.type === 'dust' && t.type === 'sweep')) return 'dust';
    if(BPD.length && t.floor !== BPD[0].floor) return 'map';
    return BPD.length >= 5 ? 'limit' : '';
  }
  function renderBindPick(){
    var list = $('#bpList'); if(!list) return;
    var kw = (BPKW || '').toLowerCase();
    var arr = bindCandidates().filter(function(x){ return !kw || x.name.toLowerCase().indexOf(kw) >= 0; });
    if(!arr.length){ list.innerHTML = '<div class="bp-empty">没有匹配的清洁任务</div>'; }
    else list.innerHTML = arr.map(function(t){
      var count = BPD.filter(function(task){ return task.id === t.id; }).length;
      var selected = count > 0;
      var blocked = !selected && bindBlock(t);
      var primary;
      if(selected){
        primary = '<div class="bp-stepper"><button type="button" data-bp-remove="' + t.id + '" aria-label="移除 ' + t.name + ' 的最后一次执行" title="移除该任务的最后一次执行">−</button>'
          + '<button type="button" data-bp-append="' + t.id + '" aria-label="再次添加 ' + t.name
          + '" title="追加到执行顺序末尾"' + (BPD.length >= 5 ? ' aria-disabled="true"' : '') + '>+</button></div>';
      } else {
        primary = '<input type="checkbox" class="bp-check"' + (blocked ? ' data-bp-blocked="' + blocked + '"' : '') + ' data-bpt="' + t.id + '" aria-label="选择清洁任务"'
          + (blocked ? ' disabled' : '') + '>';
      }
      if(blocked === 'limit'){
        primary += '<button type="button" class="bp-blocked-hit" data-bp-blocked="' + blocked + '" aria-label="查看选择上限"></button>';
      }
      var countBadge = selected ? '<span class="ai-rank bp-card-rank">' + count + ' 次</span>' : '';
      return tplCardHTML(t, {classes:' bp-task-card' + (selected ? ' on' : '') + (blocked ? ' dis' : ''), primary:primary, more:countBadge});
    }).join('');
    var c = $('#bpCount'); if(c) c.textContent = '已选 ' + BPD.length + ' / 5';
  }
  function bpAdd(id){
    if(BPD.length >= 5){ toast('最多选择 5 个清洁任务'); return; }
    var cand = bindCandidates().filter(function(x){ return x.id === id; })[0]; if(!cand) return;
    var reason = bindBlock(cand);
    if(reason) return;
    BPD.push({...cand, mapLabel:tplMapLabel(cand), _uid:uid('b')});
    renderBindPick();
  }
  function bpRemove(id){
    var i = -1;
    BPD.forEach(function(x, k){ if(x.id === id) i = k; });
    if(i < 0) return;
    BPD.splice(i, 1);
    renderBindPick();
  }
  function bpCommit(){
    if(!requireRobotOnline()) return;
    S.schedBind = BPD.slice(0, 5);
    S.schedBindFloor = S.schedBind[0]?.floor || null;
    renderSchedBind(); only('sCreate');
  }
  function renderSchedPanel(){
    setSchedRepeat(S.rep, true);
    paintWorkMode();
    paintSchedTime();
    renderSchedBind();
    paintNp();
  }

  /* ---------- 定时任务新增参数：清洁持续时长 / 允许延迟执行 ---------- */
  var npWheelReady = false;
  function npDurText(){ return S.repeatDur.m == null ? '请选择' : scPad2(S.repeatDur.h) + ' 时 ' + scPad2(S.repeatDur.m) + ' 分'; }
  function paintNp(){
    var rc = $('#npRepeat'), wc = $('#npWindow');
    if(!rc || !wc) return;
    rc.classList.toggle('off', !S.repeatDur.on);
    wc.classList.toggle('off', !S.taskWindow.on);
    var rs = $('#npRepeatSw'), ws = $('#npWindowSw');
    if(rs){ rs.classList.toggle('on', !!S.repeatDur.on); rs.setAttribute('aria-checked', S.repeatDur.on ? 'true' : 'false'); }
    if(ws){ ws.classList.toggle('on', !!S.taskWindow.on); ws.setAttribute('aria-checked', S.taskWindow.on ? 'true' : 'false'); }
    var vt = $('#npRepeatValText');
    if(vt){
      vt.textContent = npDurText();
      vt.classList.toggle('is-placeholder', S.repeatDur.m == null);
    }
    var durationHint = $('#npRepeatHint');
    var durationSelected = S.repeatDur.m != null;
    durationHint.hidden = !durationSelected;
    if(durationSelected){
      var duration = [S.repeatDur.h ? S.repeatDur.h + ' 小时' : '', S.repeatDur.m ? S.repeatDur.m + ' 分钟' : ''].filter(Boolean).join(' ');
      var durationText = '清洁 ' + duration + '后，机器人即停止并返航。';
      if(durationHint.textContent !== durationText) durationHint.textContent = durationText;
    }
    var waitingMinutes = Number(S.taskWindow.min);
    var hours = Math.floor(waitingMinutes / 60), minutes = waitingMinutes % 60;
    var waitText = [hours ? hours + ' 小时' : '', minutes ? minutes + ' 分钟' : ''].filter(Boolean).join(' ');
    var hint = $('#npWindowHint');
    var hintText = '到点无法执行时，最多等待 ' + waitText
      + '。超时则跳过本次清洁。';
    if(hint.textContent !== hintText) hint.textContent = hintText;
    $$('#npWindowChips .np-chip').forEach(function(b){
      var on = +b.getAttribute('data-min') === +S.taskWindow.min;
      b.classList.toggle('on', on);
      var ck = b.querySelector('svg');
      if(on && !ck) b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
      else if(!on && ck) ck.remove();
    });
  }
  function initNpWheels(){
    if(npWheelReady) return; npWheelReady = true;
    scMakeWheel($('#npDurH'), 24, 0);
    scMakeWheel($('#npDurM'), 60, 30);
  }
  function openNpDur(){
    if(!S.repeatDur.on){ toast('请先开启「限定清洁时长」'); return; }
    var hours = S.repeatDur.h;
    var minutes = S.repeatDur.m ?? 10;
    initNpWheels();
    $('#npDurMask').classList.add('on');
    setTimeout(function(){ scWheelSet($('#npDurH'), hours); scWheelSet($('#npDurM'), minutes); }, 30);
  }
  function closeNpDur(){ $('#npDurMask').classList.remove('on'); }
  $$('.np-help').forEach(function(help){
    help.addEventListener('toggle', function(){
      if(!help.open) return;
      $$('.np-help[open]').forEach(function(other){ if(other !== help) other.open = false; });
      var body = $('#csPageBody');
      var viewport = body.getBoundingClientRect();
      var card = help.closest('.np-card, .dcard').getBoundingClientRect();
      var bubble = help.querySelector('.np-help-text');
      var scale = viewport.height / body.offsetHeight || 1;
      var above = (card.top - viewport.top) / scale - 8;
      var below = (viewport.bottom - card.top) / scale - 52;
      bubble.style.maxHeight = '';
      var placeAbove = bubble.offsetHeight > below && above > below;
      help.classList.toggle('above', placeAbove);
      bubble.style.maxHeight = Math.max(40, placeAbove ? above : below) + 'px';
    });
    help.addEventListener('keydown', function(event){
      if(event.key === 'Escape' && help.open){
        help.open = false;
        help.querySelector('summary').focus();
      }
    });
  });
  document.addEventListener('click', function(event){
    $$('.np-help[open]').forEach(function(help){
      if(!help.contains(event.target)) help.open = false;
    });
  }, true);
  $('#npRepeatSw').addEventListener('click', function(){
    S.repeatDur.on = !S.repeatDur.on;
    paintNp();
    if(S.repeatDur.on) openNpDur();
  });
  $('#npWindowSw').addEventListener('click', function(){
    S.taskWindow.on = !S.taskWindow.on;
    paintNp();
  });
  $('#npRepeatVal').addEventListener('click', openNpDur);
  $('#npWindowChips').addEventListener('click', function(e){
    var b = e.target.closest('.np-chip'); if(!b) return;
    S.taskWindow.min = +b.getAttribute('data-min');
    paintNp();
  });
  $('#npDurOk').addEventListener('click', function(){
    var hours = scWheelValue($('#npDurH')), minutes = scWheelValue($('#npDurM'));
    if(hours * 60 + minutes < 10){ toast('最小持续时间为 10 分钟'); return; }
    S.repeatDur.h = hours; S.repeatDur.m = minutes;
    closeNpDur(); paintNp();
  });
  $('#npDurMask').addEventListener('click', function(e){
    if(e.target.closest('[data-close]') || e.target.id === 'npDurMask') closeNpDur();
  });
  $('#btnSchedBind').addEventListener('click', openBindPick);
  $('#bpBack').addEventListener('click', function(){ only('sCreate'); renderSchedBind(); });
  $('#bpOk').addEventListener('click', bpCommit);
  $('#bpSelList').addEventListener('keydown', function(e){
    var handle = e.target.closest('.ai-drag');
    var offset = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    if(!handle || !offset) return;
    e.preventDefault();
    var uid = handle.closest('[data-uid]').dataset.uid;
    var from = S.schedBind.findIndex(function(task){ return task._uid === uid; });
    var to = from + offset;
    if(to < 0 || to >= S.schedBind.length) return;
    S.schedBind.splice(to, 0, S.schedBind.splice(from, 1)[0]);
    renderSchedBind();
    this.querySelector('[data-uid="' + uid + '"] .ai-drag').focus();
  });
  $('#bpList').addEventListener('click', function(e){
    var remove = e.target.closest('[data-bp-remove]');
    if(remove){
      var removeId = remove.dataset.bpRemove;
      bpRemove(removeId);
      (this.querySelector('[data-bp-remove="' + removeId + '"]') || this.querySelector('[data-bpt="' + removeId + '"]'))?.focus({preventScroll:true});
      return;
    }
    var append = e.target.closest('[data-bp-append]');
    if(append){
      var id = append.dataset.bpAppend;
      bpAdd(id);
      this.querySelector('[data-bp-append="' + id + '"]')?.focus({preventScroll:true});
      return;
    }
    var blocked = e.target.closest('[data-bp-blocked]');
    if(blocked){
      if(blocked.dataset.bpBlocked === 'limit'){ toast('最多选择 5 个清洁任务'); return; }
      return;
    }
    var card = e.target.closest('.bp-task-card');
    if(card?.classList.contains('on')){
      BPD = BPD.filter(function(task){ return task.id !== card.dataset.tid; });
      renderBindPick();
      return;
    }
    var check = card?.querySelector('[data-bpt]');
    if(check && e.target !== check && !check.disabled) check.click();
  });
  $('#bpList').addEventListener('change', function(e){
    var check = e.target.closest('[data-bpt]'); if(!check) return;
    if(!check.checked) return;
    var id = check.dataset.bpt;
    var keyboardFocus = check.matches(':focus-visible');
    bpAdd(id);
    if(keyboardFocus) this.querySelector('[data-bp-remove="' + id + '"]')?.focus({preventScroll:true});
  });
  $('#bpSelList').addEventListener('click', function(e){
    var rm = e.target.closest('[data-bpr]'); if(!rm) return;
    var u = rm.getAttribute('data-bpr');
    S.schedBind = S.schedBind.filter(function(x){ return x._uid !== u; });
    S.schedBindFloor = S.schedBind[0]?.floor || null;
    renderSchedBind();
  });
  $('#bpSearch').addEventListener('input', function(){ BPKW = this.value.trim(); $('#bpSearchBox').classList.toggle('has-val', !!BPKW); renderBindPick(); });
  $('#bpSClear').addEventListener('click', function(){ $('#bpSearch').value=''; $('#bpSearch').focus(); BPKW=''; $('#bpSearchBox').classList.remove('has-val'); renderBindPick(); });
  /* 已选清洁任务：拖拽调整顺序 */
  function reorderByUid(arr, uids){
    var map = {}; arr.forEach(function(x){ map[x._uid] = x; });
    return uids.map(function(u){ return map[u]; }).filter(Boolean);
  }
  function bindSortDrag(listSel, itemSel, apply, handleSel){
    var list = $(listSel), drag = null;
    if(!list) return;
    list.addEventListener('pointerdown', function(event){
      if(event.button !== 0 || drag || event.target.closest('.picked-remove')) return;
      if(handleSel && !event.target.closest(handleSel)) return;
      var row = event.target.closest(itemSel);
      var rows = $$(itemSel, list);
      if(!row || rows.length < 2) return;
      drag = {row:row, rows:rows, id:event.pointerId, startY:event.clientY, active:false};
      list.setPointerCapture(event.pointerId);
    });
    list.addEventListener('pointermove', function(event){
      if(!drag || drag.id !== event.pointerId) return;
      if(!drag.active && Math.abs(event.clientY - drag.startY) < 5) return;
      drag.active = true;
      drag.row.classList.add('drag');
      var bounds = list.getBoundingClientRect();
      if(event.clientY < bounds.top + 24) list.scrollTop -= 10;
      else if(event.clientY > bounds.bottom - 24) list.scrollTop += 10;
      var before = $$(itemSel, list).find(function(row){
        if(row === drag.row) return false;
        var box = row.getBoundingClientRect();
        return event.clientY < box.top + box.height / 2;
      });
      list.insertBefore(drag.row, before || null);
    });
    function end(event){
      if(!drag || drag.id !== event.pointerId) return;
      var finished = drag;
      drag = null;
      if(!finished.active) return;
      finished.row.classList.remove('drag');
      if(event.type === 'pointerup') apply($$(itemSel, list));
      else list.append(...finished.rows);
    }
    list.addEventListener('pointerup', end);
    list.addEventListener('pointercancel', end);
    list.addEventListener('lostpointercapture', end);
  }
  bindSortDrag('#bpSelList', '.bsi', function(rows){
    S.schedBind = reorderByUid(S.schedBind, rows.map(function(row){ return row.dataset.uid; }));
    renderSchedBind();
  });
  function scheduleDuration(task){
    if(task.repeatDur?.on) return task.repeatDur.h * 60 + task.repeatDur.m;
    return scheduleEstimatedDuration(task);
  }
  function scheduleEstimatedDuration(task){
    var binds = task.binds?.length ? task.binds : [task];
    return binds.reduce(function(total, bind){ return total + estOf(bind).min; }, 0);
  }
  function scheduleStartMinute(task){
    var time = task.time.split(':').map(Number);
    return time[0] * 60 + time[1];
  }
  function scheduleDateOffset(iso, offset){
    var date = new Date(iso + 'T12:00:00');
    date.setDate(date.getDate() + offset);
    return scdISO(date);
  }
  function scheduleCalendarWindows(date){
    if(scheduleNoCleanPreview) return [];
    var windows = [];
    SCH.forEach(function(task){
      if(!task.on) return;
      var start = scheduleStartMinute(task);
      var duration = scheduleEstimatedDuration(task);
      for(var offset = 0; start - offset * 1440 + duration > 0; offset++){
        if(!schTaskOnDate(task, scheduleDateOffset(date, -offset))) continue;
        var relativeStart = start - offset * 1440;
        windows.push({task:task, start:relativeStart, end:relativeStart + duration});
      }
    });
    return windows.sort(function(a, b){ return a.start - b.start; });
  }
  function scheduleCalendarTime(date, minutes){
    var dayOffset = Math.floor(minutes / 1440);
    var minuteOfDay = minutes - dayOffset * 1440;
    var time = pad2(Math.floor(minuteOfDay / 60)) + ':' + pad2(minuteOfDay % 60);
    return dayOffset ? scheduleDateOffset(date, dayOffset).slice(5).replace('-', '/') + ' ' + time : time;
  }
  function schedulesConflict(task, other){
    var delta = scheduleStartMinute(other) - scheduleStartMinute(task);
    var duration = scheduleDuration(task), otherDuration = scheduleDuration(other);
    var today = scdISO(new Date());
    // Compare overlapping execution windows, including tasks that run past midnight.
    for(var offset = Math.ceil((-otherDuration - delta) / 1440);
        offset <= Math.floor((duration - delta) / 1440); offset++){
      var firstDate = today;
      if(task.rep === 'custom' && task.dates?.[0] > firstDate) firstDate = task.dates[0];
      if(other.rep === 'custom' && other.dates?.[0]){
        var otherStart = scheduleDateOffset(other.dates[0], -offset);
        if(otherStart > firstDate) firstDate = otherStart;
      }
      // Once both date ranges start, the weekday pattern repeats every seven days.
      for(var day = 0; day < 7; day++){
        var date = scheduleDateOffset(firstDate, day);
        if(schTaskOnDate(task, date) && schTaskOnDate(other, scheduleDateOffset(date, offset))) return true;
      }
    }
    return false;
  }
  function confirmScheduleConflict(save){
    askConfirm('时间冲突', '当前创建的任务与邻近任务开始或预计结束时间过于接近，两个任务间可能产生冲突，导致靠后的任务无法执行，确定要创建吗？', '确认', save, {danger:false});
  }
  $('#btnSaveSched').addEventListener('click', function(){
    if(!requireRobotOnline()) return;
    if(!S.schedBind?.length){
      var entry = $('#btnSchedBind');
      entry.scrollIntoView({block:'nearest'});
      toast('请先选择清洁任务', entry);
      return;
    }
    if(S.workMode === 'patrol' && S.schedBind.some(task => mapById(task.areaMap || task.floor)?.scene === '室内停车场')){
      $('#wmSeg').scrollIntoView({block:'nearest'});
      toast('室内停车场地图暂不支持巡检清洁');
      return;
    }
    if(S.rep === 'custom'){
      if(!S.dates || !S.dates[0] || !S.dates[1]){ toast('请选择开始和结束日期'); openSchedCal(); return; }
      if(S.dates[1] < S.dates[0]){ toast('结束日期不能早于开始日期'); return; }
    } else if(!(S.days && S.days.length)){
      toast('请至少选择一天'); return;
    }
    if(!S.timeStart){ toast('请选择开始时间'); $('[data-sched-time]').click(); return; }
    if(S.repeatDur.on && S.repeatDur.m == null){ toast('请选择清洁时长'); openNpDur(); return; }
    if(S.repeatDur.on && S.repeatDur.h * 60 + S.repeatDur.m < 10){
      toast('最小持续时间为 10 分钟');
      return;
    }
    var binds = S.schedBind.map(function({_uid, ...task}){ return task; });
    var b = binds[0];
    var s = {id:uid('c'), name:b.name, time:S.timeStart, rep:S.rep,
      days:(S.days ? S.days.slice() : undefined), dates:(S.dates ? S.dates.slice() : null),
      workMode:S.workMode, binds:binds,
      repeatDur:{on:S.repeatDur.on, h:S.repeatDur.h, m:S.repeatDur.m},
      taskWindow:{on:S.taskWindow.on, min:S.taskWindow.min},
      type:b.type, sub:b.sub, spec:b.spec, floor:b.floor, zone:b.zone, bindId:b.id,
      on:true, last:'尚未执行'};
    var original = SCH.find(function(task){ return task.id === scheduleEditId; });
    function save(){
      if(!requireRobotOnline()) return;
      if(original) Object.assign(original, s);
      else SCH.push(s);
      finishTaskForm('sched');
    }
    if(original){
      s.id = original.id; s.on = original.on; s.last = original.last;
    }
    if(s.on && SCH.some(function(other){
      return other !== original && other.on && schedulesConflict(s, other);
    })){
      confirmScheduleConflict(save);
    } else save();
  });

  /* ---------- 存档为常规任务 ---------- */
  function renderTplBadge(){
    var b = $('#createTplBadge'); if(b) b.textContent = TPL.length;
  }
  $('#btnSaveTpl').addEventListener('click', function(){
    if(!requireRobotOnline()) return;
    var draft = cleanDraft();
    if(!draft.name){ toast('请输入任务名称'); $('#taskNameInput').focus(); return; }
    if(!draft.areas.length){
      var entry = $('#btnSetArea');
      entry.scrollIntoView({block:'nearest'});
      toast('请先选择地图与清洁区域', entry);
      return;
    }
    var original = TPL.find(function(task){ return task.id === TPLEDIT; });
    var saved = original;
    if(original){
      if(original.name !== draft.name) delete original.copyBaseName;
      Object.assign(original, draft);
    } else {
      var base = draft.name, suffix = 1;
      while(TPL.some(function(task){ return task.name === draft.name; })) draft.name = base + ' ' + suffix++;
      saved = Object.assign({id:uid('n'), last:'尚未执行', created:nowStamp()}, draft);
      TPL.push(saved);
      tkFlt.own = 'local';
    }
    finishTaskForm('normal');
  });
  $('#tplEditExit').addEventListener('click', function(){
    exitTplEdit(); renderTasks(); toast('已退出编辑');
  });

  /* ---------- 任务中心交互 ---------- */
  $('#tkBack').addEventListener('click', showDetail);
  /* 右上角：搜索浮层 / 视图切换 / 新建 */
  $('#tkSearchIcon').addEventListener('click', function(){
    var pop = $('#tkSearchPop'); if(!pop) return;
    var on = !pop.classList.contains('on');
    pop.classList.toggle('on', on);
    if(on){ var inp = $('#tkSearch'); if(inp){ inp.value = tkFlt.kw; inp.focus(); } }
  });
  $('#tkSortIcon').addEventListener('click', function(){
    var pop = $('#tkSortPop'); if(!pop) return;
    var on = !pop.classList.contains('on');
    $$('.tk-sort-pop').forEach(function(p){ p.classList.remove('on'); });
    var sp = $('#tkSearchPop'); if(sp && on) sp.classList.remove('on');
    pop.classList.toggle('on', on);
  });
  $('#tkSortPop').addEventListener('click', function(e){
    var b = e.target.closest('[data-tkdim]'); if(!b) return;
    tkFlt.dim = b.getAttribute('data-tkdim');
    this.classList.remove('on');
    renderTkList();
    toast(tkFlt.dim === 'created' ? '已按创建时间排序' : '已按最近执行排序');
  });
  $('#tkViewIcon').addEventListener('click', function(){
    schView = (schView === 'list') ? 'cal' : 'list';
    renderTkList();
  });
  $('#tkAddIcon').addEventListener('click', function(){
    if(tkTab === 'sch') newTask('sched');
    else if(tkTab === 'tpl') newTask('normal');
    else toast('历史任务不可新建');
  });
  $('#btnTasks').addEventListener('click', function(){ openTasks('tpl'); });
  $('#pinQAll').addEventListener('click', function(){ openTplPage(); });
  $('#tkTabs').addEventListener('click', function(e){
    var b = e.target.closest('button[data-t]'); if(!b) return;
    tkTab = b.getAttribute('data-t');
    tkFlt.kw = '';
    tkSel.mode = false; tkSel.set = {};
    $$('.sw-wrap.open').forEach(function(w){ w.classList.remove('open'); });
    renderTasks();
  });
  $('#tkSearchPop').addEventListener('input', function(e){
    if(e.target.id !== 'tkSearch') return;
    tkFlt.kw = e.target.value.trim();
    var box = e.target.closest('.tk-search');
    if(box) box.classList.toggle('has-val', !!tkFlt.kw);
    renderTkList();
  });
  $('#pinQList').addEventListener('click', function(e){
    var b = e.target.closest('[data-qdel]'); if(!b) return;
    var row = e.target.closest('[data-qid]'); if(!row) return;
    var qid = row.getAttribute('data-qid');
    askConfirm('确认移除', '从队列中移除这个任务？', '移除', function(){
      QUEUE = QUEUE.filter(function(q){ return q.id !== qid; });
      renderPinQueue(); renderHub(); renderTasks();
      toast('已从队列移除');
    });
  });
  /* 长按任务卡片松手时不触发编辑。 */
  function closeTaskActions(){
    const mask = $('#cleanActionMask');
    mask.classList.remove('on');
    mask.inert = true;
    delete mask.dataset.task;
    delete mask.dataset.kind;
  }
  function openTaskActions(card){
    if(!card) return;
    const schedule = card.matches('.sched-task-card');
    const t = schedule ? SCH.find(task => task.id === card.dataset.sid) : TPL.find(task => task.id === card.dataset.tid);
    if(!t) return;
    if(guideScreen === curScreen && guideStep === 1) endTaskGuide();
    const mask = $('#cleanActionMask');
    mask.dataset.task = t.id;
    mask.dataset.kind = schedule ? 'sch' : 'tpl';
    mask.querySelectorAll('[data-ta]').forEach(button => {
      const action = button.dataset.ta;
      button.hidden = schedule ? action !== 'edit' && action !== 'delete' : (action === 'cloud-delete') !== isCloudTask(t);
      button.setAttribute('aria-disabled', String((action === 'edit' || action === 'delete') && taskEditBlocked(t.id,mask.dataset.kind)));
      if(action === 'cloud-delete') button.disabled = pendingDownloads.has(t.id);
    });
    syncTaskAvailability();
    const dismiss = mask.querySelector('[data-dismiss]');
    mask.inert = false;
    mask.classList.add('on');
    dismiss.focus({preventScroll:true});
  }
  $('#cleanActionMask').addEventListener('click', function(e){
    if(e.target === this || e.target.closest('[data-dismiss]')){ closeTaskActions(); return; }
    const button = e.target.closest('[data-ta]');
    const tid = this.dataset.task;
    if(button && this.dataset.kind === 'sch'){
      if(!requireRobotOnline()) return;
      if(button.dataset.ta === 'edit'){
        if(taskEditBlocked(tid, 'sch')){ notifyTaskEditBlocked(); return; }
        closeTaskActions();
        editSched(tid);
      } else if(button.dataset.ta === 'delete'){
        if(blockRunningDelete([tid], 'sch')) return;
        closeTaskActions();
        askConfirm('删除定时任务？', '删除后将无法恢复', '删除', function(){
          if(!requireRobotOnline() || blockRunningDelete([tid], 'sch')) return;
          SCH = SCH.filter(task => task.id !== tid);
          refreshCurrentList(); renderHub(); renderSchedPanel(); toast('定时任务已删除');
        });
      }
      return;
    }
    const t = TPL.find(task => task.id === tid);
    if(!button || !t) return;
    const a2 = button.dataset.ta;
      if(a2 === 'cloud-delete'){
        if(!isCloudTask(t) || pendingDownloads.has(tid)) return;
        closeTaskActions();
        askConfirm('删除云端任务？', '将从云端删除“' + t.name + '”，不影响已下载到本机的任务。', '删除', function(){
          if(tkTab === 'tpl' && isCloudTask(t) && !pendingDownloads.has(tid)) doDeleteIds([tid]);
        });
        return;
      }
      if(a2 === 'edit' || a2 === 'copy' || a2 === 'delete'){
        if(a2 === 'delete' && blockRunningDelete([tid], 'tpl')) return;
        if(a2 === 'edit' && taskEditBlocked(tid, 'tpl')){ notifyTaskEditBlocked(); return; }
        closeTaskActions();
        if(a2 === 'edit') editTpl(tid);
        else if(a2 === 'copy') copyTpl(t);
        else tkDeleteIds([tid], t.name);
      }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && $('#cleanActionMask').classList.contains('on')) closeTaskActions();
  });
  var heldTaskCard = null;
  var tkPress = null;
  function tkClosableWrap(node){ return node && node.closest ? node.closest('.sw-wrap') : null; }
  document.addEventListener('pointerdown', function(e){
    heldTaskCard = null;
    if(!e.target.closest('.tk-list-host')) return;
    var wrap = tkClosableWrap(e.target); if(!wrap) return;
    if(tkSel.mode) return; /* 选择态下不再长按 */
    /* 日历视图不支持长按选择；只支持列表视图 */
    if(tkTab === 'sch' && schView === 'cal') return;
    /* 忽略交互控件 */
    if(e.target.closest('button, input, summary')) return;
    tkPress = {wrap:wrap, x:e.clientX, y:e.clientY, t:Date.now(), timer:null, moved:false};
    tkPress.timer = setTimeout(function(){
      if(!tkPress || tkPress.moved) return;
      var card = tkPress.wrap;
      tkPress = null;
      heldTaskCard = card;
      openTaskActions(card.querySelector(card.dataset.kind === 'sch' ? '.sched-task-card' : '[data-tid]'));
    }, 450);
  });
  document.addEventListener('pointermove', function(e){
    if(!tkPress) return;
    var dx = e.clientX - tkPress.x, dy = e.clientY - tkPress.y;
    if(Math.abs(dx) > 10 || Math.abs(dy) > 10){
      tkPress.moved = true;
      clearTimeout(tkPress.timer);

    }
  });
  document.addEventListener('click', function(e){
    if(heldTaskCard && e.detail && heldTaskCard.contains(e.target)){
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    heldTaskCard = null;
  }, true);
  function tkEndPress(){
    if(!tkPress) return;
    clearTimeout(tkPress.timer);
    tkPress = null;
  }
  document.addEventListener('pointerup', tkEndPress);
  document.addEventListener('pointercancel', tkEndPress);

  $('#tkSearchPop').addEventListener('click', function(e){
    if(e.target.closest('#tkSClear')){
      tkFlt.kw = '';
      var inp = $('#tkSearch');
      if(inp){ inp.value = ''; inp.focus(); }
      var box = inp && inp.closest('.tk-search');
      if(box) box.classList.remove('has-val');
      renderTkList();
    }
  });
  /* 独立列表页：搜索浮层（与任务中心共用 tkFlt.kw） */
  function bindListSearch(cfg){
    var icon = $(cfg.icon), pop = $(cfg.pop), input = $(cfg.input), clear = $(cfg.clear);
    if(!input) return;
    if(icon && pop) icon.addEventListener('click', function(){
      var on = !pop.classList.contains('on');
      $$('.tk-search-pop, .tk-sort-pop').forEach(function(p){ if(p !== pop) p.classList.remove('on'); });
      pop.classList.toggle('on', on);
      if(on){ input.value = tkFlt.kw; input.focus(); }
    });
    input.addEventListener('input', function(){
      tkFlt.kw = input.value.trim();
      var box = input.closest('.tk-search');
      if(box) box.classList.toggle('has-val', !!tkFlt.kw);
      renderTkList();
    });
    if(clear) clear.addEventListener('click', function(){
      tkFlt.kw = ''; input.value = ''; input.focus();
      var box = input.closest('.tk-search');
      if(box) box.classList.remove('has-val');
      renderTkList();
    });
  }
  bindListSearch({input:'#tplSearch', clear:'#tplSClear'});
  $('#tplPageTabs').addEventListener('click', function(event){
    var button = event.target.closest('[data-own]');
    if(!button || tkSel.mode) return;
    tkFlt.own = button.dataset.own;
    $('#tplList').scrollTop = 0;
    renderTkList();
  });
  bindListSearch({input:'#schSearch', clear:'#schSClear'});
  document.addEventListener('click', function(e){
    if(e.target.closest('.tk-search-pop,#tkSearchIcon')) return;
    $$('.tk-search-pop.on').forEach(function(pop){ pop.classList.remove('on'); });
  }, true);
  /* 底部选择操作栏（任务中心 + 两个独立列表页） */
  $$('#tkSelBar,#tplSelBar,#schSelBar').forEach(function(bar){ bar.addEventListener('click', function(e){
    var selBtn = e.target.closest('[data-sel]'); if(!selBtn) return;
    var act = selBtn.getAttribute('data-sel');
    if(act === 'cancel'){ tkExitSel(); return; }
    if(act === 'all'){
      var hostEl = document.getElementById(tkHost);
      var cards = hostEl ? hostEl.querySelectorAll('[data-tid],[data-sid]') : [];
      var ids = Array.prototype.map.call(cards, function(c){ return c.getAttribute('data-tid') || c.getAttribute('data-sid'); }).filter(Boolean);
      var allOn = ids.length && ids.every(function(id){ return tkSel.set[id]; });
      tkSel.set = {};
      if(!allOn) ids.forEach(function(id){ tkSel.set[id] = true; });
      $$('.sw-wrap').forEach(function(w){
        var wids = tkSelIds(w);
        w.classList.toggle('sel', wids.some(function(id){ return tkSel.set[id]; }));
      });
      tkRefreshSelBar(); return;
    }
  }); });
  document.addEventListener('click', function(e){
    var more = e.target.closest('.tpl-more');
    $$('.tpl-more[open]').forEach(function(menu){ if(menu !== more) menu.open = false; });
  }, true);
  document.addEventListener('keydown', function(e){
    var menu = e.target.closest('.tpl-more[open]');
    if(e.key !== 'Escape' || !menu) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  $$('#tkBody,#tplList,#schList').forEach(function(host){ host.addEventListener('click', function(e){
    /* 单项滑动删除按钮 */
    var swdel = e.target.closest('[data-swdel]');
    if(swdel){
      var wrap = swdel.closest('.sw-wrap');
      tkDeleteIds(tkSelIds(wrap));
      return;
    }
    /* 选择态：点击卡片切换勾选 */
    if(tkSel.mode){
      var cw = e.target.closest('.sw-wrap');
      if(cw){
        tkSelIds(cw).forEach(function(id){
          if(tkSel.set[id]) delete tkSel.set[id]; else tkSel.set[id] = true;
        });
        renderTkList();
      }
      return; /* 选择态下屏蔽编辑/开始等按钮 */
    }
    var fchip = e.target.closest('[data-tkflt]');
    if(fchip){ tkFlt[fchip.getAttribute('data-tkflt')] = fchip.getAttribute('data-val'); renderTkList(); return; }
    var ownBtn = e.target.closest('[data-own]');
    if(ownBtn){ tkFlt.own = ownBtn.getAttribute('data-own'); renderTkList(); return; }
    var son = e.target.closest('[data-schon]');
    if(son){ schOnFlt = son.getAttribute('data-schon'); renderTkList(); return; }
    var calNav = e.target.closest('[data-calmo],[data-calday]');
    if(calNav){
      var attr = calNav.hasAttribute('data-calmo') ? 'data-calmo' : 'data-calday';
      var step = Number(calNav.getAttribute(attr));
      var dd = scdParse(schCalDate);
      if(attr === 'data-calmo'){
        var day = dd.getDate();
        dd.setDate(1);
        dd.setMonth(dd.getMonth() + step);
        var lastDay = new Date(dd.getFullYear(), dd.getMonth() + 1, 0).getDate();
        dd.setDate(Math.min(day, lastDay));
      } else dd.setDate(dd.getDate() + step);
      schCalDate = scdISO(dd);
      schCalMonth = dd.getFullYear() * 12 + dd.getMonth();
      renderTkList();
      const list = document.getElementById(tkHost);
      list?.querySelector('[' + attr + '="' + step + '"]')?.focus({preventScroll:true});
      return;
    }
    var cdate = e.target.closest('[data-caldate]');
    if(cdate){
      schCalDate = cdate.dataset.caldate;
      var selectedDate = scdParse(schCalDate);
      schCalMonth = selectedDate.getFullYear() * 12 + selectedDate.getMonth();
      renderTkList(); return;
    }
    var gap = e.target.closest('[data-cal-gap]');
    if(gap){
      var key = gap.dataset.calGap;
      if(!expandedScheduleGaps.delete(key)) expandedScheduleGaps.add(key);
      renderTkList();
      this.querySelector('[data-cal-gap="' + key + '"]')?.focus({preventScroll:true});
      return;
    }
    if(e.target.closest('[data-calexp]')){ schCalExpanded = !schCalExpanded; renderTkList(); return; }
    var dchip = e.target.closest('[data-tkdim]');
    if(dchip){ tkFlt.dim = dchip.getAttribute('data-tkdim'); renderTkList(); return; }
    var cdlBtn = e.target.closest('[data-cdl]');
    if(cdlBtn){
      var cdlRow = e.target.closest('[data-tid]'); if(!cdlRow) return;
      var cdlTask = TPL.filter(function(x){ return x.id === cdlRow.getAttribute('data-tid'); })[0];
      if(!cdlTask || !isCloudTask(cdlTask)) return;
      startCloudDownload(cdlTask);
      cdlBtn.disabled = pendingDownloads.has(cdlTask.id);
      return;
    }
    var more = e.target.closest('.tpl-more');
    var favBtn = e.target.closest('[data-fav]');
    if(favBtn){
      var favRow = e.target.closest('[data-tid]'); if(!favRow) return;
      var favTask = TPL.filter(function(x){ return x.id === favRow.getAttribute('data-tid'); })[0];
      var added = toggleFav(favTask);
      if(added === null) return;
      refreshCurrentList(); renderHub();
      if(!added && isCloudTask(favTask)) toast('已取消收藏，云端任务无法再次收藏');
      else if(!added && tkFlt.own === 'fav') toast('已取消收藏');
      return;
    }
    var hr = e.target.closest('[data-hid]');
    if(hr){
      var r = HISTORY.filter(function(x){ return x.id === hr.getAttribute('data-hid'); })[0];
      if(!r) return;
      if(r.status !== 'unexec' && r.reportId){ crFrom = 'history'; openCleanRpt(r.reportId); }
      else toast(HRSTATUS[r.status] + '：' + r.reason);
      return;
    }
    var qa = e.target.closest('[data-qa]');
    if(qa){
      var act = qa.getAttribute('data-qa');
      var row = e.target.closest('[data-qid]'), qid = row ? row.getAttribute('data-qid') : null;
      if(act === 'pause'){ if(S.status === 'fault') return; S.paused = !S.paused; renderAlert(); renderRun(); renderTasks(); }
      else if(act === 'finish'){
        pushHistory('done', '', 100);
        exitTplEdit(); S.status = 'idle'; S.paused = false; S.progress = 0; S.wasRun = false;
        renderAll(); renderTasks(); renderHub(); renderPinQueue();
        if(QUEUE.length) tkNext(); else toast('清洁完成，已生成清洁报告');
      }
      else if(act === 'end'){
        pushHistory('cancel', '用户手动结束任务', S.progress);
        exitTplEdit(); S.status = 'idle'; S.paused = false; S.progress = 0; S.wasRun = false;
        renderAll(); renderTasks(); renderHub(); renderPinQueue();
        if(QUEUE.length) tkNext();
        else toast('任务已结束，机器返回待机');
      }
      else if(act === 'clear'){ QUEUE = []; renderTasks(); renderPinQueue(); renderHub(); toast('队列已清空'); }
      else if(act === 'del'){
        QUEUE = QUEUE.filter(function(q){ return q.id !== qid; });
        renderTasks(); renderPinQueue(); renderHub(); toast('已从队列移除');
      }
      else if(act === 'top'){
        for(var i=0;i<QUEUE.length;i++){
          if(QUEUE[i].id === qid){ QUEUE.unshift(QUEUE.splice(i,1)[0]); break; }
        }
        renderTasks(); renderPinQueue(); toast('已置顶');
      }
      return;
    }
    var ta = e.target.closest('[data-ta]');
    if(ta){
      var a2 = ta.getAttribute('data-ta');
      if(a2 === 'new'){ newTask('normal'); return; }
      var trow = e.target.closest('[data-tid]'); if(!trow) return;
      var tid = trow.getAttribute('data-tid');
      var t = TPL.filter(function(x){ return x.id === tid; })[0]; if(!t) return;
      if(isCloudTask(t)){ toast('本体无该任务，请先下载到本机使用'); return; }
      if(a2 === 'run'){
        if(tkBusy()){ toast('机器人执行任务中，请取消后重试'); return; }
        runTask(t);
        refreshCurrentList();
      }
      else if(a2 === 'detail' && isRunningTaskIn([tid], 'tpl')) openTaskProgress();
      else if(a2 === 'pause' && isRunningTaskIn([tid], 'tpl') && S.status === 'running'){
        S.paused = !S.paused;
        renderAll();
        refreshCurrentList();
      }
      return;
    }
    var sa = e.target.closest('[data-sa]');
    if(sa){
      var a3 = sa.getAttribute('data-sa');
      if(a3 === 'new'){ newTask('sched'); return; }
      var srow = e.target.closest('[data-sid]'); if(!srow) return;
      var sid = srow.getAttribute('data-sid');
      var s = SCH.filter(function(x){ return x.id === sid; })[0]; if(!s) return;
      if(a3 === 'edit' && taskEditBlocked(sid, 'sch')){ notifyTaskEditBlocked(); return; }
      if(more){
        more.open = false;
        more.querySelector('summary').focus();
      }
      if(a3 === 'sw'){ s.on = !s.on; refreshCurrentList(); renderHub(); renderSchedPanel(); }
      else if(a3 === 'run'){ runTask({...s, src:'sch'}); }
      else if(a3 === 'edit'){ editSched(sid); }
      return;
    }
    if(e.target.closest('button,summary,details,a,input,select,textarea')) return;
    var card = e.target.closest('[data-card-edit]');
    if(card?.dataset.cardEdit === 'tpl') editTpl(card.dataset.tid);
    else if(card?.dataset.cardEdit === 'sch') editSched(card.dataset.sid);
  });
    host.addEventListener('keydown', function(e){
      if(!e.target.matches('[data-card-edit]') || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      if(e.target.dataset.cardEdit === 'sch' && e.key === ' ') openTaskActions(e.target);
      else e.target.click();
    });
  });

  /* ---------- 执行中快速排队 ---------- */
  $('#runAddPin').addEventListener('click', function(){
    S.pin = {floor:S.floor, x:168, y:150}; S.pinLabel = '视频识别 · 咖啡渍'; S.pinStain = '咖啡渍'; S.pinArea = 2;
    pushPinTask({label:'局部清洁 · ' + FLOORS[S.floor].name + ' · 视频识别',
      area:2, min:1, water:1, pin:{floor:S.floor, x:168, y:150}, pinLabel:'视频识别 · 咖啡渍'});
    renderPinSel();
  });
  $('#runAddTpl').addEventListener('click', function(){ openTasks('tpl'); });

  /* ---------- 轻提示 ---------- */
  function toast(msg, highlight){
    var el = $('#ptoast');
    el._highlight?.classList.remove('needs-selection');
    el._highlight = highlight;
    if(highlight) void highlight.offsetWidth;
    highlight?.classList.add('needs-selection');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(el._h);
    el._h = setTimeout(function(){
      el.classList.remove('on');
      highlight?.classList.remove('needs-selection');
      el._highlight = null;
    }, 1700);
  }
  /* ---------- 二次确认 ---------- */
  var confirmCb = null;
  function closeConfirm(){
    var mask = $('#confirmMask'); if(mask) mask.classList.remove('on');
    confirmCb = null;
  }
  function askConfirm(title, msg, okText, cb, {cancelText = '取消', showClose = true, danger = true} = {}){
    var mask = $('#confirmMask');
    if(!mask){ if(cb) cb(); return; }
    var t = $('#confirmTitle'), m = $('#confirmMsg'), ok = $('#confirmOk');
    if(t) t.textContent = title || '确认删除';
    if(m) m.textContent = msg || '删除后无法恢复，请确认继续。';
    if(ok){
      ok.textContent = okText || '删除';
      ok.classList.toggle('danger', danger);
      ok.classList.toggle('primary', !danger);
    }
    $('#confirmNo').hidden = !cancelText;
    $('#confirmNo').textContent = cancelText;
    $('#confirmCancel').hidden = !showClose;
    confirmCb = cb;
    mask.classList.add('on');
  }
  $('#confirmCancel').addEventListener('click', closeConfirm);
  $('#confirmNo').addEventListener('click', closeConfirm);
  $('#confirmMask').addEventListener('click', function(e){ if(e.target === this) closeConfirm(); });
  $('#confirmOk').addEventListener('click', function(){
    var cb = confirmCb; closeConfirm(); if(cb) cb();
  });

  /* ---------- 清洁耗材：数据 ---------- */
  var CONS = [
    {k:'filter', n:'滤芯', model:'CC1-FLT-01', life:300, used:244, left:56,
     cycle:'300 小时 / 约 3 个月', last:'2026-07-12',
     tip:'每两周取出用清水冲洗，完全晾干后再装回',
     ico:'<rect x="4" y="7" width="16" height="10" rx="2"/><path d="M8 7v10M12 7v10M16 7v10"/>',
     steps:['打开机身尾部滤芯仓盖，抽出旧滤芯','用干布清理仓内积灰，检查密封圈是否变形','装入新滤芯，压紧至与仓口齐平','扣紧仓盖，在 App 内确认「已更换」重置计时']},
    {k:'mop', n:'滚筒拖布', model:'CC1-MOP-02', life:200, used:105, left:95,
     cycle:'200 小时 / 约 2 个月', last:'2026-09-02',
     tip:'每次任务结束后拆下清洗，避免污渍干结',
     ico:'<path d="M5 9h9l5 3v3H5z"/><circle cx="8" cy="17.2" r="1.6"/><circle cx="15" cy="17.2" r="1.6"/>',
     steps:['掀开滚刷罩，按压卡扣取下旧拖布','用清水冲洗安装面，擦干残留水渍','对准两侧卡扣贴上新拖布，按压贴平','装回滚刷罩，空转 1 分钟检查是否跑偏']},
    {k:'side', n:'边刷', model:'CC1-SBR-03', life:150, used:76, left:74,
     cycle:'150 小时 / 约 1.5 个月', last:'2026-09-18',
     tip:'每周清理缠绕毛发，刷毛外翻时及时更换',
     ico:'<circle cx="7.4" cy="16" r="2.6"/><path d="M9.4 14L18.5 5M10.4 16.6L20 14.2M6.8 13.2L4.4 5.2"/>',
     steps:['拧下边刷中心的固定螺丝','取下旧边刷，清理转轴处的毛发','对准 D 型轴装入新边刷','拧紧螺丝，手动旋转确认转动顺畅']},
    {k:'brush', n:'防缠绕滚刷', model:'CC1-BRS-04', life:500, used:264, left:236,
     cycle:'500 小时 / 约 6 个月', last:'2026-06-20',
     tip:'每月检查两端轴承，割断缠绕的毛发与线绳',
     ico:'<rect x="3.5" y="9" width="17" height="6" rx="3"/><path d="M7.5 9v6M11.5 9v6M15.5 9v6"/>',
     steps:['按下机身侧面的释放键，抽出滚刷','清理滚刷两端与仓内的毛发、线绳','把新滚刷对准卡槽推到底，听到「咔」声','运行 1 分钟，确认无异响、无跳动']}
  ];
  function consState(c){
    var p = c.left / c.life * 100;
    if(p < 20) return {p:p, cls:'bad', txt:'即将耗尽'};
    if(p < 50) return {p:p, cls:'warn', txt:'注意余量'};
    return {p:p, cls:'ok', txt:'状态良好'};
  }
  function consCardHTML(c){
    var st = consState(c);
    return '<div class="cons-card" data-k="' + c.k + '">'
      + '<div class="cons-top">'
      + '<div class="cons-ico"><svg viewBox="0 0 24 24">' + c.ico + '</svg></div>'
      + '<div class="cons-info"><b>' + c.n + '</b><span>预计剩余时间 ' + c.left + ' 小时</span><em class="' + st.cls + '">' + st.txt + '</em></div>'
      + '<svg class="cons-arrow" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
      + '</div>'
      + '<div class="cons-prog">'
      + '<div class="cp-top"><span>剩余 ' + Math.round(st.p) + '%</span><b>' + c.left + ' / ' + c.life + ' h</b></div>'
      + '<div class="cons-track"><i class="' + st.cls + '" style="width:' + st.p.toFixed(1) + '%"></i></div>'
      + '</div></div>';
  }
  function renderCons(){
    $('#consList').innerHTML = CONS.map(consCardHTML).join('');
  }
  function openConsDetail(k){
    var c = null;
    CONS.forEach(function(x){ if(x.k === k) c = x; });
    if(!c) return;
    var st = consState(c);
    var steps = c.steps.map(function(s, i){ return '<li><i>' + (i+1) + '</i><span>' + s + '</span></li>'; }).join('');
    $('#consDTitle').textContent = c.n;
    $('#consD').innerHTML =
        '<div class="cd-hero">'
      +   '<div class="cd-top">'
      +     '<div class="cons-ico"><svg viewBox="0 0 24 24">' + c.ico + '</svg></div>'
      +     '<div><b>' + c.n + '</b><span>' + c.model + '</span></div>'
      +     '<em class="' + st.cls + '">' + st.txt + '</em>'
      +   '</div>'
      +   '<div class="cd-num"><b>' + c.left + '</b><span>小时</span><i>预计剩余</i></div>'
      +   '<div class="cons-track big"><i class="' + st.cls + '" style="width:' + st.p.toFixed(1) + '%"></i></div>'
      +   '<div class="cd-scale"><span>已使用 ' + c.used + ' 小时</span><span>总寿命 ' + c.life + ' 小时</span></div>'
      + '</div>'
      + '<div class="cd-card"><h4>维护信息</h4><div class="cd-rows">'
      +   '<div><span>耗材型号</span><b>' + c.model + '</b></div>'
      +   '<div><span>建议周期</span><b>' + c.cycle + '</b></div>'
      +   '<div><span>上次更换</span><b>' + c.last + '</b></div>'
      +   '<div><span>累计使用</span><b>' + c.used + ' 小时</b></div>'
      +   '<div><span>保养建议</span><b>' + c.tip + '</b></div>'
      + '</div></div>'
      + '<div class="cd-card"><h4>更换教程<em>共 4 步 · 约 3 分钟</em></h4>'
      +   '<ol class="cd-steps">' + steps + '</ol>'
      +   '<div class="cd-note">更换前请先结束当前任务并关机；佩戴手套操作，装回后运行 1 分钟确认无异常。</div>'
      + '</div>';
    only('sConsDetail');
    $('#consD').scrollTop = 0;
  }

  /* ---------- 全图查看 ---------- */
  var MP = {i:0, floors:MAPS.map(function(m){ return m.id; }), slideW:100/6, sx:0, dx:0, drag:false, moved:false, built:false, selZone:null};
  function buildMapPages(){
    if(MP.built) return;
    MP.slideW = 100 / MP.floors.length;
    var html = '';
    MP.floors.forEach(function(id){
      var m = mapById(id);
      var srcF = FLOORS[m.src] || FLOORS['1F'];
      var zs = m.zones.filter(function(z){ return z.pts; }).map(function(z){
        return '<polygon class="fm-zone" data-k="' + z.k + '" points="' + z.pts + '"/>'
             + '<text class="zone-lb" x="' + z.lx + '" y="' + z.ly + '">' + z.n + '</text>';
      }).join('');
      html += '<div class="fm-slide"><div class="fm-frame">'
        + '<img class="map-img ' + m.imgCls + '" src="assets/map-1f.jpg" alt="' + m.name + ' 地图" draggable="false">'
        + '<svg viewBox="0 0 336 320" preserveAspectRatio="xMidYMid slice"><g>' + zs + '</g>'
        + '<g transform="translate(' + srcF.robot.x + ',' + srcF.robot.y + ')">'
        + '<circle r="26" fill="url(#botHalo)"/><circle r="17" fill="#fff" stroke="rgba(18,32,58,.10)"/>'
        + '<circle r="12" fill="#0a72ff" opacity=".16"/>'
        + '<rect x="-8" y="-8" width="16" height="16" rx="5" fill="#12203a"/>'
        + '<rect x="-4" y="-4" width="8" height="8" rx="2" fill="#4d8cff"/>'
        + '</g></svg></div></div>';
    });
    var track = $('#fmTrack');
    track.innerHTML = html;
    track.style.width = (MP.floors.length * 100) + '%';
    $$('#fmTrack .fm-slide').forEach(function(sl){ sl.style.width = MP.slideW + '%'; });
    MP.built = true;
  }
  function paintMap(){
    var id = MP.floors[MP.i], m = mapById(id);
    $('#fmTrack').style.transform = 'translateX(' + (-MP.i * MP.slideW) + '%)';
    $('#fmTitle').textContent = m.name + ' · 全图';
    $('#fmArea').textContent = m.total + '㎡';
    $('#fmZoneN').textContent = m.zones.length + ' 个区域';
    $('#fmDropName').textContent = m.name;
    /* 下拉：全部地图列表 */
    $('#fmDropList').innerHTML = MP.floors.map(function(mid, i){
      var mm = mapById(mid);
      return '<button data-i="' + i + '" class="' + (i === MP.i ? 'on' : '') + '">' + mm.name + '<small>' + mm.zones.length + ' 区域</small></button>';
    }).join('');
    /* 清洁区域列表：支持几十上百个 */
    $('#fmChips').innerHTML = m.zones.map(function(z, idx){
      return '<div class="fm-zrow' + (MP.selZone === z.k ? ' on' : '') + '" data-k="' + z.k + '">'
        + '<span class="zi">' + (idx + 1) + '</span><span class="zn">' + z.n + '</span><span class="za">' + z.a + '㎡</span></div>';
    }).join('');
    $$('#fmTrack .fm-slide').forEach(function(sl, i){
      $$('.fm-zone', sl).forEach(function(p){
        p.classList.toggle('on', MP.floors[i] === id && p.getAttribute('data-k') === MP.selZone);
      });
    });
  }
  function setMapFloor(i){
    MP.i = Math.max(0, Math.min(MP.floors.length - 1, i));
    MP.selZone = null;
    $('#fmDrop').classList.remove('open');
    paintMap(); /* 全图为浏览型：切换地图只更新视图，不改任务参数 */
  }
  function pickZone(k){
    MP.selZone = (MP.selZone === k) ? null : k; /* 仅高亮定位，不写 S.floor/S.zone */
    paintMap();
  }
  /* 耗材 / 全图事件 */
  $('#consBack').addEventListener('click', showDetail);
  $('#consDBack').addEventListener('click', showCons);
  $('#consList').addEventListener('click', function(e){
    var card = e.target.closest('.cons-card'); if(!card) return;
    openConsDetail(card.getAttribute('data-k'));
  });
  $('#fmBack').addEventListener('click', showDetail);
  $('#fmDone').addEventListener('click', showDetail);
  /* 地图下拉：展开 / 选择全部地图 */
  $('#fmDropBtn').addEventListener('click', function(e){
    e.stopPropagation();
    $('#fmDrop').classList.toggle('open');
  });
  $('#fmDropList').addEventListener('click', function(e){
    var b = e.target.closest('button[data-i]'); if(!b) return;
    setMapFloor(parseInt(b.getAttribute('data-i'), 10));
  });
  document.addEventListener('click', function(e){
    if(!e.target.closest('#fmDrop')) $('#fmDrop').classList.remove('open');
  });
  $('#fmChips').addEventListener('click', function(e){
    var row = e.target.closest('.fm-zrow'); if(!row) return;
    pickZone(row.getAttribute('data-k'));
  });
  $('#fmTrack').addEventListener('click', function(e){
    if(MP.moved){ MP.moved = false; return; }
    var z = e.target.closest('.fm-zone'); if(!z) return;
    pickZone(z.getAttribute('data-k'));
  });
  (function bindMapSwipe(){
    var stage = $('#fmStage'), track = $('#fmTrack');
    stage.addEventListener('pointerdown', function(e){
      if(e.target.closest('#fmDrop')) return;
      MP.drag = true; MP.moved = false; MP.sx = e.clientX; MP.dx = 0;
      track.style.transition = 'none';
    });
    stage.addEventListener('pointermove', function(e){
      if(!MP.drag) return;
      MP.dx = e.clientX - MP.sx;
      if(Math.abs(MP.dx) > 6) MP.moved = true;
      track.style.transform = 'translateX(calc(' + (-MP.i * MP.slideW) + '% + ' + MP.dx + 'px))';
    });
    function endDrag(){
      if(!MP.drag) return;
      MP.drag = false;
      track.style.transition = '';
      var d = MP.dx; MP.dx = 0;
      if(Math.abs(d) > 46) setMapFloor(MP.i + (d < 0 ? 1 : -1));
      else paintMap();
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    document.addEventListener('pointerup', endDrag);
  })();

  /* ---------- 屏幕切换 ---------- */
  var SCREENS = ['sList','sDetail','sCreate','sBindPick','sMapList','sAreaPick','sTasks','sTplList','sPinVideo','sTaskProgress','sSchList','sCons','sConsDetail','sMap','sCleanList','sCleanRpt'];
  var curScreen = 'sList';
  var scheduleEditId = null;
  var scheduleNoCleanPreview = false;
  var formOrigin = 'sDetail';
  var formInitial = '';

  function only(id){
    closeTaskActions();
    if(curScreen === 'sPinVideo' && id !== 'sPinVideo') clearInterval(pinVideoTimer);
    if(curScreen === guideScreen && id !== guideScreen) guideScreen = '';
    curScreen = id;
    SCREENS.forEach(function(x){
      var el = document.getElementById(x);
      if(el) el.classList.toggle('on', x === id);
    });
    renderTaskHint();
    notifyReviewScreen();
  }
  function notifyReviewScreen(){
    document.dispatchEvent(new CustomEvent('pudulink-screen', {
      detail: { screen: curScreen, scheduleView: schView, mode: S.mode, editing: S.mode === 'sched' ? Boolean(scheduleEditId) : Boolean(TPLEDIT), scheduleCalendarOptionTwo: schCalendarOptionTwo }
    }));
  }
  var pinVideoStage = 'capture', pinVideoTimer, pinVideoOrigin;
  var pinQueueFromCapture = false;
  var pinVideoSeconds = 0, pinVideoLength = 0, pinVideoStep = 0;
  var pinVideoPlaying = false, pinVideoHistoryTab = false;
  var pinVideoExecuting = null;
  var pinQueueExamplesAdded = false;
  var pinQueueSelecting = false;
  var pinQueueSelected = new Set();
  var pinVideoHistory = [
    {name:'拍哪扫哪 · 入口通道', map:'1F 大厅', floor:'1F', min:12, area:90, status:'已完成', startedAt:new Date(2026, 11, 15, 9, 30).getTime(), endedAt:new Date(2026, 11, 15, 9, 42).getTime(), water:4.5, energy:0.12},
    {name:'拍哪扫哪 · 餐区外侧', map:'2F 餐区', min:8, area:60, status:'已取消'},
  ];
  var pinVideoSteps = ['同步数据', '提取环境特征', '匹配地图位置'];

  function finishPinVideoTask(status){
    if(!pinVideoExecuting) return;
    pinVideoHistory.unshift({...pinVideoExecuting, status:status, pct:Math.round(S.progress), endedAt:Date.now()});
    pinVideoExecuting = null;
  }
  function renderPinVideo(){
    var floor = FLOORS[S.floor];
    var stage = pinVideoStage;
    var sampleFrame = '<img class="pin-sample-scene" src="assets/supermarket-viewfinder.png" alt="从购物车后方拍摄的超市通道">';
    var time = '<span id="pinVideoTime">00:' + String(pinVideoSeconds).padStart(2, '0') + '</span>';
    $('#sPinVideo').classList.toggle('pin-video-camera', stage === 'capture' || stage === 'recording' || stage === 'preview');
    $('#pinVideoTitle').textContent = stage === 'queue' ? '任务列表' : '拍哪扫哪';
    var content;
    if(stage === 'capture' || stage === 'recording'){
      var recording = stage === 'recording';
      content = '<div class="pin-camera-image">' + sampleFrame + '</div><div class="pin-camera-guide"><b>请拍摄当前地图内的区域</b><span>当前地图 · ' + floor.name + '</span></div><div class="pin-viewfinder" aria-hidden="true"></div><div class="pin-pan-guide"><div class="pin-pan-track" aria-hidden="true"><span>‹</span><i></i><span>›</span></div><p>缓慢向左、向右旋转手机</p></div>'
        + '<div class="pin-camera-controls"><div class="pin-camera-timer"><span>' + time + ' / 00:15</span></div><button type="button" class="pin-record" data-pin-video="' + (recording ? 'stop' : 'record') + '" aria-label="' + (recording ? '结束拍摄' : '开始拍摄') + '"><i></i></button></div>';
    } else if(stage === 'preview'){
      content = '<div class="pin-camera-image' + (pinVideoPlaying ? ' playing' : '') + '">' + sampleFrame + '</div><div class="pin-camera-controls"><div class="pin-camera-timer">' + time
        + ' / 00:' + String(pinVideoLength).padStart(2, '0')
        + '</div><div class="pin-preview-actions">'
        + '<button type="button" data-pin-video="retake" aria-label="清空重拍" title="清空重拍">×</button>'
        + '<button type="button" data-pin-video="play" aria-label="' + (pinVideoPlaying ? '暂停视频' : '播放视频') + '" title="' + (pinVideoPlaying ? '暂停视频' : '播放视频') + '">'
        + (pinVideoPlaying ? ICO_TPL_PAUSE : ICO_TPL_PLAY) + '</button>'
        + '<button type="button" data-pin-video="match" aria-label="确认视频" title="确认视频">✓</button>'
        + '</div></div>';
    } else if(stage === 'queue'){
      var rows = pinVideoHistoryTab ? pinVideoHistory.map(function(task, index){ return {...task, reportIndex:index}; }) : QUEUE.filter(function(task){ return task.video; }).map(function(task){ return {...task.video, id:task.id, status:'待执行'}; });
      if(pinQueueSelecting){
        var pendingIds = new Set(rows.map(function(task){ return task.id; }));
        pinQueueSelected.forEach(function(id){ if(!pendingIds.has(id)) pinQueueSelected.delete(id); });
      }
      function queueCard(task){
        var running = task.status === '执行中' || task.status === '已暂停';
        var selecting = pinQueueSelecting && Boolean(task.id);
        var endControl = selecting
          ? '<label class="pin-queue-check"><input type="checkbox" data-pin-queue-select aria-label="选择' + (task.name || '拍哪扫哪任务') + '"' + (pinQueueSelected.has(task.id) ? ' checked' : '') + '></label>'
          : task.id
          ? '<button type="button" class="pin-queue-order" aria-label="拖动调整任务顺序，或按上下方向键" title="拖动调整顺序">≡</button>'
          : running ? '<button class="tpl-task-status" data-pin-video="progress">' + task.status + ' ›</button>'
          : '<span class="pin-queue-status">' + task.status + ' ›</span>';
        var action = !selecting && (task.id || running)
          ? '<div class="tpl-actions"><button class="tk-btn pri tpl-run" data-pin-video="' + (running ? 'pause-task' : 'run-task') + '"' + (!running && tkBusy() ? ' aria-disabled="true"' : '') + ' aria-label="' + (running ? (S.paused ? '继续任务' : '暂停任务') : '启动任务') + '">' + (running && !S.paused ? ICO_TPL_PAUSE : ICO_TPL_PLAY) + '</button></div>'
          : '';
        return '<article class="tk-card tpl-card pin-queue-card"' + (task.id ? ' data-pin-queue-id="' + task.id + '"' : '')
          + (task.reportIndex != null ? ' tabindex="0" role="button" data-pin-report="' + task.reportIndex + '"' : '') + '>'
          + '<span class="tpl-ico" aria-hidden="true">' + $('#dd2NewPin .pin-camera-icon').outerHTML + '</span>'
          + '<div class="tpl-heading"><div class="tpl-title-group"><div class="tpl-name"><b>' + (task.name || '拍哪扫哪') + '</b></div><div class="tpl-map">' + task.map + '</div></div>' + endControl + '</div>'
          + '<div class="tpl-meta"><span class="tpl-mode">' + ICO_TPL_WASH + '洗地</span><span>' + ICO_TPL_CLOCK + (task.min || 14) + '分</span><span>' + ICO_TPL_AREA + (task.area || 100) + ' m²</span></div>' + action + '</article>';
      }
      content = '<div class="pin-queue"><div class="sgmt own-seg two pin-queue-tabs" role="group" aria-label="任务分类"><button class="' + (pinVideoHistoryTab ? '' : 'on') + '" data-pin-video="current" aria-pressed="' + !pinVideoHistoryTab + '">当前任务</button><button class="' + (pinVideoHistoryTab ? 'on' : '') + '" data-pin-video="history" aria-pressed="' + pinVideoHistoryTab + '">历史任务</button></div>'
        + (!pinVideoHistoryTab && tkBusy() && pinVideoExecuting ? '<h4>执行中</h4>'
          + queueCard({...pinVideoExecuting, status:S.paused ? '已暂停' : '执行中'}) : '')
        + (!pinVideoHistoryTab ? '<div class="pin-queue-section"><h4>待执行（' + rows.length + '）</h4>'
          + (pinQueueSelecting ? '<div class="pin-queue-select-actions"><button data-pin-video="exit-selection">退出</button>'
            + '<button data-pin-video="confirm-selection"' + (pinQueueSelected.size ? '' : ' disabled') + '>取消所选（' + pinQueueSelected.size + '）</button></div>'
            : rows.length ? '<button data-pin-video="cancel-waiting">批量取消</button>' : '') + '</div>' : '')
        + (rows.length ? '<div id="pinQueueRows">' + rows.map(queueCard).join('') + '</div>' : taskEmptyHTML('暂无' + (pinVideoHistoryTab ? '历史' : '待执行') + '任务')) + '</div>';
    } else {
      var matched = stage === 'matched';
      content = '<div class="pin-match"><h3>' + (matched ? '位置匹配完成' : '正在匹配地图位置') + '</h3>'
        + '<div class="pin-match-frame' + (matched ? '' : ' scanning') + '">' + sampleFrame + '</div>'
        + (matched ? '<div class="pin-target-map"><img src="assets/map-1f.jpg" alt=""><span>● 目标位置</span></div><div class="pin-match-footer"><span>洗地 · 10 m × 10 m</span><button class="go" data-pin-video="start">开始清洁</button></div>'
          : '<p>正在与「' + floor.name + '」进行比对</p><ol>' + pinVideoSteps.map(function(label,index){
            return '<li data-status="' + (index < pinVideoStep ? 'done' : index === pinVideoStep ? 'active' : 'pending') + '">' + label + '<span>' + (index < pinVideoStep ? '✓' : index === pinVideoStep ? '进行中' : '待处理') + '</span></li>';
          }).join('') + '</ol>') + '</div>';
    }
    $('#pinVideoBody').dataset.stage = stage;
    $('#pinVideoBody').innerHTML = content;
    if(stage === 'queue' && !pinVideoHistoryTab && !pinQueueSelecting){
      bindSortDrag('#pinQueueRows', '[data-pin-queue-id]', function(cards){
        applyPinQueueOrder(cards.map(function(card){ return card.dataset.pinQueueId; }));
      }, '.pin-queue-order');
    }
  }
  function setPinVideoStage(stage){
    clearInterval(pinVideoTimer);
    pinVideoStage = stage;
    renderPinVideo();
    if(stage === 'recording' || (stage === 'preview' && pinVideoPlaying)){
      pinVideoTimer = setInterval(function(){
        if(stage === 'preview' && pinVideoSeconds >= pinVideoLength) pinVideoSeconds = 0;
        else pinVideoSeconds++;
        $('#pinVideoTime').textContent = '00:' + String(pinVideoSeconds).padStart(2,'0');
        if(stage === 'recording' && pinVideoSeconds >= 15) stopPinVideo();
      },1000);
    }
    if(stage === 'matching'){
      pinVideoTimer = setInterval(function(){
        pinVideoStep++;
        if(pinVideoStep >= pinVideoSteps.length) setPinVideoStage('matched');
        else renderPinVideo();
      },850);
    }
  }
  function stopPinVideo(){
    pinVideoLength = Math.max(1,pinVideoSeconds);
    pinVideoSeconds = 0;
    pinVideoPlaying = true;
    setPinVideoStage('preview');
  }
  function openPinVideo(){
    pinVideoOrigin = curScreen;
    pinVideoSeconds = 0;
    only('sPinVideo');
    setPinVideoStage('capture');
  }
  function closePinQueueSelection(){
    pinQueueSelecting = false;
    pinQueueSelected.clear();
  }
  function openPinQueue(fromCapture){
    closePinQueueSelection();
    pinQueueFromCapture = fromCapture === true;
    if(!pinQueueFromCapture){
      pinVideoOrigin = curScreen;
      if(!pinQueueExamplesAdded){
        pinQueueExamplesAdded = true;
        if(!QUEUE.some(function(task){ return task.video; }) && !pinVideoExecuting && !pinVideoHistory.some(function(task){ return task.recorded; })){
          ['主通道', '冷柜区', '收银区'].forEach(function(name,index){
            var area = 100 - index * 15, min = 14 - index * 2;
            QUEUE.push({id:uid('q'), label:'拍哪扫哪 · ' + name, src:'pin', area:area, min:min, water:4,
              floor:'1F', zone:'all', type:'wash', sub:'wstd', pin:{floor:'1F', x:168 + index * 20, y:150},
              pinLabel:'目标位置', video:{name:'拍哪扫哪 · ' + name, map:'1F 大厅', area:area, min:min}});
          });
          renderTasks(); renderHub(); renderPinQueue();
        }
      }
    }
    pinVideoHistoryTab = false;
    only('sPinVideo');
    setPinVideoStage('queue');
  }
  $('#pinVideoBack').addEventListener('click', function(){
    if(pinVideoStage === 'queue' && pinQueueSelecting){
      closePinQueueSelection();
      renderPinVideo();
      return;
    }
    if(pinVideoStage === 'capture' || (pinVideoStage === 'queue' && !pinQueueFromCapture)) only(pinVideoOrigin || 'sDetail');
    else { pinVideoSeconds = 0; setPinVideoStage('capture'); }
  });
  $('#pinVideoBody').addEventListener('change', function(event){
    if(!pinQueueSelecting || !event.target.matches('[data-pin-queue-select]')) return;
    var id = event.target.closest('[data-pin-queue-id]').dataset.pinQueueId;
    if(event.target.checked) pinQueueSelected.add(id);
    else pinQueueSelected.delete(id);
    var confirmButton = $('[data-pin-video="confirm-selection"]');
    confirmButton.disabled = pinQueueSelected.size === 0;
    confirmButton.textContent = '取消所选（' + pinQueueSelected.size + '）';
  });
  function applyPinQueueOrder(ids){
    var tasks = new Map(QUEUE.filter(function(task){ return task.video; }).map(function(task){ return [task.id, task]; }));
    if(ids.length !== tasks.size || new Set(ids).size !== ids.length || ids.some(function(id){ return !tasks.has(id); })) return;
    var next = 0;
    QUEUE = QUEUE.map(function(task){ return task.video ? tasks.get(ids[next++]) : task; });
    renderAll();
  }
  $('#pinVideoBody').addEventListener('keydown', function(event){
    if(event.target.matches('.pin-queue-order') && ['ArrowUp','ArrowDown'].includes(event.key)){
      event.preventDefault();
      var id = event.target.closest('[data-pin-queue-id]').dataset.pinQueueId;
      var ids = QUEUE.filter(function(task){ return task.video; }).map(function(task){ return task.id; });
      var from = ids.indexOf(id);
      var to = from + (event.key === 'ArrowUp' ? -1 : 1);
      if(from >= 0 && to >= 0 && to < ids.length){
        ids.splice(to, 0, ids.splice(from, 1)[0]);
        applyPinQueueOrder(ids);
        $('[data-pin-queue-id="' + id + '"] .pin-queue-order')?.focus();
      }
      return;
    }
    if(!event.target.matches('[data-pin-report]') || !['Enter',' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });
  $('#pinVideoBody').addEventListener('click', function(event){
    var report = event.target.closest('[data-pin-report]');
    if(report){
      openPinCleanReport(pinVideoHistory[Number(report.dataset.pinReport)]);
      return;
    }
    var button = event.target.closest('[data-pin-video]');
    if(!button) return;
    switch(button.dataset.pinVideo){
      case 'record': pinVideoSeconds = 0; setPinVideoStage('recording'); break;
      case 'stop': stopPinVideo(); break;
      case 'retake': pinVideoSeconds = 0; setPinVideoStage('capture'); break;
      case 'play': pinVideoPlaying = !pinVideoPlaying; setPinVideoStage('preview'); break;
      case 'match': pinVideoStep = 0; setPinVideoStage('matching'); break;
      case 'current': pinVideoHistoryTab = false; renderPinVideo(); break;
      case 'history': closePinQueueSelection(); pinVideoHistoryTab = true; renderPinVideo(); break;
      case 'progress': if(pinVideoExecuting && tkBusy()) openTaskProgress(); break;
      case 'pause-task':
        if(!pinVideoExecuting || S.status !== 'running') break;
        S.paused = !S.paused;
        renderAll();
        break;
      case 'cancel-waiting':
        pinQueueSelecting = true;
        pinQueueSelected.clear();
        renderPinVideo();
        break;
      case 'exit-selection':
        closePinQueueSelection();
        renderPinVideo();
        break;
      case 'confirm-selection':
        if(!pinQueueSelected.size) break;
        var selectedIds = new Set(pinQueueSelected);
        askConfirm('取消选中的任务？', '将取消选中的 ' + selectedIds.size + ' 项待执行任务。', '确认取消', function(){
          QUEUE = QUEUE.filter(function(task){
            if(!task.video || !selectedIds.has(task.id)) return true;
            pinVideoHistory.unshift({...task.video, status:'已取消'});
            return false;
          });
          closePinQueueSelection();
          renderAll();
        }, {cancelText:'返回'});
        break;
      case 'run-task':
        if(tkBusy()){ toast('机器人正在执行任务，本任务将按队列顺序执行'); break; }
        var queueId = button.closest('[data-pin-queue-id]')?.dataset.pinQueueId;
        var from = QUEUE.findIndex(function(task){ return task.id === queueId && task.video; });
        if(from < 0) break;
        QUEUE.unshift(QUEUE.splice(from, 1)[0]);
        tkNext();
        break;
      case 'start':
        var floor = FLOORS[S.floor];
        var target = {floor:S.floor, x:168, y:150};
        if(!tkBusy()) {
          applyCfg({type:'wash', floor:S.floor, zone:'all'});
          S.pin = target;
        }
        var queued = pushPinTask({label:'拍哪扫哪', area:100, min:14, water:4, pin:target, pinLabel:'目标位置', video:{map:floor.name, area:100, min:14, recorded:true}});
        if(queued){
          queued.type = 'wash';
          queued.sub = 'wstd';
          openPinQueue(true);
          var row = $('#pinVideoBody [data-pin-queue-id="' + queued.id + '"]');
          row?.classList.add('pin-queue-new');
          row?.scrollIntoView({block:'nearest'});
          toast('机器人正在执行任务，本任务已加入队列，空闲后将按顺序自动执行');
        } else {
          pinVideoArrivalUntil = Date.now() + 3000;
          openTaskProgress();
          setTimeout(function(){ if(curScreen === 'sTaskProgress') renderTaskProgress(); },3000);
        }
        break;
    }
  });

  var pinVideoArrivalUntil = 0;
  var taskProgressOrigin = 'sTplList';
  var taskProgressFromPinQueue = false;
  function closeTaskProgress(){
    only(taskProgressOrigin);
    if(taskProgressOrigin === 'sPinVideo'){ pinVideoSeconds = 0; setPinVideoStage(taskProgressFromPinQueue ? 'queue' : 'capture'); }
    else refreshCurrentList();
  }
  function renderTaskProgress(){
    if(!tkBusy()){ closeTaskProgress(); return; }
    var floor = FLOORS[S.floor];
    var percent = Math.round(S.progress);
    $('#taskProgressTitle').textContent = TPL.find(function(task){ return task.id === S.activeTplId; })?.name || S.taskLabel;
    $('#taskProgressMapName').textContent = floor.name;
    $('#taskProgressMap').className = $('#mapImg').className;
    var route = $('#taskProgressRoute');
    route.setAttribute('d', floor.path);
    route.setAttribute('pathLength', '100');
    route.setAttribute('stroke-dasharray', percent + ' 100');
    var position = route.getPointAtLength(route.getTotalLength() * S.progress / 100);
    $('#taskProgressRobot').setAttribute('cx', position.x);
    $('#taskProgressRobot').setAttribute('cy', position.y);
    var target = $('#taskProgressTarget');
    target.style.display = pinVideoExecuting && S.pin ? '' : 'none';
    if(pinVideoExecuting && S.pin){
      target.setAttribute('x', S.pin.x - 16);
      target.setAttribute('y', S.pin.y - 16);
    }
    var arriving = Boolean(pinVideoExecuting) && Date.now() < pinVideoArrivalUntil;
    $('#taskProgressValue').hidden = arriving;
    $('#taskProgressPercent').textContent = arriving ? '前往目标区域中' : percent + '%';
    $('#taskProgressValue').value = percent;
    $('#taskProgressArea').textContent = Math.round(S.taskArea) + ' ㎡';
    $('#taskProgressCleaned').textContent = Math.round(S.taskArea * S.progress / 100) + ' ㎡';
    $('#taskProgressTime').textContent = Math.round(S.taskMin * S.progress / 100) + ' 分钟';
    $('#taskProgressMode').textContent = modeText({type:S.type, sub:S.type === 'wash' ? S.washMode : S.sweepMode, spec:S.type === 'wash' ? S.washSpec : S.spec});
    $('#taskProgressPause').textContent = S.paused ? '继续' : '暂停';
    $('#taskProgressPause').disabled = S.status === 'fault';
  }
  function openTaskProgress(){
    taskProgressOrigin = curScreen;
    taskProgressFromPinQueue = curScreen === 'sPinVideo' && pinVideoStage === 'queue';
    only('sTaskProgress');
    renderTaskProgress();
  }
  $('#taskProgressBack').addEventListener('click', closeTaskProgress);
  $('#taskProgressPause').addEventListener('click', function(){ $('#btnPauseTop').click(); });
  $('#taskProgressCancel').addEventListener('click', function(){
    askConfirm('取消任务？', '取消后，机器人将结束本次清洁。', '取消任务', function(){ $('#btnEnd').click(); }, {cancelText:'返回'});
  });
  let runningPreview = null;
  function previewRunningTask(task, source){
    const keys = ['taskSrc','activeTplId','activeScheduleBindings','status','paused','progress','wasRun','taskLabel','taskArea','taskMin','taskWater'];
    runningPreview = {id:task.id, source, before:Object.fromEntries(keys.map(key => [key, S[key]]))};
    var estimate = estOf(task);
    S.taskSrc = source;
    startTask(taskLabelOf(task), estimate.sqm, estimate.min, estimate.water, task.id, source === 'sch' ? task : null);
  }
  document.addEventListener('pudulink-preview', function(e){
    guideScreen = e.detail === 'clean-guide' ? 'sTplList' : e.detail === 'schedule-guide' ? 'sSchList' : '';
    guideStep = 0;
    cancelPendingCopy();
    if(runningPreview){
      const {id, source, before} = runningPreview;
      runningPreview = null;
      if(S.activeTplId === id && S.taskSrc === source){
        Object.assign(S, before);
        renderAll();
      }
    }
    closeConfirm();
    closeNpDur();
    $('#ptoast').classList.remove('on');
    scheduleNoCleanPreview = false;
    drainDemo = e.detail === 'schedule-drain-last';
    schCalendarOptionTwo = e.detail === 'schedule-calendar-option-2';
    robotTimeZone = defaultRobotTimeZone;
    setRobotOnline(true);
    noMapsPreview = e.detail === 'clean-map-empty';
    var actions = {
      'devices': function(){ only('sList'); },
      'device-detail': showDetail,
      'pin-task': function(){ $('#dd2NewPin').click(); },
      'clean-guide': function(){ tkFlt.own = 'local'; openTplPage(); },
      'clean-list': openTplPage,
      'clean-partner-map-missing': function(){
        openTplPage(); setTplPageFilter('shared');
        startCloudDownload(TPL.find(task => task.id === 'coop1'));
      },
      'clean-copy-failed': function(){
        openTplPage(); setTplPageFilter('local');
        const task = TPL.find(isLocalTask);
        if(task) copyTpl(task, 'failure');
      },
      'clean-delete-confirm': function(){
        openTplPage();
        setTplPageFilter('local');
        const rows = $$('#tplList [data-tid]').filter(row => !taskEditBlocked(row.dataset.tid, 'tpl'));
        const row = rows.find(row => row.dataset.tid === 'n1') || rows[0];
        if(row){ openTaskActions(row); $('#cleanActionMask [data-ta="delete"]').click(); }
      },
      'clean-edit-running': function(){
        openTplPage(); setTplPageFilter('local');
        var task = TPL.find(isLocalTask);
        if(!task) return;
        previewRunningTask(task, 'tpl');
        renderTkList();
        var card = $$('#tplList [data-tid]').find(function(row){ return row.dataset.tid === task.id; });
        if(card){
          card.scrollIntoView({block:'nearest'});
          openTaskActions(card);
          $('#cleanActionMask [data-ta="edit"]').click();
        }
      },
      'schedule-edit-running': function(){
        openSchPage();
        var task = SCH[0];
        if(!task) return;
        schView = 'list'; schOnFlt = 'all';
        previewRunningTask(task, 'sch'); renderTkList();
        var card = $$('#schList [data-sid]').find(function(row){ return row.dataset.sid === task.id; });
        if(card){
          card.scrollIntoView({block:'nearest'});
          openTaskActions(card);
          $('#cleanActionMask [data-ta="edit"]').click();
        }
      },
      'clean-delete-running': function(){
        openTplPage(); setTplPageFilter('local');
        var task = TPL.find(isLocalTask);
        if(!task) return;
        previewRunningTask(task, 'tpl');
        renderTkList();
        var card = $$('#tplList [data-tid]').find(function(row){ return row.dataset.tid === task.id; });
        if(card){
          card.scrollIntoView({block:'nearest'});
          openTaskActions(card);
          $('#cleanActionMask [data-ta="delete"]').click();
        }
      },
      'schedule-delete-running': function(){
        openSchPage();
        var task = SCH[0];
        if(!task) return;
        schView = 'list';
        schOnFlt = 'all';
        previewRunningTask(task, 'sch');
        renderTkList();
        var row = $$('#schList [data-sid]').find(function(row){ return row.dataset.sid === task.id; });
        if(row){
          row.scrollIntoView({block:'nearest'});
          openTaskActions(row);
          $('#cleanActionMask [data-ta="delete"]').click();
        }
      },
      'clean-create': function(){ openTplPage(); newTask('normal'); },
      'clean-edit': function(){ openTplPage(); var task = TPL.find(isLocalTask); if(task) editTpl(task.id); },
      'clean-area': function(){ openTplPage(); newTask('normal'); openMapList(); },
      'clean-area-pick': function(){ openTplPage(); newTask('normal'); openAreaPick('2F'); },
      'clean-map-empty': function(){ openTplPage(); newTask('normal'); openMapList(); },
      'clean-map-unselected': function(){ openTplPage(); newTask('normal'); openMapList(); $('#mlNext').click(); },
      'schedule-guide': function(){ schView = 'list'; schOnFlt = 'all'; openSchPage(); },
      'schedule-list': function(){ schView = 'list'; openSchPage(); },
      'schedule-calendar': function(){ schView = 'cal'; openSchPage(); },
      'schedule-calendar-option-2': function(){ schView = 'cal'; openSchPage(); },
      'schedule-create': function(){ openSchPage(); newTask('sched'); },
      'schedule-no-clean-task': function(){ scheduleNoCleanPreview = true; schView = 'list'; schOnFlt = 'all'; openSchPage(); },
      'schedule-edit': function(){
        openSchPage();
        var task = SCH.find(function(item){ return !taskEditBlocked(item.id, 'sch'); });
        if(task) editSched(task.id);
      },
      'schedule-bind': function(){ openSchPage(); newTask('sched'); openBindPick(); },
      'clean-offline-create': function(){
        openTplPage(); setRobotOnline(false); requireRobotOnline();
      },
      'clean-offline-save': function(){
        openTplPage(); newTask('normal'); setRobotOnline(false); $('#btnSaveTpl').click();
      },
      'schedule-offline-create': function(){
        openSchPage(); setRobotOnline(false); requireRobotOnline();
      },
      'schedule-offline-save': function(){
        openSchPage(); newTask('sched'); setRobotOnline(false); $('#btnSaveSched').click();
      },
      'clean-missing-area': function(){ openTplPage(); newTask('normal'); $('#btnSaveTpl').click(); },
      'clean-discard': function(){
        openTplPage(); newTask('normal');
        S.taskName += '（修改）'; paintTaskName(); closeCreate();
      },
      'schedule-map-disconnected': function(){ previewBindBlock('map'); },
      'schedule-bind-wash': function(){ previewBindBlock('wash'); },
      'schedule-bind-dust': function(){ previewBindBlock('dust'); },
      'schedule-bind-coop': function(){ previewBindBlock('coop'); },
      'schedule-missing-task': function(){ openSchPage(); newTask('sched'); $('#btnSaveSched').click(); },
      'schedule-drain-last': function(){
        openSchPage(); newTask('sched');
        S.schedBind = [{...drainTask}, {...TPL.find(t => t.id === 'n4')}];
        S.schedBindFloor = '1F';
        renderSchedBind();
      },
      'schedule-parking-patrol': function(){
        openSchPage(); newTask('sched');
        S.schedBind = [{id:'parking-demo', name:'车库日常扫地', type:'sweep', sub:'std', floor:'B1', areaMap:'B1', zone:'all'}];
        S.workMode = 'patrol'; paintWorkMode();
        setSchedRepeat('daily'); S.time = S.timeStart = '16:00';
        renderSchedBind(); paintSchedTime();
        $('#btnSaveSched').click();
      },
      'schedule-missing-time': function(){
        openSchPage(); newTask('sched');
        S.schedBind = [{...(TPL.find(isLocalTask) || TPL[0])}];
        setSchedRepeat('daily');
        S.time = S.timeStart = '';
        renderSchedBind(); paintSchedTime();
        $('#btnSaveSched').click();
      },
      'schedule-missing-days': function(){
        openSchPage(); newTask('sched');
        S.schedBind = [{...(TPL.find(isLocalTask) || TPL[0])}];
        S.days = []; setSchedRepeat('work', true);
        S.time = S.timeStart = '16:00';
        renderSchedBind(); paintSchedTime();
        $('#btnSaveSched').click();
      },
      'schedule-timezone-mismatch': function(){
        robotTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Tokyo' ? 'Asia/Shanghai' : 'Asia/Tokyo';
        openSchPage(); newTask('sched');
      },
      'schedule-timezone-unavailable': function(){
        robotTimeZone = null;
        openSchPage(); newTask('sched');
      },
      'schedule-time-conflict': function(){
        openSchPage(); newTask('sched');
        var existing = SCH.find(function(task){ return task.on; });
        var bind = TPL.find(isLocalTask);
        if(!existing || !bind){ confirmScheduleConflict(); return; }
        S.schedBind = [{...bind}];
        S.time = S.timeStart = existing.time;
        renderSchedBind(); paintSchedTime();
        if(SCH.some(function(task){ return task.on && task.rep === 'daily' && task.time === S.timeStart; })){
          $('#btnSaveSched').click();
        } else confirmScheduleConflict();
      },
      'schedule-min-duration': function(){
        openSchPage(); newTask('sched');
        S.repeatDur.on = true; paintNp(); openNpDur();
        setTimeout(function(){
          if(!$('#npDurMask').classList.contains('on')) return;
          scWheelSet($('#npDurH'), 0); scWheelSet($('#npDurM'), 0); $('#npDurOk').click();
        }, 40);
      }
    };
    actions[e.detail]?.();
  });

  document.querySelectorAll('[data-back-main]').forEach(function(b){ b.addEventListener('click', function(){ only('sList'); }); });
  function showDetail(){ only('sDetail'); }
  function showCons(){ only('sCons'); renderCons(); }
  function openMapPage(){
    buildMapPages();
    var i = MP.floors.indexOf(S.floor);
    MP.i = i < 0 ? 0 : i;
    only('sMap');
    paintMap();
  }
  /* ---------- 底部 Tab ---------- */
  function bindTabbar(root){
    root.addEventListener('click', function(e){
      var b = e.target.closest('button[data-tab]'); if(!b) return;
      var t = b.getAttribute('data-tab');
      if(t === 'home'){ only('sList'); }
      else { toast('该模块不在本原型范围内'); }
    });
  }
  $$('.tabbar').forEach(bindTabbar);

  /* ---------- 首页状态联动 ---------- */
  function renderHome(){
    var chip = $('#homeChip');
    if(!chip) return;
    if(S.status === 'running'){
      chip.className = 'chip working';
      chip.innerHTML = '<i></i>' + (S.paused ? '已暂停' : '工作中');
    } else if(S.status === 'fault'){
      chip.className = 'chip lost';
      chip.innerHTML = '<i></i>故障';
    } else {
      chip.className = 'chip online';
      chip.innerHTML = '<i></i>在线';
    }
  }
  /* 弹层关闭 */
  $$('[data-close]').forEach(function(b){
    b.addEventListener('click', function(){
      var m = b.closest('.sheet-mask'); if(m) m.classList.remove('on');
      var c = b.closest('.cam-mask'); if(c) c.classList.remove('on');
    });
  });
  ['fixMask','camMask'].forEach(function(id){
    var el = document.getElementById(id);
    el.addEventListener('click', function(e){ if(e.target === el) el.classList.remove('on'); });
  });

  /* 页面切换 */
  function goDetail(){
    $('#sList').classList.remove('on');
    $('#sDetail').classList.add('on');
    $('#dscroll').scrollTop = 0;
  }
  $('#btnBack').addEventListener('click', function(){
    $('#sDetail').classList.remove('on');
    $('#sList').classList.add('on');
  });
  $$('.rcard').forEach(function(card){
    card.addEventListener('click', function(){ goDetail(); });
  });
  /* 进度推进 */
  setInterval(function(){
    if(S.status !== 'running' || S.paused || (pinVideoExecuting && Date.now() < pinVideoArrivalUntil)) return;
    S.progress = Math.min(100, S.progress + 0.5);
    if(S.progress >= 100){
      finishPinVideoTask('已完成');
      S.status='idle'; S.progress=0; S.wasRun=false;
      renderAll();
      if(QUEUE.length) tkNext();
      return;
    }
    renderAlert(); renderRun(); renderLiveStrip();
  }, 1000);
  /* ---------- 创建任务：放大地图 + 底部弹层（对齐《PUDU Link APP 原型》） ---------- */
  function isRunState(){
    return (S.status==='running') || (S.status==='fault' && S.wasRun);
  }
  function formDraft(){
    if(S.mode === 'normal') return JSON.stringify(cleanDraft());
    if(S.mode === 'sched') return JSON.stringify([
      S.rep, S.days, S.dates, S.timeStart,
      S.workMode, S.schedBind.map(function(task){ return task.id; }), S.repeatDur, S.taskWindow
    ]);
    return '';
  }
  function returnFromForm(mode, saved){
    drainDemo = false;
    var origin = formOrigin;
    formInitial = '';
    scheduleEditId = null;
    scheduleNoCleanPreview = false;
    exitTplEdit();
    if(origin === 'sTasks') openTasks(mode === 'sched' ? 'sch' : 'tpl');
    else if(origin === 'sSchList' || (saved && mode === 'sched')) openSchPage();
    else if(origin === 'sTplList' || (saved && mode === 'normal')) openTplPage();
    else showDetail();
  }
  function finishTaskForm(mode, message){
    renderHub();
    returnFromForm(mode, true);
    if(message) toast(message);
  }
  function closeCreate(){
    var mode = S.mode;
    function leave(){
      returnFromForm(mode, false);
    }
    if(formInitial && formDraft() !== formInitial){
      askConfirm('放弃修改？', '退出后，将不保存本次修改。', '放弃并退出', leave, {
        cancelText: '继续编辑',
        showClose: false
      });
    } else leave();
  }
  var TASKNAME = {pin:'拍哪扫哪任务', normal:'清洁任务', sched:'定时任务'};
  function nextTaskName(){
    var used = {};
    TPL.forEach(function(x){ if(/^任务\s?\d+$/.test(x.name)) used[x.name.replace(/\s/g,'')] = 1; });
    var i = 1;
    while(used['任务' + i]) i++;
    return '任务 ' + i;
  }
  function paintTaskName(){
    var row = $('#taskNameRow');
    row.style.display = S.mode === 'normal' ? '' : 'none';
    var el = $('#taskNameInput'); if(!el) return;
    el.value = S.taskName || '';
    var c = $('#taskNameCount'); if(c) c.textContent = el.value.length + '/30';
  }
  $('#taskNameInput').addEventListener('input', function(){
    S.taskName = this.value;
    var c = $('#taskNameCount'); if(c) c.textContent = this.value.length + '/30';
  });
  function openCreate(mode){
    if(mode) S.mode = mode;
    var editing = S.mode === 'sched' ? scheduleEditId : TPLEDIT;
    var title = mode ? (mode === 'pin' ? TASKNAME.pin : (editing ? '编辑' : '新建') + TASKNAME[mode])
      : (tkBusy() ? '任务进度' : '创建任务');
    if(!mode){ formOrigin = 'sDetail'; formInitial = ''; }
    $('#createPop').classList.remove('on');
    $('#btnCreate').setAttribute('aria-expanded','false');
    $('#createSheetTitle').textContent = title;
    $('#sCreate').classList.toggle('task-progress', !mode && tkBusy());
    $('#btnCreateBack').setAttribute('aria-label', '返回');
    paintTaskName();
    only('sCreate');
    renderPanels();
    if(S.mode === 'sched') renderSchedPanel();
    if(mode) formInitial = formDraft();
    $('#csPageBody').scrollTop = 0;
  }
  function chooseCreate(mode){ newTask(mode); }
  $('#btnCreate').addEventListener('click', function(){
    var pop = $('#createPop');
    var on = !pop.classList.contains('on');
    pop.classList.toggle('on', on);
    $('#btnCreate').setAttribute('aria-expanded', on ? 'true' : 'false');
  });
  $('#createPop').addEventListener('click', function(e){
    var b = e.target.closest('[data-cm]'); if(!b) return;
    chooseCreate(b.getAttribute('data-cm'));
  });
  $('#btnCreateBack').addEventListener('click', closeCreate);
  document.addEventListener('click', function(e){
    var pop = $('#createPop'); if(!pop.classList.contains('on')) return;
    if(e.target && e.target.closest && (e.target.closest('#createPop') || e.target.closest('#btnCreate') || e.target.closest('#btnCreateBack'))) return;
    pop.classList.remove('on');
    $('#btnCreate').setAttribute('aria-expanded','false');
  });
  /* 设备页状态条：点击展开任务进度与暂停/结束控制（无额外入口文案） */
  $('#liveStrip').addEventListener('click', function(){
    if(!tkBusy()) return;
    openCreate();
    runDetailOpen = true;
    renderPanels();
    var p = $('#panelRun');
    if(p && p.scrollIntoView) p.scrollIntoView({block:'nearest', behavior:'smooth'});
  });

  /* 把原有任务入口、参数面板与设备信息搬进底部弹层，地图独占主区域 */
  $('#csEntryHost').appendChild($('#entryRow'));
  $('#csPanelHost').appendChild($('#panelCfg'));
  $('#csPanelHost').appendChild($('#panelRun'));

  /* 地图悬浮入口 */
  $('#mtAll').addEventListener('click', openMapPage);
  $('#mtBase').addEventListener('click', function(){ toast('基站 · 清水 73% / 污水 60%（独立页面未包含）'); });
  $('#mtCons').addEventListener('click', showCons);
  /* 快捷命令：任务中二次确认 / 待机中已在目标点则不重复下发 */
  function cmdBusy(){ return S.status === 'running' || (S.status === 'fault' && S.wasRun); }
  var pendingCmd = null;
  function askCmdConfirm(cmd){
    pendingCmd = cmd;
    $('#cmdConfirmMsg').textContent = cmd === 'return'
      ? '当前任务正在进行中，是否确认返航？'
      : '当前任务正在进行中，是否确认去充电？';
    $('#cmdConfirmOk').textContent = cmd === 'return' ? '确认返航' : '确认去充电';
    $('#cmdConfirmMask').classList.add('on');
  }
  function closeCmdConfirm(){ $('#cmdConfirmMask').classList.remove('on'); pendingCmd = null; }
  $('#cmdConfirmCancel').addEventListener('click', closeCmdConfirm);
  $('#cmdConfirmMask').addEventListener('click', function(e){ if(e.target === e.currentTarget) closeCmdConfirm(); });
  $('#cmdConfirmOk').addEventListener('click', function(){
    var cmd = pendingCmd;
    var wasBusy = cmdBusy();
    closeCmdConfirm();
    if(cmd === 'return'){ S.loc = 'home'; }
    else { S.loc = 'base'; }
    if(wasBusy){
      pushHistory('cancel', cmd === 'return'
        ? '执行中下发一键返航指令，任务提前结束'
        : '执行中下发去充电指令，任务提前结束', S.progress);
      S.status = 'idle'; S.paused = false; S.progress = 0; S.wasRun = false;
      runDetailOpen = false;
      renderAll();
      toast(cmd === 'return'
        ? '当前任务已结束 · 机器人正在返回返航点'
        : '当前任务已结束 · 机器人正在返回充电桩');
    } else {
      toast(cmd === 'return'
        ? '已下发返航指令 · 机器人正在返回返航点'
        : '已下发去充电指令 · 机器人正在返回充电桩');
    }
  });
  $('#cmdCharge').addEventListener('click', function(){
    if(cmdBusy()){ askCmdConfirm('charge'); return; }
    if(S.loc === 'base'){ toast('当前已在充电桩充电，无需重复下发去充电指令'); return; }
    S.loc = 'base';
    toast('已下发去充电指令 · 机器人正在返回充电桩');
  });
  $('#cmdReturn').addEventListener('click', function(){
    if(cmdBusy()){ askCmdConfirm('return'); return; }
    if(S.loc === 'home'){ toast('当前已在返航点，无需重复下发一键返航指令'); return; }
    S.loc = 'home';
    toast('已下发返航指令 · 机器人正在返回返航点');
  });

  /* ---------- 清洁报告（工作日志 → 列表 → 详情） ---------- */
  var CLEANLOGS = [
    { id:1, name:'工作站', time:'2026-11-03 14:55', dur:'0 s', mode:'洗地模式 - 默认', area:'0.00 ft²',
      status:'任务取消', statusCls:'bad', task:'4F 4#211#液位测试', batt:'1%', eff:'0 ft²/h',
      start:'2026-11-03 14:55', end:'2026-11-03 15:02', pct:0, plan:'137.67 ft²', act:'0.00 ft²',
      water:'0.01 gal', buckets:'0 桶（5.02 gal/桶）',
      records:[
        {t:'2026-11-03 14:55:16', title:'开始清洁', sub:'自动任务｜洗地｜默认'},
        {t:'2026-11-03 14:55:41', title:'清洁已暂停', sub:'手动暂停', cls:'o', subCls:'o'},
        {t:'2026-11-03 15:02:41', title:'清洁任务已人为取消'}
      ]},
    { id:2, name:'工作站', time:'2026-11-03 11:50', dur:'5 s', mode:'洗地模式 - 默认', area:'3.29 ft²',
      status:'任务取消', statusCls:'bad', task:'4F 4#211#过道补扫', batt:'2%', eff:'2,368 ft²/h',
      start:'2026-11-03 11:50', end:'2026-11-03 11:55', pct:6, plan:'58.20 ft²', act:'3.29 ft²',
      water:'0.02 gal', buckets:'0 桶（5.02 gal/桶）',
      records:[
        {t:'2026-11-03 11:50:02', title:'开始清洁', sub:'手动任务｜洗地｜默认'},
        {t:'2026-11-03 11:55:18', title:'清洁任务已人为取消'}
      ]},
    { id:3, name:'基线 1', time:'2026-11-03 11:19', dur:'7 min', mode:'洗地模式 - 默认', area:'548.62 ft²',
      status:'已完成', statusCls:'ok', task:'4F 全区日常洗地', batt:'9%', eff:'4,702 ft²/h',
      start:'2026-11-03 11:12', end:'2026-11-03 11:19', pct:100, plan:'548.62 ft²', act:'548.62 ft²',
      water:'0.42 gal', buckets:'0 桶（5.02 gal/桶）',
      records:[
        {t:'2026-11-03 11:12:05', title:'开始清洁', sub:'定时任务｜洗地｜默认'},
        {t:'2026-11-03 11:19:40', title:'清洁完成', sub:'实际清洁 548.62 ft² · 覆盖率 100%'}
      ]},
    { id:4, name:'基线 1', time:'2026-11-03 11:08', dur:'1 min', mode:'洗地模式 - 默认', area:'27.17 ft²',
      status:'已完成', statusCls:'ok', task:'4F 电梯厅快速清洁', batt:'10%', eff:'1,630 ft²/h',
      start:'2026-11-03 11:07', end:'2026-11-03 11:08', pct:100, plan:'27.17 ft²', act:'27.17 ft²',
      water:'0.03 gal', buckets:'0 桶（5.02 gal/桶）',
      records:[
        {t:'2026-11-03 11:07:12', title:'开始清洁', sub:'手动任务｜洗地｜默认'},
        {t:'2026-11-03 11:08:30', title:'清洁完成', sub:'实际清洁 27.17 ft² · 覆盖率 100%'}
      ]},
    { id:5, name:'2F 餐区', time:'2026-11-18 22:31', dur:'6 min', mode:'洗地模式 - 默认', area:'124.00 ft²',
      status:'异常中断', statusCls:'bad', task:'2F 餐区夜间洗地', batt:'63%', eff:'1,240 ft²/h',
      start:'2026-11-18 22:31', end:'2026-11-18 22:37', pct:42, plan:'295.00 ft²', act:'124.00 ft²',
      water:'0.18 gal', buckets:'0 桶（5.02 gal/桶）',
      records:[
        {t:'2026-11-18 22:31:00', title:'开始清洁', sub:'手动任务｜洗地｜默认'},
        {t:'2026-11-18 22:37:20', title:'污水箱已满，任务自动中断', cls:'o', subCls:'o'}
      ]}
  ];
  function renderCleanList(){
    $('#clList').innerHTML = CLEANLOGS.map(function(c){
      return '<div class="cl-card" data-id="' + c.id + '">'
        + '<div class="cl-top"><span class="cl-doc"><svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/></svg><i>1</i></span><b>' + c.name + '</b><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></div>'
        + '<div class="cl-grid">'
        + '<div><span>开始清洁时间</span><b>' + c.time + '</b></div>'
        + '<div><span>清洁时长</span><b>' + c.dur + '</b></div>'
        + '<div><span>清洁模式</span><b>' + c.mode + '</b></div>'
        + '<div><span>实际清洁面积</span><b>' + c.area + '</b></div>'
        + '</div></div>';
    }).join('');
  }
  function openCleanList(){ renderCleanList(); only('sCleanList'); }
  $('#workLogBtn').addEventListener('click', openCleanList);
  $('#clBack').addEventListener('click', showDetail);
  $('#clList').addEventListener('click', function(e){
    var card = e.target.closest('.cl-card'); if(!card) return;
    openCleanRpt(card.getAttribute('data-id'));
  });
  /* 报告详情 */
  var crCur = null, crTab = 'trail', crFrom = null;
  var crRnd = 95127;
  function crNext(){ crRnd = (crRnd * 16807) % 2147483647; return crRnd / 2147483647; }
  function crDots(n, cx, cy, w, h, color){
    var s = '';
    for(var i = 0; i < n; i++){
      var x = cx + (crNext() - .5) * w, y = cy + (crNext() - .5) * h;
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (0.8 + crNext() * 1.7).toFixed(1)
        + '" fill="' + color + '" opacity="' + (.3 + crNext() * .55).toFixed(2) + '"/>';
    }
    return s;
  }
  function crMapSvg(){
    if(!crCur) return;
    var svg = $('#crMapSvg');
    if(crCur.pin){
      var floor = FLOORS[crCur.floor] || FLOORS['1F'];
      svg.innerHTML = '<image href="assets/map-1f.jpg" width="360" height="216" opacity=".46"/>'
        + (crCur.pct > 0 ? '<path d="' + floor.path + '" transform="scale(1.07 .675)" pathLength="100" stroke-dasharray="' + crCur.pct + ' 100" fill="none" stroke="#167aff" stroke-width="3" stroke-linecap="round"/>' : '');
    } else if(crTab === 'trail'){
      svg.innerHTML = '<g fill="none" stroke="#a7c8f3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".95">'
        + '<path d="M52 132h64v-22h46v16h34v-34h30v-26"/>'
        + '<path d="M226 66l34-20M200 96l38-14M118 112l52-6"/></g>'
        + crDots(240, 160, 108, 260, 96, '#8db9ef');
    } else if(crTab === 'stain'){
      svg.innerHTML = crDots(70, 150, 118, 150, 60, '#f0a35e') + crDots(30, 252, 80, 70, 40, '#ef8b4a')
        + '<g><circle cx="150" cy="118" r="11" fill="none" stroke="#e2622b" stroke-width="1.6" stroke-dasharray="3 2"/>'
        + '<circle cx="252" cy="80" r="9" fill="none" stroke="#e2622b" stroke-width="1.6" stroke-dasharray="3 2"/></g>'
        + '<g><rect x="10" y="182" width="118" height="22" rx="7" fill="rgba(255,255,255,.92)"/>'
        + '<circle cx="24" cy="193" r="3.5" fill="#ef8b4a"/>'
        + '<text x="34" y="197" font-size="10" font-weight="700" fill="#5b6577">识别污渍 3 处</text></g>';
    } else {
      svg.innerHTML = '<rect x="40" y="66" width="250" height="96" rx="10" fill="rgba(88,185,138,.16)"/>'
        + crDots(60, 165, 114, 230, 80, '#58b98a')
        + '<g><rect x="10" y="182" width="164" height="22" rx="7" fill="rgba(255,255,255,.92)"/>'
        + '<circle cx="24" cy="193" r="3.5" fill="#58b98a"/>'
        + '<text x="34" y="197" font-size="10" font-weight="700" fill="#5b6577">清洁覆盖 ' + crCur.pct + '% · 达标</text></g>';
    }
  }
  function openCleanRpt(id){
    crCur = null;
    CLEANLOGS.forEach(function(c){ if(String(c.id) === String(id)) crCur = c; });
    if(!crCur) return;
    renderCleanReport();
  }
  function openPinCleanReport(task){
    if(!task) return;
    var pct = task.pct ?? (task.status === '已完成' ? 100 : 0);
    var elapsed = task.startedAt && task.endedAt ? Math.max(0, Math.round((task.endedAt - task.startedAt) / 60000)) : 0;
    var area = Math.round((task.area || 0) * pct) / 100;
    function reportTime(value){
      return value ? new Intl.DateTimeFormat('zh-CN', {dateStyle:'medium', timeStyle:'short'}).format(value) : '—';
    }
    crFrom = 'pin-history';
    crCur = {
      name:task.name || '拍哪扫哪', task:task.map, status:'任务' + task.status,
      statusCls:task.status === '已完成' ? 'ok' : '', mode:'洗地',
      batt:task.energy == null ? '—' : task.energy + ' kWh',
      eff:elapsed ? Math.round(area * 60 / elapsed) + ' m²/h' : '—',
      dur:elapsed + ' 分钟', start:reportTime(task.startedAt), end:reportTime(task.endedAt),
      pct:pct, plan:(task.area || 0) + ' m²', act:area + ' m²',
      water:task.water == null ? '—' : task.water + ' L',
      buckets:task.water == null ? '—' : (task.water / 18).toFixed(2) + ' 桶（18 L/桶）',
      records:[], pin:true, floor:task.floor,
    };
    renderCleanReport();
  }
  function renderCleanReport(){
    var pinReport = Boolean(crCur.pin);
    $('#sCleanRpt').classList.toggle('pin-clean-report', pinReport);
    $('#crPinWorkMode').hidden = !pinReport;
    $('#crTabs').hidden = pinReport;
    crTab = 'trail';
    $$('#crTabs button').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-t') === 'trail'); });
    $('#crTaskTag').textContent = crCur.task;
    $('#crDevName').textContent = crCur.name;
    var st = $('#crStatus');
    st.textContent = crCur.status;
    st.className = crCur.statusCls;
    $('#crMode').textContent = crCur.mode;
    $('#crBatt').textContent = crCur.batt;
    $('#crEff').textContent = crCur.eff;
    $('#crDurVal').textContent = crCur.dur;
    $('#crStart').textContent = crCur.start;
    $('#crEnd').textContent = crCur.end;
    $('#crPct').textContent = crCur.pct + '%';
    $('#crBarFill').style.width = crCur.pct + '%';
    $('#crBarFill').parentElement.style.setProperty('--clean-report-progress', crCur.pct + '%');
    $('#crPlan').textContent = crCur.plan;
    $('#crAct').textContent = crCur.act;
    $('#crWater').textContent = crCur.water;
    $('#crBuckets').textContent = crCur.buckets;
    $('#crBucketsN').textContent = pinReport ? (crCur.buckets === '—' ? '—' : '×' + crCur.buckets.split(' ')[0]) : '×' + (parseInt(crCur.buckets, 10) || 0);
    $('#crRecords').parentElement.hidden = pinReport;
    $('#crRecords').innerHTML = crCur.records.map(function(r){
      return '<div class="tl-item' + (r.cls ? ' ' + r.cls : '') + '"><i></i><b>' + r.title + '</b>'
        + (r.sub ? '<small class="' + (r.subCls || '') + '">' + r.sub + '</small>' : '')
        + '<time>' + r.t + '</time></div>';
    }).join('');
    crMapSvg();
    only('sCleanRpt');
    $('.cr-body').scrollTop = 0;
  }
  $('#crBack').addEventListener('click', function(){
    if(crFrom === 'pin-history'){ crFrom = null; only('sPinVideo'); setPinVideoStage('queue'); }
    else if(crFrom === 'history'){ crFrom = null; openTasks('his'); }
    else openCleanList();
  });
  $('#crTabs').addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    crTab = b.getAttribute('data-t');
    $$('#crTabs button').forEach(function(x){ x.classList.toggle('on', x === b); });
    crMapSvg();
  });
  $('#crDownload').addEventListener('click', function(){ toast('清洁报告已生成，正在导出（原型演示）'); });

  /* ---------- 设备详情（截图复刻层）交互 ---------- */
  $('#dd2Back').addEventListener('click', function(){ only('sList'); });
  $('#dd2More').addEventListener('click', function(){ toast('更多设备操作（原型演示）'); });
  $('#dd2NewPin').addEventListener('click', openPinVideo);
  $('#dd2PinList').addEventListener('click', openPinQueue);
  $('#dd2Tpl').addEventListener('click', function(){ openTplPage(); });
  $('#dd2Sch').addEventListener('click', function(){ openSchPage(); });
  $('#dd2Charge').addEventListener('click', function(){ var b = $('#cmdCharge'); if(b) b.click(); });
  $('#dd2Monitor').addEventListener('click', function(){ toast('监控画面（原型演示）'); });
  $('#dd2Refill').addEventListener('click', function(){ toast('已下发换水 + 充电指令（原型演示）'); });
  $('#dd2Report').addEventListener('click', function(){ openCleanList(); });
  $('#dd2Parts').addEventListener('click', function(){ showCons(); });

  /* 两个独立列表页：返回 / 右上角 + 新建 / 定时列表视图切换 */
  $('#tplPageBack').addEventListener('click', function(){
    if(tkFlt.own === 'shared') setTplPageFilter(tplReturnFilter);
    else showDetail();
  });
  $('#tplPageCloud').addEventListener('click', function(){
    tplReturnFilter = tkFlt.own;
    setTplPageFilter('shared');
  });
  $('#tplPageAdd').addEventListener('click', function(){ newTask('normal'); });
  $('#schPageBack').addEventListener('click', showDetail);
  $('#schPageAdd').addEventListener('click', function(){ newTask('sched'); });
  $('#schPageFilters').addEventListener('click', function(event){
    var button = event.target.closest('[data-schon]');
    if(!button) return;
    schOnFlt = button.dataset.schon;
    renderTkList();
  });
  $('#schPageView').addEventListener('click', function(){
    schView = (schView === 'list') ? 'cal' : 'list';
    renderTkList();
    notifyReviewScreen();
  });

  /* 初始化 */
  bindMapTap();
  renderTplBadge();
  var q = new URLSearchParams(location.search);
  if(q.get('f') && FLOORS[q.get('f')]) S.floor = q.get('f');
  if(q.get('m')) S.mode = q.get('m');
  if(['away','base','home'].indexOf(q.get('loc')) >= 0){
    S.loc = q.get('loc');
   
  }
  if(q.get('t') === 'wash'){ S.type = 'wash'; }
  if(q.get('view') === 'list'){ $('#sDetail').classList.remove('on'); $('#sList').classList.add('on'); }
  if(q.get('scr') === 'create'){
    only('sDetail');
    if(q.get('m')) openCreate(q.get('m'));
    else { $('#createPop').classList.add('on'); $('#btnCreate').setAttribute('aria-expanded','true'); }
  }
  if(q.get('scr') === 'cons') showCons();
  if(q.get('scr') === 'consd'){ showCons(); openConsDetail(q.get('k') || 'filter'); }
  if(q.get('scr') === 'map') openMapPage();
  if(q.get('scr') === 'area'){ only('sDetail'); openCreate('normal'); if(q.get('map') && mapById(q.get('map'))) openAreaPick(q.get('map')); else openMapList(); }
  if(q.get('scr') === 'cleanlist') openCleanList();
  if(q.get('scr') === 'cleanrpt') openCleanRpt(q.get('id') || 1);
  if(q.get('s') === 'running'){
    S.status='running'; S.progress=62; S.wasRun=true;
    S.taskLabel='洗地 · 1F 大厅'; S.taskArea=118; S.taskMin=42; S.taskWater=12;
  }
  if(q.get('s') === 'fault'){
    S.status='fault'; S.wasRun=true; S.progress=62; S.paused=true;
    S.taskLabel='洗地 · 1F 大厅'; S.taskArea=118; S.taskMin=42; S.taskWater=12;
  }
  if(!FLOORS[S.floor].zones.some(function(z){ return z.k===S.zone; })) S.zone = FLOORS[S.floor].zones[0].k;
  $$('#floorSeg button').forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-f')===S.floor); });
  renderName();
  renderAll();
  renderSchedPanel();

  /* 深链：#detail 直达设备详情，#tasks 直达任务中心 */
  if(location.hash === '#detail'){ showDetail(); }
  else if(location.hash === '#tasks'){ openTasks('tpl'); }
  else if(location.hash === '#tasks-q'){ openTasks('tpl'); }
  else if(location.hash === '#tasks-sch'){ openTasks('sch'); }

})();
