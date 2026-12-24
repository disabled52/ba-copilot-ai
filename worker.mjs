import cfg from './prompts.json' with {type:'json'}
const encode=s=>new TextEncoder().encode(s)
const hkey=(bytes,usage)=>crypto.subtle.importKey('raw',bytes,{name:'HMAC',hash:'SHA-256'},false,[usage])
async function identify(raw,token){
 if(!raw||raw.length>8192||!token)return null
 const p=new URLSearchParams(raw),hash=p.get('hash')
 if(!/^[a-f0-9]{64}$/.test(hash)||new Set(p.keys()).size!==p.size)return null
 p.delete('hash');p.sort()
 const secret=await crypto.subtle.sign('HMAC',await hkey(encode('WebAppData'),'sign'),encode(token))
 const data=[...p].map(([k,v])=>k+'='+v).join('\n')
 if(!await crypto.subtle.verify('HMAC',await hkey(secret,'verify'),Uint8Array.from(hash.match(/../g),x=>parseInt(x,16)),encode(data)))return null
 const age=Date.now()/1000-Number(p.get('auth_date'))
 if(!Number.isFinite(age)||age < -60||age>21600)return null
 const uid=JSON.parse(p.get('user'))?.id
 return Number.isSafeInteger(uid)&&uid>0?String(uid):null
}
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
const allowed=(env,id)=>!env.ALLOWED_IDS||env.ALLOWED_IDS.split(/[, ]+/).includes(String(id))
async function ai(req,e){
 let uid
 try{uid=await identify(req.headers.get('X-Telegram-Init-Data'),e.BOT_TOKEN)}catch{}
 if(!uid)return reply({error:'Откройте свежую кнопку под сообщением /start в Telegram.'},401)
 if(!allowed(e,uid))return reply({error:'Нет доступа к ИИ для этого аккаунта.'},403)
 const {i,v}=await req.json()
 if(!Number.isInteger(i)||i<0||i>3||!Array.isArray(v)||v.length!==[5,5,4,2][i]||!v.every(x=>typeof x==='string'&&x.trim()&&x.length<=(i===3?2400:700)))return reply({error:'Проверьте поля формы.'},400)
 if(!(await e.LIMIT.limit({key:'bot'})).success)return reply({error:'Много запросов. Повторите через минуту.'},429)
 const schema={type:'OBJECT',required:['title','asis','tobe','analysis'],properties:{analysis:{type:'ARRAY',items:{type:'STRING'}},title:{type:'STRING'},asis:{type:'ARRAY',items:{type:'STRING'}},tobe:{type:'ARRAY',items:{type:'STRING'}}}}
 const body={systemInstruction:{parts:[{text:cfg.base+' '+cfg.tasks[i]}]},contents:[{parts:[{text:JSON.stringify(v)}]}],generationConfig:{maxOutputTokens:3500,...(i===3?{responseMimeType:'application/json',responseSchema:schema}:{})}}
 for(let n=0;n<2;n++){
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+(e.GEMINI_MODEL||'gemini-3.1-flash-lite')+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':e.GEMINI_API_KEY},body:JSON.stringify(body),signal:AbortSignal.timeout(26000)})
 if(!r.ok){
 if(n===0&&r.status===503){await new Promise(resolve=>setTimeout(resolve,1500));continue}
 return reply({error:r.status===429?'Лимит Gemini. Попробуйте позже.':'Gemini HTTP '+r.status+'. Повторите позже.'},502)}
 const text=(await r.json()).candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join('').trim()
 if(!text)return reply({error:'Модель не вернула результат. Уточните описание.'},502)
 if(i!==3)return reply({text})
 try{
 const obj=JSON.parse(text)
 if(typeof obj.title==='string'&&obj.title.trim()&&obj.title.length<=90&&[obj.asis,obj.tobe].every(arr=>Array.isArray(arr)&&arr.length>=2&&arr.length<=12&&arr.join('\n').length<=700&&arr.every(x=>typeof x==='string'&&/^[^:\n]{1,24}:\s*!?\s*[^\n]{1,58}$/.test(x))))return reply({model:obj})
 }catch{}
 body.systemInstruction.parts[0].text+=' Будь краток, до 5 шагов по 35 символов в каждом списке. Формат строки Роль: действие.'
 }
 return reply({error:'Не удалось разобрать модель. Уточните участников и повторите.'},502)
}
export default {async fetch(req,e,ctx){
 const u=new URL(req.url)
 if(req.method==='POST'&&u.pathname==='/api/report'){
  try{
   const uid=await identify(req.headers.get('X-Telegram-Init-Data'),e.BOT_TOKEN)
   if(!uid||!allowed(e,uid))return reply({error:'Откройте приложение заново через /start.'},403)
   const size=Number(req.headers.get('Content-Length'))
   if(!size||size>8000000||req.headers.get('Content-Type')!=='application/pdf')return reply({error:'Скачайте файл на устройство.'},413)
   if(!(await e.LIMIT.limit({key:'pdf:'+uid})).success)return reply({error:'Повторите через минуту.'},429)
   const file=await req.blob()
   if(file.size!==size||await file.slice(0,5).text()!=='%PDF-')return reply({error:'Некорректный PDF'},400)
   const data=new FormData()
   data.append('chat_id',uid)
   data.append('document',file,'BA-Copilot.pdf')
   const res=await fetch('https://api.telegram.org/bot'+e.BOT_TOKEN+'/sendDocument',{method:'POST',body:data})
   if(res.ok&&(await res.json()).ok)return reply({ok:true})
  }catch{}
  return reply({error:'Не удалось отправить. Скачайте PDF на устройство.'},502)
 }
 if(req.method==='POST'&&u.pathname==='/api/analyze'){
 try{return await ai(req,e)}catch{return reply({error:'Ответ не получен. Проверьте соединение и повторите.'},502)}
 }
 if(req.method!=='POST'||u.pathname!=='/telegram'||!e.WEBHOOK_SECRET||req.headers.get('X-Telegram-Bot-Api-Secret-Token')!==e.WEBHOOK_SECRET)return new Response('Not found',{status:404})
 const m=(await req.json()).message
 if(m?.chat?.type==='private'){
 const id=m.chat.id,ok=allowed(e,id)
 const msg={chat_id:id,text:ok?'BA-Copilot AI · Анализ и схемы теперь открываются прямо в приложении. Используйте кнопку под этим сообщением.':'Закрытый тест. Ваш ID: '+id}
 if(ok)msg.reply_markup={inline_keyboard:[[{text:'Открыть BA-Copilot AI',web_app:{url:u.origin+'/?v=5.1'}}]]}
 ctx.waitUntil(fetch('https://api.telegram.org/bot'+e.BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(msg)}))
 }
 return new Response('ok')
}}
