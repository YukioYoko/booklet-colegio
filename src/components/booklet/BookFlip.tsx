/** Libro con una hoja que pasa en bucle. Se usa como animación de "cargando revista". */
export default function BookFlip({ className = 'h-24 w-32' }: { className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <div className="absolute inset-y-0 left-0 w-1/2 rounded-l-md bg-paper/90" />
      <div className="absolute inset-y-0 right-0 w-1/2 rounded-r-md bg-paper/90" />
      <div className="book-flip absolute inset-y-0 left-1/2 w-1/2 origin-left rounded-r-md bg-school-gold" />
    </div>
  )
}
