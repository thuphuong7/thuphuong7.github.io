const sampleArrivals=[
 '2027-01-08T10:42:00Z','2027-01-08T10:18:00Z',
 '2027-01-08T09:56:00Z','2027-01-08T09:24:00Z',
 '2027-01-08T08:51:00Z','2027-01-08T08:17:00Z',
 '2027-01-07T16:35:00Z'
]
function receivedLabel(item,full=false){
 const stamp=item.receivedAt||sampleArrivals[1048-item.id]
 const date=new Date(stamp)
 if(!stamp||!Number.isFinite(date.getTime()))return 'Date unavailable · '+item.time
 const timeZone=item.receivedAt?'America/Vancouver':'UTC'
 const day=date.toLocaleDateString('en-US',{timeZone,month:'short',day:'numeric',year:full?'numeric':undefined})
 const clock=date.toLocaleTimeString('en-US',{timeZone,hour:'numeric',minute:'2-digit'})
 return day+' · '+clock+(full?' PT':'')
}
