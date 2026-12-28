import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import html2canvas from 'html2canvas'
import { formatHours } from './cinemaAnalytics'
import { storyImageDataURL } from './cinemaStoryExport'
import '../styles/CinemaJournal.css'
import { babakoulProfileCapture } from './babakoulProfileCapture'
import { cinemaMemories } from './cinemaMemories'
import { cinemaMemoriesExtra } from './cinemaMemoriesExtra'
import { cinemaSoloMemories } from './cinemaSoloMemories'
import { cinemaPremiumMemories } from './cinemaPremiumMemories'
import posterVariants from '../../data/cinema-poster-variants.json'
import { usePhotoTreatment, useShadowArt, RangeControl } from './CinemaStoryControls'
import { storyDetails, reviewExcerpt } from './cinemaDiaryDetails'

const avatar='https://a.ltrbxd.com/resized/avatar/upload/5/6/5/5/7/2/1/shard/avtr-0-1000-0-1000-crop.jpg?v=80f10047c5'
const STAT_TITLES={profile:'les brouillons de baba',cinemaIntro:'un petit récap',photoPosters:'j’ai passé mon année au cinéma',awards:'the baba awards',award:'un prix',pathe:'rentabilité Pathé',open:'mon année au cinéma',time:'sur grand écran',sessions:'18 séances',company:'le cinéma se partage',genres:'mes genres',actor:'les visages qui reviennent',month:'mon busiest month',love:'in the mood for love',action:'place à l’action',best:'mes coups de cœur',all:'mon année en films',end:'that’s a wrap'}
const months=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const dateMonth=f=>Number(String(f.watched_date??'').match(/^\d{4}-(\d{2})-\d{2}$/)?.[1]??String(f.watched_date??'').match(/^\d{2}\/(\d{2})\/\d{4}$/)?.[1]??0)
function dateLabel(f){const d=String(f?.watched_date??'');const m=d.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?Number(m[3])+' '+months[Number(m[2])-1]:''}
const titleOf=f=>f?.metadata?.title==='Practical Magic 2'?'Practical Magic 2':f?.title??''
const makeStat=kind=>({id:'stat-'+kind,kind})
function initialSequence(films){
  const film=needle=>films.find(f=>f.title.toLowerCase().includes(needle))
  const memory=needle=>{const f=film(needle);return f?{id:'memory-'+f.id,kind:'memory',filmId:f.id}:null}
  return [makeStat('profile'),makeStat('cinemaIntro'),makeStat('photoPosters'),makeStat('time'),makeStat('sessions'),makeStat('open'),makeStat('awards'),makeStat('award'),memory('the drama'),memory('spider-man'),makeStat('genres'),memory('other mommy'),makeStat('love'),memory('hunger games'),makeStat('best'),makeStat('month'),makeStat('company'),memory('avengers'),makeStat('actor'),makeStat('all'),makeStat('end'),makeStat('pathe')].filter(Boolean)
}
function useArt(urls){
  const [images,setImages]=useState({})
  const key=JSON.stringify([...new Set(urls.filter(Boolean))])
  useEffect(()=>{
    let active=true
    const list=JSON.parse(key)
    list.forEach(url=>{if(images[url])return;storyImageDataURL(url).then(data=>{if(active&&data)setImages(old=>({...old,[url]:data}))}).catch(()=>{})})
    return()=>{active=false}
  },[key])
  return images
}
function Poster({film,art,className=''}){
  const url=art[film?.metadata?.poster_url]
  return url?<img className={'cj-poster '+className} style={{borderRadius:7}} src={url} alt={titleOf(film)}/>:null
}
function Reel({films,art,limit=4}){
  const shown=films.filter(f=>art[f.metadata?.poster_url]).slice(0,limit)
  if(!shown.length)return null
  return <div className="cj-reel" style={{gridTemplateColumns:'repeat('+shown.length+', minmax(0,1fr))',borderRadius:10,overflow:'hidden'}}>{shown.map(f=><Poster key={f.id} film={f} art={art}/>)}</div>
}
function Brand(){return <div className="cj-brand"><span className="cj-brand-mark"><i/><i/><i/></span><b>Letterboxd</b></div>}
function StoryBrand({art}){return <>
  <span className="cj-brand-mark" aria-label="Letterboxd" style={{position:'absolute',top:34,left:38,zIndex:20,pointerEvents:'none'}}><i/><i/><i/></span>
  <div style={{position:'absolute',top:29,left:'50%',transform:'translateX(-50%)',zIndex:20,pointerEvents:'none',display:'flex',alignItems:'center',gap:6}}><img src={art[avatar]??avatar} alt="" style={{display:'block',width:23,height:23,objectFit:'cover',borderRadius:'50%'}}/><span style={{fontSize:15,lineHeight:1,fontWeight:500,color:'#f5f4f0'}}>@babakoul</span></div>
</>}
function Reveal({children,delay=0,className=''}) {
  const reduced=useReducedMotion()
  return <motion.div data-cj-reveal className={className} initial={reduced?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.48,delay:reduced?0:delay,ease:[.22,.7,.25,1]}}>{children}</motion.div>
}
function JournalSlide({slide,film,films,all,stats,allStats,edition,photo,art,placement,layout,caption,config={},photoArt,shadowArt,exportId='cj-export'}){
  const kind=slide.kind,time=stats.analytics?.cinemaTime
  const best=films.filter(f=>f.letterboxd_rating===5)
  const actor=stats.analytics?.actors?.ranking?.[0]
  const counts=Array(12).fill(0)
  films.forEach(f=>{const m=dateMonth(f);if(m>=1&&m<=12)counts[m-1]++})
  const max=Math.max(0,...counts),peaks=counts.flatMap((n,i)=>n===max&&max>0?[i]:[])
  const accompanied=films.filter(f=>['Accompagnée','En date'].includes(f.company)).length
  const alone=films.filter(f=>f.company==='Seule').length
  const recent=[...films].sort((a,b)=>String(b.watched_date).localeCompare(String(a.watched_date)))
  const mood=films.filter(f=>f.metadata?.genres?.some(g=>Number(g.id)===(kind==='love'?10749:28)))
  const artPhoto=photoArt??art[photo]
  const details=storyDetails(film)
  const review=config.showReview?(config.reviewText??reviewExcerpt(details.review)):''
  const cardStyle={width:Math.round((review?(layout==='duo'?175:220):(layout==='duo'?240:274))*(config.posterSize??100)/100)+'px',left:(config.x??0)+'px',top:(config.y??0)+'px'}
  const header=<div className="cj-kicker">{STAT_TITLES[kind]}</div>
  const footer=<footer className="cj-footer" style={{justifyContent:'flex-end'}}><span>{edition}</span></footer>
  if(kind==='photoPosters'){
    const portraits=[...cinemaMemories.slice(0,2),cinemaMemoriesExtra[0]]
    const landscape=cinemaMemoriesExtra[1]
    const perforations=()=> <div aria-hidden="true" style={{display:'flex',justifyContent:'space-between',padding:'0 4px'}}>{Array.from({length:15},(_,i)=><span key={i} style={{display:'block',width:10,height:9,background:'#535d64'}}/>)}</div>
    return <article id={exportId} className="cj-slide cj-photo-posters" style={{display:'flex',flexDirection:'column',justifyContent:'flex-start',padding:'88px 38px 80px',gap:20,background:'#14181c'}}>
      <StoryBrand art={art}/>
      <span style={{position:'absolute',top:34,right:38,zIndex:20,fontSize:15,lineHeight:1,fontWeight:500,color:'#bfc2c2'}}>{edition}</span><div style={{flexShrink:0}}><h1 style={{fontSize:59,lineHeight:.92,letterSpacing:'-.055em'}}>j’ai passé mon<br/>année au cinéma</h1></div>
      <div style={{width:464,maxWidth:'100%',alignSelf:'center',aspectRatio:'4 / 3',borderRadius:10,overflow:'hidden',flexShrink:0,background:'#0a0c0e'}}><img src={landscape.src} alt={landscape.alt} style={{display:'block',width:'100%',height:'100%',objectFit:'contain'}}/></div>
      <div style={{width:464,maxWidth:'100%',alignSelf:'center',background:'#080a0c',padding:'9px 10px',display:'flex',flexDirection:'column',gap:8,flexShrink:0,borderRadius:6,overflow:'hidden'}}>
        {perforations()}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:7}}>{portraits.map((item,i)=><div key={i} style={{aspectRatio:'2 / 3',overflow:'hidden',borderRadius:4,background:'#252e34'}}><img src={item.src} alt={item.alt} style={{display:'block',width:'100%',height:'100%',objectFit:'cover',objectPosition:i===0?'center 60%':'center'}}/></div>)}</div>
        {perforations()}
      </div>
      {caption&&<p style={{fontSize:17,textAlign:'center',lineHeight:1.15}}>{caption}</p>}
    </article>
  }
  const editorial=['profile','cinemaIntro','awards','award','pathe'].includes(kind)
  if(editorial){
    const awardFilm=all.find(f=>f.id===config.awardFilmId)
    const panel={borderRadius:18,overflow:'hidden',width:'100%'}
    const note={fontFamily:'inherit',fontSize:24,lineHeight:1.25,whiteSpace:'pre-line',fontWeight:500,letterSpacing:'-.015em'}
    const title={fontSize:76,lineHeight:.9,letterSpacing:'-.055em'}
    const money=String(config.subscription??'').trim(),tickets=String(config.ticketTotal??'').trim()
    const parse=v=>Number(v.replace(',','.'))
    const valid=money!==''&&tickets!==''&&Number.isFinite(parse(money))&&Number.isFinite(parse(tickets))&&parse(money)>=0&&parse(tickets)>=0
    const saved=valid?parse(tickets)-parse(money):null
    const euro=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n)
    return <article id={exportId} className={'cj-slide cj-editorial-special cj-'+kind} style={{display:'flex',flexDirection:'column',justifyContent:'center',gap:32,background:'#14181c',fontFamily:'League Spartan, Arial, sans-serif',color:'#f5f4f0'}}>
      {kind!=='profile'&&<StoryBrand art={art}/>}
      {kind==='profile'?<>
        <h1 style={{...title,fontSize:72,marginBottom:0}}>hello !</h1>
        <p style={{...note,alignSelf:'flex-end',maxWidth:350}}>{config.introText??'comme le dit ma bio, j’avais besoin de vivre un peu pour avoir des histoires à raconter'}</p>
        <img src={art[photo]??babakoulProfileCapture} alt="Capture originale du profil Instagram babakoul.png" style={{...panel,display:'block',height:'auto',aspectRatio:'1290 / 584',objectFit:'contain',background:'#fff'}}/>
        <p style={{...note,maxWidth:350}}>{config.caption??'et comme je veux les raconter joliment, ça prend du temps (je fais que procrastiner omg)'}</p>
      </>:kind==='cinemaIntro'?<>
        <p style={{...note,maxWidth:380}}>{config.introText??'parmi les choses que j’ai apprécié faire cette année : regarder des films au cinéma (ou non) !!'}</p>
        {art[photo]?<img src={art[photo]} alt="Mon journal Letterboxd" style={{...panel,maxHeight:500,objectFit:'contain'}}/>:<div style={{...panel,background:'#1d252c',padding:16,display:'grid',gap:14}}><span style={{fontSize:16,color:'#a6afb6'}}>mon journal Letterboxd</span><Reel films={recent} art={art} limit={4}/></div>}
        <p style={{...note,textAlign:'right'}}>{config.caption??'donc je voulais vous faire un p’tit récap ;)'}</p>
      </>:kind==='awards'?<>
        <span style={{position:'absolute',top:34,right:38,zIndex:20,fontSize:15,lineHeight:1,fontWeight:500,color:'#bfc2c2'}}>{edition}</span><div><h1 style={title}>the baba<br/>awards</h1><p style={{fontSize:25,marginTop:12}}>mon année au cinéma</p></div>
        <div style={{...panel,height:400,background:'#1c2024',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <svg width="250" height="340" viewBox="0 0 250 340" aria-hidden="true"><defs><linearGradient id={exportId+'-gold'} x1="0" x2="1" y1="0" y2="0"><stop stopColor="#95621c"/><stop offset=".38" stopColor="#ffe5a0"/><stop offset=".72" stopColor="#cf983b"/><stop offset="1" stopColor="#986622"/></linearGradient></defs><g fill={'url(#'+exportId+'-gold)'}><path d="M66 35h118v46c0 52-22 81-49 90v68h38v17H77v-17h38v-68c-27-9-49-38-49-90z"/><path d="M66 51H35v33c0 39 22 59 51 59v-16c-20-4-34-18-34-43V67h14zm118 0h31v33c0 39-22 59-51 59v-16c20-4 34-18 34-43V67h-14z"/><rect x="57" y="256" width="136" height="22" rx="8"/><rect x="43" y="280" width="164" height="28" rx="8"/></g><path fill="#fff0c1" d="m125 72 8 19 21 2-16 14 5 21-18-11-18 11 5-21-16-14 21-2z"/></svg>
        </div>
        <p style={{...note,textAlign:'center'}}>{config.caption??'jury : moi  ·  critères : mes émotions'}</p>{footer}
      </>:kind==='award'?<>
        <p style={{fontSize:20,color:'#c7b17e'}}>the baba awards · {edition}</p><h1 style={{...title,fontSize:58}}>{config.awardTitle??'mon film préféré'}</h1>
        {art[photo]?<img src={art[photo]} alt="Mon souvenir" style={{...panel,maxHeight:460,objectFit:'cover'}}/>:awardFilm&&art[awardFilm.metadata?.poster_url]?<img src={art[awardFilm.metadata.poster_url]} alt={titleOf(awardFilm)} style={{...panel,alignSelf:'center',width:248,height:372,objectFit:'cover'}}/>:<div style={{...panel,padding:40,textAlign:'center',background:'#22282c'}}>Choisir mon film dans Modifier</div>}
        {awardFilm&&<h2 style={{fontSize:38}}>{titleOf(awardFilm)}</h2>}{config.caption&&<p style={note}>{config.caption}</p>}{footer}
      </>:<>
        <p style={{fontSize:20,color:'#bfc2c2'}}>la question de départ</p><h1 style={{...title,fontSize:61}}>mon abonnement cinéma était-il rentable ?</h1>
        {valid?<><div style={{...panel,padding:24,background:'#20272b',display:'grid',gap:15}}><p>abonnement : {euro(parse(money))}</p><p>places sans abonnement : {euro(parse(tickets))}</p></div><strong style={{fontSize:84,color:saved>=0?'#00e054':'#f5f4f0'}}>{euro(Math.abs(saved))}</strong><p>{saved>0?'économisés':saved<0?'de plus dépensés':'à l’équilibre'}</p></>:<p style={note}>renseigner les deux montants dans Modifier pour afficher le résultat.</p>}
        <p style={note}>{config.caption??'j’allais presque oublier la question de départ mdr'}</p>{footer}
      </>}
    </article>
  }
  if(kind==='memory'){
    const poster=art[film?.metadata?.poster_url]
    return <article id={exportId} className={'cj-slide cj-memory cj-'+layout+' cj-'+placement+(review?' cj-with-review':'')}>
      <StoryBrand art={art}/>
      {artPhoto&&layout==='photo'&&<img className="cj-photo" src={artPhoto} alt="Mon souvenir"/>}
      <Reveal className="cj-memory-card"><div className="cj-memory-transform" style={cardStyle}>
        <div className="cj-memory-poster">{shadowArt&&config.shadow!==false&&<img className="cj-poster-shadow" src={shadowArt} alt=""/>}{poster?<img src={poster} alt={titleOf(film)}/>:<p>{titleOf(film)}</p>}{art[avatar]&&<img className="cj-avatar" src={art[avatar]} alt=""/>}</div>
        <h2>{titleOf(film)}</h2>
        {config.showDirector&&details.directors.length>0&&<p className="cj-film-director">un film de {details.directors.join(' et ')}</p>}
        {config.showRating!==false&&details.rating>0&&<div className="cj-stars" aria-label={details.rating+' étoiles sur 5'}>{'★'.repeat(Math.floor(details.rating))}{details.rating%1?'½':''}</div>}
        {review&&<p className="cj-diary-review">{review}</p>}
      </div></Reveal>
      {artPhoto&&layout==='duo'&&<Reveal delay={.15} className="cj-memory-duo"><img src={artPhoto} alt="Mon souvenir"/></Reveal>}
      {caption&&<p className="cj-memory-caption">{caption}</p>}
      {!artPhoto&&dateLabel(film)&&<p className="cj-memory-date">{dateLabel(film)} {edition}</p>}
    </article>
  }
  return <article id={exportId} className={'cj-slide cj-'+kind+(artPhoto?' cj-with-photo':'')} style={{"--cj-reel-width":(config.posterSize??100)+"%"}}>
      <StoryBrand art={art}/>
    {artPhoto&&<img className="cj-stat-photo" src={artPhoto} alt="Mon souvenir"/>}
    {kind==='open'?<>
      <span style={{position:'absolute',top:34,right:38,zIndex:20,fontSize:15,lineHeight:1,fontWeight:500,color:'#bfc2c2'}}>{edition}</span><Reveal className="cj-open-title"><h1>mon année<br/>au cinéma</h1></Reveal>
      <Reveal delay={.15} className="cj-open-number"><div style={{display:'grid',gap:12,width:'100%'}}><strong style={{fontSize:155}}>{films.length}</strong><span style={{fontSize:24}}>séances en salle</span><div style={{display:'grid',gridTemplateColumns:'1fr 1.3fr',gap:16,marginTop:30}}><div><strong style={{fontSize:62,display:'block'}}>{allStats?.filmCount??all.length}</strong><p style={{fontSize:18,marginTop:10}}>films vus</p></div><div><strong style={{fontSize:48,display:'block',whiteSpace:'nowrap'}}>{time?.known?(time.estimated?'≈ ':'')+formatHours(time.minutes):'—'}</strong><p style={{fontSize:18,marginTop:10}}>passées en salle</p></div></div></div></Reveal>
      <Reveal delay={.28} className="cj-open-art">{!artPhoto&&<Reel films={recent} art={art} limit={4}/>}</Reveal>
    </>:kind==='time'?<>
      <div style={{position:'absolute',inset:'120px 38px 76px',display:'flex',flexDirection:'column',justifyContent:'center',gap:37}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <p style={{fontSize:26,lineHeight:1,fontWeight:500,letterSpacing:'-.025em'}}>concrètement, c’est</p>
          <div style={{display:'flex',alignItems:'baseline',gap:8,whiteSpace:'nowrap'}}>
            {time?.known&&time.estimated&&<span style={{fontSize:45,fontWeight:500,lineHeight:1}}>≈</span>}
            <strong style={{fontSize:time?.minutes>=6000?82:104,fontWeight:750,lineHeight:.86,letterSpacing:'-.065em'}}>{time?.known?formatHours(time.minutes):'—'}</strong>
          </div>
          <p style={{fontSize:46,fontWeight:650,lineHeight:.95,letterSpacing:'-.045em'}}>au cinéma only…</p>
          <p style={{fontSize:27,lineHeight:1.15,fontWeight:500,marginTop:16,letterSpacing:'-.025em'}}>soit une semaine de travail 😤</p>
        </div>
        {!artPhoto&&<div style={{width:270,alignSelf:'center',display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:5,flexShrink:0}}>
          {['Good Vibes Only','Michael','Other Mommy','Infirmary','The Drama','The Odyssey','Obsession','The Devil Wears Prada 2','Spider-Man: Brand New Day',...recent.map(f=>f.title)].filter((title,i,list)=>list.findIndex(t=>t.toLowerCase()===title.toLowerCase())===i).map(title=>films.find(f=>f.title.toLowerCase()===title.toLowerCase())).filter(f=>f&&art[f.metadata?.poster_url]).slice(0,9).map(f=><Poster key={f.id} film={f} art={art}/>)}
        </div>}
      </div>
    </>:kind==='sessions'?<>
      <div style={{position:'absolute',inset:'85px 38px 90px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:0}}>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:14,marginBottom:64}}>
          <p style={{fontSize:25,lineHeight:1,fontWeight:500,letterSpacing:'-.02em'}}>tout ça, en</p>
          <strong style={{fontSize:240,fontWeight:750,lineHeight:.77,letterSpacing:'-.085em',paddingRight:12}}>{String(films.length).padStart(2,'0')}</strong>
          <p style={{fontSize:67,fontWeight:700,lineHeight:.9,letterSpacing:'-.055em'}}>séances !</p>
        </div>
        <div style={{width:'100%',display:'grid',gridTemplateColumns:'2fr 3fr 2fr',columnGap:9,alignItems:'start'}}>
          {[
            {value:films.filter(f=>['accompagnée','accompagnee','en date','ensemble'].includes(String(f.company).trim().toLowerCase())).length,label:'accompagnée',photos:[cinemaMemoriesExtra[0],cinemaMemoriesExtra[1]]},
            {value:films.filter(f=>['seule','seul','solo'].includes(String(f.company).trim().toLowerCase())).length,label:'en solo',photos:[...cinemaSoloMemories,cinemaMemories[3]]},
            {value:films.filter(f=>f.premium===true||['oui','true','premium','yes'].includes(String(f.premium).trim().toLowerCase())).length,label:'en premium',photos:cinemaPremiumMemories}
          ].map(section=><div key={section.label} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:18,minWidth:0}}>
            <div style={{width:'100%',background:'#080a0c',padding:'6px 4px',borderRadius:3,display:'flex',flexDirection:'column',gap:5}}>
              {[0,1,2].map(row=>row===1?<div key={row} style={{display:'grid',gridTemplateColumns:'repeat('+section.photos.length+',minmax(0,1fr))',gap:3,height:82}}>
                {section.photos.map((item,j)=><div key={j} style={{overflow:'hidden',borderRadius:2,background:'#252e34'}}><img src={item.src} alt={item.alt} style={{display:'block',width:'100%',height:'100%',objectFit:'cover',objectPosition:'center'}}/></div>)}
              </div>:<div key={row} aria-hidden="true" style={{display:'flex',justifyContent:'space-between',gap:3}}>{Array.from({length:section.photos.length*3},(_,j)=><i key={j} style={{width:7,height:5,background:'#535d64',borderRadius:1}}/>)}</div>)}
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:7}}>
              <strong style={{fontSize:56,lineHeight:.85,fontWeight:700,letterSpacing:'-.05em',fontVariantNumeric:'tabular-nums'}}>{String(section.value).padStart(2,'0')}</strong>
              <span style={{fontSize:17,fontWeight:500,lineHeight:1.05,color:'#bfc2c2',whiteSpace:'nowrap'}}>{section.label}</span>
            </div>
          </div>)}
        </div>
      </div>
    </>:kind==='company'?<>
      <Reveal className="cj-company-copy"><h2>le cinéma<br/>se partage</h2><strong>{accompanied}</strong><p>séances accompagnée</p></Reveal>
      <Reveal delay={.2} className="cj-company-solo"><strong>{alone}</strong><p>séances en solo</p></Reveal>
    </>:kind==='genres'?<>
      <Reveal className="cj-list-title"><p>un faible pour</p><h2>{stats.genres[0]?.name??'—'}</h2></Reveal>
      <div className="cj-ranking">{stats.genres.slice(0,5).map((g,i)=><Reveal key={g.id??g.name} delay={.12+i*.09}><div className="cj-rank-row"><span>{i+1}</span><b>{g.name}</b><strong>{g.count}</strong></div></Reveal>)}</div>
    </>:kind==='actor'?<>
      {art[actor?.profile_url]&&<img className="cj-actor-photo" src={art[actor.profile_url]} alt={actor.name}/>}
      <Reveal className="cj-actor-copy">{header}<h2>{actor?.name??'—'}</h2><p>{actor?.count??0} films{stats.analytics?.actors?.leaders?.length>1?' (ex æquo)':''}</p></Reveal>
      <Reveal delay={.2} className="cj-actor-reel"><Reel films={films.filter(f=>actor?.filmIds?.includes(f.metadata?.tmdb_id))} art={art}/></Reveal>
    </>:kind==='month'?<>
      <Reveal className="cj-month-title">{header}<h2>{peaks.map(i=>months[i]).join(' et ')||'—'}</h2><p>{max} séances{peaks.length>1?' par mois':''}</p></Reveal>
      <Reveal delay={.2} className="cj-month-reel"><Reel films={recent.filter(f=>peaks.includes(dateMonth(f)-1))} art={art}/></Reveal>
      <div className="cj-calendar">{counts.map((n,i)=><div key={i} className={peaks.includes(i)?'peak':''}><span>{months[i].slice(0,3)}</span><div className="cj-days">{Array.from({length:Math.max(n,1)},(_,k)=><i key={k} className={n?'seen':''}/>)}</div><b>{n}</b></div>)}</div>
    </>:kind==='love'||kind==='action'?<>
      <Reveal className="cj-mood-title"><h2>{kind==='love'?<>in the mood<br/>for love</>:<>place<br/>à l’action</>}</h2><p>{mood.length} films au cinéma</p></Reveal>
      <Reveal delay={.2} className="cj-mood-art"><Reel films={mood} art={art} limit={3}/></Reveal>
    </>:kind==='best'?<>
      <Reveal className="cj-best-title"><div className="cj-stars">★★★★★</div><h2>mes coups<br/>de cœur</h2><p>{best.length} films notés 5 étoiles</p></Reveal>
      <div className="cj-best-grid">{best.filter(f=>art[f.metadata?.poster_url]).slice(0,6).map((f,i)=><Reveal key={f.id} delay={.15+i*.08}><Poster film={f} art={art}/></Reveal>)}</div>
    </>:kind==='all'?<>
      <Reveal className="cj-all-title">{header}<strong>{allStats?.filmCount??all.length}</strong><h2>films cette année.</h2></Reveal>
      <Reveal delay={.18} className="cj-all-split"><div><strong>{films.length}</strong><p>au cinéma</p></div><div><strong>{all.filter(f=>f.viewing_mode!=='Cinéma'&&f.viewing_mode!=='Non renseigné').length}</strong><p>hors cinéma</p></div></Reveal>
      <Reveal delay={.25} className="cj-all-art"><Reel films={all.filter(f=>f.viewing_mode!=='Cinéma')} art={art} limit={3}/></Reveal>
    </>:<Reveal className="cj-end-copy"><h2>that’s<br/>a wrap</h2><p>à bientôt au cinéma</p></Reveal>}
    {caption&&<p className="cj-custom-caption">{caption}</p>}{!['time','sessions'].includes(kind)&&footer}
  </article>
}
export function CinemaJournal({stats,allStats=stats,edition,singleFilm=false}){
  const [singleId,setSingleId]=useState('')
  const exportId=singleFilm?'cj-export-single':'cj-export'
  const [posterChoices,setPosterChoices]=useState({}),[posterTarget,setPosterTarget]=useState('')
  const withPoster=f=>posterChoices[f.id]?{...f,metadata:{...f.metadata,poster_url:posterChoices[f.id]}}:f
  const all=useMemo(()=>allStats.films.map(withPoster),[allStats.films,posterChoices])
  const films=useMemo(()=>all.filter(f=>f.viewing_mode==='Cinéma'),[all])
  const [sequence,setSequence]=useState(()=>initialSequence(films))
  const [index,setIndex]=useState(0),[custom,setCustom]=useState({}),[add,setAdd]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[scale,setScale]=useState(.6)
  const holder=useRef(null),photoURLs=useRef(new Set()),touch=useRef(null),drag=useRef(null)
  const [panel,setPanel]=useState(null),[immersive,setImmersive]=useState(false),[replay,setReplay]=useState(0)
  const selectedSingle=all.find(f=>f.id===singleId)??all[0]
  const slide=singleFilm?{id:'single-'+selectedSingle?.id,kind:'memory',filmId:selectedSingle?.id}:sequence[Math.min(index,sequence.length-1)]??makeStat('open'),film=all.find(f=>f.id===slide.filmId)
  const details=storyDetails(film)
  const config=custom[slide.id]??{},photo=config.photo,placement=config.placement??'center',layout=config.layout??'photo'
  const actor=stats.analytics?.actors?.ranking?.[0]
  const target=slide.kind==='memory'?film:slide.kind==='award'?all.find(f=>f.id===config.awardFilmId):(all.find(f=>f.id===posterTarget)??all[0])
  const original=allStats.films.find(f=>f.id===target?.id)
  const choices=[...new Set([original?.metadata?.poster_url,...(posterVariants[original?.metadata?.tmdb_id]??[]),posterChoices[target?.id]].filter(Boolean))]
  const urls=useMemo(()=>[...all.map(f=>f.metadata?.poster_url),actor?.profile_url,avatar,photo,...(panel==='edit'?choices:[])],[all,actor?.profile_url,photo,panel,choices.join('|')])
  const art=useArt(urls)
  const photoArt=usePhotoTreatment(art[photo],config.blur??0,config.photoZoom??100,config.photoX??50,config.photoY??50,layout==='duo'&&slide.kind==='memory')
  const shadowArt=useShadowArt(config.shadowStrength??45)
  const setPoster=url=>{if(target)setPosterChoices(old=>({...old,[target.id]:url}))}
  const uploadPoster=e=>{const f=e.target.files?.[0];if(f&&f.type.startsWith('image/')){const u=URL.createObjectURL(f);photoURLs.current.add(u);setPoster(u)}e.target.value=''}
  useEffect(()=>{const el=holder.current;if(!el)return;const resize=()=>{if(el.clientWidth>0)setScale(Math.min(1,el.clientWidth/540))};const ro=new ResizeObserver(resize);ro.observe(el);resize();return()=>ro.disconnect()},[])
  useEffect(()=>()=>{for(const u of photoURLs.current)URL.revokeObjectURL(u)},[])
  const update=patch=>setCustom(old=>({...old,[slide.id]:{...old[slide.id],...patch}}))
  const move=step=>{const next=index+step;if(next<0||next>=sequence.length)return;setSequence(old=>{const a=[...old];[a[index],a[next]]=[a[next],a[index]];return a});setIndex(next)}
  const remove=()=>{if(sequence.length<=1)return;setSequence(old=>old.filter((_,i)=>i!==index));setIndex(Math.max(0,index-1))}
  const addSlide=()=>{if(!add)return;const f=all.find(x=>x.id===add),next=f?{id:'memory-'+f.id+'-'+Date.now(),kind:'memory',filmId:f.id}:{id:'stat-'+add+'-'+Date.now(),kind:add};setSequence(old=>[...old.slice(0,index+1),next,...old.slice(index+1)]);setIndex(index+1);setAdd('')}
  const upload=e=>{const f=e.target.files?.[0];if(f&&f.type.startsWith('image/')){const u=URL.createObjectURL(f);photoURLs.current.add(u);update({photo:u})}e.target.value=''}
  const exportPNG=async(share=false)=>{
    if(photo&&(!art[photo]||(!['profile','cinemaIntro','awards','award','pathe'].includes(slide.kind)&&!photoArt))){setError('La photo est encore en cours de préparation.');return}
    if(slide.kind==='memory'&&film?.metadata?.poster_url&&!art[film.metadata.poster_url]){setError('L’affiche est encore en cours de chargement.');return}
    setBusy(true);setError('')
    try{
      const node=document.getElementById(exportId);if(!node)throw Error('Story indisponible')
      await document.fonts.ready
      const canvas=await html2canvas(node,{scale:2,width:540,height:960,backgroundColor:'#14181c',useCORS:true,logging:false,onclone:doc=>{
        const target=doc.getElementById(exportId)
        const parent=target.closest('.cj-scaled'),holder=target.closest('.cj-holder');if(parent)parent.style.transform='none';if(holder){holder.style.width='540px';holder.style.height='960px';holder.style.overflow='visible'}
        target.style.transform='none';target.style.position='relative';target.style.left='0';target.style.top='0'
        target.querySelectorAll('[data-cj-reveal]').forEach(n=>{n.style.opacity='1';n.style.transform='none'})
      }})
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG indisponible')),'image/png'))
      const name=singleFilm?'film-'+String(film?.title??'souvenir').replace(/[^\p{L}\p{N}-]+/gu,'-')+'.png':'journal-'+edition+'-'+String(index+1).padStart(2,'0')+'.png';const file=new File([blob],name,{type:'image/png'});if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
    }catch{setError('L’export a échoué. Réessaie ou utilise le mode classique.')}finally{setBusy(false)}
  }
  const label=s=>s.kind==='memory'?titleOf(all.find(f=>f.id===s.filmId)):STAT_TITLES[s.kind]
  const go=step=>{if(!singleFilm)setIndex(i=>Math.max(0,Math.min(sequence.length-1,i+step)))}
  const togglePanel=which=>setPanel(p=>p===which?null:which)
  const Icon=({name})=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==='download'?<><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 16v4h16v-4"/></>:name==='share'?<><path d="M12 16V3m-4 4 4-4 4 4"/><path d="M7 10H4v11h16V10h-3"/></>:name==='edit'?<><path d="m15 4 5 5M4 20l5-1L21 7l-4-4L5 15z"/></>:name==='list'?<><rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="15" width="7" height="7" rx="1"/><rect x="14" y="15" width="7" height="7" rx="1"/></>:name==='replay'?<><path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7"/></>:<><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></>}</svg>
  return <div className={'cj-studio cj-studio-v2'+(singleFilm?' cj-single-mode':'')+(immersive?' cj-immersive':'')}>
    {singleFilm?<label className="cj-single-film">Mon film<select value={selectedSingle?.id??''} onChange={e=>setSingleId(e.target.value)}>{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</select></label>:<div className="cj-progress" aria-label="Progression du journal">{sequence.map((s,i)=><button key={s.id} type="button" className={i===index?'active':i<index?'seen':''} onClick={()=>setIndex(i)} aria-label={(i+1)+'. '+label(s)} aria-current={i===index?'step':undefined}/>)}</div>}
    <div className="cj-navigator"><span className="cj-position">{singleFilm?'':<>{String(index+1).padStart(2,'0')}<em> / {String(sequence.length).padStart(2,'0')}</em></>}</span><span className="cj-chapter-label">{label(slide)}</span><button type="button" onClick={()=>setImmersive(v=>!v)} aria-label={immersive?'Quitter l’aperçu immersif':'Aperçu immersif'} aria-pressed={immersive}><Icon name="expand"/></button></div>
    <div ref={holder} className={"cj-holder"+(panel==='edit'&&slide.kind==='memory'?' cj-positioning':'')} style={{height:960*scale}} tabIndex={0} aria-label="Aperçu de la story" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}}} onPointerDown={e=>{if(panel!=='edit'||slide.kind!=='memory'||!e.target.closest('.cj-memory-transform'))return;drag.current={px:e.clientX,py:e.clientY,x:config.x??0,y:config.y??0};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;const d=drag.current;update({x:Math.round(Math.max(-200,Math.min(200,d.x+(e.clientX-d.px)/scale))),y:Math.round(Math.max(-180,Math.min(260,d.y+(e.clientY-d.py)/scale)))})}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onTouchStart={e=>{if(panel==='edit'&&slide.kind==='memory')return;touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{if(!touch.current)return;const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)}}>
      <div className="cj-scaled" style={{transform:'scale('+scale+')'}}><JournalSlide key={slide.id+'-'+replay} slide={slide} film={film} films={films} all={all} stats={stats} allStats={allStats} edition={edition} photo={photo} art={art} placement={placement} layout={layout} caption={config.caption} config={config} photoArt={photoArt} shadowArt={shadowArt} exportId={exportId}/></div>
      {!singleFilm&&<><button className="cj-hit cj-hit-prev" type="button" onClick={()=>go(-1)} disabled={index===0} aria-label="Story précédente"/><button className="cj-hit cj-hit-next" type="button" onClick={()=>go(1)} disabled={index===sequence.length-1} aria-label="Story suivante"/></>}
    </div>
    <div className="cj-transport"><button hidden={singleFilm} type="button" onClick={()=>go(-1)} disabled={index===0} aria-label="Précédente">‹</button><button type="button" onClick={()=>setReplay(n=>n+1)} aria-label="Rejouer"><Icon name="replay"/></button><button hidden={singleFilm} type="button" onClick={()=>go(1)} disabled={index===sequence.length-1} aria-label="Suivante">›</button></div>
    <div className="cj-toolbar"><button type="button" onClick={()=>togglePanel('edit')} aria-pressed={panel==='edit'}><Icon name="edit"/><span>Modifier</span></button>{!singleFilm&&<button type="button" onClick={()=>togglePanel('order')} aria-pressed={panel==='order'}><Icon name="list"/><span>Mon récit</span></button>}<button className="cj-download" type="button" onClick={()=>exportPNG(false)} disabled={busy}><Icon name="download"/><span>{busy?'Export…':'Enregistrer'}</span></button><button type="button" onClick={()=>exportPNG(true)} disabled={busy}><Icon name="share"/><span>Partager</span></button></div>
    <p className="cj-error" role="status">{error}</p>
    {panel==='edit'&&<section className="cj-edit"><header><b>Personnaliser</b><button type="button" onClick={()=>setPanel(null)}>Fermer</button></header>{slide.kind!=='photoPosters'&&<label>{['profile','cinemaIntro'].includes(slide.kind)?(slide.kind==='profile'?'Remplacer la capture de profil':'Importer ma capture d’écran'):'Ajouter ma photo'}<input type="file" accept="image/*" onChange={upload}/></label>}{photo&&<button type="button" onClick={()=>update({photo:null})}>{slide.kind==='profile'?'Rétablir la capture originale':'Retirer la photo'}</button>}
    {['profile','cinemaIntro'].includes(slide.kind)&&<label>Texte d’introduction<textarea rows={4} maxLength={240} value={config.introText??(slide.kind==='profile'?'comme le dit ma bio, j’avais besoin de vivre un peu pour avoir des histoires à raconter':'parmi les choses que j’ai apprécié faire cette année : regarder des films au cinéma (ou non) !!')} onChange={e=>update({introText:e.target.value})}/></label>}
    {slide.kind==='award'&&<><label>Catégorie du prix<input value={config.awardTitle??'mon film préféré'} maxLength={70} onChange={e=>update({awardTitle:e.target.value})}/></label><label>Film récompensé<select value={config.awardFilmId??''} onChange={e=>update({awardFilmId:e.target.value})}><option value="">Choisir un film…</option>{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</select></label></>}
    {slide.kind==='pathe'&&<><label>Coût total de mon abonnement (€)<input type="number" min="0" step=".01" value={config.subscription??''} onChange={e=>update({subscription:e.target.value})}/></label><label>Prix des mêmes places sans abonnement (€)<input type="number" min="0" step=".01" value={config.ticketTotal??''} onChange={e=>update({ticketTotal:e.target.value})}/></label></>}
    {slide.kind==='memory'&&<div className="cj-control-group cj-diary-controls"><h3>Mon journal Letterboxd</h3>
      <label className="cj-toggle"><input type="checkbox" checked={config.showRating!==false&&details.rating>0} disabled={!(details.rating>0)} onChange={e=>update({showRating:e.target.checked})}/><span>Ma note{details.rating>0?' ('+details.rating+'/5)':' — non noté'}</span></label>
      <label className="cj-toggle"><input type="checkbox" checked={!!config.showDirector&&details.directors.length>0} disabled={!details.directors.length} onChange={e=>update({showDirector:e.target.checked})}/><span>Réalisation{details.directors.length?' — '+details.directors.join(' et '):' — non renseignée'}</span></label>
      <label className="cj-toggle"><input type="checkbox" checked={!!config.showReview} onChange={e=>update({showReview:e.target.checked})}/><span>Mon commentaire diary</span></label>
      {config.showReview&&<><label>Texte à afficher<textarea rows={5} maxLength={420} value={config.reviewText??reviewExcerpt(details.review)} onChange={e=>update({reviewText:e.target.value})} placeholder="Écris ton commentaire…"/></label>{details.review&&<><button type="button" onClick={()=>update({reviewText:reviewExcerpt(details.review)})}>Reprendre mon commentaire</button>{details.review.length>260&&<details className="cj-full-review"><summary>Commentaire original complet</summary><p>{details.review}</p><small>Choisis un extrait pour que la story reste lisible.</small></details>}</>}</>}
      {details.url&&<a href={details.url} target="_blank" rel="noreferrer">Voir mon entrée Letterboxd ↗</a>}
    </div>}
    {!['profile','cinemaIntro','photoPosters','awards','pathe'].includes(slide.kind)&&<div className="cj-control-group"><h3>Affiches</h3>{slide.kind!=='memory'&&slide.kind!=='award'&&<label>Film<select value={target?.id??''} onChange={e=>setPosterTarget(e.target.value)}>{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</select></label>}
    <div className="cj-poster-picker">{choices.map((u,i)=><button type="button" key={u} aria-pressed={target?.metadata?.poster_url===u} onClick={()=>setPoster(u)} aria-label={'Choisir l’affiche '+(i+1)}>{art[u]?<img src={art[u]} alt={'Variante '+(i+1)}/>:<span>Affiche {i+1}</span>}</button>)}</div>
    <div className="cj-upload-row"><label>Importer une affiche<input type="file" accept="image/*" onChange={uploadPoster}/></label><button type="button" onClick={()=>setPoster(null)}>Originale</button>{original?.metadata?.tmdb_id&&<a href={'https://www.themoviedb.org/movie/'+original.metadata.tmdb_id+'/images/posters'} target="_blank" rel="noreferrer">Autres affiches ↗</a>}</div>
    <RangeControl label="Taille des affiches" value={config.posterSize??100} min={35} max={slide.kind==='memory'?150:100} unit="%" onChange={v=>update({posterSize:v})}/>
    {slide.kind==='memory'&&<><p className="cj-drag-hint">Glisse l’affiche directement sur l’aperçu ou ajuste sa position ici.</p><RangeControl label="Position horizontale" value={config.x??0} min={-200} max={200} unit=" px" onChange={v=>update({x:v})}/><RangeControl label="Position verticale" value={config.y??0} min={-180} max={260} unit=" px" onChange={v=>update({y:v})}/><label className="cj-toggle"><input type="checkbox" checked={config.shadow!==false} onChange={e=>update({shadow:e.target.checked})}/> Ombre de l’affiche</label>{config.shadow!==false&&<RangeControl label="Intensité de l’ombre" value={config.shadowStrength??45} min={0} max={100} unit="%" onChange={v=>update({shadowStrength:v})}/>}</>}
    <button type="button" onClick={()=>update({posterSize:100,x:0,y:0,shadow:true,shadowStrength:45})}>Réinitialiser la composition</button></div>}
    {photo&&!['profile','cinemaIntro','photoPosters','awards','award','pathe'].includes(slide.kind)&&<div className="cj-control-group"><h3>Photo</h3><RangeControl label="Flou" value={config.blur??0} min={0} max={50} unit=" px" onChange={v=>update({blur:v})}/><RangeControl label="Zoom" value={config.photoZoom??100} min={100} max={250} unit="%" onChange={v=>update({photoZoom:v})}/><RangeControl label="Cadrage horizontal" value={config.photoX??50} min={0} max={100} unit="%" onChange={v=>update({photoX:v})}/><RangeControl label="Cadrage vertical" value={config.photoY??50} min={0} max={100} unit="%" onChange={v=>update({photoY:v})}/><button type="button" onClick={()=>update({blur:0,photoZoom:100,photoX:50,photoY:50})}>Réinitialiser la photo</button></div>}
    {slide.kind==='memory'&&<><label>Composition<select value={layout} onChange={e=>update({layout:e.target.value})}><option value="photo">Photo en fond</option><option value="duo">Affiche et souvenir séparés</option></select></label><label>Position de l’affiche<select value={placement} onChange={e=>update({placement:e.target.value})}><option value="left">Gauche</option><option value="center">Centre</option><option value="right">Droite</option></select></label></>}
    <label>Mon souvenir<input value={config.caption??({profile:'et comme je veux les raconter joliment, ça prend du temps (je fais que procrastiner omg)',cinemaIntro:'donc je voulais vous faire un p’tit récap ;)',awards:'jury : moi  ·  critères : mes émotions',pathe:'j’allais presque oublier la question de départ mdr'}[slide.kind]??'')} maxLength={160} onChange={e=>update({caption:e.target.value})} placeholder="Un mot, un moment…"/></label></section>}
    {panel==='order'&&<section className="cj-edit"><header><b>Le fil de mon année</b><button type="button" onClick={()=>setPanel(null)}>Fermer</button></header><div className="cj-order-actions"><button type="button" onClick={()=>move(-1)} disabled={index===0}>Remonter</button><button type="button" onClick={()=>move(1)} disabled={index===sequence.length-1}>Descendre</button><button type="button" onClick={remove} disabled={sequence.length<=1}>Retirer</button></div><ol className="cj-sequence">{sequence.map((s,i)=><li key={s.id}><button type="button" aria-current={i===index?'step':undefined} onClick={()=>setIndex(i)}><span>{String(i+1).padStart(2,'0')}</span>{label(s)}</button></li>)}</ol><label>Insérer après cette story<select value={add} onChange={e=>setAdd(e.target.value)}><option value="">Choisir…</option><optgroup label="Souvenirs de films">{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</optgroup><optgroup label="Transitions">{Object.entries(STAT_TITLES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</optgroup></select></label><button type="button" onClick={addSlide} disabled={!add}>Ajouter</button></section>}
    <p className="cj-privacy">La capture de profil initiale est intégrée au site. Les nouvelles photos et modifications restent dans cette session.</p>
  </div>
}
