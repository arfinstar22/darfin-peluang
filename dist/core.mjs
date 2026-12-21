import {regional,locate} from './regions.mjs'
export function days(end, now = new Date()) {
  if (!end) return null
  const today = new Date(+now + 7 * 3600000).toISOString().slice(0,10)
  return (Date.parse(end) - Date.parse(today)) / 86400000
}
function matches(item, q = '') {
  const haystack = [item.title,item.org,item.kind,item.area,locate(item.area)?.prov,item.description,...item.tags].join(' ').toLowerCase()
  return q.toLowerCase().trim().split(/\s+/).every(w=>haystack.includes(w))
}
export function score(item,p={}) {
  return (p.kinds?.includes(item.kind)?4:0)+(p.area&&regional(item,p.area)?5:0)+(p.word && matches(item,p.word)?3:0)
}
export function filter(list,opts={},now=new Date()) {
  const {q,area,kind,saved,order,tag,profile}=opts
  const result=list.filter(i=> (saved||days(i.end,now)>=0) && (!kind||i.kind===kind) &&
    regional(i,area) && (!tag||i.tags.includes(tag)) && matches(i,q))
  if(order==='date') result.sort((a,b)=>(a.end||'9999').localeCompare(b.end||'9999'))
  if(order==='new') result.sort((a,b)=>(b.published||'').localeCompare(a.published||''))
  if(order==='name') result.sort((a,b)=>a.title.localeCompare(b.title,'id'))
  if(order==='fit') result.sort((a,b)=>score(b,profile)-score(a,profile))
  return result
}
export function fromBoard(board,jobs) {
  return jobs.flatMap(j=>{
    const url='https://job-boards.greenhouse.io/'+board+'/jobs/'+j.id
    if(!Number.isSafeInteger(j.id)||j.absolute_url!==url || !j.title) return []
    const city=j.location?.name?.split(';').map(s=>s.trim()).find(s=>/^Indonesia$/i.test(s)||!!locate(s.replace(/,\s*Indonesia$/i,'')))
    if(!city || /relocat(e|ion) (to|in) (Bangkok|Singapore)/i.test(j.title)) return []
    const org=board==='agoda'?'Agoda':'Xendit'
    return [{id:board+j.id,org,title:j.title,area:city.split(',')[0].replace(/^Indonesia$/i,'Nasional'),
      kind:/\bintern(ship)?\b/i.test(j.title)?'Magang':'Lowongan',url,tags:['Karier',org==='Agoda'?'Pariwisata':'Finansial'],
      description:'Posisi di '+org+' dengan pilihan penempatan di Indonesia. Cek tanggung jawab, pengalaman yang diminta, serta bahasa kerja di halaman rekrutmen.',
      end:j.application_deadline?new Date(Date.parse(j.application_deadline)+25200000).toISOString().slice(0,10):null,
      board,checked:new Date().toISOString().slice(0,10)}]
  })
}
