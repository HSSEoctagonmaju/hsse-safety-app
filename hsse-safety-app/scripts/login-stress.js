const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const QA=__dirname,SP=path.resolve(QA,'..');const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const DOCS='/home/user/hsse-safety-app/docs';let slow=0;
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(!u.startsWith('/hsse-safety-app/')){r.writeHead(404);return r.end('404')}u=u.slice('/hsse-safety-app'.length);
  if(u==='/drive-config.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  const f=path.join(DOCS,u==='/'?'index.html':u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'application/octet-stream'});return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()}).listen(8786);
const APP='http://localhost:8786/hsse-safety-app/';
const admin=(email,v,col)=>fetch(`${GAS}admin?email=${encodeURIComponent(email)}&v=${encodeURIComponent(v)}${col?'&col='+encodeURIComponent(col):''}`);
(async()=>{const b=await chromium.launch();const errs=[];
 const open=async(dev,url=APP,net)=>{const c=await b.newContext({...dev});await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(dev.userAgent.slice(13,40)+': '+e.message));
   if(net)await p.route(GAS+'**',async r=>{await new Promise(z=>setTimeout(z,net));r.continue()});
   await p.route(/cdnjs/,r=>r.fulfill({path:SP+'/node_modules/'+(r.request().url().includes('jspdf')?'jspdf/dist/jspdf.umd.min.js':'html2canvas/dist/html2canvas.min.js'),contentType:'text/javascript'}));
   await p.goto(url);await p.waitForTimeout(700);return {c,p}};
 const inView=async(p,sel)=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();const bn=document.querySelector('.bnav');const bb=bn&&getComputedStyle(bn).display!=='none'?bn.getBoundingClientRect().top:innerHeight;return r.width>0&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=Math.min(innerHeight,bb)},sel);
 const signIn=async(p,em,pw)=>{await p.fill('#li_email',em);await p.fill('#li_pw',pw);await p.tap('#li_go');await p.waitForTimeout(1500)};
 const PHONES=['iPhone SE','iPhone 13','iPhone 15 Pro Max','Pixel 7','Galaxy S9+','Galaxy A55','Galaxy S24'].filter(n=>devices[n]);
 console.log('phones:',PHONES.join(', '));
 const users=[['shaifulsyazwan@octagonmaju.com.my','Shaiful Syazwan'],['hsse7@octagonmaju.com.my','Masitah'],['hsse10@octagonmaju.com.my','Ridzuan']];
 let i=0;
 for(const name of PHONES){const dev=devices[name];const [em,nm]=users[i%3];const pw='Temp'+(1000+i);i++;
   await admin(em,pw);  // admin sets a "New password" (first sign-in)
   const {c,p}=await open(dev);
   const shown=await p.isVisible('#li_email');const noUrl=!(await p.isVisible('#li_url'));const btn=await inView(p,'#li_go');
   const zoom=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
   ok(`${name}: sign-in screen fits the phone, button on screen, no server-link box`,shown&&noUrl&&btn&&zoom,`shown=${shown} noUrl=${noUrl} btnOnScreen=${btn} noSideScroll=${zoom}`);
   // phone keyboard: capital first letter + space from autofill
   await signIn(p,' '+em[0].toUpperCase()+em.slice(1)+' ',pw);
   const change=await p.isVisible('#ac_old');ok(`${name}: first sign-in (capital letter + spaces in email) works and asks for a new password`,change,await p.textContent('#li_msg').catch(()=>'' ));
   if(change){const np='NewPass'+i+'!';await p.waitForTimeout(300);
     ok(`${name}: password step is on screen with the cursor in "New password"`,await p.evaluate(()=>document.activeElement?.id==='ac_new')&&await inView(p,'#ac_new')&&(await p.inputValue('#ac_old'))===pw);
     await p.fill('#ac_new',np);await p.fill('#ac_new2',np);await p.evaluate(()=>document.querySelector('#ac_go').scrollIntoView({block:'center'}));await p.waitForTimeout(2800);await p.tap('#ac_go');await p.waitForTimeout(800);
     ok(`${name}: password changed`,(await p.textContent('#toast')).includes('Password changed'));
     const wide=[];for(const v of ['dash','list','tasks','tb','nm','pa','mv','plan','drive']){await p.evaluate(v=>go(v),v);await p.waitForTimeout(250);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))wide.push(v)}
     await p.evaluate(()=>{document.querySelector('[data-tab="list"]').click()});await p.click('#btnNew');await p.waitForTimeout(300);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))wide.push('audit form');
     ok(`${name}: every page fits the screen width`,!wide.length,wide.join(','));
     await p.reload();await p.waitForTimeout(1200);ok(`${name}: still signed in after closing and reopening`,!(await p.isVisible('#li_email'))&&(await p.textContent('#meName')).includes(nm.split(' ')[0]));
     await p.evaluate(()=>signOut());await p.waitForTimeout(600);await signIn(p,em,np);
     ok(`${name}: sign in again with the new password`,!(await p.isVisible('#li_email'))&&await p.isVisible('.bnav'));
     await p.evaluate(()=>signOut());await p.waitForTimeout(600);await signIn(p,em,pw);
     ok(`${name}: old password is refused with a clear message`,(await p.textContent('#li_msg')).includes('not correct'));
   }
   await c.close();
 }
 // wrong tries lockout + recover
 {const {c,p}=await open(devices['iPhone 13']);for(let k=0;k<5;k++)await signIn(p,'hsse10@octagonmaju.com.my','bad'+k);await signIn(p,'hsse10@octagonmaju.com.my','bad');
  ok('5 wrong passwords: "Too many wrong tries" message',(await p.textContent('#li_msg')).includes('Too many'));await c.close()}
 // offline
 {const {c,p}=await open(devices['Pixel 7']);await c.setOffline(true);await signIn(p,'hsse7@octagonmaju.com.my','x');ok('No signal: clear message',(await p.textContent('#li_msg')).includes('No internet'));await c.close()}
 // slow network (8 s)
 {await admin('hsse7@octagonmaju.com.my','Slow1234');const {c,p}=await open(devices['Galaxy S9+'],APP,8000);await p.fill('#li_email','hsse7@octagonmaju.com.my');await p.fill('#li_pw','Slow1234');await p.tap('#li_go');await p.waitForTimeout(500);
  const msg=await p.textContent('#li_msg');const dis=await p.isDisabled('#li_go');await p.waitForTimeout(10000);
  ok('Slow signal: shows "Signing in…", then signs in',msg.includes('Signing in')&&dis&&await p.isVisible('#ac_old'));await c.close()}
 // came from QR link then wants the full app
 {const {c,p}=await open(devices['iPhone 13'],APP+'#nearmiss-report');const pub=await p.isVisible('#nm_save')&&!(await p.isVisible('#li_email'));
  await p.goto(APP);await p.reload();await p.waitForTimeout(900);ok('After the public QR form, the normal link shows the sign-in screen',pub&&await p.isVisible('#li_email'));await c.close()}
 // 3 people sign in at the same moment
 {const ps=[];for(const [em] of users){const pw='Same'+em.length+'x';await admin(em,pw);ps.push([await open(devices['Galaxy S24']||devices['Pixel 7']),em,pw])}
  await Promise.all(ps.map(([{p},em,pw])=>signIn(p,em,pw)));const r=await Promise.all(ps.map(([{p}])=>p.isVisible('#ac_old')));ok('3 people sign in at the same time',r.every(Boolean),r.join(','));for(const [{c}] of ps)await c.close()}
 // old address after the username change
 {const {c,p}=await open(devices['iPhone 13'],'http://localhost:8786/wrong-path/');ok('(info) an old/wrong address shows a 404 page, not the app',(await p.content()).includes('404'));await c.close()}
 ok('No script errors',errs.length===0,errs.slice(0,3).join(' | '));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e.message.split('\n').slice(0,4).join(' '));process.exit(1)});
