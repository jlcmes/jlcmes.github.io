/* ============================================================================
   CONTENIDO DE LA PIZARRA
   ----------------------------------------------------------------------------
   Este es el único archivo que necesitas tocar para cambiar textos, fotos,
   enlaces o el orden. Lo demás se coloca solo: el tamaño de la letra, el sitio
   de cada foto, el recorrido del robot y el tamaño de la pizarra.

   Cada bloque de PARADAS es un trozo de pizarra. Para añadir uno, copia otro y
   cámbialo. Para quitarlo, bórralo. El robot las recorre en este orden.

   Tipos de parada
     (sin tipo)      proyecto: título, líneas, fotos y enlaces
     'imanes'        grupos de etiquetas magnéticas
     'tarjetas'      fichas pequeñas, cada una con su enlace
     'cronologia'    línea del tiempo
     'contacto'      notas adhesivas grandes con enlaces
     'television'    la tele del aula, que pasa fotos sola (una como mucho)

   Colores de rotulador: 'negro', 'azul', 'rojo', 'verde' (se definen en ajustes.js)

   Tarjetas: cada una lleva un 'dibujo' (SVG de dibujos/) o unas 'cartas' de la
   baraja española (SVG de cartas/), que se abren en abanico

   Fotos: van en la carpeta fotos/
     archivo   nombre del archivo
     alt       descripción para lectores de pantalla
     como      'foto' (con borde blanco e imán), 'papel' (hoja con celo)
               o 'movil' (dentro de un teléfono). Si no lo pones, es 'foto'
     pie       texto a mano en el borde de la foto (opcional)
     encima    lo que se escribe sobre la foto (opcional). Las posiciones van de
               0 a 1, desde la esquina superior izquierda:
                 { texto: '9', x: .9, y: .4, tam: .08, color: 'rojo' }
                 { tacha: [x1, y1, x2, y2], grosor: .02 }
                 { punto: [x, y], grosor: .01 }
   ========================================================================== */

export const PARADAS = [
  {
    id: 'hola',
    titulo: 'José Luis Cebrián',
    subtitulo: 'Profesor de Informática e ingeniero',
    color: 'verde',
    lineas: [
      'Enseño Informática en Elche, en el IES Severo Ochoa',
      'Antes, siete años de profe bilingüe en California',
      'Y antes de eso, desarrollador web y móvil',
    ],
    fotos: [
      { archivo: 'nasa-robotics.jpg', alt: 'José Luis delante del camión del Robotics Alliance Project de la NASA', pie: 'El camión de robótica de la NASA' },
    ],
    aviso: 'Baja y sigue al robot',
  },

  {
    id: 'tecnologias',
    tipo: 'imanes',
    titulo: 'Con esto trabajo',
    color: 'azul',
    grupos: [
      { nombre: 'Programar', color: 'azul', imanes: ['Python', 'Java', 'JavaScript', 'HTML y CSS', 'PHP', 'Kotlin', 'Android', 'C'] },
      { nombre: 'Robótica', color: 'rojo', imanes: ['WPILib', 'RobotC', 'VEX', 'mBot', 'micro:bit', 'Raspberry Pi'] },
      { nombre: 'Sistemas', color: 'verde', imanes: ['Linux', 'LliureX', 'Windows', 'Redes', 'Hardware'] },
      { nombre: 'Aula digital', color: 'amarillo', imanes: ['Moodle', 'Aules', 'SCORM', 'Microsoft 365', 'IA'] },
    ],
  },

  {
    id: 'corrector',
    titulo: 'Corrector Hoja de Burbujas',
    subtitulo: 'Exámenes tipo test, corregidos con el móvil',
    color: 'rojo',
    lineas: [
      'Lee las hojas con la cámara',
      'Devuelve las notas en un Excel',
      'Hasta 80 preguntas y 4 modelos',
      'Gratis, sin registro y nada sale a internet',
    ],
    fotos: [
      {
        archivo: 'corrector-hoja.png', como: 'papel',
        alt: 'Hoja de respuestas de 80 preguntas con las primeras burbujas rellenas',
        encima: [
          { punto: [.146, .479], grosor: .0115 }, { punto: [.106, .502], grosor: .0115 },
          { punto: [.187, .525], grosor: .0115 }, { punto: [.146, .549], grosor: .0115 },
          { punto: [.227, .572], grosor: .0115 }, { punto: [.106, .595], grosor: .0115 },
          { punto: [.187, .619], grosor: .0115 }, { punto: [.106, .642], grosor: .0115 },
          { punto: [.227, .665], grosor: .0115 }, { punto: [.146, .688], grosor: .0115 },
          { texto: '9', x: .87, y: .408, tam: .13, color: 'rojo' },
        ],
      },
      { archivo: 'corrector-movil.jpg', como: 'movil', alt: 'La aplicación leyendo una hoja con la cámara: nota, 9' },
    ],
    enlaces: [
      { texto: 'Probar en el móvil', url: 'https://jlcmes.github.io/BubbleSheetGrader/' },
      { texto: 'Código', url: 'https://github.com/jlcmes/BubbleSheetGrader' },
    ],
  },

  {
    id: 'anonimizador',
    titulo: 'Anonimizador de Moodle',
    subtitulo: 'Para corregir con IA sin dar ni un nombre',
    color: 'verde',
    lineas: [
      'Quita los datos del alumnado de las entregas',
      'Después devuelve los nombres a las notas',
      'Funciona en el navegador, sin instalar nada',
      'Nada sale del ordenador del docente',
    ],
    fotos: [
      {
        archivo: 'anonimizador-antes.jpg', como: 'papel', alt: 'Entrega original con el nombre y el correo de la alumna, tachados a rotulador',
        encima: [
          { tacha: [.155, .153, .375, .153], grosor: .021 },
          { tacha: [.05, .188, .43, .188], grosor: .021 },
          { tacha: [.2, .327, .33, .327], grosor: .019 },
        ],
      },
      { archivo: 'anonimizador-despues.jpg', como: 'papel', alt: 'La misma entrega con un código en lugar del nombre, lista para la IA' },
    ],
    enlaces: [
      { texto: 'Usar en el navegador', url: 'https://jlcmes.github.io/MoodleAnonymizer/' },
      { texto: 'Código', url: 'https://github.com/jlcmes/MoodleAnonymizer' },
    ],
  },

  {
    id: 'robotica-educativa',
    titulo: 'Robótica educativa',
    subtitulo: 'Recursos para programar robots y placas en clase',
    color: 'azul',
    lineas: [
      'Editores, lecciones, tutoriales y descargas',
      'Con bloques y con Python',
      'mBot 2, micro:bit, Raspberry Pi, SAM Labs y Huskylens',
    ],
    placa: ['corazon', 'sonrisa', 'robot'],    // placa electrónica: lo que enseña su pantalla de ledes
    dibujos: ['robot', 'codigo'],              // dibujos a rotulador: archivos SVG de la carpeta dibujos/
    enlaces: [
      { texto: 'Ver la web', url: 'https://jlcmes.wordpress.com/robotica/' },
    ],
  },

  {
    id: 'team-841',
    titulo: 'Team 841, The BioMechs',
    subtitulo: 'Robótica FRC y VEX en Richmond, California. 2015 a 2022',
    color: 'rojo',
    lineas: [
      'Mentor de programación del equipo',
      'Robots de competición en Java, con WPILib',
      'RobotC en español para los robots VEX',
    ],
    fotos: [
      { archivo: 'team-841-pit.jpg', alt: 'El robot del Team 841 en el pit durante una competición', pie: 'El 841 en el pit' },
      { archivo: 'robot-vex.jpg', alt: 'Robot VEX con cuatro ruedas, brazo y pinza, junto a su mando', pie: 'Robot VEX' },
      { archivo: 'team-841-competicion.jpg', alt: 'José Luis ajustando el robot con el equipo en una competición', pie: 'Ajustes de última hora' },
    ],
    enlaces: [
      { texto: 'Team 841 en GitHub', url: 'https://github.com/Team841' },
      { texto: 'RobotC bilingüe', url: 'https://github.com/jlcmes/RobotC-VEX-Bilingual-Commands' },
    ],
  },

  {
    id: 'antes',
    tipo: 'tarjetas',
    titulo: 'De otras épocas',
    color: 'negro',
    tarjetas: [
      { titulo: 'Guía para profes visitantes en EE. UU.', fecha: '2018', dibujo: 'guia', url: 'https://www.safecreative.org/work/1808108024619-guia-no-oficial-para-profesores-visitantes-en-ee-uu-formato-pdf-' },
      { titulo: 'libGDX-Net y CARDma', fecha: '2013', cartas: ['espadas', 'copas', 'bastos', 'oros'], url: 'https://github.com/jlcmes/libGDX-Net' },
      { titulo: 'Repara tu PC, para Android', fecha: '2012', dibujo: 'reparar', url: 'https://how-to-fix-your-pc.es.aptoide.com/app' },
      { titulo: 'EyesShield, descansos para la vista', fecha: '2006', dibujo: 'ojo', url: '../eyesshield.html' },
      { titulo: 'Traducciones de programas y juegos', fecha: 'años 2000', dibujo: 'traducir', url: '../traducciones.html' },
      { titulo: 'Más cosas en mi GitHub', fecha: 'hoy', dibujo: 'codigo', url: 'https://github.com/jlcmes' },
    ],
  },

  {
    id: 'trayectoria',
    tipo: 'cronologia',
    titulo: 'Cómo he llegado aquí',
    color: 'azul',
    hitos: [
      { fecha: '2004–08', titulo: 'Primeros empleos', texto: 'Web, diseño y e-learning' },
      { fecha: '2008–12', titulo: 'Profesor de FP', texto: 'Castilla-La Mancha' },
      { fecha: '2013–14', titulo: 'Desarrollador', texto: 'Web y móvil, Albacete' },
      { fecha: '2015–22', titulo: 'Richmond High School', texto: 'Profe bilingüe en California' },
      { fecha: '2022–24', titulo: 'Profe de Informática', texto: 'Castilla-La Mancha' },
      { fecha: '2025–hoy', titulo: 'IES Severo Ochoa', texto: 'Profe de Informática, Elche' },
    ],
    enlaces: [{ texto: 'Ver el currículum', url: '../cv.html' }],
  },

  {
    id: 'estados-unidos',
    tipo: 'television',
    titulo: 'Mis años en Estados Unidos',
    color: 'azul',
    segundos: 4,                       // lo que dura cada foto
    // Son las mismas fotos del carrusel de la portada. Si pones solo el nombre, la
    // busca en fotos/. foco: el punto que no se debe cortar (0 a 1, desde arriba a la izquierda)
    fotos: [
      { archivo: '../img/carrusel/01-nasa-robotics-1600.jpg', foco: [0.3, 0.75], alt: 'José Luis delante del camión del Robotics Alliance Project de la NASA' },
      { archivo: '../img/carrusel/02-bay-area-science-festival-1600.jpg', foco: [0.4, 0.4], alt: 'José Luis con bata de laboratorio, expositor en el Bay Area Science Festival' },
      { archivo: '../img/carrusel/03-team-841-pit-1600.jpg', foco: [0.5, 0.5], alt: 'El robot del Team 841 en el pit de competición' },
      { archivo: '../img/carrusel/04-team-841-competicion-1600.jpg', foco: [0.35, 0.7], alt: 'José Luis ajustando el robot con el equipo en una competición FRC' },
    ],
  },

  {
    id: 'contacto',
    tipo: 'contacto',
    titulo: '¿Hablamos?',
    color: 'verde',
    lineas: ['Si quieres usar algo de esto en tu centro o tienes una propuesta, escríbeme.'],
    enlaces: [
      { texto: 'Correo', url: 'mailto:cebrianmarquez@gmail.com' },
      { texto: 'LinkedIn', url: 'https://www.linkedin.com/in/jlcmes/' },
      { texto: 'GitHub', url: 'https://github.com/jlcmes' },
      { texto: 'YouTube', url: 'https://www.youtube.com/@jlcmes' },
    ],
  },
];

/* Textos sueltos. El de espera («Borrando la pizarra…») está en index.html,
   porque se ve antes de que cargue nada más */
export const TEXTOS = {
  volver: 'Web normal',
  final: 'Fin de la clase',
  repetir: 'Volver al principio',
};
