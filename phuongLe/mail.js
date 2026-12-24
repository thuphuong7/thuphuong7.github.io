const providerNames={gmail:'Gmail',outlook:'Outlook for work',local:'Default mail app',direct:'Gmail direct'}
const mailKey='beamdesk-email'
let preferences={mode:'gmail'}
try{let setup=JSON.parse(localStorage.getItem(mailKey));if(setup&&Object.hasOwn(providerNames,setup.mode))preferences=setup}catch{}
function emailSettings(resume=false){
 const choices=Object.entries(providerNames).map(([k,title])=>'<label><input type=radio name=provider onchange="showConnection()" value="'+k+'" '+(preferences.mode===k?'checked':'')+'><span><b>'+title+'</b><small>'+({gmail:'Open a prefilled message in Gmail.',outlook:'Compose in Outlook on the web.',local:'Use the email app configured on this device.',direct:'Send from Beamdesk after Google authorization.'})[k]+'</small></span></label>').join('')
 pop('Settings','<h3>Email</h3><p class=mailNote>Choose how to send reviewed replies. This preference applies to this browser.</p><div class=mailChoices>'+choices+'</div><section id=connection hidden><p class=mailNote id=connected></p><details id=setup><summary>Set up Gmail direct</summary><p class=mailNote>Enable the Gmail API in your Google Cloud project. Use a Web application OAuth client with this authorized JavaScript origin</p><p class=mailSummary>'+esc(location.origin)+'</p><p class=mailNote>Use your own verified client. If the app is in testing, add your account as a test user. Never enter a client secret, password or API key.</p></details><label class=field>Google OAuth client ID<input id=googleId autocomplete=off placeholder="…apps.googleusercontent.com" value="'+esc(preferences.client||'')+'"></label><p class=mailNote>Google will ask for your email address and permission to send mail. Access lasts for this tab session or until it expires.</p><button class=outline id=authorize onclick="connectGoogle()">Connect Gmail</button><p role=status class=mailStatus id=authMsg></p></section><p class=mailNote>Use your own test address for demo requests. Beamdesk never sends a message when you approve a quote.</p>',btn('Cancel',resume?'delivery()':'dialog.close()')+btn('Save settings','saveMail('+resume+')','primary'))
 showConnection()
}
function saveMail(resume){
 if(!document.getElementById('connection').hidden){
  const id=document.getElementById('googleId').value.trim()
  if(!clientPattern.test(id)){
   $('authMsg').textContent='Enter your public Google Web client ID or select a compose option.'
   $('setup').open=true
   return
  }
  preferences.client=id
  if(account?.client!==id)account=null
 }
 preferences.mode=dialog.querySelector('input[name=provider]:checked').value
 try{localStorage.setItem(mailKey,JSON.stringify(preferences))}catch{}
 if(resume)delivery()
 else{dialog.close();toast('Email settings updated')}
}
function composeLink(mode,address,subject,message){
 const to=encodeURIComponent(address),title=encodeURIComponent(subject),body=encodeURIComponent(message.replace(/\r?\n/g,'\r\n'))
 if(mode==='gmail')return 'https://mail.google.com/mail/?view=cm&fs=1&to='+to+'&su='+title+'&body='+body
 if(mode==='outlook')return 'https://outlook.office.com/mail/deeplink/compose?to='+to+'&subject='+title+'&body='+body
 return 'mailto:'+to+'?subject='+title+'&body='+body
}
function lineSubject(){return 'Re: '+r.subject.replace(/[\r\n]+/g,' ')}
function delivery(){
 if(!r.notes||!(r.saved||r.follow))return
 const mode=preferences.mode,provider=providerNames[mode]
 const direct=mode==='direct',linked=!!(direct&&connected())
 const info=direct?(linked?'Send from '+esc(account.email)+'. This will send a real email. Use your own test address.':'Connect your Gmail account in Settings or choose a compose option.'):'Check the sender account and press Send in '+esc(provider)+'. '+(mode==='local'?'':'The compose URL includes the message and may appear in browser history. ')+'Use test data only.'
 const action=direct?btn(linked?'Confirm & send':'Connect Gmail',linked?'sendDirect()':'editProvider()','primary','mail'):btn(mode==='local'?'Open mail app':'Open in '+provider,'openEmail()','primary','mail')
 pop('Prepare email','<div class="between"><span class=mailNote>'+provider+'</span>'+btn('Change','editProvider()','icon')+'</div><label class=field>To · '+esc(r.name)+'<input id=mailTo type=email maxlength=254 autocomplete=off placeholder="Your test email address" required value="'+esc(r.email||'')+'"></label><h3>'+esc(lineSubject())+'</h3><div class=mailSummary>'+esc(r.notes)+'</div><p class=mailNote id=mailInfo>'+info+'</p><p id=mailError role=alert class=mailStatus></p>',btn('Back to reply','review()')+action)
}
function editProvider(){
 const val=$('mailTo').value.trim()
 if(val&&!validEmail())return
 r.email=val;save();emailSettings(true)
}
function validEmail(){
 const field=$('mailTo')
 field.setCustomValidity('')
 if(!field.reportValidity())return false
 const val=field.value.trim()
 if(!/^[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(val)){
  field.setCustomValidity('Enter a single email address with a complete domain.')
  field.reportValidity();return false
 }
 r.email=val;save();return true
}
function openEmail(){
 if(preferences.mode==='direct'||!validEmail())return
 const url=composeLink(preferences.mode,r.email,lineSubject(),r.notes)
 if(preferences.mode==='local')location.href=url
 else window.open(url,'_blank','noopener,noreferrer')
 $('mailInfo').textContent='Check your mail app to finish sending. If no window opened, allow pop-ups or choose a different email app.'
}
// Google authorization is separate from site access. Only the public client ID is persisted.
const clientPattern=/^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i
const sendScope='https://www.googleapis.com/auth/gmail.send'
let account=null,authLoader=null,sending=false
function connected(){return account&&account.expires>Date.now()+15000}
function showConnection(){
 const box=$('connection')
 box.hidden=dialog.querySelector('input[name=provider]:checked').value!=='direct'
 if(box.hidden)return
 $('connected').textContent=connected()?'Connected as '+account.email:'Google authorization required for this tab.'
 $('authorize').textContent=connected()?'Disconnect Gmail':'Connect Gmail'
 $('googleId').disabled=!!connected()
 $('setup').open=!$('googleId').value
 if(!connected()&&!window.google?.accounts?.oauth2&&!authLoader){
  const script=document.createElement('script')
  authLoader=script
  script.src='https://accounts.google.com/gsi/client'
  script.async=true
  script.onerror=()=>{authLoader=null;script.remove();if($('authMsg'))$('authMsg').textContent='Google authorization could not load. Open the site in a browser or choose Gmail compose.'}
  document.head.append(script)
 }
}
function connectGoogle(){
 if(connected()){
  const token=account.token
  account=null
  window.google.accounts.oauth2.revoke(token,()=>{})
  $('authMsg').textContent='Access removed from this tab.'
  showConnection()
  return
 }
 const client=$('googleId').value.trim(),msg=$('authMsg'),button=$('authorize')
 if(!clientPattern.test(client)){msg.textContent='Enter a Google Web client ID first.';$('setup').open=true;return}
 if(!window.google?.accounts?.oauth2){msg.textContent='Waiting for Google. Try again or choose Gmail compose.';showConnection();return}
 const fail=()=>{msg.textContent='Connection not completed. Check the Google client ID, authorized origin and permissions.';button.disabled=false}
 msg.textContent='Choose an account in the Google window.'
 button.disabled=true
 try{
 const auth=google.accounts.oauth2.initTokenClient({
  client_id:client,scope:'openid email '+sendScope,include_granted_scopes:false,
  error_callback:fail,
  callback:async result=>{
   if(result.error||!result.access_token||!result.scope.split(' ').includes(sendScope))return fail()
   try{
    const me=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+result.access_token},cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'})
    if(!me.ok)return fail()
    const user=await me.json()
    if(!user.email||!user.email_verified||!button.isConnected||!dialog.open)return fail()
    account={client,email:user.email,token:result.access_token,expires:Date.now()+Number(result.expires_in)*1000}
    $('googleId').value=client
    button.disabled=false;msg.textContent='Save settings to use this account.';showConnection()
   }catch{fail()}
  }
 })
 auth.requestAccessToken({prompt:'select_account'})
 }catch{fail()}
}
function base64Text(s){
 const bytes=new TextEncoder().encode(s)
 let b=''
 for(const n of bytes)b+=String.fromCharCode(n)
 return btoa(b)
}
function gmailPayload(from,to,subject,message){
 if(/[\r\n]/.test(from+to+subject))throw Error('Invalid header')
 const encoded=subject.match(/.{1,10}/gu).map(part=>'=?UTF-8?B?'+base64Text(part)+'?=').join('\r\n ')
 const body=base64Text(message.replace(/\r?\n/g,'\r\n')).match(/.{1,76}/g).join('\r\n')
 const mime=['From: '+from,'To: '+to,'Subject: '+encoded,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',body].join('\r\n')
 return base64Text(mime).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
async function sendDirect(){
 if(sending||preferences.mode!=='direct'||!validEmail())return
 if(!connected()||account.client!==preferences.client){account=null;delivery();return}
 const recipient=r.email,subject=lineSubject(),body=r.notes
 if(!body||!(r.saved||r.follow))return
 if(!window.confirm('Send this real email from '+account.email+' to '+recipient+'?\n\n'+subject))return
 sending=true
 const lock=e=>e.preventDefault()
 dialog.addEventListener('cancel',lock)
 const buttons=[...dialog.querySelectorAll('button,input')]
 buttons.forEach(b=>b.disabled=true)
 $('mailInfo').textContent='Sending via Gmail…'
 $('mailError').textContent=''
 try{
  const raw=gmailPayload(account.email,recipient,subject,body)
  const res=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+account.token,'Content-Type':'application/json'},body:JSON.stringify({raw}),redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)})
  if(res.status===401){account=null;delivery();return}
  if(!res.ok||!(await res.json()).id)throw Error('No confirmation')
  dialog.close();toast('Gmail accepted the message for '+recipient)
 }catch{
  $('mailInfo').textContent='No send confirmation.'
  $('mailError').textContent='Check Gmail Sent before trying again. Beamdesk will not retry automatically.'
 }finally{
  buttons.forEach(b=>b.disabled=false);sending=false;dialog.removeEventListener('cancel',lock)
 }
}
