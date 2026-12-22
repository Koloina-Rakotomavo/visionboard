import { useEffect, useMemo, useRef, useState } from 'react'
import { makeStoryBlob, makeFilmStoryBlob, makeMotionStory, STORY_TITLES } from './cinemaStoryExport'
export function CinemaStoryPreview({stats,allStats,edition,chapter,photoUrl,mode='annual',filmId,onFilmChange}){
  const [motion,setMotion]=useState(true),[replay,setReplay]=useState(0)
  const preview=useRef(null)
  const [result,setResult]=useState(null),[error,setError]=useState(''),[sharing,setSharing]=useState(false),[localPhoto,setLocalPhoto]=useState(null)
  const films=useMemo(()=>[...(allStats?.films??stats.films)].sort((a,b)=>String(b.watched_date).localeCompare(String(a.watched_date))),[allStats,stats])
  const film=films.find(f=>f.id===filmId)??films[0]
  const filmMode=mode==='film'
  const customAllowed=filmMode||[0,7,8,11].includes(chapter)
  const background=customAllowed?(localPhoto??(filmMode?null:photoUrl)):null
  const filename=filmMode?'film-'+String(film?.title??'souvenir').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]/g,'-')+'.png':'cinema-'+String(edition).replace(/[^\w-]/g,'-')+'-'+String(chapter+1).padStart(2,'0')+'.png'
  useEffect(()=>()=>{if(localPhoto)URL.revokeObjectURL(localPhoto)},[localPhoto])
  useEffect(()=>{
    let active=true,url
    setResult(null);setError('')
    const work=filmMode?(film?makeFilmStoryBlob(film,edition,background):Promise.reject(Error('Aucun film'))):(motion?makeMotionStory(stats,allStats,edition,chapter,background):makeStoryBlob(stats,allStats,edition,chapter,background))
    work.then(output=>{if(!active)return;const data=output instanceof Blob?{blob:output}:output;url=URL.createObjectURL(data.blob);setResult({...data,url})}).catch(()=>{if(active)setError('Impossible de préparer cette story. Change de film ou de chapitre pour réessayer.')})
    return ()=>{active=false;if(url)URL.revokeObjectURL(url)}
  },[stats,allStats,edition,chapter,background,filmMode,film,motion])
  useEffect(()=>{
    if(!result?.draw||!preview.current)return
    const cv=preview.current,ctx=cv.getContext('2d');if(!ctx)return
    let frame,start
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const render=now=>{start??=now;const t=reduced?5000:now-start;ctx.setTransform(.5,0,0,.5,0,0);result.draw(ctx,t);if(t<result.duration)frame=requestAnimationFrame(render)}
    frame=requestAnimationFrame(render);return()=>cancelAnimationFrame(frame)
  },[result,replay])
  const file=result?new File([result.blob],filename,{type:'image/png'}):null
  const canShare=!!(file&&navigator.canShare?.({files:[file]}))
  const share=async()=>{if(!file)return;setSharing(true);try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')setError('Utilise le téléchargement PNG pour enregistrer l’image.')}finally{setSharing(false)}}
  const upload=e=>{const f=e.target.files?.[0];if(f&&f.type.startsWith('image/'))setLocalPhoto(URL.createObjectURL(f));e.target.value=''}
  return <div className="story-export">
    {filmMode&&<label className="story-film-select">Mon film<select value={film?.id??''} onChange={e=>onFilmChange(e.target.value)}>{films.map(f=><option key={f.id} value={f.id}>{f.title}</option>)}</select></label>}
    {!filmMode&&<div className="motion-compare" role="group" aria-label="Style de story"><button type="button" aria-pressed={motion} onClick={()=>setMotion(true)}>Motion</button><button type="button" aria-pressed={!motion} onClick={()=>setMotion(false)}>Classique</button>{motion&&result?.draw&&<button type="button" onClick={()=>setReplay(n=>n+1)}>Rejouer</button>}</div>}
    <div className="story-export-image">{result?(result.draw?<canvas ref={preview} width={540} height={960} role="img" aria-label={STORY_TITLES[chapter]}/>:<img src={result.url} alt={filmMode?film?.title:STORY_TITLES[chapter]}/>):<p role="status">{error||'Préparation de la story…'}</p>}</div>
    {customAllowed&&<div className="story-photo-actions"><label>Choisir une photo<input type="file" accept="image/*" onChange={upload}/></label>{localPhoto&&<button type="button" onClick={()=>setLocalPhoto(null)}>Retirer la photo</button>}</div>}
    <div className="story-export-actions">{result?<a href={result.url} download={filename}>Télécharger cette story</a>:<button type="button" disabled>Télécharger cette story</button>}{canShare&&<button type="button" disabled={sharing} onClick={share}>Partager / enregistrer</button>}</div>
    <p className="story-export-caption">1080 × 1920 PNG{motion&&!filmMode?' — image finale de l’animation':''}{customAllowed?' — photo utilisée localement':''}</p>{result&&error&&<p role="status" className="story-export-caption">{error}</p>}
  </div>
}
