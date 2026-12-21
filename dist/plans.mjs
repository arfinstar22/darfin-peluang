import {days} from './core.mjs'
export const stages=['Tersimpan','Persiapan','Sudah daftar','Seleksi','Diterima','Belum lolos']
export function initial(item){
 const tasks={
  Beasiswa:['Cek syarat dan jalur pendaftaran','Siapkan dokumen akademik','Periksa berkas sebelum dikirim'],
  Kompetisi:['Baca panduan lomba','Tentukan ide atau tim','Siapkan dan periksa karya'],
  Pelatihan:['Pelajari silabus','Pilih jadwal belajar','Cek syarat pendaftaran'],
  Relawan:['Pelajari kegiatan','Cocokkan jadwal dan lokasi','Hubungi koordinator'],
  UMKM:['Baca ketentuan kegiatan','Siapkan profil usaha','Periksa jadwal']
 }
 return (tasks[item.kind]||['Cek kualifikasi dan lokasi','Sesuaikan CV atau portofolio','Periksa berkas lamaran']).map(text=>({text,done:false}))
}
export function agenda(records){
 return Object.values(records).flatMap(r=>{
  if(['Diterima','Belum lolos'].includes(r.stage))return []
  const dates=[]
  if(r.target)dates.push({item:r.item,day:r.target,label:'Target saya'})
  if(r.item.end&&['Persiapan','Tersimpan'].includes(r.stage))dates.push({item:r.item,day:r.item.end,label:'Batas pendaftaran'})
  return dates
 }).sort((a,b)=>a.day.localeCompare(b.day))
}
export function relative(day){
 const n=days(day)
 return n===0?'Hari ini':n<0?'Lewat '+Math.abs(n)+' hari':n===1?'Besok':n+' hari lagi'
}
export function calendar(i,day,label){
 const start=day.replaceAll('-','')
 const next=new Date(Date.parse(day)+86400000).toISOString().slice(0,10).replaceAll('-','')
 return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:label+' · '+i.title,dates:start+'/'+next,details:i.url})
}
