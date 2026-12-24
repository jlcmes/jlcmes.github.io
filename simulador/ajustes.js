/* ============================================================================
   AJUSTES DE MATCHABOT, EL SIMULADOR DE ROBOTS
   Juegos, robots, nombres y servidores. Distancias en unidades de pista
   (1 = 20 cm de los de verdad) y tiempos en segundos.
   ========================================================================== */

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
export const ROBOTS = {
  coche:  { nombre: 'Coche Arduino 4×4', nota: 'Equilibrado',        velocidad: 4.2, giro: 4.6, masa: 1.0 },
  mbot:   { nombre: 'Tipo mBot',         nota: 'Ligero y ágil',      velocidad: 4.5, giro: 5.6, masa: 0.8 },
  micro:  { nombre: 'Tipo micro:bit',    nota: 'El más rápido',      velocidad: 4.8, giro: 5.0, masa: 0.7 },
  r841:   { nombre: 'El 841',            nota: 'Pesado y fuerte',    velocidad: 3.8, giro: 4.0, masa: 1.45 },
  arana:  { nombre: 'Araña de servos',   nota: 'Gira en el sitio',   velocidad: 3.9, giro: 6.4, masa: 0.95 },
};

/* Los textos de cada juego. Las reglas están en js/mundo.js */
export const JUEGOS = {
  futbol:  { nombre: 'Mini soccer', lema: 'Mete la pelota en la portería rival', accion: 'Chutar',   marcador: 'goles',  color: '#8fe3c4' },
  sumo:    { nombre: 'Sumo',        lema: 'Empuja a los rivales fuera del círculo', accion: 'Embestir', marcador: 'puntos', color: '#ffab9c' },
  latas:   { nombre: 'Latas',       lema: 'Lleva más latas que nadie a tu base',  accion: 'Empujar',  marcador: 'latas',  color: '#ffe45c' },
  carrera: { nombre: 'Carrera',     lema: 'Tres vueltas y a la meta',             accion: 'Turbo',    marcador: 'vueltas', color: '#a9d3ff' },
};

export const EQUIPOS = [
  { nombre: 'Azul', color: '#2f6fd6' },
  { nombre: 'Amarillo', color: '#f2bd1d' },
];

/* Los apodos salen de juntar una palabra de cada lista y un número. Nadie escribe su nombre
   ni ningún otro texto, así que no hay datos personales ni palabrotas que vigilar. Puedes
   cambiar las palabras; mantén al menos una en cada lista */
export const APODOS = [
  ['Tuerca', 'Turbo', 'Chispa', 'Piñón', 'Servo', 'Voltio', 'Cable', 'Bujía', 'Radar', 'Pixel', 'Muelle', 'Rodillo', 'Diodo', 'Sensor', 'Motor', 'Tornillo'],
  ['Veloz', 'Genial', 'Audaz', 'Feliz', 'Tenaz', 'Ágil', 'Fiel', 'Solar', 'Lunar', 'Polar', 'Azul', 'Verde', 'Gigante', 'Brillante', 'Valiente', 'Elegante'],
];

export const SONIDO = { efectos: 0.6 };
