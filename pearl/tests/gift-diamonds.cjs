const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {AnalyticsStore}=require('../dist-electron/analyticsStore');
const {TikToolProvider}=require('../dist-electron/providers/TikToolProvider');
const {normalizeDirectEvent}=require('../dist-electron/providers/directEvents');
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pearl-diamonds-'));
const a=new AnalyticsStore(dir);
function feed(){
  const decoder=new TikToolProvider('');
  decoder.onEvent(e=>a.event(e));
  return (id,value,end=1,count=3,type=1)=>decoder.handle(normalizeDirectEvent('gift',{
    common:{msgId:id},user:{displayId:'fan'},giftId:7,repeatCount:count,repeatEnd:end,
    giftDetails:{type,diamondCount:value,name:'Test'}
  }));
}
let gift=feed();
a.start('one',1,true);
gift('1',25,0);
assert.equal(a.current.giftDiamonds,0);
gift('1','25');
assert.equal(a.current.giftDiamonds,75);
a.pause();
a.start('one',2,true);
gift=feed();
gift('1',25);
gift('2',5,0,1,2);
assert.equal(a.current.giftDiamonds,80);
assert.equal(a.current.gifts,4);
[undefined,0,-5,2.2,true,Number.MAX_SAFE_INTEGER].forEach((v,i)=>gift('missing'+i,v));
assert.equal(a.current.unknownGiftUnits,18);
assert.equal(a.current.giftDiamonds,80);
a.start('two',3,true);
assert.equal(a.current.giftDiamonds,0);
const saved=new AnalyticsStore(dir);
assert.equal(saved.history[0].giftDiamonds,80);
assert.equal(saved.history[0].unknownGiftUnits,18);
a.start('other',4);
assert.equal(a.current.giftDiamonds,null);
console.log('PASS Direct gift values, combos, replay, missing data, history and session boundaries');
