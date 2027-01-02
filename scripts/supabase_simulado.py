"""Supabase simulado compartido para el probador como usuario (docs/PRUEBAS_USUARIO.md).

Sirve el repo por HTTP y, en POST /__sb, una base en memoria con las reglas RLS de supabase/supabase_social.sql
(amistad aceptada para ver sesiones, kudos, reacciones, comentarios, exámenes y presencia; reacciones y comentarios
solo en sesiones de un amigo; únicos con error 23505; desde el 2-1-2027 también las salas de estudio: study_rooms
la ve su dueño o quien está dentro, join_study_room por código exacto y la presencia la ven los de la misma sala). SHIM_JS es el «supabase-js» que se sirve en lugar del de la
CDN: cada navegador (Lucía, Javi…) habla con la misma base. Las fechas created_at las pone el reloj del navegador
(campo `now`), para que «hace 1 min» cuadre con el reloj simulado de Playwright.

Uso desde un guion de Playwright:
    import supabase_simulado as S
    srv = S.servir(8790)              # http://127.0.0.1:8790/index.html
    await pg.route("**/*", S.ruta)    # Leaflet/markercluster en local, supabase-js -> SHIM_JS, resto abortado
    S.DB  # la base (dict de listas), para mirar qué ha llegado
    S.RECHAZOS  # llamadas que las reglas han rechazado
No toca el Supabase real.
"""
import http.server, json, os, threading, uuid, functools, random, string

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
LEAFLET_DIR = os.environ.get("LEAFLET_DIR", "/tmp/leaflet-1.9.4")
MC_DIR = os.environ.get("MC_DIR", "/tmp/leaflet.markercluster-1.5.3")
DB = {}
USERS = {}  # email -> {id, password, name}
RECHAZOS = []
LOG = []
LOCK = threading.Lock()

UNIQUE = {
    "profiles": [("id",), ("friend_code",)], "friendships": [("requester_id", "addressee_id")], "presence": [("user_id",)],
    "shared_events": [("owner_id", "local_id")], "prayers": [("event_local_id", "prayed_by_id")],
    "shared_sessions": [("owner_id", "local_id")], "kudos": [("session_local_id", "giver_id")],
    "session_reactions": [("session_local_id", "session_owner_id", "user_id", "emoji")], "user_blocks": [("blocker_id", "blocked_id")],
    "study_rooms": [("code",)],
}
OWN = {  # columna que debe ser auth.uid() para insertar/actualizar/borrar
    "profiles": "id", "presence": "user_id", "shared_events": "owner_id", "prayers": "prayed_by_id", "shared_sessions": "owner_id",
    "kudos": "giver_id", "session_reactions": "user_id", "session_comments": "author_id", "user_blocks": "blocker_id",
    "feedback": "user_id", "occupancy_reports": "user_id", "horario_reportes": "user_id", "content_reports": "reporter_id",
    "book_posts": "user_id", "study_rooms": "owner_id",
}


def amigos(a, b):
    return any(f["status"] == "accepted" and {f["requester_id"], f["addressee_id"]} == {a, b} for f in DB.get("friendships", []))


def mi_sala(u):  # public.my_room_code()
    return next((p.get("room_code") for p in DB.get("presence", []) if p.get("user_id") == u), None)


def puede_ver(t, r, u):
    if t == "study_rooms":  # "study_rooms select own or member"
        return u == r.get("owner_id") or (r.get("code") is not None and r.get("code") == mi_sala(u))
    if t in ("profiles", "book_posts", "occupancy_reports"):
        return True
    if t == "friendships":
        return u in (r.get("requester_id"), r.get("addressee_id"))
    if t == "presence":  # "presence select own friends room"
        return u == r.get("user_id") or amigos(u, r.get("user_id")) or (r.get("room_code") is not None and r.get("room_code") == mi_sala(u))
    if t in ("shared_events", "shared_sessions"):
        return u == r.get("owner_id") or amigos(u, r.get("owner_id"))
    if t == "prayers":
        return u in (r.get("event_owner_id"), r.get("prayed_by_id"))
    if t == "kudos":
        return u in (r.get("giver_id"), r.get("session_owner_id")) or amigos(u, r.get("session_owner_id"))
    if t == "session_comments":
        return u in (r.get("author_id"), r.get("session_owner_id")) or amigos(u, r.get("session_owner_id"))
    if t == "session_reactions":
        return u in (r.get("user_id"), r.get("session_owner_id")) or amigos(u, r.get("session_owner_id"))
    if t in OWN:
        return r.get(OWN[t]) == u
    return False


def puede_insertar(t, r, u):
    if t == "friendships":
        return r.get("requester_id") == u
    if t in OWN and r.get(OWN[t]) != u:
        return False
    if t == "session_comments":
        return u == r.get("session_owner_id") or amigos(u, r.get("session_owner_id"))
    if t == "session_reactions":
        return u != r.get("session_owner_id") and amigos(u, r.get("session_owner_id"))
    if t == "prayers":
        return amigos(u, r.get("event_owner_id"))
    return True


def puede_cambiar(t, r, u, op):
    if t == "friendships":
        return u in (r.get("requester_id"), r.get("addressee_id"))
    if t == "session_comments" and op == "delete":
        return u in (r.get("author_id"), r.get("session_owner_id"))
    if t == "session_reactions":
        return r.get("user_id") == u and amigos(u, r.get("session_owner_id"))
    if t in OWN:
        return r.get(OWN[t]) == u
    return False


def cumple(r, f):
    o = f[0]
    if o == "or":
        partes = f[1].split(",")
        return any(cumple(r, [p.split(".")[1], p.split(".")[0], ".".join(p.split(".")[2:])]) for p in partes)
    c, v = f[1], f[2]
    x = r.get(c)
    if o == "eq":
        if isinstance(x, bool) or isinstance(v, bool): return str(x).lower() == str(v).lower()
        return str(x) == str(v)
    if o == "neq": return str(x) != str(v)
    if o == "in": return str(x) in [str(y) for y in v]
    if o in ("gte", "gt", "lt", "lte"):
        if x is None: return False
        try: a, b = float(x), float(v)
        except Exception: a, b = str(x), str(v)
        return {"gte": a >= b, "gt": a > b, "lt": a < b, "lte": a <= b}[o]
    if o == "is": return (x is None) if v in (None, "null") else x == v
    if o == "not":
        return not cumple(r, [f[2], c, f[3]])
    if o == "match": return all(str(r.get(k)) == str(w) for k, w in v.items())
    if o == "ilike": return str(v).strip("%").lower() in str(x or "").lower()
    return True


def nuevo(t, row, u, now):
    row = dict(row)
    row.setdefault("id", str(uuid.uuid4()) if t not in ("presence", "user_blocks") else row.get("id"))
    if row.get("id") is None: row.pop("id")
    row.setdefault("created_at", now)
    if t == "profiles": row.setdefault("friend_code", "".join(random.choice(string.ascii_uppercase + string.digits) for _ in range(8)))
    if t == "friendships": row.setdefault("status", "pending")
    if t == "session_reactions": row.setdefault("user_id", u)
    if t == "study_rooms": row.setdefault("code", uuid.uuid4().hex[:6].upper())
    return row


def choca(t, row, excepto=None):
    for k in UNIQUE.get(t, []):
        for r in DB.get(t, []):
            if r is not excepto and all(str(r.get(c)) == str(row.get(c)) for c in k) and all(row.get(c) is not None for c in k):
                return r
    return None


def ejecutar(q):
    u, t, op, now = q.get("uid"), q["t"], q["op"], q.get("now")
    tabla = DB.setdefault(t, [])
    filtros = q.get("f", [])
    err = lambda code, msg: {"data": None, "error": {"code": code, "message": msg}}
    if op == "rpc":
        fn, a = t, q.get("body") or {}
        if fn == "prayer_counts":
            owners = a.get("p_owner_ids") or []
            cuenta = {}
            for p in DB.get("prayers", []):
                if p.get("event_owner_id") in owners:
                    k = (p["event_owner_id"], p["event_local_id"]); cuenta[k] = cuenta.get(k, 0) + 1
            return {"data": [{"event_owner_id": k[0], "event_local_id": k[1], "n": n, "count": n} for k, n in cuenta.items()], "error": None}
        if fn == "join_study_room":  # security definer: devuelve la sala a quien sepa el código exacto
            if not u: return err("42501", "sin sesión")
            c = str(a.get("p_code") or "").strip().upper()
            return {"data": [{"code": r["code"], "name": r.get("name")} for r in DB.get("study_rooms", []) if r.get("code") == c][:1], "error": None}
        return {"data": [], "error": None}
    if not u and op != "select":
        RECHAZOS.append((t, op, "sin sesión")); return err("42501", "sin sesión")
    if op == "select":
        rows = [r for r in tabla if (u and puede_ver(t, r, u)) and all(cumple(r, f) for f in filtros)]
    elif op in ("insert", "upsert"):
        body = q["body"] if isinstance(q["body"], list) else [q["body"]]
        rows = []
        for b in body:
            row = nuevo(t, b, u, now)
            if not puede_insertar(t, row, u):
                RECHAZOS.append((t, op, json.dumps(b, ensure_ascii=False)[:120])); return err("42501", "new row violates row-level security policy")
            otro = None
            if op == "upsert":
                cols = (q.get("opts") or {}).get("onConflict")
                cols = tuple(cols.split(",")) if cols else UNIQUE.get(t, [("id",)])[0]
                otro = next((r for r in tabla if all(str(r.get(c)) == str(row.get(c)) for c in cols)), None)
            if otro is not None:
                if not puede_cambiar(t, otro, u, "update"):
                    RECHAZOS.append((t, "upsert-update", "")); return err("42501", "rls")
                for k, v in b.items(): otro[k] = v
                if "updated_at" not in b and "updated_at" in otro: otro["updated_at"] = now
                rows.append(otro)
            else:
                if choca(t, row):
                    return err("23505", "duplicate key value violates unique constraint")
                tabla.append(row); rows.append(row)
    elif op == "update":
        rows = [r for r in tabla if puede_ver(t, r, u) and all(cumple(r, f) for f in filtros)]
        rows = [r for r in rows if puede_cambiar(t, r, u, op)]
        for r in rows:
            for k, v in q["body"].items(): r[k] = v
    elif op == "delete":
        rows = [r for r in tabla if puede_ver(t, r, u) and all(cumple(r, f) for f in filtros) and puede_cambiar(t, r, u, op)]
        DB[t] = [r for r in tabla if not any(r is x for x in rows)]
    else:
        return err("400", "op " + op)
    o = q.get("opts") or {}
    if o.get("order"):
        for col, asc in reversed(o["order"]):
            rows = sorted(rows, key=lambda r: (r.get(col) is None, str(r.get(col) or "")), reverse=not asc)
    if o.get("limit"): rows = rows[: o["limit"]]
    if o.get("single") or o.get("maybeSingle"):
        if not rows:
            return {"data": None, "error": None} if o.get("maybeSingle") else err("PGRST116", "0 rows")
        return {"data": rows[0], "error": None}
    data = rows if (op == "select" or o.get("select")) else None
    return {"data": data, "error": None, "count": len(rows)}


def auth(q):
    op, a = q["op"], q.get("body") or {}
    if op == "signUp":
        if a["email"] in USERS: return {"data": {"user": None, "session": None}, "error": {"message": "User already registered"}}
        uid = str(uuid.uuid4()); USERS[a["email"]] = {"id": uid, "password": a["password"], "meta": (a.get("options") or {}).get("data") or {}}
    if op in ("signUp", "signInWithPassword"):
        x = USERS.get(a["email"])
        if not x or x["password"] != a["password"]: return {"data": {"user": None, "session": None}, "error": {"message": "Invalid login credentials"}}
        user = {"id": x["id"], "email": a["email"], "user_metadata": x["meta"]}
        return {"data": {"user": user, "session": {"access_token": "t-" + x["id"], "user": user}}, "error": None}
    return {"data": {}, "error": None}


class Manejador(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=RAIZ, **k)

    def log_message(self, *a): pass

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0)
        q = json.loads(self.rfile.read(n) or b"{}")
        with LOCK:
            try:
                res = auth(q) if self.path == "/__auth" else ejecutar(q)
            except Exception as e:  # noqa
                res = {"data": None, "error": {"message": "simulado: " + str(e)}}
            LOG.append((q.get("uid"), q.get("t"), q.get("op"), bool(res.get("error"))))
        b = json.dumps(res, ensure_ascii=False).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)


def servir(puerto):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", puerto), Manejador)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


SHIM_JS = r"""(function(){
  var K='sb-simulado-auth-token';
  function ses(){try{return JSON.parse(localStorage.getItem(K)||'null');}catch(e){return null;}}
  function post(p,q){return fetch(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)}).then(function(r){return r.json();});}
  function Q(t){this.q={t:t,op:'select',f:[],opts:{}};}
  var P=Q.prototype;
  P.select=function(c,o){if(this.q.op!=='select')this.q.opts.select=true;return this;};
  P.insert=function(b){this.q.op='insert';this.q.body=b;return this;};
  P.upsert=function(b,o){this.q.op='upsert';this.q.body=b;this.q.opts.onConflict=o&&o.onConflict;return this;};
  P.update=function(b){this.q.op='update';this.q.body=b;return this;};
  P['delete']=function(){this.q.op='delete';return this;};
  ['eq','neq','in','gte','gt','lt','lte','is','ilike'].forEach(function(m){P[m]=function(c,v){this.q.f.push([m,c,v]);return this;};});
  P.not=function(c,o,v){this.q.f.push(['not',c,o,v]);return this;};
  P.or=function(s){this.q.f.push(['or',s]);return this;};
  P.match=function(o){this.q.f.push(['match',null,o]);return this;};
  P.order=function(c,o){(this.q.opts.order=this.q.opts.order||[]).push([c,!(o&&o.ascending===false)]);return this;};
  P.limit=function(n){this.q.opts.limit=n;return this;};
  P.range=function(a,b){this.q.opts.limit=b+1;return this;};
  P.single=function(){this.q.opts.single=true;return this;};
  P.maybeSingle=function(){this.q.opts.maybeSingle=true;return this;};
  // Sin red, supabase-js no lanza: devuelve {data:null,error:{message:'TypeError: Failed to fetch'}} (como postgrest-js)
  function sinRed(e){return {data:null,error:{message:'TypeError: Failed to fetch',details:String(e),hint:'',code:''},status:0};}
  P.then=function(a,b){var s=ses();this.q.uid=s&&s.user&&s.user.id;this.q.now=new Date().toISOString();return post('/__sb',this.q).catch(sinRed).then(a,b);};
  P['catch']=function(b){return this.then(null,b);};
  window.supabase={createClient:function(){return {
    from:function(t){return new Q(t);},
    rpc:function(fn,a){var s=ses();return post('/__sb',{t:fn,op:'rpc',body:a,uid:s&&s.user&&s.user.id,now:new Date().toISOString()}).catch(sinRed);},
    channel:function(){var c={on:function(){return c;},subscribe:function(){return c;},unsubscribe:function(){}};return c;},
    removeChannel:function(){},
    auth:{
      getSession:function(){return Promise.resolve({data:{session:ses()},error:null});},
      getUser:function(){var s=ses();return Promise.resolve({data:{user:s&&s.user},error:null});},
      signUp:function(a){return post('/__auth',{op:'signUp',body:a}).then(function(r){if(r.data&&r.data.session)localStorage.setItem(K,JSON.stringify(r.data.session));return r;});},
      signInWithPassword:function(a){return post('/__auth',{op:'signInWithPassword',body:a}).then(function(r){if(r.data&&r.data.session)localStorage.setItem(K,JSON.stringify(r.data.session));return r;});},
      signOut:function(){localStorage.removeItem(K);return Promise.resolve({error:null});},
      onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}};}
    }};}};
})();"""


async def ruta(r):
    u = r.request.url
    if u.startswith("http://127.0.0.1"):
        return await r.continue_()
    nombre = u.split("?")[0].rsplit("/", 1)[-1]
    if "supabase-js" in u:
        return await r.fulfill(body=SHIM_JS, content_type="application/javascript")
    if "markercluster" in u and os.path.exists(os.path.join(MC_DIR, nombre)):
        return await r.fulfill(path=os.path.join(MC_DIR, nombre), content_type="text/css" if nombre.endswith(".css") else "application/javascript")
    if "leaflet@" in u and nombre in ("leaflet.js", "leaflet.css"):
        return await r.fulfill(path=os.path.join(LEAFLET_DIR, nombre), content_type="text/css" if nombre.endswith(".css") else "application/javascript")
    if "tile.openstreetmap" in u or "basemaps" in u or "tile" in u:
        return await r.fulfill(status=204, body="")
    return await r.abort()
