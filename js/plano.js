// Coordenadas de la fachada en la portada original, de izquierda a derecha.
export function construir(svg){
  const trazos = []
  function trazar(d,inicio,duracion,grosor=0.75){
    const p = document.createElementNS(svg.namespaceURI,'path')
    p.setAttribute('d',d)
    p.setAttribute('stroke-width',grosor)
    p.setAttribute('pathLength',1)
    p.style.strokeDasharray = 1
    svg.append(p)
    trazos.push({p,inicio,duracion})
  }
  trazar('M40 320 L720 307 M113 322 L675 405 M113 322 V357 L315 405 M290 315 L720 335',0,.23)
  trazar('M240 344 L760 366 M285 380 V247 M736 342 L220 312 M671 385 V-20 M156 198 L690 -40',0,.48,.32)
  const columnas = [285,309,335,362,405,443,490,543,604,671,715]
  for(const [i,x] of columnas.entries()){
    const y = 249-(x-285)*.13
    const base = 310+(x-285)*.025
    trazar('M'+x+' '+base+'V'+y+'h4V'+base,.08+i*.016,.19)
    trazar('M'+x+' '+(y-9)+'V'+(171-(x-285)*.255),.44+i*.017,.17)
  }
  trazar('M264 243 L720 181 V192 L264 254 Z M264 254 L285 257 L720 199',.28,.27,1.1)
  trazar('M285 220 L546 177 V204 M285 222 L546 180',.45,.23,.55)
  for(let i=0;i<23;i++){
    const x = 443+i*4
    trazar('M'+x+' '+(229-(x-443)*.13)+'v85',.35+i*.011,.16,.45)
  }
  trazar('M194 190 L720 56 M194 190 V177 L565 0 M194 190 L642 -5 L720 52',.63,.31,1.2)
  trazar('M200 193 L200 347 M183 190 H256 M183 322 H305 M260 247 H145 M173 173 V343 M167 196 l12 -12 M167 253 l12 -12 M167 328 l12 -12',.75,.25,.45)
  // Líneas de fuga, listones de cubierta, ejes y cotas de referencia.
  for(let i=0;i<13;i++){
    const x=227+i*35
    trazar(`M${x} ${190-(x-194)*.45}l${(x-194)*.21} ${(x-194)*.14}`,.62+i*.012,.21,.33)
    trazar(`M${x} 310l${(x-238)*.75} 95`,.02+i*.015,.22,.35)
  }
  for(const x of [362,443,543,671]){
    trazar(`M${x} 38V385`,.24,.6,.3)
  }
  for(const d of ['M100 307L720 327','M130 267L720 185','M145 224L720 58','M120 178L720 79']){
    trazar(d,.36,.52,.4)
  }
  const cotas=[]
  function cota(x,y,valor,rotacion=0){
    const texto=document.createElementNS(svg.namespaceURI,'text')
    texto.textContent=valor
    texto.setAttribute('transform',`translate(${x} ${y}) rotate(${rotacion})`)
    svg.append(texto)
    cotas.push(texto)
  }
  trazar('M350 343H684M357 348l10-10M438 348l10-10M538 348l10-10M666 348l10-10M350 367H684M357 372l10-10M666 372l10-10',.52,.32,.75)
  cota(402,339,'3.20')
  cota(493,339,'4.00')
  cota(607,339,'5.00')
  cota(516,363,'12.20 m')
  trazar('M555 105H613M555 199H613M555 315H613M589 91V327M584 110l10-10M584 204l10-10M584 320l10-10',.55,.29,.75)
  cota(582,152,'3.00 m',-90)
  cota(582,257,'3.60 m',-90)
  cota(456,95,'+ 6.60')
  trazar('M415 99h78l-9 8-9-8M484 107v12',.67,.23)
  const hero=svg.parentElement
  const movil=matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)')
  const limitar=n=>Math.max(0,Math.min(1,n))
  function fase(n){
    const t=limitar(n)
    return t*t*(3-2*t)
  }
  const intro=hero.querySelector('.intro')
  const carrusel=hero.querySelector('.carrusel')
  let anterior
  return avance=>{
    const t=limitar(avance)
    const hoja=fase((t-.57)/.27)
    const avanceTrazo=limitar(t/.61)
    const despejar=fase((t-.13)/.21)
    intro.inert=movil.matches && despejar>.6
    carrusel.inert=despejar>.6
    if(t===anterior) return
    anterior=t
    hero.style.setProperty('--despejar',despejar)
    hero.style.setProperty('--hoja',hoja)
    hero.style.setProperty('--vista',fase((t-.63)/.29))
    svg.style.opacity=fase(t/.15)*(1-hoja)
    if(t>.85) return
    cotas.forEach((texto,i)=>texto.style.opacity=fase((t-.34-i*.022)/.09))
    for(const {p,inicio,duracion} of trazos){
      p.style.strokeDashoffset=1-limitar((avanceTrazo-inicio)/duracion)
    }
  }
}
