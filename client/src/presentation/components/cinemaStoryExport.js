import { Chart } from 'chart.js/auto'
import { formatHours } from './cinemaAnalytics'

export const STORY_TITLES=['mon année au cinéma','mes genres','mon acteur de l’année','derrière la caméra','mes habitudes','le temps passé au cinéma','mon busiest month','in the mood for love','place à l’action','mes films 5 étoiles','mon année en films','that’s a wrap']
const MONTHS=['jan','fév','mar','avr','mai','juin','juil','août','sep','oct','nov','déc']
const FULL=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const WHITE='#f5f4f0',MUTED='#bfc2c2',GREEN='#00e054',BG='#14181c'
const AVATAR='https://a.ltrbxd.com/resized/avatar/upload/5/6/5/5/7/2/1/shard/avtr-0-1000-0-1000-crop.jpg?v=80f10047c5'
const FONT='"League Spartan", Arial, sans-serif'
const monthOf=f=>Number(String(f.watched_date??'').match(/^\d{4}-(\d{2})-\d{2}$/)?.[1]??String(f.watched_date??'').match(/^\d{2}\/(\d{2})\/\d{4}$/)?.[1]??0)
const titleOf=f=>f?.metadata?.title==='Practical Magic 2'?'Practical Magic 2':f?.title??''
async function fonts(){try{await document.fonts.load('600 100px "League Spartan"')}catch{}}
const cache=new Map()
let manifestPromise
function manifest(){
  manifestPromise??=fetch(import.meta.env.BASE_URL+'story-media/manifest.json').then(r=>r.ok?r.json():{}).catch(()=>({}))
  return manifestPromise
}
function load(url,timeout=6500){
  return new Promise(resolve=>{
    const img=new Image(),timer=setTimeout(()=>resolve(null),timeout)
    if(!url.startsWith('blob:')&&!url.startsWith('data:'))img.crossOrigin='anonymous'
    img.onload=()=>{clearTimeout(timer);resolve(img)}
    img.onerror=()=>{clearTimeout(timer);resolve(null)}
    img.src=url
  })
}
async function image(url){
  if(!url)return null
  if(url.startsWith('blob:')||url.startsWith('data:'))return load(url)
  if(cache.has(url))return cache.get(url)
  const promise=(async()=>{
    const files=await manifest(),name=files[url]
    if(name){const cached=await load(import.meta.env.BASE_URL+'story-media/'+name);if(cached)return cached}
    const alternate=url.replace('https://image.tmdb.org','https://media.themoviedb.org')
    for(const candidate of [...new Set([alternate,url])]){const img=await load(candidate);if(img)return img}
    return null
  })()
  cache.set(url,promise);const result=await promise;if(!result)cache.delete(url);return result
}
function cover(ctx,img,x,y,w,h){
  if(!img)return
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  ctx.drawImage(img,x+(w-img.naturalWidth*scale)/2,y+(h-img.naturalHeight*scale)/2,img.naturalWidth*scale,img.naturalHeight*scale);ctx.restore()
}
function txt(ctx,s,x,y,size=52,color=WHITE,max=920,weight=600,align='left',font=FONT){
  s=String(s??'—');ctx.save();ctx.fillStyle=color;ctx.textAlign=align;ctx.font=weight+' '+size+'px '+font
  while(ctx.measureText(s).width>max&&size>20){size-=2;ctx.font=weight+' '+size+'px '+font}
  ctx.fillText(s,x,y,max);ctx.restore()
}
function small(ctx,s,x,y,max=920,align='left'){txt(ctx,s,x,y,32,MUTED,max,400,align,'Arial, sans-serif')}
function wrapped(ctx,s,x,y,size,width,maxLines=3,align='left'){
  ctx.save();ctx.font='600 '+size+'px '+FONT
  const words=String(s).split(/\s+/),lines=[];let line=''
  for(const word of words){const test=line?line+' '+word:word;if(line&&ctx.measureText(test).width>width){lines.push(line);line=word}else line=test}
  if(line)lines.push(line);ctx.restore()
  if(lines.length>maxLines){txt(ctx,s,x,y,size,WHITE,width,600,align);return y+size}
  lines.forEach((v,i)=>txt(ctx,v,x,y+i*size*.98,size,WHITE,width,600,align))
  return y+lines.length*size*.98
}
function gradient(ctx,y0,y1,stops){const g=ctx.createLinearGradient(0,y0,0,y1);stops.forEach(([p,c])=>g.addColorStop(p,c));ctx.fillStyle=g;ctx.fillRect(0,y0,1080,y1-y0)}
function dots(ctx,x,y,r=12){['#ff8000',GREEN,'#40bcf4'].forEach((c,i)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+i*(r*2+2),y,r,0,Math.PI*2);ctx.fill()})}
function signature(ctx,edition){small(ctx,'@babakoul',80,1710);small(ctx,edition,1000,1710,380,'right')}
function canvas(){const c=document.createElement('canvas');c.width=1080;c.height=1920;const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas indisponible');ctx.fillStyle=BG;ctx.fillRect(0,0,1080,1920);return [c,ctx]}
const blob=c=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Export PNG impossible')),'image/png'))
function barChart(ctx,labels,values,x,y,w,h,horizontal=false){
  if(!labels.length)return
  const c=document.createElement('canvas');c.width=w;c.height=h
  const max=Math.max(...values)
  const chart=new Chart(c,{type:'bar',data:{labels,datasets:[{data:values,backgroundColor:values.map(v=>v>0&&v===max?GREEN:'#77848b'),borderRadius:2,maxBarThickness:horizontal?34:49}]},options:{responsive:false,animation:false,devicePixelRatio:1,indexAxis:horizontal?'y':'x',plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{beginAtZero:true,ticks:{color:MUTED,font:{size:20},precision:0,maxRotation:0,autoSkip:false},grid:{display:horizontal,color:'#343b40'},border:{display:false}},y:{beginAtZero:true,ticks:{color:MUTED,font:{size:25},precision:0,stepSize:horizontal?undefined:1},grid:{display:!horizontal,color:'#343b40'},border:{display:false}}}}})
  ctx.drawImage(c,x,y);chart.destroy()
}
async function strip(ctx,films,y,{limit=4,rows=1,width=920,labels=false,x=80}={}){
  const candidates=films.filter(f=>f.metadata?.poster_url).slice(0,Math.max(limit,8))
  const loaded=(await Promise.all(candidates.map(async f=>({f,img:await image(f.metadata.poster_url)})))).filter(v=>v.img).slice(0,limit)
  if(!loaded.length)return
  const cols=Math.ceil(loaded.length/rows),gap=12,rowGap=labels?62:14
  const actualRows=Math.ceil(loaded.length/cols),available=1645-y-28-(actualRows-1)*rowGap-(labels?48:0)
  const pw=Math.min((width-(cols-1)*gap)/cols,available/(actualRows*1.5)),ph=pw*1.5
  if(pw<40)return
  width=cols*pw+(cols-1)*gap
  const total=actualRows*(ph+rowGap)-rowGap+(labels?48:0)
  ctx.fillStyle='#07090a';ctx.fillRect(x-14,y-23,width+28,total+46)
  ctx.fillStyle='#888b8b';for(let i=x;i<x+width-12;i+=34){ctx.fillRect(i,y-16,17,8);ctx.fillRect(i,y+total+8,17,8)}
  loaded.forEach(({f,img},i)=>{
    const xx=x+i%cols*(pw+gap),yy=y+Math.floor(i/cols)*(ph+rowGap)
    cover(ctx,img,xx,yy,pw,ph)
    if(labels){txt(ctx,titleOf(f),xx,yy+ph+26,23,WHITE,pw,500);if(f.letterboxd_rating)txt(ctx,'★'.repeat(Math.floor(f.letterboxd_rating)),xx,yy+ph+48,24,GREEN,pw,500)}
  })
}
async function poster(ctx,f,x,y,w,h){const img=await image(f?.metadata?.poster_url);if(img)cover(ctx,img,x,y,w,h);else throw Error('Affiche indisponible pour '+titleOf(f))}
async function backdrop(ctx,film,photo){
  const img=await image(photo||film?.metadata?.backdrop_url||film?.metadata?.poster_url)
  if(img){ctx.save();if(!photo)ctx.filter='blur(18px)';cover(ctx,img,-35,-35,1150,1990);ctx.restore()}
  if(!photo){ctx.fillStyle='rgba(12,16,19,.62)';ctx.fillRect(0,0,1080,1920)}
  gradient(ctx,0,1920,[[0,'rgba(0,0,0,.32)'],[.40,'rgba(0,0,0,0)'],[.72,'rgba(0,0,0,.52)'],[1,'rgba(0,0,0,.92)']])
}
function top(ctx,label){small(ctx,label,80,220)}
function stat(ctx,value,label,x,y,max=440){txt(ctx,value,x,y,126,WHITE,max);small(ctx,label,x,y+52,max)}

export async function makeFilmStoryBlob(film,edition,photoUrl){
  await fonts()
  const [cv,ctx]=canvas()
  await backdrop(ctx,film,photoUrl)
  // Portrait poster, overlapping circular avatar, film title and actual diary rating.
  const w=400,h=600,x=(1080-w)/2,y=490
  ctx.save();ctx.shadowColor='rgba(0,0,0,.50)';ctx.shadowBlur=42;ctx.shadowOffsetY=16;ctx.fillStyle='#13171a';ctx.fillRect(x,y,w,h);ctx.restore()
  await poster(ctx,film,x,y,w,h)
  const avatar=await image(AVATAR)
  ctx.save();ctx.beginPath();ctx.arc(540,y-8,61,0,Math.PI*2);ctx.fillStyle='#14181c';ctx.fill();ctx.clip()
  if(avatar)cover(ctx,avatar,479,y-69,122,122);else txt(ctx,'K',540,y+14,58,WHITE,120,600,'center')
  ctx.restore()
  const next=wrapped(ctx,titleOf(film),540,1190,71,890,3,'center')
  if(film.letterboxd_rating)txt(ctx,'★'.repeat(Math.floor(film.letterboxd_rating))+(film.letterboxd_rating%1?'½':''),540,next+15,58,GREEN,900,500,'center','Arial, sans-serif')
  const brandY=Math.min(1600,next+(film.letterboxd_rating?108:72))
  dots(ctx,407,brandY-9,11);txt(ctx,'Letterboxd',456,brandY,42,WHITE,290,600,'left','Arial, sans-serif')
  return blob(cv)
}

export async function makeStoryBlob(stats,allStats,edition,chapter,photoUrl){
  await fonts()
  const [cv,ctx]=canvas()
  const films=stats.films.filter(f=>f.viewing_mode==='Cinéma'),all=allStats?.films??films,posters=stats.posters??[],best=films.filter(f=>f.letterboxd_rating===5),actor=stats.analytics?.actors?.ranking?.[0],time=stats.analytics?.cinemaTime
  const recent=[...films].sort((a,b)=>String(b.watched_date).localeCompare(String(a.watched_date)))
  if(chapter===0){
    await backdrop(ctx,recent.find(f=>f.metadata?.poster_url),photoUrl)
    small(ctx,edition,82,220)
    txt(ctx,'mon année',80,1130,136);txt(ctx,'au cinéma',80,1260,136)
    txt(ctx,films.length+' séances',80,1430,82);small(ctx,'@babakoul',80,1650)
  }else if(chapter===1){
    const genres=stats.genres.slice(0,6);top(ctx,'mes genres')
    txt(ctx,genres[0]?.name??'—',80,390,118)
    txt(ctx,(genres[0]?.count??0)+' films',80,520,122)
    barChart(ctx,genres.map(g=>g.name),genres.map(g=>g.count),80,605,920,435,true)
    await strip(ctx,posters.filter(f=>f.metadata?.genres?.some(g=>g.id===genres[0]?.id)),1150,{limit:4})
    signature(ctx,edition)
  }else if(chapter===2){
    const pic=await image(actor?.profile_url)
    if(pic){cover(ctx,pic,0,0,1080,1120);gradient(ctx,0,1250,[[0,'rgba(0,0,0,.4)'],[.35,'rgba(0,0,0,0)'],[.78,'#14181c'],[1,BG]])}
    top(ctx,'mon casting de l’année')
    const y=pic?970:390
    const bottom=wrapped(ctx,actor?.name??'Casting non renseigné',80,y,124,920,2)
    small(ctx,actor?actor.count+' films'+(stats.analytics.actors.leaders.length>1?' (ex æquo)':''):'',80,bottom+24)
    await strip(ctx,actor?posters.filter(f=>actor.filmIds.includes(f.metadata?.tmdb_id)):[],pic?1270:720,{limit:4})
    signature(ctx,edition)
  }else if(chapter===3){
    top(ctx,'derrière la caméra')
    const dirs=stats.directors.slice(0,4)
    if(!dirs.length)txt(ctx,'Réalisateurs non renseignés',80,620,64)
    dirs.forEach((d,i)=>{txt(ctx,d.name,80,460+i*172,78,WHITE,820);small(ctx,d.count+' film'+(d.count>1?'s':''),80,510+i*172)})
    await strip(ctx,posters.filter(f=>f.metadata?.directors?.some(d=>dirs.some(a=>a.id===d.id))),1210,{limit:4})
    signature(ctx,edition)
  }else if(chapter===4){
    top(ctx,'mes habitudes cinéma')
    const accompanied=films.filter(f=>['Accompagnée','En date'].includes(f.company)).length
    const solo=films.filter(f=>f.company==='Seule').length
    const premium=films.filter(f=>f.premium==='Premium').length
    const standard=films.filter(f=>f.premium==='Standard').length
    txt(ctx,accompanied,80,580,310);small(ctx,'séances accompagnée',80,635)
    stat(ctx,solo,'séances seule',80,890,420)
    stat(ctx,premium,'séances premium',555,890,445)
    stat(ctx,standard,'séances classiques',80,1150,920)
    await strip(ctx,recent,1300,{limit:4})
    signature(ctx,edition)
  }else if(chapter===5){
    top(ctx,'le temps passé au cinéma')
    txt(ctx,time?.known?(time.estimated?'≈ ':'')+formatHours(time.minutes):'—',80,720,190)
    txt(ctx,'dans le noir.',80,850,98)
    if(time?.missing)small(ctx,time.missing+' durée(s) non renseignée(s)',80,920)
    await strip(ctx,recent,1110,{limit:4})
    signature(ctx,edition)
  }else if(chapter===6){
    const months=Array(12).fill(0);films.forEach(f=>{const m=monthOf(f);if(m>=1&&m<=12)months[m-1]++})
    const max=Math.max(...months),peaks=months.flatMap((n,i)=>n===max&&max>0?[i]:[])
    top(ctx,'mon busiest month')
    txt(ctx,peaks.map(i=>FULL[i]).join(' et ')||'—',80,490,132)
    txt(ctx,max+' séances'+(peaks.length>1?' par mois':''),80,575,68)
    barChart(ctx,MONTHS,months,80,660,920,430)
    await strip(ctx,recent.filter(f=>peaks.includes(monthOf(f)-1)),1220,{limit:4})
    signature(ctx,edition)
  }else if(chapter===7||chapter===8){
    const selected=films.filter(f=>f.metadata?.genres?.some(g=>Number(g.id)===(chapter===7?10749:28)))
    const feature=selected.find(f=>f.metadata?.poster_url)
    await backdrop(ctx,feature,photoUrl)
    const lines=chapter===7?['in the mood','for love']:['place','à l’action']
    txt(ctx,lines[0],80,390,118);txt(ctx,lines[1],80,510,118)
    small(ctx,selected.length+' films vus en salle',80,580)
    await strip(ctx,selected,760,{limit:3,labels:true})
    signature(ctx,edition)
  }else if(chapter===9){
    top(ctx,'mes films 5 étoiles')
    txt(ctx,'★★★★★',80,465,110,GREEN,920,500,'left','Arial, sans-serif')
    txt(ctx,best.length+' films',80,590,115)
    await strip(ctx,best,730,{limit:6,rows:2,labels:true})
    signature(ctx,edition)
  }else if(chapter===10){
    top(ctx,'mon année en films')
    txt(ctx,allStats?.filmCount??all.length,80,650,290)
    small(ctx,'films distincts, tous supports confondus',80,700)
    stat(ctx,films.length,'séances au cinéma',80,975,430)
    stat(ctx,all.filter(f=>f.viewing_mode!=='Cinéma'&&f.viewing_mode!=='Non renseigné').length,'visionnages hors cinéma',550,975,450)
    await strip(ctx,all.filter(f=>f.metadata?.poster_url).slice().reverse(),1170,{limit:4})
    signature(ctx,edition)
  }else{
    await backdrop(ctx,recent.find(f=>f.metadata?.poster_url),photoUrl)
    await strip(ctx,recent,320,{limit:4})
    txt(ctx,'that’s',80,1130,180);txt(ctx,'a wrap.',80,1290,180)
    small(ctx,'à bientôt au cinéma',80,1390)
    signature(ctx,edition)
  }
  return blob(cv)
}

export async function makeSummaryBlob(stats,allStats,edition){
  await fonts();const [cv,ctx]=canvas()
  const films=stats.films.filter(f=>f.viewing_mode==='Cinéma'),all=allStats?.films??stats.films,time=stats.analytics?.cinemaTime
  const recent=[...films].sort((a,b)=>String(b.watched_date).localeCompare(String(a.watched_date)))
  small(ctx,edition,80,220);txt(ctx,'mon année',80,355,124);txt(ctx,'au cinéma',80,470,124)
  txt(ctx,films.length,80,765,280);small(ctx,'séances en salle',80,820)
  stat(ctx,allStats?.filmCount??new Set(all.map(f=>f.title+'::'+f.release_year)).size,'films tous supports',80,1030,420)
  stat(ctx,time?.known?(time.estimated?'≈ ':'')+formatHours(time.minutes):'—','passées en salle',550,1030,450)
  await strip(ctx,recent,1190,{limit:4})
  signature(ctx,edition);return blob(cv)
}
