import { useMemo, useState } from 'react'
import snapshot from '../../data/cinema-sheet.json'
import { FilmPoster } from '../components/CinemaRecap'
import { CinemaEditorial } from '../components/CinemaEditorial'
import { CinemaLibrary } from '../components/CinemaLibrary'
import { CinemaExplore } from '../components/CinemaExplore'
import { filterYear, normalizeFilms, recapSummary, movieKey } from '../components/cinemaRecap'
import { watchedYear } from '../components/cinemaStats'
import { useCinemaCatalog } from '../hooks/useCinemaCatalog'
import { useCinemaCast } from '../hooks/useCinemaCast'
import { analyzeCinema, analyzeYears } from '../components/cinemaAnalytics'
import { CinemaInsightSummary, CinemaActorHistory, CinemaYearComparison } from '../components/CinemaInsights'
import '../styles/CinemaWrapped.css'
import '../styles/CinemaLetterboxd.css'
import '../styles/CinemaEditorial.css'

const records = normalizeFilms(snapshot.records)
const years = [...new Set(records.map(record => watchedYear(record.watched_date)).filter(Boolean))].sort().reverse()
const VIEWS = [{ id: 'recap', label: 'Mon récap' }, { id: 'stats', label: 'Statistiques' }, { id: 'films', label: 'Mes films' }, { id: 'explore', label: 'Explorer' }]


function CinemaPosterWall({ stats, edition }) {
  const [expanded, setExpanded] = useState(false)
  const films = useMemo(() => {
    const unique = new Map()
    for (const film of stats.films) {
      const key = movieKey(film)
      const previous = unique.get(key)
      if (!previous || (!previous.metadata?.poster_url && film.metadata?.poster_url)) unique.set(key, film)
    }
    return [...unique.values()]
  }, [stats.films])
  const visible = expanded ? films : films.slice(0, 18)
  return <section className="cinema-poster-wall" aria-labelledby="poster-wall-title">
    <header className="cinema-view-heading"><div><p className="poster-wall-kicker">mes films · {edition}</p><h2 id="poster-wall-title">mon année en films</h2><p>{films.length} films distincts · {stats.sessions} visionnages. Une année en images.</p></div></header>
    {films.length ? <>
      <div className="poster-wall-grid" id="poster-wall-grid">
        {visible.map(film => <article className="poster-wall-film" key={movieKey(film)}>
          {film.metadata?.tmdb_id ? <a href={`https://www.themoviedb.org/movie/${film.metadata.tmdb_id}`} target="_blank" rel="noreferrer" aria-label={`Voir la fiche de ${film.title} sur TMDb`}><FilmPoster film={film} /></a> : <FilmPoster film={film} />}
          <span className="poster-wall-caption">{film.title}</span>
        </article>)}
      </div>
      {films.length > 18 && <button className="poster-wall-toggle" type="button" aria-expanded={expanded} aria-controls="poster-wall-grid" onClick={() => setExpanded(current => !current)}>{expanded ? 'Réduire le mur d’affiches' : `Voir les ${films.length} films`}</button>}
      <p className="poster-wall-note">Affiches : TMDb. Les films sans affiche disponible restent visibles avec leur titre.</p>
    </> : <p>Aucun film enregistré pour cette édition.</p>}
  </section>
}

export function CinemaPage() {
  const [year, setYear] = useState(years.includes('2026') ? '2026' : years[0] ?? 'all')
  const [view, setView] = useState('recap')
  const [castMode, setCastMode] = useState('all')
  const castLimit = castMode === 'all' ? Infinity : 10
  const selected = useMemo(() => filterYear(records, year), [year])
  const { catalog, failed } = useCinemaCatalog(records)
  const { credits, loading: castLoading } = useCinemaCast(catalog)
  const analysis = useMemo(() => analyzeCinema(selected, catalog, credits, castLimit), [selected, catalog, credits, castLimit])
  const history = useMemo(() => analyzeCinema(records, catalog, credits, castLimit), [catalog, credits, castLimit])
  const annual = useMemo(() => analyzeYears(records, catalog, credits, castLimit), [catalog, credits, castLimit])
  const stats = useMemo(() => ({ ...recapSummary(selected, catalog), analytics: analysis, castLoading }), [selected, catalog, analysis, castLoading])
  const cinemaSelected = useMemo(() => selected.filter(record => record.viewing_mode === 'Cinéma'), [selected])
  const cinemaAnalysis = useMemo(() => analyzeCinema(cinemaSelected, catalog, credits, castLimit), [cinemaSelected, catalog, credits, castLimit])
  const cinemaStats = useMemo(() => ({ ...recapSummary(cinemaSelected, catalog), analytics: cinemaAnalysis, castLoading }), [cinemaSelected, catalog, cinemaAnalysis, castLoading])
  const collection = () => { setView('films'); window.scrollTo({ top: 0, behavior: 'auto' }) }
  const edition = year === 'all' ? 'Toutes les années' : year === 'unknown' ? 'Sans année précisée' : year
  return <main className={view === 'recap' ? 'cinema-app cinema-editorial-page' : 'cinema-app'} id="cinema-statistics">
    <header className="cinema-masthead"><div>{view !== 'recap' ? <><p>@babakoul · mon journal cinéma</p><h1>mon année en films</h1></> : <span className="ed-wordmark"><i/> <i/> <i/> mon journal cinéma</span>}</div><label className="cinema-edition"><span>Édition</span><select value={year} onChange={event => setYear(event.target.value)}><option value="all">Toutes les années</option>{years.map(value => <option key={value}>{value}</option>)}<option value="unknown">Sans année précisée</option></select></label></header>
    <div className="cinema-switcher" role="group" aria-label="Vues cinéma">{VIEWS.map(item => <button key={item.id} type="button" aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>)}</div>
    {view === 'recap' ? <CinemaEditorial key={year} stats={cinemaStats} edition={edition} onCollection={collection}/> : view === 'stats' ? <><div className="cinema-details-divider"><span>tous supports</span><h2>mon année en chiffres</h2><p>Mes statistiques, mes affiches et mes années de cinéma.</p></div><CinemaInsightSummary selected={analysis} history={history} edition={edition} year={year} /><CinemaPosterWall key={year} stats={stats} edition={edition} /><CinemaActorHistory annual={annual} history={history} loading={castLoading} mode={castMode} onModeChange={setCastMode} /><CinemaYearComparison annual={annual} history={history} /></> : view === 'films' ? <CinemaLibrary key={year} stats={stats} /> : <CinemaExplore />}
    <footer className="cinema-credits"><div><span>Mon journal, mes histoires.</span><p>{stats.matched} / {stats.sessions} visionnages reliés à TMDb pour cette édition.{year === '2026' ? ' Récap 2026 en cours.' : ''}{failed ? ' Certaines fiches sont momentanément indisponibles.' : ''}</p></div><details><summary>Sources et crédits</summary><a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="cinema-tmdb-credit"><img width="82" height="11" alt="TMDB" src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" /></a><p>Visionnages : mon tableau Google Sheets, complété par mon journal Letterboxd. Durées manquantes estimées d’après TMDb ou Letterboxd lorsque disponibles. Les dates contradictoires restent à vérifier. Affiches, genres, acteurs et réalisateurs : <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">TMDb</a>. Les films non reconnus restent dans ma collection. Les films distincts sont comptés par titre et année de sortie. Les genres sont comptés par visionnage ; un film peut avoir plusieurs genres.</p><p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p></details></footer>
  </main>
}
