import type { Words } from './words'

// A space that does not break, before a unit or a percent sign.
const _ = '\u00A0'

export const DE: Words = {
  decimal: ',', group: '.', units: [`${_}Mrd.`, `${_}Mio.`, `${_}Tsd.`],
  percent: n => `${n}${_}%`,
  hour: hour => `${hour} Uhr`,
  months: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'],
  day: (day, month) => `${day}. ${month}`,

  usage: 'Verbrauch', openUsage: 'Verbrauch aufklappen', foldUsage: 'Verbrauch einklappen',
  brief: (today, week) => `Heute ${today} · 7 Tage ${week}`,
  counting: 'Zähle …', refresh: 'Aktualisieren', problem: 'Zählen nicht möglich. Ist Node.js installiert?',
  overview: 'Übersicht', days: 'Tage', models: 'Modelle', ranges: ['Alles', '30 Tage', '7 Tage'],
  sessions: 'Sitzungen', messages: 'Nachrichten', tokens: 'Tokens gesamt', activeDays: 'Aktive Tage', peakHour: 'Stoßzeit', favoriteModel: 'Lieblingsmodell',
  noUsage: 'Kein Verbrauch in dieser Zeit.',
  average: (average, most, day) => `Im Schnitt ${average} pro aktivem Tag · Am meisten am ${day}: ${most}`,
  flow: (input, output, cache) => `Ein ${input} · Aus ${output} · Cache ${cache}`,
  others: n => `${n} weitere`,
  foot: time => `Stand ${time} · Nur dieser Computer · Tokens mit Cache und Subagenten`,
  less: 'Weniger', more: 'Mehr',
  activity: (weeks, days) => `Aktivität der letzten ${weeks} Wochen: ${days} aktive Tage`,

  settings: 'Einstellungen', closeSettings: 'Einstellungen schließen', mascot: 'Maskottchen', colors: 'Farben', language: 'Sprache',
  hat: 'Hut', outfit: 'Outfit', shoes: 'Schuhe', extras: 'Extras', none: 'Nichts',
  mirror: 'Das Maskottchen, wie es angezogen ist',
  dressHint: 'Klick zum An- und Ausziehen · Umfärben kannst du es unter Farben',
  calendar: 'Kalender', wheel: 'Farbrad',
  colorHint: 'Am Rad ziehen oder ein Farbfeld wählen · Der Balken darunter ist die Helligkeit',
  standard: 'Standard', resetAll: 'Alle zurücksetzen', set: 'setzen', typeColor: 'Gib eine Farbe wie #338CED ein.',
  swatches: ['Ton', 'Blau', 'Orange', 'Türkis', 'Gelb', 'Pink', 'Grün', 'Violett', 'Rot'],
  flag: 'Flagge', noFlag: 'Keine Flagge',
  languageHint: 'Für dieses Fenster und seine Begrüßung · Claude antwortet weiter in deiner Sprache',

  bowOn: 'Schleife an.', bowOff: 'Schleife ab.', bowCommand: 'Dem Maskottchen die Schleife an- oder ausziehen',
  panelOpen: 'Verbrauch aufgeklappt.', panelFolded: 'Verbrauch eingeklappt.', panelCommand: 'Das Verbrauchsfenster des Maskottchens auf- oder einklappen',

  modes: {
    idle: 'Bereit', sleep: 'Schläft', think: 'Denkt nach', edit: 'Schreibt', run: 'Führt aus', read: 'Liest', search: 'Sucht',
    web: 'Im Internet', browse: 'Surft', test: 'Testet', install: 'Installiert', git: 'Nutzt Git', plan: 'Plant', tool: 'Nutzt ein Tool',
    hello: 'Hallo!', ponder: 'Grübelt', juggle: 'Subagenten', wait: 'Du bist dran', done: 'Fertig!', error: 'Hoppla', poke: 'Hey!', sweep: 'Räumt auf',
  },
  pieces: {
    top: 'Zylinder', party: 'Partyhut', wizard: 'Zauberhut', crown: 'Krone', cap: 'Cap', beanie: 'Mütze', santa: 'Nikolaus', cowboy: 'Cowboy',
    tee: 'T-Shirt', sailor: 'Streifen', suit: 'Anzug', hoodie: 'Hoodie', overalls: 'Latzhose', cape: 'Umhang', scarf: 'Schal', sweater: 'Pullover',
    sneakers: 'Sneaker', boots: 'Stiefel', rain: 'Gummistiefel', dress: 'Anzugschuhe', slippers: 'Hausschuhe', skates: 'Rollschuhe', socks: 'Socken', elf: 'Elfenschuhe',
    bow: 'Schleife', glasses: 'Brille', shades: 'Sonnenbrille', mustache: 'Schnurrbart',
  },
}

export const ES: Words = {
  decimal: ',', group: '.', units: [`${_}mil${_}M`, `${_}M`, `${_}mil`],
  percent: n => `${n}${_}%`,
  hour: hour => `${hour}:00`,
  months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
  day: (day, month) => `${day} ${month}`,

  usage: 'Uso', openUsage: 'Abrir el uso', foldUsage: 'Plegar el uso',
  brief: (today, week) => `Hoy ${today} · 7 días ${week}`,
  counting: 'Contando…', refresh: 'Actualizar', problem: 'No se pudo contar. ¿Está instalado Node.js?',
  overview: 'Resumen', days: 'Días', models: 'Modelos', ranges: ['Todo', '30 días', '7 días'],
  sessions: 'Sesiones', messages: 'Mensajes', tokens: 'Tokens totales', activeDays: 'Días activos', peakHour: 'Hora punta', favoriteModel: 'Modelo favorito',
  noUsage: 'Sin uso en este periodo.',
  average: (average, most, day) => `Media de ${average} por día activo · Máximo el ${day}: ${most}`,
  flow: (input, output, cache) => `Ent. ${input} · Sal. ${output} · Caché ${cache}`,
  others: n => `${n} más`,
  foot: time => `A las ${time} · Solo este ordenador · Los tokens incluyen caché y subagentes`,
  less: 'Menos', more: 'Más',
  activity: (weeks, days) => `Actividad de las últimas ${weeks} semanas: ${days} días activos`,

  settings: 'Ajustes', closeSettings: 'Cerrar los ajustes', mascot: 'Mascota', colors: 'Colores', language: 'Idioma',
  hat: 'Gorro', outfit: 'Ropa', shoes: 'Zapatos', extras: 'Extras', none: 'Nada',
  mirror: 'La mascota tal como va vestida',
  dressHint: 'Haz clic para ponérselo o quitárselo · Su color está en Colores',
  calendar: 'Calendario', wheel: 'Rueda de colores',
  colorHint: 'Arrastra en la rueda o elige una muestra · La barra de abajo es el brillo',
  standard: 'Original', resetAll: 'Restablecer', set: 'aplicar', typeColor: 'Escribe un color como #338CED.',
  swatches: ['Arcilla', 'Azul', 'Naranja', 'Turquesa', 'Amarillo', 'Rosa', 'Verde', 'Violeta', 'Rojo'],
  flag: 'Bandera', noFlag: 'Sin bandera',
  languageHint: 'Para este panel y su saludo · Claude sigue respondiendo en tu idioma',

  bowOn: 'Lazo puesto.', bowOff: 'Lazo quitado.', bowCommand: 'Ponerle o quitarle el lazo a la mascota',
  panelOpen: 'Panel de uso abierto.', panelFolded: 'Panel de uso plegado.', panelCommand: 'Abrir o plegar el panel de uso de la mascota',

  modes: {
    idle: 'Listo', sleep: 'Durmiendo', think: 'Pensando', edit: 'Editando', run: 'Ejecutando', read: 'Leyendo', search: 'Buscando',
    web: 'En la web', browse: 'Navegando', test: 'Probando', install: 'Instalando', git: 'Usando git', plan: 'Planificando', tool: 'Con una tool',
    hello: '¡Hola!', ponder: 'Pensando mucho', juggle: 'Subagentes', wait: 'Tu turno', done: '¡Hecho!', error: 'Ups', poke: '¡Eh!', sweep: 'Ordenando',
  },
  pieces: {
    top: 'Chistera', party: 'De fiesta', wizard: 'De mago', crown: 'Corona', cap: 'Gorra', beanie: 'De lana', santa: 'De Navidad', cowboy: 'Vaquero',
    tee: 'Camiseta', sailor: 'De rayas', suit: 'Traje', hoodie: 'Sudadera', overalls: 'Peto', cape: 'Capa', scarf: 'Bufanda', sweater: 'Jersey',
    sneakers: 'Zapatillas', boots: 'Botas', rain: 'De agua', dress: 'De vestir', slippers: 'Pantuflas', skates: 'Patines', socks: 'Calcetines', elf: 'De elfo',
    bow: 'Lazo', glasses: 'Gafas', shades: 'Gafas de sol', mustache: 'Bigote',
  },
}

export const FR: Words = {
  decimal: ',', group: '\u202F', units: [`${_}Md`, `${_}M`, `${_}k`],
  percent: n => `${n}${_}%`,
  hour: hour => `${hour} h`,
  months: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  day: (day, month) => `${day} ${month}`,

  usage: 'Utilisation', openUsage: "Ouvrir l'utilisation", foldUsage: "Replier l'utilisation",
  brief: (today, week) => `Aujourd'hui ${today} · 7 jours ${week}`,
  counting: 'Calcul…', refresh: 'Actualiser', problem: 'Calcul impossible. Node.js est-il installé ?',
  overview: 'Aperçu', days: 'Jours', models: 'Modèles', ranges: ['Tout', '30 j', '7 j'],
  sessions: 'Sessions', messages: 'Messages', tokens: 'Total de tokens', activeDays: 'Jours actifs', peakHour: "Pic d'activité", favoriteModel: 'Modèle favori',
  noUsage: 'Aucune utilisation sur cette période.',
  average: (average, most, day) => `En moyenne ${average} par jour actif · Record le ${day} : ${most}`,
  flow: (input, output, cache) => `Entrée ${input} · Sortie ${output} · Cache ${cache}`,
  others: n => `${n} autres`,
  foot: time => `À ${time} · Cet ordinateur seulement · Tokens avec cache et sous-agents`,
  less: 'Moins', more: 'Plus',
  activity: (weeks, days) => `Activité des ${weeks} dernières semaines : ${days} jours actifs`,

  settings: 'Réglages', closeSettings: 'Fermer les réglages', mascot: 'Mascotte', colors: 'Couleurs', language: 'Langue',
  hat: 'Chapeau', outfit: 'Tenue', shoes: 'Souliers', extras: 'Extras', none: 'Rien',
  mirror: 'La mascotte telle qu’elle est habillée',
  dressHint: 'Cliquez pour mettre ou enlever · La couleur se change dans Couleurs',
  calendar: 'Calendrier', wheel: 'Roue des couleurs',
  colorHint: 'Glissez sur la roue ou choisissez une teinte · La barre dessous règle la luminosité',
  standard: 'Par défaut', resetAll: 'Réinitialiser', set: 'valider', typeColor: 'Saisissez une couleur comme #338CED.',
  swatches: ['Argile', 'Bleu', 'Orange', 'Turquoise', 'Jaune', 'Rose', 'Vert', 'Violet', 'Rouge'],
  flag: 'Drapeau', noFlag: 'Sans drapeau',
  languageHint: 'Pour ce panneau et son bonjour · Claude répond toujours dans votre langue',

  bowOn: 'Nœud mis.', bowOff: 'Nœud enlevé.', bowCommand: 'Mettre ou enlever le nœud de la mascotte',
  panelOpen: "Panneau d'utilisation ouvert.", panelFolded: "Panneau d'utilisation replié.", panelCommand: "Ouvrir ou replier le panneau d'utilisation de la mascotte",

  modes: {
    idle: 'Prêt', sleep: 'Sieste', think: 'Réfléchit', edit: 'Écrit', run: 'Exécute', read: 'Lit', search: 'Cherche',
    web: 'Sur le web', browse: 'Navigue', test: 'Teste', install: 'Installe', git: 'Utilise git', plan: 'Planifie', tool: 'Utilise un outil',
    hello: 'Salut !', ponder: 'Réfléchit fort', juggle: 'Sous-agents', wait: 'À vous', done: 'Fini !', error: 'Oups', poke: 'Hé !', sweep: 'Range',
  },
  pieces: {
    top: 'Haut-forme', party: 'De fête', wizard: 'De magicien', crown: 'Couronne', cap: 'Casquette', beanie: 'Bonnet', santa: 'De Noël', cowboy: 'Cow-boy',
    tee: 'T-shirt', sailor: 'Marinière', suit: 'Costume', hoodie: 'Sweat', overalls: 'Salopette', cape: 'Cape', scarf: 'Écharpe', sweater: 'Pull',
    sneakers: 'Baskets', boots: 'Bottes', rain: 'De pluie', dress: 'De ville', slippers: 'Chaussons', skates: 'Patins', socks: 'Chaussettes', elf: "D'elfe",
    bow: 'Nœud', glasses: 'Lunettes', shades: 'De soleil', mustache: 'Moustache',
  },
}

export const IT: Words = {
  decimal: ',', group: '.', units: [`${_}Mrd`, `${_}Mln`, `${_}mila`],
  percent: n => `${n}%`,
  hour: hour => `${hour}:00`,
  months: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'],
  day: (day, month) => `${day} ${month}`,

  usage: 'Utilizzo', openUsage: "Apri l'utilizzo", foldUsage: "Chiudi l'utilizzo",
  brief: (today, week) => `Oggi ${today} · 7 giorni ${week}`,
  counting: 'Conteggio…', refresh: 'Aggiorna', problem: 'Conteggio non riuscito. Node.js è installato?',
  overview: 'Riepilogo', days: 'Giorni', models: 'Modelli', ranges: ['Tutto', '30 g', '7 g'],
  sessions: 'Sessioni', messages: 'Messaggi', tokens: 'Token totali', activeDays: 'Giorni attivi', peakHour: 'Ora di punta', favoriteModel: 'Preferito',
  noUsage: 'Nessun utilizzo in questo periodo.',
  average: (average, most, day) => `In media ${average} per giorno attivo · Massimo il ${day}: ${most}`,
  flow: (input, output, cache) => `In ${input} · Out ${output} · Cache ${cache}`,
  others: n => `Altri ${n}`,
  foot: time => `Alle ${time} · Solo questo computer · I token includono cache e subagenti`,
  less: 'Meno', more: 'Più',
  activity: (weeks, days) => `Attività delle ultime ${weeks} settimane: ${days} giorni attivi`,

  settings: 'Impostazioni', closeSettings: 'Chiudi le impostazioni', mascot: 'Mascotte', colors: 'Colori', language: 'Lingua',
  hat: 'Cappello', outfit: 'Vestito', shoes: 'Scarpe', extras: 'Extra', none: 'Niente',
  mirror: 'La mascotte così com’è vestita',
  dressHint: 'Fai clic per mettere o togliere · Il colore si cambia in Colori',
  calendar: 'Calendario', wheel: 'Ruota dei colori',
  colorHint: 'Trascina sulla ruota o scegli un campione · La barra sotto è la luminosità',
  standard: 'Originale', resetAll: 'Ripristina tutto', set: 'imposta', typeColor: 'Scrivi un colore come #338CED.',
  swatches: ['Argilla', 'Blu', 'Arancione', 'Turchese', 'Giallo', 'Rosa', 'Verde', 'Viola', 'Rosso'],
  flag: 'Bandiera', noFlag: 'Senza bandiera',
  languageHint: 'Per questo pannello e il suo saluto · Claude risponde sempre nella tua lingua',

  bowOn: 'Fiocco messo.', bowOff: 'Fiocco tolto.', bowCommand: 'Mettere o togliere il fiocco alla mascotte',
  panelOpen: 'Pannello di utilizzo aperto.', panelFolded: 'Pannello di utilizzo chiuso.', panelCommand: 'Aprire o chiudere il pannello di utilizzo della mascotte',

  modes: {
    idle: 'Pronto', sleep: 'Dorme', think: 'Pensa', edit: 'Scrive', run: 'Esegue', read: 'Legge', search: 'Cerca',
    web: 'Sul web', browse: 'Naviga', test: 'Prova', install: 'Installa', git: 'Usa git', plan: 'Pianifica', tool: 'Usa un tool',
    hello: 'Ciao!', ponder: 'Riflette a fondo', juggle: 'Subagenti', wait: 'Tocca a te', done: 'Fatto!', error: 'Ops', poke: 'Ehi!', sweep: 'Riordina',
  },
  pieces: {
    top: 'Cilindro', party: 'Da festa', wizard: 'Da mago', crown: 'Corona', cap: 'Berretto', beanie: 'Di lana', santa: 'Di Natale', cowboy: 'Da cowboy',
    tee: 'T-shirt', sailor: 'A righe', suit: 'Completo', hoodie: 'Felpa', overalls: 'Salopette', cape: 'Mantello', scarf: 'Sciarpa', sweater: 'Maglione',
    sneakers: 'Sneaker', boots: 'Stivali', rain: 'Da pioggia', dress: 'Eleganti', slippers: 'Pantofole', skates: 'Pattini', socks: 'Calzini', elf: 'Da elfo',
    bow: 'Fiocco', glasses: 'Occhiali', shades: 'Da sole', mustache: 'Baffi',
  },
}

export const PT: Words = {
  decimal: ',', group: '.', units: [`${_}bi`, `${_}mi`, `${_}mil`],
  percent: n => `${n}%`,
  hour: hour => `${hour}h`,
  months: ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'],
  day: (day, month) => `${day} ${month}`,

  usage: 'Uso', openUsage: 'Abrir o uso', foldUsage: 'Recolher o uso',
  brief: (today, week) => `Hoje ${today} · 7 dias ${week}`,
  counting: 'Contando…', refresh: 'Atualizar', problem: 'Não foi possível contar. O Node.js está instalado?',
  overview: 'Resumo', days: 'Dias', models: 'Modelos', ranges: ['Tudo', '30 dias', '7 dias'],
  sessions: 'Sessões', messages: 'Mensagens', tokens: 'Total de tokens', activeDays: 'Dias ativos', peakHour: 'Hora de pico', favoriteModel: 'Modelo favorito',
  noUsage: 'Nenhum uso neste período.',
  average: (average, most, day) => `Média de ${average} por dia ativo · Máximo em ${day}: ${most}`,
  flow: (input, output, cache) => `Entrada ${input} · Saída ${output} · Cache ${cache}`,
  others: n => `Outros ${n}`,
  foot: time => `Às ${time} · Só este computador · Tokens incluem cache e subagentes`,
  less: 'Menos', more: 'Mais',
  activity: (weeks, days) => `Atividade nas últimas ${weeks} semanas: ${days} dias ativos`,

  settings: 'Configurações', closeSettings: 'Fechar as configurações', mascot: 'Mascote', colors: 'Cores', language: 'Idioma',
  hat: 'Chapéu', outfit: 'Roupa', shoes: 'Sapatos', extras: 'Extras', none: 'Nada',
  mirror: 'O mascote como está vestido',
  dressHint: 'Clique para colocar ou tirar · A cor fica em Cores',
  calendar: 'Calendário', wheel: 'Roda de cores',
  colorHint: 'Arraste na roda ou escolha uma amostra · A barra abaixo é o brilho',
  standard: 'Padrão', resetAll: 'Redefinir tudo', set: 'aplicar', typeColor: 'Digite uma cor como #338CED.',
  swatches: ['Argila', 'Azul', 'Laranja', 'Turquesa', 'Amarelo', 'Rosa', 'Verde', 'Violeta', 'Vermelho'],
  flag: 'Bandeira', noFlag: 'Sem bandeira',
  languageHint: 'Para este painel e a saudação dele · Claude continua respondendo no seu idioma',

  bowOn: 'Laço colocado.', bowOff: 'Laço retirado.', bowCommand: 'Colocar ou tirar o laço do mascote',
  panelOpen: 'Painel de uso aberto.', panelFolded: 'Painel de uso recolhido.', panelCommand: 'Abrir ou recolher o painel de uso do mascote',

  modes: {
    idle: 'Pronto', sleep: 'Cochilando', think: 'Pensando', edit: 'Editando', run: 'Executando', read: 'Lendo', search: 'Buscando',
    web: 'Na web', browse: 'Navegando', test: 'Testando', install: 'Instalando', git: 'Usando git', plan: 'Planejando', tool: 'Com uma tool',
    hello: 'Olá!', ponder: 'Pensando muito', juggle: 'Subagentes', wait: 'Sua vez', done: 'Pronto!', error: 'Opa', poke: 'Ei!', sweep: 'Arrumando',
  },
  pieces: {
    top: 'Cartola', party: 'De festa', wizard: 'De mago', crown: 'Coroa', cap: 'Boné', beanie: 'Gorro', santa: 'De Natal', cowboy: 'De caubói',
    tee: 'Camiseta', sailor: 'Listras', suit: 'Terno', hoodie: 'Moletom', overalls: 'Macacão', cape: 'Capa', scarf: 'Cachecol', sweater: 'Suéter',
    sneakers: 'Tênis', boots: 'Botas', rain: 'Galochas', dress: 'Sociais', slippers: 'Pantufas', skates: 'Patins', socks: 'Meias', elf: 'De elfo',
    bow: 'Laço', glasses: 'Óculos', shades: 'De sol', mustache: 'Bigode',
  },
}

export const TR: Words = {
  decimal: ',', group: '.', units: [`${_}Mr`, `${_}Mn`, `${_}B`],
  percent: n => `%${n}`,
  hour: hour => `${hour}.00`,
  months: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  day: (day, month) => `${day} ${month}`,

  usage: 'Kullanım', openUsage: 'Kullanımı aç', foldUsage: 'Kullanımı kapat',
  brief: (today, week) => `Bugün ${today} · 7 gün ${week}`,
  counting: 'Sayılıyor…', refresh: 'Yenile', problem: 'Sayılamadı. Node.js kurulu mu?',
  overview: 'Özet', days: 'Günler', models: 'Modeller', ranges: ['Tümü', '30 gün', '7 gün'],
  sessions: 'Oturumlar', messages: 'Mesajlar', tokens: 'Toplam token', activeDays: 'Aktif günler', peakHour: 'En yoğun saat', favoriteModel: 'Favori model',
  noUsage: 'Bu sürede kullanım yok.',
  average: (average, most, day) => `Aktif gün başına ortalama ${average} · En çok ${day}: ${most}`,
  flow: (input, output, cache) => `Giriş ${input} · Çıkış ${output} · Önbellek ${cache}`,
  others: n => `${n} model daha`,
  foot: time => `Saat ${time} · Yalnızca bu bilgisayar · Önbellek ve alt ajanlar dahil`,
  less: 'Az', more: 'Çok',
  activity: (weeks, days) => `Son ${weeks} haftanın etkinliği: ${days} aktif gün`,

  settings: 'Ayarlar', closeSettings: 'Ayarları kapat', mascot: 'Maskot', colors: 'Renkler', language: 'Dil',
  hat: 'Şapka', outfit: 'Kıyafet', shoes: 'Ayakkabı', extras: 'Ekstra', none: 'Yok',
  mirror: 'Maskotun şu anki kıyafeti',
  dressHint: 'Giydirmek veya çıkarmak için tıkla · Rengi Renkler sayfasında',
  calendar: 'Takvim', wheel: 'Renk tekerleği',
  colorHint: 'Tekerlekte sürükle veya bir renk seç · Alttaki çubuk parlaklık',
  standard: 'Varsayılan', resetAll: 'Tümünü sıfırla', set: 'uygula', typeColor: '#338CED gibi bir renk yaz.',
  swatches: ['Kil', 'Mavi', 'Turuncu', 'Turkuaz', 'Sarı', 'Pembe', 'Yeşil', 'Mor', 'Kırmızı'],
  flag: 'Bayrak', noFlag: 'Bayrak yok',
  languageHint: 'Bu panel ve selamı için · Claude yine senin dilinde yanıtlar',

  bowOn: 'Fiyonk takıldı.', bowOff: 'Fiyonk çıkarıldı.', bowCommand: 'Maskotun fiyonkunu tak veya çıkar',
  panelOpen: 'Kullanım paneli açıldı.', panelFolded: 'Kullanım paneli kapandı.', panelCommand: 'Maskotun kullanım panelini aç veya kapat',

  modes: {
    idle: 'Hazır', sleep: 'Uyuyor', think: 'Düşünüyor', edit: 'Yazıyor', run: 'Çalıştırıyor', read: 'Okuyor', search: 'Arıyor',
    web: 'İnternette', browse: 'Geziniyor', test: 'Test ediyor', install: 'Kuruyor', git: 'Git kullanıyor', plan: 'Planlıyor', tool: 'Araç kullanıyor',
    hello: 'Selam!', ponder: 'Derin düşünüyor', juggle: 'Alt ajanlar', wait: 'Sıra sende', done: 'Bitti!', error: 'Eyvah', poke: 'Hey!', sweep: 'Topluyor',
  },
  pieces: {
    top: 'Silindir', party: 'Parti', wizard: 'Büyücü', crown: 'Taç', cap: 'Kep', beanie: 'Bere', santa: 'Noel', cowboy: 'Kovboy',
    tee: 'Tişört', sailor: 'Çizgili', suit: 'Takım', hoodie: 'Kapüşonlu', overalls: 'Tulum', cape: 'Pelerin', scarf: 'Atkı', sweater: 'Kazak',
    sneakers: 'Spor', boots: 'Bot', rain: 'Yağmur botu', dress: 'Klasik', slippers: 'Terlik', skates: 'Paten', socks: 'Çorap', elf: 'Elf',
    bow: 'Fiyonk', glasses: 'Gözlük', shades: 'Güneş', mustache: 'Bıyık',
  },
}

export const PL: Words = {
  decimal: ',', group: _, units: [`${_}mld`, `${_}mln`, `${_}tys.`],
  percent: n => `${n}%`,
  hour: hour => `${hour}:00`,
  months: ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'],
  day: (day, month) => `${day} ${month}`,

  usage: 'Zużycie', openUsage: 'Rozwiń zużycie', foldUsage: 'Zwiń zużycie',
  brief: (today, week) => `Dziś ${today} · 7 dni ${week}`,
  counting: 'Liczę…', refresh: 'Odśwież', problem: 'Nie udało się policzyć. Czy Node.js jest zainstalowany?',
  overview: 'Przegląd', days: 'Dni', models: 'Modele', ranges: ['Całość', '30 dni', '7 dni'],
  sessions: 'Sesje', messages: 'Wiadomości', tokens: 'Tokeny razem', activeDays: 'Aktywne dni', peakHour: 'Szczyt', favoriteModel: 'Ulubiony model',
  noUsage: 'Brak zużycia w tym czasie.',
  average: (average, most, day) => `Średnio ${average} na aktywny dzień · Najwięcej ${day}: ${most}`,
  flow: (input, output, cache) => `We ${input} · Wy ${output} · Cache ${cache}`,
  others: n => `Inne: ${n}`,
  foot: time => `Stan z ${time} · Tylko ten komputer · Tokeny z cache i subagentami`,
  less: 'Mniej', more: 'Więcej',
  activity: (weeks, days) => `Aktywność z ostatnich tygodni (${weeks}): aktywne dni: ${days}`,

  settings: 'Ustawienia', closeSettings: 'Zamknij ustawienia', mascot: 'Maskotka', colors: 'Kolory', language: 'Język',
  hat: 'Czapka', outfit: 'Strój', shoes: 'Buty', extras: 'Dodatki', none: 'Brak',
  mirror: 'Maskotka w swoim stroju',
  dressHint: 'Kliknij, aby założyć lub zdjąć · Kolor zmienisz w Kolorach',
  calendar: 'Kalendarz', wheel: 'Koło kolorów',
  colorHint: 'Przeciągnij po kole lub wybierz próbkę · Pasek pod kołem to jasność',
  standard: 'Domyślny', resetAll: 'Resetuj', set: 'ustaw', typeColor: 'Wpisz kolor, np. #338CED.',
  swatches: ['Glina', 'Niebieski', 'Pomarańczowy', 'Turkusowy', 'Żółty', 'Różowy', 'Zielony', 'Fioletowy', 'Czerwony'],
  flag: 'Flaga', noFlag: 'Bez flagi',
  languageHint: 'Dla tego panelu i jego powitania · Claude nadal odpowiada w twoim języku',

  bowOn: 'Kokarda założona.', bowOff: 'Kokarda zdjęta.', bowCommand: 'Załóż lub zdejmij kokardę maskotki',
  panelOpen: 'Panel zużycia otwarty.', panelFolded: 'Panel zużycia zwinięty.', panelCommand: 'Otwórz lub zwiń panel zużycia maskotki',

  modes: {
    idle: 'Gotowy', sleep: 'Drzemie', think: 'Myśli', edit: 'Pisze', run: 'Uruchamia', read: 'Czyta', search: 'Szuka',
    web: 'W sieci', browse: 'Przegląda', test: 'Testuje', install: 'Instaluje', git: 'Używa gita', plan: 'Planuje', tool: 'Używa narzędzia',
    hello: 'Hej!', ponder: 'Intensywnie myśli', juggle: 'Subagenci', wait: 'Twoja kolej', done: 'Gotowe!', error: 'Ups', poke: 'Hej!', sweep: 'Sprząta',
  },
  pieces: {
    top: 'Cylinder', party: 'Imprezowa', wizard: 'Czarodzieja', crown: 'Korona', cap: 'Z daszkiem', beanie: 'Zimowa', santa: 'Mikołaja', cowboy: 'Kowboja',
    tee: 'T-shirt', sailor: 'W paski', suit: 'Garnitur', hoodie: 'Bluza', overalls: 'Ogrodniczki', cape: 'Peleryna', scarf: 'Szalik', sweater: 'Sweter',
    sneakers: 'Sneakersy', boots: 'Botki', rain: 'Kalosze', dress: 'Eleganckie', slippers: 'Kapcie', skates: 'Wrotki', socks: 'Skarpetki', elf: 'Elfa',
    bow: 'Kokarda', glasses: 'Okulary', shades: 'Słoneczne', mustache: 'Wąsy',
  },
}
