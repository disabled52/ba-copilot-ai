const samplePair=['Запись в SUBARU555','Клиент: Позвонить в сервис\nАдминистратор: ! Сверить календарь вручную\nКлиент: Время подходит? | Выбрать другое время\nАдминистратор: ! Внести запись в журнал\nКлиент: Получить подтверждение','Клиент: Выбрать услугу\nСистема: ! Показать свободные слоты\nКлиент: Выбрать время\nСистема: Слот ещё свободен? | Предложить другой слот\nСистема: ! Создать бронь\nКлиент: Получить уведомление','40','20','150','8','3','600','2500']
const labels=['Цикл до, мин','Цикл после, мин','Заявок / мес.','Труд до, мин','Труд после, мин','Стоимость часа, ₽','Расходы / мес., ₽']
function pairForm(v=[],demo=false,source=""){
 view(back+'<div class="row tool">'+badge(3)+'<h2>AS-IS → TO-BE</h2><button class="demo" id="example">Пример SUBARU555</button></div><form class="panel" id="pair">'+(demo?'<p>Учебная модель · все числа условные</p>':'')+'<label>Процесс<input required maxlength="90" placeholder="Например, запись в сервис" value="'+esc(v[0]||'')+'"></label><p>Каждый шаг с новой строки. Пишите «Роль: действие». Знак ! перед действием выделяет проблему или улучшение. Вопрос в конце создаёт развилку. «Да» продолжает процесс, «Нет» завершает попытку или запускает повторную проверку, например «Клиент: Время подходит? | Выбрать другое время».</p><div class="duo">'+['AS-IS · Сейчас','TO-BE · После изменений'].map((l,i)=>'<label>'+l+'<textarea required rows="7" maxlength="700" placeholder="'+esc(samplePair[i+1])+'">'+esc(v[i+1]||'')+'</textarea></label>').join('')+'</div><details '+(v[3]?'open':'')+'><summary>Оценить эффект за месяц</summary><div class="duo">'+labels.map((l,i)=>'<label>'+l+'<input type="number" step="any" min="0" max="10000000" value="'+esc(v[i+3]||'')+'"></label>').join('')+'</div></details><p role="alert" id="err"></p><button class="btn">Построить обе схемы '+ic(8)+'</button></form>')
 const sample='Клиент звонит в SUBARU555. Администратор вручную проверяет календарь, при отсутствии места предлагает другую дату, согласует время и подтверждает запись. Предложи запись через сайт с календарём.'
 $('#pair').insertAdjacentHTML('beforebegin','<section class="panel" id="aiBox"><h3>✦ Схемы с Gemini</h3>'+(tg?.initData?'<p>Опишите процесс своими словами. Gemini подготовит две редактируемые схемы.</p><textarea id="aiText" maxlength="2400" placeholder="Кто участвует, как всё работает сейчас, что хотите улучшить?">'+esc(source||(demo?sample:''))+'</textarea><div class="row wrap"><button class="btn" id="sendAI">Сгенерировать с ИИ</button><button class="link" id="aiSample">Пример</button></div><p role="status" id="aistatus"></p><small>Для расчёта эффекта заполните числа ниже перед генерацией. Описание и название будут переданы в Google Gemini. Не указывайте персональные данные.</small>':'<p>Для ИИ отправьте /start в Telegram и нажмите кнопку под новым сообщением. Ниже можно построить схемы вручную.</p><a class="link" href="https://t.me/BusinessAnalystCopilotBot?start=map">Открыть бота →</a>')+'</section>')
 $('#example').onclick=()=>pairForm(samplePair,true)
 if($('#sendAI')){
 $('#aiSample').onclick=()=>{$('#aiText').value=sample}
 $('#sendAI').onclick=async e=>{
 const input=$('#aiText').value.trim(),status=$('#aistatus'),form=$('#pair')
 if(!input){status.textContent='Опишите процесс или выберите пример.';return}
 if(Array.from(form.querySelectorAll("input[type=number]")).some(x=>!x.reportValidity()))return
 const res=await requestAI(3,[$('#pair input').value.trim()||'Процесс',input],e.currentTarget,status)
 if(!res||!form.isConnected)return
 try{
 const obj=res.model,values=[obj.title,obj.asis.join('\n'),obj.tobe.join('\n'),...Array.from(form.querySelectorAll('input[type=number]'),x=>x.value)]
 values.slice(1,3).forEach(parseSteps)
 const entry={i:3,v:values,ai:true,analysis:obj.analysis,source:input,date:new Date().toLocaleDateString('ru')}
 hist=[entry,...hist].slice(0,30);save();pairResult(entry)
 }catch{status.textContent='Не удалось построить схему. Сократите описание и повторите.'}
 }
 }
 $('#pair').onsubmit=e=>{e.preventDefault();try{let v=Array.from($('#pair').querySelectorAll('input,textarea'),x=>x.value.trim());if(!v[0])throw Error('Введите название');v.slice(1,3).forEach(parseSteps);let a={i:3,v,date:new Date().toLocaleDateString('ru')};hist=[a,...hist].slice(0,30);save();pairResult(a)}catch(err){$('#err').textContent=err.message}}
}
function parseSteps(s){
 const steps=s.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{
 const k=l.indexOf(':'),role=k>0?l.slice(0,k).trim():'Участник',raw=l.slice(k+1).trim(),[name,no]=raw.replace(/^!\s*/,'').split(/(?<=\?)\s*\|\s*/).map(x=>x.trim())
 if(no?.length>60||!name||name.length>60||role.length>24)throw Error('Максимум 24 знака для роли и 60 для действия. Заполните все шаги.')
 return {role,name,no,mark:raw.startsWith('!'),type:name.endsWith('?')?'exclusiveGateway':'task'}
 })
 if(steps.length<2||steps.length>12)throw Error('Укажите от 2 до 12 шагов в каждой схеме.')
 return steps
}
function diagram(title,s,mode){
 const steps=parseSteps(s),roles=[...new Set(steps.map(a=>a.role))],w=244*steps.length+360,h=312*roles.length+60
 const nodes=[],edges=[],xml=esc
 function add(type,name,role,x,y,mark=false){
 let size=type==='task'?[190,104]:type==='exclusiveGateway'?[44,44]:[34,34]
 let n={id:'Node_'+nodes.length,type,name,role,x,y,mark,w:size[0],h:size[1]};nodes.push(n);return n}
 const line=r=>172+312*roles.indexOf(r)
 let last=add('startEvent','Старт',steps[0].role,155,line(steps[0].role))
 function flow(a,b,alt=false){
 let x=a.x+a.w/2,z=b.x-b.w/2,m=(a.x+b.x)/2
 const pts=alt?[[a.x,a.y+22],[b.x,b.y-b.h/2]]:[[x,a.y],...(a.y===b.y?[]:[[m,a.y],[m,b.y]]),[z,b.y]]
 edges.push({id:'Flow_'+edges.length,a,b,pts,label:a.type==='exclusiveGateway'?(alt?'Нет':'Да'):''})
 }
 steps.forEach((v,i)=>{const n=add(v.type,v.name,v.role,325+i*244,line(v.role),v.mark);flow(last,n);last=n
 if(v.type==='exclusiveGateway'){
 if(!v.no)flow(n,add('endEvent','Отказ',v.role,n.x,n.y+110),true)
 else{
 const retry=add('task',v.no,v.role,n.x,n.y+128)
 flow(n,retry,true)
 edges.push({id:'Flow_'+edges.length,a:retry,b:n,pts:[[n.x+95,retry.y],[n.x+108,retry.y],[n.x+108,n.y+55],[n.x+11,n.y+55],[n.x+11,n.y+11]],label:''})
 }
 }})
 flow(last,add('endEvent','Готово',last.role,w-66,last.y))
 function words(str,x,y,limit=17){
 let a=Array.from(str.matchAll(new RegExp('.{1,'+limit+'}(?:\\s|$)|.{1,'+limit+'}','gu')),m=>m[0].trim())
 return a.map((v,i)=>'<text x="'+x+'" y="'+(y+(i-(a.length-1)/2)*18+5)+'" text-anchor="middle" fill="#192c40" font-size="16">'+xml(v)+'</text>').join('')}
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#516679"/></marker></defs><text x="20" y="34" fill="#143044" font-size="19" font-weight="bold">'+mode+' · '+xml(title)+'</text>'
 let lanes='',di='',body='',mer='flowchart TD\n'
 function shape(id,x,y,width,height,extra=''){di+='<bpmndi:BPMNShape id="DI_'+id+'" bpmnElement="'+id+'" '+extra+'><dc:Bounds x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'"/></bpmndi:BPMNShape>'}
 roles.forEach((r,i)=>{
 let y=60+312*i
 svg+='<rect x="1" y="'+y+'" width="'+(w-2)+'" height="311" fill="'+(i%2?'#f2f6fa':'#fbfcfe')+'" stroke="#cdd8e1"/><rect x="1" y="'+y+'" width="111" height="311" fill="#e1eaf2"/>'+'<g transform="translate(56 '+(y+156)+') rotate(-90)">'+words(r,0,0,24)+'</g>'
 lanes+='<bpmn:lane id="Lane_'+i+'" name="'+xml(r)+'">'+nodes.filter(n=>n.role===r).map(n=>'<bpmn:flowNodeRef>'+n.id+'</bpmn:flowNodeRef>').join('')+'</bpmn:lane>';shape('Lane_'+i,0,y,w,312,'isHorizontal="true"')
 mer+=' subgraph L'+i+'["'+r.replace(/[^\p{L}\p{N} _-]/gu,' ')+'"]\n'
 for(let n of nodes.filter(n=>n.role===r)){let name=n.name.replace(/[^\p{L}\p{N} ?_-]/gu,' ');mer+=' '+n.id+(n.type==='task'?'["'+name+'"]':n.type==='exclusiveGateway'?'{"'+name+'"}':'(("'+name+'"))')+'\n'}
 mer+=' end\n'
 })
 for(let e of edges){
 let [x,y]=e.pts[0]
 svg+='<polyline points="'+e.pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#516679" stroke-width="2" marker-end="url(#arrow)"/>'+(e.label?words(e.label,x+(e.label==='Да'?20:-24),y+(e.label==='Да'?-13:20)):'')
 mer+=' '+e.a.id+' -->'+(e.label?'|'+e.label+'|':'')+' '+e.b.id+'\n'
 }
 nodes.forEach(n=>{
 const {x,y,id,type,name}=n;let color=n.mark?(mode==='AS-IS'?['#ffe3df','#ca443d']:['#c8fae8','#118965']):['#fff','#44637b']
 svg+=type==='task'?'<rect x="'+(x-95)+'" y="'+(y-52)+'" width="190" height="104" rx="11" fill="'+color[0]+'" stroke="'+color[1]+'" stroke-width="2"/>'+words(name,x,y):type==='exclusiveGateway'?'<path d="M'+x+' '+(y-22)+'l22 22-22 22-22-22Z" stroke="#946c1a" fill="#ffefbf" stroke-width="2"/>'+words('×',x,y)+words(name,x,y-67):'<circle cx="'+x+'" cy="'+y+'" r="16" stroke="#385769" stroke-width="'+(type==='endEvent'?4:2)+'" fill="white"/>'+words(name,x,y+31)
 shape(id,x-n.w/2,y-n.h/2,n.w,n.h)
 body+='<bpmn:'+type+' id="'+id+'" name="'+xml(name)+'">'+edges.filter(e=>e.b===n).map(e=>'<bpmn:incoming>'+e.id+'</bpmn:incoming>').join('')+edges.filter(e=>e.a===n).map(e=>'<bpmn:outgoing>'+e.id+'</bpmn:outgoing>').join('')+'</bpmn:'+type+'>'
 })
 edges.forEach(e=>{body+='<bpmn:sequenceFlow id="'+e.id+'" sourceRef="'+e.a.id+'" targetRef="'+e.b.id+'" name="'+e.label+'"/>';di+='<bpmndi:BPMNEdge id="DI_'+e.id+'" bpmnElement="'+e.id+'">'+e.pts.map(([x,y])=>'<di:waypoint x="'+x+'" y="'+y+'"/>').join('')+'</bpmndi:BPMNEdge>'})
 let bpmn='<?xml version="1.0" encoding="UTF-8"?><bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" id="Definitions" targetNamespace="urn:ba-copilot"><bpmn:process id="Process" isExecutable="false" name="'+mode+' '+xml(title)+'"><bpmn:laneSet id="Roles">'+lanes+'</bpmn:laneSet>'+body+'</bpmn:process><bpmndi:BPMNDiagram id="Diagram"><bpmndi:BPMNPlane id="Plane" bpmnElement="Process">'+di+'</bpmndi:BPMNPlane></bpmndi:BPMNDiagram></bpmn:definitions>'
 return {svg:svg.replaceAll('arrow','arrow'+mode)+'</svg>',bpmn,mer,w,h}
}
function effect(v,raw=false){
 const [a,b,n,c,d,r,cost]=v.slice(3).map(Number),fmt=x=>x.toLocaleString('ru-RU',{maximumFractionDigits:2})
 let lines=[]
 if(v[3]&&v[4])lines.push('Цикл '+a+' → '+b+' мин'+(a?' ('+fmt((b-a)*100/a)+'%)':''))
 if(v[5]&&v[6]&&v[7]){let hrs=(c-d)*n/60;lines.push('Высвобождение труда '+fmt(hrs)+' ч/мес.');if(v[8]&&v[9])lines.push('Оценка эффекта '+fmt(hrs*r-cost)+' ₽/мес.')}
 if(raw)return lines
 return lines.length?'<div class="panel"><div class="tag">Сценарная оценка</div><h3>'+lines.join('<br>')+'</h3><small>Разница трудозатрат × объём × ставка минус расходы. Денежная оценка времени не гарантирует снижение выплат.</small></div>':''
}
function insights(a){
 const {v,analysis}=a
 const marked=i=>parseSteps(v[i]).filter(s=>s.mark).map(s=>s.name).join(', ')
 const ai=Array.isArray(analysis)&&analysis.length===3&&analysis.every(t=>typeof t==='string'&&t.trim())
 const example=v[1]===samplePair[1]&&v[2]===samplePair[2]
 const texts=ai?analysis:example?['Администратор сверяет календарь вручную и переносит согласованное время в журнал. Если время не подходит, клиенту приходится согласовать другой вариант.', 'Клиент выбирает время на сайте. Система повторно проверяет слот и создаёт бронь до отправки уведомления. Администратор сможет сосредоточиться на нестандартных заявках.', 'Попробуйте забронировать один слот с двух устройств. Подтверждение должен получить один клиент. На пилоте сравните время обработки, долю повторных обращений и число двойных записей.']:[marked(1)?'Проверить узкие места: '+marked(1)+'.':'Измерьте длительность каждого шага и ожидания.',marked(2)?'Предложенные изменения: '+marked(2)+'.':'Сопоставьте действия участников до и после изменений.',v[0].includes('SUBARU555')?'Проверьте одновременную запись двух клиентов на один слот. Сравните время обработки и долю повторных обращений в пилотной и контрольной группах.':'Сравните длительность цикла, занятость исполнителей и долю ошибок на сопоставимых группах заявок.']
 return {ai,example,items:(ai?['Что меняется','Ожидаемый эффект','Риски и проверка']:['Текущий процесс','Целевой процесс','План проверки']).map((k,i)=>[k,texts[i]])}
}
function pairResult(a){
 current=a
 const v=a.v,info=insights(a),docs=[diagram(v[0],v[1],'AS-IS'),diagram(v[0],v[2],'TO-BE')]
 view(back+(a.ai?'<p class="tag">✦ Gemini · Черновик для проверки</p>':'')+'<h2>'+esc(v[0])+'</h2><section class="panel" id="board"><div class="row"><button id="as">AS-IS</button><button id="to">TO-BE</button><button id="compare">Сравнить</button></div><div class="row"><button id="minus" aria-label="Уменьшить">−</button><span id="readout"></span><button id="plus" aria-label="Увеличить">+</button><button id="fit">Сбросить</button><button class="push" id="expand">На весь экран</button></div><div id="viewport" tabindex="0"></div><p id="legend"></p><div class="row wrap" id="exports">'+['BPMN','SVG','PNG','Mermaid'].map(x=>'<button>'+x+'</button>').join('')+'<button class="push link" data-action="edit">Изменить</button></div><details><summary>Код Mermaid</summary><pre></pre><button class="link" data-action="copy">Скопировать</button></details></section><section id="memo" class="panel"><div class="tag">'+(info.ai?'✦ Выводы Gemini · проверьте перед использованием':'Разбор схемы · без ИИ')+'</div>'+info.items.map(([k,t])=>'<p><strong>'+k+'</strong>'+esc(t)+'</p>').join('')+'<div class="row wrap"><button class="btn" id="pdf">Скачать PDF</button>'+(tg?.initData?'<button class="link" id="sendPdf">Отправить PDF мне в Telegram</button>':'')+'</div><small role="status" id="pdfStatus">В отчёт войдут обе схемы, выводы и заполненные показатели.</small></section>'+effect(v))
 let mode,g,zoom=1,active=0,display=0,fitZoom=1
 const vp=$('#viewport'),board=$('#board')
 function scale(z){
 const ratio=Math.max(.02,Math.min(5,z))/zoom
 const x=(vp.scrollLeft+vp.clientWidth/2)*ratio-vp.clientWidth/2,y=(vp.scrollTop+vp.clientHeight/2)*ratio-vp.clientHeight/2
 zoom*=ratio
 for(const el of vp.children)el.style.width=el.viewBox?.baseVal.width*zoom+'px'
 vp.scrollLeft=x;vp.scrollTop=y;$('#readout').textContent=Math.round(zoom*100)+'%'
 }
 function fit(){
 const list=display===2?docs:[g]
 fitZoom=Math.min((vp.clientWidth||760)/Math.max(...list.map(x=>x.w)),((parseFloat(getComputedStyle(vp).maxHeight)||window.innerHeight*.6)-6)/list.reduce((s,x)=>s+x.h,0))
 scale(fitZoom);vp.scrollLeft=vp.scrollTop=0
 }
 function show(i){
 display=i;if(i!==2)active=i
 mode=active?'TO-BE':'AS-IS';g=docs[active];vp.innerHTML=i===2?docs.map(x=>x.svg).join(''):g.svg
 $('#legend').textContent=(i===2?'Сверху AS-IS, снизу TO-BE. Экспорт отдельных файлов: '+mode:i?'Зелёный · улучшения':'Красный · проблемные шаги')+' · Двойной щелчок для масштаба, перетащите для просмотра.'
 ;['#as','#to','#compare'].forEach((id,j)=>$(id).className=i===j?'btn':'')
 $('pre').textContent=g.mer;current={...a,out:g.mer};fit()
 }
 $('#as').onclick=()=>show(0);$('#to').onclick=()=>show(1);$('#compare').onclick=()=>show(2)
 $('#plus').onclick=()=>scale(zoom*1.35);$('#minus').onclick=()=>scale(zoom/1.35);$('#fit').onclick=fit
 $('#expand').onclick=()=>{$('#expand').textContent=board.classList.toggle('full')?'Свернуть':'На весь экран';board.focus();fit()}
 board.tabIndex=-1;board.onkeydown=e=>{if(e.key==='Escape'&&board.classList.contains('full'))$('#expand').click()}
 if(window.ResizeObserver){let width=board.clientWidth;const obs=new ResizeObserver(()=>{if(!vp.isConnected)obs.disconnect();else if(width!==board.clientWidth){width=board.clientWidth;fit()}});obs.observe(board.parentNode,{box:'border-box'});const cleanup=new MutationObserver(()=>{if(!board.isConnected){obs.disconnect();cleanup.disconnect()}});cleanup.observe(board.parentNode,{childList:true})}
 let drag,initial
 vp.onpointerdown=e=>{if(e.pointerType==='mouse'){vp.setPointerCapture(e.pointerId);drag=[e.clientX+vp.scrollLeft,e.clientY+vp.scrollTop]}}
 vp.onpointermove=e=>{if(drag){vp.scrollLeft=drag[0]-e.clientX;vp.scrollTop=drag[1]-e.clientY}}
 vp.onlostpointercapture=vp.onpointerup=()=>drag=null
 vp.ondblclick=()=>zoom>fitZoom+.01?fit():scale(Math.max(1,fitZoom*2))
 vp.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.008))}}
 const dist=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)
 vp.ontouchstart=e=>{if(e.touches.length===2)initial=zoom/dist(e)}
 vp.addEventListener('touchmove',e=>{if(e.touches.length===2&&initial){e.preventDefault();scale(initial*dist(e))}},{passive:false})
 let file
 for(const btn of board.parentNode.querySelectorAll('#pdf,#sendPdf'))btn.onclick=async()=>{
 const status=$('#pdfStatus')
 btn.disabled=true;status.textContent='Подготовка отчёта…'
 try{
 file??=await makeReport(a,docs,info)
 if(btn.id==='sendPdf'){
 const res=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/pdf','X-Telegram-Init-Data':tg.initData},body:file})
 const result=await res.json()
 status.textContent=result.ok?'Файл отправлен в чат с ботом.':result.error
 }else{
 const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download='BA-Copilot.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 status.textContent='Если загрузка не началась, откройте приложение через /start и отправьте PDF себе в Telegram.'
 }
 }catch(err){console.error(err);status.textContent='Не удалось подготовить или отправить PDF. Проверьте соединение и повторите.'}finally{btn.disabled=false}
 }
 $('#exports').onclick=async e=>{
 const kind=e.target.textContent
 if(!['BPMN','SVG','Mermaid','PNG'].includes(kind))return
 const doc=g,filename=mode
 function download(blob,ext){const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=filename+'.'+ext;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
 if(kind==='BPMN')return download(new Blob([doc.bpmn],{type:'application/xml'}),'bpmn')
 if(kind==='Mermaid')return download(new Blob([doc.mer],{type:'text/plain'}),'mmd')
 const blob=new Blob([doc.svg],{type:'image/svg+xml'})
 if(kind==='SVG')return download(blob,'svg')
 const img=new Image();img.src=URL.createObjectURL(blob)
 try{await img.decode();let c=document.createElement('canvas'),s=Math.min(2,Math.sqrt(15000000/doc.w/doc.h));c.width=doc.w*s;c.height=doc.h*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?download(b,'png'):alert('Выберите SVG'))}catch{alert('PNG недоступен. Выберите SVG.')}finally{URL.revokeObjectURL(img.src)}
 }
 show(0)
}
