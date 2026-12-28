import { construir } from './plano.js'

const $ = s => document.querySelector(s)
const todos = s => document.querySelectorAll(s)
const inicio = !!$('#inicio')
const crear = (tipo, texto, padre) => {
  const nodo = document.createElement(tipo)
  nodo.textContent = texto
  padre.append(nodo)
  return nodo
}

async function iniciar() {
  const respuesta = await fetch('data/sitio.json')
  const datos = await respuesta.json()
  const {empresa, navegacion, servicios, galeria, contacto} = datos
  todos('[data-text]').forEach(n => {
    n.textContent = n.dataset.text.split('.').reduce((obj,k) => obj[k], datos)
  })
  for(const bloque of todos('header,footer,.datos,.lista,.fotos,.fondo')) bloque.replaceChildren()
  const header = $('header')
  const logo = crear('a','', header)
  logo.href = './'
  logo.className = empresa.logoDePerfil ? 'marca recorte' : 'marca'
  const img = crear('img','',logo)
  img.src = empresa.logo
  img.alt = empresa.nombre
  const nav = crear('nav','',header)
  const destinos = ['inicio','nosotros','servicios','proyectos']
  destinos.forEach((id,i) => {
    crear('a',navegacion[i],nav).href = (inicio ? '' : './') + '#' + id
  })
  const contactoLink = crear('a',navegacion[4],header)
  contactoLink.className = 'contactar flecha'
  contactoLink.href = 'contacto.html'
  const menu = crear('button','☰',header)
  menu.className = 'menu'
  menu.setAttribute('aria-label','Menú')
  function abrir(valor){
    header.classList.toggle('abierto',valor)
    menu.setAttribute('aria-expanded',valor)
    menu.textContent = valor ? '×' : '☰'
  }
  abrir(false)
  menu.onclick = () => abrir(!header.classList.contains('abierto'))
  nav.onclick = () => abrir(false)
  document.addEventListener('keydown',e => { if(e.key === 'Escape') abrir(false) })
  const footer = $('footer')
  crear('span','© ' + new Date().getFullYear() + ' ' + empresa.nombre,footer)
  for(const bloque of todos('.datos, footer')){
    crear('a',empresa.telefono,bloque).href = 'tel:' + empresa.telefono.replaceAll(' ','')
    crear('a',empresa.correo,bloque).href = 'mailto:' + empresa.correo
    crear('a','Facebook ↗',bloque).href = empresa.facebook
  }
  if(!inicio){
    document.body.classList.add('pagina-contacto')
    if(galeria.imagenes.length) document.body.style.setProperty('--portada','url("'+new URL("assets/galeria/"+galeria.imagenes[0].archivo,document.baseURI).href+'")')
    servicios.lista.forEach(([titulo])=>crear('option',titulo,$('select')))
    prepararFormulario(contacto,empresa.whatsapp)
    $('form button').disabled=false
    return
  }
  servicios.lista.forEach(([titulo,descripcion],i)=>{
    const item = crear('details','',$('.lista'))
    const resumen = crear('summary','',item)
    crear('small',numero(i+1),resumen)
    crear('span',titulo,resumen)
    crear('p',descripcion,item)
  })
  mostrarGaleria(galeria.imagenes)
  const dibujar = construir($('#plano'))
  function actualizar(){
    header.classList.toggle('oscuro',scrollY > 40)
    const actual = destinos.filter(id => $('#'+id).getBoundingClientRect().top <= 120).pop()
    for(const link of nav.children) link.classList.toggle('activo',link.hash === '#'+actual)
    const avance = $('#plano').getClientRects().length === 0 ? 0 : Math.min(1,scrollY / Math.max(1,$('#inicio').offsetHeight-$('.hero').offsetHeight))
    dibujar(avance)
  }
  window.addEventListener('scroll',actualizar,{passive:true})
  window.addEventListener('resize',actualizar)
  if(destinos.includes(location.hash.slice(1))) $(location.hash).scrollIntoView({behavior:'instant'})
  actualizar()
}

const numero = n => String(n).padStart(2,'0')
function carrusel(contenedor,total,cambiar){
  let indice = 0
  const estado = crear('span','',contenedor)
  estado.setAttribute('aria-live','polite')
  const linea = crear('i','',contenedor)
  crear('span',numero(total),contenedor)
  function mostrar(n){
    indice = (n + total) % total
    estado.textContent = numero(indice+1)
    linea.style.setProperty('--progreso',(indice+1)/total)
    cambiar(indice)
  }
  for(const paso of [-1,1]){
    const boton = crear('button','',contenedor)
    boton.setAttribute('aria-label',paso===1?'Imagen siguiente':'Imagen anterior')
    boton.onclick = () => mostrar(indice+paso)
  }
  contenedor.hidden = total < 2
  mostrar(0)
  return mostrar
}

function mostrarGaleria(fotos){
  const visor = $('dialog')
  const imagen = $('dialog img')
  const ruta = foto => 'assets/galeria/'+foto.archivo
  if(!fotos.length) return
  const capas = fotos.map((foto,i)=>{
    const capa = crear('img','',$('.fondo'))
    capa.fetchPriority = i ? 'low' : 'high'
    capa.src = ruta(foto)
    capa.alt = ''
    return capa
  })
  carrusel($('.controles .carrusel'),fotos.length,i=>{
    capas.forEach((c,j)=>c.classList.toggle('visible',j===i))
    $('#plano').classList.toggle('alterno',i!==0)
  })
  const mostrar = carrusel($('dialog .carrusel'),fotos.length,i=>{
    imagen.src = ruta(fotos[i])
    imagen.alt = fotos[i].alt
    $('.pie span').textContent = fotos[i].titulo
  })
  fotos.forEach((foto,i)=>{
    const boton = crear('button','',$('.fotos'))
    const img = crear('img','',boton)
    img.src = ruta(foto)
    img.alt = foto.alt
    crear('span',foto.titulo,boton).className = 'flecha'
    boton.onclick = () => { mostrar(i); visor.showModal() }
  })
  $('.cerrar').onclick = () => visor.close()
  visor.onkeydown = e => {
    if(e.key==='ArrowLeft') $('dialog .carrusel button').click()
    if(e.key==='ArrowRight') $('dialog .carrusel button:last-child').click()
  }
}
function prepararFormulario(textos,telefono){
  const form = $('form')
  form.oninput = e => e.target.setCustomValidity('')
  form.onsubmit = e => {
    e.preventDefault()
    const campos = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.medio) && !/^\+?\d{7,15}$/.test(campos.medio.replace(/[\s()-]/g,''))){
      form.elements.medio.setCustomValidity(form.elements.medio.title)
    }
    if(!campos.mensaje) form.elements.mensaje.setCustomValidity('Escribe un mensaje.')
    if(!form.reportValidity()) return
    const mensaje = [textos.saludo,'',...Object.entries(campos).map(([k,v])=>textos[k]+': '+v)].join('\n')
    window.open('https://wa.me/'+telefono+'?text='+encodeURIComponent(mensaje),'_blank','noopener,noreferrer')
  }
}
iniciar().catch(error=>{
  console.error(error)
  crear('p','No se pudo cargar el sitio. Abre el proyecto desde un servidor web local.',document.body).className='error'
})
