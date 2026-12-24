import assert from 'node:assert/strict';
import {test} from 'node:test';
import {clubNameShape} from '../hunter-clubs.mjs';
test('name form format accepts fantasy labels and rejects obvious contact data or unsupported characters',()=>{
 for(const v of ['Moon Raven','Frost-Guard',"O'Moon",'Seeker 42','Scunthorpe','Assassin','Sussex',' Emberfang ']) assert.equal(clubNameShape(v,'player'),true,v);
 for(const v of ['a',null,'1123','Five12345','test@example.invalid','@name','http://example.invalid','2__name','é','Bad\nName','Bad\n','Two  Words','a'.repeat(25),'a'.repeat(23)+'!']) assert.equal(clubNameShape(v,'player'),false,String(v));
 assert.equal(clubNameShape('AB','club'),false);
 assert.equal(clubNameShape('ABC','club'),true);
 assert.equal(clubNameShape('a'.repeat(32),'club'),true);
 assert.equal(clubNameShape('a'.repeat(33),'club'),false);
 assert.equal(clubNameShape('Moon','unknown'),false);
});
