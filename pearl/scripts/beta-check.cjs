const {spawnSync}=require('node:child_process');
const path=require('node:path');
const result=spawnSync(require('electron'),[path.join(__dirname,'..','tests','beta-main-smoke.cjs')],{encoding:'utf8',windowsHide:true,timeout:180000,env:{...process.env,STREAMPULSE_TEST_PACKAGE:process.env.STREAMPULSE_TEST_PACKAGE || path.join(__dirname,'..','release-pearl-beta5','win-unpacked','resources','app.asar')}});
process.stdout.write(result.stdout||'');process.stderr.write(result.stderr||'');
if(result.error||result.status!==0||!(result.stdout||'').includes('Beta packaged main passed:')){console.error(result.error||'Packaged Pearl Beta test did not report completion.');process.exit(1);}