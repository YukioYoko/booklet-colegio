import BookletPage from './components/booklet/BookletPage'
import LapazPage from './components/lapaz/LapazPage'

// Rutas:
//   /lapaz        → prueba: header del sitio del colegio + /booklet dentro de un iframe
//   /booklet o /  → las revistas de Preescolar y Primaria (lo que se incrusta en el iframe)
const isLapaz = window.location.pathname.replace(/\/+$/, '').endsWith('/lapaz')

export default function App() {
  return isLapaz ? <LapazPage /> : <BookletPage />
}
