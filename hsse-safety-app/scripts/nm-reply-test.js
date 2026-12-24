const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const QA=__dirname,SP=path.resolve(QA,'..');const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const DOCS='/home/user/hsse-safety-app/docs';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/drive-config.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  const f=path.join(DOCS,u==='/'?'index.html':u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()}).listen(8788);
const APP='http://localhost:8788/';const state=async()=>JSON.parse(await (await fetch(GAS+'state')).text());
(async()=>{await fetch(GAS+'admin?email=hsse7%40octagonmaju.com.my&v=Masitah123');await fetch(GAS+'admin?email=shaifulsyazwan%40octagonmaju.com.my&v=Start1234');await fetch(GAS+'admin?email=staff1%40octagonmaju.com.my&name=Staff%20One&v=Staff1234');
 const b=await chromium.launch();const errs=[];
 const ctx=async(dev)=>{const c=await b.newContext({...dev,acceptDownloads:true});await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.route(/cdnjs/,r=>r.fulfill({path:SP+'/node_modules/'+(r.request().url().includes('jspdf')?'jspdf/dist/jspdf.umd.min.js':'html2canvas/dist/html2canvas.min.js'),contentType:'text/javascript'}));return {c,p}};
 const login=async(p,em,pw)=>{await p.goto(APP);await p.waitForSelector('#li_email');await p.fill('#li_email',em);await p.fill('#li_pw',pw);await p.click('#li_go');await p.waitForTimeout(1500);
   if(await p.isVisible('#ac_new')){await p.fill('#ac_new',pw+'X');await p.fill('#ac_new2',pw+'X');await p.click('#ac_go');await p.waitForTimeout(500)}};
 const idle=async p=>{await p.waitForTimeout(1200);for(let i=0;i<90;i++){if(!(await p.evaluate(async()=>(await driveQueue()).length)))return;await p.waitForTimeout(400)}};
 const photo=async(p,btn,f)=>{const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click(btn)]);await fc.setFiles(QA+'/'+f);await p.waitForTimeout(1800)};
 // ---- public visitor
 const V=await ctx(devices['iPhone 13']);await V.p.goto(APP+'#nearmiss-report');await V.p.waitForSelector('#nm_save');
 ok('Type question hidden until a category is picked',await V.p.evaluate(()=>document.querySelector('#nm_subwrap').hidden));
 await V.p.click('[data-setcat="NM"]');const nmTypes=await V.p.$$eval('[data-sub]',x=>x.map(e=>e.dataset.sub));
 ok('Near miss shows the near miss types',nmTypes.includes('Falling object')&&nmTypes.includes('Other')&&(await V.p.textContent('#nm_subwrap')).includes('Near miss type'),nmTypes.length+' types');
 await V.p.click('[data-setcat="PA"]');const paTypes=await V.p.$$eval('[data-sub]',x=>x.map(e=>e.dataset.sub));
 ok('Potential accident shows its own types',paTypes.some(t=>t.startsWith('Unsafe act'))&&paTypes.some(t=>t.startsWith('Unsafe condition'))&&(await V.p.textContent('#nm_subwrap')).includes('Potential accident type'));
 await V.p.click('[data-setcat="GF"]');ok('Good finding has no type question',await V.p.evaluate(()=>document.querySelector('#nm_subwrap').hidden));
 await V.p.click('[data-setcat="NM"]');await V.p.fill('#nm_by','Ali');await V.p.fill('#nm_loc','Bay 3');await V.p.fill('#nm_c','Spanner dropped from platform');await photo(V.p,'#nm_add','big1.jpg');
 await V.p.click('#nm_save');ok('Type is required',(await V.p.textContent('#modal')).includes('Near miss type'));await V.p.click('#mOk');
 await V.p.click('[data-sub="Other"]');ok('"Other" opens a box to describe it',await V.p.isVisible('#nm_subo'));
 await V.p.click('#nm_save');ok('"Other" needs a description',(await V.p.textContent('#modal')).includes('describe the other type'));await V.p.click('#mOk');
 await V.p.click('[data-sub="Falling object"]');ok('Picking a type hides the Other box',!(await V.p.isVisible('#nm_subo')));
 await V.p.screenshot({path:SP+'/reply-pub.png'});
 await V.p.click('#nm_save');await V.p.waitForSelector('.nmthanks',{timeout:60000});
 // a good finding too
 await V.p.click('#nmAgain');await V.p.click('[data-setcat="GF"]');await V.p.fill('#nm_by','Ali');await V.p.fill('#nm_loc','Bay 4');await V.p.fill('#nm_c','Good housekeeping');await photo(V.p,'#nm_add','big2.jpg');await V.p.click('#nm_save');await V.p.waitForSelector('.nmthanks',{timeout:60000});
 let mail=JSON.parse(await (await fetch(GAS+'mail')).text());ok('Email shows the near miss type',mail.some(m=>m.html.includes('Near miss type')&&m.html.includes('Falling object')));
 const forged=await fetch(GAS,{method:'POST',body:JSON.stringify({type:'nearmiss',public:true,id:'forge12345',record:{id:'forge12345',category:'NM',rect:{comment:'fake',by:'x',at:'y',photos:[]}},row:[]})}).then(r=>r.json());
 const recs=(await state()).tabs.find(t=>t.name==='Data');ok('Public link refuses an incomplete report',!forged.ok);
 const full={id:'forge67890',category:'NM',reporter:'Bob',date:'2026-12-24',time:'09:00',location:'Gate',comment:'x',photos:[{k:'p',i:0}],rect:{comment:'fake',by:'x',at:'y',photos:[]}};
 const forged2=await fetch(GAS,{method:'POST',body:JSON.stringify({type:'nearmiss',public:true,id:full.id,record:full,photos:[{name:'a.jpg',type:'image/jpeg',data:fs.readFileSync(QA+'/big1.jpg').toString('base64')}],row:[]})}).then(r=>r.json());
 const recs2=(await state()).tabs.find(t=>t.name==='Data');ok('Public link cannot add a reply',forged2.ok&&!JSON.stringify(recs2.rows).includes('fake'));
 // ---- other staff (not HSSE team)
 const O=await ctx({viewport:{width:1280,height:900}});await login(O.p,'staff1@octagonmaju.com.my','Staff1234');await O.p.evaluate(async()=>{await pullSync();go('nm')});await O.p.waitForTimeout(400);
 await O.p.locator('[data-nm]',{hasText:'Bay 3'}).click();await O.p.waitForTimeout(500);
 ok('Other staff see "Waiting for reply" but no Reply button',(await O.p.textContent('#nmRectCard')).includes('Waiting for')&&!(await O.p.isVisible('#nmReply')));
 await O.p.evaluate(async()=>{const r=structuredClone(curNm);r.rect={comment:'hack',by:'Staff',at:new Date().toISOString(),photos:[]};r.updatedAt=new Date().toISOString();await saveNm(r);driveSend('nearmiss',r.id)});await idle(O.p);
 ok('Server refuses a reply from other staff',!JSON.stringify((await state()).tabs.find(t=>t.name==='Data').rows).includes('hack'));
 // ---- Masitah replies on her phone
 const M=await ctx(devices['Pixel 7']);await login(M.p,'hsse7@octagonmaju.com.my','Masitah123');await M.p.evaluate(async()=>{await pullSync();go('nm')});await M.p.waitForTimeout(400);
 ok('List shows Waiting for reply with the type',(await M.p.textContent('.list')).includes('Waiting for reply')&&(await M.p.textContent('.list')).includes('Falling object'));
 await M.p.click('[data-nmcat="open"]');ok('"Waiting for reply" filter shows only open reports',(await M.p.textContent('.list')).includes('Bay 3')&&!(await M.p.textContent('.list')).includes('Bay 4'));
 await M.p.locator('[data-nm]',{hasText:'Bay 3'}).click();await M.p.waitForTimeout(400);
 ok('HSSE team sees the Reply – rectify button',await M.p.isVisible('#nmReply'));
 await M.p.click('#nmReply');await M.p.click('#nmr_save');ok('Reply needs photo and comment',(await M.p.textContent('#modal')).includes('Photo after rectification')&&(await M.p.textContent('#modal')).includes('Comment'));await M.p.click('#mOk');
 await photo(M.p,'#nmr_add','big3.jpg');await M.p.fill('#nmr_c','Tool lanyard provided, toe board installed');await M.p.screenshot({path:SP+'/reply-form.png',fullPage:true});
 await M.p.click('#nmr_save');await M.p.waitForTimeout(600);
 const rc=await M.p.textContent('#nmRectCard');ok('Saved: Rectified, by Masitah, with comment and photo',rc.includes('Rectified')&&rc.includes('Masitah')&&rc.includes('toe board')&&await M.p.evaluate(()=>[...document.querySelectorAll('#nmRectCard img')].some(i=>i.naturalWidth>0)));
 await M.p.screenshot({path:SP+'/reply-done.png',fullPage:true});
 await idle(M.p);let st=await state();const tab=st.tabs.find(t=>t.name==='Near Miss & Potential Accident');const tj=JSON.stringify(tab.rows);
 ok('Sheet row: Status Rectified, type, reply comment',tj.includes('Rectified')&&tj.includes('Falling object')&&tj.includes('toe board')&&JSON.stringify(tab.rows[0]).includes('Rectification comment'));
 ok('Drive gets the rectification photo',JSON.stringify(st.tree).includes('Rectified.jpg'));
 const html=await M.p.evaluate(()=>nmPdfArgs(curNm).body);ok('PDF includes the reply',html.includes('Reply – rectification')&&html.includes('toe board'));
 // good finding: no reply
 await M.p.evaluate(()=>{nmFilter={q:'',cat:'all'};go('nm')});await M.p.locator('[data-nm]',{hasText:'Bay 4'}).click();await M.p.waitForTimeout(300);
 ok('Good finding: no reply section',!(await M.p.isVisible('#nmRectCard'))&&!(await M.p.isVisible('#nmReply')));
 // Shaiful sees it
 const S=await ctx({viewport:{width:1300,height:900}});await login(S.p,'shaifulsyazwan@octagonmaju.com.my','Start1234');await S.p.evaluate(async()=>{await pullSync();go('nm')});await S.p.waitForTimeout(400);
 await S.p.locator('[data-nm]',{hasText:'Bay 3'}).click();await S.p.waitForTimeout(1500);
 ok('Reply syncs to Shaiful with photo',(await S.p.textContent('#nmRectCard')).includes('toe board')&&await S.p.evaluate(()=>[...document.querySelectorAll('#nmRectCard img')].some(i=>i.naturalWidth>0)));
 ok('Shaiful can edit the reply',await S.p.isVisible('#nmReply')&&(await S.p.textContent('#nmReply')).includes('Edit reply'));
 const [csv]=await Promise.all([S.p.waitForEvent('download'),S.p.evaluate(()=>{go("nm");document.querySelector('#btnNmCsv').click()})]);const ct=fs.readFileSync(await csv.path(),'utf8');
 ok('CSV has Type, Status and reply',ct.includes('"Type"')&&ct.includes('Falling object')&&ct.includes('Rectified')&&ct.includes('toe board'));
 ok('No script errors',errs.length===0,errs.slice(0,3).join('|'));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
