// Paradas de la visita. p: posición, z: suelo, r: rumbo en grados sobre la planta, i: inclinación, m: hacia dónde mira la visita guiada,
// c: puntos de paso desde la parada anterior, f: momento del día (0 amanecer, 1 atardecer), t: texto en cada versión.
export const PARADAS = [
  { n: 'Llegada', p: [21.4, -11.2], z: -.15, r: 122, i: 5, f: .3, m: [[122, 5], [138, 4]], orig: { p: [18.6, 1.0], r: 160, i: 9 }, hoy: { p: [18.6, 1.0], r: 160, i: 9 }, t: {
    new: 'Una puerta para los coches y otra para entrar a pie. La valla va sobre el muro, hasta unos dos metros de alto, y las plantas la van cubriendo.', orig: 'Fachada de acceso del proyecto, con ventanas de 90 cm.', hoy: 'La estructura terminada, vista desde la calle.' } },
  { n: 'Coches', tt: 'Porche de coches', p: [17.4, 7.6], z: -.15, r: 104, i: 1, f: .31, m: [[104, 1], [150, 6]], c: [[18.6, -8.8], [18.28, -6.7], [18.35, -4.6], [18.6, 1.5]], t: {
    new: 'Una pick-up, un SUV y una moto trail, con las medidas de los vuestros. El porche tiene 6 m de fondo para que la pick-up quepa entera.' } },
  { n: 'Entrada', p: [8.0, 5.3], z: 0, r: 186, i: -3, f: .33, m: [[186, -3], [214, -7], [158, -3]], c: [[16.6, 6.2], [15.0, 5.5], [12.4, 5.5], [10.4, 5.5], [9.0, 5.42]], t: {
    new: 'Puerta de 1,30 m con un cristal fijo al lado y abierto hasta la escalera. En la celosía, una balda para dejar las llaves.', orig: 'El recibidor se cierra al salón y a la cocina con puertas correderas.', hoy: 'Aquí irá el recibidor, junto a la escalera.' } },
  { n: 'Cocina', p: [6.12, 3.42], z: 0, r: 214, i: -7, f: .38, m: [[214, -7], [250, -6], [160, -4]], c: [[7.0, 5.0], [6.25, 4.7], [6.08, 4.1]], orig: { p: [6.2, 3.1] }, t: {
    new: 'El mosaico es solo de la cocina. Madera clara de veta fina, piedra en la encimera y el frente, y taburetes verde oliva.', orig: 'La encimera da la vuelta por la fachada y termina en barra.', hoy: 'El hueco de la cocina, todavía sin tabiques.' } },
  { n: 'Comedor', p: [3.75, 4.75], z: 0, r: 140, i: -4, f: .46, m: [[205, -4], [140, -5]], c: [[4.9, 4.4]], t: {
    new: 'La cristalera ocupa todo lo que hay entre pilares, 4,15 m. Con la pérgola queda a la sombra todo el día en junio, y en diciembre el sol llega al fondo.', orig: 'Dos ventanas de 90 cm iluminan el comedor.', hoy: 'Los pilares marcan hasta dónde pueden crecer las ventanas.' } },
  { n: 'Estar', p: [3.75, 8.35], z: 0, r: 135, i: -7, f: .5, m: [[135, -7], [205, -8]], c: [[3.8, 6.6]], t: {
    new: 'La tele, de 65 pulgadas, va sobre el mueble bajo y mira al sofá. Detrás queda el comedor.', orig: 'Una ventana de 90 cm junto al sofá.', hoy: 'El extremo del salón.' } },
  { n: 'Invitados', tt: 'Habitación de invitados', p: [4.86, 9.35], z: 0, r: 58, i: -9, f: .54, m: [[58, -9], [-18, -14]], c: [[3.85, 9.1], [4.35, 9.3]], t: {
    new: 'Cama de 1,50 m, armario y una mesa pequeña bajo la ventana. La puerta queda despejada.' } },
  { n: 'Pérgola', no: 'Porche', nh: 'Porche', p: [-1.7, 5.2], z: -.05, r: 290, i: -2, f: .58, m: [[290, -2], [100, -4], [190, -6]], c: [[4.3, 9.25], [3.75, 8.4], [3.72, 6.4], [3.5, 4.75], [2.6, 4.45], [1.1, 4.42], [.68, 4.9], [.5, 5.55], [.1, 5.62], [-.9, 5.45]], orig: { p: [-1.6, 4.6], r: 300 }, t: {
    new: 'De metal, con postes propios y separada de la obra, para montarla más adelante. En el botón del sol se quita y se pone.', orig: 'El porche cubre solo la salida de la cocina.', hoy: 'La losa del porche pequeño ya está hecha.' } },
  { n: 'Escalera', p: [4.98, 4.25], z: 0, r: 90, i: 11, f: .62, m: [[90, 12]], c: [[-1.9, 4.1], [-1.0, 3.25], [.7, 3.12], [1.45, 2.8], [1.85, 2.3], [2.55, 1.95], [3.3, 1.42], [5.6, 1.42], [6.25, 2.2], [6.2, 3.5], [5.75, 4.3]], t: {
    new: 'La que ya está construida, con peldaños de roble. El armario de la entrada va en el hueco de debajo.', orig: 'Con una ventana fija de 90 cm al patio.', hoy: 'La escalera, ya construida.' } },
  { n: 'Estudio 1', no: 'Dormitorio 2', p: [4.55, 3.1], z: 3.4, r: 292, i: -10, f: .66, m: [[292, -10], [350, -6], [200, -5]], c: [[4.92, 5.2], [4.9, 6.2], [4.95, 7.6], [5.5, 7.9], [6.0, 7.55], [6.0, 5.2], [5.6, 4.45], [5.05, 4.2], [5.05, 3.6]], orig: { p: [4.4, 2.8], r: 235, i: 0 }, t: {
    new: 'La mesa mira a la ventana, con pantalla panorámica y una segunda pantalla. Son 12,4 m², con salida al balcón.', orig: 'Entre este dormitorio y el siguiente hay un baño.', hoy: 'Aquí irán los dos estudios.' } },
  { n: 'Balcón', p: [1.75, 2.65], z: 3.35, r: 240, i: -10, f: .68, m: [[240, -10], [160, -4]], c: [[4.3, 2.65], [3.4, 2.5], [2.7, 2.45], [2.1, 2.42]], t: {
    new: 'Aprovecha la losa que ya está hecha junto a la cocina. El suelo sube unos 65 cm para salir a nivel.' } },
  { n: 'Estudio 2', no: 'Dormitorio 3', p: [8.45, 2.6], z: 3.4, r: 214, i: -7, f: .7, m: [[214, -7], [300, -4]], c: [[2.1, 2.42], [2.7, 2.45], [3.6, 2.5], [4.8, 2.8], [5.05, 3.5], [5.35, 4.25], [6.4, 4.45], [7.6, 4.4], [7.95, 3.6]], orig: { p: [8.35, 2.8], r: 300, i: 0 }, t: {
    new: 'Trece metros cuadrados con estuco arena, una mesa larga de nogal y un sofá de dos plazas.', orig: 'El tercer dormitorio, con el armario junto a la puerta.', hoy: 'Aquí irán los dos estudios.' } },
  { n: 'Lavadero', p: [7.7, 5.5], z: 3.4, r: 74, i: -13, f: .72, m: [[74, -13]], c: [[8.0, 3.2], [7.85, 3.7], [7.72, 4.5]], t: {
    new: 'Roble y travertino, con las baldas en un nicho limpio. La puerta de vidrio da a los tendederos.' } },
  { n: 'Distribuidor', no: 'Claraboya', nh: 'Claraboya', tt: 'Distribuidor y claraboya', p: [3.72, 4.62], z: 3.4, r: 58, i: -9, f: .74, m: [[58, -9], [66, 34]], orig: { p: [2.3, 7.2], r: 0, i: 25 }, hoy: { p: [2.3, 7.2], r: 0, i: 25 }, c: [[7.7, 4.6], [6.8, 4.45], [5.2, 4.38], [4.35, 4.35], [3.95, 4.4]], t: {
    new: 'Sin el muro junto a la escalera: solo barandilla, como en el resto. Arriba, una claraboya de 4,4 m que mira al norte y da luz todo el día.', orig: 'Esa franja entre cubiertas se cerraba con un muro.', hoy: 'La abertura entre la cubierta inclinada y la plana, como en vuestra foto.' } },
  { n: 'Baño', tt: 'Baño del dormitorio', p: [2.95, 5.62], z: 3.4, r: 212, i: -9, f: .75, m: [[212, -9], [180, -6]], c: [[3.75, 5.4], [3.5, 5.55]], t: {
    new: 'La ventana ya no da al balcón: mira a la piscina, con el antepecho a 1,15 m y mallorquinas.' } },
  { n: 'Dormitorio', tt: 'Dormitorio principal', p: [3.65, 8.95], z: 3.4, r: 140, i: -9, f: .78, m: [[140, -9], [55, 0]], c: [[3.5, 5.5], [3.75, 5.9], [3.75, 7.3], [3.75, 8.3]], t: {
    new: 'Ventana de 1,80 m con antepecho de un metro, para más intimidad, y salida al patio.', orig: 'Ventana de 90 cm y puerta al patio.', hoy: 'El extremo sur de la planta primera.' } },
  { n: 'Patio', tt: 'Patio de la planta primera', p: [4.95, 9.35], z: 3.35, r: 34, i: 1, f: .82, m: [[34, 1], [48, 7]], orig: { p: [5.15, 9.6], r: 38, i: 8 }, hoy: { p: [5.15, 9.6], r: 38, i: 8 }, c: [[3.75, 9.9], [4.35, 10.27], [5.0, 10.3]], t: {
    new: 'Dos tendederos junto al lavadero. En la escalera al mirador, el muro, el pasamanos y los peldaños suben con la misma pendiente.', orig: 'Terraza de 17 m² sin subida a la cubierta.', hoy: 'El forjado del patio, 15 cm más bajo que el resto.' } },
  { n: 'Mirador', p: [7.35, 7.4], z: 6.95, r: 222, i: -11, f: .955, m: [[222, -11], [330, -2], [95, 4]], c: [[5.25, 11.2], [5.75, 11.95], [6.6, 11.98], [8.3, 11.98], [8.44, 11.4], [8.44, 9.6], [8.42, 8.2]], t: {
    new: 'Diecinueve metros cuadrados para ver ponerse el sol, resguardados por los dos tejados.', hoy: 'La cubierta plana, donde iría el mirador.' }, hoy: { p: [7.2, 7.4], z: 3.3, r: 228, i: 20 } }
];
export const ALTOS = { x: { salon: 'a 2,70 m', cocina: 'a 2,70 m', hall: 'a 2,70 m', aseo: 'a 2,70 m', dorm4: 'a 2,70 m', estudio: 'a 2,63 m', bicis: 'a 2,63 m', pasillo: 'a 2,70 m', lavadero: 'a 2,70 m', ppal: 'de 3,00 a 4,30 m', vestidor: 'de 3,00 a 4,30 m', bano: 'de 3,00 a 3,95 m', est1: 'de 3,00 a 4,30 m', est2: 'de 3,00 a 4,30 m', dorm2: 'a 2,70 m', dorm3: 'a 2,70 m', bano2: 'a 2,70 m' } };
