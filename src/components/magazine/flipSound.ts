/** Sonido sintetizado de una hoja de papel al pasar (no requiere archivos de audio). */
let ctx: AudioContext | null = null

export function playFlip(volume = 0.22) {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const dur = 0.38
    const len = Math.floor(ctx.sampleRate * dur)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      const t = i / len
      // Envolvente: ataque suave, cuerpo "swish" y un pequeño golpe al caer la hoja.
      const swish = Math.sin(Math.PI * Math.min(1, t * 1.25)) ** 2 * (1 - t)
      const land = t > 0.72 ? Math.exp(-(t - 0.72) * 40) * 0.6 : 0
      d[i] = (Math.random() * 2 - 1) * (swish + land)
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 0.8
    filter.frequency.setValueAtTime(2600, ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + dur)
    const gain = ctx.createGain()
    gain.gain.value = volume
    src.connect(filter).connect(gain).connect(ctx.destination)
    src.start()
  } catch {
    /* sin audio disponible: no pasa nada */
  }
}
