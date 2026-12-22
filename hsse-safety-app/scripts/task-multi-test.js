const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');
const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const mail=async()=>JSON.parse(await (await fetch(GAS+'mail')).text());
const srv=http.createServer((q,r)=>{if(q.url.startsWith('/drive-config.js')){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync('/home/user/hsse-safety-app/docs/index.html'))}).listen(8781);
(async()=>{await fetch(GAS+'admin?email=shaifulsyazwan%40octagonmaju.com.my&v=Start1234');await fetch(GAS+'admin?email=hsse7%40octagonmaju.com.my&v=Masitah123');
 const b=await chromium.launch();const errs=[];
 const dev=async(opt,em,pw)=>{const c=await b.newContext(opt);await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.goto('http://localhost:8781/');await p.waitForSelector('#li_email');await p.fill('#li_email',em);await p.fill('#li_pw',pw);await p.click('#li_go');await p.waitForTimeout(1500);
   if(await p.isVisible('#ac_old')){await p.fill('#ac_old',pw);await p.fill('#ac_new',pw+'X');await p.fill('#ac_new2',pw+'X');await p.click('#ac_go');await p.waitForTimeout(400)}return {c,p}};
 const idle=async p=>{for(let i=0;i<60;i++){const n=await p.evaluate(async()=>(await driveQueue()).length);if(!n)return;await p.waitForTimeout(400)}};
 const S=await dev({viewport:{width:1300,height:900}},'shaifulsyazwan@octagonmaju.com.my','Start1234');
 await S.p.evaluate(()=>document.querySelector('[data-tab="tasks"]').click());await S.p.click('#btnNew');
 ok('Assigned to shows the safety team as tick buttons',await S.p.locator('[data-twho]').count()>=3);
 await S.p.fill('#t_title','Joint inspection PS Karak');await S.p.fill('#t_due','2026-12-30');
 await S.p.click('#t_save');ok('Saving with nobody ticked asks for Assigned to',(await S.p.textContent('#modal')).includes('Assigned to'));await S.p.click('#mOk');
 await S.p.click('[data-twho="Masitah"]');await S.p.click('[data-twho="Ridzuan"]');await S.p.click('[data-twho="Ridzuan"]');await S.p.click('[data-twho="Ridzuan"]');
 ok('Tap again to untick / tick',(await S.p.getAttribute('[data-twho="Ridzuan"]','aria-pressed'))==='true'&&(await S.p.getAttribute('[data-twho="Shaiful Syazwan"]','aria-pressed'))==='false');
 await S.p.click('#t_save');await S.p.waitForTimeout(300);ok('Toast names both people',/Ridzuan, Masitah/.test(await S.p.textContent('#toast')),await S.p.textContent('#toast'));
 await idle(S.p);await S.p.waitForTimeout(500);
 const m=(await mail()).filter(x=>x.subject.includes('Joint inspection'));ok('One new-task email sent to both people',m.length===1&&m[0].to.includes('hsse7@')&&m[0].to.includes('hsse10@')&&!m[0].to.includes('shaiful'),JSON.stringify(m.map(x=>x.to)));
 ok('Email lists everyone assigned',m[0]&&m[0].html.includes('Ridzuan, Masitah'));
 ok('Task list shows both names',(await S.p.textContent('.list')).includes('Ridzuan, Masitah'));
 const st=JSON.parse(await (await fetch(GAS+'state')).text());ok('Sheet "Assigned to" has both names',JSON.stringify(st.tabs.find(t=>t.name==='Task Updates').rows).includes('Ridzuan, Masitah'));
 // filter by person
 await S.p.evaluate(()=>{taskFilter={st:"open",who:"Ridzuan",pr:"",q:""};go("tasks")});ok('Filter by Ridzuan finds it',(await S.p.textContent('.list')).includes('Joint inspection'));
 await S.p.evaluate(()=>{taskFilter={st:"open",who:"Masitah",pr:"",q:""};go("tasks")});ok('Filter by Masitah finds it',(await S.p.textContent('.list')).includes('Joint inspection'));
 // leaderboard counts it for each
 await S.p.evaluate(()=>{dashF={range:"all",from:"",to:"",who:""};go("dash")});await S.p.waitForTimeout(400);ok('Leaderboard counts it for each person',await S.p.evaluate(()=>{const t=document.querySelector('#c_lead').textContent;return t.includes('Masitah')&&t.includes('Ridzuan')}));
 // Masitah's phone: sees task, bell counts it if due soon; open + edit keeps both
 const M=await dev({...devices['iPhone 13']},'hsse7@octagonmaju.com.my','Masitah123');await M.p.evaluate(async()=>{await pullSync()});await M.p.waitForTimeout(300);
 await M.p.evaluate(()=>document.querySelector('[data-tab="tasks"]').click());await M.p.locator('[data-task]',{hasText:'Joint inspection'}).click();
 ok('Edit screen keeps both ticked',(await M.p.getAttribute('[data-twho="Masitah"]','aria-pressed'))==='true'&&(await M.p.getAttribute('[data-twho="Ridzuan"]','aria-pressed'))==='true');
 // older single-person task still works
 await M.p.evaluate(()=>{tasks.set('old1',{id:'old1',title:'Old single task',assignee:'Masitah',status:'P',priority:'M',pct:0,due:'2026-12-28',dueTime:'17:00',log:[]});curTask=structuredClone(tasks.get('old1'));go('task')});
 ok('Older task with one person opens with that person ticked',(await M.p.getAttribute('[data-twho="Masitah"]','aria-pressed'))==='true');
 const dg=await fetch(GAS+'run?fn=sendTaskDigestNow');ok('Daily email still runs',dg.ok);const d=(await mail()).slice(-1)[0];ok('Daily email counts the task for each person',d&&/Masitah: \d+ open/.test(d.html)&&/Ridzuan: [1-9]\d* open/.test(d.html),(d?.html.match(/<li>[^<]*: \d+ open/g)||[]).join(' | '));
 ok('No script errors',errs.length===0,errs.slice(0,2).join('|'));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e.message.split('\n')[0]);process.exit(1)});
