const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const estado = $('[data-estado]'), aviso = $('[data-aviso]'), empieza = $('[data-empieza]'), barra = $('[data-barra]')

// La barra de abajo sale cuando el botón principal deja de verse.
new IntersectionObserver(([e]) => { const ver = !e.isIntersecting && e.boundingClientRect.top < 0; barra.classList.toggle('sale', ver); barra.inert = !ver }).observe($('#bajar'))

// Al descargar se pasa a los pasos. La descarga la lleva el navegador: aquí no se puede saber cuánto falta, y no se finge.
for (const a of $$('[data-bajar]')) a.addEventListener('click', () => {
  empieza.textContent = 'Tu navegador está descargando el instalador. Cuando termine, sigue estos tres pasos.'
  estado.textContent = 'Cuando termine, abre el archivo'
  setTimeout(() => $('#instalar').scrollIntoView(), 350)
})

// Desde un móvil no sirve de nada bajar un programa de Windows: se ofrece mandarse el enlace.
const agente = navigator.userAgent, movil = /Android|iPhone|iPad|iPod/.test(agente) || (/Mac/.test(agente) && navigator.maxTouchPoints > 1)
if (movil) {
  for (const a of $$('[data-bajar]')) a.hidden = true
  for (const b of $$('[data-enviar]')) {
    b.hidden = false
    b.addEventListener('click', async () => {
      const url = location.href.split('#')[0]
      if (navigator.share) return navigator.share({ title: 'Descargar Hercio', url }).catch(() => {})
      const texto = b.querySelector('span'), antes = texto.textContent
      texto.textContent = await copiar(url) ? 'Enlace copiado' : 'Copia la dirección de arriba'; setTimeout(() => { texto.textContent = antes }, 2500)
    })
  }
  aviso.textContent = 'Hercio se instala en un ordenador con Windows 10 u 11. Mándate el enlace y ábrelo allí.'
  empieza.textContent = 'Abre esta página en tu ordenador y descarga el instalador. Después son tres pasos.'
  estado.textContent = 'Para ordenadores con Windows'
} else if (!/Windows/.test(agente)) aviso.textContent += ' Todavía no hay versión para Mac ni Linux.'

// Fotos de la app: se eligen con el ratón o con las flechas.
const fichas = $$('[role=tab]'), foto = $('#vista img')
let turno = 0
async function elegir(t) {
  if (t.getAttribute('aria-selected') === 'true') return
  for (const x of fichas) { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1 }
  $('#vista').setAttribute('aria-labelledby', t.id)
  const id = ++turno, nueva = new Image(); nueva.src = `fotos/${t.dataset.foto}.webp`; foto.classList.add('cambia')
  await Promise.all([nueva.decode().catch(() => {}), new Promise(r => setTimeout(r, 180))])
  if (id === turno) { foto.src = nueva.src; foto.alt = t.dataset.alt; foto.classList.remove('cambia') }
}
fichas.forEach((t, i) => {
  t.addEventListener('click', () => elegir(t))
  t.addEventListener('keydown', e => { const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: fichas.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const s = fichas[(n + fichas.length) % fichas.length]; s.focus(); elegir(s) })
})
$('#dentro').addEventListener('pointerenter', () => { for (const t of fichas) new Image().src = `fotos/${t.dataset.foto}.webp` }, { once: true })

async function copiar(texto) { try { await navigator.clipboard.writeText(texto); return true } catch { return false } }
for (const b of $$('[data-copiar]')) b.addEventListener('click', async () => {
  const c = document.getElementById(b.dataset.copiar), bien = await copiar(c.textContent)
  if (!bien) { const r = document.createRange(); r.selectNodeContents(c); getSelection().removeAllRanges(); getSelection().addRange(r) }
  b.textContent = bien ? 'Copiado' : 'Seleccionado'; setTimeout(() => { b.textContent = 'Copiar' }, 2000)
})
