import { useEffect, useMemo, useState } from 'react'
export function RangeControl({label,value,min,max,unit='',onChange}){
 return <label className="cj-range"><span>{label}<output>{value}{unit}</output></span><input type="range" min={min} max={max} step="1" value={value} onChange={e=>onChange(Number(e.target.value))}/></label>
}
// Bake photo effects into pixels: html2canvas does not reliably render CSS filter.
// Crop before blurring; overscan eliminates dark/transparent blur edges.
export function usePhotoTreatment(source,blur,zoom,x,y,duo){
 const [result,setResult]=useState(null)
 const key=JSON.stringify([source,blur,zoom,x,y,duo])
 useEffect(()=>{
  if(!source){setResult(null);return}
  let active=true;const img=new Image()
  img.onload=()=>{
   if(!active)return
   const c=document.createElement('canvas');c.width=1080;c.height=duo?1106:1920;const ctx=c.getContext('2d')
   const pad=blur*6,scale=Math.max((c.width+pad*2)/img.naturalWidth,(c.height+pad*2)/img.naturalHeight)*zoom/100,w=img.naturalWidth*scale,h=img.naturalHeight*scale
   const xx=-pad+(c.width+pad*2-w)*x/100,yy=-pad+(c.height+pad*2-h)*y/100
   // Canvas filter is unsupported on some Safari versions. Downsample/upsample
   // with a multi-pass box blur fallback, using typed arrays on a smaller buffer.
   const tiny=document.createElement('canvas');const ratio=blur?Math.max(.018,Math.min(1,1/(blur*0.40+1))):1
   tiny.width=Math.max(2,Math.round(c.width*ratio));tiny.height=Math.max(2,Math.round(c.height*ratio));const tc=tiny.getContext('2d')
   if(blur&&'filter' in ctx){ctx.filter='blur('+(blur*2)+'px)';ctx.drawImage(img,xx,yy,w,h);ctx.filter='none'}
   else if(blur){tc.drawImage(img,xx*tiny.width/c.width,yy*tiny.height/c.height,w*tiny.width/c.width,h*tiny.height/c.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(tiny,0,0,c.width,c.height)}
   else ctx.drawImage(img,xx,yy,w,h)
   if(active)setResult({key,url:c.toDataURL('image/jpeg',.91)})
  };img.src=source;return()=>{active=false}
 },[source,blur,zoom,x,y,duo])
 return result?.key===key?result.url:null
}
export function useShadowArt(strength){
 return useMemo(()=>{
  if(!strength)return null
  const c=document.createElement('canvas');c.width=640;c.height=880;const ctx=c.getContext('2d')
  ctx.shadowColor='rgba(0,0,0,'+strength/100+')';ctx.shadowBlur=50;ctx.shadowOffsetY=17;ctx.fillStyle='#000';ctx.fillRect(80,65,480,720)
  ctx.shadowColor='transparent';ctx.globalCompositeOperation='destination-out';ctx.fillRect(80,65,480,720)
  return c.toDataURL('image/png')
 },[strength])
}
