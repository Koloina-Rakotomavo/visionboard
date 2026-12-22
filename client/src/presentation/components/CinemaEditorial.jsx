import { useMemo, useState } from 'react'
import { FilmPoster, CinemaRecap } from './CinemaRecap'
import { PersonPortrait } from './CinemaInsights'
import { formatHours } from './cinemaAnalytics'
import { downloadRecapCard } from './cinemaShare'
import { MonthlyChart, GenreChart, SupportChart } from './CinemaCharts'

const MONTHS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.']
const FULL_MONTHS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const dateParts = date => {
  const d = String(date ?? '')
  const iso = d.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (iso) return [Number(iso[1]), Number(iso[2]), Number(iso[3])]
  const fr = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  return fr ? [Number(fr[3]),Number(fr[2]),Number(fr[1])] : null
}
const stamp = date => {
  const p = dateParts(date)
  return p ? p[0]*10000+p[1]*100+p[2] : 0
}
const displayDate = date => {
  const p = dateParts(date)
  return p ? String(p[2]).padStart(2,'0')+' '+MONTHS[p[1]-1] : 'date non précisée'
}
const supportLabel = film => film.viewing_mode==='Cinéma'?'Cinéma':film.viewing_mode==='Streaming'?(film.platform==='Non renseigné'?'Streaming':film.platform):film.platform==='Avion'?'Avion':film.viewing_mode==='Télévision'?'Télévision':film.viewing_mode==='Non renseigné'?'Support non renseigné':'Hors cinéma (support non précisé)'
const displayTitle = film => film.metadata?.title === 'Practical Magic 2' ? 'Practical Magic 2' : film.title
function Stars({ value }) {
  return Number.isFinite(value) && value > 0 ? <span className="ed-stars" aria-label={value+' étoiles sur 5'}>{'★'.repeat(Math.floor(value))}{value%1 ? '½' : ''}</span> : null
}
function Reel({ films, label, eager = false, details = true, showSupport = false }) {
  if (!films.length) return <p className="ed-muted">Aucun film renseigné dans cette sélection.</p>
  return <div className="ed-reel" role="region" aria-label={label} tabIndex={0}>
    <div className="ed-reel-track">{films.map((film,i)=><figure key={film.id}>
      <div className="ed-frame">
        <FilmPoster key={film.id+'-'+(film.metadata?.poster_url??'')} film={film} eager={eager && i<6}/>
      </div>
      {details && <figcaption><span className="ed-frame-number">{displayDate(film.watched_date)}</span><strong>{displayTitle(film)}</strong>{showSupport && <span className="ed-support-label">{supportLabel(film)}</span>}<Stars value={film.letterboxd_rating}/></figcaption>}
    </figure>)}</div>
  </div>
}
function Section({ index, title, id, children, className = '' }) {
  return <section id={id} className={'ed-section '+className}><div className="ed-section-heading"><h2>{title}</h2></div>{children}</section>
}
function Stat({ value, label }) { return <div className="ed-stat"><strong>{value}</strong><span>{label}</span></div> }
function GenreLine({ genre, max }) {return <li><span>{genre.name}</span><div className="ed-track"><i style={{width:100*genre.count/Math.max(1,max)+'%'}}/></div><b>{genre.count}</b></li>}
function GenreSection({ id, title, genreId, films, index }) {
  const selected=films.filter(f=>f.metadata?.genres?.some(g=>Number(g.id)===genreId))
  return <Section id={id} title={title} index={index} className="ed-genre-section">
    <div className="ed-inline-count"><strong>{selected.length}</strong><span>films {genreId===10749?'romantiques':'d’action'} vus en salle</span></div>
    <Reel films={selected} label={title}/>
  </Section>
}
export function CinemaEditorial({ stats, allStats = stats, edition, onCollection }) {
  const films=useMemo(()=>stats.films.filter(f=>f.viewing_mode==='Cinéma').slice().sort((a,b)=>stamp(a.watched_date)-stamp(b.watched_date)||a.title.localeCompare(b.title,'fr')),[stats.films])
  const allFilms=useMemo(()=>allStats.films.slice().sort((a,b)=>stamp(b.watched_date)-stamp(a.watched_date)||a.title.localeCompare(b.title,'fr')),[allStats.films])
  const outside=allFilms.filter(f=>f.viewing_mode!=='Cinéma'&&f.viewing_mode!=='Non renseigné')
  const unknown=allFilms.filter(f=>f.viewing_mode==='Non renseigné')
  const [filmScope,setFilmScope]=useState('all')
  const visibleFilms=filmScope==='cinema'?films:filmScope==='outside'?outside:allFilms
  const supportItems=[{label:'Au cinéma',value:films.length,color:'#00e054'},{label:'En streaming',value:outside.filter(f=>f.viewing_mode==='Streaming').length,color:'#40bcf4'},{label:'Autres supports',value:outside.filter(f=>f.viewing_mode!=='Streaming').length,color:'#ff8000'},{label:'Support non renseigné',value:unknown.length,color:'#87929a'}]
  const months=Array(12).fill(0)
  for(const film of films){const p=dateParts(film.watched_date);if(p&&p[1]>=1&&p[1]<=12)months[p[1]-1]++}
  const undated=films.length-months.reduce((n,x)=>n+x,0)
  const max=Math.max(0,...months)
  const leaders=months.flatMap((n,i)=>n===max&&max>0?[i]:[])
  const busiest=films.filter(f=>leaders.includes((dateParts(f.watched_date)?.[1]??0)-1))
  const accompanied=films.filter(f=>['Accompagnée','En date'].includes(f.company)).length
  const solo=films.filter(f=>f.company==='Seule').length
  const premium=films.filter(f=>f.premium==='Premium').length
  const standard=films.filter(f=>f.premium==='Standard').length
  const best=films.filter(f=>f.letterboxd_rating===5)
  const rated=films.filter(f=>Number.isFinite(f.letterboxd_rating)&&f.letterboxd_rating>0)
  const time=stats.analytics?.cinemaTime
  const actor=stats.analytics?.actors?.ranking?.[0]
  const actorFilms=actor?films.filter(f=>actor.filmIds.includes(f.metadata?.tmdb_id)):[]
  const [exporting,setExporting]=useState(false)
  const [feedback,setFeedback]=useState('')
  const save=async()=>{setExporting(true);setFeedback('');try{await downloadRecapCard(stats,edition,allStats);setFeedback('Mon affiche est prête.')}catch{setFeedback('Export indisponible.')}finally{setExporting(false)}}
  return <article className="cinema-editorial">
    <header className="ed-cover">
      <div className="ed-cover-meta"><a href="https://letterboxd.com/babakoul/" target="_blank" rel="noreferrer" className="ed-profile"><img src="https://a.ltrbxd.com/resized/avatar/upload/5/6/5/5/7/2/1/shard/avtr-0-48-0-48-crop.jpg?v=80f10047c5" alt="" width="32" height="32"/><span>@babakoul</span></a><span>édition {edition}</span></div>
      <div className="ed-cover-title"><h1>mon année<br/>au cinéma</h1><span className="ed-edition">{edition}</span></div>
      <div className="ed-cover-bottom"><p>{films.length} séances en salle en {edition}</p><CinemaRecap stats={stats} allStats={allStats} edition={edition} onCollection={onCollection} launcherOnly/></div>
    </header>
    <Reel films={films.slice().reverse()} label="Mes séances, de la plus récente à la plus ancienne" eager details={false}/>
    <nav className="ed-index-nav" aria-label="Sommaire du journal"><a href="#ed-chiffres">en chiffres</a><a href="#ed-films">tous mes films</a><a href="#ed-mois">mon busiest month</a><a href="#ed-favoris">5 étoiles</a><a href="#ed-romance">romance</a><a href="#ed-casting">casting</a></nav>
    <Section id="ed-chiffres" index="01" title="mon année en chiffres">
      <div className="ed-stat-layout"><div className="ed-stat-main"><strong>{films.length}</strong><span>séances au cinéma</span></div><div className="ed-stat-list"><Stat value={time?.known?(time.estimated?'≈ ':'')+formatHours(time.minutes):'—'} label="passées en salle"/><Stat value={best.length} label="films notés 5 étoiles"/><Stat value={accompanied} label="séances accompagnée"/><Stat value={solo} label="séances seule"/><Stat value={premium} label="séances premium"/><Stat value={standard} label="séances classiques"/></div></div>
      {time?.missing>0&&<p className="ed-muted">{time.missing} durée{time.missing>1?'s':''} non renseignée{time.missing>1?'s':''}.</p>}
      {(accompanied+solo<films.length||premium+standard<films.length)&&<p className="ed-muted">Certaines informations de séance ne sont pas renseignées.</p>}
    </Section>
    <Section id="ed-films" index="02" title="mon année en films">
      <div className="ed-all-films-intro"><div><p className="ed-all-total"><strong>{allStats.filmCount}</strong> films distincts enregistrés</p><p className="ed-all-description">Mon année au cinéma rassemble mes séances en salle. Mon année en films inclut aussi le streaming et les autres supports.</p></div><SupportChart items={supportItems}/></div>
      <div className="ed-film-filters" role="group" aria-label="Filtrer mes films">{[['all','Tous les films',allFilms.length],['cinema','Au cinéma',films.length],['outside','Hors cinéma',outside.length]].map(([key,label,count])=><button type="button" key={key} aria-pressed={filmScope===key} onClick={()=>setFilmScope(key)}>{label} <span>{count}</span></button>)}</div>
      <Reel films={visibleFilms} label="Mes films enregistrés" showSupport/>
      {unknown.length>0&&<p className="ed-muted">{unknown.length} visionnage(s) sans support renseigné.</p>}
    </Section>
    <Section id="ed-mois" index="03" title="mon busiest month">
      <div className="ed-month-layout"><div className="ed-month-head"><strong>{leaders.length?leaders.map(i=>FULL_MONTHS[i]).join(' et '):'—'}</strong><span>{max} séance{max>1?'s':''}{leaders.length>1?' par mois':''}</span></div><MonthlyChart labels={MONTHS} values={months}/></div>
      {undated>0&&<p className="ed-muted">{undated} séance(s) sans mois précis.</p>}
      <Reel films={busiest} label="Les films de mon mois le plus actif"/>
    </Section>
    <Section id="ed-favoris" index="04" title="mes films 5 étoiles"><div className="ed-inline-count"><strong>{best.length}</strong><span className="ed-stars">★★★★★</span><span>sur {rated.length} films notés au cinéma</span></div><Reel films={best} label="Mes films 5 étoiles"/></Section>
    <Section id="ed-genres" index="05" title="mes genres de films"><div className="ed-genre-layout"><div><div className="ed-feature-title">{stats.genres[0]?.name??'—'}</div><p className="ed-muted">Mon genre le plus vu, d’après les films identifiés.</p></div><GenreChart genres={stats.genres.slice(0,8)}/></div><p className="ed-muted">{stats.matched} / {films.length} films identifiés dans le catalogue.</p></Section>
    <GenreSection id="ed-romance" title="in the mood for love" genreId={10749} films={films} index="06"/>
    <GenreSection id="ed-action" title="place à l’action" genreId={28} films={films} index="07"/>
    <Section id="ed-casting" index="08" title="les visages qui reviennent">
      {actor?<><div className="ed-actor-layout"><div className="ed-person"><PersonPortrait person={actor}/><div><h3>{actor.name}</h3><span>{actor.count} visionnages{stats.analytics.actors.leaders.length>1?' (ex æquo)':''}</span></div></div><ol className="ed-person-ranking">{stats.analytics.actors.ranking.slice(0,5).map((a,i)=><li key={a.id}><span>{String(i+1).padStart(2,'0')}</span><span>{a.name}</span><b>{a.count}</b></li>)}</ol></div><Reel films={actorFilms} label="Films de mon casting le plus vu"/></>:<p className="ed-muted">{stats.castLoading?'Chargement des castings…':'Castings non renseignés.'}</p>}
      <p className="ed-muted">Castings disponibles : {stats.analytics?.actors?.covered??0} / {films.length} séances.</p>
    </Section>
    <Section id="ed-real" index="09" title="derrière la caméra"><ol className="ed-person-ranking ed-directors">{stats.directors.slice(0,5).map((d,i)=><li key={d.id}><span>{String(i+1).padStart(2,'0')}</span><span>{d.name}</span><b>{d.count}</b></li>)}</ol>{!stats.directors.length&&<p className="ed-muted">Réalisateurs non renseignés.</p>}<p className="ed-muted">Classement parmi les génériques disponibles.</p></Section>
    <footer className="ed-finale"><span className="ed-index">fin du générique {edition}</span><h2>that’s a wrap</h2><p>À bientôt au cinéma.</p><div className="ed-finale-actions"><button type="button" onClick={save} disabled={exporting}>{exporting?'Création…':'Enregistrer mon affiche'}</button><button type="button" onClick={onCollection}>Retrouver mes films ↗</button></div><p role="status" className="ed-muted">{feedback}</p></footer>
  </article>
}
