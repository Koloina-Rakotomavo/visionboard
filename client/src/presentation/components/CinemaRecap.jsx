import { CinemaJournal } from './CinemaJournal'
import { useEffect, useRef, useState } from 'react'
import { downloadRecapCard } from './cinemaShare'
import { PersonPortrait } from './CinemaInsights'
import { formatDays } from './cinemaAnalytics'
import { PersonalPortrait } from './RecapPersonalArt'
import { PERSONAL_PHOTOS } from './personalPhotos'
import { CinemaStoryPreview } from './CinemaStoryPreview'
import { STORY_TITLES } from './cinemaStoryExport'
import { MonthlyChart, GenreChart } from './CinemaCharts'

const CHAPTERS = STORY_TITLES
const duration = minutes => `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`

export function FilmPoster({ film, className = '', eager = false }) {
  const [broken, setBroken] = useState(false)
  return <div className={`recap-poster ${className}`}>
    {film?.metadata?.poster_url && !broken ? <img src={film.metadata.poster_url} alt={`Affiche de ${film.title}`} loading={eager ? 'eager' : 'lazy'} onError={() => setBroken(true)} /> : <span>{film?.title ?? 'À découvrir'}</span>}
  </div>
}

function Chevron({ back = false }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={back ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
}

function Intro({ stats, edition, photoIndex }) {
  return <div className="recap-intro">
    <div className="recap-intro-copy"><p className="recap-kicker">mon journal cinéma {edition}</p><h2>mon année<br />au cinéma</h2><p className="recap-intro-stat"><strong>{stats.cinema}</strong> séances au cinéma, autant d’histoires.</p></div>
    <div className="recap-fan" aria-label="Quelques films de cette sélection">{photoIndex >= 0 && <div className="lb-cover-portrait"><PersonalPortrait index={photoIndex} eager /></div>}{stats.posters.slice(0, 6).map((film, i) => <FilmPoster film={film} eager className={`recap-fan-${i}`} key={film.id} />)}{!stats.posters.length && <div className="recap-type-art" aria-hidden="true">CINÉ<br />MA.</div>}</div>
  </div>
}

function Genres({ stats }) {
  const first = stats.genres[0]
  return <div className="recap-genres">
    <div><p className="recap-kicker">Mon genre le plus vu</p><h2>{first?.name ?? 'Mon prochain univers'}</h2><p className="recap-lede">{first ? `${first.count} visionnage${first.count > 1 ? 's' : ''} avec ce genre. Mon genre de prédilection.` : 'Encore des univers à découvrir.'}</p>
      <GenreChart genres={stats.genres.slice(0,4)}/>
    </div>
    <div className="recap-genre-posters">{stats.posters.filter(film => (film.metadata.genres ?? []).some(genre => genre.id === first?.id)).slice(0, 6).map(film => <FilmPoster film={film} key={film.id} />)}</div>
    
  </div>
}

function Actors({ stats }) {
  const data = stats.analytics?.actors
  const first = data?.ranking[0]
  const films = first ? stats.posters.filter(item => first.filmIds.includes(item.metadata.tmdb_id)).slice(0, 4) : []
  return <div className="recap-actors"><div><p className="recap-kicker">Mon acteur de l’année</p><h2>{first?.name ?? (stats.castLoading ? 'Le casting arrive.' : 'À découvrir.')}</h2>{first && <p className="recap-lede"><strong>{first.count} visionnages</strong>, dans {first.filmCount} films que j’ai vus.</p>}{data?.leaders.length > 1 && <p className="recap-actor-ties">Ex æquo avec {data.leaders.slice(1, 3).map(person => person.name).join(', ')}{data.leaders.length > 3 ? ` et ${data.leaders.length - 3} autres` : ''}.</p>}<ul className="recap-actor-ranking">{data?.ranking.slice(0, 3).map(person => <li key={person.id}><span>{person.name}</span><strong>{person.count} visionnages</strong></li>)}</ul></div><div className="recap-actor-art">{first && <PersonPortrait person={first} />}<PosterStrip films={films} /></div></div>
}

function Directors({ stats }) {
  const top = stats.directors.slice(0, 3)
  const tied = top.length > 1 && top[0].count === top[1].count
  return <div className="recap-directors"><p className="recap-kicker">Derrière mes films</p><h2>{top.length ? (tied ? 'Des regards qui se croisent.' : 'Une signature qui revient.') : 'Les visages derrière les histoires.'}</h2>
    <div className="recap-director-list">{top.map(person => <div className="recap-director" key={person.id}>{person.profile_url ? <img src={person.profile_url} alt={person.name} loading="lazy" /> : <div className="recap-person-initial" aria-hidden="true">{person.name.slice(0, 1)}</div>}<div><h3>{person.name}</h3><p>{person.count} visionnage{person.count > 1 ? 's' : ''}</p></div></div>)}</div>
    <PosterStrip films={stats.posters.filter(film => (film.metadata.directors ?? []).some(person => top.some(director => director.id === person.id))).slice(0, 6)} />
    {!top.length && <p>À découvrir.</p>}
    
  </div>
}

function Rituals({ stats }) {
  const cinema = stats.films.filter(film => film.viewing_mode === 'Cinéma')
  const accompanied = cinema.filter(film => ['Accompagnée','En date'].includes(film.company)).length
  const solo = cinema.filter(film => film.company === 'Seule').length
  const premium = cinema.filter(film => film.premium === 'Premium').length
  const standard = stats.premium.groups.filter(g => g.label !== 'Premium').reduce((n,g) => n + g.count,0)
  const metrics = [[accompanied,'séances accompagnée'],[solo,'séances seule'],[premium,'séances premium'],[standard,'séances classiques']]
  return <div className="recap-rituals lb-rituals"><div><p className="recap-kicker">Mes habitudes cinéma</p><h2>{stats.cinema}<br/>séances au cinéma.</h2><p className="recap-lede">Des films, des souvenirs et des moments partagés.</p></div><div className="lb-habit-metrics">{metrics.map(([value,label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>{(accompanied + solo < cinema.length || stats.premium.known < cinema.length) && <p className="lb-data-note">Les informations non renseignées ne sont pas comptées dans ces catégories.</p>}</div>
}

function TimeSpent({ stats }) {
  const time = stats.analytics?.cinemaTime
  const minutes = time?.minutes ?? stats.minutes
  const known = time?.known ?? stats.knownDurations
  return <div className="recap-time"><div><p className="recap-kicker">Le temps du grand écran</p><h2>{known ? `${time?.estimated ? '≈ ' : ''}${duration(minutes)}` : 'À compléter'}</h2><p className="recap-lede">{known ? <>passées en salle. Soit <strong>{formatDays(minutes)} journées de 24 h</strong> à regarder d’autres vies.</> : 'Encore des heures de cinéma à vivre.'}</p></div>
    {stats.longest && <div className="recap-longest"><FilmPoster film={stats.longest} /><div><span>Mon film le plus long</span><h3>{stats.longest.title}</h3><strong>{stats.longest.duration_minutes} min</strong></div></div>}
  </div>
}

function PosterStrip({ films }) {
  if (!films.length) return null
  return <div className="recap-poster-strip">{films.map(film => <FilmPoster key={film.id} film={film} />)}</div>
}

function monthOf(film) {
  const date = String(film.watched_date ?? '').trim()
  const match = date.match(/^\d{4}-(\d{2})-\d{2}$/) ?? date.match(/^\d{2}\/(\d{2})\/\d{4}$/)
  return Number(match?.[1])
}

function Calendar({ stats, edition }) {
  const months = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    name: new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, i, 1))),
    count: 0,
  }))
  const cinemaFilms = stats.films.filter(film => film.viewing_mode === 'Cinéma')
  const undated = cinemaFilms.filter(film => !monthOf(film)).length
  for (const film of cinemaFilms) {
    const month = monthOf(film)
    if (month >= 1 && month <= 12) months[month - 1].count++
  }
  const max = Math.max(0, ...months.map(month => month.count))
  const leaders = months.filter(month => max > 0 && month.count === max)
  const films = stats.posters.filter(film => cinemaFilms.some(session => session.metadata?.tmdb_id === film.metadata.tmdb_id && leaders.some(month => month.month === monthOf(session)))).slice(0, 6)
  return <div className="recap-calendar">
    <p className="recap-kicker">mon année en films {edition}</p>
    <h2>mon busiest month</h2>
    <div className="recap-month-result"><strong>{leaders.length ? leaders.map(month => month.name).join(' / ') : '—'}</strong><span>{max ? max + ' séance' + (max > 1 ? 's' : '') + (leaders.length > 1 ? ' par mois' : '') : 'Aucune date complète'}</span></div>
    <MonthlyChart labels={months.map(m=>m.name.slice(0,3))} values={months.map(m=>m.count)}/>
    <PosterStrip films={films} />
    {undated > 0 && <p className="lb-data-note">{undated} séance(s) sans mois précis : classement provisoire.</p>}
  </div>
}

function GenreMood({ stats, genreId, title, caption }) {
  const genre = stats.genres.find(item => Number(item.id) === genreId)
  const films = stats.posters.filter(film => (film.metadata.genres ?? []).some(item => Number(item.id) === genreId)).slice(0, 9)
  return <div className="recap-mood">
    <div className="recap-mood-copy">
      <p className="recap-kicker">{caption}</p><h2>{title}</h2>
      <strong className="recap-mood-count">{stats.matched ? genre?.count ?? 0 : '—'}</strong>
      <p className="recap-lede">visionnages {genreId === 10749 ? 'romantiques' : 'de films d’action'}</p>
    </div>
    {films.length ? <PosterStrip films={films} /> : <p>Aucune affiche disponible pour cette sélection.</p>}
  </div>
}

function FiveStars({ stats }) {
  const films = stats.films.filter(film => film.viewing_mode === 'Cinéma' && film.letterboxd_rating === 5)
  return <div className="recap-calendar lb-five-star"><p className="recap-kicker">mon journal Letterboxd</p><h2>mes films 5 étoiles</h2><p className="recap-lede">{films.length} films que j’ai vus en salle et notés 5 étoiles.</p><div className="lb-rated-grid">{films.map(film => <article key={film.id}><a href={film.letterboxd_url} target="_blank" rel="noreferrer"><FilmPoster film={film} /></a><span className="lb-stars" aria-label="5 étoiles sur 5">★★★★★</span><small>{film.title}</small></article>)}</div>{!films.length && <p className="lb-data-note">Aucune note de 5 étoiles renseignée pour cette sélection.</p>}</div>
}

function Finale({ stats, edition, onCollection }) {
  const [exporting, setExporting] = useState(false)
  const [feedback, setFeedback] = useState('')
  async function saveCard() {
    setExporting(true)
    setFeedback('')
    try {
      await downloadRecapCard(stats, edition)
      setFeedback('Mon affiche est prête.')
    } catch {
      setFeedback('Impossible de créer l’image. Réessaie.')
    } finally { setExporting(false) }
  }
  return <div className="recap-finale"><div><p className="recap-kicker">mon année en films {edition}</p><h2>that’s a wrap.</h2><p className="recap-lede">{stats.filmCount} films distincts. {stats.genres.length} genres explorés.</p><div className="recap-finale-actions"><button className="recap-primary" type="button" disabled={exporting} onClick={saveCard}>{exporting ? "Création…" : "Enregistrer mon affiche"}</button><button className="recap-primary recap-secondary" type="button" onClick={onCollection}>Retrouver mes films</button></div><p className="recap-export-status" role="status">{feedback}</p></div><div className="recap-mosaic">{stats.posters.slice(0, 12).map(film => <FilmPoster film={film} key={film.id} />)}</div></div>
}

export function CinemaRecapChapter({ chapter, stats, allStats = stats, edition, onCollection, photoIndex = -1 }) {
  const content = [<Intro stats={stats} edition={edition} photoIndex={photoIndex} />, <Genres stats={stats} />, <Actors stats={stats} />, <Directors stats={stats} />, <Rituals stats={stats} />, <TimeSpent stats={stats} />, <Calendar stats={stats} edition={edition} />, <GenreMood stats={stats} genreId={10749} title="in the mood for love" caption="mes films romantiques" />, <GenreMood stats={stats} genreId={28} title="place à l’action" caption="mes films d’action" />, <FiveStars stats={stats} />, <div className="recap-calendar"><h2>mon année en films</h2><p>{allStats.filmCount} films distincts, tous supports confondus.</p><PosterStrip films={allStats.posters.slice(0,6)}/></div>, <Finale stats={stats} edition={edition} onCollection={onCollection} />]
  return content[chapter] ?? content[0]
}

export function CinemaRecap({ stats, allStats = stats, edition, onCollection, launcherOnly = false }) {
  const [chapter, setChapter] = useState(0)
  const [storyMode, setStoryMode] = useState('journal')
  const [filmId, setFilmId] = useState('')
  const [photoIndex, setPhotoIndex] = useState(() => {
    try { const saved = globalThis.localStorage?.getItem('cinema-recap-photo'); const n = saved === null || saved === undefined ? -1 : Number(saved); return Number.isInteger(n) && n >= -1 && n < PERSONAL_PHOTOS.length ? n : -1 } catch { return -1 }
  })
  const choosePhoto = index => { setPhotoIndex(index); try { globalThis.localStorage?.setItem('cinema-recap-photo', String(index)) } catch { /* selection remains available in this session */ } }
  const touch = useRef(null)
  const dialog = useRef(null)
  const launch = useRef(null)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    if (expanded && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [expanded])
  const close = () => dialog.current?.close()
  const collection = () => { if (expanded) close(); onCollection() }
  const change = step => setChapter(current => Math.max(0, Math.min(CHAPTERS.length - 1, current + step)))
  const player = <div className="recap-player-body">
    <div className="recap-chapters" hidden={expanded && storyMode === 'film'} aria-label="Chapitres du récap">{CHAPTERS.map((name, i) => <button type="button" key={name} onClick={() => setChapter(i)} aria-label={`${i + 1}. ${name}`} aria-current={chapter === i ? 'step' : undefined} className={i <= chapter ? 'recap-step--seen' : ''}><span /></button>)}</div>
    <div className={`recap-stage recap-stage--${chapter}`} onTouchStart={event => { touch.current = [event.touches[0].clientX, event.touches[0].clientY] }} onTouchEnd={event => { if (!touch.current) return; const dx = event.changedTouches[0].clientX - touch.current[0], dy = event.changedTouches[0].clientY - touch.current[1]; if (storyMode !== 'film' && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) change(dx < 0 ? 1 : -1); touch.current = null }} onKeyDown={event => { if (event.target !== event.currentTarget || (expanded && storyMode === 'film')) return; if (event.key === 'ArrowRight') { event.preventDefault(); change(1) } if (event.key === 'ArrowLeft') { event.preventDefault(); change(-1) } }} tabIndex={0} role="group" aria-roledescription="diaporama" aria-label={`${chapter + 1} sur ${CHAPTERS.length} : ${CHAPTERS[chapter]}`}>
      <div className="recap-scene" key={chapter}>{expanded ? <CinemaStoryPreview key={storyMode==='film'?'film':chapter+'-'+photoIndex} stats={stats} allStats={allStats} edition={edition} chapter={chapter} mode={storyMode} filmId={filmId} onFilmChange={setFilmId} photoUrl={photoIndex>=0?PERSONAL_PHOTOS[photoIndex]?.src:null}/> : <CinemaRecapChapter chapter={chapter} stats={stats} allStats={allStats} edition={edition} onCollection={collection} photoIndex={photoIndex} />}</div>
    </div>
    <div className="recap-controls" hidden={expanded && storyMode === 'film'}><span aria-live="polite">{String(chapter + 1).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')}<span className="recap-chapter-name">{CHAPTERS[chapter]}</span></span><div><button type="button" onClick={() => change(-1)} disabled={chapter === 0} aria-label="Chapitre précédent"><Chevron back /></button><button className="recap-next" type="button" onClick={() => chapter === CHAPTERS.length - 1 ? setChapter(0) : change(1)} aria-label={chapter === CHAPTERS.length - 1 ? 'Revoir le récap' : 'Chapitre suivant'}>{chapter === CHAPTERS.length - 1 ? 'Revoir' : 'Suivant'}<Chevron /></button></div></div>
  </div>
  return <section className={'recap-player recap-v2'+(launcherOnly?' ed-story-launcher':'')} aria-label="Mon récap cinéma">
    <header className="recap-player-header">{!launcherOnly && <div><p>mon récap {edition}</p></div>}<button ref={launch} className="recap-launch" type="button" onClick={() => setExpanded(true)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="m10 8 5 4-5 4z" fill="currentColor" stroke="none"/></svg><span>mode story</span><span className="ed-launch-arrow" aria-hidden="true">↗</span></button></header>

    {!expanded && !launcherOnly && player}
    <dialog className="recap-dialog" ref={dialog} onClose={() => { setExpanded(false); launch.current?.focus() }} aria-label="Ciné’Wrap en mode story">
      {expanded && <div className="recap-dialog-inner"><header><span className="cj-room-title">ciné journal <small>{edition}</small></span><button type="button" onClick={close} aria-label="Fermer le mode story">✕</button></header><div className="story-mode-switch" role="group" aria-label="Type de story"><button type="button" aria-pressed={storyMode==='journal'} onClick={()=>setStoryMode('journal')}>Mon journal</button><button type="button" aria-pressed={storyMode==='annual'} onClick={()=>setStoryMode('annual')}>Mon récap</button><button type="button" aria-pressed={storyMode==='film'} onClick={()=>setStoryMode('film')}>Un film</button></div><details hidden={storyMode!=='annual' || ![0,7,8,11].includes(chapter)} className="recap-photo-picker"><summary>Choisir ma photo d’ouverture</summary><div role="group" aria-label="Photos d’ouverture"><button type="button" className="lb-no-photo" aria-pressed={photoIndex === -1} onClick={() => choosePhoto(-1)}>Sans photo</button>{PERSONAL_PHOTOS.map((photo, index) => <button key={photo.src} type="button" aria-pressed={photoIndex === index} aria-label={photo.label} onClick={() => choosePhoto(index)}><PersonalPortrait index={index} /></button>)} </div></details><div hidden={storyMode!=='journal'}><CinemaJournal stats={stats} allStats={allStats} edition={edition}/></div><div hidden={storyMode!=='film'}>{storyMode==='film'&&<CinemaJournal stats={stats} allStats={allStats} edition={edition} singleFilm/>}</div>{storyMode==='annual'&&player}</div>}
    </dialog>
  </section>
}
