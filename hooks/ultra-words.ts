import type { Attack } from './boss'

// The words of the boss and his music. Those of the rest are in words.ts,
// translations.ts, play-words.ts and feast-words.ts.

export type Boss = {
  on: string
  off: string
  level: string
  health: string
  power: string
  stamina: string
  attack: string
  volume: string
  mute: string
  theme: string
  builtIn: string
  yours: string
  askFile: string
  badFile: string
  noSound: string
  foot: string
  attacks: Record<Attack, string>
}

export const BOSS_EN: Boss = {
  on: 'Go Ultra', off: 'End Ultra', level: 'Level', health: 'Health', power: 'Power', stamina: 'Stamina', attack: 'Attack',
  volume: 'Volume', mute: 'Mute', theme: 'Boss theme', builtIn: 'Built in', yours: 'Your file',
  askFile: 'Path to your song (mp3, m4a, wav)', badFile: 'There is no mp3, m4a or wav file at that path.', noSound: 'That song could not be played.',
  foot: 'Click the giant to attack · Press Ultra again to end it', attacks: { laser: 'LASER!', stomp: 'STOMP!', roar: 'ROAR!' },
}

export const BOSS_DE: Boss = {
  on: 'Ultra starten', off: 'Ultra beenden', level: 'Level', health: 'Leben', power: 'Kraft', stamina: 'Ausdauer', attack: 'Angriff',
  volume: 'Lautstärke', mute: 'Stumm', theme: 'Boss-Musik', builtIn: 'Eingebaut', yours: 'Deine Datei',
  askFile: 'Pfad zu deinem Lied (mp3, m4a, wav)', badFile: 'Unter diesem Pfad liegt keine mp3-, m4a- oder wav-Datei.', noSound: 'Das Lied ließ sich nicht abspielen.',
  foot: 'Klick auf den Riesen für einen Angriff · Ultra noch mal drücken beendet es', attacks: { laser: 'LASER!', stomp: 'STAMPFER!', roar: 'GEBRÜLL!' },
}

export const BOSS_ES: Boss = {
  on: 'Activar Ultra', off: 'Terminar Ultra', level: 'Nivel', health: 'Vida', power: 'Poder', stamina: 'Aguante', attack: 'Atacar',
  volume: 'Volumen', mute: 'Silenciar', theme: 'Tema del jefe', builtIn: 'Incluido', yours: 'Tu archivo',
  askFile: 'Ruta de tu canción (mp3, m4a, wav)', badFile: 'No hay ningún archivo mp3, m4a o wav en esa ruta.', noSound: 'No se pudo reproducir la canción.',
  foot: 'Haz clic en el gigante para atacar · Pulsa Ultra otra vez para terminar', attacks: { laser: '¡LÁSER!', stomp: '¡PISOTÓN!', roar: '¡RUGIDO!' },
}

export const BOSS_FR: Boss = {
  on: 'Passer en Ultra', off: 'Quitter Ultra', level: 'Niveau', health: 'Vie', power: 'Force', stamina: 'Endurance', attack: 'Attaquer',
  volume: 'Volume', mute: 'Muet', theme: 'Thème boss', builtIn: 'Intégré', yours: 'Ton fichier',
  askFile: 'Chemin de ta chanson (mp3, m4a, wav)', badFile: "Il n'y a pas de fichier mp3, m4a ou wav à cet endroit.", noSound: "La chanson n'a pas pu être lue.",
  foot: 'Clique sur le géant pour attaquer · Rappuie sur Ultra pour terminer', attacks: { laser: 'LASER !', stomp: 'SÉISME !', roar: 'RUGIR !' },
}

export const BOSS_IT: Boss = {
  on: 'Attiva Ultra', off: 'Termina Ultra', level: 'Livello', health: 'Vita', power: 'Potenza', stamina: 'Resistenza', attack: 'Attacca',
  volume: 'Volume', mute: 'Muto', theme: 'Tema del boss', builtIn: 'Incluso', yours: 'Il tuo file',
  askFile: 'Percorso della canzone (mp3, m4a, wav)', badFile: 'In quel percorso non c\'è un file mp3, m4a o wav.', noSound: 'Impossibile riprodurre la canzone.',
  foot: 'Fai clic sul gigante per attaccare · Premi ancora Ultra per finire', attacks: { laser: 'LASER!', stomp: 'PESTONE!', roar: 'RUGGITO!' },
}

export const BOSS_PT: Boss = {
  on: 'Ativar Ultra', off: 'Encerrar Ultra', level: 'Nível', health: 'Vida', power: 'Poder', stamina: 'Fôlego', attack: 'Atacar',
  volume: 'Volume', mute: 'Mudo', theme: 'Tema do boss', builtIn: 'Incluído', yours: 'Seu arquivo',
  askFile: 'Caminho da sua música (mp3, m4a, wav)', badFile: 'Não há arquivo mp3, m4a ou wav nesse caminho.', noSound: 'Não foi possível tocar a música.',
  foot: 'Clique no gigante para atacar · Aperte Ultra de novo para encerrar', attacks: { laser: 'LASER!', stomp: 'PISÃO!', roar: 'RUGIDO!' },
}

export const BOSS_TR: Boss = {
  on: 'Ultra başlat', off: 'Ultra bitir', level: 'Seviye', health: 'Can', power: 'Güç', stamina: 'Dayanıklılık', attack: 'Saldır',
  volume: 'Ses', mute: 'Sessiz', theme: 'Boss müziği', builtIn: 'Hazır', yours: 'Senin dosyan',
  askFile: 'Şarkının yolu (mp3, m4a, wav)', badFile: 'Bu yolda mp3, m4a veya wav dosyası yok.', noSound: 'Şarkı çalınamadı.',
  foot: "Saldırı için deve tıkla · Bitirmek için Ultra'ya yeniden bas", attacks: { laser: 'LAZER!', stomp: 'EZİCİ!', roar: 'KÜKREME!' },
}

export const BOSS_PL: Boss = {
  on: 'Włącz Ultra', off: 'Zakończ Ultra', level: 'Poziom', health: 'Życie', power: 'Moc', stamina: 'Kondycja', attack: 'Atakuj',
  volume: 'Głośność', mute: 'Wycisz', theme: 'Motyw bossa', builtIn: 'Wbudowany', yours: 'Twój plik',
  askFile: 'Ścieżka do piosenki (mp3, m4a, wav)', badFile: 'Pod tą ścieżką nie ma pliku mp3, m4a ani wav.', noSound: 'Nie udało się odtworzyć piosenki.',
  foot: 'Kliknij olbrzyma, aby zaatakował · Naciśnij Ultra ponownie, aby zakończyć', attacks: { laser: 'LASER!', stomp: 'TUPNIĘCIE!', roar: 'RYK!' },
}
