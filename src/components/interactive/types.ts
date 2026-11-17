import type { IPage } from '../../data/interactive'

/** Estado compartido entre la versión de páginas (computadora) y la de scroll (celular). */
export type LayoutProps = {
  pages: IPage[]
  name: string
  setName: (n: string) => void
  done: Set<number>
  completeFor: (i: number) => () => void
}
