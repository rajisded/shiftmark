import QRCode from 'qrcode'
import jsQR from 'jsqr'
const $=s=>document.querySelector(s)
const form=$('form'), canvas=$('canvas'), ctx=canvas.getContext('2d')
const names=['Asset ID','Inspector','Site','Local time','Finding','Observation']
const log=new Map()
const prefix='Shiftmark/1 '
let pending,dirty=false
function now(){
  const d=new Date()
  return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
function valid(row){
  if(!Array.isArray(row)||row.length!==6) return false
  if(!row.every((v,i)=>typeof v==='string' && v.trim() && v.length<=[32,32,48,16,7,180][i])) return false
  const date=document.createElement('input')
  date.type='datetime-local'
  date.value=row[3]
  return date.value===row[3] && ['Normal','Monitor','Fault'].includes(row[4])
}
function render(){
  const row=Array.from(new FormData(form).values(),v=>v.trim())
  const payload=prefix+JSON.stringify(row)
  const bytes=new TextEncoder().encode(payload).length
  const error=!valid(row)?'Complete all fields to generate a code.':bytes>500?'Shorten by '+(bytes-500)+' bytes.':''
  $('#save').disabled=canvas.hidden=!!error
  $('#empty').hidden=!error
  $('#state').textContent=error?'Draft':'Ready'
  $('#chars').textContent=form.elements.note.value.length+' / 180'
  $('#progress').textContent=row.filter(Boolean).length+' of 6 fields complete'
  $('#status').textContent=error||row[0]+' · '+row[4]+' · '+bytes+' bytes'
  ctx.fillStyle=error?'#f2f5f8':'white'
  ctx.fillRect(0,0,720,720)
  if(error) return
  const m=QRCode.create(payload,{errorCorrectionLevel:'M'}).modules
  const unit=Math.floor(720/(m.size+8)), offset=Math.floor((720-unit*m.size)/2)
  ctx.fillStyle='black'
  for(let r=0;r<m.size;r++) for(let c=0;c<m.size;c++)
    if(m.get(r,c)) ctx.fillRect(offset+c*unit,offset+r*unit,unit,unit)
}
form.elements.when.defaultValue=now()
form.oninput=render
form.onsubmit=e=>e.preventDefault()
form.onreset=()=>queueMicrotask(()=>{form.elements.when.value=now();render()})
$('#example').onclick=()=>{
  if(form.elements.asset.value && !confirm('Replace this record with sample data?')) return
  const sample=['PUMP-04','A. Rao','North plant / Bay 3',now(),'Monitor','Discharge pressure 3.2 bar. Intermittent vibration at start-up.']
  const fields=['asset','person','site','when','result','note']
  fields.forEach((key,i)=>form.elements[key].value=sample[i])
  render()
}
function download(url,name){
  const link=document.createElement('a')
  link.href=url
  link.download=name
  link.click()
}
$('#save').onclick=()=>download(canvas.toDataURL(),'inspection-'+form.elements.asset.value.replace(/[^a-z0-9_-]/gi,'_')+'-'+form.elements.when.value.replace(':','')+'.png')
for(const receive of [true,false]){
  $(receive?'#read':'#write').onclick=()=>{
    $('#editor').hidden=receive
    $('#receiver').hidden=!receive
    $('#write').setAttribute('aria-pressed',String(!receive))
    $('#read').setAttribute('aria-pressed',String(receive))
  }
}
function details(row){
  const list=document.createElement('dl')
  row.forEach((v,i)=>{
    const key=document.createElement('dt'),value=document.createElement('dd')
    key.textContent=names[i]
    value.textContent=v
    list.append(key,value)
  })
  return list
}
function clearReview(message){
  $('#message').textContent=message
  $('#review').hidden=true
  pending=null
}
$('#cancel').onclick=()=>clearReview('Discarded.')
$('#photo').onchange=async e=>{
  const input=e.target,file=input.files[0]
  if(!file)return
  input.disabled=true
  clearReview('Reading…')
  const img=new Image(),url=URL.createObjectURL(file)
  try{
    img.src=url
    await img.decode()
    const c=document.createElement('canvas'),g=c.getContext('2d')
    const scale=Math.min(1,1800/Math.max(img.width,img.height))
    c.width=img.width*scale
    c.height=img.height*scale
    g.drawImage(img,0,0,c.width,c.height)
    const code=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height)
    const format=[prefix,'NoBars/1 '].find(tag=>code?.data.startsWith(tag))
    if(!format||code.binaryData.length>500) throw Error()
    const row=JSON.parse(code.data.slice(format.length))
    if(!valid(row)) throw Error()
    if(log.has(JSON.stringify(row))) return clearReview('Duplicate — already in this log.')
    pending=row
    $('#review dl').replaceWith(details(row))
    $('#review').hidden=false
    $('#message').textContent='Check the source and all fields before adding.'
  }catch{
    clearReview('No valid Shiftmark record found. Try a closer, well-lit photo or the original PNG.')
  }finally{
    URL.revokeObjectURL(url)
    input.value=''
    input.disabled=false
  }
}
$('#accept').onclick=()=>{
  if(!pending)return
  log.set(JSON.stringify(pending),pending)
  const entry=document.createElement('article')
  entry.append(details(pending))
  $('#records').prepend(entry)
  $('#count').textContent=log.size
  $('#csv').disabled=false
  dirty=true
  clearReview('Added to session log.')
}
function cell(value){
  const text=/^[\s\uFEFF]*[=+@-]/u.test(value)?"'"+value:value
  return '"'+text.replaceAll('"','""')+'"'
}
$('#csv').onclick=()=>{
  const csv=[names,...log.values()].map(row=>row.map(cell).join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  download(url,'inspections.csv')
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  dirty=false
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
render()
