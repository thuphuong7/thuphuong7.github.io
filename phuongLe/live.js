const accessLink='<a href="mailto:thuphuongpy2004@gmail.com?subject=Asking%20for%20more%20demo%20of%20BeamDesk">Request more demo access</a>'
const limitNote='Up to 10 AI calls per IP and 20 across the demo each day. Resets at midnight Vancouver time. Shared networks share a limit. '+accessLink+'.'
function setupLive(){
 const form=$('newform')
 form.insertAdjacentHTML('beforeend','<div class="aiBox"><label class="flex check"><input type=checkbox id=live disabled>Extract equipment with Cloudflare Workers AI</label><p id=liveStatus class=tiny role=status>Checking availability…</p><p class=tiny>'+limitNote+'</p></div>')
 const live=$('live'),manual=$('manual'),status=$('liveStatus')
 live.onchange=()=>{if(live.checked)manual.checked=false}
 manual.onchange=()=>{if(manual.checked)live.checked=false}
 fetch('./api/status',{cache:'no-store'}).then(res=>res.json()).then(x=>{
  if(!x.enabled)throw Error()
  live.disabled=false;status.textContent='Optional. Only request text is sent to Cloudflare Workers AI. Use fictional details only. One attempt counts even if it fails.'
 }).catch(()=>status.textContent='Live model unavailable. You can still use the local demo without spending an AI call.')
}
async function processRequest(x){
 const live=$('live'),form=$('newform'),msg=$('liveStatus')
 if(!live.checked)return true
 if(x.body.length>1800){msg.textContent='Please shorten the request to 1,800 characters or use the local demo.';return false}
 const buttons=[...dialog.querySelectorAll('input,textarea,button')].filter(el=>!el.disabled)
 buttons.forEach(el=>el.disabled=true)
 msg.textContent='Analysing this request…'
 try{
  const res=await fetch('./api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:x.body}),signal:AbortSignal.timeout(24000)})
  if(res.status===429)throw Error('Daily limit reached. Continue locally or request more access.')
  if(!res.ok){
   const reason=(await res.json().catch(()=>({}))).reason||res.status
   throw Error('Live extraction unavailable ('+reason+'). Choose Create request again to continue locally.')
  }
  const data=await res.json()
  if(!form.isConnected||!dialog.open)return false
  const proposed=data.items.map(item=>({id:gear.findIndex(g=>g[1]===item.sku),qty:item.qty||0,name:'Unmatched item'}))
  reconcileEquipment(x,proposed)
  return true
 }catch(e){
  live.checked=false;msg.textContent=/^(Daily limit|Live extraction unavailable)/.test(e.message)?e.message:'Live extraction unavailable. Choose Create request again to continue locally.'
  msg.scrollIntoView({block:'nearest'});return false
 }finally{buttons.forEach(el=>el.disabled=false)}
}

function reconcileEquipment(x,proposed){
 const key=rows=>rows.map(row=>row.id+'x'+row.qty).sort().join(',')
 const local=x.rows
 x.cloud=true
 if(local.length&&key(local)!==key(proposed)){
  x.discrepancy=proposed.length?'AI and catalogue rules disagree. Check the suggested equipment against the email.':'AI found no equipment. Check the catalogue suggestions against the email.'
  x.aiRows=proposed
  if(!local.every(row=>row.id>=0&&row.qty>0)&&proposed.length&&!x.replacements?.length)x.rows=proposed
 }else x.rows=proposed
 x.initial.rows=structuredClone(x.rows)
}
