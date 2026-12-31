const machineDnd=(()=>{
  const base='cc1-dnd';
  const maxPeriods=150;
  const minReturn=15,maxReturn=60;
  const definitions=[
    ['','时间'],
    ['manage','勿扰时间'],
    ['many','管理 150 个时间段'],
    ['add','设置勿扰时间'],
    ['daily','每天'],
    ['weekly','每周'],
    ['custom','自定义日期'],
    ['sound','声光设备勿扰'],
    ['max','声光设备勿扰（Max）'],
    ['list','已设置'],
    ['edit','编辑勿扰时间'],
    ['delete','删除勿扰时间'],
    ['batch','批量删除勿扰时间'],
    ['conflict','声光设备勿扰时间重叠',true],
    ['missing','未设置时间段',true],
    ['last','关闭最后一项勿扰',true],
    ['invalid','日期无效',true]
  ];
  const parentByKey=new Map([
    ['many','manage'],['list','manage'],['daily','add'],['weekly','add'],
    ['custom','add'],['sound','add'],['edit','add']
  ]);
  const pages=definitions.map(([key,label,exception])=>({scene:key?base+'-'+key:base,label,exception,hideInNav:parentByKey.has(key),requirement:base,group:exception?'设置校验':'时间设置'}));
  const notes={
    [base]:[
      ['勿扰时间入口',[
        '未添加时显示「去设置」，已添加时显示实际数量，如「2 个」。新增或删除后同步更新。',
        '点击进入右侧二级页，保留左侧设置导航。'
      ]],
      ['自动关机',[
        '默认关闭。仅可在本机设置，PuduLink 和云平台不能下发或修改该开关。',
        '开启后，本机进入任一勿扰时间段时自动关机，包括仅开启声光设备勿扰的时段。'
      ]]
    ],
    [base+'-manage']:[
      ['添加入口','暂无记录时，在缺省图下方显示「＋ 添加」。添加首条后，入口移至右上角。删除最后一条后恢复空态。'],
      ['数量限制',`勿扰时间上限由 5 条调整为 ${maxPeriods} 条。机器端仅显示已设置数量，不展示上限。达到上限后不可新增，仍可编辑或删除已有记录。`],
      ['批量删除',[
        '右上角始终显示「批量删除」，暂无记录时置灰。点击进入批量删除模式，点击「取消」或返回箭头退出。',
        '点击整行勾选或取消勾选。「全选」包含屏幕外的记录，点击「取消全选」清空选择。',
        '未勾选时删除图标置灰，点击提示「请先选择要删除的勿扰时间」。勾选后图标变红，右侧显示已选数量，如「（1）」。',
        '点击删除图标弹出确认框，显示删除条数并提示「删除后不可恢复」。取消确认保留勾选，确认删除后返回列表并更新入口数量。全部删除后恢复空态。'
      ]],
    ],
    [base+'-many']:[
      ['长列表','标题和添加入口固定，列表独立滚动。达到上限后，删除一条即可继续添加。'],
    ],
    [base+'-add']:[
      ['任务勿扰','勿扰开始时，机器人立即结束当前任务，原地锁定轮毂，不响应任务指令，直至勿扰结束或人为解锁。若此时仍在返航，也会原地停止。'],
      ['提前返航',[
        '取消独立开关。开启任务勿扰后必须设置提前返航时间，默认 15min，可选 15～60min。关闭任务勿扰后隐藏此项。',
        '机器人按设定时长提前结束任务并返航。点击数值展开滚轮，选中即回显，点击其他区域收起，无需单独确认。'
      ]]
    ],
    [base+'-daily']:[['日期和时间','设置前后字段名均为「日期和时间」。切换重复方式或展开滚轮时，弹窗尺寸与「确定」按钮位置保持不变。']],
    [base+'-sound']:[['静音图标','仅当声光设备勿扰已开启且音量为 0% 时，列表才显示静音图标。']],
    [base+'-edit']:[['编辑后返回','保存后保留原添加顺序。']],
    [base+'-batch']:[
      ['批量选择','「批量删除」始终显示，暂无记录时置灰。点击整行勾选或取消勾选。「全选」包含屏幕外的记录。'],
      ['删除确认','未选择时删除图标置灰，点击提示「请先选择要删除的勿扰时间」。选择后删除图标右侧显示已选数量，如「（1）」，点击红色删除图标确认数量，取消确认保留选择。确认后返回列表并更新数量，全部删除后恢复空态。']
    ],
    [base+'-delete']:[['删除确认','确认按钮改为红色「删除」。删除后更新入口数量，删除最后一条后入口显示「去设置」。']]
  };
  const pad=n=>String(n).padStart(2,'0'),week='一二三四五六日';
  const clock=m=>pad(Math.floor(m/60))+':'+pad(m%60);
  const dateStr=d=>new Date(d*86400000).toISOString().slice(0,10).replaceAll('-','/');
  const today=()=>{const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000};
  const defaults=()=>{
    const n=new Date(),start=n.getHours()*60+n.getMinutes();
    return {mode:'daily',days:[],from:today(),to:today()+1,start,end:(start+60)%1440};
  };
  const fresh=()=>({period:null,task:true,minutes:minReturn,sound:false,volume:+document.querySelector('#voice-volume').value,power:true,light:max?true:null});
  const repeat=p=>p.mode==='daily'?'每天':p.mode==='weekly'?'每'+p.days.map(i=>'周'+week[i]).join('、'):p.from===p.to?dateStr(p.from):dateStr(p.from)+' - '+dateStr(p.to);
  const times=p=>clock(p.start)+' - '+(p.mode!=='custom'&&p.end<=p.start?'次日 ':'')+clock(p.end);
  // Compare half-open intervals. A full week plus the preceding day covers all recurring starts.
  function overlaps(a,b){
    const dated=p=>p.mode==='custom';
    if(dated(b)&&!dated(a))return overlaps(b,a);
    const range=p=>[p.from*1440+p.start,p.to*1440+p.end];
    const hit=([s,e],[u,v])=>s<v&&u<e;
    if(dated(b))return hit(range(a),range(b));
    const occurrences=(p,day,count)=>Array.from({length:count},(_,i)=>day+i)
      .filter(d=>p.mode==='daily'||p.days.includes((d+3)%7))
      .map(d=>[d*1440+p.start,d*1440+p.end+(p.end<=p.start?1440:0)]);
    if(dated(a))return occurrences(b,a.from-1,Math.min(9,a.to-a.from+2)).some(r=>hit(range(a),r));
    const other=occurrences(b,6,9);
    return occurrences(a,7,7).some(r=>other.some(t=>hit(r,t)));
  }
  let root,layer,toast,scene,rows=[],saved=rows,draft,period,index=-1,max=false,pending=false;
  const btn=(a,text,cls='')=>`<button type="button" class="${cls}" data-dnd="${a}">${text}</button>`;
  const toggle=(a,label,state=draft)=>`<button class="toggle ${state[a]?'on':''}" role="switch" aria-label="${label}" aria-checked="${state[a]}" data-dnd="${a}"></button>`;
  const trash='<svg width="30" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 5h20M9 5V2h6v3M5 5l1 17h12l1-17M10 9v9m4-9v9"/></svg>';
  const mic=muted=>`<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="2" width="6" height="13" rx="3" fill="currentColor"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/>${muted?'<path d="M2 2l20 20" stroke="white" stroke-width="4"/><path d="M2 2l20 20"/>':''}</svg>`;
  const lampOff='<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 4h5a8 8 0 0 1 0 16h-5z"/><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 6l7-1.5M1 10l7-1.5M1 14l7-1.5M1 18l7-1.5"/><path d="M2 2l20 20" stroke="white" stroke-width="4"/><path d="M2 2l20 20"/></g></svg>';
  function statusIcons({sound,volume,light}){
    if(!sound)return '';
    const muted=volume===0;
    if(!muted&&!light)return '';
    const label=[muted&&'静音',light&&'示廓灯已关闭'].filter(Boolean).join('、');
    return `<i role="img" aria-label="${label}">${muted?mic(true):''}${light?lampOff:''}</i>`;
  }
  const device={shutdown:false};
  let scroll=0,focusRow=null,managerKey='manage';
  function home(){
    const now=new Date();
    root.innerHTML=`<div class="section-label">时间</div><article class="card dnd-date"><div>日期和时间<span>${dateStr(today())} ${clock(now.getHours()*60+now.getMinutes())}:${pad(now.getSeconds())}</span></div><div>时区<span>(UTC+08:00)　重庆-中国　〉</span></div></article>
    <div class="section-label">勿扰时间</div><article class="card dn-settings">
      <button data-dnd="manage"><span>勿扰时间<small>设置任务勿扰和声光设备勿扰的时间</small></span><span class="dn-count">${rows.length ? rows.length + ' 个' : '去设置'}</span></button>
      <div class="dn-power"><div>自动关机${toggle('shutdown','自动关机',device)}</div>
      <small>开启后，机器人将在勿扰时间开始时自动关机，可节省电量。勿扰时间结束后，需手动开机恢复工作。</small></div>
    </article>`;
  }
  function emptyManager(){
    return `<div class="caller-empty caller-empty-list dn-empty">
      <div class="caller-empty-art" aria-hidden="true">
        <svg viewBox="0 0 150 116" width="150" height="116" fill="none">
          <defs><linearGradient id="dn-clock-face" x2="0.8" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e3ebf4"/></linearGradient></defs>
          <circle cx="75" cy="55" r="46" fill="#a6b6c8"/>
          <circle cx="75" cy="51" r="45" fill="url(#dn-clock-face)" stroke="#98aac1" stroke-width="2"/>
          <circle cx="75" cy="51" r="36" fill="#fff" stroke="#d1ddeb" stroke-width="2"/>
          <path d="M75 24v27l17 10" stroke="#8da3bf" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="75" cy="51" r="4" fill="#8da3bf"/>
          <circle cx="109" cy="80" r="23" fill="#afc5df" stroke="#f1f5fb" stroke-width="3"/>
          <path d="M113 66a14 14 0 1 0 10 18 15 15 0 0 1-10-18" fill="white"/>
        </svg>
      </div>
      <h3>暂无勿扰时间</h3>
      ${btn('add','＋ 添加','dn-add')}
    </div>`;
  }
  function manager(){
    const ids=rows.map((_,i)=>i);
    const get=i=>rows[i].period;
    const batch=scene==='batch';
    const row=i=>{
      const info=`<span>${times(get(i))}</span><small>${repeat(get(i))}</small>${statusIcons(rows[i])}`;
      if(batch)return `<div class="dnd-row"><button class="dnd-edit dn-select" data-dnd="pick${i}" aria-pressed="false">${info}</button></div>`;
      return `<div class="dnd-row">${btn('edit'+i,info,'dnd-edit')}<button data-dnd="remove${i}" aria-label="删除勿扰时间段">${trash}</button></div>`;
    };
    const actions=batch
      ?btn('all','全选')+btn('askBatch',trash+'<span class="dn-selected-count" aria-live="polite"></span>')+btn('exitBatch','取消')
      :btn('batch','批量删除')+(rows.length?btn('add','＋ 添加','pill'):'');
    root.innerHTML=`<section class="dn-manager">
      <header class="voice-playback-header">
        <button type="button" class="p1-section-back" data-dnd="${batch?'exitBatch':'home'}" aria-label="${batch?'退出批量删除':'返回时间设置'}"></button>
        <h2>${batch?'批量删除勿扰时间':'勿扰时间'}</h2><div class="dn-actions">${actions}</div>
      </header>
      <div class="dn-scroll">${rows.length?'<div class="dn-items">'+ids.map(row).join('')+'</div>':emptyManager()}</div>
    </section>`;
    const addButton=root.querySelector('[data-dnd=add]');
    if(batch)updateSelection();
    else root.querySelector('[data-dnd=batch]').disabled=!rows.length;
    if(addButton)addButton.disabled=rows.length>=maxPeriods;
    const pane=root.querySelector('.dn-scroll');
    pane.scrollTop=scroll;
    if(focusRow){
      const item=pane.querySelector('[data-dnd="edit'+rows.indexOf(focusRow)+'"]');
      if(item){
        const top=item.getBoundingClientRect().top-pane.getBoundingClientRect().top;
        const scale=pane.getBoundingClientRect().height/pane.offsetHeight;
        if(top<0||top/scale+item.offsetHeight>pane.clientHeight)pane.scrollTop+=top/scale;
      }
      focusRow=null;
    }
  }
  function form(){
    const p=draft.period;
    const check=(k,label)=>`<label class="dn-inset">${k==='light'?'<span class="dn-light" aria-hidden="true"></span>':''}${label}<input type="checkbox" data-check="${k}" ${draft[k]?'checked':''}></label>`;
    layer.innerHTML=`<section class="dn-sheet"><header><button type="button" data-dnd="back" aria-label="关闭">×</button>设置勿扰时间${btn('save','保存')}</header>
    <main><button class="dn-time" data-dnd="pick">日期和时间<span>${p?times(p)+'<small>'+repeat(p)+'</small>':'去设置'}</span></button>
    <div class="dn-cols"><article><strong>任务勿扰${toggle('task','任务勿扰')}</strong><p>开启后，到达勿扰时间，机器人将立即结束当前任务并停在原地，锁定轮毂，直至勿扰时间结束或人为解锁。<br>关闭后，机器人在勿扰时间内正常执行任务。</p>
    ${draft.task?`<div class="dn-inset"><div class="dn-min">提前返航时间 <small>（${minReturn}～${maxReturn}min）</small><button data-dnd="minutes">${draft.minutes}min</button></div>
    <p>设置机器人在勿扰时间开始前，提前多久结束任务并返航。<br>建议根据返航距离设置，避免机器人在勿扰时间开始时停在返航途中，无法及时充电，影响下一次任务。</p></div>`:''}</article>
    <article><strong>声光设备勿扰${toggle('sound','声光设备勿扰')}</strong><p>开启后，可设置勿扰时间段内音量、灯光。</p>
    ${draft.sound?`<div class="dn-inset dn-vol">${mic(false)}<input aria-label="勿扰音量" type="range" value="${draft.volume}" style="--pct:${draft.volume}%"><output>${draft.volume}%</output></div>${draft.light!==null?check('light','关闭示廓灯'):''}${check('power','关闭外接设备供电')}`:''}</article></div></main></section>`;
  }
  function modal(title,body,cls=''){
    layer.insertAdjacentHTML('beforeend',`<div class="dn-mask"><section role="dialog" aria-label="${title}" class="dn-box ${cls}"><header>${title}${btn('dismiss','×')}</header>${body}</section></div>`);
  }
  function picker(){
    layer.querySelector('.dn-mask')?.remove();
    const p=period;
    const pair=(a,b,fmt)=>`<div class="dn-pair">${btn(a,fmt(p[a]))}－${btn(b,fmt(p[b]))}</div>`;
    modal(index<0?'添加勿扰时间段':'编辑勿扰时间段',`<div class="dn-grid">重复<div>${['daily','weekly','custom'].map((m,i)=>btn(m,['每天','每周','自定义日期'][i],p.mode===m?'chosen':'')).join('')}</div>
    ${p.mode==='weekly'?'星期<div>'+[...week].map((w,i)=>btn('day'+i,w,p.days.includes(i)?'chosen':'')).join('')+'</div>':''}
    ${p.mode==='custom'?'<span class="dn-label">日期</span>'+pair('from','to',dateStr):''}<span class="dn-label">时间</span>${pair('start','end',clock)}</div>${btn('confirm','确定','dn-ok')}`);
  }
  function wheels(key){
    const minute=key==='minutes',date=['from','to'].includes(key);
    const v=minute?draft.minutes:period[key];
    const vals=minute?[v]:date?dateStr(v).split('/').map(Number):[Math.floor(v/60),v%60];
    const holder=layer.querySelector('[data-dnd='+key+']');
    const pop=document.createElement('div');pop.className='dn-pop';
    holder.parentElement.append(pop);
    if(!minute){
      holder.classList.add('active-time');
      const pair=holder.parentElement;
      const last=pair.parentElement.lastElementChild;
      pop.style.left=holder.offsetLeft+'px';
      pop.style.top=(last.offsetTop+last.offsetHeight-pair.offsetTop+12)+'px';
    }
    const days=()=>new Date(vals[0],vals[1],0).getDate();
    function column(i,start,len){
      const col=document.createElement('div');col.className='dn-wheel';
      col.innerHTML=Array.from({length:len},(_,j)=>'<div data-value="'+(start+j)+'">'+pad(start+j)+'</div>').join('');
      if(minute){
        const viewport=document.createElement('div');
        viewport.className='dn-window';
        viewport.append(col);
        pop.append(viewport);
      }else if(pop.children[i])pop.children[i].replaceWith(col);else pop.append(col);
      bindMachineWheel(col,start,len,vals[i],pad,'',value=>{
        if(vals[i]===value)return;
        vals[i]=value;
        if(minute){draft.minutes=value;holder.textContent=value+'min';return}
        if(date&&i<2){vals[2]=Math.min(vals[2],days());column(2,1,days())}
        period[key]=date?Date.UTC(vals[0],vals[1]-1,vals[2])/86400000:vals[0]*60+vals[1];
        holder.textContent=(date?dateStr:clock)(period[key]);
      });
    }
    if(minute){column(0,minReturn,maxReturn-minReturn+1)}
    else if(date){column(0,new Date().getFullYear()-60,121);column(1,1,12);column(2,1,days())}
    else{column(0,0,24);column(1,0,60)}
  }
  const selected=new Set();
  function updateSelection(){
    const count=selected.size;
    root.querySelectorAll('.dn-select').forEach((el,i)=>el.setAttribute('aria-pressed',String(selected.has(i))));
    const all=root.querySelector('[data-dnd=all]');
    all.setAttribute('aria-pressed',count===rows.length?'true':count?'mixed':'false');
    all.textContent=count===rows.length?'取消全选':'全选';
    const remove=root.querySelector('[data-dnd=askBatch]');
    remove.setAttribute('aria-disabled',String(!count));
    remove.setAttribute('aria-label',count?'删除选中的 '+count+' 条勿扰时间':'删除');
    root.querySelector('.dn-selected-count').textContent=count?'（'+count+'）':'';
  }
  function deletion(){
    const p=rows[index].period;
    const text=p.mode==='custom'?dateStr(p.from)+' '+clock(p.start)+' ～ '+dateStr(p.to)+' '+clock(p.end):repeat(p)+'<br>'+times(p);
    modal('提示',`<div class="dn-question">删除勿扰时间段？<small>${text}</small></div><footer>${btn('dismiss','取消')}${btn('delete','删除')}</footer>`,'dn-small');
  }
  const formKey=()=>index<0?'add':'edit';
  function go(key=''){
    pending=true;
    const next='#/machine/'+base+(key?'-'+key:'')+'?view=requirement&requirement='+base;
    if(location.hash===next)render(key);
    else location.hash=next;
  }
  function act(a){
    const pane=root.querySelector('.dn-scroll');
    if(pane)scroll=pane.scrollTop;
    if(a==='shutdown'){
      device.shutdown=!device.shutdown;
      const control=root.querySelector('[data-dnd=shutdown]');
      control.classList.toggle('on',device.shutdown);
      control.setAttribute('aria-checked',String(device.shutdown));
    }else if(a==='manage')go(managerKey);
    else if(a==='home')go();
    else if(a==='batch')go('batch');
    else if(a==='exitBatch')go(managerKey);
    else if(scene==='batch'&&a.startsWith('pick')){
      const i=Number(a.slice(4));
      if(selected.has(i))selected.delete(i);else selected.add(i);
      updateSelection();
    }else if(a==='all'){
      if(selected.size===rows.length)selected.clear();
      else rows.forEach((_,i)=>selected.add(i));
      updateSelection();
    }else if(a==='askBatch'){
      if(!selected.size)return toast('请先选择要删除的勿扰时间');
      modal('提示',`<div class="dn-question">删除 ${selected.size} 条勿扰时间？<small>删除后不可恢复。</small></div><footer>${btn('dismiss','取消')}${btn('delete','删除')}</footer>`,'dn-small');
    }else if(scene==='batch'&&a==='dismiss'){
      layer.innerHTML='';
    }else if(scene==='batch'&&a==='delete'){
      for(const i of [...selected].sort((a,b)=>b-a))rows.splice(i,1);
      selected.clear();
      go(managerKey);
    }
    else if(a==='add'){
      if(rows.length>=maxPeriods)return;
      index=-1;draft=fresh();go('add');
    }else if(a.startsWith('edit')||a.startsWith('remove')){
      index=+a.match(/\d+$/)[0];draft=structuredClone(rows[index]);go(a.startsWith('edit')?'edit':'delete');
    }else if(a==='back')go(managerKey);
    else if(a==='delete'){rows.splice(index,1);go(managerKey)}
    else if(a==='dismiss'){
      go(scene==='delete'?managerKey:formKey());
    }else if(a==='save'){
      if(index<0&&rows.length>=maxPeriods)return;
      if(draft.task&&(!Number.isInteger(draft.minutes)||draft.minutes<minReturn||draft.minutes>maxReturn))return toast(`请将提前返航时间设置为 ${minReturn}～${maxReturn}min`);
      if(!draft.period)return toast('请设置勿扰时间段');
      if(draft.sound&&rows.some((r,i)=>i!==index&&r.sound&&overlaps(draft.period,r.period)))return toast('与已有声光设备勿扰时间段重叠，请重新选择');
      if(index<0)rows.unshift(draft);else rows[index]=draft;
      focusRow=draft;
      go(managerKey);
    }else if(['task','sound'].includes(a)){
      if(draft[a]&&!draft[a==='task'?'sound':'task'])return toast('请至少开启任务勿扰或声光设备勿扰');
      draft[a]=!draft[a];form();
    }else if(a==='minutes')wheels(a);
    else if(a==='pick'){period=structuredClone(draft.period||defaults());go(period.mode)}
    else if(['daily','weekly','custom'].includes(a)){period.mode=a;go(a)}
    else if(a.startsWith('day')){
      const n=+a.slice(3);period.days=period.days.includes(n)?period.days.filter(d=>d!==n):[...period.days,n].sort();picker();
    }else if(['from','to','start','end'].includes(a))wheels(a);
    else if(a==='confirm'){
      if(period.mode==='weekly'&&!period.days.length)return toast('请选择星期');
      if(period.mode==='custom'&&period.from*1440+period.start>=period.to*1440+period.end)return toast('请选择有效的开始和结束日期');
      draft.period=period;go(formKey());
    }
  }
  function click(e){
    if(e.target.closest('.dn-pop'))return;
    layer.querySelector('.active-time')?.classList.remove('active-time');
    const pop=layer.querySelector('.dn-pop');
    pop?.remove();
    if(pop&&e.target.closest('[data-dnd=minutes]'))return;
    const target=e.target.closest('[data-dnd]');
    if(target)act(target.dataset.dnd);
  }
  function example(key){
    index=-1;max=key==='max';draft=fresh();period=defaults();rows=saved;
    managerKey=['many','list'].includes(key)?key:'manage';
    scroll=0;focusRow=null;
    if(key==='many'){
      const first=today();
      rows=Array.from({length:maxPeriods},(_,i)=>({...fresh(),period:{...defaults(),mode:i===0?'daily':i===1?'weekly':'custom',days:[5,6],from:first+i*2,to:first+i*2,start:i===0?720:480,end:i===0?840:1080}}));
    }
    if(['list','edit','delete','conflict','batch'].includes(key)){
      rows=Array.from({length:3},(_,i)=>({...fresh(),sound:i===0,period:{...defaults(),mode:['daily','weekly','custom'][i]||'daily',days:[0,1],start:720+i*60,end:1080+i*60}}));
      if(['edit','delete'].includes(key)){index=0;draft=structuredClone(rows[0])}
      if(key==='conflict'){draft.sound=true;draft.period={...rows[0].period}}
    }
    if(['sound','max'].includes(key))draft.sound=true;
    if(['daily','weekly','custom'].includes(key))period.mode=key;
    if(key==='invalid'){period.mode='custom';period.to=period.from-1}
  }
  function render(key){
    selected.clear();scene=key;pending=false;layer.innerHTML='';
    if(!key)return home();
    manager();
    if(['manage','list','many','batch'].includes(key))return;
    if(key==='delete')return deletion();
    form();
    if(['daily','weekly','custom','invalid'].includes(key))picker();
  }
  function close(){
    if(layer?.isConnected)document.querySelector('[data-prototype-toast]')?.classList.remove('show');
    layer?.remove();
    if(root)root.onclick=null;
  }
  function open(route,notify){
    const key=route===base||route==='settings-time'?'':route.slice(base.length+1);
    root=document.querySelector('#time');toast=notify;
    layer=document.createElement('div');layer.id='dn-layer';
    document.querySelector('.app').append(layer);
    root.onclick=layer.onclick=click;
    layer.oninput=e=>{
      const el=e.target;
      if(el.type==='range'){draft.volume=+el.value;el.style.setProperty('--pct',el.value+'%');el.nextElementSibling.value=el.value+'%'}
      if(el.dataset.check)draft[el.dataset.check]=el.checked;
    };
    if(!pending)example(key);
    render(key);
    const sidebar=document.querySelector('.sidebar');
    sidebar.scrollTop=sidebar.scrollHeight;
  }
  function navigationScene(scene){
    const parent=parentByKey.get(scene.slice(base.length+1));
    return parent?base+'-'+parent:scene;
  }
  return {pages,notes,open,close,navigationScene};
})();
