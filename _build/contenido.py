# -*- coding: utf-8 -*-
"""Contenido de la web y del CV en los tres idiomas.

Edita este archivo y ejecuta `python3 _build/build.py` para regenerar
index.html, clasica.html, en/, fr/, cv.html y los PDF del CV.
"""

NOMBRE = "José Luis Cebrián Márquez"
EMAIL = "cebrianmarquez@gmail.com"
WEB = "https://jlcmes.github.io"
LINKEDIN = "https://www.linkedin.com/in/jlcmes/"
GITHUB = "https://github.com/jlcmes"
YOUTUBE = "https://www.youtube.com/@jlcmes"

IDIOMAS = ["es", "en", "fr"]
NOMBRE_IDIOMA = {"es": "Español", "en": "English", "fr": "Français"}

# ---------------------------------------------------------------- textos fijos
T = {
    "titulo_web": {
        "es": "José Luis Cebrián Márquez · Profesor de Informática",
        "en": "José Luis Cebrián Márquez · Computer Science Teacher",
        "fr": "José Luis Cebrián Márquez · Professeur d'informatique",
    },
    "descripcion": {
        "es": "Profesor de Informática en el IES Severo Ochoa (Elche) e ingeniero informático. Herramientas libres para el profesorado, robótica educativa y docencia bilingüe.",
        "en": "Computer Science teacher at IES Severo Ochoa (Elche, Spain) and software engineer. Free tools for teachers, educational robotics and bilingual teaching.",
        "fr": "Professeur d'informatique à l'IES Severo Ochoa (Elche, Espagne) et ingénieur informaticien. Outils libres pour les enseignants, robotique éducative et enseignement bilingue.",
    },
    "rol": {
        "es": "Profesor de Informática · Ingeniero informático",
        "en": "Computer Science Teacher · Software Engineer",
        "fr": "Professeur d'informatique · Ingénieur informaticien",
    },
    "hero": {
        "es": "Enseño Informática en el IES Severo Ochoa de Elche. Antes, siete años como profesor bilingüe de Matemáticas, Ingeniería y Computación en California, y antes de eso, desarrollador web y móvil. Hoy creo herramientas libres para que el profesorado trabaje menos y mejor.",
        "en": "I teach Computer Science at IES Severo Ochoa in Elche, Spain. Before that I spent seven years as a bilingual Math, Engineering and Computer Science teacher in California, and before that I was a web and mobile developer. Today I build free tools that help teachers save time.",
        "fr": "J'enseigne l'informatique à l'IES Severo Ochoa d'Elche, en Espagne. Auparavant, j'ai été pendant sept ans professeur bilingue de mathématiques, d'ingénierie et d'informatique en Californie, et avant cela développeur web et mobile. Aujourd'hui, je crée des outils libres pour faire gagner du temps aux enseignants.",
    },
    "nav_proyectos": {"es": "Proyectos", "en": "Projects", "fr": "Projets"},
    "nav_trayectoria": {"es": "Trayectoria", "en": "Experience", "fr": "Parcours"},
    "nav_cv": {"es": "CV", "en": "CV", "fr": "CV"},
    "nav_contacto": {"es": "Contacto", "en": "Contact", "fr": "Contact"},
    # Botón de la web clásica que lleva a la clase en 3D
    "btn_pizarra": {"es": "Visita mi clase 3D", "en": "Visit my 3D classroom", "fr": "Visitez ma classe en 3D"},
    "btn_pizarra_que": {"es": "Mis proyectos en una pizarra", "en": "My projects on a whiteboard", "fr": "Mes projets sur un tableau blanc"},
    # Portada en 3D: lo que no está en pizarra/contenido.js
    "btn_clasica": {"es": "Versión 2D", "en": "2D version", "fr": "Version 2D"},
    "espera_3d": {"es": "Borrando la pizarra…", "en": "Wiping the board…", "fr": "On efface le tableau…"},
    "btn_cv": {"es": "Ver currículum", "en": "View résumé", "fr": "Voir le CV"},
    "btn_pdf": {"es": "Descargar PDF", "en": "Download PDF", "fr": "Télécharger le PDF"},
    "btn_imprimir": {"es": "Imprimir", "en": "Print", "fr": "Imprimer"},
    "btn_volver": {"es": "Volver a la web", "en": "Back to website", "fr": "Retour au site"},
    "h_destacados": {"es": "Proyectos actuales", "en": "Current projects", "fr": "Projets en cours"},
    "sub_destacados": {
        "es": "Herramientas libres y recursos pensados para el aula. El código de las herramientas está en GitHub.",
        "en": "Free tools and resources designed for the classroom. The tools' code is on GitHub.",
        "fr": "Outils libres et ressources pensés pour la classe. Le code des outils est sur GitHub.",
    },
    "h_juegos": {"es": "Juegos", "en": "Games", "fr": "Jeux"},
    "sub_juegos": {
        "es": "Gratis, sin registro y en el navegador, también en el móvil.",
        "en": "Free, no sign-up, in your browser, on phones too.",
        "fr": "Gratuits, sans inscription, dans le navigateur, sur téléphone aussi.",
    },
    "h_trayectoria": {"es": "Trayectoria", "en": "Experience", "fr": "Parcours"},
    "h_anteriores": {"es": "Proyectos anteriores", "en": "Legacy projects", "fr": "Projets antérieurs"},
    "sub_anteriores": {
        "es": "De mis años de estudiante, de desarrollador y de profesor en Estados Unidos.",
        "en": "From my years as a student, as a developer and as a teacher in the United States.",
        "fr": "De mes années d'études, de développeur et de professeur aux États-Unis.",
    },
    "h_contacto": {"es": "Contacto", "en": "Contact", "fr": "Contact"},
    "contacto_txt": {
        "es": "¿Quieres usar alguna de estas herramientas en tu centro o tienes una propuesta? Escríbeme.",
        "en": "Want to use one of these tools at your school, or have a proposal? Get in touch.",
        "fr": "Vous souhaitez utiliser l'un de ces outils dans votre établissement ou vous avez une proposition ? Écrivez-moi.",
    },
    "ver_codigo": {"es": "Código", "en": "Code", "fr": "Code"},
    "pie": {
        "es": "Web estática alojada en GitHub Pages. Sin cookies ni seguimiento.",
        "en": "Static site hosted on GitHub Pages. No cookies, no tracking.",
        "fr": "Site statique hébergé sur GitHub Pages. Sans cookies ni pistage.",
    },
    "aviso_legal": {"es": "Aviso legal", "en": "Legal notice (Spanish)", "fr": "Mentions légales (espagnol)"},
    # CV
    "cv_titulo": {"es": "Currículum", "en": "Résumé", "fr": "Curriculum vitae"},
    "cv_perfil": {"es": "Perfil", "en": "Profile", "fr": "Profil"},
    "cv_experiencia": {"es": "Experiencia profesional", "en": "Work experience", "fr": "Expérience professionnelle"},
    "cv_formacion": {"es": "Formación", "en": "Education", "fr": "Formation"},
    "cv_proyectos": {"es": "Proyectos", "en": "Projects", "fr": "Projets"},
    "cv_competencias": {"es": "Competencias técnicas", "en": "Technical skills", "fr": "Compétences techniques"},
    "cv_idiomas": {"es": "Idiomas", "en": "Languages", "fr": "Langues"},
    "cv_actualizado": {"es": "Actualizado en diciembre de 2026", "en": "Updated December 2026", "fr": "Mis à jour en décembre 2026"},
    "ubicacion": {"es": "Elche (Alicante), España", "en": "Elche (Alicante), Spain", "fr": "Elche (Alicante), Espagne"},
}

# ---------------------------------------------------------------- perfil CV
PERFIL = {
    "es": "Profesor de Informática e ingeniero informático. Más de quince años de docencia en Formación Profesional, ESO y enseñanza bilingüe en Estados Unidos, donde además fui mentor de programación de un equipo de robótica FIRST (FRC). Experiencia previa como desarrollador web y móvil. Desarrollo herramientas de software libre para el profesorado.",
    "en": "Computer Science teacher and software engineer. Over fifteen years of teaching in vocational training, secondary education and bilingual programs in the United States, where I also mentored the programming team of a FIRST Robotics Competition (FRC) team. Previous experience as a web and mobile developer. I build free and open-source tools for teachers.",
    "fr": "Professeur d'informatique et ingénieur informaticien. Plus de quinze ans d'enseignement en formation professionnelle, au secondaire et dans des programmes bilingues aux États-Unis, où j'ai également encadré l'équipe de programmation d'une équipe de robotique FIRST (FRC). Expérience antérieure de développeur web et mobile. Je développe des outils libres pour les enseignants.",
}

# ---------------------------------------------------------------- experiencia
# fechas, puesto, entidad, lugar, puntos
EXPERIENCIA = [
    {
        "icono": "birrete",
        "fechas": {"es": "2025 – actualidad", "en": "2025 – present", "fr": "2025 – aujourd'hui"},
        "puesto": {"es": "Profesor de Informática", "en": "Computer Science Teacher", "fr": "Professeur d'informatique"},
        "entidad": {"es": "IES Severo Ochoa · Generalitat Valenciana", "en": "IES Severo Ochoa · Valencian Regional Government", "fr": "IES Severo Ochoa · Generalitat valencienne"},
        "lugar": {"es": "Elche", "en": "Elche, Spain", "fr": "Elche, Espagne"},
        "puntos": {
            "es": [
                "Docencia en ciclos formativos de Informática y en ESO.",
                "Desarrollo de herramientas libres para el profesorado: corrección de exámenes tipo test con el móvil y anonimización de entregas para corregir con IA.",
            ],
            "en": [
                "Teaching in vocational IT programs and secondary education.",
                "Building free tools for teachers: grading multiple-choice exams with a phone and anonymizing submissions for AI-assisted grading.",
            ],
            "fr": [
                "Enseignement en formation professionnelle informatique et au secondaire.",
                "Développement d'outils libres pour les enseignants : correction de QCM avec le téléphone et anonymisation des devoirs pour une correction assistée par IA.",
            ],
        },
    },

    {
        "icono": "pizarra",
        "fechas": {"es": "2022 – 2024", "en": "2022 – 2024", "fr": "2022 – 2024"},
        "puesto": {"es": "Profesor de Informática", "en": "Computer Science Teacher", "fr": "Professeur d'informatique"},
        "entidad": {"es": "Junta de Comunidades de Castilla-La Mancha", "en": "Castilla-La Mancha Regional Government", "fr": "Gouvernement de Castille-La Manche"},
        "lugar": {"es": "Castilla-La Mancha", "en": "Spain", "fr": "Espagne"},
        "puntos": {
            "es": ["Docencia en ciclos formativos de la familia de Informática."],
            "en": ["Teaching in vocational IT programs."],
            "fr": ["Enseignement en formation professionnelle informatique."],
        },
    },
    {
        "icono": "globo",
        "fechas": {"es": "2015 – 2022", "en": "2015 – 2022", "fr": "2015 – 2022"},
        "puesto": {
            "es": "Profesor visitante bilingüe de Matemáticas, Ingeniería y Computación",
            "en": "Bilingual Visiting Teacher of Math, Engineering and Computer Science",
            "fr": "Professeur invité bilingue de mathématiques, d'ingénierie et d'informatique",
        },
        "entidad": {"es": "Richmond High School · WCCUSD", "en": "Richmond High School · WCCUSD", "fr": "Richmond High School · WCCUSD"},
        "lugar": {"es": "Richmond, California (EE. UU.)", "en": "Richmond, California, USA", "fr": "Richmond, Californie (États-Unis)"},
        "puntos": {
            "es": [
                "Docencia en inglés y en español, con materiales, actividades y videotutoriales propios para alumnado que aprende inglés (ESL).",
                "Mentor de programación del equipo de robótica FRC Team 841: desarrollo del software de los robots en Java (WPILib) y acompañamiento del equipo en las competiciones.",
                "Autor de una guía no oficial para profesores visitantes españoles en EE. UU. (2018).",
            ],
            "en": [
                "Taught in English and Spanish, creating my own materials, activities and video tutorials for English learners (ESL).",
                "Programming mentor for FRC Team 841: robot software in Java (WPILib) and support for the team at competitions.",
                "Author of an unofficial guide for Spanish visiting teachers in the US (2018).",
            ],
            "fr": [
                "Enseignement en anglais et en espagnol, avec des supports, des activités et des tutoriels vidéo conçus pour les élèves allophones (ESL).",
                "Mentor en programmation de l'équipe de robotique FRC Team 841 : logiciel des robots en Java (WPILib) et accompagnement de l'équipe en compétition.",
                "Auteur d'un guide non officiel pour les professeurs espagnols invités aux États-Unis (2018).",
            ],
        },
    },
    {
        "icono": "codigo",
        "fechas": {"es": "2013 – 2014", "en": "2013 – 2014", "fr": "2013 – 2014"},
        "puesto": {"es": "Analista y desarrollador web y móvil", "en": "Web and Mobile Developer and Analyst", "fr": "Analyste et développeur web et mobile"},
        "entidad": {"es": "2bi Smart I.T. (Logic Computers S.L.)", "en": "2bi Smart I.T. (Logic Computers S.L.)", "fr": "2bi Smart I.T. (Logic Computers S.L.)"},
        "lugar": {"es": "Albacete", "en": "Albacete, Spain", "fr": "Albacete, Espagne"},
        "puntos": {
            "es": [
                "Análisis y desarrollo de proyectos europeos de I+D+i, aplicaciones web (PHP, HTML5) y móviles (Android, iOS).",
                "Cuaderno de campo digital para agricultores, integrado con la base de datos de fitosanitarios del Ministerio de Agricultura.",
                "Formador en cursos de SEPECAM y la Fundación Tripartita.",
            ],
            "en": [
                "Analysis and development of European R&D projects, web (PHP, HTML5) and mobile (Android, iOS) applications.",
                "Digital field notebook for farmers, integrated with the Spanish Ministry of Agriculture's plant-protection database.",
                "Trainer for public employment training courses.",
            ],
            "fr": [
                "Analyse et développement de projets européens de R&D, d'applications web (PHP, HTML5) et mobiles (Android, iOS).",
                "Carnet de champ numérique pour les agriculteurs, relié à la base de données phytosanitaire du ministère espagnol de l'Agriculture.",
                "Formateur pour des cours de formation professionnelle continue.",
            ],
        },
    },
    {
        "icono": "red",
        "fechas": {"es": "2008 – 2012", "en": "2008 – 2012", "fr": "2008 – 2012"},
        "puesto": {"es": "Profesor Técnico de Formación Profesional (Informática)", "en": "Vocational IT Teacher", "fr": "Professeur technique de formation professionnelle (informatique)"},
        "entidad": {"es": "Junta de Comunidades de Castilla-La Mancha", "en": "Castilla-La Mancha Regional Government", "fr": "Gouvernement de Castille-La Manche"},
        "lugar": {"es": "Castilla-La Mancha", "en": "Spain", "fr": "Espagne"},
        "puntos": {
            "es": ["Ciclos de grado medio y superior. Coordinación de prácticas en empresa, administración de los medios informáticos y formación TIC del profesorado."],
            "en": ["Intermediate and advanced vocational programs. Internship coordinator, school IT administrator and ICT trainer for teachers."],
            "fr": ["Cycles de niveau intermédiaire et supérieur. Coordination des stages en entreprise, administration du parc informatique et formation TIC des enseignants."],
        },
    },
    {
        "icono": "diseno",
        "fechas": {"es": "2004 – 2008", "en": "2004 – 2008", "fr": "2004 – 2008"},
        "puesto": {"es": "Primeros empleos", "en": "Early career", "fr": "Premiers emplois"},
        "entidad": {"es": "UNIMEDIA (Grupo LoUISE, UCLM), Génesis XXI, ISIT Technologies, BBVA", "en": "UNIMEDIA (LoUISE group, UCLM), Génesis XXI, ISIT Technologies, BBVA", "fr": "UNIMEDIA (groupe LoUISE, UCLM), Génesis XXI, ISIT Technologies, BBVA"},
        "lugar": {"es": "Albacete", "en": "Albacete, Spain", "fr": "Albacete, Espagne"},
        "puntos": {
            "es": ["Programación web, diseño gráfico y Flash; creación de cursos e-learning de informática."],
            "en": ["Web programming, graphic design and Flash; e-learning IT course creation."],
            "fr": ["Programmation web, graphisme et Flash ; création de cours d'informatique en e-learning."],
        },
    },
]

# ---------------------------------------------------------------- formación
FORMACION = [
    {
        "fechas": "2013",
        "titulo": {"es": "Grado en Ingeniería Informática", "en": "B.Sc. in Computer Engineering", "fr": "Licence (Grado) en ingénierie informatique"},
        "centro": {"es": "Universidad de Castilla-La Mancha", "en": "University of Castilla-La Mancha", "fr": "Université de Castille-La Manche"},
        "nota": {
            "es": "Trabajo fin de grado: libGDX-Net, extensión multijugador para juegos multiplataforma, y el juego CARDma.",
            "en": "Thesis: libGDX-Net, a multiplayer extension for cross-platform games, and the game CARDma.",
            "fr": "Mémoire : libGDX-Net, extension multijoueur pour jeux multiplateformes, et le jeu CARDma.",
        },
    },
    {
        "fechas": "2004 – 2007",
        "titulo": {"es": "Ingeniería Técnica en Informática de Gestión", "en": "Technical Engineering in Business Computing", "fr": "Ingénierie technique en informatique de gestion"},
        "centro": {"es": "Escuela Politécnica Superior de Albacete (UCLM)", "en": "Polytechnic School of Albacete (UCLM)", "fr": "École polytechnique supérieure d'Albacete (UCLM)"},
        "nota": None,
    },
    {
        "fechas": "",
        "titulo": {"es": "Competencia Digital Docente, nivel B1", "en": "Teacher Digital Competence, level B1", "fr": "Compétence numérique enseignante, niveau B1"},
        "centro": {"es": "CEFIRE · Conselleria d'Educació", "en": "CEFIRE · Valencian Department of Education", "fr": "CEFIRE · Conselleria d'Educació"},
        "nota": None,
    },
    {
        "fechas": "2009 – 2012",
        "titulo": {
            "es": "Programación Android (130 h, Ministerio de Educación) · Formador ocupacional (389 h) · Técnico en diseño gráfico (664 h)",
            "en": "Android programming (130 h, Ministry of Education) · Vocational trainer certificate (389 h) · Graphic design technician (664 h)",
            "fr": "Programmation Android (130 h, ministère de l'Éducation) · Formateur professionnel (389 h) · Technicien en graphisme (664 h)",
        },
        "centro": None,
        "nota": None,
    },
]

COMPETENCIAS = {
    "es": [
        ("Programación", "Python, Java, JavaScript, HTML y CSS, PHP, Kotlin y Android, C"),
        ("Robótica", "FRC (WPILib), VEX y RobotC, mBot y mBlock"),
        ("Sistemas", "Linux y LliureX, Windows, montaje y mantenimiento de equipos, redes"),
        ("Docencia digital", "Moodle y Aules, SCORM, Microsoft 365, Power Automate, IA aplicada a la evaluación"),
    ],
    "en": [
        ("Programming", "Python, Java, JavaScript, HTML and CSS, PHP, Kotlin and Android, C"),
        ("Robotics", "FRC (WPILib), VEX and RobotC, mBot and mBlock"),
        ("Systems", "Linux, Windows, hardware assembly and maintenance, networking"),
        ("Digital teaching", "Moodle, SCORM, Microsoft 365, Power Automate, AI-assisted assessment"),
    ],
    "fr": [
        ("Programmation", "Python, Java, JavaScript, HTML et CSS, PHP, Kotlin et Android, C"),
        ("Robotique", "FRC (WPILib), VEX et RobotC, mBot et mBlock"),
        ("Systèmes", "Linux et LliureX, Windows, montage et maintenance, réseaux"),
        ("Enseignement numérique", "Moodle et Aules, SCORM, Microsoft 365, Power Automate, IA appliquée à l'évaluation"),
    ],
}

IDIOMAS_CV = {
    "es": [("Español", "nativo"), ("Inglés", "C1 · siete años de docencia en EE. UU."), ("Francés", "B2"), ("Valenciano", "uso en el ámbito docente")],
    "en": [("Spanish", "native"), ("English", "C1 · seven years teaching in the US"), ("French", "B2"), ("Valencian", "used at work")],
    "fr": [("Espagnol", "langue maternelle"), ("Anglais", "C1 · sept ans d'enseignement aux États-Unis"), ("Français", "B2"), ("Valencien", "usage professionnel")],
}

# ---------------------------------------------------------------- proyectos
DESTACADOS = [
    {
        "nombre": {"es": "Corrector Hoja de Burbujas", "en": "Bubble Sheet Grader", "fr": "Correcteur de feuilles QCM"},
        "icono": "burbujas",
        "etiquetas": ["JavaScript", "OMR", "Python"],
        "texto": {
            "es": "Hojas de respuestas para exámenes tipo test y un corrector que las lee con la cámara del móvil y devuelve las notas en un Excel. Gratis, sin registro y sin enviar nada a internet: hasta 80 preguntas y 4 modelos de examen. También tiene versión de escritorio para Windows y LliureX.",
            "en": "Answer sheets for multiple-choice exams and a grader that reads them with your phone camera and exports the grades to Excel. Free, no sign-up, and nothing leaves the phone: up to 80 questions and 4 exam versions. Desktop version for Windows and Linux too.",
            "fr": "Des feuilles de réponses pour QCM et un correcteur qui les lit avec la caméra du téléphone et exporte les notes vers Excel. Gratuit, sans inscription et sans rien envoyer sur internet : jusqu'à 80 questions et 4 versions d'examen. Version de bureau pour Windows et Linux.",
        },
        "enlaces": [
            ({"es": "Probar en el móvil", "en": "Try it on your phone", "fr": "Essayer sur mobile"}, "https://jlcmes.github.io/BubbleSheetGrader/"),
            ("codigo", "https://github.com/jlcmes/BubbleSheetGrader"),
        ],
    },
    {
        "nombre": {"es": "Anonimizador de Moodle", "en": "Moodle Anonymizer", "fr": "Anonymiseur pour Moodle"},
        "icono": "anonimizador",
        "etiquetas": ["Python", "RGPD", "IA"],
        "texto": {
            "es": "Anonimiza las entregas de Moodle (incluida Aules, el de la Conselleria) antes de pedir ayuda a una IA para corregir, y después devuelve los nombres a las notas. Funciona directamente en el navegador, sin instalar nada, y también en Windows y LliureX. Nada sale del ordenador del docente. Lee Word, PDF, hojas de cálculo, presentaciones, código e imágenes con OCR. En castellano, valenciano e inglés. Versión 1.3, en pruebas.",
            "en": "Anonymizes student submissions from Moodle before asking an AI to help with grading, then puts the names back on the grades. It runs straight in the browser with nothing to install, and also on Windows and Linux. Nothing leaves the teacher's computer. Reads Word, PDF, spreadsheets, slides, code and images with OCR. In English, Spanish and Valencian. Version 1.3, in testing.",
            "fr": "Anonymise les devoirs remis sur Moodle avant de demander à une IA d'aider à corriger, puis remet les noms sur les notes. Fonctionne directement dans le navigateur, sans rien installer, et aussi sous Windows et Linux. Rien ne quitte l'ordinateur de l'enseignant. Lit Word, PDF, tableurs, présentations, code et images avec OCR. En anglais, espagnol et valencien. Version 1.3, en test.",
        },
        "enlaces": [
            ({"es": "Usar en el navegador", "en": "Use it in your browser", "fr": "Utiliser dans le navigateur"}, "https://jlcmes.github.io/MoodleAnonymizer/"),
            ({"es": "Guía", "en": "Guide (Spanish)", "fr": "Guide (espagnol)"}, "https://github.com/jlcmes/MoodleAnonymizer/blob/main/docs/guia-profesorado.md"),
            ("codigo", "https://github.com/jlcmes/MoodleAnonymizer"),
        ],
    },

    {
        "nombre": {"es": "Robótica educativa", "en": "Educational robotics", "fr": "Robotique éducative"},
        "icono": "chip",
        "url": "https://jlcmes.wordpress.com/robotica/",
        "etiquetas": ["mBot", "micro:bit", "Raspberry Pi"],
        "texto": {
            "es": "Web de recursos para programar robots y placas en el aula: mBot 2, micro:bit, Raspberry Pi, SAM Labs y la cámara con IA Huskylens. Reúne editores, lecciones, tutoriales y descargas de cada plataforma, con bloques y con Python.",
            "en": "A resource site for programming robots and boards in class: mBot 2, micro:bit, Raspberry Pi, SAM Labs and the Huskylens AI camera. It gathers editors, lessons, tutorials and downloads for each platform, with blocks and Python.",
            "fr": "Un site de ressources pour programmer robots et cartes en classe : mBot 2, micro:bit, Raspberry Pi, SAM Labs et la caméra IA Huskylens. Il réunit éditeurs, leçons, tutoriels et téléchargements pour chaque plateforme, en blocs et en Python.",
        },
        "enlaces": [
            ({"es": "Ver la web", "en": "Visit the site (Spanish)", "fr": "Voir le site (espagnol)"}, "https://jlcmes.wordpress.com/robotica/"),
        ],
    },
]

# ---------------------------------------------------------------- juegos
# foto: archivo de pizarra/fotos/, ancho y alto en píxeles
JUEGOS = [
    {
        "nombre": {"es": "MatchABot", "en": "MatchABot", "fr": "MatchABot"},
        "foto": ("matchabot-carrera.webp", 1000, 680),
        "url": {"es": "https://jlcmes.github.io/matchabot/?lang=es", "en": "https://jlcmes.github.io/matchabot/?lang=en", "fr": "https://jlcmes.github.io/matchabot/?lang=fr"},
        "etiquetas": ["JavaScript", "Blockly", "3D"],
        "texto": {
            "es": "Simulador multijugador de robots educativos en 3D. Cada persona programa su robot con bloques como los de Scratch, o lo conduce, y compite en mini soccer, sumo, latas y carreras, de 1 contra 1 a 4 contra 4. Los robots tienen ultrasonidos, sensor de color y siguelíneas. Se entra con un código o desde una lista de partidas, sin registro ni datos personales. En español, inglés y francés.",
            "en": "A multiplayer 3D simulator of educational robots. Everyone codes their robot with Scratch-like blocks, or drives it, and competes in mini soccer, sumo, cans and races, from 1 vs 1 to 4 vs 4. The robots have ultrasonic, colour and line sensors. Join with a code or from a list of matches, with no sign-up and no personal data. In English, Spanish and French.",
            "fr": "Un simulateur multijoueur de robots éducatifs en 3D. Chacun programme son robot avec des blocs comme ceux de Scratch, ou le pilote, et s'affronte au mini foot, au sumo, aux canettes et à la course, de 1 contre 1 à 4 contre 4. Les robots ont des capteurs à ultrasons, de couleur et de ligne. On entre avec un code ou depuis une liste de parties, sans inscription ni données personnelles. En français, anglais et espagnol.",
        },
        "enlaces": [
            ({"es": "Jugar", "en": "Play", "fr": "Jouer"}, {"es": "https://jlcmes.github.io/matchabot/?lang=es", "en": "https://jlcmes.github.io/matchabot/?lang=en", "fr": "https://jlcmes.github.io/matchabot/?lang=fr"}),
            ("codigo", "https://github.com/jlcmes/jlcmes.github.io/tree/master/matchabot"),
        ],
    },
    {
        "nombre": "Píntame",
        "foto": ("pintame.webp", 1000, 625),
        "url": "https://jlcmes.github.io/pintame/",
        "etiquetas": ["JavaScript", "Canvas", "Android"],
        "texto": {
            "es": "Juego para colorear pensado para los más pequeños, en móvil y tableta. Tiene 53 dibujos, 9 herramientas y 24 colores, y también se pueden pintar fotos propias. Todo se guarda solo en el dispositivo.",
            "en": "A colouring game for little ones, on phones and tablets. It has 53 drawings, 9 tools and 24 colours, and you can colour your own photos too. Everything stays on the device.",
            "fr": "Un jeu de coloriage pour les tout-petits, sur téléphone et tablette. Il propose 53 dessins, 9 outils et 24 couleurs, et on peut aussi colorier ses propres photos. Tout reste sur l'appareil.",
        },
        "enlaces": [
            ({"es": "Jugar", "en": "Play (Spanish)", "fr": "Jouer (espagnol)"}, "https://jlcmes.github.io/pintame/"),
            ("codigo", "https://github.com/jlcmes/pintame"),
        ],
    },
    {
        "nombre": "La garra de los regalos",
        "foto": ("garra.webp", 1000, 625),
        "url": "https://jlcmes.github.io/juego-garra/",
        "etiquetas": ["JavaScript", "3D", "Android"],
        "texto": {
            "es": "Máquina de gancho en 3D. Se mueve la garra con una palanca, un láser marca dónde va a caer y salen animales, dinosaurios, coches, barcos y astronautas. Hay 49 regalos en nueve colecciones.",
            "en": "A 3D claw machine. You move the claw with a joystick, a laser shows where it will drop, and out come animals, dinosaurs, cars, boats and astronauts. There are 49 prizes in nine collections.",
            "fr": "Une machine à pince en 3D. On déplace la pince avec un joystick, un laser montre où elle va tomber, et on gagne des animaux, des dinosaures, des voitures, des bateaux et des astronautes. Il y a 49 cadeaux dans neuf collections.",
        },
        "enlaces": [
            ({"es": "Jugar", "en": "Play (Spanish)", "fr": "Jouer (espagnol)"}, "https://jlcmes.github.io/juego-garra/"),
            ("codigo", "https://github.com/jlcmes/juego-garra"),
        ],
    },
    {
        "nombre": "BreakABot",
        "foto": ("breakabot.webp", 1000, 650),
        "url": {"es": "https://jlcmes.github.io/#breakabot", "en": "https://jlcmes.github.io/en/#breakabot", "fr": "https://jlcmes.github.io/fr/#breakabot"},
        "etiquetas": ["JavaScript", "3D"],
        "texto": {
            "es": "Los robots de la pizarra persiguen al 841 por oleadas, cada vez más duros y rápidos, y hay que desmontarlos con ondas de ultrasonidos antes de quedarse sin energía. Se juega dentro de mi clase 3D.",
            "en": "The robots on the whiteboard chase robot 841 in waves, tougher and faster each time. Take them apart with ultrasonic waves before you run out of energy. You play it inside my 3D classroom.",
            "fr": "Les robots du tableau poursuivent le 841 par vagues, de plus en plus résistants et rapides. Il faut les démonter avec des ondes à ultrasons avant de manquer d'énergie. On y joue dans ma classe en 3D.",
        },
        "enlaces": [
            ({"es": "Jugar", "en": "Play", "fr": "Jouer"}, {"es": "https://jlcmes.github.io/#breakabot", "en": "https://jlcmes.github.io/en/#breakabot", "fr": "https://jlcmes.github.io/fr/#breakabot"}),
            ("codigo", "https://github.com/jlcmes/jlcmes.github.io/tree/master/juego"),
        ],
    },
]

ANTERIORES = [
    {
        "icono": "robot",
        "nombre": {"es": "Robótica FRC · Team 841 The BioMechs", "en": "FRC robotics · Team 841 The BioMechs", "fr": "Robotique FRC · Team 841 The BioMechs"},
        "anio": "2015 – 2022",
        "texto": {
            "es": "Mentor de programación del equipo FIRST Robotics Competition de Richmond High School (California): software de los robots en Java (WPILib) y competiciones con el equipo. También publiqué una plantilla bilingüe de RobotC para robots VEX.",
            "en": "Programming mentor for the FIRST Robotics Competition team at Richmond High School, California: robot software in Java (WPILib) and competitions with the team. I also published a bilingual RobotC template for VEX robots.",
            "fr": "Mentor en programmation de l'équipe FIRST Robotics Competition de Richmond High School (Californie) : logiciel des robots en Java (WPILib) et compétitions avec l'équipe. J'ai aussi publié un modèle RobotC bilingue pour les robots VEX.",
        },
        "url": "https://github.com/Team841",
        "extra": ({"es": "RobotC bilingüe", "en": "Bilingual RobotC", "fr": "RobotC bilingue"}, "https://github.com/jlcmes/RobotC-VEX-Bilingual-Commands"),
    },
    {
        "icono": "guia",
        "nombre": {"es": "Guía no oficial para profesores visitantes en EE. UU.", "en": "Unofficial guide for visiting teachers in the US", "fr": "Guide non officiel pour les professeurs invités aux États-Unis"},
        "anio": "2018",
        "texto": {
            "es": "Para ayudar a los docentes españoles a empezar en su nuevo puesto.",
            "en": "Helping Spanish teachers get started in their new job.",
            "fr": "Pour aider les enseignants espagnols à démarrer dans leur nouveau poste.",
        },
        "url": "https://www.safecreative.org/work/1808108024619-guia-no-oficial-para-profesores-visitantes-en-ee-uu-formato-pdf-",
    },
    {
        "icono": "juego",
        "nombre": {"es": "libGDX-Net y CARDma", "en": "libGDX-Net and CARDma", "fr": "libGDX-Net et CARDma"},
        "anio": "2013",
        "texto": {
            "es": "Extensión de red y multijugador para juegos libGDX y un juego de cartas multiplataforma hecho con ella.",
            "en": "Network and multiplayer extension for libGDX games, and a cross-platform card game built with it.",
            "fr": "Extension réseau et multijoueur pour les jeux libGDX, et un jeu de cartes multiplateforme construit avec.",
        },
        "url": "https://github.com/jlcmes/libGDX-Net",
    },
    {
        "icono": "reparar",
        "nombre": {"es": "Repara tu PC (Android)", "en": "How to fix your PC (Android)", "fr": "Réparer son PC (Android)"},
        "anio": "2012",
        "texto": {
            "es": "Asistente en dos pasos para diagnosticar problemas del ordenador. Más de 16.000 descargas.",
            "en": "Two-step wizard to diagnose computer problems. Over 16,000 downloads.",
            "fr": "Assistant en deux étapes pour diagnostiquer les pannes d'ordinateur. Plus de 16 000 téléchargements.",
        },
        "url": "https://how-to-fix-your-pc.es.aptoide.com/app",
    },
    {
        "icono": "traducir",
        "nombre": {"es": "Traducciones de programas y videojuegos", "en": "Spanish translations of software and games", "fr": "Traductions de logiciels et de jeux vidéo"},
        "anio": "2000s",
        "texto": {
            "es": "Foxmail, Worms World Party (Pocket PC) y Postal, además de guías de Foxmail.",
            "en": "Foxmail, Worms World Party (Pocket PC) and Postal, plus Foxmail guides.",
            "fr": "Foxmail, Worms World Party (Pocket PC) et Postal, ainsi que des guides Foxmail.",
        },
        "url": "traducciones.html",
    },
    {
        "icono": "ojo",
        "nombre": {"es": "EyesShield", "en": "EyesShield", "fr": "EyesShield"},
        "anio": "2000s",
        "texto": {
            "es": "Programa para Windows que recuerda hacer descansos y cuidar la vista.",
            "en": "Windows utility that reminds you to take breaks and rest your eyes.",
            "fr": "Utilitaire Windows qui rappelle de faire des pauses pour reposer les yeux.",
        },
        "url": "eyesshield.html",
    },
    {
        "icono": "juego",
        "nombre": {"es": "Juegos en Turbo Pascal", "en": "Turbo Pascal games", "fr": "Jeux en Turbo Pascal"},
        "anio": "1998 – 2000",
        "texto": {
            "es": "Mis programas del bachillerato, para jugar en el navegador: Rompe-Tanketes, dos versiones del Tribial y Choka-Koches.",
            "en": "The programs I wrote in high school, playable in the browser: Rompe-Tanketes (a battleship game with tanks), two trivia games and Choka-Koches (a crossroads animation). In Spanish.",
            "fr": "Mes programmes du lycée, jouables dans le navigateur : Rompe-Tanketes (une bataille navale avec des chars), deux jeux de questions et Choka-Koches (l'animation d'un carrefour). En espagnol.",
        },
        "url": "https://jlcmes.github.io/JuegosEnPascal/",
        "extra": ("codigo", "https://github.com/jlcmes/JuegosEnPascal"),
    },
]

# Proyectos que salen en el CV (nombre, texto)
PROYECTOS_CV = {
    "es": [
        ("Corrector Hoja de Burbujas (2026)", "corrección de exámenes tipo test con la cámara del móvil, sin servidor y con exportación a Excel."),
        ("Anonimizador de Moodle (2026)", "anonimiza entregas de Moodle/Aules para corregir con IA respetando el RGPD."),
        ("FRC Team 841 (2015–2022)", "software de robots de competición en Java (WPILib)."),
        ("RobotC bilingüe para VEX", "plantilla con comandos en español e inglés para el aula bilingüe."),
        ("libGDX-Net y CARDma", "extensión multijugador para libGDX y juego multiplataforma."),
    ],
    "en": [
        ("Bubble Sheet Grader (2026)", "grades multiple-choice exams with a phone camera, serverless, with Excel export."),
        ("Moodle Anonymizer (2026)", "anonymizes Moodle submissions for GDPR-compliant AI-assisted grading."),
        ("FRC Team 841 (2015–2022)", "competition robot software in Java (WPILib)."),
        ("Bilingual RobotC for VEX", "template with Spanish and English commands for bilingual classrooms."),
        ("libGDX-Net and CARDma", "multiplayer extension for libGDX and a cross-platform game."),
    ],
    "fr": [
        ("Correcteur de feuilles QCM (2026)", "correction de QCM avec la caméra du téléphone, sans serveur, export Excel."),
        ("Anonymiseur pour Moodle (2026)", "anonymise les devoirs Moodle pour une correction assistée par IA conforme au RGPD."),
        ("FRC Team 841 (2015–2022)", "logiciel de robots de compétition en Java (WPILib)."),
        ("RobotC bilingue pour VEX", "modèle avec commandes en espagnol et en anglais pour la classe bilingue."),
        ("libGDX-Net et CARDma", "extension multijoueur pour libGDX et jeu multiplateforme."),
    ],
}

# ---------------------------------------------------------------- carrusel
# archivo (sin -800/-1600.jpg), encuadre (object-position) y pie de foto
CARRUSEL = [
    ("01-nasa-robotics", "30% 72%", {
        "es": "Con el Robotics Alliance Project de la NASA",
        "en": "With NASA's Robotics Alliance Project",
        "fr": "Avec le Robotics Alliance Project de la NASA"}),
    ("02-bay-area-science-festival", "40% 30%", {
        "es": "Expositor en el Bay Area Science Festival",
        "en": "Exhibitor at the Bay Area Science Festival",
        "fr": "Exposant au Bay Area Science Festival"}),
    ("03-team-841-pit", "50% 45%", {
        "es": "Team 841 · The BioMechs, en el pit de competición",
        "en": "Team 841 · The BioMechs in the competition pit",
        "fr": "Team 841 · The BioMechs dans le stand de compétition"}),
    ("04-team-841-competicion", "35% 66%", {
        "es": "Ajustando el robot con el equipo en una competición FRC",
        "en": "Tuning the robot with the team at an FRC event",
        "fr": "Réglage du robot avec l'équipe lors d'une compétition FRC"}),
]
