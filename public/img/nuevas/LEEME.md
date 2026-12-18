# Fotos nuevas del colegio

Esta carpeta la llena sola el script `npm run fotos`. **No copies fotos aquí a mano.**

## Cómo agregar una foto

1. Deja la foto original en la carpeta **`nuevas img/`** (en la raíz del proyecto).
   Puede ser `.jpg`, `.png`, `.webp`… y con el nombre que sea, acentos y espacios incluidos.
   Ponle un nombre que se entienda: `kinder vida practica.jpg`, `primaria spelling bee.jpg`.

2. Corre:

   ```bash
   npm run fotos
   ```

   De cada foto salen dos archivos WebP aquí: uno para computadora y otro `-m` más chico
   para celular. El script te imprime el nombre que le tocó a cada una:

   ```
   kinder vida practica.jpg
     -> kinder-vida-practica.webp (1400px, 74 KB) · kinder-vida-practica-m.webp (36 KB)  [antes 1.2 MB]
   ```

3. Abre `src/data/revistas.ts`, busca el recuadro gris que quieres llenar
   (dice `pendiente('Lo que sea')`) y cámbialo por `nueva('<nombre>')`, **sin `.webp` y sin `-m`**:

   ```ts
   // antes
   image: pendiente('Vida práctica', 'ancha'),
   // después
   image: nueva('kinder-vida-practica'),
   ```

4. Hazlo en los dos idiomas: cada foto aparece una vez en la revista en español
   y otra en la de inglés.

## Qué encuadre conviene

| Dónde va | Forma | Qué se ve |
|---|---|---|
| Franja de arriba (horarios, listas, admisiones) | horizontal | se recorta arriba y abajo |
| Galerías de 4 fotos | cuadrada | se recorta el lado largo |
| Página completa (portada, robótica, eventos, comunidad) | vertical | se recortan los costados |

No hace falta que midan exacto ni que las optimices: el script las reescala y las comprime.
Lo único importante es que **lo que se quiere ver quede al centro de la foto**, porque la
revista recorta desde el centro.
