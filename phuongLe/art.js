const paths={
Inbox:'M3 13l3-9h12l3 9v6H3zM3 13h5l2 3h4l2-3h5',
Quotes:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h4',
Equipment:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
Performance:'M4 20v-6m6 6V5m6 15V9m5 11V3',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
add:'M12 5v14M5 12h14', close:'m6 6 12 12M18 6 6 18',
edit:'M12 5H4v15h15v-8M9 15l1-4L19 2l3 3-9 9zM17 4l3 3',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 11v5M12 7v.5',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM9 9a3 3 0 1 1 4 3q-1 0-1 2M12 17v.1',
prev:'m14 6-6 6 6 6',next:'m10 6 6 6-6 6',down:'m6 9 6 6 6-6',
check:'m4 12 5 5 11-11',ok:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM7.5 12l3 3 6-6',
alert:'M12 3 2 20h20zM12 9v4M12 16v.2',
time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 6v6l4 2',
delete:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
mail:'M3 5h18v14H3zM3 6l9 7 9-7',
copy:'M9 9h12v12H9zM5 15H3V3h12v2',
calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z',
filter:'M3 7h5m4 0h9M3 17h11m4 0h3M8 5h4v4H8zm6 10h4v4h-4z',
spark:'m10 4 2.2 6L18 12l-5.8 2L10 20l-2-6-6-2 6-2zM19 2v6m-3-3h6'
}
function ic(n,s=18){return '<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'}
function photo(i){
 const type=gear[i]?.[4]
 if(!type)return '<div class=pic>'+ic('Equipment',24)+'</div>'
 let body={
 box:'<path fill="#282b2d" d="M7 21 56 6l18 11-2 40-46 14L8 59Z"/><path fill="#12161c" d="m8 21 17 11 1 39-18-12Z"/><path fill="#494e51" d="m9 21 48-13 16 9-48 13Z"/><path fill="#0d1014" d="m14 21 42-11 10 6-42 11Z"/><path fill="url(#soft)" stroke="#737476" d="m28 33 42-12-1 33-40 13Z"/><path fill="none" stroke="#858789" stroke-width="1" d="m25 31 3 3m-2 36 3-4m40-12 3 3m-2-36 4-4M10 28l13 7m-12-3 12 7m-12-3 12 7M11 49l12 7m-12-3 12 7"/><path d="m12 40 8 5v5l-8-5z" fill="#656565"/>',
 panel:'<g transform="translate(1 11) skewY(-9)"><rect x="5" y="18" width="65" height="43" rx="5" fill="#15181c"/><path fill="#43464a" d="m7 19 6-5h62l-6 5Z"/><rect x="11" y="13" width="65" height="43" rx="4" fill="#272a2b"/><rect x="16" y="18" width="55" height="33" rx="1" fill="url(#led)"/><path stroke="#777" d="M8 26v28m2-28v26M27 60v3h31v-5" fill="none"/><path fill="none" stroke="#181818" stroke-width="3" d="M7 45v18h35v-4"/></g>',
 dimmer:'<g transform="translate(18 7) rotate(16 22 34)"><rect width="43" height="66" rx="6" fill="#11151a"/><rect x="4" y="1" width="39" height="62" rx="4" fill="#33373a"/><path d="M7 9h32v44H7z" fill="#191d23"/><path d="M13 14h20v13H13z" fill="#6995a7"/><path stroke="#d8fbff" d="M15 17h12m-12 3h16m-16 3h7"/><circle fill="#646568" cx="23" cy="39" r="8"/><circle fill="#14151a" cx="23" cy="39" r="6"/><path stroke="#aaa" d="M23 34v4M10 57h20"/><path stroke="#101010" stroke-width="4" d="M36 2v-8"/><circle cx="35" cy="57" r="1.5" fill="#7dd69d"/></g>',
 tube:'<g transform="rotate(39 40 40)"><rect x="33" y="0" width="14" height="80" rx="3" fill="#111"/><rect x="34" y="8" width="12" height="64" fill="url(#soft)"/></g>'}[type]
 return '<div class=pic><svg aria-hidden="true" viewBox="0 0 80 80">'+body+'</svg></div>'
}
document.body.insertAdjacentHTML('afterbegin','<svg style="position:absolute" width="0" height="0" aria-hidden="true"><defs><linearGradient id="soft" x2="1" y2=".4"><stop stop-color="#a3a8ad"/><stop offset=".55" stop-color="#fafafa"/><stop offset="1" stop-color="#d5d7da"/></linearGradient><pattern id="led" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#595753"/><rect width="2.7" height="2.7" fill="#ffe5ac"/></pattern></defs></svg>')
