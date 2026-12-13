const { spawn } = require('node:child_process');
const commands = [
  ['npm',['run','start:services']],
  ['npm',['run','start:consumer']],
  ['npm',['run','start:api']],
];
const children = commands.map(([cmd,args]) => spawn(cmd,args,{stdio:'inherit',shell:process.platform==='win32'}));
function stop(){ for(const c of children) if(!c.killed)c.kill('SIGTERM'); }
process.on('SIGINT',stop); process.on('SIGTERM',stop);
children.forEach(c=>c.on('exit',code=>{if(code && code!==0){stop();process.exitCode=code;}}));
