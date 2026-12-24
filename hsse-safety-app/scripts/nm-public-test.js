const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const QA=__dirname,SP=path.resolve(QA,'..');const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const DOCS='/home/user/hsse-safety-app/docs';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/drive-config.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  const f=path.join(DOCS,u==='/'?'index.html':u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()}).listen(8784);
const mail=async()=>JSON.parse(await (await fetch(GAS+'mail')).text());
(async()=>{await fetch(GAS+'admin?email=shaifulsyazwan%40octagonmaju.com.my&v=Start1234');
 const b=await chromium.launch();const errs=[];
 const ctx=async(opt)=>{const c=await b.newContext({...opt,acceptDownloads:true});await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.route(/cdnjs/,r=>r.fulfill({path:SP+'/node_modules/'+(r.request().url().includes('jspdf')?'jspdf/dist/jspdf.umd.min.js':'html2canvas/dist/html2canvas.min.js'),contentType:'text/javascript'}));return {c,p}};
 // ---- public visitor, no account ----
 const V=await ctx({...devices['Galaxy S9+']});await V.p.goto('http://localhost:8784/#nearmiss-report');await V.p.waitForSelector('#nm_save');await V.p.waitForTimeout(800);
 ok('Public link opens the form with no sign-in',!(await V.p.isVisible('#li_email'))&&(await V.p.textContent('h1')).includes('Near Miss'));
 ok('No menu, bottom bar or other features visible',!(await V.p.isVisible('.bnav'))&&!(await V.p.isVisible('#btnNew'))&&!(await V.p.isVisible('#hbMenu')));
 ok('Name is empty for a visitor',(await V.p.inputValue('#nm_by'))==='');
 await V.p.click('#nm_save');ok('Required fields still checked',(await V.p.textContent('#modal')).includes('Name who submit'));await V.p.click('#mOk');
 await V.p.click('[data-setcat="PA"]');await V.p.click('#nm_subwrap [data-sub] >> nth=0');await V.p.fill('#nm_by','Ali (contractor)');await V.p.fill('#nm_loc','Site B – scaffold');await V.p.fill('#nm_c','Scaffold missing toe board');
 const [fc]=await Promise.all([V.p.waitForEvent('filechooser'),V.p.click('#nm_add')]);await fc.setFiles(QA+'/big1.jpg');await V.p.waitForTimeout(2000);
 await V.p.evaluate(()=>scrollTo(0,0));await V.p.screenshot({path:SP+'/pub-form.png'});
 const m0=(await mail()).length;await V.p.click('#nm_save');await V.p.waitForSelector('.nmthanks',{timeout:60000});
 ok('Thank-you screen after submit',(await V.p.textContent('.nmthanks')).includes('Report sent'));
 await V.p.screenshot({path:SP+'/pub-thanks.png'});
 let ms=(await mail()).slice(m0);const m1=ms.find(x=>/Potential accident/.test(x.subject));
 ok('Email sent to Shaiful, Masitah and Ridzuan',!!m1&&['shaifulsyazwan@','hsse7@','hsse10@'].every(e=>m1.to.includes(e)),m1&&m1.to);
 ok('Email has details + PDF link',!!m1&&m1.html.includes('Ali (contractor)')&&m1.html.includes('Scaffold missing toe board')&&m1.html.includes('Open PDF report')&&m1.subject.includes('Site B'),m1&&m1.subject);
 const st=JSON.parse(await (await fetch(GAS+'state')).text());const tab=st.tabs.find(t=>t.name==='Near Miss & Potential Accident');
 ok('Saved to sheet tab and Drive folder',!!tab&&JSON.stringify(tab.rows).includes('Scaffold missing')&&JSON.stringify(tab.rows).includes('(public link)')&&JSON.stringify(st.tree).includes('HSSE-Potential-accident-'));
 await V.p.click('#nmAgain');ok('Submit another report gives a fresh form',(await V.p.inputValue('#nm_loc'))===''&&await V.p.isVisible('#nm_save'));
 // abuse: resend the same id, and no-token edit/delete
 const sameId=await fetch(GAS,{method:'POST',body:JSON.stringify({type:'nearmiss',public:true,id:'abc123xyz',record:{id:'abc123xyz',category:'NM',sub:'Falling object',reporter:'Z',date:'2026-12-24',time:'10:00',location:'Gate',comment:'x',photos:[{k:'p',i:0}]},photos:[{name:'a.jpg',type:'image/jpeg',data:fs.readFileSync(QA+'/big1.jpg').toString('base64')}],row:[]})}).then(r=>r.json());
 const again=await fetch(GAS,{method:'POST',body:JSON.stringify({type:'nearmiss',public:true,id:'abc123xyz',record:{id:'abc123xyz',category:'NM',sub:'Falling object',reporter:'Z',date:'2026-12-24',time:'10:00',location:'Gate',comment:'x',photos:[{k:'p',i:0}]},photos:[{name:'a.jpg',type:'image/jpeg',data:fs.readFileSync(QA+'/big1.jpg').toString('base64')}],row:[]})}).then(r=>r.json());
 ok('Public link cannot overwrite an existing report',sameId.ok&&!again.ok,JSON.stringify(again));
 const del=await fetch(GAS,{method:'POST',body:JSON.stringify({type:'nearmiss',id:'abc123xyz',deleted:true})}).then(r=>r.json());
 const other=await fetch(GAS,{method:'POST',body:JSON.stringify({type:'task',public:true,id:'t1234567',record:{id:'t1234567'}})}).then(r=>r.json());
 ok('Without sign-in nothing else can be changed or deleted',!del.ok&&!other.ok);
 // ---- Shaiful in the app ----
 const S=await ctx({viewport:{width:1300,height:900}});await S.p.goto('http://localhost:8784/');await S.p.waitForSelector('#li_email');await S.p.fill('#li_email','shaifulsyazwan@octagonmaju.com.my');await S.p.fill('#li_pw','Start1234');await S.p.click('#li_go');await S.p.waitForTimeout(1500);
 if(await S.p.isVisible('#ac_old')){await S.p.fill('#ac_old','Start1234');await S.p.fill('#ac_new','Start12345');await S.p.fill('#ac_new2','Start12345');await S.p.click('#ac_go');await S.p.waitForTimeout(400)}
 await S.p.evaluate(async()=>{await pullSync();go('nm')});await S.p.waitForTimeout(400);
 ok('Public report shows in the team app',(await S.p.textContent('.list')).includes('Site B'));
 ok('List page shows the public link',(await S.p.inputValue('#nmLink')).endsWith('/#nearmiss-report'));
 const m2=(await mail()).length;
 await S.p.click('#btnNew');await S.p.click('[data-setcat="NM"]');await S.p.click('#nm_subwrap [data-sub] >> nth=0');await S.p.fill('#nm_loc','Office car park');await S.p.fill('#nm_c','Car reversed close to pedestrian');
 const [fc2]=await Promise.all([S.p.waitForEvent('filechooser'),S.p.click('#nm_add')]);await fc2.setFiles(QA+'/big2.jpg');await S.p.waitForTimeout(1500);await S.p.click('#nm_save');await S.p.waitForTimeout(1500);
 for(let i=0;i<60;i++){if(!(await S.p.evaluate(async()=>(await driveQueue()).length)))break;await S.p.waitForTimeout(400)}
 ms=(await mail()).slice(m2);const m3=ms.find(x=>/Office car park/.test(x.subject));
 ok('Shaiful submits: Masitah and Ridzuan emailed, not Shaiful',!!m3&&m3.to.includes('hsse7@')&&m3.to.includes('hsse10@')&&!m3.to.includes('shaifulsyazwan@'),m3&&m3.to);
 await S.p.click('#nmEdit');await S.p.fill('#nm_c','Car reversed close to pedestrian – edited');await S.p.click('#nm_save');await S.p.waitForTimeout(1500);await S.p.waitForTimeout(1500);
 for(let i=0;i<60;i++){if(!(await S.p.evaluate(async()=>(await driveQueue()).length)))break;await S.p.waitForTimeout(400)}
 ok('Editing a report does not email again',(await mail()).length===m2+1);
 ok('No script errors',errs.length===0,errs.slice(0,3).join('|'));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
