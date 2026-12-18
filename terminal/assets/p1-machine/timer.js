const machineTimer=(()=>{
 const pages={
 home:['首页','点击右上方「定时清洁」进入周历。'],
 week:['定时清洁','左右切换周，点击年月选择日期。「今天」回到本周，点击「新增」配置任务。'],
 form:['新增定时任务',[
   ['1. 修改「清洁任务」的展示顺序','将「清洁任务」移至「工作模式」上方。选中室内停车场地图的任务后，自动切换为覆盖清洁，巡检清洁置灰。点击提示「室内停车场地图暂不支持巡检清洁」。'],
   ['2. 补充两种工作模式的说明文案','覆盖清洁：清洁所选任务中的全部清洁区域。<br>巡检清洁：在所有清洁区域巡检一次，自动识别并清理沿途脏污。'],
   ['3. 同步修改标题和提示文案','「重复清洁持续时间」改为「限定清洁时长」，提示文案说明提前完成时重复清洁，到时停止并返航。<br>「任务时间区间」改为「允许延迟执行」，提示文案说明最长等待时长及超时跳过规则。']
 ]],
 pick:['选择清洁任务','默认不勾选。点击「继续添加」后保留已添加的任务，清空勾选。可重复添加，最多 5 项。'],
 list:['定时任务列表','点击卡片编辑，开关控制启用状态。长按卡片可删除。'],
 edit:['编辑定时任务','保存后更新周历和任务列表，取消则放弃本次修改。']
 };
 const pad=n=>String(n).padStart(2,'0'),all=[0,1,2,3,4,5,6],day=i=>'周'+'日一二三四五六'[i];
 const today=()=>new Date(),shift=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
 const blank=()=>({cleanMode:'扫地',days:[...all],time:'',patrol:false,duration:0,delay:0,tasks:[],on:true});
 const example=()=>({...blank(),time:'12:08',tasks:[0,0],duration:15,delay:90});
 let root,go,page,date=today(),items=[],draft,index=-1,added=[],checked=[],modal='',values=[],scroll=0,origin='week',formScroll=0,pending=false,filter=0;
 const q=s=>root.querySelector(s),button=(id,label,cls='',extra='')=>'<button data-do="'+id+'" class="'+cls+'" '+extra+'>'+label+'</button>';
 const back=label=>button('back','<svg aria-hidden="true" width="38" height="30" viewBox="0 0 38 30"><path d="M23 6 15 15 23 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'+label,'timer-back'),add=()=>button('new','＋ 新增','outline');
 const daysText=d=>d.length===7?'每天':d.map(day).join('、')||'请选择';
 const toggle=(id,on)=>button(id,'','switch','role="switch" aria-label="'+(id==='duration'?'限定清洁时长':id==='delay'?'允许延迟执行':'启用任务')+'" aria-checked="'+!!on+'"');
 const line=(a,b)=>'<div class="row">'+a+'<div class="end row">'+b+'</div></div>';
 function cleanIcon(mode){
 const wash=mode==='洗地';
 const path=wash?'M12 2C10 5 4 11 4 15a8 8 0 0 0 16 0C20 11 14 5 12 2Z M8 15q0 3 3 4':'M10 8V2h4v6h5l3 13H2L5 8Z M5 12h14 M8 21l1-5 M16 21l-1-5';
 return '<svg class="timer-clean-icon" role="img" aria-label="'+mode+'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>';
 }
 const choices=[
 {name:'任务SSSS s',place:'4F 4#218#大厅电梯33333-zqyunti',area:'7.48',minutes:1},
 {name:'车库日常扫地',place:'B1 室内停车场',area:'330',minutes:45,parking:true}
 ];
 const hasParking=x=>x.tasks.some(id=>choices[id].parking);
 function taskInfo(id,mode){
 const t=choices[id];
 return '<span>'+t.name+'<small class="timer-meta">'+cleanIcon(mode)+' '+mode+'　◩ '+t.area+'m²</small><small>Ⓟ '+t.place+' 返航点1</small></span>';
 }
 function task(id,mode,i){
 return '<div class="task">'+(i==null?'':'<span class="rank">'+(i+1)+'</span>')+taskInfo(id,mode)+(i==null?'':button('remove'+i,'×','remove'))+'</div>';
 }
 function picker(){
 const count=added.length+checked.length;
 return '<div class="top">'+back('返回')+button('done','完成','end',count?'':'disabled')+'</div><div class="scroll" style="padding-top:20px">'+line('请选择任务 ('+count+'/5)',button('more','＋ 继续添加','blue',checked.length&&count<5?'':'disabled'))+'<div class="timer-floors">'+['全部','4 楼','B1'].map((t,i)=>button('filter'+i,t,'','aria-pressed="'+(i===filter)+'"')).join('')+'</div>'+choices.map((t,id)=>filter&&filter!==id+1?'':button('select'+id,'<span class="timer-tick" aria-hidden="true"></span>'+taskInfo(id,draft.cleanMode),'timer-choice','role="checkbox" aria-checked="'+checked.includes(id)+'"'+(count>=5&&!checked.includes(id)?' disabled':''))).join('')+'</div>';
 }
 function navigate(key){pending=true;if(page===key){pending=false;draw()}else go(key)}
 function calendar(){
 const first=shift(date,-date.getDay()),week=all.map(i=>shift(first,i));
 let html='<div class="top">'+back('返回')+'</div><div class="calendar">'+line((items.length?button('list','▤ 任务列表','blue'):'')+button('date',date.getFullYear()+'/'+pad(date.getMonth()+1)+'<svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30"><path d="M4 10 15 20 26 10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>','month'),button('today','今天','blue')+add())+'<div class="week">'+button('prev','‹')+week.map((d,i)=>'<div style="'+(d.toDateString()===today().toDateString()?'color:#1265ef;font-weight:bold':d.getMonth()!==date.getMonth()?'opacity:.4':'')+'">'+day(i)+'<br>'+(d.getDate()===1?pad(d.getMonth()+1)+'/':'')+pad(d.getDate())+'</div>').join('')+button('next','›')+'</div></div>';
 if(!items.length)return html+'<div class="empty"><svg width="250" height="230" viewBox="0 0 250 230"><ellipse cx="125" cy="204" rx="110" ry="24" fill="#ccd4df"/><path fill="#a6b5ca" d="M30 71L126 32 218 70 122 121Z"/><path fill="#c2ccdc" d="M30 71L123 108V207L30 169Z"/><path fill="#f6f9ff" d="M123 108L218 70V169L123 207Z"/><path fill="#d4ddea" d="M30 71L3 114 92 153 123 108 158 149 247 109 218 70 123 108Z"/><path fill="white" d="M117 24l6 22 19 6-19 6-6 22-6-22-20-6 20-6zM157 5l4 11 10 4-10 4-4 12-4-12-10-4 10-4z"/></svg>还没有定时任务</div>';
 return html+'<div class="chart"><div class="grid">'+Array.from({length:12},(_,i)=>'<span class="hour" style="top:'+128*i+'px">'+pad(i*2)+':00</span>').join('')+all.map(i=>'<div class="col">'+items.map((x,j)=>x.on&&x.days.includes(i)?button('edit'+j,x.time+' '+cleanIcon(x.cleanMode),'slot','style="top:'+((+x.time.slice(0,2)+x.time.slice(3)/60)*64)+'px;height:'+Math.max(29,x.duration*64/60)+'px"'):'').join('')+'</div>').join('')+'</div></div>';
 }
 function form(){
 const x=draft;
 const selection='<div class="label">'+line('清洁任务'+(x.tasks.length?' ('+x.tasks.length+')':''),x.tasks.length?button('pick','＋ 继续添加','blue'):'')+'</div>'+(x.tasks.length?'总任务时长:'+x.tasks.reduce((sum,id)=>sum+choices[id].minutes,0)+'分钟'+x.tasks.map((id,i)=>task(id,x.cleanMode,i)).join(''):button('pick','＋ 添加清洁任务','outline','style="width:100%;height:70px"'));
 return '<div class="top">'+back('取消')+button('save','保存','primary end',x.tasks.length&&x.time&&x.days.length?'':'disabled')+'</div><div class="scroll">'+(page==='form'?selection:'')+'<div class="label">工作模式</div><div class="pair">'+button('cover','覆盖清洁',x.patrol?'':'chosen')+button('patrol','巡检清洁',x.patrol?'chosen':'','aria-disabled="'+hasParking(x)+'"')+'</div>'+(page==='form'?'<p class="timer-mode-help" aria-live="polite">'+(x.patrol?'在所有清洁区域巡检一次，自动识别并清理沿途脏污。':'清洁所选任务中的全部清洁区域。')+'</p>':'')+'<div class="label">执行时间</div><div class="pair">'+button('days',daysText(x.days),'timer-field')+button('time',x.time||'时间','timer-field')+'</div><div class="panel">'+line('限定清洁时长',(x.duration?button('length',pad(Math.floor(x.duration/60))+'时'+pad(x.duration%60)+'分','blue'):'')+toggle('duration',x.duration))+'<div class="help"><p>开启后，机器人将按设定的时长清洁：若任务未完成，达到设定时长即停止并返航，后续不会补扫剩余区域。若任务提前完成，则重复执行当前清洁任务，直至达到设定时长。</p><p>关闭后，机器人执行完一次清洁任务后返航。</p></div></div><div class="panel">'+line('允许延迟执行',toggle('delay',x.delay))+'<div class="help"><p>开启后，到点无法执行时，最多等待设定时长：期间恢复可执行状态时，机器人将开始清洁。超时则跳过本次清洁。</p><p>关闭后，到点无法执行时，将跳过本次清洁。</p></div>'+(x.delay?'<div class="pair timer-intervals">'+[30,60,90,120,150,180].map(v=>button('delay'+v,v===30?'30min':v/60+'h',v===x.delay?'chosen':'','aria-pressed="'+(v===x.delay)+'"')).join('')+'</div>':'')+'</div>'+(page==='edit'?selection:'')+'</div>';
 }
 function draw(){
 if(page==='week')root.innerHTML=calendar();
 else if(page==='pick')root.innerHTML=picker();
 else if(page==='list')root.innerHTML='<div class="top">'+back('返回')+'<div class="end">'+add()+'</div></div><div class="list">'+items.map((x,i)=>'<div class="panel" data-do="edit'+i+'">'+line(daysText(x.days)+'　'+x.time,toggle('on'+i,x.on))+x.tasks.map(id=>task(id,x.cleanMode)).join('')+'</div>').join('')+'</div>';
 else root.innerHTML=form();
 if(q('.scroll'))q('.scroll').scrollTop=scroll;
 if(q('.chart'))q('.chart').scrollTop=scroll;
 }
 function popup(kind){
 modal=kind;const year=date.getFullYear();
 const titles={date:'日期',time:'时间',days:'重复日期',length:'设置重复清洁持续时长'};
 values=kind==='date'?[year,date.getMonth()+1]:kind==='time'?(draft.time||'00:00').split(':').map(Number):kind==='length'?[Math.floor(draft.duration/60),draft.duration%60]:[...draft.days];
 const wheels=kind==='date'?[[year-60,121],[1,12]]:[[0,24],[0,60]];
 const body=kind==='days'?'<div class="days">'+all.map(i=>button('day'+i,'每'+day(i))).join('')+'</div>':wheels.map(([start,len],i)=>'<div class="wheel">'+Array.from({length:len},(_,j)=>'<div data-value="'+(start+j)+'">'+pad(start+j)+'</div>').join('')+'</div>').join(kind==='date'?'':'：');
 root.insertAdjacentHTML('beforeend','<div class="overlay"><div class="dialog"><div class="title">'+titles[kind]+button('close','×','close')+'</div><div class="timer-body">'+body+'</div>'+button('ok','确定','primary')+'</div></div>');
 if(kind==='days')paintDays();
 root.querySelectorAll('.wheel').forEach((el,i)=>{
 const [start,len]=wheels[i];
 function update(){const k=Math.max(0,Math.min(len-1,Math.round(el.scrollTop/80)));values[i]=start+k;
 const prev=el.querySelector('.at');if(prev){prev.className='';prev.textContent=pad(+prev.dataset.value)}
 const row=el.children[k];row.className='at';row.textContent=pad(values[i])+(kind==='date'?'':i?' 分':' 时')}
 el.scrollTop=(values[i]-start)*80;update();el.onscroll=update;
 el.onpointerdown=e=>{let y=e.clientY,top=el.scrollTop,row=e.target.closest('[data-value]');el.setPointerCapture(e.pointerId);el.style.scrollSnapType='none';
 el.onpointermove=m=>el.scrollTop=top+(y-m.clientY)*el.offsetHeight/el.getBoundingClientRect().height;
 el.onpointerup=el.onpointercancel=m=>{el.onpointermove=null;el.scrollTop=Math.abs(m.clientY-y)<5&&row?(+row.dataset.value-start)*80:Math.round(el.scrollTop/80)*80;el.style.scrollSnapType='';update()}}
 });
 }
 function paintDays(){root.querySelectorAll('.days button').forEach((b,i)=>{b.setAttribute('role','checkbox');b.setAttribute('aria-checked',String(values.includes(i)))})}
 function notice(text){const el=document.createElement('div');el.className='toast';el.textContent=text;root.append(el);setTimeout(()=>el.remove(),1700)}
 function act(a){
 if(a==='close'){q('.overlay')?.remove();return}
 if(a==='delete'){items.splice(index,1);if(!items.length)return navigate('week');return draw()}
 if(q('.overlay')&&!q('.dialog'))return;
 if(a==='back'){if(page==='pick'){scroll=formScroll;return navigate(index<0?'form':'edit')}return navigate(page==='week'?'home':page==='list'?'week':origin)}
 if(a==='new'||a.startsWith('edit')){origin=page;index=a==='new'?-1:+a.slice(4);draft=index<0?blank():structuredClone(items[index]);scroll=0;return navigate(index<0?'form':'edit')}
 if(a==='list')return navigate('list');
 if(a==='pick'){formScroll=scroll;scroll=0;added=[...draft.tasks];checked=[];filter=0;return navigate('pick')}
 if(a==='done'){scroll=formScroll;draft.tasks=added.concat(checked);if(hasParking(draft))draft.patrol=false;return navigate(index<0?'form':'edit')}
 if(a==='save'){if(index<0)items.push(draft);else items[index]=draft;scroll=Math.max(0,+draft.time.slice(0,2)*64-150);return navigate(origin)}
 if(['date','time','length','days'].includes(a))return popup(a);
 if(a.startsWith('day')){const i=+a.slice(3);values=values.includes(i)?values.filter(v=>v!==i):[...values,i];return paintDays()}
 if(a==='ok'){
 if(modal==='days'){if(!values.length)return notice('请至少选择一天');draft.days=values.sort()}
 if(modal==='time')draft.time=values.map(pad).join(':');
 if(modal==='length'){const n=values[0]*60+values[1];if(n<10)return notice('最小持续时间为10分钟');draft.duration=n}
 if(modal==='date')date=new Date(values[0],values[1]-1,1);
 }
 if(a==='duration'){if(!draft.duration)return popup('length');draft.duration=0}
 if(a==='delay')draft.delay=draft.delay?0:30;
 else if(a.startsWith('delay'))draft.delay=+a.slice(5);
 if(a==='patrol'&&hasParking(draft)){q('.toast')?.remove();return notice('室内停车场地图暂不支持巡检清洁')}
 if(a==='patrol'||a==='cover')draft.patrol=a==='patrol';
 if(a==='prev'||a==='next')date=shift(date,a==='prev'?-7:7);
 if(a==='today')date=today();
 if(a.startsWith('remove'))draft.tasks.splice(+a.slice(6),1);
 if(a.startsWith('select')){
 const id=+a.slice(6);
 if(checked.includes(id))checked=checked.filter(v=>v!==id);
 else if(added.length+checked.length<5)checked.push(id);
 }
 if(a==='more'){added.push(...checked);checked=[]}
 if(a.startsWith('filter'))filter=+a.slice(6);
 if(a.startsWith('on')){const x=items[+a.slice(2)];x.on=!x.on}
 draw();
 }
 function open(app,key,route){
 go=route;page=key;
 if(!pending){formScroll=0;index=-1;origin='week';scroll=0;draft=blank();added=[];checked=[];
 if(['edit','list'].includes(key)&&!items.length)items.push(example());
 if(key==='edit'){index=0;draft=structuredClone(items[0]);origin='list'}
 }
 pending=false;
 root=document.createElement('section');root.id='p1timer';app.append(root);
 root.onclick=e=>{const b=e.target.closest('[data-do]');if(!b)return;scroll=q('.scroll')?.scrollTop??q('.chart')?.scrollTop??scroll;act(b.dataset.do)};
 let hold;
 root.onpointerdown=e=>{const card=e.target.closest('.list .panel');if(!card||e.target.closest('button'))return;
 hold=setTimeout(()=>{index=+card.dataset.do.slice(4);root.insertAdjacentHTML('beforeend','<div class="overlay" data-do="close">'+button('delete','删除','','style="background:white;color:#e44343;width:360px;height:90px"')+'</div>')},550)};
 root.onpointerup=root.onpointercancel=root.onpointerleave=()=>clearTimeout(hold);
 root.oncontextmenu=e=>e.preventDefault();
 draw();
 }
 return {pages,open}
})();
