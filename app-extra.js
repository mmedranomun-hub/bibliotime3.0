/* Bibliomapa · código bajo demanda (lo carga cargarExtra() de app.js).
   Ventanas y acciones que solo hacen falta al pulsar un botón: así app.js pesa menos y el primer
   pintado en móvil es más rápido. app.js deja un «stub» con el mismo nombre para cada función de aquí:
   al llamarla carga este archivo (desde la caché del service worker si ya se visitó) y la ejecuta.
   Las variables y funciones de app.js son globales y se usan aquí tal cual.
   OJO: al añadir una función nueva aquí, añade su nombre a EXTRA_FUNCS en app.js. */
/* ----- Denunciar y bloquear: ventanas de denuncia, menú «⋯» y lista de bloqueados ----- */
var REPORT_REASONS=[["spam","Spam o publicidad"],["acoso","Acoso o insultos"],["sexual","Contenido sexual"],["odio","Odio o discriminación"],["datos_personales","Datos personales de otra persona"],["otro","Otro motivo"]];
var REPORT_LABEL={book_post:"esta publicación",session_comment:"este comentario",shared_session:"esta sesión",profile:"este usuario",otro:"este contenido"};
function ugcNeedLogin(){
  if(SOCIAL.user&&socialClient())return false;
  showToast("Inicia sesión para denunciar o bloquear");
  if(socialKeysOk()&&typeof abrirLogin==="function")abrirLogin("login");
  return true;
}
function ugcMenu(type,id,ownerId,name){
  if(ugcNeedLogin())return;
  var quien=name||"este usuario";
  var html='<h3>Opciones</h3><div class="sub">'+escapeHTML(quien)+'</div>'+
    (type!=="profile"?'<button class="btn ghost" id="ugcRep" style="margin-bottom:10px">🚩 Denunciar '+REPORT_LABEL[type]+'</button>':'')+
    '<button class="btn ghost" id="ugcRepUser" style="margin-bottom:10px">🚩 Denunciar al usuario</button>'+
    '<button class="btn danger" id="ugcBlk" style="margin-bottom:10px">🚫 Bloquear a '+escapeHTML(quien)+'</button>'+
    '<button class="linkbtn" style="display:block;margin:4px auto 0" onclick="closeModal()">Cancelar</button>';
  openModal(html,function(){
    if($("ugcRep"))$("ugcRep").addEventListener("click",function(){abrirDenuncia(type,id,ownerId,name);});
    $("ugcRepUser").addEventListener("click",function(){abrirDenuncia("profile",ownerId,ownerId,name);});
    $("ugcBlk").addEventListener("click",function(){bloquearUsuario(ownerId,name);});
  });
}
function abrirDenuncia(type,id,ownerId,name){
  if(ugcNeedLogin())return;
  var opts=REPORT_REASONS.map(function(r,i){return '<label class="rep-opt"><input type="radio" name="repReason" value="'+r[0]+'"'+(i===0?' checked':'')+'> '+r[1]+'</label>';}).join("");
  openModal('<h3>Denunciar '+REPORT_LABEL[type]+'</h3><div class="sub">Lo revisaremos y, si incumple las <a href="condiciones.html" target="_blank" rel="noopener">condiciones de uso</a>, lo retiraremos. La otra persona no sabrá quién lo ha denunciado.</div>'+
    '<div class="rep-opts">'+opts+'</div>'+
    '<div class="field"><label>Comentario (opcional)</label><textarea id="repText" rows="3" maxlength="500" style="width:100%;padding:11px 13px;border-radius:var(--r-m);border:1px solid rgba(148,163,184,.4);font:inherit;background:rgba(var(--blanco),.7);color:var(--texto)" placeholder="Cuéntanos qué pasa"></textarea><small id="repCount" style="font-size:var(--fs-xs);color:var(--suave)">0/500</small></div>'+
    '<button class="btn" id="repSend">Enviar denuncia</button>',function(){
    $("repText").addEventListener("input",function(){$("repCount").textContent=$("repText").value.length+"/500";});
    $("repSend").addEventListener("click",function(){
      var r=document.querySelector('input[name="repReason"]:checked');
      enviarDenuncia(type,id,ownerId,name,r?r.value:"otro",$("repText").value.trim().slice(0,500));
    });
  });
}
async function enviarDenuncia(type,id,ownerId,name,reason,comment){
  var sb=socialClient(); if(!sb||!SOCIAL.user){ugcNeedLogin();return;}
  var btn=$("repSend"); if(btn){btn.disabled=true;btn.textContent="Enviando…";}
  var row={reporter_id:SOCIAL.user.id,target_type:type,target_id:String(id).slice(0,200),target_owner_id:ownerId||null,reason:reason,comment:comment||null};
  var r=await sb.from("content_reports").insert(row);
  if(r.error){
    // sin la tabla (SQL pendiente) o con otro fallo: al buzón de sugerencias para no perder la denuncia
    var msg="[DENUNCIA] tipo="+type+" id="+row.target_id+" autor="+(ownerId||"")+" motivo="+reason+(comment?" comentario: "+comment:"");
    var f=await sb.from("feedback").insert({user_id:SOCIAL.user.id,message:msg.slice(0,2000),context:"content_report"});
    if(f.error){if(btn){btn.disabled=false;btn.textContent="Enviar denuncia";}showToast("No se pudo enviar la denuncia. Inténtalo de nuevo");return;}
  }
  openModal('<h3>Gracias, lo revisaremos</h3><div class="sub">Hemos recibido tu denuncia. Si no quieres seguir viendo lo que publica '+escapeHTML(name||"esta persona")+', también puedes bloquear su cuenta.</div>'+
    (isBlocked(ownerId)?'':'<button class="btn danger" id="repBlk" style="margin-bottom:10px">🚫 Bloquear a '+escapeHTML(name||"este usuario")+'</button>')+
    '<button class="btn ghost" onclick="closeModal()">Cerrar</button>',function(){
    if($("repBlk"))$("repBlk").addEventListener("click",function(){bloquearUsuario(ownerId,name);});
  });
}
async function bloquearUsuario(id,name){
  if(ugcNeedLogin()||!id)return;
  if(id===SOCIAL.user.id){showToast("No puedes bloquearte a ti");return;}
  if(!confirm("¿Bloquear a "+(name||"este usuario")+"? Dejaréis de ser amigos: no verá dónde estudias, tus sesiones ni tus exámenes. Tú dejarás de ver sus publicaciones, comentarios, sesiones, ranking y ubicación. Puedes desbloquearlo en Ajustes."))return;
  SOCIAL.blocked[id]={name:name||"",pend:true};blocksSave();
  closeModal();applyBlocks();
  showToast("Has bloqueado a "+(name||"este usuario"));
  var sb=socialClient(); if(!sb)return;
  var r=await sb.from("user_blocks").insert({blocker_id:SOCIAL.user.id,blocked_id:id});
  if((!r.error||r.error.code==="23505")&&SOCIAL.blocked[id]){delete SOCIAL.blocked[id].pend;blocksSave();}
  await cortarAmistad(id);
}
// Bloquear también rompe la amistad (y las solicitudes): el bloqueo solo filtra lo que ves tú, y mientras
// la amistad siguiera aceptada, el bloqueado seguía viendo tu biblioteca y tus sesiones (probador 28-12, historia 3).
async function cortarAmistad(id,sinRefrescar){
  var sb=socialClient(); if(!sb||!SOCIAL.user||!id)return;
  var me=SOCIAL.user.id;
  await sb.from("friendships").delete().eq("requester_id",me).eq("addressee_id",id);
  await sb.from("friendships").delete().eq("requester_id",id).eq("addressee_id",me);
  if(!sinRefrescar&&typeof socialRefreshAll==="function")socialRefreshAll();
}
async function desbloquearUsuario(id){
  if(!SOCIAL.user||!SOCIAL.blocked[id])return;
  var sb=socialClient();
  if(sb){
    var r=await sb.from("user_blocks").delete().eq("blocker_id",SOCIAL.user.id).eq("blocked_id",id);
    if(r.error&&!tableMissing(r,"user_blocks")&&!SOCIAL.blocked[id].pend){showToast("No se pudo desbloquear");return;}
  }
  var n=SOCIAL.blocked[id].name;
  delete SOCIAL.blocked[id];blocksSave();
  applyBlocks();abrirBloqueados();
  showToast("Has desbloqueado a "+(n||"este usuario"));
}
function abrirBloqueados(){
  if(!SOCIAL.user){showToast("Inicia sesión con la cuenta en la nube para gestionar bloqueos");return;}
  var ids=Object.keys(SOCIAL.blocked||{});
  var lista=ids.length?ids.map(function(id){var n=SOCIAL.blocked[id].name||"Usuario";
      return '<div class="friend-row"><div class="fav">'+socialInitial(n)+'</div><div class="fi"><b>'+escapeHTML(n)+'</b><small>Bloqueado</small></div><div class="factions"><button class="okbtn" onclick="desbloquearUsuario('+jsArg(id)+')">Desbloquear</button></div></div>';}).join("")
    :'<div class="empty-note">No has bloqueado a nadie</div>';
  openModal('<h3>Usuarios bloqueados</h3><div class="sub">No ves su contenido (blog, comentarios, sesiones, ranking ni ubicación). Para bloquear a alguien usa el botón ⋯ junto a lo que publica.</div><div id="blockedList">'+lista+'</div>'+
    '<button class="btn ghost" style="margin-top:12px" onclick="closeModal()">Cerrar</button>');
}
/* ----- Blog de lecturas: publicar ----- */
async function postBlog(){
  var sb=socialClient(); if(!sb||!SOCIAL.user){showToast("Configura Supabase e inicia sesión para publicar");return;}
  var book=$("blogBook").value.trim(), comment=$("blogComment").value.trim();
  if(!book||!comment){showToast("Pon el libro y tu comentario");return;}
  var name=(SOCIAL.profile&&SOCIAL.profile.name)||CURRENT.split("@")[0];
  var ins=await sb.from("book_posts").insert({user_id:SOCIAL.user.id,author_name:name,book_title:book,comment:comment});
  if(ins.error){showToast("No se pudo publicar: "+ins.error.message);return;}
  $("blogBook").value="";$("blogComment").value="";
  if(DATA&&!DATA.badges.first_post){DATA.badges.first_post=new Date().toISOString();saveUserData();}
  showToast("Publicado");renderBlog();
}
/* ----- Sugerencias, nombre y borrar cuenta ----- */
function enviarSugerencia(sobre){
  openModal('<h3>¿Qué mejorarías?</h3><div class="sub">Cuéntanos un error, una idea o una biblioteca con datos mal. Lo leemos todo.</div>'+
    '<div class="field"><textarea id="fbText" rows="5" maxlength="2000" style="width:100%;padding:11px 13px;border-radius:var(--r-m);border:1px solid rgba(148,163,184,.4);font:inherit" placeholder="Ej: el horario de Iturrama ha cambiado…">'+(sobre?escapeHTML("Sobre «"+sobre+"»: "):"")+'</textarea></div>'+
    '<button class="btn" id="fbSend">Enviar</button>',function(){
    $("fbSend").addEventListener("click",async function(){
      var t=$("fbText").value.trim(); if(!t){showToast("Escribe algo primero");return;}
      var sb=socialClient();
      if(!sb||!SOCIAL.user){showToast("Necesitas iniciar sesión con la cuenta en la nube para enviarla");return;}
      var r=await sb.from("feedback").insert({user_id:SOCIAL.user.id,message:t.slice(0,2000),context:navigator.userAgent.slice(0,200)});
      if(r.error){showToast("No se pudo enviar: "+r.error.message);return;}
      closeModal();showToast("¡Gracias! Sugerencia enviada");
    });
  });
}
async function cambiarNombre(){
  var users=Brain.getUsers(), actual=(users[CURRENT]&&users[CURRENT].name)||"";
  var n=(prompt("Tu nombre (lo verán tus amigos)",actual)||"").trim().slice(0,40);
  if(!n||n===actual)return;
  if(users[CURRENT]){users[CURRENT].name=n;Brain.saveUsers(users);}
  var sb=socialClient();
  if(sb&&SOCIAL.user){var r=await sb.from("profiles").update({name:n}).eq("id",SOCIAL.user.id).select("id,name,friend_code").single();
    if(r.error){showToast("No se pudo guardar en la nube");return;} SOCIAL.profile=r.data;}
  $("profName").textContent=n;$("profAvatar").textContent=n.charAt(0).toUpperCase();
  showToast("Nombre actualizado");
}
// Borra la cuenta en la nube (función delete_my_account del SQL) y todos los datos de este dispositivo.
async function deleteAccount(){
  if(!confirm("Se borrarán tu cuenta, tus sesiones, amigos y todo lo que hayas compartido. No se puede deshacer. ¿Continuar?"))return;
  var email=CURRENT, sb=socialClient();
  if(sb&&SOCIAL.user){
    var r=await sb.rpc("delete_my_account");
    if(r.error){showToast("No se pudo borrar la cuenta en la nube: "+r.error.message);return;}
  }
  if(studyTimer.running)stopStudy(true);
  try{localStorage.removeItem(userKey(email));var users=Brain.getUsers();delete users[email];Brain.saveUsers(users);}catch(e){}
  logout();
  showToast("Tu cuenta y tus datos se han eliminado");
}
/* ----- Compartir mi semana (imagen 1080×1350) ----- */
function minutosSemanaPorDia(){
  var now=new Date(),monday=new Date(now);monday.setDate(now.getDate()-((now.getDay()+6)%7));monday.setHours(0,0,0,0);
  var mins=[0,0,0,0,0,0,0],subj={},n=0;
  DATA.sessions.forEach(function(s){var diff=Math.round((new Date(s.date+"T00:00:00")-monday)/86400000);
    if(diff>=0&&diff<7){mins[diff]+=s.min;n++;if(s.subject)subj[s.subject]=(subj[s.subject]||0)+s.min;}});
  if(studyTimer.running){var d=Math.round((new Date(ymd()+"T00:00:00")-monday)/86400000);if(d>=0&&d<7)mins[d]+=elapsedMin();}
  var top=null,tm=0;for(var k in subj)if(subj[k]>tm){tm=subj[k];top=k;}
  return {mins:mins,sesiones:n,top:top};
}
/* «📤 Compartir mi semana» del perfil (#btnShareWeek) o con el botón como `origen`. Desde #btnShareWeek llega el
   evento del click a través del stub de app.js, ya despachado (currentTarget es null): el botón sale de su target.
   Mismo camino que sesión y bosque: conCandado (disabled + aria-busy, «✓ Compartida»/«✓ Guardada» 2 s y aria-live)
   y compartirLienzo (si la hoja falla sin ser AbortError, descarga con «No se pudo abrir compartir · imagen guardada»). */
function compartirSemana(origen){
  var w=minutosSemanaPorDia(), total=w.mins.reduce(function(a,b){return a+b;},0);
  if(!total){showToast("Aún no has estudiado esta semana: ¡empieza una sesión!");return Promise.resolve(false);}
  var b=origen&&origen.target&&origen.target.closest?origen.currentTarget||origen.target.closest("button"):origen;
  return conCandado(b,async function(){
  var W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
  var grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,"#6c5ce7");grad.addColorStop(1,"#00b4c5");g.fillStyle=grad;g.fillRect(0,0,W,H);
  g.fillStyle="rgba(255,255,255,.85)";g.font="700 40px system-ui,sans-serif";g.fillText("MI SEMANA DE ESTUDIO",80,140);
  g.fillStyle="#fff";g.font="800 190px system-ui,sans-serif";g.fillText(Math.floor(total/60)+"h "+(total%60)+"m",72,340);
  g.font="600 44px system-ui,sans-serif";g.fillStyle="rgba(255,255,255,.9)";
  var lineas=[w.sesiones+" sesiones","🔥 racha de "+streakDays()+(streakDays()===1?" día":" días")];if(w.top)lineas.push("📚 sobre todo "+w.top);
  lineas.forEach(function(t,k){g.fillText(t,80,430+k*64);});
  var max=Math.max(60,Math.max.apply(null,w.mins)),bx=80,bw=(W-160)/7,base=1130,alto=420,dias=["L","M","X","J","V","S","D"];
  w.mins.forEach(function(m,k){var h=Math.max(8,m/max*alto);g.fillStyle=m?"#fff":"rgba(255,255,255,.3)";
    var x=bx+k*bw+bw*.18,ww=bw*.64;g.beginPath();if(g.roundRect)g.roundRect(x,base-h,ww,h,18);else g.rect(x,base-h,ww,h);g.fill();
    g.fillStyle="rgba(255,255,255,.9)";g.font="700 36px system-ui,sans-serif";g.textAlign="center";g.fillText(dias[k],x+ww/2,base+56);g.textAlign="left";});
  g.fillStyle="#fff";g.font="800 40px system-ui,sans-serif";g.fillText("bibliomapa.es",80,H-80);
  var motivo=await compartirLienzo(c,"mi-semana.png","Mi semana de estudio 📚 "+hMin(total)+" · bibliomapa.es");
  // «📸 Ayer compartiste tu semana de…» de la bienvenida de mañana (tipo "semana", min = total semanal): solo si se
  // compartió o descargó, nunca al cancelar. También vale para la vuelta («Dos días seguidos plantando y compartiendo»)
  if(motivo){DATA.ultimaCompartida={fecha:ymd(),min:total,tipo:"semana"};contarCompartida("semana");saveUserData();}
  return motivo;
  });
}
/* ----- Reportar o confirmar un horario ----- */
var HR_DIAS_LARGOS=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
function invitarSesionHorario(){
  openModal('<h3>Inicia sesión para avisar</h3><div class="sub">Para confirmar o reportar un horario necesitas una cuenta (gratis y opcional). Así evitamos avisos falsos.</div>'+
    '<div style="display:flex;gap:8px"><button class="btn sm" style="flex:1" onclick="closeModal();abrirLogin(\'login\')">Iniciar sesión</button>'+
    '<button class="btn sm ghost" style="flex:1" onclick="closeModal();abrirLogin(\'reg\')">Crear cuenta</button></div>');
}
// ¿La tabla aún no existe en Supabase? (SQL sin ejecutar). Entonces el aviso va al buzón feedback.
function hrSinTabla(err){var m=String((err&&(err.message||err.code))||"");return /horario_reportes|42P01|PGRST205|does not exist|schema cache/i.test(m);}
var HR_TIPOS={horario_distinto:"El horario es distinto",cerrado_temporal:"Cerrada temporalmente",festivo:"Festivo (cierra o cambia ese día)",otro:"Otro"};
async function guardarReporteHorario(b,tipo,dia,comentario){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return {error:{message:"Sin sesión"}};
  var row={bib_nombre:b.nombre.slice(0,200),tipo:tipo,user_id:SOCIAL.user.id};
  if(dia!=null)row.dia=dia; if(comentario)row.comentario=comentario.slice(0,500);
  var r=await sb.from("horario_reportes").insert(row);
  if(r.error&&hrSinTabla(r.error)){
    var msg="[Horario] "+b.nombre+" · "+(tipo==="correcto"?"Sigue siendo correcto":HR_TIPOS[tipo]||tipo)+
      (dia!=null?" · "+HR_DIAS_LARGOS[dia]:"")+(comentario?" · "+comentario.slice(0,500):"");
    r=await sb.from("feedback").insert({user_id:SOCIAL.user.id,message:msg.slice(0,2000),context:"horario_reportes"});
  }
  return r;
}
async function confirmarHorario(i){
  var b=BIBLIOTECAS[i]; if(!SOCIAL.user||!socialClient()){invitarSesionHorario();return;}
  var hechas=loadJSON("bpna_hr_conf",{}), ya=hechas[b.nombre];
  if(ya&&Date.now()-ya<90*86400000){showToast("Ya lo confirmaste hace poco. ¡Gracias!");return;}
  var r=await guardarReporteHorario(b,"correcto",null,"");
  if(r.error){showToast("No se pudo guardar: "+r.error.message);return;}
  hechas[b.nombre]=Date.now();saveJSON("bpna_hr_conf",hechas);
  showToast("¡Gracias! Confirmación guardada");pintarConfirmaciones(b.nombre);
}
function reportarHorario(i){
  var b=BIBLIOTECAS[i]; if(!SOCIAL.user||!socialClient()){invitarSesionHorario();return;}
  var tipos=Object.keys(HR_TIPOS).map(function(k){return '<option value="'+k+'">'+escapeHTML(HR_TIPOS[k])+'</option>';}).join("");
  var dias='<option value="">Cualquier día / no aplica</option>'+[1,2,3,4,5,6,0].map(function(d){return '<option value="'+d+'">'+HR_DIAS_LARGOS[d]+'</option>';}).join("");
  openModal('<h3>Reportar horario incorrecto</h3><div class="sub">'+escapeHTML(b.nombre)+'</div>'+
    '<div class="field"><label for="hrTipo">¿Qué pasa?</label><select id="hrTipo">'+tipos+'</select></div>'+
    '<div class="field"><label for="hrDia">Día (opcional)</label><select id="hrDia">'+dias+'</select></div>'+
    '<div class="field"><label for="hrCom">Comentario (opcional)</label><textarea id="hrCom" rows="3" maxlength="500" style="width:100%;padding:11px 13px;border-radius:var(--r-m);border:1px solid rgba(148,163,184,.4);font:inherit;background:rgba(var(--blanco),.7);color:var(--texto)" placeholder="Ej: los sábados ya abre de 10:00 a 14:00"></textarea>'+
    '<div style="font-size:var(--fs-xs);color:var(--suave);text-align:right" id="hrCnt">0/500</div></div>'+
    '<button class="btn" id="hrSend">Enviar reporte</button>',function(){
    $("hrCom").addEventListener("input",function(){$("hrCnt").textContent=this.value.length+"/500";});
    $("hrSend").addEventListener("click",async function(){
      var btn=this; btn.disabled=true;
      var dv=$("hrDia").value, r=await guardarReporteHorario(b,$("hrTipo").value,dv===""?null:+dv,$("hrCom").value.trim());
      btn.disabled=false;
      if(r.error){showToast("No se pudo enviar: "+r.error.message);return;}
      closeModal();showToast("¡Gracias! Lo revisaremos");
    });
  });
}
/* ----- Meta semanal ----- */
function openGoalModal(){
  var cur=DATA.goalMin, period=DATA.goalPeriod||"day";
  openModal('<h3>Meta de estudio</h3><div class="sub">¿Cuántas horas quieres estudiar?</div>'+
    '<div class="seg" id="goalPeriodSeg"><button data-p="day" class="'+(period==="day"?"on":"")+'">Al día</button><button data-p="week" class="'+(period==="week"?"on":"")+'">A la semana</button></div>'+
    '<div class="field"><label>Horas</label><input type="number" id="goalH" min="0" max="80" step="0.5" value="'+(cur/60)+'"></div>'+
    '<button class="btn" id="goalSave">Guardar meta</button>',
    function(){
      var selPeriod=period;
      document.querySelectorAll("#goalPeriodSeg button").forEach(function(b){b.addEventListener("click",function(){
        document.querySelectorAll("#goalPeriodSeg button").forEach(function(x){x.classList.remove("on");});
        b.classList.add("on");selPeriod=b.dataset.p;});});
      $("goalSave").addEventListener("click",function(){
        var v=parseFloat($("goalH").value)||0;DATA.goalMin=Math.max(30,Math.round(v*60));DATA.goalPeriod=selPeriod;DATA.goalCustom=true;saveUserData();closeModal();renderStudy();
      });
    });
}
/* ----- Préstamos y eventos: ventanas de añadir ----- */
function openLoanModal(){
  var opts=BIBLIOTECAS.map(function(b){return '<option value="'+escapeHTML(b.nombre)+'">'+escapeHTML(b.nombre)+'</option>';}).join("");
  var defDue=new Date();defDue.setDate(defDue.getDate()+21);
  openModal('<h3>Nuevo préstamo</h3><div class="sub">Registra un libro que has cogido prestado</div>'+
    '<div class="field"><label>Título del libro</label><input type="text" id="lnTitle" placeholder="Ej: Cien años de soledad"></div>'+
    '<div class="field"><label>Biblioteca</label><select id="lnBib">'+opts+'</select></div>'+
    '<div class="field"><label>Fecha de devolución</label><input type="date" id="lnDue" value="'+ymd(defDue)+'"></div>'+
    '<button class="btn" id="lnAdd">Guardar préstamo</button>',
    function(){ $("lnAdd").addEventListener("click",function(){
      var t=$("lnTitle").value.trim();if(!t)return;
      DATA.loans.push({title:t,bib:$("lnBib").value,due:$("lnDue").value,returned:false});
      saveUserData();closeModal();renderProfile();
    });});
}
function openEventModal(){
  var tipos=TIPOS_EVT.map(function(t,i){return '<button data-t="'+t.v+'"'+(i===0?' class="on"':'')+'>'+t.l+'</button>';}).join("");
  var hoy=ymd();
  openModal('<h3>Añadir evento</h3><div class="sub">Guárdalo en tu agenda. Aparecerá también en tu calendario y tus avisos.</div>'+
    '<div class="seg" id="evtType" style="flex-wrap:wrap">'+tipos+'</div>'+
    '<div class="field"><label>Título</label><input type="text" id="evtTitle" placeholder="Ej: Conferencia sobre IA y sociedad"></div>'+
    '<div class="field"><label>Fecha</label><input type="date" id="evtDate" value="'+hoy+'"></div>'+
    '<div class="field"><label>Hora (opcional)</label><input type="time" id="evtTime"></div>'+
    '<div class="field"><label>Lugar (opcional)</label><input type="text" id="evtPlace" placeholder="Ej: Aula Magna UPNA"></div>'+
    '<div class="field"><label>Enlace (opcional)</label><input type="url" id="evtUrl" placeholder="https://…"></div>'+
    '<label style="display:flex;align-items:center;gap:9px;margin:-2px 0 14px;font-size:var(--fs-m);color:var(--suave);font-weight:700"><input type="checkbox" id="evtShare"> Compartir con mis amigos aceptados</label>'+
    '<button class="btn" id="evtSave">Guardar evento</button>',
    function(){
      var selType="charla";
      document.querySelectorAll("#evtType button").forEach(function(b){b.addEventListener("click",function(){
        document.querySelectorAll("#evtType button").forEach(function(x){x.classList.remove("on");});
        b.classList.add("on");selType=b.dataset.t;
        // pintar el botón activo con color del tipo
      });});
      $("evtSave").addEventListener("click",function(){
        var t=$("evtTitle").value.trim();if(!t){showToast("Pon un título");return;}
        var fecha=$("evtDate").value;if(!fecha){showToast("Pon una fecha");return;}
        var ev={id:"e"+Date.now()+Math.floor(Math.random()*1000),title:t,type:selType,date:fecha,
          time:$("evtTime").value,place:$("evtPlace").value.trim(),url:$("evtUrl").value.trim()};
        if(!DATA.acadEvents)DATA.acadEvents=[];
        DATA.acadEvents.push(ev);
        anadirEventoCalendario(ev);
        if($("evtShare")&&$("evtShare").checked)socialShareEvent(ev);
        saveUserData();closeModal();renderEvents();renderCal();actualizarBadge();
        showToast("Evento guardado");
      });
    });
}
/* ----- Avisos: la ventana de la campana ----- */
function abrirAvisos(){
  var avisos=calcularAvisos();
  var inner="";
  if(!avisos.length){inner='<div class="empty-note">No tienes avisos pendientes. ¡Todo al día!</div>';}
  else{avisos.forEach(function(a,idx){
    inner+='<div class="notif-item '+a.type+'"'+(a.type==="friend"?' style="cursor:pointer" data-friend="1"':'')+'><div class="nicon">'+a.icon+'</div><div class="ntxt"><b>'+escapeHTML(a.title)+'</b><small>'+escapeHTML(a.sub)+'</small></div></div>';
  });}
  var permTxt = ("Notification" in window && Notification.permission==="granted")?
    '<div style="font-size:var(--fs-xs);color:var(--suave);text-align:center;margin-top:6px">Las notificaciones del navegador están activas ✓</div>':
    '<button class="btn sm ghost" id="avisoPerm" style="margin-top:10px">Activar notificaciones del navegador</button>';
  openModal('<h3>Avisos</h3><div class="sub">Exámenes, tareas, préstamos, solicitudes de amistad y cierres próximos</div>'+inner+permTxt,
    function(){
      var p=$("avisoPerm"); if(p)p.addEventListener("click",pedirPermisoNotif);
      document.querySelectorAll('[data-friend="1"]').forEach(function(el){
        el.addEventListener("click",function(){closeModal();goView("profile");});
      });
    });
}
/* ----- Tarjetas para stories con canvas (1080×1920) ----- */
function svgLiteral(svg){
  var cs=getComputedStyle(document.documentElement);
  return svg.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ').replace(/var\((--[\w-]+)\)/g,function(m,v){return cs.getPropertyValue(v).trim()||"#22c55e";});
}
function cargarSVG(svg){return new Promise(function(res){var im=new Image();im.onload=function(){res(im);};im.onerror=function(){res(null);};im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svgLiteral(svg));});}
function lienzoStory(){
  var W=1080,H=1920,c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
  var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#5b4bd6");gr.addColorStop(.55,"#a21caf");gr.addColorStop(1,"#f59e0b");g.fillStyle=gr;g.fillRect(0,0,W,H);
  return {c:c,g:g,W:W,H:H};
}
function textoC(g,t,x,y,font,color){g.font=font;g.fillStyle=color||"#fff";g.textAlign="center";g.fillText(t,x,y,980);g.textAlign="left";}
/* Devuelve el motivo: "hoja" si se compartió con la hoja del sistema (navigator.share), "descarga" si se guardó
   la imagen, false si se canceló la hoja (AbortError). Si la hoja falla por otra cosa (p. ej. NotAllowedError
   porque el gesto del usuario caducó mientras se dibujaba), no se pierde la imagen: se descarga con aviso suave. */
async function compartirLienzo(c,nombre,texto){
  var blob=await new Promise(function(r){c.toBlob(r,"image/png");});
  var file=new File([blob],nombre,{type:"image/png"}),fallo=false;
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Bibliomapa",text:texto});return "hoja";}}
  catch(e){if(e&&e.name==="AbortError")return false;fallo=true;}
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();a.remove();
  showToast(fallo?"No se pudo abrir compartir · imagen guardada 📸":"Imagen guardada 📸 Súbela a tus stories");
  return "descarga";
}
async function dibujarBosque(g,ses,x0,y0,ancho,alto){
  // suelo
  g.fillStyle="rgba(255,255,255,.16)";g.beginPath();g.roundRect?g.roundRect(x0,y0,ancho,alto,40):g.rect(x0,y0,ancho,alto);g.fill();
  g.fillStyle="#4ade80";g.fillRect(x0,y0+alto-36,ancho,36);
  var lista=ses.slice(-40), filas=lista.length>14?3:lista.length>4?2:1, porFila=Math.ceil(lista.length/filas)||1, altoFila=(alto-60)/filas;
  for(var f=0;f<filas;f++){
    var trozo=lista.slice(f*porFila,(f+1)*porFila), base=y0+alto-36-(filas-1-f)*altoFila;
    var imgs=await Promise.all(trozo.map(function(s){return cargarSVG(arbolSVG(s.min,s.focus==="withered",s.subject||s.id,null,s.esp));}));
    // escala para llenar la fila sin salirse: por alto (el árbol más alto) y por ancho (la suma)
    var maxH=Math.max.apply(null,trozo.map(function(s){return alturaArbol(s.min);})), sumW=trozo.reduce(function(a,s){return a+alturaArbol(s.min)*0.66;},0);
    var esc=Math.min((altoFila-30)/maxH,(ancho-60)/sumW,6);
    var anchos=imgs.map(function(im,k){return im?alturaArbol(trozo[k].min)*0.66*esc:0;}), total=anchos.reduce(function(a,b){return a+b;},0);
    var x=x0+(ancho-total)/2;
    imgs.forEach(function(im,k){if(!im)return;var h=alturaArbol(trozo[k].min)*esc,w=anchos[k];g.drawImage(im,x,base-h,w,h);x+=w;});
  }
}
/* Imagen del bosque de un periodo (por defecto el de la pestaña: FOREST_PERIOD). `origen` es el botón 📸 que
   la lanzó («📸 Compartir» del bosque, «Comparte tu día», «Compartir mi semana»): mismo candado que la sesión.
   Devuelve true si se compartió o descargó (y guarda DATA.ultimaCompartida tipo "bosque"), false si no; el motivo
   ("hoja"/"descarga") lo usa conCandado para que el botón diga «✓ Compartida» o «✓ Guardada». */
async function compartirBosque(origen,periodo){
  var per=periodo||FOREST_PERIOD,ses=sesionesPeriodo(DATA.sessions,per==="all"?"month":per);
  if(!ses.length){showToast("Planta algún árbol primero 🌱");return false;}
  return conCandado(origen,async function(){
    showToast("Preparando tu imagen…");
    var L=lienzoStory(),g=L.g,W=L.W,vivos=ses.filter(function(s){return s.focus!=="withered";}).length,min=ses.reduce(function(a,s){return a+s.min;},0);
    var P={day:"HOY",week:"ESTA SEMANA",month:"ESTE MES",all:"ESTE MES",lastweek:"MI SEMANA"}[per];
    textoC(g,"MI BOSQUE · "+P,W/2,190,"800 44px system-ui,sans-serif","rgba(255,255,255,.85)");
    textoC(g,hMin(min),W/2,370,"800 190px system-ui,sans-serif");
    var rd=streakDays();textoC(g,"🌳 "+vivos+(vivos===1?" árbol":" árboles")+"   🔥 "+rd+(rd===1?" día":" días"),W/2,470,"700 56px system-ui,sans-serif");
    await dibujarBosque(g,ses,70,560,W-140,1000);
    textoC(g,"Planta tu bosque estudiando",W/2,1700,"600 48px system-ui,sans-serif","rgba(255,255,255,.9)");
    textoC(g,"bibliomapa.es",W/2,1790,"800 64px system-ui,sans-serif");
    var motivo=await compartirLienzo(L.c,"mi-bosque.png","Mi bosque de estudio 🌳 "+hMin(min)+" · bibliomapa.es");
    if(motivo){DATA.ultimaCompartida={fecha:ymd(),min:min,tipo:"bosque"};contarCompartida("bosque");saveUserData();}
    return motivo;
  });
}
/* Tarjeta de una sesión (1080×1920, mismo lienzo y letra que la del bosque). Solo datos de la propia
   sesión: minutos, biblioteca, asignatura, árbol y especie (si quedó sano), racha y fecha. Sin red. */
async function dibujarSesionStory(s,titulo){
  var L=lienzoStory(),g=L.g,W=L.W,sano=s.focus==="ok",rd=rachaHasta(s.date||ymd());
  var f=new Date((s.date||ymd())+"T12:00:00").toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"});
  textoC(g,titulo||"SESIÓN DE ESTUDIO",W/2,190,"800 44px system-ui,sans-serif","rgba(255,255,255,.85)");
  textoC(g,f.charAt(0).toUpperCase()+f.slice(1),W/2,265,"600 44px system-ui,sans-serif","rgba(255,255,255,.85)");
  var im=sano?await cargarSVG(arbolSVG(s.min,false,s.subject||s.id,null,s.esp)):null;
  if(im)g.drawImage(im,W/2-260,330,520,788);else textoC(g,"📚",W/2,900,"400 380px system-ui,sans-serif");
  textoC(g,hMin(s.min),W/2,1290,"800 200px system-ui,sans-serif");
  var lugar=s.bib&&s.bib!==NO_BIB?cortoNombre(s.bib):"";
  textoC(g,(lugar?"📍 "+lugar:"")+(s.subject?(lugar?"  ·  ":"")+"📚 "+s.subject:""),W/2,1390,"700 50px system-ui,sans-serif");
  if(sano){var e=especieDe(s.esp);textoC(g,e.icon+" "+ETAPAS_ARBOL[etapaArbol(s.min)][1]+(e.id!=="roble"?" · "+e.nombre:"")+" en mi bosque",W/2,1480,"700 50px system-ui,sans-serif");}
  lineasCierreStory(sano,rd,vueltaEnStory(s)).forEach(function(l){textoC(g,l.t,W/2,l.y,l.font);});
  textoC(g,"bibliomapa.es",W/2,1790,"800 64px system-ui,sans-serif");
  return L.c;
}
/* Líneas bajo el árbol/especie de la imagen de una sesión, en orden y sin solaparse: «🔥 Racha de N días» (si hay
   racha) y debajo «2 días seguidos 🌳» (si esta sesión ganó la vuelta, ver vueltaEnStory). Empiezan en 1570 con
   árbol sano (la especie va en 1480) y en 1480 sin él; de 90 en 90 px, la última como mucho en 1660, lejos de
   «bibliomapa.es» (1790). Pura: devuelve [{t,y,font}] y la usa dibujarSesionStory. */
function lineasCierreStory(sano,rd,vuelta){
  var y=sano?1570:1480,L=[];
  if(rd){L.push({t:"🔥 Racha de "+rd+(rd===1?" día":" días"),y:y,font:"700 56px system-ui,sans-serif"});y+=90;}
  if(vuelta)L.push({t:"2 días seguidos 🌳",y:y,font:"700 50px system-ui,sans-serif"});
  return L;
}
/* ¿Lleva la imagen de esta sesión «2 días seguidos 🌳»? Solo sesiones de hoy y solo si hoy salió la vuelta
   «🌳 Dos días seguidos plantando y compartiendo» (DATA.ultimaCompartida.vuelta===ymd()). Si en esta visita se
   sabe qué sesión la ganó (VUELTA_SES, la apunta vueltaCompHTML), solo esa: así un segundo 📸 de la misma «Sesión
   terminada» la conserva aunque el primero ya reescribiera DATA.ultimaCompartida, y otra sesión de hoy no la toma. */
function vueltaEnStory(s){
  var hoy=ymd(),C=DATA&&DATA.ultimaCompartida;
  if(!s||s.date!==hoy)return false;
  if(VUELTA_SES&&VUELTA_SES.fecha===hoy)return VUELTA_SES.id===s.id;
  return !!(C&&C.vuelta===hoy);
}
/* Racha que había el día de esa sesión: días seguidos con estudio (o comodín usado) que acaban en esa
   fecha. Es la misma cuenta que streakDays() pero mirando hacia atrás desde ese día, así una sesión
   pasada no presume de la racha de hoy. Si ese día no hay sesión registrada, 0 (y no se pinta). */
function rachaHasta(fecha){
  var dias={};DATA.sessions.forEach(function(s){dias[s.date]=1;});(DATA.usedFreezeDates||[]).forEach(function(d){dias[d]=1;});
  if(fecha===ymd())return streakDays();
  var n=0,d=new Date(fecha+"T12:00:00");while(dias[ymd(d)]){n++;d.setDate(d.getDate()-1);}
  return n;
}
/* id de la sesión (texto) o, en sesiones antiguas sin id, su posición en DATA.sessions (número):
   lo usan «Sesión terminada» (#sessShare) y el 📸 de cada fila del historial de Estudio. `titulo` opcional
   sustituye «SESIÓN DE ESTUDIO» (TIT_MEJOR desde #btnShareBest y el Wrapped) y el texto de compartir.
   `origen` es el botón 📸 que lo lanzó (si no llega, el del evento en curso); ver conCandado. */
async function compartirSesionStory(id,titulo,origen){
  var s=typeof id==="number"?DATA.sessions[id]:DATA.sessions.filter(function(x){return x.id===id;})[0]; if(!s)return false;
  var ob=origen||(window.event&&window.event.currentTarget),tipo=ob&&ob.classList&&ob.classList.contains("feed-share")?"hist":"sesion";
  return conCandado(origen,async function(){
    showToast("Preparando tu imagen…");
    var motivo=await compartirLienzo(await dibujarSesionStory(s,titulo),"mi-sesion.png",(titulo?titulo+": ":"He estudiado ")+hMin(s.min)+" 📚 bibliomapa.es");
    // «📸 Ayer compartiste…» de la bienvenida de mañana: si se compartió o se descargó (la descarga es para subirla
    // a stories, así que también cuenta), nunca al cancelar
    if(motivo){DATA.ultimaCompartida={fecha:ymd(),min:s.min};contarCompartida(tipo);saveUserData();}
    return motivo;
  });
}
/* Contador local de imágenes 📸 creadas con éxito (hoja o descarga; nunca al cancelar ni si falla el dibujo):
   DATA.compartidas={sesion,hist,bosque,semana}. sesion = «Sesión terminada» (#sessShare) y los «mejor sesión»
   (#btnShareBest, Wrapped); hist = el 📸 de cada fila del historial (.feed-share); bosque = compartirBosque (bosque,
   historia del día, semana pasada del Wrapped); semana = «Compartir mi semana» del perfil. Solo cifras, sin red: se
   guarda con el resto de DATA (saveUserData lo llama quien cuenta). Datos antiguos sin el campo empiezan en 0. */
function contarCompartida(tipo){
  var c=DATA.compartidas;if(!c||typeof c!=="object"||Array.isArray(c))c=DATA.compartidas={};
  c[tipo]=(+c[tipo]||0)+1;if(typeof renderCompartidas==="function")renderCompartidas();
}
/* Candado común de las imágenes para stories (sesión y bosque): mientras se dibuja y está abierta la hoja de
   compartir, el botón que lo lanzó queda disabled + aria-busy y cualquier otro toque se ignora, así un doble
   toque no genera dos imágenes ni abre la hoja dos veces. Se restaura siempre en el finally (también si se
   cancela la hoja o falla el dibujo, con aviso suave). fn devuelve el motivo ("hoja"/"descarga") o false; conCandado
   devuelve true/false (así compartirBosque y compartirSesionStory siguen siendo booleanas para quien las llama) y pasa
   el motivo a marcarCompartida. */
var compartiendoImagen=false;
async function conCandado(origen,fn){
  if(compartiendoImagen)return false;
  var b=origen||(window.event&&window.event.currentTarget);if(!(b&&b.tagName==="BUTTON"))b=null;
  compartiendoImagen=true;if(b){b.disabled=true;b.setAttribute("aria-busy","true");}
  var motivo=false;
  try{motivo=await fn();return !!motivo;}
  catch(e){motivo=false;showToast("No se pudo preparar la imagen. Prueba otra vez");return false;}
  finally{compartiendoImagen=false;var premio=motivo?premioCompartir(b):false;if(b){b.disabled=false;b.removeAttribute("aria-busy");if(motivo)marcarCompartida(b,motivo,premio);}}
}
/* +1 🌰 la primera vez al día que una imagen sale bien (hoja o descarga, nunca al cancelar): DATA.premioCompartir
   guarda el «hoy» local (ymd). Devuelve true si lo da; si ya se cobró hoy, false y nada cambia (sin avisos). La 🌰
   vuela del botón al marcador con la cola de siempre (encolarVuelo, que espera a que se cierre una ventana y con
   «reducir movimiento» solo pone la cifra); el botón lo marca un data-premio-vuelo hasta que acaba «✓ Compartida». */
function premioCompartir(b){
  var hoy=ymd();if(!DATA||DATA.premioCompartir===hoy)return false;
  DATA.premioCompartir=hoy;DATA.semillasPremio=(DATA.semillasPremio||0)+1;saveUserData();renderSemillas();
  document.querySelectorAll("[data-premio-vuelo]").forEach(function(x){x.removeAttribute("data-premio-vuelo");});
  if(b){b.setAttribute("data-premio-vuelo","");setTimeout(function(){b.removeAttribute("data-premio-vuelo");},COMPARTIDA_MS+4000);}
  encolarVuelo(1,b?"[data-premio-vuelo]":"");
  return true;
}
/* Premio pequeño al compartir: el botón de origen dice «✓ Compartida» (o «✓ Guardada» si el motivo es "descarga":
   no se abrió ninguna hoja, la imagen quedó en el dispositivo; solo «✓» en el 📸 cuadrado del historial)
   en verde (--ok-tx) 2 s y vuelve a su contenido exacto. Solo con motivo: si se cancela o falla, no cambia nada.
   El lector de pantalla lo oye por una región sr-solo aria-live="polite" (el texto del botón no basta: varios
   llevan aria-label, que tapa su contenido). Un segundo true durante esos 2 s no reescribe el texto guardado.
   Con `premio` (la 🌰 del día, premioCompartir) añade « · +1 🌰» (y « · +1 semilla» al aviso); el 📸 cuadrado sigue en «✓». */
var COMPARTIDA_MS=2000;
function marcarCompartida(b,motivo,premio){
  var guardada=motivo==="descarga",v=document.getElementById("avisoCompartida"),mas=premio?" · +1 🌰":"";
  if(!v){v=document.createElement("span");v.id="avisoCompartida";v.className="sr-solo";v.setAttribute("aria-live","polite");document.body.appendChild(v);}
  v.textContent="";setTimeout(function(){v.textContent=(guardada?"Imagen guardada":"Imagen compartida")+(premio?" · +1 semilla":"");},50);
  if(b.classList.contains("compartida"))return;
  var antes=b.innerHTML;b.classList.add("compartida");b.textContent=b.classList.contains("feed-share")?"✓":(guardada?"✓ Guardada":"✓ Compartida")+mas;
  setTimeout(function(){b.innerHTML=antes;b.classList.remove("compartida");},COMPARTIDA_MS);
}
async function compartirStoryDia(origen){
  var hoy=ymd(),ses=DATA.sessions.filter(function(s){return s.date===hoy;});
  if(!ses.length){showToast("Estudia un poco y comparte tu día 🌱");return false;}
  return compartirBosque(origen||(window.event&&window.event.currentTarget),"day");
}
/* ----- Resumen semanal tipo «Wrapped» ----- */
function abrirResumenSemanal(auto){
  var S=datosSemana(1), P=datosSemana(2);
  if(!S.ses.length){if(!auto)showToast("La semana pasada no hubo sesiones: ¡esta semana sí! 💪");return;}
  DATA.resumenVisto=semanaClave();saveUserData();
  var DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  var dif=P.min?Math.round((S.min-P.min)/P.min*100):null,b=mejorSesionSemana(S.ses);
  var slides=[
    {html:'<div class="sv-kicker">TU SEMANA</div><div class="sv-min">'+hMin(S.min)+'</div><div class="sv-where">estudiadas en '+S.dias+(S.dias===1?' día':' días')+'</div>'+
      (dif!==null?'<div class="sv-tag">'+(dif>=0?'📈 +'+dif+'% que la semana anterior':'Semana más tranquila ('+dif+'%) · ¡esta a por más! 💪')+'</div>':'<div class="sv-tag">✨ Tu primera semana con datos</div>'),ses:null},
    {html:'<div class="sv-tree">'+arbolSVG(Math.max(S.larga,1),false,"semana",170,DATA.especie)+'</div><div class="sv-min">'+S.vivos+(S.vivos===1?' árbol':' árboles')+'</div><div class="sv-where">'+(S.secos?'y '+S.secos+' marchito'+(S.secos===1?'':'s')+' 🥀':'¡ni uno marchito! 🏆')+'</div><div class="sv-hace">Tu sesión más larga: '+hMin(S.larga)+'</div>'+
      // 📸 esa misma sesión (solo si la más larga es sana: con árbol seco, mejorSesionSemana sería otra y no cuadraría)
      (b&&b.min===S.larga?'<button class="btn sm ghost btn-story sv-larga" aria-label="Compartir en stories tu sesión más larga de la semana pasada: '+hMin(b.min)+'" onclick="event.stopPropagation();pausarStory();compartirSesionStory('+(b.id?jsArg(b.id):DATA.sessions.indexOf(b))+',TIT_MEJOR,this)">📸 Compartir esta sesión</button>':''),ses:null}
  ];
  if(S.mejor)slides.push({html:'<div class="sv-kicker">TU MEJOR DÍA</div><div class="sv-min">'+DIAS[new Date(S.mejor+"T00:00:00").getDay()]+'</div><div class="sv-where">'+hMin(S.mejorMin)+' de estudio 🔥</div>',ses:null});
  if(S.top)slides.push({html:'<div class="sv-kicker">LO QUE MÁS ESTUDIASTE</div><div class="sv-min">📚 '+escapeHTML(S.top)+'</div><div class="sv-where">'+hMin(S.topMin)+' ('+Math.round(S.topMin/S.min*100)+'% de tu semana)</div>',ses:null});
  slides.push({html:'<div class="sv-kicker">NIVEL '+(nivelDe(horasTotales())+1)+' · '+escapeHTML(NIVELES[nivelDe(horasTotales())][1].toUpperCase())+'</div><div class="sv-min">🔥 '+streakDays()+'</div><div class="sv-where">'+(streakDays()===1?'día':'días')+' de racha · 🌰 '+semillas()+' semillas</div>'+
    '<div class="sv-acc"><button class="btn sm btn-story" onclick="compartirSemanaPasada(this)">📸 Compartir mi semana</button>'+
    (b?'<button class="btn sm ghost btn-story" id="svBest" aria-label="Compartir en stories tu mejor sesión de la semana pasada: '+hMin(b.min)+'" onclick="compartirSesionStory('+(b.id?jsArg(b.id):DATA.sessions.indexOf(b))+',TIT_MEJOR,this)">📸 Mi mejor sesión</button>':'')+'</div>',ses:null});
  mostrarStory("Tu semana",null,slides,"yo");
  if(auto)setTimeout(function(){confeti(60);},400);
}
function compartirSemanaPasada(origen){return compartirBosque(origen||(window.event&&window.event.currentTarget),"lastweek");}
/* ----- Bienvenida de la primera visita (3 pasos) ----- */
function onboarding(){
  DATA.onboarded=true;saveUserData(); // si cierra la ventana, no se vuelve a mostrar
  var PERFILES=[["uni","🎓 Estudio en la universidad"],["opositor","📘 Preparo oposiciones"],["bach","📝 Bachillerato o FP"],["otro","🙂 Otra cosa"]];
  function paso1(){
    openModal('<div class="ob-step">1 de 3</div><h3>¿Qué estudias?</h3><div class="sub">Así te recomendamos mejor dónde ir.</div><div class="pick-list">'+
      PERFILES.map(function(p){return '<button data-p="'+p[0]+'"><b>'+p[1]+'</b></button>';}).join("")+'</div>',function(){
      document.querySelectorAll(".pick-list button").forEach(function(b){b.addEventListener("click",function(){
        DATA.perfil=b.dataset.p;
        if(DATA.perfil==="opositor"&&!DATA.goalCustom){DATA.goalPeriod="week";DATA.goalMin=25*60;}
        saveUserData();paso2();});});
    });
  }
  // Paso 2: bibliotecas cerca de ti (con tu ubicación) o, sin ella, un buscador para toda España.
  function paso2(){
    var up=window.__userPos;
    var cerca=up?BIBLIOTECAS.map(function(b,i){return {i:i,d:distMetros(up.lat,up.lon,b.lat,b.lon)};}).filter(function(x){return x.d<15000;})
      .sort(function(a,b){return a.d-b.d;}).slice(0,40).map(function(x){return x.i;}):[];
    var opts=cerca.map(function(i){return '<option value="'+i+'">'+escapeHTML(cortoNombre(BIBLIOTECAS[i].nombre))+'</option>';}).join("");
    var todas=BIBLIOTECAS.map(function(b,i){return cerca.indexOf(i)===-1?'<option value="'+i+'">'+escapeHTML(cortoNombre(b.nombre))+'</option>':'';}).join("");
    openModal('<div class="ob-step">2 de 3</div><h3>¿Dónde sueles estudiar?</h3><div class="sub">La tendremos en cuenta al recomendarte y al empezar a estudiar.</div>'+
      (up?'':'<button class="btn ghost sm" id="obGeo" style="margin-bottom:10px">📍 Ver las que tengo cerca</button>')+
      '<div class="field"><select id="obBib" style="width:100%;padding:11px;border-radius:var(--r-m);border:1px solid rgba(148,163,184,.4);font:inherit"><option value="-1">Aún no lo sé</option>'+
      (opts?'<optgroup label="Cerca de ti">'+opts+'</optgroup><optgroup label="Resto de España">'+todas+'</optgroup>':'<optgroup label="Toda España">'+todas+'</optgroup>')+'</select></div>'+
      '<button class="btn" id="obNext">Siguiente</button>',function(){
      var g=$("obGeo");
      if(g)g.addEventListener("click",function(){
        if(!navigator.geolocation){showToast("Tu navegador no permite la ubicación");return;}
        g.textContent="Buscando…";
        navigator.geolocation.getCurrentPosition(function(p){window.__userPos={lat:p.coords.latitude,lon:p.coords.longitude};paso2();},
          function(){g.textContent="📍 Ver las que tengo cerca";showToast("No he podido saber tu ubicación: elige en la lista");},{timeout:8000,maximumAge:300000});
      });
      $("obNext").addEventListener("click",function(){
        var v=+$("obBib").value;DATA.habitualIdx=v>=0?v:null;
        // Universitarios de la UNAV o la UPNA: se afina la recomendación como antes (acceso restringido, exámenes).
        if(DATA.perfil==="uni"&&v>=0){if(esUNAV(BIBLIOTECAS[v]))DATA.perfil="unav";else if(esUPNA(BIBLIOTECAS[v]))DATA.perfil="upna";}
        saveUserData();paso3();});
    });
  }
  function paso3(){
    openModal('<div class="ob-step">3 de 3</div><h3>Estudia con tus amigos</h3><div class="sub">Verás dónde estudian, competiréis en horas y podréis crear salas de estudio. Mándales la app con tu código.</div>'+
      '<button class="btn" id="obInvite">📨 Invitar a amigos</button><button class="linkbtn" id="obDone" style="display:block;margin:14px auto 0">Empezar a usar la app</button>',function(){
      $("obInvite").addEventListener("click",invitarAmigos);
      $("obDone").addEventListener("click",function(){closeModal();renderNowCard();renderSubjects();});
    });
  }
  paso1();
}
/* ----- Sala de estudio en grupo: crear, unirse, salir y la sala activa ----- */
async function createStudyRoom(name){
  var sb=socialClient(); if(!sb||!SOCIAL.user){showToast("Necesitas Supabase configurado e iniciar sesión");return;}
  var ins=await sb.from("study_rooms").insert({owner_id:SOCIAL.user.id,name:(name||"").trim()||"Sala de estudio"}).select("*").single();
  if(ins.error){showToast("No se pudo crear la sala: "+ins.error.message);return;}
  SOCIAL.room={code:ins.data.code,name:ins.data.name};
  guardarSala();if(DATA&&!DATA.badges.first_room){DATA.badges.first_room=new Date().toISOString();saveUserData();}
  await socialHeartbeat();
  await loadRoomMembers();
  renderStudyRoom();
  showToast("Sala creada: "+ins.data.code);
}
async function joinStudyRoom(code){
  var sb=socialClient(); if(!sb||!SOCIAL.user){showToast("Necesitas Supabase configurado e iniciar sesión");return;}
  code=(code||"").trim().toUpperCase(); if(!code){showToast("Escribe un código de sala");return;}
  // join_study_room (SQL nuevo); si aún no existe, consulta directa como antes
  var r=await sb.rpc("join_study_room",{p_code:code});
  if(r.error){r=await sb.from("study_rooms").select("*").eq("code",code).maybeSingle();}
  else{r={data:(r.data&&r.data[0])||null};}
  if(r.error||!r.data){showToast("No encuentro esa sala");return;}
  SOCIAL.room={code:r.data.code,name:r.data.name};
  guardarSala();if(DATA&&!DATA.badges.first_room){DATA.badges.first_room=new Date().toISOString();saveUserData();}
  await socialHeartbeat();
  await loadRoomMembers();
  renderStudyRoom();
  showToast("Te uniste a "+r.data.name);
}
async function leaveStudyRoom(){
  SOCIAL.room=null;SOCIAL.roomMembers=[];guardarSala();
  await socialHeartbeat();
  renderStudyRoom();
  showToast("Has salido de la sala");
}
async function loadRoomMembers(){
  var sb=socialClient(); if(!sb||!SOCIAL.room){SOCIAL.roomMembers=[];return;}
  var cutoff=new Date(Date.now()-10*60000).toISOString();
  var res=await sb.from("presence").select("user_id,bib_index,started_at,updated_at").eq("room_code",SOCIAL.room.code).not("started_at","is",null).gte("updated_at",cutoff);
  if(res.error){SOCIAL.roomMembers=[];return;}
  var rows=res.data||[];
  var ids=rows.map(function(r){return r.user_id;});
  var names={};
  if(ids.length){var pr=await sb.from("profiles").select("id,name").in("id",ids); if(!pr.error)(pr.data||[]).forEach(function(p){names[p.id]=p.name;});}
  SOCIAL.roomMembers=rows.map(function(r){return {id:r.user_id,name:names[r.user_id]||"Alguien",bib_index:r.bib_index,started_at:r.started_at};})
    .sort(function(a,b){return new Date(a.started_at)-new Date(b.started_at);});
}
function elapsedSince(iso){
  var sec=Math.max(0,Math.floor((Date.now()-new Date(iso).getTime())/1000));
  var mm=Math.floor(sec/60),ss=sec%60;
  return String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");
}
function pintarSalaActiva(card){
  var miembros=filterBlocked(SOCIAL.roomMembers,"id");
  var membersHTML=miembros.length
    ? miembros.map(function(m){
        var lugar=BIBLIOTECAS[m.bib_index]?cortoNombre(BIBLIOTECAS[m.bib_index].nombre):"—";
        return '<div class="pray-row"><div class="pi"><b>'+escapeHTML(m.name)+'</b><small>'+escapeHTML(lugar)+'</small></div><span class="tabular" style="font-family:var(--mono,monospace);font-weight:800;color:var(--acento-tx)">'+elapsedSince(m.started_at)+'</span></div>';
      }).join("")
    : '<div class="empty-note">Nadie está estudiando en la sala ahora mismo</div>';
  card.innerHTML='<div class="section-title" style="margin-top:0">👥 '+escapeHTML(SOCIAL.room.name)+'</div>'+
    '<div class="codebox"><span style="font-size:var(--fs-s);color:var(--suave);font-weight:800">Código</span><code>'+escapeHTML(SOCIAL.room.code)+'</code><button class="btn sm ghost" id="btnCopyRoomCode" style="width:auto">Copiar</button></div>'+
    membersHTML+
    '<button class="btn sm danger" id="btnLeaveRoom" style="margin-top:10px">Salir de la sala</button>';
  $("btnCopyRoomCode").addEventListener("click",function(){navigator.clipboard.writeText(SOCIAL.room.code);showToast("Código copiado");});
  $("btnLeaveRoom").addEventListener("click",leaveStudyRoom);
}
/* ----- Comentarios en sesiones: el hilo, enviar y borrar ----- */
function hiloComentariosHTML(localId,ownerId){
  var me=SOCIAL.user.id, list=commentsFor(localId,ownerId);
  var html='<div class="cmt-thread">';
  if(!list.length)html+='<div class="cmt-empty">Aún no hay comentarios. ¡Sé el primero en animar!</div>';
  list.forEach(function(c){
    var puede=c.author_id===me||c.session_owner_id===me;
    html+='<div class="cmt"><div class="cmt-av">'+socialInitial(c.author_name)+'</div><div class="cmt-body"><b>'+escapeHTML(c.author_name||"Alguien")+'</b><small>'+escapeHTML(timeAgo(c.created_at))+'</small><p>'+escapeHTML(c.body)+'</p></div>'+
      (c.author_id!==me?ugcMoreBtn("session_comment",c.id,c.author_id,c.author_name):'')+
      (puede?'<button class="cmt-del" title="Borrar comentario" aria-label="Borrar comentario" data-cmt-del="'+escapeHTML(c.id)+'" data-cmt-sid="'+escapeHTML(localId)+'">×</button>':'')+'</div>';
  });
  html+='<div class="cmt-form"><input type="text" maxlength="'+COMMENT_MAX+'" placeholder="Escribe un comentario…" aria-label="Escribe un comentario" data-cmt-input="'+escapeHTML(localId)+'" value="'+escapeHTML(SOCIAL.commentDrafts[localId]||"")+'">'+
    '<button class="btn sm" data-cmt-send="'+escapeHTML(localId)+'" data-cmt-owner="'+escapeHTML(ownerId)+'">Enviar</button></div></div>';
  return html;
}
async function postComment(localId,ownerId){
  var sb=socialClient(); if(!sb||!SOCIAL.user){showToast("Necesitas Supabase configurado e iniciar sesión");return;}
  var body=String(SOCIAL.commentDrafts[localId]||"").trim();
  if(!body){showToast("Escribe algo antes de enviar");return;}
  if(body.length>COMMENT_MAX){showToast("Máximo "+COMMENT_MAX+" caracteres");return;}
  var name=(SOCIAL.profile&&SOCIAL.profile.name)||"Alguien";
  var ins=await sb.from("session_comments").insert({session_local_id:localId,session_owner_id:ownerId,author_id:SOCIAL.user.id,author_name:name,body:body});
  if(ins.error){
    if(commentTableMissing(ins)){SOCIAL.commentsOk=false;renderSessionFeed(true);return;}
    showToast("No se pudo enviar el comentario");return;
  }
  SOCIAL.commentDrafts[localId]="";
  await socialLoadComments([localId]);
  renderSessionFeed(true);
}
async function deleteComment(id,localId){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  if(!confirm("¿Borrar este comentario?"))return;
  var del=await sb.from("session_comments").delete().eq("id",id);
  if(del.error){showToast("No se pudo borrar el comentario");return;}
  await socialLoadComments([localId]);
  renderSessionFeed(true);
}
/* ----- Agenda: «🙏 N amigos rezan por tu examen de mañana» (lo llama renderCalRezos de app.js) ----- */
// Solo cifras reales: el dueño de un examen puede leer todas las filas de prayers de sus exámenes (política
// «prayers select involved»), así que no depende de la función prayer_counts. Si esa lectura falla, se avisa
// SIN número y solo si ya consta al menos un rezo de otra persona; si no, no se pinta nada.
var REZOS_AVISO={k:"",t:0,filas:null};
async function pintarAvisoRezos(el,exs){
  var sb=socialClient();if(!sb||!SOCIAL.user||!el)return;
  var yo=SOCIAL.user.id,ids=exs.map(function(e){return e.id;}),k=yo+":"+ids.join("|");
  if(REZOS_AVISO.k!==k||Date.now()-REZOS_AVISO.t>60000){
    REZOS_AVISO={k:k,t:Date.now(),filas:null};
    try{var r=await sb.from("prayers").select("event_local_id,prayed_by_id,prayed_by_name").eq("event_owner_id",yo).in("event_local_id",ids);
      if(r&&!r.error&&r.data)REZOS_AVISO.filas=r.data;}catch(e){}
  }
  var filas=REZOS_AVISO.filas;
  var html=exs.map(function(ex){
    var cuando=ex.d?"mañana":"hoy",tit,quien="";
    if(filas){
      var vistos={},nombres=[];
      filas.forEach(function(f){var id=f.prayed_by_id;
        if(f.event_local_id!==ex.id||!id||id===yo||vistos[id]||isBlocked(id))return;
        vistos[id]=1;nombres.push(String(f.prayed_by_name||socialNameById(id)).trim().split(/\s+/)[0]||"Alguien");});
      var n=nombres.length;if(!n)return "";
      tit=n+(n===1?" amigo reza":" amigos rezan")+" por tu examen de "+cuando;
      var v=nombres.slice(0,3),mas=n-v.length;
      quien=" · "+(mas?v.join(", ")+" y "+mas+" más":v.length>1?v.slice(0,-1).join(", ")+" y "+v[v.length-1]:v[0]);
    }else{
      var c=(SOCIAL.prayerCounts&&SOCIAL.prayerCounts[ex.id])||0;
      if(c<=(SOCIAL.prayedByMe&&SOCIAL.prayedByMe[ex.id]?1:0))return "";
      tit="Tus amigos rezan por tu examen de "+cuando;
    }
    return '<div class="rezos-aviso extra"><span class="ra-ic" aria-hidden="true">🙏</span><div class="ra-t"><b>'+escapeHTML(tit)+'</b>'+
      '<small>'+escapeHTML(ex.title||"Examen")+escapeHTML(quien)+'</small><small class="ra-animo">'+(ex.d?"Descansa bien esta noche. ¡Mucho ánimo!":"Respira hondo y a por ello. ¡Mucho ánimo!")+'</small></div></div>';
  }).join("");
  if(el.dataset.html!==html){el.dataset.html=html;el.innerHTML=html;}
}

/* ----- Tienda de especies (se abre desde el bosque o el cofre) ----- */
function abrirTienda(){
  var n=semillas(), actual=DATA.especie||"roble";
  openModal('<h3>🌱 Especies para tu bosque</h3><div class="sub">Ganas 🌰 1 semilla por cada 5 min de árbol sano y más con las misiones. Tienes <b class="seeds-n">'+n+'</b> 🌰</div>'+
    '<div class="shop">'+ESPECIES.filter(function(e){return enTemporada(e)||actual===e.id;}).sort(function(x,y){return (y.desde?1:0)-(x.desde?1:0);}).map(function(e){
      var mia=especieComprada(e.id), usando=actual===e.id, puede=n>=e.precio;
      var btn=usando?'<button class="btn sm" disabled>✓ Plantando</button>'
        :mia?'<button class="btn sm ghost" onclick="usarEspecie(\''+e.id+'\')">Usar</button>'
        :'<button class="btn sm'+(puede?'':' ghost')+'" '+(puede?'':'disabled ')+'onclick="comprarEspecie(\''+e.id+'\',this)">'+(puede?'Comprar · 🌰 '+e.precio:'🔒 🌰 '+e.precio)+'</button>';
      var temp=e.desde?'<span class="shop-temp">⏰ Solo hasta el '+(+e.hasta.slice(3))+' de '+MESES[+e.hasta.slice(0,2)-1]+'</span>':'';
      return '<div class="shop-item'+(usando?' on':'')+(mia?'':' locked')+(e.desde?' temporada':'')+'">'+temp+'<div class="shop-tree">'+arbolSVG(200,false,e.id,96,e.id)+'</div><b>'+e.icon+' '+escapeHTML(e.nombre)+'</b>'+btn+'</div>';
    }).join("")+'</div>');
}
function comprarEspecie(id,btn){
  var e=especieDe(id); if(especieComprada(id)){usarEspecie(id);return;}
  if(semillas()<e.precio){showToast("Te faltan "+(e.precio-semillas())+" semillas 🌰");return;}
  DATA.semillasGastadas=(DATA.semillasGastadas||0)+e.precio;
  DATA.especiesCompradas=(DATA.especiesCompradas||[]).concat([id]);DATA.especie=id;saveUserData();
  celebrar(btn,[e.icon,"✨","🌰"],14);confeti(70);showToast("🎉 ¡"+e.nombre+" desbloqueado! Tus próximos árboles serán "+e.icon);
  setTimeout(abrirTienda,500);renderForest();renderSemillas();
  pintarPistaSaco(document.querySelector(".saco-semillas"),semillas());
}
function usarEspecie(id){DATA.especie=id;saveUserData();showToast(especieDe(id).icon+" Ahora plantas: "+especieDe(id).nombre);abrirTienda();renderFocusPlant();}

/* ----- Hito del bosque (10, 25, 50… árboles sanos): tarjeta de celebración. Las semillas ya se
   sumaron al cruzarlo (comprobarHitoBosque, en app.js); aquí solo se celebra. ----- */
function mostrarHitoBosque(){
  if(!DATA||!DATA.hitoBosquePend)return;
  var t=DATA.hitoBosquePend, i=HITOS_BOSQUE.map(function(h){return h.n;}).indexOf(t); if(i<0){DATA.hitoBosquePend=0;saveUserData();return;}
  var h=HITOS_BOSQUE[i], sig=HITOS_BOSQUE[i+1];
  var ult=DATA.sessions.filter(function(s){return s.focus!=="withered";}).sort(function(a,b){return (a.ts||0)-(b.ts||0);}).slice(-5);
  openModal('<div class="hito-bosque"><div class="hb-escena">'+ult.map(function(s,k){return '<span class="arbol" style="--d:'+(k*120)+'ms">'+arbolSVG(s.min,false,s.subject||s.id||k,k===ult.length-1?78:58,s.esp)+'</span>';}).join("")+'</div>'+
    '<div class="hb-num">'+h.icon+' '+t+' árboles</div><h3>¡Tu bosque ya es '+h.art+' '+escapeHTML(h.nombre)+'!</h3>'+
    '<div class="sub">Cada sesión que terminas planta un árbol, y ya llevas '+t+'. Lo has hecho tú, sesión a sesión.</div>'+
    '<div class="hb-premio">+'+h.premio+' 🌰 semillas de regalo</div>'+
    (sig?'<div class="hb-sig">Siguiente: '+sig.icon+' '+escapeHTML(sig.nombre)+' a los '+sig.n+' árboles</div>':'')+
    '<button class="btn" onclick="closeModal()">¡A seguir plantando!</button>'+
    '<button class="linkbtn" onclick="closeModal();abrirTienda()" style="display:block;margin:12px auto 0">Ver especies 🌰</button></div>',function(){
    var c=document.querySelector(".hb-num");confeti(120);setTimeout(function(){celebrar(c,["🌳","🌰","✨"],16);},300);
  });
  renderSemillas();renderForest();
}

/* ----- Primer árbol del día: saludo según la hora + «Primer árbol del día 🌱» + «+5 🌰», y la llama de la racha
   en la MISMA tarjeta si también es la primera sesión del día (una sola celebración, nada que se solape).
   Las semillas ya se sumaron (primerArbolDelDia, app.js); aquí solo se celebra. Se cierra sola o al tocarla. ----- */
function saludoHora(h){return h<6||h>=20?"¡Buenas noches":h<14?"¡Buenos días":"¡Buenas tardes";}
function mostrarPrimerArbol(conRacha){
  var u=(Brain.getUsers()[CURRENT]||{}).name, nombre=u&&!esInvitado()?", "+u.trim().split(/\s+/)[0]:"", n=streakDays();
  var o=document.createElement("div");o.className="racha-overlay primer-arbol";o.setAttribute("role","status");
  o.innerHTML=(conRacha?'<div class="ro-fuego">🔥</div><div class="ro-n">'+n+'</div>':'<div class="ro-fuego">🌱</div>')+
    '<div class="pa-card"><div class="pa-t">'+saludoHora(new Date().getHours())+escapeHTML(nombre)+'!</div>'+
    '<div class="pa-sub">Primer árbol del día 🌱'+(conRacha?'<br>'+(n===1?'¡Empieza tu racha!':'Racha de '+n+' días'):'')+'</div>'+
    '<div class="pa-premio">+5 🌰 de bienvenida</div></div>';
  var fuera=function(){if(!o.parentNode)return;o.remove();if(DATA&&(DATA.especieAvisoPend||DATA.bibNuevaPend))setTimeout(avisoEspecie,400);};
  o.addEventListener("click",fuera);document.body.appendChild(o);renderSemillas();
  if(!sinMovimiento())setTimeout(function(){celebrar(o.querySelector(".pa-premio"),["🌰","🌱","✨"],10);},500);
  setTimeout(function(){o.classList.add("out");setTimeout(fuera,450);},3400);
}

/* ----- Cofre de las misiones y ventana de la racha ----- */
// Con teclado (Intro/Espacio: click con detail 0, o el botón con :focus-visible) el foco vuelve a la tarjeta ya en oro al
// cerrar la ventana, para que el lector diga «Sello del día conseguido…» sin perder el sitio. Con ratón/dedo no se mueve.
function abrirCofre(btn,ev){
  if(btn&&btn.getAttribute&&btn.getAttribute("aria-disabled")==="true")return; // la tarjeta ya en oro: nada (ni reabre ni premia)
  var M=misionesDeHoy(); if(M.cofre)return;
  if(M.ids.some(function(id){return !M.hechas[id];}))return;
  var teclado=!!btn&&btn===document.activeElement&&(!!ev&&ev.detail===0||function(){try{return btn.matches(":focus-visible");}catch(e){return false;}}());
  M.cofre=true;DATA.cofresAbiertos=(DATA.cofresAbiertos||0)+1;var premio=20+(hashStr(ymd()+"cofre")%4)*10; // 20-50 semillas
  var hielo=(DATA.streakFreezes||0)<3&&hashStr(ymd())%3===0, n=ponerSello();
  DATA.semillasPremio=(DATA.semillasPremio||0)+premio;if(hielo)DATA.streakFreezes=(DATA.streakFreezes||0)+1;saveUserData();
  var pista=pistaEspecieSaco(semillas()); // ya con el premio: si te da para la especie, la pista calla (sale «Ya puedes plantar…»)
  openModal('<div class="cofre-modal"><div class="cofre-big">🎁</div><h3>¡Misiones completadas!</h3><div class="sub">Has ganado <b>🌰 '+premio+' semillas</b>'+(hielo?' y <b class="cofre-hielo">🧊 un congelador de racha</b>':'')+'.</div>'+
    (hielo?'<div class="cofre-hielo-n">'+cuantosHielo()+'</div>':'')+
    (pista?'<div class="cofre-pista">'+pista+'</div>':'')+
    '<div class="cofre-sello">🏵️ Sello del día · '+(n===1?'¡tu primer día con todas las misiones!':'ya llevas '+n+' días con todas las misiones')+'</div>'+
    '<button class="btn" onclick="closeModal();abrirTienda()">Ver especies</button><button class="linkbtn" onclick="closeModal()" style="display:block;margin:12px auto 0">Seguir</button></div>',function(){
    var v=document.querySelector("#modalRoot .cofre-modal .btn");if(v)v.focus({preventScroll:true}); // el foco, al botón principal
    var c=document.querySelector(".cofre-big");setTimeout(function(){if(c){c.textContent="✨";c.classList.add("abre");}confeti(140);celebrar(c,["🌰","✨","💎","⭐"],18);},700);
    // de dónde sale el 🧊 al cerrar: su sitio en la ventana (ya colocada); si se cierra antes, la tarjeta del cofre
    if(hielo)setTimeout(function(){var b=document.querySelector("#modalRoot .cofre-hielo");if(b&&VUELO.h)VUELO.hr=b.getBoundingClientRect();},450);
  });
  renderMisiones();renderMisCerca();renderSemillas();encolarVuelo(premio,"#missionsCard .cofre",hielo?1:0); // las 🌰 (y el 🧊) del cofre vuelan al cerrar la ventana
  // el sello «se estampa» en la tarjeta del cofre al cerrar la ventana (debajo no se vería)
  var root=$("modalRoot");if(!root||typeof MutationObserver!=="function")return;
  var ob=new MutationObserver(function(){if(root.innerHTML)return;ob.disconnect();
    var s=document.querySelector("#missionsCard .sello-dia");if(s&&!sinMovimiento())s.classList.add("estampa");
    // vuelta del foco (solo teclado, si la tarjeta se ve y nadie más tiene el foco; p. ej. «Ver especies» lleva a la tienda)
    var c=teclado&&document.querySelector("#missionsCard .cofre.abierto"),a=document.activeElement;
    if(c&&c.offsetParent&&(!a||a===document.body))c.focus({preventScroll:true});});
  ob.observe(root,{childList:true});
}
// Sello del día (una fecha por día, sin repetir) en DATA.sellosMisiones; devuelve cuántos días llevas.
function ponerSello(){
  var hoy=ymd(),s=(DATA.sellosMisiones||[]).filter(function(d){return d!==hoy;});
  s.push(hoy);DATA.sellosMisiones=s.slice(-1000);return s.length;
}
// Perfil: solo lo logrado, uno junto a otro (sin huecos ni días vacíos), el más reciente primero.
function pintarSellos(el,s){
  if(!el)return;var n=s.length,ult=s.slice(-14).reverse();
  el.innerHTML='<div class="sellos-n"><b>'+n+'</b> '+(n===1?'día':'días')+' con todas las misiones</div>'+
    '<div class="sellos-fila">'+ult.map(function(d){var p=d.split("-");
      return '<span class="sello" title="'+(+p[2])+' de '+MESES[+p[1]-1]+'"><i aria-hidden="true">🏵️</i><small>'+(+p[2])+' '+MESES[+p[1]-1].slice(0,3)+'</small></span>';}).join("")+'</div>';
}
// abrirRacha("hielo") (tocar la insignia «🧊 N»): la casilla «🧊 Congeladores» se resalta RACHA_FOCO_MS con borde --acento,
// para que se entienda qué es lo que salva la racha. Con «reducir movimiento», solo el borde, sin transición.
var RACHA_FOCO_MS=1000;
// Cómo se gana un 🧊, la regla real: checkStreakFreezes (app.js) da uno al llegar a cada múltiplo de 7 días reales seguidos
// y abrirCofre, un día de cada tres (hashStr(ymd())%3), uno más con el cofre; los dos solo si tienes menos de 3.
// Bajo «y 🧊 un congelador de racha» del cofre: cuántos tienes ya, con la cifra real (sin línea si el cofre no trae 🧊).
// los 3 huecos de 🧊 en la casilla «Congeladores»: llenos con 🧊 y libres como círculo --borde (sin rojo ni «te faltan»)
function huecosHielo(){var n=Math.min(3,DATA.streakFreezes||0),h="";for(var i=0;i<3;i++)h+='<i class="'+(i<n?"lleno":"libre")+'">'+(i<n?"🧊":"")+'</i>';
  return '<span class="rs-huecos" role="img" aria-label="'+n+' de 3 congeladores'+(n===3?', completo':'')+'">'+h+'</span>'+(n===3?'<span class="rs-completo" aria-hidden="true">¡Completo!</span>':'');}
function cuantosHielo(){var n=DATA.streakFreezes||0;return "Ya tienes "+n+" de 3"+(n>=3?", el máximo":"");}
// nuevo (insignia del 🧊 que acaba de volar): antes, de dónde ha salido en --ok-tx (700): «🧊 +1 del cofre de hoy · » si
// viene del cofre y «🧊 +1 por 7 días seguidos · » si lo dio la racha (checkStreakFreezes, que también lo hace volar).
function comoHielo(nuevo){
  var de={cofre:"del cofre de hoy",racha:"por 7 días seguidos"}[nuevo];
  return (de?'<span class="rs-hielo-de">🧊 +1 '+de+'</span> · ':'')+((DATA.streakFreezes||0)>=3?"Tienes el máximo (3). Cada uno salva un día sin estudiar."
    :"Ganas uno cada 7 días seguidos y, a veces, en el cofre del día (máx. 3).");
}
// nuevo: desde la insignia del 🧊 recién ganado en el cofre, su hueco (.rs-nuevo) rebota una vez (svRebote; CSS quieto con «reducir movimiento»).
function abrirRacha(foco,nuevo){
  var n=streakDays(), mejor=0;try{mejor=computeBestStreak();}catch(e){}
  var dias={};DATA.sessions.forEach(function(s){dias[s.date]=(dias[s.date]||0)+s.min;});(DATA.usedFreezeDates||[]).forEach(function(d){if(!dias[d])dias[d]=-1;});
  // los últimos 7 días acabando hoy (como Duolingo)
  var hoy=new Date(),LET=["D","L","M","X","J","V","S"];
  var sem=[6,5,4,3,2,1,0].map(function(atras){var d=new Date(hoy);d.setDate(hoy.getDate()-atras);var key=ymd(d),v=dias[key],l=atras===0?"Hoy":LET[d.getDay()];
    var cls=v>0?"ok":v===-1?"hielo":(key===ymd()?"hoy":key<ymd()?"falta":"");
    return '<div class="sd '+cls+'"><span>'+(v>0?"🔥":v===-1?"🧊":"")+'</span><small>'+l+'</small></div>';}).join("");
  var hoyOk=estudiadoHoy();
  openModal('<div class="racha-modal"><div class="racha-fuego'+(hoyOk?'':' apagado')+'">🔥</div><div class="racha-n">'+n+'</div><div class="racha-lbl">'+(n===1?"día seguido":"días seguidos")+'</div>'+
    '<div class="semana-racha">'+sem+'</div>'+
    '<div class="sub" style="margin-top:12px">'+(hoyOk?"¡Hoy ya cuenta! Vuelve mañana para mantenerla.":n?"Estudia hoy para no perder tu racha de "+n+" días.":"Estudia hoy y empieza una racha.")+'</div>'+
    '<div class="racha-stats"><div><b>'+mejor+'</b><small>Mejor racha</small></div><div class="rs-hielo'+(foco==="hielo"?' rs-foco':'')+'"><b>🧊 '+(DATA.streakFreezes||0)+'</b>'+huecosHielo()+'<small>Congeladores</small></div><div><b>🌰 '+semillas()+'</b><small>Semillas</small></div>'+
      '<p class="rs-hielo-como">'+comoHielo(nuevo)+'</p></div>'+
    (hoyOk?'':'<button class="btn" onclick="closeModal();goView(\'study\')">▶ Estudiar ahora</button>')+'</div>');
  if(foco!=="hielo")return;
  var ll=nuevo&&document.querySelectorAll("#modalRoot .rs-huecos i.lleno");if(ll&&ll.length)ll[ll.length-1].classList.add("rs-nuevo");
  clearTimeout(abrirRacha.t);
  abrirRacha.t=setTimeout(function(){var f=document.querySelector("#modalRoot .rs-foco");if(f)f.classList.remove("rs-foco");},RACHA_FOCO_MS);
}

/* ----- Visor de historias (Instagram): las de los amigos y «Tu día» ----- */
function slideHTML(s,nombre){
  var m=s.minutes!=null?s.minutes:s.min, lugar=cortoNombre(s.bib_name||s.bib||"");
  var hace=s.created_at?(function(){var x=Math.round((Date.now()-Date.parse(s.created_at))/60000);return x<60?"hace "+x+" min":x<1440?"hace "+Math.round(x/60)+" h":"ayer";})():fmtFeedDate(s.date);
  return '<div class="sv-tree">'+arbolSVG(Math.max(m,1),s.focus==="withered",s.subject||s.local_id||s.id,190,s.esp)+'</div>'+
    '<div class="sv-min">'+hMin(m)+'</div><div class="sv-where">'+(lugar&&lugar!==NO_BIB?'📍 '+escapeHTML(lugar):'🏠 Fuera de la biblioteca')+(s.subject?' · 📚 '+escapeHTML(s.subject):'')+'</div>'+
    (s.focus==="withered"?'<div class="sv-tag">🥀 Se le marchitó el árbol</div>':s.focus==="ok"?'<div class="sv-tag">🌳 Árbol plantado</div>':'')+
    (s.note&&s.note!=="Pomodoro"?'<div class="sv-note">“'+escapeHTML(s.note)+'”</div>':'')+'<div class="sv-hace">'+escapeHTML(hace)+'</div>';
}
function abrirStory(k){
  var s=STORIES.lista[k]; if(!s)return; STORIES.idx=k;STORIES.slide=0;
  var slides=s.ses.map(function(x){return {html:slideHTML(x,s.nombre),ses:x};});
  if(s.ahora){var b=BIBLIOTECAS[s.ahora.bib_index];slides.push({html:'<div class="sv-live">🔴 EN DIRECTO</div><div class="sv-min">Estudiando ahora</div><div class="sv-where">'+(b?'📍 '+escapeHTML(cortoNombre(b.nombre)):'')+'</div>'+(s.ahora.started_at?'<div class="sv-hace">empezó hace '+(function(){var x=Math.max(1,Math.round((Date.now()-Date.parse(s.ahora.started_at))/60000));return x<60?x+' min':Math.floor(x/60)+' h '+(x%60)+' min';})()+'</div>':'')+(b?'<button class="btn sm" style="margin-top:16px" onclick="cerrarStory();socialGoFriend(\''+s.id+'\')">Ver en el mapa</button>':''),ses:null});}
  if(!slides.length)return;
  if(s.ultima){var v=storiesVistas();v[s.id]=s.ultima;saveJSON("bpna_stories_vistas",v);}
  mostrarStory(s.nombre,colorDe(s.id),slides,s.id);
}
function abrirStoryMia(){
  var hoy=ymd(), mias=DATA.sessions.filter(function(s){return s.date===hoy;});
  var slides=mias.map(function(x){return {html:slideHTML(x,"Tú"),ses:null};});
  var h=statsHoy();
  slides.push({html:'<div class="sv-min">'+(h.min?hMin(h.min)+' hoy':'Tu día está por empezar')+'</div><div class="sv-where">🔥 Racha de '+streakDays()+' días · 🌰 '+semillas()+' semillas</div>'+
    '<button class="btn sm btn-story" style="margin-top:18px" onclick="compartirStoryDia(this)">📸 Compartir en stories</button>'+
    (h.min?'':'<button class="btn sm ghost" style="margin-top:10px;background:#fff" onclick="cerrarStory();goView(\'study\')">▶ Empezar a estudiar</button>'),ses:null});
  mostrarStory("Tu día",null,slides,"yo");
}
function mostrarStory(nombre,color,slides,id){
  cerrarStory();
  var o=document.createElement("div");o.className="story-viewer";o.id="storyViewer";
  if(color)o.style.setProperty("--sv",color);
  o.innerHTML='<div class="sv-bars">'+slides.map(function(){return '<span><i></i></span>';}).join("")+'</div>'+
    '<div class="sv-head"><span class="sv-av">'+escapeHTML(nombre.charAt(0).toUpperCase())+'</span><b>'+escapeHTML(nombre)+'</b><button class="sv-x" onclick="cerrarStory()" aria-label="Cerrar">×</button></div>'+
    '<div class="sv-body"></div><div class="sv-foot"></div><div class="sv-tap izq"></div><div class="sv-tap der"></div>';
  document.body.appendChild(o);
  STORIES.slides=slides;STORIES.owner=id;STORIES.slide=0;
  // Las zonas de toque (.sv-tap) tapan toda la tarjeta (.sv-body no recibe toques): en la sesión de un amigo, un toque
  // espera 280 ms por si llega el segundo; dos toques = kudos a ESA sesión, sin pasar de tarjeta (probador 30-12, historia 4)
  var lado=function(d){return function(e){
    var sl=STORIES.slides[STORIES.slide],amigo=!!(sl&&sl.ses&&STORIES.owner!=="yo");
    if(STORIES.tapT){clearTimeout(STORIES.tapT);STORIES.tapT=null;
      if(amigo){kudosDoble(e,sl.ses.local_id,sl.ses.owner_id);var kb=o.querySelector(".sv-kudos");if(kb){kb.classList.add("on","pop");kb.textContent="👏 Kudos dados";}}
      return;}
    if(!amigo){irSlide(STORIES.slide+d);return;}
    STORIES.tapT=setTimeout(function(){STORIES.tapT=null;irSlide(STORIES.slide+d);},280);
  };};
  o.querySelector(".sv-tap.izq").addEventListener("click",lado(-1));
  o.querySelector(".sv-tap.der").addEventListener("click",lado(1));
  document.addEventListener("keydown",teclaStory);
  irSlide(0);
}
function irSlide(n){
  var o=$("storyViewer"); if(!o)return;
  if(n<0)n=0;
  if(n>=STORIES.slides.length){
    // siguiente amigo con historia, como en Instagram
    if(STORIES.owner!=="yo"&&STORIES.idx+1<STORIES.lista.length){abrirStory(STORIES.idx+1);return;}
    cerrarStory();return;
  }
  STORIES.slide=n;var sl=STORIES.slides[n];
  o.querySelectorAll(".sv-bars span").forEach(function(b,k){b.className=k<n?"vista":k===n?"activa":"";});
  var body=o.querySelector(".sv-body");body.innerHTML=sl.html;body.classList.remove("entra");void body.offsetWidth;body.classList.add("entra");
  var foot=o.querySelector(".sv-foot");
  if(sl.ses&&STORIES.owner!=="yo"){
    var ya=!!SOCIAL.kudosByMe[sl.ses.local_id],nk=SOCIAL.kudosCounts[sl.ses.local_id]||0;
    foot.innerHTML='<button class="sv-kudos'+(ya?' on':'')+'" onclick="event.stopPropagation();kudosDoble({clientX:innerWidth/2,clientY:innerHeight-120},\''+sl.ses.local_id+'\',\''+sl.ses.owner_id+'\');this.classList.add(\'on\',\'pop\')">👏 '+(ya?'Kudos dados':'Dar kudos')+(nk?' · '+nk:'')+'</button><small>o toca dos veces</small>';
  }else foot.innerHTML="";
  clearTimeout(STORIES.timer);
  var dur=sl.ses?5200:7000;
  var bar=o.querySelector(".sv-bars span.activa i");if(bar){bar.style.animationDuration=dur+"ms";}
  STORIES.timer=setTimeout(function(){irSlide(STORIES.slide+1);},dur);
}
/* Al tocar un 📸 dentro de una historia: se para el avance automático (la barra queda quieta) para que, al volver de
   la hoja de compartir, sigas en la misma tarjeta. Tocar los lados o las flechas sigue avanzando como siempre. */
function pausarStory(){clearTimeout(STORIES.timer);var i=document.querySelector("#storyViewer .sv-bars span.activa i");if(i)i.style.animationPlayState="paused";}
function teclaStory(e){if(e.key==="Escape")cerrarStory();else if(e.key==="ArrowRight")irSlide(STORIES.slide+1);else if(e.key==="ArrowLeft")irSlide(STORIES.slide-1);}
function cerrarStory(){clearTimeout(STORIES.timer);clearTimeout(STORIES.tapT);STORIES.tapT=null;var o=$("storyViewer");if(o)o.remove();document.removeEventListener("keydown",teclaStory);renderStories();}

/* ----- Tips para estudiar mejor, en baraja vertical (como TikTok). TIPS también lo usa la bienvenida diaria ----- */
var TIPS=[
  {e:"🧠",t:"Recuerda, no releas",x:"Cierra el libro y escribe lo que recuerdas. Sacar la información de la memoria (recuerdo activo) fija mucho más que volver a leerla."},
  {e:"📅",t:"Repaso espaciado",x:"Repasa un tema al día siguiente, a los 3 días y a la semana. Espaciar los repasos vence a la curva del olvido mejor que darte un atracón."},
  {e:"📝",t:"Hazte exámenes",x:"Practicar con preguntas tipo test o de desarrollo es de lo más eficaz que existe. Equivocarte en casa es gratis: en el examen no."},
  {e:"🔀",t:"Intercala temas",x:"Mezcla tipos de problemas o asignaturas en la misma sesión. Cuesta más, pero aprendes a distinguir cuándo usar cada cosa."},
  {e:"🧒",t:"Técnica Feynman",x:"Explica el tema como si se lo contaras a un niño de 12 años. Donde te atasques, ahí está lo que todavía no entiendes."},
  {e:"❓",t:"Pregúntate por qué",x:"Para cada idea, pregúntate «¿por qué es así?» y «¿cómo se relaciona con lo que ya sé?». Conectar ideas las hace durar."},
  {e:"🖼️",t:"Palabras + dibujos",x:"Acompaña lo que lees con un esquema, un dibujo o un diagrama. Dos vías de entrada a la memoria mejor que una."},
  {e:"🍅",t:"Bloques con descanso",x:"Trabaja 25-50 min concentrado y descansa 5-10. Los descansos cortos mantienen la atención y el cronómetro te ayuda a no engañarte."},
  {e:"📵",t:"El móvil, en otra habitación",x:"Solo tenerlo a la vista, aunque esté boca abajo, roba atención. Lejos y en silencio. Aquí, tu árbol te lo agradece 🌳"},
  {e:"😴",t:"Dormir también es estudiar",x:"Mientras duermes, el cerebro consolida lo aprendido. Una noche en vela antes del examen suele restar más de lo que suma."},
  {e:"🏃",t:"Muévete",x:"Un paseo o un poco de ejercicio entre bloques despeja la cabeza y ayuda a concentrarte en el siguiente."},
  {e:"🎯",t:"Objetivo concreto",x:"«Estudiar Bioquímica» es vago. «Hacer los 20 problemas del tema 4» es un plan. Empieza cada sesión sabiendo qué vas a terminar."},
  {e:"📍",t:"Si… entonces…",x:"Decide cuándo y dónde: «Si son las 16:00, entonces me siento en la biblioteca con Anatomía». Las intenciones concretas se cumplen más."},
  {e:"⏱️",t:"Regla de los 2 minutos",x:"¿Te cuesta arrancar? Comprométete solo a 2 minutos. Lo difícil es empezar; seguir suele salir solo."},
  {e:"🖍️",t:"Subrayar no es estudiar",x:"Subrayar y releer dan sensación de dominio, pero enseñan poco. Úsalos solo como paso previo a preguntarte y resumir."},
  {e:"🧩",t:"Ejemplos concretos",x:"Para cada concepto abstracto, busca o inventa dos ejemplos distintos. Así lo reconocerás aunque te lo pregunten de otra forma."},
  {e:"👥",t:"Enséñaselo a alguien",x:"Explicar un tema a un compañero es una de las mejores formas de aprenderlo. Una sala de estudio con amigos sirve para eso."},
  {e:"🗂️",t:"Lo importante primero",x:"Ordena por importancia y urgencia. Lo que más pesa en el examen y peor llevas, al principio del día, cuando tienes más energía."},
  {e:"🔁",t:"Mismo sitio, misma hora",x:"Estudiar en el mismo lugar y a la misma hora crea un hábito: el cerebro entra antes «en modo estudio». Tu biblioteca habitual ayuda."},
  {e:"🎧",t:"Ruido, con cuidado",x:"Música con letra compite con la lectura. Si necesitas sonido, mejor algo instrumental o ruido de fondo suave."},
  {e:"💧",t:"Cuida lo básico",x:"Agua, algo de comer y luz natural. Con hambre o cansancio la concentración cae aunque tengas toda la fuerza de voluntad."},
  {e:"📈",t:"Mide tu progreso",x:"Ver cuánto has estudiado motiva y te muestra la verdad. Por eso cada sesión planta un árbol: tu bosque es tu historial."},
  {e:"🙌",t:"Celebra lo pequeño",x:"Cada tema terminado cuenta. Reconocer avances pequeños mantiene la motivación a lo largo de un curso largo."},
  {e:"🧘",t:"Antes del examen, respira",x:"Unas respiraciones lentas antes de empezar bajan los nervios. Lee todas las preguntas y empieza por las que sabes."}
];
function abrirTips(inicio){
  var gustos=loadJSON("bpna_tips_gustos",{}), guardados=loadJSON("bpna_tips_guardados",{});
  // orden diario distinto, como un «Para ti»
  var orden=TIPS.map(function(t,i){return i;}).sort(function(a,b){return hashStr(ymd()+a)-hashStr(ymd()+b);});
  if(inicio!=null){orden=orden.filter(function(i){return i!==inicio;});orden.unshift(inicio);}
  var cols=["#5b4bd6","#a21caf","#0e7490","#c2410c","#047857","#be185d","#4338ca","#b45309"];
  var o=document.createElement("div");o.className="tips-viewer";o.id="tipsViewer";
  o.innerHTML='<button class="sv-x tips-x" onclick="cerrarTips()" aria-label="Cerrar">×</button><div class="tips-feed">'+orden.map(function(i,k){var t=TIPS[i];
    return '<section class="tip" data-i="'+i+'" style="--c:'+cols[i%cols.length]+'"><div class="tip-body"><div class="tip-e">'+t.e+'</div><h2>'+escapeHTML(t.t)+'</h2><p>'+escapeHTML(t.x)+'</p>'+(k===0?'<div class="tip-hint">Desliza hacia arriba ↑</div>':'')+'</div>'+
      '<div class="tip-acts"><button class="tip-like'+(gustos[i]?' on':'')+'" onclick="tipLike('+i+',this)"><span>'+(gustos[i]?'❤️':'🤍')+'</span><small>Me sirve</small></button>'+
      '<button class="tip-save'+(guardados[i]?' on':'')+'" onclick="tipGuardar('+i+',this)"><span>'+(guardados[i]?'🔖':'📑')+'</span><small>'+(guardados[i]?'Guardado':'Guardar')+'</small></button>'+
      '<button onclick="tipCompartir('+i+')"><span>↗️</span><small>Enviar</small></button></div></section>';}).join("")+'</div>';
  document.body.appendChild(o);
  o.querySelectorAll(".tip").forEach(function(sec){sec.addEventListener("dblclick",function(e){var i=+sec.dataset.i;var b=sec.querySelector(".tip-like");if(!loadJSON("bpna_tips_gustos",{})[i])tipLike(i,b);
    if(!sinMovimiento()){var c=document.createElement("span");c.className="corazon";c.textContent="❤️";c.style.left=e.clientX+"px";c.style.top=e.clientY+"px";document.body.appendChild(c);setTimeout(function(){c.remove();},900);}});});
  document.addEventListener("keydown",teclaTips);
}
function teclaTips(e){if(e.key==="Escape")cerrarTips();}
function cerrarTips(){var o=$("tipsViewer");if(o)o.remove();document.removeEventListener("keydown",teclaTips);}
function tipLike(i,b){var g=loadJSON("bpna_tips_gustos",{});g[i]=!g[i];saveJSON("bpna_tips_gustos",g);
  if(b){b.classList.toggle("on",!!g[i]);b.querySelector("span").textContent=g[i]?"❤️":"🤍";if(g[i]){b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");celebrar(b,["❤️","✨"],8);}}}
function tipGuardar(i,b){var g=loadJSON("bpna_tips_guardados",{});g[i]=!g[i];saveJSON("bpna_tips_guardados",g);
  if(b){b.classList.toggle("on",!!g[i]);b.querySelector("span").textContent=g[i]?"🔖":"📑";b.querySelector("small").textContent=g[i]?"Guardado":"Guardar";if(g[i])showToast("🔖 Tip guardado");}}
function tipCompartir(i){var t=TIPS[i],txt=t.e+" "+t.t+": "+t.x+" — bibliomapa.es";
  if(navigator.share)navigator.share({title:t.t,text:txt}).catch(function(){});else{try{navigator.clipboard.writeText(txt);showToast("Tip copiado");}catch(e){}}}

/* ----- Pantalla de foco (Forest): el árbol a pantalla completa mientras estudias ----- */
var FRASES_FOCO=["Un tema más y te tomas un descanso 💪","Tu árbol crece con cada minuto 🌱","Lo difícil era empezar. Ya lo has hecho.","Concéntrate en esta página, no en todo el temario.","Tu yo del examen te lo va a agradecer 🙌","No salgas de la app: tu árbol te necesita 🌳"];
function abrirFoco(){
  if(!studyTimer.running&&!(pomo.running&&pomo.phase==="focus")){showToast("Empieza una sesión para entrar en modo foco");return;}
  var o=document.createElement("div");o.className="foco";o.id="focoView";
  o.innerHTML='<button class="sv-x foco-x" onclick="cerrarFoco()" aria-label="Salir del modo foco">×</button><div class="foco-tree"></div><div class="foco-time"></div><div class="foco-etapa"></div><div class="foco-frase"></div>'+
    '<div class="foco-acts"><button class="btn ghost" onclick="cerrarFoco()">Salir del modo foco</button></div>';
  document.body.appendChild(o);
  try{if(o.requestFullscreen)o.requestFullscreen().catch(function(){});}catch(e){}
  FOCO_ETAPA=null;pintarFoco();FOCO_T=setInterval(pintarFoco,1000);
}
var FOCO_T=null,FOCO_ETAPA=null;
function pintarFoco(){
  var o=$("focoView"); if(!o)return;
  if(!studyTimer.running&&!(pomo.running&&pomo.phase==="focus")){cerrarFoco();return;}
  var sec=studyTimer.running?elapsedSec():(POMO_FOCUS_MIN*60-pomo.secondsLeft), min=Math.floor(sec/60), e=etapaArbol(min), clave=e+"|"+FOCUS.withered;
  o.querySelector(".foco-time").textContent=studyTimer.running?fmtClock(sec):String(Math.floor(pomo.secondsLeft/60)).padStart(2,"0")+":"+String(pomo.secondsLeft%60).padStart(2,"0");
  if(clave!==FOCO_ETAPA){
    var subio=FOCO_ETAPA!=null&&!FOCUS.withered;FOCO_ETAPA=clave;
    o.querySelector(".foco-tree").innerHTML='<div class="fp-tree'+(subio?' grow':'')+'">'+arbolSVG(Math.max(min,1),FOCUS.withered,(DATA&&DATA.currentSubject)||"",240,especieActual())+'</div>';
    var sig=ETAPAS_ARBOL[e+1];
    o.querySelector(".foco-etapa").textContent=FOCUS.withered?"🥀 Se ha marchitado":ETAPAS_ARBOL[e][1]+(sig?" · "+sig[1].toLowerCase()+" en "+(sig[0]-min)+" min":"");
    if(subio)celebrar(o.querySelector(".foco-tree"),["🌱","🍃","✨"],10);
  }else if(!FOCUS.withered){var sg=ETAPAS_ARBOL[e+1];o.querySelector(".foco-etapa").textContent=ETAPAS_ARBOL[e][1]+(sg?" · "+sg[1].toLowerCase()+" en "+(sg[0]-min)+" min":"");}
  if(sec%20===0||!o.querySelector(".foco-frase").textContent){var f=o.querySelector(".foco-frase");f.textContent=FRASES_FOCO[Math.floor(sec/20)%FRASES_FOCO.length];f.classList.remove("entra");void f.offsetWidth;f.classList.add("entra");}
}
function cerrarFoco(){clearInterval(FOCO_T);var o=$("focoView");if(o)o.remove();try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}}

/* ----- Récord personal: si la sesión (árbol sano, ≥ 15 min) supera la más larga de las anteriores (y ya
   había al menos 3), «Sesión terminada» lo dice con la marca anterior. Solo premia: si no hay récord no
   sale nada (ni «te faltan», ni comparaciones). El CSS va aquí para no tocar index.html. ----- */
function recordSesion(sesion){
  if(!sesion||sesion.focus==="withered"||!(sesion.min>=15))return null;
  var antes=0,n=0;(DATA.sessions||[]).forEach(function(s){if(s===sesion||s.id===sesion.id)return;n++;if(s.min>antes)antes=s.min;});
  return n>=3&&sesion.min>antes?{antes:antes}:null;
}
function recordSesionHTML(sesion){
  var r=recordSesion(sesion); if(!r)return "";
  var hm=function(m){return hMin(Math.round(m)).replace(/^0h /,"");};
  if(!$("recordCss")){var st=document.createElement("style");st.id="recordCss";
    st.textContent='.record-ses{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:10px 12px;border-radius:var(--r-m);background:var(--liga-oro-bg);color:var(--liga-oro-tx);border:1px solid var(--liga-oro);font-size:var(--fs-s);line-height:1.35;animation:pop .6s .4s both}'+
      '.record-ses .rs-ic{font-size:var(--fs-2xl);line-height:1}.record-ses b{display:block;font-size:var(--fs-base)}'+
      '@media (prefers-reduced-motion:reduce){.record-ses{animation:none}}';
    document.head.appendChild(st);}
  return '<div class="record-ses" role="status"><span class="rs-ic" aria-hidden="true">🏅</span><span><b>¡Nuevo récord personal!</b>'+hm(sesion.min)+' seguidos · tu sesión más larga hasta hoy (antes '+hm(r.antes)+')</span></div>';
}

/* ----- Contador de minutos en «Sesión terminada»: la cifra de la sesión sube de 0 a sus minutos (~1 s,
   frenando al final) y, si hoy ya habías estudiado antes, «Hoy llevas 2h 10m». Solo suma: nada de metas
   no cumplidas ni comparaciones. Con «reducir movimiento» sale la cifra final, quieta. ----- */
function cuentaSesionHTML(sesion){
  var m=Math.round(sesion&&sesion.min||0); if(m<1)return "";
  var hoy=0;(DATA.sessions||[]).forEach(function(s){if(s.date===sesion.date)hoy+=s.min||0;});
  if(!(hoy>m))hoy=0;
  if(!$("cuentaCss")){var st=document.createElement("style");st.id="cuentaCss";
    st.textContent='.ses-cuenta{text-align:center;margin:0 0 12px}.ses-cuenta .sc-num{display:block;font-size:var(--fs-5xl);font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;background:linear-gradient(90deg,var(--marca-a),var(--marca-b));-webkit-background-clip:text;background-clip:text;color:transparent}'+
      '.ses-cuenta .sc-num.fin{animation:pop .45s both}.ses-cuenta .sc-lbl{font-size:var(--fs-s);font-weight:700;color:var(--suave);text-transform:uppercase;letter-spacing:.05em}'+
      '.ses-cuenta .sc-hoy{margin-top:4px;font-size:var(--fs-m);color:var(--ok-tx);font-weight:700}'+
      '@media (prefers-reduced-motion:reduce){.ses-cuenta .sc-num.fin{animation:none}}';
    document.head.appendChild(st);}
  return '<div class="ses-cuenta" role="status" aria-label="'+m+' minutos de estudio'+(hoy?', hoy llevas '+hMin(Math.round(hoy)):'')+'">'+
    '<span class="sc-num" data-to="'+m+'" aria-hidden="true">'+m+'</span><span class="sc-lbl" aria-hidden="true">'+(m===1?'minuto':'minutos')+' de estudio</span>'+
    (hoy?'<div class="sc-hoy" aria-hidden="true">📈 Hoy llevas '+hMin(Math.round(hoy)).replace(/^0h /,"")+'</div>':'')+'</div>';
}
function animarCuentaSesion(){
  var el=document.querySelector("#modalRoot .ses-cuenta .sc-num"); if(!el)return;
  var to=+el.dataset.to||0;
  if(sinMovimiento()||to<2||typeof requestAnimationFrame!=="function"){el.textContent=to;return;}
  var dur=Math.min(1400,600+to*8),t0=0;el.textContent="0";
  function paso(t){if(!el.isConnected)return;if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
    el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(paso);else el.classList.add("fin");}
  setTimeout(function(){requestAnimationFrame(paso);},250);
}

/* ----- Semillas que vuelan al marcador: al cerrar «Sesión terminada» con un árbol sano, las 🌰 ganadas
   suben desde la tarjeta hasta el contador (.seeds-n del bosque si se ve; si no, un saco flotante) y este
   cuenta hacia arriba con un rebote. Con «reducir movimiento», la cifra final sin vuelo.
   El @keyframes svRebote vive en index.html (también lo usa #miniMis). ----- */
function estilosVueloSemillas(){
  if($("vueloCss"))return;var st=document.createElement("style");st.id="vueloCss";
  st.textContent='.semilla-vuela{position:fixed;left:0;top:0;z-index:4500;pointer-events:none;font-size:var(--fs-2xl);will-change:transform}'+
    '.saco-semillas{position:fixed;z-index:4400;top:calc(env(safe-area-inset-top,0px) + 74px);right:16px;display:flex;align-items:center;gap:6px;padding:8px 14px;'+
      'border-radius:var(--r-pill);background:var(--glass-fuerte);border:1px solid var(--borde);box-shadow:var(--sombra);backdrop-filter:blur(16px);'+
      'font-size:var(--fs-l);font-weight:800;color:var(--aviso-tx);font-variant-numeric:tabular-nums;animation:fadeIn .25s both;transition:opacity .35s}'+
    '.saco-semillas{flex-wrap:wrap;justify-content:flex-end;max-width:calc(100vw - 32px)}.saco-semillas.con-pista{border-radius:var(--r-xl);row-gap:2px}.saco-pista{flex-basis:100%;text-align:right;font-size:var(--fs-s);font-weight:700;color:var(--suave);line-height:1.3}.saco-pista b{color:var(--ok-tx);font-weight:800}'+
    '.saco-semillas.fuera{opacity:0}.seeds-n.sv-rebote{animation:svRebote .5s cubic-bezier(.34,1.56,.64,1)}'+
    '@media (prefers-reduced-motion:reduce){.saco-semillas{animation:none;transition:none}.seeds-n.sv-rebote{animation:none}}';
  document.head.appendChild(st);
}
function marcadorSemillas(){
  var xs=document.querySelectorAll(".seeds-n");
  for(var i=0;i<xs.length;i++){var r=xs[i].getBoundingClientRect();if(r.width&&r.top>60&&r.bottom<innerHeight-80)return xs[i];}
  var p=document.createElement("div");p.className="saco-semillas";p.setAttribute("role","status");
  p.innerHTML='<span aria-hidden="true">🌰</span><b class="seeds-n"></b>';document.body.appendChild(p);
  return p.querySelector("b");
}
/* «🌸 ¡A 4 🌰 de plantar cerezos!»: bajo el saco, solo si la próxima especie de la tienda queda a 1-10 🌰
   (informativo y en positivo; con todas compradas o más lejos, nada). Se repinta al ganar y al gastar. */
function pistaEspecieSaco(n){
  var e=typeof proxEspecie==="function"?proxEspecie():null,f=e?e.precio-n:0;
  return f>=1&&f<=10?e.icon+' ¡A <b>'+f+' 🌰</b> de plantar '+e.pl+'!':"";
}
function pintarPistaSaco(saco,n){
  if(!saco)return false;var h=pistaEspecieSaco(n),p=saco.querySelector(".saco-pista");
  saco.setAttribute("aria-label",n+" semillas"+(h?". "+h.replace(/<[^>]+>/g,""):""));
  saco.classList.toggle("con-pista",!!h);
  if(!h){if(p)p.remove();return false;}
  if(!p){p=document.createElement("small");p.className="saco-pista";saco.appendChild(p);}
  p.innerHTML=h;return true;
}
function volarSemillas(desde,ganadas){
  ganadas=ganadas|0;if(ganadas<1||!DATA)return;
  estilosVueloSemillas();
  var total=semillas(),el=marcadorSemillas(),saco=el.closest(".saco-semillas");
  if(saco)saco.setAttribute("aria-label",total+" semillas");
  var quitarSaco=function(){if(saco)setTimeout(function(){saco.classList.add("fuera");setTimeout(function(){saco.remove();},sinMovimiento()?0:400);},pintarPistaSaco(saco,total)?3500:2000);};
  if(sinMovimiento()||!el.animate||typeof requestAnimationFrame!=="function"){el.textContent=total;quitarSaco();return;}
  var desdeN=Math.max(0,total-ganadas);el.textContent=desdeN;
  var r=el.getBoundingClientRect(),tx=r.left+r.width/2,ty=r.top+r.height/2;
  var ox=desde&&desde.width?desde.left+desde.width/2:innerWidth/2,oy=desde&&desde.width?desde.top+desde.height/2:innerHeight*.6;
  var k=Math.min(6,ganadas),empezo=false;
  VUELO_FIN=Date.now()+850+k*90+Math.min(900,300+ganadas*40); // las misiones esperan a que acabe este vuelo
  function contar(){
    if(empezo)return;empezo=true;var dur=Math.min(900,300+ganadas*40),t0=0;
    function paso(t){if(!el.isConnected)return;if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
      el.textContent=Math.round(desdeN+(total-desdeN)*e);
      if(p<1)requestAnimationFrame(paso);
      else{el.textContent=total;el.classList.remove("pop","sv-rebote");void el.offsetWidth;el.classList.add("sv-rebote");celebrar(el,["🌰","✨"],6);quitarSaco();}}
    requestAnimationFrame(paso);
  }
  for(var i=0;i<k;i++){
    var s=document.createElement("span");s.className="semilla-vuela";s.textContent="🌰";s.setAttribute("aria-hidden","true");document.body.appendChild(s);
    var lado=(i%2?1:-1)*(20+i*8),mx=(ox+tx)/2+lado,my=Math.min(oy,ty)-60;
    var a=s.animate([
      {transform:"translate("+ox+"px,"+oy+"px) translate(-50%,-50%) scale(.6)",opacity:0},
      {transform:"translate("+ox+"px,"+(oy-14)+"px) translate(-50%,-50%) scale(1.15)",opacity:1,offset:.15},
      {transform:"translate("+mx+"px,"+my+"px) translate(-50%,-50%) scale(1)",opacity:1,offset:.55},
      {transform:"translate("+tx+"px,"+ty+"px) translate(-50%,-50%) scale(.55)",opacity:.9}
    ],{duration:750,delay:i*90,easing:"cubic-bezier(.45,0,.55,1)",fill:"both"});
    (function(q){a.onfinish=function(){q.remove();contar();};a.oncancel=function(){q.remove();contar();};})(s);
  }
}

/* ----- El 🧊 del cofre (o el de cada 7 días seguidos, desde su aviso #toastHielo) vuela a la pastilla de la racha (#streakPill): el del cofre sale de su ventana al cerrarla,
   detrás de las 🌰, y la pastilla enseña «🧊 N» un momento con un rebote suave. Con «reducir movimiento», solo la cifra. ----- */
function estilosVueloHielo(){
  if($("hieloCss"))return;var st=document.createElement("style");st.id="hieloCss";
  // <button> hermano de #streakPill (no dentro: un botón no puede ir dentro de otro), colocado sobre su esquina.
  // El ::before invisible da el área táctil de 44 px sin cambiar el aspecto de la insignia.
  st.textContent='.pill-hielo{position:absolute;z-index:1;margin:0;display:inline-flex;align-items:center;gap:2px;padding:1px 7px;border-radius:var(--r-pill);font-family:inherit;cursor:pointer;-webkit-appearance:none;appearance:none;'+
      'background:var(--ev-ta-bg);color:var(--ev-ta-tx);border:1px solid var(--borde);box-shadow:var(--sombra);font-size:var(--fs-s);font-weight:800;line-height:1.4;white-space:nowrap;font-variant-numeric:tabular-nums;transition:opacity .35s}'+
    '.pill-hielo::before{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:max(100%,44px);transform:translate(-50%,-50%)}'+
    '.pill-hielo:focus-visible{outline:2px solid var(--acento);outline-offset:2px}'+
    '.pill-hielo.fuera{opacity:0;pointer-events:none}.pill-hielo.ph-rebote{animation:svRebote .55s cubic-bezier(.34,1.56,.64,1)}'+
    '.streak-pill.sp-rebote{animation:svRebote .55s cubic-bezier(.34,1.56,.64,1)}'+
    '@media (prefers-reduced-motion:reduce){.pill-hielo{transition:none}.pill-hielo.ph-rebote,.streak-pill.sp-rebote{animation:none}}';
  document.head.appendChild(st);
}
function marcarHieloRacha(p,t,ho){
  var c=document.querySelector(".pill-hielo"),f=DATA.streakFreezes||0,quieto=sinMovimiento();
  if(!c){c=document.createElement("button");c.type="button";c.className="pill-hielo";p.parentNode.insertBefore(c,p.nextSibling);
    c.addEventListener("click",function(){abrirRacha("hielo",c._nuevo);});}
  c._nuevo=t?"":ho||"cofre"; // sin texto = el 🧊 que acaba de volar; ho = de dónde (VUELO.ho: «cofre» o «racha»)
  c.classList.remove("fuera","ph-rebote");c.textContent=t||"🧊 "+f;p.setAttribute("aria-label",t?"Tu racha sigue a salvo":"Tu racha · "+f+(f===1?" congelador":" congeladores"));
  c.setAttribute("aria-label",t?"Tu racha sigue a salvo: ver racha":"Tienes "+f+(f===1?" congelador":" congeladores")+": ver racha");
  // misma esquina que antes (arriba a la derecha de la pastilla): 9 px por encima y 8 px por fuera
  c.style.top=(p.offsetTop-9)+"px";c.style.left=(p.offsetLeft+p.offsetWidth+8-c.offsetWidth)+"px";
  if(!quieto){void c.offsetWidth;c.classList.add("ph-rebote");celebrar(c,["🧊","✨"],6);}
  clearTimeout(p._hielo);p._hielo=setTimeout(function(){c.classList.add("fuera");setTimeout(function(){c.remove();p.setAttribute("aria-label","Tu racha");},quieto?0:400);},3500);
}
// Un congelador ha salvado la racha: la pastilla enseña «🧊 ✓» un instante, en calma (sin hablar del día que faltó).
function hieloSalva(){
  if(!DATA)return;estilosVueloHielo();var p=$("streakPill");if(p&&p.offsetWidth)marcarHieloRacha(p,"🧊 ✓");
}
// Hito de 7/14/21… días con los 3 🧊 ya guardados: no vuela nada, la pastilla de la racha rebota una vez (svRebote). Quieta con «reducir movimiento».
function reboteRacha(){
  if(!DATA)return;estilosVueloHielo();var p=$("streakPill");if(!p||!p.offsetWidth||sinMovimiento())return;
  p.classList.remove("sp-rebote");void p.offsetWidth;p.classList.add("sp-rebote");
  setTimeout(function(){p.classList.remove("sp-rebote");},700);
}
function volarHielo(desde,espera,ho){
  if(!DATA)return;estilosVueloSemillas();estilosVueloHielo();
  var p=$("streakPill"),pr=p&&p.getBoundingClientRect();if(!pr||!pr.width)return;
  if(sinMovimiento()||!document.body.animate){marcarHieloRacha(p,"",ho);return;}
  var tx=pr.left+pr.width/2,ty=pr.top+pr.height/2,ox=desde&&desde.width?desde.left+desde.width/2:innerWidth/2,oy=desde&&desde.width?desde.top+desde.height/2:innerHeight*.5;
  var mx=(ox+tx)/2-30,my=Math.max(24,Math.min(oy,ty)-50);espera=espera|0;
  VUELO_FIN=Math.max(VUELO_FIN,Date.now()+espera+950); // nada más sale de la cola hasta que el 🧊 aterrice
  var s=document.createElement("span");s.className="semilla-vuela hielo-vuela";s.textContent="🧊";s.setAttribute("aria-hidden","true");document.body.appendChild(s);
  var a=s.animate([
    {transform:"translate("+ox+"px,"+oy+"px) translate(-50%,-50%) scale(.6)",opacity:0},
    {transform:"translate("+ox+"px,"+(oy-16)+"px) translate(-50%,-50%) scale(1.2)",opacity:1,offset:.15},
    {transform:"translate("+mx+"px,"+my+"px) translate(-50%,-50%) scale(1)",opacity:1,offset:.55},
    {transform:"translate("+tx+"px,"+ty+"px) translate(-50%,-50%) scale(.5)",opacity:.9}
  ],{duration:850,delay:espera,easing:"cubic-bezier(.45,0,.55,1)",fill:"both"});
  var fin=function(){if(!s.parentNode)return;s.remove();marcarHieloRacha(p,"",ho);};a.onfinish=fin;a.oncancel=fin;
}

/* ----- «🎁 Tu cofre de misiones te espera» en «Sesión terminada»: si al parar quedan las 3 misiones de hoy
   hechas y el cofre sin abrir, una línea en --suave con «Abrirlo» (guarda lo que hayas marcado, cierra y lleva
   al cofre con irAMision("cofre")). Sin rojo, sin prisa, sin animación; con el cofre ya abierto, nada. ----- */
function cofreEspera(){var M=DATA&&DATA.misiones;return !!M&&M.fecha===ymd()&&!M.cofre&&(M.ids||[]).length===3&&M.ids.every(function(id){return M.hechas&&M.hechas[id];});}
/* ----- Misiones que ha cumplido esta sesión en «Sesión terminada»: bajo «0:42 h en …», una línea `.ses-mis` por
   misión con `M.hechas[id]` a partir de `sesion.ts` («✅ Estudia 25 min hoy · +10 🌰», --suave y el premio en --ok-tx).
   Solo las que se ganan estudiando (no «Da kudos…» ni «Apunta un examen», que no son de la sesión). Sin animación;
   si no cumplió ninguna, nada. Si una de ellas cerró la 3.ª, la fila del cofre lo atribuye a la sesión. ----- */
function misionesDeSesion(sesion){
  var M=DATA&&DATA.misiones;if(!M||M.fecha!==ymd()||!M.hechas||!sesion||!sesion.ts)return [];
  return (M.ids||[]).map(misionDef).filter(function(d){var t=d&&M.hechas[d.id]&&Date.parse(M.hechas[d.id]);return t&&t>=sesion.ts&&d.id!=="social"&&d.id!=="agenda";});
}
function misionesSesionHTML(ds){
  if(!ds.length)return "";
  if(!$("sesMisCss")){var st=document.createElement("style");st.id="sesMisCss";
    st.textContent='.ses-mis-l{margin:-8px 0 14px}.ses-mis{font-size:var(--fs-s);font-weight:600;line-height:1.5;color:var(--suave)}.ses-mis b{color:var(--ok-tx);font-weight:800;white-space:nowrap}';
    document.head.appendChild(st);}
  return '<div class="ses-mis-l">'+ds.map(function(d){return '<div class="ses-mis">✅ '+escapeHTML(d.txt)+' · <b>+'+MIS_PREMIO+' 🌰</b></div>';}).join("")+'</div>';
}
function cofreEsperaHTML(deSesion){
  if(!cofreEspera())return "";
  if(!$("cofreEsperaCss")){var st=document.createElement("style");st.id="cofreEsperaCss";
    st.textContent='.ses-cofre{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;padding:4px 4px 4px 12px;border-radius:var(--r-m);border:1px solid var(--borde);background:var(--glass);color:var(--suave);font-size:var(--fs-m);font-weight:700;line-height:1.3;text-align:left}'+
      '.ses-cofre-b{flex:none;min-height:44px;min-width:44px;padding:0 16px;border:1.5px solid var(--acento);border-radius:var(--r-pill);background:var(--glass-fuerte);color:var(--acento-tx);font:inherit;font-weight:800;cursor:pointer}'+
      '.ses-cofre-b:focus-visible{outline:2px solid var(--acento);outline-offset:2px}';
    document.head.appendChild(st);}
  return '<div class="ses-cofre"><span>'+(deSesion?'🎁 ¡Misiones completadas! Tu cofre te espera':'🎁 Tu cofre de misiones te espera')+'</span><button type="button" class="ses-cofre-b" id="sessCofre" aria-label="Abrirlo: ir a tu cofre de misiones">Abrirlo</button></div>';
}

/* ----- Si se cierra «Sesión terminada» con Guardar/Omitir sin «Abrirlo» y el cofre sigue listo, el toast «Sesión
   guardada» lo recuerda una sola vez al día (DATA.misiones.avisoCofre=hoy, y misiones se renueva cada día). Sin botón
   ni insistir; con «Omitir» solo sale el toast si toca este aviso. ----- */
function avisoCofre(){var M=DATA&&DATA.misiones;if(!cofreEspera()||M.avisoCofre===ymd())return "";M.avisoCofre=ymd();saveUserData();return " · 🎁 tu cofre te espera en Estudio";}

/* ----- «🌳 Dos días seguidos plantando y compartiendo» en «Sesión terminada»: solo si esta sesión se empezó
   con «▶ Empezar a estudiar» de la bienvenida que decía «📸 Ayer compartiste…» (el botón guarda en VUELTA_COMP la
   fecha de esa marca). Sale una vez: marca DATA.ultimaCompartida.vuelta=hoy. Solo premio: nada de racha en peligro.
   Con árbol marchito no sale ni gasta la vuelta: se guarda en DATA.vueltaPendiente={fecha:hoy,comp} para que la
   primera sesión sana de HOY la recoja aunque se recargue la app (otro día ya no vale; datos sin el campo: nada). Sin animación. ----- */
var VUELTA_COMP=null,VUELTA_SES=null;   // VUELTA_SES={id,fecha}: la sesión que ganó la vuelta hoy (ver vueltaEnStory)
function vueltaCompHTML(sesion){
  var C=DATA&&DATA.ultimaCompartida, hoy=ymd(), P=DATA&&DATA.vueltaPendiente;
  if(P&&P.fecha!==hoy){delete DATA.vueltaPendiente;P=null;saveUserData();}
  var comp=VUELTA_COMP||(P&&P.comp);
  if(!comp||!C||C.fecha!==comp||C.vuelta||!sesion||sesion.date!==hoy)return "";
  if(sesion.focus==="withered"){if(!P||P.comp!==comp){DATA.vueltaPendiente={fecha:hoy,comp:comp};saveUserData();}return "";}
  C.vuelta=hoy;VUELTA_COMP=null;VUELTA_SES={id:sesion.id,fecha:hoy};delete DATA.vueltaPendiente;saveUserData();
  if(!$("vueltaCompCss")){var st=document.createElement("style");st.id="vueltaCompCss";
    st.textContent='.ses-vuelta{margin:0 0 12px;text-align:center;padding:10px 12px;border-radius:var(--r-m);border:1px solid var(--ok);background:var(--glass);color:var(--ok-tx);font-size:var(--fs-m);font-weight:800;line-height:1.35}';
    document.head.appendChild(st);}
  return '<div class="ses-vuelta" role="status">🌳 Dos días seguidos plantando y compartiendo</div>';
}

/* ----- Sesión terminada (valorar, afluencia, nota) y editar una sesión ----- */
function pedirValoracion(sesion,horasAntes){
  var sel={v:0};
  var plantado=sesion.focus?'<div class="planted'+(sesion.focus==="withered"?' seco':'')+'"><div class="planted-tree">'+arbolSVG(sesion.min,sesion.focus==="withered",sesion.subject||sesion.id,110,sesion.esp)+'</div>'+
    '<div class="planted-txt">'+(sesion.focus==="withered"?'🥀 Tu árbol se marchitó porque saliste de la app. ¡El próximo crecerá!':'🎉 ¡Has plantado un '+ETAPAS_ARBOL[etapaArbol(sesion.min)][1].toLowerCase()+' en tu bosque!'+(Math.floor(sesion.min/5)?'<span class="planted-seeds">🌰 +'+Math.floor(sesion.min/5)+' semillas</span>':''))+'</div></div>':'';
  var barraNivel=horasAntes!=null?nivelProgresoHTML(horasAntes):'', misSes=misionesDeSesion(sesion);
  openModal(plantado+vueltaCompHTML(sesion)+recordSesionHTML(sesion)+cuentaSesionHTML(sesion)+barraNivel+'<h3>Sesión terminada</h3><div class="sub">'+fmtHoras(sesion.min)+' h en '+escapeHTML(cortoNombre(sesion.bib))+(sesion.verif?' · <span class="badge-ok">✓ verificada</span>':'')+'</div>'+misionesSesionHTML(misSes)+cofreEsperaHTML(misSes.length>0)+
    '<label style="font-size:var(--fs-s);font-weight:700;color:var(--suave);text-transform:uppercase;letter-spacing:.05em">¿Qué tal ha ido?</label>'+
    '<div class="prodstars" id="prodStars">'+[1,2,3,4,5].map(function(n){return '<button data-v="'+n+'">★</button>';}).join("")+'</div>'+
    (bibIdxDe(sesion)>=0?'<label style="display:block;margin-top:12px;font-size:var(--fs-s);font-weight:700;color:var(--suave);text-transform:uppercase;letter-spacing:.05em">¿Cómo estaba de llena?</label>'+
      '<div class="occ-quick" id="sessOcc"><button data-l="libre">🟢 Con sitio</button><button data-l="media">🟡 Media</button><button data-l="llena">🔴 Llena</button></div>':'')+
    '<div class="field" style="margin-top:10px"><input type="text" id="sessNote" placeholder="Nota opcional (ej: terminé el tema 4)"></div>'+
    '<button class="btn" id="sessSave">Guardar</button>'+
    '<button type="button" class="btn ghost btn-story" id="sessShare" style="margin-top:10px" aria-label="Compartir: crear una imagen de esta sesión para tus stories" onclick="compartirSesionStory(\''+sesion.id+'\',null,this)">📸 Compartir</button>'+
    '<button class="linkbtn" id="sessSkip" style="display:block;margin:12px auto 0">Omitir</button>',
    function(){
      var bn=document.querySelector(".np-bar i");if(bn)setTimeout(function(){bn.style.width=bn.dataset.to+"%";},350);
      animarCuentaSesion();
      // 🌰 que vuelan al marcador al cerrar (solo árbol sano y con semillas ganadas)
      var semG=sesion.focus==="ok"?Math.floor(sesion.min/5):0;
      var vuelo=function(){if(!semG)return null;var o=document.querySelector("#modalRoot .planted-seeds"),r=o&&o.getBoundingClientRect();return function(){volarSemillas(r,semG);};};
      $("modalBg").addEventListener("click",function(e){if(e.target.id==="modalBg"){var v=vuelo();if(v)setTimeout(v,0);}},true);
      if(sesion.focus==="ok"){confeti(sesion.min>=25?90:45);celebrar(document.querySelector(".planted-tree"),["🌱","🍃","✨","🌟"],12);}
      document.querySelectorAll("#prodStars button").forEach(function(b){
        b.addEventListener("click",function(){
          sel.v=parseInt(b.dataset.v);
          document.querySelectorAll("#prodStars button").forEach(function(x,idx){x.classList.toggle("on",idx<sel.v);if(idx<sel.v){x.classList.remove("pop");void x.offsetWidth;x.classList.add("pop");}});
        });
      });
      var occSel=null;
      document.querySelectorAll("#sessOcc button").forEach(function(b){
        b.addEventListener("click",function(){occSel=b.dataset.l;document.querySelectorAll("#sessOcc button").forEach(function(x){x.classList.toggle("on",x===b);});});
      });
      var guardar=function(alCofre){
        // la afluencia solo vale si la sesión acaba de terminar (no se reporta para una sesión antigua)
        if(occSel&&bibIdxDe(sesion)>=0)addOccReport(bibIdxDe(sesion),occSel,true);
        sesion.prod=sel.v||null; sesion.note=$("sessNote").value.trim();var v=vuelo();
        saveUserData();socialShareSession(sesion);closeModal();renderProfile();renderStudy();if(alCofre)irAMision("cofre");else showToast("Sesión guardada"+avisoCofre());if(v)v();
        if(horasAntes!=null)comprobarSubidaNivel(horasAntes);
      };
      var omitir=function(alCofre){var v=vuelo(),av=alCofre?"":avisoCofre();closeModal();if(alCofre)irAMision("cofre");else if(av)showToast("Sesión guardada"+av);if(v)v();if(horasAntes!=null)comprobarSubidaNivel(horasAntes);};
      $("sessSave").addEventListener("click",function(){guardar(false);});
      $("sessSkip").addEventListener("click",function(){omitir(false);});
      // «Abrirlo»: si ya has marcado algo (estrellas, afluencia o nota) se guarda; si no, como «Omitir»
      var sc=$("sessCofre");if(sc)sc.addEventListener("click",function(){if(sel.v||occSel||$("sessNote").value.trim())guardar(true);else omitir(true);});
    });
}
function editarSesion(idx){
  var s=DATA.sessions[idx]; if(!s)return;
  openModal('<h3>Editar sesión</h3><div class="sub">'+escapeHTML(fmtFeedDate(s.date))+' · '+escapeHTML(cortoNombre(s.bib))+'</div>'+
    '<div class="field"><label>Minutos estudiados</label><input type="number" id="edMin" min="1" max="960" value="'+s.min+'"></div>'+
    '<button class="btn" id="edSave">Guardar</button>'+
    '<button class="linkbtn" id="edDel" style="display:block;margin:14px auto 0;color:var(--peligro-tx)">Borrar esta sesión</button>',function(){
    $("edSave").addEventListener("click",function(){
      var m=parseInt($("edMin").value,10); if(!(m>=1&&m<=960)){showToast("Pon entre 1 y 960 minutos");return;}
      s.min=m;s.sec=m*60;saveUserData();socialShareSession(s);closeModal();renderStudy();renderProfile();showToast("Sesión actualizada");
    });
    $("edDel").addEventListener("click",function(){
      if(!confirm("¿Borrar esta sesión? Se descontará de tus horas y rachas."))return;
      DATA.sessions.splice(idx,1);saveUserData();
      var sb=socialClient(); if(sb&&SOCIAL.user)sb.from("shared_sessions").delete().eq("owner_id",SOCIAL.user.id).eq("local_id",s.id);
      closeModal();renderStudy();renderProfile();showToast("Sesión borrada");
    });
  });
}

/* ----- Agenda: ventana de un día (añadir y borrar eventos) ----- */
function openDayModal(key){
  var parts=key.split("-");
  var titulo=parts[2]+" de "+MESES[parseInt(parts[1])-1];
  var evs=DATA.events[key]||[];
  var listHTML="";
  if(evs.length){evs.forEach(function(ev,idx){
    listHTML+='<div class="ev-item"><span class="tag ev-'+ev.type+'"></span><div class="et"><b>'+escapeHTML(ev.title)+'</b><small>'+ev.type+(ev.pendShare?' · 📡 se compartirá al volver la red':ev.shared?' · 👥 compartido con amigos':'')+(ev.type==="examen"&&ev.shared?prayCountMine(ev.id):'')+'</small></div><button class="del" data-i="'+idx+'">×</button></div>';
  });}else{listHTML='<div class="empty-note">Sin eventos este día</div>';}
  listHTML+='<div id="dayFriendEvs">'+diaAmigosHTML(key)+'</div>';
  openModal('<h3>'+titulo+'</h3><div class="sub">Exámenes, tareas y otros eventos</div>'+
    '<div id="dayEvs" data-k="'+key+'">'+listHTML+'</div>'+
    '<div style="border-top:1px solid rgba(148,163,184,.3);margin:16px 0 14px"></div>'+
    '<div class="seg" id="evType"><button data-t="examen" class="on">Examen</button><button data-t="tarea">Tarea</button><button data-t="otro">Otro</button></div>'+
    '<div class="field"><input type="text" id="evTitle" placeholder="Ej: Examen de Cálculo II"></div>'+
    '<label id="evShareWrap" style="display:flex;align-items:center;gap:9px;margin:-2px 0 14px;font-size:var(--fs-m);color:var(--suave);font-weight:700"><input type="checkbox" id="evShareExam" checked> Compartir con mis amigos (lo verán en su Agenda)</label>'+
    '<button class="btn" id="evAdd">Añadir</button>',
    function(){
      var selType="examen";
      // Con cuenta pero sin conexión (Supabase sin cargar) también se puede marcar: se comparte al volver la red
      var puedeCompartir=!!SOCIAL.user||(!esInvitado()&&haySesionNube());
      $("evShareWrap").style.display=puedeCompartir?"flex":"none";
      document.querySelectorAll("#evType button").forEach(function(b){b.addEventListener("click",function(){
        document.querySelectorAll("#evType button").forEach(function(x){x.classList.remove("on");});
        b.classList.add("on");selType=b.dataset.t;});});
      $("evAdd").addEventListener("click",function(){
        var t=$("evTitle").value.trim();if(!t)return;
        if(!DATA.events[key])DATA.events[key]=[];
        var compartir=puedeCompartir&&$("evShareExam").checked;
        var evObj={id:genId(),title:t,type:selType,shared:compartir};
        DATA.events[key].push(evObj);saveUserData();closeModal();renderCal();registrarAccion("agenda");
        if(compartir)socialShareEvent({id:evObj.id,title:evObj.title,type:selType,date:key});
      });
      document.querySelectorAll("#dayEvs .del").forEach(function(btn){btn.addEventListener("click",function(){
        var idx=parseInt(btn.dataset.i);var removed=DATA.events[key][idx];
        DATA.events[key].splice(idx,1);
        if(!DATA.events[key].length)delete DATA.events[key];
        saveUserData();closeModal();renderCal();openDayModal(key);
        if(removed&&removed.shared)socialDeleteSharedEvent({id:removed.id});
      });});
    });
}

/* ----- Ocupación habitual de una biblioteca (tendencia de Supabase) ----- */
async function showOccHistory(i){
  var wrap=document.getElementById("occHist"+i); if(!wrap)return;
  wrap.innerHTML='<div class="occ-empty">Cargando tendencia…</div>';
  await cargarSupabase();
  var sb=socialClient();
  if(!sb){wrap.innerHTML='<div class="occ-empty">Configura Supabase para ver la tendencia histórica</div>';return;}
  var res=await sb.from("occupancy_reports").select("level,created_at").eq("bib_index",i).limit(500);
  if(res.error||!res.data||!res.data.length){wrap.innerHTML='<div class="occ-empty">Aún no hay suficientes datos históricos</div>';return;}
  var buckets={"Mañana":[],"Tarde":[],"Noche":[]};
  res.data.forEach(function(r){
    var h=new Date(r.created_at).getHours();
    var b=h<14?"Mañana":(h<20?"Tarde":"Noche");
    var sc=OCC_LEVELS[r.level]?OCC_LEVELS[r.level].score:null;
    if(sc)buckets[b].push(sc);
  });
  var html='<div class="occ-title" style="margin-top:8px">Ocupación habitual</div><div class="occ-hist">';
  ["Mañana","Tarde","Noche"].forEach(function(k){
    var arr=buckets[k];
    if(!arr.length){html+='<div class="occ-hist-bar"><div class="ohb-track"></div><small>'+k+'</small></div>';return;}
    var avg=arr.reduce(function(a,b){return a+b;},0)/arr.length;
    var pct=Math.max(10,Math.round((avg-1)/2*100));
    var cls=avg>=2.35?"od-llena":(avg>=1.65?"od-media":"od-libre");
    html+='<div class="occ-hist-bar"><div class="ohb-track"><div class="ohb-fill '+cls+'" style="height:'+pct+'%"></div></div><small>'+k+'</small></div>';
  });
  html+='</div><div class="occ-source">Basado en '+res.data.length+' reportes históricos de todos los usuarios.</div>';
  wrap.innerHTML=html;
}

/* ----- «¡Qué alegría verte!»: si vuelves tras ≥ 3 días sin estudiar, la bienvenida cambia la racha por un
   saludo cálido con lo que ya has logrado (horas totales y tu árbol más grande o tu sesión más larga).
   Solo premia: nunca dice cuántos días faltaste ni que la racha se perdió (sin llama apagada). ----- */
function vueltaBienvenida(){
  var L=(DATA&&DATA.sessions)||[]; if(!L.length)return null;
  var ult="",tot=0,larga=0,arbol=null;
  L.forEach(function(s){if(s.date>ult)ult=s.date;tot+=s.min||0;if(s.min>larga)larga=s.min;if(s.focus!=="withered"&&(!arbol||s.min>arbol.min))arbol=s;});
  var dias=Math.round((new Date(ymd()+"T00:00:00")-new Date(ult+"T00:00:00"))/864e5);
  return dias>=3?{tot:tot,larga:larga,arbol:arbol}:null;
}
function vueltaBienvenidaHTML(nombre){
  var V=vueltaBienvenida(); if(!V)return "";
  var hm=function(m){return hMin(Math.round(m)).replace(/^0h /,"").replace(/h 0m$/,"h");};
  if(!$("bvVueltaCss")){var st=document.createElement("style");st.id="bvVueltaCss";
    st.textContent='.bv-arbol{display:inline-block;margin-bottom:8px;animation:growIn .8s cubic-bezier(.34,1.56,.64,1)}.bv-arbol svg{display:block}.bv-arbol.emoji{font-size:var(--fs-5xl);line-height:1}.bv-bosque .nw{white-space:nowrap}'+
      '.bv-bosque{margin:10px 0;padding:10px 12px;border-radius:var(--r-m);font-size:var(--fs-m);text-align:left;background:var(--ev-ot-bg);color:var(--ev-ot-tx);line-height:1.45}'+
      '@media (prefers-reduced-motion:reduce){.bv-arbol{animation:none}}';
    document.head.appendChild(st);}
  var A=V.arbol, icono=A&&A.min>=10?'<div class="bv-arbol" aria-hidden="true">'+arbolSVG(A.min,false,A.subject||A.id,96,A.esp)+'</div>':'<div class="bv-arbol emoji" aria-hidden="true">🌱</div>';
  var hito=A&&A.min>=10?'🌳 Tu árbol más grande: <b>'+ETAPAS_ARBOL[etapaArbol(A.min)][1].toLowerCase()+'</b> de <span class="nw">'+hm(A.min)+'</span>. ¡Tu bosque te espera!'
    :'⏱️ Tu sesión más larga: <b>'+hm(V.larga)+'</b>. ¡Tu bosque te espera!';
  return icono+'<h3>¡Qué alegría verte'+nombre+'!</h3>'+
    '<div class="sub">Ya llevas <b>'+hm(V.tot)+'</b> estudiadas con Bibliomapa. ¡Cada minuto suma!</div>'+
    '<div class="bv-bosque">'+hito+'</div>';
}

/* ----- «📸 Ayer compartiste 0h 52m · ¿plantamos otro árbol hoy?»: si ayer (fecha local) compartiste una sesión
   (DATA.ultimaCompartida, la guardan compartirSesionStory, compartirBosque y compartirSemana) y hoy aún no has estudiado, la bienvenida diaria lo
   recuerda UNA vez (marca .vista) para que compartir lleve de vuelta a estudiar. Solo invita: sin racha en peligro.
   Orden en la ventana: cabecera (racha o «¡Qué alegría verte!») → esta tarjeta → examen → misiones → consejo. ----- */
function compartidaAyer(){
  var C=DATA&&DATA.ultimaCompartida, ay=new Date();ay.setDate(ay.getDate()-1);
  if(!C||C.fecha!==ymd(ay)||C.vista||!(C.min>0))return null;
  var hoy=ymd();if((DATA.sessions||[]).some(function(s){return s.date===hoy;}))return null;
  return C;
}

/* ----- Bienvenida diaria (Duolingo): la ventana; bienvenidaDiaria() de app.js decide si toca y la pide a los 900 ms ----- */
function pintarBienvenidaDiaria(){
  if(document.querySelector(".modal-bg")||$("storyViewer"))return;
  var h=new Date().getHours(), saludo=h<6?"Buenas noches":h<14?"Buenos días":h<21?"Buenas tardes":"Buenas noches";
  var u=(Brain.getUsers()[CURRENT]||{}).name, nombre=u&&!esInvitado()?", "+u.split(" ")[0]:"";
  var n=streakDays(), M=misionesDeHoy(), tip=TIPS[hashStr(ymd())%TIPS.length], ex=proximoExamen();
  var dEx=ex?Math.round((new Date(ex.k+"T00:00:00")-new Date(ymd()+"T00:00:00"))/864e5):null;
  var C=compartidaAyer(); if(C){C.vista=ymd();saveUserData();}
  var cab=vueltaBienvenidaHTML(nombre)||'<div class="bv-fuego'+(n?'':' apagado')+'">🔥</div><h3>'+saludo+nombre+'</h3>'+
    '<div class="sub">'+(n?'Llevas <b>'+n+(n===1?' día':' días')+'</b> de racha.'+(C?'':' ¡Que no se apague hoy!'):'Hoy es un buen día para empezar una racha.')+'</div>';
  openModal('<div class="bienvenida">'+cab+
    (C?'<div class="bv-comp" role="note">📸 Ayer compartiste '+(C.tipo==="bosque"?'tu bosque de ':C.tipo==="semana"?'tu semana de ':'')+'<b>'+hMin(C.min)+'</b> · ¿plantamos otro árbol hoy? 🌱</div>':'')+
    (ex&&dEx<=14?'<div class="bv-ex">📅 <b>'+escapeHTML(ex.ev.title)+'</b> · '+(dEx===0?'¡es hoy!':dEx===1?'mañana':'en '+dEx+' días')+'</div>':'')+
    '<div class="bv-mis">🎯 Misiones de hoy: '+M.ids.map(function(id){var d=misionDef(id);return d?d.icon:'';}).join(" ")+' · cofre al completarlas</div>'+
    '<div class="bv-tip">'+tip.e+' <b>'+escapeHTML(tip.t)+'</b>: '+escapeHTML(tip.x)+'</div>'+
    '<button class="btn bv-go" id="bvEstudiar" onclick="'+(C?'VUELTA_COMP=\''+C.fecha+'\';':'')+'closeModal();goView(\'study\');setTimeout(function(){var b=$(\'btnStart\');if(b)b.click();},250)">▶ '+(C?'Empezar a estudiar':'Estudiar ahora')+'</button>'+
    '<button class="linkbtn" onclick="closeModal()" style="display:block;margin:12px auto 0">Más tarde</button></div>',
    C?function(){var b=$("bvEstudiar");if(b)b.focus();}:null);
}
/* ----- Ficha de una biblioteca (horario, verificación, confirmaciones, acceso y recursos) (movido desde app.js el 2026-11-13) ----- */
function recursosHTML(b){
  var RES_LABELS={wifi:"📶 Wifi",enchufes:"🔌 Enchufes",salas_grupo:"👥 Salas de grupo",impresora:"🖨️ Impresora/fotocopias",cafeteria:"☕ Cafetería",silencio:"🤫 Zona de silencio",ordenadores:"💻 Ordenadores"};
  var s='<div class="hours"><h4>Aforo y recursos</h4>';
  s+='<div style="font-size:var(--fs-s);color:var(--suave)">🪑 Aforo: '+(b.capacidad?(b.capacidad+" puestos"):"sin confirmar")+'</div>';
  s+='<div style="font-size:var(--fs-s);color:var(--suave);margin-top:4px">💶 '+(b.gratuito===true?"Gratuito":(b.gratuito===false?"De pago":"Coste sin confirmar"))+'</div>';
  if(b.recursos&&b.recursos.length){
    var txt=b.recursos.map(function(r){return RES_LABELS[r]||r;}).join(" · ");
    s+='<div style="font-size:var(--fs-s);color:var(--suave);margin-top:4px">'+txt+'</div>';
  }else{
    s+='<div style="font-size:var(--fs-xs);color:var(--suave);margin-top:4px;font-style:italic">Recursos disponibles sin confirmar todavía.</div>';
  }
  s+='</div>';
  return s;
}
function openBibDetailModal(i){
  var b=BIBLIOTECAS[i], verano=esVeranoDe(b,new Date()), abierto=estadoBib(b);
  var s='<div class="pop" style="padding:0"><h2>'+escapeHTML(b.nombre)+'</h2>';
  s+='<div class="estado '+(b.sinHorario?"unk":(abierto?"open":"closed"))+'">'+(b.sinHorario?"● Horario sin confirmar":(abierto?"● Abierto ahora":"● Cerrado ahora"))+'</div>'+favBtnHTML(i,true);
  if(b.rating!=null)s+='<div class="rate-line"><b>★ '+b.rating.toFixed(1)+'</b> · '+b.reviews+' reseñas</div>';
  s+='<div class="dir"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6c5ce7" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg><span>'+escapeHTML(b.dir)+'</span></div>';
  s+='<div class="bib-actions"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+b.lat+','+b.lon+'">🧭 Cómo llegar</a>'+
    (b.tel?'<a class="btn sm ghost" href="tel:'+escapeHTML(b.tel.replace(/\s/g,""))+'">📞 Llamar</a>':'')+
    (b.web&&/^https?:\/\//.test(b.web)?'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+escapeHTML(b.web)+'">🌐 Web</a>':'')+'</div>'+shareBibBtnHTML(i);
  s+=notaExamenHTML(b,false);
  var cal=horarioVigente(b),hoy=new Date().getDay(),exHoy=b._examenSem&&b._examen.some(function(e){return tramosExamen(e,new Date())!==null;});
  if(b.sinHorario){
    s+='<div class="hours"><h4>Horario</h4><div style="font-size:var(--fs-s);color:var(--suave)">Sin confirmar todavía'+(b.web?': consúltalo en su web.':'.')+
      ' <button class="linkbtn" onclick="closeModal();enviarSugerencia('+jsArg("Horario de "+b.nombre)+')">¿Lo sabes? Cuéntanoslo</button></div></div>';
  }else{
  s+='<div class="hours"><h4>'+(exHoy?"Horario de estos días (exámenes)":(verano?"Horario de verano":"Horario de invierno"))+'</h4><table>';
  for(var d=1;d<=7;d++){var di=d%7,tr=cal[di]||[];
    var txt=tr.length?tr.map(function(t){return fmtHoras(t[0])+"–"+fmtHoras(t[1]);}).join(", "):'<span class="closed-day">Cerrado</span>';
    s+='<tr class="'+(di===hoy?"today":"")+'"><td>'+DIAS[di]+'</td><td>'+txt+'</td></tr>';}
  s+='</table>'+(b.notaHorario?'<div style="font-size:var(--fs-xs);color:var(--suave);margin-top:6px">'+escapeHTML(b.notaHorario)+'</div>':'')+
    verificacionHorarioHTML(b)+
    '<div class="hr-acciones"><button class="btn sm ghost" onclick="confirmarHorario('+i+')">✓ Sigue siendo correcto</button>'+
    '<button class="btn sm ghost" onclick="reportarHorario('+i+')">⚠ Reportar horario incorrecto</button></div>'+
    '<div class="hr-conf" id="hrConf"></div></div>';
  }
  s+=accesoAccesibilidadHTML(b);
  s+=recursosHTML(b);
  s+=occControlsHTML(i);
  s+='<button class="btnstudy" onclick="closeModal();startStudyAt('+i+')">▶ Estudiar aquí</button>';
  s+='<button class="linkbtn" style="display:block;margin:10px auto 0;font-size:var(--fs-s)" onclick="closeModal();enviarSugerencia('+jsArg(b.nombre)+')">Avisar de un error en esta ficha</button>';
  s+='</div>';
  openModal(s,function(){if(!b.sinHorario)pintarConfirmaciones(b.nombre);});
}
/* ===== Verificación del horario y reportes (idea de MassTimes.org) =====
   La fecha oficial sale solo de los datos (h.fv en bibliotecas-espana.js); nunca se inventa.
   Las confirmaciones de usuarios se muestran aparte y no sustituyen a esa verificación. */
const HR_DIAS_VIEJO=180;
function fmtFechaLarga(iso){var p=String(iso).split("-");return (+p[2])+" de "+MESES[+p[1]-1]+" de "+p[0];}
function verificacionHorarioHTML(b){
  var fuente=b.fuenteHorario&&/^https?:\/\//.test(b.fuenteHorario)?'<a target="_blank" rel="noopener" href="'+escapeHTML(b.fuenteHorario)+'">fuente</a>':'';
  var s='<div class="hr-verif">', aviso='';
  if(b.verificadoHorario&&/^\d{4}-\d{2}-\d{2}$/.test(b.verificadoHorario)){
    var dias=Math.floor((Date.now()-new Date(b.verificadoHorario+"T00:00:00").getTime())/86400000);
    s+='Horario verificado el '+fmtFechaLarga(b.verificadoHorario)+(fuente?' · '+fuente:'');
    if(dias>HR_DIAS_VIEJO)aviso='<span class="hr-viejo">⚠ Hace más de '+HR_DIAS_VIEJO+' días: puede estar desactualizado</span>';
  }else{
    s+='Horario sin fecha de verificación'+(fuente?' · '+fuente:'');
  }
  return s+' · puede cambiar en festivos'+aviso+'</div>';
}
// Recuento agregado (función horario_confirmaciones del SQL: no expone user_id). Sin la librería de
// Supabase cargada se usa fetch directo para no descargarla solo por abrir una ficha. Si la función
// aún no existe en Supabase, no se muestra nada y no se vuelve a pedir en esta visita.
var HR_RPC_OFF=false;
function pedirConfirmaciones(nombre){
  if(HR_RPC_OFF||!socialKeysOk())return Promise.resolve(null);
  var sb=socialClient();
  var p=sb?sb.rpc("horario_confirmaciones",{p_bib:nombre}).then(function(r){if(r.error)throw r.error;return r.data;})
    :fetch(SUPABASE_URL+"/rest/v1/rpc/horario_confirmaciones",{method:"POST",
      headers:{apikey:SUPABASE_ANON_KEY,"Content-Type":"application/json"},body:JSON.stringify({p_bib:nombre})})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
  return p.then(function(d){return (d&&d[0])||null;}).catch(function(){HR_RPC_OFF=true;return null;});
}
function pintarConfirmaciones(nombre){
  pedirConfirmaciones(nombre).then(function(d){
    var el=$("hrConf"); if(!el||!d)return;
    var n=+d.confirmaciones||0; if(!n){el.textContent="";return;}
    el.textContent="👍 "+(n===1?"1 persona lo confirmó":n+" personas lo confirmaron")+" en los últimos 90 días (no sustituye a la verificación oficial)";
  });
}
function accesoAccesibilidadHTML(b){
  var ac=b.acceso||{tipo:"desconocido"}, ax=b.accesibilidad||{};
  var tipoTxt = ac.tipo==="libre" ? "🔓 Entrada libre y gratuita"
    : ac.tipo==="restringido" ? "🔒 Acceso restringido / requiere carnet"
    : "❔ Tipo de acceso: sin confirmar";
  var s='<div class="hours"><h4>Acceso</h4><div style="font-size:var(--fs-s);color:var(--suave)">'+escapeHTML(tipoTxt)+(ac.detalle?' · '+escapeHTML(ac.detalle):'')+
    (ac.web&&/^https?:\/\//.test(b.web||"")?(/ en$/.test(ac.detalle)?' ':' · ')+'<a class="linkbtn" target="_blank" rel="noopener" href="'+escapeHTML(b.web)+'">su web ↗</a>':'')+'</div>';
  var badges=[];
  if(ax.sillaRuedas===true)badges.push("♿ Accesible en silla de ruedas");
  if(ax.sillaRuedas===false)badges.push("♿ No adaptada");
  if(ax.turistas===true)badges.push("🧳 Admite visitantes ocasionales");
  if(ax.gratisDias)badges.push("🎟️ "+escapeHTML(ax.gratisDias));
  if(badges.length)s+='<div style="font-size:var(--fs-s);color:var(--suave);margin-top:5px">'+badges.join(" · ")+'</div>';
  if(ax.notas&&ax.notas!=="Sin confirmar")s+='<div style="font-size:var(--fs-xs);color:var(--suave);margin-top:5px">'+escapeHTML(ax.notas)+'</div>';
  s+='</div>';
  return s;
}
/* ----- Rezar por el examen de un amigo (movido desde app.js el 2026-11-13) ----- */
async function prayForExam(localId,ownerId,title,btn){
  var sb=socialClient(); if(!sb||!SOCIAL.user){showToast("Necesitas amigos y Supabase configurado");return;}
  if(btn){btn.disabled=true;btn.classList.add("on","pop");var nEl=btn.querySelector(".pray-n");if(nEl)nEl.textContent=(SOCIAL.prayerCounts[localId]||0)+1;var l=btn.querySelector(".pray-lbl");if(l)l.textContent="Rezaste";
    if(typeof celebrar==="function")celebrar(btn,["🙏","✨","🕯️","💜"]);}
  var name=(SOCIAL.profile&&SOCIAL.profile.name)||"Alguien";
  var ins=await sb.from("prayers").insert({event_owner_id:ownerId,event_local_id:localId,event_title:title,prayed_by_id:SOCIAL.user.id,prayed_by_name:name});
  if(ins.error){
    if(ins.error.code==="23505"){showToast("Ya habías rezado por este examen 🙏");}
    else{showToast("No se pudo registrar: "+ins.error.message);}
    return;
  }
  showToast("🙏 Has rezado por el examen de "+title);registrarAccion("social");
  if(DATA&&!DATA.badges.first_prayer){DATA.badges.first_prayer=new Date().toISOString();saveUserData();}
  await socialLoadPrayerCounts();
  renderCalFriendExams();socialRenderFriendEvents();
  var dm=document.querySelector("#dayEvs");if(dm&&dm.dataset.k)refrescarDiaAmigos(dm.dataset.k);
}
/* ----- Añadir amigo por código (movido desde app.js el 2026-11-13) ----- */
async function socialAddFriendFromInput(){
  var code=$("friendCodeInput").value.trim().toUpperCase();
  if(!code){showToast("Pega el código de tu amigo");return;}
  var sb=socialClient(); if(!sb||!SOCIAL.user){showToast("Configura Supabase e inicia sesión");return;}
  if(SOCIAL.profile&&code===String(SOCIAL.profile.friend_code).toUpperCase()){showToast("Ese es tu propio código");return;}
  var pr=await sb.from("profiles").select("id,name,friend_code").eq("friend_code",code).maybeSingle();
  if(pr.error||!pr.data){showToast("No encuentro ese código");return;}
  var other=pr.data.id, me=SOCIAL.user.id;
  var a=await sb.from("friendships").select("id,status").eq("requester_id",me).eq("addressee_id",other).maybeSingle();
  var b=await sb.from("friendships").select("id,status").eq("requester_id",other).eq("addressee_id",me).maybeSingle();
  if(a.data||b.data){showToast("Ya existe una solicitud o amistad con esa persona");return;}
  var ins=await sb.from("friendships").insert({requester_id:me,addressee_id:other,status:"pending"});
  if(ins.error){showToast("No se pudo enviar: "+ins.error.message);return;}
  $("friendCodeInput").value="";showToast("Solicitud enviada a "+(pr.data.name||"tu amigo"));socialRefreshAll();
}
/* ----- Reaccionar a una sesión (movido desde app.js el 2026-11-13) ----- */
async function reaccionar(localId,ownerId,emoji){
  if(!socialClient()||!SOCIAL.user||!REACCIONES.some(function(r){return r[0]===emoji;}))return;
  var k=reacKey(localId,ownerId), poner=!(SOCIAL.reactsMine[k]&&SOCIAL.reactsMine[k][emoji]);
  reacAplicar(k,emoji,poner);
  reacPintar(localId,ownerId,emoji);
  if(poner){if(navigator.vibrate)try{navigator.vibrate(12);}catch(e){}registrarAccion("social");}
  if(!SOCIAL.reactsOk){
    var mias=loadJSON(reacLocalKey(),{})||{};
    if(poner){mias[k]=mias[k]||{};mias[k][emoji]=true;}else if(mias[k]){delete mias[k][emoji];if(!Object.keys(mias[k]).length)delete mias[k];}
    saveJSON(reacLocalKey(),mias);return;
  }
  var sb=socialClient(), q=sb.from("session_reactions"), res;
  if(poner)res=await q.insert({session_local_id:localId,session_owner_id:ownerId,user_id:SOCIAL.user.id,emoji:emoji});
  else res=await q.delete().eq("session_local_id",localId).eq("session_owner_id",ownerId).eq("user_id",SOCIAL.user.id).eq("emoji",emoji);
  if(!res.error||res.error.code==="23505")return;
  if(tableMissing(res,"session_reactions")){
    // la tabla aún no existe: se queda la reacción en este dispositivo
    SOCIAL.reactsOk=false;saveJSON("bpna_reac_sin_tabla",Date.now());
    var mias2=loadJSON(reacLocalKey(),{})||{};
    Object.keys(SOCIAL.reactsMine).forEach(function(kk){var o=SOCIAL.reactsMine[kk];if(Object.keys(o).length)mias2[kk]=Object.assign({},o);});
    saveJSON(reacLocalKey(),mias2);reacCargarLocal();reacPintar(localId,ownerId,"");return;
  }
  reacAplicar(k,emoji,!poner);reacPintar(localId,ownerId,"");
  showToast("No se pudo guardar la reacción");
}
/* ----- Cerrar sesión (movido desde app.js el 2026-11-13) ----- */
async function logout(){
  PRESENCIA_VISTA=null;
  // stopStudy(true): sin el diálogo de valoración, que se quedaba encima del login sin usuario.
  if(studyTimer.running){stopStudy(true);showToast("Sesión de estudio guardada");}
  pomoReset();closeModal();releaseWakeLock();
  if(socialClient()){try{await socialClearPresence();}catch(e){}try{await socialClient().auth.signOut();}catch(e){}}
  if(SOCIAL.timer)clearInterval(SOCIAL.timer);
  SOCIAL.comments={};SOCIAL.commentsOpen={};SOCIAL.commentDrafts={};SOCIAL.myCommentsAt=0;
  // limpia lo social de la cuenta anterior antes de seguir como invitado
  if(window.__map)SOCIAL.friendMarkers.forEach(function(m){try{window.__map.removeLayer(m);}catch(e){}});
  SOCIAL.user=null;SOCIAL.profile=null;SOCIAL.friends=[];SOCIAL.requests=[];SOCIAL.sent=[];SOCIAL.events=[];SOCIAL.presence=[];SOCIAL.friendMarkers=[];SOCIAL.timer=null;
  SOCIAL.friendSessions=[];SOCIAL.leaderboard=[];SOCIAL.room=null;SOCIAL.roomMembers=[];try{localStorage.removeItem(SALA_KEY);}catch(e){}
  SOCIAL.blocked={};SOCIAL.eventsAll=[];SOCIAL.presenceAll=[];
  Brain.clearSession();
  CURRENT=null;DATA=null;
  entrarComoInvitado();
}
/* ----- Bosques de los amigos (movido desde app.js el 2026-11-13) ----- */
function abrirBosquesAmigos(){
  var am=(SOCIAL.friends||[]).filter(function(f){return !isBlocked(f.profile.id);});
  openModal('<h3>🌳 Bosques de tus amigos</h3><div class="sub">Solo cuenta lo que cada uno comparte (últimos 30 días).</div>'+
    '<div class="pick-list">'+am.map(function(f){return '<button onclick="verBosqueAmigo('+jsArg(f.profile.id)+')"><b>'+escapeHTML(f.profile.name||"Amigo")+'</b></button>';}).join("")+'</div>');
}
async function verBosqueAmigo(id){
  var sb=socialClient(); if(!sb||!SOCIAL.user)return;
  var nombre=socialNameById(id), desde=new Date();desde.setDate(desde.getDate()-30);
  openModal('<h3>🌳 El bosque de '+escapeHTML(nombre)+'</h3><div class="sub">Cargando…</div>');
  var res=await sb.from("shared_sessions").select("local_id,minutes,date,focus,subject,created_at").eq("owner_id",id).gte("date",ymd(desde)).order("created_at",{ascending:true}).limit(300);
  var ses=(res.data||[]).map(function(s){return {id:s.local_id,min:s.minutes||0,date:s.date,focus:s.focus,subject:s.subject,ts:Date.parse(s.created_at)||0};});
  openModal('<h3>🌳 El bosque de '+escapeHTML(nombre)+'</h3><div class="sub">'+resumenBosque(ses)+' · últimos 30 días</div>'+
    bosqueHTML(ses,escapeHTML(nombre)+" aún no ha compartido sesiones.")+
    '<button class="btn ghost" style="margin-top:14px" onclick="abrirBosquesAmigos()">← Otros amigos</button>');
}
/* ----- Compartir dónde estudias (movido desde app.js el 2026-11-13) ----- */
/* ===================== COMPARTIR ESTADO ===================== */
function compartirEstado(){
  if(!studyTimer.running||studyTimer.bibIndex<0){showToast("Empieza una sesión en una biblioteca para compartir dónde estudias");return;}
  var b=BIBLIOTECAS[studyTimer.bibIndex];
  var users=Brain.getUsers(); var nombre=(users[CURRENT]&&users[CURRENT].name)||"Alguien";
  var cierre=minutosHastaCierre(b);
  var hasta=""; if(cierre>0){var fin=new Date(Date.now()+cierre*60000);hasta=String(fin.getHours()).padStart(2,"0")+":"+String(fin.getMinutes()).padStart(2,"0");}
  var payload={n:nombre,b:studyTimer.bibIndex,t:Date.now(),h:hasta};
  var code=btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  var base=location.href.split("#")[0];
  var link=base+"#study="+code;
  var msg=nombre+" está estudiando en "+b.nombre+(hasta?" (hasta ~"+hasta+")":"")+". Ábrelo aquí: "+link;
  openModal('<h3>Compartir dónde estudias</h3><div class="sub">Manda este enlace a tu grupo. Quien lo abra verá tu sitio en el mapa. Es un dato real que envías tú, no rastreo automático.</div>'+
    '<div class="sharelink"><input type="text" id="shareInput" readonly value="'+escapeHTML(link)+'"><button class="btn sm" id="shareCopy">Copiar</button></div>'+
    '<button class="btn" id="shareWa" style="margin-top:12px;background:linear-gradient(135deg,#25d366,#1da851)">Compartir por WhatsApp</button>',
    function(){
      $("shareCopy").addEventListener("click",function(){
        var inp=$("shareInput");inp.select();
        try{navigator.clipboard.writeText(inp.value);showToast("Enlace copiado");}catch(e){document.execCommand("copy");showToast("Enlace copiado");}
      });
      $("shareWa").addEventListener("click",function(){window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank");});
    });
}
