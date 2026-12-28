"""Actualiza HTML y metadatos desde data/sitio.json sin dependencias externas."""
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlsplit, quote

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / 'data/sitio.json').read_text(encoding='utf8'))
company = data['empresa']
seo = data['seo']
base = seo['urlBase'].strip().rstrip('/')
if base:
    parsed = urlsplit(base)
    if parsed.scheme != 'https' or not parsed.hostname or parsed.query or parsed.fragment or parsed.username:
        raise ValueError('Usa una URL pública https sin parámetros en seo.urlBase')
    base += '/'

photos = data['galeria']['imagenes']
services = data['servicios']['lista']
nav = data['navegacion']
phone = company['telefono'].replace(' ', '')


def photo_url(photo):
    return 'assets/galeria/' + quote(photo['archivo'])


def metadata(page, path):
    title = seo[page]['titulo']
    desc = seo[page]['descripcion']
    url = urljoin(base, path or './')
    tags = [f'<title>{escape(title)}</title>', f'<link rel="canonical" href="{escape(url)}">',
            '<link rel="icon" href="assets/marca/icono.svg" type="image/svg+xml">']
    names = {'description': desc, 'author': company['nombre'],
             'robots': 'index, follow, max-image-preview:large',
             'theme-color': '#151918', 'twitter:card': 'summary_large_image',
             'twitter:title': title, 'twitter:description': desc}
    og = {'type': 'website', 'locale': 'es_CR', 'site_name': company['nombre'],
          'title': title, 'description': desc}
    business = {
        '@type': 'GeneralContractor', '@id': urljoin(base, './#dualco'),
        'name': company['nombre'], 'telephone': phone, 'email': company['correo'],
        'address': {'@type': 'PostalAddress', 'addressLocality': company['ubicacion'].split(',')[0],
                    'addressCountry': 'CR'},
        'areaServed': {'@type': 'Country', 'name': 'Costa Rica'},
        'sameAs': [company['facebook']],
        'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': data['servicios']['titulo'],
            'itemListElement': [{'@type': 'Offer', 'itemOffered': {
                '@type': 'Service', 'name': name, 'description': text}}
                for name, text in services]}
    }
    site = {'@type': 'WebSite', '@id': urljoin(base,'./#web'), 'name': company['nombre'],
            'inLanguage': 'es-CR', 'publisher': {'@id': business['@id']}}
    current = {'@type': 'ContactPage' if path else 'WebPage', 'name': title,
               'description': desc, 'inLanguage': 'es-CR', 'isPartOf': {'@id': site['@id']},
               'about': {'@id': business['@id']}}
    if base:
        business.update(url=base, logo=urljoin(base, company['logo']))
        site['url'] = base
        current['url'] = og['url'] = url
    if photos:
        src = photo_url(photos[0])
        tags.append(f'<link rel="preload" as="image" href="{escape(src)}" fetchpriority="high">')
        if base:
            og['image'] = names['twitter:image'] = urljoin(base, src)
            og['image:alt'] = names['twitter:image:alt'] = photos[0]['alt']
    tags += [f'<meta name="{key}" content="{escape(value)}">' for key,value in names.items()]
    tags += [f'<meta property="og:{key}" content="{escape(value)}">' for key,value in og.items()]
    schema = json.dumps({'@context':'https://schema.org','@graph':[business,site,current]},
                        ensure_ascii=False, indent=2).replace('<', r'\u003c')
    tags.append(f'<script type="application/ld+json">\n{schema}\n</script>')
    return '\n'.join(tags)


def field(match):
    value = data
    for key in match[2].split('.'):
        value = value[int(key)] if isinstance(value,list) else value[key]
    return match[1] + escape(value)


def render(page, path):
    file = ROOT / (path or 'index.html')
    html = file.read_text(encoding='utf8')
    html = re.sub(r'<title>.*?(?=\n<link rel="stylesheet")', lambda _:metadata(page,path),html,flags=re.S)
    html = re.sub(r'([^<>]*data-text="([^"]+)">)[^<]*', field, html)
    prefix = './' if path else ''
    links = ''.join(f'<a href="{prefix}#{target}">{escape(nav[i])}</a>'
                    for i,target in enumerate(['inicio','nosotros','servicios','proyectos']))
    brand = 'marca recorte' if company['logoDePerfil'] else 'marca'
    header = (f'<a class="{brand}" href="./"><img src="{escape(company["logo"])}" alt="{escape(company["nombre"])}"></a>'
              f'<nav>{links}</nav><a class="contactar flecha" href="contacto.html">{escape(nav[4])}</a>')
    contacts = ''.join(f'<a href="{escape(href)}">{escape(label)}</a>' for href,label in [
        ('tel:'+phone,company['telefono']), ('mailto:'+company['correo'],company['correo']),
        (company['facebook'],'Facebook ↗')])
    for tag,content in [('header',header),('footer',contacts)]:
        html = re.sub(f'<{tag}>.*?</{tag}>', lambda _:f'<{tag}>{content}</{tag}>',html,flags=re.S)
    blocks = {'datos': contacts} if path else {
        'lista': '\n'.join(f'<details><summary><small>{i:02}</small><span>{escape(name)}</span></summary><p>{escape(text)}</p></details>'
                           for i,(name,text) in enumerate(services,1)),
        'fondo': f'<img class="visible" src="{photo_url(photos[0])}" alt="">' if photos else '',
        'fotos': '\n'.join(f'<a href="{photo_url(pic)}"><img loading="lazy" src="{photo_url(pic)}" alt="{escape(pic["alt"])}"><span>{escape(pic["titulo"])}</span></a>' for pic in photos)}
    for cls,content in blocks.items():
        html = re.sub(f'<div class="{cls}">.*?</div>', lambda _:f'<div class="{cls}">{content}</div>',html,flags=re.S)
    file.write_text(html,encoding='utf8')


render('inicio','')
render('contacto','contacto.html')
robots = 'User-agent: *\nAllow: /\n'
map_file = ROOT/'sitemap.xml'
if base:
    robots += f'Sitemap: {base}sitemap.xml\n'
    entries = ''.join(f'  <url><loc>{escape(base+path)}</loc></url>\n' for path in ('','contacto.html'))
    map_file.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries+'</urlset>\n')
else:
    map_file.unlink(missing_ok=True)
    print('Falta seo.urlBase para generar sitemap.xml y las direcciones absolutas de las redes sociales.')
(ROOT/'robots.txt').write_text(robots,encoding='utf8')
