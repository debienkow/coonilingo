import type { Pack, NoteSrc } from './types';

type D = [text: string, de: string, cloze: string, cue?: string, variants?: string[]];
const notes: NoteSrc[] = [];
function unit(id: string, level: string, topic: string, question: string, explain: string, drills: D[]) {
  notes.push({ id, kind: 'rule', level, topic, text: question, de: explain, cloze: '' });
  drills.forEach(([text, de, cloze, cue, cv], i) => notes.push({ id: `${id}-${i + 1}`, kind: 'drill', rule: id, level, topic, text, de, cloze, cue, clozeVariants: cv }));
}

// A1
unit('es-g01', 'A1', 'Artikel & Genus', 'Woran erkennst du, ob ein Nomen männlich oder weiblich ist?',
  `**el / la / los / las** = der/die/das im Singular und Plural.
- Endung **-o** meist männlich: el libro
- Endung **-a** meist weiblich: la casa
- Ausnahmen merken: **el** día, **el** problema, **el** mapa, **la** mano, **la** foto
- Endungen **-ción, -dad** sind weiblich: la estación, la ciudad`,
  [['La casa es grande.', 'Das Haus ist groß.', 'La', '(el/la)'],
   ['El problema es grave.', 'Das Problem ist ernst.', 'El', '(el/la)'],
   ['Me duele la mano.', 'Mir tut die Hand weh.', 'la', '(el/la)'],
   ['Los días son largos.', 'Die Tage sind lang.', 'Los', '(los/las)'],
   ['¿Dónde está la estación?', 'Wo ist der Bahnhof?', 'la', '(el/la)']]);

unit('es-g02', 'A1', 'ser', 'Wie konjugiert man „ser“ im Präsens?',
  `**ser** (sein – Identität, Herkunft, Beruf, Eigenschaften):
- yo **soy**, tú **eres**, él/ella/usted **es**
- nosotros **somos**, vosotros **sois**, ellos/ustedes **son**`,
  [['Yo soy alemán.', 'Ich bin Deutscher.', 'soy', '(ser)', ['soy']],
   ['¿De dónde eres?', 'Woher kommst du?', 'eres', '(ser)'],
   ['Nosotros somos amigos.', 'Wir sind Freunde.', 'somos', '(ser)'],
   ['Ellos son de Sevilla.', 'Sie sind aus Sevilla.', 'son', '(ser)'],
   ['Vosotros sois muy simpáticos.', 'Ihr seid sehr nett.', 'sois', '(ser)']]);

unit('es-g03', 'A1', 'estar', 'Wie konjugiert man „estar“ – und wofür benutzt man es?',
  `**estar** (sich befinden, Zustand): estoy, estás, **está**, estamos, estáis, están
- **Ort**: ¿Dónde está el baño?
- **Zustand / Gefühl**: Estoy cansado. La sopa está fría.
- **ser** dagegen für Identität und Eigenschaften: Es médico. Es alto.`,
  [['¿Dónde está el baño?', 'Wo ist die Toilette?', 'está', '(estar)'],
   ['Estoy cansado.', 'Ich bin müde.', 'Estoy', '(estar)'],
   ['Madrid está en el centro de España.', 'Madrid liegt in der Mitte Spaniens.', 'está', '(ser/estar)'],
   ['La sopa está caliente.', 'Die Suppe ist heiß.', 'está', '(ser/estar)'],
   ['Mi hermano es médico.', 'Mein Bruder ist Arzt.', 'es', '(ser/estar)']]);

unit('es-g04', 'A1', 'Präsens regelmäßig', 'Wie bildet man das Präsens von Verben auf -ar, -er, -ir?',
  `Stamm + Endung:
- **-ar** (hablar): hablo, hablas, habla, hablamos, habláis, hablan
- **-er** (comer): como, comes, come, comemos, coméis, comen
- **-ir** (vivir): vivo, vives, vive, vivimos, vivís, viven
Das Subjektpronomen (yo, tú …) lässt man meist weg.`,
  [['Vivo en Hamburgo.', 'Ich wohne in Hamburg.', 'Vivo', '(vivir)'],
   ['¿Bebes café?', 'Trinkst du Kaffee?', 'Bebes', '(beber)'],
   ['Hablamos un poco de español.', 'Wir sprechen ein bisschen Spanisch.', 'Hablamos', '(hablar)'],
   ['Ellos trabajan mucho.', 'Sie arbeiten viel.', 'trabajan', '(trabajar)'],
   ['¿Escribís muchos correos?', 'Schreibt ihr viele E-Mails?', 'Escribís', '(escribir)']]);

unit('es-g05', 'A1', 'hay oder está', 'Wann sagt man „hay“, wann „está/están“?',
  `- **hay** = es gibt (etwas Unbestimmtes, neu im Gespräch): Hay un banco cerca.
- **está / están** = befindet sich (etwas Bestimmtes, mit el/la): El banco está en la plaza.
- hay hat nur diese eine Form, auch im Plural.`,
  [['Hay un banco cerca de aquí.', 'Hier in der Nähe gibt es eine Bank.', 'Hay', '(hay/está)'],
   ['El banco está en la plaza.', 'Die Bank ist am Platz.', 'está', '(hay/está)'],
   ['¿Hay wifi en el hotel?', 'Gibt es WLAN im Hotel?', 'Hay', '(hay/está)'],
   ['¿Dónde están las toallas?', 'Wo sind die Handtücher?', 'están', '(hay/están)'],
   ['No hay leche en la nevera.', 'Im Kühlschrank ist keine Milch.', 'hay', '(hay/está)']]);

unit('es-g06', 'A1', 'Fragewörter', 'Welche Fragewörter gibt es – und was ist beim Schreiben wichtig?',
  `qué (was), quién (wer), dónde (wo), cuándo (wann), cómo (wie), cuánto (wie viel), por qué (warum), cuál (welche/r)
- Fragewörter tragen **immer einen Akzent**.
- Fragen stehen zwischen **¿ … ?**`,
  [['¿Cómo te llamas?', 'Wie heißt du?', 'Cómo', '(wie)'],
   ['¿Cuánto cuesta?', 'Wie viel kostet das?', 'Cuánto', '(wie viel)'],
   ['¿Dónde vives?', 'Wo wohnst du?', 'Dónde', '(wo)'],
   ['¿Cuándo es tu cumpleaños?', 'Wann hast du Geburtstag?', 'Cuándo', '(wann)'],
   ['¿Por qué no vienes?', 'Warum kommst du nicht?', 'Por qué', '(warum)']]);

unit('es-g07', 'A1', 'gustar', 'Wie funktioniert „gustar“?',
  `Das, was gefällt, ist das Subjekt:
- me / te / le / nos / os / les + **gusta** + Singular oder Infinitiv
- me / te … + **gustan** + Plural
- Betonung: **A mí** me gusta …, **A mi madre le** gusta …`,
  [['Me gusta el café.', 'Ich mag Kaffee.', 'gusta', '(gustar)'],
   ['Me gustan los gatos.', 'Ich mag Katzen.', 'gustan', '(gustar)'],
   ['¿Te gusta bailar?', 'Tanzt du gern?', 'gusta', '(gustar)'],
   ['A mi madre le encanta leer.', 'Meine Mutter liest sehr gern.', 'le', '(me/te/le)'],
   ['Nos gusta mucho Barcelona.', 'Barcelona gefällt uns sehr.', 'Nos', '(me/nos)']]);

unit('es-g08', 'A1', 'Adjektive', 'Wie passt man Adjektive an?',
  `Adjektive richten sich nach Genus und Zahl des Nomens und stehen meist **danach**:
- un coche blanc**o**, una casa blanc**a**, coches blanc**os**, casas blanc**as**
- Adjektive auf -e oder Konsonant haben nur Singular/Plural: grande → grandes, azul → azules`,
  [['Las casas son blancas.', 'Die Häuser sind weiß.', 'blancas', '(blanco)'],
   ['Es una ciudad muy bonita.', 'Es ist eine sehr schöne Stadt.', 'bonita', '(bonito)'],
   ['Mis amigos son simpáticos.', 'Meine Freunde sind nett.', 'simpáticos', '(simpático)'],
   ['La playa está llena.', 'Der Strand ist voll.', 'llena', '(lleno)'],
   ['Tengo dos perros pequeños.', 'Ich habe zwei kleine Hunde.', 'pequeños', '(pequeño)']]);

// A2
unit('es-g09', 'A2', 'Stammwechsel', 'Was passiert bei Verben mit Stammwechsel?',
  `Im betonten Stamm ändert sich der Vokal – **nicht** bei nosotros/vosotros:
- **e → ie**: cerrar → cierro, cierra … cerramos
- **o → ue**: poder → puedo, puede … podemos
- **e → i**: pedir → pido, pide … pedimos`,
  [['¿A qué hora cierra la tienda?', 'Wann schließt der Laden?', 'cierra', '(cerrar)'],
   ['No puedo dormir.', 'Ich kann nicht schlafen.', 'puedo', '(poder)'],
   ['Quiero un café.', 'Ich möchte einen Kaffee.', 'Quiero', '(querer)'],
   ['¿Qué pides tú?', 'Was bestellst du?', 'pides', '(pedir)'],
   ['Empezamos a las nueve.', 'Wir fangen um neun an.', 'Empezamos', '(empezar)']]);

unit('es-g10', 'A2', 'Unregelmäßige ich-Form', 'Welche Verben sind in der ich-Form unregelmäßig?',
  `Häufige Verben mit besonderer **yo**-Form:
- tener → **tengo**, hacer → **hago**, salir → **salgo**, poner → **pongo**
- saber → **sé**, conocer → **conozco**, ir → **voy**, dar → **doy**, ver → **veo**`,
  [['Tengo dos hermanos.', 'Ich habe zwei Geschwister.', 'Tengo', '(tener)'],
   ['Hago la cena a las nueve.', 'Ich mache das Abendessen um neun.', 'Hago', '(hacer)'],
   ['No sé dónde está.', 'Ich weiß nicht, wo es ist.', 'sé', '(saber)'],
   ['Voy al trabajo en metro.', 'Ich fahre mit der U-Bahn zur Arbeit.', 'Voy', '(ir)'],
   ['No conozco a nadie aquí.', 'Ich kenne hier niemanden.', 'conozco', '(conocer)']]);

unit('es-g11', 'A2', 'ir a + Infinitiv', 'Wie drückt man Pläne für die nahe Zukunft aus?',
  `**ir** (voy, vas, va, vamos, vais, van) + **a** + Infinitiv
- Mañana voy a llamar a mi madre.
- Va a llover. (Es wird gleich regnen.)`,
  [['Mañana vamos a visitar el museo.', 'Morgen besuchen wir das Museum.', 'vamos a', '(ir a – nosotros)'],
   ['¿Qué vas a hacer esta noche?', 'Was machst du heute Abend?', 'vas a', '(ir a – tú)'],
   ['Va a llover.', 'Es wird regnen.', 'Va a', '(ir a)'],
   ['Ellos van a cenar fuera.', 'Sie gehen auswärts essen.', 'van a', '(ir a – ellos)'],
   ['Voy a llamar a mi madre.', 'Ich rufe meine Mutter an.', 'Voy a', '(ir a – yo)']]);

unit('es-g12', 'A2', 'Pretérito perfecto', 'Wie bildet man das Perfekt – und wann benutzt man es?',
  `**haber** (he, has, ha, hemos, habéis, han) + Partizip (-ado / -ido)
- In Spanien für **heute, diese Woche, schon/noch nicht, je**: Hoy he trabajado mucho.
- Unregelmäßig: hecho, dicho, visto, escrito, puesto, vuelto, abierto, roto`,
  [['Hoy he trabajado mucho.', 'Heute habe ich viel gearbeitet.', 'he trabajado', '(trabajar – yo)'],
   ['¿Has visto la película?', 'Hast du den Film gesehen?', 'Has visto', '(ver – tú)'],
   ['Esta semana hemos salido dos veces.', 'Diese Woche sind wir zweimal ausgegangen.', 'hemos salido', '(salir – nosotros)'],
   ['Todavía no han pagado la cuenta.', 'Sie haben die Rechnung noch nicht bezahlt.', 'han pagado', '(pagar – ellos)'],
   ['¿Qué has dicho?', 'Was hast du gesagt?', 'has dicho', '(decir – tú)']]);

unit('es-g13', 'A2', 'Indefinido regelmäßig', 'Wie bildet man das Indefinido regelmäßiger Verben?',
  `Für abgeschlossene Handlungen (ayer, el lunes, en 2020):
- **-ar**: hablé, hablaste, habló, hablamos, hablasteis, hablaron
- **-er/-ir**: comí, comiste, comió, comimos, comisteis, comieron
- Achte auf die Akzente: hablo (ich spreche) ≠ habló (er sprach)`,
  [['Ayer cené con mis amigos.', 'Gestern habe ich mit meinen Freunden zu Abend gegessen.', 'cené', '(cenar – yo)'],
   ['El lunes llegamos a Madrid.', 'Am Montag sind wir in Madrid angekommen.', 'llegamos', '(llegar – nosotros)'],
   ['¿Viste el partido?', 'Hast du das Spiel gesehen?', 'Viste', '(ver – tú)'],
   ['Ella nació en 2010.', 'Sie wurde 2010 geboren.', 'nació', '(nacer)'],
   ['Vendieron la casa el año pasado.', 'Sie haben das Haus letztes Jahr verkauft.', 'Vendieron', '(vender – ellos)']]);

unit('es-g14', 'A2', 'Indefinido unregelmäßig', 'Welche Indefinido-Formen sind unregelmäßig?',
  `Wichtige Formen (ohne Akzent!):
- ir / ser → **fui**, fuiste, fue, fuimos, fuisteis, fueron
- estar → **estuve**, tener → **tuve**, hacer → **hice** (él **hizo**)
- poder → **pude**, decir → **dije**, venir → **vine**, querer → **quise**`,
  [['Ayer fui al cine.', 'Gestern bin ich ins Kino gegangen.', 'fui', '(ir – yo)'],
   ['Estuvimos una semana en Málaga.', 'Wir waren eine Woche in Málaga.', 'Estuvimos', '(estar – nosotros)'],
   ['No tuve tiempo.', 'Ich hatte keine Zeit.', 'tuve', '(tener – yo)'],
   ['¿Qué hiciste el fin de semana?', 'Was hast du am Wochenende gemacht?', 'hiciste', '(hacer – tú)'],
   ['Me lo dijo ayer.', 'Er hat es mir gestern gesagt.', 'dijo', '(decir – él)']]);

unit('es-g15', 'A2', 'Imperfecto', 'Wie bildet man das Imperfecto – und wofür?',
  `**-ar**: -aba (hablaba), **-er/-ir**: -ía (comía, vivía)
Unregelmäßig nur: ser (era), ir (iba), ver (veía)
- Gewohnheiten: De niño iba a la playa.
- Beschreibungen / Hintergrund: Hacía sol. Eran las diez.`,
  [['De niño vivía en un pueblo.', 'Als Kind habe ich in einem Dorf gewohnt.', 'vivía', '(vivir – yo)'],
   ['Siempre íbamos a la playa en verano.', 'Im Sommer sind wir immer an den Strand gefahren.', 'íbamos', '(ir – nosotros)'],
   ['Eran las diez de la noche.', 'Es war zehn Uhr abends.', 'Eran', '(ser)'],
   ['Antes no me gustaba el pescado.', 'Früher mochte ich keinen Fisch.', 'gustaba', '(gustar)'],
   ['Hacía mucho frío.', 'Es war sehr kalt.', 'Hacía', '(hacer)']]);

unit('es-g16', 'A2', 'Objektpronomen', 'Welche Objektpronomen gibt es – und wo stehen sie?',
  `- direkt (wen/was): **lo, la, los, las** – ¿El libro? Lo tengo.
- indirekt (wem): **le, les** – Le escribo a Ana.
- me, te, nos, os für beide
- Stellung: **vor** dem konjugierten Verb, **angehängt** an Infinitiv und Imperativ.`,
  [['¿El libro? Ya lo he leído.', 'Das Buch? Das habe ich schon gelesen.', 'lo', '(lo/la)'],
   ['¿Y esa serie? No la he visto.', 'Und diese Serie? Die habe ich nicht gesehen.', 'la', '(lo/la)'],
   ['Le escribo un mensaje a Ana.', 'Ich schreibe Ana eine Nachricht.', 'Le', '(la/le)'],
   ['¿Y las llaves? Las tengo yo.', 'Und die Schlüssel? Die habe ich.', 'Las', '(los/las)'],
   ['¿Me ayudas, por favor?', 'Hilfst du mir bitte?', 'Me', '(mir)']]);

unit('es-g17', 'A2', 'Reflexive Verben', 'Wie funktionieren reflexive Verben?',
  `me, te, se, nos, os, se + Verb:
- levantarse: **me** levanto, **te** levantas, **se** levanta …
- Typisch: llamarse, ducharse, acostarse (o→ue), quedarse, irse`,
  [['Me levanto a las siete.', 'Ich stehe um sieben auf.', 'Me', '(reflexiv)'],
   ['¿Cómo te llamas?', 'Wie heißt du?', 'te', '(reflexiv)'],
   ['Nos bañamos en el mar.', 'Wir baden im Meer.', 'bañamos', '(bañarse – nosotros)'],
   ['Ella se acuesta temprano.', 'Sie geht früh ins Bett.', 'acuesta', '(acostarse)'],
   ['¿A qué hora os levantáis?', 'Wann steht ihr auf?', 'levantáis', '(levantarse – vosotros)']]);

unit('es-g18', 'A2', 'Vergleiche', 'Wie vergleicht man im Spanischen?',
  `- **más / menos** + Adjektiv + **que**: más grande que
- **tan** + Adjektiv + **como**: tan alto como
- Unregelmäßig: bueno → **mejor**, malo → **peor**
- Superlativ: **el más** caro **de** la ciudad`,
  [['Madrid es más grande que Sevilla.', 'Madrid ist größer als Sevilla.', 'más', '(größer)'],
   ['Este hotel es mejor que el otro.', 'Dieses Hotel ist besser als das andere.', 'mejor', '(bueno)'],
   ['Ana es tan alta como yo.', 'Ana ist so groß wie ich.', 'tan', '(so … wie)'],
   ['Hoy hace menos calor que ayer.', 'Heute ist es weniger heiß als gestern.', 'menos', '(weniger)'],
   ['Es el restaurante más caro de la ciudad.', 'Es ist das teuerste Restaurant der Stadt.', 'más caro de', '(das teuerste)']]);

// B1
unit('es-g19', 'B1', 'Indefinido oder Imperfecto', 'Wie unterscheidest du Indefinido und Imperfecto im Erzählen?',
  `- **Indefinido** = Handlung, Ereignis, abgeschlossen (was passierte?)
- **Imperfecto** = Hintergrund, Beschreibung, laufende Handlung (wie war es?)
- Estábamos cenando (Hintergrund) cuando **se fue** la luz (Ereignis).`,
  [['Cuando era pequeño, vivía en Bilbao.', 'Als ich klein war, wohnte ich in Bilbao.', 'era', '(ser)'],
   ['Ayer vi a Ana en el mercado.', 'Gestern habe ich Ana auf dem Markt gesehen.', 'vi', '(ver – yo)'],
   ['Estábamos cenando cuando se fue la luz.', 'Wir aßen gerade zu Abend, als der Strom ausfiel.', 'se fue', '(irse)'],
   ['El año pasado viajamos a Cuba.', 'Letztes Jahr sind wir nach Kuba gereist.', 'viajamos', '(viajar – nosotros)'],
   ['Hacía sol y la gente estaba en la calle.', 'Die Sonne schien und die Leute waren auf der Straße.', 'estaba', '(estar)']]);

unit('es-g20', 'B1', 'Subjuntivo – Bildung', 'Wie bildet man den Subjuntivo Präsens?',
  `yo-Form Präsens ohne -o + „Gegenvokal“:
- **-ar → -e**: hablar → hable, hables, hable …
- **-er/-ir → -a**: comer → coma, vivir → viva
- Unregelmäßigkeiten der yo-Form bleiben: tengo → **tenga**, vengo → **venga**, hago → **haga**
- Ganz unregelmäßig: ser → sea, ir → vaya, estar → esté, haber → haya, saber → sepa`,
  [['Espero que estés bien.', 'Ich hoffe, es geht dir gut.', 'estés', '(estar – tú)'],
   ['Quiero que vengas conmigo.', 'Ich möchte, dass du mitkommst.', 'vengas', '(venir – tú)'],
   ['Es importante que lleguemos temprano.', 'Es ist wichtig, dass wir früh ankommen.', 'lleguemos', '(llegar – nosotros)'],
   ['Ojalá haga sol mañana.', 'Hoffentlich scheint morgen die Sonne.', 'haga', '(hacer)'],
   ['No creo que tenga razón.', 'Ich glaube nicht, dass er recht hat.', 'tenga', '(tener – él)']]);

unit('es-g21', 'B1', 'Subjuntivo – Auslöser', 'Wann steht der Subjuntivo?',
  `Wenn der Nebensatz **nicht als Tatsache** gemeint ist:
- Wunsch/Aufforderung: Quiero que …
- Gefühl/Bewertung: Me alegro de que …, Es mejor que …
- Zweifel/Verneinung von Meinung: No creo que …, Dudo que …
- **cuando** + Zukunft, **para que**
Aber: **Creo que** + Indikativ!`,
  [['Me alegro de que estés aquí.', 'Ich freue mich, dass du da bist.', 'estés', '(estar – tú)'],
   ['Cuando llegue a casa, te llamo.', 'Wenn ich zu Hause bin, rufe ich dich an.', 'llegue', '(llegar – yo)'],
   ['Te lo explico para que lo entiendas.', 'Ich erkläre es dir, damit du es verstehst.', 'entiendas', '(entender – tú)'],
   ['Creo que tienes razón.', 'Ich glaube, du hast recht.', 'tienes', '(tener – tú)'],
   ['Dudo que esté abierto.', 'Ich bezweifle, dass geöffnet ist.', 'esté', '(estar)']]);

unit('es-g22', 'B1', 'Imperativ', 'Wie bildet man den Imperativ (bejaht und verneint)?',
  `- **tú bejaht** = 3. Person Präsens: habla, come; unregelmäßig: ven, ten, haz, pon, sal, di, ve
- **usted** = Subjuntivo: hable, cierre, venga
- **verneint** immer Subjuntivo: no hables, no vengas
- Pronomen: bejaht angehängt (dímelo), verneint davor (no me lo digas)`,
  [['¡Ven aquí!', 'Komm her!', 'Ven', '(venir – tú)'],
   ['Cierre la puerta, por favor.', 'Schließen Sie bitte die Tür.', 'Cierre', '(cerrar – usted)'],
   ['No hables tan rápido.', 'Sprich nicht so schnell.', 'hables', '(hablar – tú, verneint)'],
   ['¡Ten cuidado!', 'Pass auf!', 'Ten', '(tener – tú)'],
   ['No se preocupe.', 'Machen Sie sich keine Sorgen.', 'preocupe', '(preocuparse – usted)']]);

unit('es-g23', 'B1', 'Doppelte Pronomen', 'Was passiert, wenn zwei Objektpronomen zusammentreffen?',
  `Reihenfolge: **indirekt vor direkt** (me lo, te la, nos los …)
- **le/les + lo/la/los/las → se lo, se la …**
- ¿Le das el regalo? – Sí, **se lo** doy.`,
  [['¿Le das el regalo a Pedro? Sí, se lo doy.', 'Gibst du Pedro das Geschenk? Ja, ich gebe es ihm.', 'se lo', '(ihm + es)'],
   ['¿Me pasas la sal? Ahora te la paso.', 'Gibst du mir das Salz? Ich gebe es dir gleich.', 'te la', '(dir + es)'],
   ['¿Nos enseñas las fotos? Sí, os las enseño.', 'Zeigst du uns die Fotos? Ja, ich zeige sie euch.', 'os las', '(euch + sie)'],
   ['¿Les has dado las llaves? Sí, se las he dado.', 'Hast du ihnen die Schlüssel gegeben? Ja, habe ich.', 'se las', '(ihnen + sie)'],
   ['¿El libro? Dámelo, por favor.', 'Das Buch? Gib es mir, bitte.', 'Dámelo', '(dar – tú + mir + es)']]);

unit('es-g24', 'B1', 'por oder para', 'Wann „por“, wann „para“?',
  `- **para**: Ziel, Zweck, Empfänger, Frist, Richtung – para ti, para viajar, para el lunes
- **por**: Grund, Austausch/Preis, Weg (durch), ungefähre Zeit, Dank – gracias por, por la tarde, por el parque`,
  [['Este café es para ti.', 'Dieser Kaffee ist für dich.', 'para', '(por/para)'],
   ['Paseamos por el parque.', 'Wir spazieren durch den Park.', 'por', '(por/para)'],
   ['Gracias por todo.', 'Danke für alles.', 'por', '(por/para)'],
   ['Estudio español para viajar.', 'Ich lerne Spanisch, um zu reisen.', 'para', '(por/para)'],
   ['Te llamo por la tarde.', 'Ich rufe dich am Nachmittag an.', 'por', '(por/para)']]);

unit('es-g25', 'B1', 'Futur & Konditional', 'Wie bildet man Futur und Konditional?',
  `Infinitiv + Endung:
- **Futur**: -é, -ás, -á, -emos, -éis, -án (hablaré)
- **Konditional**: -ía, -ías, -ía … (hablaría)
- Unregelmäßige Stämme: tendr-, har-, podr-, saldr-, vendr-, dir-, querr-, sabr-
- Futur auch für **Vermutungen**: ¿Dónde estarán mis gafas?`,
  [['Mañana hará calor.', 'Morgen wird es heiß.', 'hará', '(hacer)'],
   ['¿Dónde estarán mis gafas?', 'Wo sind wohl meine Brillen?', 'estarán', '(estar – Vermutung)'],
   ['Yo en tu lugar no lo haría.', 'An deiner Stelle würde ich es nicht tun.', 'haría', '(hacer)'],
   ['¿Podrías ayudarme?', 'Könntest du mir helfen?', 'Podrías', '(poder – tú)'],
   ['El año que viene iremos a Perú.', 'Nächstes Jahr fahren wir nach Peru.', 'iremos', '(ir – nosotros)']]);

// B2
unit('es-g26', 'B2', 'Subjuntivo Imperfekt', 'Wie bildet man den Subjuntivo Imperfekt – und wofür?',
  `3. Person Plural Indefinido ohne -ron + **-ra**: tuvieron → **tuviera**, fueron → **fuera**
- Irreale Bedingung: **Si tuviera** tiempo, **viajaría** más.
- Nach Vergangenheit im Hauptsatz: Me pidió que **llegara** antes.
- Ojalá + Imperfekt = unwahrscheinlicher Wunsch`,
  [['Si tuviera tiempo, viajaría más.', 'Wenn ich Zeit hätte, würde ich mehr reisen.', 'tuviera', '(tener – yo)'],
   ['Si fuera rico, no trabajaría.', 'Wenn ich reich wäre, würde ich nicht arbeiten.', 'fuera', '(ser – yo)'],
   ['Me pidió que llegara antes.', 'Er bat mich, früher zu kommen.', 'llegara', '(llegar – yo)'],
   ['Ojalá estuvieras aquí.', 'Wärst du doch hier.', 'estuvieras', '(estar – tú)'],
   ['Si pudiéramos, nos quedaríamos más tiempo.', 'Wenn wir könnten, würden wir länger bleiben.', 'pudiéramos', '(poder – nosotros)']]);

unit('es-g27', 'B2', 'Plusquamperfekt', 'Wie bildet man das Pluscuamperfecto?',
  `**había, habías, había, habíamos, habíais, habían** + Partizip
- Vorvergangenheit: Cuando llegué, el tren ya **había salido**.`,
  [['Cuando llegué, el tren ya había salido.', 'Als ich ankam, war der Zug schon abgefahren.', 'había salido', '(salir)'],
   ['Nunca había comido paella.', 'Ich hatte noch nie Paella gegessen.', 'había comido', '(comer – yo)'],
   ['Me dijo que ya lo había hecho.', 'Er sagte mir, er habe es schon gemacht.', 'había hecho', '(hacer – él)'],
   ['¿Habías estado antes en España?', 'Warst du vorher schon in Spanien gewesen?', 'Habías estado', '(estar – tú)'],
   ['Cuando llamaste, ya habíamos cenado.', 'Als du anriefst, hatten wir schon gegessen.', 'habíamos cenado', '(cenar – nosotros)']]);

unit('es-g28', 'B2', 'Passiv & se', 'Wie drückt man Passiv und „man“ aus?',
  `- **Passiv mit ser**: El museo **fue construido** en 1990. (eher schriftlich)
- **se pasivo/impersonal** (sehr häufig): **Se habla** inglés. **Se venden** pisos.
- Das Verb richtet sich nach dem Nomen: se vende**n** pisos.`,
  [['El museo fue construido en 1990.', 'Das Museum wurde 1990 gebaut.', 'fue', '(ser)'],
   ['Aquí se habla inglés.', 'Hier spricht man Englisch.', 'se habla', '(hablar – man)'],
   ['Se venden pisos.', 'Wohnungen zu verkaufen.', 'Se venden', '(vender – man)'],
   ['La carta fue escrita por el director.', 'Der Brief wurde vom Direktor geschrieben.', 'escrita', '(escribir)'],
   ['En España se cena tarde.', 'In Spanien isst man spät zu Abend.', 'se cena', '(cenar – man)']]);

unit('es-g29', 'B2', 'Relativsätze', 'Welche Relativpronomen gibt es?',
  `- **que**: Standard für Personen und Sachen – el chico que conocí
- **quien**: Personen nach Präposition – la persona con quien hablé
- **donde**: Ort – la casa donde nací
- **lo que**: das, was – No entiendo lo que dices.
- **el/la que** nach Präposition – el libro del que te hablé`,
  [['El chico que conocí ayer es francés.', 'Der Junge, den ich gestern kennengelernt habe, ist Franzose.', 'que', '(Relativpronomen)'],
   ['Esta es la casa donde nací.', 'Das ist das Haus, in dem ich geboren wurde.', 'donde', '(wo)'],
   ['No entiendo lo que dices.', 'Ich verstehe nicht, was du sagst.', 'lo que', '(das, was)'],
   ['La persona con quien hablé era muy amable.', 'Die Person, mit der ich gesprochen habe, war sehr nett.', 'quien', '(Person)'],
   ['Es el libro del que te hablé.', 'Das ist das Buch, von dem ich dir erzählt habe.', 'del que', '(von dem)']]);

unit('es-g30', 'B2', 'Indirekte Rede', 'Was ändert sich in der indirekten Rede?',
  `Steht das Einleitungsverb in der Vergangenheit, „rücken“ die Zeiten:
- presente → imperfecto: „Estoy cansado.“ → Dijo que **estaba** cansado.
- futuro → condicional: „Vendré.“ → Dijo que **vendría**.
- indefinido/perfecto → pluscuamperfecto
- Aufforderung → Subjuntivo Imperfekt: Me dijo que lo **llamara**.`,
  [['Dijo que estaba cansado.', 'Er sagte, er sei müde.', 'estaba', '(estar)'],
   ['Dijo que vendría al día siguiente.', 'Er sagte, er komme am nächsten Tag.', 'vendría', '(venir)'],
   ['Me preguntó si quería café.', 'Sie fragte mich, ob ich Kaffee wolle.', 'quería', '(querer – yo)'],
   ['Me dijo que lo llamara.', 'Er sagte mir, ich solle ihn anrufen.', 'llamara', '(llamar – yo)'],
   ['Contó que ya lo había visto.', 'Sie erzählte, sie habe es schon gesehen.', 'había visto', '(ver)']]);

// C1
unit('es-g31', 'C1', 'Irreale Vergangenheit', 'Wie drückt man irreale Bedingungen in der Vergangenheit aus?',
  `**Si + hubiera** + Partizip, **habría** (oder hubiera) + Partizip
- Si lo **hubiera sabido**, te lo **habría dicho**.
- Ojalá + hubiera + Partizip = Bedauern über Vergangenes`,
  [['Si lo hubiera sabido, te lo habría dicho.', 'Hätte ich es gewusst, hätte ich es dir gesagt.', 'hubiera sabido', '(saber – yo)'],
   ['Si hubiéramos salido antes, no habríamos perdido el tren.', 'Wären wir früher losgegangen, hätten wir den Zug nicht verpasst.', 'habríamos perdido', '(perder – nosotros)'],
   ['Ojalá no hubieras dicho eso.', 'Hättest du das bloß nicht gesagt.', 'hubieras dicho', '(decir – tú)'],
   ['Me habría gustado que vinieras.', 'Ich hätte mich gefreut, wenn du gekommen wärst.', 'vinieras', '(venir – tú)'],
   ['Si me hubieras avisado, habría ido.', 'Hättest du mir Bescheid gesagt, wäre ich gegangen.', 'hubieras avisado', '(avisar – tú)']]);

unit('es-g32', 'C1', 'Konzessiv & Konnektoren', 'Wie verwendet man „aunque“, „a pesar de“ und „sin embargo“?',
  `- **aunque + Indikativ**: Tatsache – Aunque **estaba** cansado, fui.
- **aunque + Subjuntivo**: Möglichkeit/egal ob – Aunque **llueva**, saldremos.
- **a pesar de (que)** = trotz/obwohl; **sin embargo** = jedoch (Satzverbindung)`,
  [['Aunque llueva, saldremos.', 'Auch wenn es regnen sollte, gehen wir raus.', 'llueva', '(llover)'],
   ['Aunque estaba cansado, fui a la fiesta.', 'Obwohl ich müde war, bin ich zur Party gegangen.', 'estaba', '(estar – yo)'],
   ['Es caro; sin embargo, lo compraré.', 'Es ist teuer; trotzdem werde ich es kaufen.', 'sin embargo', '(jedoch)'],
   ['A pesar de que hacía frío, salimos.', 'Obwohl es kalt war, gingen wir raus.', 'A pesar de que', '(obwohl)'],
   ['Por mucho que insistas, no iré.', 'So sehr du auch drängst, ich gehe nicht.', 'insistas', '(insistir – tú)']]);

unit('es-g33', 'C1', 'Verbalperiphrasen', 'Welche Verbalperiphrasen sollte man kennen?',
  `- **llevar** + Zeit + Gerundium: Llevo dos años viviendo aquí.
- **acabar de** + Inf. = gerade getan haben
- **volver a** + Inf. = wieder tun
- **dejar de** + Inf. = aufhören
- **ponerse a** + Inf. = anfangen (plötzlich)`,
  [['Llevo dos años viviendo aquí.', 'Ich wohne seit zwei Jahren hier.', 'Llevo', '(llevar)'],
   ['Acabo de llegar.', 'Ich bin gerade angekommen.', 'Acabo de', '(gerade)'],
   ['Ha vuelto a llover.', 'Es hat wieder angefangen zu regnen.', 'vuelto a', '(volver a)'],
   ['He dejado de fumar.', 'Ich habe aufgehört zu rauchen.', 'dejado de', '(dejar de)'],
   ['De repente se puso a llorar.', 'Plötzlich fing sie an zu weinen.', 'se puso a', '(ponerse a)']]);

export const esGrammatik: Pack = { id: 'es-grammatik', lang: 'es', title: 'Grammatik A1–C1', level: 'A1–C1', version: 1, notes };
