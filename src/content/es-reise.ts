import type { Pack, NoteSrc } from './types';

const raw: Pack = {
  id: 'es-reise',
  lang: 'es',
  title: 'Reise-Alltag Spanien',
  level: 'A1–B1',
  version: 3,
  notes: [
    // Ankommen & unterwegs
    { id: 'es-r001', topic: 'Ankommen', text: '¿Dónde está la parada de taxis?', de: 'Wo ist der Taxistand?', cloze: 'la parada de taxis' },
    { id: 'es-r002', topic: 'Ankommen', text: 'Quisiera un billete de ida y vuelta a Sevilla.', de: 'Ich hätte gern eine Hin- und Rückfahrkarte nach Sevilla.', cloze: 'de ida y vuelta', variants: ['Quería un billete de ida y vuelta a Sevilla.', 'Querría un billete de ida y vuelta a Sevilla.'], hint: '„Quisiera“ ist die höfliche Form von „quiero“.' },
    { id: 'es-r003', topic: 'Ankommen', text: '¿A qué hora sale el próximo tren a Madrid?', de: 'Wann fährt der nächste Zug nach Madrid?', cloze: 'sale', variants: ['¿Cuándo sale el próximo tren a Madrid?', '¿A qué hora sale el siguiente tren a Madrid?'], hint: '„salir“ = abfahren (Zug, Bus, Flug).' },
    { id: 'es-r004', topic: 'Ankommen', text: '¿De qué andén sale el tren?', de: 'Von welchem Gleis fährt der Zug ab?', cloze: 'andén', variants: ['¿De qué vía sale el tren?'], clozeVariants: [] },
    { id: 'es-r005', topic: 'Ankommen', text: 'Mi maleta no ha llegado.', de: 'Mein Koffer ist nicht angekommen.', cloze: 'no ha llegado', hint: 'In Spanien nimmt man für gerade Geschehenes meist das Perfekt (he/ha + Partizip).' },
    { id: 'es-r006', topic: 'Ankommen', text: 'He perdido el vuelo de conexión.', de: 'Ich habe meinen Anschlussflug verpasst.', cloze: 'He perdido', variants: ['He perdido mi vuelo de conexión.', 'He perdido la conexión.'], hint: '„perder“ = verlieren, aber auch: einen Zug/Flug verpassen.' },
    { id: 'es-r007', topic: 'Ankommen', text: '¿Este autobús va al centro?', de: 'Fährt dieser Bus ins Zentrum?', cloze: 'va al centro', hint: 'a + el = al' },
    { id: 'es-r008', topic: 'Ankommen', text: '¿Cuánto cuesta el billete de metro?', de: 'Wie viel kostet die U-Bahn-Fahrkarte?', cloze: 'Cuánto cuesta', variants: ['¿Cuánto vale el billete de metro?'] },
    { id: 'es-r009', topic: 'Ankommen', text: 'Tengo una reserva a nombre de Schmidt.', de: 'Ich habe eine Reservierung auf den Namen Schmidt.', cloze: 'a nombre de' },
    { id: 'es-r010', topic: 'Ankommen', text: '¿Podría ayudarme con la maleta?', de: 'Könnten Sie mir mit dem Koffer helfen?', cloze: 'Podría ayudarme', variants: ['¿Me podría ayudar con la maleta?'], hint: 'Konditional „podría“ = höflich „könnten Sie“.' },

    // Unterkunft
    { id: 'es-r011', topic: 'Unterkunft', text: '¿A qué hora es el desayuno?', de: 'Um wie viel Uhr gibt es Frühstück?', cloze: 'el desayuno' },
    { id: 'es-r012', topic: 'Unterkunft', text: 'La habitación no tiene agua caliente.', de: 'Das Zimmer hat kein warmes Wasser.', cloze: 'agua caliente', variants: ['En la habitación no hay agua caliente.'] },
    { id: 'es-r013', topic: 'Unterkunft', text: '¿Puedo dejar el equipaje aquí hasta las cinco?', de: 'Kann ich das Gepäck bis fünf Uhr hier lassen?', cloze: 'dejar el equipaje', variants: ['¿Puedo dejar aquí el equipaje hasta las cinco?', '¿Puedo dejar las maletas aquí hasta las cinco?'] },
    { id: 'es-r014', topic: 'Unterkunft', text: '¿Cuál es la contraseña del wifi?', de: 'Wie lautet das WLAN-Passwort?', cloze: 'la contraseña', variants: ['¿Cuál es la clave del wifi?'], clozeVariants: ['la clave'] },
    { id: 'es-r015', topic: 'Unterkunft', text: 'El aire acondicionado no funciona.', de: 'Die Klimaanlage funktioniert nicht.', cloze: 'no funciona' },
    { id: 'es-r016', topic: 'Unterkunft', text: '¿Hasta qué hora hay que dejar la habitación?', de: 'Bis wann muss man das Zimmer räumen?', cloze: 'hay que dejar', variants: ['¿A qué hora hay que dejar la habitación?'], hint: '„hay que“ + Infinitiv = man muss.' },
    { id: 'es-r017', topic: 'Unterkunft', text: 'Quisiera una habitación doble para tres noches.', de: 'Ich hätte gern ein Doppelzimmer für drei Nächte.', cloze: 'una habitación doble', variants: ['Querría una habitación doble para tres noches.', 'Quería una habitación doble para tres noches.'] },
    { id: 'es-r018', topic: 'Unterkunft', text: '¿Me puede despertar a las siete?', de: 'Können Sie mich um sieben wecken?', cloze: 'despertar', variants: ['¿Puede despertarme a las siete?'] },

    // Essen & Trinken
    { id: 'es-r019', topic: 'Essen', text: '¿Tienen mesa para dos?', de: 'Haben Sie einen Tisch für zwei?', cloze: 'mesa para dos', variants: ['¿Tienen una mesa para dos?', '¿Hay mesa para dos?'] },
    { id: 'es-r020', topic: 'Essen', text: 'La cuenta, por favor.', de: 'Die Rechnung, bitte.', cloze: 'La cuenta', variants: ['¿Nos trae la cuenta, por favor?'] },
    { id: 'es-r021', topic: 'Essen', text: '¿Qué me recomienda?', de: 'Was empfehlen Sie mir?', cloze: 'recomienda', hint: 'recomendar: e → ie (recomiendo, recomienda).' },
    { id: 'es-r022', topic: 'Essen', text: 'Para mí, el menú del día.', de: 'Für mich das Tagesmenü.', cloze: 'el menú del día' },
    { id: 'es-r023', topic: 'Essen', text: 'Soy alérgico a los frutos secos.', de: 'Ich bin allergisch gegen Nüsse.', cloze: 'alérgico a', variants: ['Soy alérgica a los frutos secos.', 'Tengo alergia a los frutos secos.'], clozeVariants: ['alérgica a'] },
    { id: 'es-r024', topic: 'Essen', text: '¿Me pone una caña, por favor?', de: 'Ein kleines Bier vom Fass, bitte.', cloze: 'Me pone', variants: ['Una caña, por favor.', '¿Me pones una caña, por favor?'], hint: '„¿Me pone…?“ ist in Spanien die typische Art, an der Bar zu bestellen. „Caña“ = kleines Bier vom Fass.' },
    { id: 'es-r025', topic: 'Essen', text: '¿Se puede pagar con tarjeta?', de: 'Kann man mit Karte zahlen?', cloze: 'con tarjeta', variants: ['¿Puedo pagar con tarjeta?'] },
    { id: 'es-r026', topic: 'Essen', text: 'Está buenísimo.', de: 'Das ist super lecker.', cloze: 'buenísimo', variants: ['Está riquísimo.'], clozeVariants: ['riquísimo'], hint: '-ísimo verstärkt: bueno → buenísimo.' },
    { id: 'es-r027', topic: 'Essen', text: '¿Está incluido el pan?', de: 'Ist das Brot inbegriffen?', cloze: 'incluido', variants: ['¿El pan está incluido?'] },
    { id: 'es-r028', topic: 'Essen', text: 'Un café con leche y una tostada con tomate, por favor.', de: 'Einen Milchkaffee und einen Toast mit Tomate, bitte.', cloze: 'una tostada' },
    { id: 'es-r029', topic: 'Essen', text: 'Sin hielo, por favor.', de: 'Ohne Eis, bitte.', cloze: 'Sin hielo', hint: '„hielo“ = Eiswürfel; Speiseeis heißt „helado“.' },
    { id: 'es-r030', topic: 'Essen', text: '¿Tienen platos vegetarianos?', de: 'Haben Sie vegetarische Gerichte?', cloze: 'platos vegetarianos', variants: ['¿Hay platos vegetarianos?'] },
    { id: 'es-r031', topic: 'Essen', text: '¿Me lo pone para llevar?', de: 'Können Sie mir das zum Mitnehmen einpacken?', cloze: 'para llevar', variants: ['¿Me lo pone para llevar, por favor?'] },
    { id: 'es-r032', topic: 'Essen', text: 'Todavía no hemos decidido.', de: 'Wir haben uns noch nicht entschieden.', cloze: 'Todavía no', variants: ['Aún no hemos decidido.'], clozeVariants: ['Aún no'] },

    // Einkaufen
    { id: 'es-r033', topic: 'Einkaufen', text: 'Solo estoy mirando, gracias.', de: 'Ich schaue mich nur um, danke.', cloze: 'estoy mirando', hint: 'estar + Gerundium = gerade dabei sein.' },
    { id: 'es-r034', topic: 'Einkaufen', text: '¿Lo tiene en otra talla?', de: 'Haben Sie das in einer anderen Größe?', cloze: 'otra talla', hint: 'Kein „una“ vor „otra“: en otra talla.' },
    { id: 'es-r035', topic: 'Einkaufen', text: '¿Puedo probármelo?', de: 'Kann ich es anprobieren?', cloze: 'probármelo', variants: ['¿Me lo puedo probar?'], hint: 'Pronomen hängen am Infinitiv: probar + me + lo → Akzent auf „á“.' },
    { id: 'es-r036', topic: 'Einkaufen', text: 'Es un poco caro.', de: 'Es ist ein bisschen teuer.', cloze: 'un poco' },
    { id: 'es-r037', topic: 'Einkaufen', text: '¿Me da una bolsa, por favor?', de: 'Können Sie mir bitte eine Tüte geben?', cloze: 'una bolsa', variants: ['¿Me puede dar una bolsa, por favor?'] },
    { id: 'es-r038', topic: 'Einkaufen', text: 'Me llevo este.', de: 'Ich nehme diesen.', cloze: 'Me llevo', variants: ['Me quedo con este.'], hint: '„llevarse“ = (beim Kauf) nehmen.' },
    { id: 'es-r039', topic: 'Einkaufen', text: '¿A qué hora cierran?', de: 'Wann schließen Sie?', cloze: 'cierran', hint: 'cerrar: e → ie (cierro, cierran).' },
    { id: 'es-r040', topic: 'Einkaufen', text: 'Medio kilo de tomates, por favor.', de: 'Ein halbes Kilo Tomaten, bitte.', cloze: 'Medio kilo', hint: 'Kein Artikel vor „medio“.' },

    // Wege & Verkehr
    { id: 'es-r041', topic: 'Wege', text: '¿Cómo llego a la estación?', de: 'Wie komme ich zum Bahnhof?', cloze: 'Cómo llego', variants: ['¿Cómo se llega a la estación?', '¿Cómo puedo llegar a la estación?'] },
    { id: 'es-r042', topic: 'Wege', text: 'Siga todo recto y luego gire a la izquierda.', de: 'Gehen Sie geradeaus und biegen Sie dann links ab.', cloze: 'todo recto', variants: ['Siga recto y luego gire a la izquierda.'], hint: 'Imperativ mit „usted“: seguir → siga, girar → gire.' },
    { id: 'es-r043', topic: 'Wege', text: 'Está a unos diez minutos a pie.', de: 'Es ist etwa zehn Minuten zu Fuß.', cloze: 'a pie', variants: ['Está a unos diez minutos andando.'], clozeVariants: ['andando'] },
    { id: 'es-r044', topic: 'Wege', text: '¿Está lejos de aquí?', de: 'Ist es weit von hier?', cloze: 'lejos' },
    { id: 'es-r045', topic: 'Wege', text: 'Me he perdido.', de: 'Ich habe mich verlaufen.', cloze: 'Me he perdido', variants: ['Estoy perdido.', 'Estoy perdida.'] },
    { id: 'es-r046', topic: 'Wege', text: 'Quiero alquilar un coche para una semana.', de: 'Ich möchte für eine Woche ein Auto mieten.', cloze: 'alquilar un coche', variants: ['Quisiera alquilar un coche para una semana.', 'Querría alquilar un coche para una semana.'] },
    { id: 'es-r047', topic: 'Wege', text: '¿Dónde puedo aparcar?', de: 'Wo kann ich parken?', cloze: 'aparcar', hint: 'In Spanien „aparcar“ und „coche“, in Lateinamerika eher „estacionar“ und „carro/auto“.' },
    { id: 'es-r048', topic: 'Wege', text: 'La segunda calle a la derecha.', de: 'Die zweite Straße rechts.', cloze: 'a la derecha' },
    { id: 'es-r049', topic: 'Wege', text: '¿Me puede llamar un taxi?', de: 'Können Sie mir ein Taxi rufen?', cloze: 'llamar un taxi', variants: ['¿Puede llamarme un taxi?', '¿Me podría llamar un taxi?'] },

    // Small Talk
    { id: 'es-r050', topic: 'Small Talk', text: '¿De dónde eres?', de: 'Woher kommst du?', cloze: 'De dónde' },
    { id: 'es-r051', topic: 'Small Talk', text: 'Soy de Alemania, del norte.', de: 'Ich komme aus Deutschland, aus dem Norden.', cloze: 'del norte', hint: 'de + el = del' },
    { id: 'es-r052', topic: 'Small Talk', text: 'Hablo un poco de español.', de: 'Ich spreche ein bisschen Spanisch.', cloze: 'un poco de', variants: ['Hablo un poco español.'] },
    { id: 'es-r053', topic: 'Small Talk', text: '¿Puede hablar más despacio, por favor?', de: 'Können Sie bitte langsamer sprechen?', cloze: 'más despacio', variants: ['¿Podría hablar más despacio, por favor?'] },
    { id: 'es-r054', topic: 'Small Talk', text: '¿Cómo se dice esto en español?', de: 'Wie sagt man das auf Spanisch?', cloze: 'se dice' },
    { id: 'es-r055', topic: 'Small Talk', text: 'No te he entendido.', de: 'Ich habe dich nicht verstanden.', cloze: 'entendido', variants: ['No te entendí.'] },
    { id: 'es-r056', topic: 'Small Talk', text: 'Es la primera vez que vengo a España.', de: 'Ich bin zum ersten Mal in Spanien.', cloze: 'la primera vez', variants: ['Es la primera vez que estoy en España.'] },
    { id: 'es-r057', topic: 'Small Talk', text: '¡Qué calor hace hoy!', de: 'Ist das heute heiß!', cloze: 'Qué calor hace', hint: 'Wetter mit „hacer“: hace calor, hace frío.' },
    { id: 'es-r058', topic: 'Small Talk', text: 'Encantado de conocerte.', de: 'Freut mich, dich kennenzulernen.', cloze: 'Encantado', variants: ['Encantada de conocerte.', 'Mucho gusto.'], clozeVariants: ['Encantada'] },
    { id: 'es-r059', topic: 'Small Talk', text: '¿A qué te dedicas?', de: 'Was machst du beruflich?', cloze: 'te dedicas' },
    { id: 'es-r060', topic: 'Small Talk', text: '¿Quedamos mañana a las ocho?', de: 'Treffen wir uns morgen um acht?', cloze: 'Quedamos', hint: '„quedar“ = sich verabreden (sehr typisch in Spanien).' },
    { id: 'es-r061', topic: 'Small Talk', text: 'Lo siento, llego tarde.', de: 'Tut mir leid, ich komme zu spät.', cloze: 'llego tarde', variants: ['Perdón, llego tarde.'] },
    { id: 'es-r062', topic: 'Small Talk', text: '¡Que lo pases bien!', de: 'Viel Spaß!', cloze: 'Que lo pases bien', variants: ['¡Que te diviertas!'], hint: 'Wunsch mit „que“ + Subjuntivo.' },
    { id: 'es-r063', topic: 'Small Talk', text: 'Vale, me parece bien.', de: 'Okay, das passt mir.', cloze: 'me parece bien', hint: '„Vale“ = okay, typisch für Spanien.' },

    // Gesundheit & Notfall
    { id: 'es-r064', topic: 'Gesundheit', text: 'Me duele la cabeza.', de: 'Ich habe Kopfschmerzen.', cloze: 'Me duele', variants: ['Tengo dolor de cabeza.'], hint: 'doler funktioniert wie „gustar“: me duele + Körperteil mit Artikel.' },
    { id: 'es-r065', topic: 'Gesundheit', text: 'Necesito un médico.', de: 'Ich brauche einen Arzt.', cloze: 'un médico', variants: ['Necesito ir al médico.'] },
    { id: 'es-r066', topic: 'Gesundheit', text: '¿Tiene algo para el dolor de garganta?', de: 'Haben Sie etwas gegen Halsschmerzen?', cloze: 'dolor de garganta' },
    { id: 'es-r067', topic: 'Gesundheit', text: 'Llame a una ambulancia, por favor.', de: 'Rufen Sie bitte einen Krankenwagen.', cloze: 'Llame', variants: ['Por favor, llame a una ambulancia.'], hint: 'Imperativ mit „usted“: llamar → llame. Notruf in Spanien: 112.' },
    { id: 'es-r068', topic: 'Gesundheit', text: 'Me han robado la cartera.', de: 'Mir wurde die Brieftasche gestohlen.', cloze: 'Me han robado' },
    { id: 'es-r069', topic: 'Gesundheit', text: '¿Dónde está la comisaría más cercana?', de: 'Wo ist die nächste Polizeiwache?', cloze: 'comisaría' },
    { id: 'es-r070', topic: 'Gesundheit', text: '¿Dónde está la farmacia más cercana?', de: 'Wo ist die nächste Apotheke?', cloze: 'más cercana' },
    { id: 'es-r071', topic: 'Gesundheit', text: 'Tengo fiebre desde ayer.', de: 'Ich habe seit gestern Fieber.', cloze: 'desde ayer' },
    { id: 'es-r072', topic: 'Gesundheit', text: 'Es urgente.', de: 'Es ist dringend.', cloze: 'urgente' },

    // Zeiten & Termine
    { id: 'es-r073', topic: 'Zeiten', text: '¿Qué hora es?', de: 'Wie spät ist es?', cloze: 'Qué hora es' },
    { id: 'es-r074', topic: 'Zeiten', text: 'Son las tres y media.', de: 'Es ist halb vier.', cloze: 'tres y media', hint: 'Achtung: „halb vier“ = las tres y media (3:30).' },
    { id: 'es-r075', topic: 'Zeiten', text: 'Son las seis menos diez.', de: 'Es ist zehn vor sechs.', cloze: 'menos diez' },
    { id: 'es-r076', topic: 'Zeiten', text: 'Abre de lunes a viernes.', de: 'Es hat montags bis freitags geöffnet.', cloze: 'de lunes a viernes', variants: ['Está abierto de lunes a viernes.'] },
    { id: 'es-r077', topic: 'Zeiten', text: 'Nos vemos el sábado por la mañana.', de: 'Wir sehen uns am Samstagvormittag.', cloze: 'por la mañana' },
    { id: 'es-r078', topic: 'Zeiten', text: 'Llegamos pasado mañana.', de: 'Wir kommen übermorgen an.', cloze: 'pasado mañana' },
    { id: 'es-r079', topic: 'Zeiten', text: 'Ayer fuimos a la playa.', de: 'Gestern sind wir an den Strand gegangen.', cloze: 'fuimos', hint: 'Indefinido für abgeschlossene Ereignisse (ayer, el lunes, en 2020).' },
    { id: 'es-r080', topic: 'Zeiten', text: 'De pequeño, iba mucho a la playa.', de: 'Als Kind bin ich oft an den Strand gegangen.', cloze: 'iba', variants: ['De niño, iba mucho a la playa.', 'Cuando era pequeño, iba mucho a la playa.'], hint: 'Imperfecto für Gewohnheiten in der Vergangenheit.' },
    { id: 'es-r081', topic: 'Zeiten', text: 'Está cerrado por la tarde.', de: 'Nachmittags ist geschlossen.', cloze: 'por la tarde' },
    { id: 'es-r082', topic: 'Zeiten', text: '¿Tienes tiempo esta tarde?', de: 'Hast du heute Nachmittag Zeit?', cloze: 'esta tarde' },
    // Restaurant & Bar (Ausbau)
    { id: 'es-r083', topic: 'Essen', text: '¿Qué lleva este plato?', de: 'Was ist in diesem Gericht drin?', cloze: 'Qué lleva', hint: '„llevar“ = (Zutaten) enthalten.' },
    { id: 'es-r084', topic: 'Essen', text: 'Lo quiero poco hecho.', de: 'Ich möchte es blutig.', cloze: 'poco hecho', variants: ['Lo quiero poco hecho, por favor.'], hint: 'Fleisch: poco hecho (blutig), al punto (medium), muy hecho (durch).' },
    { id: 'es-r085', topic: 'Essen', text: '¿Me trae un poco más de agua?', de: 'Bringen Sie mir noch etwas Wasser?', cloze: 'un poco más de', variants: ['¿Nos trae un poco más de agua?', '¿Me puede traer un poco más de agua?'] },
    { id: 'es-r086', topic: 'Essen', text: 'Una botella de agua sin gas, por favor.', de: 'Eine Flasche stilles Wasser, bitte.', cloze: 'sin gas', variants: ['Una botella de agua natural, por favor.'] },
    { id: 'es-r087', topic: 'Essen', text: 'Vamos a compartir unas tapas.', de: 'Wir teilen uns ein paar Tapas.', cloze: 'compartir', variants: ['Vamos a pedir unas tapas para compartir.'] },
    { id: 'es-r088', topic: 'Essen', text: '¿Está ocupada esta silla?', de: 'Ist dieser Stuhl besetzt?', cloze: 'ocupada', hint: 'estar für Zustände: está ocupada / libre.' },
    { id: 'es-r089', topic: 'Essen', text: 'De postre, una crema catalana.', de: 'Als Nachtisch eine Crema catalana.', cloze: 'De postre' },
    { id: 'es-r090', topic: 'Essen', text: 'Pagamos por separado, por favor.', de: 'Getrennt, bitte.', cloze: 'por separado', variants: ['¿Podemos pagar por separado?'], hint: 'Zusammen: „todo junto“.' },
    { id: 'es-r091', topic: 'Essen', text: 'Quédese con el cambio.', de: 'Stimmt so.', cloze: 'Quédese con el cambio', hint: 'Wörtlich: Behalten Sie das Wechselgeld.' },
    { id: 'es-r092', topic: 'Essen', text: 'Creo que hay un error en la cuenta.', de: 'Ich glaube, in der Rechnung ist ein Fehler.', cloze: 'hay un error', variants: ['Me parece que hay un error en la cuenta.'] },

    // Unterkunft (Ausbau)
    { id: 'es-r093', topic: 'Unterkunft', text: '¿Está incluido el desayuno en el precio?', de: 'Ist das Frühstück im Preis inbegriffen?', cloze: 'incluido el desayuno', variants: ['¿El desayuno está incluido en el precio?'] },
    { id: 'es-r094', topic: 'Unterkunft', text: 'Hay mucho ruido en la habitación.', de: 'Im Zimmer ist es sehr laut.', cloze: 'mucho ruido', variants: ['La habitación es muy ruidosa.'] },
    { id: 'es-r095', topic: 'Unterkunft', text: '¿Podría cambiarme de habitación?', de: 'Könnte ich das Zimmer wechseln?', cloze: 'cambiarme de habitación', variants: ['¿Puedo cambiar de habitación?'] },
    { id: 'es-r096', topic: 'Unterkunft', text: 'Me he dejado la llave dentro.', de: 'Ich habe den Schlüssel drinnen liegen lassen.', cloze: 'Me he dejado', hint: '„dejarse algo“ = etwas (versehentlich) liegen lassen.' },
    { id: 'es-r097', topic: 'Unterkunft', text: '¿Me puede dar otra toalla?', de: 'Können Sie mir noch ein Handtuch geben?', cloze: 'otra toalla', variants: ['¿Me podría dar otra toalla?'] },
    { id: 'es-r098', topic: 'Unterkunft', text: 'Quería cancelar la reserva.', de: 'Ich wollte die Reservierung stornieren.', cloze: 'cancelar la reserva', variants: ['Quisiera cancelar la reserva.', 'Querría cancelar la reserva.'], hint: '„Quería …“ (Imperfecto) klingt beim Anliegen besonders höflich.' },

    // Unterwegs (Ausbau)
    { id: 'es-r099', topic: 'Wege', text: '¿Dónde se compran los billetes?', de: 'Wo kauft man die Fahrkarten?', cloze: 'se compran', hint: 'Unpersönliches „se“: se compran = man kauft.' },
    { id: 'es-r100', topic: 'Wege', text: 'El tren lleva veinte minutos de retraso.', de: 'Der Zug hat zwanzig Minuten Verspätung.', cloze: 'de retraso', variants: ['El tren tiene veinte minutos de retraso.'] },
    { id: 'es-r101', topic: 'Wege', text: '¿En qué parada tengo que bajarme?', de: 'An welcher Haltestelle muss ich aussteigen?', cloze: 'bajarme', variants: ['¿En qué parada me tengo que bajar?'], hint: 'bajarse = aussteigen, subirse = einsteigen.' },
    { id: 'es-r102', topic: 'Wege', text: 'Hay que hacer transbordo en Atocha.', de: 'Man muss in Atocha umsteigen.', cloze: 'hacer transbordo', variants: ['Hay que cambiar de tren en Atocha.'] },
    { id: 'es-r103', topic: 'Wege', text: '¿Cuánto se tarda en llegar al aeropuerto?', de: 'Wie lange braucht man bis zum Flughafen?', cloze: 'se tarda', hint: '„tardar“ = Zeit brauchen.' },
    { id: 'es-r104', topic: 'Wege', text: 'Hemos tenido un pinchazo.', de: 'Wir haben einen Platten.', cloze: 'un pinchazo', variants: ['Se nos ha pinchado una rueda.'] },
    { id: 'es-r105', topic: 'Wege', text: '¿Dónde está la gasolinera más cercana?', de: 'Wo ist die nächste Tankstelle?', cloze: 'gasolinera' },
    { id: 'es-r106', topic: 'Wege', text: 'Está justo enfrente del ayuntamiento.', de: 'Es ist direkt gegenüber vom Rathaus.', cloze: 'enfrente del', variants: ['Está justo delante del ayuntamiento.'] },
    { id: 'es-r107', topic: 'Wege', text: '¿Me lo puede marcar en el mapa?', de: 'Können Sie es mir auf der Karte zeigen?', cloze: 'marcar en el mapa', variants: ['¿Me lo puede enseñar en el mapa?'] },

    // Einkaufen (Ausbau)
    { id: 'es-r108', topic: 'Einkaufen', text: '¿Hacen descuento si compro dos?', de: 'Gibt es Rabatt, wenn ich zwei kaufe?', cloze: 'Hacen descuento' },
    { id: 'es-r109', topic: 'Einkaufen', text: 'Me queda un poco grande.', de: 'Es ist mir etwas zu groß.', cloze: 'Me queda', hint: '„quedar“ = passen/sitzen (Kleidung): me queda bien/grande/pequeño.' },
    { id: 'es-r110', topic: 'Einkaufen', text: '¿Puedo devolverlo si no me queda bien?', de: 'Kann ich es zurückgeben, wenn es nicht passt?', cloze: 'devolverlo' },
    { id: 'es-r111', topic: 'Einkaufen', text: '¿Dónde está la caja?', de: 'Wo ist die Kasse?', cloze: 'la caja' },
    { id: 'es-r112', topic: 'Einkaufen', text: '¿Me lo envuelve para regalo?', de: 'Können Sie es mir als Geschenk einpacken?', cloze: 'para regalo', variants: ['¿Me lo puede envolver para regalo?'] },
    { id: 'es-r113', topic: 'Einkaufen', text: 'Busco algo típico de la zona.', de: 'Ich suche etwas Typisches aus der Gegend.', cloze: 'algo típico', hint: '„buscar“ ohne „nach“: busco algo.' },

    // Small Talk & Meinung
    { id: 'es-r114', topic: 'Small Talk', text: '¿Qué tal el fin de semana?', de: 'Wie war das Wochenende?', cloze: 'Qué tal', variants: ['¿Qué tal te ha ido el fin de semana?'] },
    { id: 'es-r115', topic: 'Small Talk', text: 'Llevo una semana en Madrid.', de: 'Ich bin seit einer Woche in Madrid.', cloze: 'Llevo una semana', variants: ['Estoy en Madrid desde hace una semana.'], hint: '„llevar + Zeit“ = seit … (da sein / etwas tun).' },
    { id: 'es-r116', topic: 'Small Talk', text: 'Hace años que no hablo español.', de: 'Ich spreche seit Jahren kein Spanisch mehr.', cloze: 'Hace años que', variants: ['Llevo años sin hablar español.'] },
    { id: 'es-r117', topic: 'Small Talk', text: 'Me encanta esta ciudad.', de: 'Ich liebe diese Stadt.', cloze: 'Me encanta', hint: 'encantar funktioniert wie gustar.' },
    { id: 'es-r118', topic: 'Small Talk', text: 'No me gustan mucho las aglomeraciones.', de: 'Menschenmassen mag ich nicht so.', cloze: 'No me gustan', hint: 'Plural-Subjekt → gustan.' },
    { id: 'es-r119', topic: 'Small Talk', text: 'Estoy de acuerdo contigo.', de: 'Da stimme ich dir zu.', cloze: 'de acuerdo', hint: '„Estoy de acuerdo“ – nicht „soy de acuerdo“.' },
    { id: 'es-r120', topic: 'Small Talk', text: 'Depende de cómo vaya el tiempo.', de: 'Kommt darauf an, wie das Wetter wird.', cloze: 'Depende de', hint: 'Subjuntivo (vaya) für Ungewisses in der Zukunft.' },
    { id: 'es-r121', topic: 'Small Talk', text: '¿Te apetece tomar algo?', de: 'Hast du Lust, was trinken zu gehen?', cloze: 'Te apetece', variants: ['¿Te apetece ir a tomar algo?'], hint: '„apetecer“ = Lust haben (Spanien), funktioniert wie gustar.' },
    { id: 'es-r122', topic: 'Small Talk', text: '¡Qué pena que no puedas venir!', de: 'Schade, dass du nicht kommen kannst!', cloze: 'Qué pena que', hint: 'Nach Gefühlsausdrücken folgt Subjuntivo (puedas).' },
    { id: 'es-r123', topic: 'Small Talk', text: 'Ya nos veremos.', de: 'Man sieht sich.', cloze: 'nos veremos' },
    { id: 'es-r124', topic: 'Small Talk', text: 'Gracias por todo, has sido muy amable.', de: 'Danke für alles, du warst sehr nett.', cloze: 'has sido muy amable', variants: ['Gracias por todo, eres muy amable.'] },

    // Gesundheit (Ausbau)
    { id: 'es-r125', topic: 'Gesundheit', text: 'Me he cortado con un cristal.', de: 'Ich habe mich an einer Glasscherbe geschnitten.', cloze: 'Me he cortado' },
    { id: 'es-r126', topic: 'Gesundheit', text: 'Necesito algo para las picaduras de mosquito.', de: 'Ich brauche etwas gegen Mückenstiche.', cloze: 'picaduras de mosquito' },
    { id: 'es-r127', topic: 'Gesundheit', text: 'Me he quemado con el sol.', de: 'Ich habe einen Sonnenbrand.', cloze: 'quemado', variants: ['Tengo quemaduras del sol.'] },
    { id: 'es-r128', topic: 'Gesundheit', text: '¿Necesito receta para esto?', de: 'Brauche ich dafür ein Rezept?', cloze: 'receta' },
    { id: 'es-r129', topic: 'Gesundheit', text: 'Tómese una pastilla cada ocho horas.', de: 'Nehmen Sie alle acht Stunden eine Tablette.', cloze: 'cada ocho horas', hint: 'Imperativ mit „usted“: tomarse → tómese.' },
    { id: 'es-r130', topic: 'Gesundheit', text: 'Me he torcido el tobillo.', de: 'Ich habe mir den Knöchel verstaucht.', cloze: 'torcido el tobillo', hint: 'Körperteile mit Artikel statt Possessiv: el tobillo.' },

    // Vergangenheit: indefinido / imperfecto / perfecto
    { id: 'es-r131', topic: 'Grammatik: Vergangenheit', text: 'El verano pasado estuvimos en Valencia.', de: 'Letzten Sommer waren wir in Valencia.', cloze: 'estuvimos', hint: 'Indefinido: abgeschlossener Zeitraum (el verano pasado).' },
    { id: 'es-r132', topic: 'Grammatik: Vergangenheit', text: 'Hacía mucho calor y no había nadie en la playa.', de: 'Es war sehr heiß und niemand war am Strand.', cloze: 'Hacía', hint: 'Imperfecto: Beschreibung, Hintergrund.' },
    { id: 'es-r133', topic: 'Grammatik: Vergangenheit', text: 'Cuando llegamos, ya estaba cerrado.', de: 'Als wir ankamen, war schon geschlossen.', cloze: 'llegamos', hint: 'Indefinido (Ereignis) + Imperfecto (Zustand).' },
    { id: 'es-r134', topic: 'Grammatik: Vergangenheit', text: 'Esta mañana he desayunado churros.', de: 'Heute Morgen habe ich Churros gefrühstückt.', cloze: 'he desayunado', hint: 'Perfecto für „heute“ (in Spanien üblich).' },
    { id: 'es-r135', topic: 'Grammatik: Vergangenheit', text: '¿Alguna vez has estado en Galicia?', de: 'Warst du schon mal in Galicien?', cloze: 'has estado', hint: 'Perfecto für Erfahrungen (alguna vez, nunca, ya).' },
    { id: 'es-r136', topic: 'Grammatik: Vergangenheit', text: 'Mientras cenábamos, empezó a llover.', de: 'Während wir zu Abend aßen, fing es an zu regnen.', cloze: 'empezó', hint: 'Laufende Handlung (Imperfecto) wird unterbrochen (Indefinido).' },
    { id: 'es-r137', topic: 'Grammatik: Vergangenheit', text: 'Ayer no pude dormir por el ruido.', de: 'Gestern konnte ich wegen des Lärms nicht schlafen.', cloze: 'no pude', hint: 'poder im Indefinido: pude, pudiste, pudo …' },
    { id: 'es-r138', topic: 'Grammatik: Vergangenheit', text: 'Hace dos años hice el Camino de Santiago.', de: 'Vor zwei Jahren bin ich den Jakobsweg gegangen.', cloze: 'hice', hint: 'hacer im Indefinido: hice, hiciste, hizo … „hace dos años“ = vor zwei Jahren.' },
    { id: 'es-r139', topic: 'Grammatik: Vergangenheit', text: 'Antes vivía en Barcelona.', de: 'Früher habe ich in Barcelona gewohnt.', cloze: 'vivía', hint: 'Imperfecto für „früher“ und Gewohnheiten.' },
    { id: 'es-r140', topic: 'Grammatik: Vergangenheit', text: 'Todavía no he visto la Alhambra.', de: 'Ich habe die Alhambra noch nicht gesehen.', cloze: 'he visto', hint: 'ver → visto (unregelmäßiges Partizip).' },

    // Zukunft & Konditional
    { id: 'es-r141', topic: 'Grammatik: Zukunft', text: 'Mañana vamos a ir a Toledo.', de: 'Morgen fahren wir nach Toledo.', cloze: 'vamos a ir', hint: 'ir a + Infinitiv = Plan für die nahe Zukunft.' },
    { id: 'es-r142', topic: 'Grammatik: Zukunft', text: 'Seguramente lloverá esta tarde.', de: 'Heute Nachmittag wird es wahrscheinlich regnen.', cloze: 'lloverá' },
    { id: 'es-r143', topic: 'Grammatik: Zukunft', text: 'Te llamaré cuando llegue al hotel.', de: 'Ich rufe dich an, wenn ich im Hotel ankomme.', cloze: 'cuando llegue', hint: '„cuando“ + Zukunft → Subjuntivo (llegue).' },
    { id: 'es-r144', topic: 'Grammatik: Zukunft', text: 'Me gustaría reservar una mesa para esta noche.', de: 'Ich würde gern für heute Abend einen Tisch reservieren.', cloze: 'Me gustaría', variants: ['Quisiera reservar una mesa para esta noche.', 'Querría reservar una mesa para esta noche.'] },
    { id: 'es-r145', topic: 'Grammatik: Zukunft', text: 'Yo que tú, iría en tren.', de: 'An deiner Stelle würde ich mit dem Zug fahren.', cloze: 'iría', variants: ['Yo en tu lugar iría en tren.'], hint: '„Yo que tú“ = an deiner Stelle + Konditional.' },
    { id: 'es-r146', topic: 'Grammatik: Zukunft', text: '¿Sabrías decirme dónde está el museo?', de: 'Könntest du mir sagen, wo das Museum ist?', cloze: 'Sabrías', variants: ['¿Podrías decirme dónde está el museo?'] },

    // ser / estar
    { id: 'es-r147', topic: 'Grammatik: ser/estar', text: 'La sopa está fría.', de: 'Die Suppe ist kalt.', cloze: 'está', hint: 'estar: momentaner Zustand.' },
    { id: 'es-r148', topic: 'Grammatik: ser/estar', text: 'El concierto es en la plaza mayor.', de: 'Das Konzert findet auf der Plaza Mayor statt.', cloze: 'es', hint: 'Ort von Veranstaltungen → ser (nicht estar).' },
    { id: 'es-r149', topic: 'Grammatik: ser/estar', text: 'Estoy muy cansado del viaje.', de: 'Ich bin von der Reise sehr müde.', cloze: 'Estoy', variants: ['Estoy muy cansada del viaje.'] },
    { id: 'es-r150', topic: 'Grammatik: ser/estar', text: 'Es muy simpático, pero hoy está de mal humor.', de: 'Er ist sehr sympathisch, aber heute ist er schlecht gelaunt.', cloze: 'está de mal humor', hint: 'ser = Wesen, estar = Stimmung jetzt.' },
    { id: 'es-r151', topic: 'Grammatik: ser/estar', text: 'El museo está cerrado los lunes.', de: 'Das Museum ist montags geschlossen.', cloze: 'está cerrado' },
    { id: 'es-r152', topic: 'Grammatik: ser/estar', text: 'Esta fruta no está madura todavía.', de: 'Dieses Obst ist noch nicht reif.', cloze: 'no está madura', hint: 'ser maduro = reif (Person), estar maduro = reif (Obst).' },

    // por / para
    { id: 'es-r153', topic: 'Grammatik: por/para', text: 'Este regalo es para mi madre.', de: 'Dieses Geschenk ist für meine Mutter.', cloze: 'para', hint: 'para = Empfänger, Ziel, Zweck.' },
    { id: 'es-r154', topic: 'Grammatik: por/para', text: 'Gracias por la invitación.', de: 'Danke für die Einladung.', cloze: 'por', hint: 'por = Grund, Austausch (gracias por).' },
    { id: 'es-r155', topic: 'Grammatik: por/para', text: 'Dimos un paseo por el casco antiguo.', de: 'Wir sind durch die Altstadt spaziert.', cloze: 'por', hint: 'por = durch, entlang.' },
    { id: 'es-r156', topic: 'Grammatik: por/para', text: 'Salimos mañana para Granada.', de: 'Wir brechen morgen nach Granada auf.', cloze: 'para', hint: 'para = Richtung/Reiseziel.' },
    { id: 'es-r157', topic: 'Grammatik: por/para', text: 'Lo he comprado por diez euros.', de: 'Ich habe es für zehn Euro gekauft.', cloze: 'por', hint: 'por = Preis, Tausch.' },
    { id: 'es-r158', topic: 'Grammatik: por/para', text: 'Necesito la habitación para el viernes.', de: 'Ich brauche das Zimmer bis Freitag.', cloze: 'para', hint: 'para = Frist („bis“).' },

    // Subjuntivo (Basis)
    { id: 'es-r159', topic: 'Grammatik: Subjuntivo', text: 'Espero que te guste.', de: 'Ich hoffe, es gefällt dir.', cloze: 'te guste', hint: 'esperar que + Subjuntivo.' },
    { id: 'es-r160', topic: 'Grammatik: Subjuntivo', text: 'Quiero que vengas con nosotros.', de: 'Ich möchte, dass du mitkommst.', cloze: 'vengas', hint: 'Wunsch an eine andere Person → Subjuntivo.' },
    { id: 'es-r161', topic: 'Grammatik: Subjuntivo', text: 'Es mejor que reservemos antes.', de: 'Es ist besser, wenn wir vorher reservieren.', cloze: 'reservemos', hint: 'Bewertung (es mejor que …) → Subjuntivo.' },
    { id: 'es-r162', topic: 'Grammatik: Subjuntivo', text: 'No creo que haya sitio.', de: 'Ich glaube nicht, dass Platz ist.', cloze: 'haya', hint: '„no creo que“ → Subjuntivo; „creo que“ → Indikativ.' },
    { id: 'es-r163', topic: 'Grammatik: Subjuntivo', text: 'Avísame cuando estés listo.', de: 'Sag mir Bescheid, wenn du fertig bist.', cloze: 'cuando estés', variants: ['Avísame cuando estés lista.'] },
    { id: 'es-r164', topic: 'Grammatik: Subjuntivo', text: 'Ojalá haga buen tiempo mañana.', de: 'Hoffentlich ist morgen schönes Wetter.', cloze: 'haga', hint: 'ojalá + Subjuntivo.' },
    { id: 'es-r165', topic: 'Grammatik: Subjuntivo', text: 'Busco un piso que tenga terraza.', de: 'Ich suche eine Wohnung mit Terrasse.', cloze: 'que tenga', hint: 'Gesuchtes, noch unbekanntes Ding → Subjuntivo.' },
    { id: 'es-r166', topic: 'Grammatik: Subjuntivo', text: 'Te lo digo para que lo sepas.', de: 'Ich sag’s dir, damit du Bescheid weißt.', cloze: 'para que lo sepas', hint: 'para que + Subjuntivo.' },

    // Pronomen
    { id: 'es-r167', topic: 'Grammatik: Pronomen', text: 'Se lo he dado a tu hermano.', de: 'Ich habe es deinem Bruder gegeben.', cloze: 'Se lo', hint: 'le + lo → se lo.' },
    { id: 'es-r168', topic: 'Grammatik: Pronomen', text: '¿Me lo puedes repetir?', de: 'Kannst du mir das noch einmal sagen?', cloze: 'Me lo', variants: ['¿Puedes repetírmelo?'] },
    { id: 'es-r169', topic: 'Grammatik: Pronomen', text: 'Dámelo, por favor.', de: 'Gib es mir, bitte.', cloze: 'Dámelo', hint: 'Beim Imperativ hängen Pronomen hinten an (Akzent!).' },
    { id: 'es-r170', topic: 'Grammatik: Pronomen', text: 'No te preocupes.', de: 'Mach dir keine Sorgen.', cloze: 'te preocupes', hint: 'Verneinter Imperativ = Subjuntivo, Pronomen davor.' },
    { id: 'es-r171', topic: 'Grammatik: Pronomen', text: 'A mí también me pasa.', de: 'Das passiert mir auch.', cloze: 'A mí también', variants: ['A mí me pasa lo mismo.'] },

    // Alltag & nützliche Wendungen
    { id: 'es-r172', topic: 'Alltag', text: 'Se me ha olvidado el móvil.', de: 'Ich habe mein Handy vergessen.', cloze: 'Se me ha olvidado', variants: ['He olvidado el móvil.', 'Me he olvidado el móvil.'], hint: '„se me ha olvidado“ = es ist mir „passiert“ – sehr typisch.' },
    { id: 'es-r173', topic: 'Alltag', text: 'Se me ha acabado la batería.', de: 'Mein Akku ist leer.', cloze: 'Se me ha acabado', variants: ['Me he quedado sin batería.'] },
    { id: 'es-r174', topic: 'Alltag', text: '¿Hay algún enchufe por aquí?', de: 'Gibt es hier irgendwo eine Steckdose?', cloze: 'algún enchufe' },
    { id: 'es-r175', topic: 'Alltag', text: '¿Me haces una foto, por favor?', de: 'Machst du bitte ein Foto von mir?', cloze: 'Me haces una foto', variants: ['¿Nos haces una foto, por favor?', '¿Me puedes hacer una foto, por favor?'] },
    { id: 'es-r176', topic: 'Alltag', text: 'No pasa nada.', de: 'Kein Problem.', cloze: 'No pasa nada' },
    { id: 'es-r177', topic: 'Alltag', text: 'Da igual, no importa.', de: 'Egal, macht nichts.', cloze: 'Da igual' },
    { id: 'es-r178', topic: 'Alltag', text: '¿Qué significa esta palabra?', de: 'Was bedeutet dieses Wort?', cloze: 'Qué significa' },
    { id: 'es-r179', topic: 'Alltag', text: 'Tengo que irme, ¡hasta luego!', de: 'Ich muss los, bis später!', cloze: 'Tengo que irme', variants: ['Me tengo que ir, ¡hasta luego!'] },
    { id: 'es-r180', topic: 'Alltag', text: '¡Buen provecho!', de: 'Guten Appetit!', cloze: 'Buen provecho', variants: ['¡Que aproveche!'] },

  ],
};

const A1 = new Set(['es-r001', 'es-r007', 'es-r008', 'es-r011', 'es-r019', 'es-r020', 'es-r022', 'es-r025', 'es-r029', 'es-r036', 'es-r040', 'es-r044', 'es-r048', 'es-r050', 'es-r052', 'es-r053', 'es-r054', 'es-r058', 'es-r064', 'es-r065', 'es-r072', 'es-r073', 'es-r076', 'es-r111', 'es-r117', 'es-r176', 'es-r178', 'es-r180']);
const B1 = new Set(['es-r062', 'es-r120', 'es-r122', 'es-r143', 'es-r145', 'es-r146', 'es-r172', 'es-r173', 'es-r115', 'es-r116']);
const A2_GRAM = new Set(['es-r134', 'es-r135', 'es-r139', 'es-r140', 'es-r141', 'es-r142', 'es-r144']);
function levelOf(n: NoteSrc) {
  if (A1.has(n.id)) return 'A1';
  if (B1.has(n.id)) return 'B1';
  if (/Subjuntivo|por\/para|Pronomen|Vergangenheit|Zukunft/.test(n.topic) && !A2_GRAM.has(n.id)) return 'B1';
  return 'A2';
}
export const esReise: Pack = { ...raw, notes: raw.notes.map(n => ({ ...n, level: levelOf(n), kind: 'sentence' as const })) };
