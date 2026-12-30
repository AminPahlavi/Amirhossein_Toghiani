(function(){
'use strict';
const data=window.TOGHIANI_CAMPAIGN;
const $=id=>document.getElementById(id);
const siteHeader=document.querySelector('.sitehead');
function syncHeaderHeight(){document.documentElement.style.setProperty('--sitehead-height',Math.ceil(siteHeader.getBoundingClientRect().height)+'px')}
syncHeaderHeight();
window.addEventListener('resize',syncHeaderHeight);
if('ResizeObserver' in window)new ResizeObserver(syncHeaderHeight).observe(siteHeader);
if(!data){$('drafts').textContent='فایل assets/posts.js پیدا نشد.';return}
const make=(tag,cls,t)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(t!==undefined)a.textContent=t;return a};
function downloadLink(a,item){a.href=item.data;a.download=item.name}
function show(item,label){$('lightImage').src=item.data;$('lightImage').alt=label;downloadLink($('lightDownload'),item);$('lightbox').showModal()}
function thumb(item,label){const b=make('button','photo-thumb');b.type='button';b.setAttribute('aria-label','نمایش '+label);const im=new Image();im.src=item.data;im.alt=label;im.loading='lazy';b.append(im);b.addEventListener('click',()=>show(item,label));return b}
function tile(item,label){const el=make('article','tile');el.append(thumb(item,label));const f=make('div','tilefooter');const s=make('span','',label);const a=make('a','','دانلود');downloadLink(a,item);f.append(s,a);el.append(f);return el}
const coverImage=new Image();coverImage.src=data.cover.data;coverImage.alt='پوستر فارسی امیرحسین طغیانی';$('coverPreview').append(coverImage);$('coverPreview').addEventListener('click',()=>show(data.cover,coverImage.alt));downloadLink($('coverDownload'),data.cover);
$('gallery').append(tile(data.cover,'پوستر فارسی'));
data.posters.forEach((item,i)=>$('gallery').append(tile(item,'پوستر انگلیسی '+(i+1).toLocaleString('fa-IR'))));
data.photos.forEach((item,i)=>$('originals').append(tile(item,'تصویر '+(i+1).toLocaleString('fa-IR'))));
$('closeLight').addEventListener('click',()=>$('lightbox').close());
$('lightbox').addEventListener('click',e=>{if(e.target===$('lightbox'))$('lightbox').close()});
for(const [name,date,url] of data.sources){const a=make('a','source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(make('strong','',name),make('small','',date));$('sourceLinks').append(a)}
for(const [group,arr] of Object.entries(data.xLinks)){for(const url of arr){const a=make('a','',url);a.href=url;a.target='_blank';a.rel='noopener noreferrer';$(group).append(a)}}
let timer;
function toast(t){$('toast').textContent=t;$('toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('toast').style.display='none',1800)}
async function copyText(value){try{await navigator.clipboard.writeText(value);toast('متن کپی شد')}catch(e){const area=make('textarea');area.value=value;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();try{if(!document.execCommand('copy'))throw Error();toast('متن کپی شد')}catch(e){toast('کپی انجام نشد؛ متن را انتخاب کنید.')}area.remove()}}
const state={mode:'normal',kind:'all',search:'',page:0,featured:null,unused:false};
const perPage=8;
let used=new Set();try{let a=JSON.parse(localStorage.getItem('toghiani-used-v1')||'[]');if(Array.isArray(a))used=new Set(a)}catch(e){}
function save(){try{localStorage.setItem('toghiani-used-v1',JSON.stringify([...used]))}catch(e){}}
function items(){let query=state.search.toLowerCase();return data[state.mode].filter(p=>(state.kind==='all'||p.kind===state.kind)&&(!state.unused||!used.has(p.id))&&(!query||(p.text+' '+(p.source||'')).toLowerCase().includes(query)))}
const bodyForCopy=p=>p.text+(p.kind==='quote'?'\n'+p.source:'');
function openX(p,text){const params=new URLSearchParams({text:text+(p.kind==='quote'?'\n'+p.source:'')});if(p.kind==='reply')params.set('in_reply_to',p.source.match(/\/status\/(\d+)/)[1]);window.open('https://x.com/intent/tweet?'+params,'_blank','noopener,noreferrer')}
function weighted(t,quote){return Array.from(t).length+(quote?24:0)}
function card(p){
 const el=make('article','draft'+(used.has(p.id)?' is-used':'')+(state.featured===p.id?' featured':''));el.dataset.id=p.id;
 const top=make('div','drafthead');top.append(make('span','draftkind',p.kind.toUpperCase()),make('span','count',p.id));
 const body=make('textarea','drafttext');body.value=p.text;body.rows=state.mode==='premium'?12:5;body.setAttribute('aria-label','ویرایش متن '+p.id);
 let source;
 if(p.source){source=make('a','sourcelink','باز کردن پست مرجع در X ↗');source.href=p.source;source.target='_blank';source.rel='noopener noreferrer'}
 const f=make('div','draftfoot');const count=make('span','count');const copy=make('button','smallbtn','Copy text');copy.type='button';
 const send=make('button','smallbtn send',p.kind==='reply'?'Reply on X':p.kind==='quote'?'Quote on X':'Open in X');send.type='button';
 function updateCount(){const n=weighted(body.value,p.kind==='quote');count.textContent=n+(state.mode==='normal'?' / 280':' characters');count.classList.toggle('over',state.mode==='normal'&&n>280);send.disabled=state.mode==='normal'&&n>280;copy.disabled=send.disabled}
 body.addEventListener('input',updateCount);copy.addEventListener('click',()=>copyText(body.value+(p.kind==='quote'?'\n'+p.source:'')));send.addEventListener('click',()=>openX(p,body.value));updateCount();f.append(count,copy,send);
 const mark=make('label','markused');const check=make('input');check.type='checkbox';check.checked=used.has(p.id);check.addEventListener('change',()=>{if(check.checked)used.add(p.id);else used.delete(p.id);save();if(state.unused)render();else el.classList.toggle('is-used',check.checked)});mark.append(check,document.createTextNode(' استفاده شده'));
 el.append(top,body);if(source)el.append(source);el.append(f,mark);return el
}
function render(){
 const all=items(),max=Math.max(1,Math.ceil(all.length/perPage));state.page=Math.max(0,Math.min(state.page,max-1));const shown=all.slice(state.page*perPage,(state.page+1)*perPage);
 $('normalTab').setAttribute('aria-selected',String(state.mode==='normal'));$('premiumTab').setAttribute('aria-selected',String(state.mode==='premium'));$('drafts').setAttribute('aria-labelledby',state.mode+'Tab');
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===state.kind)));
 $('draftContext').textContent=state.kind==='all'?'متن مورد نظر را انتخاب کنید؛ امکان ویرایش قبل از کپی یا انتشار وجود دارد.':state.kind==='direct'?'متن مستقل برای انتشار عمومی.':'پیش از استفاده، ارتباط و محتوای پست مرجع را شخصاً بررسی کنید.';
 $('drafts').replaceChildren(...shown.map(card));if(!shown.length)$('drafts').append(make('p','note','متنی یافت نشد.'));
 $('pageLabel').textContent=(state.page+1).toLocaleString('fa-IR')+' / '+max.toLocaleString('fa-IR');$('prev').disabled=state.page===0;$('next').disabled=state.page>=max-1;
 $('resultMeta').textContent=all.length.toLocaleString('fa-IR')+' متن';
 $('unused').setAttribute('aria-pressed',String(state.unused));$('unused').textContent=state.unused?'فقط استفاده‌نشده‌ها: روشن':'فقط استفاده‌نشده‌ها: خاموش';
}
function change(fn){fn();state.page=0;state.featured=null;render()}
$('normalTab').addEventListener('click',()=>change(()=>state.mode='normal'));$('premiumTab').addEventListener('click',()=>change(()=>state.mode='premium'));
document.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>change(()=>state.kind=b.dataset.kind)));
$('search').addEventListener('input',e=>change(()=>state.search=e.target.value.trim()));
$('unused').addEventListener('click',()=>change(()=>state.unused=!state.unused));
$('reset').addEventListener('click',()=>{if(confirm('علامت‌های استفاده‌شده پاک شوند؟')){used.clear();save();render()}});
$('prev').addEventListener('click',()=>{state.page--;state.featured=null;render()});$('next').addEventListener('click',()=>{state.page++;state.featured=null;render()});
$('random').addEventListener('click',()=>{
 const all=items();if(!all.length)return;
 let r=crypto.getRandomValues(new Uint32Array(1))[0]%all.length;
 if(all.length>1&&all[r].id===state.featured)r=(r+1)%all.length;
 state.page=Math.floor(r/perPage);state.featured=all[r].id;render();
 requestAnimationFrame(()=>{
  const selected=document.querySelector('.draft.featured');
  if(!selected)return;
  const controls=$('campaignControls');
  const safeTop=siteHeader.getBoundingClientRect().height+controls.getBoundingClientRect().height+14;
  const y=selected.getBoundingClientRect().top+window.scrollY-safeTop;
  window.scrollTo({top:Math.max(0,y),behavior:'smooth'});
 });
});
render();
})();
