import type { LookId } from './looks'

// The words of his room. Those of the rest are in words.ts, translations.ts,
// play-words.ts, feast-words.ts and ultra-words.ts.

export type RoomWords = {
  title: string
  open: string
  fold: string
  back: string
  names: string
  // Of the places that no page has a name for yet.
  wardrobe: string
  languages: string
  desk: string
  streak: string
  looks: string
  pieces: string
  lookHint: string
  sets: Record<LookId, string>
  lockedSet: (pieces: string) => string
  noSteps: string
  deskHint: string
  helpers: (n: number) => string
  noFlame: string
  fromDay: (n: number) => string
  streakHint: string
  stroke: string
  feed: string
  // `game` is how the one he jumps in is called.
  cared: (name: string, game: string) => string
  // Folded: how far he is with the list, how long all of it took, and that a run
  // of days is about to end.
  step: (n: number, of: number) => string
  took: (steps: number, minutes: number) => string
  hoursLeft: (n: number) => string
  streakEnds: (days: number) => string
  small: string
  large: string
}

export const ROOM_EN: RoomWords = {
  title: "Clawd's room", open: "Open Clawd's room", fold: "Fold Clawd's room", back: 'Back to the room', names: 'Names',
  wardrobe: 'Wardrobe', languages: 'Languages', desk: 'At work', streak: 'Streak',
  looks: 'Looks', pieces: 'Pieces', lookHint: 'Click a look to put it on · Click it again to take it off',
  sets: { gentleman: 'Gentleman', wizard: 'Wizard', winter: 'Winter', sailor: 'Sailor', cowboy: 'Cowboy', beach: 'Beach', hero: 'Hero', space: 'Astronaut' },
  lockedSet: pieces => `Still locked: ${pieces}`,
  noSteps: 'When Claude works through a list, its steps show here.', deskHint: 'What Claude is doing in this chat, as it happens',
  helpers: n => (n === 1 ? '1 helper at work' : `${n} helpers at work`),
  noFlame: 'No flame yet', fromDay: n => `From day ${n}`, streakHint: 'Every day with a message counts · Miss one and it starts over',
  stroke: 'Stroke', feed: 'Feed', cared: (name, game) => `${name} is happy! It catches tokens for you in ${game} today.`,
  step: (n, of) => `Step ${n} of ${of}`, took: (steps, minutes) => `${steps} ${steps === 1 ? 'step' : 'steps'} in ${minutes < 1 ? 'under a minute' : minutes === 1 ? '1 minute' : `${minutes} minutes`}`,
  hoursLeft: n => (n === 1 ? '1 hour left' : `${n} hours left`), streakEnds: days => `Then your streak of ${days} days ends`, small: 'Show as one line', large: 'Show Clawd here',
}

export const ROOM_DE: RoomWords = {
  title: 'Clawds Zimmer', open: 'Clawds Zimmer aufklappen', fold: 'Clawds Zimmer einklappen', back: 'Zurück ins Zimmer', names: 'Namen',
  wardrobe: 'Schrank', languages: 'Sprachen', desk: 'Arbeit', streak: 'Serie',
  looks: 'Looks', pieces: 'Einzelteile', lookHint: 'Klick zieht einen Look an · Noch ein Klick zieht ihn aus',
  sets: { gentleman: 'Gentleman', wizard: 'Zauberer', winter: 'Winter', sailor: 'Matrose', cowboy: 'Cowboy', beach: 'Strand', hero: 'Held', space: 'Astronaut' },
  lockedSet: pieces => `Noch gesperrt: ${pieces}`,
  noSteps: 'Arbeitet Claude eine Liste ab, stehen ihre Schritte hier.', deskHint: 'Was Claude in diesem Chat gerade tut',
  helpers: n => (n === 1 ? '1 Helfer arbeitet mit' : `${n} Helfer arbeiten mit`),
  noFlame: 'Noch keine Flamme', fromDay: n => `Ab Tag ${n}`, streakHint: 'Jeder Tag mit einer Nachricht zählt · Fehlt einer, geht es von vorn los',
  stroke: 'Streicheln', feed: 'Füttern', cared: (name, game) => `${name} ist glücklich! Heute fängt es in „${game}“ Tokens für dich.`,
  step: (n, of) => `Schritt ${n} von ${of}`, took: (steps, minutes) => `${steps} ${steps === 1 ? 'Schritt' : 'Schritte'} in ${minutes < 1 ? 'unter einer Minute' : minutes === 1 ? '1 Minute' : `${minutes} Minuten`}`,
  hoursLeft: n => (n === 1 ? 'Noch 1 Stunde' : `Noch ${n} Stunden`), streakEnds: days => `Dann endet deine Serie nach ${days} Tagen`, small: 'Als eine Zeile zeigen', large: 'Clawd hier zeigen',
}

export const ROOM_ES: RoomWords = {
  title: 'El cuarto de Clawd', open: 'Abrir el cuarto de Clawd', fold: 'Plegar el cuarto de Clawd', back: 'Volver al cuarto', names: 'Nombres',
  wardrobe: 'Armario', languages: 'Idiomas', desk: 'Trabajo', streak: 'Racha',
  looks: 'Looks', pieces: 'Prendas', lookHint: 'Haz clic en un look para ponérselo · Otro clic se lo quita',
  sets: { gentleman: 'Caballero', wizard: 'Mago', winter: 'Invierno', sailor: 'Marinero', cowboy: 'Vaquero', beach: 'Playa', hero: 'Héroe', space: 'Astronauta' },
  lockedSet: pieces => `Aún bloqueado: ${pieces}`,
  noSteps: 'Cuando Claude siga una lista, sus pasos saldrán aquí.', deskHint: 'Lo que Claude hace en este chat ahora mismo',
  helpers: n => (n === 1 ? '1 ayudante trabajando' : `${n} ayudantes trabajando`),
  noFlame: 'Aún no hay llama', fromDay: n => `Desde el día ${n}`, streakHint: 'Cuenta cada día con un mensaje · Si falta uno, vuelve a empezar',
  stroke: 'Acariciar', feed: 'Dar de comer', cared: (name, game) => `¡${name} es feliz! Hoy atrapa tokens para ti en ${game}.`,
  step: (n, of) => `Paso ${n} de ${of}`, took: (steps, minutes) => `${steps} ${steps === 1 ? 'paso' : 'pasos'} en ${minutes < 1 ? 'menos de un minuto' : minutes === 1 ? '1 minuto' : `${minutes} minutos`}`,
  hoursLeft: n => (n === 1 ? 'Queda 1 hora' : `Quedan ${n} horas`), streakEnds: days => `Después termina tu racha de ${days} días`, small: 'Mostrar en una línea', large: 'Mostrar a Clawd aquí',
}

export const ROOM_FR: RoomWords = {
  title: 'La chambre de Clawd', open: 'Ouvrir la chambre de Clawd', fold: 'Replier la chambre de Clawd', back: 'Retour à la chambre', names: 'Noms',
  wardrobe: 'Armoire', languages: 'Langues', desk: 'Travail', streak: 'Série',
  looks: 'Looks', pieces: 'Vêtements', lookHint: "Cliquez sur un look pour le mettre · Encore un clic pour l'enlever",
  sets: { gentleman: 'Gentleman', wizard: 'Magicien', winter: 'Hiver', sailor: 'Marin', cowboy: 'Cow-boy', beach: 'Plage', hero: 'Héros', space: 'Astronaute' },
  lockedSet: pieces => `Encore verrouillé : ${pieces}`,
  noSteps: "Quand Claude suit une liste, ses étapes s'affichent ici.", deskHint: 'Ce que Claude fait en ce moment dans ce chat',
  helpers: n => (n === 1 ? '1 assistant au travail' : `${n} assistants au travail`),
  noFlame: 'Pas encore de flamme', fromDay: n => `Dès le jour ${n}`, streakHint: 'Chaque jour avec un message compte · Un jour manqué et tout recommence',
  stroke: 'Caresser', feed: 'Nourrir', cared: (name, game) => `${name} est aux anges ! Aujourd'hui, il attrape des tokens pour vous dans ${game}.`,
  step: (n, of) => `Étape ${n} sur ${of}`, took: (steps, minutes) => `${steps} ${steps === 1 ? 'étape' : 'étapes'} en ${minutes < 1 ? "moins d'une minute" : minutes === 1 ? '1 minute' : `${minutes} minutes`}`,
  hoursLeft: n => (n === 1 ? 'Encore 1 heure' : `Encore ${n} heures`), streakEnds: days => `Ensuite, votre série de ${days} jours s'arrête`, small: 'Afficher sur une ligne', large: 'Afficher Clawd ici',
}

export const ROOM_IT: RoomWords = {
  title: 'La stanza di Clawd', open: 'Apri la stanza di Clawd', fold: 'Chiudi la stanza di Clawd', back: 'Torna alla stanza', names: 'Nomi',
  wardrobe: 'Armadio', languages: 'Lingue', desk: 'Lavoro', streak: 'Serie',
  looks: 'Look', pieces: 'Capi', lookHint: 'Clicca un look per metterlo · Ancora un clic per toglierlo',
  sets: { gentleman: 'Gentiluomo', wizard: 'Mago', winter: 'Inverno', sailor: 'Marinaio', cowboy: 'Cowboy', beach: 'Spiaggia', hero: 'Eroe', space: 'Astronauta' },
  lockedSet: pieces => `Ancora bloccato: ${pieces}`,
  noSteps: 'Quando Claude segue una lista, i suoi passi appaiono qui.', deskHint: 'Che cosa sta facendo Claude in questa chat',
  helpers: n => (n === 1 ? '1 aiutante al lavoro' : `${n} aiutanti al lavoro`),
  noFlame: 'Ancora nessuna fiamma', fromDay: n => `Dal giorno ${n}`, streakHint: 'Conta ogni giorno con un messaggio · Se ne salti uno si ricomincia',
  stroke: 'Accarezza', feed: 'Dai da mangiare', cared: (name, game) => `${name} è felice! Oggi prende i token per te in ${game}.`,
  step: (n, of) => `Passo ${n} di ${of}`, took: (steps, minutes) => `${steps} ${steps === 1 ? 'passo' : 'passi'} in ${minutes < 1 ? 'meno di un minuto' : minutes === 1 ? '1 minuto' : `${minutes} minuti`}`,
  hoursLeft: n => (n === 1 ? 'Ancora 1 ora' : `Ancora ${n} ore`), streakEnds: days => `Poi finisce la tua serie di ${days} giorni`, small: 'Mostra su una riga', large: 'Mostra Clawd qui',
}

export const ROOM_PT: RoomWords = {
  title: 'O quarto do Clawd', open: 'Abrir o quarto do Clawd', fold: 'Recolher o quarto do Clawd', back: 'Voltar ao quarto', names: 'Nomes',
  wardrobe: 'Armário', languages: 'Idiomas', desk: 'Trabalho', streak: 'Sequência',
  looks: 'Looks', pieces: 'Peças', lookHint: 'Clique em um look para vestir · Clique de novo para tirar',
  sets: { gentleman: 'Cavalheiro', wizard: 'Mago', winter: 'Inverno', sailor: 'Marinheiro', cowboy: 'Caubói', beach: 'Praia', hero: 'Herói', space: 'Astronauta' },
  lockedSet: pieces => `Ainda bloqueado: ${pieces}`,
  noSteps: 'Quando o Claude segue uma lista, os passos aparecem aqui.', deskHint: 'O que o Claude está fazendo agora neste chat',
  helpers: n => (n === 1 ? '1 ajudante trabalhando' : `${n} ajudantes trabalhando`),
  noFlame: 'Ainda sem chama', fromDay: n => `Do dia ${n} em diante`, streakHint: 'Conta cada dia com uma mensagem · Se faltar um, recomeça',
  stroke: 'Fazer carinho', feed: 'Dar comida', cared: (name, game) => `${name} está feliz! Hoje pega tokens para você em ${game}.`,
  step: (n, of) => `Passo ${n} de ${of}`, took: (steps, minutes) => `${steps} ${steps === 1 ? 'passo' : 'passos'} em ${minutes < 1 ? 'menos de um minuto' : minutes === 1 ? '1 minuto' : `${minutes} minutos`}`,
  hoursLeft: n => (n === 1 ? 'Falta 1 hora' : `Faltam ${n} horas`), streakEnds: days => `Depois termina sua sequência de ${days} dias`, small: 'Mostrar em uma linha', large: 'Mostrar o Clawd aqui',
}

export const ROOM_TR: RoomWords = {
  title: "Clawd'ın odası", open: "Clawd'ın odasını aç", fold: "Clawd'ın odasını kapat", back: 'Odaya dön', names: 'Adlar',
  wardrobe: 'Dolap', languages: 'Diller', desk: 'İşte', streak: 'Seri',
  looks: 'Tarzlar', pieces: 'Parçalar', lookHint: 'Giydirmek için bir tarza tıkla · Çıkarmak için bir daha tıkla',
  sets: { gentleman: 'Beyefendi', wizard: 'Büyücü', winter: 'Kış', sailor: 'Denizci', cowboy: 'Kovboy', beach: 'Plaj', hero: 'Kahraman', space: 'Astronot' },
  lockedSet: pieces => `Hâlâ kilitli: ${pieces}`,
  noSteps: 'Claude bir listeyi izlerken adımları burada görünür.', deskHint: "Claude'un bu sohbette şu anda yaptığı iş",
  helpers: n => `${n} yardımcı çalışıyor`,
  noFlame: 'Henüz alev yok', fromDay: n => `${n}. günden sonra`, streakHint: 'Mesaj yazılan her gün sayılır · Biri eksik kalırsa baştan başlar',
  stroke: 'Okşa', feed: 'Besle', cared: (name, game) => `${name} çok mutlu! Bugün ${game} oyununda senin için token yakalıyor.`,
  step: (n, of) => `Adım ${n} / ${of}`, took: (steps, minutes) => `${minutes < 1 ? 'Bir dakikadan kısa sürede' : `${minutes} dakikada`} ${steps} adım`,
  hoursLeft: n => `${n} saat kaldı`, streakEnds: days => `Sonra ${days} günlük serin biter`, small: 'Tek satır olarak göster', large: "Clawd'ı burada göster",
}

export const ROOM_PL: RoomWords = {
  title: 'Pokój Clawda', open: 'Otwórz pokój Clawda', fold: 'Zwiń pokój Clawda', back: 'Wróć do pokoju', names: 'Nazwy',
  wardrobe: 'Szafa', languages: 'Języki', desk: 'Praca', streak: 'Seria',
  looks: 'Stylizacje', pieces: 'Części', lookHint: 'Kliknij stylizację, aby ją założyć · Kliknij ponownie, aby zdjąć',
  sets: { gentleman: 'Dżentelmen', wizard: 'Czarodziej', winter: 'Zima', sailor: 'Marynarz', cowboy: 'Kowboj', beach: 'Plaża', hero: 'Bohater', space: 'Astronauta' },
  lockedSet: pieces => `Jeszcze zablokowane: ${pieces}`,
  noSteps: 'Gdy Claude pracuje według listy, jej kroki pojawią się tutaj.', deskHint: 'Co Claude robi teraz w tym czacie',
  helpers: n => (n === 1 ? '1 pomocnik pracuje' : `Pomocnicy przy pracy: ${n}`),
  noFlame: 'Jeszcze nie ma płomienia', fromDay: n => `Od dnia ${n}`, streakHint: 'Liczy się każdy dzień z wiadomością · Gdy jednego zabraknie, zaczyna się od nowa',
  stroke: 'Pogłaszcz', feed: 'Nakarm', cared: (name, game) => `${name} jest w siódmym niebie! Dziś łapie dla ciebie tokeny w grze ${game}.`,
  step: (n, of) => `Krok ${n} z ${of}`, took: (steps, minutes) => `Kroki: ${steps} · ${minutes < 1 ? 'poniżej minuty' : `${minutes} min`}`,
  hoursLeft: n => `Jeszcze ${n} godz.`, streakEnds: days => `Potem skończy się twoja seria: ${days} dni`, small: 'Pokaż jako jeden wiersz', large: 'Pokaż tu Clawda',
}
