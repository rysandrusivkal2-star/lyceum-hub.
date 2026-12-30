const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();
tg?.setHeaderColor?.("#073b2b");
tg?.setBackgroundColor?.("#f5f7f4");

const API_BASE = "https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev";
const $ = (id) => document.getElementById(id);
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function dateLabel(s){try{return new Date(s).toLocaleString("uk-UA",{day:"2-digit",month:"long",hour:"2-digit",minute:"2-digit"})}catch{return ""}}
function showView(view){
  document.querySelectorAll(".view").forEach(x=>x.classList.add("hidden"));
  $(view+"-view").classList.remove("hidden");
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
  if(view==="news")loadNews(); if(view==="polls")loadPolls();
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("refresh-news").addEventListener("click",loadNews);
$("refresh-polls").addEventListener("click",loadPolls);

async function api(path, options={}){
  if(API_BASE.includes("YOUR-WORKER-NAME")) throw new Error("Адміністратор ще не налаштував адресу сервера.");
  const init={...options,headers:{"Content-Type":"application/json",...(options.headers||{})}};
  if(tg?.initData) init.headers["X-Telegram-Init-Data"]=tg.initData;
  const r=await fetch(API_BASE+path,init);
  if(!r.ok) throw new Error("Помилка з'єднання із сервером");
  return r.json();
}
async function loadNews(){
  const box=$("news-list"); box.innerHTML='<div class="empty-state"><span>✦</span><b>Завантажуємо…</b></div>';
  try{
    const data=await api("/api/news");
    if(!data.items?.length){box.innerHTML='<div class="empty-state"><span>✦</span><b>Повідомлень поки немає</b><br>Нові оголошення з’являться тут.</div>';return}
    box.innerHTML=data.items.map(p=>`<article class="content-card"><div class="post-date">${escapeHtml(dateLabel(p.created_at))}</div>${p.title?`<h3 class="post-title">${escapeHtml(p.title)}</h3>`:""}<div class="post-body">${escapeHtml(p.body)}</div></article>`).join("");
  }catch(e){box.innerHTML=`<div class="empty-state"><span>!</span><b>${escapeHtml(e.message)}</b><br>Спробуйте оновити пізніше.</div>`}
}
async function loadPolls(){
  const box=$("polls-list"); box.innerHTML='<div class="empty-state"><span>◉</span><b>Завантажуємо…</b></div>';
  try{
    const data=await api("/api/polls");
    if(!data.items?.length){box.innerHTML='<div class="empty-state"><span>◉</span><b>Активних опитувань немає</b><br>Стежте за новими повідомленнями.</div>';return}
    box.innerHTML=data.items.map(p=>`<article class="content-card poll-card"><div class="post-date">${p.is_closed?"ЗАВЕРШЕНЕ":"ГОЛОСУВАННЯ"}</div><h3>${escapeHtml(p.question)}</h3>${(p.options||[]).map(o=>`<button class="poll-option" ${p.is_closed||p.voted?"disabled":""} data-poll="${p.id}" data-option="${o.option_index}">${escapeHtml(o.label)}${p.show_results?` · ${o.votes||0}`:""}</button>`).join("")}<div class="poll-status">${p.is_closed?"Голосування завершене":p.voted?"Ваш голос уже враховано":"Оберіть один варіант відповіді"}</div></article>`).join("");
    box.querySelectorAll(".poll-option:not(:disabled)").forEach(b=>b.addEventListener("click",async()=>{
      b.disabled=true;
      try{await api("/api/vote",{method:"POST",body:JSON.stringify({poll_id:Number(b.dataset.poll),option_index:Number(b.dataset.option)})});toast("Ваш голос зараховано");loadPolls()}
      catch(e){b.disabled=false;toast(e.message)}
    }));
  }catch(e){box.innerHTML=`<div class="empty-state"><span>!</span><b>${escapeHtml(e.message)}</b><br>Спробуйте оновити пізніше.</div>`}
}
const user = tg?.initDataUnsafe?.user;
if(user?.first_name) $("hello").textContent=`Вітаємо, ${user.first_name}!`;
loadNews();
