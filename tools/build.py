# Arma las páginas del sitio a partir de las piezas de tools/parts.json y del texto de acá.
# Uso: python3 tools/build.py  (desde la raíz del repo)
import json, re
P = json.load(open('tools/parts.json'))

def head(title, desc, home=False):
    imp = '<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.170.0/build/three.module.js","three/addons/":"https://unpkg.com/three@0.170.0/examples/jsm/"}}</script>\n' if home else ''
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#141414">
<meta property="og:title" content="{title}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Herbario Bernardo Rosengurtt">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://j3oni.github.io/tfc-herbario/img/r/EXT_01_m.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="fonts/hn-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/hn-300.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css?v=23">
{imp}</head>
'''

def header():
    return '''<div class="readbar" id="readbar"></div>
<div id="grid" class="g" aria-hidden="true"></div>

<header class="top g" id="top">
  <a class="brand" href="./"><span class="tfc">TFC</span><span>Herbario Bernardo Rosengurtt</span></a>
  <nav class="nav">
    <a href="herbario.html" data-p="herbario">Herbario</a>
    <a href="proyecto.html" data-p="proyecto">Proyecto</a>
    <a href="imagenes.html" data-p="imagenes">Imágenes</a>
    <a href="laminas.html" data-p="laminas">Láminas</a>
    <a href="referencias.html" data-p="referencias">Referencias</a>
    <a class="cta" href="carpeta.html">CARPETA<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
  </nav>
  <button class="burger" id="burger" aria-label="Menú" aria-expanded="false" aria-controls="mnav"><i></i><i></i><i></i></button>
</header>
<nav class="mnav" id="mnav" aria-label="Páginas">
  <a href="./" data-p="home"><b>00</b>Inicio</a>
  <a href="herbario.html" data-p="herbario"><b>01</b>Herbario</a>
  <a href="proyecto.html" data-p="proyecto"><b>02</b>Proyecto</a>
  <a href="imagenes.html" data-p="imagenes"><b>03</b>Imágenes</a>
  <a href="laminas.html" data-p="laminas"><b>04</b>Láminas</a>
  <a href="referencias.html" data-p="referencias"><b>05</b>Referencias</a>
  <a class="mcta" href="carpeta.html">CARPETA<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
</nav>
'''

def tail(extra=''):
    return P['foot'].replace('href="#inicio"', 'href="#top"').replace('<span>Herbario Bernardo Rosengurtt</span>', '<span>Herbario Bernardo Rosengurtt · HBR—26</span>') + '\n' + P['lb'] + '\n' + extra + '<script src="site.js?v=17"></script>\n</body>\n</html>\n'

HIMG = {'Herbario':'H_INT03','Proyecto':'H_AZ','Imágenes':'H_PB'}
def phead(crumb, title, sub):
    txt = f'''  <div class="ph-in g">
    <div class="crumb"><a href="./">Inicio</a> / {crumb}</div>
    <h1>{title}</h1>
    <p>{sub}</p>
  </div>'''
    if crumb == 'Láminas':   # algo vectorial: el corte longitudinal
        return f'''<section class="phead ph-hero light cut">
  <img class="dw" src="img/r/H_CORTE.jpg" srcset="img/r/H_CORTE_m.jpg 1500w, img/r/H_CORTE.jpg 3000w" sizes="100vw" alt="Corte longitudinal 1:300">
{txt}
</section>
'''
    if crumb == 'Referencias':   # grilla y una unión flotando
        return f'''<section class="phead ph-hero light gridbg">
  <div class="flo"><img src="img/det/n02_solo.webp" alt="Nudo pilar–vigas, despiece"></div>
{txt}
</section>
'''
    im = HIMG[crumb]
    return f'''<section class="phead ph-hero">
  <img class="bg" src="img/r/{im}.jpg" srcset="img/r/{im}_m.jpg 1200w, img/r/{im}.jpg 2200w, img/r/{im}_xl.jpg 3600w" sizes="100vw" alt="">
{txt}
</section>
'''

ARROW = '<svg viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg>'
def nextp(href, label, k='Siguiente'):
    return f'''<div class="next2 g">
  <a class="next" href="{href}"><span class="k">{k}</span><span class="t">{label}{ARROW}</span></a>
  <a class="next carp" href="./#carpeta"><span class="k">Lo importante</span><span class="t">Carpeta{ARROW}</span></a>
</div>
'''

def strip_folio(html):  # en las páginas interiores no hace falta el encabezado de sección repetido
    return re.sub(r'\s*<div class="shead g full"[^>]*>.*?</div>', '', html, count=1, flags=re.S)

# ---------------- HOME ----------------
HERBARIO = '''
<section class="manif" id="herbario">
  <div class="mpin g">
    <p>Un herbario es el archivo de la flora de un país: cada ejemplar prensado guarda dónde, cuándo y cómo crecía una planta. Este edificio existe para que ese archivo no se pierda.</p>
    <span class="src">El herbario · Facultad de Agronomía · MVFA</span>
  </div>
</section>

<section class="peek">
  <div class="wrap g">
    <span class="folio rv">.01</span>
    <p class="lead rv d1">Hoy la colección vive en armarios en los pasillos de la Facultad: <b>70 m² sin control de humedad ni de plagas</b>, y 20.000 ejemplares que ya no entran. El proyecto le da, por primera vez, un edificio propio.</p>
    <div class="peek-figs">
      <div class="fig rv"><div class="v">70<small>m²</small><i>→</i>195<small>m²</small></div><div class="k">De superficie para la colección</div></div>
      <div class="fig rv d1"><div class="v">80.000<i>→</i>936.000</div><div class="k">Ejemplares de capacidad</div></div>
    </div>
    <div class="peek-cta rv d2">
      <a class="big-cta dark" href="herbario.html">POR QUÉ UN HERBARIO<svg viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg></a>
      <a class="big-cta line" href="#carpeta">VER LA CARPETA<svg viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg></a>
    </div>
  </div>
</section>
'''

HERB_PAGE = '''
<section class="hdata">
  <div class="wrap g">
    <span class="folio rv">MVFA · Facultad de Agronomía, Udelar</span>
    <p class="hd-lead rv d1">Hoy la colección tiene <b>80.000 ejemplares</b> en <b>70 m²</b>. Guarda una parte de la flora de un país donde viven cerca de <b>3.000 especies</b> de plantas vasculares, casi todas en el campo natural.</p>
    <div class="hd-figs">
      <div class="f rv"><b>80.000</b><span>Ejemplares en la colección hoy</span></div>
      <div class="f rv d1"><b>20.000</b><span>Ejemplares esperando fuera de la colección</span></div>
      <div class="f rv d2"><b>≈250.000</b><span>Ejemplares en todos los herbarios nacionales</span></div>
      <div class="f rv d3"><b>≈3.000</b><span>Especies de plantas vasculares en Uruguay</span></div>
    </div>
    <p class="hd-cap rv">La sala que pide la colección, en una etiqueta como la de cada ejemplar: cerrada, a temperatura y humedad fijas, y con un filtro de frío para que no entre ningún insecto.</p>
    <div class="hd-label rv d1">
      <div class="hl-h"><span>Herbario Bernardo Rosengurtt</span><span>MVFA</span></div>
      <div class="hl-r"><span>Sala de colección</span><b>195 m², cerrada, sin ventanas</b></div>
      <div class="hl-r"><span>Temperatura</span><b>20 °C constantes</b></div>
      <div class="hl-r"><span>Humedad</span><b>por debajo del 60 %</b></div>
      <div class="hl-r"><span>Descontaminación</span><b>−18 °C · 3 días frío, 1 ambiente, 1 frío</b></div>
      <div class="hl-r"><span>Acceso</span><b>doble puerta con burletes</b></div>
      <div class="hl-r"><span>Capacidad</span><b>936.000 ejemplares</b></div>
    </div>
  </div>
</section>

<section class="why">
  <div class="wrap g story">
    <article class="blk rv">
      <span class="n">01</span>
      <h3>El archivo de la biodiversidad</h3>
      <div class="tx">
        <p>Los herbarios son colecciones que permiten saber qué especies vegetales existen en un país. A partir de ellas se describen las especies para poder reconocerlas, se mapea su distribución y se estudian sus parentescos.</p>
        <p>Además son una herramienta para muchas otras disciplinas: anatomía, genética, ecología, mejoramiento vegetal, química, paleobotánica, arqueología, conservación y etnobotánica.</p>
      </div>
    </article>
    <article class="blk rv">
      <span class="n">02</span>
      <h3>Lo que sale de un herbario</h3>
      <div class="tx">
        <p>De los ejemplares salen las floras y revisiones taxonómicas, los análisis filogenéticos, las guías de campo y la información que usan los mejoradores para trabajar con especies nativas.</p>
        <p>También sirven todos los días fuera de la academia: identificar plantas tóxicas para las personas o el ganado, controlar malezas, apoyar estudios de impacto ambiental o certificaciones forestales. La Lista de Especies Prioritarias para la Conservación, base del sistema de áreas protegidas, se armó sobre estas colecciones.</p>
      </div>
    </article>
    <article class="blk rv">
      <span class="n">03</span>
      <h3>Una flora en el límite</h3>
      <div class="tx">
        <p>La mayor parte del Uruguay es campo natural, y ahí vive casi toda su diversidad vegetal: cerca de 3.000 especies de plantas vasculares. Además de sostener la ganadería, ese campo guarda germoplasma, uno de los recursos más valiosos del país a largo plazo.</p>
        <p>El país está en la transición entre las regiones cálidas y húmedas del norte y las frías y secas del sur, así que muchas especies llegan acá al límite de su distribución. Esas poblaciones son las que guardan la información genética más valiosa.</p>
      </div>
    </article>
    <article class="blk rv">
      <span class="n">04</span>
      <h3>Un patrimonio sin lugar</h3>
      <div class="tx">
        <p>Los herbarios nacionales reúnen cerca de 250.000 ejemplares, y ninguno está en condiciones óptimas de conservación. Todos se están quedando sin lugar para guardar especímenes nuevos.</p>
        <p>El Herbario Bernardo Rosengurtt ocupa hoy unos 70 m². Hay control de temperatura, pero no de humedad, y no hay ningún control de plagas. El secado, la descontaminación y el montaje se hacen como se puede, en oficinas y laboratorios, y 20.000 ejemplares esperan fuera de la colección.</p>
      </div>
    </article>
    <article class="blk rv">
      <span class="n">05</span>
      <h3>Lo que pide la colección</h3>
      <div class="tx">
        <p>Una sala aislada del exterior, sin aberturas salvo el acceso y la salida de emergencia, a 20 °C constantes y con humedad por debajo del 60 %. Se entra por una doble puerta con burletes, para que no pasen plagas.</p>
        <p>Con estanterías móviles, la sala de 195 m² del proyecto guarda 936.000 ejemplares, más de diez veces la capacidad actual. Hay lugar de sobra para que la colección siga creciendo al ritmo actual de colecta y con las colecciones que se sumen.</p>
      </div>
    </article>
  </div>
</section>

<section class="ciclo">
  <div class="wrap g">
    <div class="shead g full" style="padding:0">
      <span class="folio rv">El recorrido de un ejemplar</span>
      <h2 class="rv d1">De la colecta a la colección</h2>
      <p class="rv d2">Cada planta que entra pasa por salas que tienen que estar pegadas a la colección pero separadas de ella por una trampa de aire con doble puerta.</p>
    </div>
    <ol class="steps">
      <li class="rv"><span class="n">01</span><h4>Colecta</h4><p>La planta llega del campo prensada entre papeles.</p></li>
      <li class="rv d1"><span class="n">02</span><h4>Secado</h4><p>Calor y aire forzado para secarla rápido, conservar el color y evitar hongos. Unos 9 m².</p></li>
      <li class="rv d2"><span class="n">03</span><h4>Descontaminación</h4><p>Freezers a −18 °C: 3 días de frío, 1 a temperatura ambiente y 1 más de frío. Así no entra ningún insecto. Unos 12 m².</p></li>
      <li class="rv d3"><span class="n">04</span><h4>Montaje</h4><p>Se monta en cartulina con sus datos y se carga en la base de datos. Unos 12 m².</p></li>
      <li class="rv d4"><span class="n">05</span><h4>Colección</h4><p>Entra a la sala cerrada, a las estanterías móviles, donde se estudia con lupa en mesas dentro de la misma sala.</p></li>
    </ol>
    <div class="big">
      <div class="fig rv"><div class="v"><span data-count="70">70</span><small>m²</small></div><div class="k">Superficie actual del herbario</div></div>
      <div class="fig rv d1"><div class="v"><span data-count="195">195</span><small>m²</small></div><div class="k">Sala de colección del proyecto</div></div>
      <div class="fig rv d2"><div class="v"><span data-count="20000">20.000</span></div><div class="k">Ejemplares hoy fuera de la colección</div></div>
      <div class="fig rv d3"><div class="v"><span data-count="936000">936.000</span></div><div class="k">Ejemplares de capacidad en el proyecto</div></div>
    </div>
  </div>
</section>

<section class="why">
  <div class="wrap g story">
    <article class="blk rv">
      <span class="n">06</span>
      <h3>Abrir la colección</h3>
      <div class="tx">
        <p>El edificio no es solo un depósito. Suma una sala de exhibición para contar la historia de las colecciones de la Facultad y las investigaciones que las usan, laboratorios, oficinas para investigadores y espacio para estudiantes.</p>
        <p>El campus de Agronomía en Sayago tiene lugar para el edificio y un Jardín Botánico al lado, que completa la difusión hacia liceos, universitarios y todo el que se interese por la flora nativa.</p>
      </div>
    </article>
  </div>
</section>

<section class="rose">
  <div class="wrap g">
    <p class="q rv">El herbario lleva el nombre de <b>Bernardo Rosengurtt</b>, ingeniero agrónomo y botánico que dedicó su vida a las gramíneas y a los campos naturales del Uruguay. El proyecto le da a su colección, por primera vez, un edificio propio.</p>
    <span class="by rv d1">Herbario Bernardo Rosengurtt · MVFA · Facultad de Agronomía, Udelar</span>
  </div>
</section>
'''

MAG = '''
  <div class="wrap g magrow">
    <div class="magtx rv"><span class="folio">Hojeá</span><p>Las seis láminas de la entrega, una por pliego. Tocá para abrirla entera.</p></div>
    <a class="magst rv d1" href="#carpeta" data-mag aria-label="Abrir la carpeta">
      <div class="mag" id="mag"><div class="pg l" id="magL"></div><div class="pg r" id="magR"></div><div class="lf" id="magLf"><div class="f" id="magF"></div><div class="b" id="magB"></div></div><div class="sp"></div></div>
      <span class="magn" id="magN">01 / 06</span>
    </a>
  </div>
</section>'''

IDX = '''
<section class="idx">
  <div class="wrap g">
    <div class="ihead">
      <span class="folio rv">.02 · Índice</span>
      <p class="rv d1">El proyecto completo, en páginas aparte.</p>
    </div>
    <a class="row rv" href="herbario.html"><span class="n">00</span><span class="t">Herbario</span><span class="d">Qué es un herbario y por qué la colección necesita un edificio.</span><svg class="ar" viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg><img class="th" src="img/r/INT_03_m.jpg" alt="" loading="lazy"></a>
    <a class="row rv" href="proyecto.html"><span class="n">01</span><span class="t">Proyecto</span><span class="d">Sitio, implantación, programa por nivel y números.</span><svg class="ar" viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg><img class="th" src="img/r/EXT_01_m.jpg" alt="" loading="lazy"></a>
    <a class="row rv" href="imagenes.html"><span class="n">02</span><span class="t">Imágenes</span><span class="d">De la exposición en planta baja a la azotea.</span><svg class="ar" viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg><img class="th" src="img/r/INT_03_m.jpg" alt="" loading="lazy"></a>
    <a class="row rv" href="laminas.html"><span class="n">03</span><span class="t">Láminas</span><span class="d">Las seis láminas A3 de la entrega, para ver de cerca.</span><svg class="ar" viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg><img class="th" src="img/l/A3_1_m.jpg" alt="" loading="lazy"></a>
    <a class="row rv" href="referencias.html"><span class="n">04</span><span class="t">Referencias</span><span class="d">Corte integral y detalles, con cada número explicado.</span><svg class="ar" viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg><img class="th" src="img/det/fachada_int.webp" alt="" loading="lazy" style="object-fit:contain;background:#f2f2f0"></a>
  </div>
</section>
'''

folder = P['folder'].replace('<span class="folio rv">.06</span>', '<span class="folio rv">.03</span>') \
    .replace('<a class="big-cta rv d3" href="#referencias">VER REFERENCIAS', '<a class="big-cta rv d3" href="carpeta.html">ABRIR LA CARPETA') \
    .replace('<div class="front"></div>', '<div class="first"></div><div class="cover"><div class="front"></div><div class="inside"></div></div>') \
    .replace('<div class="shadow"></div>', '<div class="shadow"></div><p class="bk-hint">Tocá el libro para abrirlo</p>') \
    .replace('<a href="#proyecto"><b>01</b>Proyecto</a><a href="#imagenes"><b>02</b>Imágenes</a><a href="#laminas"><b>03</b>Láminas</a><a href="#programa"><b>04</b>Programa</a><a href="#referencias"><b>05</b>Referencias</a>', '<a href="carpeta.html?ir=2"><b>01</b>Presentación</a><a href="carpeta.html?ir=10"><b>02</b>Introducción</a><a href="carpeta.html?ir=18"><b>03</b>Proyecto</a><a href="carpeta.html?ir=42"><b>04</b>Construcción</a><a href="carpeta.html?ir=62"><b>05</b>Estructura</a><a href="carpeta.html?ir=78"><b>06</b>Térmico</a><a href="carpeta.html?ir=86"><b>07</b>Natural</a><a href="carpeta.html?ir=94"><b>08</b>Sanitaria</a><a href="carpeta.html?ir=108"><b>09</b>Lumínico</a><a href="carpeta.html?ir=112"><b>10</b>Eléctrica</a>')

home = head('Herbario Bernardo Rosengurtt · TFC 2026 · Taller SUR', 'Herbario Bernardo Rosengurtt, Facultad de Agronomía, Sayago. Trabajo Final de Carrera, Taller SUR, FADU – Udelar. Joaquín Bonifacino · Matías Corbo.', home=True) \
    + '<body data-page="home">\n' + header() + P['hero'] + '\n' + HERBARIO + P['geo'] + '\n' + P['axo'] + '\n' + IDX + folder + '\n' + tail()
open('index.html', 'w').write(home)

# ---------------- HERBARIO ----------------
pg = head('Herbario · Herbario Bernardo Rosengurtt', 'Qué es un herbario y por qué la colección del Herbario Bernardo Rosengurtt necesita un edificio propio.') + '<body data-page="herbario">\n' + header() \
    + phead('Herbario', 'El herbario', 'Por qué la colección de la Facultad de Agronomía necesita un edificio propio.') \
    + HERB_PAGE + nextp('proyecto.html', 'Proyecto') + tail()
open('herbario.html', 'w').write(pg)

# ---------------- PROYECTO ----------------
proy = P['proyecto'].replace('<span class="folio rv">.01</span>', '<span class="folio rv">.01</span>')
proy = strip_folio(proy)
prog = P['prog'].replace('<span class="folio rv">.04</span>', '<span class="folio rv">.02</span>')
pg = head('Proyecto · Herbario Bernardo Rosengurtt', 'Sitio, implantación y programa del Herbario Bernardo Rosengurtt.') + '<body data-page="proyecto">\n' + header() \
    + phead('Proyecto', 'Proyecto', 'Un prisma de vidrio en la Facultad de Agronomía, entre la arboleda de Sayago y la avenida Garzón.') \
    + proy + '\n' + prog + '\n' + nextp('imagenes.html', 'Imágenes') + tail()
open('proyecto.html', 'w').write(pg)

# ---------------- IMÁGENES ----------------
imgs = strip_folio(P['imgs'])
pg = head('Imágenes · Herbario Bernardo Rosengurtt', 'Renders del Herbario Bernardo Rosengurtt.') + '<body data-page="imagenes">\n' + header() \
    + phead('Imágenes', 'Imágenes', 'De la exposición en planta baja a la azotea, pasando por las pasarelas de fachada y la colección.') \
    + imgs + '\n' + P['mq'] + '\n' + nextp('laminas.html', 'Láminas') + tail()
open('imagenes.html', 'w').write(pg)

# ---------------- LÁMINAS ----------------
lams = P['lams'].replace(re.search(r'\s*<div class="shead g full".*?</div>', P['lams'], re.S).group(0), '')
pg = head('Láminas · Herbario Bernardo Rosengurtt', 'Las seis láminas A3 de la entrega final.') + '<body data-page="laminas">\n' + header() \
    + phead('Láminas', 'Láminas', 'Las seis láminas A3 de la entrega final. Tocá una para verla entera; con la rueda o pellizcando te acercás.') \
    + lams + '\n' + nextp('referencias.html', 'Referencias') + tail()
open('laminas.html', 'w').write(pg)

# ---------------- REFERENCIAS ----------------
DET = [
 ('fachada_int', 'Módulo de fachada', 'Vista interior', 'Un módulo de 3,00 m de la fachada sobre las pasarelas: bastidor de acero colgado de la viga de borde, carpintería de aluminio con rotura de puente térmico y roller blackout.', 'fachada'),
 ('fachada_ext', 'Módulo de fachada', 'Vista exterior', 'El mismo módulo desde la avenida: paños fijos y proyectantes en la banda central, montantes cada 6,00 m y la pasarela calada entre ellos.', 'fachada'),
 ('n01', 'N01', 'Unión viga principal–secundaria', 'Viga secundaria IPN 600 apoyada en el alma de la viga principal con un par de ángulos; chapa colaborante y losa sobre las alas superiores. Eje 5C, nivel +8,00.', 'n01'),
 ('n02', 'N02', 'Nudo pilar–vigas', 'Pilar IPN 600 continuo con cuatro vigas: dos longitudinales con ángulos al alma y dos transversales con placa extrema soldada al ala. Eje 6B, nivel +12,00.', 'n02'),
 ('esc_nudo', 'Escalera', 'Nudo de descanso visto desde abajo', 'Columna CHS 273 con collares soldados en taller; brazos radiales, tornapuntas y tensores Macalloy sostienen cada descanso.', 'esc'),
 ('esc_expl', 'Escalera', 'Axonometría explotada del módulo de descanso', 'El módulo de descanso desarmado: estructura, chapa con caucho, zancas y peldaños, barandas de cable y el cerramiento de vidrio curvo sobre anillos de aluminio.', 'esc'),
]
D2 = [
 ('corte_integral', 'Lámina 06 · 1:50', 'Corte integral', 'Un tramo completo de la fachada sur, del pretil de la azotea a la planta baja: estructura, pasarelas, aberturas, roller y el muro de ladrillo de vidrio.', 'ci'),
 ('d2_1', 'Detalle 1 · 1:25', 'Pretil de azotea', 'Viga de coronamiento IPN 1000 con pretil de hormigón, azotea con poliurea, EPS, pedestales y losetas, y la baranda.', 'd1'),
 ('d2_2', 'Detalle 2 · 1:25', 'Entrepiso y ladrillo de vidrio', 'Encuentro de la losa steel deck con el pilar, la pasarela y el muro de ladrillo de vidrio.', 'd2'),
 ('d2_3', 'Detalle 3 · 1:25', 'Entrepiso y abertura', 'Encuentro de la losa con el pilar, la abertura de aluminio y el ladrillo de vidrio sobre su ángulo de asiento.', 'd3'),
]
dets = ''
for i, (f, k, t, sub, ref) in enumerate(D2):
    dets += f'''    <article class="det d2{' rev' if i % 2 else ''}" id="{f}">
      <div class="fl"><img src="img/det/{f}.webp" alt="{k} · {t}" loading="lazy"></div>
      <div class="tx rv"><p class="k">{k}</p><h3>{t}</h3><p class="sub">{sub}</p><ol class="r" data-refs="{ref}"></ol></div>
    </article>
'''
for i, (f, k, t, sub, ref) in enumerate(DET, start=len(D2)):
    dets += f'''    <article class="det{' rev' if i % 2 else ''}" id="{f}">
      <div class="fl"><img src="img/det/{f}.webp" alt="{k} · {t}" loading="lazy"></div>
      <div class="tx rv"><p class="k">{k}</p><h3>{t}</h3><p class="sub">{sub}</p><ol class="r" data-refs="{ref}"></ol></div>
    </article>
'''
REFS = {
 'ci': [[1, 'Pilar IPN 600, acero S275JR, antióxido y esmalte gris grafito.'], [2, 'Viga IPN 600, acero S275JR, antióxido y esmalte gris grafito.'], [3, 'Viga de coronamiento IPN 1000, acero S275JR, antióxido y esmalte gris grafito.'], [4, 'Cajón de dos UPN 100 (S275JR) soldados ala contra ala, 100 × 100 mm.'], [5, 'Faja de EPDM e = 5 mm entre cajón de acero y perfilería de aluminio.'], [6, 'Ángulo L 50 × 5 c/800 mm, inferior fijo y superior colisado 9 × 25; perno M8 soldado al cajón, tuerca inoxidable, EPDM e = 3 mm.'], [7, 'Montante escalera c/6,00 m: dos tubos 100 × 40 × 3 y peldaños ø18 c/300; cartelas soldadas a las vigas y bulones pasantes M12.'], [8, 'Ménsula de acero con EPDM a 0,60, 1,85 y 2,60 m.'], [9, 'Paño fijo Aluminios del Uruguay, Gala Comfort RPT: marco 93200, contravidrio 93210, anodizado natural.'], [10, 'Proyectante de apertura exterior a medida sobre Gala Comfort RPT (hoja 93201); maniobra y cierre Giesse apertura externa.'], [11, 'DVH 3 + 3 (PVB 0,38) / 12 / 4 mm; sellado DOWSIL 335 y DOWSIL 3362.'], [12, 'Compases Giesse GS HD tipo P Super, AISI 304.'], [13, 'Pasarela MEISER electrosoldada galvanizada, portante 40/3 dentada, malla 15,8 × 50,8 mm, grampas MEISER; calada en montantes.'], [14, 'UPN 100 de apoyo interior de la pasarela.'], [15, 'Baranda tubular de acero, pasamanos y travesaño en tubo redondo ø33,7 × 3,2 mm (EN 10219, S275J0H).'], [16, 'Cajón de roller en chapa plegada e = 3 mm a filo del ala del IPN, colgado de pernos M8 soldados en taller al ala.'], [17, 'Roller blackout: motor Somfy Sonesse 50 RS485 con interfaz MoCo 485 KNX, tubo ø53, tela Mermet Karellis 11301.'], [18, 'Ladrillo de vidrio SEVES Clear 1919/8 Wave.'], [19, 'Chapa plegada sobre pretil, antióxido y esmalte grafito.'], [20, 'Aislación térmica de lana de roca e = 100 mm.']],
 'd1': [['A', 'Viga de coronamiento IPN 1000, acero S275JR, antióxido y esmalte gris grafito.'], ['B', 'Pretil de hormigón armado e = 130 mm.'], ['C', 'Losa steel deck de hormigón e = 130 mm.'], ['D', 'Chapa plegada sobre pretil, antióxido y esmalte grafito.'], ['E', 'Impermeabilización de poliurea proyectada.'], ['F', 'Placas de poliestireno expandido autotrabante e = 50 mm.'], ['G', 'Pedestal regulable h = 500 mm.'], ['H', 'Alisado arena y portland e = 80 mm.'], ['I', 'Losetas de hormigón 60 × 60 cm.'], ['J', 'Baranda tubular de acero, pasamanos y travesaño en tubo redondo ø33,7 × 3,2 mm (EN 10219, S275J0H).'], ['K', 'Aislación térmica de lana de roca e = 100 mm.'], ['L', 'DVH 3 + 3 (PVB 0,38) / 12 / 4 mm; sellado DOWSIL 335 y DOWSIL 3362.'], ['M', 'Barrera de vapor de polietileno.']],
 'd2': [['A', 'Pilar IPN 600, acero S275JR, antióxido y esmalte gris grafito.'], ['B', 'Losa steel deck de hormigón e = 130 mm.'], ['C', 'Aislación de lana de roca e = 85 mm.'], ['D', 'Compensado fenólico revestido en chapa e = 18 mm.'], ['E', 'Barrera de vapor de polietileno.'], ['F', 'Placas de poliestireno expandido autotrabante e = 50 mm.'], ['G', 'Contrapiso de hormigón aligerado e = 70 mm.'], ['H', 'Alisado arena y portland e = 80 mm.'], ['I', 'Pasarela MEISER electrosoldada galvanizada, portante 40/3 dentada, malla 15,8 × 50,8 mm, grampas MEISER; calada en montantes.'], ['J', 'Ladrillo de vidrio SEVES Clear 1919/8 Wave.'], ['K', 'Monolítico pulido plastificado.'], ['L', 'Perno de anclaje expansivo de acero inoxidable M12.'], ['M', 'Silicona neutra climática Penosil e = 20 mm.']],
 'd3': [['A', 'Pilar IPN 600, acero S275JR, antióxido y esmalte gris grafito.'], ['B', 'Losa steel deck de hormigón e = 130 mm.'], ['C', 'Aislación de lana de roca e = 100 mm.'], ['D', 'Abertura de aluminio Línea Gala.'], ['E', 'Barrera de vapor de polietileno.'], ['F', 'Placas de poliestireno expandido autotrabante e = 50 mm.'], ['G', 'Contrapiso de hormigón aligerado e = 70 mm.'], ['H', 'Ángulo de asiento de chapa.'], ['I', 'Pasarela MEISER electrosoldada galvanizada, portante 40/3 dentada, malla 15,8 × 50,8 mm, grampas MEISER; calada en montantes.'], ['J', 'Ladrillo de vidrio SEVES Clear 1919/8 Wave.'], ['K', 'Perno de anclaje expansivo de acero inoxidable M12.']],
 'fachada': [[1,'Viga de borde IPN 600, acero S275JR, antióxido y esmalte gris grafito.'],[2,'Cajón de dos UPN 100 (S275JR) soldados ala contra ala, 100 × 100 mm.'],[3,'RPT estructural Armatherm FRR e = 20 mm, bulones inoxidables y arandelas aislantes.'],[4,'UPN 100 de apoyo de pasarela soldado en taller al IPN 600 (la viga no se perfora).'],[5,'Faja de EPDM e = 5 mm entre cajón de acero y perfilería de aluminio.'],[6,'Ángulo L 50 × 5 c/800 mm, inferior fijo y superior colisado 9 × 25; perno M8 soldado al cajón, tuerca inoxidable, EPDM e = 3 mm.'],[7,'Montante escalera c/6,00 m: dos tubos 100 × 40 × 3 y peldaños ø18 c/300; cartelas soldadas a las vigas y bulones pasantes M12.'],[8,'Montante intermedio en la junta de módulos: tubo 100 × 50 × 4 mm.'],[9,'Ménsula de acero con EPDM a 0,63 / 1,85 / 2,60 m.'],[10,'Paño fijo Aluminios del Uruguay, Gala Comfort RPT: marco 93200, contravidrio 93210, anodizado natural.'],[11,'Proyectante de apertura exterior a medida sobre Gala Comfort RPT (hoja 93201); maniobra y cierre Giesse apertura externa.'],[12,'Compases Giesse GS HD tipo P Super, AISI 304.'],[13,'DVH 3 + 3 (PVB 0,38) / 12 / 4 mm; sellado DOWSIL 335 y DOWSIL 3362.'],[14,'Pasarela MEISER electrosoldada galvanizada, portante 40/3 dentada, malla 15,08 × 50,8, grampas MEISER; calada en montantes.'],[15,'UPN 100 de apoyo interior de la pasarela.'],[16,'Cajón de roller en chapa plegada e = 3 mm a filo del ala del IPN, colgado de pernos M8 soldados en taller al ala.'],[17,'Roller blackout: motor Somfy Sonesse 50 RS485 con interfaz MoCo 485 KNX, tubo ø53, tela Mermet Karellis 11301.'],[18,'Guía lateral U de aluminio fijada al montante.']],
 'n01': [[1,'Contrapiso e = 135 (ref.).'],[2,'Losa de hormigón h = 130 sobre la viga.'],[3,'Malla electrosoldada Ø6 c/15 (ref.).'],[4,'Chapa colaborante nervio 60.'],[5,'Bulón al alma principal M20 (ref.), agujero Ø22.'],[6,'Conector de corte perno Ø19 × 100 (ref.).'],[7,'Bulón al alma secundaria M20 (ref.), agujero Ø22.'],[8,'Ángulo de unión L 100 × 100 × 10, L = 360 (ref.).'],[9,'Viga principal IPN 600.'],[10,'Tuerca y arandela M20 (ref.).'],[11,'Viga secundaria IPN 600, despunte de alas 111,5.']],
 'n02': [[1,'Pilar IPN 600, continuo.'],[2,'Bulón pasante M20 (ref.), agujero Ø22.'],[3,'Ángulo de unión L 100 × 100 × 10, L = 360 (ref.).'],[4,'Bulón de placa extrema M20 (ref.), agujero Ø22.'],[5,'Viga longitudinal IPN 600.'],[6,'Viga transversal IPN 600.'],[7,'Cordón de soldadura filete, cateto 8 (ref.).'],[8,'Placa extrema 250 × 625 × 20 (ref.).'],[9,'Tuerca y arandela M20 (ref.).']],
 'esc': [[1,'Columna CHS 273,0 × 10, acero S355J2H, granallado Sa 2½ + esmalte PU RAL 1003. H = 21,23 m; tapa superior chapa 20 mm.'],[7,'Collar (camisa) Ø333 × 25 con transiciones y 2 anillos rigidizadores, soldado a la columna; recibe brazos, tornapuntas y espina.'],[8,'Oreja (placa de nudo): chapa 20 mm con ojo redondeado, soldada a tope con penetración completa.'],[9,'Horquilla fundida G20Mn5 + perno Ø44 (brazo) / Ø36 (tornapunta); perno, tuerca y capuchón AISI 316.'],[10,'Brazo radial CHS 114,3 × 8, tres por descanso (−45° / 0° / +45°).'],[11,'Tornapunta CHS 76,1 × 6,3, del collar inferior a la oreja bajo el brazo.'],[12,'Espina entre columnas CHS 114,3 × 8, una por descanso, horquillas en ambos extremos.'],[13,'Canal de borde del descanso PFC 180 × 75 rolado, R 1,38 m; recibe chapa, ménsulas y tensores.'],[14,'Grampa de borde: chapa plegada 15 mm + 4 bulones M12 inox; une el brazo con el canal.'],[15,'Rigidizadores radiales: pletina 80 × 10 c/15° bajo la chapa.'],[16,'Chapa de descanso 6 mm + caucho estriado 5 mm pegado.'],[17,'Tensor bajo descanso Macalloy 460, barra M36 + fork ends + manguito, 2 por descanso.'],[18,'Nudo de tensores: disco Ø250 × 20 + oreja colgada del brazo a 0°.'],[19,'Tensor bajo tramo Macalloy 460, barra M30, diagonal bajo cada tramo.'],[20,'Zanca: par de pletinas 125 × 12, luz 58 mm; apoyo con horquillas en los descansos.'],[21,'Peldaño: bandeja plegada 8 mm + caucho 5 mm + nariz de aluminio 25 × 52; huella 255 + 25, alzada 174–179 mm.'],[23,'Pasamanos tubo Ø42,4 × 2,0 curvado continuo, AISI 316 satinado; h = 0,90 m.'],[24,'Parante macizo Ø20 + brida Ø90 × 8, AISI 316; brida a piso.'],[25,'Cables de baranda Ø4 7×7 con terminales roscados, 4 líneas a 0,15 / 0,33 / 0,51 / 0,69 m.'],[26,'Anillo del cerramiento SUPREMA Clásica (PN2389 + PN2392 + PN2342), aluminio anodizado rolado.'],[28,'Vidrio curvo laminado 6 + 6 extra claro, PVB 1,52, mordida 12 mm.'],[30,'Ménsula de anillo: aleta 10 mm soldada bajo la chapa + bulón inox al travesaño, 9 por descanso.']],
}
refs_js = '<script>window.REFS = ' + json.dumps(REFS, ensure_ascii=False) + ';</script>\n'
REF = f'''<section class="refs" id="referencias">
  <div class="wrap g">
    <div class="pendbox rv" id="corte">
      <div class="fr" data-lam="5"><img loading="lazy" src="img/l/A3_6_m.jpg" alt="Lámina de corte integral y detalles"></div>
      <div class="tx"><p class="k" style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);margin:0 0 12px">Lámina 06</p><h3>Corte integral y detalles constructivos</h3><p>Corte integral 1:50 con sus referencias 1–20, tres detalles 1:25 con sus letras A–M y las vistas 3D de fachada, nudos y escalera.</p></div>
    </div>
{dets}  </div>
</section>
'''
pg = head('Referencias · Herbario Bernardo Rosengurtt', 'Referencias del corte integral y los detalles del Herbario Bernardo Rosengurtt.') + '<body data-page="referencias">\n' + header() \
    + phead('Referencias', 'Referencias', 'Corte integral y detalles de la lámina 06. Cada número de la lámina impresa está explicado acá.') \
    + REF + nextp('./', 'Inicio', 'Volver') + tail(refs_js)
open('referencias.html', 'w').write(pg)
print('ok')

# ---------- carpeta digital (flipbook) ----------
BOOK3D = '''<div class="book" aria-label="Carpeta"><div class="back"></div><div class="pages"></div><div class="head"></div><div class="bfoot"></div>
        <div class="spine"><span class="t">herbario bernardo rosengurtt</span><span class="a">joaquín bonifacino<br>matías corbo</span><img class="u" src="img/udelar.svg" alt="Udelar"></div>
        <div class="first"></div><div class="cover"><div class="front"></div><div class="inside"></div></div></div>'''
SVG = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
carp = f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5,viewport-fit=cover">
<title>Carpeta · Herbario Bernardo Rosengurtt · TFC 2026</title>
<meta name="description" content="Versión digital de la carpeta del Herbario Bernardo Rosengurtt. Taller SUR, FADU – Udelar. Joaquín Bonifacino · Matías Corbo · TFC 2026.">
<meta name="theme-color" content="#151514">
<meta property="og:title" content="Carpeta · Herbario Bernardo Rosengurtt">
<meta property="og:description" content="La carpeta del Trabajo Final de Carrera, página por página.">
<meta property="og:image" content="https://j3oni.github.io/tfc-herbario/img/carpeta.jpg">
<link rel="preload" href="fonts/hn-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="carpeta.css?v=2">
</head>
<body>
<main class="viewer" aria-label="Carpeta digital Herbario Bernardo Rosengurtt">
  <div class="stage" id="stage">
    <div class="zoom" id="zoom">
      <div class="fbook" id="book">
        <div class="pg pg-l" id="pgL"><i class="sh"></i></div>
        <div class="pg pg-r" id="pgR"><i class="sh"></i></div>
        <div class="leaf" id="leaf"></div>
        <div class="fspine" aria-hidden="true"></div>
      </div>
    </div>
    <button class="tap-zone tap-prev" id="tapPrev" aria-label="Página anterior" tabindex="-1"></button>
    <button class="tap-zone tap-next" id="tapNext" aria-label="Página siguiente" tabindex="-1"></button>
  </div>
  <div class="progress" id="progress" aria-hidden="true"><span id="progressBar"></span></div>
  <nav class="controls" aria-label="Navegación">
    <a class="btn btn-sm" href="./#carpeta" aria-label="Volver al inicio">{SVG("M4 11l8-6 8 6M6 10v9h12v-9")}</a>
    <span class="ctl-sep" aria-hidden="true"></span>
    <button class="btn btn-sm" id="btnFirst" aria-label="Ir al inicio">{SVG("M17 6l-6 6 6 6M7 6v12")}</button>
    <button class="btn" id="btnPrev" aria-label="Página anterior">{SVG("M15 5l-7 7 7 7")}</button>
    <button class="meta" id="btnMeta" aria-label="Ver secciones"><span class="counter"><b id="counter">001</b><span class="sep">/</span><span>131</span></span><span class="label" id="label">Tapa</span></button>
    <button class="btn" id="btnNext" aria-label="Página siguiente">{SVG("M9 5l7 7-7 7")}</button>
    <button class="btn btn-sm" id="btnLast" aria-label="Ir al final">{SVG("M7 6l6 6-6 6M17 6v12")}</button>
    <span class="ctl-sep" aria-hidden="true"></span>
    <button class="btn btn-sm" id="btnSections" aria-label="Secciones" aria-expanded="false">{SVG("M9 7h11M9 12h11M9 17h11M4 7h.01M4 12h.01M4 17h.01")}</button>
    <button class="btn btn-sm btn-zoom" id="btnZoom" aria-label="Acercar / alejar" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6"/><path class="plus" d="M11 8v6"/></svg></button>
  </nav>
  <div class="sections" id="sections" role="dialog" aria-modal="true" hidden>
    <div class="sec-panel"><header class="sec-head"><span>Secciones</span><button class="sec-close" id="secClose" aria-label="Cerrar">{SVG("M6 6l12 12M18 6L6 18")}</button></header><ol class="sec-list" id="secList"></ol></div>
  </div>
  <div class="hint" id="hint">Agarrá la página y pasala · doble toque para acercar</div>
</main>
<button class="lb-btn go close-book" id="btnClose">CERRAR LA CARPETA</button>
<section class="libro in" id="libro" aria-label="Carpeta">
  <div class="libro-top"><a href="./">← Inicio</a><b>HBR—26<sup>TFC</sup></b><span>131 páginas</span></div>
  <div class="libro-mid">{BOOK3D}</div>
  <div class="libro-bot">
    <p data-m="in">Tocá el libro para abrirlo</p>
    <p data-m="out">Fin de la carpeta</p>
    <div class="row" data-m="in"><button class="lb-btn go" id="btnEnter">ENTRAR A LA CARPETA{SVG("M5 12h14M13 6l6 6-6 6")}</button></div>
    <div class="row" data-m="out"><button class="lb-btn go" id="btnAgain">VOLVER A ABRIR</button><a class="lb-btn" href="./">VOLVER AL INICIO</a></div>
  </div>
</section>
<script src="carpeta.js?v=1"></script>
</body>
</html>
'''
open('carpeta.html', 'w').write(carp)
