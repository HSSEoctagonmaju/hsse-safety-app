const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const QA=__dirname,SP=path.resolve(QA,'..');const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const DOCS='/home/user/hsse-safety-app/docs';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/drive-config.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  const f=path.join(DOCS,u==='/'?'index.html':u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()}).listen(8785);
(async()=>{await fetch(GAS+'admin?email=hsse7%40octagonmaju.com.my&v=Masitah123');
 const b=await chromium.launch();const errs=[];const c=await b.newContext({...devices['iPhone 13'],acceptDownloads:true});await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.route(/cdnjs/,r=>r.fulfill({path:SP+'/node_modules/'+(r.request().url().includes('jspdf')?'jspdf/dist/jspdf.umd.min.js':'html2canvas/dist/html2canvas.min.js'),contentType:'text/javascript'}));
 await p.goto('http://localhost:8785/');await p.waitForSelector('#li_email');await p.fill('#li_email','hsse7@octagonmaju.com.my');await p.fill('#li_pw','Masitah123');await p.click('#li_go');await p.waitForTimeout(1500);
 if(await p.isVisible('#ac_old')){await p.fill('#ac_old','Masitah123');await p.fill('#ac_new','Masitah1234');await p.fill('#ac_new2','Masitah1234');await p.click('#ac_go');await p.waitForTimeout(400)}
 await p.evaluate(()=>document.querySelector('[data-tab="list"]').click());await p.click('#btnNew');await p.waitForTimeout(300);
 const order=await p.$$eval('section.card[id^="sec-"]',x=>x.map(e=>e.id));
 ok('Site activity comes right after Spray Booth',order.indexOf('sec-act')===order.indexOf('sec-spb')+1&&order.indexOf('sec-act')<order.indexOf('sec-ack'),order.slice(-3).join(','));
 ok('Jump bar has Site activity',(await p.textContent('#jump')).includes('Site activity'));
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('[data-addph="act"]')]);await fc.setFiles([QA+'/big4.jpg',QA+'/big5.jpg']);await p.waitForTimeout(3000);
 await p.fill('#f_siteActRemark','Canopy light installation in progress');await p.waitForTimeout(1500);
 ok('Photos and remark kept on the audit',await p.evaluate(()=>current.siteActPhotos.length===2&&current.siteActRemark==='Canopy light installation in progress'));
 await p.locator('#sec-act').screenshot({path:SP+'/act-form.png'});
 // reload: still saved on device
 await p.evaluate(async()=>{await saveNow()});await p.reload();await p.waitForTimeout(1500);
 ok('Saved after reopening the app',await p.evaluate(()=>{const a=[...audits.values()][0];return a.siteActPhotos?.length===2&&a.siteActRemark.includes('Canopy')}));
 // fill rest quickly and submit via script, then check report, PDF, Drive
 await p.evaluate(async()=>{const a=[...audits.values()][0];Object.assign(a,{site:'PS Karak',client:'Shell',work:'Canopy light',auditBy:'Masitah',engineer:'Johan',contractor:'S&F',status:'closed',closedAt:new Date().toISOString(),updatedAt:new Date().toISOString()});SECTIONS.forEach(s=>{a.secOn=a.secOn||{};a.secOn[s.id]=false});
   await IDB.set('hsse-audits',[...audits.values()]);current=structuredClone(a);go('report');driveSend('audit',a.id)});
 await p.waitForTimeout(800);const rt=await p.textContent('#app');ok('Report shows Site activity remark and photos',rt.includes('Site activity')&&rt.includes('Canopy light installation in progress')&&await p.evaluate(()=>[...document.querySelectorAll('#app .ph img')].filter(i=>i.naturalWidth>0).length>=2));
 for(let i=0;i<90;i++){if(!(await p.evaluate(async()=>(await driveQueue()).length)))break;await p.waitForTimeout(500)}
 const st=JSON.parse(await (await fetch(GAS+'state')).text());const tab=st.tabs.find(t=>t.name==='Site Audits');const tj=JSON.stringify(st.tree);
 ok('Drive gets the Site activity photos',(tj.match(/Site activity\.jpg/g)||[]).length===2);
 ok('Sheet row has the remark',JSON.stringify(tab.rows).includes('Canopy light installation in progress')&&JSON.stringify(tab.rows[0]).includes('Site activity remark'));
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:60000}),p.click('#btnDl')]);ok('PDF downloads',dl.suggestedFilename().endsWith('.pdf'));
 const html=await p.evaluate(()=>auditPdfArgs(current).body);ok('PDF includes Site activity',html.includes('Site activity')&&html.includes('Canopy light installation'));
 ok('No script errors',errs.length===0,errs.slice(0,3).join('|'));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
