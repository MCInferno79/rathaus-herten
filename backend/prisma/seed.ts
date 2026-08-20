import { PrismaClient, QuestType, SituationRating } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const departments = [
  { slug: 'info', name: 'Infotheke / Eingangsbereich', shortName: 'Info', description: 'Erste Orientierung, Wegweisung und ein freundlicher Start in den Rathausbesuch.', tasks: ['Orientierung', 'Zuständigkeiten finden', 'Besucher unterstützen'], location: 'Eingangsbereich', icon: 'info' },
  { slug: 'buergerbuero', name: 'Bürgerbüro', shortName: 'Bürgerbüro', description: 'Anlaufstelle für Meldeangelegenheiten, Ausweise, Pässe und weitere häufige Bürgerdienste.', tasks: ['Meldeangelegenheiten', 'Ausweisdokumente', 'Bescheinigungen'], location: 'Nordflügel', icon: 'id-card' },
  { slug: 'personal', name: 'Personal', shortName: 'Personal', description: 'Hier geht es um Menschen, die für die Stadt arbeiten: Einstieg, Entwicklung und Personalprozesse.', tasks: ['Ausbildung', 'Bewerbungen', 'Personalbetreuung'], location: 'Westflügel', icon: 'people' },
  { slug: 'organisation', name: 'Organisation', shortName: 'Organisation', description: 'Organisation verbindet Strukturen, Prozesse und gute Zusammenarbeit im Rathaus.', tasks: ['Abläufe', 'Zuständigkeiten', 'Arbeitsorganisation'], location: 'Westflügel', icon: 'flow' },
  { slug: 'logistik', name: 'Interne Logistik', shortName: 'Logistik', description: 'Arbeitsmittel, interne Lieferungen und praktische Unterstützung für den Verwaltungsalltag.', tasks: ['Arbeitsmittel', 'Lieferungen', 'Ausstattung'], location: 'Südflügel', icon: 'box' },
  { slug: 'sozialverwaltung', name: 'Sozialverwaltung', shortName: 'Soziales', description: 'Orientierung und Unterstützung rund um soziale Leistungen – mit besonderem Blick auf verständliche Beratung.', tasks: ['Erstorientierung', 'Unterlagen', 'Zuständigkeiten'], location: 'Ostflügel', icon: 'hands' }
] as const;

const rooms = [
  { code: 'EG-INFO', name: 'Infotheke', department: 'info', x: 650, y: 740, width: 300, height: 180, description: 'Offener Empfangsbereich mit Infotheke.' },
  { code: 'EG-WARTE', name: 'Wartebereich', department: 'info', x: 970, y: 720, width: 280, height: 200, description: 'Sitzbereich für Besucherinnen und Besucher.' },
  { code: 'EG-BB1', name: 'Bürgerbüro', department: 'buergerbuero', x: 180, y: 170, width: 360, height: 250, description: 'Fiktiv angeordneter Servicebereich des Spiels.' },
  { code: 'EG-PERS', name: 'Personalbüro', department: 'personal', x: 180, y: 480, width: 360, height: 250, description: 'Spielerischer Personalbereich.' },
  { code: 'EG-ORG', name: 'Organisation', department: 'organisation', x: 600, y: 170, width: 360, height: 250, description: 'Bürobereich für Organisationsaufgaben.' },
  { code: 'EG-LOG', name: 'Interne Logistik', department: 'logistik', x: 1020, y: 170, width: 360, height: 250, description: 'Arbeitsmittel und interne Services.' },
  { code: 'EG-SOZ', name: 'Sozialverwaltung', department: 'sozialverwaltung', x: 1020, y: 480, width: 360, height: 250, description: 'Fiktiver Beratungsbereich.' },
  { code: 'EG-BESP', name: 'Besprechungsraum', department: 'organisation', x: 600, y: 470, width: 360, height: 210, description: 'Hier entstehen Entscheidungen. Und manchmal weitere Besprechungen.' },
  { code: 'EG-KAFFEE', name: 'Teeküche', department: 'logistik', x: 1420, y: 170, width: 170, height: 250, description: 'Kleine Teeküche mit Kaffeemaschine.' },
  { code: 'EG-FLUR', name: 'Hauptflur', department: 'info', x: 560, y: 690, width: 820, height: 160, description: 'Breiter Hauptflur als zentrale Verbindung.' }
];

const npcSeeds = [
  { key: 'info-lena', displayName: 'Lena Berger', role: 'Infotheke', department: 'info', room: 'EG-INFO', x: 790, y: 790, sprite: 'teal', description: 'Begrüßt neue Besucher und erklärt die Rathauswelt.' },
  { key: 'info-besucher', displayName: 'Tom Neumann', role: 'Besucher', department: 'info', room: 'EG-WARTE', x: 1090, y: 790, sprite: 'orange', description: 'Sucht seinen Termin und ist ein wenig zu früh.' },
  { key: 'bb-aylin', displayName: 'Aylin Demir', role: 'Sachbearbeitung Bürgerbüro', department: 'buergerbuero', room: 'EG-BB1', x: 320, y: 300, sprite: 'blue', description: 'Erklärt typische Anliegen des Bürgerbüros.' },
  { key: 'bb-mark', displayName: 'Markus Feld', role: 'Besucher', department: 'buergerbuero', room: 'EG-BB1', x: 450, y: 340, sprite: 'red', description: 'Ist neu in Herten und möchte wissen, wo er anfangen soll.' },
  { key: 'pers-mia', displayName: 'Mia Hoffmann', role: 'Personalentwicklung', department: 'personal', room: 'EG-PERS', x: 315, y: 610, sprite: 'violet', description: 'Spricht über Ausbildung, Bewerbung und Entwicklung.' },
  { key: 'pers-azubi', displayName: 'Noah Peters', role: 'Auszubildender', department: 'personal', room: 'EG-PERS', x: 450, y: 640, sprite: 'green', description: 'Ist selbst neu in der Verwaltung und kennt das Gefühl des ersten Tages.' },
  { key: 'org-sarah', displayName: 'Sarah König', role: 'Organisationsberatung', department: 'organisation', room: 'EG-ORG', x: 745, y: 300, sprite: 'gold', description: 'Denkt in Abläufen, Rollen und verständlichen Prozessen.' },
  { key: 'org-kollege', displayName: 'Ben Lorenz', role: 'Kollege', department: 'organisation', room: 'EG-BESP', x: 790, y: 570, sprite: 'gray', description: 'Hat eine Frage zu einem unnötig komplizierten Ablauf.' },
  { key: 'log-jule', displayName: 'Jule Winter', role: 'Interne Logistik', department: 'logistik', room: 'EG-LOG', x: 1160, y: 300, sprite: 'brown', description: 'Behält Arbeitsmittel und interne Lieferungen im Blick.' },
  { key: 'log-neu', displayName: 'Elias Brandt', role: 'Neuer Mitarbeiter', department: 'logistik', room: 'EG-LOG', x: 1290, y: 340, sprite: 'cyan', description: 'Braucht für seinen Start noch ein paar Arbeitsmittel.' },
  { key: 'soz-kim', displayName: 'Kim Schneider', role: 'Sozialverwaltung', department: 'sozialverwaltung', room: 'EG-SOZ', x: 1160, y: 610, sprite: 'pink', description: 'Hilft beim Sortieren von Anliegen, ohne vorschnelle Rechtsauskünfte zu geben.' },
  { key: 'soz-besuch', displayName: 'Robin Klein', role: 'Ratsuchende Person', department: 'sozialverwaltung', room: 'EG-SOZ', x: 1300, y: 640, sprite: 'lime', description: 'Hat ein Schreiben dabei und möchte wissen, an wen es sich wenden kann.' }
];

const situationSeeds = [
  ['info-weg', 'info', 'Wo ist mein Termin?', 1, 'Eine Besucherin hat einen Termin, kennt aber nur den Namen des Fachbereichs.', 'Besucherin', '„Ich soll heute zur Personalstelle. Wo muss ich denn hin?“', 'Gute Orientierung beginnt mit einer kurzen Klärung und einer verständlichen Wegbeschreibung.', [
    ['Kurz nach dem Ziel fragen und den Weg anhand der Beschilderung erklären.', 'BEST', 'Genau. Erst Ziel klären, dann verständlich lotsen.'],
    ['Einfach irgendeinen Flur nennen, dort wird schon jemand helfen.', 'POOR', 'Das verlagert die Orientierung nur auf die nächste Person.'],
    ['Auf den Lageplan zeigen und zusätzlich den ersten Wegabschnitt erklären.', 'PARTIAL', 'Hilfreich – noch besser ist eine kurze Rückfrage, ob das Ziel wirklich eindeutig ist.']]],
  ['info-falsch', 'info', 'Falscher Bereich', 1, 'Ein Besucher wartet am Eingang und nennt ein Anliegen, das nicht zur Infotheke gehört.', 'Besucher', '„Ich möchte eine Bescheinigung beantragen. Können Sie das direkt hier machen?“', 'Die Infotheke soll keine fachliche Zuständigkeit vortäuschen, sondern sicher weiterleiten.', [
    ['Zuständigkeit prüfen und an den passenden Servicebereich verweisen.', 'BEST', 'Richtig: orientieren, Zuständigkeit klären, weiterleiten.'],
    ['Den Antrag selbst annehmen, obwohl der Ablauf unbekannt ist.', 'POOR', 'Unklare Zuständigkeiten sollten nicht erfunden werden.'],
    ['Nur sagen, dass das hier nicht geht.', 'PARTIAL', 'Sachlich richtig, aber eine hilfreiche Weiterleitung fehlt.']]],
  ['info-frueh', 'info', 'Zu früh zum Termin', 1, 'Eine Person ist deutlich vor ihrem Termin da.', 'Besucher', '„Ich bin schon 40 Minuten zu früh. Was mache ich jetzt?“', 'Freundliche Orientierung kann auch bedeuten, Warteoptionen zu erklären.', [
    ['Wartebereich zeigen und empfehlen, kurz vor dem Termin erneut zur richtigen Stelle zu gehen.', 'BEST', 'Pragmatisch und freundlich.'],
    ['Die Person sofort in ein beliebiges Büro schicken.', 'POOR', 'Das stört Abläufe und hilft der Person nicht.'],
    ['Sagen, dass sie draußen warten muss.', 'PARTIAL', 'Das kann unnötig unfreundlich sein; ein vorhandener Wartebereich ist sinnvoller.']]],
  ['bb-umzug', 'buergerbuero', 'Neu in Herten', 1, 'Eine Person ist gerade nach Herten gezogen und fragt nach den nächsten Schritten.', 'Bürger', '„Ich bin gestern umgezogen. Was muss ich jetzt hier machen?“', 'Bei didaktisch vereinfachten Fällen ist der erste Schritt: Anliegen eingrenzen, Zuständigkeit und benötigte Unterlagen prüfen.', [
    ['Anliegen konkretisieren und prüfen, welche Meldeangelegenheit und Unterlagen relevant sind.', 'BEST', 'Genau: erst sauber klären, dann den passenden Prozess starten.'],
    ['Pauschal versprechen, dass alles sofort erledigt werden kann.', 'POOR', 'Dauer und Voraussetzungen sollten nicht erfunden werden.'],
    ['Nur auf die Website verweisen.', 'PARTIAL', 'Online-Informationen können helfen, ersetzen aber nicht immer die erste Orientierung.']]],
  ['bb-adresse', 'buergerbuero', 'Adresse ändern?', 1, 'Eine Bürgerin sagt, ihre Anschrift habe sich geändert.', 'Bürgerin', '„Meine Adresse ist jetzt anders. Was brauchen Sie von mir?“', 'Nicht raten: zuerst Art der Änderung und die erforderlichen Nachweise klären.', [
    ['Art der Adressänderung klären und anschließend die benötigten Unterlagen prüfen.', 'BEST', 'Richtig – strukturiert und ohne voreilige Annahmen.'],
    ['Sofort eine neue Adresse eintragen, ohne etwas zu prüfen.', 'POOR', 'Änderungen benötigen einen definierten Prozess und ggf. Nachweise.'],
    ['Sagen, sie solle später wiederkommen.', 'PARTIAL', 'Kann nötig sein, aber erst sollte geklärt werden, was konkret fehlt.']]],
  ['bb-unterlagen', 'buergerbuero', 'Unterlagen fehlen', 2, 'Beim Gespräch stellt sich heraus, dass für das Anliegen noch etwas fehlt.', 'Bürger', '„Ich habe leider nicht alles dabei. War der Weg jetzt umsonst?“', 'Gutes Verwaltungshandeln erklärt transparent, was noch benötigt wird und wie es weitergeht.', [
    ['Ruhig erklären, was noch benötigt wird und welche nächsten Schritte möglich sind.', 'BEST', 'Das gibt Klarheit und vermeidet unnötige Unsicherheit.'],
    ['Den Vorgang kommentarlos abbrechen.', 'POOR', 'Die Person sollte verstehen, warum und wie es weitergeht.'],
    ['Trotz fehlender Voraussetzungen einfach weitermachen.', 'PARTIAL', 'Hilfsbereitschaft ist gut, aber notwendige Voraussetzungen können nicht ignoriert werden.']]],
  ['bb-dokument', 'buergerbuero', 'Welches Dokument?', 2, 'Eine Person sagt nur, sie brauche „einen neuen Ausweis“ und ist sich selbst unsicher.', 'Bürger', '„Ich brauche irgendwas Neues, meiner läuft bald ab.“', 'Präzise Rückfragen verhindern Missverständnisse.', [
    ['Nachfragen, um welches Dokument es genau geht, und dann Voraussetzungen erläutern.', 'BEST', 'Genau – konkrete Klärung vor dem nächsten Schritt.'],
    ['Ohne Rückfrage einen Vorgang auswählen.', 'POOR', 'Das kann zum falschen Prozess führen.'],
    ['Mehrere Formulare gleichzeitig ausgeben.', 'PARTIAL', 'Zu viel auf einmal; eine kurze Rückfrage ist einfacher.']]],
  ['pers-ausbildung', 'personal', 'Interesse an Ausbildung', 1, 'Eine Schülerin fragt, welche Ausbildungsmöglichkeiten es bei einer Stadt gibt.', 'Interessentin', '„Ich wusste gar nicht, dass man im Rathaus so viele verschiedene Sachen machen kann.“', 'Recruiting beginnt mit verständlichen Einblicken und einem passenden nächsten Informationsschritt.', [
    ['Interessen erfragen, verschiedene Verwaltungsfelder nennen und auf aktuelle Ausbildungsinformationen verweisen.', 'BEST', 'So wird aus einer allgemeinen Frage ein passender Einstieg.'],
    ['Nur sagen, dass Verwaltung hauptsächlich Akten bedeutet.', 'POOR', 'Das vermittelt ein unnötig enges und verzerrtes Bild.'],
    ['Eine einzelne Ausbildung nennen, ohne nach Interessen zu fragen.', 'PARTIAL', 'Ein Beispiel ist hilfreich, aber die Person könnte ganz andere Interessen haben.']]],
  ['pers-bewerbung', 'personal', 'Bewerbungsunterlagen eingegangen', 2, 'Eine Bewerbung ist eingegangen, aber ein wichtiger Bestandteil scheint zu fehlen.', 'Bewerber', '„Ist meine Bewerbung trotzdem angekommen?“', 'Erst Eingang bestätigen, dann transparent machen, welche Informationen noch benötigt werden.', [
    ['Eingang bestätigen und sachlich erläutern, welche Unterlage noch benötigt wird.', 'BEST', 'Klar, freundlich und nachvollziehbar.'],
    ['Die Bewerbung sofort als ungeeignet einstufen.', 'POOR', 'Fehlende Unterlagen sind nicht automatisch eine fachliche Bewertung.'],
    ['Nichts tun und auf Nachfrage warten.', 'PARTIAL', 'Das lässt unnötige Unsicherheit entstehen.']]],
  ['pers-erster-tag', 'personal', 'Erster Arbeitstag', 1, 'Ein neuer Kollege weiß nicht, an wen er sich zuerst wenden soll.', 'Neuer Mitarbeiter', '„Ich bin neu hier. Wo starte ich überhaupt?“', 'Ein strukturierter Einstieg reduziert Unsicherheit und schafft Orientierung.', [
    ['Ansprechperson und die nächsten organisatorischen Schritte nennen.', 'BEST', 'Ein klarer Startplan hilft sofort.'],
    ['Sagen, er solle erst einmal selbst herumfragen.', 'POOR', 'Das ist vermeidbare Unsicherheit am ersten Tag.'],
    ['Ihn direkt zu einem beliebigen Büro schicken.', 'PARTIAL', 'Besser ist eine verlässliche Ansprechperson.']]],
  ['org-unklar', 'organisation', 'Wer ist zuständig?', 1, 'Zwei Bereiche glauben jeweils, der andere sei für einen internen Ablauf zuständig.', 'Kollege', '„Wir schicken das seit Tagen hin und her. Wer macht es denn jetzt?“', 'Organisation klärt Rollen und Schnittstellen, statt Aufgaben nur weiterzureichen.', [
    ['Ablauf, Ziel und beteiligte Rollen aufnehmen und die Zuständigkeit nachvollziehbar klären.', 'BEST', 'Genau: erst Prozess verstehen, dann Rollen sauber festlegen.'],
    ['Eine Zuständigkeit spontan bestimmen, ohne den Ablauf zu kennen.', 'POOR', 'Das löst das Grundproblem möglicherweise nicht.'],
    ['Eine weitere Stelle in CC nehmen und abwarten.', 'PARTIAL', 'Mehr Beteiligte erzeugen nicht automatisch mehr Klarheit.']]],
  ['org-doppelt', 'organisation', 'Doppelte Dateneingabe', 2, 'Ein Team erfasst dieselbe Information in zwei verschiedenen Listen.', 'Mitarbeiterin', '„Wir tippen das zweimal ab. Das war schon immer so.“', 'Gute Organisation hinterfragt unnötige Doppelarbeit und betrachtet Ursache, Nutzen und Risiken.', [
    ['Prozess aufnehmen und prüfen, warum beide Erfassungen existieren und ob eine entfallen kann.', 'BEST', 'Systematisch statt vorschnell – genau richtig.'],
    ['Eine Liste sofort löschen.', 'POOR', 'Ohne Kontext könnten wichtige Funktionen verloren gehen.'],
    ['Nichts ändern, weil es schon immer so war.', 'PARTIAL', 'Stabilität ist wichtig, aber unnötige Arbeit darf hinterfragt werden.']]],
  ['org-besprechung', 'organisation', 'Noch eine Besprechung?', 2, 'Ein Thema soll in die vierte Besprechungsrunde gehen, obwohl die offene Entscheidung klar benannt werden kann.', 'Kollege', '„Sollen wir dafür noch einen Termin einstellen?“', 'Nicht jedes Problem braucht ein Meeting; manchmal reicht eine klar vorbereitete Entscheidung.', [
    ['Prüfen, ob die Entscheidung mit klaren Informationen asynchron getroffen werden kann.', 'BEST', 'Effizient und trotzdem nachvollziehbar.'],
    ['Grundsätzlich alle Besprechungen absagen.', 'POOR', 'Manche Themen brauchen Austausch; pauschale Regeln helfen nicht.'],
    ['Sofort einen zweistündigen Termin mit allen einstellen.', 'PARTIAL', 'Das könnte unnötig groß sein.']]],
  ['log-stuhl', 'logistik', 'Der Bürostuhl wackelt', 1, 'Ein Mitarbeiter meldet einen defekten Bürostuhl.', 'Mitarbeiter', '„Der Stuhl ist wirklich durch. Wie bekomme ich Ersatz?“', 'Arbeitsmittel sollten geordnet gemeldet und geprüft werden, damit Ersatz oder Reparatur organisiert werden kann.', [
    ['Defekt aufnehmen, den vorgesehenen Meldeweg nutzen und Reparatur oder Ersatz prüfen lassen.', 'BEST', 'Strukturiert und sicher.'],
    ['Irgendeinen Stuhl aus einem anderen Büro holen.', 'POOR', 'Das verschiebt das Problem und erzeugt neue Unklarheiten.'],
    ['Den Stuhl weiterverwenden lassen, bis er ganz kaputt ist.', 'PARTIAL', 'Bei einem Defekt sollte eine sichere Lösung geprüft werden.']]],
  ['log-arbeitsmittel', 'logistik', 'Arbeitsmittel für den Start', 1, 'Ein neuer Mitarbeiter hat noch nicht alle benötigten Arbeitsmittel.', 'Neuer Mitarbeiter', '„Mir fehlen noch Headset und Zugangskarte. Wer hilft?“', 'Bedarf aufnehmen, Zuständigkeiten unterscheiden und die passenden Stellen einbinden.', [
    ['Fehlende Dinge erfassen und je nach Zuständigkeit an die passenden internen Stellen geben.', 'BEST', 'So bleibt der Start organisiert.'],
    ['Alles selbst versprechen, obwohl mehrere Stellen zuständig sein können.', 'POOR', 'Unklare Versprechen helfen nicht.'],
    ['Nur das Headset betrachten und die Zugangskarte ignorieren.', 'PARTIAL', 'Der Bedarf sollte vollständig aufgenommen werden.']]],
  ['log-lieferung', 'logistik', 'Lieferung ohne Raum', 2, 'Eine interne Lieferung ist angekommen, aber auf dem Begleitzettel fehlt der Zielraum.', 'Lieferdienst', '„Wo soll das Paket hin?“', 'Interne Logistik sollte Empfänger und Ziel eindeutig klären, bevor etwas abgestellt wird.', [
    ['Empfänger anhand der vorhandenen Angaben ermitteln und Zielraum bestätigen.', 'BEST', 'Damit landet die Lieferung zuverlässig am richtigen Ort.'],
    ['Das Paket im Flur abstellen.', 'POOR', 'Unbeaufsichtigtes Abstellen ist keine saubere Lösung.'],
    ['An die nächstgelegene Person übergeben.', 'PARTIAL', 'Das kann zufällig funktionieren, ist aber nicht nachvollziehbar.']]],
  ['soz-schreiben', 'sozialverwaltung', 'Schreiben nicht verstanden', 1, 'Eine ratsuchende Person versteht ein Schreiben nicht und ist unsicher, was sie tun soll.', 'Ratsuchende Person', '„Ich verstehe das Schreiben überhaupt nicht. Können Sie mir sagen, was jetzt passiert?“', 'Zuerst Schreiben und Anliegen einordnen; unbekannte Rechtsfolgen nicht erfinden.', [
    ['Schreiben gemeinsam einordnen, Zuständigkeit prüfen und verständlich den nächsten sicheren Schritt erklären.', 'BEST', 'Hilfreich, ohne etwas zu versprechen, das noch geprüft werden muss.'],
    ['Eine verbindliche Rechtsfolge behaupten, ohne den Fall zu kennen.', 'POOR', 'Das wäre fachlich riskant und entspricht nicht dem Trainingsziel.'],
    ['Nur sagen, dass das Schreiben doch eindeutig sei.', 'PARTIAL', 'Das hilft der Person nicht beim Verstehen.']]],
  ['soz-leistung', 'sozialverwaltung', 'Welche Leistung passt?', 2, 'Eine Person fragt allgemein nach finanzieller Unterstützung, nennt aber kaum Details.', 'Bürgerin', '„Ich weiß gar nicht, ob ich irgendwo Unterstützung beantragen kann.“', 'Bei unklaren sozialen Anliegen steht eine respektvolle Erstorientierung vor einer vorschnellen Festlegung.', [
    ['Anliegen und Lebenssituation nur soweit nötig klären und die passende Zuständigkeit ermitteln.', 'BEST', 'Respektvoll und strukturiert.'],
    ['Sofort eine bestimmte Leistung zusagen.', 'POOR', 'Ansprüche dürfen ohne Prüfung nicht behauptet werden.'],
    ['Die Person mit einer langen Liste aller Leistungen wegschicken.', 'PARTIAL', 'Information ist gut, aber ohne Orientierung schnell überfordernd.']]],
  ['soz-fehlt', 'sozialverwaltung', 'Ein Nachweis fehlt', 2, 'Für die weitere Bearbeitung ist ein Nachweis nicht vorhanden.', 'Ratsuchende Person', '„Ich finde das Dokument gerade nicht. Was mache ich jetzt?“', 'Transparent erklären, was benötigt wird und welche realistischen nächsten Schritte es gibt.', [
    ['Erklären, welcher Nachweis benötigt wird und wie die Person ihn nachreichen oder beschaffen kann.', 'BEST', 'Das schafft Klarheit.'],
    ['Unterstellen, die Person wolle nicht mitwirken.', 'POOR', 'Unnötig wertend und nicht sachgerecht.'],
    ['Das fehlende Dokument einfach ignorieren.', 'PARTIAL', 'Wenn es erforderlich ist, muss es geklärt werden.']]],
  ['soz-falsch', 'sozialverwaltung', 'Nicht zuständig – trotzdem helfen', 1, 'Ein Anliegen gehört wahrscheinlich zu einer anderen Stelle.', 'Bürger', '„Bin ich hier überhaupt richtig?“', 'Auch bei fehlender Zuständigkeit kann gute Verwaltung Orientierung geben.', [
    ['Kurz prüfen, wohin das Anliegen gehört, und möglichst konkret weiterleiten.', 'BEST', 'Genau: nicht abweisen, sondern orientieren.'],
    ['Nur „Nein“ sagen.', 'POOR', 'Formal vielleicht korrekt, aber nicht hilfreich.'],
    ['Den Fall trotzdem vollständig bearbeiten wollen.', 'PARTIAL', 'Hilfsbereitschaft ist gut, Zuständigkeiten müssen aber beachtet werden.']]]
] as const;

async function ensureAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.startsWith('CHANGE_ME')) {
    throw new Error('ADMIN_PASSWORD muss beim ersten Start auf einen sicheren Wert gesetzt werden.');
  }
  const existing = await prisma.adminUser.findUnique({ where: { username } });
  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.adminUser.create({ data: { username, passwordHash } });
    console.log(`Initialer Admin '${username}' wurde angelegt.`);
  }
}

async function main() {
  await ensureAdmin();
  const seeded = await prisma.configuration.findUnique({ where: { key: 'seedVersion' } });
  const existingContent = await prisma.department.findUnique({ where: { slug: 'info' } });
  if (seeded || existingContent) {
    if (!seeded) await prisma.configuration.upsert({ where: { key: 'seedVersion' }, update: { value: 1 }, create: { key: 'seedVersion', value: 1, description: 'Seed-Schutzmarke' } });
    console.log('Demo-Inhalte sind bereits vorhanden; Seed wird nicht erneut überschrieben.');
    return;
  }

  const depMap = new Map<string, string>();
  for (const d of departments) {
    const row = await prisma.department.create({ data: { ...d, tasks: d.tasks as unknown as string[] } });
    depMap.set(d.slug, row.id);
  }

  const roomMap = new Map<string, string>();
  for (const r of rooms) {
    const row = await prisma.room.create({ data: { code: r.code, name: r.name, floor: 0, x: r.x, y: r.y, width: r.width, height: r.height, description: r.description, departmentId: depMap.get(r.department) } });
    roomMap.set(r.code, row.id);
  }

  const npcMap = new Map<string, string>();
  for (const n of npcSeeds) {
    const row = await prisma.npc.create({ data: { key: n.key, displayName: n.displayName, role: n.role, description: n.description, sprite: n.sprite, x: n.x, y: n.y, departmentId: depMap.get(n.department), roomId: roomMap.get(n.room) } });
    npcMap.set(n.key, row.id);
  }

  const dialogData = [
    { npc: 'info-lena', key: 'welcome', title: 'Willkommen im Rathaus', steps: [
      ['Lena Berger', 'Willkommen im Rathaus Herten! Schön, dass du da bist. Diese Etage ist eine spielerische Rathauswelt – kein echter Gebäudegrundriss.'],
      ['Lena Berger', 'Du kannst dich frei umsehen, Mitarbeitende ansprechen und sechs Bereiche kennenlernen. Danach warten kurze Praxissituationen auf dich.'],
      ['Lena Berger', 'Für Gespräche, gelöste Fälle und Entdeckungen bekommst du Erfahrungspunkte. Es gibt keine feste Reihenfolge – geh einfach dorthin, was dich interessiert.'],
      ['Lena Berger', 'Steuerung: WASD oder Pfeiltasten. Mit E oder Leertaste sprichst du Personen an und untersuchst Dinge. Viel Spaß bei deinem ersten Tag!']
    ]},
    { npc: 'bb-aylin', key: 'bb-intro', title: 'Bürgerbüro kennenlernen', steps: [
      ['Aylin Demir', 'Im Bürgerbüro landen viele Anliegen, bei denen gute Vorbereitung und klare Rückfragen wichtig sind.'],
      ['Aylin Demir', 'Im echten Arbeitsalltag gelten natürlich konkrete Verfahren. Hier trainieren wir bewusst vereinfacht: erst Anliegen klären, dann Zuständigkeit und Unterlagen prüfen.']
    ]},
    { npc: 'pers-mia', key: 'personal-intro', title: 'Personal kennenlernen', steps: [
      ['Mia Hoffmann', 'Eine Verwaltung braucht ganz unterschiedliche Berufe und Perspektiven. Personal ist viel mehr als nur Verträge verwalten.'],
      ['Mia Hoffmann', 'Im Spiel geht es um gute Einstiege, verständliche Kommunikation und darum, Menschen passend weiterzuhelfen.']
    ]},
    { npc: 'org-sarah', key: 'org-intro', title: 'Organisation kennenlernen', steps: [
      ['Sarah König', 'Wenn ein Ablauf unnötig kompliziert ist, lohnt sich ein Blick auf Rollen, Schnittstellen und das eigentliche Ziel.'],
      ['Sarah König', 'Organisation bedeutet nicht, für alles eine neue Regel zu schreiben. Oft ist weniger Komplexität die bessere Lösung.']
    ]},
    { npc: 'log-jule', key: 'log-intro', title: 'Logistik kennenlernen', steps: [
      ['Jule Winter', 'Vom Bürostuhl bis zur internen Lieferung: Viele kleine Dinge müssen funktionieren, damit andere gut arbeiten können.'],
      ['Jule Winter', 'Die Kaffeemaschine zählt übrigens nicht offiziell zur kritischen Infrastruktur. Manche Kolleginnen und Kollegen würden widersprechen.']
    ]},
    { npc: 'soz-kim', key: 'soz-intro', title: 'Sozialverwaltung kennenlernen', steps: [
      ['Kim Schneider', 'Menschen kommen mit sehr unterschiedlichen Situationen zu uns. Zuhören, verständlich erklären und sauber prüfen ist besonders wichtig.'],
      ['Kim Schneider', 'Die Fälle hier sind fiktiv und vereinfacht. Wir geben im Spiel keine verbindliche Rechtsberatung.']
    ]}
  ];
  for (const d of dialogData) {
    const dialog = await prisma.dialog.create({ data: { key: d.key, title: d.title, npcId: npcMap.get(d.npc) } });
    for (let i = 0; i < d.steps.length; i++) {
      const [speaker, text] = d.steps[i];
      await prisma.dialogStep.create({ data: { dialogId: dialog.id, orderIndex: i, speaker, text, action: i === d.steps.length - 1 ? { type: 'unlockDepartmentSituations' } : undefined } });
    }
  }

  for (const [key, department, title, difficulty, scenario, counterpartRole, dialogText, explanation, choices] of situationSeeds) {
    const s = await prisma.situation.create({ data: { key, departmentId: depMap.get(department)!, title, difficulty, scenario, counterpartRole, dialogText, explanation, points: difficulty === 1 ? 10 : 15, xp: difficulty === 1 ? 25 : 35, tags: [department, 'training', 'fiktiv'] } });
    for (const [text, rating, feedback] of choices) {
      await prisma.situationChoice.create({ data: { situationId: s.id, text, rating: rating as SituationRating, feedback } });
    }
  }

  const quests = [
    ['erste-runde', 'info', 'info-lena', 'Die erste Runde', 'Besuche einen weiteren Fachbereich.', QuestType.VISIT_DEPARTMENT, { anyExcept: 'info' }, 30, 'Du hast dich im Rathaus orientiert.'],
    ['buergerkontakt', 'buergerbuero', 'bb-aylin', 'Erster Bürgerfall', 'Löse eine Praxissituation im Bürgerbüro.', QuestType.SOLVE_SITUATION, { department: 'buergerbuero', count: 1 }, 35, 'Der erste Bürgerfall ist geschafft.'],
    ['kennenlernen', 'personal', 'pers-mia', 'Kollegium kennenlernen', 'Sprich mit drei relevanten Mitarbeitenden.', QuestType.TALK_TO_NPC, { count: 3 }, 35, 'Du kennst schon mehrere Perspektiven.'],
    ['prozessblick', 'organisation', 'org-sarah', 'Prozessblick', 'Löse eine Organisations-Situation.', QuestType.SOLVE_SITUATION, { department: 'organisation', count: 1 }, 35, 'Du hast einen Prozess strukturiert betrachtet.'],
    ['arbeitsmittel', 'logistik', 'log-jule', 'Alles am Platz', 'Entdecke die Teeküche und löse einen Logistikfall.', QuestType.DISCOVER_ROOM, { roomCode: 'EG-KAFFEE' }, 30, 'Nebenbei hast du auch die Kaffeemaschine gefunden.'],
    ['orientierung-sozial', 'sozialverwaltung', 'soz-kim', 'Gut weiterhelfen', 'Löse eine Situation in der Sozialverwaltung.', QuestType.SOLVE_SITUATION, { department: 'sozialverwaltung', count: 1 }, 40, 'Orientierung kann bereits eine große Hilfe sein.']
  ] as const;
  for (const [key, dep, giver, title, description, type, target, xp, rewardText] of quests) {
    await prisma.quest.create({ data: { key, departmentId: depMap.get(dep), giverNpcId: npcMap.get(giver), title, description, type, target, xp, rewardText } });
  }

  const achievements = [
    ['rathaus-neuling', 'Rathaus-Neuling', 'Du hast deinen ersten wichtigen Dialog geführt.', 'door', { type: 'dialogCount', count: 1 }, 10],
    ['orientierungstalent', 'Orientierungstalent', 'Du hast drei Bereiche entdeckt.', 'map', { type: 'departmentsVisited', count: 3 }, 15],
    ['erste-amtshilfe', 'Erste Amtshilfe', 'Du hast deinen ersten Fall gelöst.', 'spark', { type: 'situationsSolved', count: 1 }, 15],
    ['buergerbuero-profi', 'Bürgerbüro-Profi', 'Du hast alle Startfälle im Bürgerbüro gelöst.', 'id-card', { type: 'departmentSituationsSolved', department: 'buergerbuero', count: 4 }, 25],
    ['organisationsgenie', 'Organisationsgenie', 'Du hast alle Organisationsfälle gelöst.', 'flow', { type: 'departmentSituationsSolved', department: 'organisation', count: 3 }, 25],
    ['logistik-laeuft', 'Logistik läuft', 'Du hast alle Logistikfälle gelöst.', 'box', { type: 'departmentSituationsSolved', department: 'logistik', count: 3 }, 25],
    ['rathaus-kenner', 'Rathaus-Kenner', 'Du hast alle sechs Startbereiche besucht.', 'building', { type: 'departmentsVisited', count: 6 }, 30],
    ['fallprofi', 'Fallprofi', 'Du hast zehn Praxissituationen gelöst.', 'check', { type: 'situationsSolved', count: 10 }, 30],
    ['kaffee-entdecker', 'Kaffee-Entdecker', 'Du hast die Teeküche entdeckt.', 'coffee', { type: 'roomVisited', roomCode: 'EG-KAFFEE' }, 10],
    ['alle-tueren', 'Alle Türen stehen offen', 'Du hast alle 20 Startfälle gelöst.', 'key', { type: 'situationsSolved', count: 20 }, 50]
  ] as const;
  for (const [key, title, description, icon, criteria, xp] of achievements) {
    await prisma.achievement.create({ data: { key, title, description, icon, criteria, xp } });
  }

  await prisma.configuration.createMany({ data: [
    { key: 'gameTitle', value: 'Rathaus Herten – Dein erster Tag', description: 'Öffentlich sichtbarer Spieltitel' },
    { key: 'interiorDisclaimer', value: 'Die Innenraumaufteilung ist eine fiktive, spielerisch optimierte Rathauswelt und kein realer Gebäudegrundriss.', description: 'Hinweis zur fiktiven Innenraumkarte' },
    { key: 'ambientTexts', value: {
      coffee: 'Lebenselixier der Verwaltung. Zumindest vor 9 Uhr.',
      printer: 'Der Drucker ist betriebsbereit. Das allein ist schon ein Erfolg.',
      meeting: 'Hier entstehen Entscheidungen. Und manchmal weitere Besprechungen.',
      board: 'Zwischen Fortbildungshinweisen und Raumänderungen hängt ein Zettel: „Kuchen in der Teeküche.“'
    }, description: 'Kurze optionale Interaktionstexte in der Spielwelt' },
    { key: 'levelTable', value: [
      { level: 1, minXp: 0, title: 'Rathaus-Neuling' },
      { level: 2, minXp: 100, title: 'Flur-Finder' },
      { level: 3, minXp: 250, title: 'Zuständigkeits-Spürnase' },
      { level: 4, minXp: 450, title: 'Akten-Akrobat' },
      { level: 5, minXp: 700, title: 'Rathaus-Routinier' },
      { level: 6, minXp: 1000, title: 'Verwaltungs-Versteher' }
    ], description: 'Levelgrenzen und humorvolle Bezeichnungen' },
    { key: 'seedVersion', value: 1, description: 'Verhindert Überschreiben administrativ geänderter Demo-Inhalte beim Neustart.' }
  ] });

  console.log(`Seed abgeschlossen: ${departments.length} Bereiche, ${npcSeeds.length} NPCs, ${situationSeeds.length} Situationen.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(() => prisma.$disconnect());
