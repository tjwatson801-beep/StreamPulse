const assert=require('node:assert/strict');
const {validateSettings}=require('../dist-electron/settingsValidation');
const saved={username:'sample',connectionProvider:'tikfinity',autoConnectLive:true,likesTopCount:5};
assert.deepEqual(validateSettings(saved),{...saved,connectionProvider:'direct'});
assert.equal(saved.connectionProvider,'tikfinity');
assert.throws(()=>validateSettings({...saved,connectionProvider:42}));
assert.deepEqual(validateSettings({username:'sample'}),{username:'sample'});
const asar=require('@electron/asar');
for(const archive of process.argv.slice(2)){
  const files=asar.listPackage(archive);
  const relevant=files.filter(f=>!f.includes('node_modules')&&/\.(js|json|html|css|map)$/i.test(f));
  assert(relevant.length>10);
  for(const f of relevant){
    assert(!/tikfinity/i.test(f),f);
    const content=asar.extractFile(archive,f.slice(1)).toString();
    assert(!/tikfinity|direct tiktok.{0,20}experimental/i.test(content),f);
  }
  const renderer=relevant.filter(f=>/[\\/]dist[\\/]assets.*\.js$/.test(f)).map(f=>asar.extractFile(archive,f.slice(1)).toString()).join('');
  assert(renderer.includes('Direct TikTok') && renderer.includes('Gift Diamonds'));
  console.log('PASS Direct-only packaged renderer and main',archive);
}
console.log('PASS legacy settings migration');