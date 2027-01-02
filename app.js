/* Bibliotime · lógica de la app (antes estaba dentro de index.html).
   En un archivo aparte el navegador lo compila en segundo plano y guarda el código compilado para las
   visitas siguientes. Se carga con un <script> normal al final del <body>, en el mismo punto que antes,
   así que el orden de ejecución no cambia. Estilos y pantallas siguen en index.html. */
/* ===================== DATOS BIBLIOTECAS ===================== */
function h(hh,mm){return hh*60+mm}
const DIAS=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
function esVerano(d){const m=d.getMonth(),dia=d.getDate();
  if(m>5&&m<8)return true; if(m===5&&dia>=15)return true; if(m===8&&dia<=14)return true; return false;}
const SIN_HORARIO=[[],[],[],[],[],[],[]];
// Verano propio de la biblioteca (MM-DD a MM-DD) o, si no tiene, el de la red de Navarra.
function esVeranoDe(b,d){
  if(!b.veranoDesde||!b.veranoHasta)return esVerano(d);
  var k=String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  return b.veranoDesde<=b.veranoHasta?(k>=b.veranoDesde&&k<=b.veranoHasta):(k>=b.veranoDesde||k<=b.veranoHasta);
}
// Horario de la temporada (invierno/verano) que rige en "fecha" (por defecto, hoy).
// Si la biblioteca tiene horario de temporada de exámenes con todos los días (temporada-examenes.js),
// los días de la semana que caen dentro de su periodo usan ese horario (ver conExamenes).
function horarioVigente(b,fecha){if(b.sinHorario)return SIN_HORARIO;fecha=fecha||new Date();const v=esVeranoDe(b,fecha);
  var base=(v&&b.horasVerano)?b.horasVerano:((!v&&b.horasInvierno)?b.horasInvierno:(b.horas||b.horasInvierno||b.horasVerano));
  return b._examenSem?conExamenes(b,base,fecha):base;}
const HM=[[h(8,30),h(14,30)]], HT=[[h(14,0),h(20,0)]];
function semana(L,M,X,J,V,S,D){return [D,L,M,X,J,V,S]}
const barrioInv=semana(HT,HT,HT,HT,HT,[],[]), barrioVer=semana(HM,HM,HM,HM,HM,[],[]);

const BIBLIOTECAS=[
  {nombre:"Biblioteca de Navarra",lat:42.8092292,lon:-1.6755605,dir:"P.º Antonio Pérez Goyena, 3, 31008",tel:"+34 848 42 77 97",web:"https://www.bibliotecaspublicas.es/navarra/",rating:4.3,reviews:343,horasInvierno:semana([[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(13,30)]],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),veranoDesde:"07-01",veranoHasta:"08-31",fuenteHorario:"https://www.bibliotecaspublicas.es/navarra/Localizacion-Horarios.html",verificadoHorario:"2026-10-27",notaHorario:"Julio y agosto: de lunes a viernes de 8:30 a 14:30 y sábados cerrada. Según el Ayuntamiento de Pamplona, en septiembre tampoco abre los sábados."},
  {nombre:"Biblioteca Pública San Francisco",lat:42.8171168,lon:-1.6458386,dir:"C/ de San Francisco, s/n, 31001",tel:"+34 948 21 05 24",web:"https://www.bibliotecaspublicas.es/pamplona-sanfrancisco/",rating:4.1,reviews:132,horasInvierno:semana([[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[],[]),horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27",notaHorario:"Sala infantil: de lunes a viernes de 15:00 a 20:30. En verano (15 de junio a 14 de septiembre), de lunes a viernes de 8:30 a 14:30; del 6 al 14 de julio, cerrada."},
  {nombre:"Biblioteca Pública Yamaguchi",lat:42.810113,lon:-1.6626248,dir:"Pl. Yamaguchi, 12, 31008",tel:"+34 948 26 40 28",web:"https://www.bibliotecaspublicas.es/yamaguchi/",rating:4.8,reviews:28,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Civican",lat:42.8131409,lon:-1.6551245,dir:"Av. de Pío XII, 2, 31008",tel:"+34 948 22 24 44",web:"https://civican.fundacioncajanavarra.es/",rating:4.0,reviews:119,horas:semana([[h(9,0),h(14,0)],[h(16,0),h(21,0)]],[[h(9,0),h(14,0)],[h(16,0),h(21,0)]],[[h(9,0),h(14,0)],[h(16,0),h(21,0)]],[[h(9,0),h(14,0)],[h(16,0),h(21,0)]],[[h(9,0),h(14,0)],[h(16,0),h(21,0)]],[],[]),fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27",notaHorario:"Biblioteca infantil: de lunes a viernes de 17:00 a 20:00. En vacaciones escolares: de 10:00 a 14:00 y de 17:00 a 20:00."},
  {nombre:"Biblioteca Pública de la Milagrosa",lat:42.8058543,lon:-1.642032,dir:"C. Isaac Albéniz, 8, 31005",tel:"+34 948 24 54 60",web:"https://www.bibliotecaspublicas.es/pamplona-milagrosa/",rating:4.6,reviews:43,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Pública de Iturrama",lat:42.8055174,lon:-1.6520092,dir:"C. Esquíroz, 24, 31007",tel:"+34 948 19 89 87",web:"https://www.bibliotecaspublicas.es/pamplona-iturrama/",rating:null,reviews:null,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Pública de la Txantrea",lat:42.8316773,lon:-1.6322198,dir:"Plaza Arriurdiñeta, 4, 31015",tel:"+34 948 14 98 82",web:"https://www.bibliotecaspublicas.es/pamplona-txantrea/",rating:4.1,reviews:82,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Pública de Mendillorri",lat:42.8100837,lon:-1.6177343,dir:"C. Concejo de Sarriguren, 3, 31016",tel:"+34 948 16 28 47",web:"https://www.bibliotecaspublicas.es/pamplona-mendillorri/",rating:3.8,reviews:30,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Pública de San Pedro",lat:42.8271505,lon:-1.64476,dir:"Monasterio Viejo, C. Virgen del Río, s/n, 31014",tel:"+34 948 13 66 64",web:"https://www.bibliotecaspublicas.es/pamplona-sanpedro/",rating:4.2,reviews:37,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Pública de San Jorge",lat:42.8220621,lon:-1.6683226,dir:"Calle Dr. Gortari, 2, 31012",tel:"+34 948 12 51 08",web:"https://www.bibliotecaspublicas.es/pamplona-sanjorge/",rating:3.7,reviews:35,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Pública de Etxabakoitz",lat:42.7996417,lon:-1.676161,dir:"Av. Aróstegui, s/n (planta baja), 31009",tel:"+34 948 27 32 62",web:"https://www.bibliotecaspublicas.es/pamplona-etxabakoitz/",rating:null,reviews:null,horasInvierno:barrioInv,horasVerano:barrioVer,fuenteHorario:"https://www.pamplona.es/temas/cultura/bibliotecas",verificadoHorario:"2026-10-27"},
  {nombre:"Biblioteca Universidad de Navarra · Central",lat:42.8017,lon:-1.6578,dir:"Edificio de Bibliotecas, Campus Universitario, 31009",tel:"+34 948 42 56 26",web:"https://www.unav.edu/web/biblioteca/espacios-equipamiento/biblioteca-central",rating:4.8,reviews:161,horas:semana([[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(10,0),h(14,0)]]),fuenteHorario:"https://www.unav.edu/web/biblioteca/horarios/biblioteca-central",verificadoHorario:"2026-10-27",notaHorario:"Los domingos cambian cada mes: en octubre de 2026, de 10 a 14 h; en noviembre, de 8 a 20 h (cerrada el 1 y el 2; el 8, de 10 a 14 h). Días sueltos y festivos, en la fuente."},
  {nombre:"Biblioteca Universidad de Navarra · Ciencias",lat:42.8049,lon:-1.6641,dir:"Edificio Biblioteca de Ciencias, C. de Irunlarrea, s/n, 31008",tel:"+34 948 42 56 26",web:"https://www.unav.edu/web/biblioteca/espacios-equipamiento/biblioteca-ciencias",rating:null,reviews:null,horas:semana([[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(20,0)]]),fuenteHorario:"https://www.unav.edu/web/biblioteca/horarios/biblioteca-ciencias",verificadoHorario:"2026-11-01",notaHorario:"La fuente solo publica el horario de octubre a diciembre de 2026: de lunes a sábado de 8 a 21 h y domingos de 8 a 20 h; el 2 y el 30 de noviembre y el 3 y el 8 de diciembre, de 8 a 20 h; cerrada del 23 al 31 de diciembre. El horario de verano aún no está publicado en la fuente: consúltalo allí antes de ir."},
  {nombre:"Biblioteca Universidad de Navarra · Facultades Eclesiásticas",lat:42.806,lon:-1.657,dir:"Edificio de Facultades Eclesiásticas, Campus Universitario, 31009",tel:"+34 948 42 56 26",web:"https://www.unav.edu/web/facultad-de-teologia/profesores-e-investigacion/biblioteca",rating:null,reviews:null,horas:semana([[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(10,0),h(14,0)]])},
  {nombre:"Biblioteca UPNA · Campus de Arrosadía",lat:42.7995447,lon:-1.6357744,dir:"C. Cataluña, s/n, 31006",tel:"+34 948 16 90 60",web:"https://www.unavarra.es/biblioteca",rating:3.7,reviews:96,horas:semana([[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[[h(8,0),h(21,0)]],[],[]),fuenteHorario:"https://www.unavarra.es/biblioteca/la-biblioteca/Campus+de+Arrosadia",verificadoHorario:"2026-10-27",notaHorario:"Horarios extraordinarios (calendario lectivo, exámenes, verano) en el tablón de anuncios de la Biblioteca."},
  {nombre:"Biblioteca Pública de Ablitas",lat:41.9632692,lon:-1.5995123,dir:"Avda. Tudela, 27, 31523 Ablitas",tel:"948 84 30 30",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Aibar/Oibar",lat:42.5905555,lon:-1.3607667,dir:"c/ Pintor Crispín, s/n, 31460 Aibar/Oibar",tel:"948 87 75 13",web:"https://www.bibliotecaspublicas.es/aibar",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Allo",lat:42.5673713,lon:-2.0211169,dir:"Plz. de los Fueros, 7, 31262 Allo",tel:"948 52 37 02",web:"https://bibliotecadeallo.wordpress.com/",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Altsasu/Alsasua",lat:42.8949665,lon:-2.1685103,dir:"Travesía del Frontón, 5, Centro Cultural Iortia, 31800 Altsasu/Alsasua",tel:"948 56 48 34",web:"https://www.bibliotecaspublicas.es/alsasua",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),veranoDesde:"06-16",veranoHasta:"09-14",fuenteHorario:"https://www.bibliotecaspublicas.es/alsasua/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"En Navidad, de lunes a viernes de 8:30 a 14:30. Cerrada por fiestas el 29 de junio y del 10 al 14 de septiembre."},
  {nombre:"Biblioteca Pública de Andosilla",lat:42.3776047,lon:-1.9434186,dir:"c/ Sierra de Codés, 3, 31261 Andosilla",tel:"948 69 03 32",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Ansoáin/Antsoain",lat:42.8338,lon:-1.6396906,dir:"Plz. Consistorial, 3, 31013 Ansoáin/Antsoain",tel:"948 14 89 83",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Añorbe",lat:42.6585023,lon:-1.7138474,dir:"Plz. de los Fueros, 31154 Añorbe",tel:"948 35 04 60",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,0),h(19,30)]],[[h(16,0),h(19,30)]],[[h(16,0),h(19,30)]],[[h(16,0),h(19,30)]],[[h(16,0),h(19,30)]],[],[]),horasVerano:semana([[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[],[])},
  {nombre:"Biblioteca Pública de Aoiz",lat:42.7825786,lon:-1.3711469,dir:"Plz. José Amichi, s/n, 31430 Aoiz/Agoitz",tel:"948 33 64 53",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública del Valle de Aranguren",lat:42.7752661,lon:-1.5754567,dir:"Plz. Eguzki, s/n, 31192 Aranguren",tel:"948 29 08 81",web:"https://www.bibliotecaspublicas.es/valle-aranguren",rating:null,reviews:null,horasInvierno:semana([[h(9,0),h(13,0)],[h(14,0),h(20,0)]],[[h(9,0),h(13,0)],[h(14,0),h(20,0)]],[[h(9,0),h(13,0)],[h(14,0),h(20,0)]],[[h(9,0),h(13,0)],[h(14,0),h(20,0)]],[[h(9,0),h(13,0)],[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Arbizu",lat:42.9148731,lon:-2.0389985,dir:"c/ Mayor, 7, 2ª planta, 31839 Arbizu",tel:"948 01 77 77",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[],[]),horasVerano:semana([[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[],[])},
  {nombre:"Biblioteca Pública de Arguedas",lat:42.1758188,lon:-1.5970062,dir:"Plz. del General Clemente, 2, 1º, 31513 Arguedas",tel:"948 84 46 82",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Arróniz",lat:42.5888853,lon:-2.0907566,dir:"Plz. de los Fueros, 1, 31243 Arróniz",tel:"948 53 76 35",web:"",rating:null,reviews:null,horasInvierno:semana([[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[],[]),horasVerano:semana([[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[],[])},
  {nombre:"Biblioteca Pública de Artajona",lat:42.5889769,lon:-1.7621425,dir:"c/ Mayor, 2, 31140 Artajona",tel:"948 36 44 61",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Ayegui",lat:42.6568769,lon:-2.0384678,dir:"c/ Ayuntamiento, 1, 31240 Ayegui/Aiegi",tel:"948 11 00 70",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[],[]),horasVerano:semana([[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[],[])},
  {nombre:"Biblioteca Pública de Azagra",lat:42.309252,lon:-1.8944258,dir:"c/ Entre Ríos, 9, 31560 Azagra",tel:"948 69 25 72",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Barañain",lat:42.8052557,lon:-1.6893122,dir:"c/ Lur Gorri, 12 - 14, 31010 Barañáin/Barañain",tel:"948 28 66 28",web:"https://www.bibliotecaspublicas.es/baranain",rating:null,reviews:null,horasInvierno:semana([[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),fuenteHorario:"https://www.bibliotecaspublicas.es/Bibliotecas/baranain/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"El 24 y el 31 de diciembre y el 5 de enero, de 8:30 a 14:30. Festivos cerrada (lista de 2026 en la fuente)."},
  {nombre:"Biblioteca Pública de Baztan",lat:43.1628957,lon:-1.4935352,dir:"c/ Jaime Urrutia, 30, 31700 Baztan",tel:"948 58 12 04",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Bera",lat:43.2813278,lon:-1.6796472,dir:"Paseo Eztegara, 9, 31780 Bera",tel:"948 62 55 02",web:"https://bera.eus/es/biblioteca-publica/",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Beriáin",lat:42.7334799,lon:-1.6447836,dir:"Plz. Larre, 11, Casa de cultura, 31191 Beriáin",tel:"948 36 83 21",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Artica",lat:42.854508,lon:-1.6903219,dir:"Camino de la Fuente, 1, 31013 Berrioplano/Berriobeiti",tel:"948 38 26 22",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Berriozar",lat:42.8326254,lon:-1.6696894,dir:"c/ Etxaburua, s/n, 31013 Berriozar",tel:"948 30 17 65",web:"https://www.bibliotecaspublicas.es/berriozar",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),fuenteHorario:"https://www.bibliotecaspublicas.es/berriozar/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"Navidad (24 de diciembre a 6 de enero): de lunes a viernes de 8:30 a 14:30; cerrada el 25 y el 26 de diciembre y el 1 y el 6 de enero."},
  {nombre:"Biblioteca Pública de Buñuel",lat:41.9802998,lon:-1.4446646,dir:"c/ San Gregorio, 9, 31540 Buñuel",tel:"948 83 20 27",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Burlada/Burlata",lat:42.8230299,lon:-1.614076,dir:"Plz. Ezkabazabal, 6, 31600 Burlada/Burlata",tel:"948 13 66 33",web:"https://www.bibliotecaspublicas.es/burlada",rating:null,reviews:null,horasInvierno:semana([[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),fuenteHorario:"https://www.bibliotecaspublicas.es/burlada/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"Biblioteca infantil: de lunes a viernes de 14:30 a 20:30; en verano, Navidad y Semana Santa, de 8:30 a 14:30."},
  {nombre:"Biblioteca Pública de Cabanillas",lat:42.0309013,lon:-1.5263619,dir:"c/ San Roque, s/n, 31511 Cabanillas",tel:"948 81 04 63",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[],[]),horasVerano:semana([[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[],[])},
  {nombre:"Biblioteca Pública de Cadreita",lat:42.2181824,lon:-1.6930439,dir:"Plz. del Ayuntamiento, s/n, 31515 Cadreita",tel:"683 37 98 56",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,30),h(20,30)]],[[h(16,30),h(20,30)]],[[h(16,30),h(20,30)]],[[h(16,30),h(20,30)]],[[h(16,30),h(20,30)]],[],[]),horasVerano:semana([[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[[h(10,0),h(14,0)]],[],[])},
  {nombre:"Biblioteca Pública de Caparroso",lat:42.3395614,lon:-1.6543719,dir:"Plz. de España, 1, 31380 Caparroso",tel:"948 73 07 08",web:"https://www.bibliotecaspublicas.es/caparroso",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Cárcar",lat:42.3913267,lon:-1.9747429,dir:"c/ Mayor, 1, Centro Cultural La Caja, 31579 Cárcar",tel:"687 13 80 23",web:"",rating:null,reviews:null,horasInvierno:semana([[h(17,0),h(21,0)]],[[h(17,0),h(21,0)]],[[h(17,0),h(21,0)]],[[h(17,0),h(21,0)]],[[h(17,0),h(21,0)]],[],[]),horasVerano:semana([[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[[h(11,0),h(14,0)]],[],[])},
  {nombre:"Biblioteca Pública de Carcastillo",lat:42.3800209,lon:-1.4445327,dir:"c/ Carretera, 40, 31310 Carcastillo",tel:"948 72 58 51",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Cascante",lat:41.9985069,lon:-1.6780776,dir:"c/ San Pedro, 3, 31520 Cascante",tel:"948 84 45 24",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Cáseda",lat:42.5242929,lon:-1.3674903,dir:"Plz. del Mercado, 2, 31490 Cáseda",tel:"948 43 41 18",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Castejón",lat:42.1705562,lon:-1.6932791,dir:"c/ Julián Gayarre, s/n, 31590 Castejón",tel:"948 81 40 15",web:"https://www.bibliotecaspublicas.es/castejon",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Cintruénigo",lat:42.0767637,lon:-1.8073393,dir:"c/ Pamplona, 24, 31592 Cintruénigo",tel:"948 81 57 18",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Municipal de Zirauki",lat:42.6756793,lon:-1.890971,dir:"Plz. del Ayuntamiento, 1, 31131 Cirauqui/Zirauki",tel:"948 34 22 70",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,15),h(19,30)]],[[h(16,15),h(19,30)]],[[h(16,15),h(19,30)]],[[h(16,15),h(19,30)]],[[h(16,15),h(19,30)]],[],[]),horasVerano:semana([[h(10,15),h(13,15)]],[[h(10,15),h(13,15)]],[[h(10,15),h(13,15)]],[[h(10,15),h(13,15)]],[[h(10,15),h(13,15)]],[],[])},
  {nombre:"Biblioteca Pública de Corella",lat:42.1152097,lon:-1.7893729,dir:"Parque María Teresa, s/n, 31591 Corella",tel:"948 78 05 77",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Cortes",lat:41.9212189,lon:-1.4209311,dir:"c/ San Miguel, 12, 31530 Cortes",tel:"948 80 00 87",web:"https://www.bibliotecaspublicas.es/cortes",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),fuenteHorario:"https://www.bibliotecaspublicas.es/Bibliotecas/cortes/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"Navidad (24 de diciembre a 3 de enero): de 8:30 a 14:30. Cerrada la semana de fiestas de San Miguel."},
  {nombre:"Biblioteca Pública Municipal de Doneztebe/Santesteban",lat:43.1314091,lon:-1.6690844,dir:"Plz. de los Fueros, 1, 31740 Doneztebe/Santesteban",tel:"948 45 17 12",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[],[]),horasVerano:semana([[h(9,0),h(13,0)]],[[h(9,0),h(13,0)]],[[h(9,0),h(13,0)]],[[h(9,0),h(13,0)]],[[h(9,0),h(13,0)]],[],[])},
  {nombre:"Biblioteca Pública de Aurizberri/Espinal",lat:42.9795137,lon:-1.3710667,dir:"c/ San Bartolomé, 47, 31694 Erro",tel:"948 76 01 23",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Estella/Lizarra",lat:42.6704759,lon:-2.0277953,dir:"c/ Julio Ruiz de Alda, 34 - 36, 31200 Estella-Lizarra",tel:"948 55 64 19",web:"https://www.bibliotecaspublicas.es/estella",rating:null,reviews:null,horasInvierno:semana([[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),fuenteHorario:"https://www.bibliotecaspublicas.es/Bibliotecas/estella/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"Sala infantil: de 14:30 a 20:30. El 24 y el 31 de diciembre, de 8:30 a 14:30."},
  {nombre:"Biblioteca Pública de Etxarri-Aranatz",lat:42.907578,lon:-2.0648822,dir:"c/ Nagusia, 15, Bajo, 31820 Etxarri Aranatz",tel:"948 46 11 81",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Falces",lat:42.3895007,lon:-1.7954723,dir:"c/ Eustaquio Díaz, 1, 31370 Falces",tel:"948 73 47 76",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Fitero",lat:42.0557224,lon:-1.8565659,dir:"Plz. de las Malvas, s/n, 31593 Fitero",tel:"948 77 65 14",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Fontellas",lat:42.0290092,lon:-1.5768207,dir:"c/ Norte, 17, 31512 Fontellas",tel:"948 82 35 77",web:"",rating:null,reviews:null,horasInvierno:semana([[h(17,0),h(20,30)]],[[h(17,0),h(20,30)]],[[h(17,0),h(20,30)]],[[h(17,0),h(20,30)]],[[h(17,0),h(20,30)]],[],[]),horasVerano:semana([[h(10,0),h(13,30)]],[[h(10,0),h(13,30)]],[[h(10,0),h(13,30)]],[[h(10,0),h(13,30)]],[[h(10,0),h(13,30)]],[],[])},
  {nombre:"Biblioteca Pública de Funes",lat:42.3171375,lon:-1.8016673,dir:"c/ Navarro Villoslada, s/n, 31360 Funes",tel:"948 71 60 95",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Fustiñana",lat:42.0212249,lon:-1.4857389,dir:"c/ Juan Pascual Esteban Chavarría, 3, 31510 Fustiñana",tel:"948 84 03 50",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Huarte/Uharte",lat:42.8310546,lon:-1.5914701,dir:"c/ Virgen Blanca, 2, 31620 Huarte/Uharte",tel:"948 33 50 43",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),fuenteHorario:"https://huarte.es/biblioteca/",verificadoHorario:"2026-11-01"},
  {nombre:"Biblioteca Pública de Irurtzun",lat:42.9183461,lon:-1.8298964,dir:"c/ Larraun, 1, 31860 Irurtzun",tel:"948 50 07 08",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Lakuntza",lat:42.9222192,lon:-2.0227655,dir:"Plz. Herriko plaza, 1 - 3, 31830 Lakuntza",tel:"663 85 17 37",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[],[]),horasVerano:semana([[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[],[])},
  {nombre:"Biblioteca Pública de Larraga",lat:42.5580517,lon:-1.8500707,dir:"Plz. de los Fueros, s/n, 31251 Larraga",tel:"948 71 10 11",web:"",rating:null,reviews:null,horasInvierno:semana([[h(15,45),h(20,0)]],[[h(15,45),h(20,0)]],[[h(15,45),h(20,0)]],[[h(15,45),h(20,0)]],[[h(15,45),h(20,0)]],[],[]),horasVerano:semana([[h(9,45),h(14,0)]],[[h(9,45),h(14,0)]],[[h(9,45),h(14,0)]],[[h(9,45),h(14,0)]],[[h(9,45),h(14,0)]],[],[])},
  {nombre:"Biblioteca Pública de Leitza",lat:43.1081614,lon:-1.8990093,dir:"c/ Amazabal, s/n, 31880 Leitza",tel:"948 51 03 79",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Lekunberri",lat:43.0051774,lon:-1.8956075,dir:"c/ Alde Zeharra, 33, 31870 Lekunberri",tel:"948 60 45 82",web:"",rating:null,reviews:null,horasInvierno:semana([[h(11,0),h(13,0)],[h(16,0),h(20,0)]],[[h(11,0),h(13,0)],[h(16,0),h(20,0)]],[[h(11,0),h(13,0)],[h(16,0),h(20,0)]],[[h(11,0),h(13,0)],[h(16,0),h(20,0)]],[[h(11,0),h(13,0)],[h(16,0),h(20,0)]],[],[]),horasVerano:semana([[h(9,0),h(15,0)]],[[h(9,0),h(15,0)]],[[h(9,0),h(15,0)]],[[h(9,0),h(15,0)]],[[h(9,0),h(15,0)]],[],[])},
  {nombre:"Biblioteca Pública de Lerín",lat:42.4825866,lon:-1.9725975,dir:"c/ Mayor, 24, 31260 Lerín",tel:"948 53 06 59",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Lesaka",lat:43.2471212,lon:-1.7043191,dir:"c/ Komentu, 1, Casa de Cultura Harriondoa/ Harriondoa Kultur Etxea, 31770 Lesaka",tel:"948 63 78 01",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Lodosa",lat:42.4230299,lon:-2.0782295,dir:"Avda. de la Ribera, 41, 31580 Lodosa",tel:"948 69 48 05",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Los Arcos",lat:42.5692166,lon:-2.1938355,dir:"c/ San Lázaro, 2, 31210 Los Arcos",tel:"948 64 08 09",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Lumbier",lat:42.6509769,lon:-1.3098868,dir:"c/ del Pilar, s/n, 31440 Lumbier",tel:"948 88 05 05",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Mañeru",lat:42.6695386,lon:-1.8620743,dir:"Plz. de los Fueros, s/n, 31130 Mañeru",tel:"948 34 82 12",web:"",rating:null,reviews:null,horas:semana([[h(17,30),h(19,45)]],[[h(17,30),h(19,45)]],[[h(17,30),h(19,45)]],[],[[h(17,30),h(19,45)]],[],[])},
  {nombre:"Biblioteca Pública de Marcilla",lat:42.3258784,lon:-1.7380991,dir:"Plz. de la Cava, 1, 31340 Marcilla",tel:"948 75 74 03",web:"https://www.bibliotecaspublicas.es/marcilla",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Mélida",lat:42.3593649,lon:-1.5475067,dir:"c/ La Oliva, 2, 31382 Mélida",tel:"948 74 68 02",web:"https://www.bibliotecaspublicas.es/melida",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Mendavia",lat:42.4443874,lon:-2.2002884,dir:"Plz. del Ayuntamiento, 1, Casa de la Cultura, 2ª planta, 31587 Mendavia",tel:"948 68 58 03",web:"https://www.bibliotecaspublicas.es/mendavia",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Mendigorría",lat:42.6262078,lon:-1.8340213,dir:"c/ de la Verdura, s/n, 31150 Mendigorria",tel:"948 34 30 63",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Milagro",lat:42.2427307,lon:-1.7733263,dir:"Avda. San Juan, 1, 31320 Milagro",tel:"948 40 92 39",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Miranda de Arga",lat:42.4829542,lon:-1.8269034,dir:"Plz. de los Fueros, 1, 31253 Miranda de Arga",tel:"948 73 73 12",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Monteagudo",lat:41.9620037,lon:-1.6939437,dir:"c/ Huerto Mayor, 7, 31522 Monteagudo",tel:"948 81 67 14",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Murchante",lat:42.0309725,lon:-1.655853,dir:"c/ Fernando Mardones y Angulo, 1, 31521 Murchante",tel:"948 83 86 84",web:"https://www.bibliotecaspublicas.es/murchante/",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Noain-Valle de Elorz",lat:42.760145,lon:-1.6335917,dir:"c/ Real, 10, 31110 Noáin (Valle de Elorz)/Noain (Elortzibar)",tel:"948 31 21 49",web:"https://www.bibliotecaspublicas.es/noain",rating:null,reviews:null,horasInvierno:semana([[h(10,0),h(13,0)],[h(16,0),h(20,0)]],[[h(10,0),h(13,0)],[h(16,0),h(20,0)]],[[h(10,0),h(13,0)],[h(16,0),h(20,0)]],[[h(10,0),h(13,0)],[h(16,0),h(20,0)]],[[h(10,0),h(13,0)],[h(16,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Obanos",lat:42.6808183,lon:-1.7851016,dir:"c/ de San Ignacio, 1, A, 31151 Obanos",tel:"948 34 45 49",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[],[]),horasVerano:semana([[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[[h(16,30),h(20,0)]],[],[])},
  {nombre:"Biblioteca Pública de Olazti/Olazagutía",lat:42.8755959,lon:-2.197637,dir:"c/ Orreaga, 3 - 5, 31809 Olazti/Olazagutía",tel:"948 56 48 58",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Olite/Erriberri",lat:42.4813623,lon:-1.6512224,dir:"c/ Rua Mayor, 37, 31390 Olite/Erriberri",tel:"948 74 07 72",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Oteiza",lat:42.6189773,lon:-1.9548197,dir:"c/ San Isidro, 10, 31250 Oteiza",tel:"948 53 62 03",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[],[]),horasVerano:semana([[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[],[])},
  {nombre:"Biblioteca Pública de Peralta/Azkoien",lat:42.3375209,lon:-1.8029495,dir:"c/ Tremoya, 3, 31350 Peralta/Azkoien",tel:"948 75 32 10",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Puente la Reina",lat:42.6717107,lon:-1.8155291,dir:"Plz. Juan de Mena, s/n, 31100 Puente la Reina/Gares",tel:"948 34 12 81",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Ribaforada",lat:41.9981387,lon:-1.5126628,dir:"Plz. San Francisco, 2, 31550 Ribaforada",tel:"948 81 92 66",web:"https://www.bibliotecaspublicas.es/ribaforada",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Roncal/Erronkari",lat:42.8074494,lon:-0.9555751,dir:"c/ Julián Gayarre, 1, 31415 Roncal/Erronkari",tel:"948 47 51 73",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de San Adrián",lat:42.3327818,lon:-1.9336689,dir:"Avda. de la Paz, 4, 31570 San Adrián",tel:"948 67 20 25",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Sangüesa/Zangoza",lat:42.5769677,lon:-1.2824438,dir:"c/ San Miguel, 66, 31400 Sangüesa/Zangoza",tel:"948 87 14 17",web:"https://www.bibliotecaspublicas.es/sanguesa",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),veranoDesde:"06-15",veranoHasta:"09-15",fuenteHorario:"https://www.bibliotecaspublicas.es/Bibliotecas/sanguesa/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"Del 24 de diciembre al 6 de enero, de lunes a viernes de 8:30 a 14:30. Sábados, domingos y festivos, cerrada."},
  {nombre:"Biblioteca Pública de Sartaguda",lat:42.3807678,lon:-2.0588583,dir:"c/ Arriba, 2, 31589 Sartaguda",tel:"948 69 74 16",web:"",rating:null,reviews:null,horasInvierno:semana([[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[[h(17,0),h(20,0)]],[],[]),horasVerano:semana([[h(10,30),h(13,0)]],[[h(10,30),h(13,0)]],[[h(10,30),h(13,0)]],[[h(10,30),h(13,0)]],[[h(10,30),h(13,0)]],[],[])},
  {nombre:"Biblioteca Pública de Sesma",lat:42.4771231,lon:-2.0861593,dir:"Plz. de la Diputación, 6, 31293 Sesma",tel:"948 69 80 19",web:"https://www.aytosesma.es/biblioteca.php",rating:null,reviews:null,horasInvierno:semana([[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[[h(16,0),h(19,0)]],[],[]),horasVerano:semana([[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[],[])},
  {nombre:"Biblioteca Pública de Tafalla",lat:42.5301172,lon:-1.6748712,dir:"c/ San Juan, 1, 31300 Tafalla",tel:"948 70 39 33",web:"https://www.bibliotecaspublicas.es/tafalla",rating:null,reviews:null,horasInvierno:semana([[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[[h(8,30),h(20,30)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),veranoDesde:"06-15",veranoHasta:"09-15",fuenteHorario:"https://www.bibliotecaspublicas.es/tafalla/Localizacion-Horarios.html",verificadoHorario:"2026-11-01"},
  {nombre:"Biblioteca Pública de Tudela",lat:42.0627986,lon:-1.6072787,dir:"c/ Herrerías, 14, 31500 Tudela",tel:"948 84 80 83",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Ultzama",lat:42.9794663,lon:-1.6908179,dir:"c/ San Pedro, 2A, 31797 Ultzama",tel:"610 15 93 53",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[[h(16,30),h(19,30)]],[],[]),horasVerano:semana([[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[[h(10,30),h(13,30)]],[],[])},
  {nombre:"Biblioteca Pública de Urdiain",lat:42.8868926,lon:-2.1366422,dir:"c/ Barrenkalde, 24, 31810 Urdiain",tel:"948 56 48 57",web:"",rating:null,reviews:null,horasInvierno:semana([[h(17,30),h(20,30)]],[[h(17,30),h(20,30)]],[[h(17,30),h(20,30)]],[[h(17,30),h(20,30)]],[[h(17,30),h(20,30)]],[],[]),horasVerano:semana([[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[[h(10,0),h(13,0)]],[],[])},
  {nombre:"Biblioteca Pública del Valle de Egüés (Olaz)",lat:42.8172753,lon:-1.6033938,dir:"Ctra. de Huarte, Km 5, 31620 Valle de Egüés/Eguesibar",tel:"948 33 79 74",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[],[])},
  {nombre:"Biblioteca Pública del Valle de Egüés (Sarriguren)",lat:42.8083624,lon:-1.5897604,dir:"c/ Bardenas Reales, 78, 31620 Valle de Egüés/Eguesibar",tel:"948 78 89 26",web:"",rating:null,reviews:null,horasInvierno:semana([[h(15,0),h(21,0)]],[[h(15,0),h(21,0)]],[[h(15,0),h(21,0)]],[[h(15,0),h(21,0)]],[[h(15,0),h(21,0)]],[],[]),horasVerano:semana([[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[[h(8,0),h(15,0)]],[],[])},
  {nombre:"Biblioteca Pública de Valtierra",lat:42.1934365,lon:-1.6316492,dir:"Plz. de los Derechos Humanos, 10, 31514 Valtierra",tel:"948 40 77 54",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Viana",lat:42.5148706,lon:-2.3726429,dir:"c/ Navarro Villoslada, 26, 31230 Viana",tel:"948 64 52 49",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Villafranca",lat:42.2799199,lon:-1.748845,dir:"c/ Cava, 33, 31330 Villafranca",tel:"948 84 55 12",web:"",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Villava/Atarrabia",lat:42.8318984,lon:-1.6071287,dir:"c/ Mayor, 38, Casa de Cultura, 31610 Villava/Atarrabia",tel:"948 33 50 42",web:"https://www.villava.es/ayuntamiento/servicios/cultura/",rating:null,reviews:null,horasInvierno:semana([[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[[h(14,0),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[])},
  {nombre:"Biblioteca Pública de Ziordia",lat:42.8708362,lon:-2.2288827,dir:"c/ Santa María, 76, 31809 Ziordia",tel:"948 46 89 70",web:"",rating:null,reviews:null,horasInvierno:semana([[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[[h(16,0),h(20,0)]],[],[]),horasVerano:semana([[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[[h(9,30),h(13,30)]],[],[])},
  {nombre:"Biblioteca Pública de Zizur Mayor/Zizur Nagusia",lat:42.786564,lon:-1.6912119,dir:"Parque Erreniega, 25, 31180 Zizur Mayor/Zizur Nagusia",tel:"948 28 66 29",web:"https://www.bibliotecaspublicas.es/zizurmayor",rating:null,reviews:null,horasInvierno:semana([[h(8,30),h(20,0)]],[[h(8,30),h(20,0)]],[[h(8,30),h(20,0)]],[[h(8,30),h(20,0)]],[[h(8,30),h(20,0)]],[],[]),horasVerano:semana([[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[[h(8,30),h(14,30)]],[],[]),veranoDesde:"07-01",veranoHasta:"08-31",fuenteHorario:"https://www.bibliotecaspublicas.es/Bibliotecas/zizurmayor/Localizacion-Horarios.html",verificadoHorario:"2026-11-01",notaHorario:"Del 24 de diciembre al 5 de enero, de lunes a viernes de 8:30 a 14:30."},
];
// Acceso y accesibilidad: datos investigados en fuentes oficiales (navarra.es, unav.edu, unavarra.es) y
// directorios de accesibilidad de terceros (Aseci, Equalitas Vitae). Donde no se encontró fuente fiable, se
// marca explícitamente "Sin confirmar" en vez de inventar el dato.
var ACCESO_INFO={
  "Biblioteca de Navarra":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito a sala, consulta y wifi. El carné (gratuito) solo hace falta para préstamo u ordenadores."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"20 puestos de consulta y wifi gratis, salas de trabajo en grupo. Acceso y aparcamiento adaptados para silla de ruedas."}},
  "Biblioteca Pública San Francisco":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Bucle magnético en el mostrador de atención."}},
  "Biblioteca Pública Yamaguchi":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Sala de lectura y sala infantil. Aparcamiento adaptado."}},
  "Biblioteca Civican":{acceso:{tipo:"libre",detalle:"Acceso libre a la sala de lectura. Para préstamo puede pedirse la tarjeta CIVICÁN (sin confirmar si tiene coste)."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Entrada accesible, ascensor a la planta de adultos, aseos adaptados y ordenador adaptado para discapacidad visual. Es una fundación privada dentro de la red pública."}},
  "Biblioteca Pública de la Milagrosa":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Entrada accesible, en calle peatonal."}},
  "Biblioteca Pública de Iturrama":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:null,turistas:true,gratisDias:null,notas:"Sin confirmar accesibilidad física (no se encontró fuente oficial ni de terceros)."}},
  "Biblioteca Pública de la Txantrea":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Acceso y aparcamiento adaptados."}},
  "Biblioteca Pública de Mendillorri":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Acceso y aparcamiento adaptados."}},
  "Biblioteca Pública de San Pedro":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Acceso, aparcamiento y aseo adaptados."}},
  "Biblioteca Pública de San Jorge":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:null,turistas:true,gratisDias:null,notas:"Sin confirmar accesibilidad física (no se encontró fuente oficial ni de terceros)."}},
  "Biblioteca Pública de Etxabakoitz":{acceso:{tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra."},accesibilidad:{sillaRuedas:null,turistas:true,gratisDias:null,notas:"Sin confirmar accesibilidad física (no se encontró fuente oficial ni de terceros)."}},
  "Biblioteca Universidad de Navarra · Central":{acceso:{tipo:"restringido",detalle:"Reservada a comunidad universitaria (UNAV, CIMA, CUN), antiguos alumnos con carné y usuarios con convenio. Un visitante externo debe ser invitado por un departamento y tramitar tarjeta: no es de acceso libre para público general."},accesibilidad:{sillaRuedas:true,turistas:false,gratisDias:null,notas:"Servicio de \"biblioteca accesible\" con atención personalizada y señalización Navilens. Planta 0: Sala Múltiple, de libre uso sin reserva (mesas individuales, sofás-cabina, trabajo en grupo). Planta -1: aula de ordenadores (24 puestos) y zonas colaborativas. Plantas 1-5: cabinas individuales y salas de investigación. Hay salas de silencio absoluto repartidas por el edificio (sin confirmar en qué plantas exactas)."}},
  "Biblioteca Universidad de Navarra · Ciencias":{acceso:{tipo:"restringido",detalle:"Misma política que el resto de bibliotecas UNAV: comunidad universitaria, antiguos alumnos con carné y usuarios con convenio."},accesibilidad:{sillaRuedas:null,turistas:false,gratisDias:null,notas:"Cuenta con la \"Sala Azul\": zona de libre uso, sin necesidad de reserva (confirmado por la propia biblioteca en sus canales oficiales). Dos salas de estudio (451 puestos), once salas de trabajo en grupo. Horario muy variable según calendario académico (cerrada gran parte de julio-agosto) — confirma fechas exactas en unav.edu antes de ir. Sin confirmar accesibilidad física ni una \"planta -1\" diferenciada en este edificio."}},
  "Biblioteca Universidad de Navarra · Facultades Eclesiásticas":{acceso:{tipo:"restringido",detalle:"Pensada principalmente para alumnado y profesorado de Teología, Derecho Canónico y Filosofía Eclesiástica, aunque no parece haber barrera estricta de entrada para el resto de la comunidad UNAV."},accesibilidad:{sillaRuedas:null,turistas:false,gratisDias:null,notas:"Conocida coloquialmente como \"Biblioteca de Teología\". Fondo especializado (~8.300 libros, +200 revistas). Horario detallado y accesibilidad física sin confirmar; coordenadas aproximadas (sin verificar con precisión)."}},
  "Biblioteca UPNA · Campus de Arrosadía":{acceso:{tipo:"libre",detalle:"Sala de lectura abierta al público general, EXCEPTO en época de exámenes (solo comunidad universitaria). El préstamo es solo para comunidad universitaria o convenios."},accesibilidad:{sillaRuedas:true,turistas:true,gratisDias:null,notas:"Entrada y aparcamiento accesibles. En época de exámenes se restringen los puestos de estudio a la comunidad universitaria."}}
};
// Nombres repetidos en los datos (p. ej. "Biblioteca Municipal Central" en 3 ciudades): se añade la ciudad,
// porque las sesiones guardan la biblioteca por nombre.
(function(){var c={};(window.BIBLIOTECAS_ES||[]).forEach(function(r){c[r.n]=(c[r.n]||0)+1;});
  var vistos={};(window.BIBLIOTECAS_ES||[]).forEach(function(r){if(c[r.n]>1&&r.c&&r.n.indexOf(r.c)===-1)r.n=r.n+" · "+r.c;
    if(vistos[r.n]){vistos[r.n]++;r.n=r.n+" ("+vistos[r.n]+")";}else vistos[r.n]=1;});})();
// Bibliotecas del resto de España: se añaden AL FINAL para no cambiar los índices de las de Navarra
// (los reportes de afluencia y la presencia de amigos guardan el índice). Sin horario verificado.
const N_NAVARRA=BIBLIOTECAS.length;
// Horario compacto del archivo de datos: {"L":[["09:00","21:00"]],...} -> formato interno semana(...)
function horarioDeDatos(o){
  if(!o)return null;
  function tr(lst){return (lst||[]).map(function(r){var a=r[0].split(":"),b=r[1].split(":");return [h(+a[0],+a[1]),h(+b[0],+b[1])];});}
  return semana(tr(o.L),tr(o.M),tr(o.X),tr(o.J),tr(o.V),tr(o.S),tr(o.D));
}
(window.BIBLIOTECAS_ES||[]).forEach(function(r){
  var b={nombre:r.n,lat:r.lat,lon:r.lon,dir:r.dir||"",tel:r.tel||"",web:r.web||"",rating:null,reviews:null,
    sinHorario:true,ciudad:r.c||"",provincia:r.p||"",tipoBib:r.t||"otra",
    tz:(r.p==="Las Palmas"||r.p==="Santa Cruz de Tenerife"||r.lat<30)?"Atlantic/Canary":null};
  if(r.h&&r.h.inv){
    b.sinHorario=false;b.horasInvierno=horarioDeDatos(r.h.inv);b.horasVerano=horarioDeDatos(r.h.ver)||b.horasInvierno;
    b.veranoDesde=r.h.vd||null;b.veranoHasta=r.h.vh||null;b.fuenteHorario=r.h.f||"";b.notaHorario=r.h.nota||"";b.verificadoHorario=r.h.fv||null;
  }
  BIBLIOTECAS.push(b);
});
/* ===== Temporada de exámenes (temporada-examenes.js): aperturas extraordinarias con fuente oficial =====
   Cada entrada válida (fechas AAAA-MM-DD, fuente https y fecha de comprobación) se engancha a su biblioteca
   por nombre exacto. Sin el archivo, EXAMENES queda vacío y nada cambia. */
function tramosDeTexto(lst){return (lst||[]).map(function(r){var a=r[0].split(":"),c=r[1].split(":");return [h(+a[0],+a[1]),h(+c[0],+c[1])];});}
var EXAMENES=(function(){
  var re=/^\d{4}-\d{2}-\d{2}$/,out=[],porNombre={};
  BIBLIOTECAS.forEach(function(b,i){porNombre[b.nombre]=i;});
  (Array.isArray(window.TEMPORADA_EXAMENES)?window.TEMPORADA_EXAMENES:[]).forEach(function(e){
    try{
      if(!e||!re.test(e.desde)||!re.test(e.hasta)||e.desde>e.hasta||!re.test(e.fv||"")||!/^https:\/\//.test(e.f||"")||!e.horario)return;
      var x={ciudad:e.ciudad||"",espacio:e.espacio||"",desde:e.desde,hasta:e.hasta,horario:String(e.horario),nota:e.nota||"",f:e.f,fv:e.fv,
        i:(e.bib&&porNombre[e.bib]!=null)?porNombre[e.bib]:-1,sem:null,dias:{},cerrado:[]};
      var b=x.i>=0?BIBLIOTECAS[x.i]:null;
      // el horario completo solo se aplica a bibliotecas que ya tienen horario verificado
      if(e.semana&&b&&!b.sinHorario){
        x.sem=horarioDeDatos(e.semana);
        Object.keys(e.dias||{}).forEach(function(k){if(re.test(k))x.dias[k]=tramosDeTexto(e.dias[k]);});
      }
      // los cierres con fuente valen aunque la entrada no traiga el horario completo (UMA, UAH: 25-12, 1-1, 6-1…)
      if(b&&!b.sinHorario)(e.cerrado||[]).forEach(function(c){if(c&&re.test(c[0])&&re.test(c[1]))x.cerrado.push(c);});
      out.push(x);
      if(b){(b._examen=b._examen||[]).push(x);if(x.sem||x.cerrado.length)b._examenSem=true;}
    }catch(err){}
  });
  return out;
})();
// Tramos del día "fecha" según la entrada, o null si la entrada no fija ese día.
function tramosExamen(e,fecha){
  if(!e.sem&&!e.cerrado.length)return null; var k=ymd(fecha); if(k<e.desde||k>e.hasta)return null;
  for(var c=0;c<e.cerrado.length;c++){if(k>=e.cerrado[c][0]&&k<=e.cerrado[c][1])return [];}
  if(!e.sem)return null;
  return e.dias[k]||e.sem[fecha.getDay()]||[];
}
// Semana que empieza en "fecha" (hoy y los 6 días siguientes) con los días del periodo de exámenes cambiados.
function conExamenes(b,base,fecha){
  var r=null;
  for(var k=0;k<7;k++){var d=new Date(fecha.getFullYear(),fecha.getMonth(),fecha.getDate()+k),t=null;
    for(var j=0;j<b._examen.length&&t===null;j++)t=tramosExamen(b._examen[j],d);
    if(t!==null){if(!r)r=base.slice();r[d.getDay()]=t;}}
  return r||base;
}
// Entrada vigente o que empieza en ≤ 30 días (las ya pasadas no se muestran).
const EX_PROXIMA_DIAS=30;
function exVentana(e,hoy,lim){return e.hasta>=hoy&&e.desde<=lim;}
function exLimites(){var n=new Date();return [ymd(n),ymd(new Date(n.getFullYear(),n.getMonth(),n.getDate()+EX_PROXIMA_DIAS))];}
function examenDeBib(b){
  if(!b||!b._examen)return null; var l=exLimites();
  for(var k=0;k<b._examen.length;k++){if(exVentana(b._examen[k],l[0],l[1]))return b._examen[k];}
  return null;
}
function hayTemporadaExamenes(){var l=exLimites();return EXAMENES.some(function(e){return e.i>=0&&exVentana(e,l[0],l[1]);});}
function fmtDiaMes(iso){var p=String(iso).split("-");return (+p[2])+" "+MESES[+p[1]-1].slice(0,3);}
function notaExamenHTML(b,compacta){
  var e=examenDeBib(b); if(!e)return "";
  var vig=e.desde<=ymd(new Date());
  var per=vig?"hasta el "+fmtDiaMes(e.hasta):"del "+fmtDiaMes(e.desde)+" al "+fmtDiaMes(e.hasta);
  return '<div class="ex-nota">📚 <b>Exámenes'+(vig?'':' · próximamente')+'</b> ('+per+'): '+escapeHTML(e.horario)+
    (e.nota&&!compacta?'. '+escapeHTML(e.nota):'')+' · <a target="_blank" rel="noopener" href="'+escapeHTML(e.f)+'">fuente</a>'+
    (compacta?'':' <span class="ex-fv">(comprobado el '+fmtDiaMes(e.fv)+')</span>')+'</div>';
}
BIBLIOTECAS.forEach(function(b,i){
  var info=ACCESO_INFO[b.nombre];
  if(info){b.acceso=info.acceso;b.accesibilidad=info.accesibilidad;return;}
  // Red de Bibliotecas Públicas de Navarra: la Ley Foral 32/2002 establece acceso libre en toda la red.
  // Se aplica por defecto a las bibliotecas municipales sin ficha investigada individualmente; el resto de
  // datos de accesibilidad física sí quedan como "sin confirmar" al no haberse verificado edificio por edificio.
  // Fuera de Navarra (BIBLIOTECAS_ES, desde N_NAVARRA) no rige la ley foral, tenga o no horario.
  if(i>=N_NAVARRA){
    // Ley 10/2007 de la lectura, art. 13: acceso libre y gratuito a los servicios básicos de las bibliotecas públicas.
    if(b.tipoBib==="publica")b.acceso={tipo:"libre",detalle:"Biblioteca pública: acceso libre y gratuito a los servicios básicos (Ley 10/2007 de la lectura). Sin ficha individual verificada."};
    else if(b.tipoBib==="universidad")b.acceso={tipo:"desconocido",detalle:"Biblioteca universitaria: el acceso suele estar limitado a su comunidad, sobre todo en exámenes. Consulta su web."};
    else b.acceso={tipo:"desconocido",detalle:"Consulta las condiciones en"+(/^https?:\/\//.test(b.web)?"":" la propia biblioteca")};
    b.acceso.web=true;
    b.accesibilidad={sillaRuedas:null,turistas:null,gratisDias:null,notas:"Sin confirmar"};
    return;
  }
  if(/^Biblioteca Pública/.test(b.nombre)){
    b.acceso={tipo:"libre",detalle:"Acceso libre y gratuito, como el resto de la red pública de Navarra (Ley Foral 32/2002). Sin ficha individual investigada para esta biblioteca."};
    b.accesibilidad={sillaRuedas:null,turistas:true,gratisDias:null,notas:"Sin confirmar accesibilidad física — dato no investigado individualmente para esta biblioteca."};
    return;
  }
  b.acceso={tipo:"desconocido",detalle:"Sin confirmar"};
  b.accesibilidad={sillaRuedas:null,turistas:null,gratisDias:null,notas:"Sin confirmar"};
});
// Aforo, coste y recursos disponibles: se investigan progresivamente. Solo se rellena lo que ya está
// respaldado por las fuentes citadas en ACCESO_INFO; lo demás queda "sin confirmar" — nunca se inventa
// un número de aforo ni una lista de recursos.
// Fuentes: pamplona.es (fichas de cada biblioteca y aviso municipal de 2018 sobre wifi y ordenadores
// gratuitos en toda la red de Pamplona), Diario de Navarra 02-03-2011 (400 puestos en la inauguración de la
// Biblioteca de Navarra), unav.edu (espacios y equipamiento), programa Civican otoño 2024.
// El aforo de la UPNA no se pone: las estadísticas del ministerio dan cifras distintas según el año.
const PAMPLONA_RED=["wifi","ordenadores"];
const EXTRA_INFO={
  "Biblioteca de Navarra":{gratuito:true,capacidad:400,recursos:["wifi","salas_grupo","ordenadores"]},
  "Biblioteca Pública San Francisco":{recursos:PAMPLONA_RED},
  "Biblioteca Pública Yamaguchi":{recursos:["wifi","ordenadores","impresora"]},
  "Biblioteca Pública de la Milagrosa":{recursos:PAMPLONA_RED},
  "Biblioteca Pública de Iturrama":{recursos:PAMPLONA_RED},
  "Biblioteca Pública de la Txantrea":{recursos:PAMPLONA_RED},
  "Biblioteca Pública de Mendillorri":{recursos:PAMPLONA_RED},
  "Biblioteca Pública de San Pedro":{recursos:PAMPLONA_RED},
  "Biblioteca Pública de San Jorge":{recursos:PAMPLONA_RED},
  "Biblioteca Pública de Etxabakoitz":{recursos:PAMPLONA_RED},
  "Biblioteca Civican":{gratuito:true,recursos:["cafeteria"]},
  "Biblioteca Universidad de Navarra · Central":{capacidad:349,recursos:["wifi","enchufes","salas_grupo","impresora","ordenadores","silencio"]},
  "Biblioteca Universidad de Navarra · Ciencias":{capacidad:451,recursos:["salas_grupo","impresora","ordenadores"]},
  "Biblioteca UPNA · Campus de Arrosadía":{gratuito:true,recursos:["wifi","ordenadores","salas_grupo"]}
};
BIBLIOTECAS.forEach(function(b){
  if(!b.tipoEspacio)b.tipoEspacio="biblioteca";
  var extra=EXTRA_INFO[b.nombre];
  b.capacidad=extra&&extra.capacidad!=null?extra.capacidad:null;
  b.gratuito=extra&&typeof extra.gratuito==="boolean"?extra.gratuito:null;
  // La ficha de acceso ya afirma "acceso libre y gratuito" (Ley Foral 32/2002 en la red pública).
  if(b.gratuito===null&&b.acceso&&b.acceso.tipo==="libre"&&/gratuit/i.test(b.acceso.detalle||""))b.gratuito=true;
  b.recursos=extra&&extra.recursos?extra.recursos:[];
});
function fmtHoras(min){const hh=Math.floor(min/60),mm=min%60;return hh+":"+String(mm).padStart(2,"0");}
// Hora "de reloj" en la biblioteca: las de Canarias van una hora por detrás de la península.
// Devuelve un Date cuyos getHours()/getDay() son la hora local de la biblioteca.
var _deltaTz={};
// Canarias: UTC+0 en invierno y UTC+1 en verano, con el cambio de hora de la UE (último domingo de marzo
// y de octubre a la 01:00 UTC). Se calcula a mano porque crear un Intl.DateTimeFormat con zona horaria
// cuesta decenas de ms en el primer uso, justo al arrancar la app.
function ultimoDomingoUTC(y,m){var d=new Date(Date.UTC(y,m+1,0,1));d.setUTCDate(d.getUTCDate()-d.getUTCDay());return d.getTime();}
function offsetCanariasMin(ms){var y=new Date(ms).getUTCFullYear();return (ms>=ultimoDomingoUTC(y,2)&&ms<ultimoDomingoUTC(y,9))?60:0;}
function deltaTz(tz){
  if(!tz)return 0;
  if(tz==="Atlantic/Canary"){
    // el desfase local se mide en el instante resultante (importa si el móvil cambia de hora con otras reglas)
    var n=Date.now(),oc=offsetCanariasMin(n),d=(oc+new Date(n).getTimezoneOffset())*60000;
    return (oc+new Date(n+d).getTimezoneOffset())*60000;}
  var k=tz+"|"+Math.floor(Date.now()/600000); if(_deltaTz[k]!=null)return _deltaTz[k];
  var v=0;
  try{var now=new Date(),p={};new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).formatToParts(now).forEach(function(x){p[x.type]=x.value;});
    var wall=new Date(+p.year,+p.month-1,+p.day,+p.hour,+p.minute); v=Math.round((wall-now)/60000)*60000;}catch(e){}
  _deltaTz[k]=v; return v;
}
function ahoraEn(b){return new Date(Date.now()+deltaTz(b&&b.tz));}
// Con "fecha" (hora de reloj en la biblioteca) dice si estará abierta entonces: temporada y exámenes de esa fecha.
function estadoBib(b,fecha){const now=fecha||ahoraEn(b),d=now.getDay(),m=now.getHours()*60+now.getMinutes();
  const tr=horarioVigente(b,fecha)[d]||[];for(var k=0;k<tr.length;k++){if(m>=tr[k][0]&&m<tr[k][1])return true;}return false;}

/* ===== CÓDIGO BAJO DEMANDA (app-extra.js) =====
   Las ventanas y acciones que solo se usan al pulsar un botón (denunciar/bloquear, reportar un horario,
   añadir préstamo/evento/meta, avisos, sugerencias, imágenes para stories con canvas, resumen «Wrapped»,
   bienvenida de la 1.ª visita y la diaria, sala de estudio en grupo, hilo de comentarios, tienda, tips,
   historias, modo foco, «Sesión terminada», ventana de un día de la agenda, ficha de una biblioteca,
   rezar, reacciones, añadir amigo, cerrar sesión, bosques de amigos, compartir dónde estudias…)
   viven en app-extra.js para que app.js pese menos y el primer pintado en móvil sea más rápido.
   Cada nombre de EXTRA_FUNCS es aquí un «stub»: al llamarlo carga app-extra.js una sola vez (que
   redefine la función de verdad con el mismo nombre global) y la ejecuta con los mismos argumentos.
   Además se precarga en un momento libre tras abrir la app, así al pulsar ya suele estar listo
   (y navigator.share() conserva el gesto del usuario). El service worker lo guarda para usarlo offline. */
var EXTRA_FUNCS=[
  "ugcMenu",
  "desbloquearUsuario",
  "abrirBloqueados",
  "postBlog",
  "enviarSugerencia",
  "cambiarNombre",
  "deleteAccount",
  "compartirSemana",
  "confirmarHorario",
  "reportarHorario",
  "openGoalModal",
  "openLoanModal",
  "openEventModal",
  "abrirAvisos",
  "compartirBosque",
  "compartirSesionStory",
  "compartirStoryDia",
  "abrirResumenSemanal",
  "compartirSemanaPasada",
  "onboarding",
  "createStudyRoom",
  "joinStudyRoom",
  "leaveStudyRoom",
  "loadRoomMembers",
  "pintarSalaActiva",
  "postComment",
  "deleteComment",
  // 2026-10-27 (2.ª tanda): tienda, cofre, racha, historias, tips, modo foco, «Sesión terminada»,
  // editar sesión, ventana de un día de la agenda y ocupación habitual
  "abrirTienda",
  "comprarEspecie",
  "usarEspecie",
  "abrirCofre",
  "abrirRacha",
  "abrirStory",
  "abrirStoryMia",
  "mostrarStory",
  "abrirTips",
  "abrirFoco",
  "pedirValoracion",
  "editarSesion",
  "openDayModal",
  "showOccHistory",
  "mostrarHitoBosque",
  // 2026-11-13 (3.ª tanda): ficha de una biblioteca, rezar, añadir amigo, reacciones, cerrar sesión,
  // bosques de amigos y compartir dónde estudias
  "openBibDetailModal",
  "pintarConfirmaciones",
  "prayForExam",
  "socialAddFriendFromInput",
  "reaccionar",
  "logout",
  "abrirBosquesAmigos",
  "verBosqueAmigo",
  "compartirEstado"];
var _extraP=null;
function cargarExtra(){
  if(!_extraP)_extraP=new Promise(function(ok,ko){
    var s=document.createElement("script");s.src="app-extra.js";s.async=true;
    s.onload=ok;s.onerror=function(){_extraP=null;s.remove();ko(new Error("app-extra.js"));};
    document.head.appendChild(s);
  });
  return _extraP;
}
EXTRA_FUNCS.forEach(function(n){
  var stub=window[n]=function(){
    var t=this,a=arguments;
    return cargarExtra().then(function(){
      if(window[n]===stub)throw new Error("Falta "+n+" en app-extra.js");
      return window[n].apply(t,a);
    },function(){showToast("Sin conexión: no se pudo abrir. Inténtalo de nuevo");});
  };
});
window.addEventListener("load",function(){
  if(navigator.connection&&navigator.connection.saveData)return;
  var ya=function(){cargarExtra().catch(function(){});};
  setTimeout(function(){if(window.requestIdleCallback)requestIdleCallback(ya,{timeout:4000});else ya();},2500);
});

/* ===================== ALMACENAMIENTO ===================== */
const DB_USERS="bpna_users";
const SESSION_KEY="bpna_session";
// MVP de afluencia: en esta versión HTML estática se guarda en este navegador.
// Para verlo entre todos los usuarios, cambia estas funciones a Firebase/Supabase/API propia.
const DB_OCC="bpna_occ_reports";
const OCC_TTL_MIN=60;

// ===== CONFIGURACIÓN SUPABASE PARA AMIGOS / EVENTOS COMPARTIDOS =====
// 1) Crea un proyecto en Supabase.
// 2) Ejecuta el archivo supabase/supabase_social.sql que te paso junto a este index.
// 3) Pega aquí tu Project URL y tu anon/publishable key.
// Con estos valores de ejemplo, la app seguirá funcionando, pero la parte social no sincronizará entre dispositivos.
const SUPABASE_URL="https://jmqqfugqoeqihjgjcbhu.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_1iosUmxRfDEWl-KjHm4F1Q_aceAX01t";
let SB=null;
let SOCIAL={user:null,profile:null,friends:[],requests:[],sent:[],events:[],presence:[],friendMarkers:[],timer:null,prayerCounts:{},prayedByMe:{},room:null,roomMembers:[],friendSessions:[],kudosCounts:{},kudosByMe:{},leaderboard:[],
  comments:{},commentsOpen:{},commentDrafts:{},commentsOk:true,myCommentsAt:0,
  reacts:{},reactsMine:{},reactsOk:true,
  blocked:{},blogPosts:[],eventsAll:[],presenceAll:[]};
var feedTab="mia";
// Claves puestas (la librería puede no estar cargada todavía)
function socialKeysOk(){return SUPABASE_URL.indexOf("https://")===0 && !!SUPABASE_ANON_KEY && SUPABASE_ANON_KEY.indexOf("PEGA_AQUI")===-1;}
// Supabase (~45 KB comprimido) se descarga solo cuando hace falta: la mayoría entra sin cuenta.
var _sbCarga=null;
function cargarSupabase(){
  if(typeof window.supabase!=="undefined")return Promise.resolve(true);
  if(!socialKeysOk())return Promise.resolve(false);
  if(_sbCarga)return _sbCarga;
  _sbCarga=new Promise(function(res){
    var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
    s.onload=function(){res(true);};s.onerror=function(){_sbCarga=null;res(false);};document.head.appendChild(s);
  });
  return _sbCarga;
}
// ¿Quedó guardada una sesión de Supabase en este navegador? (clave sb-<proyecto>-auth-token)
function haySesionNube(){try{for(var i=0;i<localStorage.length;i++){if(/^sb-.+-auth-token$/.test(localStorage.key(i)||""))return true;}}catch(e){}return false;}
function socialConfigured(){return SUPABASE_URL.indexOf("https://")===0 && SUPABASE_ANON_KEY && SUPABASE_ANON_KEY.indexOf("PEGA_AQUI")===-1 && typeof window.supabase!=="undefined";}
function socialClient(){if(!socialConfigured())return null;if(!SB)SB=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);return SB;}
function loadJSON(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch(e){return def;}}
function saveJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function hashPass(s){var hsh=5381;for(var i=0;i<s.length;i++){hsh=((hsh<<5)+hsh)+s.charCodeAt(i);hsh=hsh&hsh;}return String(hsh);}
function userKey(email){return "bpna_data_"+email.toLowerCase();}
function dataDefault(){return {sessions:[],events:{},loans:[],goalMin:240,goalPeriod:"day",fav:[],geoCheck:false,sharePresence:false,invisible:false,occ:{},acadEvents:[],offeringText:"",
  streakFreezes:0,usedFreezeDates:[],lastFreezeEarnedAtStreak:0,badges:{}};}
function genId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}

/* ===================== BRAIN: capa única de guardado local =====================
   Todo lo que la app recuerda pasa por aquí. Nada sale a internet: son solo
   claves de localStorage en este navegador, leídas/escritas via loadJSON/saveJSON. */
const Brain={
  getUsers:function(){return loadJSON(DB_USERS,{});},
  saveUsers:function(users){saveJSON(DB_USERS,users);},
  getSession:function(){return loadJSON(SESSION_KEY,null);},
  setSession:function(email){saveJSON(SESSION_KEY,email);},
  clearSession:function(){localStorage.removeItem(SESSION_KEY);},
  getUserData:function(email){return loadJSON(userKey(email),dataDefault());},
  saveUserData:function(email,data){saveJSON(userKey(email),data);},
  getOccupancy:function(){return loadJSON(DB_OCC,{});},
  saveOccupancy:function(all){saveJSON(DB_OCC,all);},
  getNotifDay:function(email){return loadJSON("bpna_notifday_"+email,null);},
  setNotifDay:function(email,dayKey){saveJSON("bpna_notifday_"+email,dayKey);},
  getLastPrayerCheck:function(email){return loadJSON("bpna_prayercheck_"+email,null);},
  setLastPrayerCheck:function(email,iso){saveJSON("bpna_prayercheck_"+email,iso);}
};

let CURRENT=null;   // email
let DATA=null;      // datos del usuario actual
function loadUserData(){DATA=Brain.getUserData(CURRENT);
  if(!DATA.events)DATA.events={}; if(!DATA.sessions)DATA.sessions=[]; if(!DATA.loans)DATA.loans=[];
  if(!DATA.goalMin)DATA.goalMin=240; if(typeof DATA.geoCheck!=="boolean")DATA.geoCheck=false; if(typeof DATA.sharePresence!=="boolean")DATA.sharePresence=false; if(typeof DATA.invisible!=="boolean")DATA.invisible=false; if(!DATA.occ)DATA.occ={}; if(!DATA.acadEvents)DATA.acadEvents=[];
  if(DATA.goalPeriod!=="day"&&DATA.goalPeriod!=="week")DATA.goalPeriod="day"; if(typeof DATA.offeringText!=="string")DATA.offeringText="";
  if(typeof DATA.streakFreezes!=="number")DATA.streakFreezes=0; if(!DATA.usedFreezeDates)DATA.usedFreezeDates=[];
  if(typeof DATA.lastFreezeEarnedAtStreak!=="number")DATA.lastFreezeEarnedAtStreak=0; if(!DATA.badges||typeof DATA.badges!=="object"||Array.isArray(DATA.badges))DATA.badges={};
  // favoritas: array de nombres de biblioteca (el nombre es único y es lo que ya guardan sesiones y préstamos)
  if(!Array.isArray(DATA.fav))DATA.fav=(typeof DATA.fav==="string"&&DATA.fav)?[DATA.fav]:[];
  DATA.fav=DATA.fav.filter(function(n,k,arr){return typeof n==="string"&&arr.indexOf(n)===k;});}
function saveUserData(){Brain.saveUserData(CURRENT,DATA);}



/* ===================== SUPABASE SOCIAL: AMIGOS, PRESENCIA Y EVENTOS ===================== */
function socialInitial(name){return escapeHTML(String(name||"?").trim().charAt(0).toUpperCase()||"?");}
function socialNameById(id){
  var f=SOCIAL.friends.filter(function(x){return x.profile&&x.profile.id===id;})[0];
  if(f&&f.profile)return f.profile.name||"Amigo";
  if(SOCIAL.profile&&SOCIAL.profile.id===id)return SOCIAL.profile.name||"Tú";
  return "Amigo";
}
async function socialEnsureProfile(user,name,email){
  var sb=socialClient(); if(!sb||!user)return;
  SOCIAL.user=user;
  var got=await sb.from("profiles").select("id,name,friend_code").eq("id",user.id).maybeSingle();
  if(got.error && got.error.code!=="PGRST116"){console.warn(got.error);return;}
  var prof=got.data;
  if(!prof){
    var ins=await sb.from("profiles").insert({id:user.id,name:name||((email||user.email||"").split("@")[0])}).select("id,name,friend_code").single();
    if(ins.error){console.warn(ins.error);return;}
    prof=ins.data;
  }else if(name && prof.name!==name){
    var upd=await sb.from("profiles").update({name:name}).eq("id",user.id).select("id,name,friend_code").single();
    if(!upd.error)prof=upd.data;
  }
  SOCIAL.profile=prof;
}
async function socialInitAfterLogin(){
  var sb=socialClient();
  if(!sb){socialRenderPanel();return;}
  try{
    var sess=await sb.auth.getSession();
    var user=sess.data.session&&sess.data.session.user;
    if(!user){socialRenderPanel();return;}
    var users=Brain.getUsers(), name=(users[CURRENT]&&users[CURRENT].name)||(user.user_metadata&&user.user_metadata.name)||user.email.split("@")[0];
    await socialEnsureProfile(user,name,user.email);
    recuperarSala();
    socialReenviarPendientes();
    await socialLoadBlocks();
    await socialRefreshAll();
    await socialCheckNewPrayers();socialCheckNewKudos();
    await loadOccupancyCloud();refreshOccUI();
    if(SOCIAL.timer)clearInterval(SOCIAL.timer);
    SOCIAL.timer=setInterval(function(){
      socialHeartbeat();socialRefreshAll();socialCheckNewPrayers();socialCheckNewKudos();
      if(SOCIAL.room){loadRoomMembers().then(renderStudyRoom);}
      if(feedTab==="amigos"){socialLoadFriendSessions().then(socialLoadKudos).then(socialLoadReactions).then(socialLoadFriendComments).then(renderSessionFeed);}
      else{SOCIAL.myCommentsAt=0;renderSessionFeed();}
      loadOccupancyCloud().then(function(){refreshOccUI();});
    },45000);
  }catch(e){console.warn(e);socialRenderPanel("No he podido cargar Supabase: "+(e.message||e));}
}
// Avisa cuando un amigo empieza a estudiar (no en la primera carga, para no avisar de todo lo que ya había).
var PRESENCIA_VISTA=null;
function avisarAmigosQueEmpiezan(){
  var ahora={};
  (SOCIAL.presence||[]).forEach(function(p){if(p.started_at&&p.bib_index>=0)ahora[p.user_id+"|"+p.started_at]=p;});
  if(PRESENCIA_VISTA){
    Object.keys(ahora).forEach(function(k){
      if(PRESENCIA_VISTA[k])return;
      var p=ahora[k], b=BIBLIOTECAS[p.bib_index];
      if(b&&Date.now()-new Date(p.started_at).getTime()<15*60000)notificar("📚 "+socialNameById(p.user_id)+" ha empezado a estudiar en "+cortoNombre(b.nombre));
    });
  }
  PRESENCIA_VISTA=ahora;
}
async function socialRefreshAll(){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  await socialLoadFriends();
  await socialLoadPresence();
  avisarAmigosQueEmpiezan();
  await socialLoadFriendEvents();
  await socialLoadPrayerCounts();
  await socialLoadFriendSessions(); // las historias de amigos salen de aquí (antes, solo al abrir Estudio → «Amigos»)
  socialRenderPanel();
  socialRenderFriendEvents();
  renderStories();renderAmigosAhora();renderExamChip();
  socialRenderFriendMarkers();
  if(DATA)renderCal();else renderCalFriendExams();
}
/* ===== REZAR POR UN EXAMEN ===== */
// Recuento de rezos de los exámenes de tus amigos y de los tuyos. La tabla prayers solo deja leer a quien
// rezó y al dueño del examen, así que el total para los amigos sale de la función prayer_counts (SQL
// «REZOS VISIBLES PARA AMIGOS»). Si aún no se ha ejecutado, se usa la consulta antigua (solo ves los tuyos).
function misExamenesCompartidos(){
  var ids=[];if(!DATA||!DATA.events)return ids;var hoy=ymd();
  Object.keys(DATA.events).forEach(function(k){if(k<hoy)return;(DATA.events[k]||[]).forEach(function(ev){if(ev.type==="examen"&&ev.shared&&ev.id)ids.push(ev.id);});});
  return ids;
}
async function socialLoadPrayerCounts(){
  var sb=socialClient(); if(!sb||!SOCIAL.user){SOCIAL.prayerCounts={};SOCIAL.prayedByMe={};return;}
  var examIds=SOCIAL.events.filter(function(e){return e.type==="examen";}).map(function(e){return e.local_id;}).concat(misExamenesCompartidos());
  if(!examIds.length){SOCIAL.prayerCounts={};SOCIAL.prayedByMe={};return;}
  var owners=[SOCIAL.user.id].concat(SOCIAL.friends.map(function(f){return f.profile.id;}));
  var counts={},mine={};
  var rpc=SOCIAL.prayerRpcMissing?null:await sb.rpc("prayer_counts",{p_owner_ids:owners});
  if(rpc&&!rpc.error&&rpc.data){
    rpc.data.forEach(function(r){counts[r.event_local_id]=Number(r.n)||0;if(r.prayed_by_me)mine[r.event_local_id]=true;});
  }else{
    if(rpc&&rpc.error)SOCIAL.prayerRpcMissing=true;
    var res=await sb.from("prayers").select("event_local_id,prayed_by_id").in("event_local_id",examIds);
    if(!res.error&&res.data)res.data.forEach(function(r){
      counts[r.event_local_id]=(counts[r.event_local_id]||0)+1;
      if(r.prayed_by_id===SOCIAL.user.id)mine[r.event_local_id]=true;
    });
  }
  SOCIAL.prayerCounts=counts;SOCIAL.prayedByMe=mine;
}
// Botón de rezar con el recuento a la vista (lo ven todos los amigos del dueño del examen).
function prayButtonHTML(ev,cls){
  var n=SOCIAL.prayerCounts[ev.local_id]||0, ya=!!SOCIAL.prayedByMe[ev.local_id];
  return '<button class="extra pray-btn'+(ya?' on':'')+(cls?' '+cls:'')+'" '+(ya?'disabled ':'')+'onclick="event.stopPropagation();prayForExam('+jsArg(ev.local_id)+','+jsArg(ev.owner_id)+','+jsArg(ev.title)+',this)">'+
    '<span class="pray-ic">🙏</span><span class="pray-lbl">'+(ya?'Rezaste':'Rezar')+'</span><span class="pray-n">'+n+'</span></button>';
}
// Recuento en tus propios exámenes compartidos: "3 amigos han rezado por ti".
function prayCountMine(localId){
  var n=SOCIAL.prayerCounts[localId]||0; if(!n)return "";
  return ' <span class="extra pray-mine">🙏 '+n+' '+(n===1?'rezo':'rezos')+'</span>';
}
async function socialCheckNewPrayers(){
  var sb=socialClient(); if(!sb||!SOCIAL.user||!CURRENT)return;
  var since=Brain.getLastPrayerCheck(CURRENT)||new Date(Date.now()-86400000).toISOString();
  var res=await sb.from("prayers").select("*").eq("event_owner_id",SOCIAL.user.id).gt("created_at",since).order("created_at",{ascending:true});
  if(res.error||!res.data||!res.data.length)return;
  res.data.forEach(function(p){
    showToast("🙏 "+(p.prayed_by_name||"Alguien")+" ha rezado por tu examen de "+p.event_title);
    try{ if("Notification" in window && Notification.permission==="granted") new Notification("Bibliomapa",{body:(p.prayed_by_name||"Alguien")+" ha rezado por tu examen de "+p.event_title}); }catch(e){}
  });
  Brain.setLastPrayerCheck(CURRENT,res.data[res.data.length-1].created_at);
}
// Kudos que te han dado (probador 25-12): como los rezos, un aviso al abrir la app y cada 45 s; antes no llegaban a nadie.
async function socialCheckNewKudos(){
  var sb=socialClient(); if(!sb||!SOCIAL.user||!CURRENT)return;
  var clave="bpna_kudoscheck_"+CURRENT, since=loadJSON(clave,null)||new Date(Date.now()-86400000).toISOString();
  var res=await sb.from("kudos").select("session_local_id,giver_id,giver_name,created_at").eq("session_owner_id",SOCIAL.user.id).gt("created_at",since).order("created_at",{ascending:true});
  if(res.error||!res.data||!res.data.length)return;
  saveJSON(clave,res.data[res.data.length-1].created_at);
  var filas=res.data.filter(function(r){return r.giver_id!==SOCIAL.user.id&&!isBlocked(r.giver_id);}); if(!filas.length)return;
  var nom=[...new Set(filas.map(function(r){return r.giver_name||"Alguien";}))];
  var s=DATA&&DATA.sessions.filter(function(x){return x.id===filas[filas.length-1].session_local_id;})[0];
  var txt=(nom.length>2?nom.slice(0,2).join(", ")+" y "+(nom.length-2)+" más":nom.join(" y "))+(nom.length>1?" te han":" te ha")+" dado kudos"+(s?" por tus "+hMin(s.min):"");
  showToast("👏 "+txt);
  try{ if("Notification" in window && Notification.permission==="granted") new Notification("Bibliomapa",{body:txt}); }catch(e){}
}
// Agenda: eventos que tus amigos comparten (exámenes, tareas y otros). Siempre visible, con un aviso
// de qué falta (cuenta, amigos) cuando todavía no hay nada que enseñar.
function renderCalFriendExams(){
  var list=$("friendCalList"); if(!list)return;
  if(!SOCIAL.user){
    list.innerHTML='<div class="empty-note" style="margin-bottom:10px">Aquí verás los exámenes y entregas que compartan tus amigos.'+(socialKeysOk()?' Necesitas una cuenta (gratis y opcional) para añadir amigos.':'')+'</div>'+
      (socialKeysOk()?'<div style="text-align:center"><button class="btn sm" onclick="abrirLogin(\'reg\')">Crear cuenta</button></div>':'');
    return;
  }
  if(!SOCIAL.friends.length){
    list.innerHTML='<div class="empty-note" style="margin-bottom:10px">Todavía no tienes amigos en la app. Añádelos con su código y verás aquí su calendario.</div><div style="text-align:center"><button class="btn sm" onclick="goView(\'friends\')">Añadir amigos</button></div>';
    return;
  }
  if(!SOCIAL.events.length){
    list.innerHTML='<div class="empty-note">Tus amigos no han compartido exámenes ni tareas próximas. Al añadir un evento, marca «Compartir con mis amigos» para que ellos vean el tuyo.</div>';
    return;
  }
  var DS=["dom","lun","mar","mié","jue","vie","sáb"],TIPO={examen:"Examen",tarea:"Tarea",otro:"Otro"};
  var hoy=new Date();hoy.setHours(0,0,0,0);
  list.innerHTML=SOCIAL.events.map(function(ev){
    var t=TIPO[ev.type]?ev.type:"otro", d=new Date(ev.date+"T00:00:00"), dias=Math.round((d-hoy)/86400000);
    var cuando=dias<=0?"Hoy":dias===1?"Mañana":"En "+dias+" días";
    var pray=t==="examen"?prayButtonHTML(ev):"";
    return '<div class="prox-item ev-'+t+'-txt" onclick="calRef=new Date('+jsArg(ev.date+"T00:00:00")+');renderCal();openDayModal('+jsArg(ev.date)+')"><div class="pd"><b>'+d.getDate()+'</b><small>'+DS[d.getDay()]+'</small></div>'+
      '<div class="pt"><b>'+escapeHTML(ev.title)+'</b><small>'+escapeHTML(socialNameById(ev.owner_id))+' · '+TIPO[t]+' · '+cuando+(ev.time?' · '+escapeHTML(ev.time):'')+'</small></div>'+pray+'</div>';
  }).join("");
}
function eventosAmigosDe(key){return (SOCIAL.events||[]).filter(function(e){return e.date===key;});}
function diaAmigosHTML(key){
  return eventosAmigosDe(key).map(function(ev){
    return '<div class="ev-item"><span class="tag amigo"></span><div class="et"><b>'+escapeHTML(ev.title)+'</b><small>De '+escapeHTML(socialNameById(ev.owner_id))+' · '+escapeHTML(ev.type||"otro")+'</small></div>'+(ev.type==="examen"?prayButtonHTML(ev,"sm"):'')+'</div>';
  }).join("");
}
function refrescarDiaAmigos(key){var el=$("dayFriendEvs");if(el)el.innerHTML=diaAmigosHTML(key);}
/* ===== DENUNCIAR Y BLOQUEAR (política de contenido generado por usuarios de Google Play) =====
   Tablas content_reports y user_blocks (ver supabase/supabase_social.sql). Si content_reports aún no existe,
   la denuncia se guarda en el buzón feedback para no perderla. Los bloqueos se guardan en user_blocks
   y en caché local (bpna_blocks_<id>); si la tabla falta, se quedan en local y se reintentan al entrar. */
function isBlocked(id){return !!(id&&SOCIAL.blocked&&SOCIAL.blocked[id]);}
function filterBlocked(arr,key){return (arr||[]).filter(function(x){return !isBlocked(x&&x[key]);});}
function blocksKey(){return "bpna_blocks_"+(SOCIAL.user?SOCIAL.user.id:"");}
function blocksSave(){if(SOCIAL.user)saveJSON(blocksKey(),SOCIAL.blocked);}
function tableMissing(res,name){
  var e=res&&res.error; if(!e)return false;
  return res.status===404||e.code==="42P01"||e.code==="PGRST205"||(new RegExp(name).test(e.message||"")&&/(does not exist|schema cache)/.test(e.message||""));
}
async function socialLoadBlocks(){
  SOCIAL.blocked=SOCIAL.user?(loadJSON(blocksKey(),{})||{}):{};
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  var res=await sb.from("user_blocks").select("blocked_id").eq("blocker_id",SOCIAL.user.id);
  if(res.error)return; // tabla sin crear o sin red: nos quedamos con la caché local
  var antes=SOCIAL.blocked, nuevo={}, faltan=[];
  (res.data||[]).forEach(function(r){nuevo[r.blocked_id]={name:(antes[r.blocked_id]&&antes[r.blocked_id].name)||""};if(!nuevo[r.blocked_id].name)faltan.push(r.blocked_id);});
  // bloqueos hechos sin conexión o antes de crear la tabla: se suben ahora
  Object.keys(antes).forEach(function(id){
    if(nuevo[id]||!antes[id].pend)return;
    nuevo[id]=antes[id];
    sb.from("user_blocks").insert({blocker_id:SOCIAL.user.id,blocked_id:id}).then(function(r){if(!r.error||r.error.code==="23505"){if(SOCIAL.blocked[id]){delete SOCIAL.blocked[id].pend;blocksSave();}}});
    if(typeof cortarAmistad==="function")cortarAmistad(id);
  });
  if(faltan.length){var pr=await sb.from("profiles").select("id,name").in("id",faltan);if(!pr.error)(pr.data||[]).forEach(function(p){if(nuevo[p.id])nuevo[p.id].name=p.name||"";});}
  SOCIAL.blocked=nuevo;blocksSave();
}
// Vuelve a pintar todo lo social con el filtro de bloqueos actual (sin pedir nada a la red).
function applyBlocks(){
  SOCIAL.events=filterBlocked(SOCIAL.eventsAll,"owner_id");
  SOCIAL.presence=presenciasVisibles(SOCIAL.presenceAll);
  renderBlogList();
  try{socialRenderPanel();}catch(e){}
  socialRenderFriendEvents();socialRenderFriendMarkers();
  computeLeaderboard();renderLeaderboard();
  renderStudyRoom();
  if(DATA){renderCal();renderSessionFeed(true);}else renderCalFriendExams();
}
function ugcMoreBtn(type,id,ownerId,name){
  if(!ownerId)return "";
  return '<button class="ugc-more" title="Más opciones" aria-label="Más opciones" onclick="event.stopPropagation();ugcMenu('+jsArg(type)+','+jsArg(id)+','+jsArg(ownerId)+','+jsArg(name||"")+')">⋯</button>';
}
/* ===== BLOG DE LECTURAS (público entre usuarios de la app) ===== */
function timeAgo(iso){
  var s=Math.max(1,Math.round((Date.now()-new Date(iso).getTime())/1000));
  if(s<60)return "hace un momento";
  var m=Math.round(s/60);if(m<60)return "hace "+m+" min";
  var h=Math.round(m/60);if(h<24)return "hace "+h+" h";
  var d=Math.round(h/24);return "hace "+d+" d";
}
async function renderBlog(){
  var note=$("blogNote"),list=$("blogList"); if(!note||!list)return;
  await cargarSupabase();
  var sb=socialClient();
  if(!sb){
    note.classList.remove("hidden");
    note.innerHTML='Modo local: pega tus claves de <b>Supabase</b> en <code>SUPABASE_URL</code> y <code>SUPABASE_ANON_KEY</code> para que tu blog sea público y lo lean otros usuarios.';
    list.innerHTML='<div class="empty-note">Configura Supabase para ver y publicar en el blog</div>';
    return;
  }
  note.classList.add("hidden");
  list.innerHTML='<div class="empty-note">Cargando…</div>';
  var res=await sb.from("book_posts").select("*").order("created_at",{ascending:false}).limit(50);
  if(res.error){list.innerHTML='<div class="empty-note">No se pudo cargar el blog</div>';return;}
  SOCIAL.blogPosts=res.data||[];
  renderBlogList();
}
function renderBlogList(){
  var list=$("blogList"); if(!list)return;
  var posts=filterBlocked(SOCIAL.blogPosts,"user_id");
  if(!posts.length){list.innerHTML='<div class="empty-note">'+(SOCIAL.blogPosts.length?'No hay publicaciones que mostrar (las de usuarios bloqueados están ocultas)':'Nadie ha publicado todavía. ¡Sé el primero!')+'</div>';return;}
  var me=SOCIAL.user&&SOCIAL.user.id;
  var bookSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5c2-1.5 5-2 7-1v14c-2-1-5-.5-7 1V5z"/><path d="M22 5c-2-1.5-5-2-7-1v14c2-1 5-.5 7 1V5z"/></svg>';
  list.innerHTML=posts.map(function(p){
    return '<div class="book-post">'+
      '<div class="bp-head"><div class="avatar" style="width:34px;height:34px;font-size:var(--fs-base);flex-shrink:0">'+socialInitial(p.author_name)+'</div>'+
      '<div class="bp-who"><b>'+escapeHTML(p.author_name||"Alguien")+'</b><small>'+timeAgo(p.created_at)+'</small></div>'+
      (p.user_id!==me?ugcMoreBtn("book_post",p.id,p.user_id,p.author_name):'')+'</div>'+
      '<div class="bp-title"><span class="bp-icon">'+bookSvg+'</span>'+escapeHTML(p.book_title)+'</div>'+
      '<div class="bp-comment">'+escapeHTML(p.comment)+'</div></div>';
  }).join("");
}
async function socialLoadFriends(){
  var sb=socialClient(), me=SOCIAL.user.id; if(!sb)return;
  var fs=await sb.from("friendships").select("*").or("requester_id.eq."+me+",addressee_id.eq."+me).order("created_at",{ascending:false});
  if(fs.error){console.warn(fs.error);return;}
  var rows=fs.data||[];
  // amistades o solicitudes con alguien bloqueado (bloqueado antes de que bloquear rompiera la amistad, o que vuelve a pedirla): fuera
  rows=rows.filter(function(r){var o=r.requester_id===me?r.addressee_id:r.requester_id;if(!isBlocked(o))return true;if(typeof cortarAmistad==="function")cortarAmistad(o,true);return false;});
  var ids=[]; rows.forEach(function(r){ids.push(r.requester_id===me?r.addressee_id:r.requester_id);});
  ids=[...new Set(ids)];
  var profs=[];
  if(ids.length){var pr=await sb.from("profiles").select("id,name,friend_code").in("id",ids); if(!pr.error)profs=pr.data||[];}
  function prof(id){return profs.filter(function(p){return p.id===id;})[0]||{id:id,name:"Amigo"};}
  SOCIAL.friends=rows.filter(function(r){return r.status==="accepted";}).map(function(r){var oid=r.requester_id===me?r.addressee_id:r.requester_id;return {row:r,profile:prof(oid)};});
  SOCIAL.requests=rows.filter(function(r){return r.status==="pending"&&r.addressee_id===me;}).map(function(r){return {row:r,profile:prof(r.requester_id)};});
  SOCIAL.sent=rows.filter(function(r){return r.status==="pending"&&r.requester_id===me;}).map(function(r){return {row:r,profile:prof(r.addressee_id)};});
}
async function socialAcceptFriend(id){
  var sb=socialClient(); if(!sb)return;
  var r=await sb.from("friendships").update({status:"accepted"}).eq("id",id).eq("addressee_id",SOCIAL.user.id);
  if(r.error)showToast("No se pudo aceptar"); else{showToast("Amigo añadido");socialRefreshAll();}
}
async function socialRejectFriend(id){
  var sb=socialClient(); if(!sb)return;
  var r=await sb.from("friendships").delete().eq("id",id);
  if(r.error)showToast("No se pudo borrar"); else{showToast("Solicitud eliminada");socialRefreshAll();}
}
async function socialHeartbeat(){
  var sb=socialClient(); if(!sb||!SOCIAL.user||!DATA)return;
  // started_at/bib_index se envían siempre: el upsert solo toca las columnas enviadas y, si no, quedaba
  // el valor viejo y la sala seguía mostrando a alguien que ya había terminado.
  // Privacidad: solo se envía el índice de la biblioteca de la lista, nunca coordenadas.
  var payload={user_id:SOCIAL.user.id,sharing:false,room_code:SOCIAL.room?SOCIAL.room.code:null,updated_at:new Date().toISOString(),started_at:null,bib_index:null};
  var comparte=presenciaPermitida();
  if(comparte){
    payload.sharing=true;payload.bib_index=studyTimer.bibIndex;payload.started_at=new Date(studyTimer.start).toISOString();
  }
  if(SOCIAL.room&&studyTimer.running){
    payload.started_at=new Date(studyTimer.start).toISOString();
    // en la sala solo se ve tu biblioteca si compartes presencia (la sala puede tener desconocidos con el código)
    if(comparte)payload.bib_index=studyTimer.bibIndex;
  }
  await sb.from("presence").upsert(payload,{onConflict:"user_id"});
}
// Presencia de amigos: caduca a las 4 h o cuando cierra la biblioteca (también lo filtra la política RLS en SQL).
var PRESENCIA_MAX_MS=4*60*60*1000;
function bibCerradaAhora(b){return !!b&&!b.sinHorario&&!estadoBib(b);}
// ¿Puedo compartir ahora mi biblioteca? Opción activada, sin modo invisible, cronómetro en marcha
// en una biblioteca de la lista, menos de 4 h de sesión y biblioteca abierta.
function presenciaPermitida(){
  if(!DATA||!DATA.sharePresence||DATA.invisible)return false;
  if(!studyTimer.running||!(studyTimer.bibIndex>=0))return false;
  if(Date.now()-studyTimer.start>PRESENCIA_MAX_MS)return false;
  return !bibCerradaAhora(BIBLIOTECAS[studyTimer.bibIndex]);
}
// Qué presencias de amigos se muestran: solo recientes (<4 h) y en bibliotecas que no estén cerradas ahora.
function presenciaVigente(p,ahora){
  if(!p||!p.sharing||!(p.bib_index>=0))return false;
  var b=BIBLIOTECAS[p.bib_index]; if(!b)return false;
  var t=new Date(p.updated_at).getTime(); if(!(t>0))return false;
  if((ahora||Date.now())-t>PRESENCIA_MAX_MS)return false;
  return !bibCerradaAhora(b);
}
function presenciasVisibles(rows){return filterBlocked((rows||[]).filter(function(p){return presenciaVigente(p);}),"user_id");}
// Al cerrar la app: apaga la presencia con una petición keepalive (supabase-js no garantiza terminar al cerrar).
function socialClearPresenceOnExit(){
  try{
    if(!SOCIAL.user||!socialKeysOk())return;
    var ref=(SUPABASE_URL.match(/^https:\/\/([^.]+)\./)||[])[1];
    var raw=ref&&localStorage.getItem("sb-"+ref+"-auth-token"); if(!raw)return;
    var tok=(JSON.parse(raw)||{}).access_token; if(!tok)return;
    fetch(SUPABASE_URL+"/rest/v1/presence?on_conflict=user_id",{method:"POST",keepalive:true,
      headers:{"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+tok,"Content-Type":"application/json","Prefer":"resolution=merge-duplicates,return=minimal"},
      body:JSON.stringify({user_id:SOCIAL.user.id,sharing:false,started_at:null,bib_index:null,room_code:null,updated_at:new Date().toISOString()})});
  }catch(e){}
}
window.addEventListener("pagehide",socialClearPresenceOnExit);
async function socialClearPresence(){
  if(!socialClient()||!SOCIAL.user)return;
  await socialClient().from("presence").upsert({user_id:SOCIAL.user.id,sharing:false,started_at:null,bib_index:null,updated_at:new Date().toISOString()},{onConflict:"user_id"});
}
async function socialLoadPresence(){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  var ids=SOCIAL.friends.map(function(f){return f.profile.id;});
  if(!ids.length){SOCIAL.presence=[];SOCIAL.presenceAll=[];return;}
  var cutoff=new Date(Date.now()-PRESENCIA_MAX_MS).toISOString();
  var res=await sb.from("presence").select("user_id,bib_index,sharing,updated_at,started_at").in("user_id",ids).eq("sharing",true).gte("updated_at",cutoff);
  if(res.error){console.warn(res.error);SOCIAL.presence=[];SOCIAL.presenceAll=[];return;}
  SOCIAL.presenceAll=res.data||[];
  SOCIAL.presence=presenciasVisibles(SOCIAL.presenceAll);
}
/* ===== SESIONES DE ESTUDIO EN GRUPO =====
   Crear, unirse, salir y pintar la sala activa van en app-extra.js (solo hacen falta al pulsar
   «Crear sala» o «Unirse»). Aquí queda el formulario y la sala guardada en el dispositivo (12 h): al cerrar y
   volver a abrir la app seguías estudiando pero salías de la sala sin enterarte (probador 2-1-2027, historia 1). */
var SALA_KEY="bm_sala",SALA_MAX_MS=12*60*60*1000;
function guardarSala(){try{if(SOCIAL.room&&SOCIAL.user)localStorage.setItem(SALA_KEY,JSON.stringify({code:SOCIAL.room.code,name:SOCIAL.room.name,u:SOCIAL.user.id,t:Date.now()}));else localStorage.removeItem(SALA_KEY);}catch(e){}}
function recuperarSala(){
  if(SOCIAL.room||!SOCIAL.user)return;
  try{var g=JSON.parse(localStorage.getItem(SALA_KEY)||"null");
    if(g&&g.code&&g.u===SOCIAL.user.id&&Date.now()-g.t<SALA_MAX_MS)SOCIAL.room={code:g.code,name:g.name};}catch(e){}
}
function renderStudyRoom(){
  var card=$("roomCard"); if(!card)return;
  var sb=socialClient();
  if(!sb||!SOCIAL.user){
    card.innerHTML='<div class="section-title" style="margin-top:0">👥 Sesión en grupo</div><div class="empty-note">'+(socialKeysOk()?'Crea una cuenta (gratis y opcional) para estudiar en grupo con tus amigos.':'Configura Supabase para estudiar en grupo con tus amigos.')+'</div>';
    return;
  }
  if(!SOCIAL.room){
    card.innerHTML='<div class="section-title" style="margin-top:0">👥 Sesión en grupo</div>'+
      '<div class="page-sub" style="margin-bottom:12px">Crea una sala y comparte el código, o únete a la de un amigo.</div>'+
      '<div class="field"><label>Nombre de la sala (opcional)</label><input type="text" id="roomNameInput" placeholder="Ej: Repaso de Cálculo"></div>'+
      '<button class="btn sm" id="btnCreateRoom" style="margin-bottom:16px">Crear sala</button>'+
      '<div class="field"><label>Unirse con código</label><input type="text" id="roomCodeInput" placeholder="Ej: A1B2C3" style="text-transform:uppercase"></div>'+
      '<button class="btn sm ghost" id="btnJoinRoom">Unirse</button>';
    $("btnCreateRoom").addEventListener("click",function(){createStudyRoom($("roomNameInput").value);});
    $("btnJoinRoom").addEventListener("click",function(){joinStudyRoom($("roomCodeInput").value);});
    return;
  }
  pintarSalaActiva(card); // la sala ya creada o unida (app-extra.js)
}
/* ===== SESIONES COMPARTIDAS + KUDOS (feed de amigos, estilo Strava) ===== */
// Si la BD aún no tiene las columnas subject/focus (SQL sin actualizar), dejamos de enviarlas
var SHARE_NO_SUBJECT_FOCUS=false;
async function socialShareSession(saved){
  if(!saved||!DATA||!DATA.sharePresence)return;
  var sb=socialClient();
  // Sin conexión (o la librería sin cargar) con cuenta: se apunta y se manda al volver la red (probador 26-12, historia 9)
  if(!sb||!SOCIAL.user){if(!esInvitado()&&haySesionNube()&&!saved.pendShare){saved.pendShare=1;saveUserData();}return;}
  var payload={owner_id:SOCIAL.user.id,local_id:saved.id,bib_name:saved.bib,minutes:saved.min,date:saved.date,note:saved.note||null,offering:extrasOn()?saved.offering||null:null,verif:!!saved.verif,prod:saved.prod||null};
  if(!SHARE_NO_SUBJECT_FOCUS){payload.subject=saved.subject||null;payload.focus=(saved.focus==="ok"||saved.focus==="withered")?saved.focus:null;}
  var res;try{res=await sb.from("shared_sessions").upsert(payload,{onConflict:"owner_id,local_id"});}catch(e){res={error:e};}
  var err=res&&res.error;
  if(err&&!SHARE_NO_SUBJECT_FOCUS&&(err.code==="PGRST204"||/subject|focus|column/i.test(err.message||""))){
    SHARE_NO_SUBJECT_FOCUS=true;
    delete payload.subject;delete payload.focus;
    try{res=await sb.from("shared_sessions").upsert(payload,{onConflict:"owner_id,local_id"});}catch(e){res={error:e};}
    err=res&&res.error;
  }
  if(err){if(!saved.pendShare){saved.pendShare=1;saveUserData();}return;}
  if(saved.pendShare){delete saved.pendShare;saveUserData();}
}
// Sesiones de los últimos 7 días que no llegaron a subirse (estudió sin conexión): se reenvían
function socialReenviarPendientes(){
  if(!DATA||!DATA.sessions||!SOCIAL.user)return;
  var lim=ymd(new Date(Date.now()-7*864e5));
  DATA.sessions.filter(function(s){return s.pendShare&&s.date>=lim;}).forEach(function(s){socialShareSession(s);});
  var hoy=ymd(new Date());
  Object.keys(DATA.events||{}).forEach(function(k){if(k<hoy)return;(DATA.events[k]||[]).forEach(function(ev){
    if(ev.pendShare&&ev.id)socialShareEvent({id:ev.id,title:ev.title,type:ev.type,date:k,reintento:1});});});
}
window.addEventListener("online",function(){
  if(!CURRENT||esInvitado())return;
  if(SOCIAL.user){socialReenviarPendientes();socialRefreshAll();return;}
  if(haySesionNube())cargarSupabase().then(function(ok){if(ok)socialInitAfterLogin();});
});
async function socialLoadFriendSessions(){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  var ids=SOCIAL.friends.map(function(f){return f.profile.id;});
  if(!ids.length){SOCIAL.friendSessions=[];return;}
  var res=await sb.from("shared_sessions").select("*").in("owner_id",ids).order("created_at",{ascending:false}).limit(30);
  if(res.error){SOCIAL.friendSessions=[];return;}
  SOCIAL.friendSessions=res.data||[];
}
async function socialLoadKudos(){
  var sb=socialClient(); if(!sb)return;
  var ids=SOCIAL.friendSessions.map(function(s){return s.local_id;});
  if(!ids.length){SOCIAL.kudosCounts={};SOCIAL.kudosByMe={};return;}
  var res=await sb.from("kudos").select("session_local_id,giver_id").in("session_local_id",ids);
  var counts={},mine={};
  if(!res.error&&res.data)res.data.forEach(function(r){counts[r.session_local_id]=(counts[r.session_local_id]||0)+1;if(SOCIAL.user&&r.giver_id===SOCIAL.user.id)mine[r.session_local_id]=true;});
  SOCIAL.kudosCounts=counts;SOCIAL.kudosByMe=mine;
}
async function giveKudos(localId,ownerId){
  var sb=socialClient(); if(!sb||!SOCIAL.user){showToast("Necesitas Supabase configurado e iniciar sesión");return;}
  var name=(SOCIAL.profile&&SOCIAL.profile.name)||"Alguien";
  var ins=await sb.from("kudos").insert({session_local_id:localId,session_owner_id:ownerId,giver_id:SOCIAL.user.id,giver_name:name});
  if(ins.error&&ins.error.code!=="23505"){showToast("No se pudo dar kudos");return;}
  if(!ins.error)registrarAccion("social");
  await socialLoadKudos();
  renderSessionFeed();
}
/* ===== REACCIONES EN SESIONES (🔥 💪 🧠, además de los kudos) =====
   Tabla session_reactions (bloque «REACCIONES EN SESIONES» de supabase/supabase_social.sql).
   Solo suman: no hay contadores negativos ni avisos por no reaccionar. Si la tabla aún no existe,
   tus reacciones se guardan solo en este dispositivo (y no se vuelve a preguntar en 6 h). */
var REACCIONES=[["🔥","Qué fuego"],["💪","Ánimo"],["🧠","Cerebrito"]];
function reacKey(localId,ownerId){return ownerId+":"+localId;}
function reacLocalKey(){return "bpna_reacciones_"+(SOCIAL.user?SOCIAL.user.id:"");}
function reacCargarLocal(){
  var mias=loadJSON(reacLocalKey(),{})||{}, cnt={};
  Object.keys(mias).forEach(function(k){cnt[k]={};Object.keys(mias[k]).forEach(function(e){cnt[k][e]=1;});});
  SOCIAL.reacts=cnt;SOCIAL.reactsMine=mias;
}
async function socialLoadReactions(){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  var sinTabla=loadJSON("bpna_reac_sin_tabla",0);
  if(sinTabla&&Date.now()-sinTabla<6*3600e3)SOCIAL.reactsOk=false;
  if(!SOCIAL.reactsOk){reacCargarLocal();return;}
  var ids=SOCIAL.friendSessions.map(function(s){return s.local_id;});
  if(!ids.length){SOCIAL.reacts={};SOCIAL.reactsMine={};return;}
  var res=await sb.from("session_reactions").select("session_local_id,session_owner_id,user_id,emoji").in("session_local_id",ids);
  if(res.error){if(tableMissing(res,"session_reactions")){SOCIAL.reactsOk=false;saveJSON("bpna_reac_sin_tabla",Date.now());reacCargarLocal();}return;}
  var cnt={},mias={},me=SOCIAL.user.id;
  (res.data||[]).forEach(function(r){
    if(isBlocked(r.user_id))return;
    var k=reacKey(r.session_local_id,r.session_owner_id);
    cnt[k]=cnt[k]||{};cnt[k][r.emoji]=(cnt[k][r.emoji]||0)+1;
    if(r.user_id===me){mias[k]=mias[k]||{};mias[k][r.emoji]=true;}
  });
  SOCIAL.reacts=cnt;SOCIAL.reactsMine=mias;
}
function reaccionesHTML(localId,ownerId){
  if(!socialClient()||!SOCIAL.user)return "";
  var k=reacKey(localId,ownerId), c=SOCIAL.reacts[k]||{}, m=SOCIAL.reactsMine[k]||{};
  return '<div class="reacs" role="group" aria-label="Reacciones" data-reac-row="'+escapeHTML(k)+'">'+REACCIONES.map(function(r){
    var n=c[r[0]]||0, on=!!m[r[0]];
    return '<button type="button" class="reac'+(on?" on":"")+'" aria-pressed="'+on+'" title="'+r[1]+'" aria-label="'+r[1]+(n?" ("+n+")":"")+'" data-reac="'+r[0]+'" data-reac-sid="'+escapeHTML(localId)+'" data-reac-owner="'+escapeHTML(ownerId)+'">'+
      '<span class="reac-e">'+r[0]+'</span>'+(n?'<span class="reac-n">'+n+'</span>':'')+'</button>';
  }).join("")+'</div>';
}
function reacPintar(localId,ownerId,emoji){
  var fila=document.querySelector('[data-reac-row="'+CSS.escape(reacKey(localId,ownerId))+'"]'); if(!fila)return;
  var tmp=document.createElement("div");tmp.innerHTML=reaccionesHTML(localId,ownerId);
  var nueva=tmp.firstChild; if(!nueva)return;
  fila.replaceWith(nueva);
  var b=nueva.querySelector('[data-reac="'+emoji+'"]');
  if(b&&b.classList.contains("on")&&!sinMovimiento()){b.classList.add("rebota");setTimeout(function(){b.classList.remove("rebota");},500);}
}
function reacAplicar(k,emoji,poner){
  var c=SOCIAL.reacts[k]=SOCIAL.reacts[k]||{}, m=SOCIAL.reactsMine[k]=SOCIAL.reactsMine[k]||{};
  if(poner){m[emoji]=true;c[emoji]=(c[emoji]||0)+1;}
  else{delete m[emoji];c[emoji]=Math.max(0,(c[emoji]||0)-1);}
}
/* ===== COMENTARIOS EN SESIONES (estilo comentarios de actividad de Strava) =====
   Tabla session_comments (ver supabase/supabase_social.sql). Si aún no existe en Supabase,
   se marca SOCIAL.commentsOk=false y la UI de comentarios se oculta en silencio. */
var COMMENT_MAX=500;
function commentsAvailable(){return !!(socialClient()&&SOCIAL.user&&SOCIAL.commentsOk);}
function commentTableMissing(res){
  var e=res&&res.error; if(!e)return false;
  return res.status===404||e.code==="42P01"||e.code==="PGRST205"||(/session_comments/.test(e.message||"")&&/(does not exist|schema cache)/.test(e.message||""));
}
async function socialLoadComments(ids){
  var sb=socialClient(); if(!sb||!SOCIAL.user||!SOCIAL.commentsOk||!ids.length)return;
  var res=await sb.from("session_comments").select("*").in("session_local_id",ids).order("created_at",{ascending:true});
  if(res.error){if(commentTableMissing(res))SOCIAL.commentsOk=false;return;}
  ids.forEach(function(id){SOCIAL.comments[id]=[];});
  (res.data||[]).forEach(function(r){(SOCIAL.comments[r.session_local_id]=SOCIAL.comments[r.session_local_id]||[]).push(r);});
}
async function socialLoadFriendComments(){
  await socialLoadComments(SOCIAL.friendSessions.map(function(s){return s.local_id;}));
}
async function socialLoadMyComments(){
  if(!DATA||!commentsAvailable())return;
  SOCIAL.myCommentsAt=Date.now();
  await socialLoadComments(DATA.sessions.slice(-20).map(function(s){return s.id;}).filter(Boolean));
}
function commentsFor(localId,ownerId){
  return (SOCIAL.comments[localId]||[]).filter(function(c){return c.session_owner_id===ownerId&&!isBlocked(c.author_id);});
}
function commentButtonHTML(localId,ownerId){
  if(!commentsAvailable())return "";
  var n=commentsFor(localId,ownerId).length, open=!!SOCIAL.commentsOpen[localId];
  return '<button class="kudos-btn cmt-btn'+(open?" on":"")+'" data-cmt-toggle="'+escapeHTML(localId)+'" aria-expanded="'+open+'">💬 '+(n?n:"Comentar")+'</button>';
}
// El hilo (y enviar/borrar) va en app-extra.js: solo se ve tras pulsar «💬 Comentar».
function commentThreadHTML(localId,ownerId){
  if(!commentsAvailable()||!SOCIAL.commentsOpen[localId])return "";
  return typeof window.hiloComentariosHTML==="function"?hiloComentariosHTML(localId,ownerId):"";
}
function initCommentEvents(){
  var el=$("sessionFeed"); if(!el)return;
  el.addEventListener("click",function(e){
    var b=e.target.closest("[data-mis-ver]"); if(!b)return;
    var ab=b.getAttribute("aria-expanded")!=="true",l=document.getElementById(b.getAttribute("aria-controls"));
    MIS_VER[b.dataset.misVer]=ab; b.setAttribute("aria-expanded",ab); if(l)l.hidden=!ab;
  });
  el.addEventListener("click",function(e){
    var r=e.target.closest("[data-reac]"); if(!r)return;
    reaccionar(r.dataset.reacSid,r.dataset.reacOwner,r.dataset.reac);
  });
  el.addEventListener("click",function(e){
    var t=e.target.closest("[data-cmt-toggle],[data-cmt-send],[data-cmt-del]"); if(!t)return;
    if(t.dataset.cmtToggle!=null){var id=t.dataset.cmtToggle;SOCIAL.commentsOpen[id]=!SOCIAL.commentsOpen[id];
      var pinta=function(){renderSessionFeed(true);
        if(SOCIAL.commentsOpen[id]){var inp=el.querySelector('[data-cmt-input="'+CSS.escape(id)+'"]');if(inp)inp.focus();}};
      if(!SOCIAL.commentsOpen[id]||typeof window.hiloComentariosHTML==="function")pinta();
      else cargarExtra().then(pinta,function(){SOCIAL.commentsOpen[id]=false;showToast("Sin conexión: no se pudo abrir. Inténtalo de nuevo");});}
    else if(t.dataset.cmtSend!=null){postComment(t.dataset.cmtSend,t.dataset.cmtOwner);}
    else if(t.dataset.cmtDel!=null){deleteComment(t.dataset.cmtDel,t.dataset.cmtSid);}
  });
  el.addEventListener("input",function(e){if(e.target.dataset&&e.target.dataset.cmtInput!=null)SOCIAL.commentDrafts[e.target.dataset.cmtInput]=e.target.value;});
  el.addEventListener("keydown",function(e){
    if(e.key!=="Enter"||!e.target.dataset||e.target.dataset.cmtInput==null)return;
    e.preventDefault();var b=e.target.parentNode.querySelector("[data-cmt-send]");if(b)b.click();
  });
}
async function socialLoadLeaderboard(){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  var ids=SOCIAL.friends.map(function(f){return f.profile.id;}); ids.push(SOCIAL.user.id);
  // desde el lunes de la semana PASADA: esta semana para el ranking y la anterior para la liga
  var res=await sb.from("shared_sessions").select("owner_id,minutes,date").in("owner_id",ids).gte("date",ymd(lunesDe(1)));
  if(res.error){SOCIAL.leaderboard=[];SOCIAL.lbRows=[];return;}
  SOCIAL.lbRows=res.data||[];
  computeLeaderboard();
}
var lbPeriod="week";
function computeLeaderboard(){
  if(!SOCIAL.user)return;
  var hoy=ymd(), lun=ymd(lunesDe(0)), totals={};
  computeLiga();
  (SOCIAL.lbRows||[]).forEach(function(r){if(lbPeriod==="day"?r.date!==hoy:r.date<lun)return;if(isBlocked(r.owner_id))return;totals[r.owner_id]=(totals[r.owner_id]||0)+r.minutes;});
  var arr=Object.keys(totals).map(function(id){return {id:id,min:totals[id],name:id===SOCIAL.user.id?"Tú":socialNameById(id)};});
  arr.sort(function(a,b){return b.min-a.min;});
  SOCIAL.leaderboard=arr;
}
function renderLeaderboard(){
  var el=$("leaderboardList"); if(!el)return;
  if(!socialClient()||!SOCIAL.user){SOCIAL.liga=null;renderLiga();el.innerHTML='<div class="empty-note">'+(socialKeysOk()?'Con una cuenta (opcional) y amigos verás aquí el ranking':'Configura Supabase para ver el ranking con amigos')+'</div>';return;}
  if(!SOCIAL.liga)computeLiga();
  var nota=ligaNota();
  if(!SOCIAL.leaderboard.length){el.innerHTML=nota+'<div class="empty-note">Sin datos '+(lbPeriod==="day"?"de hoy":"de esta semana")+' todavía (necesitas amigos y sesiones compartidas)</div>';renderLiga();return;}
  // Podio (Duolingo/Strava): los tres primeros con medalla y columna proporcional; el resto, con barra.
  var L=SOCIAL.leaderboard, max=L[0].min||1, yo=-1;L.forEach(function(p,i){if(p.id===SOCIAL.user.id)yo=i;});
  var MED=["🥇","🥈","🥉"], orden=[1,0,2].filter(function(k){return L[k];});
  var podio='<div class="podio">'+orden.map(function(k){var p=L[k],alt=40+Math.round(p.min/max*70);
    return '<div class="pd-col'+(p.id===SOCIAL.user.id?' yo':'')+' pd-'+(k+1)+'"><div class="pd-med">'+MED[k]+'</div><div class="pd-av" style="background:'+colorDe(p.id)+'">'+escapeHTML(p.name.charAt(0).toUpperCase())+'</div>'+
      '<b>'+escapeHTML(p.name.split(" ")[0])+'</b>'+ligaBadge(SOCIAL.liga.por[p.id])+'<small>'+hMin(p.min)+'</small><div class="pd-bar" style="--h:'+alt+'px">'+(k+1)+'</div></div>';}).join("")+'</div>';
  var resto=L.slice(3).map(function(p,i){var k=i+3;
    return '<div class="lb-row'+(p.id===SOCIAL.user.id?' yo':'')+'"><div class="rank">'+(k+1)+'</div><div class="ni"><b>'+escapeHTML(p.name)+'</b> '+ligaBadge(SOCIAL.liga.por[p.id])+'<div class="lb-bar"><i style="width:'+Math.max(4,Math.round(p.min/max*100))+'%"></i></div></div><small>'+hMin(p.min)+'</small></div>';}).join("");
  var pique="";
  if(yo>0){var dif=L[yo-1].min-L[yo].min+1;pique='<div class="lb-pique">⚡ Te faltan <b>'+hMin(dif)+'</b> para adelantar a <b>'+escapeHTML(L[yo-1].name)+'</b></div>';}
  else if(yo===0&&L.length>1){pique='<div class="lb-pique top">👑 ¡Vas primero! '+escapeHTML(L[1].name)+' está a '+hMin(L[0].min-L[1].min)+'</div>';}
  else if(yo<0)pique='<div class="lb-pique">🌱 Estudia y comparte una sesión para entrar en el ranking</div>';
  el.innerHTML=nota+podio+pique+resto;renderLiga();
}
/* ===== LIGA SEMANAL (Bronce/Plata/Oro) =====
   Sale del ranking de amigos de la semana PASADA (lunes-domingo), con las mismas filas que ya carga el
   ranking (shared_sessions): no hace falta SQL. Dopamina sana: solo entra quien estudió al menos
   LIGA_MIN minutos, y quien entra tiene como poco Bronce (el primer tercio Oro, el segundo Plata, el resto
   Bronce). No hay descensos ni avisos: si no llegaste, solo una invitación amable. La primera vez que se ve
   la liga de la semana nueva hay una pequeña celebración (sin movimiento si el sistema lo pide). */
var LIGA_MIN=60, LIGAS={oro:"Oro",plata:"Plata",bronce:"Bronce"};
function lunesDe(atras){var x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7-7*(atras||0));return x;}
function computeLiga(){
  var ini=ymd(lunesDe(1)),fin=ymd(lunesDe(0)),t={},por={},yo=SOCIAL.user&&SOCIAL.user.id;
  SOCIAL.liga={sem:fin,por:por,yo:"",min:0,amigos:SOCIAL.friends.length>0};
  if(!yo||!SOCIAL.friends.length)return;
  (SOCIAL.lbRows||[]).forEach(function(r){if(r.date<ini||r.date>=fin||isBlocked(r.owner_id))return;t[r.owner_id]=(t[r.owner_id]||0)+(r.minutes||0);});
  var ids=Object.keys(t).filter(function(id){return t[id]>=LIGA_MIN;}).sort(function(a,b){return t[b]-t[a];}),n=ids.length;
  ids.forEach(function(id,i){por[id]=i&&t[id]===t[ids[i-1]]?por[ids[i-1]]:i<Math.ceil(n/3)?"oro":i<Math.ceil(n*2/3)?"plata":"bronce";});
  SOCIAL.liga.yo=por[yo]||"";SOCIAL.liga.min=t[yo]||0;
}
function ligaBadge(t,largo){
  if(!LIGAS[t])return "";
  return '<span class="liga liga-'+t+(largo?' largo':'')+'" title="Liga '+LIGAS[t]+' (por la semana pasada)">'+(largo?'🏅 Liga '+LIGAS[t]:LIGAS[t])+'</span>';
}
function ligaNota(){
  var L=SOCIAL.liga||{};if(!L.amigos)return "";
  if(L.yo)return '<div class="liga-nota">'+ligaBadge(L.yo)+' Esta semana estás en la <b>Liga '+LIGAS[L.yo]+'</b> por tus '+hMin(L.min)+' de la semana pasada</div>';
  return '<div class="liga-nota">🌱 Estudia '+hMin(LIGA_MIN)+' esta semana y el lunes entras en la liga</div>';
}
function renderLiga(){
  var el=$("profLiga"),L=SOCIAL.liga;if(!el)return;
  var k="bpna_liga_"+((SOCIAL.user&&SOCIAL.user.id)||""),g=loadJSON(k,{});
  if(!L||!L.yo){el.innerHTML="";return;}
  el.innerHTML=ligaBadge(L.yo,true);
  if(g.sem===L.sem)return;
  // primera vez que se ve la liga de esta semana: un momento de celebración (y solo si se está viendo)
  var vis=[el,document.querySelector("#leaderboardList .liga-nota")].filter(function(x){return x&&x.offsetParent;})[0];
  if(!vis)return;
  var ord={bronce:1,plata:2,oro:3},sube=g.liga&&ord[L.yo]>ord[g.liga];
  saveJSON(k,{sem:L.sem,liga:L.yo});
  el.firstChild.classList.add("nueva");
  showToast(sube?"🏅 ¡Subes a la Liga "+LIGAS[L.yo]+"! Gracias a lo que estudiaste la semana pasada":"🏅 ¡Semana nueva! Estás en la Liga "+LIGAS[L.yo]);
  celebrar(vis,["🏅","✨","📚"],12);
}
// Sin conexión (o la librería sin cargar) con cuenta, el examen se apunta como pendiente y se comparte al volver
// la red, como las sesiones (probador 31-12, historia 9: en el sótano se quedaba «👥 compartido» y nadie lo veía).
function marcarEventoPendiente(ev,on){
  var x=(DATA&&DATA.events&&DATA.events[ev.date]||[]).filter(function(e){return e.id===ev.id;})[0];
  if(!x||!!x.pendShare===!!on)return;
  if(on){x.pendShare=1;x.shared=true;}else delete x.pendShare;
  saveUserData();
}
async function socialShareEvent(ev){
  var sb=socialClient();
  if(!sb||!SOCIAL.user){if(!esInvitado()&&haySesionNube())marcarEventoPendiente(ev,1);return;}
  var payload={owner_id:SOCIAL.user.id,local_id:ev.id,title:ev.title,type:ev.type,date:ev.date,time:ev.time||null,place:ev.place||null,url:ev.url||null};
  var r;try{r=await sb.from("shared_events").upsert(payload,{onConflict:"owner_id,local_id"});}catch(e){r={error:e};}
  if(r&&r.error){
    marcarEventoPendiente(ev,1);
    if(!ev.reintento)showToast(!navigator.onLine||/fetch|network/i.test(r.error.message||"")?"📡 Sin conexión: se compartirá con tus amigos cuando vuelva la red":"Guardado, pero aún no compartido: "+r.error.message);
    return;
  }
  marcarEventoPendiente(ev,0);
}
async function socialDeleteSharedEvent(ev){
  var sb=socialClient(); if(!sb||!SOCIAL.user||!ev||!ev.id)return;
  await sb.from("shared_events").delete().eq("owner_id",SOCIAL.user.id).eq("local_id",ev.id);
}
async function socialLoadFriendEvents(){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  var ids=SOCIAL.friends.map(function(f){return f.profile.id;});
  if(!ids.length){SOCIAL.events=[];return;}
  var today=ymd();
  var res=await sb.from("shared_events").select("*").in("owner_id",ids).gte("date",today).order("date",{ascending:true}).limit(30);
  if(res.error){console.warn(res.error);SOCIAL.events=[];SOCIAL.eventsAll=[];return;}
  SOCIAL.eventsAll=res.data||[];
  SOCIAL.events=filterBlocked(SOCIAL.eventsAll,"owner_id");
}
function socialPresenceFor(id){return SOCIAL.presence.filter(function(p){return p.user_id===id;})[0]||null;}
function socialRenderPanel(err){
  var note=$("socialNote"); if(!note)return;
  var chk=$("chkSharePresence"); if(chk)chk.checked=!!(DATA&&DATA.sharePresence);
  if(!socialKeysOk()){
    note.innerHTML='Modo local: pega tus claves de <b>Supabase</b> en <code>SUPABASE_URL</code> y <code>SUPABASE_ANON_KEY</code> para que amigos, ubicación y eventos se sincronicen entre móviles.';
    $("friendCode").textContent="SIN CONFIG";
    return;
  }
  if(!err&&!SOCIAL.user){
    note.innerHTML='Para añadir amigos, ver su calendario y dónde estudian necesitas una cuenta (gratis y opcional). El resto de la app funciona sin ella.<br><button class="btn sm" style="margin-top:10px" onclick="abrirLogin(\'reg\')">Crear cuenta</button> <button class="btn sm ghost" style="margin-top:10px" onclick="abrirLogin(\'login\')">Iniciar sesión</button>';
    $("friendCode").textContent="—";
  }
  else if(err){note.textContent=err;}
  else{note.innerHTML='Social activo. Solo tus amigos aceptados pueden ver tu biblioteca actual y los eventos que marques como compartidos.';}
  $("friendCode").textContent=SOCIAL.profile?SOCIAL.profile.friend_code:"—";
  var req=$("friendRequests"); if(req){
    if(!SOCIAL.requests.length&&!SOCIAL.sent.length){req.innerHTML='<div class="empty-note">Sin solicitudes pendientes</div>';}
    else{
      var html="";
      SOCIAL.requests.filter(function(x){return !isBlocked(x.profile.id);}).forEach(function(x){html+='<div class="friend-row"><div class="fav">'+socialInitial(x.profile.name)+'</div><div class="fi"><b>'+escapeHTML(x.profile.name||"Amigo")+'</b><small>Quiere añadirte</small></div><div class="factions"><button class="okbtn" onclick="socialAcceptFriend('+jsArg(x.row.id)+')">Aceptar</button><button class="nobtn" onclick="socialRejectFriend('+jsArg(x.row.id)+')">Borrar</button></div></div>';});
      SOCIAL.sent.forEach(function(x){html+='<div class="friend-row"><div class="fav">'+socialInitial(x.profile.name)+'</div><div class="fi"><b>'+escapeHTML(x.profile.name||"Amigo")+'</b><small>Solicitud enviada, pendiente de aceptar</small></div><div class="factions"><button class="nobtn" onclick="socialRejectFriend('+jsArg(x.row.id)+')">Cancelar</button></div></div>';});
      req.innerHTML=html;
    }
  }
  var fl=$("friendsList"); if(fl){
    var amigosVis=SOCIAL.friends.filter(function(f){return !isBlocked(f.profile.id);});
    if(!amigosVis.length){fl.innerHTML='<div class="empty-note">'+(SOCIAL.friends.length?'Los amigos que has bloqueado no aparecen aquí (Ajustes → Usuarios bloqueados)':'Aún no has añadido amigos')+'</div>';}
    else{
      fl.innerHTML=amigosVis.map(function(f){
        var p=socialPresenceFor(f.profile.id), loc='No está compartiendo ubicación ahora';
        var mapbtn='';
        if(p&&BIBLIOTECAS[p.bib_index]){var age=Math.round((Date.now()-new Date(p.updated_at).getTime())/60000);loc='Está en '+cortoNombre(BIBLIOTECAS[p.bib_index].nombre)+' · hace '+Math.max(0,age)+' min';mapbtn='<button class="mapbtn" onclick="socialGoFriend('+jsArg(f.profile.id)+')">Mapa</button>';}
        return '<div class="friend-row"><div class="fav">'+socialInitial(f.profile.name)+'</div><div class="fi"><b>'+escapeHTML(f.profile.name||"Amigo")+'</b><small>'+escapeHTML(loc)+'</small></div><div class="factions"><button class="mapbtn" title="Ver su bosque" onclick="verBosqueAmigo('+jsArg(f.profile.id)+')">🌳</button>'+mapbtn+ugcMoreBtn("profile",f.profile.id,f.profile.id,f.profile.name||"Amigo")+'<button class="nobtn" title="Quitar de amigos" onclick="socialRemoveFriend('+jsArg(f.row.id)+','+jsArg(f.profile.name||"este amigo")+')">✕</button></div></div>';
      }).join("");
    }
  }
}
async function socialRemoveFriend(rowId,name){
  if(!confirm("¿Quitar a "+name+" de tus amigos? Dejaréis de ver vuestra actividad."))return;
  var sb=socialClient(); if(!sb)return;
  var r=await sb.from("friendships").delete().eq("id",rowId);
  if(r.error)showToast("No se pudo quitar"); else{showToast("Amigo eliminado");socialRefreshAll();}
}
function socialGoFriend(id){
  var p=socialPresenceFor(id); if(!p||!BIBLIOTECAS[p.bib_index]){showToast("Ese amigo no está compartiendo ubicación ahora");return;}
  goView("map");
  if(window.__selBib)window.__selBib(p.bib_index);
}
function socialRenderFriendEvents(){
  var title=$("friendEvtTitle"), card=$("friendEvtCard"), list=$("friendEvtList"); if(!title||!card||!list)return;
  if(!SOCIAL.events.length){title.classList.add("hidden");card.classList.add("hidden");return;}
  title.classList.remove("hidden");card.classList.remove("hidden");
  list.innerHTML=SOCIAL.events.map(function(ev){
    var d=new Date(ev.date+"T00:00:00"), dd=String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0");
    var who=socialNameById(ev.owner_id);
    var prayBtn=ev.type==="examen"?'<div style="margin-top:6px">'+prayButtonHTML(ev)+'</div>':"";
    return '<div class="friend-event"><span class="etag evt-'+escapeHTML(ev.type||"otro")+'"></span><div style="flex:1"><div class="who">'+escapeHTML(who)+'</div><b>'+escapeHTML(ev.title)+'</b><small>'+dd+(ev.time?' · '+escapeHTML(ev.time):'')+(ev.place?' · '+escapeHTML(ev.place):'')+'</small>'+(ev.url?'<br><a href="'+escapeHTML(ev.url)+'" target="_blank" rel="noopener" style="font-size:var(--fs-xs);color:var(--acento-tx);font-weight:700;text-decoration:none">Ver más ↗</a>':'')+prayBtn+'</div></div>';
  }).join("");
}
function socialRenderFriendMarkers(){
  if(!window.__map||typeof L==="undefined")return;
  SOCIAL.friendMarkers.forEach(function(m){try{window.__map.removeLayer(m);}catch(e){}});SOCIAL.friendMarkers=[];
  SOCIAL.presence=presenciasVisibles(SOCIAL.presenceAll);
  SOCIAL.presence.forEach(function(p){
    var b=BIBLIOTECAS[p.bib_index]; if(!b)return;
    var name=socialNameById(p.user_id), age=Math.round((Date.now()-new Date(p.updated_at).getTime())/60000);
    var icon=L.divIcon({className:"",html:'<div class="friendpin">'+socialInitial(name)+'</div>',iconSize:[38,46],iconAnchor:[19,46],popupAnchor:[0,-46]});
    var mk=L.marker([b.lat,b.lon],{icon:icon}).addTo(window.__map).bindPopup('<div class="pop"><h2>'+escapeHTML(name)+'</h2><div class="estado open">👥 Amigo estudiando aquí</div><div class="dir"><span>Está en '+escapeHTML(b.nombre)+' · actualizado hace '+Math.max(0,age)+' min</span></div></div>',{maxWidth:280});
    SOCIAL.friendMarkers.push(mk);
  });
}

/* ===================== AUTENTICACIÓN ===================== */
let authMode="login";
const $=function(id){return document.getElementById(id);};
function setAuthMode(m){
  authMode=m;
  $("tabLogin").classList.toggle("on",m==="login");
  $("tabReg").classList.toggle("on",m==="reg");
  $("fName").classList.toggle("hidden",m!=="reg");
  $("authTerms").classList.toggle("hidden",m!=="reg");
  $("authBtn").textContent = m==="login"?"Entrar":"Crear cuenta";
  $("authErr").classList.add("hidden");
}
function showAuthErr(t){var e=$("authErr");e.textContent=t;e.classList.remove("hidden");}

async function doAuth(){
  // Lo hecho como invitado (sesiones, agenda… y la bienvenida: perfil y biblioteca habitual) pasa a la cuenta nueva al registrarse.
  var datosInvitado=(esInvitado()&&DATA&&(DATA.sessions.length||Object.keys(DATA.events).length||DATA.onboarded))?DATA:null;
  var email=$("inEmail").value.trim().toLowerCase();
  var pass=$("inPass").value;
  if(!email||!/.+@.+\..+/.test(email)){showAuthErr("Introduce un correo válido.");return;}
  if(pass.length<4){showAuthErr("La contraseña debe tener al menos 4 caracteres.");return;}
  var users=Brain.getUsers();
  await cargarSupabase();
  var sb=socialClient();
  if(sb){
    try{
      $("authBtn").disabled=true;$("authBtn").textContent=authMode==="login"?"Entrando…":"Creando…";
      if(authMode==="reg"){
        var name=$("inName").value.trim();
        if(!name){showAuthErr("Pon tu nombre.");return;}
        var res=await sb.auth.signUp({email:email,password:pass,options:{data:{name:name}}});
        if(res.error){showAuthErr(res.error.message);return;}
        if(!res.data.session){showAuthErr("Cuenta creada. Confirma el correo o desactiva la confirmación de email en Supabase para pruebas.");return;}
        CURRENT=res.data.user.email;
        users[CURRENT]={name:name,pass:hashPass(pass)};Brain.saveUsers(users);Brain.setSession(CURRENT);
        if(datosInvitado){Brain.saveUserData(CURRENT,datosInvitado);Brain.saveUserData(GUEST,{onboarded:true});}
        await socialEnsureProfile(res.data.user,name,CURRENT);
        await enterApp();
      }else{
        var res2=await sb.auth.signInWithPassword({email:email,password:pass});
        if(res2.error){showAuthErr(res2.error.message);return;}
        CURRENT=res2.data.user.email;
        var display=(res2.data.user.user_metadata&&res2.data.user.user_metadata.name)||CURRENT.split("@")[0];
        users[CURRENT]={name:display,pass:hashPass(pass)};Brain.saveUsers(users);Brain.setSession(CURRENT);
        await socialEnsureProfile(res2.data.user,display,CURRENT);
        await enterApp();
      }
    }catch(e){showAuthErr("Error conectando con Supabase: "+(e.message||e));}
    finally{$("authBtn").disabled=false;$("authBtn").textContent=authMode==="login"?"Entrar":"Crear cuenta";}
    return;
  }
  if(authMode==="reg"){
    var name=$("inName").value.trim();
    if(!name){showAuthErr("Pon tu nombre.");return;}
    if(users[email]){showAuthErr("Ya existe una cuenta con ese correo.");return;}
    users[email]={name:name,pass:hashPass(pass)};
    Brain.saveUsers(users);
    Brain.saveUserData(email,datosInvitado||dataDefault());
    if(datosInvitado)Brain.saveUserData(GUEST,{onboarded:true});
  }else{
    if(!users[email]){showAuthErr("No hay ninguna cuenta con ese correo.");return;}
    if(users[email].pass!==hashPass(pass)){showAuthErr("Contraseña incorrecta.");return;}
  }
  CURRENT=email;
  Brain.setSession(email);
  enterApp();
}

// Modo invitado: la app se usa sin cuenta; los datos van a este dispositivo con la clave "invitado".
const GUEST="invitado";
function esInvitado(){return CURRENT===GUEST;}
function entrarComoInvitado(){
  var users=Brain.getUsers();if(!users[GUEST]){users[GUEST]={name:"Invitado",pass:""};Brain.saveUsers(users);}
  CURRENT=GUEST;Brain.setSession(GUEST);enterApp();
}
function abrirLogin(m){setAuthMode(m||"login");$("authView").classList.remove("hidden");cargarSupabase();}
async function enterApp(){
  var users=Brain.getUsers();
  var u=users[CURRENT]||{name:CURRENT};
  loadUserData();
  $("authView").classList.add("hidden");
  $("app").classList.remove("hidden");
  // perfil
  $("profName").textContent=u.name;
  $("profEmail").textContent=esInvitado()?"Sin cuenta · datos en este dispositivo":CURRENT;
  $("profAvatar").textContent=(u.name||"?").trim().charAt(0).toUpperCase();
  $("guestCard").classList.toggle("hidden",!esInvitado());
  $("btnLogout").classList.toggle("hidden",esInvitado());
  $("btnDeleteAccount").textContent=esInvitado()?"Borrar mis datos de este dispositivo":"Eliminar mi cuenta y mis datos";
  applyExtras();actualizarBotonInstalar();
  if(!window.__listReady){buildList(); if(LIST_FILTERS.cerca&&!window.__userPos)locateMe();}
  if(!window.__mapReady) initMap();
  restaurarSesionActiva();
  renderStudy(); renderProfile(); renderRacha(); renderStories();
  if(DATA.onboarded){if(DATA.resumenVisto!==semanaClave()&&datosSemana(1).ses.length)quizasResumenSemanal();else bienvenidaDiaria();}
  socialInitAfterLogin();
  if(!DATA.onboarded){
    if(DATA.sessions.length){DATA.onboarded=true;saveUserData();}
    // Llega por un enlace compartido (#bib= válido o #study=): primero la ficha que le mandaron. La bienvenida
    // no se marca como vista y sale en la siguiente visita normal (sin enlace), sin tapar nada.
    else if(!llegaPorEnlace())setTimeout(onboarding,400); // bienvenida: en app-extra.js, solo se pide en la 1.ª visita
  }
  actualizarBadge();
  setTimeout(comprobarEnlaceCompartido,500);
  if("Notification" in window && Notification.permission==="granted") lanzarNotifsDelDia();
  // limpiar campos
  $("inPass").value="";
}

// Funciones de fe (rezar / ofrecer estudio): ocultas por defecto, se activan en Ajustes.
/* ===== INSTALAR LA APP (antes de estar en Google Play) ===== */
var INSTALL_EVT=null;
function esStandalone(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;}
function esIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent);}
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();INSTALL_EVT=e;actualizarBotonInstalar();});
window.addEventListener("appinstalled",function(){INSTALL_EVT=null;actualizarBotonInstalar();showToast("App instalada ✓");});
function actualizarBotonInstalar(){var b=$("btnInstall");if(b)b.classList.toggle("hidden",esStandalone()||!(INSTALL_EVT||esIOS()));}
function instalarApp(){
  if(INSTALL_EVT){INSTALL_EVT.prompt();INSTALL_EVT.userChoice.finally(function(){INSTALL_EVT=null;actualizarBotonInstalar();});return;}
  if(esIOS())openModal('<h3>Instalar en iPhone</h3><div class="sub">1. Pulsa el botón Compartir (el cuadrado con la flecha) en Safari.<br>2. Elige «Añadir a pantalla de inicio».<br>3. Pulsa «Añadir».</div><button class="btn" onclick="closeModal()">Entendido</button>');
}
function invitarAmigos(){
  var code=SOCIAL.profile&&SOCIAL.profile.friend_code;
  var url=location.origin&&location.origin!=="null"?location.origin+location.pathname:"";
  var txt="Estoy usando Bibliomapa para saber qué biblioteca está abierta y con sitio, y estudiar con amigos."+(code?" Añádeme con mi código: "+code+".":"")+(url?" "+url:"");
  if(navigator.share){navigator.share({title:"Bibliomapa · Bibliotecas de España",text:txt}).catch(function(){});}
  else{try{navigator.clipboard.writeText(txt);showToast("Invitación copiada: pégala en WhatsApp");}catch(e){prompt("Copia y envía este mensaje:",txt);}}
}
function extrasOn(){return !(DATA&&DATA.extras===false);}
function applyExtras(){
  var on=extrasOn();
  document.body.classList.toggle("no-extras",!on);
  var c=$("chkExtras"); if(c)c.checked=on;
  if(!on&&$("studyOfferPanel")&&!$("studyOfferPanel").classList.contains("hidden")){var b=document.querySelector('#studyTab button[data-t="crono"]');if(b)b.click();}
}

/* ===================== NAVEGACIÓN ===================== */
const VIEWS={map:"viewMap",study:"viewStudy",friends:"viewFriends",cal:"viewCal",events:"viewEvents",blog:"viewBlog",profile:"viewProfile"};
function goView(v){
  for(var k in VIEWS){ $(VIEWS[k]).classList.toggle("hidden",k!==v); }
  // pestañas secundarias (Agenda, Eventos, Blog) se abren desde Perfil
  var tab={events:"profile",blog:"profile"}[v]||v;
  document.querySelectorAll(".dock button").forEach(function(b){b.classList.toggle("on",b.dataset.view===tab);});
  if(v==="map"&&window.__map){setTimeout(function(){window.__map.invalidateSize();},120);}
  if(v==="study"){renderStudy();renderStudyRoom();if(SOCIAL.room)loadRoomMembers().then(renderStudyRoom);}
  if(v==="cal")renderCal();
  if(v==="events")renderEvents();
  if(v==="blog")renderBlog();
  if(v==="profile"||v==="friends")renderProfile();
  if(v==="friends")renderStories();
}


/* ===================== AFLUENCIA / OCUPACIÓN ===================== */
const OCC_LEVELS={
  libre:{score:1,label:"Libre",emoji:"🟢",className:"od-libre"},
  media:{score:2,label:"Media",emoji:"🟡",className:"od-media"},
  llena:{score:3,label:"Llena",emoji:"🔴",className:"od-llena"}
};
function occKey(i){return "bib_"+i;}
let OCC_CACHE={}; // afluencia compartida vía Supabase, refrescada periódicamente
async function loadOccupancyCloud(){
  var sb=socialClient(); if(!sb)return;
  var cutoff=new Date(Date.now()-OCC_TTL_MIN*60000).toISOString();
  var res=await sb.from("occupancy_reports").select("bib_index,level,created_at").gte("created_at",cutoff);
  if(res.error){console.warn(res.error);return;}
  var grouped={};
  (res.data||[]).forEach(function(r){
    var k=occKey(r.bib_index);
    if(!grouped[k])grouped[k]=[];
    grouped[k].push({level:r.level,ts:new Date(r.created_at).getTime()});
  });
  OCC_CACHE=grouped;
}
function occAll(){return (socialClient()&&SOCIAL.user)?OCC_CACHE:Brain.getOccupancy();}
function occPrune(all){
  if(socialClient()&&SOCIAL.user)return all; // los reportes de Supabase ya llegan filtrados por antigüedad
  var cutoff=Date.now()-OCC_TTL_MIN*60000, changed=false;
  for(var k in all){
    var oldLen=(all[k]||[]).length;
    all[k]=(all[k]||[]).filter(function(r){return r&&r.ts>=cutoff&&OCC_LEVELS[r.level];}).slice(-50);
    if(all[k].length!==oldLen)changed=true;
    if(!all[k].length){delete all[k];changed=true;}
  }
  if(changed)Brain.saveOccupancy(all);
  return all;
}
function occSummary(i){
  var all=occPrune(occAll()), arr=all[occKey(i)]||[];
  if(!arr.length)return null;
  var now=Date.now(), sum=0, wsum=0, last=0;
  arr.forEach(function(r){
    var ageMin=Math.max(0,(now-r.ts)/60000);
    var weight=Math.max(.35,1-(ageMin/OCC_TTL_MIN)*.65);
    sum+=OCC_LEVELS[r.level].score*weight; wsum+=weight;
    if(r.ts>last)last=r.ts;
  });
  var avg=sum/wsum;
  var level=avg>=2.35?"llena":(avg>=1.65?"media":"libre");
  var age=Math.max(0,Math.round((now-last)/60000));
  return {level:level,info:OCC_LEVELS[level],count:arr.length,age:age,avg:avg};
}
function occStatusHTML(i,compact){
  var o=occSummary(i);
  if(!o){return '<div class="occ-empty">⚪ Sin datos recientes de afluencia</div>';}
  return '<div class="occ-report"><span class="od '+o.info.className+'"></span><span><b>'+o.info.label+'</b> · '+o.count+' reporte'+(o.count===1?'':'s')+' · hace '+o.age+' min</span></div>'+(compact?'':'<div class="occ-source">Caduca a los '+OCC_TTL_MIN+' min. Basado en reportes de usuarios de la app.</div>');
}
function occControlsHTML(i){
  return '<div class="occ-title">Afluencia ahora</div>'+occStatusHTML(i,false)+
    '<div class="occ" aria-label="Reportar afluencia">'+
    '<button data-o="libre" onclick="reportOcc('+i+',\'libre\')">🟢 Libre</button>'+
    '<button data-o="media" onclick="reportOcc('+i+',\'media\')">🟡 Media</button>'+
    '<button data-o="llena" onclick="reportOcc('+i+',\'llena\')">🔴 Llena</button>'+
    '</div>'+
    '<div id="occHist'+i+'" class="occ-hist-wrap"><button class="linkbtn" style="font-size:var(--fs-xs)" onclick="showOccHistory('+i+')">📊 Ver ocupación habitual</button></div>';
}
// showOccHistory (tendencia de ocupación, pide Supabase) → app-extra.js
async function addOccReport(i,level,silent){
  if(!OCC_LEVELS[level])return;
  var sb=socialClient();
  if(sb&&SOCIAL.user){
    var ins=await sb.from("occupancy_reports").insert({bib_index:i,level:level,user_id:SOCIAL.user.id});
    if(ins.error){showToast("No se pudo enviar el reporte");return;}
    await loadOccupancyCloud();
    refreshOccUI(i);
    if(!silent)showToast("Afluencia actualizada: "+OCC_LEVELS[level].label.toLowerCase());
    return;
  }
  var all=occPrune(occAll()), k=occKey(i);
  if(!all[k])all[k]=[];
  all[k].push({level:level,ts:Date.now(),user:CURRENT||"anon"});
  all[k]=all[k].slice(-50);
  Brain.saveOccupancy(all);
  refreshOccUI(i);
  if(!silent)showToast("Afluencia actualizada: "+OCC_LEVELS[level].label.toLowerCase());
}
function reportOcc(i,level){addOccReport(i,level,false);}
function refreshOccUI(i){
  buildList();
  if(markers&&markers.length){
    // Los popups se generan al abrirse: solo hay que refrescar el que esté abierto.
    if(typeof i==="number"&&markers[i]){
      if(window.__pinEnDom)window.__pinEnDom(i);
      if(markers[i].setIcon)markers[i].setIcon(chinchetaIcon(i));
      if(window.__map&&window.__map.hasLayer(markers[i])){if(markers[i].isPopupOpen())markers[i].getPopup().update();else markers[i].openPopup();}
    }else{
      // los iconos se reutilizan por variante: solo se repinta la chincheta cuyo estado ha cambiado
      markers.forEach(function(mk,j){var ic=chinchetaIcon(j);if(mk.setIcon&&mk.options.icon!==ic)mk.setIcon(ic);if(mk.isPopupOpen())mk.getPopup().update();});
    }
    if(window.__repintarPines)window.__repintarPines();
  }
}

/* ===================== MAPA Y LISTA ===================== */
let markers=[];
function popIconRow(b){
  var ac=b.acceso||{tipo:"desconocido"}, ax=b.accesibilidad||{};
  var chips=[];
  chips.push(ac.tipo==="libre"?"🎫 Libre":(ac.tipo==="restringido"?"🔒 Restringido":"❔ Acceso"));
  if(b.gratuito===true)chips.push("💶 Gratis");
  else if(b.gratuito===false)chips.push("💶 De pago");
  if(b.capacidad)chips.push("🪑 "+b.capacidad);
  if(ax.sillaRuedas===true)chips.push("♿");
  if(b.recursos&&b.recursos.indexOf("wifi")!==-1)chips.push("📶");
  return '<div class="pop-chips">'+chips.map(function(c){return '<span class="pop-chip">'+c+'</span>';}).join("")+'</div>';
}
/* ===== FAVORITAS (DATA.fav = array de nombres de biblioteca; vale igual para Navarra y el resto de España) ===== */
function esFavorita(i){var b=BIBLIOTECAS[i];return !!(b&&DATA&&Array.isArray(DATA.fav)&&DATA.fav.indexOf(b.nombre)!==-1);}
function nFavoritas(){return DATA&&Array.isArray(DATA.fav)?BIBLIOTECAS.filter(function(b){return DATA.fav.indexOf(b.nombre)!==-1;}).length:0;}
function favBtnHTML(i,enFicha){
  var on=esFavorita(i);
  return '<button class="favbtn'+(on?' on':'')+(enFicha?' infic':'')+'" title="'+(on?'Quitar de favoritas':'Añadir a favoritas')+'" aria-label="'+(on?'Quitar de favoritas':'Añadir a favoritas')+'" aria-pressed="'+on+'" onclick="event.stopPropagation();toggleFav('+i+','+(enFicha?'true':'false')+')">'+(on?'★':'☆')+(enFicha?(on?' Favorita':' Añadir a favoritas'):'')+'</button>';
}
function toggleFav(i,enFicha){
  if(!DATA){showToast("Inicia sesión para guardar favoritas");return;}
  var b=BIBLIOTECAS[i]; if(!b)return;
  if(!Array.isArray(DATA.fav))DATA.fav=[];
  var k=DATA.fav.indexOf(b.nombre), ahora=k===-1;
  if(ahora)DATA.fav.push(b.nombre); else DATA.fav.splice(k,1);
  saveUserData();
  if(!nFavoritas()&&LIST_FILTERS.fav){LIST_FILTERS.fav=false;saveJSON("bpna_list_filters",LIST_FILTERS);}
  if(window.__listReady)buildList();
  // El popup se genera bajo demanda (bindPopup con función): no se sustituye por texto fijo,
  // basta con regenerarlo si está abierto; si está cerrado, se rehará al abrirse.
  if(markers&&markers[i]&&markers[i].isPopupOpen&&markers[i].isPopupOpen())markers[i].getPopup().update();
  if(enFicha)openBibDetailModal(i);
  actualizarBadge();
  showToast(ahora?"★ Añadida a favoritas":"Quitada de favoritas");
}
function popupHTML(b,i){
  var abierto=estadoBib(b);
  var cal=horarioVigente(b),hoy=new Date().getDay();
  var hoyTr=cal[hoy]||[];
  var hoyTxt=hoyTr.length?hoyTr.map(function(t){return fmtHoras(t[0])+"–"+fmtHoras(t[1]);}).join(", "):"Cerrado hoy";
  var distTxt="";
  if(window.__userPos){
    var dm=distMetros(window.__userPos.lat,window.__userPos.lon,b.lat,b.lon);
    distTxt=dm<1000?Math.round(dm)+" m":(dm/1000).toFixed(1)+" km";
  }
  var s='<div class="pop pop-compact"><h2>'+escapeHTML(b.nombre)+'</h2>';
  s+='<div class="pop-meta"><span class="estado '+(b.sinHorario?"unk":(abierto?"open":"closed"))+'">'+(b.sinHorario?"● Horario sin confirmar":(abierto?"● Abierta":"● Cerrada"))+'</span>'+(distTxt?'<span class="pop-dist">📍 '+distTxt+'</span>':'')+favBtnHTML(i)+'</div>';
  s+='<div class="pop-today">'+escapeHTML(estadoTexto(b).txt)+'</div>';
  s+=rinconHTML(b);
  s+=popIconRow(b);
  s+=notaExamenHTML(b,true);
  if(epocaExamenes()&&esUPNA(b))s+='<div class="pop-today" style="color:#b45309">⚠️ En exámenes la sala suele reservarse a la comunidad UPNA</div>';
  var o=occSummary(i);
  s+='<div style="margin-top:10px">'+(o?('<div class="occ-report" style="justify-content:center"><span class="od '+o.info.className+'"></span><span><b>'+o.info.label+'</b></span></div>'):'<div class="occ-empty">⚪ Sin datos recientes de afluencia</div>')+'</div>';
  s+='<button class="btnstudy" onclick="startStudyAt('+i+')">▶ Estudiar aquí</button>';
  s+=shareBibBtnHTML(i);
  s+='<button class="linkbtn" style="display:block;margin:8px auto 0" onclick="openBibDetailModal('+i+')">Horario, acceso y cómo llegar →</button>';
  s+='</div>';
  return s;
}
/* ===== Compartir una biblioteca =====
   Si la biblioteca tiene ficha SEO, su URL (https://bibliomapa.es/bibliotecas/<prov>/<slug>/: título y vista previa
   propios). La ruta no se puede deducir en la app (choques de nombres, provincia deducida, temporada-examenes.js):
   la escribe generar_paginas_seo.js en fichas.json ({índice: ruta}), que se baja en segundo plano tras la carga.
   Si aún no está, falla o la ruta no casa con el nombre, https://bibliomapa.es/#bib=<índice>-<nombre> (el que entiende
   comprobarEnlaceCompartido) con «&o=c» (origen: compartido) para poder contar, solo si algún día se enciende
   analitica.js, cuántos llegan por un enlace compartido; el manejador lo lee y lo quita de la barra. La URL de la ficha
   va limpia, sin «?o=c»: es la canónica que indexa Google y una consulta la duplicaría (y analitica.js descarta la
   consulta de todos modos). Tocar el botón nunca usa la red. Sin datos personales. */
function slugBib(s){return String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
var FICHAS=null;
function cargarFichas(){
  return cargarFichas.p||(cargarFichas.p=fetch("fichas.json").then(function(r){if(!r.ok)throw 0;return r.json();})
    .then(function(j){FICHAS=j&&typeof j==="object"?j:null;},function(){cargarFichas.p=null;}));
}
window.addEventListener("load",function(){setTimeout(function(){if(window.requestIdleCallback)requestIdleCallback(cargarFichas,{timeout:5000});else cargarFichas();},3000);});
// Ruta de la ficha de i, solo si tiene forma de ruta de ficha y empieza como el nombre (fichas.json viejo → #bib=).
function rutaFicha(i){
  var r=FICHAS&&FICHAS[i],b=BIBLIOTECAS[i],m=typeof r==="string"&&/^\/bibliotecas\/[a-z0-9-]+\/([a-z0-9-]+)\/$/.exec(r);
  if(!m||!b)return null;var n=slugBib(b.nombre),k=Math.min(12,n.length,m[1].length);
  return n.slice(0,k)===m[1].slice(0,k)?r:null;
}
function enlaceBib(i){var r=rutaFicha(i);if(r)return "https://bibliomapa.es"+r;var b=BIBLIOTECAS[i];return "https://bibliomapa.es/#bib="+i+"-"+slugBib(b.nombre).slice(0,40)+"&o=c";}
// «abierta hoy …» solo con horario verificado (fuente https y fecha); si no, solo el nombre.
function textoCompartirBib(b){
  var t=b.nombre;
  if(!b.sinHorario&&/^https?:\/\//.test(b.fuenteHorario||"")&&/^\d{4}-\d{2}-\d{2}$/.test(b.verificadoHorario||"")){
    var tr=horarioVigente(b)[ahoraEn(b).getDay()]||[];
    if(tr.length)t+=" · abierta hoy "+tr.map(function(x){return fmtHoras(x[0])+"–"+fmtHoras(x[1]);}).join(", ");
  }
  return t+" · en Bibliomapa, bibliotecas para estudiar";
}
function shareBibBtnHTML(i){
  return '<button class="btn sm ghost bib-share" aria-label="'+escapeHTML("Compartir "+BIBLIOTECAS[i].nombre)+'" onclick="event.stopPropagation();compartirBib('+i+')">🔗 Compartir</button>';
}
function copiarEnlaceBib(url){
  function viejo(){try{var ta=document.createElement("textarea");ta.value=url;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}catch(e){}showToast("Enlace copiado");}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){showToast("Enlace copiado");},viejo);return;}}catch(e){}
  viejo();
}
function compartirBib(i){
  var b=BIBLIOTECAS[i]; if(!b)return;
  var url=enlaceBib(i), datos={title:b.nombre+" · Bibliomapa",text:textoCompartirBib(b),url:url};
  if(navigator.share){
    try{navigator.share(datos).catch(function(e){if(!(e&&e.name==="AbortError"))copiarEnlaceBib(url);});return;}
    catch(e){if(e&&e.name==="AbortError")return;}
  }
  copiarEnlaceBib(url);
}
function actualizarAcciones(b){
  var elName=$("selName"),actRuta=$("actRuta"),actTel=$("actTel"),actWeb=$("actWeb");
  if(!elName)return;
  if(!b){elName.textContent="Pincha una chincheta";elName.classList.add("empty");
    [actRuta,actTel,actWeb].forEach(function(a){a.classList.add("disabled");});return;}
  elName.textContent=b.nombre;elName.classList.remove("empty");
  actRuta.href="https://www.google.com/maps/dir/?api=1&destination="+b.lat+","+b.lon;actRuta.classList.remove("disabled");
  if(b.tel){actTel.href="tel:"+b.tel.replace(/\s/g,"");actTel.classList.remove("disabled");}else{actTel.classList.add("disabled");}
  if(b.web){actWeb.href=b.web;actWeb.classList.remove("disabled");}else{actWeb.classList.add("disabled");}
}
window.__selBib=function(i){
  var b=BIBLIOTECAS[i];actualizarAcciones(b);
  // Sin clústeres, las chinchetas lejanas se dibujan en un canvas: la elegida pasa a ser L.marker en el mapa
  if(window.__pinEnDom&&markers[i])window.__pinEnDom(i,true);
  markers.forEach(function(mk,j){var el=mk&&mk.getElement&&mk.getElement();
    if(el){var ch=el.querySelector(".chincheta");if(ch)ch.classList.toggle("sel",j===i);}});
  document.querySelectorAll("#list .card").forEach(function(c){c.classList.toggle("active",+c.dataset.i===i);});
  // Las chinchetas se añaden al mapa por lotes después de abrir la app: si aún no están todas,
  // se centra el mapa cuando terminen (enlace #bib o un toque muy rápido nada más abrir).
  if(window.__map&&markers[i]&&!window.__marcadoresListos){window.__selPendiente=i;return;}
  if(window.__map&&markers[i]){
    var mk=markers[i], cap=window.__capaBibs;
    if(cap&&cap.zoomToShowLayer){window.__map.setView([b.lat,b.lon],16,{animate:false});cap.zoomToShowLayer(mk,function(){
      var el=mk.getElement&&mk.getElement();if(el){var ch=el.querySelector(".chincheta");if(ch)ch.classList.add("sel");}mk.openPopup();});}
    // El autoPan del popup a mitad del vuelo choca con flyTo (la ficha acababa bajo la cabecera): se abre al aterrizar.
    else{window.__vuelo=i;window.__map.once("moveend",function(){if(window.__vuelo===i)mk.openPopup();});
      window.__map.flyTo([b.lat,b.lon],16,{duration:.6});}
  }
};
// La lista lateral se construye SIEMPRE (no depende de Leaflet)
function buildList(){
  window.__listReady=true;
  // Con el panel cerrado no se ve la lista: solo hace falta la tarjeta "Te recomiendo". Las 120 fichas
  // se construyen al abrirlo (abrirLista llama otra vez a buildList), no al arrancar ni en cada refresco.
  if($("libPanel").classList.contains("hidden")){renderNowCard();return;}
  var verano=esVerano(new Date());
  $("seasonTag").textContent=verano?"Horario de verano":"Horario de invierno";
  var list=$("list");list.innerHTML="";
  if(LIST_FILTERS.fav&&!nFavoritas())LIST_FILTERS.fav=false;
  syncListFilterButtons();
  var F=LIST_FILTERS, idx=[], q=normTxt(($("listSearch")||{}).value||"").trim();
  BIBLIOTECAS.forEach(function(b,i){
    if(F.fav&&!esFavorita(i))return;
    if(F.examenes&&!examenDeBib(b))return;
    if(F.abiertas&&!estadoBib(b))return;
    if(F.pronto&&!abrePronto(b))return;
    if(F.finde&&!abiertaFinde(b))return;
    if(F.tarde&&!abiertaHastaTarde(b))return;
    if(F.libre&&!(b.acceso&&b.acceso.tipo==="libre"))return;
    if(F.wifi&&!(b.recursos&&b.recursos.indexOf("wifi")!==-1))return;
    if(F.horario&&b.sinHorario)return;
    if(F.uni&&!(b.tipoBib==="universidad"||/universi|UPNA|campus|CRAI/i.test(b.nombre)))return;
    // texto de búsqueda normalizado una sola vez por biblioteca (antes se recalculaba en cada tecla)
    if(q&&(b._q||(b._q=normTxt(b.nombre+" "+(b.ciudad||"")+" "+(b.provincia||"")+" "+(b.dir||"")))).indexOf(q)===-1)return;
    idx.push(i);
  });
  if(F.cerca&&window.__userPos){
    var up=window.__userPos;
    idx.sort(function(a,c){return distMetros(up.lat,up.lon,BIBLIOTECAS[a].lat,BIBLIOTECAS[a].lon)-distMetros(up.lat,up.lon,BIBLIOTECAS[c].lat,BIBLIOTECAS[c].lon);});
  }else if(F.pronto){
    idx.sort(function(a,c){return abrePronto(BIBLIOTECAS[a]).enMin-abrePronto(BIBLIOTECAS[c]).enMin;});
  }else if(F.tarde){
    idx.sort(function(a,c){return horaCierre(BIBLIOTECAS[c])-horaCierre(BIBLIOTECAS[a]);});
  }
  if(!idx.length)list.innerHTML='<div class="empty-note">Ninguna biblioteca cumple estos filtros'+(F.wifi?' (el wifi solo figura donde está confirmado)':'')+(F.pronto?' (ninguna cerrada abre en los próximos '+PRONTO_MIN+' min)':'')+(F.tarde?' (ninguna abierta cierra a las 21:00 o más tarde)':'')+(F.examenes?' (solo figuran las que han publicado su calendario de exámenes en su web oficial)':'')+(F.finde?': ninguna con horario confirmado abre '+findeFrase()+' (las de horario sin confirmar no cuentan). Prueba otra hora o «a cualquier hora»':'')+'.</div>';
  var total=idx.length, LIM=120;
  if(total>LIM){idx=idx.slice(0,LIM);}
  idx.forEach(function(i){
    var b=BIBLIOTECAS[i];
    var abierto=estadoBib(b), pr=F.pronto?abrePronto(b):null;
    var distTxt="";
    if(window.__userPos){
      var dm=distMetros(window.__userPos.lat,window.__userPos.lon,b.lat,b.lon);
      distTxt=" · 📍"+(dm<1000?Math.round(dm)+"m":(dm/1000).toFixed(1)+"km");
    }
    var card=document.createElement("div");card.className="card";card.dataset.i=i;
    card.innerHTML='<h3>'+(esFavorita(i)?'<span class="favmark" title="Favorita">★</span> ':'')+escapeHTML(cortoNombre(b.nombre))+'</h3><div class="row"><span class="dot '+(b.sinHorario?"unk":(abierto?"open":"closed"))+'"></span>'+escapeHTML(estadoTexto(b).txt+(pr?" (en "+(pr.enMin<60?pr.enMin+" min":Math.floor(pr.enMin/60)+" h "+(pr.enMin%60)+" min")+")":"")+(b.ciudad?" · "+b.ciudad:""))+escapeHTML(distTxt)+(b.rating!=null?'<span class="rate">★ '+b.rating.toFixed(1)+'</span>':'')+'</div>'+(F.finde?'<div class="finde-h">📅 '+findeHoras(b)+'</div>':'')+occStatusHTML(i,true);
    card.addEventListener("click",function(){window.__selBib(i);});
    list.appendChild(card);
  });
  var activos=Object.keys(F).some(function(k){return F[k];});
  if(total>LIM){var more=document.createElement("div");more.className="empty-note";more.textContent="Mostrando "+LIM+" de "+total+". Busca por nombre o ciudad, o usa «Más cercanas».";list.appendChild(more);}
  renderNowCard();
  activos=activos||!!q;
  $("panelCount").textContent=activos?(total+" de "+BIBLIOTECAS.length+" bibliotecas"):(BIBLIOTECAS.length+" bibliotecas en España");
}
function normTxt(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
// Filtros de la lista (se recuerdan en este navegador). "Más cercanas" pide la ubicación si aún no la hay.
// "Abiertas ahora" depende de la hora: se recalcula cada minuto aunque no lleguen datos nuevos.
setInterval(function(){if(!window.__listReady)return; if(LIST_FILTERS.abiertas||LIST_FILTERS.pronto||LIST_FILTERS.tarde)buildList(); else renderNowCard();},60000);
(function(){var ls=$("listSearch");if(!ls)return;var tmo;ls.addEventListener("input",function(){clearTimeout(tmo);tmo=setTimeout(buildList,200);});})();
var LIST_FILTERS=Object.assign({examenes:false,fav:false,abiertas:false,pronto:false,tarde:false,finde:false,cerca:false,libre:false,wifi:false,horario:false,uni:false},loadJSON("bpna_list_filters",{}));
// «📅 Fin de semana»: ¿abierta el sábado/domingo de este fin de semana (o del próximo, de lunes a viernes) a una hora?
// d: 6 sáb, 0 dom, -1 cualquiera de los dos; h: hora en punto o -1 a cualquier hora. Por defecto, sábado a las 17:00.
// Sin horario confirmado nunca cuenta como abierta (no se inventa).
var FINDE=Object.assign({d:6,h:17},loadJSON("bpna_finde",{}));
function findeDias(){return FINDE.d<0?[6,0]:[FINDE.d];}
function fechaFinde(d,hh){var f=new Date(),w=f.getDay();f.setDate(f.getDate()+(w===0?-1:6-w)+(d===0?1:0));f.setHours(hh<0?12:hh,0,0,0);return f;}
function abiertaFinde(b){if(b.sinHorario)return false;
  return findeDias().some(function(d){var f=fechaFinde(d,FINDE.h);return FINDE.h<0?(horarioVigente(b,f)[d]||[]).length>0:estadoBib(b,f);});}
function findeHoras(b){return findeDias().map(function(d){var t=horarioVigente(b,fechaFinde(d,12))[d]||[];
  return DIAS[d]+" "+(t.length?t.map(function(x){return fmtHoras(x[0])+"–"+fmtHoras(x[1]);}).join(", "):"cerrada");}).join(" · ");}
function findeFrase(){return "el "+(FINDE.d<0?"sábado o domingo":FINDE.d?"sábado":"domingo")+(FINDE.h<0?"":" a las "+FINDE.h+":00");}
(function(){var sd=$("findeDia"),sh=$("findeHora");if(!sd||!sh)return;
  for(var k=8;k<=22;k++)sh.add(new Option("a las "+k+":00",k));
  function cambia(){FINDE={d:+sd.value,h:+sh.value};saveJSON("bpna_finde",FINDE);buildList();}
  sd.addEventListener("change",cambia);sh.addEventListener("change",cambia);
  $("findeSel").addEventListener("click",function(e){e.stopPropagation();});})();
function syncListFilterButtons(){
  // «Temporada de exámenes» solo se ve si hay aperturas extraordinarias vigentes o en los próximos 30 días
  var ex=document.querySelector('#listFilters [data-f="examenes"]'),hay=hayTemporadaExamenes();
  if(ex)ex.hidden=!hay; if(!hay&&LIST_FILTERS.examenes)LIST_FILTERS.examenes=false;
  document.querySelectorAll("#listFilters button").forEach(function(btn){btn.classList.toggle("on",!!LIST_FILTERS[btn.dataset.f]);});
  var fb=document.querySelector('#listFilters [data-f="fav"]'),nf=nFavoritas(); if(fb)fb.textContent="★ Favoritas"+(nf?" ("+nf+")":"");
  var fs=$("findeSel");if(fs){fs.hidden=!LIST_FILTERS.finde;$("findeDia").value=FINDE.d;$("findeHora").value=FINDE.h;
    var fm=function(x){return x.getDate()+" "+"ene feb mar abr may jun jul ago sep oct nov dic".split(" ")[x.getMonth()];};
    $("findeFecha").textContent=(new Date().getDay()%6?"Próximo":"Este")+" fin de semana: "+fm(fechaFinde(6,12))+" – "+fm(fechaFinde(0,12));}
}
document.querySelectorAll("#listFilters button").forEach(function(btn){
  btn.addEventListener("click",function(e){
    e.stopPropagation();
    var f=btn.dataset.f;
    if(f==="fav"&&!LIST_FILTERS.fav&&!nFavoritas()){showToast("Pulsa ☆ en una biblioteca para añadirla a favoritas");return;}
    LIST_FILTERS[f]=!LIST_FILTERS[f];
    // "Abren pronto" (cerradas) no se puede combinar con "Abiertas ahora" ni con "Hasta tarde"
    if(LIST_FILTERS[f]){if(f==="pronto"){LIST_FILTERS.abiertas=false;LIST_FILTERS.tarde=false;}else if(f==="abiertas"||f==="tarde")LIST_FILTERS.pronto=false;}
    // «Fin de semana» mira otro día: no se mezcla con los filtros de «ahora»
    if(LIST_FILTERS[f]){if(f==="finde")LIST_FILTERS.abiertas=LIST_FILTERS.pronto=LIST_FILTERS.tarde=false;else if(/^(abiertas|pronto|tarde)$/.test(f))LIST_FILTERS.finde=false;}
    saveJSON("bpna_list_filters",LIST_FILTERS);
    if(f==="cerca"&&LIST_FILTERS.cerca&&!window.__userPos){locateMe();}
    buildList();
  });
});
// Color de la chincheta según la afluencia reportada (sin números): verde/ámbar/rojo, gris si está cerrada, morado si no hay datos.
// Solo hay unas pocas variantes de chincheta: se reutiliza un L.divIcon por variante en vez de crear 2616.
// Las de horario sin confirmar nunca cuentan como abiertas, así que no se calcula su estado.
var _iconosChincheta={};
function chinchetaIcon(i){
  var b=BIBLIOTECAS[i], abierto=!b.sinHorario&&estadoBib(b);
  var occClass="";
  if(abierto){var o=occSummary(i); if(o)occClass=" occ-"+o.level;}
  var cls="chincheta"+(b.sinHorario?" unk":(abierto?"":" closed"))+occClass;
  if(!_iconosChincheta[cls]){_iconosChincheta[cls]=L.divIcon({className:"",html:'<div class="'+cls+'"><div class="cuerpo"></div><div class="punta"></div></div>',iconSize:[34,44],iconAnchor:[17,44],popupAnchor:[0,-44]});_iconosChincheta[cls]._cls=cls;}
  return _iconosChincheta[cls];
}
// "Mi ubicación": la pinta en el propio mapa, nunca abre Google Maps ni ninguna app externa.
window.__userPos=null;
window.__userMarker=null;
function locateMe(){
  if(!navigator.geolocation){showToast("Tu navegador no admite geolocalización");return;}
  var btn=$("btnLocate"); if(btn)btn.classList.add("active");
  navigator.geolocation.getCurrentPosition(function(pos){
    window.__userPos={lat:pos.coords.latitude,lon:pos.coords.longitude};
    if(window.__map){
      var icon=L.divIcon({className:"",html:'<div class="user-dot-wrap"><div class="user-dot"></div></div>',iconSize:[20,20],iconAnchor:[10,10]});
      if(window.__userMarker){window.__userMarker.setLatLng([window.__userPos.lat,window.__userPos.lon]);}
      else{window.__userMarker=L.marker([window.__userPos.lat,window.__userPos.lon],{icon:icon,zIndexOffset:1000}).addTo(window.__map).bindPopup('<div class="pop" style="text-align:center"><b>📍 Estás aquí</b></div>');}
      window.__map.flyTo([window.__userPos.lat,window.__userPos.lon],15,{duration:.6});
    }
    buildList();renderNowCard();
    if(markers&&markers.length)markers.forEach(function(mk,j){if(mk.getPopup()&&mk.isPopupOpen())mk.getPopup().update();});
    showToast("Ubicación encontrada");
  },function(err){
    if(btn)btn.classList.remove("active");
    showToast(err.code===1?"Permiso de ubicación denegado":"No se pudo obtener tu ubicación");
    if(LIST_FILTERS.cerca&&!window.__userPos){LIST_FILTERS.cerca=false;saveJSON("bpna_list_filters",LIST_FILTERS);buildList();}
  },{timeout:8000,enableHighAccuracy:true});
}
// El mapa con chinchetas se monta cuando Leaflet está disponible
function initMap(){
  // __mapReady ya mientras espera a Leaflet: otra llamada (p. ej. un segundo enterApp) no monta un segundo mapa
  window.__mapReady=true;
  // Con red lenta Leaflet puede tardar: se le espera hasta 60 s y, si no llega, aviso con «Reintentar»
  if(typeof L==="undefined"){if((initMap._n=(initMap._n||0)+1)<240)setTimeout(initMap,250);else mapaSinCargar();return;}
  // markercluster llega justo detrás de Leaflet (o de su copia en jsdelivr): se le esperan hasta 3 s
  if(!L.markerClusterGroup&&(initMap._c=(initMap._c||0)+1)<12){setTimeout(initMap,250);return;}
  // Vista inicial ya en L.map: tu biblioteca habitual si la tienes; si no, toda España (península y Baleares).
  // Antes se abría en Pamplona y luego se encuadraba: se pedían teselas de Pamplona que nadie veía.
  var hab0=-1;try{hab0=bibHabitual();}catch(e){}
  var map=L.map("map",{zoomControl:false,scrollWheelZoom:true,minZoom:5,maxZoom:18});
  if(hab0>=0)map.setView([BIBLIOTECAS[hab0].lat,BIBLIOTECAS[hab0].lon],12,{animate:false});
  else map.fitBounds(L.latLngBounds([[36.0,-9.3],[43.8,4.3]]),{animate:false});
  window.__map=map;
  // La cabecera es fija y va ENCIMA del mapa: el autoPan de los popups cuenta su altura real (+12 px) para que
  // la ficha (y su ×) no quede debajo, p. ej. al llegar por /#bib=…, con la chincheta centrada. Se hereda por prototipo.
  var margenCab=function(){var t=document.querySelector(".topbar");L.Popup.prototype.options.autoPanPaddingTopLeft=L.point(12,(t?Math.ceil(t.getBoundingClientRect().bottom):0)+12);};
  margenCab();window.addEventListener("resize",margenCab);
  L.control.zoom({position:"bottomright"}).addTo(map);
  document.getElementById("map").style.background="#eef2f7";

  // ====== PLANO VECTORIAL DE NAVARRA (respaldo sin servidores) ======
  // El plano (≈15 KB de coordenadas) va en plano-navarra.js y solo se descarga si hace falta.
  function geomToLatLngs(geom){
    function ring(r){return r.map(function(c){return [c[1],c[0]];});}
    if(geom.type==="Polygon") return geom.coordinates.map(ring);
    return geom.coordinates.map(function(poly){return poly.map(ring);});
  }
  function ponerPlano(){
    var pintar=function(){
      var PLANO=window.PLANO_NAVARRA; if(!PLANO||map.hasLayer(capaCalles))return;
      var capaPlano=L.layerGroup();
      PLANO.vecinas.forEach(function(g){
        L.polygon(geomToLatLngs(g),{stroke:true,color:"#dbe1ea",weight:1,fill:true,fillColor:"#e4e9f0",fillOpacity:1,interactive:false}).addTo(capaPlano);
      });
      L.polygon(geomToLatLngs(PLANO.navarra),{stroke:true,color:"#8b7bef",weight:2,fill:true,fillColor:"#fbfaff",fillOpacity:1,interactive:false}).addTo(capaPlano);
      capaPlano.addTo(map);
    };
    if(window.PLANO_NAVARRA)return pintar();
    var s=document.createElement("script");s.src="plano-navarra.js";s.async=true;s.onload=pintar;document.head.appendChild(s);
  }

  // ====== MAPA BASE: calles; si el servidor de teselas falla, plano vectorial sin servidores ======
  var capaCalles=L.tileLayer("https://tile.openstreetmap.de/{z}/{x}/{y}.png",
    {attribution:"&copy; OpenStreetMap contributors",maxZoom:18}).addTo(map);
  var fallos=0;
  capaCalles.on("tileerror",function(){
    if(++fallos===8&&map.hasLayer(capaCalles)){map.removeLayer(capaCalles);ponerPlano();}
  });
  markers=[];
  // (La vista inicial se fija arriba, ANTES de añadir las chinchetas: si se encuadra después, el cambio
  // de zoom hace que markercluster reagrupe con animación las chinchetas ya puestas, _forceLayout.)
  // Con miles de bibliotecas, las muy próximas se agrupan, pero el grupo también es una chincheta
  // (con el número encima) y a partir del zoom 11 cada biblioteca tiene la suya.
  window.__marcadoresListos=false;
  function marcadoresListos(){
    if(window.__marcadoresListos)return;
    window.__marcadoresListos=true;
    var k=window.__selPendiente;window.__selPendiente=null;
    if(typeof k==="number")window.__selBib(k);
  }
  // chunkedLoading: markercluster reparte el agrupado de las 2616 entre fotogramas en vez de
  // bloquear la primera pintura; chunkProgress avisa cuando ha procesado todas.
  var capaBibs=(L.markerClusterGroup?L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:28,disableClusteringAtZoom:11,spiderfyOnMaxZoom:false,
    chunkedLoading:true,chunkProgress:function(hechas,total){if(hechas>=total)marcadoresListos();},
    iconCreateFunction:function(c){var n=c.getChildCount();
      return L.divIcon({className:"",html:'<div class="chincheta grupo"><div class="cuerpo"></div><div class="punta"></div><b class="cnt">'+(n>999?"999+":n)+'</b></div>',iconSize:[34,44],iconAnchor:[17,44]});}
  }):L.layerGroup()).addTo(map);
  window.__capaBibs=capaBibs;
  map.attributionControl.addAttribution("Bibliotecas: &copy; Overture Maps Foundation");
  // El contenido del popup se genera al abrirlo (función), no para las 2616 de golpe. Los objetos
  // L.marker se crean ya (markers[i] existe siempre para refreshOccUI, __selBib y locateMe), pero
  // añadirlos al mapa (crear y pintar su DOM) se hace después de la primera pintura.
  BIBLIOTECAS.forEach(function(b,i){
    var mk=L.marker([b.lat,b.lon],{icon:chinchetaIcon(i)}).bindPopup(function(){return popupHTML(BIBLIOTECAS[i],i);},{maxWidth:280,offset:[0,4]});
    mk.on("click",function(){window.__selBib(i);});
    markers.push(mk);
  });
  socialRenderFriendMarkers();
  if(capaBibs.addLayers){setTimeout(function(){capaBibs.addLayers(markers);},0);return;}
  // Sin markercluster (las 2616 sueltas): cada L.marker en el DOM es su propia capa de pintado (~2600
  // Paint y segundos de Layerize con CPU 4×). Las lejanas se dibujan en un solo canvas con el mismo
  // aspecto; solo son L.marker las de la vista ampliada a partir del zoom 11, la elegida y la del popup.
  setTimeout(function(){pinesLigeros(map,capaBibs);marcadoresListos();},0);
}
// Leaflet no llegó en 60 s (sin red o CDN caídos): en vez de un mapa en blanco, aviso y botón para reintentar
function mapaSinCargar(){
  var m=$("map");if(!m)return;
  m.innerHTML='<div role="alert" style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;text-align:center;color:var(--texto)">'
    +'<b>No se pudo cargar el mapa</b><span style="color:var(--suave)">Revisa tu conexión. La lista de bibliotecas sigue funcionando.</span>'
    +'<button class="btn" style="min-height:44px" onclick="location.reload()">Reintentar</button></div>';
}
// Canvas con las chinchetas que no están en el DOM. Cada variante (abierta, cerrada, sin horario, afluencia)
// se dibuja una vez como sprite copiando el CSS de .chincheta (colores leídos de los tokens del tema).
function pinesLigeros(map,capa){
  var ZDOM=11, dom={}, fija=-1, conPopup=-1, sprites={}, raf=0, dib=[];
  var dpr=Math.min(window.devicePixelRatio||1,3), M=8;   // M: margen del sprite para la sombra
  map.createPane("pinesLigeros").style.zIndex=590;        // bajo las chinchetas (600), sobre el plano
  var cv=L.DomUtil.create("canvas","",map.getPane("pinesLigeros")), ctx=cv.getContext("2d");
  cv.style.pointerEvents="none";
  markers.forEach(function(mk,i){mk._bi=i;});
  var LIBRO=["M2 5c2-1.5 5-2 7-1v14c-2-1-5-.5-7 1V5z","M22 5c-2-1.5-5-2-7-1v14c2-1 5-.5 7 1V5z"];
  function sprite(cls){
    if(sprites[cls])return sprites[cls];
    var m=document.createElement("div");m.style.cssText="position:absolute;visibility:hidden;left:-99px";
    m.innerHTML='<div class="'+cls+'"><div class="cuerpo"></div><div class="punta"></div></div>';
    map.getContainer().appendChild(m);
    var cs=getComputedStyle(m.querySelector(".cuerpo")), fondo=cs.backgroundImage, base=cs.backgroundColor,
      punta=getComputedStyle(m.querySelector(".punta"),"::after").borderTopColor;
    m.remove();
    var c=document.createElement("canvas");c.width=(34+2*M)*dpr;c.height=(44+2*M)*dpr;
    var g=c.getContext("2d");g.scale(dpr,dpr);g.translate(M,M);
    // cuerpo: círculo blanco de 34 px (borde de 3) con box-shadow 0 4px 6px, y dentro el degradado de 28 px
    g.save();g.shadowColor="rgba(2,6,23,.35)";g.shadowOffsetY=4*dpr;g.shadowBlur=6*dpr;
    g.beginPath();g.arc(17,17,17,0,7);g.fillStyle="#fff";g.fill();g.restore();
    var col=(fondo||"").match(/rgba?\([^)]*\)/g), ang=+(((fondo||"").match(/(-?[\d.]+)deg/)||[])[1]||180)*Math.PI/180;
    var fill=base;
    if(col&&col.length>1){var dx=Math.sin(ang),dy=-Math.cos(ang),L2=(Math.abs(28*dx)+Math.abs(28*dy))/2;
      fill=g.createLinearGradient(17-dx*L2,17-dy*L2,17+dx*L2,17+dy*L2);
      col.forEach(function(k,n){fill.addColorStop(n/(col.length-1),k);});}
    g.beginPath();g.arc(17,17,14,0,7);g.fillStyle=fill;g.fill();
    // libro (el mismo trazo que .cuerpo:empty::before): 17 px centrado
    g.save();g.translate(8.5,8.5);g.scale(17/24,17/24);g.strokeStyle="#fff";g.lineWidth=2.1;g.lineCap=g.lineJoin="round";
    LIBRO.forEach(function(d){g.stroke(new Path2D(d));});g.restore();
    // punta: triángulo blanco 12×12 y dentro el de color 8×9
    g.fillStyle="#fff";g.beginPath();g.moveTo(11,32);g.lineTo(23,32);g.lineTo(17,44);g.fill();
    g.fillStyle=punta;g.beginPath();g.moveTo(13,32);g.lineTo(21,32);g.lineTo(17,41);g.fill();
    return (sprites[cls]=c);
  }
  function quiere(i,z,bb){return i===fija||i===conPopup||(z>=ZDOM&&bb.contains(markers[i].getLatLng()));}
  function poner(i,si){
    if(si&&!dom[i]){dom[i]=1;capa.addLayer(markers[i]);}
    else if(!si&&dom[i]){delete dom[i];capa.removeLayer(markers[i]);}
  }
  function pintar(ev){
    raf=0;
    var s=map.getSize(), pw=Math.round(s.x*.1), ph=Math.round(s.y*.1), w=s.x+2*pw, h=s.y+2*ph;
    var o=map.containerPointToLayerPoint([-pw,-ph]);
    L.DomUtil.setPosition(cv,o);
    if(cv.width!==w*dpr||cv.height!==h*dpr){cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+"px";cv.style.height=h+"px";}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);
    dib=[];
    for(var i=0;i<markers.length;i++){
      if(dom[i])continue;
      var ll=markers[i].getLatLng(), p=(ev&&ev.center?map._latLngToNewLayerPoint(ll,ev.zoom,ev.center):map.latLngToLayerPoint(ll)).round();
      var x=p.x-o.x, y=p.y-o.y;
      if(x<-20||y<-4||x>w+20||y>h+48)continue;
      dib.push([y,x,i]);
    }
    dib.sort(function(a,c){return a[0]-c[0];});   // como Leaflet: más abajo, encima (z-index = y)
    dib.forEach(function(d){var ic=markers[d[2]].options.icon;
      ctx.drawImage(sprite(ic._cls||"chincheta"),d[1]-17-M,d[0]-44-M,34+2*M,44+2*M);});
    dib.o=o;
  }
  function pedir(){if(!raf)raf=requestAnimationFrame(function(){pintar();});}
  function actualizar(){
    var z=map.getZoom(), bb=map.getBounds().pad(.5);
    for(var i=0;i<markers.length;i++)poner(i,quiere(i,z,bb));
    pintar();
  }
  // Toque en una chincheta del canvas: la de más arriba bajo el dedo (rectángulo del icono, 34×44)
  function bajo(e){
    if(!dib.o)return -1;
    var p=map.containerPointToLayerPoint(e.containerPoint), x=p.x-dib.o.x, y=p.y-dib.o.y;
    for(var k=dib.length-1;k>=0;k--){var d=dib[k];if(x>=d[1]-17&&x<=d[1]+17&&y>=d[0]-44&&y<=d[0])return d[2];}
    return -1;
  }
  map.on("click",function(e){var i=bajo(e);if(i>=0)window.__selBib(i);});
  map.on("mousemove",function(e){map.getContainer().style.cursor=bajo(e)>=0?"pointer":"";});
  map.on("zoomanim",function(e){if(raf){cancelAnimationFrame(raf);raf=0;}pintar(e);});
  map.on("moveend",actualizar);
  map.on("zoom viewreset resize",pedir);
  map.on("popupopen",function(e){var s=e.popup._source;if(s&&typeof s._bi==="number")conPopup=s._bi;});
  map.on("popupclose",function(e){var s=e.popup._source;if(s&&s._bi===conPopup){conPopup=-1;pedir();}});
  // Los colores salen de los tokens: si cambia el tema, se rehacen los sprites
  new MutationObserver(function(){sprites={};pedir();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  window.__pinEnDom=function(i,elegida){if(elegida)fija=i;if(!dom[i]){poner(i,true);pedir();}};
  window.__repintarPines=pedir;
  actualizar();
}

/* ===================== MODO ESTUDIO ===================== */
var studyTimer={running:false,start:0,bibIndex:null,tick:null};
function distMetros(la1,lo1,la2,lo2){
  var R=6371000,toR=Math.PI/180;
  var dLa=(la2-la1)*toR,dLo=(lo2-lo1)*toR;
  var a=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(la1*toR)*Math.cos(la2*toR)*Math.sin(dLo/2)*Math.sin(dLo/2);
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function startStudyAt(i){
  if(pomo.running){showToast("Tienes un Pomodoro en marcha: páusalo antes de usar el cronómetro");return;}
  if(studyTimer.running){ if(!confirm("Ya hay una sesión en curso. ¿Terminarla y empezar otra?"))return; stopStudy(true); }
  if(i<0){arrancarSesion(-1,false);return;}
  // check-in con ubicación si está activado
  if(DATA&&DATA.geoCheck&&navigator.geolocation){
    showToast("Comprobando que estás en la biblioteca…");
    navigator.geolocation.getCurrentPosition(function(pos){
      var d=distMetros(pos.coords.latitude,pos.coords.longitude,BIBLIOTECAS[i].lat,BIBLIOTECAS[i].lon);
      if(d>400){
        if(!confirm("Parece que estás a "+Math.round(d)+" m de "+BIBLIOTECAS[i].nombre+". ¿Empezar la sesión igualmente? (no se marcará como verificada)")){return;}
        arrancarSesion(i,false);
      }else{
        arrancarSesion(i,true);
        showToast("✓ Check-in verificado");
      }
    },function(){ // error/permiso denegado
      if(confirm("No se pudo obtener tu ubicación. ¿Empezar la sesión sin verificar?"))arrancarSesion(i,false);
    },{timeout:8000,enableHighAccuracy:true});
  }else{
    arrancarSesion(i,false);
  }
}
// Cuenta atrás de arranque (no retrasa el cronómetro: es solo el ritual de empezar).
function cuentaAtras(){
  if(sinMovimiento())return;
  var o=document.createElement("div");o.className="cuenta";document.body.appendChild(o);
  var pasos=["3","2","1","🌱"],k=0;
  (function paso(){if(k>=pasos.length){o.innerHTML='<span class="ct-txt">¡A por ello!</span>';setTimeout(function(){o.classList.add("out");setTimeout(function(){o.remove();},400);},650);return;}
    o.innerHTML='<span class="ct-n">'+pasos[k]+'</span>';k++;setTimeout(paso,520);})();
  o.addEventListener("click",function(){o.remove();});
}
function arrancarSesion(i,verificada){
  cuentaAtras();
  studyTimer.running=true;studyTimer.start=Date.now();studyTimer.bibIndex=i;studyTimer.verificada=!!verificada;
  studyTimer.subject=DATA.currentSubject||null;
  // Se guarda para no perderla si el móvil cierra la app en segundo plano.
  DATA.active={start:studyTimer.start,bibIndex:i,verificada:!!verificada,subject:studyTimer.subject};saveUserData();
  focusStart();
  startTick();
  $("miniStudy").classList.remove("hidden");renderNowCard();
  $("miniPlace").textContent=i>=0?cortoNombre(BIBLIOTECAS[i].nombre):"Estudiando";
  studyTimer.avisoCierre=false;
  renderStudy();
  socialHeartbeat();
}
// "Empezar" con un toque: si estás a menos de 400 m de una biblioteca, empieza ahí;
// si no, pregunta dónde estás con las opciones más probables arriba.
function startStudyCurrent(){
  function conPos(pos){
    if(pos){
      var best=-1,bd=1e9;
      BIBLIOTECAS.forEach(function(b,i){var d=distMetros(pos.lat,pos.lon,b.lat,b.lon);if(d<bd){bd=d;best=i;}});
      if(best>=0&&bd<=400&&(minutosHastaCierre(BIBLIOTECAS[best])>0||BIBLIOTECAS[best].sinHorario)){showToast("📍 Estás en "+cortoNombre(BIBLIOTECAS[best].nombre));startStudyAt(best);return;}
    }
    elegirLugarEstudio();
  }
  if(window.__userPos){conPos(window.__userPos);return;}
  if(!navigator.geolocation){conPos(null);return;}
  navigator.geolocation.getCurrentPosition(function(p){window.__userPos={lat:p.coords.latitude,lon:p.coords.longitude};conPos(window.__userPos);},function(){conPos(null);},{timeout:6000,maximumAge:120000});
}
function elegirLugarEstudio(){
  var ops=[],vistos={};
  function add(i,etq){if(i==null||i<0||vistos[i])return;vistos[i]=1;ops.push({i:i,etq:etq});}
  var hab=bibHabitual(); if(hab>=0)add(hab,"⭐ Tu habitual");
  recomendarBiblioteca().slice(0,4).forEach(function(c){if(c.dist==null||c.dist<25000)add(c.i,c.dist!=null?"📍 "+fmtDist(c.dist):"Abierta");});
  if(window.__userPos){var up=window.__userPos;
    BIBLIOTECAS.map(function(b,i){return {i:i,d:distMetros(up.lat,up.lon,b.lat,b.lon)};}).filter(function(o){return BIBLIOTECAS[o.i].sinHorario&&o.d<25000;})
      .sort(function(a,b){return a.d-b.d;}).slice(0,4).forEach(function(o){add(o.i,"📍 "+fmtDist(o.d)+" · horario sin confirmar");});}
  var html='<h3>¿Dónde estudias?</h3><div class="sub">No estás junto a ninguna biblioteca. Elige dónde, o estudia en casa.</div><div class="pick-list">'+
    ops.map(function(o){return '<button data-i="'+o.i+'"><b>'+escapeHTML(cortoNombre(BIBLIOTECAS[o.i].nombre))+'</b><small>'+escapeHTML(o.etq)+'</small></button>';}).join("")+
    '<button data-i="-1"><b>🏠 En casa u otro sitio</b><small>Cuenta para tus horas, sin biblioteca</small></button></div>';
  openModal(html,function(){
    document.querySelectorAll(".pick-list button").forEach(function(b){b.addEventListener("click",function(){closeModal();startStudyAt(+b.dataset.i);});});
  });
}
function bibHabitual(){
  if(DATA&&DATA.sessions.length){var c={};DATA.sessions.forEach(function(s){if(s.bib!==NO_BIB)c[s.bib]=(c[s.bib]||0)+s.min;});
    var best=null,m=0;for(var k in c){if(c[k]>m){m=c[k];best=k;}}
    if(best){for(var j=0;j<BIBLIOTECAS.length;j++)if(BIBLIOTECAS[j].nombre===best)return j;}}
  return DATA&&typeof DATA.habitualIdx==="number"?DATA.habitualIdx:-1;
}
function startTick(){
  if(studyTimer.tick)clearInterval(studyTimer.tick);
  studyTimer.tick=setInterval(updateTimers,1000);updateTimers();
}
function elapsedMin(){return studyTimer.running?Math.floor((Date.now()-studyTimer.start)/60000):0;}
function elapsedSec(){return studyTimer.running?Math.floor((Date.now()-studyTimer.start)/1000):0;}
function fmtClock(sec){var hh=Math.floor(sec/3600),mm=Math.floor((sec%3600)/60),ss=sec%60;
  return String(hh).padStart(2,"0")+":"+String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");}
// Hora (ms) en que cerró la biblioteca por primera vez después de empezar la sesión.
function cierreTrasInicio(b,startTs){
  if(es24h(b))return null; // nunca cierra: no hay "olvido" que detectar por horario
  var dl=deltaTz(b.tz), st=startTs+dl, cal=horarioVigente(b), d0=new Date(st); d0.setHours(0,0,0,0);
  for(var off=0;off<8;off++){
    var dia=new Date(d0); dia.setDate(d0.getDate()+off);
    var tr=cal[dia.getDay()]||[];
    for(var k=0;k<tr.length;k++){
      if(tr[k][1]>=1440){var sig=cal[(dia.getDay()+1)%7]||[];if(sig.length&&sig[0][0]===0)continue;} // sigue abierta tras medianoche
      var fin=dia.getTime()+tr[k][1]*60000; if(fin>st)return fin-dl;}
  }
  return null;
}
// Si la biblioteca cerró hace más de 15 min y el cronómetro sigue, se te olvidó pararlo: se guarda hasta el cierre.
function revisarCronoOlvidado(){
  if(!studyTimer.running)return false;
  var ahora=Date.now();
  if(studyTimer.bibIndex>=0&&!BIBLIOTECAS[studyTimer.bibIndex].sinHorario){
    var b=BIBLIOTECAS[studyTimer.bibIndex], fin=cierreTrasInicio(b,studyTimer.start);
    if(fin&&ahora-fin>15*60000){
      stopStudy(true,fin);
      notificar("⏹ Tu sesión en "+cortoNombre(b.nombre)+" se guardó hasta la hora de cierre ("+fmtHoras(new Date(fin).getHours()*60+new Date(fin).getMinutes())+")");
      return true;
    }
  }else if(ahora-studyTimer.start>12*3600000&&!revisarCronoOlvidado.preguntado&&(studyTimer.bibIndex<0||BIBLIOTECAS[studyTimer.bibIndex].sinHorario)){
    revisarCronoOlvidado.preguntado=true;
    var h=parseFloat((prompt("Llevas más de 12 h con el cronómetro en marcha. ¿Cuántas horas estudiaste de verdad?","2")||"").replace(",","."));
    if(h>0&&h<16){stopStudy(true,studyTimer.start+h*3600000);showToast("Sesión guardada: "+h+" h");return true;}
  }
  return false;
}
function restaurarSesionActiva(){
  var a=DATA&&DATA.active; if(!a||studyTimer.running)return;
  studyTimer.running=true;studyTimer.start=a.start;studyTimer.bibIndex=a.bibIndex;studyTimer.verificada=!!a.verificada;studyTimer.subject=a.subject||null;
  studyTimer.avisoCierre=false;
  // la app se cerró o el móvil la recargó: el árbol solo se marchita si ya lo estaba o si estuvo fuera ≥ FOCUS_GRACE_SEC
  // (a.hiddenAt lo apunta visibilitychange al salir; sin él no sabemos cuánto fue y se marchita, como antes)
  if(plantarOn()){
    var fuera=a.hiddenAt?Math.round((Date.now()-a.hiddenAt)/1000):null;
    FOCUS.withered=!!a.withered||fuera==null||fuera>=(a.gracia||FOCUS_GRACE_SEC);FOCUS.hiddenAt=0;
    if(FOCUS.withered&&!a.withered&&fuera!=null){a.withered=true;setTimeout(function(){showToast("🥀 Tu árbol se ha marchitado: la app estuvo cerrada "+fuera+" s");},2600);}
    delete a.hiddenAt;delete a.gracia;saveUserData();
  }
  if(revisarCronoOlvidado())return;
  startTick();
  $("miniStudy").classList.remove("hidden");renderNowCard();
  $("miniPlace").textContent=a.bibIndex>=0?cortoNombre(BIBLIOTECAS[a.bibIndex].nombre):"Estudiando";
  showToast("▶ Tu sesión sigue en marcha");
}
function notificar(txt){
  showToast(txt);
  try{if("Notification" in window&&Notification.permission==="granted"&&document.visibilityState==="hidden")new Notification("Bibliomapa",{body:txt,icon:"icons/icon-192.png"});}catch(e){}
}
function updateTimers(){
  if(studyTimer.running&&(updateTimers._n=(updateTimers._n||0)+1)%30===0&&revisarCronoOlvidado())return;
  var sec=elapsedSec();
  if(studyTimer.running&&studyTimer.bibIndex>=0&&!studyTimer.avisoCierre&&!es24h(BIBLIOTECAS[studyTimer.bibIndex])){
    var mc=minutosHastaCierre(BIBLIOTECAS[studyTimer.bibIndex]);
    if(mc>0&&mc<=30){studyTimer.avisoCierre=true;notificar("⏰ "+cortoNombre(BIBLIOTECAS[studyTimer.bibIndex].nombre)+" cierra en "+mc+" min");}
  }
  var t=$("studyTimer");if(t)t.textContent=fmtClock(sec);
  // Hoy / Esta semana siguen al cronómetro (antes se quedaban en lo de antes de empezar)
  if(studyTimer.running&&sec%30===0){var st=$("stToday");if(st)st.textContent=hMin(todayMinutes());var sw=$("stWeek");if(sw)sw.textContent=hMin(weekMinutes());comprobarMisiones();renderRacha();}
  comprobarHitos();
  renderFocusPlant();
  var mt=$("miniTime");if(mt){var mm=Math.floor(sec/60),ss=sec%60;mt.textContent=String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");}
  updateGoalRing();
  renderMisCerca();
}
function todayMinutes(){
  var today=ymd();
  var sum=0;DATA.sessions.forEach(function(s){if(s.date===today)sum+=s.min;});
  if(studyTimer.running&&ymd(new Date(studyTimer.start))===today)sum+=elapsedMin();
  return sum;
}
function updateGoalRing(){
  var period=DATA?(DATA.goalPeriod||"day"):"day";
  var goal=DATA?DATA.goalMin:240;
  var done=DATA?(period==="week"?weekMinutes():todayMinutes()):0;
  var pct=Math.min(100,Math.round(done/goal*100));
  var ring=$("ringFill");
  if(ring){var c=502.6;ring.style.strokeDashoffset=String(c-(c*pct/100));}
  var gp=$("goalPct");if(gp)gp.textContent=pct+"%";
  var gl=$("goalLbl");if(gl)gl.textContent="de "+(goal/60).toFixed(goal%60?1:0)+"h/"+(period==="week"?"sem":"día");
  var rw=document.querySelector(".ring-wrap");if(rw)rw.classList.toggle("goal-hecha",pct>=100);
  // Meta cumplida: una celebración por día (o por semana si la meta es semanal), solo mientras estudias o al terminar.
  if(DATA&&pct>=100&&done>0){
    var clave=period==="week"?"s"+ymd(new Date(Date.now()-((new Date().getDay()+6)%7)*864e5)):ymd();
    if(DATA.metaCelebrada!==clave){DATA.metaCelebrada=clave;saveUserData();
      setTimeout(function(){confeti(120);showToast("🏆 ¡Meta "+(period==="week"?"semanal":"de hoy")+" cumplida! Eres una máquina");},300);}
  }
  document.body.classList.toggle("estudiando",!!studyTimer.running);
}
/* ===== NIVELES (por horas totales de estudio) ===== */
var NIVELES=[[0,"Semilla","🌱"],[1,"Brote","🌿"],[3,"Lector","📖"],[6,"Estudiante","✏️"],[10,"Constante","💪"],[16,"Ratón de biblioteca","🐭"],
  [25,"Concentrado","🎯"],[40,"Erudito","🦉"],[60,"Sabio","🧠"],[90,"Maestro","🏅"],[130,"Leyenda","🏆"],[180,"Leyenda II","👑"],[250,"Leyenda III","🌟"],[350,"Inmortal","🔥"]];
function horasTotales(){var t=0;(DATA?DATA.sessions:[]).forEach(function(s){t+=s.min;});if(studyTimer.running)t+=elapsedMin();return t/60;}
function nivelDe(h){var n=0;for(var i=0;i<NIVELES.length;i++)if(h>=NIVELES[i][0])n=i;return n;}
function nivelHTML(mini){
  var h=horasTotales(), n=nivelDe(h), cur=NIVELES[n], sig=NIVELES[n+1];
  var pct=sig?Math.round((h-cur[0])/(sig[0]-cur[0])*100):100;
  var falta=sig?Math.max(0,sig[0]-h):0, faltaTxt=falta>=1?Math.ceil(falta)+" h":Math.ceil(falta*60)+" min";
  return '<div class="lv-badge">'+cur[2]+'<small>Nv '+(n+1)+'</small></div><div class="lv-main"><div class="lv-name">'+cur[1]+'</div>'+
    '<div class="lv-next">'+(sig?(mini?'':Math.floor(h)+' h estudiadas · ')+'faltan '+faltaTxt+' para <b>'+sig[1]+'</b> '+sig[2]:'¡Nivel máximo! '+Math.floor(h)+' h estudiadas')+'</div>'+
    '<div class="lv-bar"><i style="width:'+pct+'%"></i></div></div>';
}
function renderNivel(){var av=$("profAvatar");if(av){var n=nivelDe(horasTotales());av.dataset.tier=n>=10?"oro":n>=6?"plata":n>=3?"bronce":"";}var a=$("levelCard");if(a)a.innerHTML=nivelHTML(false);var b=$("levelCardStudy");if(b)b.innerHTML=nivelHTML(true);}
// Subida de nivel tras guardar una sesión
function comprobarSubidaNivel(antes){
  var n0=nivelDe(antes), n1=nivelDe(horasTotales()); if(n1<=n0)return;
  var nv=NIVELES[n1];
  setTimeout(function(){
    openModal('<div class="levelup"><div class="lv-big">'+nv[2]+'</div><h3>¡Subes al nivel '+(n1+1)+'!</h3><div class="sub">Ahora eres <b>'+nv[1]+'</b>. Sigue así: tu bosque lo nota 🌳</div><button class="btn" onclick="closeModal()">¡Vamos!</button></div>',
      function(){confeti(140);});
    nivelBrilla();
  },250);
}
// …y la barra de nivel de Estudio hace una vez el barrido --destello de .mis-brilla (.lv-brilla, .6 s). La clase es la
// bandera en memoria (al recargar no está): en pausa bajo la ventana y sin correr con Estudio oculto, así espera a que se
// vea; el animationend de lvBrilla la quita. Con «reducir movimiento», nunca.
function nivelBrilla(){var c=$("levelCardStudy");if(!c||sinMovimiento())return;
  if(!c._lvFin){c._lvFin=1;c.addEventListener("animationend",function(e){if(e.animationName==="lvBrilla")c.classList.remove("lv-brilla");});}
  c.classList.add("lv-brilla");}
function stopStudy(silent,endTs){
  if(!studyTimer.running)return;
  var sec=endTs?Math.max(0,Math.floor((endTs-studyTimer.start)/1000)):elapsedSec();
  if(DATA){DATA.active=null;saveUserData();}
  var min=Math.round(sec/60);
  var horasAntes=horasTotales()-elapsedMin()/60;
  var bibIdx=studyTimer.bibIndex, ts=studyTimer.start, verif=studyTimer.verificada;
  if(studyTimer.tick)clearInterval(studyTimer.tick);
  var saved=null;
  if(sec>=20){
    saved={id:genId(),date:ymd(new Date(ts)),min:Math.max(1,min),sec:sec,bib:bibIdx>=0?BIBLIOTECAS[bibIdx].nombre:NO_BIB,ts:ts,verif:verif,prod:null,note:"",offering:(extrasOn()&&DATA.offeringText)||"",subject:studyTimer.subject||null,focus:focusResult(),esp:plantarOn()?especieActual():null};
    DATA.sessions.push(saved);
    saveUserData();
    socialShareSession(saved);
  }
  studyTimer.running=false;studyTimer.bibIndex=null;studyTimer.verificada=false;studyTimer.subject=null;
  releaseWakeLock();
  $("miniStudy").classList.add("hidden");renderNowCard();
  socialClearPresence();
  renderStudy();renderProfile();
  if(saved){renderNivel();trasGuardarSesion(saved);}
  if(saved&&!silent){
    pedirValoracion(saved,horasAntes);
  }else if(!silent&&sec>=20){
    showToast("Sesión guardada: "+fmtHoras(Math.max(1,min))+" h");
  }
}
// «Sesión terminada» (pedirValoracion) y editarSesion → app-extra.js (precargado mucho antes de acabar una sesión)
function bibIdxDe(sesion){if(!sesion||sesion.bib===NO_BIB)return -1;for(var k=0;k<BIBLIOTECAS.length;k++){if(BIBLIOTECAS[k].nombre===sesion.bib)return k;}return -1;}
function renderStudy(){
  if(!DATA)return;
  checkStreakFreezes();
  var sec=elapsedSec();
  $("studyTimer").textContent=fmtClock(sec);
  if(studyTimer.running){
    $("studyPlace").textContent=(studyTimer.bibIndex>=0?"En "+BIBLIOTECAS[studyTimer.bibIndex].nombre:"Estudiando fuera de una biblioteca")+(DATA.offeringText&&extrasOn()?" · 🙏 ofrecido por "+DATA.offeringText:"");
    $("btnStart").classList.add("hidden");$("btnStop").classList.remove("hidden");
    if(!studyTimer.tick)startTick();
  }else{
    $("studyPlace").textContent="Sin sesión activa";
    $("btnStart").classList.remove("hidden");$("btnStop").classList.add("hidden");
  }
  // estadísticas
  $("stToday").textContent=hMin(todayMinutes());
  $("stWeek").textContent=hMin(weekMinutes());
  $("stSessions").textContent=DATA.sessions.length;
  $("stStreak").textContent=streakDays()+(DATA.streakFreezes>0?" 🧊"+DATA.streakFreezes:"");
  updateGoalRing();
  renderSessionFeed();
  renderBookshelf();
  renderSubjects();
  renderSubjectStats();
  renderFocusPlant();
  renderForest();
  renderNivel();
  renderMisiones();renderSemillas();renderRacha();renderExamChip();renderAmigosAhora();renderMisCerca();
}
/* ===== ASIGNATURAS (como YPT: el tiempo se apunta a una asignatura) ===== */
function renderSubjects(){
  var el=$("subjectChips"); if(!el||!DATA)return;
  var subs=DATA.subjects||[], cur=DATA.currentSubject||null;
  var html='<button data-s="" class="'+(cur?"":"on")+'">Sin asignatura</button>';
  subs.forEach(function(n,k){html+='<button data-k="'+k+'" class="'+(cur===n?"on":"")+'">'+escapeHTML(n)+'<span class="x" data-del="'+k+'" title="Quitar">×</span></button>';});
  html+='<button data-add="1">+ Añadir</button>';
  el.innerHTML=html;
  var ft=$("focusToggle"); if(ft)ft.checked=plantarOn();
  var sl=$("subjLabel"); if(sl)sl.textContent=DATA.perfil==="opositor"?"Tema":"Asignatura";
}
function initSubjectUI(){
  $("subjectChips").addEventListener("click",function(e){
    var t=e.target, btn=t.closest("button"); if(!btn||!DATA)return;
    if(studyTimer.running||pomo.running){showToast("Termina o pausa la sesión para cambiar de asignatura");return;}
    var subs=DATA.subjects=DATA.subjects||[];
    if(t.dataset.del!=null){
      var name=subs[+t.dataset.del];
      if(!confirm("¿Quitar \""+name+"\" de tus asignaturas? Las sesiones ya guardadas la conservan."))return;
      subs.splice(+t.dataset.del,1); if(DATA.currentSubject===name)DATA.currentSubject=null;
    }else if(btn.dataset.add){
      var n=(prompt("Nombre de la asignatura (ej: Cálculo, Temario oposición…)")||"").trim().slice(0,40);
      if(!n)return;
      if(subs.indexOf(n)===-1)subs.push(n);
      DATA.currentSubject=n;
    }else{
      DATA.currentSubject=btn.dataset.k!=null?subs[+btn.dataset.k]:null;
    }
    saveUserData();renderSubjects();
  });
  $("focusToggle").addEventListener("change",function(){
    DATA.focusMode=this.checked;saveUserData();
    if(this.checked){showToast("🌱 Cada sesión planta un árbol. Si sales de la app más de "+FOCUS_GRACE_SEC+" s, se marchita");if(focusActive())focusStart();}
    else{releaseWakeLock();}
    renderFocusPlant();renderForest();
  });
}
function renderSubjectStats(){
  var el=$("subjectStats"); if(!el||!DATA)return;
  var hoy=ymd(), mins={};
  DATA.sessions.forEach(function(s){if(s.date===hoy){var k=s.subject||"Sin asignatura";mins[k]=(mins[k]||0)+s.min;}});
  if(studyTimer.running){var k=studyTimer.subject||"Sin asignatura";mins[k]=(mins[k]||0)+elapsedMin();}
  var keys=Object.keys(mins).filter(function(k){return mins[k]>0;}).sort(function(a,b){return mins[b]-mins[a];});
  var max=keys.length?mins[keys[0]]:0;
  var html='<div class="section-title" style="margin-top:0">📚 Hoy por asignatura</div>';
  html+=keys.length?keys.map(function(k){return '<div class="subj-row"><span class="nm">'+escapeHTML(k)+'</span><span class="bar"><i style="width:'+Math.round(mins[k]/max*100)+'%"></i></span><span class="tm">'+hMin(mins[k])+'</span></div>';}).join("")
    :'<div class="empty-note">Elige una asignatura arriba y empieza: aquí verás cuánto le dedicas cada día.</div>';
  el.innerHTML=html;
}
/* ===== BOSQUE (como Forest): cada sesión planta un árbol; si sales de la app, se marchita =====
   Plantar está activado por defecto (DATA.focusMode===false lo apaga). El árbol crece con los minutos:
   brote → arbusto → árbol → árbol grande → pino → roble en flor. Cada usuario tiene su bosque (sus sesiones)
   y puede ver el de sus amigos con las sesiones que comparten. */
const FOCUS_GRACE_SEC=15;
var FOCUS={hiddenAt:0,withered:false,lock:null};
function plantarOn(){return !(DATA&&DATA.focusMode===false);}
function especieActual(){var e=especieDe(DATA&&DATA.especie);return enTemporada(e)?e.id:"roble";}
function focusActive(){return plantarOn()&&(studyTimer.running||(pomo.running&&pomo.phase==="focus"));}
function focusStart(){FOCUS.withered=false;FOCUS.hiddenAt=0;if(plantarOn())requestWakeLock();renderFocusPlant();}
function focusResult(){return plantarOn()?(FOCUS.withered?"withered":"ok"):null;}
// Mantiene la pantalla encendida durante el foco: así bloquear el móvil no cuenta como "salir".
async function requestWakeLock(){
  try{if(navigator.wakeLock&&document.visibilityState==="visible"&&!FOCUS.lock){FOCUS.lock=await navigator.wakeLock.request("screen");FOCUS.lock.addEventListener("release",function(){FOCUS.lock=null;});}}catch(e){}
}
function releaseWakeLock(){try{if(FOCUS.lock){FOCUS.lock.release();FOCUS.lock=null;}}catch(e){}}
// Si es la propia app la que te manda fuera (Compartir por WhatsApp, Cómo llegar, Web, Llamar, fuente…), el árbol
// te espera FOCUS_GRACE_APP_SEC en vez de 15 s: no es «salir de la app» (probador como usuario 31-12, historia 6).
const FOCUS_GRACE_APP_SEC=180;
document.addEventListener("click",function(e){
  var t=e.target&&e.target.closest&&e.target.closest('a[target="_blank"],a[href^="tel:"],a[href^="mailto:"],#shareWa');
  if(t&&focusActive())FOCUS.salidaApp=Date.now();
},true);
function graciaFoco(){return FOCUS.gracia||FOCUS_GRACE_SEC;}
document.addEventListener("visibilitychange",function(){
  if(!focusActive())return;
  if(document.visibilityState==="hidden"){
    if(FOCUS.hiddenAt)return; // ya estaba fuera (p. ej. el aviso que repite el navegador al descargar la página)
    FOCUS.hiddenAt=Date.now();
    FOCUS.gracia=(FOCUS.salidaApp&&FOCUS.hiddenAt-FOCUS.salidaApp<5000)?FOCUS_GRACE_APP_SEC:FOCUS_GRACE_SEC;FOCUS.salidaApp=0;
    if(DATA&&DATA.active)DATA.active.gracia=FOCUS.gracia;
    // Se guarda por si el móvil cierra o recarga la app mientras está fuera (restaurarSesionActiva lo mira).
    if(studyTimer.running&&DATA&&DATA.active){DATA.active.hiddenAt=FOCUS.hiddenAt;saveUserData();}
    // Aviso al salir (si hay permiso): todavía estás a tiempo de volver.
    try{if(!FOCUS.withered&&"Notification" in window&&Notification.permission==="granted")new Notification("🌱 ¡Tu árbol te necesita!",{body:"Vuelve en "+(graciaFoco()>=120?Math.round(graciaFoco()/60)+" min":graciaFoco()+" s")+" o se marchitará",icon:"icons/icon-192.png",tag:"bosque"});}catch(e){}
    return;
  }
  requestWakeLock();
  if(FOCUS.hiddenAt){
    var away=Math.round((Date.now()-FOCUS.hiddenAt)/1000),gr=graciaFoco();FOCUS.hiddenAt=0;FOCUS.gracia=0;
    if(away>=gr&&!FOCUS.withered){FOCUS.withered=true;showToast("🥀 Tu árbol se ha marchitado: saliste "+(away>=120?Math.round(away/60)+" min":away+" s")+" de la app");}
    else if(gr>FOCUS_GRACE_SEC&&away>=FOCUS_GRACE_SEC&&!FOCUS.withered)showToast("🌱 Tu árbol te ha esperado: saliste desde la app");
    if(DATA&&DATA.active){delete DATA.active.hiddenAt;delete DATA.active.gracia;if(FOCUS.withered)DATA.active.withered=true;saveUserData();}
    renderFocusPlant();
  }
});
// Etapas del árbol según los minutos estudiados.
var ETAPAS_ARBOL=[[0,"Brote"],[10,"Arbusto"],[25,"Árbol joven"],[50,"Árbol"],[90,"Gran árbol"],[180,"Árbol legendario"]];
function etapaArbol(min){var e=0;for(var i=0;i<ETAPAS_ARBOL.length;i++)if(min>=ETAPAS_ARBOL[i][0])e=i;return e;}
function hashStr(s){var h=0;s=String(s||"");for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
// Altura proporcional al estudio (raíz cuadrada: 15 min ≈ 53 px, 1 h ≈ 80 px, 3 h ≈ 120 px).
function alturaArbol(min){return Math.round(Math.min(124,26+Math.sqrt(Math.max(1,min))*7.2));}
// Dibujo del árbol en SVG (colores del sistema de diseño: --arbol-*, --tronco, --marchito).
// Especies (se desbloquean con semillas en la tienda del bosque). Las dos primeras etapas son iguales para todas.
var ESPECIES=[
  {id:"roble",nombre:"Roble",icon:"🌳",precio:0},
  {id:"cerezo",nombre:"Cerezo",icon:"🌸",precio:60,pl:"cerezos"},
  {id:"abeto",nombre:"Abeto nevado",icon:"🌲",precio:90,pl:"abetos nevados"},
  {id:"arce",nombre:"Arce de otoño",icon:"🍁",precio:120,pl:"arces de otoño"},
  {id:"palmera",nombre:"Palmera",icon:"🌴",precio:160,pl:"palmeras"},
  {id:"cactus",nombre:"Cactus",icon:"🌵",precio:200,pl:"cactus"},
  {id:"calabaza",nombre:"Calabaza de Halloween",icon:"🎃",precio:0,desde:"10-20",hasta:"11-02"},
  {id:"navidad",nombre:"Abeto de Navidad",icon:"🎄",precio:0,desde:"12-01",hasta:"01-06"},
  {id:"almendro",nombre:"Almendro en flor",icon:"🌼",precio:0,desde:"03-01",hasta:"04-30"}
];
// Especies de temporada: gratis, pero solo se pueden elegir dentro de sus fechas (MM-DD). Si "desde" es
// mayor que "hasta", el periodo cruza el año (12-01 → 01-06).
function enTemporada(e,f){if(!e.desde)return true;var md=ymd(f).slice(5);return e.desde<=e.hasta?md>=e.desde&&md<=e.hasta:md>=e.desde||md<=e.hasta;}
function especieDe(id){for(var i=0;i<ESPECIES.length;i++)if(ESPECIES[i].id===id)return ESPECIES[i];return ESPECIES[0];}
// Dibujo del árbol en SVG (colores del sistema de diseño: --arbol-*, --tronco, --marchito, --cerezo…).
function arbolSVG(min,marchito,semilla,alto,esp){
  var e=etapaArbol(min), h=alto||alturaArbol(min), w=Math.round(h*0.66);
  esp=esp||"roble";
  var verdes=["var(--arbol-a)","var(--arbol-b)","var(--arbol-c)","var(--arbol-d)"], v=verdes[hashStr(semilla)%verdes.length];
  if(esp==="calabaza"&&e>=1){
    var r=[0,9,12,15,18,21][e], cy=96-r*0.85, cara=e>=4&&!marchito;
    var cal=marchito?"var(--marchito)":"var(--calabaza)", cal2=marchito?"var(--marchito-osc)":"var(--calabaza-osc)";
    var hojas='<path d="M30 '+(cy-r*0.85)+' C38 '+(cy-r*1.6)+' 46 '+(cy-r*1.2)+' 44 '+(cy-r*0.7)+'" stroke="'+(marchito?cal2:"var(--arbol-osc)")+'" stroke-width="2.5" fill="none" stroke-linecap="round"/>'+
      '<path d="M30 '+(cy-r*0.9)+' C24 '+(cy-r*1.5)+' 16 '+(cy-r*1.4)+' 14 '+(cy-r*1.05)+' C20 '+(cy-r*0.95)+' 26 '+(cy-r*0.95)+' 30 '+(cy-r*0.9)+'Z" fill="'+(marchito?cal2:"var(--arbol-b)")+'"/>';
    g=hojas+'<ellipse cx="'+(30-r*0.45)+'" cy="'+cy+'" rx="'+(r*0.62)+'" ry="'+(r*0.85)+'" fill="'+cal2+'"/><ellipse cx="'+(30+r*0.45)+'" cy="'+cy+'" rx="'+(r*0.62)+'" ry="'+(r*0.85)+'" fill="'+cal2+'"/>'+
      '<ellipse cx="30" cy="'+cy+'" rx="'+(r*0.7)+'" ry="'+(r*0.9)+'" fill="'+cal+'"/><rect x="28" y="'+(cy-r*0.9-6)+'" width="4" height="8" rx="1.5" fill="var(--tronco)"/>'+
      (cara?'<path d="M'+(30-r*0.45)+' '+(cy-r*0.2)+' l'+(r*0.18)+' -'+(r*0.28)+' l'+(r*0.18)+' '+(r*0.28)+'Z M'+(30+r*0.09)+' '+(cy-r*0.2)+' l'+(r*0.18)+' -'+(r*0.28)+' l'+(r*0.18)+' '+(r*0.28)+'Z" fill="var(--aviso)"/>'+
        '<path d="M'+(30-r*0.5)+' '+(cy+r*0.2)+' Q30 '+(cy+r*0.65)+' '+(30+r*0.5)+' '+(cy+r*0.2)+' Q30 '+(cy+r*0.4)+' '+(30-r*0.5)+' '+(cy+r*0.2)+'Z" fill="var(--aviso)"/>':'');
    return '<svg width="'+w+'" height="'+h+'" viewBox="0 0 60 100" aria-hidden="true"'+(marchito?' class="seco"':'')+'><ellipse cx="30" cy="97" rx="18" ry="3" fill="rgba(0,0,0,.12)"/>'+g+'</svg>';
  }
  var C={roble:[v,"var(--arbol-osc)","var(--flor)"],cerezo:["var(--cerezo)","var(--cerezo-osc)","#fff"],arce:["var(--arce)","var(--arce-osc)","var(--aviso)"],
    abeto:["var(--pino)","var(--pino-osc)","var(--nieve)"],navidad:["var(--pino)","var(--pino-osc)","var(--nieve)"],almendro:["var(--almendro)","var(--almendro-osc)","var(--cerezo-osc)"],palmera:["var(--palma)","var(--palma-osc)","var(--aviso)"],cactus:["var(--cactus)","var(--cactus-osc)","var(--flor)"]}[esp]||[v,"var(--arbol-osc)","var(--flor)"];
  var copa=marchito?"var(--marchito)":C[0], copa2=marchito?"var(--marchito-osc)":C[1], deco=C[2], tronco=marchito?"var(--marchito-osc)":"var(--tronco)";
  var g="";
  if(e===0){ // brote
    g='<path d="M30 96 C30 84 30 78 30 70" stroke="'+(marchito?tronco:"var(--arbol-osc)")+'" stroke-width="3" fill="none" stroke-linecap="round"/>'+
      (marchito?'<path d="M30 74 C22 80 16 84 14 92 C22 90 28 84 30 76Z" fill="'+copa+'"/><path d="M30 76 C38 82 42 88 44 94 C38 92 32 86 30 78Z" fill="'+copa2+'"/>'
               :'<path d="M30 74 C22 64 14 64 10 68 C16 76 24 78 30 76Z" fill="var(--arbol-a)"/><path d="M30 72 C36 60 46 58 50 62 C46 72 38 76 30 74Z" fill="var(--arbol-osc)"/>');
  }else if(e===1&&esp!=="cactus"){ // arbusto
    g='<rect x="27.5" y="78" width="5" height="18" rx="2" fill="'+tronco+'"/><circle cx="22" cy="74" r="13" fill="'+copa2+'"/><circle cx="38" cy="74" r="13" fill="'+copa2+'"/><circle cx="30" cy="64" r="15" fill="'+copa+'"/>';
  }else if(esp==="abeto"||esp==="navidad"||(esp==="roble"&&e===4)){ // conífera (el roble es pino en la etapa 4)
    var k=esp!=="roble"?Math.max(0,5-e)*6:0, nieve=esp==="abeto"&&!marchito&&e>=3;
    var p=marchito?copa:"var(--pino)", p2=marchito?copa2:"var(--pino-osc)";
    g='<rect x="27" y="80" width="6" height="16" rx="2" fill="'+tronco+'"/><path d="M30 '+(46+k)+' L52 84 L8 84Z" fill="'+p2+'"/><path d="M30 '+(26+k)+' L48 62 L12 62Z" fill="'+p+'"/><path d="M30 '+(6+k)+' L43 38 L17 38Z" fill="'+p2+'"/>'+
      (nieve?'<path d="M30 '+(6+k)+' L36 '+(21+k/2)+' L30 '+(18+k/2)+' L24 '+(21+k/2)+'Z" fill="'+deco+'"/><path d="M19 62 L26 57 L30 61 L34 57 L41 62Z" fill="'+deco+'" opacity=".9"/><path d="M14 84 L24 78 L30 82 L36 78 L46 84Z" fill="'+deco+'" opacity=".9"/>':'')+
      (esp==="navidad"&&!marchito?[[22,35],[30,37],[38,35],[17,59],[27,61],[36,60],[44,58],[13,81],[24,83],[35,82],[46,80]].map(function(q,j){
        return '<circle class="luz l'+j%3+'" cx="'+q[0]+'" cy="'+q[1]+'" r="2.5" fill="var(--luz-'+"abc"[j%3]+')"/>';}).join("")+
        '<path d="M30 '+(k+1)+' l2.4 4.6 5 .7 -3.7 3.4 .9 5 -4.6 -2.4 -4.6 2.4 .9 -5 -3.7 -3.4 5 -.7Z" fill="var(--estrella)"/>':'');
  }else if(esp==="palmera"){
    var alt=e>=4?8:e>=3?16:26;
    g='<path d="M31 96 C29 80 33 60 30 '+(alt+14)+'" stroke="'+tronco+'" stroke-width="6" fill="none" stroke-linecap="round"/>'+
      '<path d="M30 '+(alt+14)+' C18 '+(alt+6)+' 8 '+(alt+14)+' 4 '+(alt+26)+' C14 '+(alt+18)+' 22 '+(alt+18)+' 30 '+(alt+16)+'Z" fill="'+copa2+'"/>'+
      '<path d="M30 '+(alt+14)+' C42 '+(alt+6)+' 52 '+(alt+14)+' 56 '+(alt+26)+' C46 '+(alt+18)+' 38 '+(alt+18)+' 30 '+(alt+16)+'Z" fill="'+copa2+'"/>'+
      '<path d="M30 '+(alt+14)+' C22 '+(alt)+' 14 '+(alt-4)+' 8 '+(alt+2)+' C18 '+(alt+4)+' 24 '+(alt+8)+' 30 '+(alt+15)+'Z" fill="'+copa+'"/>'+
      '<path d="M30 '+(alt+14)+' C38 '+(alt)+' 46 '+(alt-4)+' 52 '+(alt+2)+' C42 '+(alt+4)+' 36 '+(alt+8)+' 30 '+(alt+15)+'Z" fill="'+copa+'"/>'+
      (e>=4&&!marchito?'<circle cx="27" cy="'+(alt+19)+'" r="3" fill="'+deco+'"/><circle cx="33" cy="'+(alt+19)+'" r="3" fill="'+deco+'"/>':'');
  }else if(esp==="cactus"){
    var top=[70,58,40,26,14,8][e];
    g='<rect x="23" y="'+top+'" width="14" height="'+(96-top)+'" rx="7" fill="'+copa+'"/><path d="M30 '+(top+6)+' V94" stroke="'+copa2+'" stroke-width="1.5" opacity=".6"/>'+
      (e>=2?'<path d="M23 '+(top+30)+' H14 a5 5 0 0 1 -5 -5 V'+(top+14)+'" stroke="'+copa+'" stroke-width="9" fill="none" stroke-linecap="round"/>':'')+
      (e>=3?'<path d="M37 '+(top+40)+' H46 a5 5 0 0 0 5 -5 V'+(top+22)+'" stroke="'+copa+'" stroke-width="9" fill="none" stroke-linecap="round"/>':'')+
      (e>=5&&!marchito?'<circle cx="30" cy="'+(top+1)+'" r="5" fill="'+deco+'"/><circle cx="30" cy="'+(top+1)+'" r="2" fill="var(--aviso)"/>':'');
  }else if(e===2){ // árbol joven
    g='<rect x="27" y="62" width="6" height="34" rx="2.5" fill="'+tronco+'"/><circle cx="30" cy="44" r="22" fill="'+copa+'"/><circle cx="22" cy="38" r="7" fill="'+copa2+'" opacity=".35"/>';
  }else if(e===3||e===4){ // árbol (cerezo y arce también en la etapa 4)
    g='<rect x="26.5" y="58" width="7" height="38" rx="3" fill="'+tronco+'"/><path d="M30 70 L20 60" stroke="'+tronco+'" stroke-width="3" stroke-linecap="round"/>'+
      '<circle cx="18" cy="46" r="15" fill="'+copa2+'"/><circle cx="42" cy="46" r="15" fill="'+copa2+'"/><circle cx="30" cy="32" r="20" fill="'+copa+'"/><circle cx="24" cy="26" r="6" fill="#fff" opacity=".18"/>'+
      (e===4&&!marchito?'<circle cx="22" cy="36" r="2.6" fill="'+deco+'"/><circle cx="38" cy="30" r="2.6" fill="'+deco+'"/>':'');
  }else{ // gran árbol en flor
    g='<rect x="26" y="56" width="8" height="40" rx="3" fill="'+tronco+'"/><path d="M30 66 L18 54 M30 62 L42 50" stroke="'+tronco+'" stroke-width="3.5" stroke-linecap="round"/>'+
      '<circle cx="15" cy="42" r="15" fill="'+copa2+'"/><circle cx="45" cy="42" r="15" fill="'+copa2+'"/><circle cx="30" cy="26" r="22" fill="'+copa+'"/>'+
      (marchito?'':'<circle cx="20" cy="22" r="3" fill="'+deco+'"/><circle cx="38" cy="18" r="3" fill="'+deco+'"/><circle cx="32" cy="34" r="3" fill="'+deco+'"/><circle cx="12" cy="44" r="2.6" fill="'+deco+'"/><circle cx="48" cy="40" r="2.6" fill="'+deco+'"/>');
  }
  return '<svg width="'+w+'" height="'+h+'" viewBox="0 0 60 100" aria-hidden="true"'+(marchito?' class="seco"':'')+'><ellipse cx="30" cy="97" rx="16" ry="3" fill="rgba(0,0,0,.12)"/>'+g+'</svg>';
}
// Árbol de la sesión en marcha: crece con los minutos; si sales de la app, se marchita.
function renderFocusPlant(){
  ["focusPlant","pomoPlant"].forEach(function(id){
    var el=$(id); if(!el)return;
    var mio=id==="focusPlant"?studyTimer.running:(pomo.running&&pomo.phase==="focus");
    if(!focusActive()||!mio){el.classList.add("hidden");el._etapa=null;return;}
    var min=studyTimer.running?elapsedMin():Math.floor((POMO_FOCUS_MIN*60-pomo.secondsLeft)/60);
    var e=etapaArbol(min), sig=ETAPAS_ARBOL[e+1];
    var txt=FOCUS.withered?"🥀 Se ha marchitado. Termina la sesión y planta otro."
      :ETAPAS_ARBOL[e][1]+(sig?" · "+sig[1].toLowerCase()+" en "+(sig[0]-min)+" min":" · ¡el árbol más grande!")+" · no salgas de la app";
    var clave=e+"|"+FOCUS.withered;
    el.classList.remove("hidden");
    if(el._etapa===clave){var t=el.querySelector(".fp-txt");if(t)t.textContent=txt;return;}
    var subio=el._etapa!=null&&!FOCUS.withered&&el._etapa.split("|")[1]==="false";
    el._etapa=clave;
    el.onclick=abrirFoco;el.title="Toca para el modo foco a pantalla completa";
    el.innerHTML='<div class="fp-tree'+(subio?' grow':'')+'">'+arbolSVG(Math.max(min,1),FOCUS.withered,(DATA&&DATA.currentSubject)||"",96,especieActual())+'</div><div class="fp-txt">'+escapeHTML(txt)+'</div>';
    if(subio){celebrar(el.querySelector(".fp-tree"),["🌱","🍃","✨"],8);}
  });
}
// ----- Mi bosque -----
var FOREST_PERIOD=loadJSON("bpna_forest_period","week");
function sesionesPeriodo(lista,periodo){
  var desde=null,hoy=new Date();hoy.setHours(0,0,0,0);
  if(periodo==="day")desde=ymd(hoy);
  else if(periodo==="week"){var l=new Date(hoy);l.setDate(hoy.getDate()-((hoy.getDay()+6)%7));desde=ymd(l);}
  else if(periodo==="month"){desde=ymd(new Date(hoy.getFullYear(),hoy.getMonth(),1));}
  else if(periodo==="lastweek"){var l2=new Date(hoy);l2.setDate(hoy.getDate()-((hoy.getDay()+6)%7)-7);var fin=new Date(l2);fin.setDate(l2.getDate()+6);
    var d1=ymd(l2),d2=ymd(fin);return lista.filter(function(s){return s.date>=d1&&s.date<=d2;});}
  return lista.filter(function(s){return !desde||s.date>=desde;});
}
// HTML del bosque para una lista de sesiones {min, date, focus, subject, id}.
function bosqueHTML(ses,vacio){
  if(!ses.length)return '<div class="forest-ground empty"><div class="forest-empty">'+vacio+'</div></div>';
  var orden=ses.slice().sort(function(a,b){return (a.ts||0)-(b.ts||0)||(a.date<b.date?-1:1);});
  var max=160, extra=orden.length>max?orden.length-max:0; if(extra)orden=orden.slice(-max);
  return '<div class="forest-ground">'+orden.map(function(s,i){
    var m=s.focus==="withered", t=(m?"🥀 Marchito":"🌳 "+ETAPAS_ARBOL[etapaArbol(s.min)][1])+" · "+hMin(s.min)+" · "+fmtFeedDate(s.date)+(s.subject?" · "+s.subject:"");
    return '<span class="arbol" style="--d:'+Math.min(i*28,1400)+'ms" title="'+escapeHTML(t)+'" onclick="showToast(this.title)">'+arbolSVG(s.min,m,s.subject||s.id||i,null,s.esp)+'</span>';
  }).join("")+(extra?'<span class="forest-more">+'+extra+'</span>':'')+'</div>';
}
function resumenBosque(ses){
  var vivos=0,secos=0,min=0;ses.forEach(function(s){if(s.focus==="withered")secos++;else vivos++;min+=s.min;});
  return '<b>'+vivos+'</b> '+(vivos===1?"árbol":"árboles")+(secos?' · <b>'+secos+'</b> '+(secos===1?"marchito":"marchitos"):'')+' · '+hMin(min);
}
function renderForest(){
  var el=$("forestCard"); if(!el||!DATA)return;
  var P={day:"Hoy",week:"Semana",month:"Mes",all:"Todo"};
  var ses=sesionesPeriodo(DATA.sessions,FOREST_PERIOD);
  var vacio=DATA.sessions.length?"Sin árboles en este periodo. ¡Empieza una sesión y planta uno!":"Tu bosque está vacío. Empieza a estudiar y planta tu primer árbol 🌱";
  var racha=0;try{racha=streakDays();}catch(e){}
  el.innerHTML='<div class="forest-head"><div class="section-title" style="margin:0">🌳 Mi bosque</div>'+
    '<div class="seg mini" id="forestSeg">'+Object.keys(P).map(function(k){return '<button data-p="'+k+'" class="'+(k===FOREST_PERIOD?"on":"")+'">'+P[k]+'</button>';}).join("")+'</div></div>'+
    '<div class="forest-sum">'+resumenBosque(ses)+(racha>1?' · 🔥 '+racha+' días':'')+'</div>'+proxHitoHTML()+proxEspecieHTML()+
    bosqueHTML(ses,vacio)+
    '<div class="forest-acts"><button class="btn sm" onclick="abrirTienda()">'+especieDe(DATA.especie).icon+' Especies · 🌰 <span class="seeds-n">'+semillas()+'</span></button>'+(ses.length?'<button class="btn sm ghost btn-story" onclick="compartirBosque(this)">📸 Compartir</button>':'')+'</div>'+
    '<div class="forest-foot">'+(plantarOn()?'Cada sesión planta un árbol: cuanto más estudias, más crece. Si sales de la app más de '+FOCUS_GRACE_SEC+' s, se marchita.':'Plantar árboles está desactivado (actívalo arriba, en «🌳 Plantar árbol»).')+
    (SOCIAL.user&&SOCIAL.friends&&SOCIAL.friends.length?' <button class="linkbtn" onclick="abrirBosquesAmigos()">Ver el bosque de tus amigos →</button>':'')+'</div>';
  el.querySelectorAll("#forestSeg button").forEach(function(b){b.addEventListener("click",function(){FOREST_PERIOD=b.dataset.p;saveJSON("bpna_forest_period",FOREST_PERIOD);renderForest();});});
}
/* ===== MODO POMODORO ===== */
// Los pomodoros no van ligados a una biblioteca: no cuentan para "favorita" ni sugerencias.
const NO_BIB="Sin biblioteca";
const POMO_FOCUS_MIN=25, POMO_BREAK_MIN=5;
var pomo={running:false,phase:"focus",secondsLeft:POMO_FOCUS_MIN*60,cycles:0,tick:null};
function pomoToggle(){
  if(pomo.running){
    pomo.running=false; if(pomo.tick){clearInterval(pomo.tick);pomo.tick=null;}
    renderPomodoro();return;
  }
  if(studyTimer.running){showToast("Ya tienes el cronómetro en marcha: termínalo antes de usar el Pomodoro");return;}
  pomo.running=true;
  // Cuenta por hora de fin, no por ticks: con la pestaña en segundo plano los intervalos se ralentizan.
  pomo.endAt=Date.now()+pomo.secondsLeft*1000;
  if(pomo.phase==="focus"&&pomo.secondsLeft===POMO_FOCUS_MIN*60)focusStart();
  if(pomo.tick)clearInterval(pomo.tick);
  pomo.tick=setInterval(pomoTick,1000);
  renderPomodoro();
}
function pomoReset(){
  if(pomo.tick){clearInterval(pomo.tick);pomo.tick=null;}
  pomo.running=false;pomo.phase="focus";pomo.secondsLeft=POMO_FOCUS_MIN*60;
  renderPomodoro();
}
function pomoTick(){
  pomo.secondsLeft=Math.max(0,Math.ceil((pomo.endAt-Date.now())/1000));
  if(pomo.secondsLeft<=0){
    if(pomo.phase==="focus"){
      pomo.cycles++;
      // Si el pomodoro termina con la app oculta, el modo foco no llegó a ver la vuelta: se marchita aquí.
      if(plantarOn()&&(document.visibilityState==="hidden"||(FOCUS.hiddenAt&&Date.now()-FOCUS.hiddenAt>=FOCUS_GRACE_SEC*1000)))FOCUS.withered=true;
      FOCUS.hiddenAt=0;
      var saved={id:genId(),date:ymd(),min:POMO_FOCUS_MIN,sec:POMO_FOCUS_MIN*60,
        bib:NO_BIB,ts:Date.now()-POMO_FOCUS_MIN*60000,verif:false,prod:null,note:"Pomodoro",offering:(extrasOn()&&DATA.offeringText)||"",subject:DATA.currentSubject||null,focus:focusResult(),esp:plantarOn()?especieActual():null};
      var hAntes=horasTotales();DATA.sessions.push(saved);saveUserData();socialShareSession(saved);comprobarSubidaNivel(hAntes);renderNivel();trasGuardarSesion(saved);
      showToast(saved.focus==="withered"?"🍅 Pomodoro completado, pero tu árbol se marchitó 🥀":"🍅 ¡Pomodoro completado! 🌳 Árbol plantado en tu bosque");
      if(saved.focus==="ok")confeti(50);
      pomo.phase="break";pomo.secondsLeft=POMO_BREAK_MIN*60;pomo.endAt=Date.now()+pomo.secondsLeft*1000;
      releaseWakeLock();
      renderProfile();renderForest();
    }else{
      showToast("⏰ Descanso terminado. ¿Otro pomodoro?");
      pomo.running=false; if(pomo.tick){clearInterval(pomo.tick);pomo.tick=null;}
      pomo.phase="focus";pomo.secondsLeft=POMO_FOCUS_MIN*60;
    }
  }
  renderPomodoro();
}
function renderPomodoro(){
  var t=$("pomoTime"); if(!t)return;
  var mm=Math.floor(pomo.secondsLeft/60),ss=pomo.secondsLeft%60;
  t.textContent=String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");
  var lbl=$("pomoPhase"); if(lbl)lbl.textContent=pomo.phase==="focus"?"Concéntrate":"Descanso";
  var cyc=$("pomoCycles"); if(cyc)cyc.textContent=pomo.cycles;
  renderFocusPlant();
  var btn=$("btnPomoToggle"); if(btn)btn.textContent=pomo.running?"⏸ Pausar":"▶ Empezar";
}
const SHELF_COLORS=["#6c5ce7","#00d2d3","#f59e0b","#22c55e","#e17055","#0984e3","#e84393","#00b894"];
function renderBookshelf(){
  var el=$("bookshelfRow"),lab=$("bookshelfLabel"); if(!el||!DATA)return;
  var totalMin=0;DATA.sessions.forEach(function(s){totalMin+=s.min;});
  if(studyTimer.running)totalMin+=elapsedMin();
  var hours=Math.floor(totalMin/60);
  if(lab)lab.textContent=hours>0?(hours+"h de estudio acumuladas · un libro por cada hora"):"0h de estudio acumuladas";
  if(!hours){el.innerHTML='<div class="empty-note">Aún no hay libros en tu estantería. Completa tu primera hora de estudio.</div>';return;}
  var n=Math.min(hours,80),html="";
  for(var i=0;i<n;i++){
    var color=SHELF_COLORS[i%SHELF_COLORS.length];
    var h=34+((i*37)%18);
    html+='<div class="book-spine" style="background:'+color+';height:'+h+'px" title="Hora '+(i+1)+' de estudio"></div>';
  }
  if(hours>80)html+='<div class="book-more">+'+(hours-80)+'</div>';
  el.innerHTML=html;
}
function fmtFeedDate(dateStr){
  var d=new Date(dateStr+"T00:00:00"),hoy=new Date(),ayer=new Date();ayer.setDate(hoy.getDate()-1);
  var same=function(a,b){return a.toDateString()===b.toDateString();};
  if(same(d,hoy))return "Hoy";
  if(same(d,ayer))return "Ayer";
  return String(d.getDate()).padStart(2,"0")+" "+MESES[d.getMonth()].slice(0,3);
}
function renderSessionFeed(force){
  var el=$("sessionFeed"); if(!el||!DATA)return;
  // no repintar mientras el usuario escribe un comentario (salvo que se fuerce tras enviar/abrir)
  var act=document.activeElement;
  if(force!==true&&act&&act.dataset&&act.dataset.cmtInput!=null&&el.contains(act))return;
  if(feedTab==="amigos"){
    if(!socialClient()||!SOCIAL.user){SOCIAL.liga=null;renderLiga();el.innerHTML='<div class="empty-note">'+(socialKeysOk()?'Con una cuenta (opcional) y amigos verás aquí su actividad':'Configura Supabase para ver la actividad de tus amigos')+'</div>';return;}
    var fses=filterBlocked(SOCIAL.friendSessions,"owner_id");
    if(!fses.length){el.innerHTML='<div class="empty-note">Tus amigos no tienen sesiones compartidas todavía</div>';return;}
    el.innerHTML=fses.map(function(s){
      var lugar=cortoNombre(s.bib_name||"");
      var who=socialNameById(s.owner_id);
      var stars=s.prod?'<span class="fstars">'+"★".repeat(s.prod)+"☆".repeat(5-s.prod)+'</span>':'';
      var n=SOCIAL.kudosCounts[s.local_id]||0, ya=!!SOCIAL.kudosByMe[s.local_id];
      var extra=(s.subject?' · '+escapeHTML(s.subject):'')+(s.focus==="ok"?' <span title="Sesión de foco completada">🌳</span>':(s.focus==="withered"?' <span title="Salió de la app durante el modo foco">🥀</span>':''));
      return '<div class="feed-item" ondblclick="kudosDoble(event,'+jsArg(s.local_id)+','+jsArg(s.owner_id)+')"><div class="fhead"><div class="fplace">'+escapeHTML(who)+' · '+escapeHTML(lugar)+extra+(s.verif?' <span class="fverif" title="Check-in verificado">✓</span>':'')+'</div><div style="display:flex;align-items:center;gap:2px"><div class="fdate">'+fmtFeedDate(s.date)+'</div>'+ugcMoreBtn("shared_session",s.owner_id+":"+s.local_id,s.owner_id,who)+'</div></div>'+
        '<div class="fdur">'+hMin(s.minutes)+'</div>'+
        '<div class="fmeta">'+stars+'</div>'+
        (s.note?'<div class="fnote">"'+escapeHTML(s.note)+'"</div>':'')+
        (s.offering?'<div class="foffer">🙏 Ofrecido por '+escapeHTML(s.offering)+'</div>':'')+
        '<div class="feed-actions"><button class="kudos-btn'+(ya?" on":"")+'" '+(ya?"disabled":"")+' onclick="giveKudos('+jsArg(s.local_id)+','+jsArg(s.owner_id)+')">👏 '+(n?n:"Dar kudos")+'</button>'+
        commentButtonHTML(s.local_id,s.owner_id)+'</div>'+
        reaccionesHTML(s.local_id,s.owner_id)+
        commentThreadHTML(s.local_id,s.owner_id)+
        '</div>';
    }).join("");
    return;
  }
  if(!DATA.sessions.length){el.innerHTML='<div class="empty-note">Todavía no tienes sesiones registradas. Empieza a estudiar arriba ↑</div>';return;}
  // marca qué sesiones fueron récord personal EN SU MOMENTO (recorriendo en orden cronológico)
  var runningMax=0,prAt={};
  DATA.sessions.forEach(function(s,idx){
    if(s.min>runningMax){prAt[idx]=runningMax>0?(s.min-runningMax):null;runningMax=s.min;}
  });
  var lista=DATA.sessions.map(function(s,idx){return {s:s,idx:idx};}).reverse().slice(0,20);
  // comentarios que tus amigos han dejado en tus sesiones (solo con Supabase y la tabla creada)
  var myId=commentsAvailable()?SOCIAL.user.id:null;
  if(myId&&Date.now()-SOCIAL.myCommentsAt>45000){socialLoadMyComments().then(function(){renderSessionFeed();});}
  function ownCmt(s){
    if(!myId||!s.id)return "";
    if(!DATA.sharePresence&&!commentsFor(s.id,myId).length)return "";
    return '<div class="feed-actions">'+commentButtonHTML(s.id,myId)+'</div>'+commentThreadHTML(s.id,myId);
  }
  el.innerHTML=lista.map(function(item){
    var s=item.s,idx=item.idx;
    var lugar=cortoNombre(s.bib);
    var valoracion=s.prod?("★".repeat(s.prod)+"☆".repeat(5-s.prod)):"—";
    var prBanner=(idx in prAt)?('<div class="pr-banner"><span class="pr-badge">RP</span>¡Tu sesión más larga hasta ahora!'+(prAt[idx]?'<span class="pr-delta">▲ +'+hMin(prAt[idx])+'</span>':'')+'</div>'):'';
    var extra=(s.subject?' · '+escapeHTML(s.subject):'')+(s.focus==="ok"?' <span title="Sesión de foco completada">🌳</span>':(s.focus==="withered"?' <span title="Saliste de la app durante el modo foco">🥀</span>':''));
    return '<div class="feed-item"><div class="fhead"><div class="fplace">'+escapeHTML(lugar)+extra+(s.verif?' <span class="fverif" title="Check-in verificado">✓</span>':'')+'</div><div class="fdate">'+fmtFeedDate(s.date)+'</div></div>'+
      '<div class="fstats"><div class="fstat"><small>Duración</small><b>'+hMin(s.min)+'</b></div><div class="fstat"><small>Valoración</small><b class="fstars">'+valoracion+'</b></div></div>'+
      misSesionHTML(s)+prBanner+
      '<div class="feed-acc"><button type="button" class="feed-share btn-story" aria-label="Compartir sesión de '+escapeHTML(new Date(s.date+"T12:00:00").toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}))+'" title="Compartir como imagen" onclick="compartirSesionStory('+(s.id?jsArg(s.id):idx)+',null,this)">📸</button><button class="linkbtn feed-edit" onclick="editarSesion('+idx+')">Editar</button></div>'+
      (s.note?'<div class="fnote">"'+escapeHTML(s.note)+'"</div>':'')+
      (s.offering?'<div class="foffer">🙏 Ofrecido por '+escapeHTML(s.offering)+'</div>':'')+
      ownCmt(s)+
      '</div>';
  }).join("");
}
// Fecha local AAAA-MM-DD. toISOString() da la fecha UTC: entre las 0:00 y las 2:00 en España
// contaba lo estudiado como del día anterior (y podía romper rachas).
function ymd(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function hMin(min){var hh=Math.floor(min/60),mm=min%60;return hh+"h "+mm+"m";}
function weekMinutes(){
  var now=new Date();var monday=new Date(now);var day=(now.getDay()+6)%7;monday.setDate(now.getDate()-day);monday.setHours(0,0,0,0);
  var sum=0;DATA.sessions.forEach(function(s){if(s.date>=ymd(monday))sum+=s.min;});
  if(studyTimer.running&&studyTimer.start>=monday.getTime())sum+=elapsedMin();
  return sum;
}
function streakDays(){
  if(!DATA.sessions.length&&!(DATA.usedFreezeDates&&DATA.usedFreezeDates.length))return studyTimer.running?1:0;
  var days={};DATA.sessions.forEach(function(s){days[s.date]=true;});
  (DATA.usedFreezeDates||[]).forEach(function(dt){days[dt]=true;});
  // la sesión en marcha cuenta para el día en que empezó (stopStudy la guarda con esa fecha): pasada la medianoche no baja la racha
  if(studyTimer.running)days[ymd(new Date(studyTimer.start))]=true;
  var streak=0;var d=new Date();
  for(;;){var k=ymd(d);if(days[k]){streak++;d.setDate(d.getDate()-1);}else{
    // permitir que hoy aún no tenga sesión sin romper la racha
    if(streak===0&&k===ymd()){d.setDate(d.getDate()-1);continue;}
    break;}}
  return streak;
}
function checkStreakFreezes(){
  if(!DATA||!DATA.sessions.length)return;
  var realDays={};DATA.sessions.forEach(function(s){realDays[s.date]=true;});
  var realStreak=0;var d=new Date();
  for(;;){var k=ymd(d);if(realDays[k]){realStreak++;d.setDate(d.getDate()-1);}else{
    if(realStreak===0&&k===ymd()){d.setDate(d.getDate()-1);continue;}
    break;}}
  // Si la racha se rompió, el contador de "congelador ganado" vuelve a empezar con ella.
  if(realStreak<(DATA.lastFreezeEarnedAtStreak||0))DATA.lastFreezeEarnedAtStreak=Math.floor(realStreak/7)*7;
  var earnedAt=Math.floor(realStreak/7)*7;
  if(earnedAt>0&&earnedAt>DATA.lastFreezeEarnedAtStreak&&DATA.streakFreezes<3){
    DATA.streakFreezes=Math.min(3,DATA.streakFreezes+1);
    DATA.lastFreezeEarnedAtStreak=earnedAt;
    saveUserData();
    showToast("🧊 Has ganado un congelador de racha (racha de "+earnedAt+" días)"+(DATA.streakFreezes>=3?" · ya tienes el máximo (3)":"")).id="toastHielo"; // con 3, se entiende por qué el próximo múltiplo de 7 no da otro (comoHielo)
    encolarVuelo(0,"#toastHielo",1,"racha"); // y ese 🧊 vuela del aviso a la pastilla de la racha, como el del cofre
  }else if(earnedAt>0&&earnedAt>DATA.lastFreezeEarnedAtStreak){
    // Ya tenía los 3 🧊: no hay otro, pero el hito de 7/14/21… días se celebra igual (sin vuelo, solo un rebote de la pastilla).
    // La misma marca (lastFreezeEarnedAtStreak) evita que se repita al recargar.
    DATA.lastFreezeEarnedAtStreak=earnedAt;
    saveUserData();
    showToast("🔥 "+earnedAt+" días seguidos · tus 3 🧊 te cubren").id="toastHielo";
    VUELO.rr=1;if(!VUELO.t)VUELO.t=setTimeout(soltarVuelo,300); // espera, como los vuelos, a que no haya ventana abierta (reboteRacha)
  }
  // Hueco de uno o más días sin estudiar justo antes de hoy: se cubre si hay congeladores para todos.
  var used=DATA.usedFreezeDates=DATA.usedFreezeDates||[];
  var cubierto=function(k){return realDays[k]||used.indexOf(k)!==-1;};
  var gap=[],dd=new Date();dd.setDate(dd.getDate()-1);
  while(!cubierto(ymd(dd))&&gap.length<=DATA.streakFreezes){gap.push(ymd(dd));dd.setDate(dd.getDate()-1);}
  if(gap.length>0&&gap.length<=DATA.streakFreezes&&cubierto(ymd(dd))){
    DATA.streakFreezes-=gap.length; gap.forEach(function(k){used.push(k);});
    saveUserData();
    showToast("🧊 Se "+(gap.length===1?"usó un congelador":"usaron "+gap.length+" congeladores")+" para no perder tu racha");
    VUELO.z=1;if(!VUELO.t)VUELO.t=setTimeout(soltarVuelo,300); // y la pastilla de la racha enseña «🧊 ✓» un instante (hieloSalva)
  }
}

/* ===================== CALENDARIO ===================== */
var calRef=new Date();
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DOW=["L","M","X","J","V","S","D"];
function renderCal(){
  if(!DATA)return;
  var y=calRef.getFullYear(),m=calRef.getMonth();
  $("calMonth").textContent=MESES[m]+" "+y;
  var grid=$("calGrid");grid.innerHTML="";
  DOW.forEach(function(d){var e=document.createElement("div");e.className="cal-dow";e.textContent=d;grid.appendChild(e);});
  var first=new Date(y,m,1);var startDow=(first.getDay()+6)%7;
  var daysInMonth=new Date(y,m+1,0).getDate();
  var todayStr=ymd();
  for(var i=0;i<startDow;i++){var c=document.createElement("div");c.className="cal-cell empty";grid.appendChild(c);}
  for(var dn=1;dn<=daysInMonth;dn++){
    var key=y+"-"+String(m+1).padStart(2,"0")+"-"+String(dn).padStart(2,"0");
    var cell=document.createElement("div");cell.className="cal-cell"+(key===todayStr?" today":(key<todayStr?" pasado":""));
    var evs=DATA.events[key]||[], fevs=eventosAmigosDe(key);
    var shown=evs.slice(0,2);
    var txts=shown.map(function(ev){return '<div class="evtxt ev-'+ev.type+'-txt" title="'+escapeHTML(ev.title)+'">'+escapeHTML(ev.title)+'</div>';}).join("")+
      (fevs.length&&shown.length<2?'<div class="evtxt amigo-txt" title="De tus amigos">👥 '+escapeHTML(fevs[0].title)+'</div>':'');
    var dots=evs.slice(0,4).map(function(ev){return '<i class="ev-'+ev.type+'"></i>';}).join("")+(fevs.length?'<i class="amigo"></i>':'');
    if(fevs.length)evs=evs.concat(fevs);
    cell.innerHTML='<div class="dnum">'+dn+'</div><div class="evlist">'+txts+'</div>'+(evs.length>2?'<span class="more">+'+(evs.length-2)+'</span>':'')+
      (evs.length?'<div class="evdots" aria-label="'+evs.length+' evento'+(evs.length>1?'s':'')+'">'+dots+'</div>':'');
    // Con teclado y lector de pantalla: el día se enfoca con Tab, dice su fecha y se abre con Enter o Espacio
    cell.tabIndex=0;cell.setAttribute("role","button");
    cell.setAttribute("aria-label",dn+" de "+MESES[m]+(key===todayStr?", hoy":"")+(evs.length?", "+evs.length+" evento"+(evs.length>1?"s":"")+": "+evs.map(function(ev){return ev.title;}).join(", "):""));
    (function(k){cell.addEventListener("click",function(){openDayModal(k);});pulsableConTeclado(cell);})(key);
    grid.appendChild(cell);
  }
  if(typeof actualizarBadge==="function")actualizarBadge();
  renderCalProx();
  renderCalFriendExams();
  renderCalRezos();
}
// Aviso «🙏 N amigos rezan por tu examen de mañana» (exámenes compartidos de hoy y mañana). Lo pinta
// app-extra.js; sin stub en EXTRA_FUNCS para no sacar «Sin conexión» por algo que el usuario no ha pulsado.
function renderCalRezos(){
  var el=$("calRezos");if(!el)return;
  var m=new Date();m.setDate(m.getDate()+1);var exs=[];
  if(SOCIAL.user&&socialClient()&&extrasOn())[ymd(),ymd(m)].forEach(function(k,d){(DATA.events[k]||[]).forEach(function(ev){if(ev.type==="examen"&&ev.shared&&ev.id)exs.push({id:ev.id,title:ev.title,d:d});});});
  if(!exs.length){el.innerHTML=el.dataset.html="";return Promise.resolve();}
  return cargarExtra().then(function(){if(typeof pintarAvisoRezos==="function")return pintarAvisoRezos(el,exs);}).catch(function(){});
}
// Lista de los eventos de las próximas dos semanas, con el título completo (en la cuadrícula del móvil solo caben puntos)
function renderCalProx(){
  var el=$("calProx");if(!el)return;
  var hoy=new Date();hoy.setHours(0,0,0,0);var items=[];
  for(var d=0;d<14&&items.length<6;d++){
    var f=new Date(hoy);f.setDate(hoy.getDate()+d);var k=ymd(f);
    (DATA.events[k]||[]).forEach(function(ev){items.push({k:k,f:new Date(f),d:d,ev:ev});});
  }
  if(!items.length){el.innerHTML='<div class="empty-note">Nada en las próximas dos semanas. Pincha un día para añadir un examen o una tarea.</div>';return;}
  var DS=["dom","lun","mar","mié","jue","vie","sáb"],TIPO={examen:"Examen",tarea:"Tarea",otro:"Otro"};
  el.innerHTML=items.slice(0,6).map(function(it){
    var cuando=it.d===0?"Hoy":it.d===1?"Mañana":"En "+it.d+" días";
    return '<div class="prox-item ev-'+it.ev.type+'-txt" data-k="'+it.k+'"><div class="pd"><b>'+it.f.getDate()+'</b><small>'+DS[it.f.getDay()]+'</small></div>'+
      '<div class="pt"><b>'+escapeHTML(it.ev.title)+'</b><small>'+(TIPO[it.ev.type]||"")+' · '+cuando+(it.ev.shared?' · 👥':'')+'</small></div>'+(it.ev.type==="examen"&&it.ev.shared?prayCountMine(it.ev.id):'')+'</div>';
  }).join("");
  el.querySelectorAll(".prox-item").forEach(function(x){x.tabIndex=0;x.setAttribute("role","button");x.addEventListener("click",function(){openDayModal(x.dataset.k);});pulsableConTeclado(x);});
}
// Enter o Espacio en un elemento con role="button" que no es <button> hace lo mismo que el clic
function pulsableConTeclado(el){el.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();el.click();}});}
// La ventana de un día (openDayModal: añadir y borrar eventos) → app-extra.js

/* ===================== PERFIL ===================== */
function renderProfile(){
  if(!DATA)return;
  renderNivel();
  var totalMin=0;DATA.sessions.forEach(function(s){totalMin+=s.min;});
  if(studyTimer.running)totalMin+=elapsedMin();
  $("pTotalH").textContent=Math.floor(totalMin/60)+"h";
  $("pSessions").textContent=DATA.sessions.length;
  $("pLoans").textContent=DATA.loans.filter(function(l){return !l.returned;}).length;
  // favorita
  var counts={};DATA.sessions.forEach(function(s){if(s.bib!==NO_BIB)counts[s.bib]=(counts[s.bib]||0)+s.min;});
  var fav="—",best=0;for(var k in counts){if(counts[k]>best){best=counts[k];fav=k;}}
  // mismo nombre corto que en el resto de la app ("Biblioteca de Navarra" no se queda en "de Navarra")
  $("pFav").textContent=fav==="—"?"—":cortoNombre(fav.split("·")[0].trim());
  $("pFav").style.fontSize=fav==="—"?"var(--fs-4xl)":"var(--fs-l)";
  // semana
  renderWeekBars();
  renderCompartidas();
  renderRecords();
  renderSellos();
  renderChallenges();
  renderBadges();
  if(socialClient()&&SOCIAL.user){socialLoadLeaderboard().then(renderLeaderboard);}else{renderLeaderboard();}
  renderLoans();
  renderSugerencia();
  var chk=$("chkGeo"); if(chk)chk.checked=!!DATA.geoCheck;
  var sh=$("chkSharePresence"); if(sh)sh.checked=!!DATA.sharePresence;
  var inv=$("chkInvisible"); if(inv)inv.checked=!!DATA.invisible;
  socialRenderPanel();
  var pb=$("btnNotifPerm");
  if(pb){ if("Notification" in window && Notification.permission==="granted"){pb.textContent="Activadas ✓";pb.disabled=true;} else {pb.textContent="Activar";pb.disabled=false;} }
  actualizarBadge();
}
function renderWeekBars(){
  var wb=$("weekBars");wb.innerHTML="";
  var now=new Date();var day=(now.getDay()+6)%7;
  var monday=new Date(now);monday.setDate(now.getDate()-day);monday.setHours(0,0,0,0);
  var labels=["L","M","X","J","V","S","D"];var mins=[0,0,0,0,0,0,0];
  DATA.sessions.forEach(function(s){var d=new Date(s.date+"T00:00:00");var diff=Math.round((d-monday)/86400000);if(diff>=0&&diff<7)mins[diff]+=s.min;});
  if(studyTimer.running){var diff=Math.round((new Date(ymd()+"T00:00:00")-monday)/86400000);if(diff>=0&&diff<7)mins[diff]+=elapsedMin();}
  var max=Math.max(60,Math.max.apply(null,mins));
  for(var i=0;i<7;i++){
    var pct=Math.round(mins[i]/max*100);
    var div=document.createElement("div");div.className="wb";
    div.innerHTML='<div class="bar" style="height:'+pct+'%" title="'+hMin(mins[i])+'"></div><div class="d">'+labels[i]+'</div>';
    wb.appendChild(div);
  }
  // 📸 la sesión más larga de los últimos 7 días (no las de árbol seco); sin sesiones, no sale
  var b=mejorSesionSemana(),bt=$("btnShareBest");
  if(bt){bt.classList.toggle("hidden",!b);bt.dataset.id=b?b.id:"";if(b)bt.setAttribute("aria-label","Compartir en stories tu mejor sesión de la semana: "+hMin(b.min));}
}
// «📸 N imágenes compartidas» bajo los botones de la semana: solo informativo, solo si N≥1 (DATA.compartidas lo
// cuenta contarCompartida, app-extra.js). El title/aria-label da el desglose por botón.
function renderCompartidas(){
  var el=$("pCompartidas");if(!el)return;
  var c=DATA.compartidas&&typeof DATA.compartidas==="object"?DATA.compartidas:{},n=0,k;for(k in c)n+=Math.max(0,+c[k]||0);
  el.classList.toggle("hidden",!n);if(!n){el.textContent="";el.removeAttribute("title");el.removeAttribute("aria-label");return;}
  el.textContent="📸 "+n+(n===1?" imagen compartida":" imágenes compartidas");
  var d=[["sesion","sesión"],["hist","historial"],["bosque","bosque"],["semana","semana"]].filter(function(x){return +c[x[0]]>0;}).map(function(x){return x[1]+": "+c[x[0]];}).join(" · ");
  el.title=d;el.setAttribute("aria-label",el.textContent.slice(3)+" ("+d+")");
}
// Sin lista: últimos 7 días (Perfil). Con lista (p. ej. la semana pasada del Wrapped): la más larga de esa lista.
function mejorSesionSemana(ses){
  var d=new Date();d.setDate(d.getDate()-6);var desde=ymd(d),b=null;
  (ses||DATA.sessions).forEach(function(s){if((ses||s.date>=desde)&&s.focus!=="withered"&&s.min>0&&(!b||s.min>b.min))b=s;});
  return b;
}
var TIT_MEJOR="⭐ Mi mejor sesión de la semana";
function computeBestStreak(){
  if(!DATA.sessions.length)return 0;
  var days={};DATA.sessions.forEach(function(s){days[s.date]=true;});
  (DATA.usedFreezeDates||[]).forEach(function(k){days[k]=true;});
  var dates=Object.keys(days).sort();
  var best=1,cur=1;
  for(var i=1;i<dates.length;i++){
    var diff=Math.round((new Date(dates[i])-new Date(dates[i-1]))/86400000);
    cur=diff===1?cur+1:1;
    if(cur>best)best=cur;
  }
  return best;
}
function renderRecords(){
  var el=$("recordsGrid"); if(!el)return;
  // 🧊 3/3: insignia de racha protegida junto al título (solo con el máximo; con menos no sale, nunca «te faltan»)
  var rh=$("recHielo");if(rh)rh.classList.toggle("hidden",(DATA.streakFreezes||0)<3);
  if(!DATA.sessions.length){el.innerHTML='<div class="empty-note" style="grid-column:1/-1">Termina tu primera sesión para empezar a ganar récords</div>';return;}
  var maxMin=0,bestBib="—",totalMin=0,nb=bibsExploradas();
  DATA.sessions.forEach(function(s){totalMin+=s.min;if(s.min>maxMin){maxMin=s.min;bestBib=cortoNombre(s.bib||"—");}});
  el.innerHTML=
    '<div class="stat"><div class="num">'+hMin(maxMin)+'</div><div class="lab">Sesión más larga · '+escapeHTML(bestBib)+'</div></div>'+
    '<div class="stat"><div class="num">'+computeBestStreak()+'</div><div class="lab">Mejor racha (días)</div></div>'+
    '<div class="stat"><div class="num">'+Math.floor(totalMin/60)+'h</div><div class="lab">Total histórico</div></div>'+
    (nb?'<div class="stat"><div class="num">'+nb+'</div><div class="lab">📍 '+(nb===1?'Biblioteca explorada':'Bibliotecas exploradas')+'</div></div>':'');
}
const BADGE_DEFS=[
  {id:"first_session",icon:"🎯",label:"Primer paso",desc:"Completa tu primera sesión de estudio"},
  {id:"ten_hours",icon:"📚",label:"10 horas",desc:"Acumula 10 horas de estudio en total"},
  {id:"streak7",icon:"🔥",label:"Racha de 7",desc:"Consigue una racha de 7 días seguidos"},
  {id:"night_owl",icon:"🌙",label:"Búho nocturno",desc:"Estudia entre las 22:00 y las 6:00"},
  {id:"first_friend",icon:"🤝",label:"Primer amigo",desc:"Añade a tu primer amigo en la app"},
  {id:"first_prayer",icon:"🙏",label:"Buena fe",desc:"Reza por el examen de un amigo"},
  {id:"first_post",icon:"📖",label:"Crítico literario",desc:"Publica tu primera reseña en el blog"},
  {id:"first_room",icon:"👥",label:"Trabajo en equipo",desc:"Estudia en una sala de grupo"},
  {id:"bosque7",icon:"🌲",label:"Bosque perfecto",desc:"7 días seguidos plantando árboles sin que se marchite ninguno"},
  {id:"cofre1",icon:"🎁",label:"Cazador de cofres",desc:"Completa las 3 misiones de un día y abre el cofre"},
  {id:"botanico",icon:"🌸",label:"Botánico",desc:"Desbloquea una especie nueva en la tienda del bosque"}
];
function bosquePerfecto(){
  var por={};DATA.sessions.forEach(function(s){var p=por[s.date]=por[s.date]||{ok:0,seco:0};if(s.focus==="withered")p.seco++;else p.ok++;});
  var mejor=0,racha=0,d=new Date();d.setDate(d.getDate()-400);
  for(var k=0;k<=400;k++){var x=por[ymd(d)];if(x&&x.ok&&!x.seco){racha++;mejor=Math.max(mejor,racha);}else racha=0;d.setDate(d.getDate()+1);}
  return mejor;
}
function renderBadges(){
  var el=$("badgesGrid"); if(!el||!DATA)return;
  var changed=false;
  function grant(id){if(!DATA.badges[id]){DATA.badges[id]=new Date().toISOString();changed=true;}}
  var totalMin=0;DATA.sessions.forEach(function(s){totalMin+=s.min;});
  if(DATA.sessions.length>=1)grant("first_session");
  if(totalMin>=600)grant("ten_hours");
  if(computeBestStreak()>=7)grant("streak7");
  if(DATA.sessions.some(function(s){var h=new Date(s.ts).getHours();return h>=22||h<6;}))grant("night_owl");
  if(socialClient()&&SOCIAL.friends&&SOCIAL.friends.length>=1)grant("first_friend");
  if(bosquePerfecto()>=7)grant("bosque7");
  if(DATA.cofresAbiertos)grant("cofre1");
  if((DATA.especiesCompradas||[]).length)grant("botanico");
  if(changed)saveUserData();
  el.innerHTML=BADGE_DEFS.map(function(b){
    var on=!!DATA.badges[b.id], cuando=badgeDateISO(DATA.badges[b.id]);
    var tip=b.desc+(cuando?" · Lograda el "+fmtTrophyDate(cuando):"");
    return '<div class="badge-tile'+(on?" on":"")+'" title="'+escapeHTML(tip)+'"><div class="bt-icon">'+b.icon+'</div><div class="bt-label">'+escapeHTML(b.label)+'</div></div>';
  }).join("");
}
/* ===== RETOS MENSUALES + VITRINA DE TROFEOS (estilo Strava Challenges / Trophy Case) =====
   Cada mes hay dos retos calculados desde DATA.sessions (date, min). Al completarlos se guarda
   DATA.badges["ch_YYYY-MM_hours"|"ch_YYYY-MM_days"] con la fecha ISO del logro.
   Compatibilidad: un valor true (formato antiguo) significa "logrado, fecha desconocida". */
const CHALLENGE_DEFS=[
  {kind:"hours",icon:"⏱️",target:1800,title:function(mes){return "30 h en "+mes;},short:"30 h"},
  {kind:"days",icon:"📅",target:15,title:function(mes){return "15 días activos en "+mes;},short:"15 días"}
];
function badgeDateISO(v){return (typeof v==="string"&&!isNaN(Date.parse(v)))?v:null;}
function fmtTrophyDate(iso){var d=new Date(iso);return d.getDate()+" "+MESES[d.getMonth()].slice(0,3)+" "+d.getFullYear();}
function challengeKey(ym,kind){return "ch_"+ym+"_"+kind;}
function currentYM(){var n=new Date();return n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0");}
function ymLabel(ym){return MESES[parseInt(ym.slice(5,7),10)-1];}
// progreso de un mes y momento (ISO) en que se cruzó cada objetivo, recorriendo las sesiones en orden
function monthChallengeStats(ym){
  var ses=DATA.sessions.filter(function(s){return typeof s.date==="string"&&s.date.slice(0,7)===ym;})
    .slice().sort(function(a,b){return (a.ts||Date.parse(a.date))-(b.ts||Date.parse(b.date));});
  var min=0,days={},nDays=0,at={hours:null,days:null};
  ses.forEach(function(s){
    min+=(s.min||0);
    if(!days[s.date]){days[s.date]=true;nDays++;}
    var when=s.ts?new Date(s.ts+(s.min||0)*60000).toISOString():new Date(s.date+"T00:00:00").toISOString();
    if(!at.hours&&min>=CHALLENGE_DEFS[0].target)at.hours=when;
    if(!at.days&&nDays>=CHALLENGE_DEFS[1].target)at.days=when;
  });
  return {hours:min,days:nDays,at:at};
}
// concede (sin sobrescribir) los retos de cualquier mes con sesiones; devuelve los recién logrados
function checkChallenges(){
  var meses={},nuevos=[];
  DATA.sessions.forEach(function(s){if(typeof s.date==="string"&&/^\d{4}-\d{2}/.test(s.date))meses[s.date.slice(0,7)]=true;});
  Object.keys(meses).forEach(function(ym){
    var st=monthChallengeStats(ym);
    CHALLENGE_DEFS.forEach(function(c){
      var k=challengeKey(ym,c.kind);
      if(st.at[c.kind]&&!DATA.badges[k]){DATA.badges[k]=st.at[c.kind];nuevos.push({ym:ym,c:c});}
    });
  });
  if(nuevos.length)saveUserData();
  return nuevos;
}
function renderChallenges(){
  var el=$("challengesList"), tc=$("trophyCase"); if(!el||!tc||!DATA)return;
  var nuevos=checkChallenges();
  var ym=currentYM(), mes=ymLabel(ym), st=monthChallengeStats(ym);
  var now=new Date(), finMes=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(), quedan=finMes-now.getDate();
  el.innerHTML=CHALLENGE_DEFS.map(function(c){
    var val=c.kind==="hours"?st.hours:st.days, pct=Math.min(100,Math.floor(val*100/c.target));
    var logro=DATA.badges[challengeKey(ym,c.kind)], done=!!logro, cuando=badgeDateISO(logro);
    var prog=c.kind==="hours"?(hMin(val)+" de 30 h"):(val+" de 15 días");
    var sub=done?("✓ Conseguido"+(cuando?" el "+fmtTrophyDate(cuando):"")):(prog+" · "+(quedan===0?"último día":"quedan "+quedan+" día"+(quedan===1?"":"s")));
    return '<div class="challenge'+(done?" done":"")+'"><div class="ch-top"><div class="ch-icon">'+c.icon+'</div><div class="ch-txt"><b>'+escapeHTML(c.title(mes))+'</b><small>'+escapeHTML(sub)+'</small></div><div class="ch-pct">'+pct+'%</div></div>'+
      '<div class="ch-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="'+escapeHTML(c.title(mes))+'"><div class="ch-fill" style="width:'+pct+'%"></div></div></div>';
  }).join("");
  // vitrina: trofeos de retos, del más reciente al más antiguo; los de fecha desconocida al final
  var trofeos=[];
  Object.keys(DATA.badges).forEach(function(k){
    var m=/^ch_(\d{4}-\d{2})_(hours|days)$/.exec(k); if(!m||!DATA.badges[k])return;
    var def=CHALLENGE_DEFS.filter(function(c){return c.kind===m[2];})[0];
    trofeos.push({ym:m[1],def:def,iso:badgeDateISO(DATA.badges[k])});
  });
  trofeos.sort(function(a,b){
    if(a.iso&&b.iso)return Date.parse(b.iso)-Date.parse(a.iso);
    if(a.iso!==b.iso)return a.iso?-1:1;
    return a.ym<b.ym?1:(a.ym>b.ym?-1:0);
  });
  tc.innerHTML=trofeos.length?trofeos.map(function(t){
    return '<div class="trophy" title="'+escapeHTML(t.def.title(ymLabel(t.ym)+" "+t.ym.slice(0,4)))+'"><div class="tr-icon">🏆</div><div class="tr-label">'+t.def.icon+' '+escapeHTML(t.def.short)+'</div>'+
      '<div class="tr-date">'+escapeHTML(ymLabel(t.ym)+" "+t.ym.slice(0,4))+'</div><div class="tr-date">'+(t.iso?escapeHTML(fmtTrophyDate(t.iso)):"Fecha desconocida")+'</div></div>';
  }).join(""):'<div class="empty-note">Completa un reto mensual para ganar tu primer trofeo</div>';
  nuevos.filter(function(n){return n.ym===ym;}).forEach(function(n){showToast("🏆 ¡Reto conseguido: "+n.c.title(mes)+"!");});
}
function renderLoans(){
  var el=$("loanList");el.innerHTML="";
  if(!DATA.loans.length){el.innerHTML='<div class="empty-note">No tienes préstamos registrados</div>';return;}
  DATA.loans.forEach(function(l,idx){
    var due=new Date(l.due);var now=new Date();now.setHours(0,0,0,0);
    var days=Math.ceil((due-now)/86400000);
    var cls="ok",txt="Quedan "+days+" días";
    if(l.returned){cls="ok";txt="Devuelto";}
    else if(days<0){cls="late";txt="Vencido hace "+(-days)+" d";}
    else if(days<=3){cls="soon";txt=days===0?"Vence hoy":"Quedan "+days+" d";}
    var row=document.createElement("div");row.className="loan-row";
    row.innerHTML='<div class="li"><b>'+escapeHTML(l.title)+'</b><small>'+escapeHTML(l.bib)+'</small></div>'+
      '<span class="due '+cls+'">'+txt+'</span>'+
      '<button class="del" data-i="'+idx+'" style="border:none;background:none;color:#94a3b8;cursor:pointer;font-size:var(--fs-xl)">×</button>';
    el.appendChild(row);
  });
  el.querySelectorAll(".del").forEach(function(b){b.addEventListener("click",function(){
    DATA.loans.splice(parseInt(b.dataset.i),1);saveUserData();renderProfile();
  });});
}

/* ===================== MODAL + TOAST ===================== */
// Todas las ventanas son diálogos accesibles: role="dialog" + aria-modal, título (el primer h2/h3) como aria-labelledby,
// el foco entra en la ventana al abrirla (a la propia .modal; `after` puede llevarlo a su botón principal), Tab no sale
// de ella, Escape la cierra igual que su botón «cerrar» (closeModal) y, al cerrar, el foco vuelve a quien la abrió si
// sigue en la página y nadie lo ha movido (si se repintó, como la tarjeta del cofre, cada ventana decide; ver abrirCofre).
var MODAL_ANTES=null;
function openModal(html,after){
  var root=$("modalRoot");
  if(!root.innerHTML)MODAL_ANTES=document.activeElement; // si una ventana sustituye a otra, se guarda el de la primera
  root.innerHTML='<div class="modal-bg" id="modalBg"><div class="modal" role="dialog" aria-modal="true" tabindex="-1">'+html+'</div></div>';
  $("modalBg").addEventListener("click",function(e){if(e.target.id==="modalBg")closeModal();});
  var m=root.querySelector(".modal"),t=m.querySelector("h2,h3");
  if(t){if(!t.id)t.id="modalTit";m.setAttribute("aria-labelledby",t.id);}
  try{m.focus({preventScroll:true});}catch(e){}
  if(after)after();
}
function enfocablesModal(m){
  return [].filter.call(m.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'),function(x){
    return !x.disabled&&x.offsetParent!==null;});
}
document.addEventListener("keydown",function(e){
  var m=document.querySelector("#modalRoot .modal");
  if(!m||e.defaultPrevented||$("storyViewer")||$("tipsViewer"))return; // historias y tips llevan su propio Escape
  if(e.key==="Escape"){e.preventDefault();closeModal();return;}
  if(e.key!=="Tab")return;
  var f=enfocablesModal(m),a=document.activeElement;
  if(!f.length){e.preventDefault();m.focus();return;}
  var i=f.indexOf(a);
  if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus();}
  else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus();}
});
function closeModal(){
  var hito=!!document.querySelector("#modalRoot .hito-bosque");
  // 🧊 de la racha ganado con la bienvenida diaria abierta: sale de su 🔥 al cerrarla (como el del cofre, VUELO.hr), no del centro
  var bf=VUELO.h&&VUELO.ho==="racha"&&document.querySelector("#modalRoot .bienvenida .bv-fuego,#modalRoot .bienvenida .sub b");if(bf)VUELO.hr=bf.getBoundingClientRect();
  $("modalRoot").innerHTML="";
  var p=MODAL_ANTES,a=document.activeElement;MODAL_ANTES=null;
  if(p&&p!==document.body&&p.isConnected&&p.offsetParent!==null&&(!a||a===document.body))try{p.focus({preventScroll:true});}catch(e){}
  // Si hay un hito del bosque sin celebrar (otra ventana lo tapaba), se enseña al cerrar esa ventana.
  if(CELEB_DIA)setTimeout(celebrarDia,600);
  if(DATA&&(DATA.especieAvisoPend||DATA.bibNuevaPend))setTimeout(avisoEspecie,CELEB_DIA?4600:700);
  if(DATA&&DATA.hitoBosquePend){if(hito){DATA.hitoBosquePend=0;saveUserData();}else setTimeout(function(){if(!$("modalRoot").innerHTML&&DATA.hitoBosquePend)mostrarHitoBosque();},400);}
}
function showToast(msg){
  var t=document.createElement("div");
  t.className="toast";t.setAttribute("role","status");t.textContent=msg;
  document.body.appendChild(t);
  setTimeout(function(){t.classList.add("out");setTimeout(function(){t.remove();},400);},2400);
  return t;
}
// Recompensa visual (dopamina sin trampas): estallido de emojis desde un elemento y, si se pide, confeti.
// No hace nada con «reducir movimiento» activado en el sistema.
function sinMovimiento(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function celebrar(el,emojis,n){
  if(sinMovimiento())return;
  var r=el&&el.getBoundingClientRect?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
  var cx=r.left+r.width/2, cy=r.top+r.height/2; emojis=emojis||["✨","⭐","💜"]; n=n||12;
  for(var i=0;i<n;i++){
    var p=document.createElement("span");p.className="burst";p.textContent=emojis[i%emojis.length];
    var ang=(Math.PI*2*i/n)+(Math.random()-.5)*.6, dist=50+Math.random()*60;
    p.style.left=cx+"px";p.style.top=cy+"px";
    p.style.setProperty("--dx",Math.cos(ang)*dist+"px");p.style.setProperty("--dy",(Math.sin(ang)*dist-30)+"px");
    p.style.setProperty("--rot",(Math.random()*120-60)+"deg");
    document.body.appendChild(p);(function(q){setTimeout(function(){q.remove();},950);})(p);
  }
  if(navigator.vibrate)try{navigator.vibrate(18);}catch(e){}
}
function confeti(n){
  if(sinMovimiento())return;
  var cols=["#6c5ce7","#00d2d3","#f59e0b","#22c55e","#e84393","#fd79a8","#ffeaa7"];n=n||80;
  for(var i=0;i<n;i++){
    var c=document.createElement("i");c.className="confeti";
    c.style.left=(Math.random()*100)+"vw";c.style.background=cols[i%cols.length];
    c.style.setProperty("--dx",(Math.random()*160-80)+"px");c.style.setProperty("--rot",(Math.random()*720-360)+"deg");
    c.style.animationDelay=(Math.random()*.35)+"s";c.style.animationDuration=(1.4+Math.random()*1.1)+"s";
    document.body.appendChild(c);(function(q){setTimeout(function(){q.remove();},3000);})(c);
  }
}
// Argumento seguro para un onclick="...": literal JS (JSON) escapado para atributo HTML.
// escapeHTML solo no basta: el navegador decodifica &#39; antes de ejecutar el handler.
function jsArg(s){return escapeHTML(JSON.stringify(String(s==null?"":s)));}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

/* ===================== EVENTOS ACADÉMICOS ===================== */
// Fuentes oficiales reales (verificadas). La app NO inventa eventos: enlaza a estas agendas.
var FUENTES=[
  {icon:"🎓",nombre:"Universidad de Navarra",desc:"Calendario de eventos y conferencias",url:"https://www.unav.edu/eventos"},
  {icon:"🏛️",nombre:"UPNA · Agenda",desc:"Charlas, seminarios, congresos y tesis",url:"https://agenda.unavarra.es/cal/"},
  {icon:"🎭",nombre:"Pamplona es Cultura",desc:"Agenda cultural del Ayuntamiento (conferencias, talleres…)",url:"https://www.pamplonaescultura.es/agenda/"},
  {icon:"📅",nombre:"Ayuntamiento de Pamplona",desc:"Agenda oficial de eventos de la ciudad",url:"https://www.pamplona.es/actualidad/eventos"},
  {icon:"🖼️",nombre:"Cultura · Gobierno de Navarra",desc:"Agenda de la Institución Príncipe de Viana",url:"https://www.culturanavarra.es/es/agenda"}
];
var TIPOS_EVT=[
  {v:"charla",l:"Charla"},{v:"ponencia",l:"Ponencia"},{v:"debate",l:"Debate"},{v:"jornada",l:"Jornada/Congreso"},{v:"otro",l:"Otro"}
];
function renderEvents(){
  if(!DATA)return;
  if(!DATA.acadEvents)DATA.acadEvents=[];
  socialRenderFriendEvents();
  // lista de eventos guardados (ordenados por fecha, futuros primero)
  var el=$("evtList");el.innerHTML="";
  var hoy=new Date();hoy.setHours(0,0,0,0);
  var evs=DATA.acadEvents.slice().sort(function(a,b){return a.date.localeCompare(b.date);});
  if(!evs.length){
    el.innerHTML='<div class="empty-note">Aún no has guardado ningún evento. Mira las agendas oficiales de abajo y añade los que te interesen.</div>';
  }else{
    evs.forEach(function(ev,idx){
      var d=new Date(ev.date+"T00:00:00");
      var dd=String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0");
      var pasado=d<hoy;
      var row=document.createElement("div");row.className="evt-row";row.style.opacity=pasado?".5":"1";
      var tipoL=(TIPOS_EVT.filter(function(t){return t.v===ev.type;})[0]||{l:ev.type}).l;
      row.innerHTML='<span class="etag evt-'+ev.type+'"></span>'+
        '<div class="ei"><b>'+escapeHTML(ev.title)+'</b><small>'+tipoL+(ev.place?' · '+escapeHTML(ev.place):'')+(ev.time?' · '+ev.time:'')+'</small>'+
        (ev.url?'<br><a href="'+escapeHTML(ev.url)+'" target="_blank" rel="noopener">Ver más ↗</a>':'')+'</div>'+
        '<span class="edate">'+dd+'</span>'+
        '<button class="del" data-i="'+idx+'">×</button>';
      el.appendChild(row);
    });
    el.querySelectorAll(".del").forEach(function(b){b.addEventListener("click",function(){
      var ev=evs[parseInt(b.dataset.i)];
      // borrar del array original y del calendario
      DATA.acadEvents=DATA.acadEvents.filter(function(x){return x.id!==ev.id;});
      quitarEventoCalendario(ev);
      socialDeleteSharedEvent(ev);
      saveUserData();renderEvents();renderCal();actualizarBadge();
    });});
  }
  // fuentes oficiales
  var src=$("sourceList");src.innerHTML="";
  FUENTES.forEach(function(f){
    var a=document.createElement("a");a.className="source-row";a.href=f.url;a.target="_blank";a.rel="noopener";
    a.innerHTML='<div class="sicon">'+f.icon+'</div><div class="si"><b>'+f.nombre+'</b><small>'+f.desc+'</small></div>'+
      '<svg class="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M7 7h10v10"/></svg>';
    src.appendChild(a);
  });
}
// Sincronizar con el calendario (vista cal) y avisos
function anadirEventoCalendario(ev){
  if(!DATA.events[ev.date])DATA.events[ev.date]=[];
  DATA.events[ev.date].push({title:ev.title,type:"otro",fromEvent:ev.id});
}
function quitarEventoCalendario(ev){
  if(DATA.events[ev.date]){
    DATA.events[ev.date]=DATA.events[ev.date].filter(function(x){return x.fromEvent!==ev.id;});
    if(!DATA.events[ev.date].length)delete DATA.events[ev.date];
  }
}


function minutosHastaCierre(b){
  var now=ahoraEn(b),d=now.getDay(),m=now.getHours()*60+now.getMinutes(),cal=horarioVigente(b);
  var tr=cal[d]||[];
  for(var k=0;k<tr.length;k++){ if(m>=tr[k][0]&&m<tr[k][1]){
    var c=tr[k][1]-m;
    // abierta a medianoche: suma los días siguientes que empiezan a las 00:00 (bibliotecas 24 h)
    for(var dd=1;dd<=7&&tr[k][1]>=1440;dd++){var t2=cal[(d+dd)%7]||[];if(t2.length&&t2[0][0]===0){c+=Math.min(t2[0][1],1440);if(t2[0][1]<1440)break;}else break;}
    return c; } }
  return -1; // cerrada
}
function es24h(b){var cal=horarioVigente(b);return cal.every(function(tr){return tr&&tr.length===1&&tr[0][0]===0&&tr[0][1]>=1440;});}
// "Abierta · cierra a las 21:00" / "Cerrada · abre mañana a las 8:30"
// Siguiente apertura (hora local de la biblioteca) mirando hoy y los 7 días siguientes. Cada día usa
// el horario de la temporada que le toca, así que acierta también en el cambio invierno/verano.
// Devuelve {dias:0 hoy/1 mañana/..., min:minuto del día en que abre, day:día de la semana, enMin:minutos que faltan} o null.
function proximaApertura(b){
  if(b.sinHorario)return null;
  var now=ahoraEn(b),m=now.getHours()*60+now.getMinutes();
  for(var dd=0;dd<=7;dd++){
    var dia=new Date(now.getFullYear(),now.getMonth(),now.getDate()+dd);
    var tr=(horarioVigente(b,dia)[dia.getDay()]||[]).slice().sort(function(a,c){return a[0]-c[0];});
    for(var k=0;k<tr.length;k++){if(dd>0||tr[k][0]>m)return {dias:dd,min:tr[k][0],day:dia.getDay(),enMin:dd*1440+tr[k][0]-m};}
  }
  return null;
}
// Filtros de la lista que dependen de la hora: "Abren pronto" (cerradas que abren en ≤90 min)
// y "Hasta tarde" (abiertas que cierran a las 21:00 o más tarde, incluidas las 24 h).
const PRONTO_MIN=90, TARDE_MIN=h(21,0);
function abrePronto(b){if(b.sinHorario||estadoBib(b))return null;var p=proximaApertura(b);return p&&p.enMin<=PRONTO_MIN?p:null;}
function horaCierre(b){var c=minutosHastaCierre(b);if(c<=0)return -1;var now=ahoraEn(b);return now.getHours()*60+now.getMinutes()+c;}
function abiertaHastaTarde(b){return !b.sinHorario&&horaCierre(b)>=TARDE_MIN;}
function estadoTexto(b){
  if(b.sinHorario)return {abierta:false,desconocido:true,txt:"Horario sin confirmar"};
  var c=minutosHastaCierre(b);
  if(c>0){var now=ahoraEn(b),fin=now.getHours()*60+now.getMinutes()+c;
    if(es24h(b))return {abierta:true,txt:"Abierta 24 h",cierre:c};
    if(fin>=1440)return {abierta:true,txt:"Abierta · cierra "+(fin>=2880?"en "+Math.round(c/60)+" h":"mañana a las "+fmtHoras(fin-1440)),cierre:c};
    return {abierta:true,txt:"Abierta · cierra a las "+fmtHoras(fin),cierre:c};}
  var p=proximaApertura(b);
  if(!p)return {abierta:false,txt:"Cerrada"};
  var cuando=p.dias===0?"hoy":(p.dias===1?"mañana":"el "+["domingo","lunes","martes","miércoles","jueves","viernes","sábado"][p.day]);
  return {abierta:false,txt:"Cerrada · abre "+cuando+" a las "+fmtHoras(p.min),prox:p};
}
function fmtDist(dm){return dm<1000?Math.round(dm)+" m":(dm/1000).toFixed(1)+" km";}
// Recomendación: abierta con margen, cerca, con hueco, de acceso libre; tu biblioteca habitual suma.
// Época de exámenes (aprox.): 15 dic – 10 feb y 10 may – 5 jul. La UPNA cierra su sala al público general.
function epocaExamenes(d){d=d||new Date();var m=d.getMonth(),dd=d.getDate();
  return (m===11&&dd>=15)||m===0||(m===1&&dd<=10)||(m===4&&dd>=10)||m===5||(m===6&&dd<=5);}
function esUNAV(b){return b.nombre.indexOf("Universidad de Navarra")!==-1;}
function esUPNA(b){return b.nombre.indexOf("UPNA")!==-1;}
// Zona del usuario: a menos de 50 km de su ubicación; sin ubicación, de su biblioteca habitual;
// sin ninguna de las dos, Navarra. Evita recomendar Gran Canaria a alguien de Pamplona.
function enMiZona(i){
  var b=BIBLIOTECAS[i], up=window.__userPos;
  if(up)return distMetros(up.lat,up.lon,b.lat,b.lon)<50000;
  var hi=bibHabitual(); if(hi>=0){var h0=BIBLIOTECAS[hi];return distMetros(h0.lat,h0.lon,b.lat,b.lon)<50000;}
  return i<N_NAVARRA;
}
function recomendarBiblioteca(){
  var up=window.__userPos, hi=bibHabitual(), habitual=hi>=0?BIBLIOTECAS[hi].nombre:null;
  var perfil=DATA&&DATA.perfil, examenes=epocaExamenes();
  var cands=[];
  BIBLIOTECAS.forEach(function(b,i){
    if(!enMiZona(i))return;
    var c=minutosHastaCierre(b); if(c<30)return;
    var o=occSummary(i), dist=up?distMetros(up.lat,up.lon,b.lat,b.lon):null;
    var score=(dist!=null?dist/1000:0);
    if(o&&o.level==="llena")score+=3; else if(o&&o.level==="media")score+=1; else if(o&&o.level==="libre")score-=.5;
    if(b.acceso&&b.acceso.tipo==="restringido"&&!(perfil==="unav"&&esUNAV(b)))score+=2.5;
    if(examenes&&esUPNA(b)&&perfil!=="upna")score+=4;
    if(c<75)score+=1.5;
    if(b.nombre===habitual)score-=1;
    if(dist==null)score-=Math.min(c,600)/300; // sin ubicación: mejor la que cierra más tarde
    cands.push({i:i,b:b,score:score,dist:dist,occ:o,cierre:c,habitual:b.nombre===habitual});
  });
  cands.sort(function(a,b){return a.score-b.score;});
  return cands;
}
function cortoNombre(n){
  n=n.replace(/^Biblioteca Pública (de la |del |de )?/,"");
  if(n.indexOf("Biblioteca ")===0&&n!=="Biblioteca de Navarra"&&n!=="Biblioteca Nacional de España"){
    n=n.slice(11).replace(/^(de la |del |de |d'|da |do )/i,"");
    n=n.charAt(0).toUpperCase()+n.slice(1);
  }
  return n;
}
function renderNowCard(){
  var el=$("nowCard"); if(!el)return;
  // Con la lista abierta, o con una sesión en marcha (el minicronómetro ocupa ese hueco y ya dice dónde
  // estudias), la recomendación no se muestra.
  if(!$("libPanel").classList.contains("hidden")||studyTimer.running){el.classList.add("hidden");return;}
  el.classList.remove("hidden");
  var cands, html, up=window.__userPos;
  // Sin ubicación ni biblioteca habitual no sabemos tu ciudad: en vez de recomendar de una zona cualquiera, se pide.
  if(!up&&bibHabitual()<0){
    el.innerHTML='<div class="nc-kicker">Ahora mismo</div><div class="nc-title">¿Qué biblioteca está abierta cerca de ti?</div>'+
      '<div class="nc-why">Más de 2.600 bibliotecas de toda España. Activa tu ubicación y te digo cuál te conviene.</div>'+
      '<div class="nc-actions"><button class="btn sm" onclick="locateMe()">📍 Usar mi ubicación</button><button class="btn sm ghost" onclick="abrirLista(false)">Buscar ciudad</button></div>';
    return;
  }
  cands=recomendarBiblioteca();
  // Lejos de Navarra (sin horarios verificados cerca): recomendar la más cercana, avisando del horario.
  // Solo si en tu zona no hay bibliotecas con horario conocido (fuera de las zonas con datos):
  var hayHorarioEnZona=BIBLIOTECAS.some(function(b,i){return !b.sinHorario&&enMiZona(i);});
  if(up&&!hayHorarioEnZona){
    var cerca=-1,cd=1e12;
    BIBLIOTECAS.forEach(function(b,i){if(!b.sinHorario)return;var d=distMetros(up.lat,up.lon,b.lat,b.lon);if(d<cd){cd=d;cerca=i;}});
    if(cerca>=0&&cd<50000){
      var bc=BIBLIOTECAS[cerca];
      el.innerHTML='<div class="nc-kicker">La más cercana</div><div class="nc-title" onclick="window.__selBib('+cerca+')">'+escapeHTML(cortoNombre(bc.nombre))+'</div>'+
        '<div class="nc-why">📍 '+fmtDist(cd)+' · horario sin confirmar'+(bc.web?', míralo en su web':'')+'</div>'+
        '<div class="nc-actions"><button class="btn sm" onclick="startStudyAt('+cerca+')">▶ Estudiar aquí</button><button class="btn sm ghost" onclick="window.__selBib('+cerca+')">Ver</button><button class="btn sm ghost" onclick="abrirLista(false)">Otras</button></div>';
      return;
    }
  }
  if(!cands.length){
    // abiertas pero cerrando en menos de 30 min: avisar, no decir "todas cerradas"
    var pronto=[];BIBLIOTECAS.forEach(function(b,i){if(!enMiZona(i))return;var c=minutosHastaCierre(b);if(c>0)pronto.push({i:i,c:c});});
    if(pronto.length){
      pronto.sort(function(a,b){return b.c-a.c;});var u=BIBLIOTECAS[pronto[0].i];
      el.innerHTML='<div class="nc-kicker">Ahora mismo</div><div class="nc-title">En tu zona todas cierran en menos de 30 min</div>'+
        '<div class="nc-why">La que más tarde cierra: <b>'+escapeHTML(cortoNombre(u.nombre))+'</b> · '+escapeHTML(estadoTexto(u).txt.replace("Abierta · ",""))+'</div>'+
        '<div class="nc-actions"><button class="btn sm ghost" onclick="window.__selBib('+pronto[0].i+')">Ver en el mapa</button><button class="btn sm ghost" onclick="abrirLista(false)">Ver todas</button></div>';
      return;
    }
    var prox=null;BIBLIOTECAS.forEach(function(b,i){if(!enMiZona(i))return;var p=proximaApertura(b);if(p&&(!prox||p.dias*1440+p.min<prox.p.dias*1440+prox.p.min))prox={i:i,p:p};});
    html='<div class="nc-kicker">Ahora mismo</div><div class="nc-title">Todas las bibliotecas de tu zona están cerradas</div>';
    if(prox){var t=estadoTexto(BIBLIOTECAS[prox.i]);html+='<div class="nc-why">La primera en abrir: <b>'+escapeHTML(cortoNombre(BIBLIOTECAS[prox.i].nombre))+'</b> · '+escapeHTML(t.txt.replace("Cerrada · ",""))+'</div>'+
      (prox.p.enMin<=24*60?cuentaAtrasHTML(prox.p.enMin,"Abre en"):'')+
      '<div class="nc-actions"><button class="btn sm ghost" onclick="window.__selBib('+prox.i+')">Ver en el mapa</button><button class="btn sm ghost" onclick="abrirLista(false)">Ver todas</button></div>';}
    el.innerHTML=html;return;
  }
  var r=cands[0], t=estadoTexto(r.b), why=[];
  if(r.dist!=null)why.push("📍 "+fmtDist(r.dist));
  why.push(t.txt.replace("Abierta · ",""));
  why.push(r.occ?(r.occ.info.emoji+" "+r.occ.info.label.toLowerCase()):"⚪ sin datos de afluencia");
  if(r.habitual)why.push("⭐ tu habitual");
  html='<div class="nc-kicker">Te recomiendo ahora'+(epocaExamenes()?' · <span class="nc-exam">época de exámenes</span>':'')+'</div>'+
    '<div class="nc-title" onclick="window.__selBib('+r.i+')">'+escapeHTML(cortoNombre(r.b.nombre))+'</div>'+
    '<div class="nc-why">'+why.map(escapeHTML).join(" · ")+'</div>'+
    (!es24h(r.b)&&minutosHastaCierre(r.b)>0?cuentaAtrasHTML(minutosHastaCierre(r.b),"Cierra en"):'')+
    '<div class="nc-actions"><button class="btn sm" onclick="startStudyAt('+r.i+')">▶ Estudiar aquí</button>'+
    '<button class="btn sm ghost" onclick="window.__selBib('+r.i+')">Ver</button>'+
    '<button class="btn sm ghost" onclick="abrirLista()">'+(cands.length>1?"Otras "+(cands.length-1):"Ver todas")+'</button></div>';
  if(!window.__userPos)html+='<button class="linkbtn nc-loc" onclick="locateMe()">📍 Usa tu ubicación para recomendarte la más cercana</button>';
  el.innerHTML=html;
}
function abrirLista(soloAbiertas){
  // "Otras" abre la lista ya filtrada; con todo cerrado (soloAbiertas=false) se ven todas
  LIST_FILTERS.abiertas=soloAbiertas!==false;
  if(LIST_FILTERS.abiertas)LIST_FILTERS.pronto=LIST_FILTERS.finde=false;
  if(window.__userPos)LIST_FILTERS.cerca=true;
  saveJSON("bpna_list_filters",LIST_FILTERS);
  $("libPanel").classList.remove("hidden");$("libPanel").classList.remove("collapsed");
  buildList();
}
function cerrarLista(){$("libPanel").classList.add("hidden");renderNowCard();}

/* ===================== AVISOS ===================== */
function calcularAvisos(){
  if(!DATA)return [];
  var avisos=[], hoy=new Date(); hoy.setHours(0,0,0,0);
  // exámenes y tareas próximos (<=5 días)
  for(var key in DATA.events){
    var d=new Date(key+"T00:00:00"); var dias=Math.round((d-hoy)/86400000);
    if(dias>=0&&dias<=5){
      DATA.events[key].forEach(function(ev){
        var esAcad=!!ev.fromEvent;
        avisos.push({type:esAcad?"close":ev.type,
          icon:esAcad?"🎓":(ev.type==="examen"?"📕":ev.type==="tarea"?"📘":"📌"),
          title:(esAcad?"Evento: ":"")+ev.title, sub: dias===0?"Es hoy":(dias===1?"Mañana":"En "+dias+" días"), dias:dias});
      });
    }
  }
  // préstamos próximos a vencer (<=3 días) o vencidos
  DATA.loans.forEach(function(l){
    if(l.returned)return;
    var due=new Date(l.due+"T00:00:00"); var dias=Math.round((due-hoy)/86400000);
    if(dias<=3){
      var bib=BIBLIOTECAS.filter(function(b){return b.nombre===l.bib;})[0];
      var abierta=bib?estadoBib(bib):false;
      avisos.push({type:"loan",icon:"📚",title:"Devolver: "+l.title,
        sub:(dias<0?"Vencido hace "+(-dias)+" d":(dias===0?"Vence hoy":"Vence en "+dias+" d"))+" · "+cortoNombre(l.bib)+(bib&&bib.sinHorario?" (horario sin confirmar)":(abierta?" (abierta)":" (cerrada)")),dias:dias});
    }
  });
  // solicitudes de amistad pendientes
  if(SOCIAL.requests&&SOCIAL.requests.length){
    SOCIAL.requests.forEach(function(r){
      avisos.push({type:"friend",icon:"👥",title:"Solicitud de amistad de "+(r.profile.name||"alguien"),sub:"Pendiente de aceptar",dias:-1});
    });
  }
  // bibliotecas que cierran pronto (solo si tienes sesión activa)
  if(studyTimer.running&&studyTimer.bibIndex>=0&&!es24h(BIBLIOTECAS[studyTimer.bibIndex])){
    var cierre=minutosHastaCierre(BIBLIOTECAS[studyTimer.bibIndex]);
    if(cierre>0&&cierre<=30){
      avisos.push({type:"close",icon:"⏰",title:cortoNombre(BIBLIOTECAS[studyTimer.bibIndex].nombre)+" cierra pronto",sub:"En "+cierre+" min",dias:0});
    }
  }
  // tus favoritas que abren o cierran en <=30 min (aunque no tengas sesión activa)
  if(Array.isArray(DATA.fav)&&DATA.fav.length){
    var FAV_AVISO_MIN=30;
    BIBLIOTECAS.forEach(function(b,i){
      if(b.sinHorario||DATA.fav.indexOf(b.nombre)===-1)return;
      var nom=cortoNombre(b.nombre), cierreF=minutosHastaCierre(b);
      if(cierreF>0){
        // el aviso de la sesión activa ya cubre el cierre de esa biblioteca
        if(cierreF<=FAV_AVISO_MIN&&!es24h(b)&&!(studyTimer.running&&studyTimer.bibIndex===i))
          avisos.push({type:"close",icon:"⭐",title:"Tu favorita "+nom+" cierra en "+cierreF+" min",sub:"Cierra a las "+fmtHoras(horaCierre(b)%1440),dias:0});
      }else{
        var p=proximaApertura(b);
        if(p&&p.enMin<=FAV_AVISO_MIN)
          avisos.push({type:"close",icon:"⭐",title:"Tu favorita "+nom+" abre en "+p.enMin+" min",sub:"Abre a las "+fmtHoras(p.min),dias:0});
      }
    });
  }
  avisos.sort(function(a,b){return a.dias-b.dias;});
  return avisos;
}
function actualizarBadge(){
  var n=calcularAvisos().length;
  var badge=$("bellBadge");
  if(n>0){badge.textContent=n;badge.classList.remove("hidden");}else{badge.classList.add("hidden");}
}
function pedirPermisoNotif(){
  if(!("Notification" in window)){showToast("Tu navegador no admite notificaciones");return;}
  Notification.requestPermission().then(function(perm){
    if(perm==="granted"){showToast("Notificaciones activadas ✓");lanzarNotifsDelDia();}
    else{showToast("Permiso no concedido");}
  });
}
function lanzarNotifsDelDia(){
  if(!("Notification" in window)||Notification.permission!=="granted")return;
  var hoyKey=ymd();
  if(Brain.getNotifDay(CURRENT)===hoyKey)return; // una vez al día
  var avisos=calcularAvisos().filter(function(a){return a.dias<=1;});
  if(avisos.length){
    try{ new Notification("Bibliomapa",{body:avisos.length===1?avisos[0].title+" · "+avisos[0].sub:"Tienes "+avisos.length+" avisos para hoy y mañana"}); }catch(e){}
  }
  Brain.setNotifDay(CURRENT,hoyKey);
}

// Abre la vista de un atajo y quita el hash (al recargar se vuelve a la vista normal). Una acción
// desconocida o que falle deja la app como siempre: el mapa con «Te recomiendo ahora».
function abrirAtajo(acc){
  try{history.replaceState(null,"",location.pathname+location.search);}catch(e){}
  try{
    if(acc==="estudiar"){
      // Solo abre el cronómetro listo: empezar sigue siendo decisión tuya (y si ya hay sesión, la ves en marcha).
      goView("study");
      var bt=$("btnStart"), pn=$("studyCronoPanel");
      if(pn&&pn.scrollIntoView)pn.scrollIntoView({block:"center",behavior:"auto"});
      if(bt&&!studyTimer.running){try{bt.focus({preventScroll:true});}catch(e){}}
    }else if(acc==="pronto"){
      goView("map");
      LIST_FILTERS.pronto=true;LIST_FILTERS.abiertas=LIST_FILTERS.tarde=LIST_FILTERS.finde=false;
      saveJSON("bpna_list_filters",LIST_FILTERS);
      $("libPanel").classList.remove("hidden");$("libPanel").classList.remove("collapsed");
      buildList();
    }else{ // "ahora" y cualquier otra: el mapa con la tarjeta «Te recomiendo ahora»
      goView("map");
      if(!$("libPanel").classList.contains("hidden"))cerrarLista(); else renderNowCard();
    }
  }catch(e){console.warn("Atajo no disponible:",e);try{goView("map");}catch(e2){}}
}
function llegaPorEnlace(){var h=location.hash;return h.indexOf("#study=")===0||(h.indexOf("#bib=")===0&&!!BIBLIOTECAS[parseInt(h.slice(5),10)]);}
function comprobarEnlaceCompartido(){
  var hash=location.hash;
  // Enlace a una biblioteca (páginas de bibliomapa.es/bibliotecas/… y compartir): #bib=<índice>-<nombre>[&o=c]
  // «&o=c» = llegó por «🔗 Compartir»: se quita de la barra (replaceState, sin hashchange) para que no se re-comparta
  // y, solo con analitica.js encendida, cuenta un evento agregado sin índice ni nombre de biblioteca.
  if(hash.indexOf("#bib=")===0){
    var bi=parseInt(hash.slice(5),10),partes=hash.split("&"),compartido=partes.indexOf("o=c")>0;
    if(compartido){
      try{history.replaceState(history.state,"",location.pathname+location.search+partes.filter(function(x,k){return !k||x!=="o=c";}).join("&"));}catch(e){}
    }
    if(BIBLIOTECAS[bi]){
      if(compartido&&typeof analiticaEvento==="function")try{analiticaEvento("enlace-compartido-bib");}catch(e){}
      (function intenta(n){if(window.__map&&window.__selBib){goView("map");window.__selBib(bi);}else if(n<40)setTimeout(function(){intenta(n+1);},250);})(0);}
    return;
  }
  // Atajos de la app instalada (manifest.json → shortcuts): #accion=estudiar | ahora | pronto
  if(hash.indexOf("#accion=")===0){abrirAtajo(hash.slice(8));return;}
  if(hash.indexOf("#study=")!==0)return;
  try{
    var code=hash.slice(7);
    var payload=JSON.parse(decodeURIComponent(escape(atob(code))));
    var b=BIBLIOTECAS[payload.b]; if(!b)return;
    var mins=Math.round((Date.now()-Number(payload.t))/60000); if(!isFinite(mins))return;
    var hace = mins<1?"hace un momento":(mins<60?"hace "+mins+" min":"hace "+Math.floor(mins/60)+" h");
    var banner=$("friendBanner");
    banner.innerHTML='<div class="fav">'+escapeHTML((payload.n||"?").charAt(0).toUpperCase())+'</div>'+
      '<div class="ft"><b>'+escapeHTML(payload.n||"Alguien")+' está estudiando</b><small>en '+escapeHTML(cortoNombre(b.nombre))+' · '+hace+(/^\d{1,2}:\d{2}$/.test(String(payload.h||""))?" · hasta ~"+payload.h:"")+'</small></div>'+
      '<button class="nowclose" id="friendClose" style="margin-left:auto">×</button>';
    banner.classList.remove("hidden");
    setTimeout(function(){
      var fc=$("friendClose"); if(fc)fc.addEventListener("click",function(){banner.classList.add("hidden");});
      if(window.__selBib)window.__selBib(payload.b);
    },300);
    // si es muy antiguo (>3h) avisar de que el dato puede no valer
    if(mins>180){ banner.querySelector(".ft small").innerHTML+=' <span class="badge-warn">(dato antiguo)</span>'; }
  }catch(e){}
}

/* ===================== SUGERENCIA POR HISTORIAL ===================== */
function renderSugerencia(){
  var card=$("suggestCard"); if(!card||!DATA)return;
  var ses=DATA.sessions;
  if(ses.length<3){
    card.innerHTML='<div class="empty-note">Estudia algunas sesiones y aquí verás recomendaciones basadas en tu propio historial.</div>';
    return;
  }
  // franja horaria más frecuente
  var franjas={manana:0,tarde:0,noche:0};
  var porBib={};
  ses.forEach(function(s){
    var hh=new Date(s.ts).getHours();
    if(hh<14)franjas.manana+=s.min; else if(hh<20)franjas.tarde+=s.min; else franjas.noche+=s.min;
    if(s.bib!==NO_BIB)porBib[s.bib]=(porBib[s.bib]||0)+s.min;
  });
  var mejorFranja=Object.keys(franjas).sort(function(a,b){return franjas[b]-franjas[a];})[0];
  var franjaTxt={manana:"por la mañana",tarde:"por la tarde",noche:"por la noche"}[mejorFranja];
  var mejorBib=Object.keys(porBib).sort(function(a,b){return porBib[b]-porBib[a];})[0];
  // productividad media por biblioteca (solo sesiones valoradas)
  var prodBib={};
  ses.forEach(function(s){ if(s.prod&&s.bib!==NO_BIB){ if(!prodBib[s.bib])prodBib[s.bib]={sum:0,n:0}; prodBib[s.bib].sum+=s.prod; prodBib[s.bib].n++; } });
  var mejorProd=null,mejorMedia=0;
  for(var k in prodBib){ var media=prodBib[k].sum/prodBib[k].n; if(media>mejorMedia){mejorMedia=media;mejorProd=k;} }
  var html='<div style="font-size:var(--fs-base);line-height:1.6">';
  html+='Sueles rendir más cuando estudias <b>'+franjaTxt+'</b>'+(mejorBib?', y donde más horas acumulas es en <b>'+escapeHTML(cortoNombre(mejorBib))+'</b>':'')+'.';
  if(mejorProd){ html+='<br>Según tus propias valoraciones, donde mejor te concentras es en <b>'+escapeHTML(cortoNombre(mejorProd))+'</b> ('+mejorMedia.toFixed(1)+'★ de media).'; }
  html+='</div><div style="font-size:var(--fs-xs);color:var(--suave);margin-top:10px;font-style:italic">Basado solo en tus '+ses.length+' sesiones registradas.</div>';
  card.innerHTML=html;
}


window.addEventListener("DOMContentLoaded",function(){
  setAuthMode("login");
  $("authPrivacyNote").textContent=socialKeysOk()
    ?"Tu cuenta se guarda de forma segura en la nube (Supabase), para que puedas entrar desde cualquier dispositivo."
    :"Tu cuenta y tus datos se guardan en este dispositivo. No se envía nada a internet.";
  $("tabLogin").addEventListener("click",function(){setAuthMode("login");});
  $("tabReg").addEventListener("click",function(){setAuthMode("reg");});
  $("authSkip").addEventListener("click",function(){$("authView").classList.add("hidden");if(!CURRENT)entrarComoInvitado();});
  $("authBtn").addEventListener("click",doAuth);
  $("inPass").addEventListener("keydown",function(e){if(e.key==="Enter")doAuth();});

  document.querySelectorAll(".dock button").forEach(function(b){b.addEventListener("click",function(){goView(b.dataset.view);});});
  $("btnStart").addEventListener("click",startStudyCurrent);
  initSubjectUI();
  $("chkExtras").addEventListener("change",function(){DATA.extras=this.checked;saveUserData();applyExtras();});
  document.querySelectorAll("#lbPeriodSeg button").forEach(function(b){b.addEventListener("click",function(){
    lbPeriod=b.dataset.p;
    document.querySelectorAll("#lbPeriodSeg button").forEach(function(x){x.classList.toggle("on",x===b);});
    computeLeaderboard();renderLeaderboard();
  });});
  $("btnStop").addEventListener("click",function(){stopStudy(false);});
  $("btnGoal").addEventListener("click",openGoalModal);
  $("miniStop").addEventListener("click",function(){stopStudy(false);});
  ["miniMis","misCerca"].forEach(function(k){var b=$(k);if(b)b.addEventListener("click",function(){irAMision(b.dataset.m);});});
  document.querySelectorAll("#studyTab button").forEach(function(b){b.addEventListener("click",function(){
    document.querySelectorAll("#studyTab button").forEach(function(x){x.classList.remove("on");});
    b.classList.add("on");
    var t=b.dataset.t;
    $("studyOfferPanel").classList.toggle("hidden",t!=="ofrecer");
    $("pomodoroPanel").classList.toggle("hidden",t!=="pomo");
    $("studyCronoPanel").classList.toggle("hidden",t==="ofrecer"||t==="pomo");
    $("studyStats").classList.toggle("hidden",t==="ofrecer");
    if(t==="ofrecer")$("offerText").value=DATA.offeringText||"";
    if(t==="pomo")renderPomodoro();
  });});
  $("btnSaveOffer").addEventListener("click",function(){
    DATA.offeringText=$("offerText").value.trim();saveUserData();renderStudy();showToast("Guardado");
  });
  $("btnPomoToggle").addEventListener("click",pomoToggle);
  $("btnPomoReset").addEventListener("click",pomoReset);
  initCommentEvents();
  document.querySelectorAll("#feedTabSeg button").forEach(function(b){b.addEventListener("click",function(){
    document.querySelectorAll("#feedTabSeg button").forEach(function(x){x.classList.remove("on");});
    b.classList.add("on");
    feedTab=b.dataset.t;
    if(feedTab==="amigos"){socialLoadFriendSessions().then(socialLoadKudos).then(socialLoadReactions).then(socialLoadFriendComments).then(renderSessionFeed);}
    else renderSessionFeed();
  });});
  $("calPrev").addEventListener("click",function(){calRef.setMonth(calRef.getMonth()-1);renderCal();});
  $("calNext").addEventListener("click",function(){calRef.setMonth(calRef.getMonth()+1);renderCal();});
  $("calToday").addEventListener("click",function(){calRef=new Date();renderCal();});
  $("btnAddLoan").addEventListener("click",openLoanModal);
  $("btnAddEvent").addEventListener("click",openEventModal);
  $("btnPostBlog").addEventListener("click",postBlog);
  $("btnLogout").addEventListener("click",logout);
  $("btnDeleteAccount").addEventListener("click",deleteAccount);
  $("btnRename").addEventListener("click",cambiarNombre);
  (function(){var sel=$("selTheme");try{sel.value=localStorage.getItem("bpna_theme")||"auto";}catch(e){}
    sel.addEventListener("change",function(){var v=sel.value;try{localStorage.setItem("bpna_theme",v);}catch(e){}
      aplicarTema();});})();
  $("btnFeedback").addEventListener("click",function(){enviarSugerencia();});
  $("btnBlocked").addEventListener("click",abrirBloqueados);
  $("btnShareWeek").addEventListener("click",compartirSemana);
  $("btnShareBest").addEventListener("click",function(){var id=this.dataset.id;if(id)compartirSesionStory(id,TIT_MEJOR,this);});

  // nuevas funciones
  $("panelClose").addEventListener("click",function(e){e.stopPropagation();cerrarLista();});
  $("btnLocate").addEventListener("click",locateMe);
  $("bellBtn").addEventListener("click",abrirAvisos);
  $("miniShare").addEventListener("click",compartirEstado);
  $("btnNotifPerm").addEventListener("click",pedirPermisoNotif);
  $("chkGeo").addEventListener("change",function(){DATA.geoCheck=this.checked;saveUserData();showToast(this.checked?"Check-in con ubicación activado":"Check-in desactivado");});
  $("btnAddFriend").addEventListener("click",socialAddFriendFromInput);
  $("btnCopyFriendCode").addEventListener("click",function(){var c=$("friendCode").textContent;if(c&&c!=="—"&&c!=="SIN CONFIG"){navigator.clipboard.writeText(c);showToast("Código copiado");}});
  $("chkSharePresence").addEventListener("change",function(){
    if(this.checked&&!confirm("Tus amigos verán en qué biblioteca estás, nunca tu ubicación exacta. Se apaga sola a las 4 horas o cuando cierre la biblioteca.\n\nTambién verán tus sesiones terminadas, también las de hoy. ¿Activar?")){this.checked=false;return;}
    DATA.sharePresence=this.checked;saveUserData();socialHeartbeat();
    // Lo estudiado hoy antes de encenderlo también les llega (probador 27-12, historia 1: el primer árbol de una invitada no lo veía nadie)
    if(this.checked){var hoy=ymd();(DATA.sessions||[]).filter(function(s){return s.id&&s.date===hoy;}).forEach(function(s){socialShareSession(s);});}
    showToast(this.checked?(DATA.invisible?"Activado, pero tienes el modo invisible puesto":"Tus amigos verán la biblioteca donde estudias"):"Has dejado de compartir tu biblioteca");});
  $("chkInvisible").addEventListener("change",function(){
    DATA.invisible=this.checked;saveUserData();
    // corta al momento: no espera al siguiente latido de 45 s
    if(this.checked)socialClearPresence(); else socialHeartbeat();
    showToast(this.checked?"Modo invisible: nadie ve dónde estudias":"Modo invisible desactivado");});
  window.addEventListener("hashchange",comprobarEnlaceCompartido);

  // sesión recordada
  (async function(){
    if(haySesionNube())await cargarSupabase();
    var sb=socialClient();
    if(sb){
      try{
        var res=await sb.auth.getSession();
        if(res.data.session&&res.data.session.user){
          var u=res.data.session.user;CURRENT=u.email;
          var users=Brain.getUsers();if(!users[CURRENT])users[CURRENT]={name:(u.user_metadata&&u.user_metadata.name)||CURRENT.split("@")[0],pass:""};Brain.saveUsers(users);
          await socialEnsureProfile(u,users[CURRENT].name,CURRENT);
          await enterApp();return;
        }
      }catch(e){console.warn(e);}
    }
    var sess=Brain.getSession();
    if(sess&&Brain.getUsers()[sess]){CURRENT=sess;enterApp();}
    else entrarComoInvitado();
  })();
});

// Registro del service worker: hace que la app se pueda instalar y funcione algo offline.
if("serviceWorker" in navigator){
  window.addEventListener("load",function(){
    navigator.serviceWorker.register("sw.js").catch(function(e){console.warn("No se pudo registrar el service worker:",e);});
  });
}


/* =====================================================================================
   DOPAMINA SANA (2026-10-26): semillas y tienda del bosque (Forest), misiones diarias con cofre
   (Duolingo), racha con llama (Duolingo/Snapchat), hitos durante la sesión, historias de amigos
   (Instagram), doble toque para dar kudos (Instagram/TikTok) y tarjetas para stories (Strava).
   Todo se calcula en el dispositivo con DATA; las animaciones respetan «reducir movimiento».
   ===================================================================================== */

/* ----- Semillas 🌰: 1 por cada 5 min de un árbol que no se marchitó + premios. Lo gastado se guarda. ----- */
function semillasGanadasSesiones(){var t=0;((DATA&&DATA.sessions)||[]).forEach(function(s){if(s.focus!=="withered")t+=Math.floor((s.min||0)/5);});return t;}
function semillas(){if(!DATA)return 0;return Math.max(0,semillasGanadasSesiones()+(DATA.semillasPremio||0)-(DATA.semillasGastadas||0));}
function renderSemillas(){
  var n=semillas();
  document.querySelectorAll(".seeds-n").forEach(function(x){if(x.textContent!==String(n)){x.textContent=n;x.classList.remove("pop");void x.offsetWidth;x.classList.add("pop");}});
}
function especieComprada(id){return especieDe(id).precio===0||((DATA.especiesCompradas||[]).indexOf(id)!==-1);}
// La tienda (abrirTienda, comprar y usar especie), el cofre (abrirCofre) y la ventana de la racha (abrirRacha) → app-extra.js

/* ----- Misiones diarias (3 al día, una siempre fácil) con cofre al completarlas ----- */
var MISIONES_POOL=[
  {id:"m25",icon:"⏱️",txt:"Estudia 25 min hoy",meta:25,min:true,val:function(h){return h.min;}},
  {id:"arboles2",icon:"🌳",txt:"Planta 2 árboles sanos",meta:2,val:function(h){return h.vivos;}},
  {id:"pomo",icon:"🍅",txt:"Completa un Pomodoro",meta:1,val:function(h){return h.pomos;}},
  {id:"biblio",icon:"📚",txt:"Estudia en una biblioteca",meta:1,val:function(h){return h.enBib;}},
  {id:"madruga",icon:"🌅",txt:"Empieza antes de las 10:00",meta:1,val:function(h){return h.temprano;}},
  {id:"largo",icon:"💪",txt:"Una sesión de 45 min seguidos",meta:45,min:true,val:function(h){return h.maxSes;}},
  {id:"m90",icon:"🔥",txt:"Estudia 1 h 30 min hoy",meta:90,min:true,val:function(h){return h.min;}},
  {id:"social",icon:"👏",txt:"Da kudos o reza por un amigo",meta:1,cuenta:true,val:function(h){return h.social;}},
  {id:"agenda",icon:"📅",txt:"Apunta un examen o tarea",meta:1,val:function(h){return h.agenda;}}
];
function registrarAccion(tipo){
  if(!DATA)return; var hoy=ymd();
  if(!DATA.acciones||DATA.acciones.fecha!==hoy)DATA.acciones={fecha:hoy};
  DATA.acciones[tipo]=(DATA.acciones[tipo]||0)+1;saveUserData();comprobarMisiones();
}
function statsHoy(){
  var hoy=ymd(),h={min:0,vivos:0,pomos:0,enBib:0,temprano:0,maxSes:0,social:0,agenda:0};
  DATA.sessions.forEach(function(s){if(s.date!==hoy)return;h.min+=s.min;if(s.focus!=="withered")h.vivos++;if(s.note==="Pomodoro")h.pomos++;
    if(s.bib&&s.bib!==NO_BIB)h.enBib++;if(s.ts&&new Date(s.ts).getHours()<10)h.temprano++;h.maxSes=Math.max(h.maxSes,s.min);});
  // solo si empezó hoy: una sesión que viene de anoche se guarda con la fecha de ayer y no cumple las misiones del día nuevo
  if(studyTimer.running&&ymd(new Date(studyTimer.start))===hoy){var m=elapsedMin();h.min+=m;h.maxSes=Math.max(h.maxSes,m);if(new Date(studyTimer.start).getHours()<10)h.temprano=Math.max(h.temprano,1);
    if(studyTimer.bibIndex>=0)h.enBib=Math.max(h.enBib,1);}
  var a=DATA.acciones&&DATA.acciones.fecha===hoy?DATA.acciones:{};h.social=a.social||0;h.agenda=a.agenda||0;
  return h;
}
function misionesDeHoy(){
  var hoy=ymd();
  if(DATA.misiones&&DATA.misiones.fecha===hoy)return DATA.misiones;
  var hora=new Date().getHours();
  // sin misiones imposibles: madrugar solo si aún es temprano; de noche, misiones cortas
  var pool=MISIONES_POOL.filter(function(m){return m.id!=="m25"&&(!m.cuenta||SOCIAL.user)&&!(m.id==="madruga"&&hora>=9)&&!(hora>=21&&(m.id==="m90"||m.id==="largo"));});
  var semilla=hashStr(hoy+(CURRENT||"")), ids=["m25"];
  while(ids.length<3&&pool.length){var k=semilla%pool.length;ids.push(pool[k].id);pool.splice(k,1);semilla=Math.floor(semilla/7)+13;}
  DATA.misiones={fecha:hoy,ids:ids,hechas:{},cofre:false};saveUserData();
  return DATA.misiones;
}
var MIS_PREMIO=10; // 🌰 por misión cumplida (comprobarMisiones y la pista «⏱️ N min más y es tuya»)
// Misiones de estudio que cumplió una sesión: las de hoy marcadas en M.hechas desde que empezó (el tic de 30 s
// las marca mientras corre; comprobarMisiones, al guardarla). Las de amigos/agenda no son del rato de estudio.
// (Distinta de misionesDeSesion de app-extra.js, que da las definiciones para «Sesión terminada».)
// trasGuardarSesion las guarda en s.mis (solo si hay alguna) y el historial pinta «✅ N misiones · +N×MIS_PREMIO 🌰»;
// si la 3.ª misión del día (la última de M.hechas) es suya, s.cofre=1 y « · 🎁 cofre».
function idsMisionesSesion(s){var M=DATA&&DATA.misiones;if(!s||!s.ts||!M||M.fecha!==ymd())return [];
  return M.ids.filter(function(id){var t=M.hechas[id];return t&&id!=="social"&&id!=="agenda"&&Date.parse(t)>=s.ts;});}
// Si guarda qué misiones fueron (ids que misionDef conoce), la línea es un botón que despliega debajo «⏱️ Estudia 25 min hoy»…;
// cerrada por defecto, MIS_VER recuerda las abiertas entre repintados. Sin ids conocidos o sin clave, la línea de siempre, sin tocar.
var MIS_VER={};
function misSesionHTML(s){var n=s.mis&&s.mis.length;if(!n)return '';
  var t='✅ '+n+(n===1?' misión':' misiones')+' · <b>+'+n*MIS_PREMIO+' 🌰</b>'+(s.cofre?' · <b>🎁 cofre</b>':''),
    ds=Array.isArray(s.mis)?s.mis.map(misionDef).filter(Boolean):[],kr=String(s.id||s.ts||''),k=escapeHTML(kr);
  if(!ds.length||!k)return '<div class="feed-mis">'+t+'</div>';
  var ab=!!MIS_VER[kr];
  return '<button type="button" class="feed-mis" data-mis-ver="'+k+'" aria-expanded="'+ab+'" aria-controls="fml-'+k+'">'+t+'</button>'+
    '<ul class="feed-mis-lista" id="fml-'+k+'"'+(ab?'':' hidden')+'>'+ds.map(function(d){return '<li>'+d.icon+' '+escapeHTML(d.txt)+'</li>';}).join('')+'</ul>';}
function misionDef(id){return MISIONES_POOL.filter(function(m){return m.id===id;})[0];}
// De dónde salen las 🌰 de una misión cumplida: su fila; si a la vista enseñaba la pista «⏱️ N min más y es tuya · +10 🌰»,
// ese «+10 🌰» (la promesa se convierte en el premio). La pista se va con el repintado: se guarda su sitio respecto a la
// fila (que sí sigue), así vale aunque la tarjeta se mueva antes del vuelo. Sin pista, oculta o con «reducir movimiento»
// (misAVista), la fila, como siempre.
function origenPista(id){var sel='#missionsCard [data-m="'+id+'"]',f=document.querySelector(sel),b=f&&f.querySelector(".mis-pista b:last-of-type");
  if(!b||!misAVista(b))return sel;var rf=f.getBoundingClientRect(),rb=b.getBoundingClientRect();
  return {sel:sel,x:rb.left-rf.left,y:rb.top-rf.top,w:rb.width,h:rb.height};}
function comprobarMisiones(){
  if(!DATA)return; var M=misionesDeHoy(), h=statsHoy(), nuevas=[];
  M.ids.forEach(function(id){var d=misionDef(id);if(d&&!M.hechas[id]&&d.val(h)>=d.meta){M.hechas[id]=new Date().toISOString();nuevas.push(d);}});
  if(nuevas.length){
    DATA.semillasPremio=(DATA.semillasPremio||0)+MIS_PREMIO*nuevas.length;saveUserData();
    // si su barra aún se está llenando (MIS_LLENA), toast y confeti esperan al ✅
    nuevas.forEach(function(d,k){var de=origenPista(d.id),fin=function(){showToast("✅ Misión cumplida: "+d.txt+" · +"+MIS_PREMIO+" 🌰");celebrar($("missionsCard"),[d.icon,"✨","🌰"],10);encolarVuelo(MIS_PREMIO,de);};
      setTimeout(function(){var r=(MIS_LLENA[M.fecha+"|"+d.id]||0)-Date.now();if(r>0)setTimeout(fin,r+60);else fin();},k*1400);});
    renderSemillas();
  }
  renderMisiones();
}
// 🌰 de misiones y cofre que vuelan al marcador (volarSemillas, app-extra.js). Se encolan y salen cuando no hay
// ventana abierta ni otro vuelo en marcha; M.hechas/M.cofre (guardados) evitan repetirlo al recargar.
// El 🧊 del cofre (h) va en la misma cola: sale justo detrás de las 🌰, hacia la pastilla de la racha (volarHielo).
// ho = de dónde sale el 🧊 («cofre» o «racha», cada 7 días seguidos) y hd, el selector de su salida si no hay 🌰 (el aviso).
// hr = rect fijo de salida: el 🧊 en la ventana del cofre, o el 🔥 de la bienvenida diaria si se cierra con uno de la racha (closeModal).
// Si un congelador salvó la racha (z), la pastilla enseña «🧊 ✓» cuando no haya ventana abierta (hieloSalva).
var VUELO={n:0,de:"",t:0,h:0,hr:null,z:0,rr:0,ho:"",hd:""},VUELO_FIN=0;
function encolarVuelo(n,de,h,ho){VUELO.n+=n;if(n||!h)VUELO.de=de;if(h){VUELO.h+=h;VUELO.ho=ho||"cofre";if(!n)VUELO.hd=de;}if(!VUELO.t)VUELO.t=setTimeout(soltarVuelo,300);}
function soltarVuelo(){
  VUELO.t=0;if(!VUELO.n&&!VUELO.h&&!VUELO.z&&!VUELO.rr)return;
  if($("modalRoot").innerHTML||Date.now()<VUELO_FIN||document.querySelector(".semilla-vuela,.saco-semillas,.racha-overlay")){VUELO.t=setTimeout(soltarVuelo,700);return;}
  var z,rr,n=VUELO.n,h=VUELO.h,hr=VUELO.hr,ho=VUELO.ho,de=VUELO.de,o=de&&document.querySelector(de.sel||de),r=o&&o.getBoundingClientRect(),hd=VUELO.hd&&document.querySelector(VUELO.hd);
  if(r&&r.width&&de.sel)r={left:r.left+de.x,top:r.top+de.y,width:de.w,height:de.h}; // origenPista: sitio respecto a la fila
  if(VUELO.hd)r=n?r:hd&&hd.getBoundingClientRect();z=VUELO.z;rr=VUELO.rr;VUELO.n=VUELO.h=VUELO.z=VUELO.rr=0;VUELO.hr=null;VUELO.hd="";
  cargarExtra().then(function(){if(n)volarSemillas(r,n);if(h)volarHielo(hr||r,n?250:0,ho);if(z)hieloSalva();if(rr)reboteRacha();},function(){});
}
// Misión de minutos recién cumplida con «Misiones de hoy» a la vista: su barra termina de llenarse (del ~90 % que se
// veía al 100 %, con la transición de .8 s de .mis-bar i) y luego pasa a ✅. MIS_LLENA[fecha|id] = hasta cuándo se
// llena (0 = ya lleno: no se repite). Con «reducir movimiento», fuera de la vista o al cargar, salto directo a ✅.
// Su contador .mis-val sube a la vez («22m» → «25m», .8 s, un requestAnimationFrame que se acaba solo).
// El repintado que la pasa a ✅ (la fila venía .mis-llena) le pone .mis-brilla: barrido claro de .6 s en la barra verde y
// fundido de .3 s del contador a --ok-tx (CSS). El siguiente repintado ya no lo lleva: nunca al cargar ni se repite.
var MIS_LLENA={},MIS_LLENA_MS=850,COFRE_BRILLA=0;
function misMin(x){return hMin(x).replace("0h ","");}
function misSubeCifra(c){var de=+c.getAttribute("data-de"),a=+c.getAttribute("data-a"),tl=c.textContent.split("/")[1],t0=0;
  requestAnimationFrame(function paso(t){t0=t0||t;var p=Math.min(1,(t-t0)/800);if(!c.isConnected)return;
    c.textContent=misMin(Math.round(de+(a-de)*(1-Math.pow(1-p,3))))+"/"+tl;if(p<1)requestAnimationFrame(paso);});}
function misAVista(el){if(sinMovimiento()||!el.offsetParent)return false;var r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}
function renderMisiones(){
  var el=$("missionsCard"); if(!el||!DATA)return;
  var M=misionesDeHoy(), h=statsHoy(), hechas=M.ids.filter(function(id){return M.hechas[id];}).length;
  var antes={}, vista=misAVista(el), ahora=Date.now(), llenar=false;
  el.querySelectorAll(".mis[data-m]").forEach(function(r){var i=r.querySelector(".mis-bar i");antes[r.getAttribute("data-m")]={ok:r.classList.contains("ok"),llena:r.classList.contains("mis-llena"),w:i?parseFloat(i.style.width)||0:0};});
  var ae=document.activeElement, cofFoco=!!(ae&&ae.classList&&ae.classList.contains("cofre")&&el.contains(ae)); // el repintado no le quita el foco
  // el repintado que abre el cofre (venía .listo y ya M.cofre) apunta COFRE_BRILLA=fecha y la tarjeta en oro lleva .cofre-brilla
  // (el barrido --destello de .mis-brilla, en pausa bajo la ventana) en todos los repintados hasta que el barrido termina
  // (animationend de cofreBrilla, ya con la ventana cerrada): así el de cada 30 s no se lo come. Solo en memoria: al
  // recargar con el cofre abierto no hay .listo antes y no brilla; con «reducir movimiento», nunca.
  if(M.cofre&&el.querySelector(".cofre.listo")&&!sinMovimiento())COFRE_BRILLA=M.fecha;
  var cofBrilla=M.cofre&&COFRE_BRILLA===M.fecha&&!sinMovimiento(); var sellosN=(DATA.sellosMisiones||[]).length||1;
  if(!el._cofFin){el._cofFin=1;el.addEventListener("animationend",function(e){if(e.animationName==="cofreBrilla"){COFRE_BRILLA=0;e.target.classList.remove("cofre-brilla");}});}
  // misión de minutos a ≤ 15 min mientras estudias (misionCerca): bajo su barra, «⏱️ 7 min · +10 🌰» fija (.mis-pista-mini),
  // con este mismo repintado (cada 30 s con el cronómetro); se va al pausar/terminar o al cumplirse. Con la pista completa no sale.
  var mc=misionCerca(), cerca=mc&&mc.falta?mc.id:"";
  var finDia=new Date();finDia.setHours(24,0,0,0);var qm=Math.max(0,Math.round((finDia-Date.now())/60000)), quedan=qm>=60?Math.floor(qm/60)+" h":qm+" min";
  el.innerHTML='<div class="mis-head"><div class="section-title" style="margin:0">🎯 Misiones de hoy</div><span class="mis-time">⏳ '+quedan+'</span></div>'+
    M.ids.map(function(id){
      var d=misionDef(id); if(!d)return "";
      var v=Math.min(d.meta,d.val(h)), pct=Math.round(v/d.meta*100), ok=!!M.hechas[id], foco=MIS_FOCO.id===id&&Date.now()<MIS_FOCO.hasta, falta=d.meta-v;
      var lk=M.fecha+"|"+id, a=antes[id], desde="", vd=v, brilla=false;
      if(ok&&d.min){
        if(MIS_LLENA[lk]>ahora)desde=100; // repintado a mitad del llenado: sigue lleno, aún sin ✅
        else if(!(lk in MIS_LLENA)&&vista&&a&&!a.ok&&a.w<100&&ahora-Date.parse(M.hechas[id])<5000){desde=a.w;MIS_LLENA[lk]=ahora+MIS_LLENA_MS;llenar=true;}
        if(desde!=="")ok=false;
        else if(a&&a.llena)brilla=true; // el repintado que acaba el llenado: brillo y cifra en verde, solo esta vez
        if(desde!==""&&desde<100)vd=Math.min(v,Math.round(desde*d.meta/100)); // la cifra que se veía, para que suba con la barra
      }
      return '<div class="mis'+(ok?' ok':'')+(desde!==""?' mis-llena':'')+(brilla?' mis-brilla':'')+(foco?' mis-foco':'')+'" data-m="'+id+'"><div class="mis-ic">'+(ok?'✅':d.icon)+'</div><div class="mis-main"><div class="mis-txt">'+escapeHTML(d.txt)+'</div>'+
        '<div class="mis-bar"><i style="width:'+(desde!==""?desde:pct)+'%"></i></div>'+(foco&&!ok&&d.min&&falta>0?'<div class="mis-pista">⏱️ <b>'+falta+' min</b> más y es tuya · <b>+'+MIS_PREMIO+' 🌰</b></div>':cerca===id&&!ok&&falta>0?'<div class="mis-pista-mini" aria-hidden="true">⏱️ <b>'+falta+' min</b> · <b>+'+MIS_PREMIO+' 🌰</b></div>':'')+'</div><div class="mis-val"'+(vd<v?' data-de="'+vd+'" data-a="'+v+'"':'')+'>'+(d.min?misMin(vd):v)+'/'+(d.min?misMin(d.meta):d.meta)+'</div></div>';
    }).join("")+
    // abierto: aria-disabled (no disabled) para que se pueda enfocar y el lector diga el logro; abrirCofre no hace nada con M.cofre
    '<button class="cofre'+(hechas===3&&!M.cofre?' listo':'')+(M.cofre?' abierto':'')+(cofBrilla?' cofre-brilla':'')+'" onclick="abrirCofre(this,event)" '+(M.cofre?'aria-disabled="true" aria-label="Sello del día conseguido: '+sellosN+(sellosN===1?' día':' días')+' con todas las misiones"':hechas===3?'':'disabled')+'>'+
      '<span class="cofre-ic">🎁</span><span>'+(M.cofre?'Sello del día conseguido · vuelve mañana':hechas===3?'¡Abre tu cofre!':'Cofre: completa las 3 misiones ('+hechas+'/3)')+'</span>'+
      (M.cofre?'<span class="sello-dia" aria-hidden="true">🏵️</span>':'')+'</button>';
  // el foco sigue en la tarjeta: «¡Abre tu cofre!» o, ya en oro y sin ventana encima, la tarjeta abierta (aria-disabled)
  var c=cofFoco&&(el.querySelector(".cofre.listo")||!$("modalRoot").innerHTML&&el.querySelector(".cofre.abierto")); if(c)c.focus({preventScroll:true});
  if(llenar){void el.offsetWidth;el.querySelectorAll(".mis-llena .mis-bar i").forEach(function(i){i.style.width="100%";});
    el.querySelectorAll(".mis-llena .mis-val[data-de]").forEach(misSubeCifra);
    setTimeout(function(){for(var k in MIS_LLENA)if(MIS_LLENA[k]<=Date.now())MIS_LLENA[k]=0;renderMisiones();},MIS_LLENA_MS);}
}
// Barrita bajo el cronómetro: «🎯 2/3 misiones · la siguiente en 7 min» si a una misión de minutos le faltan ≤ 15 min;
// tras cumplir una en esta sesión lo refleja 3 min. Va con el tick del cronómetro (solo recalcula al cambiar el minuto);
// sin aria-live: el lector oye un resumen estable que solo cambia al cumplir una misión.
// También pinta «🎯 7 min» en el minicronómetro (#miniMis) con el mismo dato.
function misionCerca(){
  if(!DATA||!studyTimer.running)return null;
  var M=misionesDeHoy(), h=statsHoy(), hechas=M.ids.filter(function(id){return M.hechas[id];}).length, falta=99, cual="", recien=false;
  M.ids.forEach(function(id){
    var d=misionDef(id); if(!d)return;
    if(M.hechas[id]){var t=Date.parse(M.hechas[id]);if(t>=studyTimer.start&&Date.now()-t<180000)recien=true;return;}
    if(d.min){var r=d.meta-d.val(h);if(r>0&&r<falta&&r<=15){falta=r;cual=id;}}
  });
  if(falta<=15)return {hechas:hechas,falta:falta,id:cual};
  return recien?{hechas:hechas,falta:0,id:""}:null;
}
// Tocar «🎯 7 min» (#miniMis) o la barrita (#misCerca): abre Estudio, baja hasta «🎯 Misiones de hoy» y resalta 2,5 s
// la fila de la misión cerca (borde --acento) con la pista «⏱️ N min más y es tuya · +10 🌰» (renderMisiones), que se
// va con el resaltado. Sin misión cerca, solo lleva a la tarjeta. Con «reducir movimiento», salto directo y todo quieto.
// MIS_FOCO sobrevive al repintado de renderMisiones (cada 30 s con el cronómetro).
var MIS_FOCO={id:"",hasta:0},MIS_FOCO_MS=2500;
function irAMision(id){
  var aCofre=id==="cofre"; if(aCofre)id=""; // «🎁 3/3»: a la tarjeta del cofre (botón «¡Abre tu cofre!»), sin resaltar filas
  MIS_FOCO={id:id||"",hasta:id?Date.now()+MIS_FOCO_MS:0};
  goView("study");
  var card=$("missionsCard"); if(!card)return;
  var cof=aCofre&&card.querySelector(".cofre");
  // y el foco al botón «¡Abre tu cofre!» (si está listo): con teclado o lector basta Intro; sin animación nueva
  if(cof){cof.scrollIntoView({behavior:sinMovimiento()?"auto":"smooth",block:"center"});if(!cof.disabled)cof.focus({preventScroll:true});return;}
  var fila=id?card.querySelector('[data-m="'+id+'"]'):null;
  card.scrollIntoView({behavior:sinMovimiento()?"auto":"smooth",block:"start"});
  if(!fila)return;
  clearTimeout(irAMision.t);
  irAMision.t=setTimeout(function(){MIS_FOCO.hasta=0;renderMisiones();},MIS_FOCO_MS); // se va el resaltado y vuelve la pista mínima
}
function renderMisCerca(){
  var el=$("misCerca"); if(!el)return;
  var hechas=DATA&&DATA.misiones?Object.keys(DATA.misiones.hechas||{}).length:0, mi=$("miniMis"), antes=mi?mi._nh:null;
  if(mi)mi._nh=hechas; // cuenta anterior: el rebote sale al pasar de pendiente a cumplida, no al cargar ni al repintar
  var clave=studyTimer.running?elapsedMin()+"|"+Math.floor(Date.now()/60000)+"|"+hechas+"|"+!!(DATA&&DATA.misiones&&DATA.misiones.cofre):"";
  if(el._clave===clave)return; el._clave=clave;
  var c=misionCerca();
  // «✅ 2/3» recién cumplida con el minicronómetro a la vista (fuera de Estudio): rebote suave (svRebote), una vez.
  // Solo una clase en el botón; se quita al cambiar a «🎯»/ocultarse para que no se repita. Quieto con «reducir movimiento».
  if(mi&&(!c||c.falta))mi.classList.remove("mm-rebote");
  else if(mi&&antes!=null&&hechas>antes&&!sinMovimiento()&&$("viewStudy").classList.contains("hidden")){
    mi.classList.remove("mm-rebote");void mi.offsetWidth;mi.classList.add("mm-rebote");}
  // Con las 3 hechas y el cofre sin abrir (el mismo dato que «· tu cofre te espera 🎁»): «🎁 3/3», y tocarla lleva al cofre.
  var cofre=!!c&&!c.falta&&c.hechas===3&&!DATA.misiones.cofre;
  if(mi){mi.classList.toggle("hidden",!c);mi.classList.toggle("hecha",!!c&&!c.falta);mi.dataset.m=cofre?"cofre":c?c.id:"";
    var ml=c?(c.falta?"Misión cerca":cofre?"Cofre listo":"Misión cumplida"):"";
    mi.setAttribute("aria-label",c?(cofre?"Cofre listo: ir a abrir tu cofre de misiones":ml+": ver misiones de hoy"):"Ver misiones de hoy");
    mi.innerHTML=c?'<span aria-hidden="true">'+(c.falta?"🎯 "+c.falta+" min":(cofre?"🎁 ":"✅ ")+c.hechas+"/3")+'</span><span class="sr-solo">'+ml+'</span>':"";}
  if(!c){el.classList.add("hidden");el.innerHTML="";return;}
  var txt=c.falta?'🎯 <b>'+c.hechas+'/3</b> misiones · la siguiente en '+c.falta+' min':'✅ <b>'+c.hechas+'/3</b> misiones'+(cofre?' · tu cofre te espera 🎁':' · ¡una más hecha!');
  var lector=c.hechas+" de 3 misiones de hoy cumplidas"+(c.falta?"; la siguiente está cerca":"");
  // Con el cofre listo, la barrita lleva al cofre igual que «🎁 3/3» (#miniMis); si no, a «🎯 Misiones de hoy».
  el.classList.toggle("hecha",!c.falta);el.dataset.m=cofre?"cofre":c.id;
  el.setAttribute("aria-label",cofre?"Cofre listo: ir a abrir tu cofre de misiones":lector+". Ver misiones de hoy");
  el.innerHTML='<span aria-hidden="true">'+txt+'</span><span class="sr-solo">'+lector+'</span>';
  el.classList.remove("hidden");
}
// Perfil: «N días con todas las misiones» y los últimos sellos (pintarSellos, app-extra.js). Sin sellos no sale nada.
function renderSellos(){
  var w=$("sellosWrap"),s=DATA.sellosMisiones||[];if(!w)return;
  if(!s.length){w.classList.add("hidden");return;}
  return cargarExtra().then(function(){pintarSellos($("sellosCard"),s);w.classList.remove("hidden");},function(){});
}

/* ----- Racha con llama (Duolingo): pastilla arriba, ventana con la semana, «en peligro» por la tarde ----- */
function estudiadoHoy(){var hoy=ymd();return studyTimer.running||DATA.sessions.some(function(s){return s.date===hoy;});}
function renderRacha(){
  var el=$("streakPill"); if(!el||!DATA)return;
  var n=streakDays(), hoy=estudiadoHoy(), peligro=!hoy&&n>0&&new Date().getHours()>=19;
  el.className="streak-pill"+(hoy?" on":"")+(peligro?" peligro":"");
  el.innerHTML='<span class="fl">🔥</span><b>'+n+'</b>';
  el.title=hoy?"Racha de "+n+" días":(peligro?"¡Tu racha está en peligro! Estudia hoy":"Aún no has estudiado hoy");
}
// Primera sesión del día: la llama se enciende (estilo Duolingo)
function celebrarRacha(){
  if(sinMovimiento()){showToast("🔥 ¡Racha de "+streakDays()+" días!");return;}
  var n=streakDays(), o=document.createElement("div");o.className="racha-overlay";
  o.innerHTML='<div class="ro-fuego">🔥</div><div class="ro-n">'+n+'</div><div class="ro-t">'+(n===1?"¡Empieza tu racha!":"¡Racha de "+n+" días!")+'</div>';
  o.addEventListener("click",function(){o.remove();});document.body.appendChild(o);
  setTimeout(function(){o.classList.add("out");setTimeout(function(){o.remove();},500);},2300);
}
/* ----- Primer árbol del día: +5 🌰 una vez al día (marca en DATA y en localStorage: recargar no lo repite) y
   UNA sola tarjeta con el saludo y la llama (mostrarPrimerArbol, app-extra.js). Igual que la llama sola, espera
   a que no haya ventana abierta ni hito pendiente: nunca tapa «Sesión terminada»; closeModal la vuelve a pedir. ----- */
var CELEB_DIA=null;
function primerArbolDelDia(s){
  var hoy=ymd(), k="bpna_primer_arbol_"+CURRENT;
  if(!s||s.date!==hoy||s.focus==="withered"||DATA.primerArbol===hoy||loadJSON(k,"")===hoy)return false;
  DATA.primerArbol=hoy;DATA.semillasPremio=(DATA.semillasPremio||0)+5;saveUserData();saveJSON(k,hoy);return true;
}
function celebrarDia(){
  if(!CELEB_DIA)return;
  // tras cargar app-extra.js: así «Sesión terminada» (que espera a ese mismo archivo) ya está abierta si toca
  cargarExtra().then(function(){return 1;},function(){return 0;}).then(function(ok){
    var c=CELEB_DIA; if(!c||$("modalRoot").innerHTML||(DATA&&DATA.hitoBosquePend))return;
    CELEB_DIA=null;
    if(!c.arbol)celebrarRacha();
    else if(ok)mostrarPrimerArbol(c.racha);
    else showToast("🌱 Primer árbol del día · +5 🌰");
  });
}
function trasGuardarSesion(sesion){
  var hoy=ymd(), deHoy=DATA.sessions.filter(function(s){return s.date===hoy;}).length;
  var arbol=primerArbolDelDia(sesion), racha=!!(sesion&&sesion.date===hoy&&deHoy===1);
  if(arbol||racha){CELEB_DIA={arbol:arbol,racha:racha};setTimeout(celebrarDia,350);}
  if(sesion&&sesion.focus!=="withered")comprobarHitoBosque();
  comprobarMisiones();
  var mis=idsMisionesSesion(sesion),M=DATA.misiones;if(mis.length){sesion.mis=mis;
    if(M.ids.length===3&&M.ids.every(function(id){return M.hechas[id];})&&mis.indexOf(M.ids.reduce(function(u,id){return M.hechas[id]>(M.hechas[u]||"")?id:u;},""))>=0)sesion.cofre=1;
    saveUserData();renderSessionFeed();}
  comprobarEspecieLista();comprobarBibNueva(sesion);renderRacha();renderSemillas();
}
/* ----- Biblioteca nueva en tu mapa: el primer árbol sano en una biblioteca real (no «Sin biblioteca») donde no
   tenías ninguno da un aviso suave con cuántas llevas (solo suma). Espera como el de la especie (avisoEspecie). ----- */
function bibsExploradas(){var v={};((DATA&&DATA.sessions)||[]).forEach(function(s){if(s.bib&&s.bib!==NO_BIB)v[s.bib]=1;});return Object.keys(v).length;}
function comprobarBibNueva(s){
  if(!s||s.focus==="withered"||bibIdxDe(s)<0||DATA.sessions.some(function(x){return x!==s&&x.bib===s.bib&&x.focus!=="withered";}))return;
  DATA.bibNuevaPend=bibsExploradas();saveUserData();setTimeout(avisoEspecie,3200);
}

/* ----- Hitos del bosque: al llegar a 10, 25, 50… árboles sanos, tarjeta de celebración y semillas.
   Solo se celebra al cruzar el hito con una sesión nueva (no de golpe los ya pasados) y una vez. ----- */
var HITOS_BOSQUE=[
  {n:10,nombre:"Arboleda",art:"una",icon:"🌱",premio:20},
  {n:25,nombre:"Bosquecillo",art:"un",icon:"🌿",premio:30},
  {n:50,nombre:"Bosque",art:"un",icon:"🌳",premio:50},
  {n:100,nombre:"Gran bosque",art:"un",icon:"🌲",premio:80},
  {n:250,nombre:"Selva",art:"una",icon:"🌴",premio:120},
  {n:500,nombre:"Bosque legendario",art:"un",icon:"🏞️",premio:200}
];
function arbolesVivos(){var n=0;((DATA&&DATA.sessions)||[]).forEach(function(s){if(s.focus!=="withered")n++;});return n;}
function comprobarHitoBosque(){
  var n=arbolesVivos(), ya=DATA.hitosBosque||[];
  HITOS_BOSQUE.forEach(function(h){
    if(n===h.n&&ya.indexOf(h.n)<0){
      DATA.hitosBosque=ya=ya.concat([h.n]);DATA.semillasPremio=(DATA.semillasPremio||0)+h.premio;DATA.hitoBosquePend=h.n;saveUserData();
      setTimeout(function(){if(!$("modalRoot").innerHTML&&DATA.hitoBosquePend)mostrarHitoBosque();},1500);
    }
  });
}
function proxHitoHTML(){
  var n=arbolesVivos(); if(!n)return "";
  for(var i=0;i<HITOS_BOSQUE.length;i++){var h=HITOS_BOSQUE[i];if(n<h.n){
    var ant=i?HITOS_BOSQUE[i-1].n:0, f=h.n-n, pct=Math.max(4,Math.round((n-ant)/(h.n-ant)*100));
    return '<div class="hito-prox"><div class="hp-txt"><span>'+h.icon+' '+(f===1?'¡<b>1 árbol más</b>':'<b>'+f+' árboles más</b>')+' y tu bosque será '+h.art+' <b>'+h.nombre+'</b>'+(f===1?'!':'')+'</span><span class="hp-n">'+n+'/'+h.n+'</span></div>'+
      '<div class="hp-bar"><i style="width:'+pct+'%"></i></div></div>';}}
  return "";
}

/* ----- Próxima especie: la más barata sin comprar (las de temporada son gratis y no cuentan). Barra en
   «Mi bosque» y, cuando una sesión te da para comprarla, un aviso suave una sola vez por especie
   (DATA.especiesAvisadas) que espera a que no haya ninguna ventana abierta (ni un hito pendiente). ----- */
function proxEspecie(){var r=null;ESPECIES.forEach(function(e){if(e.precio>0&&!especieComprada(e.id)&&(!r||e.precio<r.precio))r=e;});return r;}
function proxEspecieHTML(){
  var e=proxEspecie(); if(!e||!DATA.sessions.length)return "";
  var n=semillas(), f=e.precio-n;
  return '<div class="hito-prox prox-esp"><div class="hp-txt"><span>'+e.icon+' '+(f>0?'<b>'+e.nombre+'</b>: te faltan '+f+' 🌰':'¡Ya puedes plantar <b>'+e.pl+'</b>!')+'</span><span class="hp-n">'+Math.min(n,e.precio)+'/'+e.precio+'</span></div>'+
    '<div class="hp-bar"><i style="width:'+Math.max(4,Math.min(100,Math.round(n/e.precio*100)))+'%"></i></div></div>';
}
function comprobarEspecieLista(){
  var n=semillas(), av=DATA.especiesAvisadas||[];
  var nuevas=ESPECIES.filter(function(e){return e.precio>0&&e.precio<=n&&!especieComprada(e.id)&&av.indexOf(e.id)<0;});
  if(!nuevas.length)return;
  DATA.especiesAvisadas=av.concat(nuevas.map(function(e){return e.id;}));DATA.especieAvisoPend=nuevas[nuevas.length-1].id;saveUserData();
  setTimeout(avisoEspecie,3200);
}
var AVISO_T=0; // los avisos suaves (biblioteca nueva, especie) salen de uno en uno, sin pisarse
function avisoEspecie(){
  if(!DATA||!(DATA.especieAvisoPend||DATA.bibNuevaPend)||$("modalRoot").innerHTML||DATA.hitoBosquePend||document.querySelector(".racha-overlay"))return;
  var w=AVISO_T-Date.now(); if(w>0){setTimeout(avisoEspecie,w);return;}
  AVISO_T=Date.now()+2900;
  if(DATA.bibNuevaPend){var n=DATA.bibNuevaPend;DATA.bibNuevaPend=0;saveUserData();
    showToast("📍 Biblioteca nueva en tu mapa · "+(n>1?"ya has estudiado en "+n:"¡la primera!"));if(DATA.especieAvisoPend)setTimeout(avisoEspecie,2900);return;}
  var e=especieDe(DATA.especieAvisoPend);DATA.especieAvisoPend=0;saveUserData();
  if(!especieComprada(e.id))showToast(e.icon+" ¡Ya puedes plantar "+e.pl+"! Están en «Especies» 🌰");
}

/* ----- Hitos durante la sesión ----- */
var HITOS=[25,50,90,120,180,240];
function comprobarHitos(){
  if(!studyTimer.running)return; var m=elapsedMin();
  studyTimer.hitos=studyTimer.hitos||{start:studyTimer.start};
  if(studyTimer.hitos.start!==studyTimer.start)studyTimer.hitos={start:studyTimer.start};
  HITOS.forEach(function(x){
    if(m>=x&&m<x+2&&!studyTimer.hitos[x]){studyTimer.hitos[x]=1;
      var frases={25:"¡25 min! Calentando motores",50:"¡50 min seguidos! Imparable",90:"¡1 h 30! Modo bestia",120:"¡2 horas! Leyenda de la biblioteca",180:"¡3 horas! Tu árbol florece",240:"¡4 horas! Respeto"};
      showToast("🔥 "+frases[x]+(FOCUS.withered?"":" · tu árbol crece"));celebrar(document.querySelector(".ring-wrap"),["🔥","⚡","✨"],12);
    }else if(m>=x+2)studyTimer.hitos[x]=1; // al restaurar una sesión no se celebran hitos viejos
  });
}

/* ----- Doble toque para dar kudos (Instagram) ----- */
function kudosDoble(ev,localId,ownerId){
  if(ev&&ev.target&&ev.target.closest&&ev.target.closest("button,a,input,textarea"))return;
  var x=ev.clientX,y=ev.clientY;
  if(!sinMovimiento()){var c=document.createElement("span");c.className="corazon";c.textContent="👏";c.style.left=x+"px";c.style.top=y+"px";document.body.appendChild(c);setTimeout(function(){c.remove();},900);}
  if(SOCIAL.kudosByMe[localId])return;
  giveKudos(localId,ownerId);
}

/* ----- Historias (Instagram): quién ha estudiado hoy ----- */
var STORIES={lista:[],idx:0,slide:0,timer:null};
function storiesVistas(){return loadJSON("bpna_stories_vistas",{});}
function storiesAmigos(){
  var ayer=new Date();ayer.setDate(ayer.getDate()-1);var desde=ymd(ayer), grupos={};
  filterBlocked(SOCIAL.friendSessions||[],"owner_id").forEach(function(s){if(s.date<desde)return;(grupos[s.owner_id]=grupos[s.owner_id]||[]).push(s);});
  (SOCIAL.presence||[]).forEach(function(p){if(!grupos[p.user_id])grupos[p.user_id]=[];});
  var vistas=storiesVistas();
  return Object.keys(grupos).map(function(id){
    var ses=grupos[id].slice().sort(function(a,b){return Date.parse(a.created_at||a.date)-Date.parse(b.created_at||b.date);});
    var ultima=ses.length?ses[ses.length-1].local_id:"";var ahora=socialPresenceFor(id);
    return {id:id,nombre:socialNameById(id),ses:ses,ahora:ahora,nueva:!!(ahora||(ultima&&vistas[id]!==ultima)),ultima:ultima};
  }).sort(function(a,b){return (b.ahora?1:0)-(a.ahora?1:0)||(b.nueva?1:0)-(a.nueva?1:0);});
}
function colorDe(id){var cs=["#6c5ce7","#ec4899","#f59e0b","#10b981","#0ea5e9","#a21caf","#ef4444","#14b8a6"];return cs[hashStr(id)%cs.length];}
function renderStories(){
  var el=$("storiesBar"); if(!el||!DATA)return;
  var lista=SOCIAL.user?storiesAmigos():[], hoyMin=statsHoy().min;
  STORIES.lista=lista;
  var html='<button class="story me'+(hoyMin?' nueva':'')+'" onclick="abrirStoryMia()"><span class="st-ring"><span class="st-av">'+(hoyMin?arbolSVG(Math.max(hoyMin,1),false,"yo",40,DATA.especie):'＋')+'</span></span><small>Tu día</small></button>';
  html+='<button class="story tips" onclick="abrirTips()"><span class="st-ring"><span class="st-av">💡</span></span><small>Tips</small></button>';
  html+=lista.map(function(s,k){
    return '<button class="story'+(s.nueva?' nueva':'')+(s.ahora?' ahora':'')+'" onclick="abrirStory('+k+')"><span class="st-ring"><span class="st-av" style="background:'+colorDe(s.id)+'">'+escapeHTML((s.nombre||"?").charAt(0).toUpperCase())+'</span></span>'+
      (s.ahora?'<em class="st-live">ESTUDIANDO</em>':'')+'<small>'+escapeHTML((s.nombre||"Amigo").split(" ")[0])+'</small></button>';
  }).join("");
  if(!lista.length)html+='<button class="story invita" onclick="'+(SOCIAL.user?'invitarAmigos()':'abrirLogin(\'reg\')')+'"><span class="st-ring"><span class="st-av">＋</span></span><small>'+(SOCIAL.user?'Invitar':'Amigos')+'</small></button>';
  el.innerHTML=html;
}

/* ----- Tarjetas para stories (Strava/Instagram): imagen 1080×1920 del bosque o de la sesión → app-extra.js ----- */

/* ----- Resumen semanal tipo «Wrapped» (Strava/Spotify): el lunes, la semana pasada en historias ----- */
function semanaClave(d){d=new Date(d||Date.now());d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d);}
function datosSemana(offset){
  var lun=new Date();lun.setHours(0,0,0,0);lun.setDate(lun.getDate()-((lun.getDay()+6)%7)-7*offset);
  var fin=new Date(lun);fin.setDate(lun.getDate()+6);var d1=ymd(lun),d2=ymd(fin);
  var ses=DATA.sessions.filter(function(s){return s.date>=d1&&s.date<=d2;}),porDia={},subj={},min=0,vivos=0,secos=0,larga=0;
  ses.forEach(function(s){min+=s.min;porDia[s.date]=(porDia[s.date]||0)+s.min;if(s.subject)subj[s.subject]=(subj[s.subject]||0)+s.min;if(s.focus==="withered")secos++;else vivos++;larga=Math.max(larga,s.min);});
  var mejor=null;Object.keys(porDia).forEach(function(k){if(!mejor||porDia[k]>porDia[mejor])mejor=k;});
  var top=null;Object.keys(subj).forEach(function(k){if(!top||subj[k]>subj[top])top=k;});
  return {ses:ses,min:min,dias:Object.keys(porDia).length,mejor:mejor,mejorMin:mejor?porDia[mejor]:0,top:top,topMin:top?subj[top]:0,vivos:vivos,secos:secos,larga:larga,desde:lun};
}
function quizasResumenSemanal(){
  if(!DATA||DATA.resumenVisto===semanaClave())return;
  if(!datosSemana(1).ses.length)return;
  setTimeout(function(){if(!document.querySelector(".modal-bg")&&!$("storyViewer"))abrirResumenSemanal(true);},1500);
}

/* ----- Cuenta atrás en vivo hasta que cierra o abre (como las apps de horarios de misas) ----- */
function cuentaAtrasHTML(minFaltan,txt){
  var fin=Date.now()+(minFaltan*60-new Date().getSeconds())*1000;
  return '<div class="nc-cd" data-fin="'+fin+'" data-txt="'+escapeHTML(txt)+'"><span class="cd-t">⏳ '+escapeHTML(txt)+'</span><b class="cd-v">'+fmtCuenta(fin-Date.now())+'</b></div>';
}
function fmtCuenta(ms){var s=Math.max(0,Math.round(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(x).padStart(2,"0");}
setInterval(function(){
  document.querySelectorAll(".nc-cd[data-fin]").forEach(function(el){
    var ms=+el.dataset.fin-Date.now(), v=el.querySelector(".cd-v"); if(!v)return;
    if(ms<=0){renderNowCard();return;}
    v.textContent=fmtCuenta(ms);el.classList.toggle("pronto",ms<30*60000);
  });
},1000);

/* ----- Tips para estudiar mejor (baraja vertical como TikTok, abrirTips) y visor de historias (abrirStory) → app-extra.js ----- */

/* ----- Próximo examen (cuenta atrás + rezos) y amigos estudiando ahora (prueba social) ----- */
function proximoExamen(){
  var hoy=ymd(),mejor=null;
  Object.keys(DATA.events||{}).forEach(function(k){if(k<hoy)return;(DATA.events[k]||[]).forEach(function(ev){if(ev.type==="examen"&&(!mejor||k<mejor.k))mejor={k:k,ev:ev};});});
  return mejor;
}
function renderExamChip(){
  var el=$("examChip"); if(!el||!DATA)return;
  var p=proximoExamen(); if(!p){el.innerHTML="";return;}
  var d=Math.round((new Date(p.k+"T00:00:00")-new Date(ymd()+"T00:00:00"))/864e5);
  var cuando=d===0?"¡Es hoy!":d===1?"Mañana":"Faltan "+d+" días";
  var rez=p.ev.shared&&SOCIAL.prayerCounts&&SOCIAL.prayerCounts[p.ev.id]?' · 🙏 '+SOCIAL.prayerCounts[p.ev.id]:'';
  el.innerHTML='<button class="exam-chip'+(d<=3?' cerca':'')+'" onclick="goView(\'cal\')"><span class="ec-n">'+(d===0?'🎯':d)+'</span><span class="ec-t"><b>'+escapeHTML(p.ev.title)+'</b><small>'+cuando+rez+'</small></span><span class="ec-go">›</span></button>';
}
function renderAmigosAhora(){
  var el=$("friendsNow"); if(!el)return;
  var ps=(SOCIAL.user&&SOCIAL.presence)?SOCIAL.presence.filter(function(p){return !isBlocked(p.user_id);}):[];
  if(!ps.length){el.innerHTML="";return;}
  el.innerHTML='<button class="amigos-ahora" onclick="goView(\'friends\')"><span class="aa-avs">'+ps.slice(0,4).map(function(p){return '<i style="background:'+colorDe(p.user_id)+'">'+escapeHTML(socialNameById(p.user_id).charAt(0).toUpperCase())+'</i>';}).join("")+'</span>'+
    '<span><b>'+(ps.length===1?escapeHTML(socialNameById(ps[0].user_id).split(" ")[0])+' está estudiando ahora':ps.length+' amigos estudiando ahora')+'</b><small>¡Únete! 🔥</small></span><span class="aa-dot"></span></button>';
}

/* ----- Pantalla de foco (Forest), abrirFoco: el árbol a pantalla completa mientras estudias → app-extra.js ----- */

/* ----- «Tu rincón» en la ficha de la biblioteca: lo que has estudiado allí, con mini bosque ----- */
function rinconHTML(b){
  if(!DATA||!DATA.sessions)return "";
  var ses=DATA.sessions.filter(function(s){return s.bib===b.nombre;}); if(!ses.length)return "";
  var min=ses.reduce(function(a,s){return a+s.min;},0), vivos=ses.filter(function(s){return s.focus!=="withered";});
  var mini=vivos.slice(-8).map(function(s){return arbolSVG(s.min,false,s.subject||s.id,28,s.esp);}).join("");
  return '<div class="rincon"><div class="rc-trees">'+mini+'</div><div><b>Tu rincón · '+hMin(min)+'</b><small>'+ses.length+(ses.length===1?' sesión':' sesiones')+' · 🌳 '+vivos.length+(vivos.length===1?' árbol':' árboles')+' aquí</small></div></div>';
}
/* ----- Barra de nivel que se llena al terminar la sesión ----- */
function nivelProgresoHTML(hAntes){
  var hAhora=horasTotales(), n0=nivelDe(hAntes), n1=nivelDe(hAhora), N=NIVELES[n1], sig=NIVELES[n1+1];
  function pct(h,n){var c=NIVELES[n],s=NIVELES[n+1];return s?Math.max(0,Math.min(100,(h-c[0])/(s[0]-c[0])*100)):100;}
  var desde=n1>n0?0:pct(hAntes,n1), hasta=pct(hAhora,n1);
  return '<div class="np"><div class="np-top"><span>'+N[2]+' Nivel '+(n1+1)+' · '+escapeHTML(N[1])+'</span><b>'+(sig?'+'+hMin(Math.max(1,Math.round((hAhora-hAntes)*60))):'')+'</b></div>'+
    '<div class="np-bar"><i style="width:'+desde.toFixed(1)+'%" data-to="'+hasta.toFixed(1)+'"></i></div></div>';
}

/* ----- Bienvenida diaria (Duolingo): la primera vez que abres la app en el día ----- */
function bienvenidaDiaria(){
  if(!DATA||DATA.bienvenida===ymd()||estudiadoHoy())return;
  DATA.bienvenida=ymd();saveUserData();
  // la ventana (y los TIPS que cita) vive en app-extra.js; sin conexión y sin el archivo, simplemente no sale
  setTimeout(function(){cargarExtra().then(function(){pintarBienvenidaDiaria();},function(){});},900);
}
