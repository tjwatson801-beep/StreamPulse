const assert = require('node:assert/strict');
const {Analytics,roomSignal} = require('../dist-electron/analytics');
const {AnalyticsStore} = require('../dist-electron/analyticsStore');
const {TikFinityProvider} = require('../dist-electron/providers/TikFinityProvider');
const {DirectTikTokProvider} = require('../dist-electron/providers/DirectTikTokProvider');
const fs = require('node:fs');
const path = require('node:path');
const {EventEmitter} = require('node:events');

async function test(){
  const a = new Analytics();
  a.start('A',0);
  for(let i=0;i<120;i++) a.event({type:'Chat',user:i%2?'@Fan':'fan'},1);
  a.event({type:'Gift',comboComplete:false,count:3});
  a.event({type:'Gift',comboComplete:true,count:5});
  a.event({type:'Like',likeCount:7,totalLikeCount:123});
  a.event({type:'Follow'});
  a.event({type:'Join'});
  assert.equal(a.snapshot(1).viewers,null);
  assert.equal(a.snapshot(1).rate,120);
  assert.deepEqual([a.current.chatters,a.current.gifts,a.current.likes,a.current.follows],[1,5,7,1]);
  for(const raw of [null,'',-1,3.5,true,'bad']) assert.equal(roomSignal('roomuser',{viewerCount:raw}),undefined);
  a.signal({viewers:0},100);
  assert.equal(a.snapshot(101).viewers,0);
  a.signal({viewers:30},10100);
  a.pause(30100);
  assert.equal(a.current.area/a.current.coverage,20);
  a.start('A',40100);
  assert.equal(a.current.chats,120);
  assert.equal(a.snapshot(40100).viewers,null);
  a.signal({viewers:10},40100);
  assert.equal(a.snapshot(100100).viewers,null);
  assert.equal(a.snapshot(110100).rate,0);
  assert.equal(a.current.coverage,90000);
  a.start('B',120100);
  assert.equal(a.history[0].peak,30);
  assert.equal(a.current.chats,0);
  const signals=[];
  const tik = new TikFinityProvider();
  tik.analytics = s=>signals.push(s);
  tik.handle({event:'roomUser',data:{viewerCount:15}});
  tik.handle({event:'share',data:{}});
  await tik.disconnect();
  const fake = Object.assign(new EventEmitter(),{connect:async()=>({roomId:'B'}),disconnect:async()=>{}});
  const direct = new DirectTikTokProvider(()=>{},async()=>fake);
  direct.analytics = s=>signals.push(s);
  await direct.connect('host');
  fake.emit('roomUser',{total:'25',totalUser:'5000'});
  fake.emit('share',{});
  await direct.disconnect();
  fake.emit('roomUser',{total:'90'});
  assert.deepEqual(signals,[{viewers:15},{share:true},{viewers:25},{share:true}]);
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pearl-test-'));
  try {
    const store=new AnalyticsStore(dir);
    store.start(); store.event({type:'Chat',user:'private_handle'}); store.save();
    assert.equal(new AnalyticsStore(dir).history[0].chats,1);
    const file=path.join(dir,'live-analytics.json');
    assert(!fs.readFileSync(file,'utf8').includes('private_handle'));
    for(let i=0;i<32;i++){ store.start(); store.finish(); }
    assert.equal(new AnalyticsStore(dir).history.length,30);
    fs.writeFileSync(file,'invalid');
    const damaged=new AnalyticsStore(dir);
    damaged.save(); assert(damaged.warning); assert.equal(fs.readFileSync(file,'utf8'),'invalid');
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
  console.log('Analytics passed');
}
test().catch(e=>{console.error(e);process.exitCode=1});
