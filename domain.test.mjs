import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allowedLocale,isLocale,isUuid,validateRequest,canOpenDesk,percentage,localField} from '../lib/domain.ts';
const valid={type:'11111111-1111-1111-1111-111111111111',subject:' Housing ',description:' Help please ',priority:'normal'};
test('locale and bilingual content',()=>{assert.equal(allowedLocale('ru'),'ru');assert.equal(allowedLocale('invalid'),'en');assert.equal(isLocale('en'),true);assert.equal(localField({name_en:'Housing',name_ru:'Жильё'},'name','ru'),'Жильё')});
test('request validation trims and accepts valid fields',()=>assert.deepEqual(validateRequest(valid),{type:valid.type,subject:'Housing',description:'Help please',priority:'normal'}));
test('request validation rejects malformed UUIDs, blank text, oversized text and bad priority',()=>{for(const invalid of [{type:'bad'},{subject:'   '},{subject:'x'.repeat(121)},{description:''},{description:'x'.repeat(4001)},{priority:'admin'}])assert.equal(validateRequest({...valid,...invalid}),null);assert.equal(isUuid(valid.type),true)});
test('desk visibility is restricted to agent and admin',()=>{assert.equal(canOpenDesk('agent'),true);assert.equal(canOpenDesk('admin'),true);assert.equal(canOpenDesk('employee'),false);assert.equal(canOpenDesk('content_editor'),false)});
test('onboarding progress handles empty and bounded values',()=>{assert.equal(percentage(0,0),0);assert.equal(percentage(3,8),38);assert.equal(percentage(12,8),100);assert.equal(percentage(-1,8),0)});
