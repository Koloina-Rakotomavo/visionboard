import { CinemaPage } from './presentation/pages/CinemaPage'
import './presentation/styles/App.css'

function App() {
  return (
    <>
      <nav className="vision-nav" aria-label="Sections du vision board">
        <div className="vision-nav__scroller">
          <a href="#/" className="vision-nav__active" aria-current="page">Cinema</a>
        </div>
      </nav>
      <CinemaPage />
    </>
  )
}

export default App
