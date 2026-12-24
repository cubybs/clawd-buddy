import type { Game, Pet } from '../types'
import type { Rank, Trophy } from './ranks'

// The words of the trophies, the pets and the games. Those of the rest are in
// words.ts and translations.ts.

export type Play = {
  trophies: string
  pets: string
  ranks: Record<Rank, string>
  // A name and how to win it; a secret's is a hint until it is found.
  awards: Record<Trophy, readonly [name: string, how: string]>
  found: string
  next: (left: string, rank: string) => string
  top: string
  reward: (name: string) => string
  won: (name: string) => string
  promoted: (rank: string) => string
  soFar: (n: number, rank: string) => string
  locked: (how: string) => string
  shelfHint: string
  petHint: string
  petName: string
  kinds: Record<Pet, string>
  games: Record<Game, string>
  help: Record<Game, string>
  start: string
  again: string
  score: string
  best: string
  yours: string
  his: string
  youWon: string
  heWon: string
  draw: string
}

export const PLAY_EN: Play = {
  trophies: 'Trophies', pets: 'Pets',
  ranks: { rookie: 'Rookie', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', emerald: 'Emerald', diamond: 'Diamond', master: 'Master', grandmaster: 'Grandmaster', legend: 'Legend' },
  awards: {
    first: ['First steps', 'Use Claude Code for a day'], week: ['On fire', '7 days in a row'], month: ['Unstoppable', '30 days in a row'],
    regular: ['Regular', '50 active days'], hundred: ['Part of the furniture', '100 active days'],
    billion: ['Billionaire', '1 billion tokens'], ten: ['To the moon', '10 billion tokens'], bigday: ['Liftoff', '1 billion tokens in one day'],
    talk: ['Chatty', '10,000 messages'], talker: ['Chatterbox', '100,000 messages'],
    owl: ['Night owl', '100 messages between midnight and 5 AM'], bird: ['Early bird', '100 messages between 5 and 8 AM'],
    weekend: ['What weekend?', '10 active days on weekends'], models: ['Collector', 'Use 5 models'],
    style: ['Dressed up', 'Hat, outfit and shoes at once'], friend: ['Best friends', 'Give him a pet'],
    dizzy: ['Dizzy', 'He likes to be clicked. A lot, and fast.'], rain: ['Token rain', 'His pet likes to be clicked just as much.'], duel: ['Challenger', 'What does the badge of your rank do?'],
    master: ['Arcade champion', '300 in Jump, 50 in Catch, and a win in Duel'],
  },
  found: 'Secret found', next: (left, rank) => `${left} to ${rank}`, top: 'The highest rank', reward: name => `Unlocks: ${name}`,
  won: name => `Trophy won: ${name}`, promoted: rank => `New rank: ${rank}`, soFar: (n, rank) => `${n} trophies so far · Rank: ${rank}`, locked: how => `Locked: ${how}`,
  shelfHint: 'Counts all time on this computer · What you have won stays', petHint: 'Click a pet to give it to him · Its color is under Colors', petName: 'Name',
  kinds: { duck: 'Duck', cat: 'Cat', dog: 'Dog', snail: 'Snail', owl: 'Owl', ghost: 'Ghost', dragon: 'Dragon', unicorn: 'Unicorn' },
  games: { run: 'Jump', rain: 'Catch', duel: 'Duel' },
  help: { run: 'Click or press space to jump · Tokens are 5 points', rain: 'Move the mouse to catch tokens · Mind the bugs', duel: 'Three in a row wins · You are the blue X' },
  start: 'Click to start', again: 'Click to play again', score: 'Score', best: 'Best',
  yours: 'Your turn', his: 'He is thinking…', youWon: 'You win!', heWon: 'He wins!', draw: 'A draw',
}

export const PLAY_DE: Play = {
  trophies: 'Trophäen', pets: 'Tiere',
  ranks: { rookie: 'Neuling', bronze: 'Bronze', silver: 'Silber', gold: 'Gold', platinum: 'Platin', emerald: 'Smaragd', diamond: 'Diamant', master: 'Meister', grandmaster: 'Großmeister', legend: 'Legende' },
  awards: {
    first: ['Erste Schritte', 'Einen Tag lang Claude Code nutzen'], week: ['In Flammen', '7 Tage in Folge'], month: ['Nicht zu stoppen', '30 Tage in Folge'],
    regular: ['Stammgast', '50 aktive Tage'], hundred: ['Gehört zum Inventar', '100 aktive Tage'],
    billion: ['Milliardär', '1 Milliarde Tokens'], ten: ['Bis zum Mond', '10 Milliarden Tokens'], bigday: ['Raketenstart', '1 Milliarde Tokens an einem Tag'],
    talk: ['Gesprächig', '10.000 Nachrichten'], talker: ['Quasselstrippe', '100.000 Nachrichten'],
    owl: ['Nachteule', '100 Nachrichten zwischen 0 und 5 Uhr'], bird: ['Früher Vogel', '100 Nachrichten zwischen 5 und 8 Uhr'],
    weekend: ['Welches Wochenende?', '10 aktive Tage am Wochenende'], models: ['Sammler', '5 Modelle nutzen'],
    style: ['Schick gemacht', 'Hut, Outfit und Schuhe zugleich'], friend: ['Beste Freunde', 'Gib ihm ein Haustier'],
    dizzy: ['Schwindelig', 'Er mag es, angeklickt zu werden. Oft und schnell.'], rain: ['Token-Regen', 'Sein Haustier mag Klicks genauso gern.'], duel: ['Herausforderer', 'Was macht wohl das Abzeichen deines Rangs?'],
    master: ['Spielhallen-Champion', '300 bei Springen, 50 bei Fangen, ein Sieg im Duell'],
  },
  found: 'Geheimnis gefunden', next: (left, rank) => `Noch ${left} bis ${rank}`, top: 'Der höchste Rang', reward: name => `Schaltet frei: ${name}`,
  won: name => `Trophäe gewonnen: ${name}`, promoted: rank => `Neuer Rang: ${rank}`, soFar: (n, rank) => `Schon ${n} Trophäen · Rang: ${rank}`, locked: how => `Gesperrt: ${how}`,
  shelfHint: 'Zählt alles auf diesem Computer · Gewonnenes bleibt dir', petHint: 'Klick auf ein Tier, um es ihm zu geben · Umfärben unter Farben', petName: 'Name',
  kinds: { duck: 'Ente', cat: 'Katze', dog: 'Hund', snail: 'Schnecke', owl: 'Eule', ghost: 'Geist', dragon: 'Drache', unicorn: 'Einhorn' },
  games: { run: 'Springen', rain: 'Fangen', duel: 'Duell' },
  help: { run: 'Klick oder Leertaste zum Springen · Tokens geben 5 Punkte', rain: 'Fang mit der Maus die Tokens · Vorsicht vor den Bugs', duel: 'Drei in einer Reihe gewinnen · Du bist das blaue X' },
  start: 'Klick zum Starten', again: 'Klick für eine neue Runde', score: 'Punkte', best: 'Rekord',
  yours: 'Du bist dran', his: 'Er überlegt …', youWon: 'Du gewinnst!', heWon: 'Er gewinnt!', draw: 'Unentschieden',
}

export const PLAY_ES: Play = {
  trophies: 'Trofeos', pets: 'Animales',
  ranks: { rookie: 'Novato', bronze: 'Bronce', silver: 'Plata', gold: 'Oro', platinum: 'Platino', emerald: 'Esmeralda', diamond: 'Diamante', master: 'Maestro', grandmaster: 'Gran maestro', legend: 'Leyenda' },
  awards: {
    first: ['Primeros pasos', 'Usa Claude Code un día'], week: ['En llamas', '7 días seguidos'], month: ['Imparable', '30 días seguidos'],
    regular: ['Habitual', '50 días activos'], hundred: ['Parte del mobiliario', '100 días activos'],
    billion: ['Millonario', 'Mil millones de tokens'], ten: ['Hasta la luna', '10 mil millones de tokens'], bigday: ['Despegue', 'Mil millones de tokens en un día'],
    talk: ['Hablador', '10.000 mensajes'], talker: ['Cotorra', '100.000 mensajes'],
    owl: ['Ave nocturna', '100 mensajes entre las 0 y las 5'], bird: ['Madrugador', '100 mensajes entre las 5 y las 8'],
    weekend: ['¿Qué finde?', '10 días activos en fin de semana'], models: ['Coleccionista', 'Usa 5 modelos'],
    style: ['De punta en blanco', 'Gorro, ropa y zapatos a la vez'], friend: ['Mejores amigos', 'Dale un animal'],
    dizzy: ['Mareado', 'Le gusta que le hagan clic. Mucho y rápido.'], rain: ['Lluvia de tokens', 'A su animal también le gustan los clics.'], duel: ['Retador', '¿Qué hará la insignia de tu rango?'],
    master: ['Rey del arcade', '300 en Salto, 50 en Atrapa y ganar un Duelo'],
  },
  found: 'Secreto encontrado', next: (left, rank) => `${left} para ${rank}`, top: 'El rango más alto', reward: name => `Desbloquea: ${name}`,
  won: name => `Trofeo ganado: ${name}`, promoted: rank => `Nuevo rango: ${rank}`, soFar: (n, rank) => `Ya tienes ${n} trofeos · Rango: ${rank}`, locked: how => `Bloqueado: ${how}`,
  shelfHint: 'Cuenta todo en este ordenador · Lo ganado se queda', petHint: 'Haz clic en un animal para dárselo · Su color está en Colores', petName: 'Nombre',
  kinds: { duck: 'Pato', cat: 'Gato', dog: 'Perro', snail: 'Caracol', owl: 'Búho', ghost: 'Fantasma', dragon: 'Dragón', unicorn: 'Unicornio' },
  games: { run: 'Salto', rain: 'Atrapa', duel: 'Duelo' },
  help: { run: 'Clic o espacio para saltar · Los tokens valen 5 puntos', rain: 'Atrapa los tokens con el ratón · Cuidado con los bugs', duel: 'Gana quien haga tres en raya · Eres la X azul' },
  start: 'Clic para empezar', again: 'Clic para otra partida', score: 'Puntos', best: 'Récord',
  yours: 'Tu turno', his: 'Está pensando…', youWon: '¡Ganas tú!', heWon: '¡Gana él!', draw: 'Empate',
}

export const PLAY_FR: Play = {
  trophies: 'Trophées', pets: 'Animaux',
  ranks: { rookie: 'Débutant', bronze: 'Bronze', silver: 'Argent', gold: 'Or', platinum: 'Platine', emerald: 'Émeraude', diamond: 'Diamant', master: 'Maître', grandmaster: 'Grand maître', legend: 'Légende' },
  awards: {
    first: ['Premiers pas', 'Utiliser Claude Code un jour'], week: ['En feu', "7 jours d'affilée"], month: ['Inarrêtable', "30 jours d'affilée"],
    regular: ['Habitué', '50 jours actifs'], hundred: ['Fait partie des meubles', '100 jours actifs'],
    billion: ['Milliardaire', '1 milliard de tokens'], ten: ["Jusqu'à la Lune", '10 milliards de tokens'], bigday: ['Décollage', '1 milliard de tokens en un jour'],
    talk: ['Bavard', '10 000 messages'], talker: ['Moulin à paroles', '100 000 messages'],
    owl: ['Oiseau de nuit', '100 messages entre minuit et 5 h'], bird: ['Lève-tôt', '100 messages entre 5 h et 8 h'],
    weekend: ['Quel week-end ?', '10 jours actifs le week-end'], models: ['Collectionneur', 'Utiliser 5 modèles'],
    style: ['Sur son trente et un', 'Chapeau, tenue et souliers ensemble'], friend: ['Meilleurs amis', 'Lui offrir un animal'],
    dizzy: ['Tournis', 'Il aime les clics. Beaucoup, et vite.'], rain: ['Pluie de tokens', 'Son animal aime tout autant les clics.'], duel: ['Challenger', "À quoi sert l'insigne de votre rang ?"],
    master: ["Roi de l'arcade", '300 à Saut, 50 à Attrape et gagner un Duel'],
  },
  found: 'Secret trouvé', next: (left, rank) => `${left} avant ${rank}`, top: 'Le plus haut rang', reward: name => `Débloque : ${name}`,
  won: name => `Trophée gagné : ${name}`, promoted: rank => `Nouveau rang : ${rank}`, soFar: (n, rank) => `Déjà ${n} trophées · Rang : ${rank}`, locked: how => `Verrouillé : ${how}`,
  shelfHint: 'Compte tout sur cet ordinateur · Ce qui est gagné reste', petHint: 'Cliquez sur un animal pour le lui offrir · Sa couleur est dans Couleurs', petName: 'Nom',
  kinds: { duck: 'Canard', cat: 'Chat', dog: 'Chien', snail: 'Escargot', owl: 'Hibou', ghost: 'Fantôme', dragon: 'Dragon', unicorn: 'Licorne' },
  games: { run: 'Saut', rain: 'Attrape', duel: 'Duel' },
  help: { run: 'Clic ou espace pour sauter · Un token vaut 5 points', rain: 'Attrapez les tokens avec la souris · Gare aux bugs', duel: 'Trois à la suite pour gagner · Vous êtes le X bleu' },
  start: 'Cliquez pour commencer', again: 'Cliquez pour rejouer', score: 'Score', best: 'Record',
  yours: 'À vous', his: 'Il réfléchit…', youWon: 'Vous gagnez !', heWon: 'Il gagne !', draw: 'Égalité',
}

export const PLAY_IT: Play = {
  trophies: 'Trofei', pets: 'Animali',
  ranks: { rookie: 'Novellino', bronze: 'Bronzo', silver: 'Argento', gold: 'Oro', platinum: 'Platino', emerald: 'Smeraldo', diamond: 'Diamante', master: 'Maestro', grandmaster: 'Gran maestro', legend: 'Leggenda' },
  awards: {
    first: ['Primi passi', 'Usa Claude Code per un giorno'], week: ['In fiamme', '7 giorni di fila'], month: ['Inarrestabile', '30 giorni di fila'],
    regular: ['Di casa', '50 giorni attivi'], hundred: ["Parte dell'arredamento", '100 giorni attivi'],
    billion: ['Miliardario', '1 miliardo di token'], ten: ['Fino alla luna', '10 miliardi di token'], bigday: ['Decollo', '1 miliardo di token in un giorno'],
    talk: ['Loquace', '10.000 messaggi'], talker: ['Chiacchierone', '100.000 messaggi'],
    owl: ['Nottambulo', '100 messaggi tra le 0 e le 5'], bird: ['Mattiniero', '100 messaggi tra le 5 e le 8'],
    weekend: ['Quale weekend?', '10 giorni attivi nel weekend'], models: ['Collezionista', 'Usa 5 modelli'],
    style: ['Tirato a lucido', 'Cappello, vestito e scarpe insieme'], friend: ['Migliori amici', 'Dagli un animale'],
    dizzy: ['Che giramento', 'Gli piacciono i clic. Tanti e veloci.'], rain: ['Pioggia di token', 'Anche al suo animale piacciono i clic.'], duel: ['Sfidante', 'Che cosa farà il distintivo del tuo grado?'],
    master: ['Re della sala giochi', '300 a Salto, 50 a Prendi e una vittoria a Duello'],
  },
  found: 'Segreto trovato', next: (left, rank) => `${left} per ${rank}`, top: 'Il grado più alto', reward: name => `Sblocca: ${name}`,
  won: name => `Trofeo vinto: ${name}`, promoted: rank => `Nuovo grado: ${rank}`, soFar: (n, rank) => `Già ${n} trofei · Grado: ${rank}`, locked: how => `Bloccato: ${how}`,
  shelfHint: 'Conta tutto su questo computer · Ciò che hai vinto resta', petHint: 'Fai clic su un animale per darglielo · Il colore è in Colori', petName: 'Nome',
  kinds: { duck: 'Papera', cat: 'Gatto', dog: 'Cane', snail: 'Lumaca', owl: 'Gufo', ghost: 'Fantasma', dragon: 'Drago', unicorn: 'Unicorno' },
  games: { run: 'Salto', rain: 'Prendi', duel: 'Duello' },
  help: { run: 'Clic o spazio per saltare · Un token vale 5 punti', rain: 'Prendi i token con il mouse · Attento ai bug', duel: 'Vince chi fa tris · Tu sei la X blu' },
  start: 'Fai clic per iniziare', again: 'Fai clic per rigiocare', score: 'Punti', best: 'Record',
  yours: 'Tocca a te', his: 'Sta pensando…', youWon: 'Hai vinto!', heWon: 'Ha vinto lui!', draw: 'Pareggio',
}

export const PLAY_PT: Play = {
  trophies: 'Troféus', pets: 'Bichos',
  ranks: { rookie: 'Novato', bronze: 'Bronze', silver: 'Prata', gold: 'Ouro', platinum: 'Platina', emerald: 'Esmeralda', diamond: 'Diamante', master: 'Mestre', grandmaster: 'Grão-mestre', legend: 'Lenda' },
  awards: {
    first: ['Primeiros passos', 'Use o Claude Code por um dia'], week: ['Pegando fogo', '7 dias seguidos'], month: ['Imparável', '30 dias seguidos'],
    regular: ['Da casa', '50 dias ativos'], hundred: ['Parte da mobília', '100 dias ativos'],
    billion: ['Bilionário', '1 bilhão de tokens'], ten: ['Até a lua', '10 bilhões de tokens'], bigday: ['Decolagem', '1 bilhão de tokens em um dia'],
    talk: ['Falante', '10.000 mensagens'], talker: ['Tagarela', '100.000 mensagens'],
    owl: ['Coruja', '100 mensagens entre 0h e 5h'], bird: ['Madrugador', '100 mensagens entre 5h e 8h'],
    weekend: ['Que fim de semana?', '10 dias ativos no fim de semana'], models: ['Colecionador', 'Use 5 modelos'],
    style: ['Nos trinques', 'Chapéu, roupa e sapatos ao mesmo tempo'], friend: ['Melhores amigos', 'Dê um bicho a ele'],
    dizzy: ['Tonto', 'Ele gosta de cliques. Muitos e rápidos.'], rain: ['Chuva de tokens', 'O bicho dele também gosta de cliques.'], duel: ['Desafiante', 'O que será que o emblema do seu nível faz?'],
    master: ['Rei do fliperama', '300 em Pulo, 50 em Pega e uma vitória no Duelo'],
  },
  found: 'Segredo encontrado', next: (left, rank) => `${left} para ${rank}`, top: 'O nível mais alto', reward: name => `Libera: ${name}`,
  won: name => `Troféu ganho: ${name}`, promoted: rank => `Novo nível: ${rank}`, soFar: (n, rank) => `Já são ${n} troféus · Nível: ${rank}`, locked: how => `Bloqueado: ${how}`,
  shelfHint: 'Conta tudo neste computador · O que você ganhou fica', petHint: 'Clique em um bicho para dar a ele · A cor fica em Cores', petName: 'Nome',
  kinds: { duck: 'Pato', cat: 'Gato', dog: 'Cachorro', snail: 'Caracol', owl: 'Coruja', ghost: 'Fantasma', dragon: 'Dragão', unicorn: 'Unicórnio' },
  games: { run: 'Pulo', rain: 'Pega', duel: 'Duelo' },
  help: { run: 'Clique ou espaço para pular · Um token vale 5 pontos', rain: 'Pegue os tokens com o mouse · Cuidado com os bugs', duel: 'Três em linha ganham · Você é o X azul' },
  start: 'Clique para começar', again: 'Clique para jogar de novo', score: 'Pontos', best: 'Recorde',
  yours: 'Sua vez', his: 'Ele está pensando…', youWon: 'Você ganhou!', heWon: 'Ele ganhou!', draw: 'Empate',
}

export const PLAY_TR: Play = {
  trophies: 'Kupalar', pets: 'Hayvanlar',
  ranks: { rookie: 'Çaylak', bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın', platinum: 'Platin', emerald: 'Zümrüt', diamond: 'Elmas', master: 'Usta', grandmaster: 'Büyük usta', legend: 'Efsane' },
  awards: {
    first: ['İlk adımlar', "Claude Code'u bir gün kullan"], week: ['Alev aldı', 'Art arda 7 gün'], month: ['Durdurulamaz', 'Art arda 30 gün'],
    regular: ['Müdavim', '50 aktif gün'], hundred: ['Demirbaş', '100 aktif gün'],
    billion: ['Milyarder', '1 milyar token'], ten: ["Ay'a kadar", '10 milyar token'], bigday: ['Kalkış', 'Bir günde 1 milyar token'],
    talk: ['Konuşkan', '10.000 mesaj'], talker: ['Geveze', '100.000 mesaj'],
    owl: ['Gece kuşu', '00.00 ile 05.00 arasında 100 mesaj'], bird: ['Erkenci', '05.00 ile 08.00 arasında 100 mesaj'],
    weekend: ['Ne hafta sonu?', 'Hafta sonu 10 aktif gün'], models: ['Koleksiyoncu', '5 model kullan'],
    style: ['İki dirhem bir çekirdek', 'Şapka, kıyafet ve ayakkabı birlikte'], friend: ['En iyi dostlar', 'Ona bir hayvan ver'],
    dizzy: ['Başı döndü', 'Tıklanmayı sever. Çok ve hızlı.'], rain: ['Token yağmuru', 'Hayvanı da tıklanmayı sever.'], duel: ['Meydan okuyan', 'Rütbenin rozeti ne işe yarar acaba?'],
    master: ['Atari şampiyonu', "Zıpla'da 300, Yakala'da 50 ve bir Düello galibiyeti"],
  },
  found: 'Sır bulundu', next: (left, rank) => `${rank} için ${left} kaldı`, top: 'En yüksek rütbe', reward: name => `Açar: ${name}`,
  won: name => `Kupa kazanıldı: ${name}`, promoted: rank => `Yeni rütbe: ${rank}`, soFar: (n, rank) => `Şimdiden ${n} kupa · Rütbe: ${rank}`, locked: how => `Kilitli: ${how}`,
  shelfHint: 'Bu bilgisayardaki her şeyi sayar · Kazandığın kalır', petHint: 'Ona vermek için bir hayvana tıkla · Rengi Renkler sayfasında', petName: 'Ad',
  kinds: { duck: 'Ördek', cat: 'Kedi', dog: 'Köpek', snail: 'Salyangoz', owl: 'Baykuş', ghost: 'Hayalet', dragon: 'Ejderha', unicorn: 'Tek boynuz' },
  games: { run: 'Zıpla', rain: 'Yakala', duel: 'Düello' },
  help: { run: 'Zıplamak için tıkla veya boşluğa bas · Token 5 puan', rain: 'Tokenleri fareyle yakala · Böceklere dikkat', duel: 'Üçü yan yana getiren kazanır · Sen mavi X' },
  start: 'Başlamak için tıkla', again: 'Yeniden oynamak için tıkla', score: 'Puan', best: 'Rekor',
  yours: 'Sıra sende', his: 'Düşünüyor…', youWon: 'Sen kazandın!', heWon: 'O kazandı!', draw: 'Berabere',
}

export const PLAY_PL: Play = {
  trophies: 'Trofea', pets: 'Zwierzaki',
  ranks: { rookie: 'Nowicjusz', bronze: 'Brąz', silver: 'Srebro', gold: 'Złoto', platinum: 'Platyna', emerald: 'Szmaragd', diamond: 'Diament', master: 'Mistrz', grandmaster: 'Arcymistrz', legend: 'Legenda' },
  awards: {
    first: ['Pierwsze kroki', 'Używaj Claude Code przez jeden dzień'], week: ['W ogniu', '7 dni z rzędu'], month: ['Nie do zatrzymania', '30 dni z rzędu'],
    regular: ['Stały bywalec', '50 aktywnych dni'], hundred: ['Element wystroju', '100 aktywnych dni'],
    billion: ['Miliarder', '1 miliard tokenów'], ten: ['Aż na Księżyc', '10 miliardów tokenów'], bigday: ['Start rakiety', '1 miliard tokenów w jeden dzień'],
    talk: ['Rozmowny', '10 000 wiadomości'], talker: ['Gaduła', '100 000 wiadomości'],
    owl: ['Nocny marek', '100 wiadomości między 0 a 5'], bird: ['Ranny ptaszek', '100 wiadomości między 5 a 8'],
    weekend: ['Jaki weekend?', '10 aktywnych dni w weekendy'], models: ['Kolekcjoner', 'Użyj 5 modeli'],
    style: ['Wystrojony', 'Czapka, strój i buty naraz'], friend: ['Najlepsi przyjaciele', 'Daj mu zwierzaka'],
    dizzy: ['Zawroty głowy', 'Lubi być klikany. Dużo i szybko.'], rain: ['Deszcz tokenów', 'Jego zwierzak też lubi kliknięcia.'], duel: ['Pretendent', 'Do czego służy odznaka twojej rangi?'],
    master: ['Król automatów', '300 w Skoku, 50 w Łapaniu i wygrany Pojedynek'],
  },
  found: 'Sekret odkryty', next: (left, rank) => `${left} do: ${rank}`, top: 'Najwyższa ranga', reward: name => `Odblokowuje: ${name}`,
  won: name => `Zdobyte trofeum: ${name}`, promoted: rank => `Nowa ranga: ${rank}`, soFar: (n, rank) => `Zdobyte trofea: ${n} · Ranga: ${rank}`, locked: how => `Zablokowane: ${how}`,
  shelfHint: 'Liczy wszystko na tym komputerze · Zdobyte zostaje', petHint: 'Kliknij zwierzaka, aby mu go dać · Kolor zmienisz w Kolorach', petName: 'Imię',
  kinds: { duck: 'Kaczka', cat: 'Kot', dog: 'Pies', snail: 'Ślimak', owl: 'Sowa', ghost: 'Duch', dragon: 'Smok', unicorn: 'Jednorożec' },
  games: { run: 'Skok', rain: 'Łapanie', duel: 'Pojedynek' },
  help: { run: 'Kliknij lub naciśnij spację, aby skoczyć · Token to 5 punktów', rain: 'Łap tokeny myszą · Uważaj na bugi', duel: 'Wygrywa trójka w rzędzie · Ty masz niebieski X' },
  start: 'Kliknij, aby zacząć', again: 'Kliknij, aby zagrać znowu', score: 'Punkty', best: 'Rekord',
  yours: 'Twój ruch', his: 'Myśli…', youWon: 'Wygrywasz!', heWon: 'On wygrywa!', draw: 'Remis',
}
