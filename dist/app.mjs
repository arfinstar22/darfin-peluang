import {catalog,categories} from './catalog.mjs'
import {icon} from './icons.mjs'
import {filter,days,fromBoard,score} from './core.mjs'
import {locations,locate,regional,findPlaces,sources,endpoint,json,fetchBoard,expand} from './regions.mjs'
import {agenda,relative,initial,stages,calendar} from './plans.mjs'
import islands from './islands.mjs'

const $=id=>document.getElementById(id)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=s=>new Date(s+'T12:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Jakarta'})
const modal=$('modal'),picker=$('picker')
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
let records=read('records',{}),profile=read('profile',{}),jobs=[],kind='',tag='',stage='',page='jelajah',q='',area='',pending=false,org='',age='',limit=12
let shown=[],compare=[],radars=read('radars',[]),nextSearch
const opts=(arr,value)=>arr.map(a=>`<option ${a===value?'selected':''}>${esc(a)}</option>`).join('')
const publicPage=()=>['jelajah','peta'].includes(page)
const titles={jelajah:'Pilihan untukmu',tersimpan:'Peluang tersimpan',lamaran:'Daftar lamaran',peta:'Peluang per wilayah'}
const pool=()=>[...catalog.slice(0,2),...jobs.slice(0,1),catalog[2],...jobs.slice(1,3),...catalog.slice(3),...jobs.slice(3)]
function list(){
 if(publicPage())return pool()
 const current=new Map(pool().map(i=>[i.id,i]))
 return Object.values(records).filter(r=>page!=='lamaran'||r.stage!==stages[0]).map(r=>current.get(r.item.id)||r.item)
}
function matches(items,f){
 return filter(items.filter(i=>(!f.org||i.org===f.org)&&(!f.age||i.published&&days(i.published)>=1-Number(f.age))),f)
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 $('theme').innerHTML=icon(dark?'sun':'moon')
 $('theme').setAttribute('aria-label',dark?'Gunakan tema terang':'Gunakan tema gelap')
}
theme(read('dark',false))
$('theme').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');theme(dark);write('dark',dark)}
$('categories').innerHTML=['Semua',...categories].map((k,i)=>`<button data-kind="${i?k:''}" class="${k}"><i>${icon(k)}</i>${k}</button>`).join('')
function show(html){
 modal.innerHTML=`<button class="square close" id="close" aria-label="Tutup">${icon('close')}</button>${html}`
 $('close').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
 else $('close').focus()
 modal.scrollTop=0
}
for(const dialog of [picker,modal]) dialog.onclick=e=>{
 if(e.target!==dialog)return
 const b=dialog.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
}
const homonyms=new Map()
for(const l of locations.filter(x=>x.code.includes('.'))){
 const key=l.short.toLowerCase()
 if(locate(key)?.prov===l.prov)homonyms.set(key,[...(homonyms.get(key)||[]),l.name])
}
function pick(value,cb){
 let parent=''
 const phase=$('phase')?.value??stage
 const available=$('personal')?filter(pool()):matches(list().filter(i=>!phase||records[i.id]?.stage===phase),{kind,q,tag:$('label')?.value??tag,org:$('company')?.value??org,age:$('age')?.value??age,saved:!publicPage()})
 const counts=new Map()
 for(const i of available){
  const l=locate(i.area)
  for(const name of new Set([l?.name,l?.prov,i.area,...(homonyms.get(i.area.toLowerCase())||[])]))if(name)counts.set(name,(counts.get(name)||0)+1)
 }
 picker.innerHTML=`<button class="square close" id="done" aria-label="Tutup lokasi">${icon('close')}</button><h2 id="pickTitle">Pilih lokasi</h2>
 <label class="field">Provinsi, kabupaten, atau kota<input type="search" id="geo" placeholder="Contoh: Baubau, Sultra" autocomplete="off"></label>
 <div id="options"></div>`
 const option=(name,title=name,sub='')=>`<button data-value="${esc(name)}">${icon('pin')}<span>${esc(title)}${sub?'<small>'+esc(sub)+'</small>':''}</span>${counts.get(name)?'<b>'+counts.get(name)+'</b>':''}${value===name?icon('check'):''}</button>`
 function draw(){
  const term=$('geo').value.trim()
  const rows=term?findPlaces(term):locations.filter(x=>parent?x.prov===parent&&x.code.length>2:x.code.length===2)
  $('options').innerHTML=(term?('nasional'.startsWith(term.toLowerCase())?option('Nasional','Nasional','Program untuk berbagai daerah'):''):parent?`<button data-up>Semua provinsi</button>`+option(parent,'Seluruh '+parent):option('','Semua lokasi')+option('Nasional','Nasional','Program untuk berbagai daerah')+'<h3>38 provinsi</h3>')+
  rows.map(x=>x.code.length===2&&!term?`<button data-province="${x.name}"><span>${x.name}</span>${counts.get(x.name)?'<b>'+counts.get(x.name)+'</b>':''}<span class="caret">›</span></button>`:option(x.name,x.name,x.name===x.prov?'Provinsi':x.prov)).join('')+
  (!rows.length&&!'nasional'.startsWith(term.toLowerCase())?'<p>Lokasi tidak ditemukan. Coba ejaan lain.</p>':'')
  $('options').scrollTop=0
 }
 $('options').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.hasAttribute('data-value')){picker.close();cb(b.dataset.value);return}
  parent=b.dataset.province||'';draw()
 }
 $('geo').oninput=draw;$('done').onclick=()=>picker.close()
 draw();picker.showModal();$('geo').focus()
}
$('place').onclick=()=>pick(area,x=>{area=x;render()})
function stamp(i){return `<div class="stamp ${i.kind}"><i>${icon(i.kind)}</i>${i.kind}</div>`}
function deadline(i){
 const d=days(i.end)
 const label=i.end?date(i.end):i.published?'Terbit '+date(i.published):i.note||'Cek tenggat di sumber'
 return `<div class="cardfoot"><span>${icon('calendar')}${esc(label)}</span>${d===null?'':`<b class="${d<=7?'urgent':''}">${d<0?'Ditutup':relative(i.end)}</b>`}</div>`
}
function meta(i){
 const province=locate(i.area)?.prov
 return `<p class="org">${esc(i.org)}</p><div class="metadata">${icon('pin')}${esc(i.area)}${province&&i.area!==province&&i.area!=='Jakarta'?' · '+esc(province):''}</div><div class="tags">${i.tags.map(t=>'<span>'+esc(t)+'</span>').join('')}</div>`
}
function card(i){
 const r=records[i.id],chosen=compare.some(x=>x.id===i.id)
 return `<article>
 <div class="cardtop">${stamp(i)}
 <button class="square" aria-label="${r?'Hapus dari simpanan':'Simpan'} ${esc(i.title)}" aria-pressed="${!!r}" data-save="${i.id}">${icon('bookmark')}</button></div>
 <h3><button class="item" data-id="${i.id}">${esc(i.title)}</button></h3>${meta(i)}
 ${publicPage()?'':`<label class="status">Status<select aria-label="Status ${esc(i.title)}" data-status="${i.id}">${opts(stages,r.stage)}</select></label>`}
 ${r?.tasks?.length?`<p class="track">${icon('list')} ${r.tasks.filter(x=>x.done).length}/${r.tasks.length} tugas selesai</p>`:''}
 <div class="endrow">${deadline(i)}<button class="cmp" aria-pressed="${chosen}" data-cmp="${i.id}" title="Bandingkan" aria-label="Bandingkan ${esc(i.title)}">${icon(chosen?'check':'compare')}<span>Bandingkan</span></button></div></article>`
}
function mapView(items){
 const counts={},points=new Map()
 for(const i of items){
  const l=locate(i.area)
  if(!l)continue
  counts[l.prov]=(counts[l.prov]||0)+1
  if(!i.lng||!i.lat)continue
  const x=Math.round((i.lng-94)*20),y=Math.round((7-i.lat)*20),k=x+','+y
  if(!points.has(k))points.set(k,{x,y,n:0,name:l.name})
  points.get(k).n++
 }
 const provinces=Object.entries(counts).sort((a,b)=>b[1]-a[1])
 $('overview').innerHTML=`<div class="map"><div><h1>Peta peluang</h1><p>${provinces.length} provinsi dengan hasil lokal. Titik menunjukkan perkiraan lokasi dari penyedia yang menyertakan koordinat.</p></div>
 <svg viewBox="0 0 960 380" aria-label="Sebaran peluang di Indonesia" role="img"><path d="${islands}"/>${[...points.values()].map(p=>`<circle cx="${p.x}" cy="${p.y}" r="${Math.min(12,4+Math.sqrt(p.n))}" data-pin="${esc(p.name)}"><title>${esc(p.name)}, ${p.n} entri</title></circle>`).join('')}</svg>
 <small>Data peta Natural Earth</small></div><div class="regionList"><h3>Jelajahi provinsi</h3>
 <button data-loc="">Semua lokasi</button>${provinces.map(([p,n])=>`<button data-loc="${esc(p)}" aria-pressed="${p===area}">${esc(p)}<b>${n}</b></button>`).join('')}<button id="locate">Cari kabupaten atau kota</button></div>`
 $('locate').onclick=()=>pick(area,x=>goArea(x))
}
function goArea(x){area=x;render();$('categories').scrollIntoView()}
function radarLabel(r){return [r.q,r.kind,r.area,r.tag,r.org,r.age?r.age+' hari':''].filter(Boolean).join(' · ')}
function overview(items){
 const box=$('overview')
 box.hidden=page==='jelajah'||page==='tersimpan'&&!radars.length
 box.className=page
 if(box.hidden)return
 if(page==='peta')return mapView(items)
 if(page==='tersimpan'){
  box.innerHTML=`<h2>Pencarian tersimpan</h2><div class="radars">${radars.map((r,n)=>{
   const results=matches(pool(),r)
   const fresh=results.filter(i=>!r.seen.includes(i.id)).length
   return `<div><button data-radar="${n}">${icon('search')}<span>${esc(radarLabel(r))}<small>${results.length} hasil${fresh?' · '+fresh+' baru':''}</small></span></button><button data-drop="${n}" aria-label="Hapus pencarian">${icon('close')}</button></div>`
  }).join('')}</div>`
  return
 }
 const events=agenda(records)
 box.innerHTML=`<div class="progress"><h2>Progres lamaran</h2><div>${stages.slice(1).map(s=>`<button aria-pressed="${stage===s}" data-phase="${s}"><b>${Object.values(records).filter(r=>r.stage===s).length}</b>${s}</button>`).join('')}</div></div>
 <div class="agenda"><h2>Agenda saya</h2>${events.map(e=>`<button data-open="${e.item.id}">${icon('calendar')}<span>${esc(e.item.title)}<small>${e.label} · ${date(e.day)}</small></span><b>${relative(e.day)}</b></button>`).join('')||'<p>Simpan peluang bertenggat atau pilih “Siapkan lamaran” pada detail untuk menentukan target pribadi.</p>'}</div>`
}
$('overview').onclick=e=>{
 const b=e.target.closest('button,[data-pin]');if(!b)return
 const d=b.dataset
 if('loc' in d||d.pin)goArea(d.loc??d.pin)
 if(d.phase){stage=stage===d.phase?'':d.phase;render()}
 if(d.open)details(records[d.open].item)
 if(d.drop){radars.splice(+d.drop,1);write('radars',radars);render()}
 if(d.radar){
  nextSearch=radars[+d.radar]
  nextSearch.seen=matches(pool(),nextSearch).map(i=>i.id)
  write('radars',radars);location.hash='jelajah'
 }
}
function render(keep=false){
 if(!keep)limit=12
 $('hero').hidden=page!=='jelajah'
 $('placeText').textContent=area||'Semua lokasi'
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind))
 const data=list().filter(i=>!stage||records[i.id]?.stage===stage)
 const opts={q,kind,tag,org,age,order:$('sort').value,profile,saved:!publicPage()}
 shown=matches(data,{...opts,area})
 overview(page==='peta'?matches(data,opts):[])
 const active=Object.entries({q,area,tag,org,age,stage}).filter(([,v])=>v)
 $('heading').textContent=page==='jelajah'&&(kind||active.length)?'Hasil pencarian':titles[page]
 $('count').textContent=shown.length+' peluang'
 $('active').innerHTML=active.map(([k,v])=>`<button data-clear="${k}">${esc(v)}${k==='age'?' hari terakhir':''}${icon('close')}</button>`).join('')
 if(publicPage()&&(active.length||kind)){
  const entry={q,area,tag,org,age,kind}
  const pos=radars.findIndex(r=>Object.keys(entry).every(k=>entry[k]===r[k]))
  $('active').insertAdjacentHTML('beforeend',`<button id="radar">${icon(pos<0?'bookmark':'check')}${pos<0?'Simpan pencarian':'Lihat pencarian tersimpan'}</button>`)
  $('radar').onclick=()=>{
   if(pos>=0){location.hash='tersimpan';return}
   radars.push({...entry,seen:shown.map(i=>i.id)});write('radars',radars);render(true);notify('Buka Tersimpan untuk melihat hasil baru.')
  }
 }
 const parent=locate(area)?.prov
 const alternatives=area&&publicPage()?[parent,'Nasional'].filter(x=>x&&x!==area).map(x=>[x,matches(data,{...opts,area:x}).length]).filter(([,n])=>n):[]
 const hasFilters=kind||active.length
 $('results').innerHTML=shown.slice(0,limit).map(card).join('')||`<div class="empty"><h3>${hasFilters?'Belum ada hasil'+(area?' di '+esc(area):''):page==='lamaran'?'Belum ada lamaran':'Belum ada simpanan'}</h3>
 <p>${alternatives.length?'Perluas wilayah untuk melihat pilihan lain.':hasFilters?'Ubah kata kunci atau kurangi filter.':page==='lamaran'?'Buka detail peluang dan pilih Siapkan lamaran.':'Gunakan ikon penanda pada kartu peluang.'}</p>
 ${alternatives.map(([x,n])=>`<button data-expand="${esc(x)}">${esc(x)} (${n})</button>`).join('')}
 <button class="primary" id="reset">${hasFilters?'Hapus semua filter':'Jelajahi peluang'}</button></div>`
 if($('reset'))$('reset').onclick=()=>{if(hasFilters)reset();else location.hash='jelajah'}
 $('more').hidden=shown.length<=limit
 $('more').textContent='Lihat '+Math.min(12,Math.max(0,shown.length-limit))+' peluang lagi'
}
$('more').onclick=()=>{limit+=12;render(true)}
function reset(){
 kind=tag=stage=q=area=org=age=''
 if(nextSearch){({kind,tag,q,area,org,age}=nextSearch);nextSearch=null}
 $('query').value=q;$('sort').value='fit';render()
}
function navigate(){
 const next=location.hash.slice(1)
 page=Object.hasOwn(titles,next)?next:'jelajah'
 modal.close();picker.close();reset();window.scrollTo(0,0)
}
window.addEventListener('hashchange',navigate)
$('categories').onclick=e=>{const b=e.target.closest('button');if(b){kind=b.dataset.kind;render()}}
$('active').onclick=e=>{
 const k=e.target.closest('button')?.dataset.clear
 if(!k)return
 if(k==='q')q=$('query').value=''
 if(k==='area')area=''
 if(k==='tag')tag=''
 if(k==='stage')stage=''
 if(k==='age')age=''
 if(k==='org')org=''
 render()
}
$('search').onsubmit=e=>{e.preventDefault();q=$('query').value.trim();$('query').blur();render();$('categories').scrollIntoView()}
$('query').oninput=()=>{q=$('query').value.trim();render()}
$('sort').onchange=()=>render()
function save(i,status,extra={}){
 if(status)records[i.id]={...records[i.id],item:i,stage:status,...extra}
 else delete records[i.id]
 write('records',records);render(true)
}
function toggle(i){
 if(records[i.id]&&(records[i.id].stage!==stages[0]||records[i.id].tasks)){
  show(`<h2 id="title">Hapus catatan?</h2><p>Catatan dan tugas untuk ${esc(i.title)} juga akan terhapus.</p><button class="primary" id="remove">Hapus catatan</button><button class="other" id="cancel">Batal</button>`)
  $('remove').onclick=()=>{save(i,null);modal.close();notify('Catatan dihapus')}
  $('cancel').onclick=()=>modal.close();return
 }
 const next=records[i.id]?null:stages[0];save(i,next);modal.close()
 notify(next?'Peluang disimpan di perangkat ini':'Dihapus dari simpanan')
 document.querySelector('[data-save="'+i.id+'"]')?.focus({preventScroll:true})
}
function plan(i){
 const r=records[i.id]||{}
 const tasks=structuredClone(r.tasks||initial(i))
 show(`<h2 id="title">Siapkan lamaran</h2><p>${esc(i.title)}</p>
 <form id="taskForm"><label>Tanggal target pribadi<input type="date" id="target" value="${r.target||''}"></label>
 <label>Catatan<textarea id="notes" rows="3" maxlength="2000" placeholder="Misalnya, minta rekomendasi dosen">${esc(r.notes)}</textarea></label>
 <h3>Tugas persiapan</h3><p class="sub">Daftar ini bisa kamu sesuaikan dengan syarat resmi.</p>
 <div id="checklist"></div><div class="add"><input id="task" aria-label="Nama tugas" placeholder="Tambah tugas" maxlength="120"><button type="button" id="add">Tambah</button></div>
 <button class="primary">Simpan rencana</button></form>`)
 function draw(){
  const n=tasks.filter(t=>t.done).length
  $('checklist').innerHTML=`<div class="meter"><progress value="${n}" max="${tasks.length||1}"></progress>${n}/${tasks.length}</div>`+tasks.map((t,n)=>`<div><label><input type="checkbox" data-task="${n}" ${t.done?'checked':''}>${esc(t.text)}</label><button type="button" aria-label="Hapus tugas ${n+1}" data-delete="${n}">${icon('close')}</button></div>`).join('')
 }
 draw()
 $('checklist').onchange=e=>{const n=e.target.dataset.task;tasks[n].done=e.target.checked;draw();modal.querySelector('[data-task="'+n+'"]').focus()}
 $('checklist').onclick=e=>{const b=e.target.closest('button');if(b){tasks.splice(+b.dataset.delete,1);draw()}}
 function add(){
  if(!$('task').value.trim())return
  tasks.push({text:$('task').value.trim(),done:false});$('task').value='';draw()
 }
 $('add').onclick=()=>{add();$('task').focus()}
 $('task').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}}
 $('taskForm').onsubmit=e=>{
  e.preventDefault();add()
  save(i,!r.stage||r.stage==='Tersimpan'?'Persiapan':r.stage,{notes:$('notes').value,target:$('target').value,tasks})
  modal.close();notify('Rencana disimpan di Lamaran.')
 }
}
function plain(html){
 const box=document.createElement('template')
 box.innerHTML=String(html||'').replace(/<\/(li|p)>|<br\s*\/?>/gi,'\n')
 return box.content.textContent.trim().replace(/\n\s*\n/g,'\n')
}
async function requirements(i){
 const area=$('jobText')
 try{
  const j=await json(endpoint(i.board)+'/'+i.id.slice(2))
  if(!j.active||j.visibility!=='PUBLIC'||j.location?.country!=='id')throw Error()
  const sections=j.jobAd?.sections
  const qualifications=plain(sections?.qualifications?.text)
  const duties=plain(sections?.jobDescription?.text)
  area.innerHTML=[['Kualifikasi',qualifications],['Tanggung jawab',duties]].filter(([,s])=>s).map(([t,s])=>`<details><summary>${t}</summary><p>${esc(s)}</p></details>`).join('')||'Cek rincian di situs penyedia.'
 }catch{area.textContent='Detail belum tersedia. Cek kembali status posisi di sumber resmi.'}
}
function details(i){
 const r=records[i.id],outdated=i.board&&!jobs.some(x=>x.id===i.id)
 const day=r?.target||i.end
 show(`${stamp(i)}<h2 id="title">${esc(i.title)}</h2>${meta(i)}${deadline(i)}
 <p>${esc(i.description)}</p>${i.id.startsWith('sr')?'<div id="jobText">Memuat kualifikasi…</div>':''}
 <p class="sub">${outdated?'Posisi ini tidak muncul pada daftar terbaru. ':''}Sumber ${esc(new URL(i.url).hostname)} · Diperiksa ${date(i.checked)}. Cek jadwal di sumber resmi.</p>
 <a class="primary" rel="noopener noreferrer" href="${esc(i.url)}">Buka sumber resmi</a>
 <button class="other" id="plan">${icon('list')}${r?.tasks?'Edit rencana':'Siapkan lamaran'}</button>
 ${r?.notes?`<p class="note">${esc(r.notes)}</p>`:''}
 ${day&&days(day)>=0?`<a class="other" rel="noopener noreferrer" href="${esc(calendar(i,day,r?.target?'Target pribadi':'Batas daftar'))}">${icon('calendar')}Google Kalender · ${date(day)}</a>`:''}
 <label>Status di perangkat ini<select id="change">${!r?'<option value="">Belum disimpan</option>':''}${opts(stages,r?.stage)}</select></label>
 <button class="other" id="toggle">${icon('bookmark')}${r?'Hapus dari simpanan':'Simpan peluang'}</button>`)
 $('toggle').onclick=()=>toggle(i)
 $('plan').onclick=()=>plan(i)
 $('change').onchange=e=>{save(i,e.target.value);modal.close();notify('Status diperbarui')}
 if($('jobText'))requirements(i)
}
function tray(){
 const t=$('compareTray')
 t.hidden=!compare.length
 t.innerHTML=`<span>${compare.length}/3 dipilih</span><button id="viewCmp" ${compare.length<2?'disabled':''}>Bandingkan</button><button class="square" id="clearCmp" aria-label="Batal membandingkan">${icon('close')}</button>`
 $('clearCmp').onclick=()=>{compare=[];tray();render(true)}
 $('viewCmp').onclick=()=>{
  show(`<h2 id="title">Bandingkan peluang</h2><div class="comparison"><table><thead><tr>${compare.map(c=>`<th><button data-detail="${c.id}">${esc(c.title)}</button></th>`).join('')}</tr></thead><tbody>${[['Penyelenggara',i=>i.org],['Lokasi',i=>i.area],['Kategori',i=>i.kind],['Profil',i=>i.tags.join(' · ')],['Batas daftar',i=>i.end?date(i.end):'Cek sumber'],['Status',i=>records[i.id]?.stage||'Belum disimpan']].map(([k,get])=>`<tr><th colspan="${compare.length}">${k}</th></tr><tr>${compare.map(c=>`<td>${esc(get(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)
  modal.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>details(compare.find(i=>i.id===b.dataset.detail)))
 }
}
$('results').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.expand){goArea(b.dataset.expand);return}
 const i=shown.find(x=>x.id===(b.dataset.save||b.dataset.id||b.dataset.cmp))
 if(!i)return
 if(b.dataset.cmp){
  if(compare.some(x=>x.id===i.id))compare=compare.filter(x=>x.id!==i.id)
  else if(compare.length<3)compare.push(i)
  else return notify('Maksimal tiga peluang. Batalkan satu pilihan dulu.')
  tray();render(true);document.querySelector('[data-cmp="'+i.id+'"]')?.focus({preventScroll:true})
 }else if(b.dataset.save)toggle(i);else details(i)
}
$('results').onchange=e=>{
 const id=e.target.dataset.status
 if(id){save(shown.find(i=>i.id===id),e.target.value);notify('Status diperbarui')}
}
$('filters').onclick=()=>{
 let currentArea=area
 const tags=[...new Set(pool().flatMap(i=>i.tags))].sort()
 const orgs=[...new Set(pool().map(i=>i.org))].sort()
 show(`<h2 id="title">Filter peluang</h2><form id="advanced">
 <label>Lokasi<button id="region" class="selectArea" type="button">${esc(area||'Semua lokasi')}</button></label>
 <label>Jenis kerja, peserta, atau format<select id="label"><option value="">Semua pilihan</option>${opts(tags,tag)}</select></label>
 <label>Penyelenggara<select id="company"><option value="">Semua penyelenggara</option>${opts(orgs,org)}</select></label>
 <label>Waktu terbit<select id="age"><option value="">Kapan saja</option>${[1,7,30].map(x=>`<option value="${x}" ${Number(age)===x?'selected':''}>${x} hari terakhir</option>`).join('')}</select></label>
 ${!publicPage()?`<label>Status<select id="phase"><option value="">Semua status</option>${opts(page==='lamaran'?stages.slice(1):stages,stage)}</select></label>`:''}
 <button class="primary">Terapkan filter</button><button type="button" id="clean" class="other">Hapus semua filter</button></form>`)
 $('region').onclick=()=>pick(currentArea,x=>{currentArea=x;$('region').textContent=x||'Semua lokasi'})
 $('advanced').onsubmit=e=>{
  e.preventDefault();area=currentArea;tag=$('label').value;org=$('company').value;age=$('age').value;stage=$('phase')?.value||'';modal.close();render()
 }
 $('clean').onclick=()=>{reset();modal.close()}
}
$('prefs').onclick=()=>{
 let city=profile.area||''
 show(`<h2 id="title">Preferensi saya</h2><p>Utamakan peluang sesuai minatmu.</p><form id="personal"><div class="grid">${categories.map(k=>`<label><input type="checkbox" value="${k}" ${profile.kinds?.includes(k)?'checked':''}>${k}</label>`).join('')}</div>
 <label>Lokasi pilihan<button type="button" class="selectArea" id="city">${esc(city||'Semua lokasi')}</button></label>
 <label>Minat atau jenjang<input id="interest" maxlength="64" placeholder="Misalnya Java atau S1" value="${esc(profile.word)}"></label>
 <p class="sub">Preferensi, catatan, dan status lamaran disimpan di perangkat ini.</p><button class="primary">Simpan preferensi</button></form>`)
 $('city').onclick=()=>pick(city,x=>{city=x;$('city').textContent=city||'Semua lokasi'})
 $('personal').onsubmit=e=>{
  e.preventDefault();profile={kinds:[...modal.querySelectorAll('input:checked')].map(x=>x.value),area:city,word:$('interest').value.trim()}
  write('profile',profile);modal.close();$('sort').value='fit';render();notify('Rekomendasi diperbarui')
 }
}
const boards=['xendit','agoda',...Object.keys(sources)]
function mix(items){
 const groups=boards.map(b=>items.filter(i=>i.board===b).sort((a,b)=>(b.published||'').localeCompare(a.published||''))).sort((a,b)=>(b[0]?.published||'').localeCompare(a[0]?.published||''))
 const result=new Map()
 while(groups.some(x=>x.length))for(const g of groups)if(g.length){const i=g.shift();result.set(i.id,i)}
 return [...result.values()]
}
async function sync(){
 if(pending)return
 pending=true
 $('sync').textContent='Memeriksa lowongan terbaru…'
 const results=await Promise.allSettled(boards.map(async b=>sources[b]?fetchBoard(b):fromBoard(b,(await json('https://boards-api.greenhouse.io/v1/boards/'+b+'/jobs')).jobs)))
 jobs=mix(results.flatMap((r,i)=>r.status==='fulfilled'?r.value:jobs.filter(j=>j.board===boards[i])))
 write('jobs2',jobs);pending=false
 const ok=results.filter(x=>x.status==='fulfilled').length
 if(ok===boards.length)write('checked2',Date.now())
 $('sync').textContent=ok===boards.length?'10 sumber rekrutmen diperbarui. Program lainnya dikurasi pada 21 Desember 2026.':`${ok} dari 10 sumber diperbarui. Sumber lain menggunakan salinan terakhir.`
 render(true)
}
async function start(){
 const cached=read('jobs2',null)
 try{jobs=mix(cached??[...expand(await json('./openings.json')),...await json('./jobs.json')])}catch{jobs=[]}
 navigate()
 if(!jobs.length||!cached||Date.now()-read('checked2',0)>21600000)sync()
 else $('sync').textContent='Menggunakan salinan lowongan terbaru di perangkat. Lihat tanggal pemeriksaan di detail.'
 window.addEventListener('online',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){render(true);if(Date.now()-read('checked2',0)>21600000)sync()}})
}
start()
