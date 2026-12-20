import type { Pack, NoteSrc } from './types';

const n = (id: string, level: string, topic: string, text: string, de: string, cloze: string, extra: Partial<NoteSrc> = {}): NoteSrc => ({ id, level, topic, text, de, cloze, kind: 'sentence', ...extra });

export const esB2C1: Pack = {
  id: 'es-b2c1', lang: 'es', title: 'Meinung & Diskussion B2–C1', level: 'B2', version: 1,
  notes: [
    n('es-m001', 'B2', 'Meinung', 'A mi modo de ver, el problema es otro.', 'Meiner Ansicht nach liegt das Problem woanders.', 'A mi modo de ver', { variants: ['Desde mi punto de vista, el problema es otro.'] }),
    n('es-m002', 'B2', 'Meinung', 'No estoy del todo de acuerdo contigo.', 'Ich stimme dir nicht ganz zu.', 'del todo'),
    n('es-m003', 'B2', 'Meinung', 'Tienes razón en parte, pero hay que matizar.', 'Teilweise hast du recht, aber man muss das differenzieren.', 'matizar', { hint: '„matizar“ = nuancieren, differenzieren.' }),
    n('es-m004', 'B2', 'Meinung', 'Me parece que no es para tanto.', 'Ich finde, das ist halb so wild.', 'no es para tanto'),
    n('es-m005', 'B2', 'Meinung', 'Lo que más me preocupa es la falta de tiempo.', 'Am meisten macht mir der Zeitmangel Sorgen.', 'Lo que más me preocupa'),
    n('es-m006', 'B2', 'Meinung', 'Es lógico que la gente esté harta.', 'Es ist verständlich, dass die Leute die Nase voll haben.', 'esté harta', { hint: '„estar harto de“ = genug haben von; „es lógico que“ + Subjuntivo.' }),
    n('es-m007', 'B2', 'Meinung', 'Dicho de otra manera, no nos compensa.', 'Anders gesagt: Es lohnt sich für uns nicht.', 'Dicho de otra manera', { hint: '„compensar“ = sich lohnen.' }),
    n('es-m008', 'B2', 'Meinung', 'Hay que tener en cuenta que no todos piensan igual.', 'Man muss berücksichtigen, dass nicht alle gleich denken.', 'tener en cuenta'),
    n('es-m009', 'B2', 'Arbeit', 'Te lo confirmo en cuanto lo sepa.', 'Ich bestätige es dir, sobald ich es weiß.', 'en cuanto lo sepa', { hint: '„en cuanto“ + Zukunft → Subjuntivo.' }),
    n('es-m010', 'B2', 'Arbeit', 'Tenemos que cumplir el plazo del viernes.', 'Wir müssen die Frist am Freitag einhalten.', 'cumplir el plazo'),
    n('es-m011', 'B2', 'Arbeit', '¿Podemos aplazar la reunión al lunes?', 'Können wir das Meeting auf Montag verschieben?', 'aplazar', { variants: ['¿Podemos posponer la reunión al lunes?', '¿Podemos pasar la reunión al lunes?'] }),
    n('es-m012', 'B2', 'Arbeit', 'Me pongo en contacto contigo la semana que viene.', 'Ich melde mich nächste Woche bei dir.', 'Me pongo en contacto'),
    n('es-m013', 'B2', 'Arbeit', 'Ha surgido un imprevisto y no puedo ir.', 'Mir ist etwas dazwischengekommen und ich kann nicht kommen.', 'Ha surgido un imprevisto'),
    n('es-m014', 'B2', 'Alltag', 'Me da igual, elige tú.', 'Ist mir egal, such du aus.', 'Me da igual'),
    n('es-m015', 'B2', 'Alltag', 'Al final no nos dio tiempo a verlo todo.', 'Am Ende hatten wir keine Zeit, alles anzuschauen.', 'no nos dio tiempo', { hint: '„dar tiempo a“ = Zeit reichen für.' }),
    n('es-m016', 'B2', 'Alltag', 'Me he quedado sin palabras.', 'Mir fehlen die Worte.', 'sin palabras'),
    n('es-m017', 'B2', 'Alltag', 'Ya que estamos aquí, ¿por qué no entramos?', 'Wo wir schon mal hier sind, warum gehen wir nicht rein?', 'Ya que'),
    n('es-m018', 'B2', 'Alltag', 'Por si acaso, llévate el paraguas.', 'Nimm sicherheitshalber den Regenschirm mit.', 'Por si acaso'),
    n('es-m019', 'B2', 'Gefühle', 'Me hace mucha ilusión volver a verte.', 'Ich freue mich riesig, dich wiederzusehen.', 'Me hace mucha ilusión', { hint: '„hacer ilusión“ = sich (auf etwas) freuen – sehr spanisch.' }),
    n('es-m020', 'B2', 'Gefühle', 'Me da mucha pena que te vayas.', 'Es tut mir sehr leid, dass du gehst.', 'Me da mucha pena', { hint: 'Gefühlsausdruck + que → Subjuntivo (vayas).' }),
    n('es-m021', 'C1', 'Meinung', 'Por mucho que insistas, no voy a cambiar de opinión.', 'So sehr du auch drängst, ich ändere meine Meinung nicht.', 'Por mucho que insistas'),
    n('es-m022', 'C1', 'Meinung', 'Cabe destacar que los resultados son provisionales.', 'Hervorzuheben ist, dass die Ergebnisse vorläufig sind.', 'Cabe destacar'),
    n('es-m023', 'C1', 'Meinung', 'No es que no quiera, es que no puedo.', 'Es ist nicht so, dass ich nicht will – ich kann einfach nicht.', 'No es que no quiera', { hint: '„No es que“ + Subjuntivo.' }),
    n('es-m024', 'C1', 'Meinung', 'De haberlo sabido, habría venido antes.', 'Hätte ich das gewusst, wäre ich früher gekommen.', 'De haberlo sabido', { variants: ['Si lo hubiera sabido, habría venido antes.'] }),
    n('es-m025', 'C1', 'Meinung', 'Siempre y cuando se respeten los plazos, no hay problema.', 'Solange die Fristen eingehalten werden, gibt es kein Problem.', 'Siempre y cuando'),
    n('es-m026', 'C1', 'Redewendungen', 'No hay mal que por bien no venga.', 'Jedes Unglück hat auch sein Gutes.', 'no venga'),
    n('es-m027', 'C1', 'Redewendungen', 'Le estás dando demasiadas vueltas.', 'Du denkst zu viel darüber nach.', 'dando demasiadas vueltas', { hint: '„darle vueltas a algo“ = über etwas grübeln.' }),
    n('es-m028', 'C1', 'Redewendungen', 'Eso es harina de otro costal.', 'Das ist eine ganz andere Geschichte.', 'harina de otro costal'),
    n('es-m029', 'C1', 'Redewendungen', 'Me ha tomado el pelo.', 'Er hat mich auf den Arm genommen.', 'tomado el pelo'),
    n('es-m030', 'C1', 'Redewendungen', 'Vamos a dejarlo estar, no merece la pena.', 'Lassen wir es gut sein, es lohnt sich nicht.', 'no merece la pena', { variants: ['Vamos a dejarlo, no vale la pena.'] }),
  ],
};
