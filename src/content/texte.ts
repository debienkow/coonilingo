import type { Lang } from './types';

export interface ReadText { id: string; lang: Lang; level: string; title: string; sentences: [string, string][]; words: Record<string, string>; }

export const TEXTE: ReadText[] = [
  {
    id: 'es-t01', lang: 'es', level: 'A1', title: 'En el bar',
    sentences: [
      ['Son las diez de la mañana.', 'Es ist zehn Uhr morgens.'],
      ['Marta entra en un bar pequeño cerca de la plaza.', 'Marta betritt eine kleine Bar in der Nähe des Platzes.'],
      ['—Buenos días. ¿Qué le pongo? —pregunta el camarero.', '„Guten Morgen. Was darf es sein?“, fragt der Kellner.'],
      ['—Un café con leche y una tostada con tomate, por favor.', '„Einen Milchkaffee und einen Toast mit Tomate, bitte.“'],
      ['El café está muy caliente y la tostada está buenísima.', 'Der Kaffee ist sehr heiß und der Toast ist super lecker.'],
      ['—¿Cuánto es? —Son tres euros con cincuenta.', '„Was macht das?“ – „Drei Euro fünfzig.“'],
      ['Marta paga con tarjeta y sale contenta.', 'Marta zahlt mit Karte und geht zufrieden hinaus.'],
    ],
    words: { entra: 'betritt (entrar)', pequeño: 'klein', cerca: 'in der Nähe', pongo: 'Was darf es sein? (poner)', camarero: 'Kellner', tostada: 'Toast', caliente: 'heiß', buenísima: 'super lecker', paga: 'zahlt (pagar)', tarjeta: 'Karte', sale: 'geht hinaus (salir)', contenta: 'zufrieden' },
  },
  {
    id: 'es-t02', lang: 'es', level: 'A2', title: 'Un día en Sevilla',
    sentences: [
      ['El sábado pasado fuimos a Sevilla en tren.', 'Letzten Samstag sind wir mit dem Zug nach Sevilla gefahren.'],
      ['Llegamos a las nueve y primero desayunamos churros con chocolate.', 'Wir kamen um neun an und frühstückten zuerst Churros mit Schokolade.'],
      ['Después visitamos la catedral y subimos a la Giralda.', 'Danach besichtigten wir die Kathedrale und stiegen auf die Giralda.'],
      ['Desde arriba se ve toda la ciudad.', 'Von oben sieht man die ganze Stadt.'],
      ['A mediodía hacía mucho calor, así que comimos en un patio con sombra.', 'Mittags war es sehr heiß, also aßen wir in einem schattigen Innenhof.'],
      ['Por la tarde paseamos por el barrio de Santa Cruz.', 'Am Nachmittag spazierten wir durch das Viertel Santa Cruz.'],
      ['Volvimos muy cansados, pero fue un día precioso.', 'Wir kamen sehr müde zurück, aber es war ein wunderschöner Tag.'],
    ],
    words: { fuimos: 'wir fuhren/gingen (ir)', llegamos: 'wir kamen an', desayunamos: 'wir frühstückten', subimos: 'wir stiegen hinauf', arriba: 'oben', mediodía: 'Mittag', hacía: 'es war (Wetter, hacer)', sombra: 'Schatten', paseamos: 'wir spazierten', barrio: 'Viertel', volvimos: 'wir kamen zurück', cansados: 'müde', precioso: 'wunderschön' },
  },
  {
    id: 'es-t03', lang: 'es', level: 'A2', title: 'El billete de tren',
    sentences: [
      ['—Hola, quería un billete para Valencia, por favor.', '„Hallo, ich hätte gern eine Fahrkarte nach Valencia, bitte.“'],
      ['—¿De ida o de ida y vuelta?', '„Einfach oder hin und zurück?“'],
      ['—De ida y vuelta. Vuelvo el domingo por la tarde.', '„Hin und zurück. Ich komme am Sonntagnachmittag zurück.“'],
      ['—Hay un tren a las ocho y cuarto y otro a las once.', '„Es gibt einen Zug um Viertel nach acht und einen um elf.“'],
      ['—El de las ocho y cuarto. ¿Tengo que cambiar de tren?', '„Den um Viertel nach acht. Muss ich umsteigen?“'],
      ['—No, es directo. Sale del andén tres.', '„Nein, er fährt direkt. Er fährt von Gleis drei ab.“'],
      ['—Perfecto. ¿Puedo pagar con tarjeta?', '„Perfekt. Kann ich mit Karte zahlen?“'],
    ],
    words: { quería: 'ich hätte gern (höflich)', billete: 'Fahrkarte', ida: 'Hinfahrt', vuelta: 'Rückfahrt', vuelvo: 'ich komme zurück (volver)', cuarto: 'Viertel', cambiar: 'wechseln, umsteigen', directo: 'direkt', sale: 'fährt ab (salir)', andén: 'Gleis' },
  },
  {
    id: 'es-t04', lang: 'es', level: 'B1', title: 'Una tarde de lluvia',
    sentences: [
      ['Cuando salí del museo, estaba lloviendo a cántaros.', 'Als ich aus dem Museum kam, regnete es in Strömen.'],
      ['No llevaba paraguas, así que me refugié en una librería.', 'Ich hatte keinen Regenschirm dabei, also flüchtete ich mich in eine Buchhandlung.'],
      ['La dueña me ofreció un café mientras esperaba.', 'Die Besitzerin bot mir einen Kaffee an, während ich wartete.'],
      ['Empezamos a hablar y me recomendó una novela de un autor gallego.', 'Wir kamen ins Gespräch und sie empfahl mir einen Roman eines galicischen Autors.'],
      ['Me dijo que la había leído tres veces.', 'Sie sagte mir, sie habe ihn dreimal gelesen.'],
      ['Cuando por fin dejó de llover, compré el libro.', 'Als es endlich aufhörte zu regnen, kaufte ich das Buch.'],
      ['Ojalá todas las tardes de lluvia terminaran así.', 'Wenn doch alle Regennachmittage so enden würden.'],
    ],
    words: { 'cántaros': 'in Strömen (a cántaros)', llevaba: 'ich hatte dabei (llevar)', paraguas: 'Regenschirm', refugié: 'ich flüchtete mich', librería: 'Buchhandlung', dueña: 'Besitzerin', ofreció: 'bot an', esperaba: 'ich wartete', recomendó: 'empfahl', gallego: 'galicisch', 'había': 'hatte (Plusquamperfekt)', dejó: 'hörte auf (dejar de)', terminaran: 'enden würden (Subj. Imperf.)' },
  },
  {
    id: 'es-t05', lang: 'es', level: 'B1', title: 'La reserva perdida',
    sentences: [
      ['Al llegar al hotel, el recepcionista no encontraba nuestra reserva.', 'Bei der Ankunft im Hotel fand der Rezeptionist unsere Reservierung nicht.'],
      ['Le enseñé el correo de confirmación en el móvil.', 'Ich zeigte ihm die Bestätigungsmail auf dem Handy.'],
      ['—Lo siento mucho, ha habido un error con el sistema —nos explicó.', '„Das tut mir sehr leid, es gab einen Fehler im System“, erklärte er uns.'],
      ['Nos pidió que esperáramos unos minutos.', 'Er bat uns, ein paar Minuten zu warten.'],
      ['Al final nos dieron una habitación con vistas al mar sin coste adicional.', 'Am Ende bekamen wir ohne Aufpreis ein Zimmer mit Meerblick.'],
      ['A veces un pequeño problema se convierte en una buena sorpresa.', 'Manchmal wird aus einem kleinen Problem eine schöne Überraschung.'],
    ],
    words: { recepcionista: 'Rezeptionist', encontraba: 'fand (encontrar)', 'enseñé': 'ich zeigte', correo: 'E-Mail', 'móvil': 'Handy', 'habido': 'gegeben (haber)', 'pidió': 'bat', 'esperáramos': 'dass wir warten (Subj. Imperf.)', vistas: 'Aussicht', coste: 'Kosten', adicional: 'zusätzlich', convierte: 'wird zu (convertirse)', sorpresa: 'Überraschung' },
  },
  {
    id: 'es-t06', lang: 'es', level: 'B2', title: 'Turismo y vivienda',
    sentences: [
      ['En muchas ciudades españolas, el turismo se ha convertido en un tema de debate.', 'In vielen spanischen Städten ist der Tourismus zu einem Streitthema geworden.'],
      ['Por un lado, genera empleo y riqueza; por otro, encarece la vivienda.', 'Einerseits schafft er Arbeitsplätze und Wohlstand, andererseits verteuert er Wohnraum.'],
      ['Numerosos pisos del centro se alquilan ahora a turistas por días.', 'Zahlreiche Wohnungen im Zentrum werden inzwischen tageweise an Touristen vermietet.'],
      ['Los vecinos se quejan de que cada vez les resulta más difícil encontrar un alquiler asequible.', 'Die Anwohner beklagen, dass es für sie immer schwieriger wird, eine bezahlbare Mietwohnung zu finden.'],
      ['Algunos ayuntamientos han decidido limitar las nuevas licencias.', 'Einige Stadtverwaltungen haben beschlossen, neue Lizenzen zu begrenzen.'],
      ['Sin embargo, no está claro que estas medidas basten para resolver el problema.', 'Es ist jedoch nicht klar, ob diese Maßnahmen ausreichen, um das Problem zu lösen.'],
    ],
    words: { vivienda: 'Wohnraum', debate: 'Debatte', genera: 'erzeugt, schafft', empleo: 'Beschäftigung', riqueza: 'Wohlstand', encarece: 'verteuert', alquilan: 'werden vermietet', vecinos: 'Anwohner', quejan: 'beklagen sich', alquiler: 'Mietwohnung, Miete', asequible: 'bezahlbar', ayuntamientos: 'Stadtverwaltungen', medidas: 'Maßnahmen', basten: 'ausreichen (Subj.)' },
  },
  {
    id: 'en-t01', lang: 'en', level: 'C1', title: 'A follow-up email',
    sentences: [
      ['Hi Sarah, thanks for taking the time to meet with us yesterday.', 'Hallo Sarah, danke, dass du dir gestern Zeit für uns genommen hast.'],
      ['As promised, I have attached a brief summary of the key points we discussed.', 'Wie versprochen hänge ich eine kurze Zusammenfassung der wichtigsten Punkte an.'],
      ['We are keen to move forward, but we need to iron out a few details first.', 'Wir möchten gern weitermachen, müssen aber vorher noch ein paar Details klären.'],
      ['In particular, the timeline seems a little ambitious given the current workload.', 'Vor allem der Zeitplan wirkt angesichts der aktuellen Auslastung etwas ambitioniert.'],
      ['Would it be feasible to push the launch back by two weeks?', 'Wäre es machbar, den Start um zwei Wochen zu verschieben?'],
      ['Let me know what works for you, and I will set up a quick call.', 'Sag mir, was für dich passt, dann setze ich einen kurzen Call auf.'],
    ],
    words: { keen: 'sehr interessiert, erpicht', 'iron': 'iron out = ausbügeln, klären', timeline: 'Zeitplan', ambitious: 'ehrgeizig, ambitioniert', given: 'angesichts', workload: 'Arbeitslast', feasible: 'machbar', launch: 'Start, Einführung', 'push': 'push back = verschieben' },
  },
  {
    id: 'en-t02', lang: 'en', level: 'C1', title: 'Why we forget',
    sentences: [
      ['Most of what we learn fades surprisingly quickly unless we revisit it.', 'Das meiste, was wir lernen, verblasst erstaunlich schnell, wenn wir es nicht wiederholen.'],
      ['Psychologists call this the forgetting curve.', 'Psychologen nennen das die Vergessenskurve.'],
      ['The good news is that every successful recall makes the memory more durable.', 'Die gute Nachricht: Jedes erfolgreiche Abrufen macht die Erinnerung haltbarer.'],
      ['Rereading feels productive, yet it is far less effective than testing yourself.', 'Wiederlesen fühlt sich produktiv an, ist aber weit weniger wirksam, als sich selbst abzufragen.'],
      ['Spacing out your reviews over days and weeks pays off in the long run.', 'Wiederholungen über Tage und Wochen zu verteilen, zahlt sich auf lange Sicht aus.'],
      ['In other words, a little struggle now saves a lot of effort later.', 'Anders gesagt: Ein bisschen Mühe jetzt spart später viel Aufwand.'],
    ],
    words: { fades: 'verblasst', surprisingly: 'überraschend', revisit: 'wieder aufgreifen', recall: 'Abrufen, Erinnern', durable: 'dauerhaft, haltbar', rereading: 'Wiederlesen', yet: 'jedoch', spacing: 'spacing out = verteilen', 'pays': 'pays off = zahlt sich aus', struggle: 'Mühe, Anstrengung' },
  },
];
