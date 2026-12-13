const { spawn } = require('node:child_process');
const services = ['auth-service','user-service','client-service','product-service','campaign-service','offer-service','response-service','notification-service','analytics-service'];
const children = services.map((name) => spawn('npm', ['run','start',`--workspace=@bank/${name}`], { stdio:'inherit', shell: process.platform === 'win32' }));
function stop() { for (const child of children) if (!child.killed) child.kill('SIGTERM'); }
process.on('SIGINT', stop); process.on('SIGTERM', stop);
children.forEach((child) => child.on('exit', (code) => { if (code && code !== 0) { stop(); process.exitCode = code; } }));
