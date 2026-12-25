const gear=[
 ['SkyBox RGB-Bi','SKY-RGB',250,4,'box','skybox|sky box','rgb[- ]?bi|rgb'],
 ['SkyBox Bi','SKY-BI',210,3,'box','skybox|sky box','bi|bicolor'],
 ['Underwater Panel 7000 Bi','UWP-7000',100,6,'panel','underwater(?: led)? panel','7000(?: bi)?'],
 ['Underwater Panel 5000 Bi','UWP-5000',85,3,'panel','underwater(?: led)? panel','5000(?: bi)?'],
 ['Underwater Panel 1150 RGB','UWP-1150',75,1,'panel','underwater(?: led)? panel','1150(?: rgb)?'],
 ['Underwater Panel 3500 Bi','UWP-3500',80,3,'panel','underwater(?: led)? panel','3500(?: bi)?'],
 ['Wireless Dimmer','DIM-WL',30,12,'dimmer','wireless dimmer',''],
 ['RGB LED Tube 4 ft','TUB-4',45,10,'tube','rgb led tube|led tube','4 ?ft'],
 ['RGB LED Tube 2 ft','TUB-2',35,6,'tube','rgb led tube|led tube','2 ?ft'],
 ['T-Panel','TP-01',90,5,'panel','t[- ]panel','']
]
const samples=[
 ['Maya Chen','Northline Films','Lighting package for studio shoot','10:42 AM','Hi Phương,\n\nCould you send over a quote for 2 SkyBox RGB-Bi units, 4 Underwater Panels 7000 Bi and 3 wireless dimmers? We’d like to pick up on Jan 12, 2027 and return on Jan 14, 2027.\n\nThanks, Maya'],
 ['Ethan Brooks','West Coast Motion','Underwater shoot • gear request','10:18 AM','Hi team,\n\nCan you quote 3 underwater panels and 1 SkyBox for our pool shoot? Pickup on Jan 18, 2027. We’re still confirming the wrap date.\n\nThanks, Ethan'],
 ['Sofia Reyes','Pacific Frame','LED tubes for music video','9:56 AM','Hello, could we rent 12 RGB LED tubes 4 ft and 2 wireless dimmers from Jan 19, 2027 to Jan 21, 2027? Let me know what’s available.'],
 ['Noah Kim','Glasshouse Pictures','Revised equipment list','9:24 AM','Change of plans. We originally asked for 4 SkyBox Bi, but now only need 2 SkyBox Bi for Jan 25, 2027 to Jan 26, 2027. Please revise our quote.'],
 ['Amelia Davis','Studio Alder','Pickup for the spring campaign','8:51 AM','Good morning! Could you price 4 T-Panels and 6 wireless dimmers for Feb 2, 2027 through Feb 5, 2027? We’ll collect from the shop.'],
 ['Liam Wilson','Fieldwork Media','Quote for a one-day interview','8:17 AM','Hi Phương, can you quote 1 SkyBox Bi and 2 RGB LED tubes 2 ft? Pickup Feb 8, 2027. Return Feb 8, 2027. Thanks!'],
 ['Ava Patel','Stillwater Studio','Return inspection for order 821','Yesterday','One of the panels came back with a cracked housing. A cable is missing too. How do we report the damage?']
]
// Local text classifier. Train a multinomial Naive Bayes model on short synthetic examples.
const corpus={
 Rental:['quote for lighting gear pickup return','rent a skybox dimmer panel','rental equipment dates for shoot','lighting package quote and availability','price led tubes rental order'],
 Revision:['change our order instead','revised equipment list replace quantity','please revise original request','changed plans now only need fewer','correction cancel and update dates'],
 Returns:['gear came back damaged repair','missing cable reported damage','broken item return inspection','lost equipment cracked housing','issue returning kit faulty'],
 Billing:['invoice payment due','billing question charged twice','outstanding balance receipt','refund credit card']
}
const words=s=>(s.toLowerCase().match(/[a-z]+/g)||[]).filter(x=>x.length>2&&!['for','from','and','the','how','with','our','can','you','need','please','are'].includes(x))
const vocab=new Set(words(Object.values(corpus).flat().join(' ')))
const model=Object.entries(corpus).map(([k,ss])=>[k,words(ss.join(' '))])
function predict(s){
 const w=words(s).filter(t=>vocab.has(t))
 if(!w.length)return 'Other'
 return model.map(([k,list])=>[k,w.reduce((sum,t)=>sum+Math.log((1+list.filter(x=>x===t).length)/(list.length+vocab.size)),0)]).sort((a,b)=>b[1]-a[1])[0][0]
}
const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
function datesOf(s){
 let from='',to=''
 for(const m of s.matchAll(/\b(20\d\d-\d\d-\d\d|([a-z]{3})[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d\d))\b/gi)){
  let d=m[2]?m[4]+'-'+String(months.indexOf(m[2].toLowerCase())+1).padStart(2,'0')+'-'+m[3].padStart(2,'0'):m[1]
  if(!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)continue
  if(/return(?:ing)?(?: on)?\s*$/i.test(s.slice(0,m.index))||from)to=d
  else from=d
 }
 return {from,to}
}
function parse(s){
 const last=new Map(),replacements=[]
 const rows=[],ns='zero one two three four five six seven eight nine ten eleven twelve'.split(' ')
 const p=new RegExp('(?:\\b(\\d+|'+ns.join('|')+')\\s*(?:x\\s*|×\\s*)?)?\\b('+[...new Set(gear.map(g=>g[5]))].join('|')+')(?:es|s)?\\b','gi')
 for(const m of s.matchAll(p)){
  const opts=gear.map((g,i)=>i).filter(i=>new RegExp('^(?:'+gear[i][5]+')$','i').test(m[2]))
  const tail=s.slice(m.index+m[0].length).replace(/^[\s(-]+/,'')
  const id=opts.find(i=>!gear[i][6]||new RegExp('^(?:'+gear[i][6]+')\\b','i').test(tail))
  const n=m[1]?.toLowerCase()
  const row={id:id??-1,qty:n?Number(n)||Math.max(0,ns.indexOf(n)):0,name:m[2]}
  // Only replace a repeated, exact SKU when the text explicitly revises it.
  const old=last.get(id)
  const between=old?s.slice(old.end,m.index):''
  const replacement=/\b(?:now (?:only )?(?:need|want|require)|instead (?:need|want)|(?:change|revise|reduce|increase|update|switch)(?:d)? (?:it )?to|make (?:that|it))\s*$/i.test(between)
    || (/\b(?:change|revise|reduce|increase|update|switch)(?:d)? (?:from )?$/i.test(s.slice(0,old?.start)) && /\bto\s*$/i.test(between))
  if(old && row.qty>0 && replacement && !/\b(?:additional|extra|also|another|more)\b/i.test(between)){
   replacements.push({id,was:rows[old.index].qty,now:row.qty})
   rows[old.index]=row
  }else rows.push(row)
  if(id!==undefined)last.set(id,{index:rows.indexOf(row),start:m.index,end:m.index+m[0].length})
 }
 return {...datesOf(s),rows,replacements}
}
function create(data,id,manual=false){
 const [name,org,subject,time,body]=data
 const type=predict(subject+' '+body)
 const {replacements,...parsed}=parse(body)
 return {name,org,subject,time,body,id,type,replacements,...(manual?{from:'',to:'',rows:[]}:parsed),initial:structuredClone(parsed),manual,ms:0,saved:false,notes:'',revision:replacements.length>0||/instead|revis|originally|cancel|correction|change of plans/i.test(subject+' '+body)||type==='Revision'}
}
function migrateRevision(x){
 if(x.replacements!==undefined||x.manual||x.saved)return
 const {replacements,rows}=parse(x.body)
 x.replacements=replacements
 if(!replacements.length)return
 // Preserve staff edits, saved approvals and all other requests.
 const matches=(a,b)=>a.length===b.length&&a.every((q,i)=>q.id===b[i].id&&q.qty===b[i].qty)
 if(matches(x.rows,x.initial.rows)){
   x.rows=structuredClone(rows)
   x.follow=false
   x.notes=''
 }
 x.initial.rows=rows
 x.revision=true
}
const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(n)
function summary(r){
 let days=(Date.parse(r.to)-Date.parse(r.from))/86400000+1
 let issues=[],sum=0,units={}
 if(r.discrepancy&&!r.checked)issues.push(r.discrepancy)
 if(!r.from)issues.push('Confirm pickup date')
 if(!r.to)issues.push('Confirm return date')
 if(days<1)issues.push('Check date order')
 if(!(days>0))days=0
 if(!r.rows.length)issues.push('Add equipment')
 if(r.revision&&!r.replacements?.length&&!r.checked)issues.push('Verify the revision')
 if(!['Rental','Revision'].includes(r.type)&&!r.checked&&!r.replacements?.length)issues.push('Confirm rental intent')
 for(let {qty,id,name} of r.rows){
   if(id<0)issues.push('Choose '+name+' variant')
   if(!Number.isInteger(qty)||qty<=0||qty>999)issues.push('Check quantity')
   if(id>=0&&qty>0&&Number.isInteger(qty)&&qty<=999){units[id]=(units[id]||0)+qty;sum+=gear[id][2]*qty*days}
 }
 const shortages=Object.keys(units).filter(id=>units[id]>gear[id][3])
 for(const id of shortages){
  const [name,,,stock]=gear[id]
  issues.push(name+' · '+units[id]+' requested, '+stock+' in stock. Short by '+(units[id]-stock)+'.')
 }
 return {days,sum,issues:[...new Set(issues)],units,shortages}
}
