import {catalog,categories} from './catalog.mjs'
import {icon} from './icons.mjs'
import {filter,days,fromBoard} from './core.mjs'

const $=id=>document.getElementById(id)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=s=>new Date(s+'T12:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Jakarta'})
const stages=['Tersimpan','Sudah daftar','Seleksi','Diterima','Belum lolos']
const modal=$('modal')
let timer
function notify(text){
 clearTimeout(timer)
 $('toast').textContent=text
 timer=setTimeout(()=>$('toast').textContent='',2800)
}
function read(k,d){
 try{return JSON.parse(localStorage.getItem('dp.'+k))??d}catch{return d}
}
function write(k,v){
 try{localStorage.setItem('dp.'+k,JSON.stringify(v))}
 catch{notify('Penyimpanan tidak tersedia. Perubahan hanya berlaku sementara.')}
}
let records=read('records',{}),profile=read('profile',{}),jobs=[],kind='',tag='',stage='',page='jelajah',q='',area='',pending=false
const opts=(arr,value)=>arr.map(a=>'<option '+(a===value?'selected':'')+'>'+esc(a)+'</option>').join('')
const areas=['Nasional','Jakarta','Yogyakarta','Bali','Bandung','Surabaya','Makassar','Medan','Tangerang','Semarang','Batam','Denpasar']
const pool=()=>[...catalog.slice(0,2),...jobs.slice(0,1),...catalog.slice(2,6),...jobs.slice(1),...catalog.slice(6)]
const list=()=>page==='jelajah'?pool():Object.values(records).filter(r=>page!=='lamaran'||r.stage!==stages[0]).map(r=>pool().find(i=>i.id===r.item.id)||r.item)
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 $('theme').innerHTML=icon(dark?'sun':'moon')
 $('theme').setAttribute('aria-label',dark?'Gunakan tema terang':'Gunakan tema gelap')
}
theme(read('dark',false))
$('theme').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');theme(dark);write('dark',dark)}
$('place').insertAdjacentHTML('beforeend',opts(areas))
$('categories').innerHTML=['Semua',...categories].map((k,i)=>'<button data-kind="'+(i?k:'')+'">'+icon(k)+k+'</button>').join('')
function stamp(i){return '<div class="stamp '+i.kind+'"><i>'+icon(i.kind)+'</i>'+i.kind+'</div>'}
function deadline(i){
 const d=days(i.end)
 return '<div class="cardfoot"><span>'+icon('calendar')+(i.end?date(i.end):esc(i.note||'Cek tenggat di sumber'))+'</span>'+
 (d===null?'':'<b class="'+(d<=7?'urgent':'')+'">'+(d<0?'Ditutup':d===0?'Hari ini':d+' hari lagi')+'</b>')+'</div>'
}
function meta(i){
 return '<p class="org">'+esc(i.org)+'</p><div class="metadata">'+icon('pin')+esc(i.area)+'</div><div class="tags">'+i.tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'
}
function card(i){
 const rec=records[i.id]
 return '<article><div class="cardtop">'+stamp(i)+'<button class="square" aria-label="'+(rec?'Hapus dari simpanan':'Simpan')+' '+esc(i.title)+'" aria-pressed="'+!!rec+'" data-save="'+i.id+'">'+icon('bookmark')+'</button></div>'+
 '<h3><button class="item" data-id="'+i.id+'">'+esc(i.title)+'</button></h3>'+meta(i)+
 (page!=='jelajah'?'<label class="status">Status<select aria-label="Status '+esc(i.title)+'" data-status="'+i.id+'">'+opts(stages,rec.stage)+'</select></label>':'')+deadline(i)+'</article>'
}
let shown=[]
function render(){
 $('hero').hidden=page!=='jelajah'
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind))
 const data=list().filter(i=>!stage||records[i.id]?.stage===stage)
 shown=filter(data,{q,area,kind,tag,saved:page!=='jelajah',profile,order:$('sort').value})
 const active=[q,area,tag,stage].filter(Boolean)
 $('heading').textContent=page==='lamaran'?'Lamaran saya':page==='tersimpan'?'Peluang tersimpan':kind||active.length?'Hasil pencarian':'Pilihan untukmu'
 $('count').textContent=shown.length+' peluang'
 $('active').innerHTML=active.map(x=>'<button data-clear>'+esc(x)+icon('close')+'</button>').join('')
 $('results').innerHTML=shown.map(card).join('')||'<div class="empty"><h3>'+(kind||active.length?'Tidak ada hasil yang cocok':page==='lamaran'?'Belum ada pendaftaran':'Belum ada peluang tersimpan')+'</h3><p>'+(kind||active.length?'Coba kata kunci atau lokasi lain.':page==='lamaran'?'Ubah status peluang menjadi “Sudah daftar” untuk melacaknya di sini.':'Tekan ikon penanda pada peluang yang ingin kamu simpan.')+'</p><button class="primary" id="reset">'+(kind||active.length?'Hapus semua filter':'Jelajahi peluang')+'</button></div>'
 if($('reset')) $('reset').onclick=()=>{if(kind||active.length)reset();else location.hash='jelajah'}
}
function reset(){
 kind=tag=stage=q=area=$('place').value=$('query').value=''
 $('sort').value='fit'
 render()
}
function navigate(){
 const next=location.hash.slice(1)
 page=['lamaran','tersimpan'].includes(next)?next:'jelajah'
 modal.close();reset();window.scrollTo(0,0)
}
window.addEventListener('hashchange',navigate)
$('categories').onclick=e=>{const b=e.target.closest('button');if(b){kind=b.dataset.kind;render()}}
$('active').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const k=['q','area','tag','stage'].filter(k=>({q,area,tag,stage})[k])[[...$('active').children].indexOf(b)]
 if(k==='q') q=$('query').value=''
 if(k==='area') area=$('place').value=''
 if(k==='tag') tag=''
 if(k==='stage') stage=''
 render()
}
$('search').onsubmit=e=>{
 e.preventDefault();q=$('query').value.trim();area=$('place').value;render()
 $('categories').scrollIntoView({block:'start'})
}
$('query').oninput=()=>{q=$('query').value.trim();render()}
$('place').onchange=()=>{area=$('place').value;render()}
$('sort').onchange=render
function show(html){
 modal.innerHTML='<button class="square close" id="close" aria-label="Tutup">'+icon('close')+'</button>'+html
 $('close').onclick=()=>modal.close()
 if(!modal.open) modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function save(i,stage){
 if(stage)records[i.id]={stage,item:i}
 else delete records[i.id]
 write('records',records);render()
}
function toggle(i){
 if(records[i.id]&&records[i.id].stage!==stages[0]){
  show('<h2 id="title">Hapus catatan?</h2><p>Status pendaftaran '+esc(i.title)+' juga akan dihapus dari perangkat ini.</p><button class="primary" id="remove">Hapus catatan</button><button class="other" id="cancel">Batal</button>')
  $('remove').onclick=()=>{save(i,null);modal.close();notify('Catatan dihapus')}
  $('cancel').onclick=()=>modal.close();return
 }
 const next=records[i.id]?null:stages[0];save(i,next);modal.close()
 notify(next?'Peluang disimpan di perangkat ini':'Dihapus dari simpanan')
 document.querySelector('[data-save="'+i.id+'"]')?.focus({preventScroll:true})
}
function details(i){
 const rec=records[i.id]
 const outdated=i.board&&!jobs.some(x=>x.id===i.id)
 const calendar=new URL('https://calendar.google.com/calendar/render')
 if(i.end){
 const start=i.end.replaceAll('-','')
 const next=new Date(Date.parse(i.end)+86400000).toISOString().slice(0,10).replaceAll('-','')
 calendar.search=new URLSearchParams({action:'TEMPLATE',text:'Batas daftar '+i.title,dates:start+'/'+next,details:i.url})
 }
 show(stamp(i)+'<h2 id="title">'+esc(i.title)+'</h2>'+meta(i)+deadline(i)+'<p>'+esc(i.description)+'</p>'+
 '<p class="sub">'+(outdated?'Posisi ini tidak muncul pada daftar terbaru. ':'')+'Sumber '+esc(new URL(i.url).hostname)+' · Diperiksa '+date(i.checked)+'. Pastikan jadwal dan syarat terbaru di situs penyelenggara.</p>'+
 '<label>Status di perangkat ini<select id="change">'+(!rec?'<option value="">Belum disimpan</option>':'')+opts(stages,rec?.stage)+'</select></label>'+
 '<a class="primary" rel="noopener noreferrer" href="'+esc(i.url)+'">Buka sumber resmi</a>'+
 (i.end&&days(i.end)>=0?'<a class="other" rel="noopener noreferrer" href="'+esc(calendar.href)+'">'+icon('calendar')+'Tambahkan ke Google Kalender</a>':'')+
 '<button class="other" id="toggle">'+icon('bookmark')+(rec?'Hapus dari simpanan':'Simpan peluang')+'</button>')
 $('toggle').onclick=()=>toggle(i)
 $('change').onchange=e=>{save(i,e.target.value);modal.close();notify('Status diperbarui')}
}
$('results').onclick=e=>{
 const el=e.target.closest('button');if(!el)return
 const i=shown.find(x=>x.id===(el.dataset.save||el.dataset.id))
 if(el.dataset.save)toggle(i);else details(i)
}
$('results').onchange=e=>{
 const id=e.target.dataset.status
 if(id){save(shown.find(i=>i.id===id),e.target.value);notify('Status diperbarui')}
}
$('filters').onclick=()=>{
 const tags=[...new Set(pool().flatMap(i=>i.tags))].sort()
 show('<h2 id="title">Filter peluang</h2><form id="advanced"><label>Lokasi<select id="region"><option value="">Semua lokasi</option>'+opts(areas,area)+'</select></label><label>Peserta, bidang, atau format<select id="label"><option value="">Semua pilihan</option>'+opts(tags,tag)+'</select></label>'+
 (page!=='jelajah'?'<label>Status<select id="phase"><option value="">Semua status</option>'+opts(page==='lamaran'?stages.slice(1):stages,stage)+'</select></label>':'')+
 '<button class="primary">Terapkan filter</button><button type="button" id="clean" class="other">Hapus semua filter</button></form>')
 $('advanced').onsubmit=e=>{e.preventDefault();area=$('place').value=$('region').value;tag=$('label').value;stage=$('phase')?.value||'';modal.close();render()}
 $('clean').onclick=()=>{reset();modal.close()}
}
$('prefs').onclick=()=>{
 show('<h2 id="title">Preferensi saya</h2><p>Pilih minat untuk mengurutkan rekomendasi.</p><form id="personal"><div class="grid">'+categories.map(k=>'<label><input type="checkbox" value="'+k+'" '+(profile.kinds?.includes(k)?'checked':'')+'>'+k+'</label>').join('')+'</div><label>Lokasi pilihan<select id="city"><option value="">Semua lokasi</option>'+opts(areas,profile.area)+'</select></label><label>Minat atau jenjang<input id="interest" maxlength="64" placeholder="Contoh: S1, desain, atau Java" value="'+esc(profile.word)+'"></label><p class="sub">Preferensi, simpanan, dan status pendaftaran hanya tersimpan di browser atau aplikasi ini.</p><button class="primary">Simpan preferensi</button></form>')
 $('personal').onsubmit=e=>{
  e.preventDefault();profile={kinds:[...modal.querySelectorAll('input:checked')].map(x=>x.value),area:$('city').value,word:$('interest').value.trim()}
  write('profile',profile);modal.close();$('sort').value='fit';render();notify('Rekomendasi diperbarui')
 }
}
async function sync(){
 if(pending)return
 pending=true
 $('sync').textContent='Memeriksa lowongan terbaru…'
 const boards=['xendit','agoda']
 const results=await Promise.allSettled(boards.map(async b=>{
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),10000)
  try{
   const r=await fetch('https://boards-api.greenhouse.io/v1/boards/'+b+'/jobs',{signal:ctl.signal,credentials:'omit'})
   if(!r.ok)throw Error()
   return fromBoard(b,(await r.json()).jobs)
  }finally{clearTimeout(timeout)}
 }))
 jobs=results.flatMap((r,i)=>r.status==='fulfilled'?r.value:jobs.filter(j=>j.board===boards[i]))
 write('jobs',jobs);pending=false
 $('sync').textContent=results.every(x=>x.status==='fulfilled')?'Lowongan diperbarui dari Xendit dan Agoda. Informasi program lain diperiksa pada 21 Desember 2026.':'Sebagian lowongan belum dapat diperbarui. Periksa tanggal pada detail.'
 render()
}
async function start(){
 try{jobs=read('jobs',null)??await (await fetch('./jobs.json')).json()}catch{jobs=[]}
 navigate();sync()
 window.addEventListener('online',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()})
}
start()
