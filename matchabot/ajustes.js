/* ============================================================================
   AJUSTES DE MATCHABOT, EL SIMULADOR DE ROBOTS
   Juegos, robots, nombres y servidores. Distancias en unidades de pista
   (1 = 20 cm de los de verdad) y tiempos en segundos.
   ========================================================================== */

import { idioma, traducir } from './js/idioma.js';

export const TITULO = 'MatchABot';

/* Por dónde se hablan los robots entre sí. Son servidores MQTT públicos y gratuitos: valen
   para clase, pero nadie garantiza que estén siempre. Si montas uno propio (Mosquitto, por
   ejemplo), ponlo el primero. El orden importa: el código de la sala empieza por su número.
   El de shiftr.io va por el puerto 443, el de las webs normales, que casi ninguna red corta.
   Si hace falta usuario y contraseña: 'wss://usuario:contraseña@servidor/…' (los verá cualquiera) */
export const SERVIDORES = [
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://broker.emqx.io:8084/mqtt',
  'wss://public:public@public.cloud.shiftr.io',               // su cuenta pública
  'wss://test.mosquitto.org:8081/mqtt',
];

export const PARTIDA = {
  porEquipo: 3,                                  // robots por equipo al crear: de 1 a 4
  minutos: 3,
  opcionesMinutos: [1, 2, 3, 5],
};

/* velocidad: a tope de potencia. giro: vueltas sobre sí mismo (rad/s). masa: quién empuja a quién */
export const ROBOTS = traducir({
  coche:  { nombre: { es: 'Coche Arduino 4×4', en: 'Arduino 4×4 car', fr: 'Voiture Arduino 4×4' }, nota: { es: 'Equilibrado', en: 'Well balanced', fr: 'Équilibrée' }, velocidad: 4.2, giro: 4.6, masa: 1.0 },
  mbot:   { nombre: { es: 'Tipo mBot', en: 'mBot style', fr: 'Type mBot' },         nota: { es: 'Ligero y ágil', en: 'Light and nimble', fr: 'Léger et agile' }, velocidad: 4.5, giro: 5.6, masa: 0.8 },
  micro:  { nombre: { es: 'Tipo micro:bit', en: 'micro:bit style', fr: 'Type micro:bit' },    nota: { es: 'El más rápido', en: 'The fastest', fr: 'Le plus rapide' }, velocidad: 4.8, giro: 5.0, masa: 0.7 },
  r841:   { nombre: { es: 'El 841', en: 'The 841', fr: 'Le 841' },            nota: { es: 'Pesado y fuerte', en: 'Heavy and strong', fr: 'Lourd et costaud' }, velocidad: 3.8, giro: 4.0, masa: 1.45 },
  arana:  { nombre: { es: 'Araña de servos', en: 'Servo spider', fr: 'Araignée à servos' },   nota: { es: 'Gira en el sitio', en: 'Spins on the spot', fr: 'Tourne sur place' }, velocidad: 3.9, giro: 6.4, masa: 0.95 },
});

/* Los textos de cada juego. Las reglas están en js/mundo.js */
export const JUEGOS = traducir({
  futbol:  { nombre: { es: 'Mini soccer', en: 'Mini soccer', fr: 'Mini foot' }, lema: { es: 'Mete la pelota en la portería rival', en: 'Get the ball into the rival goal', fr: 'Mettez la balle dans le but adverse' }, accion: { es: 'Chutar', en: 'Kick', fr: 'Tirer' }, color: '#8fe3c4' },
  sumo:    { nombre: { es: 'Sumo', en: 'Sumo', fr: 'Sumo' },        lema: { es: 'Empuja a los rivales fuera del círculo', en: 'Push your rivals out of the ring', fr: 'Poussez vos rivaux hors du cercle' }, accion: { es: 'Embestir', en: 'Charge', fr: 'Charger' }, color: '#ffab9c' },
  latas:   { nombre: { es: 'Latas', en: 'Cans', fr: 'Canettes' },       lema: { es: 'Lleva más latas que nadie a tu base', en: 'Bring the most cans to your base', fr: 'Rapportez le plus de canettes à votre base' },  accion: { es: 'Empujar', en: 'Push', fr: 'Pousser' }, color: '#ffe45c' },
  carrera: { nombre: { es: 'Carrera', en: 'Race', fr: 'Course' },     lema: { es: 'Tres vueltas y a la meta', en: 'Three laps to the finish', fr: 'Trois tours jusqu’à l’arrivée' },             accion: { es: 'Turbo', en: 'Turbo', fr: 'Turbo' }, color: '#a9d3ff' },
});

export const EQUIPOS = traducir([
  { nombre: { es: 'Azul', en: 'Blue', fr: 'Bleus' }, color: '#2f6fd6' },
  { nombre: { es: 'Amarillo', en: 'Yellow', fr: 'Jaunes' }, color: '#f2bd1d' },
]);

/* Los apodos salen de juntar una palabra de cada lista y un número. Nadie escribe su nombre
   ni ningún otro texto, así que no hay datos personales ni palabrotas que vigilar. Cada uno
   los ve en su idioma: la palabra n.º 3 de una lista tiene que ser la n.º 3 de las otras. */
const LISTAS = {
  es: [['Tuerca', 'Turbo', 'Chispa', 'Piñón', 'Servo', 'Voltio', 'Cable', 'Bujía', 'Radar', 'Pixel', 'Muelle', 'Rodillo', 'Diodo', 'Sensor', 'Motor', 'Tornillo'],
    ['Veloz', 'Genial', 'Audaz', 'Feliz', 'Tenaz', 'Ágil', 'Fiel', 'Solar', 'Lunar', 'Polar', 'Azul', 'Verde', 'Gigante', 'Brillante', 'Valiente', 'Elegante']],
  en: [['Cog', 'Turbo', 'Spark', 'Gear', 'Servo', 'Volt', 'Cable', 'Sprocket', 'Radar', 'Pixel', 'Spring', 'Roller', 'Diode', 'Sensor', 'Motor', 'Bolt'],
    ['Speedy', 'Awesome', 'Bold', 'Happy', 'Plucky', 'Nimble', 'Loyal', 'Solar', 'Lunar', 'Polar', 'Blue', 'Green', 'Giant', 'Shiny', 'Brave', 'Fancy']],
  fr: [['Écrou', 'Turbo', 'Étincelle', 'Pignon', 'Servo', 'Volt', 'Câble', 'Bougie', 'Radar', 'Pixel', 'Ressort', 'Rouleau', 'Diode', 'Capteur', 'Moteur', 'Boulon'],
    ['Rapide', 'Magique', 'Intrépide', 'Sympathique', 'Tenace', 'Agile', 'Fidèle', 'Solaire', 'Lunaire', 'Polaire', 'Indigo', 'Turquoise', 'Immense', 'Électrique', 'Brave', 'Chic']],
};
export const APODOS = LISTAS[idioma];
export const juntaApodo = (a, b, n) => (idioma === 'en' ? `${b} ${a} ${n}` : `${a} ${b} ${n}`);

/* de 0 a 1. repite: veces que suena cada melodía antes de pasar a la siguiente. Las melodías
   son las de BreakABot, en juego/ajustes.js. final: segundos que faltan cuando cambia a la última */
export const SONIDO = { efectos: 0.6, musica: 0.2, repite: 2, final: 20 };
