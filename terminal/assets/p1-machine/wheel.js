// Shared by the scheduled cleaning and do-not-disturb pickers.
function bindMachineWheel(el,start,len,value,format,suffix,onChange){
 const step=el.firstElementChild.offsetHeight;
 function update(){const k=Math.max(0,Math.min(len-1,Math.round(el.scrollTop/step)));onChange(start+k);
 const prev=el.querySelector('.at');if(prev){prev.className='';prev.textContent=format(+prev.dataset.value)}
 const row=el.children[k];row.className='at';row.textContent=format(start+k)+suffix}
 el.scrollTop=(value-start)*step;update();el.onscroll=update;
 el.onpointerdown=e=>{let y=e.clientY,top=el.scrollTop,row=e.target.closest('[data-value]');el.setPointerCapture(e.pointerId);el.style.scrollSnapType='none';
 el.onpointermove=m=>el.scrollTop=top+(y-m.clientY)*el.offsetHeight/el.getBoundingClientRect().height;
 el.onpointerup=el.onpointercancel=m=>{el.onpointermove=null;el.scrollTop=Math.abs(m.clientY-y)<5&&row?(+row.dataset.value-start)*step:Math.round(el.scrollTop/step)*step;el.style.scrollSnapType='';update()}}
}
