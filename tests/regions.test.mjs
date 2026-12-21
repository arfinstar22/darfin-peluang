import {test} from 'node:test'
import assert from 'node:assert/strict'
import {locations,locate,regional,findPlaces,convertPost} from '../dist/regions.mjs'
import {filter} from '../dist/core.mjs'
test('38 provinsi dan 514 kabupaten/kota',()=>{
 assert.equal(locations.filter(x=>x.code.length===2).length,38)
 assert.equal(locations.filter(x=>x.code.includes('.')).length,514)
 assert.equal(new Set(locations.map(x=>x.code)).size,552)
})
test('Ejaan lokal dan kabupaten homonim',()=>{
 for(const text of ['Bau-Bau','Bau Bau','Baubau'])assert.equal(findPlaces(text)[0].name,'Kota Baubau')
 assert.equal(findPlaces('sultra')[0].name,'Sulawesi Tenggara')
 assert.equal(findPlaces('bandung').some(x=>x.name==='Kabupaten Bandung'),true)
})
test('Filter provinsi, kabupaten, nasional dan area multibahasa',()=>{
 const i={area:'Kendari',title:'Sales',tags:[]}
 assert.ok(regional(i,'Sulawesi Tenggara'))
 assert.ok(regional(i,'Kota Kendari'))
 assert.ok(!regional(i,'Kota Baubau'))
 assert.ok(!regional({area:'Nasional'},'Kota Baubau'))
 assert.equal(locate('South Jakarta').name,'Kota Administrasi Jakarta Selatan')
 assert.equal(filter([i],{area:'Sulawesi Tenggara',q:'kendari sales'}).length,1)
})
test('API menolak data nonpublik dan luar Indonesia',()=>{
 const j={company:{identifier:'Grab'},location:{country:'id',city:'Jakarta'},id:'744000123456789',name:'IT Intern',visibility:'PUBLIC',releasedDate:'2026-12-21T03:00:00Z'}
 assert.equal(convertPost(j,'Grab').kind,'Magang')
 assert.equal(convertPost({...j,visibility:'PRIVATE'},'Grab'),null)
 assert.equal(convertPost({...j,location:{country:'sg'}},'Grab'),null)
})
