import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {initial,agenda,calendar} from '../dist/plans.mjs'
import {expand,locate} from '../dist/regions.mjs'
import {fromBoard} from '../dist/core.mjs'
const item={kind:'Beasiswa',title:'Beasiswa',end:'2027-01-02',url:'https://example.org/'}
test('Daftar tugas tiap lamaran berdiri sendiri',()=>{
 const tasks=initial(item)
 tasks[0].done=true
 assert.equal(initial(item)[0].done,false)
 assert.notDeepEqual(initial(item),initial({kind:'Magang'}))
})
test('Urutan agenda, status akhir dan kalender lintas tahun',()=>{
 const rec={stage:'Persiapan',target:'2026-12-31',item}
 assert.deepEqual(agenda([rec]).map(x=>x.day),[rec.target,item.end])
 assert.equal(agenda([{...rec,stage:'Seleksi'}]).length,1)
 assert.equal(agenda([{...rec,stage:'Diterima'}]).length,0)
 assert.equal(new URL(calendar(item,rec.target,'Target')).searchParams.get('dates'),'20261231/20270101')
})
test('Salinan data rekrutmen memiliki identitas unik dan tautan sumber',()=>{
 const a=expand(JSON.parse(readFileSync(new URL('../dist/openings.json',import.meta.url))))
 assert.ok(a.length>0)
 assert.equal(new Set(a.map(x=>x.id)).size,a.length)
 for(const i of a){
  assert.ok(i.org&&i.title&&locate(i.area))
  assert.equal(new URL(i.url).origin,'https://jobs.smartrecruiters.com')
 }
})
test('Greenhouse menerima kota Indonesia di luar daftar lama',()=>{
 const j={id:14,location:{name:'Baubau, Indonesia'},title:'Guru',absolute_url:'https://job-boards.greenhouse.io/xendit/jobs/14'}
 assert.equal(fromBoard('xendit',[j])[0].area,'Baubau')
})
