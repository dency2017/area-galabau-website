"""Builds the service landing pages (leistungen/*.html is too deep for the relative paths, so they sit in the root).
Header/footer are copied from faq.html so they stay identical. Run: python tools/service_pages.py"""
import re, json, html
SRC = open('faq.html', encoding='utf8').read()
head_tpl = SRC[:SRC.index('<main id="top">')]
foot_tpl = SRC[SRC.index('  <div style="background:var(--paper-2);margin-top:60px">'):]
TOWNS = ['Ravensburg', 'Weingarten', 'Friedrichshafen', 'Lindau', 'Stockach', 'Biberach', 'Memmingen', 'Sonthofen', 'Oberschwaben', 'Bodenseeregion']
PAGES = [
 dict(slug='pflasterarbeiten-ravensburg', nav='Pflasterarbeiten', svc='Pflasterarbeiten', kat='pflaster',
      title='Pflasterarbeiten in Ravensburg – Einfahrten, Höfe & Wege | AREA Galabau',
      desc='Pflasterarbeiten in Ravensburg und am Bodensee: Einfahrten, Höfe und Wege in Naturstein oder Beton, auf tragfähigem Unterbau. Kostenlose Besichtigung.',
      h1='Pflasterarbeiten in <em>Ravensburg.</em>',
      lead='Einfahrten, Höfe und Wege, die auch nach Jahren noch eben liegen. Wir pflastern in Naturstein und Beton – und beginnen dort, wo man später nichts mehr sieht: beim Unterbau.',
      items=['Einfahrten und Stellplätze', 'Hofflächen und Wege', 'Naturstein- und Betonpflaster', 'Trittplatten und Kieswege', 'Aushub, Planierung und tragfähiger Unterbau', 'Saubere Anschlüsse an Rasen, Beete und Mauern'],
      photos=[('p10', 'Hofpflaster am Bauernhaus'), ('p8', 'Betonpflaster mit Sichtbetonstelen'), ('p5', 'Trittplatten im Kiesweg')]),
 dict(slug='terrassenbau-ravensburg', nav='Terrassenbau', svc='Terrassenbau', kat='terrasse',
      title='Terrassenbau in Ravensburg – Naturstein & Großformat | AREA Galabau',
      desc='Terrassenbau in Ravensburg und Umgebung: Terrassen aus Naturstein und Großformatplatten, Blockstufen und Zugänge. Kostenlose Besichtigung vor Ort.',
      h1='Terrassenbau in <em>Ravensburg.</em>',
      lead='Eine Terrasse, auf der man gerne Zeit verbringt: eben verlegt, mit sauberem Gefälle und Stufen, die sich gut gehen lassen. Geplant gemeinsam mit Ihnen, gebaut mit Sorgfalt.',
      items=['Terrassen aus Naturstein und Großformatplatten', 'Blockstufen und Treppen', 'Terrassenzugänge und Übergänge zum Rasen', 'Sockel und Einfassungen', 'Unterbau mit passendem Gefälle', 'Kombination mit Kies, Beeten und Sichtschutz'],
      photos=[('p1', 'Großformat-Terrasse mit Stufen'), ('p7', 'Terrasse mit Blockstufen-Sockel'), ('p2', 'Naturstein-Blockstufen')]),
 dict(slug='rollrasen-gartengestaltung-ravensburg', nav='Rollrasen & Garten', svc='Rollrasen', kat='garten',
      title='Rollrasen & Gartengestaltung in Ravensburg | AREA Galabau',
      desc='Rollrasen und Gartengestaltung in Ravensburg und am Bodensee: Rasenflächen, Beete, Kies, Hochbeete und saubere Kanten – auf Wunsch pflegeleicht.',
      h1='Rollrasen & Garten in <em>Ravensburg.</em>',
      lead='Vom vorbereiteten Boden bis zur fertigen Rasenkante: Wir legen Rollrasen, gestalten Beete und Kiesflächen und sorgen für klare Übergänge – auf Wunsch besonders pflegeleicht.',
      items=['Rollrasen inklusive Bodenvorbereitung', 'Rasenkanten und Einfassungen', 'Beete und Kiesflächen', 'Hochbeete', 'Pflegeleichte Gartengestaltung', 'Übergänge zu Terrasse und Wegen'],
      photos=[('p6', 'Rollrasen & Terrassenzugang'), ('p3', 'Rasen, Terrasse & Kiesstreifen'), ('p4', 'Rasenkante mit Kiesbeet')]),
 dict(slug='erdarbeiten-zaunbau-ravensburg', nav='Erdarbeiten & Zaun', svc='Erdarbeiten', kat='erde',
      title='Erdarbeiten & Zaunbau in Ravensburg – Aushub, Unterbau, Sichtschutz | AREA Galabau',
      desc='Erdarbeiten und Zaunbau in Ravensburg und Umgebung: Aushub, Planierung, Unterbau, Mauern und Sichtschutzzäune – alles aus einer Hand.',
      h1='Erdarbeiten & Zaunbau in <em>Ravensburg.</em>',
      lead='Jede Außenanlage steht nur so gut wie ihr Fundament. Wir übernehmen Aushub, Planierung und Unterbau – und setzen mit Zäunen und Sichtschutz klare Grenzen.',
      items=['Aushub und Erdbewegung', 'Planierung und Verdichtung', 'Tragfähiger Unterbau für Pflaster und Terrassen', 'Natursteinmauern', 'Sichtschutzzäune', 'Grundstückseinfriedungen'],
      photos=[('p9', 'Unterbau & Natursteinmauer'), ('hero', 'Sichtschutzzaun, Hochbeete & Terrasse')]),
]
STEPS = [('Anfrage', 'Per Formular, Telefon oder WhatsApp – Antwort innerhalb von 24 Stunden.'),
         ('Besichtigung', 'Kostenlos vor Ort: Wir sehen uns Fläche, Boden und Ihre Wünsche an.'),
         ('Angebot', 'Ein klares, schriftliches Angebot – nachvollziehbar, mit allen Positionen.'),
         ('Umsetzung', 'Saubere, termingerechte Ausführung – mit festem Ansprechpartner vor Ort.'),
         ('Übergabe', 'Gemeinsame Abnahme, danach bleiben wir für Sie erreichbar.')]

def page(p):
    url = f"https://area-galabau.de/{p['slug']}.html"
    h = head_tpl
    h = re.sub(r'<title>.*?</title>', f"<title>{html.escape(p['title'])}</title>", h)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(p["desc"])}">', h)
    h = h.replace('https://area-galabau.de/faq.html', url)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{html.escape(p["title"])}">', h)
    h = h.replace('<body class="page-faq">', '<body class="page-faq page-svc">')
    h = h.replace(' aria-current="page"', '')
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Service", "name": p['nav'], "serviceType": p['svc'], "url": url,
         "areaServed": TOWNS[:8], "provider": {"@type": "LocalBusiness", "@id": "https://area-galabau.de/#business", "name": "AREA Galabau",
          "telephone": "+49 176 20785893", "url": "https://area-galabau.de/",
          "address": {"@type": "PostalAddress", "streetAddress": "Franz-Liszt-Weg 1", "postalCode": "88214", "addressLocality": "Ravensburg", "addressCountry": "DE"}}},
        {"@type": "BreadcrumbList", "itemListElement": [
          {"@type": "ListItem", "position": 1, "name": "Startseite", "item": "https://area-galabau.de/"},
          {"@type": "ListItem", "position": 2, "name": "Leistungen", "item": "https://area-galabau.de/#leistungen"},
          {"@type": "ListItem", "position": 3, "name": p['nav'], "item": url}]}]}
    h = h.replace('</head>', '<script type="application/ld+json">\n' + json.dumps(ld, ensure_ascii=False, indent=1) + '\n</script>\n</head>')
    photos = ''.join(f'<figure class="sv-ph"><img src="img/{i}-c.webp" alt="{html.escape(c)}" loading="lazy" decoding="async"><figcaption>{html.escape(c)}</figcaption></figure>' for i, c in p['photos'])
    items = ''.join(f'<li>{html.escape(x)}</li>' for x in p['items'])
    steps = ''.join(f'<li><b>{n:02d}</b><div><h3>{t}</h3><p>{d}</p></div></li>' for n, (t, d) in enumerate(STEPS, 1))
    others = ''.join(f'<a class="chip" href="{o["slug"]}.html">{o["nav"]}</a>' for o in PAGES if o is not p)
    towns = ''.join(f'<li>{t}</li>' for t in TOWNS)
    body = f'''<main id="top">
  <section class="faq-page svc-page">
    <div class="wrap">
      <nav class="crumbs" aria-label="Brotkrumen"><a href="/">Startseite</a> / <a href="/#leistungen">Leistungen</a> / <span>{p['nav']}</span></nav>
      <div class="num"><b>Leistung</b> Garten- & Landschaftsbau</div>
      <h1 class="faq-h">{p['h1']}</h1>
      <p class="lead sv-lead">{p['lead']}</p>
      <div class="sv-ctas"><a class="btn" href="/#kontakt">Kostenlose Besichtigung anfragen <span class="arr">→</span></a><a class="btn ghost" href="tel:+4917620785893">0176 20785893</a></div>

      <div class="sv-photos">{photos}</div>

      <div class="sv-grid">
        <div><h2 class="sv-h2">Was wir für Sie <em>übernehmen</em></h2><ul class="checks sv-list">{items}</ul>
          <p class="sv-more"><a href="galerie.html?k={p['kat']}">Weitere Projekte in der Galerie <span class="arr">→</span></a></p></div>
        <div><h2 class="sv-h2">So läuft es <em>ab</em></h2><ol class="sv-steps">{steps}</ol></div>
      </div>

      <div class="sv-area">
        <h2 class="sv-h2">Wo wir <em>arbeiten</em></h2>
        <p>AREA Galabau sitzt in Ravensburg. Wir sind für Sie im Umkreis unterwegs, unter anderem in:</p>
        <ul class="areas">{towns}</ul>
      </div>

      <div class="sv-others"><span>Weitere Leistungen:</span>{others}<a class="chip" href="faq.html">Häufige Fragen</a></div>
      <div class="more" style="margin-top:40px"><a class="btn" href="/#kontakt">Jetzt anfragen <span class="arr">→</span></a><a class="btn ghost" href="https://wa.me/4917620785893" target="_blank" rel="noopener">WhatsApp</a></div>
    </div>
  </section>

'''
    return h + body + foot_tpl

for p in PAGES:
    open(p['slug'] + '.html', 'w', encoding='utf8').write(page(p))
    print('wrote', p['slug'] + '.html')
