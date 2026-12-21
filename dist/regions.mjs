import names from './places.mjs'
export const clean=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
export const locations=Object.entries(names).map(([code,value])=>{
 const name=value.trim()
 return {name,code,prov:names[code.slice(0,2)],short:name.replace(/^(?:Kabupaten|Kota)(?: Administrasi)? /,'')}
})
const alias={sultra:'Sulawesi Tenggara',sulut:'Sulawesi Utara',sulsel:'Sulawesi Selatan',sulteng:'Sulawesi Tengah',sulbar:'Sulawesi Barat',jabar:'Jawa Barat',jateng:'Jawa Tengah',jatim:'Jawa Timur',sumut:'Sumatera Utara',sumsel:'Sumatera Selatan',sumbar:'Sumatera Barat',ntb:'Nusa Tenggara Barat',ntt:'Nusa Tenggara Timur',diy:'DI Yogyakarta',jogja:'Yogyakarta',jakarta:'DKI Jakarta',jaksel:'Jakarta Selatan',jakpus:'Jakarta Pusat',jakbar:'Jakarta Barat',jaktim:'Jakarta Timur',jakut:'Jakarta Utara',westjava:'Jawa Barat',southjakarta:'Jakarta Selatan',centraljakarta:'Jakarta Pusat',northjakarta:'Jakarta Utara',eastjakarta:'Jakarta Timur',westjakarta:'Jakarta Barat',southtangerang:'Tangerang Selatan',kebonjeruk:'Jakarta Barat',mampangprapatan:'Jakarta Selatan',bintaro:'Tangerang Selatan',solo:'Surakarta',serpongsubdistrict:'Tangerang Selatan',bsdtangerang:'Tangerang Selatan',southkuta:'Badung',kuta:'Badung',kutaselatan:'Badung',badungseminyak:'Badung',ubud:'Gianyar',lagoi:'Bintan',teluksebong:'Bintan',bogorbarat:'Kota Bogor',cikarang:'Kabupaten Bekasi',cikarangselatan:'Kabupaten Bekasi',kecamatancikarangutara:'Kabupaten Bekasi',westkarawang:'Karawang',telukambon:'Kota Ambon',pujut:'Lombok Tengah',lombok:'Nusa Tenggara Barat',bangkabelitung:'Kepulauan Bangka Belitung',gunungsugih:'Lampung Tengah',wtsidenreng:'Sidenreng Rappang',labuhanmaringgai:'Lampung Timur',purwokerto:'Banyumas',bengkalissubdistrict:'Bengkalis',bengkalisduri:'Bengkalis',duri:'Bengkalis',kampartapung:'Kampar'}
const byName=new Map(locations.map(l=>[clean(l.name),l]))
const byCity=new Map(locations.filter(l=>l.code.includes('.')).map(l=>[clean(l.short),l]))
const key=s=>clean(alias[clean(s)]||s)
export function locate(s){return byName.get(key(s))||byCity.get(key(s))}
export function findPlaces(q){
 const k=key(q)
 return locations.filter(x=>clean(x.name).includes(k)||clean(x.prov).includes(k)).sort((a,b)=>Number(clean(b.short)===k)-Number(clean(a.short)===k)||a.code.length-b.code.length||a.name.localeCompare(b.name,'id'))
}
export function regional(i,area){
 if(!area||i.area===area)return true
 const target=locate(area),city=locate(i.area)
 if(!target||!city)return false
 if(target.code.length===2)return target.name===city.prov
 if(clean(i.area)===clean(target.short)&&byCity.get(clean(target.short))?.prov===target.prov)return true
 return city.code===target.code
}
export const sources={Grab:'Grab',BoschGroup:'Bosch',AccorHotel:'Accor',Cermaticom:'Cermati.com',CarousellGroup:'Carousell Group',Agriaku:'AgriAku',AveryDennison:'Avery Dennison',LouisDreyfusCompany:'Louis Dreyfus Company'}
const labels={'Full-time':'Penuh waktu','Part-time':'Paruh waktu','Contract':'Kontrak','Intern':'Magang','Internship':'Magang','Entry Level':'Pemula','Mid-Senior Level':'Berpengalaman','Associate':'Associate','Executive':'Eksekutif','Director':'Direktur'}
export function convertPost(p,board){
 const loc=p.location
 if(!Object.hasOwn(sources,board)||p.company?.identifier!==board||p.visibility!=='PUBLIC'||loc?.country!=='id'||!loc.city||!/^\d{10,20}$/.test(p.id)||!p.name||!Number.isFinite(Date.parse(p.releasedDate)))return null
 const area=loc.city.trim().replace(/,$/,'').replace(/^KOTA BANDUNG$|^BANDUNG$/,'Bandung')
 const tags=[...new Set([labels[p.typeOfEmployment?.label],labels[p.experienceLevel?.label],loc.remote?'Daring':loc.hybrid?'Hibrida':''].filter(Boolean))]
 const org=sources[board],kind=tags.includes('Magang')||/\b(intern|internship|magang)\b/i.test(p.name)?'Magang':'Lowongan'
 const title=p.name.trim(),dept=p.department?.label||p.function?.label||''
 const lat=Number(loc.latitude),lng=Number(loc.longitude)
 return {id:'sr'+p.id,title,area,kind,board,org,tags,dept,description:dept?'Bidang pekerjaan: '+dept+'.':'Lihat rincian posisi di situs rekrutmen.',published:p.releasedDate.slice(0,10),checked:new Date().toISOString().slice(0,10),url:'https://jobs.smartrecruiters.com/'+board+'/'+p.id,...(lat>=-11.5&&lat<=6.5&&lng>=94.5&&lng<141.5?{lat,lng}:{})}
}
export const endpoint=b=>'https://api.smartrecruiters.com/v1/companies/'+b+'/postings'
export async function json(url){
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000)
 try{
  const r=await fetch(url,{credentials:'omit',signal:ctl.signal})
  if(!r.ok)throw Error('HTTP '+r.status)
  return await r.json()
 }finally{clearTimeout(t)}
}
export async function fetchBoard(board){
 const out=[]
 for(let offset=0;offset<500;offset+=100){
  const page=await json(endpoint(board)+'?country=id&limit=100'+(offset?'&offset='+offset:''))
  if(!Array.isArray(page.content)||page.offset!==offset)throw Error('Format sumber berubah')
  out.push(...page.content.map(p=>convertPost(p,board)).filter(Boolean))
  if(offset+page.content.length>=page.totalFound||!page.content.length)break
 }
 return out
}
export function expand(snapshot){
 return snapshot.rows.map(([id,title,area,kind,board,tags,dept,published,lat,lng])=>({
  id:'sr'+id,title,area,kind,board,tags,dept,published,lat,lng,org:sources[board],checked:snapshot.checked,
  description:dept?'Bidang pekerjaan: '+dept+'.':'Lihat rincian posisi di situs rekrutmen.',url:'https://jobs.smartrecruiters.com/'+board+'/'+id
 }))
}
