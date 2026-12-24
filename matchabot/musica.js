/* La música de MatchABot. Son melodías propias, y suenan con el sintetizador del navegador:
   no hay archivos de audio. Hay un tema para la portada y uno por juego.

   pulso     negras por minuto
   tono      semitonos que sube o baja todo el tema
   ritmo     'bossa', 'samba', 'taiko', 'swing' o 'carrera': batería, bajo y acompañamiento (js/ambiente.js)
   acordes   uno por compás: Do, Lam, Sol7, Fa#...
   melodia   un renglón por compás, y cada compás suma 8 corcheas: 'mi5' dura una, 'mi5:3' dura
             tres y '-' es un silencio. La segunda vez se le une otra voz */
export const MUSICA = {
  inicio: { nombre: 'Abre la clase', pulso: 116, tono: -3, ritmo: 'bossa',
    acordes: 'Do Lam Rem Sol7 Do Lam Rem Sol7  Fa Do Fa Sol Mim Lam Rem Sol7',
    melodia: `
      mi5:3 sol5 - mi5 do5:2
      la4:2 do5 mi5:3 re5:2
      fa5:3 la5 - fa5 re5:2
      si4:2 re5 sol5:5
      mi5:3 sol5 - la5 sol5:2
      mi5 do5 la4 do5 mi5:4
      re5 fa5 la5 fa5 re5:2 fa5:2
      mi5:2 re5:6

      la5:3 sol5 fa5:2 la5:2
      sol5:3 mi5 do5:4
      fa5 sol5 la5 do6:3 la5:2
      si5:2 sol5:6
      sol5:2 si5 sol5:3 mi5:2
      la5:3 sol5 mi5:4
      fa5:2 mi5 re5:3 fa5:2
      sol5 - sol5 la5 si5:4` },

  futbol: { nombre: 'Fiesta en la grada', pulso: 138, tono: -5, ritmo: 'samba',
    acordes: 'Do Do Fa Sol Do Lam Rem Sol7  Fa Do Sol Do Fa Mim Rem Sol7',
    melodia: `
      do5 - mi5 sol5 - sol5 la5 sol5
      mi5:2 do5 mi5:3 - -
      la5 - la5 sol5 - fa5 la5 sol5
      re5:2 si4 re5:3 - -
      do5 - mi5 sol5 - do6 si5 la5
      sol5:2 mi5 la5:3 - -
      fa5 la5 - fa5 re5 - fa5:2
      sol5 sol5 - sol5 la5 si5 do6:2

      do6:3 la5:3 fa5:2
      sol5:3 mi5:3 do5:2
      re5:3 sol5:3 si5:2
      do6:6 - -
      do6:3 la5:3 do6:2
      si5:3 sol5:3 mi5:2
      fa5 fa5 - la5 la5 - do6:2
      si5 si5 - sol5 la5 si5 sol5:2` },

  sumo: { nombre: 'Los gigantes del círculo', pulso: 112, tono: -2, ritmo: 'taiko',
    acordes: 'Lam Lam Fa Sol Lam Lam Rem Mi  Fa Sol Lam Lam Fa Sol Mi Mi7',
    melodia: `
      la4:2 la4 do5 re5:2 mi5:2
      sol5 mi5 re5 do5 la4:4
      la4:2 do5 re5 mi5:2 sol5:2
      re5:3 mi5 re5 si4 sol4:2
      la4:2 la4 do5 re5:2 mi5:2
      sol5 la5:3 sol5 mi5 re5:2
      fa5:2 re5 fa5 la5:2 fa5:2
      mi5:3 re5 si4:2 sol#4:2

      la5:4 sol5:2 fa5:2
      sol5:4 re5:4
      mi5 - mi5 sol5 la5:4
      do6 si5 la5 sol5 mi5:4
      la5:4 do6:2 la5:2
      si5:3 la5 sol5:4
      sol#5 - sol#5 si5 mi5:4
      mi5 mi5 - re5 si4:2 sol#4:2` },

  latas: { nombre: 'Chatarra con ritmo', pulso: 152, tono: -4, ritmo: 'swing',
    acordes: 'Do La7 Re7 Sol7 Do La7 Re7 Sol7  Fa Do Re7 Sol7 Mim La7 Re7 Sol7',
    melodia: `
      mi5 sol5 do6 sol5 mi5 sol5:2 -
      la5 mi5 do#5 mi5 la5:3 -
      fa#5 la5 re5 fa#5 la5:2 do6:2
      si5 sol5 fa5 re5 si4:3 -
      mi5 sol5 do6 sol5 mi5 sol5:2 -
      la5 sol5 mi5 do#5 la4:3 -
      re5 mi5 fa#5 la5 do6 la5 fa#5 re5
      sol5:2 si5 re5 sol5:3 -

      la5:2 fa5 la5 do6:3 -
      sol5:2 mi5 sol5 do6:3 -
      fa#5 la5 do6 la5 fa#5 la5 re5:2
      sol5 la5 si5 la5 sol5 fa5 re5:2
      si5:2 sol5 mi5 si5:3 -
      do#6 la5 sol5 mi5 do#5:3 -
      re5 fa#5 la5 do6 - la5 fa#5:2
      sol5 - sol5 - sol5 la5 si5:2` },

  carrera: { nombre: 'A todo gas por la mesa', pulso: 172, tono: -5, ritmo: 'carrera',
    acordes: 'Do Lam Fa Sol Do Lam Fa Sol7  Fa Sol Mim Lam Fa Sol Do Sol7',
    melodia: `
      sol4 do5 mi5 sol5:2 mi5 do5 -
      la4 do5 mi5 la5:2 sol5 mi5 -
      fa5:2 la5 fa5 do5 fa5 la5:2
      sol5:3 fa5 re5:2 si4:2
      sol4 do5 mi5 sol5:2 mi5 sol5 do6
      si5 la5:2 mi5 do5:2 mi5:2
      fa5 mi5 fa5 la5:2 sol5 fa5 re5
      sol5 - sol5 la5 si5:2 re6:2

      do6:3 la5 fa5:2 la5:2
      si5:3 sol5 re5:2 sol5:2
      si5 sol5 mi5 sol5 si5:2 re6:2
      do6:3 si5 la5:4
      la5 do6 la5 fa5 do6:2 la5:2
      si5 re6 si5 sol5 re6:2 si5:2
      do6:2 sol5 mi5 do6:2 sol5 mi5
      re5 mi5 fa5 sol5 la5 si5 do6 re6` },
};

/* Quién toca la melodía: 'teclado' o 'trompeta' */
export const SOLISTA = 'teclado';

/* En los últimos segundos, o en la última vuelta de la carrera: cuánto se acelera y cuántos semitonos sube */
export const FINAL = { prisa: 1.18, sube: 2 };
