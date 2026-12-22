import { Chart } from 'chart.js/auto'
import { formatHours } from './cinemaAnalytics'
export const STORY_TITLES=['mon année au cinéma','mes genres','mon acteur de l’année','derrière la caméra','mes habitudes','le temps passé au cinéma','mon busiest month','in the mood for love','place à l’action','mes films 5 étoiles','mon année en films','that’s a wrap']
const MONTHS=['jan','fév','mar','avr','mai','juin','juil','août','sep','oct','nov','déc']
const FULL=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const WHITE='#f4f3ef',MUTED='#b1b2b4',GREEN='#00e054'
const monthOf=f=>Number(String(f.watched_date??'').match(/^\d{4}-(\d{2})-\d{2}$/)?.[1]??String(f.watched_date??'').match(/^\d{2}\/(\d{2})\/\d{4}$/)?.[1]??0)
function loadImage(url){
  if(!url)return Promise.resolve(null)
  return new Promise(resolve=>{
    const img=new Image(),timer=setTimeout(()=>resolve(null),5000)
    img.crossOrigin='anonymous'
    img.onload=()=>{clearTimeout(timer);resolve(img)}
    img.onerror=()=>{clearTimeout(timer);resolve(null)}
    img.src=url
  })
}
function cover(ctx,img,x,y,w,h){
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  ctx.drawImage(img,x+(w-img.naturalWidth*scale)/2,y+(h-img.naturalHeight*scale)/2,img.naturalWidth*scale,img.naturalHeight*scale);ctx.restore()
}
function fitted(ctx,s,x,y,size=64,color=WHITE,max=912,weight=600){
  s=String(s??'—');ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial, sans-serif'
  while(ctx.measureText(s).width>max&&size>16){size-=2;ctx.font=weight+' '+size+'px Arial, sans-serif'}
  ctx.fillText(s,x,y,max)
}
function rule(ctx,y){ctx.fillStyle='#394249';ctx.fillRect(84,y,912,2)}
function chartImage(ctx,labels,values,y,h,horizontal=false){
  if(!labels.length)return
  const cv=document.createElement('canvas');cv.width=912;cv.height=h
  const peak=Math.max(0,...values)
  const chart=new Chart(cv,{type:'bar',data:{labels,datasets:[{data:values,backgroundColor:values.map(v=>v>0&&v===peak?GREEN:'#77838a'),borderRadius:3,maxBarThickness:horizontal?34:52}]},options:{responsive:false,animation:false,devicePixelRatio:1,indexAxis:horizontal?'y':'x',plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{beginAtZero:true,ticks:{color:MUTED,font:{size:20},precision:0,maxRotation:0,autoSkip:false},grid:{display:horizontal,color:'#343b40'},border:{display:false}},y:{beginAtZero:true,ticks:{color:MUTED,font:{size:23},precision:0,stepSize:horizontal?undefined:1},grid:{display:!horizontal,color:'#343b40'},border:{display:false}}}}})
  ctx.drawImage(cv,84,y);chart.destroy()
}
async function reel(ctx,films,y,limit=6){
  const shown=films.slice(0,limit);if(!shown.length)return
  const cols=Math.min(3,shown.length),rows=Math.ceil(shown.length/cols),gap=12
  const w=Math.min((912-(cols-1)*gap)/cols,(1660-y-40-rows*48)/(rows*1.5))
  if(w<30)return
  const h=w*1.5,stripW=cols*w+(cols-1)*gap
  const images=await Promise.all(shown.map(f=>loadImage(f.metadata?.poster_url)))
  ctx.fillStyle='#090b0d';ctx.fillRect(72,y-24,stripW+24,rows*(h+48)+30)
  ctx.fillStyle='#667179'
  for(let px=84;px<84+stripW;px+=30){ctx.fillRect(px,y-17,14,9);ctx.fillRect(px,y+rows*(h+48)-6,14,9)}
  shown.forEach((f,i)=>{
    const x=84+(i%cols)*(w+gap),top=y+Math.floor(i/cols)*(h+48)
    ctx.fillStyle='#252c31';ctx.fillRect(x,top,w,h)
    if(images[i])cover(ctx,images[i],x,top,w,h)
    else fitted(ctx,f.title,x+6,top+h/2,24,MUTED,w-12,500)
    fitted(ctx,f.metadata?.title??f.title,x,top+h+22,22,WHITE,w,500)
    if(f.letterboxd_rating)fitted(ctx,'★'.repeat(Math.floor(f.letterboxd_rating)),x,top+h+42,19,GREEN,w,500)
  })
}
function number(ctx,value,label,x,y,max=430){
  fitted(ctx,value,x,y,120,WHITE,max,600);fitted(ctx,label,x,y+55,32,MUTED,max,400)
}
export async function makeStoryBlob(stats,allStats,edition,chapter,photoUrl){
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1920
  const ctx=cv.getContext('2d');if(!ctx)throw Error('Canvas indisponible')
  ctx.fillStyle='#14181c';ctx.fillRect(0,0,1080,1920)
  fitted(ctx,'@babakoul',84,158,30,MUTED,560,500);fitted(ctx,edition,800,158,30,MUTED,196,500)
  if(chapter===0){fitted(ctx,'mon année',84,365,136);fitted(ctx,'au cinéma',84,495,136)}
  else fitted(ctx,STORY_TITLES[chapter],84,345,102)
  rule(ctx,chapter===0?550:400)
  const films=stats.films.filter(f=>f.viewing_mode==='Cinéma'),posters=stats.posters??[],all=allStats?.films??films,best=films.filter(f=>f.letterboxd_rating===5),actor=stats.analytics?.actors?.ranking?.[0],time=stats.analytics?.cinemaTime
  if(chapter===0){
    number(ctx,films.length,'séances en salle',84,750,912)
    const photo=await loadImage(photoUrl);if(photo)cover(ctx,photo,84,850,912,690);else await reel(ctx,posters,850)
  }else if(chapter===1){
    const genres=stats.genres.slice(0,6);fitted(ctx,genres[0]?.name??'—',84,565,100);fitted(ctx,'mon genre le plus vu',84,620,35,MUTED)
    chartImage(ctx,genres.map(g=>g.name),genres.map(g=>g.count),690,480,true)
    await reel(ctx,posters.filter(f=>f.metadata?.genres?.some(g=>g.id===genres[0]?.id)),1250,3)
  }else if(chapter===2){
    fitted(ctx,actor?.name??'Casting non renseigné',84,560,100)
    fitted(ctx,actor?actor.count+' visionnages'+(stats.analytics.actors.leaders.length>1?' (ex æquo)':''):'',84,620,37,MUTED)
    const pic=await loadImage(actor?.profile_url);if(pic)cover(ctx,pic,84,700,390,500)
    const ranking=stats.analytics?.actors?.ranking?.slice(0,4)??[]
    ranking.forEach((a,i)=>fitted(ctx,a.name+'  '+a.count,pic?512:84,780+i*82,34,WHITE,pic?484:912,500))
    await reel(ctx,actor?posters.filter(f=>actor.filmIds.includes(f.metadata?.tmdb_id)):[],1280,3)
  }else if(chapter===3){
    const dirs=stats.directors.slice(0,4)
    if(!dirs.length)fitted(ctx,'Réalisateurs non renseignés',84,560,44,MUTED)
    dirs.forEach((d,i)=>{fitted(ctx,d.name,84,555+i*145,53,WHITE,750);fitted(ctx,d.count,890,555+i*145,53,WHITE,106);rule(ctx,592+i*145)})
    await reel(ctx,posters.filter(f=>f.metadata?.directors?.some(d=>dirs.some(a=>a.id===d.id))),1230,3)
  }else if(chapter===4){
    number(ctx,films.filter(f=>['Accompagnée','En date'].includes(f.company)).length,'séances accompagnée',84,620)
    number(ctx,films.filter(f=>f.company==='Seule').length,'séances seule',570,620);rule(ctx,735)
    number(ctx,films.filter(f=>f.premium==='Premium').length,'séances premium',84,950)
    number(ctx,films.filter(f=>f.premium==='Standard').length,'séances classiques',570,950);await reel(ctx,posters,1150,3)
  }else if(chapter===5){
    fitted(ctx,time?.known?(time.estimated?'≈ ':'')+formatHours(time.minutes):'—',84,645,152);fitted(ctx,'passées en salle',84,715,48,MUTED)
    if(time?.missing)fitted(ctx,time.missing+' durée(s) non renseignée(s)',84,785,29,MUTED)
    await reel(ctx,posters,900)
  }else if(chapter===6){
    const months=Array(12).fill(0);films.forEach(f=>{const m=monthOf(f);if(m>=1&&m<=12)months[m-1]++})
    const max=Math.max(...months),peaks=months.flatMap((n,i)=>n===max&&max>0?[i]:[])
    fitted(ctx,peaks.map(i=>FULL[i]).join(' et ')||'—',84,560,100);fitted(ctx,max+' séances'+(peaks.length>1?' par mois':''),84,620,38,MUTED)
    chartImage(ctx,MONTHS,months,685,390);await reel(ctx,films.filter(f=>peaks.includes(monthOf(f)-1)),1160,3)
  }else if(chapter===7||chapter===8||chapter===9){
    const selected=chapter===9?best:films.filter(f=>f.metadata?.genres?.some(g=>Number(g.id)===(chapter===7?10749:28)))
    number(ctx,selected.length,chapter===9?'films notés 5 étoiles':chapter===7?'films romantiques vus en salle':'films d’action vus en salle',84,645,912)
    if(chapter===9)fitted(ctx,'★★★★★',84,795,60,GREEN)
    await reel(ctx,selected,chapter===9?860:780)
  }else if(chapter===10){
    number(ctx,allStats?.filmCount??all.length,'films distincts enregistrés',84,595,912)
    number(ctx,films.length,'séances au cinéma',84,850)
    number(ctx,all.filter(f=>f.viewing_mode!=='Cinéma'&&f.viewing_mode!=='Non renseigné').length,'visionnages hors cinéma',570,850)
    await reel(ctx,all.filter(f=>f.metadata?.poster_url).slice().reverse(),1080,3)
  }else{
    number(ctx,films.length,'séances au cinéma',84,610,912);await reel(ctx,posters,760)
  }
  rule(ctx,1665);fitted(ctx,'mon journal cinéma',84,1730,30,MUTED,912,400)
  return await new Promise((resolve,reject)=>cv.toBlob(blob=>blob?resolve(blob):reject(Error('Export PNG impossible')),'image/png'))
}
