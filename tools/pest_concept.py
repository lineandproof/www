# Builds the pest-control concept section (Night Dispatch) for EN and ES pages.
# Run: python3 tools/pest_concept.py  (replaces the <section ... data-sx> block in both pages)
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

T = {
"en": dict(
 kicker="See your build before you buy it",
 h2='Gulf Coast Shield Pest, <em>at 9 PM</em>.',
 lead="A concept built from a pest company's real night: the site that books while you sleep, the dispatch board that moves the route when it rains, the text that handles the roach call, and the app in your tech's hand. Made-up brand, example data. Yours is built around your rules, one of one.",
 tabs=["Website","Dispatch","The 9 PM text","Tech app"],
 tablist="Concept screens",
 # website
 brand="GULF COAST SHIELD", nav=["Termites","Pests","Mosquitoes","Español"], book="Book an inspection",
 h3a="Wasps at 9 PM?", h3b="Booked before 9:01.",
 sub="Katy · Cypress · Sugar Land · Answered day and night · Se habla español",
 pick="What's bugging you?", pests=["Wasps","Roaches","Termites","Rodents","Mosquitoes"],
 res={"Wasps":("Nest removal","$125","Tonight's last slot 8:30 PM"),"Roaches":("Gel bait + follow-up","$149","Tomorrow 9:00 AM"),"Termites":("Free inspection","$0","Thu 9:00 AM"),"Rodents":("Exclusion visit","$395","Tomorrow 1:30 PM"),"Mosquitoes":("Monthly yard","$69","Sat 10:00 AM")},
 resbook="Hold this time", textus="Text us · we answer",
 photo="Concept photo, generated, no people.",
 # dispatch
 dtitle="Night dispatch · Thu", dsub="West Houston · 4 routes · 31 stops",
 routes=["Route A · Katy","Route B · Cypress","Route C · Sugar Land","Route D · Fulshear"],
 rain="Rain cell 2–5 PM · 70%", rainmove="6 afternoon sprays moved to Fri 9–11 AM. Customers texted.",
 over="Came in overnight",
 tickets=[("9:04 PM","Wasp nest, front eave","Katy 77494","Booked · Route A 8:40"),("10:31 PM","Roaches, kitchen","Cypress 77429","Booked · Route B 9:15"),("2:12 AM","Termite swarm, garage","Sugar Land 77479","Free inspection · Thu"),("5:48 AM","Rat in attic","Fulshear 77441","Booked · Route D 1:30")],
 house="Property file · 2,200 sf slab", stations="14 stations", hit="1 hit · NE corner", next="Next visit Dec 18",
 legend="Concept · street lines drawn, not a real map · example data",
 # text
 tnum="(713) 555-0141", tsub="Texting your business line · 9:05 PM", demo="DEMO",
 msgs=[("in","Seeing roaches in the kitchen at night, small ones"),("out","Small, light brown, two dark stripes behind the head? Those are German roaches. They breed fast, so the first visit matters."),("in","Yes exactly"),("out","We do a gel bait plus a follow-up 14 days later. You can stay home. Any pets?"),("in","One cat"),("out","Noted, pet-safe placement. Tuesday 9 AM works. Clear under the sink before. Want it?"),("in","Book it")],
 alert="Owner alert", alertt=[("Pest","German roach · kitchen"),("Home","Cat inside"),("Plan","Gel bait, 14-day follow-up"),("Slot","Tue 9:00 AM")],
 aisays="The assistant says it's AI. Names, prices and times are examples.", replay="Play it again",
 # app
 astop="Stop 3 of 9 · Route A", aaddr="Katy 77494 · 2,200 sf", apest="Wasp nest · front eave",
 apet="Dog in backyard · use side gate", alog="Product log", alogs=[("Wasp foam","Eave, 2 spots"),("Perimeter band","Front, 60 ft")],
 aphoto="Before / after photos", adone="Done · send report", asent="Report and photos sent to the customer. Review ask goes out tomorrow, same as every job.",
 before="Before", after="After",
 renh="Renewals due this week", ren=[("Quarterly · Katy","Last visit Sep 14","Reminder sent"),("Termite yearly · Cypress","Renews Dec 20","Card on file"),("Quarterly · Sugar Land","Last visit Sep 16","Booked Fri"),("Mosquito monthly · Fulshear","Paused for winter","Restart Mar 1")],
 note="Concept for a pest company like yours. Brand is made up; numbers, names and prices are examples.",
),
"es": dict(
 kicker="Vea su sistema antes de comprarlo",
 h2='Gulf Coast Shield Pest, <em>a las 9 PM</em>.',
 lead="Un concepto hecho con la noche real de una compañía de control de plagas: el sitio que agenda mientras usted duerme, el tablero que mueve la ruta cuando llueve, el texto que atiende la llamada de cucarachas, y la app en la mano de su técnico. Marca inventada, datos de ejemplo. El suyo se hace con sus reglas, único.",
 tabs=["Sitio web","Despacho","El texto de las 9 PM","App del técnico"],
 tablist="Pantallas del concepto",
 brand="GULF COAST SHIELD", nav=["Termitas","Plagas","Mosquitos","English"], book="Agendar inspección",
 h3a="¿Avispas a las 9 PM?", h3b="Agendado antes de las 9:01.",
 sub="Katy · Cypress · Sugar Land · Contestamos de día y de noche · Hablamos español",
 pick="¿Qué le está molestando?", pests=["Avispas","Cucarachas","Termitas","Roedores","Mosquitos"],
 res={"Avispas":("Quitar el nido","$125","Último espacio hoy 8:30 PM"),"Cucarachas":("Gel y seguimiento","$149","Mañana 9:00 AM"),"Termitas":("Inspección gratis","$0","Jue 9:00 AM"),"Roedores":("Visita de sellado","$395","Mañana 1:30 PM"),"Mosquitos":("Patio mensual","$69","Sáb 10:00 AM")},
 resbook="Apartar esta hora", textus="Escríbanos · contestamos",
 photo="Foto de concepto, generada, sin personas.",
 dtitle="Despacho nocturno · Jue", dsub="Oeste de Houston · 4 rutas · 31 paradas",
 routes=["Ruta A · Katy","Ruta B · Cypress","Ruta C · Sugar Land","Ruta D · Fulshear"],
 rain="Lluvia 2–5 PM · 70%", rainmove="6 fumigaciones de la tarde pasan al vie 9–11 AM. Clientes avisados por texto.",
 over="Llegó durante la noche",
 tickets=[("9:04 PM","Nido de avispas, alero","Katy 77494","Agendado · Ruta A 8:40"),("10:31 PM","Cucarachas, cocina","Cypress 77429","Agendado · Ruta B 9:15"),("2:12 AM","Enjambre de termitas, garaje","Sugar Land 77479","Inspección gratis · Jue"),("5:48 AM","Rata en el ático","Fulshear 77441","Agendado · Ruta D 1:30")],
 house="Ficha de la casa · 2,200 pies² losa", stations="14 estaciones", hit="1 con actividad · esquina NE", next="Próxima visita 18 dic",
 legend="Concepto · calles dibujadas, no es un mapa real · datos de ejemplo",
 tnum="(713) 555-0141", tsub="Texto a su línea de negocio · 9:05 PM", demo="DEMO",
 msgs=[("in","Veo cucarachas en la cocina de noche, chiquitas"),("out","¿Chiquitas, color café claro, con dos rayas oscuras detrás de la cabeza? Son cucarachas alemanas. Se multiplican rápido, así que la primera visita importa."),("in","Sí, esas"),("out","Usamos gel y regresamos a los 14 días. Puede quedarse en casa. ¿Tiene mascotas?"),("in","Un gato"),("out","Anotado, lo ponemos donde el gato no llegue. El martes 9 AM tenemos espacio. Despeje debajo del fregadero. ¿Lo agendo?"),("in","Sí, agéndelo")],
 alert="Aviso al dueño", alertt=[("Plaga","Cucaracha alemana · cocina"),("Casa","Gato adentro"),("Plan","Gel, seguimiento a 14 días"),("Hora","Mar 9:00 AM")],
 aisays="El asistente dice que es IA. Nombres, precios y horas son de ejemplo.", replay="Ver otra vez",
 astop="Parada 3 de 9 · Ruta A", aaddr="Katy 77494 · 2,200 pies²", apest="Nido de avispas · alero del frente",
 apet="Perro en el patio · entrar por el lado", alog="Registro de productos", alogs=[("Espuma para avispas","Alero, 2 puntos"),("Barrera perimetral","Frente, 60 pies")],
 aphoto="Fotos antes / después", adone="Listo · enviar reporte", asent="Reporte y fotos enviados al cliente. La petición de reseña sale mañana, igual que en cada trabajo.",
 before="Antes", after="Después",
 renh="Renovaciones de esta semana", ren=[("Trimestral · Katy","Última visita 14 sep","Recordatorio enviado"),("Termitas anual · Cypress","Renueva 20 dic","Tarjeta en archivo"),("Trimestral · Sugar Land","Última visita 16 sep","Agendado vie"),("Mosquitos mensual · Fulshear","En pausa por invierno","Reinicia 1 mar")],
 note="Concepto para una compañía como la suya. La marca es inventada; números, nombres y precios son de ejemplo.",
)}

ROUTE_PATHS = [
 ("a","M65 325 L175 325 L175 225 L305 225 L305 145 L360 145"),
 ("b","M415 60 L545 60 L545 145 L655 145 L655 60 L720 60"),
 ("c","M415 398 L545 398 L545 325 L655 325 L655 398 L720 398"),
 ("d","M65 60 L65 145 L175 145 L175 60 L305 60"),
]
STREETS = ["M0 60 L760 60","M0 145 L760 145","M0 225 L760 225","M0 325 L760 325","M0 398 L760 398",
 "M65 0 L65 440","M175 0 L175 440","M305 0 L305 440","M415 0 L415 440","M545 0 L545 440","M655 0 L655 440",
 "M0 440 L240 225 L480 0","M360 440 L760 160"]

def svg_map(t):
    st = "".join(f'<path d="{d}"/>' for d in STREETS)
    rt = ""
    for k, d in ROUTE_PATHS:
        pts = re.findall(r"(\d+) (\d+)", d)
        dots = "".join(f'<circle cx="{x}" cy="{y}" r="5"/>' for x, y in pts[1:])
        rt += f'<g class="pc-rt pc-rt--{k}"><path d="{d}"/>{dots}</g>'
    labels = '<text x="40" y="340">KATY</text><text x="560" y="40">CYPRESS</text><text x="600" y="425">SUGAR LAND</text><text x="60" y="80">FULSHEAR</text>'
    return (f'<svg class="pc-map" viewBox="0 0 760 440" role="img" aria-label="{t["legend"]}">'
            f'<g class="pc-st">{st}</g><circle class="pc-rain" cx="230" cy="260" r="80"/>{rt}<g class="pc-lb">{labels}</g></svg>')

def svg_house(t):
    # blueprint plan with 14 stations around the perimeter, 1 hit at NE corner
    pts = [(30,30),(90,22),(150,22),(210,22),(250,40),(258,100),(258,160),(240,200),(180,208),(120,208),(60,208),(22,170),(22,110),(22,60)]
    dots = "".join(f'<circle class="{"hit" if i==4 else ""}" cx="{x}" cy="{y}" r="6"/>' for i,(x,y) in enumerate(pts))
    return ('<svg class="pc-plan" viewBox="0 0 280 230" aria-hidden="true">'
            '<rect x="40" y="40" width="200" height="150"/><path d="M40 110 H140 V190 M140 110 V40 M190 40 V110 H240 M140 150 H240"/>'
            f'{dots}</svg>')

def build(lang):
    t = T[lang]
    tabs = "".join(
        f'<button class="pc-tab" type="button" role="tab" id="pct-{i}" aria-controls="pcp-{i}" aria-selected="{"true" if i==0 else "false"}" tabindex="{0 if i==0 else -1}" data-pc-tab="{i}"><span>0{i+1}</span>{n}</button>'
        for i, n in enumerate(t["tabs"]))
    chips = "".join(f'<button type="button" class="pc-chip" aria-pressed="{"true" if i==0 else "false"}" data-pest="{p}">{p}</button>' for i, p in enumerate(t["pests"]))
    resdata = " ".join(f'data-r{i}="{"|".join(t["res"][p])}"' for i, p in enumerate(t["pests"]))
    r0 = t["res"][t["pests"][0]]
    nav = "".join(f"<li>{n}</li>" for n in t["nav"])
    routes = "".join(f'<li class="pc-lg pc-lg--{k}"><i></i>{n}</li>' for (k, _), n in zip(ROUTE_PATHS, t["routes"]))
    tix = "".join(f'<li class="pc-tix"><time>{a}</time><b>{b}</b><span>{c}</span><em>{d}</em></li>' for a, b, c, d in t["tickets"])
    msgs = "".join(f'<li class="pc-m pc-m--{w}">{m}</li>' for w, m in t["msgs"])
    alert = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in t["alertt"])
    logs = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a, b in t["alogs"])
    pre = "../" if lang == "es" else ""
    ren = "".join(f'<li><b>{a}</b><span>{b}</span><em>{c}</em></li>' for a, b, c in t["ren"])
    return f'''<section class="sec pc" aria-labelledby="h-pc" data-pc><div class="wrap">
 <p class="kicker">{t["kicker"]}</p>
 <h2 id="h-pc">{t["h2"]}</h2>
 <p class="lead">{t["lead"]}</p>
 <div class="pc-tabs" role="tablist" aria-label="{t["tablist"]}">{tabs}</div>

 <div class="pc-p pc-site" role="tabpanel" id="pcp-0" aria-labelledby="pct-0">
  <div class="pc-site__img"><img src="{pre}assets/pest/truck.webp" alt="" width="1344" height="752" loading="lazy" decoding="async"></div>
  <div class="pc-site__nav"><span class="pc-brand"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L21 6 V12 C21 17 17 21 12 22 C7 21 3 17 3 12 V6 Z"/></svg>{t["brand"]}</span><ul>{nav}</ul><span class="pc-btn">{t["book"]}</span></div>
  <div class="pc-site__hero"><h3>{t["h3a"]}<b>{t["h3b"]}</b></h3><p>{t["sub"]}</p></div>
  <div class="pc-pick" data-pick {resdata}>
   <p class="pc-pick__t">{t["pick"]}</p>
   <div class="pc-chips">{chips}</div>
   <div class="pc-res" aria-live="polite"><div><b data-res-n>{r0[0]}</b><span data-res-s>{r0[2]}</span></div><strong data-res-p>{r0[1]}</strong><span class="pc-btn pc-btn--sm">{t["resbook"]}</span></div>
  </div>
  <span class="pc-text">{t["textus"]}</span>
  <p class="pc-cap">{t["photo"]}</p>
 </div>

 <div class="pc-p pc-disp" role="tabpanel" id="pcp-1" aria-labelledby="pct-1" hidden>
  <div class="pc-disp__head"><div><b>{t["dtitle"]}</b><span>{t["dsub"]}</span></div><ul class="pc-legend">{routes}</ul></div>
  <div class="pc-disp__grid">
   <div class="pc-disp__left"><div class="pc-disp__map">{svg_map(t)}<div class="pc-rainnote"><b>{t["rain"]}</b><span>{t["rainmove"]}</span></div></div>
    <div class="pc-house"><div><p class="pc-sideh">{t["house"]}</p><p class="pc-house__f"><b>{t["stations"]}</b><span class="hit">{t["hit"]}</span><span>{t["next"]}</span></p></div>{svg_house(t)}</div></div>
   <div class="pc-disp__side">
    <p class="pc-sideh">{t["over"]}</p><ol class="pc-tixs">{tix}</ol>
    <p class="pc-sideh pc-sideh--gap">{t["renh"]}</p><ul class="pc-ren">{ren}</ul>
   </div>
  </div>
  <p class="pc-cap">{t["legend"]}</p>
 </div>

 <div class="pc-p pc-txt" role="tabpanel" id="pcp-2" aria-labelledby="pct-2" hidden>
  <div class="pc-phone"><div class="pc-phone__top"><b>{t["tnum"]}</b><span>{t["tsub"]}</span><i>{t["demo"]}</i></div><ol class="pc-thread" data-thread>{msgs}</ol></div>
  <div class="pc-alert"><p class="pc-sideh">{t["alert"]}</p><dl>{alert}</dl><button type="button" class="pc-replay" data-replay>{t["replay"]}</button><p class="pc-cap">{t["aisays"]}</p></div>
 </div>

 <div class="pc-p pc-app" role="tabpanel" id="pcp-3" aria-labelledby="pct-3" hidden>
  <div class="pc-phone pc-phone--app">
   <p class="pc-app__stop">{t["astop"]}</p><h3>{t["apest"]}</h3><p class="pc-app__addr">{t["aaddr"]}</p>
   <p class="pc-app__warn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L22 20 H2 Z"/><path d="M12 10 V14 M12 17 V17.5" class="s"/></svg>{t["apet"]}</p>
   <p class="pc-sideh">{t["alog"]}</p><ul class="pc-app__log">{logs}</ul>
   <p class="pc-sideh">{t["aphoto"]}</p><div class="pc-app__ph"><figure><img src="{pre}assets/pest/nest-before.webp" alt="" width="600" height="450" loading="lazy"><figcaption>{t["before"]}</figcaption></figure><figure><img src="{pre}assets/pest/nest-after.webp" alt="" width="600" height="450" loading="lazy"><figcaption>{t["after"]}</figcaption></figure></div>
   <button type="button" class="pc-btn pc-btn--wide" data-done>{t["adone"]}</button>
   <p class="pc-app__sent" data-sent hidden>{t["asent"]}</p>
  </div>
  <div class="pc-app__img"><img src="{pre}assets/pest/street.webp" alt="" width="1344" height="752" loading="lazy" decoding="async"></div>
 </div>
 <p class="fine">{t["note"]}</p>
</div></section>'''

for lang, path in (("en", ROOT/"for-pest-control.html"), ("es", ROOT/"es"/"for-pest-control.html")):
    s = path.read_text()
    new = build(lang)
    s2, n = re.subn(r'<section class="sec (?:sx|pc)"[^>]*data-(?:sx|pc)>.*?</div></section>', lambda m: new, s, count=1, flags=re.S)
    assert n == 1, path
    pre = "../" if lang == "es" else ""
    if "pest-concept.css" not in s2:
        s2 = s2.replace("</head>", f'<link rel="stylesheet" href="{pre}assets/pest-concept.css">\n</head>', 1)
        s2 = s2.replace("</body>", f'<script src="{pre}assets/pest-concept.js" defer></script>\n</body>', 1)
    path.write_text(s2)
print("built")
