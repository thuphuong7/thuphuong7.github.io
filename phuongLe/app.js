const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const dialog=$('dialog'),key=version?'beamdesk-compare-'+version:'beamdesk-v1',initial=()=>samples.map((x,i)=>create(x,1048-i))
let db,mode='Inbox',tab=0,query='',now=performance.now(),timer,active=true
try{db=JSON.parse(localStorage.getItem(key))}catch{}
db=db||{items:initial(),logs:[]}
db.items.forEach(migrateRevision)
let r=db.items.find(x=>x.id===Number(params.get('request')))||db.items[0]
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{toast('Browser storage unavailable. Keep this tab open.')}}
function tick(){
 const t=performance.now()
 if(active&&mode==='Inbox'&&r&&!r.saved&&!$('main').classList.contains('listing'))r.ms+=t-now
 now=t
}
document.addEventListener('visibilitychange',()=>{tick();active=!document.hidden;save()})
window.addEventListener('pagehide',()=>{tick();save()})
function toast(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',3200)}
function pop(title,body,footer=''){
 dialog.innerHTML='<div class="between dtop"><h2 id="dt">'+title+'</h2><button class=icon aria-label="Close" onclick="dialog.close()">'+ic('close',21)+'</button></div><div class=content>'+body+'</div>'+(footer?'<div class="flex dfoot">'+footer+'</div>':'')
 dialog.setAttribute('aria-labelledby','dt')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const btn=(txt,fn,style='outline',ico='')=>'<button class="'+style+'" onclick="'+fn+'">'+(ico?ic(ico,17):'')+txt+'</button>'
const icon=(ico,txt,fn,disable=false)=>'<button class=icon title="'+txt+'" aria-label="'+txt+'" onclick="'+fn+'" '+(disable?'disabled':'')+'>'+ic(ico)+'</button>'
const cancel=btn('Cancel','dialog.close()')
function state(x){
 if(x.saved)return ['Approved','pass']
 const {issues,shortages}=summary(x)
 if(shortages.length)return [x.follow?'Shortage · reply drafted':'Stock shortage','short']
 return x.follow?['Reply drafted','pass']:issues.length?['Needs info','warn']:['For review','']
}
const badge=x=>'<span class="stat '+state(x)[1]+'">'+state(x)[0]+'</span>'
function avatar(x){
 const [bg,color]=[['#dce8fc','#23569e'],['#f9e2d4','#914725'],['#dfefe5','#276b49'],['#ece3fb','#673ba3'],['#f8e3ea','#963a63'],['#d7ebed','#235866'],['#ece8df','#6b5834']][Math.abs(1048-x.id)%7]
 return '<span class=avatar style="background:'+bg+';color:'+color+'">'+esc(x.name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase())+'</span>'
}
const tabs=['All','For review','Needs info','Approved']
let results=[]
let previousId=r?.id
function updateRequestUrl(){
 const url=new URL(location.href)
 if(r&&!($('main').classList.contains('listing')&&matchMedia('(max-width:760px)').matches))url.searchParams.set('request',r.id)
 else url.searchParams.delete('request')
 if(url.href!==location.href)history.replaceState(history.state,'',url)
}
function matches(x){
 const inTab=!tab||state(x)[0]===tabs[tab]||(tab===2&&state(x)[1]==='short')
 return inTab&&[x.name,x.org,x.subject,x.body,x.id].join(' ').toLowerCase().includes(query.trim().toLowerCase())
}
function filterRequests(index){
 tick()
 tab=index
 query=$('search').value
 list(true)
 render()
 $('queue').scrollTop=0
 $('queue').querySelector('.sel')?.scrollIntoView({block:'nearest'})
}
function list(filtering=false){
 // Changing a quote can move it out of the active status tab. Keep the
 // edited request selected, especially when continuing to email delivery.
 if(!filtering&&r&&!matches(r))tab=0
 results=db.items.filter(matches)
 if(!results.includes(r))r=results.find(x=>x.id===previousId)||results[0]||null
 if(r)previousId=r.id
 updateRequestUrl()
 $('resultCount').textContent=results.length
 $('filters').innerHTML=tabs.map((t,i)=>'<button class="'+(i===tab?'on':'')+'" aria-pressed="'+(i===tab)+'" onclick="filterRequests('+i+')">'+t+'</button>').join('')
 $('queue').innerHTML=results.map(x=>'<button class="msg '+(x===r?'sel':'')+'" onclick="openItem('+x.id+')" aria-current="'+(x===r)+'">'+avatar(x)+'<div class=grow><div class=between><b>'+esc(x.name)+'</b><time>'+esc(receivedLabel(x))+'</time></div><div class=clip>'+esc(x.subject)+'</div>'+badge(x)+'</div></button>').join('')||'<div class="empty queueEmpty">No requests match this view.<p>'+btn('Clear filters','clearFilters()')+'</p></div>'
}
function clearFilters(){$('search').value='';filterRequests(0);$('search').focus()}
function openItem(id){
 tick();save()
 r=db.items.find(x=>x.id===id)
 if(mode!=='Inbox'){query='';tab=0;view('Inbox')}
 else{
  $('main').classList.remove('listing')
  list();render()
 }
 $('queue').querySelector('.sel')?.scrollIntoView({block:'nearest'})
}
function view(m,listing=false){
 tick();mode=m;save()
 $('nav').innerHTML=['Inbox','Quotes','Equipment','Performance'].map(x=>btn(x,"view('"+x+"',true)",mode===x?'active':'',x)).join('')
 $('main').className=m==='Inbox'?'desk'+(listing&&matchMedia('(max-width:760px)').matches?' listing':''):''
 if(m!=='Inbox')return page()
 $('main').innerHTML='<aside><div class=head><div class=between><div class=flex><h2>Inbox</h2><span class=count id=resultCount aria-live=polite>'+db.items.length+'</span></div>'+btn('New request','compose()','outline','edit')+'</div><label class=search>'+ic('search')+'<input type=search id=search value="'+esc(query)+'" placeholder="Search requests" aria-label="Search requests"><kbd>/</kbd></label><div class=tabs id=filters></div></div><div class=queue id=queue></div></aside><article id=article></article>'
 $('search').addEventListener('input',()=>filterRequests(tab))
 list();render()
}
matchMedia('(max-width:760px)').addEventListener('change',()=>{
 if(mode==='Inbox')updateRequestUrl()
})
function render(keep=false){
 if(!r){
  if(matchMedia('(max-width:760px)').matches)$('main').classList.add('listing')
  $('article').innerHTML='<div class="empty noSelection" role=status><h2>No matching requests</h2><p>Try another search or clear your filters.</p>'+btn('Clear filters','clearFilters()')+'</div>'
  return
 }
 const y=keep?$('scroll')?.scrollTop:0
 const idx=results.indexOf(r)
 $('article').innerHTML='<div class=scroll id=scroll><section><div class=inner><div class=mail><div class="between toolbar"><div class=meta>'+btn('Inbox',"view('Inbox',true)",'mobile icon','prev')+'<span class=req>Request #'+r.id+'</span><span class=sep></span>'+badge(r)+'</div><div class=flex>'+icon('prev','Previous request','openItem(results['+(idx-1)+'].id)',idx===0)+icon('next','Next request','openItem(results['+(idx+1)+'].id)',idx===results.length-1)+'</div></div><h1>'+esc(r.subject)+'</h1><div class=sender>'+avatar(r)+'<div class=grow><b>'+esc(r.name)+'</b><div class=sub>'+esc(r.org)+'</div></div><time class=sub>'+esc(receivedLabel(r,true))+'</time></div><div class=body>'+esc(r.body)+'</div></div></div></section><section class=quote><div class=inner id=quote></div></section></div><div class=action id=action></div>'
 quote();$('scroll').scrollTop=y||0
}
function sourceLabel(x){
 if(x.manual)return 'Manual entry'
 if(x.discrepancy)return 'Review AI discrepancy'
 return x.cloud?'AI extraction':'Rule-based extraction'
}
function quote(){
 const {days,units,issues,sum,shortages}=summary(r),lock=r.saved?'disabled':''
 if(['Returns','Billing'].includes(r.type)&&!r.checked&&!r.saved){
 const rt=r.type==='Returns'
 $('quote').innerHTML='<div class="between"><h2>'+(rt?'Return inspection':'Billing enquiry')+'</h2>'+btn('Review classification','explain()','outline','info')+'</div><div class="table route"><h3>'+(rt?'Route to the shop technician':'Route to the bookkeeper')+'</h3><p>'+(rt?'Match the returned equipment to its order. Record missing accessories and request inspection photos before discussing charges.':'Match the invoice reference to the payment record before confirming any balance.')+'</p>'+btn('Treat as a rental request','overrideType()')+'</div>'
 $('action').innerHTML='<div class="between inner"><span class=sub>Staff review required</span>'+btn(r.follow?'Edit draft':'Draft reply','review()','primary','mail')+'</div>'
 return
}
 const field=(title,k)=>'<label>'+title+'<input aria-label="'+title+'" type=date min="2000-01-01" max="2099-12-31" required value="'+r[k]+'" '+lock+' onchange="dateChange(\''+k+'\',this)"></label>'
 const source='<button type="button" class="tag" onclick="explain()" aria-haspopup="dialog">'+ic('info',16)+sourceLabel(r)+'</button>'
 let html='<div class="quoteHead"><h2>'+(r.saved?'Approved quote':'Draft quote')+'</h2>'+source+(r.saved?btn('Print quote','printQuote()','outline','print'):btn('Add item','pick(-1)','outline','add'))+'</div>'
 html+='<div class=dates>'+field('Pickup','from')+field('Return','to')+'<small>'+ic('calendar',16)+(days?days+' rental day'+(days===1?'':'s'):'Dates needed')+'</small></div>'
 if(r.replacements?.length&&!r.manual){
   const label=r.replacements.map(({id,was,now})=>esc(gear[id][0])+' changed from '+was+' to '+now+'.').join(' ')
   html+='<div class="revisionNote">'+ic('info',17)+'<span><b>Latest request</b> · '+label+'</span></div>'
 }
 if(issues.length)html+='<div role=alert id=quoteIssues class="notice '+(shortages.length?'short':'')+'"><div class=flex>'+ic('alert')+'<span>'+issues.map(esc).join(' · ')+'</span></div>'+((r.discrepancy||r.revision||!['Rental','Revision'].includes(r.type))&&!r.checked?'<label class="flex"><input type=checkbox onchange="r.checked=true;change()">I verified the latest rental request.</label>':'')+'</div>'
 html+='<div class=table><div class="item labels"><span>Equipment</span><span style="text-align:center">Qty</span><span class=right>Daily rate</span><span class=right>Amount</span><span></span></div>'
 html+=r.rows.map(({id,qty,name},i)=>{
 let g=gear[id],bad=g&&units[id]>g[3],label=esc(g?g[0]:name+' · select variant')
 return '<div class="item '+(bad?'short':'')+'"><div class=prod>'+photo(id)+'<div class=grow>'+(r.saved?'<b>'+label+'</b>':'<button onclick="pick('+i+')">'+label+ic('down',15)+'</button>')+'<div class="sku '+(!g||bad?'warn':'')+'">'+(g?g[1]+' · '+g[3]+' in stock':'No exact match')+'</div></div></div><label class=quantity><span>Quantity</span><input '+lock+(bad?' aria-invalid="true" aria-describedby="quoteIssues"':'')+' aria-label="Quantity for '+label+'" type=number class="qty '+(bad?'bad':'')+'" min=1 max=999 required value="'+(qty||'')+'" onchange="qtyChange('+i+',this)"></label><span class="right rate">'+(g?money(g[2]):'—')+'</span><b class="right amount">'+(g&&days&&qty?money(g[2]*days*qty):'—')+'</b>'+(r.saved?'':icon('delete','Remove '+label,'removeRow('+i+')'))+'</div>'
 }).join('')||'<div class=empty>No equipment added yet.</div>'
 html+='</div><div class=footnote>'+ic('info',15)+'Demo rates and stock · Pickup and return days included · Before tax</div>'
 $('quote').innerHTML=html
 $('action').innerHTML='<div class="between inner"><div class=flex><span class=sub>Subtotal</span><strong class=total>'+(issues.length?'Pending':money(sum)+'<small>CAD</small>')+'</strong></div>'+btn(r.saved?'View reply':issues.length?'Draft reply':'Review quote','review()','primary',r.saved||issues.length?'mail':'Quotes')+'</div>'
}
function overrideType(){r.checked=true;change()}
function change(){r.notes='';r.follow=false;save();list();render(true)}
function dateChange(k,el){r[k]=el.validity.valid?el.value:'';refreshFields(el)}
function qtyChange(i,el){r.rows[i].qty=el.validity.valid?+el.value:0;refreshFields(el)}
function refreshFields(el){
 r.notes='';r.follow=false;save()
 const node=$('article'),parent=el.parentElement

 setTimeout(()=>{
  if(!parent.isConnected)return
  const activeElem=document.activeElement
  const at=Array.from(node.querySelectorAll('input,button')).indexOf(activeElem)
  list();render(true)
  if(at>=0&&!dialog.open)$('article').querySelectorAll('input,button')[at]?.focus({preventScroll:true})
 },160)
}
function removeRow(i){r.rows.splice(i,1);change()}
function pick(i){
 pop(i===-1?'Add equipment':'Change equipment',gear.map(([n,k,c,s],idx)=>'<button class=pick onclick="assign('+i+','+idx+')">'+photo(idx)+'<div class=grow>'+n+'<small>'+k+' · '+s+' in stock</small></div>'+money(c)+'</button>').join(''))
}
function assign(i,id){if(i<0)r.rows.push({id,qty:1,name:gear[id][0]});else r.rows[i].id=id;dialog.close();change();if(i<0)$('scroll').scrollTop=$('scroll').scrollHeight}
const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric'})
function reply(){
 const {issues,sum,days,units}=summary(r)
 let intro='Hi '+r.name.split(' ')[0]+',\n\n',end='\n\nBest,\nPhương'
 if(!issues.length)return intro+(r.replacements?.length?'Thanks for the update! Here’s the revised estimate for ':'Thanks for reaching out! Here’s our estimate for ')+fmt(r.from)+' to '+fmt(r.to)+' ('+days+' rental day'+(days===1?'':'s')+').\n\n'+r.rows.map(x=>x.qty+' × '+gear[x.id][0]+' — '+money(gear[x.id][2]*days*x.qty)).join('\n')+'\n\nSubtotal: '+money(sum)+' CAD before tax.\n\nThis estimate is subject to an availability check. Please let me know if you’d like us to proceed.'+end
 if(r.type==='Returns'&&!r.checked)return intro+'Thanks for letting us know. Could you share any photos of the affected gear? Our team will review the return and follow up with next steps.'+end
 if(r.type==='Billing'&&!r.checked)return intro+'Thanks for your message. Could you confirm your invoice reference so our office can review this for you?'+end
 let prompts=[]
 if(!r.from||!r.to||!days)prompts.push('your '+(!r.from&&!r.to||r.to&&r.from?'pickup and return dates':!r.from?'pickup date':'return date'))
 if(r.rows.some(x=>x.id<0))prompts.push('the exact model for '+r.rows.filter(x=>x.id<0).map(x=>x.name).join(' and '))
 if(!r.rows.length||r.rows.some(x=>!x.qty)||(r.revision&&!r.replacements?.length))prompts.push('the final gear list and quantities')
 let short=Object.keys(units).filter(i=>units[i]>gear[i][3]).map(i=>gear[i][0])
 return intro+'Thanks for reaching out. '+(prompts.length?'Could you confirm '+prompts.join(' and ')+'? ':'')+(short.length&&(!r.revision||r.replacements?.length)?'We need to check options for '+short.join(', ')+'. Would you be open to alternatives? ':'')+'We’ll check availability before confirming any equipment.'+end
}
function review(){
 const ready=!summary(r).issues.length
 pop(r.saved?'Approved reply':ready?'Review quote & reply':'Review reply','<p class=sub>To '+esc(r.name)+' · '+esc(r.org)+'</p><label class=field>Re: '+esc(r.subject)+'<textarea id=reply rows=10 required '+(r.saved?'readonly':'')+'>' +esc(r.notes||reply())+'</textarea></label>'+(r.saved?'':ready?'<label class="flex check"><input type=checkbox id=verify required>I checked the dates, equipment and quantities against the latest request and verified the total.</label>':'<p class=sub>This draft requests information only.</p>')+'<p class=tiny>Approval saves your work locally. Sending is a separate step.</p>',r.saved?btn('Reopen quote','reopen()')+btn('Prepare email','delivery()','primary','mail'):btn(ready?'Approve only':'Save draft','approve()')+btn(ready?'Approve & prepare email':'Prepare email','approve(true)','primary','mail'))
}
function approve(next=false){
 const val=$('reply').value.trim()
 if(!val){$('reply').value='';$('reply').reportValidity();return}
 const ready=summary(r).issues.length===0
 if(ready&&!$('verify').checked){$('verify').reportValidity();return}
 tick();r.notes=val;r.saved=ready;r.follow=!ready
 if(ready){db.logs.unshift({id:r.id,subject:r.subject,manual:r.manual,ms:r.ms,edits:JSON.stringify(r.initial)!==JSON.stringify({from:r.from,to:r.to,rows:r.rows}),sum:summary(r).sum});r.ms=0}
 dialog.close();save();list();render(true);if(next){delivery();return}toast(ready?'Quote approved · Saved to Quotes':'Reply saved locally · No email sent')
}
function reopen(){dialog.close();tick();r.saved=false;save();list();render(true)}
function printQuote(){
 const {days,sum}=summary(r)
 $('print').innerHTML='<h1>Beamdesk / Quote #'+r.id+'</h1><p>Prepared for '+esc(r.name)+' · '+esc(r.org)+'</p><p>'+fmt(r.from)+' to '+fmt(r.to)+' · '+days+' billable days</p><table><tr><th>Equipment</th><th>Qty</th><th>Rate / day</th><th>Amount</th></tr>'+r.rows.map(({id,qty})=>'<tr><td>'+gear[id][0]+'</td><td>'+qty+'</td><td>'+money(gear[id][2])+'</td><td>'+money(gear[id][2]*qty*days)+'</td></tr>').join('')+'</table><h2>Subtotal '+money(sum)+' CAD before tax</h2><p>Portfolio demonstration · Fictional rates and inventory. No reservation.</p>';window.print()
}
function compose(){
 pop('New request','<form id=newform><label class=field>Client name<input id=person required maxlength=70 placeholder="Jamie Park"></label><label class=field>Client email (optional)<input type=email autocomplete=off id=recipient maxlength=254></label><label class=field>Company<input id=org maxlength=80 placeholder="Harbour Films"></label><label class=field>Subject<input id=subject maxlength=140 placeholder="Rental quote"></label><label class=field>Request text<textarea id=body rows=6 required maxlength=5000 placeholder="Can we rent 2 SkyBox Bi from Jan 18, 2027 to Jan 20, 2027?"></textarea></label><p class=tiny>Use fictional details. For best results, use catalogue names, quantities first and full dates with the year. Verify all extracted items.</p><label class="flex check"><input type=checkbox id=manual>Start with a blank quote for manual timing</label></form>',btn('Load example','loadSample()','outline')+btn('Create request','submitRequest()','primary'))
 setupLive();$('newform').onsubmit=e=>{e.preventDefault();submitRequest()}
}
function loadSample(){['person','org','subject','body'].forEach((k,i)=>$(k).value=['Jamie Park','Harbour Films','Interview lighting','Could you quote 2 SkyBox Bi and 3 wireless dimmers for Jan 18, 2027 to Jan 20, 2027?'][i])}
async function submitRequest(){
 if(!$('newform').reportValidity())return
 if(!$('body').value.trim()||!$('person').value.trim())return
 const v=k=>$(k).value.trim()
 let x=create([v('person'),v('org')||'Independent',v('subject')||'Rental inquiry',new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}),v('body')],db.items[0].id+1,$('manual').checked)
 x.receivedAt=new Date().toISOString();x.email=v("recipient");if(!await processRequest(x))return;tick();db.items.unshift(x);r=x;tab=0;query='';dialog.close();view('Inbox')
}
function explain(){
 const rows=r.manual?[]:r.initial.rows
 const facts=[
  ['Request type',esc(r.type)+' (local classifier)'],
  ['Equipment',r.manual?'Entered by staff':r.discrepancy?'Cloudflare Workers AI and catalogue rules disagree':r.cloud?'Cloudflare Workers AI':'Local catalogue rules'],
  ['Rental dates',r.manual?'Entered by staff':'Local date rules'],
  ['Pricing','Fixed daily rates in CAD'],
  ['Inventory','Sample stock only'],
  ['Reply','Editable template with staff approval']
 ]
 const alert=r.discrepancy?'<p class="notice">'+esc(r.discrepancy)+' Model output: '+(r.aiRows.map(q=>esc((q.qty||'?')+' × '+(gear[q.id]?.[0]||'Unknown'))).join(', ')||'No equipment')+'.</p>':''
 const initial=r.manual?'<p>Staff started with a blank quote.</p>':'<h3>Initial draft</h3><p>'+esc(r.initial.from||'Pickup unknown')+' – '+esc(r.initial.to||'Return unknown')+'</p>'+rows.map(x=>'<p>'+(x.qty||'?')+' × '+esc(gear[x.id]?.[0]||x.name+' (unresolved)')+'</p>').join('')
 pop('Request analysis',alert+'<dl class="analysis">'+facts.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'+initial+'<p class=sub>Compare the draft with the latest email. Check live availability before confirming equipment.</p>')
}
function help(){
 pop('Beamdesk · Demo guide','<p>AI Rental Operations Assistant by Phương · <a href="./ideas.html">Development Ideas</a></p><p class=aiBox>'+limitNote+'</p><p class=sub>A front desk workspace for a film lighting rental team. Use fictional requests and rates. Enter a test address you control for email demos.</p><h3>Try a review</h3><p>Check Maya’s order, open Review quote and approve the draft. Print the estimate from Quotes.</p><h3>Check a revision</h3><p>Noah asked for two lights instead of four. Beamdesk excludes the earlier quantity. Verify that the draft lists two lights for two days at $210 per day, totalling $840 before tax. Ethan’s request needs a clarification reply.</p><h3>Compare handling time</h3><p>Use New request and load the same example twice, once with a blank quote. Approve both to compare in Performance.</p><h3>How it works</h3><p class=sub>A local AI classifier suggests intent. Rules match items, dates and rates. Templates draft replies for human review. Use Settings to choose how to send a reviewed message. No live inbox or booking sync.</p>',btn('Reset demo','resetAsk()')+btn('Close','dialog.close()','primary'))
}
function resetAsk(){pop('Reset this demo?','This clears requests, approvals and timing history on this browser and restores the original examples.',cancel+btn('Reset demo','resetAll()','dark'))}
function resetAll(){tick();db={items:initial(),logs:[]};r=db.items[0];query='';tab=0;dialog.close();view('Inbox')}
function secs(ms){return Math.round(ms/1000)+'s'}
function page(){
 let html=''
 if(mode==='Equipment'){
 html='<p>Sample daily rates in CAD. Stock is a fixed snapshot for individual estimates.</p>'+gear.map(([n,k,c,s],i)=>'<div class=line>'+photo(i)+'<div class=grow><b>'+n+'</b><p>'+k+'</p></div><small>'+s+' in stock</small><b>'+money(c)+'</b></div>').join('')
 }else if(mode==='Quotes'){
 const saved=db.items.filter(x=>x.saved),other=db.items.filter(x=>!x.saved&&x.rows.length)
 const lines=arr=>arr.map(x=>'<button class=line onclick="openItem('+x.id+')">'+ic('Quotes')+'<div class=grow><b>#'+x.id+' · '+esc(x.name)+'</b><p>'+esc(x.subject)+'</p></div>'+badge(x)+'<b>'+(summary(x).issues.length?'Pending':money(summary(x).sum))+'</b>'+ic('next')+'</button>').join('')
 html='<p>Open an approved estimate to print it or prepare an email.</p><h2>Approved ('+saved.length+')</h2>'+(lines(saved)||'<div class=empty>Review a draft to save your first approved quote.</div>')+'<h2>Drafts ('+other.length+')</h2>'+lines(other)
 }else{
 const avg=m=>{const a=db.logs.filter(x=>x.manual===m);return a.length?secs(a.reduce((n,x)=>n+x.ms,0)/a.length)+' avg. · '+a.length+(a.length===1?' approval':' approvals'):'No approvals yet'}
 html='<p>Time spent viewing each request in the foreground, including review. Idle time in the open tab counts. Reapprovals start a new session.</p><h2>Handling time</h2>'+[false,true].map(m=>'<div class=line><b class=grow>'+(m?'Manual entry':'Assisted entry')+'</b>'+avg(m)+'</div>').join('')+'<h2>Approval history</h2>'+(db.logs.map(x=>'<div class=line><div class=grow><b>#'+x.id+' · '+esc(x.subject)+'</b><p>'+(x.manual?'Manual':x.edits?'Assisted · fields edited':'Assisted · unchanged fields')+'</p></div>'+money(x.sum)+'<b>'+secs(x.ms)+'</b></div>').join('')||'<div class=empty>Load the same example twice using New request.<br>Choose manual entry for one run, then approve both quotes.</div>')+'<p class=tiny>Compare similar requests only. Editing a field does not necessarily mean the initial extraction was wrong.</p>'
 }
 $('main').innerHTML='<div class=sheet><div class=between><h1>'+mode+'</h1>'+btn('New request','compose()','outline','edit')+'</div>'+html+'</div>'
 $('main').scrollTop=0
}
$('about').innerHTML=ic('help')+'Demo guide'
$('about').setAttribute('aria-label','Demo guide')
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dialog.open&&$('search')&&!['INPUT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();if(matchMedia('(max-width:760px)').matches){$('main').classList.add('listing');updateRequestUrl()};$('search').focus()}})
view('Inbox',!params.has('request'))

if(version){document.title='Beamdesk · Rental inbox';document.querySelector('.sel')?.scrollIntoView({block:'nearest'})}

