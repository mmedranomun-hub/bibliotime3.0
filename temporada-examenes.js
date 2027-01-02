// Temporada de exámenes: aperturas extraordinarias y horarios ampliados del curso 2026-27.
// SOLO con fuente oficial (web de la universidad, ayuntamiento o biblioteca) y fechas de ESTE curso:
// nunca se reutilizan fechas de cursos pasados. Si una ciudad no lo ha publicado todavía, no entra aquí
// (la lista de webs a revisar y cuándo suelen publicarlo está en BACKLOG.md, tarea «Exámenes ·»).
// La app funciona igual si este archivo no carga (window.TEMPORADA_EXAMENES vacío).
//
// Campos de cada entrada:
//   ciudad, provincia  ciudad del espacio (para la métrica «ciudades con calendario de exámenes»)
//   espacio            nombre del espacio tal como lo llama la fuente
//   bib                nombre EXACTO de la biblioteca en la app (BIBLIOTECAS[i].nombre); null si no está en el mapa
//   desde, hasta       periodo AAAA-MM-DD (ambos incluidos)
//   horario            texto breve del horario extraordinario, sacado de la fuente
//   nota               (opcional) matiz de la fuente (acceso, servicios…)
//   f, fv              url de la fuente oficial y fecha (AAAA-MM-DD) en que se comprobó
//   semana             (opcional) horario completo del periodo en el formato de bibliotecas-espana.js
//                      ({"L":[["08:00","21:00"]],…}); solo si la fuente da TODOS los días. Con él, «abierta
//                      ahora» usa este horario dentro del periodo (y solo en bibliotecas que ya tienen horario).
//   dias               (opcional) excepciones por fecha: {"AAAA-MM-DD":[["08:00","20:00"]]}
//   cerrado            (opcional) intervalos de cierre: [["AAAA-MM-DD","AAAA-MM-DD"]]
window.TEMPORADA_EXAMENES = [
  {
    ciudad: "Pamplona", provincia: "Navarra",
    espacio: "Biblioteca Central · Universidad de Navarra",
    bib: "Biblioteca Universidad de Navarra · Central",
    desde: "2026-12-01", hasta: "2026-12-31",
    horario: "lunes a sábado de 8:00 a 21:00 y domingos de 8:00 a 20:00 (3 y 8 dic, de 8:00 a 20:00); cerrada del 23 al 31 dic",
    f: "https://www.unav.edu/web/biblioteca/horarios/biblioteca-central", fv: "2026-10-27",
    semana: {"L":[["08:00","21:00"]],"M":[["08:00","21:00"]],"X":[["08:00","21:00"]],"J":[["08:00","21:00"]],
             "V":[["08:00","21:00"]],"S":[["08:00","21:00"]],"D":[["08:00","20:00"]]},
    dias: {"2026-12-03":[["08:00","20:00"]],"2026-12-08":[["08:00","20:00"]]},
    cerrado: [["2026-12-23","2026-12-31"]]
  },
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca Campus Sur · UPM",
    bib: "Biblioteca Universitaria Campus Sur - UPM",
    desde: "2026-12-05", hasta: "2027-01-24",
    horario: "abre también, de 9:00 a 21:30, el 5-8, 12-13, 19-20, 23 y 26-30 dic y el 2-5, 9-10, 16-17 y 23-24 ene; cerrada 24, 25 y 31 dic y 1 y 6 ene",
    f: "https://www.upm.es/UPM/Biblioteca/ServiciosUsuario/HorarioAmpliado/ArticulosRelacionados", fv: "2026-10-27"
  },
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca de la ETSI Agronómica, Alimentaria y de Biosistemas · UPM",
    bib: "Biblioteca de la ETSI Agronómica, Alimentaria y de Biosistemas UPM",
    desde: "2026-12-05", hasta: "2027-01-24",
    horario: "abre también, de 9:00 a 21:30, el 5-8, 12-13, 19-20, 23 y 26-30 dic y el 2-5, 9-10, 16-17 y 23-24 ene (9, 10, 16 y 17 ene, hasta la 1:00); cerrada 24, 25 y 31 dic y 1 y 6 ene",
    f: "https://www.upm.es/UPM/Biblioteca/ServiciosUsuario/HorarioAmpliado/ArticulosRelacionados", fv: "2026-10-27"
  },
  {
    ciudad: "Sevilla", provincia: "Sevilla",
    espacio: "Biblioteca-CRAI · Universidad Pablo de Olavide (campus de Dos Hermanas)",
    bib: "Biblioteca de la Universidad Pablo de Olavide",
    desde: "2026-11-16", hasta: "2027-01-22",
    horario: "todos los días, festivos incluidos, de 8:30 a 21:00 (23 dic, hasta las 15:00); cerrada 24-27 dic y 31 dic-1 ene; el 5 y 6 ene no figuran en el calendario",
    nota: "Fines de semana, festivos, 28-30 dic y 2-4 ene: sin personal de biblioteca, solo autopréstamo.",
    f: "https://www.upo.es/biblioteca/sobre_bib/horario/Horario-extraordinario-examenes/index.html", fv: "2026-10-27"
  },
  // Universidad de Alcalá: tabla «Curso Académico 2026-2027» de su página de horarios (sin año en cada fila;
  // el curso va del 1 oct 2026 al 31 ago 2027, así que dic = 2026 y ene = 2027).
  // CRAI: el Edificio Cisneros, Plaza de San Diego (antiguo Cuartel del Príncipe), añadido al mapa el 2026-11-15 como
  // «CRAI-Biblioteca de la Universidad de Alcalá». «Biblioteca de Trinitarios» (C. Trinidad 1) es OTRA biblioteca: la UAH
  // la deja fuera del CRAI y tiene otro horario (L-V 8:30-20:45); tampoco casan las municipales (Cardenal Cisneros).
  {
    ciudad: "Alcalá de Henares", provincia: "Madrid",
    espacio: "CRAI-Biblioteca · Universidad de Alcalá (campus histórico)",
    bib: "CRAI-Biblioteca de la Universidad de Alcalá",
    desde: "2026-11-03", hasta: "2027-01-24",
    horario: "abierta 24 horas todos los días (laborables, a partir de las 20:45 solo la sala de lectura); cerrada 24-25 dic y 31 dic-1 ene",
    nota: "La UAH avisa de que puede restringir el acceso a las salas a quien no sea de la universidad, sobre todo en exámenes.",
    f: "https://biblioteca.uah.es/conoce-la-biblioteca/la-biblioteca/horarios/", fv: "2026-10-27",
    semana: {"L":[["00:00","24:00"]],"M":[["00:00","24:00"]],"X":[["00:00","24:00"]],"J":[["00:00","24:00"]],
             "V":[["00:00","24:00"]],"S":[["00:00","24:00"]],"D":[["00:00","24:00"]]},
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"]]
  },
  {
    ciudad: "Alcalá de Henares", provincia: "Madrid",
    espacio: "Biblioteca de Medicina y Ciencias de la Salud · Universidad de Alcalá (campus científico-tecnológico)",
    bib: "Biblioteca de Medicina, UAH",
    desde: "2026-10-19", hasta: "2027-01-24",
    horario: "laborables de 8:30 a 23:00 (desde las 20:45 solo sala de lectura); fines de semana y festivos, de 8:30 a 22:00 solo sala de lectura; cerrada 24-25 dic, 31 dic-1 ene y 6 ene",
    nota: "La UAH avisa de que puede restringir el acceso a las salas a quien no sea de la universidad, sobre todo en exámenes.",
    f: "https://biblioteca.uah.es/conoce-la-biblioteca/la-biblioteca/horarios/", fv: "2026-10-27",
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  {
    ciudad: "Guadalajara", provincia: "Guadalajara",
    espacio: "Biblioteca de Educación · Universidad de Alcalá (campus de Guadalajara)",
    bib: "Biblioteca de Educación _ Universidad de Alcalá (UAH)",
    desde: "2026-10-19", hasta: "2027-01-24",
    horario: "laborables de 8:30 a 23:00 (desde las 20:45 solo sala de lectura); fines de semana y festivos, de 8:30 a 22:00 solo sala de lectura; cerrada 24-25 dic, 31 dic-1 ene y 6 ene",
    nota: "La UAH avisa de que puede restringir el acceso a las salas a quien no sea de la universidad, sobre todo en exámenes.",
    f: "https://biblioteca.uah.es/conoce-la-biblioteca/la-biblioteca/horarios/", fv: "2026-10-27",
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  // Ayuntamiento de València: cinco bibliotecas municipales abiertas 24 h en exámenes, «del 10 de diciembre de 2026
  // al 10 de enero de 2027» (nota del 11-02-2026, contrato de vigilancia; bibliotecas elegidas para 2026-2027).
  // La nota no menciona festivos (24-25 y 31 dic, 1 y 6 ene): por eso no lleva `semana`.
  {
    ciudad: "Valencia", provincia: "Valencia",
    espacio: "Biblioteca municipal Carola Reig (Benimaclet) · Ayuntamiento de València",
    bib: "Biblioteca Municipal Carola Reig Salvà",
    desde: "2026-12-10", hasta: "2027-01-10",
    horario: "abierta las 24 horas, también los fines de semana",
    nota: "El Ayuntamiento no detalla qué pasa los festivos (24, 25 y 31 dic, 1 y 6 ene).",
    f: "https://www.valencia.es/cas/actualidad/-/content/el-ayuntamiento-de-val%C3%A8ncia-abrir%C3%A1-cinco-bibliotecas-24-horas-durante-las-%C3%A9pocas-de-ex%C3%A1menes", fv: "2026-11-01"
  },
  {
    ciudad: "Valencia", provincia: "Valencia",
    espacio: "Biblioteca municipal Azorín (Patraix) · Ayuntamiento de València",
    bib: "Biblioteca Municipal Azorín",
    desde: "2026-12-10", hasta: "2027-01-10",
    horario: "abierta las 24 horas, también los fines de semana",
    nota: "El Ayuntamiento no detalla qué pasa los festivos (24, 25 y 31 dic, 1 y 6 ene).",
    f: "https://www.valencia.es/cas/actualidad/-/content/el-ayuntamiento-de-val%C3%A8ncia-abrir%C3%A1-cinco-bibliotecas-24-horas-durante-las-%C3%A9pocas-de-ex%C3%A1menes", fv: "2026-11-01"
  },
  {
    ciudad: "Valencia", provincia: "Valencia",
    espacio: "Biblioteca municipal Eduard Escalante (Arrancapins) · Ayuntamiento de València",
    bib: "Biblioteca d'Arrancapins - Eduard Escalante",
    desde: "2026-12-10", hasta: "2027-01-10",
    horario: "abierta las 24 horas, también los fines de semana",
    nota: "El Ayuntamiento no detalla qué pasa los festivos (24, 25 y 31 dic, 1 y 6 ene).",
    f: "https://www.valencia.es/cas/actualidad/-/content/el-ayuntamiento-de-val%C3%A8ncia-abrir%C3%A1-cinco-bibliotecas-24-horas-durante-las-%C3%A9pocas-de-ex%C3%A1menes", fv: "2026-11-01"
  },
  {
    ciudad: "Valencia", provincia: "Valencia",
    espacio: "Biblioteca municipal Joan de Timoneda (Beniferri) · Ayuntamiento de València",
    bib: "Biblioteca Municipal Joan De Timoneda",
    desde: "2026-12-10", hasta: "2027-01-10",
    horario: "abierta las 24 horas, también los fines de semana",
    nota: "El Ayuntamiento no detalla qué pasa los festivos (24, 25 y 31 dic, 1 y 6 ene).",
    f: "https://www.valencia.es/cas/actualidad/-/content/el-ayuntamiento-de-val%C3%A8ncia-abrir%C3%A1-cinco-bibliotecas-24-horas-durante-las-%C3%A9pocas-de-ex%C3%A1menes", fv: "2026-11-01"
  },
  {
    ciudad: "Valencia", provincia: "Valencia",
    espacio: "Biblioteca municipal Clara Santiró i Font (Sant Marcel·lí - Camí Real) · Ayuntamiento de València",
    bib: "Biblioteca Clara Santiró I Font",
    desde: "2026-12-10", hasta: "2027-01-10",
    horario: "abierta las 24 horas, también los fines de semana",
    nota: "El Ayuntamiento no detalla qué pasa los festivos (24, 25 y 31 dic, 1 y 6 ene).",
    f: "https://www.valencia.es/cas/actualidad/-/content/el-ayuntamiento-de-val%C3%A8ncia-abrir%C3%A1-cinco-bibliotecas-24-horas-durante-las-%C3%A9pocas-de-ex%C3%A1menes", fv: "2026-11-01"
  },
  // UAM: noticia del 19-10-2026 «La Sala Búho también abre los fines de semana». No da fecha de inicio (ya está
  // en marcha al publicarse), así que `desde` es el día de la comprobación; tampoco da el fin del horario hasta la 1:00.
  // La Sala Búho (Biblioteca de Ciencias, C. Newton 11) se añadió al mapa el 2026-11-15 como punto propio, con la dirección,
  // coordenadas y horario de biblioagenda.uam.es (la Biblioteca de Ciencias va aparte: otro horario, cerrada el fin de semana).
  // Esa agenda ya da la ampliación hasta la 1:00 del 9 al 19 ene 2027; esta entrada sigue con lo que dice la noticia.
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Sala Búho · Biblioteca de Ciencias, Universidad Autónoma de Madrid (Cantoblanco)",
    bib: "Sala Búho · Biblioteca de Ciencias UAM",
    desde: "2026-11-01", hasta: "2027-01-08",
    horario: "todos los días, también sábados, domingos y festivos, de 9:00 a 20:30; desde el 8 ene amplía hasta la 1:00 (la UAM aún no dice hasta cuándo)",
    nota: "Fines de semana y festivos se entra desde el exterior por la rampa. Entrada libre, con prioridad para quien tenga carné UAM en exámenes y horas punta.",
    f: "https://www.uam.es/uam/vida-uam/bibliotecas/noticias/biblioteca-ciencias/sala-buho-otono-examenes", fv: "2026-11-01"
  },
  // Esade: página «Horaris» de la biblioteca, apartado «Biblioteques Sant Cugat i Barcelona» (el mismo horario para
  // las dos). Da el «període d'exàmens del primer trimestre del curs 2026-2027: del 16 de novembre al 6 de febrer»,
  // pero el horario ampliado (lunes a viernes hasta las 0:00) solo «del 16 de novembre al 22 de desembre»: ese es el
  // periodo de la entrada. Las dos se añadieron al mapa el 2026-11-15 (dirección y mapa de la página «Locations» de Esade);
  // con `semana` desde entonces: la fuente da todos los días del periodo (los únicos festivos, 6 y 8 dic, en `dias`).
  {
    ciudad: "Barcelona", provincia: "Barcelona",
    espacio: "Biblioteca d'Esade · campus de Barcelona (Universitat Ramon Llull)",
    bib: "Biblioteca d'Esade · Campus Barcelona",
    desde: "2026-11-16", hasta: "2026-12-22",
    horario: "lunes a viernes de 8:00 a 0:00; sábados, domingos y festivos 6 y 8 dic, de 9:00 a 21:00",
    nota: "En exámenes (16 nov-6 feb) el acceso queda restringido a estudiantes de Esade y de la Universitat Ramon Llull.",
    f: "https://esade.edu/ca/biblioteca/coneix-nos/horaris", fv: "2026-11-02",
    semana: {"L":[["08:00","24:00"]],"M":[["08:00","24:00"]],"X":[["08:00","24:00"]],"J":[["08:00","24:00"]],
             "V":[["08:00","24:00"]],"S":[["09:00","21:00"]],"D":[["09:00","21:00"]]},
    dias: {"2026-12-06":[["09:00","21:00"]],"2026-12-08":[["09:00","21:00"]]}
  },
  {
    ciudad: "Sant Cugat del Vallès", provincia: "Barcelona",
    espacio: "Biblioteca d'Esade · campus de Sant Cugat (Universitat Ramon Llull)",
    bib: "Biblioteca d'Esade · Campus Sant Cugat",
    desde: "2026-11-16", hasta: "2026-12-22",
    horario: "lunes a viernes de 8:00 a 0:00; sábados, domingos y festivos 6 y 8 dic, de 9:00 a 21:00",
    nota: "En exámenes (16 nov-6 feb) el acceso queda restringido a estudiantes de Esade y de la Universitat Ramon Llull.",
    f: "https://esade.edu/ca/biblioteca/coneix-nos/horaris", fv: "2026-11-02",
    semana: {"L":[["08:00","24:00"]],"M":[["08:00","24:00"]],"X":[["08:00","24:00"]],"J":[["08:00","24:00"]],
             "V":[["08:00","24:00"]],"S":[["09:00","21:00"]],"D":[["09:00","21:00"]]},
    dias: {"2026-12-06":[["09:00","21:00"]],"2026-12-08":[["09:00","21:00"]]}
  },
  // UPM, misma página que Campus Sur y Agronómica («diciembre de 2026» y «enero de 2027», act. 03-09-2026): otras tres
  // bibliotecas con apertura extraordinaria. Solo sala de lectura, con reserva previa en #AccedeUPM y solo para
  // estudiantes UPM; todas cerradas 24, 25 y 31 dic y 1, 6 y 28 ene. Telecomunicación se añadió al mapa el 2026-11-15
  // (mapa de su web). Industriales y Aeronáutica siguen con `bib: null`: la web de Industriales solo da «40.44, -3.69»
  // de coordenadas (demasiado vagas) y la de Aeronáutica (etsiae.upm.es) no se deja leer desde la nube (robots).
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca de la ETSI Industriales · UPM (Paseo de la Castellana)",
    bib: null,
    desde: "2026-12-05", hasta: "2027-01-24",
    horario: "abre también, de 9:00 a 21:30, el 5-8, 12-13, 19-20, 23 y 26-30 dic y el 2-5, 9-10, 16-17 y 23-24 ene; cerrada 24, 25 y 31 dic y 1 y 6 ene",
    nota: "Solo sala de lectura, con reserva previa de puesto en #AccedeUPM; solo estudiantes de la UPM.",
    f: "https://www.upm.es/UPM/Biblioteca/ServiciosUsuario/HorarioAmpliado/ArticulosRelacionados", fv: "2026-11-08"
  },
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca de la ETSI Aeronáutica y del Espacio · UPM (Ciudad Universitaria)",
    bib: null,
    desde: "2026-12-05", hasta: "2027-01-24",
    horario: "abre también, de 9:00 a 21:30, el 5-8, 12-13 y 19-20 dic y el 9-10, 16-17 y 23-24 ene",
    nota: "Solo sala de lectura, con reserva previa de puesto en #AccedeUPM; solo estudiantes de la UPM.",
    f: "https://www.upm.es/UPM/Biblioteca/ServiciosUsuario/HorarioAmpliado/ArticulosRelacionados", fv: "2026-11-08"
  },
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca de la ETSI de Telecomunicación · UPM (Ciudad Universitaria)",
    bib: "Biblioteca de la ETSI de Telecomunicación · UPM",
    desde: "2026-12-05", hasta: "2027-01-31",
    horario: "abre también, de 9:00 a 21:30, el 5-8, 12-13 y 19-20 dic y el 9-10, 16-17, 23-24 y 30-31 ene (fines de semana, todos los servicios de 9:00 a 15:00 y solo sala de lectura de 15:00 a 21:30)",
    nota: "Reserva previa de puesto en #AccedeUPM; solo estudiantes de la UPM.",
    f: "https://www.upm.es/UPM/Biblioteca/ServiciosUsuario/HorarioAmpliado/ArticulosRelacionados", fv: "2026-11-08"
  },
  // UIB: página «Horaris» de la biblioteca, ya con el curso 2026-27 («23, 28, 29 i 30 de desembre de 2026, i els dies
  // 4 i 5 de gener de 2027»; Pasqua 30 mar-2 abr). Los fines de semana de exámenes de enero («9-10, 16-17, 23-24 i
  // 30-31 de gener») no llevan año, pero son sábado-domingo en 2027 (en 2026 caían en viernes-sábado). Edificio
  // Ramon Llull, campus de la carretera de Valldemossa (Palma). Añadida al mapa el 2026-11-15 como «Biblioteca Ramon
  // Llull · UIB» (Cra. de Valldemossa km 7,5; coordenadas del edificio en agenda.uib.es). «Biblioteca de la UIB» (punto
  // genérico en el centro de Palma, 39.5667, 2.65) sigue sin casar. «Biblioteca municipal Ramon Llull» (Institut Balear)
  // es municipal, no la de la UIB.
  {
    ciudad: "Palma", provincia: "Baleares",
    espacio: "Biblioteca de l'edifici Ramon Llull · Universitat de les Illes Balears (campus de Palma)",
    bib: "Biblioteca Ramon Llull · UIB",
    desde: "2027-01-09", hasta: "2027-01-31",
    horario: "abre también los fines de semana 9-10, 16-17, 23-24 y 30-31 ene, de 8:30 a 20:30",
    nota: "Esos fines de semana hay préstamo de portátiles, pero no de libros ni devoluciones. En Navidad (23 y 28-30 dic, 4-5 ene) abre solo de 8:30 a 14:30.",
    f: "https://biblioteca.uib.cat/ca/espais-i-horaris/horaris", fv: "2026-11-08"
  },
  // UNAV: entrada del blog de la Biblioteca del 09-11-2026, «La Biblioteca en exámenes»: «Del 14 de noviembre al 20 de
  // diciembre» (sin año en la frase; publicada en 2026 y los días citados caen en domingo/festivo en 2026), «Las
  // bibliotecas de Ciencias y Central y la Sala de estudio Ismael Sánchez Bella permanecerán abiertas: de 8 – 21 h, de
  // lunes a sábado; de 8 – 20 h, los siguientes festivos y domingos: 15, 23, 29 y 30 de noviembre; 3, 6, 8, 13 y 20 de
  // diciembre». No dice nada del domingo 22 nov: por eso no lleva `semana`. La Central ya tiene entrada desde el 1 dic
  // (página de horarios); aquí solo el tramo de noviembre, para no repetirla. La Sala Ismael Sánchez Bella no está en el mapa
  // (revisado 2026-11-15 en BIBLIOTECAS de app.js: de la UNAV solo Central, Ciencias y Eclesiásticas; la fuente la cita
  // aparte de la Central y con otras normas de uso, así que no se le asigna la Central). 2026-11-15: sigue con `bib: null`
  // porque no hay coordenadas fiables: unav.edu/web/biblioteca/salas la sitúa en el edificio Ismael Sánchez Bella («Sala con
  // 206 puestos en la antigua Biblioteca de Humanidades») y su único punto es un enlace corto de Google Maps que no se pudo
  // abrir; la página de horario (unav.edu/web/biblioteca/horarios/sala-estudio) y la del edificio no dan dirección propia.
  {
    ciudad: "Pamplona", provincia: "Navarra",
    espacio: "Biblioteca de Ciencias · Universidad de Navarra",
    bib: "Biblioteca Universidad de Navarra · Ciencias",
    desde: "2026-11-14", hasta: "2026-12-20",
    horario: "lunes a sábado de 8:00 a 21:00; domingos y festivos 15, 23, 29 y 30 nov y 3, 6, 8, 13 y 20 dic, de 8:00 a 20:00",
    nota: "Hay que reservar antes el puesto de estudio. Sin reserva: la Sala azul de la Biblioteca de Ciencias.",
    f: "https://noticias-biblioteca.unav.edu/2026/11/09/la-biblioteca-en-examenes-3/", fv: "2026-11-14"
  },
  {
    ciudad: "Pamplona", provincia: "Navarra",
    espacio: "Biblioteca Central · Universidad de Navarra (campaña de exámenes, noviembre)",
    bib: "Biblioteca Universidad de Navarra · Central",
    desde: "2026-11-14", hasta: "2026-11-30",
    horario: "lunes a sábado de 8:00 a 21:00; domingos y festivos 15, 23, 29 y 30 nov, de 8:00 a 20:00",
    nota: "Hay que reservar antes el puesto de estudio. Sin reserva: la sala polivalente de la planta baja.",
    f: "https://noticias-biblioteca.unav.edu/2026/11/09/la-biblioteca-en-examenes-3/", fv: "2026-11-14"
  },
  {
    ciudad: "Pamplona", provincia: "Navarra",
    espacio: "Sala de estudio Ismael Sánchez Bella · Universidad de Navarra",
    bib: null,
    desde: "2026-11-14", hasta: "2026-12-20",
    horario: "lunes a sábado de 8:00 a 21:00; domingos y festivos 15, 23, 29 y 30 nov y 3, 6, 8, 13 y 20 dic, de 8:00 a 20:00",
    nota: "Uso libre, sin reserva de puesto.",
    f: "https://noticias-biblioteca.unav.edu/2026/11/09/la-biblioteca-en-examenes-3/", fv: "2026-11-14"
  },
  // UAM: la agenda de horarios de las bibliotecas (biblioagenda.uam.es, semanas hasta el 28-3-2027) ya da el tramo hasta la
  // 1:00 que la noticia del 19-10 dejaba sin fin: Sala Búho de 9:00 a 1:00 del sábado 9 al martes 19 de enero de 2027, todos
  // los días; desde el 20 ene vuelve a 9:00-20:30 (cerrada el 29 ene). Sin `semana`: el formato no admite cierres después de
  // medianoche. La entrada anterior de la Sala Búho (otoño, hasta el 8 ene) se deja como está.
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Sala Búho · Biblioteca de Ciencias, Universidad Autónoma de Madrid (Cantoblanco), ampliación de enero",
    bib: "Sala Búho · Biblioteca de Ciencias UAM",
    desde: "2027-01-09", hasta: "2027-01-19",
    horario: "todos los días, también sábados y domingos, de 9:00 a 1:00 de la madrugada",
    nota: "Fines de semana se entra desde el exterior por la rampa. Del 20 de enero vuelve a 9:00-20:30; cerrada el 29 ene (festividad de la UAM).",
    f: "https://biblioagenda.uam.es/hours", fv: "2026-11-15"
  },
  // UCM: noticia de la Facultad de Farmacia (1-12-2026) sobre la Biblioteca María Zambrano. 2026-12-22: sí está en el mapa,
  // como «Biblioteca María Zambrano (UCM)» (C. Profesor Aranguren s/n, Ciudad Universitaria; sin `h`), así que se enlaza.
  // Las aperturas de 24 h de dic (7, 9, 14, 16) quedan fuera de este periodo; aquí solo enero.
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca María Zambrano · Universidad Complutense, apertura de enero",
    bib: "Biblioteca María Zambrano (UCM)",
    desde: "2027-01-02", hasta: "2027-01-24",
    horario: "7 a 21 ene de 9:00 a 1:00 y abierta 24 horas los días 11, 13, 18 y 20 ene; 2-5 y 22-24 ene de 9:00 a 21:00; cerrada 1 y 6 ene",
    nota: "La Biblioteca de Geografía e Historia abre el 9 y 10 de enero de 9:00 a 21:00.",
    f: "https://farmacia.ucm.es/noticias/apertura-extraordinaria-biblioteca-maria-zambrano", fv: "2026-12-15"
  },
  // UC3M: «Horarios especiales en diciembre y enero» (aquibiblioteca.uc3m.es, 25-11-2026). Colmenarejo se deja fuera: la
  // fuente y la página de Infraestructuras discrepan en sus fechas de diciembre. Sin 24 h.
  {
    ciudad: "Getafe", provincia: "Madrid",
    espacio: "Biblioteca de Humanidades, Comunicación y Documentación · UC3M (Getafe), apertura de enero",
    bib: null,
    desde: "2027-01-07", hasta: "2027-01-24",
    horario: "7-10 y 16-17 ene de 9:00 a 21:00; 23-24 ene de 9:00 a 15:00; cerrada del 23 dic al 6 ene; el 25 ene vuelve el horario habitual",
    f: "https://aquibiblioteca.uc3m.es/2026/11/25/horarios-especiales-en-diciembre-y-enero/", fv: "2026-12-15"
  },
  {
    ciudad: "Leganés", provincia: "Madrid",
    espacio: "Biblioteca de la Escuela Politécnica Superior · UC3M (Leganés), apertura de enero",
    bib: null,
    desde: "2027-01-07", hasta: "2027-01-24",
    horario: "7-10 y 16-17 ene de 9:00 a 21:00; 23-24 ene de 9:00 a 15:00; cerrada del 23 dic al 6 ene; el 25 ene vuelve el horario habitual",
    f: "https://aquibiblioteca.uc3m.es/2026/11/25/horarios-especiales-en-diciembre-y-enero/", fv: "2026-12-15"
  },
  // UMA: noticia «Apertura extraordinaria de bibliotecas durante el período de exámenes (diciembre 2026 - enero / febrero
  // 2027)» (03-12-2026), con fechas y año en cada tramo; la de Navidad (16-12-2026, newsitem/165173) repite lo mismo del
  // 23 dic al 5 ene. Sin `semana`: el cierre a las 2:00 no cabe en el formato. La General casa con «Biblioteca de la
  // Universidad de Málaga» (su `h.f` es la página de la Biblioteca General de la UMA); Ciencias, Económicas y Medicina no
  // están en el mapa.
  {
    ciudad: "Málaga", provincia: "Málaga",
    espacio: "Biblioteca General · Universidad de Málaga (Teatinos)",
    bib: "Biblioteca de la Universidad de Málaga",
    desde: "2026-12-23", hasta: "2027-02-11",
    horario: "23 dic-5 ene de 9:00 a 21:00, también fines de semana y festivos (24 y 31 dic y 5 ene, de 9:00 a 15:00); 7 ene-11 feb, todos los días de 9:00 a 2:00 de la madrugada; cerrada 25, 26 y 27 dic y 1 y 6 ene",
    nota: "Reserva previa de puesto en Affluences obligatoria (desde el 17 dic), solo para la comunidad universitaria con cuenta @uma.es. Se desaloja 10 minutos antes del cierre.",
    f: "https://www.uma.es/cms/base/redireccion_publica/news/newsitem/164957/", fv: "2026-12-22",
    cerrado: [["2026-12-25","2026-12-27"],["2027-01-01","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  {
    ciudad: "Málaga", provincia: "Málaga",
    espacio: "Biblioteca de Ciencias · Universidad de Málaga (Teatinos)",
    bib: null,
    desde: "2027-01-02", hasta: "2027-01-31",
    horario: "2-4 ene de 9:00 a 21:00 (también fin de semana); 5 ene de 9:00 a 15:00; cerrada 6 ene; 7-31 ene, todos los días de 9:00 a 2:00 de la madrugada",
    nota: "Reserva previa de puesto en Affluences obligatoria, solo para la comunidad universitaria con cuenta @uma.es. Se desaloja 10 minutos antes del cierre.",
    f: "https://www.uma.es/cms/base/redireccion_publica/news/newsitem/164957/", fv: "2026-12-22",
    cerrado: [["2027-01-06","2027-01-06"]]
  },
  {
    ciudad: "Málaga", provincia: "Málaga",
    espacio: "Biblioteca de Ciencias Económicas y Empresariales · Universidad de Málaga",
    bib: null,
    desde: "2027-01-07", hasta: "2027-02-07",
    horario: "7-31 ene, todos los días (también fines de semana y festivos) de 9:00 a 2:00 de la madrugada; 6 y 7 feb de 9:00 a 21:00",
    nota: "Reserva previa de puesto en Affluences obligatoria, solo para la comunidad universitaria con cuenta @uma.es. Se desaloja 10 minutos antes del cierre.",
    f: "https://www.uma.es/cms/base/redireccion_publica/news/newsitem/164957/", fv: "2026-12-22"
  },
  {
    ciudad: "Málaga", provincia: "Málaga",
    espacio: "Biblioteca de Medicina · Universidad de Málaga",
    bib: null,
    desde: "2027-01-07", hasta: "2027-01-31",
    horario: "todos los días, también fines de semana y festivos, de 9:00 a 0:00 (medianoche)",
    nota: "Reserva previa de puesto en Affluences obligatoria, solo para la comunidad universitaria con cuenta @uma.es. Se desaloja 10 minutos antes del cierre.",
    f: "https://www.uma.es/cms/base/redireccion_publica/news/newsitem/164957/", fv: "2026-12-22"
  },
  // Universidad de Sevilla: «Horario de Navidad de las Salas de Estudio 24 horas» (cat.us.es, 17-12-2026): «Del 22 de
  // diciembre al 6 de enero» (sin año en la frase; publicada el 17-12-2026, así que dic = 2026 y ene = 2027), todos los días
  // de 9:00 a 21:00, cerradas 24, 25 y 31 dic y 1 y 6 ene. Son salas de estudio de las facultades, no las bibliotecas: `bib`
  // null (la «Biblioteca Facultad de Derecho» del mapa tiene otro horario). En Navidad NO abren 24 h.
  {
    ciudad: "Sevilla", provincia: "Sevilla",
    espacio: "Sala de estudio · Campus Ramón y Cajal (1), Facultad de Ciencias Económicas y Empresariales y anexo de Turismo · Universidad de Sevilla",
    bib: null,
    desde: "2026-12-22", hasta: "2027-01-06",
    horario: "todos los días de 9:00 a 21:00 (en Navidad no abre de noche); cerrada 24, 25 y 31 dic y 1 y 6 ene",
    f: "https://cat.us.es/noticias/horario-de-navidad-de-las-salas-de-estudio-24-horas", fv: "2026-12-22",
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  {
    ciudad: "Sevilla", provincia: "Sevilla",
    espacio: "Sala de estudio · Campus Ramón y Cajal (2) «Pirotecnia», Facultades de Derecho y de Ciencias del Trabajo · Universidad de Sevilla",
    bib: null,
    desde: "2026-12-22", hasta: "2027-01-06",
    horario: "todos los días de 9:00 a 21:00 (en Navidad no abre de noche); cerrada 24, 25 y 31 dic y 1 y 6 ene",
    f: "https://cat.us.es/noticias/horario-de-navidad-de-las-salas-de-estudio-24-horas", fv: "2026-12-22",
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  {
    ciudad: "Sevilla", provincia: "Sevilla",
    espacio: "Sala de estudio · Campus Macarena, Facultad de Medicina · Universidad de Sevilla",
    bib: null,
    desde: "2026-12-22", hasta: "2027-01-06",
    horario: "todos los días de 9:00 a 21:00 (en Navidad no abre de noche); cerrada 24, 25 y 31 dic y 1 y 6 ene",
    f: "https://cat.us.es/noticias/horario-de-navidad-de-las-salas-de-estudio-24-horas", fv: "2026-12-22",
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  {
    ciudad: "Sevilla", provincia: "Sevilla",
    espacio: "Sala de estudio · Campus Reina Mercedes (1), Facultad de Matemáticas · Universidad de Sevilla",
    bib: null,
    desde: "2026-12-22", hasta: "2027-01-06",
    horario: "todos los días de 9:00 a 21:00 (en Navidad no abre de noche); cerrada 24, 25 y 31 dic y 1 y 6 ene",
    f: "https://cat.us.es/noticias/horario-de-navidad-de-las-salas-de-estudio-24-horas", fv: "2026-12-22",
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  {
    ciudad: "Sevilla", provincia: "Sevilla",
    espacio: "Sala de estudio · Campus Reina Mercedes (2), E.T.S. de Arquitectura · Universidad de Sevilla",
    bib: null,
    desde: "2026-12-22", hasta: "2027-01-06",
    horario: "todos los días de 9:00 a 21:00 (en Navidad no abre de noche); cerrada 24, 25 y 31 dic y 1 y 6 ene",
    nota: "La US pide consultar antes de ir la página de horarios de la Escuela, por si hay cambios.",
    f: "https://cat.us.es/noticias/horario-de-navidad-de-las-salas-de-estudio-24-horas", fv: "2026-12-22",
    cerrado: [["2026-12-24","2026-12-25"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"]]
  },
  // UAM: noticia «Ampliación horaria invierno 2026» de las bibliotecas (26-11-2026), con «enero 2027» explícito. Aquí solo
  // enero (las fechas de diciembre de Medicina ya han pasado). Ciencias casa con «Biblioteca de Ciencias UAM»; la de
  // Medicina no está en el mapa. La Sala Búho tiene sus propias entradas más arriba.
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca de Ciencias · Universidad Autónoma de Madrid (Cantoblanco), fines de semana de enero",
    bib: "Biblioteca de Ciencias UAM",
    desde: "2027-01-09", hasta: "2027-01-17",
    horario: "abre también los sábados y domingos 9, 10, 16 y 17 ene, de 9:00 a 20:30",
    f: "https://www.uam.es/uam/vida-universitaria/bibliotecas/noticias/ampliacion-horaria-invierno-2026", fv: "2026-12-22"
  },
  {
    ciudad: "Madrid", provincia: "Madrid",
    espacio: "Biblioteca de Medicina · Universidad Autónoma de Madrid, ampliación de enero",
    bib: null,
    desde: "2027-01-09", hasta: "2027-01-19",
    horario: "amplía hasta las 23:30 (de 20:30 a 23:30) los días 11, 12, 13, 14, 18 y 19 ene; abre también los sábados 9 y 16 ene, de 9:00 a 20:30",
    f: "https://www.uam.es/uam/vida-universitaria/bibliotecas/noticias/ampliacion-horaria-invierno-2026", fv: "2026-12-22"
  },
  // USC: «Publicados os horarios extraordinarios das bibliotecas da USC» (30-11-2026) y su PDF «comunicacion-oferta-definitiva-
  // primeiro-semestre-26-27» (cabecera «CURSO 26/27», fechas con año: «Do 7 ao 22 de xaneiro de 2027»). Aquí solo enero
  // (el tramo del 5 al 18 dic ya pasó). El PDF dice que el 24 y 31 dic hay «horario especial reducido» (sin horas) y que el 25
  // dic y el 1 ene están cerradas; del 6 ene no dice nada, así que no se marca. Fines de semana y festivos de fuera de estos
  // tramos: Concepción Arenal e Intercentros, 10:00-19:30. Sin `semana`: hace falta el horario de cada día del periodo.
  // La Sala de lectura de Dereito no está en el mapa (`bib: null`).
  {
    ciudad: "Santiago de Compostela", provincia: "A Coruña",
    espacio: "Biblioteca Concepción Arenal · Universidade de Santiago de Compostela (Campus Vida)",
    bib: "Biblioteca Concepción Arenal",
    desde: "2027-01-02", hasta: "2027-01-22",
    horario: "2-6 ene de 8:30 a 22:00; 7-22 ene, de lunes a domingo de 8:30 a 0:00",
    f: "https://assets.usc.gal/sites/default/files/paragraphs/moreinfo/2026-11/comunicacion-oferta-definitiva-primeiro-semestre-26-27.pdf", fv: "2026-12-22"
  },
  {
    ciudad: "Santiago de Compostela", provincia: "A Coruña",
    espacio: "Sala de lectura da Facultade de Dereito · Universidade de Santiago de Compostela",
    bib: null,
    desde: "2027-01-02", hasta: "2027-01-22",
    horario: "2-6 ene de 8:30 a 0:00; 7-22 ene, abierta 24 horas de lunes a domingo (cierra 1 hora para limpieza)",
    f: "https://assets.usc.gal/sites/default/files/paragraphs/moreinfo/2026-11/comunicacion-oferta-definitiva-primeiro-semestre-26-27.pdf", fv: "2026-12-22"
  },
  {
    ciudad: "Santiago de Compostela", provincia: "A Coruña",
    espacio: "Biblioteca da Facultade de Ciencias Económicas e Empresariais · Universidade de Santiago de Compostela",
    bib: "Biblioteca da Facultade de Ciencias Económicas e Empresariais",
    desde: "2027-01-07", hasta: "2027-01-22",
    horario: "de lunes a domingo de 8:30 a 22:00",
    f: "https://assets.usc.gal/sites/default/files/paragraphs/moreinfo/2026-11/comunicacion-oferta-definitiva-primeiro-semestre-26-27.pdf", fv: "2026-12-22"
  },
  {
    ciudad: "Lugo", provincia: "Lugo",
    espacio: "Biblioteca Intercentros · Universidade de Santiago de Compostela (campus de Lugo)",
    bib: "Biblioteca Intercentros de Lugo",
    desde: "2027-01-02", hasta: "2027-01-22",
    horario: "2-6 ene de 8:30 a 0:00; 7-22 ene, de lunes a domingo de 8:30 a 0:00",
    f: "https://assets.usc.gal/sites/default/files/paragraphs/moreinfo/2026-11/comunicacion-oferta-definitiva-primeiro-semestre-26-27.pdf", fv: "2026-12-22"
  }
];