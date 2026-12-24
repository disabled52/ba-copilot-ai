const $=q=>document.querySelector(q),tg=window.Telegram?.WebApp,main=$('main')
tg?.ready();tg?.expand()
const paths=['M3 10 12 3l9 7v11h-6v-7H9v7H3Z','M3 12a9 9 0 1 0 3-6L3 9m0-6v6h6m3-2v5l3 2','M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1Zm9 1v16','M4 20V4m0 16h17M8 15l4-5 3 2 6-8m-5 0h5v5','M6 3h10l4 4v14H4V3Zm9 0v5h5M8 12h8m-8 4h6','M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 1 0 18 0V6M3 12a9 3 0 1 0 18 0','M8 2h8v6H8ZM2 16h7v6H2Zm13 0h7v6h-7ZM12 8v4m-7 4v-4h14v4','M5 19 19 5M6 5h13v13','M4 12h16m-7-7 7 7-7 7','M20 12H4m7-7-7 7 7 7','M3 16 11 3h6L9 16Zm7 5 8-13 3 5-5 8Z','M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M12 11v6m0-10v.2']
const ic=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
const tools=['Аудит процесса','ТЗ и User Stories','SQL и KPI','Схема процесса'],colors=['#73edc2','#c3a3ff','#81bcff','#ffc083'],desc=['Узкие места и эффект изменений','Требования и критерии приёмки','Запросы для расчёта метрик','AS-IS и TO-BE · экспорт BPMN']
const fields=[['Название процесса','Описание текущего процесса','Минут до изменения','Минут после изменения','Заявок в месяц'],['Название функции','Роль пользователя','Действие','Ожидаемая польза','Условие приёмки'],['Таблица SQLite','Длительность в минутах (поле)','Флаг ошибки 0/1 (поле)','Лимит SLA в минутах'],['Название процесса','Шаги по одному на строку']]
const examples=[['Запись в SUBARU555','Администратор вручную сверяет календарь и повторно согласует время с клиентом.','40','20','150'],['Проверка багажа GateFit 3D','Путешественник','Проверить размеры коробки','Подобрать сумку до покупки','При поворотах на 90° коробка 45 × 10 × 10 см не проходит в сумку 40 × 30 × 20 см'],['requests','minutes','err','30'],['Запись в сервис','Выбор услуги\nВыбор времени\nПроверка доступности\nПодтверждение записи']]
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const badge=i=>'<span class="ico" style="--c:'+colors[i]+'">'+ic(3+i)+'</span>'
let hist=[],current=null
try{hist=JSON.parse(localStorage.ba_history||'[]')}catch{}
function save(){try{localStorage.ba_history=JSON.stringify(hist)}catch{}}
function renderHeader(){$('header').innerHTML='<button type="button" data-action="home"><span class="logo">'+ic(10)+'</span><span>BA-Copilot <b>AI</b></span></button>'+releaseLink(true)+'<button aria-label="О приложении" type="button" data-action="about">'+ic(11)+'</button>'}
renderHeader()
function view(html,n=0){main.innerHTML=html;$('nav').innerHTML=['Главная','История','База знаний'].map((l,i)=>'<button class="'+(n===i?'active':'')+'" type="button" data-action="'+['home','historyPage','knowledge'][i]+'">'+ic(i)+l+'</button>').join('');window.scrollTo(0,0)}
function art(){const c=$('canvas');if(!c)return;let w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,g=c.getContext('2d');for(let j=0;j<82;j++){g.beginPath();for(let x=0;x<=w;x+=2){let u=x/w,t=j/81,y=h*(.55+.33*Math.sin(u*11-6+t*2)+.18*Math.cos(u*17+t*4)+.48*(t-.5));g.lineTo(x,y)}let a=g.createLinearGradient(w*.32,0,w,0);a.addColorStop(0,'#52dabc00');a.addColorStop(.5,'#59f7bd88');a.addColorStop(1,'#93b7ff99');g.strokeStyle=a;g.lineWidth=1.3;g.stroke()}}
window.onresize=art
document.addEventListener('click', event => {
 const button=event.target.closest('button[data-action]')
 if(!button)return
 const [action,id]=button.dataset.action.split(':')
 const actions={
   home,about,historyPage,knowledge,changelog,
   open:()=>openTool(Number(id)),sample:()=>openTool(Number(id),true),
   history:()=>result(hist[Number(id)]),clear:clearAll,
   copy:()=>copyResult(button),edit:()=>current.i===3?pairForm(current.v,false,current.source):openTool(current.i,false,current.v)
 }
 actions[action]?.()
})
function home(){view('<section class="hero"><canvas></canvas><div class="tag">Бизнес-аналитика</div><h1>Аудит записи<br>в автосервис</h1><button class="btn" type="button" data-action="sample:0">Пример SUBARU555 '+ic(8)+'</button></section>'+releaseLink()+'<h2>Инструменты</h2><div class="grid">'+tools.map((x,i)=>'<button class="tile" type="button" data-action="open:'+i+'">'+badge(i)+'<span class="arr">'+ic(7)+'</span><h3>'+x+'</h3><p>'+desc[i]+'</p></button>').join('')+'</div><h2>Последние работы</h2>'+list(2));art()}
function list(n){return hist.slice(0,n).map((a,i)=>'<button class="item" type="button" data-action="history:'+i+'">'+badge(a.i)+'<span><strong>'+esc(a.v[0])+'</strong><small>'+tools[a.i]+' · '+a.date+'</small></span><i class="push">'+ic(8)+'</i></button>').join('')||'<p>Здесь появятся расчёты и черновики с этого устройства.</p>'}
function historyPage(){view('<h2>История</h2>'+list(30)+(hist.length?'<button class="link" type="button" data-action="clear">Очистить историю</button>':''),1)}
function clearAll(){if(confirm('Удалить все сохранённые результаты с этого устройства?')){hist=[];save();historyPage()}}
const back='<button class="muted" type="button" data-action="home">'+ic(9)+' На главную</button>'
function knowledge(){view('<h2>База знаний</h2>'+['GateFit 3D','SUBARU555','BA-Copilot AI','BA Vault','Pinterest AI Automation','AI Trading Lab','Мультиагентная система'].map(x=>'<a class="item row" target="_blank" rel="noopener" href="https://project-map.awarecliff64.chatgpt.site/'+x.replaceAll(' ','-')+'">'+ic(2)+x+'<span class="push">'+ic(7)+'</span></a>').join(''),2)}
function about(){view(back+'<h2>Как работает BA-Copilot</h2>'+releaseLink()+'<div class="panel"><h3>На устройстве</h3><p>Расчёты и шаблоны работают без ИИ. История хранит последние 30 результатов в этом браузере. Удалить их можно в разделе «История».</p><h3>Gemini в Telegram</h3><p>Отправьте /start и откройте приложение кнопкой под сообщением. При отправке в Gemini поля формы передаются через бота в Google. Не добавляйте личные данные, ключи или закрытые документы. Ответ появится в приложении.</p><button class="btn" type="button" data-action="home">К инструментам</button></div>',-1)}
function openTool(i,sample=false,values=[]){if(i===3)return pairForm(sample?samplePair:values,sample);view(back+'<div class="row tool">'+badge(i)+'<h2>'+tools[i]+'</h2><button class="demo" type="button" data-action="sample:'+i+'">Пример</button></div><form class="panel">'+(sample?'<p>Учебный пример · данные можно изменить</p>':'')+fields[i].map((x,j)=>'<label>'+x+(j===1&&i!==1&&i!==2?'<textarea rows="4" required maxlength="700">'+esc(values[j]??(sample?examples[i][j]:''))+'</textarea>':'<input required maxlength="160" '+((i===0&&j>=2)||(i===2&&j===3)?'type="number" min="'+(j===2&&i===0?1:0)+'" max="10000000"':'')+' placeholder="'+esc(examples[i][j])+'" value="'+esc(values[j]??(sample?examples[i][j]:''))+'">')+'</label>').join('')+'<p id="msg" role="alert"></p><div class="row wrap"><button class="btn">Получить результат '+ic(8)+'</button>'+(tg?.initData?'<button class="link" type="submit" value="ai">✦ Сгенерировать с ИИ</button>':'')+'</div><small>ИИ передаёт поля в Google Gemini. Не вводите личные данные. История хранится на устройстве.</small></form>')
$('form').onsubmit=async e=>{e.preventDefault();let v=[...main.querySelectorAll('input,textarea')].map(a=>a.value.trim());try{if(v.some(x=>!x))throw Error('Заполните все поля');let out=generate(i,v);if(e.submitter?.value==='ai'){let form=e.currentTarget,btn=e.submitter;let res=await requestAI(i,v,btn,$('#msg'));if(!res||!form.isConnected)return;out=res.text;}let a={i,v,out,ai:e.submitter?.value==='ai',date:new Date().toLocaleDateString('ru')};hist=[a,...hist].slice(0,30);save();result(a)}catch(err){$('#msg').textContent=err.message}}}
function generate(i,[a,b,c,d,e]){
if(i===0){let gap=c-d;return 'AS-IS · '+a+'\n'+b+'\n\nЧто проверить\n'+(/вручн|повтор/i.test(b)?'Замерьте повторные операции и долю ручного ввода. Попробуйте единый источник данных и автоматическую проверку.':'Разделите время работы и ожидания. Сравните задержку между этапами и число возвратов.')+'\n\nTO-BE · плановый сценарий\n'+c+' → '+d+' мин на заявку. '+(gap>=0?'Сокращение':'Рост')+' на '+Math.abs(gap/c*100).toFixed(1)+'%.\nПри '+e+' заявках в месяц разница составит '+(gap*e/60).toFixed(1)+' ч суммарного времени цикла. Это не обязательно экономия рабочего времени.\n\nПроверка\nСравните одинаковые периоды, число ошибок и медиану времени после пилота.'}
if(i===1)return 'Функция · '+a+'\n\nUser Story\nМоя роль — '+b+'. Хочу '+c+', чтобы '+d+'.\n\nКритерии приёмки\n1. '+e+'\n2. При отсутствии обязательных данных система указывает недостающие поля.\n3. После исправления ввод можно повторить без потери остальных данных.\n\nDefinition of Done\nПроверены основной и ошибочный сценарии, результаты зафиксированы, владелец функции принял работу.'
if(i===2){if(![a,b,c].every(x=>/^[a-z_]\w*$/i.test(x))||!/^\d+$/.test(d))throw Error('Для имён используйте латиницу, цифры и _. Лимит — целое число.');return 'SELECT COUNT(*) AS n,\n  ROUND(AVG("'+b+'"),2) AS lead_min,\n  ROUND(100.0*AVG("'+b+'" <= '+d+'),2) AS sla_pct,\n  ROUND(100.0*AVG("'+c+'"),2) AS error_pct\nFROM "'+a+'"\nWHERE "'+b+'" >= 0 AND "'+c+'" IN (0,1);'}
let steps=b.split('\n').map(x=>x.trim()).filter(Boolean);if(steps.length<2||steps.length>15)throw Error('Введите от 2 до 15 шагов, каждый на новой строке');return 'flowchart TD\n'+steps.map((x,j)=>(j?'  N'+(j-1)+' --> ':'  ')+'N'+j+'["'+x.replace(/[^\p{L}\p{N} .,()_-]/gu,' ')+'"]').join('\n')}
function result(a){if(a.i===3&&a.v.length===10)return pairResult(a);current=a;view(back+'<h2>'+esc(a.v[0])+'</h2><div class="panel"><div class="tag">'+(a.ai?'✦ Gemini':'Без ИИ')+' · '+tools[a.i]+'</div>'+(a.i===3?'<div class="steps">'+a.v[1].split('\n').filter(x=>x.trim()).map(x=>'<div>'+esc(x)+'</div>').join('↓')+'</div>':'')+(a.i===0?'<button id="auditmap" class="link">Сравнить AS-IS и TO-BE →</button>':'')+'<pre>'+esc(a.out)+'</pre><div class="row wrap"><button class="btn" type="button" data-action="copy">Скопировать</button><button class="link" type="button" data-action="edit">Изменить</button></div></div>');if(a.i===0)$('#auditmap').onclick=()=>pairForm([a.v[0],...(a.v[0]===examples[0][0]&&a.v[1]===examples[0][1]?samplePair.slice(1,3):['','']),...a.v.slice(2)],a.v[1]===examples[0][1],a.v[1])}
async function copyResult(el){try{await navigator.clipboard.writeText(current.out);el.textContent='Скопировано'}catch{let r=document.createRange();r.selectNodeContents($('pre'));getSelection().removeAllRanges();getSelection().addRange(r);el.textContent='Выделено · Ctrl/Cmd+C'}}
home()

async function requestAI(i,v,button,status){
 const label=button.textContent
 const group=button.closest('form,section'),controls=[...group.querySelectorAll('button,textarea,input')]
 controls.forEach(x=>x.disabled=true)
 button.textContent='✦ Генерация…';status.textContent='Gemini обрабатывает запрос…'
 try{
 const r=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json','X-Telegram-Init-Data':tg.initData},body:JSON.stringify({i,v})})
 const data=await r.json()
 if(!r.ok||data.error){status.textContent=data.error||'Повторите позже.';return}
 status.textContent='';return data
 }catch{status.textContent='Нет ответа сервера. Проверьте соединение и повторите.'}
 finally{controls.forEach(x=>x.disabled=false);button.textContent=label}
}
