// Последняя версия всегда первая. Добавляйте сюда заметки при каждом релизе.
const releaseNotes=[
 {version:'5.1',date:'24 декабря 2026',title:'История обновлений',summary:'Следите за развитием BA-Copilot AI прямо в приложении.',changes:[
  'Добавлен раздел «Что нового» с историей релизов.',
  'Текущая версия теперь отображается в шапке приложения.',
  'Непрочитанные обновления отмечаются на главной. После просмотра отметка исчезает.'
 ]},
 {version:'5.0',date:'24 декабря 2026',title:'Схемы и аналитические отчёты',changes:[
  'PDF-отчёт с AS-IS, TO-BE, выводами и расчётом экономического эффекта. Отчёт можно скачать или отправить в свой чат с ботом.',
  'Выводы Gemini об изменениях, ожидаемом эффекте и рисках пилота.',
  'Одновременное сравнение моделей, полноэкранный режим, масштаб и перемещение схем.',
  'Улучшены подписи ролей и добавлены ветки повторной проверки условий.'
 ]},
 {version:'4.0',date:'24 декабря 2026',title:'Gemini внутри мини-приложения',changes:[
  'Генерация аудита, требований, SQL и схем непосредственно в приложении.',
  'Ответы ИИ сохраняются в локальной истории и доступны для повторного просмотра.',
  'Схемы AS-IS и TO-BE строятся по текстовому описанию процесса без ручного переноса ответа из чата.'
 ]},
 {version:'3.0',date:'24 декабря 2026',title:'Моделирование процессов',changes:[
  'Добавлены модели AS-IS и TO-BE с дорожками участников, условиями и цветовым выделением изменений.',
  'Экспорт в BPMN 2.0, SVG, PNG и Mermaid.',
  'Расчёт длительности цикла, экономии рабочего времени и прогнозного денежного эффекта.'
 ]}
]
const appVersion=releaseNotes[0].version
let seenRelease=''
try{seenRelease=localStorage.ba_seen_release||''}catch{}
function releaseUnread(){return seenRelease!==appVersion}
function releaseLink(compact=false){
 const dot=releaseUnread()?'<span class="release-dot" aria-label="Есть новые изменения"></span>':''
 if(compact)return '<button type="button" class="version-chip" data-action="changelog" aria-label="Что нового, версия '+appVersion+'">v'+appVersion+dot+'</button>'
 return '<button type="button" class="release-banner" data-action="changelog"><span class="release-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></svg></span><span class="release-copy"><strong>Что нового <span class="release-version">v'+appVersion+'</span>'+dot+'</strong><small>'+releaseNotes[0].title+'</small></span><span class="push">'+ic(8)+'</span></button>'
}
function changelog(){
 seenRelease=appVersion
 try{localStorage.ba_seen_release=appVersion}catch{}
 renderHeader()
 view(back+'<div class="release-heading"><div class="tag">CHANGELOG</div><h2>Что нового</h2><p>История развития BA-Copilot AI</p></div><div class="release-timeline">'+releaseNotes.map((r,i)=>'<article class="release-entry"><div class="release-marker'+(i===0?' latest':'')+'"></div><div class="panel"><div class="release-meta"><span class="release-version">v'+r.version+'</span>'+(i===0?'<span class="release-current">Текущая версия</span>':'')+'<time>'+r.date+'</time></div><h3>'+r.title+'</h3>'+(r.summary?'<p>'+r.summary+'</p>':'')+'<ul>'+r.changes.map(c=>'<li>'+c+'</li>').join('')+'</ul></div></article>').join('')+'</div>',-1)
}
