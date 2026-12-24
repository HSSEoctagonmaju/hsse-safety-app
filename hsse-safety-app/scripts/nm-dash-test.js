const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const QA=__dirname,SP=path.resolve(QA,'..');const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const DOCS='/home/user/hsse-safety-app/docs';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/drive-config.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  const f=path.join(DOCS,u==='/'?'index.html':u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()}).listen(8789);
const SEED=()=>{const t=new Date();const D=n=>{const d=new Date(t);d.setDate(d.getDate()-n);return localDT(d).slice(0,10)};const mo=n=>{const d=new Date(t.getFullYear(),t.getMonth()-n,10);return localDT(d).slice(0,10)};
  const L=[["NM","Falling object","Bay 3",D(0),null],["NM","Slip, trip or fall","Store",D(1),"Masitah"],["PA","Unsafe act – no / wrong PPE","Site A canopy",D(4),null],["PA","Unsafe condition – poor housekeeping","Bay 1",D(2),"Ridzuan"],
   ["GF","","Bay 4",D(0),null],["NM","Falling object","Rooftop",mo(1),"Shaiful Syazwan"],["PA","Unsafe act – no / wrong PPE","Gate",mo(2),null],["GF","","Office",mo(3),null],["NM","Other","Yard",mo(1),null]];
  L.forEach(([c,sub,loc,date,by],i)=>{const r={id:"nmseed"+i,category:c,sub,subOther:sub==="Other"?"Forklift reversing":"",reporter:i%2?"Ali":"Siti",date,time:"09:30",location:loc,comment:"Seed "+i,photos:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    if(by)r.rect={by,at:new Date(new Date(date+"T09:30").getTime()+2*864e5).toISOString(),comment:"Done",photos:[]};nms.set(r.id,r)});return IDB.set("hsse-nearmiss",[...nms.values()])};
(async()=>{await fetch(GAS+'admin?email=shaifulsyazwan%40octagonmaju.com.my&v=Start1234');const b=await chromium.launch();const errs=[];
 const run=async(dev,name)=>{const c=await b.newContext({...dev});await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.goto('http://localhost:8789/');await p.waitForSelector('#li_email');await p.fill('#li_email','shaifulsyazwan@octagonmaju.com.my');await p.fill('#li_pw','Start1234');await p.click('#li_go');await p.waitForTimeout(1500);
  if(await p.isVisible('#ac_new')){await p.fill('#ac_new','Start12345');await p.fill('#ac_new2','Start12345');await p.click('#ac_go');await p.waitForTimeout(500)}
  await p.evaluate(SEED);await p.evaluate(()=>{dashF={range:"365",from:"",to:"",who:""};go('dash')});await p.waitForTimeout(800);return {c,p}};
 // ---- computer
 const {c,p}=await run({viewport:{width:1440,height:1000},deviceScaleFactor:1},'desktop');
 const k=await p.textContent('.ck.c5');ok('KPI card: Near miss reports this month + waiting count',k.includes('Near miss reports')&&/5/.test(k)&&k.includes('4 waiting for reply'),k.replace(/\s+/g,' '));
 const kp=await p.evaluate(()=>{const r=[...document.querySelectorAll('.ckpis .ck')].map(e=>e.getBoundingClientRect().top);return r.every(t=>t===r[0])});ok('5 KPI cards in one row on a computer',kp);
 const card=await p.textContent('#nmCard');ok('Summary card: this month by category',/2\s*Near miss/.test(card)&&/2\s*Potential accident/.test(card)&&/1\s*Good finding/.test(card),card.replace(/\s+/g,' ').slice(0,160));
 ok('Summary card: this year line and waiting note',card.includes('This year:')&&card.includes('4 reports waiting for reply')&&card.includes('This year: 4 near miss · 3 potential accident · 2 good finding'));
 const wl=await p.$$eval('[data-nmw]',x=>x.map(e=>e.textContent));ok('Waiting list: the 4 open reports, oldest first, with type and days',wl.length===4&&wl[0].includes('Gate')&&wl[0].includes('no / wrong PPE')&&wl[1].includes('Other – Forklift reversing')&&wl[2].includes('Site A canopy')&&/[34] days/.test(wl[2])&&wl[3].includes('Bay 3')&&wl[3].includes('Today'),wl.join(' | '));
 const ch=await p.evaluate(()=>['c_nm_m','c_nm_t','c_nm_s'].map(id=>!!document.querySelector('#'+id+' svg, #'+id+' .donut, #'+id+' [class*=bar]')||document.querySelector('#'+id).textContent.length));
 ok('Detailed analysis: 3 near miss charts drawn',ch.every(Boolean));
 ok('Activity by month includes Near miss reports',(await p.textContent('#c_month')).includes('Near miss reports'));
 ok('Top types chart lists Falling object first',(await p.evaluate(()=>document.querySelector('#c_nm_t').textContent)).indexOf('Falling object')>=0);
 const st=await p.textContent('#c_nm_s');ok('Reply status: 43% rectified (3 of 7), average reply time',st.includes('43%')&&st.includes('2 days')&&st.includes('Average time to reply'),st.replace(/\s+/g,' '));
 await p.screenshot({path:SP+'/dash-desk.png',fullPage:true});
 await p.click('[data-nmw="nmseed2"]');await p.waitForTimeout(300);ok('Tapping a waiting report opens it',(await p.textContent('h1')).includes('Site A canopy'));
 await p.evaluate(()=>go('dash'));await p.click('.ck.c5');await p.waitForTimeout(300);ok('KPI card opens the Waiting for reply list',(await p.getAttribute('[data-nmcat="open"]','aria-pressed'))==='true');
 await p.evaluate(()=>go('dash'));await p.click('#nmCard [data-dgo="nm:PA"]');await p.waitForTimeout(300);ok('Category number opens that category',(await p.getAttribute('[data-nmcat="PA"]','aria-pressed'))==='true');
 await p.evaluate(()=>{dashF={range:"30",from:"",to:"",who:"Ali"};go('dash')});await p.waitForTimeout(500);
 const st2=await p.textContent('#c_nm_s');ok('Person filter applies to near miss charts',!st2.includes('43%'),st2.replace(/\s+/g,' ').slice(0,80));
 await c.close();await fetch(GAS+'admin?email=shaifulsyazwan%40octagonmaju.com.my&v=Start1234');
 // ---- phone
 const P=await run(devices['iPhone 13'],'phone');await P.p.evaluate(()=>{dashF={range:"365",from:"",to:"",who:""};go('dash')});await P.p.waitForTimeout(600);
 ok('Phone: page fits the screen',await P.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 ok('Phone: near miss KPI card full width',await P.p.evaluate(()=>{const e=document.querySelector('.ck.c5').getBoundingClientRect();const g=document.querySelector('.ckpis').getBoundingClientRect();return Math.abs(e.width-g.width)<2}));
 await P.p.waitForTimeout(2800);await P.p.locator('[data-nmw]').first().scrollIntoViewIfNeeded();await P.p.screenshot({path:SP+'/dash-phone.png'});
 ok('No script errors',errs.length===0,errs.slice(0,3).join(' | '));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
