import type { Pack, NoteSrc } from './types';

type D = [text: string, de: string, cloze: string, cue?: string, cv?: string[]];
const notes: NoteSrc[] = [];
function unit(id: string, level: string, topic: string, question: string, explain: string, drills: D[]) {
  notes.push({ id, kind: 'rule', level, topic, text: question, de: explain, cloze: '' });
  drills.forEach(([text, de, cloze, cue, cv], i) => notes.push({ id: `${id}-${i + 1}`, kind: 'drill', rule: id, level, topic, text, de, cloze, cue, clozeVariants: cv }));
}

unit('en-g01', 'B2', 'Present Perfect oder Past Simple', 'Wann Present Perfect, wann Past Simple?',
  `- **Past Simple**: abgeschlossener Zeitpunkt in der Vergangenheit – yesterday, in 2019, last week, ago
- **Present Perfect**: Bezug zur Gegenwart, kein konkreter Zeitpunkt – ever, never, already, yet, so far, since/for
- Typischer deutscher Fehler: „I have seen him yesterday“ → **I saw him yesterday.**`,
  [['I saw him yesterday.', 'Ich habe ihn gestern gesehen.', 'saw', '(see)'],
   ['I have never been to Japan.', 'Ich war noch nie in Japan.', 'have never been', '(never / be)'],
   ['We moved here three years ago.', 'Wir sind vor drei Jahren hierhergezogen.', 'moved', '(move)'],
   ["Have you finished the report yet?", 'Bist du schon mit dem Bericht fertig?', 'Have you finished', '(finish – you)'],
   ["She has worked here since 2020.", 'Sie arbeitet seit 2020 hier.', 'has worked', '(work)', ['has been working']]]);

unit('en-g02', 'B2', 'Conditionals', 'Wie bildet man Second, Third und Mixed Conditional?',
  `- **Second** (unwahrscheinlich, jetzt): If I **had** more time, I **would travel**.
- **Third** (irreal, Vergangenheit): If I **had known**, I **would have called**.
- **Mixed**: If I **had taken** the job, I **would be** in London now.
- Kein „would“ im if-Satz!`,
  [['If I had more time, I would travel more.', 'Wenn ich mehr Zeit hätte, würde ich mehr reisen.', 'had', '(have)'],
   ['If we had left earlier, we would have caught the train.', 'Wären wir früher losgegangen, hätten wir den Zug erwischt.', 'would have caught', '(catch)'],
   ['If she had taken the job, she would be in London now.', 'Hätte sie den Job angenommen, wäre sie jetzt in London.', 'would be', '(be)'],
   ["If it rains, we'll stay inside.", 'Wenn es regnet, bleiben wir drinnen.', 'rains', '(rain)'],
   ['What would you do if you won the lottery?', 'Was würdest du tun, wenn du im Lotto gewinnen würdest?', 'won', '(win)']]);

unit('en-g03', 'C1', 'Inversion', 'Wann dreht man im Englischen Subjekt und Hilfsverb um?',
  `Nach verneinenden oder einschränkenden Ausdrücken am Satzanfang (formell, betonend):
- **Never have I** seen …, **Rarely do we** …, **Not only did** she …, **Hardly had** we …
- **Only then did** I realize …
- Auch als Ersatz für if: **Had I known**, … / **Should you** need anything, …`,
  [['Never have I seen such a mess.', 'So ein Chaos habe ich noch nie gesehen.', 'have I seen', '(never / I / see)'],
   ['Rarely do we get such good feedback.', 'Selten bekommen wir so gutes Feedback.', 'do we get', '(rarely / we / get)'],
   ['Only then did I realize my mistake.', 'Erst da wurde mir mein Fehler klar.', 'did I realize', '(only then / I / realize)'],
   ['Had I known, I would have told you.', 'Hätte ich es gewusst, hätte ich es dir gesagt.', 'Had I known', '(= if I had known)'],
   ['Should you need anything, just let me know.', 'Falls du etwas brauchst, sag einfach Bescheid.', 'Should you need', '(= if you need)']]);

unit('en-g04', 'C1', 'wish & if only', 'Wie drückt man Wünsche und Bedauern mit „wish“ aus?',
  `- Gegenwart: I wish I **knew** / I wish I **were** (AmE auch was)
- Vergangenheit: I wish I **had studied** more.
- Ärger über andere: I wish you **would** stop interrupting.
- **If only** = noch stärker: If only I **had listened**!`,
  [['I wish I knew the answer.', 'Ich wünschte, ich wüsste die Antwort.', 'knew', '(know)'],
   ['I wish I had studied harder.', 'Hätte ich doch mehr gelernt.', 'had studied', '(study)'],
   ['I wish you would stop interrupting me.', 'Ich wünschte, du würdest aufhören, mich zu unterbrechen.', 'would stop', '(stop)'],
   ['If only I had listened to you.', 'Hätte ich bloß auf dich gehört.', 'had listened', '(listen)'],
   ['I wish I were more patient.', 'Ich wünschte, ich wäre geduldiger.', 'were', '(be)', ['was']]]);

unit('en-g05', 'B2', 'Gerund oder Infinitiv', 'Wann -ing, wann to + Infinitiv?',
  `- Nur **-ing**: enjoy, avoid, mind, consider, suggest, finish
- Nur **to**: decide, plan, hope, agree, refuse, manage
- Bedeutung ändert sich: **stop to** smoke (anhalten, um zu rauchen) ≠ **stop smoking** (aufhören)
- **remember to** (nicht vergessen) ≠ **remember -ing** (sich erinnern)`,
  [['I enjoy working with you.', 'Ich arbeite gern mit dir zusammen.', 'working', '(work)'],
   ['We decided to postpone the meeting.', 'Wir haben beschlossen, das Meeting zu verschieben.', 'to postpone', '(postpone)'],
   ['He stopped smoking last year.', 'Er hat letztes Jahr mit dem Rauchen aufgehört.', 'smoking', '(smoke – aufhören)'],
   ['Remember to lock the door.', 'Denk daran, die Tür abzuschließen.', 'to lock', '(lock – nicht vergessen)'],
   ['Would you mind closing the window?', 'Würde es dir etwas ausmachen, das Fenster zu schließen?', 'closing', '(close)']]);

unit('en-g06', 'C1', 'Modal Perfects', 'Wie spricht man über Vermutungen und Kritik in der Vergangenheit?',
  `Modalverb + **have** + Partizip:
- **must have** = sicher passiert: She must have forgotten.
- **can't have** = sicher nicht: He can't have seen it.
- **might/could have** = vielleicht
- **should have** = hätte sollen (Kritik/Bedauern)`,
  [['She must have forgotten about it.', 'Sie hat es bestimmt vergessen.', 'must have forgotten', '(sicher – forget)'],
   ["He can't have seen the email.", 'Er kann die Mail nicht gesehen haben.', "can't have seen", '(sicher nicht – see)'],
   ['You should have told me earlier.', 'Du hättest es mir früher sagen sollen.', 'should have told', '(Kritik – tell)'],
   ['They might have missed the bus.', 'Vielleicht haben sie den Bus verpasst.', 'might have missed', '(vielleicht – miss)'],
   ["We could have won if we'd tried harder.", 'Wir hätten gewinnen können, wenn wir uns mehr angestrengt hätten.', 'could have won', '(win)']]);

unit('en-g07', 'B2', 'Passiv & have something done', 'Wie bildet man das Passiv – und was ist „have something done“?',
  `- Passiv: **be** + Partizip – The report **was written** by Anna. / It **is being** repaired.
- **have/get something done**: etwas machen lassen – I **had my car repaired**.
- Deutsches „lassen“ → have/get … done, nicht „let“.`,
  [['The report was written by Anna.', 'Der Bericht wurde von Anna geschrieben.', 'was written', '(write)'],
   ['The road is being repaired.', 'Die Straße wird gerade repariert.', 'is being repaired', '(repair)'],
   ['I had my car repaired yesterday.', 'Ich habe gestern mein Auto reparieren lassen.', 'had my car repaired', '(lassen)', ['got my car repaired']],
   ['The meeting has been canceled.', 'Das Meeting wurde abgesagt.', 'has been canceled', '(cancel)'],
   ['She is getting her hair cut tomorrow.', 'Sie lässt sich morgen die Haare schneiden.', 'getting her hair cut', '(lassen)', ['having her hair cut']]]);

unit('en-g08', 'C1', 'Cleft Sentences', 'Wie betont man einen Satzteil mit „What …“ oder „It was … that“?',
  `- **What** I need **is** a break. (statt: I need a break.)
- **It was** Tom **who** found the bug. (Betonung auf Tom)
- **All** I want **is** some peace.
- **The reason why** … **is that** …`,
  [['What I need is a break.', 'Was ich brauche, ist eine Pause.', 'What I need', '(Betonung)'],
   ['It was Tom who found the bug.', 'Es war Tom, der den Fehler gefunden hat.', 'It was', '(Betonung auf Tom)'],
   ['All I want is some peace and quiet.', 'Ich will nur meine Ruhe.', 'All I want', '(nur)'],
   ['What surprised me was how quickly it sold.', 'Was mich überrascht hat, war, wie schnell es verkauft war.', 'What surprised me', '(Betonung)'],
   ['The reason why I called is that I need your help.', 'Ich rufe an, weil ich deine Hilfe brauche.', 'The reason why', '(der Grund)']]);

unit('en-g09', 'B2', 'Präpositionen nach Verben', 'Welche Präpositionen folgen typischen Verben und Adjektiven?',
  `Typische deutsche Stolperfallen:
- **depend on** (nicht „of“), **interested in**, **good at**, **responsible for**
- **married to**, **similar to**, **different from** (AmE auch than)
- **wait for**, **listen to**, **look forward to** + -ing`,
  [['It depends on the weather.', 'Es hängt vom Wetter ab.', 'depends on', '(abhängen von)'],
   ["She's very good at negotiating.", 'Sie ist sehr gut im Verhandeln.', 'good at', '(gut in)'],
   ['Who is responsible for this project?', 'Wer ist für dieses Projekt verantwortlich?', 'responsible for', '(verantwortlich für)'],
   ["He's married to a Spanish woman.", 'Er ist mit einer Spanierin verheiratet.', 'married to', '(verheiratet mit)'],
   ["I'm interested in learning more.", 'Ich möchte gern mehr erfahren.', 'interested in', '(interessiert an)']]);

unit('en-g10', 'C1', 'Reporting Verbs', 'Welche Muster folgen auf Verben wie suggest, deny oder advise?',
  `- **suggest** + -ing / suggest **that** sb (should) do – nie „suggest sb to do“
- **deny / admit** + -ing
- **advise / ask / remind / warn** sb **to** do
- **apologize for** + -ing, **insist on** + -ing`,
  [['She suggested taking a break.', 'Sie schlug vor, eine Pause zu machen.', 'taking', '(take)'],
   ['He denied breaking the window.', 'Er bestritt, das Fenster eingeschlagen zu haben.', 'breaking', '(break)'],
   ['My doctor advised me to rest.', 'Mein Arzt riet mir, mich auszuruhen.', 'advised me to rest', '(advise / rest)'],
   ['He apologized for being late.', 'Er entschuldigte sich für die Verspätung.', 'for being', '(be)'],
   ['They insisted on paying the bill.', 'Sie bestanden darauf, die Rechnung zu bezahlen.', 'on paying', '(pay)']]);

export const enGrammatik: Pack = { id: 'en-grammatik', lang: 'en', title: 'Grammatik B2–C1', level: 'B2–C1', version: 1, notes };
