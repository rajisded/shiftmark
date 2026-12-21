import QRCode from 'qrcode'
const get = selector => document.querySelector(selector)
const form = get('form'), canvas = get('canvas'), ctx = canvas.getContext('2d')
const save = get('#save'), copy = get('#copy'), reset = get('#reset')
const ink = '#161718', paper = '#faf8ef', lime = '#c1fc55'
let plan
function box(x,y,w,h,color) {
  ctx.fillStyle=color
  ctx.fillRect(x,y,w,h)
}
function label(text,x,y,font,color=ink) {
  ctx.fillStyle=color
  ctx.font=font
  ctx.fillText(text,x,y)
}
function wrap(value,font) {
  ctx.font=font
  return value.split('\n').flatMap(line=>{
    const rows=[]
    let current=''
    for(const word of line.split(/(\s+)/)) {
      if(ctx.measureText(current+word).width>870) {
        if(current.trim()) rows.push(current.trim())
        current=''
      }
      for(const ch of word) {
        if(ctx.measureText(current+ch).width>870) {
          rows.push(current)
          current=''
        }
        current+=ch
      }
    }
    rows.push(current.trim())
    return rows
  })
}
function render(){
  const [group,meet,sets,backup]=Array.from(new FormData(form).values(),v=>v.trim().replace(/\n+/g,"\n"))
  const parts=[['MEET',meet],['LINEUP',sets],['BACKUP',backup]].filter(([,v])=>v)
  plan=['NoBars / '+group,...parts.map(([k,v])=>k+'\n'+v)].join('\n\n')
  const bytes=new TextEncoder().encode(plan).length
  const error=!group || !meet ? 'Add a name and meeting point' : bytes>450 ? 'Shorten by '+(bytes-450)+' bytes' : ''
  save.disabled=copy.disabled=!!error
  copy.textContent='Copy plan'
  get('#status').textContent=error || bytes+' / 450 bytes'
  const titleFont='900 92px Arial'
  const titles=wrap(group || 'Your crew',titleFont)
  const bodyFont='bold 44px Arial'
  const blocks=parts.map(([key,value])=>[key,wrap(value,bodyFont)])
  const top=126+titles.length*100
  const split=top+blocks.reduce((n,[,lines])=>n+82+lines.length*54,0)+26
  canvas.height=split+614
  box(0,0,1000,canvas.height,paper)
  box(0,0,1000,top,lime)
  label('▂▄▆  NoBars',60,72,'bold 42px Arial')
  label('CREW PASS  /  01',641,68,'bold 30px monospace')
  titles.forEach((line,i)=>label(line,58,174+i*100,titleFont))
  let y=top
  for(const [key,lines] of blocks){
    label(key,60,y+57,'bold 30px monospace','#555751')
    y+=82
    for(const line of lines){
      label(line,60,y+29,bodyFont)
      y+=54
    }
  }
  for(let x=0;x<1000;x+=32) box(x,split,18,3,'#888980')
  for(const x of [0,1000]){
    ctx.beginPath()
    ctx.arc(x,split,32,0,Math.PI*2)
    ctx.fillStyle='#121315'
    ctx.fill()
  }
  if(error){
    label('Finish your plan',60,split+290,'bold 58px Arial')
    return
  }
  const matrix=QRCode.create(plan,{errorCorrectionLevel:'M'}).modules
  const unit=Math.floor(540/(matrix.size+8))
  const offset=Math.floor((540-unit*matrix.size)/2)
  box(40,split+37,540,540,'white')
  for(let r=0;r<matrix.size;r++) for(let c=0;c<matrix.size;c++)
    if(matrix.get(r,c)) box(40+offset+c*unit,split+37+offset+r*unit,unit,unit,'black')
  label('SCAN TO READ',620,split+192,'bold 34px monospace')
  label('Works',620,split+285,'bold 80px Arial')
  label('offline.',620,split+368,'bold 80px Arial')
  label('PLAIN TEXT QR',620,split+452,'bold 31px monospace')
}
form.oninput=()=>{ reset.textContent='Clear plan'; render() }
form.onsubmit=e=>e.preventDefault()
reset.onclick=()=>{
  if(reset.textContent==='Clear plan' && !confirm('Clear your current plan?')) return
  if(reset.textContent==='Load example'){
    form.reset()
    reset.textContent='Clear example'
  } else {
    for(const el of form.elements) el.value=''
    reset.textContent='Load example'
  }
  form.elements.group.focus()
  render()
}
save.onclick=()=>{
  const link=document.createElement('a')
  link.download='nobars-pass.png'
  link.href=canvas.toDataURL()
  link.click()
}
copy.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(plan)
    copy.textContent='Copied!'
  }catch{
    window.prompt('Copy your plan',plan)
  }
}
render()
