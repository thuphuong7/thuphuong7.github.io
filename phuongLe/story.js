const revise=version==='3',desk='?v='+version+'&desk=1',id=revise?1045:1048
const openCase=desk+'&request='+id
const customer=revise?'Noah Kim':'Maya Chen'
const studio=revise?'Glasshouse Pictures':'Northline Films'
const dates=revise?'25–26 Jan 2027':'12–14 Jan 2027'
const total=revise?'$840.00':'$2,970.00'
const logo='<svg width="27" height="27" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M0 26 10 5h6L6 26zm9 0L19 5h6L15 26zm9 0L28 5h4v5l-8 16z"/></svg> Beamdesk'
const brand='<a class="logo beam-brand" href="#top">Beamdesk</a>'
const lines=revise?[['2 × SkyBox Bi','$840.00']]:[['2 × SkyBox RGB-Bi','$1,500.00'],['4 × Underwater Panel','$1,200.00'],['3 × Wireless Dimmer','$270.00']]
const staging=revise?[
 ['Read the change','Counting every mention gives six lights.','The customer changed the order from four lights to two. Compare the original email with the draft.'],
 ['Check availability','Count the original four lights again.','Beamdesk replaces the old quantity. The shop has three lights in stock, enough for Noah’s two.'],
 ['Review the new total','The extra four lights would add $1,680.','Two lights at $210 per day for two days come to $840. Review the reply before approving the estimate.']
]:[
 ['Read the gear list','Retype every item into a quote.','Beamdesk matches the equipment to the catalogue and pulls the two rental dates into the draft.'],
 ['Check the numbers','Look up rates and add the charges by hand.','The desk checks available quantities and applies three days of rental charges, including pickup and return.'],
 ['Review the reply','Write the client email from scratch.','Edit the prepared reply, check it against the request and approve the estimate. Nothing goes out automatically.']
]
function line(a,b,cls=''){return '<div class="row '+cls+'"><span>'+a+'</span><code>'+b+'</code></div>'}
const card='<div class="receipt paper"><div class="row heading"><b>Beamdesk</b><span class="press">'+logo.split(' Beamdesk')[0]+'</span></div><div class="dest">'+studio+'<br>'+customer+'</div><div class="rtitle">Rental quote <code>#'+id+'</code></div><div class="date">'+dates+'</div><div class="rule"></div>'+lines.map(x=>line(...x)).join('')+line('Subtotal',total,'sum')+'<small>CAD · Before tax</small><div class="stamp">'+(revise?'Revised':'For review')+'</div></div>'
const note='<div class="note paper"><div class="row heading"><b>'+customer+'</b><code>Jan 8 · '+(revise?'9:24':'10:42')+' AM</code></div><div class="rule"></div>'+(revise?'Change of plans. We originally asked for <s>4 SkyBox Bi</s>, but now only need <mark>2 SkyBox Bi</mark>.':'Could you send over a quote for <mark>2 SkyBox RGB-Bi</mark> units, 4 Underwater Panels 7000 Bi and 3 wireless dimmers?')+'<div class="signature">'+studio+'</div><i class="clip"></i></div>'
document.title=revise?'Beamdesk · A rental revision':'Beamdesk · From request to quote'
document.body.innerHTML=`<div class="cover" id="top"><header class="bound">${brand}<nav><a href="./ideas.html">Development Ideas</a><a class="btn light" href="${desk}">Open inbox</a></nav></header>
<main class="bound"><div class="copy"><h1>${revise?'Four lights.<br>Actually, <em>two.</em>':'From gear list<br>to rental quote.'}</h1>
<p>${revise?'Beamdesk turns rental emails into editable quotes with optional AI extraction. Check stock and catch a $1,680 quoting error in Noah’s revised order.':'Beamdesk turns a lighting request into an itemized estimate your team can check, edit and approve.'}</p>
<div class="actions"><a class="btn" href="${openCase}">${revise?'Try the live demo':'Try the rental desk'}</a><a class="btn light" href="#flow">See how it works</a></div>
<div class="by">A portfolio project by Phương Le using sample data</div></div>
<div class="art" aria-label="Example estimate for ${studio}"><div class="papers">${card}${note}</div></div></main></div>
<section class="bound" id="flow"><h2>${revise?'Which quantity belongs on the quote?':'How does a request become a quote?'}</h2>
<p>${revise?'Follow Noah’s revised order from his email to the corrected estimate.':'Follow Maya’s three-day rental from the first email to the final review.'}</p>
<div class="walk"><div class="visual"><div class="stage"><div class="paper ledger"><div class="minihead"><b>Beamdesk</b> <span>Rental desk</span></div><h3>${studio}</h3><div class="date">Request #${id} &nbsp; · &nbsp; ${dates}</div><div class="rule"></div><div id="data"></div></div><div class="paper memo" id="memo"></div></div></div>
<div class="steps">${staging.map(([heading,before,after],i)=>`<div class="step"><button aria-pressed="false" data-index="${i}"><strong>${heading}</strong><s>${before}</s><span>${after}</span></button></div>`).join('')}</div></div></section>
<section class="end"><div class="bound"><h2>${revise?'Review Noah’s quote':'Ready to review Maya’s quote?'}</h2><p>${revise?'Check the revised quantity and total before approving Noah’s quote.':'Open the request, check the quantities and approve the draft reply.'}</p><a class="btn" href="${openCase}">${revise?'Open Noah’s request':'Open Maya’s request'}</a></div></section>
<section class="bound role"><h2>My role</h2><p>I designed the rental workflow, tested AI extraction against sample requests and added a review step when the model and catalogue rules disagree.</p></section>
<div class="bound demoInfo"><a href="./ideas.html">Development Ideas</a><p>Live AI extraction allows 10 calls per IP and 20 across the demo each day. Resets at midnight in Vancouver. Local examples remain available.</p><a href="mailto:thuphuongpy2004@gmail.com?subject=Asking%20for%20more%20demo%20of%20BeamDesk">Request more demo access</a></div><footer class="bound">${brand}<span>Sample requests and rates in CAD. Sending email requires a separate action.</span></footer>`
let current=-1
function display(i){
 if(i===current)return
 current=i
 document.querySelectorAll('.step button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const details=revise?[
  line('Original request','4 units')+line('Revised request','2 units')+line('Available','3 units'),
  line('SkyBox Bi requested','2 units')+line('In stock','3 units')+line('After this rental','1 unit'),
  line('2 × SkyBox Bi','$840.00')+line('Daily rate per unit','$210.00')+line('Subtotal',total,'sum')
 ]:[line('SkyBox RGB-Bi','2 units')+line('Underwater Panel 7000 Bi','4 units')+line('Wireless Dimmer','3 units'),lines.map(x=>line(...x)).join('')+line('Subtotal',total,'sum'),line('Pickup','12 Jan')+line('Return','14 Jan')+line('Subtotal',total,'sum')]
 document.getElementById('data').innerHTML=details[i]+'<div class="flag">'+(revise?['Revision detected','Stock checked','Ready for review']:['3 items matched','Stock checked','Ready for review'])[i]+'</div>'
 document.getElementById('memo').innerHTML='<b>'+[customer,'Rental desk','Draft reply'][i]+'</b><div class="rule"></div>'+(revise?['“We originally asked for 4 SkyBox Bi, but now only need <mark>2 SkyBox Bi</mark>.”','Only the latest quantity counts toward stock and pricing.','Hi Noah, <br><br>Here’s the updated estimate for two lights. The subtotal is $840 CAD before tax.']:['“We’d like to pick up on <mark>Jan 12</mark> and return on <mark>Jan 14</mark>.”','All three items are in stock in the sample catalogue.','Hi Maya,<br><br>Here’s our estimate for Jan 12–14. The subtotal is $2,970 CAD before tax.'])[i]
}
const steps=[...document.querySelectorAll('.step')]
function update(){
 const target=innerWidth<=960?innerHeight*.73:innerHeight*.5
 let idx=0,min=Infinity
 steps.forEach((e,i)=>{const rect=e.getBoundingClientRect(),d=Math.abs(rect.top+rect.height/2-target);if(d<min){min=d;idx=i}})
 display(idx)
}
steps.forEach((e,i)=>e.querySelector('button').addEventListener('click',()=>{display(i);window.scrollBy({top:e.getBoundingClientRect().top+e.offsetHeight/2-innerHeight*(innerWidth<=960?.73:.5),behavior:'instant'})}))
window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update()

