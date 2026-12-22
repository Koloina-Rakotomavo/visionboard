import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import html2canvas from 'html2canvas'
import { formatHours } from './cinemaAnalytics'
import { storyImageDataURL } from './cinemaStoryExport'
import '../styles/CinemaJournal.css'

const avatar='https://a.ltrbxd.com/resized/avatar/upload/5/6/5/5/7/2/1/shard/avtr-0-1000-0-1000-crop.jpg?v=80f10047c5'
const STAT_TITLES={open:'mon année au cinéma',time:'sur grand écran',company:'le cinéma se partage',genres:'mes genres',actor:'les visages qui reviennent',month:'mon busiest month',love:'in the mood for love',action:'place à l’action',best:'mes coups de cœur',all:'mon année en films',end:'that’s a wrap'}
const months=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const dateMonth=f=>Number(String(f.watched_date??'').match(/^\d{4}-(\d{2})-\d{2}$/)?.[1]??String(f.watched_date??'').match(/^\d{2}\/(\d{2})\/\d{4}$/)?.[1]??0)
function dateLabel(f){const d=String(f?.watched_date??'');const m=d.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?Number(m[3])+' '+months[Number(m[2])-1]:''}
const titleOf=f=>f?.metadata?.title==='Practical Magic 2'?'Practical Magic 2':f?.title??''
const makeStat=kind=>({id:'stat-'+kind,kind})
function initialSequence(films){
  const film=needle=>films.find(f=>f.title.toLowerCase().includes(needle))
  const memory=needle=>{const f=film(needle);return f?{id:'memory-'+f.id,kind:'memory',filmId:f.id}:null}
  return [makeStat('open'),memory('the drama'),memory('spider-man'),makeStat('time'),makeStat('genres'),memory('other mommy'),makeStat('love'),memory('hunger games'),makeStat('best'),makeStat('month'),makeStat('company'),memory('avengers'),makeStat('actor'),makeStat('all'),makeStat('end')].filter(Boolean)
}
function useArt(urls){
  const [images,setImages]=useState({})
  const key=JSON.stringify([...new Set(urls.filter(Boolean))])
  useEffect(()=>{
    let active=true
    const list=JSON.parse(key)
    Promise.all(list.map(async url=>[url,await storyImageDataURL(url).catch(()=>null)])).then(entries=>{if(active)setImages(Object.fromEntries(entries))})
    return()=>{active=false}
  },[key])
  return images
}
function Poster({film,art,className=''}){
  const url=art[film?.metadata?.poster_url]
  return url?<img className={'cj-poster '+className} src={url} alt={titleOf(film)}/>:null
}
function Reel({films,art,limit=4}){
  const shown=films.filter(f=>art[f.metadata?.poster_url]).slice(0,limit)
  if(!shown.length)return null
  return <div className="cj-reel" style={{gridTemplateColumns:'repeat('+shown.length+', minmax(0,1fr))'}}>{shown.map(f=><Poster key={f.id} film={f} art={art}/>)}</div>
}
function Brand(){return <div className="cj-brand"><span className="cj-brand-mark"><i/><i/><i/></span><b>Letterboxd</b></div>}
function Reveal({children,delay=0,className=''}) {
  const reduced=useReducedMotion()
  return <motion.div data-cj-reveal className={className} initial={reduced?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.48,delay:reduced?0:delay,ease:[.22,.7,.25,1]}}>{children}</motion.div>
}
function JournalSlide({slide,film,films,all,stats,allStats,edition,photo,art,placement,layout,caption}){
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
  const artPhoto=art[photo]
  const header=<div className="cj-kicker">{STAT_TITLES[kind]}</div>
  const footer=<footer className="cj-footer"><span>@babakoul</span><span>{edition}</span></footer>
  if(kind==='memory'){
    const poster=art[film?.metadata?.poster_url]
    return <article id="cj-export" className={'cj-slide cj-memory cj-'+layout+' cj-'+placement}>
      {artPhoto&&layout==='photo'&&<img className="cj-photo" src={artPhoto} alt="Mon souvenir"/>}
      <Reveal className="cj-memory-card">
        <div className="cj-memory-poster">{poster?<img src={poster} alt={titleOf(film)}/>:<p>{titleOf(film)}</p>}{art[avatar]&&<img className="cj-avatar" src={art[avatar]} alt=""/>}</div>
        <h2>{titleOf(film)}</h2>
        {film?.letterboxd_rating>0&&<div className="cj-stars">{'★'.repeat(Math.floor(film.letterboxd_rating))}{film.letterboxd_rating%1?'½':''}</div>}
        <Brand/>
      </Reveal>
      {artPhoto&&layout==='duo'&&<Reveal delay={.15} className="cj-memory-duo"><img src={artPhoto} alt="Mon souvenir"/></Reveal>}
      {caption&&<p className="cj-memory-caption">{caption}</p>}
      {!artPhoto&&dateLabel(film)&&<p className="cj-memory-date">{dateLabel(film)} {edition}</p>}
    </article>
  }
  return <article id="cj-export" className={'cj-slide cj-'+kind+(artPhoto?' cj-with-photo':'')}>
    {artPhoto&&<img className="cj-stat-photo" src={artPhoto} alt="Mon souvenir"/>}
    {kind==='open'?<>
      <Reveal className="cj-open-title"><p>{edition}</p><h1>mon année<br/>au cinéma</h1></Reveal>
      <Reveal delay={.15} className="cj-open-number"><strong>{films.length}</strong><span>séances</span></Reveal>
      <Reveal delay={.28} className="cj-open-art">{!artPhoto&&<Reel films={recent} art={art} limit={3}/>}</Reveal>
    </>:kind==='time'?<>
      <Reveal className="cj-time-copy"><p>Cette année, j’ai passé</p><strong>{time?.known?(time.estimated?'≈ ':'')+formatHours(time.minutes):'—'}</strong><h2>devant le<br/>grand écran</h2></Reveal>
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
      <Reveal className="cj-all-title">{header}<strong>{allStats?.filmCount??all.length}</strong><h2>films cette année</h2></Reveal>
      <Reveal delay={.18} className="cj-all-split"><div><strong>{films.length}</strong><p>au cinéma</p></div><div><strong>{all.filter(f=>f.viewing_mode!=='Cinéma'&&f.viewing_mode!=='Non renseigné').length}</strong><p>hors cinéma</p></div></Reveal>
      <Reveal delay={.25} className="cj-all-art"><Reel films={all.filter(f=>f.viewing_mode!=='Cinéma')} art={art} limit={3}/></Reveal>
    </>:<Reveal className="cj-end-copy"><h2>that’s<br/>a wrap</h2><p>à bientôt au cinéma</p></Reveal>}
    {caption&&<p className="cj-custom-caption">{caption}</p>}{footer}
  </article>
}
export function CinemaJournal({stats,allStats=stats,edition}){
  const films=useMemo(()=>stats.films.filter(f=>f.viewing_mode==='Cinéma'),[stats.films]),all=allStats.films
  const [sequence,setSequence]=useState(()=>initialSequence(films))
  const [index,setIndex]=useState(0),[custom,setCustom]=useState({}),[add,setAdd]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[scale,setScale]=useState(.6)
  const holder=useRef(null),photoURLs=useRef(new Set())
  const slide=sequence[Math.min(index,sequence.length-1)]??makeStat('open'),film=all.find(f=>f.id===slide.filmId)
  const config=custom[slide.id]??{},photo=config.photo,placement=config.placement??'center',layout=config.layout??'photo'
  const actor=stats.analytics?.actors?.ranking?.[0]
  const urls=useMemo(()=>[...all.map(f=>f.metadata?.poster_url),actor?.profile_url,avatar,photo],[all,actor?.profile_url,photo])
  const art=useArt(urls)
  useEffect(()=>{const el=holder.current;if(!el)return;const resize=()=>{if(el.clientWidth>0)setScale(Math.min(1,el.clientWidth/540))};const ro=new ResizeObserver(resize);ro.observe(el);resize();return()=>ro.disconnect()},[])
  useEffect(()=>()=>{for(const u of photoURLs.current)URL.revokeObjectURL(u)},[])
  const update=patch=>setCustom(old=>({...old,[slide.id]:{...old[slide.id],...patch}}))
  const move=step=>{const next=index+step;if(next<0||next>=sequence.length)return;setSequence(old=>{const a=[...old];[a[index],a[next]]=[a[next],a[index]];return a});setIndex(next)}
  const remove=()=>{if(sequence.length<=1)return;setSequence(old=>old.filter((_,i)=>i!==index));setIndex(Math.max(0,index-1))}
  const addSlide=()=>{if(!add)return;const f=all.find(x=>x.id===add),next=f?{id:'memory-'+f.id+'-'+Date.now(),kind:'memory',filmId:f.id}:{id:'stat-'+add+'-'+Date.now(),kind:add};setSequence(old=>[...old.slice(0,index+1),next,...old.slice(index+1)]);setIndex(index+1);setAdd('')}
  const upload=e=>{const f=e.target.files?.[0];if(f&&f.type.startsWith('image/')){const u=URL.createObjectURL(f);photoURLs.current.add(u);update({photo:u})}e.target.value=''}
  const exportPNG=async()=>{
    setBusy(true);setError('')
    try{
      const node=document.getElementById('cj-export');if(!node)throw Error('Story indisponible')
      await document.fonts.ready
      const canvas=await html2canvas(node,{scale:2,width:540,height:960,backgroundColor:'#14181c',useCORS:true,logging:false,onclone:doc=>{
        const target=doc.getElementById('cj-export')
        const parent=target.closest('.cj-scaled'),holder=target.closest('.cj-holder');if(parent)parent.style.transform='none';if(holder){holder.style.width='540px';holder.style.height='960px';holder.style.overflow='visible'}
        target.style.transform='none';target.style.position='relative';target.style.left='0';target.style.top='0'
        target.querySelectorAll('[data-cj-reveal]').forEach(n=>{n.style.opacity='1';n.style.transform='none'})
      }})
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG indisponible')),'image/png'))
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='journal-'+edition+'-'+String(index+1).padStart(2,'0')+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
    }catch{setError('L’export a échoué. Réessaie ou utilise le mode classique.')}finally{setBusy(false)}
  }
  const label=s=>s.kind==='memory'?titleOf(all.find(f=>f.id===s.filmId)):STAT_TITLES[s.kind]
  return <div className="cj-studio">
    <div className="cj-navigator"><button type="button" onClick={()=>setIndex(i=>Math.max(0,i-1))} disabled={index===0} aria-label="Précédent">‹</button><span>{String(index+1).padStart(2,'0')} / {sequence.length}<small>{label(slide)}</small></span><button type="button" onClick={()=>setIndex(i=>Math.min(sequence.length-1,i+1))} disabled={index===sequence.length-1} aria-label="Suivant">›</button></div>
    <div ref={holder} className="cj-holder" style={{height:960*scale}}><div className="cj-scaled" style={{transform:'scale('+scale+')'}}><JournalSlide key={slide.id} slide={slide} film={film} films={films} all={all} stats={stats} allStats={allStats} edition={edition} photo={photo} art={art} placement={placement} layout={layout} caption={config.caption}/></div></div>
    <button className="cj-download" type="button" onClick={exportPNG} disabled={busy}>{busy?'Export en cours…':'Télécharger cette story'}</button>
    <p className="cj-error" role="status">{error}</p>
    <details className="cj-edit"><summary>Personnaliser cette story</summary><label>Ajouter ma photo<input type="file" accept="image/*" onChange={upload}/></label>{photo&&<button type="button" onClick={()=>update({photo:null})}>Retirer la photo</button>}
    {slide.kind==='memory'&&<><label>Composition<select value={layout} onChange={e=>update({layout:e.target.value})}><option value="photo">Photo en fond</option><option value="duo">Affiche et souvenir séparés</option></select></label><label>Position de l’affiche<select value={placement} onChange={e=>update({placement:e.target.value})}><option value="left">Gauche</option><option value="center">Centre</option><option value="right">Droite</option></select></label></>}
    <label>Mon souvenir (facultatif)<input value={config.caption??''} maxLength={100} onChange={e=>update({caption:e.target.value})} placeholder="Un mot, un moment…"/></label></details>
    <details className="cj-edit"><summary>Organiser mon récit</summary><div className="cj-order-actions"><button type="button" onClick={()=>move(-1)} disabled={index===0}>Remonter</button><button type="button" onClick={()=>move(1)} disabled={index===sequence.length-1}>Descendre</button><button type="button" onClick={remove} disabled={sequence.length<=1}>Retirer</button></div><ol className="cj-sequence">{sequence.map((s,i)=><li key={s.id}><button type="button" aria-current={i===index?'step':undefined} onClick={()=>setIndex(i)}>{i+1}. {label(s)}</button></li>)}</ol><label>Ajouter après cette story<select value={add} onChange={e=>setAdd(e.target.value)}><option value="">Choisir…</option><optgroup label="Souvenirs de films">{all.map(f=><option key={f.id} value={f.id}>{titleOf(f)}</option>)}</optgroup><optgroup label="Transitions">{Object.entries(STAT_TITLES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</optgroup></select></label><button type="button" onClick={addSlide} disabled={!add}>Ajouter</button></details>
    <p className="cj-privacy">Les photos et les modifications restent dans cette session. Aucun envoi vers GitHub.</p>
  </div>
}
