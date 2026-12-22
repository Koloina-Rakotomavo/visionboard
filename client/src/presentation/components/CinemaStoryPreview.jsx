import { useEffect, useState } from 'react'
import { makeStoryBlob, STORY_TITLES } from './cinemaStoryExport'
export function CinemaStoryPreview({stats,allStats,edition,chapter,photoUrl}){
  const [result,setResult]=useState(null),[error,setError]=useState(''),[sharing,setSharing]=useState(false)
  const filename='cinema-'+String(edition).replace(/[^\w-]/g,'-')+'-'+String(chapter+1).padStart(2,'0')+'.png'
  useEffect(()=>{
    let active=true,url
    setResult(null);setError('')
    makeStoryBlob(stats,allStats,edition,chapter,photoUrl).then(blob=>{
      if(!active)return
      url=URL.createObjectURL(blob);setResult({blob,url})
    }).catch(()=>{if(active)setError('Impossible de préparer cette story. Change de chapitre pour réessayer.')})
    return ()=>{active=false;if(url)URL.revokeObjectURL(url)}
  },[stats,allStats,edition,chapter,photoUrl])
  const file=result?new File([result.blob],filename,{type:'image/png'}):null
  const canShare=!!(file&&navigator.canShare?.({files:[file]}))
  const share=async()=>{if(!file)return;setSharing(true);try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')setError('Utilise le téléchargement PNG pour enregistrer l’image.')}finally{setSharing(false)}}
  return <div className="story-export">
    <div className="story-export-image">{result?<img src={result.url} alt={STORY_TITLES[chapter]}/>:<p role="status">{error||'Préparation de la story…'}</p>}</div>
    <div className="story-export-actions">{result?<a href={result.url} download={filename}>Télécharger cette story</a>:<button type="button" disabled>Télécharger cette story</button>}{canShare&&<button type="button" disabled={sharing} onClick={share}>Partager / enregistrer</button>}</div>
    <p className="story-export-caption">PNG 1080 × 1920</p>{result&&error&&<p role="status" className="story-export-caption">{error}</p>}
  </div>
}
