import type { Holiday } from '../types'
import type { YearType } from './year'

// The words of the holidays, the streak and the year's show. Those of the rest
// are in words.ts, translations.ts and play-words.ts.

export type Feast = {
  feasts: string
  hint: string
  celebrate: string
  flame: string
  // Which of month and day comes first where it is spoken.
  isMonthFirst: boolean
  askBirthday: string
  birthday: (day: string) => string
  badBirthday: string
  names: Record<Holiday, string>
  gift: string
  giftIn: (name: string) => string
  giftWhen: (holiday: string) => string
  streak: (days: number) => string
  notYet: string
  april: string

  year: {
    intro: string
    go: string
    again: string
    foot: (from: string) => string
    tokens: string
    ofTokens: string
    novels: (n: string) => string
    days: string
    ofDays: string
    talks: (messages: string, sessions: string) => string
    best: string
    times: (day: string, times: string) => string
    streak: string
    inARow: string
    between: (from: string, to: string) => string
    hour: string
    // Night, morning, afternoon, evening.
    parts: readonly [string, string, string, string]
    models: string
    ofAll: string
    type: string
    types: Record<YearType, readonly [name: string, why: string]>
    sum: string
    longest: string
  }
}

export const FEAST_EN: Feast = {
  feasts: 'Holidays', hint: 'Click a day to try it out · On the day itself it comes by itself', celebrate: 'Celebrate', flame: 'Flame',
  isMonthFirst: true, askBirthday: 'Birthday, like 12/24', birthday: day => `Birthday: ${day}`, badBirthday: 'Type a date like 12/24.',
  names: { christmas: 'Christmas', newyear: 'New Year', valentine: "Valentine's Day", claude: "Claude's birthday", april: "April Fools'", easter: 'Easter', halloween: 'Halloween', birthday: 'Your birthday' },
  gift: 'A present! Click it', giftIn: name => `In the present: ${name}`, giftWhen: day => `Locked: in his present for ${day}`,
  streak: n => (n === 1 ? '1 day' : `${n} days in a row`), notYet: 'not today yet', april: 'I am ChatGPT!',
  year: {
    intro: 'Your year with Claude', go: 'Click to go on', again: 'Click to watch it again', foot: from => `Click right to go on, left to go back · This computer only, since ${from}`,
    tokens: 'You and Claude got through', ofTokens: 'tokens', novels: n => `As much text as ${n} novels`,
    days: 'You were here on', ofDays: 'days', talks: (m, s) => `${m} messages in ${s} sessions`,
    best: 'Your biggest day', times: (day, times) => `On ${day}, ${times} times a usual day`,
    streak: 'Your longest streak', inARow: 'days in a row', between: (a, b) => `From ${a} to ${b}`,
    hour: 'Your favorite hour', parts: ['While everyone else was asleep', 'Straight to work', 'When the sun is up', 'When the day winds down'],
    models: 'Your top models', ofAll: 'of all tokens', type: 'Your type of the year',
    types: {
      owl: ['The night owl', 'The best ideas come to you after midnight.'], bird: ['The early bird', 'You are at it before the coffee is ready.'], weekend: ['The weekend hero', 'Saturday is a workday, if it is fun.'],
      marathon: ['The marathon runner', 'Day after day after day. Nothing stops you.'], sprinter: ['The sprinter', 'When you go for it, you really go for it.'], explorer: ['The explorer', 'You have to try every model there is.'], regular: ['The all-rounder', 'A bit of everything, and always there.'],
    },
    sum: 'My year with Claude', longest: 'Longest streak',
  },
}

export const FEAST_DE: Feast = {
  feasts: 'Feste', hint: 'Klick zum Ausprobieren · Am Tag selbst kommt es von allein', celebrate: 'Feiern', flame: 'Flamme',
  isMonthFirst: false, askBirthday: 'Geburtstag, z. B. 24.12.', birthday: day => `Geburtstag: ${day}`, badBirthday: 'Gib ein Datum wie 24.12. ein.',
  names: { christmas: 'Weihnachten', newyear: 'Silvester', valentine: 'Valentinstag', claude: 'Claudes Geburtstag', april: '1. April', easter: 'Ostern', halloween: 'Halloween', birthday: 'Dein Geburtstag' },
  gift: 'Ein Geschenk! Klick drauf', giftIn: name => `Im Geschenk: ${name}`, giftWhen: day => `Gesperrt: im Geschenk zu ${day}`,
  streak: n => (n === 1 ? '1 Tag' : `${n} Tage in Folge`), notYet: 'heute noch nicht', april: 'Ich bin ChatGPT!',
  year: {
    intro: 'Dein Jahr mit Claude', go: 'Klick für weiter', again: 'Klick, um es noch mal zu sehen', foot: from => `Klick rechts für weiter, links für zurück · Nur dieser Computer, seit ${from}`,
    tokens: 'So viel habt ihr geschafft', ofTokens: 'Tokens', novels: n => `So viel Text wie in ${n} Romanen`,
    days: 'So oft warst du hier', ofDays: 'Tage', talks: (m, s) => `${m} Nachrichten in ${s} Sitzungen`,
    best: 'Dein stärkster Tag', times: (day, times) => `Am ${day}, ${times}-mal so viel wie sonst`,
    streak: 'Deine längste Serie', inARow: 'Tage in Folge', between: (a, b) => `Vom ${a} bis ${b}`,
    hour: 'Deine Lieblingszeit', parts: ['Als alle anderen schliefen', 'Gleich an die Arbeit', 'Wenn die Sonne hoch steht', 'Wenn der Tag zur Ruhe kommt'],
    models: 'Deine Top-Modelle', ofAll: 'aller Tokens', type: 'Dein Typ des Jahres',
    types: {
      owl: ['Die Nachteule', 'Die besten Ideen kommen dir nach Mitternacht.'], bird: ['Der frühe Vogel', 'Du legst los, bevor der Kaffee fertig ist.'], weekend: ['Der Wochenendheld', 'Samstag ist Arbeitstag, wenn es Spaß macht.'],
      marathon: ['Der Marathonläufer', 'Tag für Tag für Tag. Dich hält nichts auf.'], sprinter: ['Der Sprinter', 'Wenn du loslegst, dann richtig.'], explorer: ['Der Entdecker', 'Du musst jedes Modell ausprobieren.'], regular: ['Der Allrounder', 'Von allem etwas, und immer dabei.'],
    },
    sum: 'Mein Jahr mit Claude', longest: 'Längste Serie',
  },
}

export const FEAST_ES: Feast = {
  feasts: 'Fiestas', hint: 'Haz clic para probarla · El día llega sola', celebrate: 'Celebrar', flame: 'Llama',
  isMonthFirst: false, askBirthday: 'Cumpleaños, p. ej. 24/12', birthday: day => `Cumpleaños: ${day}`, badBirthday: 'Escribe una fecha como 24/12.',
  names: { christmas: 'Navidad', newyear: 'Nochevieja', valentine: 'San Valentín', claude: 'Cumple de Claude', april: '1 de abril', easter: 'Pascua', halloween: 'Halloween', birthday: 'Tu cumpleaños' },
  gift: '¡Un regalo! Haz clic', giftIn: name => `En el regalo: ${name}`, giftWhen: day => `Bloqueado: en el regalo de ${day}`,
  streak: n => (n === 1 ? '1 día' : `${n} días seguidos`), notYet: 'hoy todavía no', april: '¡Soy ChatGPT!',
  year: {
    intro: 'Tu año con Claude', go: 'Haz clic para seguir', again: 'Haz clic para verlo otra vez', foot: from => `Clic a la derecha: seguir, a la izquierda: volver · Solo este equipo, desde el ${from}`,
    tokens: 'Todo lo que habéis hecho', ofTokens: 'tokens', novels: n => `Tanto texto como ${n} novelas`,
    days: 'Has estado aquí', ofDays: 'días', talks: (m, s) => `${m} mensajes en ${s} sesiones`,
    best: 'Tu mejor día', times: (day, times) => `El ${day}, ${times} veces un día normal`,
    streak: 'Tu racha más larga', inARow: 'días seguidos', between: (a, b) => `Del ${a} al ${b}`,
    hour: 'Tu hora favorita', parts: ['Mientras los demás dormían', 'Directo al trabajo', 'Con el sol en lo alto', 'Cuando el día se calma'],
    models: 'Tus modelos favoritos', ofAll: 'de los tokens', type: 'Tu tipo del año',
    types: {
      owl: ['El búho nocturno', 'Las mejores ideas te llegan tras medianoche.'], bird: ['El madrugador', 'Empiezas antes de que salga el café.'], weekend: ['El héroe del finde', 'El sábado se trabaja, si es divertido.'],
      marathon: ['El maratonista', 'Día tras día tras día. Nada te para.'], sprinter: ['El velocista', 'Cuando te pones, te pones de verdad.'], explorer: ['El explorador', 'Tienes que probar todos los modelos.'], regular: ['El todoterreno', 'Un poco de todo, y siempre ahí.'],
    },
    sum: 'Mi año con Claude', longest: 'Racha más larga',
  },
}

export const FEAST_FR: Feast = {
  feasts: 'Fêtes', hint: 'Cliquez pour essayer · Le jour venu, elle arrive toute seule', celebrate: 'Fêter', flame: 'Flamme',
  isMonthFirst: false, askBirthday: 'Anniversaire, ex. 24/12', birthday: day => `Anniversaire : ${day}`, badBirthday: 'Tapez une date comme 24/12.',
  names: { christmas: 'Noël', newyear: 'Nouvel An', valentine: 'Saint-Valentin', claude: 'Anniv. de Claude', april: '1er avril', easter: 'Pâques', halloween: 'Halloween', birthday: 'Votre anniversaire' },
  gift: 'Un cadeau ! Cliquez', giftIn: name => `Dans le cadeau : ${name}`, giftWhen: day => `Verrouillé : dans le cadeau de ${day}`,
  streak: n => (n === 1 ? '1 jour' : `${n} jours de suite`), notYet: "pas encore aujourd'hui", april: 'Je suis ChatGPT !',
  year: {
    intro: 'Votre année avec Claude', go: 'Cliquez pour continuer', again: 'Cliquez pour revoir', foot: from => `Clic à droite : suite, à gauche : retour · Cet ordinateur seul, depuis le ${from}`,
    tokens: 'Tout ce que vous avez fait', ofTokens: 'tokens', novels: n => `Autant de texte que ${n} romans`,
    days: 'Vous étiez là', ofDays: 'jours', talks: (m, s) => `${m} messages en ${s} sessions`,
    best: 'Votre plus grand jour', times: (day, times) => `Le ${day}, ${times} fois un jour normal`,
    streak: 'Votre plus longue série', inARow: 'jours de suite', between: (a, b) => `Du ${a} au ${b}`,
    hour: 'Votre heure préférée', parts: ['Pendant que les autres dormaient', 'Au travail dès le matin', 'Quand le soleil est haut', 'Quand le jour se calme'],
    models: 'Vos modèles préférés', ofAll: 'des tokens', type: "Votre type de l'année",
    types: {
      owl: ['Le noctambule', 'Vos meilleures idées viennent après minuit.'], bird: ['Le lève-tôt', 'Vous commencez avant le café.'], weekend: ['Le héros du week-end', "Le samedi se travaille, si c'est amusant."],
      marathon: ['Le marathonien', 'Jour après jour. Rien ne vous arrête.'], sprinter: ['Le sprinteur', 'Quand vous foncez, vous foncez.'], explorer: ["L'explorateur", 'Il vous faut essayer chaque modèle.'], regular: ['Le polyvalent', 'Un peu de tout, et toujours là.'],
    },
    sum: 'Mon année avec Claude', longest: 'Plus longue série',
  },
}

export const FEAST_IT: Feast = {
  feasts: 'Feste', hint: 'Clicca per provarla · Il giorno giusto arriva da sola', celebrate: 'Festeggia', flame: 'Fiamma',
  isMonthFirst: false, askBirthday: 'Compleanno, es. 24/12', birthday: day => `Compleanno: ${day}`, badBirthday: 'Scrivi una data come 24/12.',
  names: { christmas: 'Natale', newyear: 'Capodanno', valentine: 'San Valentino', claude: 'Compleanno di Claude', april: '1° aprile', easter: 'Pasqua', halloween: 'Halloween', birthday: 'Il tuo compleanno' },
  gift: 'Un regalo! Clicca', giftIn: name => `Nel regalo: ${name}`, giftWhen: day => `Bloccato: nel regalo di ${day}`,
  streak: n => (n === 1 ? '1 giorno' : `${n} giorni di fila`), notYet: 'oggi non ancora', april: 'Sono ChatGPT!',
  year: {
    intro: 'Il tuo anno con Claude', go: 'Clicca per andare avanti', again: 'Clicca per rivederlo', foot: from => `Clic a destra: avanti, a sinistra: indietro · Solo questo computer, dal ${from}`,
    tokens: 'Quanto avete fatto insieme', ofTokens: 'token', novels: n => `Tanto testo quanto ${n} romanzi`,
    days: 'Ci siamo visti per', ofDays: 'giorni', talks: (m, s) => `${m} messaggi in ${s} sessioni`,
    best: 'Il tuo giorno più intenso', times: (day, times) => `Il ${day}, ${times} volte un giorno normale`,
    streak: 'La tua serie più lunga', inARow: 'giorni di fila', between: (a, b) => `Dal ${a} al ${b}`,
    hour: 'La tua ora preferita', parts: ['Mentre gli altri dormivano', 'Subito al lavoro', 'Quando il sole è alto', 'Quando il giorno si calma'],
    models: 'I tuoi modelli preferiti', ofAll: 'dei token', type: "Il tuo tipo dell'anno",
    types: {
      owl: ['Il nottambulo', 'Le idee migliori arrivano dopo mezzanotte.'], bird: ['Il mattiniero', 'Inizi prima che il caffè sia pronto.'], weekend: ["L'eroe del weekend", 'Il sabato si lavora, se è divertente.'],
      marathon: ['Il maratoneta', 'Giorno dopo giorno. Niente ti ferma.'], sprinter: ['Il velocista', 'Quando parti, parti sul serio.'], explorer: ["L'esploratore", 'Devi provare ogni modello.'], regular: ['Il tuttofare', "Un po' di tutto, e sempre presente."],
    },
    sum: 'Il mio anno con Claude', longest: 'Serie più lunga',
  },
}

export const FEAST_PT: Feast = {
  feasts: 'Festas', hint: 'Clique para experimentar · No dia certo ela vem sozinha', celebrate: 'Comemorar', flame: 'Chama',
  isMonthFirst: false, askBirthday: 'Aniversário, ex. 24/12', birthday: day => `Aniversário: ${day}`, badBirthday: 'Digite uma data como 24/12.',
  names: { christmas: 'Natal', newyear: 'Ano-Novo', valentine: 'São Valentim', claude: 'Niver do Claude', april: '1º de abril', easter: 'Páscoa', halloween: 'Halloween', birthday: 'Seu aniversário' },
  gift: 'Um presente! Clique', giftIn: name => `No presente: ${name}`, giftWhen: day => `Bloqueado: no presente de ${day}`,
  streak: n => (n === 1 ? '1 dia' : `${n} dias seguidos`), notYet: 'hoje ainda não', april: 'Eu sou o ChatGPT!',
  year: {
    intro: 'Seu ano com o Claude', go: 'Clique para continuar', again: 'Clique para ver de novo', foot: from => `Clique à direita: avançar, à esquerda: voltar · Só este computador, desde ${from}`,
    tokens: 'Tudo o que vocês fizeram', ofTokens: 'tokens', novels: n => `Tanto texto quanto ${n} romances`,
    days: 'Você esteve aqui', ofDays: 'dias', talks: (m, s) => `${m} mensagens em ${s} sessões`,
    best: 'Seu maior dia', times: (day, times) => `Em ${day}, ${times} vezes um dia normal`,
    streak: 'Sua maior sequência', inARow: 'dias seguidos', between: (a, b) => `De ${a} a ${b}`,
    hour: 'Sua hora favorita', parts: ['Enquanto os outros dormiam', 'Direto ao trabalho', 'Com o sol lá no alto', 'Quando o dia se acalma'],
    models: 'Seus modelos favoritos', ofAll: 'dos tokens', type: 'Seu tipo do ano',
    types: {
      owl: ['A coruja', 'As melhores ideias vêm depois da meia-noite.'], bird: ['O madrugador', 'Você começa antes do café ficar pronto.'], weekend: ['O herói do fim de semana', 'Sábado é dia útil, se for divertido.'],
      marathon: ['O maratonista', 'Dia após dia após dia. Nada para você.'], sprinter: ['O velocista', 'Quando você vai, vai com tudo.'], explorer: ['O explorador', 'Você tem que testar todos os modelos.'], regular: ['O versátil', 'Um pouco de tudo, e sempre presente.'],
    },
    sum: 'Meu ano com o Claude', longest: 'Maior sequência',
  },
}

export const FEAST_TR: Feast = {
  feasts: 'Bayramlar', hint: 'Denemek için tıkla · Günü gelince kendiliğinden gelir', celebrate: 'Kutla', flame: 'Alev',
  isMonthFirst: false, askBirthday: 'Doğum günü, ör. 24.12', birthday: day => `Doğum günü: ${day}`, badBirthday: '24.12 gibi bir tarih yaz.',
  names: { christmas: 'Noel', newyear: 'Yılbaşı', valentine: 'Sevgililer Günü', claude: "Claude'un günü", april: '1 Nisan', easter: 'Paskalya', halloween: 'Cadılar Bayramı', birthday: 'Doğum günün' },
  gift: 'Bir hediye! Tıkla', giftIn: name => `Hediyeden çıkan: ${name}`, giftWhen: day => `Kilitli: hediyesi ${day} günü gelir`,
  streak: n => (n === 1 ? '1 gün' : `${n} gün üst üste`), notYet: 'bugün henüz değil', april: 'Ben ChatGPT!',
  year: {
    intro: 'Claude ile yılın', go: 'Devam etmek için tıkla', again: 'Yeniden izlemek için tıkla', foot: from => `Sağa tıkla: ileri, sola tıkla: geri · Yalnızca bu bilgisayar, ${from} gününden beri`,
    tokens: 'Birlikte bu kadar iş yaptınız', ofTokens: 'token', novels: n => `${n} roman kadar metin`,
    days: 'Bu kadar gün buradaydın', ofDays: 'gün', talks: (m, s) => `${s} oturumda ${m} mesaj`,
    best: 'En yoğun günün', times: (day, times) => `${day}, sıradan bir günün ${times} katı`,
    streak: 'En uzun serin', inARow: 'gün üst üste', between: (a, b) => `${a} – ${b}`,
    hour: 'En sevdiğin saat', parts: ['Herkes uyurken', 'Güne işle başlarken', 'Güneş tepedeyken', 'Gün sakinleşirken'],
    models: 'En sevdiğin modeller', ofAll: 'tüm tokenlardan', type: 'Yılın tipi',
    types: {
      owl: ['Gece kuşu', 'En iyi fikirler gece yarısından sonra gelir.'], bird: ['Erkenci', 'Kahve hazır olmadan işe başlarsın.'], weekend: ['Hafta sonu kahramanı', 'Eğlenceliyse cumartesi de iş günüdür.'],
      marathon: ['Maratoncu', 'Her gün, yine her gün. Seni durduran yok.'], sprinter: ['Kısa mesafeci', 'Başladın mı tam başlarsın.'], explorer: ['Kaşif', 'Her modeli denemen gerek.'], regular: ['Her işin ustası', 'Her şeyden biraz, hep burada.'],
    },
    sum: 'Claude ile yılım', longest: 'En uzun seri',
  },
}

export const FEAST_PL: Feast = {
  feasts: 'Święta', hint: 'Kliknij, aby wypróbować · W swoim dniu przyjdzie samo', celebrate: 'Świętuj', flame: 'Płomień',
  isMonthFirst: false, askBirthday: 'Urodziny, np. 24.12', birthday: day => `Urodziny: ${day}`, badBirthday: 'Wpisz datę, np. 24.12.',
  names: { christmas: 'Boże Narodzenie', newyear: 'Sylwester', valentine: 'Walentynki', claude: "Urodziny Claude'a", april: '1 kwietnia', easter: 'Wielkanoc', halloween: 'Halloween', birthday: 'Twoje urodziny' },
  gift: 'Prezent! Kliknij', giftIn: name => `W prezencie: ${name}`, giftWhen: day => `Zablokowane: w prezencie na ${day}`,
  streak: n => (n === 1 ? '1 dzień' : `${n} dni z rzędu`), notYet: 'dziś jeszcze nie', april: 'Jestem ChatGPT!',
  year: {
    intro: 'Twój rok z Claude', go: 'Kliknij, aby przejść dalej', again: 'Kliknij, aby obejrzeć jeszcze raz', foot: from => `Klik z prawej: dalej, z lewej: wstecz · Tylko ten komputer, od ${from}`,
    tokens: 'Tyle razem zrobiliście', ofTokens: 'tokenów', novels: n => `Tyle tekstu, co w ${n} powieściach`,
    days: 'Widzieliśmy się przez', ofDays: 'dni', talks: (m, s) => `Wiadomości: ${m}, sesje: ${s}`,
    best: 'Twój najmocniejszy dzień', times: (day, times) => `${day}, ${times} razy więcej niż zwykle`,
    streak: 'Twoja najdłuższa seria', inARow: 'dni z rzędu', between: (a, b) => `Od ${a} do ${b}`,
    hour: 'Twoja ulubiona pora', parts: ['Gdy inni już spali', 'Od razu do pracy', 'Gdy słońce jest wysoko', 'Gdy dzień cichnie'],
    models: 'Twoje ulubione modele', ofAll: 'wszystkich tokenów', type: 'Twój typ roku',
    types: {
      owl: ['Nocny marek', 'Najlepsze pomysły masz po północy.'], bird: ['Ranny ptaszek', 'Zaczynasz, zanim zaparzy się kawa.'], weekend: ['Bohater weekendu', 'Sobota jest robocza, jeśli to frajda.'],
      marathon: ['Maratończyk', 'Dzień po dniu. Nic cię nie zatrzyma.'], sprinter: ['Sprinter', 'Jak już ruszasz, to na całego.'], explorer: ['Odkrywca', 'Musisz wypróbować każdy model.'], regular: ['Wszechstronny', 'Wszystkiego po trochu i zawsze obecny.'],
    },
    sum: 'Mój rok z Claude', longest: 'Najdłuższa seria',
  },
}
