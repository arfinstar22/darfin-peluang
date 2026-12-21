import test from 'node:test'
import assert from 'node:assert/strict'
import {filter,days,fromBoard,score} from '../dist/core.mjs'
const a={id:'1',title:'Teknik Informatika',org:'Esa Unggul',area:'Nasional',kind:'Beasiswa',end:'2027-01-16',tags:['S1'],description:'Pendidikan'}
test('Batas hari WIB inklusif',()=>{
 assert.equal(days(a.end,new Date('2027-01-16T16:59:00Z')),0)
 assert.equal(days(a.end,new Date('2027-01-16T17:00:00Z')),-1)
 assert.equal(days(null),null)
})
test('Kombinasi kueri, daerah, dan kategori',()=>{
 assert.equal(filter([a],{q:'S1 TEKNIK',kind:'Beasiswa',area:'Nasional'},new Date('2027-01-10')).length,1)
 assert.equal(filter([a],{q:'S1',area:'Jakarta'},new Date('2027-01-10')).length,0)
 assert.equal(filter([a],{},new Date('2027-01-17')).length,0)
 assert.equal(filter([a],{saved:true},new Date('2027-01-17')).length,1)
})
test('Tautan nonresmi dan penempatan luar negeri disisihkan',()=>{
 const job={id:12,title:'IT Intern',location:{name:'Jakarta, Indonesia; Singapore'},absolute_url:'https://job-boards.greenhouse.io/xendit/jobs/12'}
 assert.equal(fromBoard('xendit',[job])[0].kind,'Magang')
 assert.deepEqual(fromBoard('xendit',[{...job,absolute_url:'https://example.org'},{...job,location:{name:'Singapore'}}]),[])
})
test('Minat dan jenjang memengaruhi urutan',()=>assert.ok(score(a,{kinds:['Beasiswa'],word:'S1'})>score(a,{kinds:['Magang']})))
import {catalog,categories} from '../dist/catalog.mjs'
import {readFileSync} from 'node:fs'
test('Data awal, sumber, dan kategori',()=>{
 const records=[...catalog,...JSON.parse(readFileSync(new URL('../dist/jobs.json',import.meta.url)))]
 assert.equal(new Set(records.map(i=>i.id)).size,records.length)
 assert.deepEqual(new Set(records.map(i=>i.kind)),new Set(categories))
 for(const i of records){
  assert.equal(new URL(i.url).protocol,'https:')
  assert.ok(i.title && i.tags.length && i.description && i.checked)
  if(i.end) assert.ok(Number.isFinite(days(i.end)))
 }
})
test('Tenggat terdekat didahulukan, direktori tetap tersedia',()=>{
 const sorted=filter(catalog,{order:'date'},new Date('2026-12-21'))
 assert.equal(sorted[0].id,'unmute')
 assert.equal(sorted.at(-1).end,null)
})
