const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const QA=__dirname,SP=path.resolve(QA,'..');const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const DOCS='/home/user/hsse-safety-app/docs';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/drive-config.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  const f=path.join(DOCS,u==='/'?'index.html':u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()}).listen(8782);
(async()=>{await fetch(GAS+'admin?email=shaifulsyazwan%40octagonmaju.com.my&v=Start1234');await fetch(GAS+'admin?email=hsse7%40octagonmaju.com.my&v=Masitah123');
 const b=await chromium.launch();const errs=[];
 const dev=async(opt,em,pw)=>{const c=await b.newContext({...opt,acceptDownloads:true});await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.route(/cdnjs/,r=>r.fulfill({path:SP+'/node_modules/'+(r.request().url().includes('jspdf')?'jspdf/dist/jspdf.umd.min.js':'html2canvas/dist/html2canvas.min.js'),contentType:'text/javascript'}));
   await p.goto('http://localhost:8782/');await p.waitForSelector('#li_email');await p.fill('#li_email',em);await p.fill('#li_pw',pw);await p.click('#li_go');await p.waitForTimeout(1500);
   if(await p.isVisible('#ac_old')){await p.fill('#ac_old',pw);await p.fill('#ac_new',pw+'X');await p.fill('#ac_new2',pw+'X');await p.click('#ac_go');await p.waitForTimeout(400)}return {c,p}};
 const idle=async p=>{for(let i=0;i<90;i++){const n=await p.evaluate(async()=>(await driveQueue()).length);if(!n)return;await p.waitForTimeout(400)}};
 const M=await dev({...devices['iPhone 13']},'hsse7@octagonmaju.com.my','Masitah123');
 await M.p.click('.bnav [data-tab="dash"]');await M.p.waitForTimeout(300);ok('Phone home screen has a Near miss button',await M.p.isVisible('.app[data-dgo="nm"]'));
 await M.p.click('.app[data-dgo="nm"]');await M.p.waitForTimeout(200);ok('Near Miss page opens',(await M.p.textContent('h1')).includes('Near Miss'));
 await M.p.click('#btnNew');await M.p.waitForTimeout(200);
 ok('Name who submit is filled with the signed-in name',(await M.p.inputValue('#nm_by'))==='Masitah');
 ok('Date and time are filled with now',!!(await M.p.inputValue('#nm_date'))&&!!(await M.p.inputValue('#nm_time')));
 await M.p.fill('#nm_by','');await M.p.click('#nm_save');const mt=await M.p.textContent('#modal');
 ok('Submit checks every required field',['Category','Name who submit','Location','Photo','Comment'].every(x=>mt.includes(x)),mt.replace(/\s+/g,' ').slice(0,200));await M.p.click('#mOk');
 await M.p.fill('#nm_by','Masitah');await M.p.click('[data-setcat="PA"]');await M.p.click('#nm_subwrap [data-sub] >> nth=0');await M.p.click('[data-setcat="NM"]');await M.p.click('#nm_subwrap [data-sub] >> nth=0');
 ok('Only one category selected',(await M.p.getAttribute('[data-setcat="NM"]','aria-pressed'))==='true'&&(await M.p.getAttribute('[data-setcat="PA"]','aria-pressed'))==='false');
 await M.p.fill('#nm_loc','PS Karak – canopy area');await M.p.fill('#nm_c','Loose ladder nearly fell on worker');
 const [fc]=await Promise.all([M.p.waitForEvent('filechooser'),M.p.click('#nm_add')]);await fc.setFiles(QA+'/big2.jpg');await M.p.waitForTimeout(2500);
 await M.p.click('#nm_save');await M.p.waitForTimeout(500);
 {const tt=await M.p.textContent('#toast'),ap=await M.p.textContent('#app');ok('Submitted and shown',ap.includes('Loose ladder nearly fell')&&(tt.includes('Near miss report submitted')||tt.includes('Near miss report saved to Google Drive')),tt+' / '+ap.slice(0,80))}
 const [pd]=await Promise.all([M.p.waitForEvent('download',{timeout:60000}),M.p.click('#nmPdf')]);ok('PDF downloads',pd.suggestedFilename().startsWith('HSSE-Near-miss-'),pd.suggestedFilename());
 await M.p.click('#nmBack');ok('List shows the report with category',(await M.p.textContent('.list')).includes('Near miss')&&(await M.p.textContent('.list')).includes('PS Karak'));
 // second report: good finding
 await M.p.click('#btnNew');await M.p.click('[data-setcat="GF"]');await M.p.fill('#nm_loc','Factory Bay 2');await M.p.fill('#nm_c','Workers using harness correctly');
 const [fc2]=await Promise.all([M.p.waitForEvent('filechooser'),M.p.click('#nm_add')]);await fc2.setFiles(QA+'/big3.jpg');await M.p.waitForTimeout(2000);await M.p.click('#nm_save');await M.p.waitForTimeout(400);await M.p.click('#nmBack');
 await M.p.click('[data-nmcat="GF"]');ok('Category filter works',(await M.p.textContent('.list')).includes('Factory Bay 2')&&!(await M.p.textContent('.list')).includes('PS Karak'));
 await idle(M.p);await M.p.waitForTimeout(500);
 const st=JSON.parse(await (await fetch(GAS+'state')).text());const tj=JSON.stringify(st.tree);
 ok('Drive folder "Near Miss & Potential Accident" with PDF + photo',tj.includes('Near Miss & Potential Accident')&&tj.includes('HSSE-Near-miss-')&&tj.includes('Near miss.jpg'));
 const tab=st.tabs.find(t=>t.name==='Near Miss & Potential Accident');ok('Sheet tab with category, submitted by, comment',!!tab&&JSON.stringify(tab.rows).includes('Loose ladder')&&JSON.stringify(tab.rows).includes('Good finding')&&JSON.stringify(tab.rows[0]).includes('Submitted by'));
 // Shaiful computer
 const S=await dev({viewport:{width:1300,height:900}},'shaifulsyazwan@octagonmaju.com.my','Start1234');await S.p.evaluate(async()=>{await pullSync();go('dash')});await S.p.waitForTimeout(500);
 ok('Sidebar has Near miss report',await S.p.isVisible('.side [data-tab="nm"]'));
 const at=await S.p.textContent('#actList');ok('Dashboard recent activity shows both reports',at.includes('Near miss – PS Karak')&&at.includes('Good finding – Factory Bay 2'));
 ok('Safety calendar legend has Near miss report',(await S.p.textContent('#calCard')).includes('Near miss report'));
 await S.p.click('.side [data-tab="nm"]');await S.p.locator('[data-nm]',{hasText:'PS Karak'}).click();await S.p.waitForTimeout(2500);
 ok('Other member sees the report with photo',(await S.p.textContent('#app')).includes('Loose ladder')&&await S.p.evaluate(()=>[...document.querySelectorAll('.ph img')].some(i=>i.naturalWidth>0)));
 await S.p.click('#nmEdit');await S.p.click('[data-setcat="PA"]');await S.p.click('#nm_subwrap [data-sub] >> nth=0');await S.p.click('#nm_save');await S.p.waitForTimeout(300);await idle(S.p);
 await M.p.evaluate(async()=>{await pullSync()});await M.p.evaluate(()=>{nmFilter={q:"",cat:"PA"};go("nm")});ok('Edit syncs back to the phone',(await M.p.textContent('.list')).includes('PS Karak'));
 const [csv]=await Promise.all([S.p.waitForEvent('download'),S.p.evaluate(()=>{go("nm");document.querySelector('#btnNmCsv').click()})]);const ct=fs.readFileSync(await csv.path(),'utf8');
 ok('CSV export',ct.startsWith('"Category"')&&ct.includes('Potential accident')&&ct.includes('Good finding'));
 ok('No script errors',errs.length===0,errs.slice(0,3).join('|'));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
