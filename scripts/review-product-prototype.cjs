/* Browser review of the disposable Product Design prototype, never application acceptance. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const args=process.argv.slice(2);const arg=(name,fallback)=>{const i=args.indexOf(name);return i<0?fallback:args[i+1];};
const modulePath=arg('--playwright-root',path.join(root,'dist/design-review-tools/node_modules/playwright'));
const browserChannel=arg('--browser','msedge');
const runId='PD-RUN-'+new Date().toISOString().replace(/[-:.]/g,'');
const out=path.join(root,'docs/product-design/evidence',runId);fs.mkdirSync(out,{recursive:true});
const url=pathToFileURL(path.join(root,'docs/product-design/prototype/index.html')).href;
const results=[],errors=[];let browser;
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jTfcAAAAASUVORK5CYII=','base64');
const tests=[];const test=(id,title,fn)=>tests.push({id,title,fn});
const action=(p,a,extra='')=>p.locator(`[data-action="${a}"]${extra}`).filter({visible:true}).first();
async function click(p,a,extra=''){await action(p,a,extra).click();}
async function nav(p,page){await click(p,'navigate',`[data-page="${page}"]`);}
async function login(p,role='admin'){if(!await p.locator('#review-tools').evaluate(e=>e.open))await p.locator('#review-summary').click();await p.locator('#demo-role').selectOption(role);await p.locator('#review-summary').click();await p.locator('#login-user').fill('demo-'+role);await p.locator('#login-password').fill('synthetic-only');await p.locator('#login-form button[type=submit]').click();}
async function scenario(p,value){const d=p.locator('#review-tools');if(!await d.evaluate(e=>e.open))await p.locator('#review-summary').click();await p.locator('#review-scenario').selectOption(value);await p.locator('#review-summary').click();}
async function newAsset(p,name='أصل تجريبي جديد'){await nav(p,'assets');await click(p,'new-asset');await p.locator('#asset-name').fill(name);await p.locator('#asset-category').selectOption('1');await p.locator('#asset-status').selectOption('good');await p.locator('#asset-notes').fill('ملاحظة اختبار التصميم');await click(p,'pick-point');}
async function edit(p,id=1){await nav(p,'assets');await click(p,'detail',`[data-id="${id}"]`);await click(p,'edit-asset',`[data-id="${id}"]`);}
async function save(p){await p.locator('#save-asset').click();}
async function shot(p,name){await p.screenshot({path:path.join(out,name+'.png'),fullPage:true});}
async function contains(locator,text){assert((await locator.innerText()).includes(text),`Expected text: ${text}`);}
async function count(p,n){await contains(p.locator('[data-result-count]'),String(n));}
async function mapFilters(p){if(!await p.locator('.map-filter-drawer').evaluate(e=>e.open))await p.locator('.map-filter-drawer>summary').click();}

test('DVC-01','Default Arabic login and no unapproved signup/recovery journey',async p=>{
 assert.equal(await p.locator('html').getAttribute('dir'),'rtl');assert.equal(await p.locator('html').getAttribute('lang'),'ar');
 assert.equal(await p.locator('#login-password').getAttribute('type'),'password');assert.equal(await p.getByText('نسيت كلمة المرور',{exact:true}).count(),0);
 await shot(p,'login-ar-desktop');
});
test('DVC-02','Dashboard totals and explicit zero-category representation',async p=>{
 await login(p);assert.equal(await p.locator('[data-total]').innerText(),'6');await contains(p.locator('#workspace'),'صناديق الخدمات');
 await shot(p,'dashboard-ar-desktop');
});
test('DVC-03','Viewer presentation omits all administrative actions',async p=>{
 await login(p,'viewer');assert.equal(await p.locator('[data-page="users"]').count(),0);assert.equal(await p.locator('[data-page="categories"]').count(),0);
 await nav(p,'assets');assert.equal(await p.locator('[data-action="new-asset"]').count(),0);await click(p,'detail','[data-id="1"]');
 assert.equal(await p.locator('[data-action="edit-asset"]').count(),0);assert.equal(await p.locator('[data-action="delete-asset"]').count(),0);
});
test('DVC-04','New asset requires deliberate status/category/location choices and retains inputs',async p=>{
 await login(p);await nav(p,'assets');await click(p,'new-asset');assert.equal(await p.locator('#asset-status').inputValue(),'');
 await p.locator('#asset-name').fill('  أصل المراجع  ');await save(p);await contains(p.locator('#form-errors'),'حدد موقعًا');
 assert.equal(await p.locator('#asset-name').inputValue(),'  أصل المراجع  ');await shot(p,'asset-required-state');
});
test('DVC-05','Successful synthetic registration shows generated values and optional photo',async p=>{
 await login(p);await newAsset(p,'  أصل المراجع  ');
 await p.locator('#asset-photo').setInputFiles({name:'asset-photo.png',mimeType:'image/png',buffer:png});
 assert.equal(await p.locator('#photo-state img').count(),1);await save(p);await count(p,7);
 await click(p,'detail','[data-id="8"]');await contains(p.locator('#workspace'),'GA-0008');await contains(p.locator('#workspace'),'asset-photo.png');
 assert.equal(await p.locator('#workspace img').count(),1);
});
test('DVC-06','Arabic ة/ه search and category AND filter remain synchronized between views',async p=>{
 await login(p);await nav(p,'assets');await p.locator('#search').fill('شجره');await p.locator('#filter-form button[type=submit]').click();await count(p,2);
 await click(p,'map');assert.equal(await p.locator('.map-pin').count(),2);await p.locator('#filter-category').selectOption('1');await p.locator('#filter-form button[type=submit]').click();await count(p,0);
 assert.equal(await p.locator('.map-pin').count(),0);await contains(p.locator('#workspace'),'لا توجد أصول');
});
test('DVC-07','Inclusive date presentation and clear reversed-date error',async p=>{
 await login(p);await nav(p,'assets');await p.locator('#filter-from').fill('13/12/2026');await p.locator('#filter-to').fill('12/12/2026');await p.locator('#filter-form button[type=submit]').click();await contains(p.locator('#form-errors'),'تاريخ البداية');
 await p.locator('#filter-from').fill('12/12/2026');await p.locator('#filter-form button[type=submit]').click();await count(p,2);
 await p.locator('#filter-to').fill('');await p.locator('#filter-form button[type=submit]').click();await count(p,3);
});
test('DVC-08','Nearby warning has explicit bypass without a reason field',async p=>{
 await login(p);await newAsset(p);await scenario(p,'nearby');await save(p);await contains(p.locator('#product-dialog'),'10 أمتار');
 assert.equal(await p.locator('#product-dialog textarea').count(),0);await shot(p,'nearby-warning');await click(p,'continue-nearby');await count(p,7);
});
test('DVC-09','Unavailable check blocks simulated save and offers retained-input retry',async p=>{
 await login(p);await newAsset(p,'أصل لم يحفظ');await scenario(p,'check-failed');await save(p);await contains(p.locator('#form-errors'),'لم يتم الحفظ');
 assert.equal(await p.locator('#asset-name').inputValue(),'أصل لم يحفظ');assert.equal(await p.locator('#save-asset').count(),1);await shot(p,'proximity-unavailable');
 await click(p,'retry-save');await count(p,7);
});
test('DVC-10','Photo-failure choice preserves the previous image on replacement',async p=>{
 await login(p);await newAsset(p,'أصل له صورة');await p.locator('#asset-photo').setInputFiles({name:'old.png',mimeType:'image/png',buffer:png});await save(p);
 await click(p,'detail','[data-id="8"]');await click(p,'edit-asset','[data-id="8"]');
 await p.locator('#asset-photo').setInputFiles({name:'new.png',mimeType:'image/png',buffer:png});await scenario(p,'photo-failed');await save(p);await contains(p.locator('#product-dialog'),'الصورة السابقة');
 await click(p,'without-photo');await click(p,'detail','[data-id="8"]');await contains(p.locator('#workspace'),'old.png');assert.equal(await p.getByText('new.png',{exact:true}).count(),0);
});
test('DVC-11','Stale-edit message exposes latest data and earlier edits without auto-merge',async p=>{
 await login(p);await edit(p);await p.locator('#asset-name').fill('تعديل لم يدمج');await scenario(p,'conflict');await save(p);
 await contains(p.locator('#product-dialog'),'لم تحفظ تعديلاتك');await click(p,'review-latest');assert.notEqual(await p.locator('#asset-name').inputValue(),'تعديل لم يدمج');
 await contains(p.locator('.review-diff'),'تعديل لم يدمج');await shot(p,'conflict-review');
});
test('DVC-12','Unknown result is not shown as success and has a single-operation resolution',async p=>{
 await login(p);await newAsset(p);await scenario(p,'unknown');await save(p);await contains(p.locator('#product-dialog'),'لم نتأكد');
 assert.equal(await p.locator('#announcement').innerText(),'');await shot(p,'unknown-save-result');await click(p,'verify-save');await count(p,7);assert.equal(await p.locator('#product-dialog').evaluate(e=>e.open),false);
});
test('DVC-13','Map outage keeps list/detail routes and cannot create a locationless record',async p=>{
 await login(p);await nav(p,'assets');await scenario(p,'map-failed');await click(p,'map');await count(p,6);await contains(p.locator('#workspace'),'تعذر عرض الخريطة');
 await click(p,'detail','[data-id="1"]');await contains(p.locator('#workspace'),'GA-0001');await click(p,'assets-back');await click(p,'new-asset');
 await p.locator('#asset-name').fill('بدون موقع');await p.locator('#asset-category').selectOption('1');await p.locator('#asset-status').selectOption('good');await save(p);await contains(p.locator('#form-errors'),'حدد موقعًا');
});
test('DVC-14','Outside-point scenario shows the approved rejection (not a geography test)',async p=>{
 await login(p);await newAsset(p);await scenario(p,'invalid-point');await click(p,'pick-point');await save(p);await contains(p.locator('#form-errors'),'خارج حدود المملكة');
});
test('DVC-15','A historical category reference produces the correct deletion explanation',async p=>{
 await login(p);await nav(p,'categories');await click(p,'delete-category','[data-id="5"]');await contains(p.locator('#product-dialog'),'محذوف سابقًا');assert.equal(await p.locator('[data-action="confirm-category-delete"]').count(),0);
});
test('DVC-16','Category names have 50-character limits; search equivalence is not category uniqueness',async p=>{
 await login(p);await nav(p,'categories');
 for(const [ar,en]of [['شجرة','Single tree'],['شجره','Tree variant']]){
  await click(p,'new-category');assert.equal(await p.locator('#category-ar').getAttribute('maxlength'),'50');await p.locator('#category-ar').fill(ar);await p.locator('#category-en').fill(en);await p.locator('#category-form button[type=submit]').click();
  assert.equal(await p.locator('#product-dialog').evaluate(e=>e.open),false);
 }
 assert.equal(await p.locator('#workspace tbody tr').count(),7);
});
test('DVC-17','Account form requires Full Name and rejects a stopped-account username variant',async p=>{
 await login(p);await nav(p,'users');await click(p,'new-user');assert.equal(await p.locator('#user-name').getAttribute('maxlength'),'30');assert.equal(await p.locator('#user-fullname').getAttribute('maxlength'),'100');
 await p.locator('#user-name').fill('REVIEWER');await p.locator('#user-password').fill('synthetic-only');await p.locator('#user-form button[type=submit]').click();await contains(p.locator('#form-errors'),'الاسم الكامل');
 await p.locator('#user-fullname').fill('مراجع تجريبي');await p.locator('#user-form button[type=submit]').click();await contains(p.locator('#form-errors'),'موقوفًا');
});
test('DVC-18','Own role/state are noneditable and password reset is for other accounts',async p=>{
 await login(p);await nav(p,'users');assert.equal(await p.locator('[data-action="reset-password"][data-id="1"]').count(),0);
 await click(p,'edit-user','[data-id="1"]');assert.equal(await p.locator('#user-role').isDisabled(),true);assert.equal(await p.locator('#user-active').isDisabled(),true);assert.equal(await p.locator('#user-name').getAttribute('readonly'),'');
 await click(p,'close');await click(p,'reset-password','[data-id="3"]');await contains(p.locator('#product-dialog'),'admin2');assert.equal(await p.locator('#new-password').getAttribute('type'),'password');await shot(p,'administrator-password-reset');
});
test('DVC-19','Permission withdrawal returns a read-only presentation without success',async p=>{
 await login(p);await newAsset(p);await scenario(p,'permission');await save(p);await contains(p.locator('#announcement'),'لم يتم الحفظ');assert.equal(await p.locator('[data-action="new-asset"]').count(),0);
});
test('DVC-20','Stopped account and deleted-record states do not announce a completed save',async p=>{
 await login(p);await edit(p);await scenario(p,'deleted-record');await save(p);await contains(p.locator('#product-dialog'),'لا يعاد إنشاء');await click(p,'assets-back');
 await click(p,'new-asset');await p.locator('#asset-name').fill('أصل');await p.locator('#asset-category').selectOption('1');await p.locator('#asset-status').selectOption('good');await click(p,'pick-point');
 await scenario(p,'account-stopped');await save(p);assert.equal(await p.locator('#login-form').count(),1);await contains(p.locator('#form-errors'),'لم يعد حسابك نشطًا');
});
test('DVC-21','Asset deletion has a cancel/confirm boundary and updates synthetic totals',async p=>{
 await login(p);await nav(p,'assets');await click(p,'detail','[data-id="1"]');await click(p,'delete-asset','[data-id="1"]');await contains(p.locator('#product-dialog'),'لن يعاد استخدامه');
 await click(p,'close');await click(p,'delete-asset','[data-id="1"]');await click(p,'confirm-delete');await count(p,5);await nav(p,'dashboard');assert.equal(await p.locator('[data-total]').innerText(),'5');
});
test('DVC-22','Image selection at 5,000,000-byte boundary and above has explicit outcomes',async p=>{
 await login(p);await newAsset(p);await p.locator('#asset-photo').setInputFiles({name:'too-large.png',mimeType:'image/png',buffer:Buffer.alloc(5000001)});await contains(p.locator('#photo-error'),'5,000,000');
 await p.locator('#asset-photo').setInputFiles({name:'at-limit.png',mimeType:'image/png',buffer:Buffer.concat([png,Buffer.alloc(5000000-png.length)])});assert.equal(await p.locator('#photo-error').innerText(),'');await contains(p.locator('#photo-state'),'at-limit.png');
});
test('DVC-23','English layout, raw asset names and device-local language preference',async p=>{
 await login(p);await nav(p,'assets');await click(p,'language');assert.equal(await p.locator('html').getAttribute('dir'),'ltr');await contains(p.locator('#workspace'),'عمود إنارة');await contains(p.locator('#workspace'),'Lighting poles');
 await shot(p,'assets-en-desktop');await p.reload();assert.equal(await p.locator('html').getAttribute('lang'),'en');
});
test('DVC-24','Mobile Arabic/English layouts fit 320 and 390 px without page-level overflow',async p=>{
 await login(p);
 for(const width of [320,390]){
  await p.setViewportSize({width,height:844});
  for(const page of ['dashboard','assets','categories','users']){
   await nav(p,page);const fit=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);assert(fit,`${page} overflows at ${width}`);
  }
  await nav(p,'assets');await click(p,'new-asset');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`form overflows at ${width}`);
  await shot(p,`asset-form-ar-mobile-${width}`);await click(p,'cancel-asset');
 }
 await click(p,'language');await p.setViewportSize({width:390,height:844});await nav(p,'assets');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await shot(p,'assets-en-mobile-390');
});
test('DVC-25','Basic keyboard focus, field labels and modal semantics are observable',async p=>{
 await p.keyboard.press('Tab');assert(await p.evaluate(()=>document.activeElement.tagName!=='BODY'));await login(p);await newAsset(p);
 assert.equal(await p.locator('label[for="asset-name"]').count(),1);assert.equal(await p.locator('#asset-name').getAttribute('required'),'');
 await scenario(p,'nearby');await save(p);assert.equal(await p.locator('#product-dialog').getAttribute('aria-labelledby'),'dialog-title');await p.keyboard.press('Escape');assert.equal(await p.locator('#product-dialog').evaluate(e=>e.open),false);
});
test('DVC-26','Date entry visibly uses DD/MM/YYYY instead of the browser-owned date mask',async p=>{
 await login(p);await nav(p,'assets');
 assert.equal(await p.locator('#filter-from').getAttribute('type'),'text');
 assert.equal(await p.locator('#filter-from').getAttribute('placeholder'),'DD/MM/YYYY');
 assert.equal(await p.locator('#filter-to').getAttribute('placeholder'),'DD/MM/YYYY');
});
test('DVC-27','Arabic photo selection has an app-owned localized button, not English native chrome',async p=>{
 await login(p);await newAsset(p);
 assert.equal(await p.locator('[data-action="choose-photo"]').count(),1);
 await contains(p.locator('[data-action="choose-photo"]'),'اختيار صورة');
 assert.equal(await p.locator('#asset-photo').isVisible(),false);
});
test('DVC-28','Failed new photo requires an explicit choice and can save without that photo',async p=>{
 await login(p);await newAsset(p,'أصل دون الصورة المتعذرة');
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(p,'choose-photo')]);
 await chooser.setFiles({name:'new-photo.png',mimeType:'image/png',buffer:png});
 await scenario(p,'photo-failed');await save(p);await contains(p.locator('#product-dialog'),'اختر الحفظ دونها');
 await click(p,'without-photo');await count(p,7);await click(p,'detail','[data-id="8"]');await contains(p.locator('#workspace'),'لا توجد صورة');
});
test('DVC-29','Last-admin simulation rejects the operation without claiming a concurrency proof',async p=>{
 await login(p);await nav(p,'users');await scenario(p,'last-admin');await click(p,'edit-user','[data-id="3"]');
 await p.locator('#user-active').selectOption('false');await p.locator('#user-form button[type=submit]').click();await contains(p.locator('#form-errors'),'مدير نشط واحد');
});
test('DVC-30','Missing-category simulation refuses save rather than leaving an invalid reference',async p=>{
 await login(p);await newAsset(p);await scenario(p,'category-missing');await save(p);await contains(p.locator('#form-errors'),'التصنيف لم يعد متاحًا');
});

test('DVC-31','Map dashboard is visible on landing and selection previews the asset before details',async p=>{
 await login(p);
 assert.equal(await p.locator('[data-map-dashboard]').count(),1,'Landing dashboard must expose the geographic workspace');
 assert.equal(await p.locator('[data-map-dashboard] .map-pin').count(),6);
 await click(p,'select-map-asset','[data-id="1"]');await contains(p.locator('[data-map-preview]'),'GA-0001');
 await click(p,'detail','[data-id="1"]');await contains(p.locator('#workspace'),'GA-0001');
 await click(p,'map-back');assert.equal(await p.locator('[data-map-dashboard]').count(),1);
});

test('DVC-32','Map filters share results with the list while overview totals remain global',async p=>{
 await login(p);await mapFilters(p);await p.locator('#filter-status').selectOption('maintenance');await p.locator('#filter-form button[type=submit]').click();
 assert.equal(await p.locator('[data-map-count]').innerText(),'2');assert.equal(await p.locator('.map-pin').count(),2);assert.equal(await p.locator('[data-total]').innerText(),'6');
 await click(p,'open-list');await count(p,2);assert.equal(await p.locator('#filter-status').inputValue(),'maintenance');
 await nav(p,'dashboard');assert.equal(await p.locator('.map-pin').count(),2);await mapFilters(p);await click(p,'clear-filters');assert.equal(await p.locator('.map-pin').count(),6);
});
test('DVC-33','Map controls change the view; empty and outage states preserve other routes',async p=>{
 await login(p);const initial=await p.locator('.map-layer').getAttribute('style');await click(p,'zoom-in');assert.notEqual(await p.locator('.map-layer').getAttribute('style'),initial);
 await click(p,'reset-map');assert.equal(await p.locator('.map-layer').getAttribute('style'),initial);
 await mapFilters(p);await p.locator('#search').fill('NO-SUCH-ASSET');await p.locator('#filter-form button[type=submit]').click();assert.equal(await p.locator('.map-pin').count(),0);await contains(p.locator('.map-empty'),'لا توجد');
 await mapFilters(p);await click(p,'clear-filters');await scenario(p,'map-failed');assert.equal(await p.locator('.map-pin').count(),0);assert.equal(await p.locator('.map-result').count(),6);
 await click(p,'select-map-asset','[data-id="1"]');await contains(p.locator('[data-map-preview]'),'GA-0001');await click(p,'retry-map');assert.equal(await p.locator('.map-pin').count(),6);
});
test('DVC-34','Map dashboard fits desktop/tablet/phone in both directions and dark mode',async p=>{
 await login(p);
 for(const lang of ['ar','en']){
  if(await p.locator('html').getAttribute('lang')!==lang)await click(p,'language');
  for(const width of [1440,1024,768,390,320]){
   await p.setViewportSize({width,height:900});await nav(p,'dashboard');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Map dashboard overflows at ${lang} ${width}`);
   for(const pin of await p.locator('.map-pin').all()){
    const b=await pin.boundingBox();assert(b.width>=44&&b.height>=44,'Map markers must remain touch-sized');
   }
   // Real clicks at the narrow widths catch overlays that a scroll-width assertion cannot.
   if(width<=390){for(const id of [1,2,3,4,5,6])await p.locator(`.map-pin[data-id="${id}"]`).click();await click(p,'clear-map-selection');}
   await shot(p,`map-dashboard-${lang}-${width}`);
  }
 }
 await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});await p.setViewportSize({width:1440,height:900});await click(p,'select-map-asset','[data-id="1"]');await shot(p,'map-dashboard-en-dark-selected');
 await p.locator('.map-pin[data-id="2"]').focus();await p.keyboard.press('Enter');await contains(p.locator('[data-map-preview]'),'GA-0002');
});
test('DVC-35','Viewer can inspect the map; filtering out a selection removes the stale preview',async p=>{
 await login(p,'viewer');assert.equal(await p.locator('[data-action="new-asset"]').count(),0);await click(p,'select-map-asset','[data-id="1"]');await contains(p.locator('[data-map-preview]'),'GA-0001');
 await mapFilters(p);await p.locator('#filter-status').selectOption('out');await p.locator('#filter-form button[type=submit]').click();assert.equal(await p.locator('[data-map-preview] [data-action="detail"]').count(),0);
 await click(p,'select-map-asset','[data-id="3"]');await click(p,'detail','[data-id="3"]');assert.equal(await p.locator('[data-action="edit-asset"]').count(),0);assert.equal(await p.locator('[data-action="delete-asset"]').count(),0);
});

test('DVC-36','Phone prioritizes the map and exposes optional filters including shared date criteria',async p=>{
 await p.setViewportSize({width:390,height:844});await login(p);
 assert.equal(await p.locator('.map-filter-drawer').evaluate(e=>e.open),false);
 const map=await p.locator('.explorer-map').boundingBox(),stats=await p.locator('.stats').boundingBox();assert(map.y<stats.y,'Phone map should precede the overview cards');
 await p.locator('.map-filter-drawer>summary').click();await p.locator('.date-filter-options>summary').click();
 await p.locator('#filter-from').fill('12/12/2026');await p.locator('#filter-form button[type=submit]').click();assert.equal(await p.locator('[data-map-count]').innerText(),'3');
 await click(p,'open-list');await count(p,3);assert.equal(await p.locator('#filter-from').inputValue(),'12/12/2026');
});

test('DVC-37','Desktop prioritizes a substantial map canvas before global summaries',async p=>{
 await p.setViewportSize({width:1440,height:900});await login(p);
 const map=await p.locator('.explorer-map .map-space').boundingBox(),stats=await p.locator('.stats').boundingBox();
 assert(map.y<stats.y,'Map precedes overview cards');assert(map.height>=440,'Map has useful desktop workspace height');assert(map.y<600,'Map is discoverable in the first viewport');
 assert.equal(await p.locator('.map-filter-drawer').evaluate(e=>e.open),false);
 await mapFilters(p);await p.locator('#filter-status').selectOption('good');await p.locator('#filter-form button[type=submit]').click();assert.equal(await p.locator('.map-pin').count(),3);
});
test('DVC-38','Unrelated RoomBook design specimen consumes shared tokens and preserves NOT RUN',async p=>{
 await p.goto(pathToFileURL(path.join(root,'docs/process/evaluations/room-book-specimen.html')).href);
 for(const width of [1440,390,320]){await p.setViewportSize({width,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'RoomBook horizontal overflow');await shot(p,'reuse-roombook-ar-'+width);}
 assert.equal(await p.locator('link[href*="tokens.css"]').count(),1);await contains(p.locator('main'),'NOT RUN');
 assert.equal(await p.locator('button').isDisabled(),true,'Specimen cannot perform actual booking');
 const value=await p.locator('.ui-button-primary').evaluate(e=>getComputedStyle(e).getPropertyValue('--ui-action'));assert(value.includes('164e9a'),'RoomBook has its own brand binding');
 await p.locator('#booking-topic').focus();await p.keyboard.type('عنوان مراجعة');assert.equal(await p.locator('#booking-topic').inputValue(),'عنوان مراجعة');
});

(async()=>{
 const started=new Date().toISOString();let browserVersion=null;
 const only=arg('--only','').split(',').filter(Boolean),selected=only.length?tests.filter(t=>only.includes(t.id)):tests;
 try{
  if(Number(process.versions.node.split('.')[0])<20)throw Error('Playwright 1.66.0 needs Node >=20; use a suitable interpreter without changing global settings.');
  const {chromium}=require(modulePath);browser=await chromium.launch({channel:browserChannel,headless:true});browserVersion=browser.version();
  for(const check of selected){
   const context=await browser.newContext({viewport:{width:1280,height:900},locale:'en-GB'});const p=await context.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(`${check.id}: ${e.message}`));const start=Date.now();
   try{await p.goto(url);await check.fn(p);results.push({id:check.id,title:check.title,result:'PASS',elapsedMs:Date.now()-start});console.log(`PASS ${check.id}`);}
   catch(e){results.push({id:check.id,title:check.title,result:'FAIL',elapsedMs:Date.now()-start,error:e.message});await p.screenshot({path:path.join(out,check.id+'-failure.png'),fullPage:true}).catch(()=>{});console.log(`FAIL ${check.id}: ${e.message}`);}
   finally{await context.close();}
  }
 }catch(e){errors.push(e.message);}
 finally{
  if(browser)await browser.close();
  for(const check of selected)if(!results.some(r=>r.id===check.id))results.push({id:check.id,title:check.title,result:'NOT RUN',reason:'Review harness did not complete this selected check.'});
  const failed=results.filter(r=>r.result==='FAIL').length,notRun=results.filter(r=>r.result==='NOT RUN').length;
  const crypto=require('node:crypto'),prototypeFiles=Object.fromEntries(['index.html','prototype.css','prototype.js','../design-system/tokens.css','../../process/evaluations/room-book-specimen.html'].map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'docs/product-design/prototype',n))).digest('hex')]));
  const report={runId,scope:'Product Design prototype only; not application acceptance, geography, database concurrency, authentication or performance verification.',selection:only.length?only:'All declared design checks',started,finished:new Date().toISOString(),node:process.version,playwright:'1.66.0',browser:browserChannel,browserVersion,prototypeFiles,results,errors,summary:{passed:results.filter(r=>r.result==='PASS').length,failed,notRun,required:selected.length,automationComplete:failed===0&&notRun===0&&errors.length===0},manualDesignReview:'Separate review required; not inferred from automated results.',productDesignApproval:'PENDING',applicationAcceptance:'NOT RUN'};
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2)+'\n');fs.writeFileSync(path.join(root,'dist/latest-design-run.txt'),out);
  console.log(JSON.stringify(report.summary));if(!report.summary.automationComplete)process.exitCode=1;
 }
})();
