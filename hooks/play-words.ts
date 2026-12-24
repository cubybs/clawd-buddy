import type { Game, Pet } from '../types'
import type { Rank, Trophy } from './ranks'

// The words of the trophies, the pets and the games. Those of the rest are in
// words.ts and translations.ts.

export type Play = {
  trophies: string
  pets: string
  arcade: string
  ranks: Record<Rank, string>
  // A name and how to win it.
  awards: Record<Trophy, readonly [name: string, how: string]>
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
  hit: (name: string) => string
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
  trophies: 'Trophies', pets: 'Pets', arcade: 'Games',
  ranks: { rookie: 'Rookie', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', emerald: 'Emerald', diamond: 'Diamond', master: 'Master', grandmaster: 'Grandmaster', legend: 'Legend' },
  awards: {
    first: ['First steps', 'Use Claude Code for a day'], week: ['On fire', '7 days in a row'], month: ['Unstoppable', '30 days in a row'],
    regular: ['Regular', '50 active days'], hundred: ['Part of the furniture', '100 active days'],
    billion: ['Billionaire', '1 billion tokens'], ten: ['To the moon', '10 billion tokens'], bigday: ['Liftoff', '1 billion tokens in one day'],
    talk: ['Chatty', '10,000 messages'], talker: ['Chatterbox', '100,000 messages'],
    owl: ['Night owl', '100 messages between midnight and 5 AM'], bird: ['Early bird', '100 messages between 5 and 8 AM'],
    weekend: ['What weekend?', '10 active days on weekends'], models: ['Collector', 'Use 5 models'],
    style: ['Dressed up', 'Hat, outfit and shoes at once'], friend: ['Best friends', 'Give him a pet'],
    jump: ['Hurdler', '100 points in Jump'], leap: ['High flyer', '300 points in Jump'],
    duel: ['Challenger', 'Beat Claude at Tic-tac-toe'], master: ['Arcade champion', '500 points in Jump and 10 wins at Tic-tac-toe'],
  },
  next: (left, rank) => `${left} to ${rank}`, top: 'The highest rank', reward: name => `Unlocks: ${name}`,
  won: name => `Trophy won: ${name}`, promoted: rank => `New rank: ${rank}`, soFar: (n, rank) => `${n} trophies so far · Rank: ${rank}`, locked: how => `Locked: ${how}`,
  shelfHint: 'Counts all time on this computer · What you have won stays', petHint: 'Click a pet to give it to him · Its color is under Colors', petName: 'Name',
  kinds: { duck: 'Duck', cat: 'Cat', dog: 'Dog', snail: 'Snail', owl: 'Owl', ghost: 'Ghost', dragon: 'Dragon', unicorn: 'Unicorn' },
  games: { run: 'Jump', duel: 'Tic-tac-toe' },
  help: { run: 'Click or press space to jump over the other chatbots · Tokens are 5 points', duel: 'Three in a row wins · You are the blue X' },
  hit: name => `${name} got in the way!`,
  start: 'Click to start', again: 'Click to play again', score: 'Score', best: 'Best',
  yours: 'Your turn', his: 'He is thinking…', youWon: 'You win!', heWon: 'He wins!', draw: 'A draw',
}

export const PLAY_DE: Play = {
  trophies: 'Trophäen', pets: 'Tiere', arcade: 'Spiele',
  ranks: { rookie: 'Neuling', bronze: 'Bronze', silver: 'Silber', gold: 'Gold', platinum: 'Platin', emerald: 'Smaragd', diamond: 'Diamant', master: 'Meister', grandmaster: 'Großmeister', legend: 'Legende' },
  awards: {
    first: ['Erste Schritte', 'Einen Tag lang Claude Code nutzen'], week: ['In Flammen', '7 Tage in Folge'], month: ['Nicht zu stoppen', '30 Tage in Folge'],
    regular: ['Stammgast', '50 aktive Tage'], hundred: ['Gehört zum Inventar', '100 aktive Tage'],
    billion: ['Milliardär', '1 Milliarde Tokens'], ten: ['Bis zum Mond', '10 Milliarden Tokens'], bigday: ['Raketenstart', '1 Milliarde Tokens an einem Tag'],
    talk: ['Gesprächig', '10.000 Nachrichten'], talker: ['Quasselstrippe', '100.000 Nachrichten'],
    owl: ['Nachteule', '100 Nachrichten zwischen 0 und 5 Uhr'], bird: ['Früher Vogel', '100 Nachrichten zwischen 5 und 8 Uhr'],
    weekend: ['Welches Wochenende?', '10 aktive Tage am Wochenende'], models: ['Sammler', '5 Modelle nutzen'],
    style: ['Schick gemacht', 'Hut, Outfit und Schuhe zugleich'], friend: ['Beste Freunde', 'Gib ihm ein Haustier'],
    jump: ['Hürdenläufer', '100 Punkte bei Springen'], leap: ['Überflieger', '300 Punkte bei Springen'],
    duel: ['Herausforderer', 'Schlag Claude bei Tic-Tac-Toe'], master: ['Spielhallen-Champion', '500 Punkte bei Springen und 10 Siege bei Tic-Tac-Toe'],
  },
  next: (left, rank) => `Noch ${left} bis ${rank}`, top: 'Der höchste Rang', reward: name => `Schaltet frei: ${name}`,
  won: name => `Trophäe gewonnen: ${name}`, promoted: rank => `Neuer Rang: ${rank}`, soFar: (n, rank) => `Schon ${n} Trophäen · Rang: ${rank}`, locked: how => `Gesperrt: ${how}`,
  shelfHint: 'Zählt alles auf diesem Computer · Gewonnenes bleibt dir', petHint: 'Klick auf ein Tier, um es ihm zu geben · Umfärben unter Farben', petName: 'Name',
  kinds: { duck: 'Ente', cat: 'Katze', dog: 'Hund', snail: 'Schnecke', owl: 'Eule', ghost: 'Geist', dragon: 'Drache', unicorn: 'Einhorn' },
  games: { run: 'Springen', duel: 'Tic-Tac-Toe' },
  help: { run: 'Klick oder Leertaste: über die anderen Chatbots springen · Tokens geben 5 Punkte', duel: 'Drei in einer Reihe gewinnen · Du bist das blaue X' },
  hit: name => `${name} stand im Weg!`,
  start: 'Klick zum Starten', again: 'Klick für eine neue Runde', score: 'Punkte', best: 'Rekord',
  yours: 'Du bist dran', his: 'Er überlegt …', youWon: 'Du gewinnst!', heWon: 'Er gewinnt!', draw: 'Unentschieden',
}

export const PLAY_ES: Play = {
  trophies: 'Trofeos', pets: 'Animales', arcade: 'Juegos',
  ranks: { rookie: 'Novato', bronze: 'Bronce', silver: 'Plata', gold: 'Oro', platinum: 'Platino', emerald: 'Esmeralda', diamond: 'Diamante', master: 'Maestro', grandmaster: 'Gran maestro', legend: 'Leyenda' },
  awards: {
    first: ['Primeros pasos', 'Usa Claude Code un día'], week: ['En llamas', '7 días seguidos'], month: ['Imparable', '30 días seguidos'],
    regular: ['Habitual', '50 días activos'], hundred: ['Parte del mobiliario', '100 días activos'],
    billion: ['Millonario', 'Mil millones de tokens'], ten: ['Hasta la luna', '10 mil millones de tokens'], bigday: ['Despegue', 'Mil millones de tokens en un día'],
    talk: ['Hablador', '10.000 mensajes'], talker: ['Cotorra', '100.000 mensajes'],
    owl: ['Ave nocturna', '100 mensajes entre las 0 y las 5'], bird: ['Madrugador', '100 mensajes entre las 5 y las 8'],
    weekend: ['¿Qué finde?', '10 días activos en fin de semana'], models: ['Coleccionista', 'Usa 5 modelos'],
    style: ['De punta en blanco', 'Gorro, ropa y zapatos a la vez'], friend: ['Mejores amigos', 'Dale un animal'],
    jump: ['Vallista', '100 puntos en Salto'], leap: ['Por las nubes', '300 puntos en Salto'],
    duel: ['Retador', 'Gana a Claude al tres en raya'], master: ['Rey del arcade', '500 puntos en Salto y 10 victorias al tres en raya'],
  },
  next: (left, rank) => `${left} para ${rank}`, top: 'El rango más alto', reward: name => `Desbloquea: ${name}`,
  won: name => `Trofeo ganado: ${name}`, promoted: rank => `Nuevo rango: ${rank}`, soFar: (n, rank) => `Ya tienes ${n} trofeos · Rango: ${rank}`, locked: how => `Bloqueado: ${how}`,
  shelfHint: 'Cuenta todo en este ordenador · Lo ganado se queda', petHint: 'Haz clic en un animal para dárselo · Su color está en Colores', petName: 'Nombre',
  kinds: { duck: 'Pato', cat: 'Gato', dog: 'Perro', snail: 'Caracol', owl: 'Búho', ghost: 'Fantasma', dragon: 'Dragón', unicorn: 'Unicornio' },
  games: { run: 'Salto', duel: 'Tres en raya' },
  help: { run: 'Clic o espacio para saltar a los otros chatbots · Los tokens valen 5 puntos', duel: 'Gana quien haga tres en raya · Eres la X azul' },
  hit: name => `¡${name} se cruzó!`,
  start: 'Clic para empezar', again: 'Clic para otra partida', score: 'Puntos', best: 'Récord',
  yours: 'Tu turno', his: 'Está pensando…', youWon: '¡Ganas tú!', heWon: '¡Gana él!', draw: 'Empate',
}

export const PLAY_FR: Play = {
  trophies: 'Trophées', pets: 'Animaux', arcade: 'Jeux',
  ranks: { rookie: 'Débutant', bronze: 'Bronze', silver: 'Argent', gold: 'Or', platinum: 'Platine', emerald: 'Émeraude', diamond: 'Diamant', master: 'Maître', grandmaster: 'Grand maître', legend: 'Légende' },
  awards: {
    first: ['Premiers pas', 'Utiliser Claude Code un jour'], week: ['En feu', "7 jours d'affilée"], month: ['Inarrêtable', "30 jours d'affilée"],
    regular: ['Habitué', '50 jours actifs'], hundred: ['Fait partie des meubles', '100 jours actifs'],
    billion: ['Milliardaire', '1 milliard de tokens'], ten: ["Jusqu'à la Lune", '10 milliards de tokens'], bigday: ['Décollage', '1 milliard de tokens en un jour'],
    talk: ['Bavard', '10 000 messages'], talker: ['Moulin à paroles', '100 000 messages'],
    owl: ['Oiseau de nuit', '100 messages entre minuit et 5 h'], bird: ['Lève-tôt', '100 messages entre 5 h et 8 h'],
    weekend: ['Quel week-end ?', '10 jours actifs le week-end'], models: ['Collectionneur', 'Utiliser 5 modèles'],
    style: ['Sur son trente et un', 'Chapeau, tenue et souliers ensemble'], friend: ['Meilleurs amis', 'Lui offrir un animal'],
    jump: ['Sauteur de haies', '100 points à Saut'], leap: ['Haut vol', '300 points à Saut'],
    duel: ['Challenger', 'Battre Claude au morpion'], master: ["Roi de l'arcade", '500 points à Saut et 10 victoires au morpion'],
  },
  next: (left, rank) => `${left} avant ${rank}`, top: 'Le plus haut rang', reward: name => `Débloque : ${name}`,
  won: name => `Trophée gagné : ${name}`, promoted: rank => `Nouveau rang : ${rank}`, soFar: (n, rank) => `Déjà ${n} trophées · Rang : ${rank}`, locked: how => `Verrouillé : ${how}`,
  shelfHint: 'Compte tout sur cet ordinateur · Ce qui est gagné reste', petHint: 'Cliquez sur un animal pour le lui offrir · Sa couleur est dans Couleurs', petName: 'Nom',
  kinds: { duck: 'Canard', cat: 'Chat', dog: 'Chien', snail: 'Escargot', owl: 'Hibou', ghost: 'Fantôme', dragon: 'Dragon', unicorn: 'Licorne' },
  games: { run: 'Saut', duel: 'Morpion' },
  help: { run: 'Clic ou espace pour sauter les autres chatbots · Un token vaut 5 points', duel: 'Trois à la suite pour gagner · Vous êtes le X bleu' },
  hit: name => `${name} barrait la route !`,
  start: 'Cliquez pour commencer', again: 'Cliquez pour rejouer', score: 'Score', best: 'Record',
  yours: 'À vous', his: 'Il réfléchit…', youWon: 'Vous gagnez !', heWon: 'Il gagne !', draw: 'Égalité',
}

export const PLAY_IT: Play = {
  trophies: 'Trofei', pets: 'Animali', arcade: 'Giochi',
  ranks: { rookie: 'Novellino', bronze: 'Bronzo', silver: 'Argento', gold: 'Oro', platinum: 'Platino', emerald: 'Smeraldo', diamond: 'Diamante', master: 'Maestro', grandmaster: 'Gran maestro', legend: 'Leggenda' },
  awards: {
    first: ['Primi passi', 'Usa Claude Code per un giorno'], week: ['In fiamme', '7 giorni di fila'], month: ['Inarrestabile', '30 giorni di fila'],
    regular: ['Di casa', '50 giorni attivi'], hundred: ["Parte dell'arredamento", '100 giorni attivi'],
    billion: ['Miliardario', '1 miliardo di token'], ten: ['Fino alla luna', '10 miliardi di token'], bigday: ['Decollo', '1 miliardo di token in un giorno'],
    talk: ['Loquace', '10.000 messaggi'], talker: ['Chiacchierone', '100.000 messaggi'],
    owl: ['Nottambulo', '100 messaggi tra le 0 e le 5'], bird: ['Mattiniero', '100 messaggi tra le 5 e le 8'],
    weekend: ['Quale weekend?', '10 giorni attivi nel weekend'], models: ['Collezionista', 'Usa 5 modelli'],
    style: ['Tirato a lucido', 'Cappello, vestito e scarpe insieme'], friend: ['Migliori amici', 'Dagli un animale'],
    jump: ['Ostacolista', '100 punti a Salto'], leap: ['Alto volo', '300 punti a Salto'],
    duel: ['Sfidante', 'Batti Claude a tris'], master: ['Re della sala giochi', '500 punti a Salto e 10 vittorie a tris'],
  },
  next: (left, rank) => `${left} per ${rank}`, top: 'Il grado più alto', reward: name => `Sblocca: ${name}`,
  won: name => `Trofeo vinto: ${name}`, promoted: rank => `Nuovo grado: ${rank}`, soFar: (n, rank) => `Già ${n} trofei · Grado: ${rank}`, locked: how => `Bloccato: ${how}`,
  shelfHint: 'Conta tutto su questo computer · Ciò che hai vinto resta', petHint: 'Fai clic su un animale per darglielo · Il colore è in Colori', petName: 'Nome',
  kinds: { duck: 'Papera', cat: 'Gatto', dog: 'Cane', snail: 'Lumaca', owl: 'Gufo', ghost: 'Fantasma', dragon: 'Drago', unicorn: 'Unicorno' },
  games: { run: 'Salto', duel: 'Tris' },
  help: { run: 'Clic o spazio per saltare gli altri chatbot · Un token vale 5 punti', duel: 'Vince chi fa tris · Tu sei la X blu' },
  hit: name => `C'era ${name} in mezzo!`,
  start: 'Fai clic per iniziare', again: 'Fai clic per rigiocare', score: 'Punti', best: 'Record',
  yours: 'Tocca a te', his: 'Sta pensando…', youWon: 'Hai vinto!', heWon: 'Ha vinto lui!', draw: 'Pareggio',
}

export const PLAY_PT: Play = {
  trophies: 'Troféus', pets: 'Bichos', arcade: 'Jogos',
  ranks: { rookie: 'Novato', bronze: 'Bronze', silver: 'Prata', gold: 'Ouro', platinum: 'Platina', emerald: 'Esmeralda', diamond: 'Diamante', master: 'Mestre', grandmaster: 'Grão-mestre', legend: 'Lenda' },
  awards: {
    first: ['Primeiros passos', 'Use o Claude Code por um dia'], week: ['Pegando fogo', '7 dias seguidos'], month: ['Imparável', '30 dias seguidos'],
    regular: ['Da casa', '50 dias ativos'], hundred: ['Parte da mobília', '100 dias ativos'],
    billion: ['Bilionário', '1 bilhão de tokens'], ten: ['Até a lua', '10 bilhões de tokens'], bigday: ['Decolagem', '1 bilhão de tokens em um dia'],
    talk: ['Falante', '10.000 mensagens'], talker: ['Tagarela', '100.000 mensagens'],
    owl: ['Coruja', '100 mensagens entre 0h e 5h'], bird: ['Madrugador', '100 mensagens entre 5h e 8h'],
    weekend: ['Que fim de semana?', '10 dias ativos no fim de semana'], models: ['Colecionador', 'Use 5 modelos'],
    style: ['Nos trinques', 'Chapéu, roupa e sapatos ao mesmo tempo'], friend: ['Melhores amigos', 'Dê um bicho a ele'],
    jump: ['Barreirista', '100 pontos em Pulo'], leap: ['Nas alturas', '300 pontos em Pulo'],
    duel: ['Desafiante', 'Vença o Claude no jogo da velha'], master: ['Rei do fliperama', '500 pontos em Pulo e 10 vitórias no jogo da velha'],
  },
  next: (left, rank) => `${left} para ${rank}`, top: 'O nível mais alto', reward: name => `Libera: ${name}`,
  won: name => `Troféu ganho: ${name}`, promoted: rank => `Novo nível: ${rank}`, soFar: (n, rank) => `Já são ${n} troféus · Nível: ${rank}`, locked: how => `Bloqueado: ${how}`,
  shelfHint: 'Conta tudo neste computador · O que você ganhou fica', petHint: 'Clique em um bicho para dar a ele · A cor fica em Cores', petName: 'Nome',
  kinds: { duck: 'Pato', cat: 'Gato', dog: 'Cachorro', snail: 'Caracol', owl: 'Coruja', ghost: 'Fantasma', dragon: 'Dragão', unicorn: 'Unicórnio' },
  games: { run: 'Pulo', duel: 'Jogo da velha' },
  help: { run: 'Clique ou espaço para pular os outros chatbots · Um token vale 5 pontos', duel: 'Três em linha ganham · Você é o X azul' },
  hit: name => `${name} estava no caminho!`,
  start: 'Clique para começar', again: 'Clique para jogar de novo', score: 'Pontos', best: 'Recorde',
  yours: 'Sua vez', his: 'Ele está pensando…', youWon: 'Você ganhou!', heWon: 'Ele ganhou!', draw: 'Empate',
}

export const PLAY_TR: Play = {
  trophies: 'Kupalar', pets: 'Hayvanlar', arcade: 'Oyunlar',
  ranks: { rookie: 'Çaylak', bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın', platinum: 'Platin', emerald: 'Zümrüt', diamond: 'Elmas', master: 'Usta', grandmaster: 'Büyük usta', legend: 'Efsane' },
  awards: {
    first: ['İlk adımlar', "Claude Code'u bir gün kullan"], week: ['Alev aldı', 'Art arda 7 gün'], month: ['Durdurulamaz', 'Art arda 30 gün'],
    regular: ['Müdavim', '50 aktif gün'], hundred: ['Demirbaş', '100 aktif gün'],
    billion: ['Milyarder', '1 milyar token'], ten: ["Ay'a kadar", '10 milyar token'], bigday: ['Kalkış', 'Bir günde 1 milyar token'],
    talk: ['Konuşkan', '10.000 mesaj'], talker: ['Geveze', '100.000 mesaj'],
    owl: ['Gece kuşu', '00.00 ile 05.00 arasında 100 mesaj'], bird: ['Erkenci', '05.00 ile 08.00 arasında 100 mesaj'],
    weekend: ['Ne hafta sonu?', 'Hafta sonu 10 aktif gün'], models: ['Koleksiyoncu', '5 model kullan'],
    style: ['İki dirhem bir çekirdek', 'Şapka, kıyafet ve ayakkabı birlikte'], friend: ['En iyi dostlar', 'Ona bir hayvan ver'],
    jump: ['Engelci', "Zıpla'da 100 puan"], leap: ['Yükseklerde', "Zıpla'da 300 puan"],
    duel: ['Meydan okuyan', "XOX'ta Claude'u yen"], master: ['Atari şampiyonu', "Zıpla'da 500 puan ve XOX'ta 10 galibiyet"],
  },
  next: (left, rank) => `${rank} için ${left} kaldı`, top: 'En yüksek rütbe', reward: name => `Açar: ${name}`,
  won: name => `Kupa kazanıldı: ${name}`, promoted: rank => `Yeni rütbe: ${rank}`, soFar: (n, rank) => `Şimdiden ${n} kupa · Rütbe: ${rank}`, locked: how => `Kilitli: ${how}`,
  shelfHint: 'Bu bilgisayardaki her şeyi sayar · Kazandığın kalır', petHint: 'Ona vermek için bir hayvana tıkla · Rengi Renkler sayfasında', petName: 'Ad',
  kinds: { duck: 'Ördek', cat: 'Kedi', dog: 'Köpek', snail: 'Salyangoz', owl: 'Baykuş', ghost: 'Hayalet', dragon: 'Ejderha', unicorn: 'Tek boynuz' },
  games: { run: 'Zıpla', duel: 'XOX' },
  help: { run: 'Tıkla veya boşluğa bas: diğer botların üzerinden atla · Token 5 puan', duel: 'Üçü yan yana getiren kazanır · Sen mavi X' },
  hit: name => `${name} yoluna çıktı!`,
  start: 'Başlamak için tıkla', again: 'Yeniden oynamak için tıkla', score: 'Puan', best: 'Rekor',
  yours: 'Sıra sende', his: 'Düşünüyor…', youWon: 'Sen kazandın!', heWon: 'O kazandı!', draw: 'Berabere',
}

export const PLAY_PL: Play = {
  trophies: 'Trofea', pets: 'Zwierzaki', arcade: 'Gry',
  ranks: { rookie: 'Nowicjusz', bronze: 'Brąz', silver: 'Srebro', gold: 'Złoto', platinum: 'Platyna', emerald: 'Szmaragd', diamond: 'Diament', master: 'Mistrz', grandmaster: 'Arcymistrz', legend: 'Legenda' },
  awards: {
    first: ['Pierwsze kroki', 'Używaj Claude Code przez jeden dzień'], week: ['W ogniu', '7 dni z rzędu'], month: ['Nie do zatrzymania', '30 dni z rzędu'],
    regular: ['Stały bywalec', '50 aktywnych dni'], hundred: ['Element wystroju', '100 aktywnych dni'],
    billion: ['Miliarder', '1 miliard tokenów'], ten: ['Aż na Księżyc', '10 miliardów tokenów'], bigday: ['Start rakiety', '1 miliard tokenów w jeden dzień'],
    talk: ['Rozmowny', '10 000 wiadomości'], talker: ['Gaduła', '100 000 wiadomości'],
    owl: ['Nocny marek', '100 wiadomości między 0 a 5'], bird: ['Ranny ptaszek', '100 wiadomości między 5 a 8'],
    weekend: ['Jaki weekend?', '10 aktywnych dni w weekendy'], models: ['Kolekcjoner', 'Użyj 5 modeli'],
    style: ['Wystrojony', 'Czapka, strój i buty naraz'], friend: ['Najlepsi przyjaciele', 'Daj mu zwierzaka'],
    jump: ['Płotkarz', '100 punktów w Skoku'], leap: ['Wysokie loty', '300 punktów w Skoku'],
    duel: ['Pretendent', 'Pokonaj Claude w kółko i krzyżyk'], master: ['Król automatów', '500 punktów w Skoku i 10 wygranych w kółko i krzyżyk'],
  },
  next: (left, rank) => `${left} do: ${rank}`, top: 'Najwyższa ranga', reward: name => `Odblokowuje: ${name}`,
  won: name => `Zdobyte trofeum: ${name}`, promoted: rank => `Nowa ranga: ${rank}`, soFar: (n, rank) => `Zdobyte trofea: ${n} · Ranga: ${rank}`, locked: how => `Zablokowane: ${how}`,
  shelfHint: 'Liczy wszystko na tym komputerze · Zdobyte zostaje', petHint: 'Kliknij zwierzaka, aby mu go dać · Kolor zmienisz w Kolorach', petName: 'Imię',
  kinds: { duck: 'Kaczka', cat: 'Kot', dog: 'Pies', snail: 'Ślimak', owl: 'Sowa', ghost: 'Duch', dragon: 'Smok', unicorn: 'Jednorożec' },
  games: { run: 'Skok', duel: 'Kółko i krzyżyk' },
  help: { run: 'Kliknij lub naciśnij spację, aby przeskoczyć inne chatboty · Token to 5 punktów', duel: 'Wygrywa trójka w rzędzie · Ty masz niebieski X' },
  hit: name => `${name} stał na drodze!`,
  start: 'Kliknij, aby zacząć', again: 'Kliknij, aby zagrać znowu', score: 'Punkty', best: 'Rekord',
  yours: 'Twój ruch', his: 'Myśli…', youWon: 'Wygrywasz!', heWon: 'On wygrywa!', draw: 'Remis',
}
