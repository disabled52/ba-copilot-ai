async function makeReport(a,docs,info){
 const script=(src,key)=>window[key]||new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=()=>resolve(window[key]);s.onerror=reject;document.head.append(s)})
 const [lib,kit,...fonts]=await Promise.all([script('pdf-lib.min.js','PDFLib'),script('fontkit.umd.min.js','fontkit'),...['Regular','Bold'].map(x=>fetch('LiberationSans-'+x+'.ttf').then(r=>r.arrayBuffer()))])
 const pdf=await lib.PDFDocument.create(),v=a.v
 pdf.registerFontkit(kit);pdf.setTitle(v[0]);pdf.setAuthor('BA-Copilot AI')
 const [reg,bold]=await Promise.all(fonts.map(f=>pdf.embedFont(f,{subset:true})))
 const color=h=>lib.rgb(...h.match(/../g).map(s=>parseInt(s,16)/255)),ink='152D42',teal='00765E',grey='47647A'
 let page,y
 function rect(x,t,w,h,c){page.drawRectangle({x,y:595-t-h,width:w,height:h,color:color(c)})}
 function text(s,x,t,size=12,font=reg,c=ink){page.drawText(s,{x,y:595-t-size,font,size,color:color(c)})}
 function start(section){
 page=pdf.addPage([842,595]);rect(0,0,842,5,teal);text('BA-COPILOT    /    AI',38,22,12,bold,teal);text(section,228,22,11,bold,grey)
 rect(38,552,766,1,'CBDDE3');text('Сценарная оценка    /    Требует проверки на данных пилота',38,564,10,reg,grey)
 text(a.date||'',647,564,10,reg,grey);text(String(pdf.getPageCount()).padStart(2,'0'),785,563,11,bold,teal);y=56
 }
 function need(n){if(y+n>540)start('ПРОДОЛЖЕНИЕ')}
 function paragraph(s,size=13,font=reg,c=ink,width=760){
 let line=''
 const print=()=>{need(size+6);text(line,38,y,size,font,c);y+=size+5;line=''}
 for(let word of s.replaceAll('₽','руб.').replaceAll('→','до').split(/\s+/)){
 if(font.widthOfTextAtSize(line+' '+word,size)>width&&line)print()
 for(const ch of word){if(font.widthOfTextAtSize(line+ch,size)>width)print();line+=ch}
 line+=' '
 }
 if(line)print()
 }
 start('АНАЛИЗ ПРОЦЕССА     /     '+(info.ai?'GEMINI · ЧЕРНОВИК':info.example?'УЧЕБНЫЙ ПРИМЕР':'ПО ШАГАМ СХЕМЫ'))
 paragraph(v[0],26,bold);y+=14
 const metrics=effect(v,true)
 if(metrics.length){
 for(const [i,item] of metrics.entries()){
 const x=38+259*i,parts=item.split(/ (?=[0-9-])/),label=parts.shift(),value=(i===0&&item.startsWith('Цикл')?'с ':'')+parts.join(' ').replace('₽','руб.').replace('→','до')
 rect(x,y,248,77,'E7F6F1');text(label,x+14,y+12,11,bold,teal);text(value,x+14,y+32,Math.min(18,218/bold.widthOfTextAtSize(value,1)),bold)
 }
 y+=95
 }else{paragraph('Для расчёта эффекта заполните показатели в редакторе схем.',12,reg,grey);y+=14}
 for(const [key,value] of info.items){need(50);paragraph(key,14,bold,teal);paragraph(value);y+=12}
 const inputs=labels.map((l,i)=>v[i+3]?l+': '+v[i+3]:'').filter(Boolean)
 if(inputs.length){
 need(70);paragraph('Исходные данные и расчёт',13,bold,teal);paragraph(inputs.slice(0,3).join('   /   '),11,reg,grey);if(inputs.length>3)paragraph(inputs.slice(3).join('   /   '),11,reg,grey);y+=5
 paragraph('Часы за месяц = (труд до – труд после) × заявки / 60. Эффект = часы × ставка – расходы. Сокращение цикла включает ожидание и не равно экономии труда. Оценка времени не гарантирует снижения выплат.',11,reg,grey)
 }
 for(const [i,d] of docs.entries()){
 const section=i?'TO-BE    /    ЦЕЛЕВОЙ ПРОЦЕСС':'AS-IS    /    ТЕКУЩИЙ ПРОЦЕСС'
 start(section)
 paragraph(i?'После изменений':'Как устроено сейчас',22,bold)
 const img=new Image(),url=URL.createObjectURL(new Blob([d.svg],{type:'image/svg+xml'}))
 try{
 img.src=url;await img.decode()
 const canvas=document.createElement('canvas'),s=Math.min(2,3900/d.w,3900/d.h,Math.sqrt(10000000/d.w/d.h))
 canvas.width=d.w*s;canvas.height=d.h*s;canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 const png=await pdf.embedPng(canvas.toDataURL()),scale=Math.min(766/d.w,325/d.h)
 page.drawImage(png,{x:(842-d.w*scale)/2,y:595-y-d.h*scale,width:d.w*scale,height:d.h*scale});y+=d.h*scale+12
 }finally{URL.revokeObjectURL(url)}
 const steps=parseSteps(v[i+1])
 paragraph(i?'Зелёный цвет обозначает улучшения':'Красный цвет обозначает проблемные шаги',11,bold,i?teal:'AC4338')
 if(steps.length>7||steps.some(t=>t.name.length+(t.no||'').length+t.role.length>47)){
 start(section);paragraph('Шаги и условия',19,bold)
 steps.forEach((t,j)=>paragraph((j+1)+'. '+t.role+' — '+t.name+(t.no?'  (Нет: '+t.no+' и повторить проверку)':''),12))
 }else{
 steps.forEach((t,j)=>text((j+1)+'. '+t.role+' — '+t.name,38+386*(j%2),y+18*Math.floor(j/2),11,reg,ink))
 }
 }
 return new Blob([await pdf.save()],{type:'application/pdf'})
}
