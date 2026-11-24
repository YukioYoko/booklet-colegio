import { useEffect, useState } from 'react'
import Booklet from './components/Booklet'
import InteractiveBooklet from './components/InteractiveBooklet'
import LoadingScreen from './components/LoadingScreen'
import Magazine from './components/magazine/Magazine'
import { criticalAssets, deferredAssets, pages } from './data/content'
import { interactiveCritical, interactiveDeferred, interactivePages } from './data/interactive'
import { magazineCritical, magazineDeferred, magazinePages } from './data/magazine'
import { semimagaCritical, semimagaDeferred, slowNetwork } from './data/semimaga'
import BookletPage from './components/semimaga/BookletPage'
import SemiLoader from './components/semimaga/SemiLoader'
import SemiMaga from './components/semimaga/SemiMaga'
import type { Asset } from './hooks/useAssetPreloader'
import { preloadInBackground, useAssetPreloader } from './hooks/useAssetPreloader'

// Ruteo mínimo por dirección:
//   /interactive → versión interactiva
//   /magazine    → revista para hojear
//   /semimaga    → landing del colegio + revistas de Preescolar y Primaria
//   /booklet     → solo el header de /semimaga y las revistas con su selector
//   cualquier otra → versión clásica
type Route = 'classic' | 'interactive' | 'magazine' | 'semimaga' | 'booklet'
const path = window.location.pathname.replace(/\/+$/, '')
const route: Route = path.endsWith('/semimaga')
  ? 'semimaga'
  : path.endsWith('/booklet')
    ? 'booklet'
    : path.endsWith('/magazine')
    ? 'magazine'
    : path.endsWith('/interactive')
      ? 'interactive'
      : 'classic'

const ASSETS: Record<Route, { critical: Asset[]; deferred: Asset[] }> = {
  classic: { critical: criticalAssets, deferred: deferredAssets },
  interactive: { critical: interactiveCritical, deferred: interactiveDeferred },
  magazine: { critical: magazineCritical, deferred: magazineDeferred },
  semimaga: { critical: semimagaCritical, deferred: semimagaDeferred },
  // Sin pantalla de carga: la revista muestra su propio skeleton mientras bajan sus fotos.
  booklet: { critical: [], deferred: [] },
}

export default function App() {
  // Espera solo lo crítico; el resto se baja en segundo plano.
  const noLoader = route === 'booklet'
  const preload = useAssetPreloader(ASSETS[route].critical, noLoader ? { minDuration: 0 } : undefined)
  const progress = preload.progress
  const ready = noLoader || preload.ready
  const [showLoader, setShowLoader] = useState(!noLoader)

  useEffect(() => {
    if (!ready) return
    // El resto se baja mientras leen; con señal mala o ahorro de datos no se adelanta nada
    // (las fotos de más abajo se piden solas al acercarse, con loading="lazy").
    if (noLoader) return
    if (!(route === 'semimaga' && slowNetwork())) preloadInBackground(ASSETS[route].deferred)
    const t = setTimeout(() => setShowLoader(false), 600) // deja terminar el fade-out
    return () => clearTimeout(t)
  }, [ready, noLoader])

  return (
    <>
      {ready &&
        (route === 'semimaga' ? (
          <SemiMaga />
        ) : route === 'booklet' ? (
          <BookletPage />
        ) : route === 'magazine' ? (
          <Magazine pages={magazinePages} />
        ) : route === 'interactive' ? (
          <InteractiveBooklet pages={interactivePages} />
        ) : (
          <Booklet pages={pages} />
        ))}
      {showLoader &&
        (route === 'semimaga' ? (
          // Carga ligera de la landing; el libro animado se reserva para las revistas.
          <SemiLoader progress={progress} leaving={ready} />
        ) : (
          <LoadingScreen progress={progress} leaving={ready} />
        ))}
    </>
  )
}
