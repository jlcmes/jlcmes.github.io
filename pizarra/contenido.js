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
     'contacto'      la tele del aula, que pasa fotos sola, con los enlaces en
                     rótulos de neón alrededor. Va fuera de la pizarra: solo una, y la última

   Idiomas: un texto puede ser uno solo ('Python'), y sale igual en todos, o uno por
   idioma: { es: 'Código', en: 'Code', fr: 'Code' }. Si falta alguno, sale el español.
   También sirve para listas enteras y para enlaces.

   Enlaces: los de tu propia web se escriben desde la raíz: 'eyesshield.html'

   Colores de rotulador: 'negro', 'azul', 'rojo', 'verde' (se definen en ajustes.js)

   Tarjetas: cada una lleva un 'dibujo' (SVG de dibujos/) o unas 'cartas' de la
   baraja española (SVG de cartas/), que se abren en abanico

   Fotos: van en la carpeta fotos/
     archivo   nombre del archivo
     alt       descripción para lectores de pantalla
     como      'foto' (con borde blanco e imán), 'papel' (hoja con celo)
               o 'movil' (dentro de un teléfono). Si no lo pones, es 'foto'
     pie       texto a mano en el borde de la foto (opcional)
     texto     descripción que se escribe debajo de la foto (opcional). Si alguna la lleva,
               las fotos ocupan toda la parada, sin líneas ni enlaces aparte
     url       adónde lleva la foto al pulsarla (opcional). '#breakabot' empieza el juego de la pizarra
     encima    lo que se escribe sobre la foto (opcional). Las posiciones van de
               0 a 1, desde la esquina superior izquierda:
                 { texto: '9', x: .9, y: .4, tam: .08, color: 'rojo' }
                 { tacha: [x1, y1, x2, y2], grosor: .02 }
                 { punto: [x, y], grosor: .01 }
   ========================================================================== */

export const PARADAS = [
  {
    id: 'hola',
    titulo: 'José Luis Cebrián Márquez',
    color: 'verde',
    lineas: {
      es: ['Profesor de Informática en la GVA (Elche, España)', 'Profesor bilingüe en Estados Unidos (California)', 'Desarrollador multiplataforma'],
      en: ['Computer Science teacher at GVA (Elche, Spain)', 'Bilingual teacher in the United States (California)', 'Cross-platform developer'],
      fr: ["Professeur d'informatique à la GVA (Elche, Espagne)", 'Professeur bilingue aux États-Unis (Californie)', 'Développeur multiplateforme'],
    },
    fotos: [
      { archivo: 'nasa-robotics.webp', alt: { es: 'José Luis delante del camión del Robotics Alliance Project de la NASA', en: "José Luis in front of NASA's Robotics Alliance Project truck", fr: 'José Luis devant le camion du Robotics Alliance Project de la NASA' } },
    ],
    aviso: { es: 'Baja y sigue al robot', en: 'Scroll and follow the robot', fr: 'Descendez et suivez le robot' },
  },

  {
    id: 'tecnologias',
    tipo: 'imanes',
    titulo: { es: 'Tecnologías', en: 'Technologies', fr: 'Technologies' },
    color: 'azul',
    grupos: [
      { nombre: { es: 'Programar', en: 'Programming', fr: 'Programmation' }, color: 'azul', imanes: ['Python', 'Java', 'JavaScript', { es: 'HTML y CSS', en: 'HTML & CSS', fr: 'HTML et CSS' }, 'PHP', 'Kotlin', 'Android', 'C'] },
      { nombre: { es: 'Robótica', en: 'Robotics', fr: 'Robotique' }, color: 'rojo', imanes: ['WPILib', 'RobotC', 'VEX', 'mBot', 'micro:bit', 'Raspberry Pi'] },
      { nombre: { es: 'Sistemas', en: 'Systems', fr: 'Systèmes' }, color: 'verde', imanes: ['Linux', 'LliureX', 'Windows', { es: 'Redes', en: 'Networking', fr: 'Réseaux' }, { es: 'Hardware', en: 'Hardware', fr: 'Matériel' }] },
      { nombre: { es: 'Aula digital', en: 'Digital classroom', fr: 'Classe numérique' }, color: 'amarillo', imanes: ['Moodle', 'SCORM', 'Microsoft 365', { es: 'IA', en: 'AI', fr: 'IA' }] },
    ],
  },

  {
    id: 'corrector',
    titulo: { es: 'Corrector Hoja de Burbujas', en: 'Bubble Sheet Grader', fr: 'Correcteur de feuilles QCM' },
    subtitulo: { es: 'Exámenes tipo test, corregidos con el móvil', en: 'Multiple-choice tests, graded with your phone', fr: 'Des QCM corrigés avec le téléphone' },
    color: 'rojo',
    lineas: {
      es: ['Lee las hojas con la cámara', 'Devuelve las notas en un Excel', 'Hasta 80 preguntas y 4 modelos', 'Gratis, sin registro y nada sale a internet'],
      en: ['Reads the sheets with the camera', 'Exports the grades to Excel', 'Up to 80 questions and 4 versions', 'Free, no sign-up, nothing leaves the phone'],
      fr: ['Lit les feuilles avec la caméra', 'Exporte les notes vers Excel', "Jusqu'à 80 questions et 4 versions", 'Gratuit, sans inscription ni envoi sur internet'],
    },
    fotos: [
      {
        archivo: 'corrector-hoja.png', como: 'papel',
        alt: { es: 'Hoja de respuestas de 80 preguntas con las primeras burbujas rellenas', en: '80-question answer sheet with the first bubbles filled in', fr: 'Feuille de réponses de 80 questions, premières bulles remplies' },
        encima: [
          { punto: [.146, .479], grosor: .0115 }, { punto: [.106, .502], grosor: .0115 },
          { punto: [.187, .525], grosor: .0115 }, { punto: [.146, .549], grosor: .0115 },
          { punto: [.227, .572], grosor: .0115 }, { punto: [.106, .595], grosor: .0115 },
          { punto: [.187, .619], grosor: .0115 }, { punto: [.106, .642], grosor: .0115 },
          { punto: [.227, .665], grosor: .0115 }, { punto: [.146, .688], grosor: .0115 },
          { texto: '9', x: .82, y: .408, tam: .13, color: 'rojo' },
        ],
      },
      { archivo: 'corrector-movil.webp', como: 'movil', alt: { es: 'La aplicación leyendo una hoja con la cámara: nota, 9', en: 'The app reading a sheet with the camera: grade, 9', fr: "L'application lisant une feuille avec la caméra : note, 9" } },
    ],
    enlaces: [
      { texto: { es: 'Probar en el móvil', en: 'Try it on your phone', fr: 'Essayer sur mobile' }, url: 'https://jlcmes.github.io/BubbleSheetGrader/' },
      { texto: { es: 'Código', en: 'Code', fr: 'Code' }, url: 'https://github.com/jlcmes/BubbleSheetGrader' },
    ],
  },

  {
    id: 'anonimizador',
    titulo: { es: 'Anonimizador de Moodle', en: 'Moodle Anonymizer', fr: 'Anonymiseur pour Moodle' },
    subtitulo: { es: 'Para corregir con IA sin dar ni un nombre', en: 'Grade with AI without sharing a single name', fr: "Corriger avec l'IA sans donner un seul nom" },
    color: 'verde',
    lineas: {
      es: ['Quita los datos del alumnado de las entregas', 'Después devuelve los nombres a las notas', 'Funciona en el navegador, sin instalar nada', 'Nada sale del ordenador del docente'],
      en: ['Removes student data from submissions', 'Then puts the names back on the grades', 'Runs in the browser, nothing to install', "Nothing leaves the teacher's computer"],
      fr: ['Retire les données des élèves des devoirs', 'Puis remet les noms sur les notes', 'Fonctionne dans le navigateur, sans installation', "Rien ne quitte l'ordinateur de l'enseignant"],
    },
    fotos: [
      {
        archivo: 'anonimizador-antes.webp', como: 'papel', alt: { es: 'Entrega original con el nombre y el correo de la alumna, tachados a rotulador', en: "Original submission with the student's name and email crossed out in marker", fr: "Devoir original, nom et e-mail de l'élève barrés au feutre" },
        encima: [
          { tacha: [.155, .153, .375, .153], grosor: .021 },
          { tacha: [.05, .188, .43, .188], grosor: .021 },
          { tacha: [.2, .327, .33, .327], grosor: .019 },
        ],
      },
      { archivo: 'anonimizador-despues.webp', como: 'papel', alt: { es: 'La misma entrega con un código en lugar del nombre, lista para la IA', en: 'The same submission with a code instead of the name, ready for the AI', fr: "Le même devoir avec un code à la place du nom, prêt pour l'IA" } },
    ],
    enlaces: [
      { texto: { es: 'Usar en el navegador', en: 'Use it in your browser', fr: 'Utiliser dans le navigateur' }, url: 'https://jlcmes.github.io/MoodleAnonymizer/' },
      { texto: { es: 'Código', en: 'Code', fr: 'Code' }, url: 'https://github.com/jlcmes/MoodleAnonymizer' },
    ],
  },

  {
    id: 'juegos',
    titulo: { es: 'Juegos', en: 'Games', fr: 'Jeux' },
    subtitulo: { es: 'Toca una captura para jugar, gratis y sin registro', en: 'Tap a screenshot to play, free and with no sign-up', fr: 'Touchez une image pour jouer, gratuit et sans inscription' },
    color: 'azul',
    fotos: [
      { archivo: 'matchabot-carrera.webp', pie: 'MatchABot', texto: { es: 'Robots que se programan con bloques y compiten en línea', en: 'Code robots with blocks and compete online', fr: 'Des robots à programmer en blocs, en ligne' }, url: { es: 'matchabot/?lang=es', en: 'matchabot/?lang=en', fr: 'matchabot/?lang=fr' }, alt: { es: 'MatchABot: carrera de robots por un circuito con un puente apoyado en lápices', en: 'MatchABot: robots racing on a track with a bridge held up by pencils', fr: 'MatchABot : course de robots sur un circuit avec un pont posé sur des crayons' } },
      { archivo: 'pintame.webp', pie: 'Píntame', texto: { es: 'Dibujos para colorear, para los más pequeños', en: 'A colouring book for little ones', fr: 'Des coloriages pour les tout-petits' }, url: 'https://jlcmes.github.io/pintame/', alt: { es: 'Píntame: un unicornio a medio colorear, con las herramientas y los colores a los lados', en: 'Píntame: a unicorn being coloured in, with the tools and colours at the sides', fr: 'Píntame : une licorne en cours de coloriage, avec les outils et les couleurs sur les côtés' } },
      { archivo: 'garra.webp', pie: 'La garra', texto: { es: 'Una máquina de gancho en 3D con 49 regalos', en: 'A 3D claw machine with 49 prizes', fr: 'Une machine à pince en 3D, avec 49 cadeaux' }, url: 'https://jlcmes.github.io/juego-garra/', alt: { es: 'La garra de los regalos: el gancho sobre un montón de peluches y bolas con premios', en: 'La garra de los regalos: the claw above a pile of soft toys and prize balls', fr: 'La garra de los regalos : la pince au-dessus des peluches et des boules à cadeaux' } },
      { archivo: 'breakabot.webp', pie: 'BreakABot', texto: { es: 'El robot de esta pizarra contra los demás', en: 'The robot on this board against the rest', fr: 'Le robot de ce tableau contre les autres' }, url: '#breakabot', alt: { es: 'BreakABot: el robot 841 rodeado de otros robots en la pizarra', en: 'BreakABot: robot 841 surrounded by other robots on the whiteboard', fr: "BreakABot : le robot 841 entouré d'autres robots sur le tableau" } },
    ],
  },

  {
    id: 'robotica-educativa',
    titulo: { es: 'Robótica educativa', en: 'Educational robotics', fr: 'Robotique éducative' },
    subtitulo: { es: 'Recursos para programar robots y placas en clase', en: 'Resources to program robots and boards in class', fr: 'Ressources pour programmer robots et cartes en classe' },
    color: 'azul',
    lineas: {
      es: ['Editores, lecciones, tutoriales y descargas', 'Con bloques y con Python', 'mBot 2, micro:bit, Raspberry Pi, SAM Labs y Huskylens'],
      en: ['Editors, lessons, tutorials and downloads', 'With blocks and with Python', 'mBot 2, micro:bit, Raspberry Pi, SAM Labs and Huskylens'],
      fr: ['Éditeurs, leçons, tutoriels et téléchargements', 'En blocs et en Python', 'mBot 2, micro:bit, Raspberry Pi, SAM Labs et Huskylens'],
    },
    placa: ['corazon', 'sonrisa', 'robot'],    // placa electrónica: lo que enseña su pantalla de ledes
    dibujos: ['robot', 'codigo'],              // dibujos a rotulador: archivos SVG de la carpeta dibujos/
    enlaces: [
      { texto: { es: 'Ver la web', en: 'Visit the site (Spanish)', fr: 'Voir le site (espagnol)' }, url: 'https://jlcmes.wordpress.com/robotica/' },
    ],
  },

  {
    id: 'team-841',
    titulo: 'Team 841, The BioMechs',
    subtitulo: { es: 'Robótica FRC y VEX en Richmond, California. 2015 a 2022', en: 'FRC and VEX robotics in Richmond, California. 2015 to 2022', fr: 'Robotique FRC et VEX à Richmond, Californie. 2015 à 2022' },
    color: 'rojo',
    lineas: {
      es: ['Mentor de programación del equipo', 'Robots de competición en Java, con WPILib', 'RobotC en español para los robots VEX'],
      en: ['Programming mentor for the team', 'Competition robots in Java, with WPILib', 'RobotC in Spanish for VEX robots'],
      fr: ["Mentor en programmation de l'équipe", 'Robots de compétition en Java, avec WPILib', 'RobotC en espagnol pour les robots VEX'],
    },
    fotos: [
      { archivo: 'team-841-pit.webp', alt: { es: 'El robot del Team 841 en el pit durante una competición', en: 'The Team 841 robot in the pit at a competition', fr: 'Le robot de la Team 841 au stand pendant une compétition' } },
      { archivo: 'robot-vex.webp', alt: { es: 'Robot VEX con cuatro ruedas, brazo y pinza, junto a su mando', en: 'VEX robot with four wheels, arm and claw, next to its controller', fr: 'Robot VEX à quatre roues, bras et pince, à côté de sa manette' } },
      { archivo: 'team-841-competicion.webp', alt: { es: 'José Luis ajustando el robot con el equipo en una competición', en: 'José Luis tuning the robot with the team at a competition', fr: "José Luis réglant le robot avec l'équipe en compétition" } },
    ],
    enlaces: [
      { texto: { es: 'Team 841 en GitHub', en: 'Team 841 on GitHub', fr: 'Team 841 sur GitHub' }, url: 'https://github.com/Team841' },
      { texto: { es: 'RobotC bilingüe', en: 'Bilingual RobotC', fr: 'RobotC bilingue' }, url: 'https://github.com/jlcmes/RobotC-VEX-Bilingual-Commands' },
    ],
  },

  {
    id: 'antes',
    tipo: 'tarjetas',
    titulo: { es: 'De otras épocas', en: 'Back in the day', fr: "D'une autre époque" },
    color: 'negro',
    tarjetas: [
      { titulo: { es: 'Guía para profes visitantes en EE. UU.', en: 'Guide for visiting teachers in the US', fr: 'Guide pour les professeurs invités aux États-Unis' }, fecha: '2018', dibujo: 'guia', url: 'https://www.safecreative.org/work/1808108024619-guia-no-oficial-para-profesores-visitantes-en-ee-uu-formato-pdf-' },
      { titulo: { es: 'libGDX-Net y CARDma', en: 'libGDX-Net and CARDma', fr: 'libGDX-Net et CARDma' }, fecha: '2013', cartas: ['espadas', 'copas', 'bastos', 'oros'], url: 'https://github.com/jlcmes/libGDX-Net' },
      { titulo: { es: 'Repara tu PC, para Android', en: 'How to fix your PC, for Android', fr: 'Réparer son PC, pour Android' }, fecha: '2012', dibujo: 'reparar', url: 'https://how-to-fix-your-pc.es.aptoide.com/app' },
      { titulo: { es: 'EyesShield, descansos para la vista', en: 'EyesShield, breaks for your eyes', fr: 'EyesShield, des pauses pour les yeux' }, fecha: '2006', dibujo: 'ojo', url: 'eyesshield.html' },
      { titulo: { es: 'Traducciones de programas y juegos', en: 'Software and game translations', fr: 'Traductions de logiciels et de jeux' }, fecha: { es: 'años 2000', en: '2000s', fr: 'années 2000' }, dibujo: 'traducir', url: 'traducciones.html' },
      { titulo: { es: 'Mis juegos en Turbo Pascal', en: 'My Turbo Pascal games', fr: 'Mes jeux en Turbo Pascal' }, fecha: '1998–2000', dibujo: 'juego', url: 'https://jlcmes.github.io/JuegosEnPascal/' },
      { titulo: { es: 'Más cosas en mi GitHub', en: 'More on my GitHub', fr: 'Plus sur mon GitHub' }, fecha: { es: 'hoy', en: 'today', fr: "aujourd'hui" }, dibujo: 'codigo', url: 'https://github.com/jlcmes' },
    ],
  },

  {
    id: 'trayectoria',
    tipo: 'cronologia',
    titulo: { es: 'Experiencia profesional', en: 'Work experience', fr: 'Expérience professionnelle' },
    color: 'azul',
    hitos: [
      { fecha: '2004–08', titulo: { es: 'Primeros empleos', en: 'Early career', fr: 'Premiers emplois' }, texto: { es: 'Web, diseño y e-learning', en: 'Web, design and e-learning', fr: 'Web, graphisme et e-learning' } },
      { fecha: '2008–12', titulo: { es: 'Profesor de FP', en: 'Vocational IT teacher', fr: 'Professeur technique' }, texto: { es: 'Castilla-La Mancha', en: 'Castilla-La Mancha', fr: 'Castille-La Manche' } },
      { fecha: '2013–14', titulo: { es: 'Desarrollador', en: 'Developer', fr: 'Développeur' }, texto: { es: 'Web y móvil, Albacete', en: 'Web and mobile, Albacete', fr: 'Web et mobile, Albacete' } },
      { fecha: '2015–22', titulo: 'Richmond High School', texto: { es: 'Profe bilingüe en California', en: 'Bilingual teacher in California', fr: 'Professeur bilingue en Californie' } },
      { fecha: '2022–24', titulo: { es: 'Profe de Informática', en: 'Computer Science teacher', fr: "Professeur d'informatique" }, texto: { es: 'Castilla-La Mancha', en: 'Castilla-La Mancha', fr: 'Castille-La Manche' } },
      { fecha: { es: '2025–hoy', en: '2025–now', fr: 'Depuis 2025' }, titulo: 'IES Severo Ochoa', texto: { es: 'Profe de Informática, Elche', en: 'Computer Science teacher, Elche', fr: "Professeur d'informatique, Elche" } },
    ],
    enlaces: [{ texto: { es: 'Ver el currículum', en: 'View résumé', fr: 'Voir le CV' }, url: { es: 'cv.html', en: 'en/cv.html', fr: 'fr/cv.html' } }],
  },

  {
    id: 'contacto',
    tipo: 'contacto',
    titulo: { es: '¿Hablamos?', en: "Let's talk", fr: 'On en parle ?' },
    color: 'verde',
    enlaces: [                         // rótulos de neón. icono: SVG de la carpeta iconos/; neon: su color
      { texto: { es: 'Correo', en: 'Email', fr: 'E-mail' }, icono: 'correo', neon: '#ffc23d', url: 'mailto:cebrianmarquez@gmail.com' },
      { texto: 'LinkedIn', icono: 'linkedin', neon: '#3fa9ff', url: 'https://www.linkedin.com/in/jlcmes/' },
      { texto: 'GitHub', icono: 'github', neon: '#c58bff', url: 'https://github.com/jlcmes' },
      { texto: 'YouTube', icono: 'youtube', neon: '#ff4a55', url: 'https://www.youtube.com/@jlcmes' },
    ],
    // Lo que pasa por la tele: las mismas fotos del carrusel de la portada. Si pones solo el
    // nombre, la busca en fotos/. foco: el punto que no se debe cortar (0 a 1, desde arriba a la izquierda)
    segundos: 4,                       // lo que dura cada foto
    fotos: [
      { archivo: '../img/carrusel/01-nasa-robotics-1600.jpg', foco: [0.3, 0.75], alt: { es: 'José Luis delante del camión del Robotics Alliance Project de la NASA', en: "José Luis in front of NASA's Robotics Alliance Project truck", fr: 'José Luis devant le camion du Robotics Alliance Project de la NASA' } },
      { archivo: '../img/carrusel/02-bay-area-science-festival-1600.jpg', foco: [0.4, 0.4], alt: { es: 'José Luis con bata de laboratorio, expositor en el Bay Area Science Festival', en: 'José Luis in a lab coat, exhibiting at the Bay Area Science Festival', fr: 'José Luis en blouse blanche, exposant au Bay Area Science Festival' } },
      { archivo: '../img/carrusel/03-team-841-pit-1600.jpg', foco: [0.5, 0.5], alt: { es: 'El robot del Team 841 en el pit de competición', en: 'The Team 841 robot in the competition pit', fr: 'Le robot de la Team 841 dans le stand de compétition' } },
      { archivo: '../img/carrusel/04-team-841-competicion-1600.jpg', foco: [0.35, 0.7], alt: { es: 'José Luis ajustando el robot con el equipo en una competición FRC', en: 'José Luis tuning the robot with the team at an FRC event', fr: "José Luis réglant le robot avec l'équipe lors d'une compétition FRC" } },
    ],
  },
];

/* Botones de la última parada. El de espera («Borrando la pizarra…») y los de la barra de
   arriba están en _build/contenido.py, junto a los de la web clásica */
export const TEXTOS = {
  repetir: { es: 'Repetir clase 3D', en: 'Replay 3D class', fr: 'Revoir la classe 3D' },
  clasica: { es: 'Versión 2D', en: '2D version', fr: 'Version 2D' },
  /* cambia la luz del aula; si no se toca, es la de la hora del reloj */
  deNoche: { es: 'Ver de noche', en: 'See it at night', fr: 'Voir de nuit' },
  deDia: { es: 'Ver de día', en: 'See it by day', fr: 'Voir de jour' },
  /* si BreakABot no arranca al tocar el robot */
  sinJuego: { es: 'El juego no ha podido arrancar', en: 'The game couldn’t start', fr: 'Le jeu n’a pas pu démarrer' },
  cerrar: { es: 'Cerrar', en: 'Close', fr: 'Fermer' },
};

/* Enlaces antiguos a trozos de la web que ahora están en otra parada */
export const ANTES = { proyectos: 'corrector', matchabot: 'juegos', anteriores: 'antes' };
