const {spawn,execSync}=require('child_process');
const fs=require('fs');const https=require('https');
function dl(url,file){return new Promise((res,rej)=>{https.get(url,r=>{if(r.statusCode>=300&&r.statusCode<400){dl(r.headers.location,file).then(res,rej);return;}const w=fs.createWriteStream(file);r.pipe(w);w.on('finish',()=>w.close(res));}).on('error',rej);});}
(async()=>{
if(!fs.existsSync('./sync-core')){
await dl('https://github.com/SagerNet/sing-box/releases/download/v1.12.12/sing-box-1.12.12-linux-amd64.tar.gz','core.tar.gz');
execSync('tar -xzf core.tar.gz && mv sing-box-1.12.12-linux-amd64/sing-box ./sync-core && rm -rf sing-box-1.12.12-linux-amd64 core.tar.gz');
}
try{fs.chmodSync('./sync-core',0o755)}catch(e){}
const port=parseInt(process.env.PORT||'8080');
const settings={log:{level:'warn'},inbounds:[{type:'vless',tag:'in',listen:'0.0.0.0',listen_port:port,users:[{uuid:process.env.SYNC_UUID}],transport:{type:'ws',path:process.env.SYNC_PATH}}],outbounds:[{type:'direct',tag:'direct'}]};
fs.writeFileSync('settings.json',JSON.stringify(settings));
const proc=spawn('./sync-core',['run','-c','settings.json'],{stdio:'inherit'});
proc.on('exit',c=>process.exit(c||1));
})();
