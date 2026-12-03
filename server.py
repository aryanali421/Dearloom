from html import escape
import urllib.error
import os,json,sqlite3,secrets,hashlib,hmac,smtplib,ssl,threading,time,urllib.request
from datetime import datetime,timezone
from email.message import EmailMessage
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
os.chdir(Path(__file__).parent)
PUBLIC=str(Path(__file__).parent/'public')  # everything the browser loads lives here
# Load local configuration without external dependencies.
if Path('.env').exists():
 for line in Path('.env').read_text(encoding='utf-8-sig').splitlines():
  if line.strip() and not line.lstrip().startswith('#') and '=' in line:
   k,v=line.split('=',1); os.environ.setdefault(k.strip(),v.strip().strip('"').strip("'"))
DB=os.getenv('DB_PATH','unfold.db')
TURSO_URL=os.getenv('TURSO_DATABASE_URL','').strip().replace('libsql://','https://').rstrip('/')
TURSO_TOKEN=os.getenv('TURSO_AUTH_TOKEN','').strip()
class TRow(dict):
 def __getitem__(self,k): return list(self.values())[k] if isinstance(k,int) else dict.__getitem__(self,k)
class TCursor:
 def __init__(self,rows,count): self.rows=rows; self.rowcount=count
 def fetchone(self): return self.rows[0] if self.rows else None
 def fetchall(self): return self.rows
 def __iter__(self): return iter(self.rows)
def _targ(v):
 if v is None: return {'type':'null'}
 if isinstance(v,bool) or isinstance(v,int): return {'type':'integer','value':str(int(v))}
 if isinstance(v,float): return {'type':'float','value':v}
 return {'type':'text','value':str(v)}
def _tval(v):
 t=v.get('type')
 if t=='null': return None
 if t=='integer': return int(v['value'])
 if t=='float': return float(v['value'])
 if t=='blob': import base64; return base64.b64decode(v.get('base64',''))
 return v.get('value')
class Turso:
 """The few sqlite3 calls Dearloom uses, sent to a Turso database over its HTTPS API (no extra packages)."""
 def __enter__(self): return self
 def __exit__(self,*a): return False
 def commit(self): pass
 def _run(self,stmts):
  body={'requests':[{'type':'execute','stmt':{'sql':q,'args':[_targ(x) for x in p]}} for q,p in stmts]+[{'type':'close'}]}
  req=urllib.request.Request(TURSO_URL+'/v2/pipeline',json.dumps(body).encode(),{'Content-Type':'application/json','Authorization':'Bearer '+TURSO_TOKEN})
  for attempt in range(3):
   try:
    with urllib.request.urlopen(req,timeout=30) as res: out=json.load(res)
    break
   except urllib.error.HTTPError as e:
    if e.code<500 or attempt==2: raise RuntimeError('Database error: HTTP %s %s'%(e.code,e.read().decode('utf-8','replace')[:300]))
   except OSError:
    if attempt==2: raise
   time.sleep(.6*(attempt+1))
  cur=[]
  for r in out['results'][:len(stmts)]:
   if r.get('type')!='ok': raise RuntimeError('Database error: '+str((r.get('error') or {}).get('message','unknown')))
   res=r['response']['result']; cols=[c.get('name') for c in res.get('cols',[])]
   cur.append(TCursor([TRow(zip(cols,[_tval(v) for v in row])) for row in res.get('rows',[])],res.get('affected_row_count',0)))
  return cur
 def execute(self,sql,params=()): return self._run([(sql,params)])[0]
 def executescript(self,script): self._run([(q.strip(),()) for q in script.split(';') if q.strip()])
def db():
 if TURSO_URL and TURSO_TOKEN: return Turso()
 c=sqlite3.connect(DB,timeout=15); c.row_factory=sqlite3.Row; return c
with db() as c:
 c.executescript('CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,pw TEXT); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT); CREATE TABLE IF NOT EXISTS letters(id TEXT PRIMARY KEY,owner TEXT,data TEXT,recipient TEXT,due REAL,status TEXT,error TEXT,repeat_days INTEGER DEFAULT 0); CREATE TABLE IF NOT EXISTS replies(id INTEGER PRIMARY KEY,letter TEXT,body TEXT); CREATE TABLE IF NOT EXISTS versions(id INTEGER PRIMARY KEY,letter TEXT,at REAL,label TEXT,auto INTEGER,data TEXT); CREATE INDEX IF NOT EXISTS versions_letter ON versions(letter,at)')
print('Dearloom database:', 'Turso ('+TURSO_URL.split('//')[-1].split('.')[0]+')' if TURSO_URL and TURSO_TOKEN else DB, flush=True)
from email.utils import formataddr
EMAIL_CSS='@media (max-width:600px){.px{padding-left:22px!important;padding-right:22px!important}.hand-xl{font-size:46px!important}.stack{display:block!important;width:100%!important;text-align:center!important}.stamps{margin:16px auto 0!important;float:none!important}}a{text-decoration:none}'
EMAIL_SCENES=['birthday','anniversary','justbecause','thankyou','sorry','missingyou','goodbye','congrats','candle']
SCENE_BY_OCCASION={'Birthday':'birthday','Anniversary':'anniversary','Just because':'justbecause','Thank you':'thankyou','I’m sorry':'sorry','Missing you':'missingyou','Goodbye':'goodbye','Congratulations':'congrats'}
def email_scene(data):
 s=data.get('emailScene')
 if s in EMAIL_SCENES: return s
 occ=data.get('occasion'); occ=occ[0] if isinstance(occ,list) and occ else occ
 return SCENE_BY_OCCASION.get(occ,'candle')
def render_email(data,url,sender='',art=None):
 """The envelope that lands in the recipient's inbox. Table-based so it holds up in Gmail, Outlook and Apple Mail."""
 clean=lambda v,n=200:' '.join(str(v or '').split())[:n]
 title=clean(data.get('title')) or 'A letter for you'; to=clean(data.get('to'),80); frm=clean(data.get('from'),80)
 scenes=[x for x in (data.get('scenes') or []) if isinstance(x,dict)]; n=len(scenes); ch='chapter'+('s' if n!=1 else '')
 words=len(' '.join([str(data.get('intro','')),str(data.get('ending',''))]+[str(x.get('title',''))+' '+str(x.get('body','')) for x in scenes]).split())
 mins=max(1,round(words/170+(n+2)*.3)); sound=bool(data.get('music')); date=datetime.now().strftime('%d %b %Y').upper()
 subject=(f'{frm} sealed a letter for you ✉' if frm else (f'{to}, a letter is waiting for you ✉' if to else 'A letter is waiting for you ✉'))
 pre=f'{n} {ch} and a final letter, made just for you. Break the seal when you have a quiet moment.'
 from_name=f'{frm} via Dearloom' if frm else 'Dearloom'
 e=lambda v:escape(v,quote=True); u=e(url)
 HAND="'Caveat','Segoe Script','Bradley Hand','Snell Roundhand',cursive"; SERIF="'Cormorant Garamond',Georgia,'Times New Roman',serif"; SANS="Helvetica,Arial,sans-serif"
 stripe='<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-collapse:collapse"><tr>'+''.join(f'<td style="height:7px;line-height:7px;font-size:0;background:{c}" bgcolor="{c}">&nbsp;</td>' for c in ['#b8434f','#fffaf1','#2f4a7a','#fffaf1']*8)+'</tr></table>'
 sender_line=f'<span style="font-family:{HAND};font-size:24px;letter-spacing:0;text-transform:none;color:#392e29;line-height:1.3">from {e(frm)}</span>' if frm else ''
 sound_line=' &nbsp;·&nbsp; sound on 🎧' if sound else ''
 sound_ask=', turn your sound on,' if sound else ''
 for_name=e(to) if to else 'you'
 who=e(frm)+' has' if frm else 'Someone has'
 on_behalf=(' on behalf of '+e(sender)) if sender else ''
 hero=f'<img src="{e(art)}" width="580" alt="" style="display:block;width:100%;max-width:580px;height:auto;border:0;outline:none">' if art else ''
 html=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>{e(subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Cormorant+Garamond:ital,wght@0,500;1,500&display=swap" rel="stylesheet"><style>{EMAIL_CSS}</style></head>
<body style="margin:0;padding:0;background:#ece3d3;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">{e(pre)}&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ece3d3" style="background:#ece3d3"><tr><td align="center" style="padding:36px 12px 40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px">
<tr><td align="center" style="padding:0 0 18px;font-family:Georgia,serif;font-style:italic;font-size:26px;letter-spacing:-1px;color:#392e29">dearloom<span style="color:#823e48;font-size:15px;font-style:normal">&nbsp;✳</span></td></tr>
<tr><td bgcolor="#fffaf1" style="background:#fffaf1;border:1px solid #e2d3bc;border-radius:8px;overflow:hidden;box-shadow:0 18px 40px rgba(60,40,30,.16)">
{stripe}{hero}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="px" style="padding:26px 34px 0">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
  <td class="stack" valign="top" style="font-family:{SANS};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#8a7764;line-height:1.8">Special delivery<br>{sender_line}</td>
  <td class="stack" valign="top" align="right" width="190">
   <table role="presentation" class="stamps" align="right" cellpadding="0" cellspacing="0"><tr>
    <td valign="middle" style="padding-right:10px"><div style="width:76px;height:76px;border:2px solid #c3ae94;border-radius:50%;text-align:center;font-family:{SANS};font-size:7px;letter-spacing:1.2px;color:#a08b75;line-height:1.6;white-space:nowrap"><div style="padding-top:22px">DELIVERED<br><b style="font-size:9px;letter-spacing:.5px;color:#8a7764">{date}</b><br>DEARLOOM</div></div></td>
    <td valign="middle"><table role="presentation" cellpadding="4" cellspacing="0" style="border:2px dashed #cdb593;background:#fffdf8"><tr><td bgcolor="#823e48" align="center" style="background:#823e48;width:56px;height:68px;color:#fbe9d3;font-family:Georgia,serif"><div style="font-size:26px;line-height:1">✳</div><div style="font-family:{SANS};font-size:7px;letter-spacing:2px;padding-top:8px">FIRST CLASS</div></td></tr></table></td>
   </tr></table>
  </td></tr></table>
</td></tr>
<tr><td align="center" class="px" style="padding:34px 34px 0">
 <div class="hand-xl" style="font-family:{HAND};font-size:58px;line-height:1.05;color:#392e29">For {for_name}</div>
 <div style="width:200px;height:1px;line-height:1px;font-size:0;background:#dccbb3;margin:16px auto 0">&nbsp;</div>
</td></tr>
<tr><td align="center" style="padding:30px 34px 0">
 <table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" valign="middle" width="84" height="84" bgcolor="#8e2f3c" style="width:84px;height:84px;border-radius:50%;background:#8e2f3c;background-image:radial-gradient(circle at 34% 30%,#c0566a,#8c2d3e 55%,#6e1f2d);color:#f4d5bb;font-family:Georgia,serif;font-size:34px;line-height:84px;box-shadow:0 8px 16px rgba(120,30,40,.35)">✳</td></tr></table>
</td></tr>
<tr><td align="center" class="px" style="padding:28px 46px 0">
 <div style="font-family:{SERIF};font-style:italic;font-size:30px;line-height:1.2;color:#392e29">{e(title)}</div>
 <p style="margin:16px 0 0;font-family:Georgia,serif;font-size:17px;line-height:1.7;color:#5b4c42">{who} sealed a little journey for you: {n} {ch} of words and memories, and a final letter at the end. Find a quiet moment{sound_ask} and break the seal.</p>
</td></tr>
<tr><td align="center" style="padding:32px 34px 10px">
 <table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#823e48" style="border-radius:999px;background:#823e48"><a href="{u}" style="display:inline-block;padding:17px 36px;font-family:Georgia,serif;font-size:17px;letter-spacing:.5px;color:#fff9ef;border-radius:999px">Break the seal &nbsp;&rarr;</a></td></tr></table>
</td></tr>
<tr><td align="center" style="padding:10px 34px 32px;font-family:{SANS};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#a08b75">{n} {ch} &nbsp;·&nbsp; about {mins} min{sound_line}</td></tr>
</table>
{stripe}
</td></tr>
<tr><td align="center" style="padding:24px 20px 0;font-family:{SANS};font-size:12px;line-height:1.6;color:#8a7b6e">If the button doesn&rsquo;t work, paste this link into your browser:<br><a href="{u}" style="color:#823e48;word-break:break-all">{u}</a></td></tr>
<tr><td align="center" style="padding:14px 20px 0;font-family:{SANS};font-size:11px;line-height:1.6;color:#a39486">Sent with Dearloom{on_behalf}. Letters worth keeping.</td></tr>
</table></td></tr></table></body></html>'''
 return html,subject,pre,from_name
def password(p,s): return hashlib.pbkdf2_hmac('sha256',p.encode(),bytes.fromhex(s),300000).hex()
SWEEP=threading.Lock()
def mail_ready():
 if not os.getenv('PUBLIC_URL'): return 'Set PUBLIC_URL to your site address first'
 if os.getenv('MAILJET_API_KEY') or os.getenv('MAILJET_SECRET_KEY'):
  if not (os.getenv('MAILJET_API_KEY') and os.getenv('MAILJET_SECRET_KEY')): return 'Mailjet needs both MAILJET_API_KEY and MAILJET_SECRET_KEY'
  return None if os.getenv('SENDER_EMAIL') else 'Set SENDER_EMAIL to the sender address you verified in Mailjet'
 if os.getenv('BREVO_API_KEY'):
  return None if os.getenv('SENDER_EMAIL') else 'Set SENDER_EMAIL to the sender address you verified in Brevo'
 if os.getenv('SMTP_USER') and os.getenv('SMTP_PASSWORD'): return None
 return 'Email is not set up: add MAILJET_API_KEY, MAILJET_SECRET_KEY and SENDER_EMAIL (or BREVO_API_KEY, or SMTP_USER and SMTP_PASSWORD)'
def email_api(): return bool(os.getenv('MAILJET_API_KEY') or os.getenv('BREVO_API_KEY'))
def send_mail(to,subject,html,text,from_name,reply_to,art_file):
 """Mailjet or Brevo over HTTPS (works on hosts that block email ports), else SMTP."""
 if os.getenv('MAILJET_API_KEY'):
  import base64
  msg={'From':{'Email':os.environ['SENDER_EMAIL'],'Name':from_name[:70]},'To':[{'Email':to}],'Subject':subject,'TextPart':text,'HTMLPart':html}
  if reply_to: msg['ReplyTo']={'Email':reply_to}
  auth=base64.b64encode((os.environ['MAILJET_API_KEY']+':'+os.environ['MAILJET_SECRET_KEY']).encode()).decode()
  req=urllib.request.Request(os.getenv('MAILJET_API_URL','https://api.mailjet.com/v3.1/send'),json.dumps({'Messages':[msg]}).encode(),{'Content-Type':'application/json','Authorization':'Basic '+auth})
  try:
   with urllib.request.urlopen(req,timeout=30) as res: out=json.load(res)
  except urllib.error.HTTPError as e:
   raise RuntimeError('Mailjet said: HTTP %s %s'%(e.code,e.read().decode('utf-8','replace')[:300]))
  m=(out.get('Messages') or [{}])[0]
  if m.get('Status')!='success': raise RuntimeError('Mailjet said: '+json.dumps(m.get('Errors') or m)[:300])
  return
 if os.getenv('BREVO_API_KEY'):
  body={'sender':{'name':from_name[:70],'email':os.environ['SENDER_EMAIL']},'to':[{'email':to}],'subject':subject,'htmlContent':html,'textContent':text}
  if reply_to: body['replyTo']={'email':reply_to}
  req=urllib.request.Request(os.getenv('BREVO_API_URL','https://api.brevo.com/v3/smtp/email'),json.dumps(body).encode(),{'Content-Type':'application/json','Accept':'application/json','api-key':os.environ['BREVO_API_KEY']})
  try:
   with urllib.request.urlopen(req,timeout=30) as res: res.read()
  except urllib.error.HTTPError as e:
   raise RuntimeError('Brevo said: HTTP %s %s'%(e.code,e.read().decode('utf-8','replace')[:300]))
  return
 m=EmailMessage(); m['From']=formataddr((from_name,os.environ['SMTP_USER'])); m['To']=to; m['Subject']=subject
 if reply_to: m['Reply-To']=reply_to
 m.set_content(text); m.add_alternative(html,subtype='html')
 if art_file:
  try:
   with open(art_file,'rb') as f: m.get_payload()[1].add_related(f.read(),'image','jpeg',cid='<unfold-art>')
  except OSError: pass
 port=int(os.getenv('SMTP_PORT','465'))
 if port==465:
  with smtplib.SMTP_SSL(os.getenv('SMTP_HOST','smtp.gmail.com'),port,context=ssl.create_default_context(),timeout=20) as s: s.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD']); s.send_message(m)
 else:
  with smtplib.SMTP(os.getenv('SMTP_HOST','smtp.gmail.com'),port,timeout=20) as s: s.starttls(context=ssl.create_default_context()); s.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD']); s.send_message(m)
def sweep():
 """Send every scheduled letter that is due. One sweep at a time, so nothing is sent twice."""
 if not SWEEP.acquire(blocking=False): return 0
 sent=0
 try:
  with db() as c:
   rows=c.execute("SELECT * FROM letters WHERE status='scheduled' AND due<=?",(time.time(),)).fetchall()
   for r in rows:
    try:
     problem=mail_ready()
     if problem: raise RuntimeError(problem)
     data=json.loads(r['data']); url=os.environ['PUBLIC_URL'].rstrip('/')+'/letter.html?letter='+r['id']
     scene=email_scene(data); brevo=email_api()
     html,subject,pre,from_name=render_email(data,url,r['owner'],os.environ['PUBLIC_URL'].rstrip('/')+'/email-art/'+scene+'.jpg' if brevo else 'cid:unfold-art')
     text=f"{data.get('from') or 'Someone'} sealed a letter for you: {data.get('title') or 'A letter for you'}\n\n{pre}\n\nOpen it here: {url}\n"
     send_mail(r['recipient'],subject,html,text,from_name,r['owner'],os.path.join(PUBLIC,'email-art',scene+'.jpg'))
     if r['repeat_days']: c.execute("UPDATE letters SET due=?,error='' WHERE id=?",(time.time()+86400*r['repeat_days'],r['id']))
     else: c.execute("UPDATE letters SET status='sent',error='' WHERE id=?",(r['id'],))
     c.commit(); sent+=1; print('Sent letter',r['id'],'to',r['recipient'],flush=True)
    except Exception as e:
     print('Could not send',r['id'],e,flush=True); c.execute("UPDATE letters SET status='failed',error=? WHERE id=?",(str(e)[:500],r['id'])); c.commit()
 except Exception as e: print('Sweep error:',e,flush=True)
 finally: SWEEP.release()
 return sent
def worker():
 while True:
  sweep(); time.sleep(20)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k): super().__init__(*a,directory=PUBLIC,**k)
 def end_headers(self):
  self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Referrer-Policy','no-referrer'); super().end_headers()
 def out(self,x,status=200):
  b=json.dumps(x).encode(); self.send_response(status); self.send_header('Content-Type','application/json'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
 def do_GET(self):
  p=self.path.split('?')[0]
  # Only real files in public/: the two pages, /css/*.css, /js/*.js and the email pictures.
  import re as _re
  ok=p in ['/','/index.html','/letter.html'] or bool(_re.fullmatch(r'/css/[\w-]+\.css|/js/[\w-]+\.js',p)) or (p.startswith('/email-art/') and p.endswith('.jpg') and p[11:-4] in EMAIL_SCENES)
  if ok and (p=='/' or os.path.isfile(os.path.join(PUBLIC,p.lstrip('/')))): return super().do_GET()
  if p in ['/api/tick','/api/health']:
   if p=='/api/tick' and os.getenv('TICK_KEY') and not hmac.compare_digest(self.path.partition('key=')[2].split('&')[0],os.getenv('TICK_KEY')): return self.out({'error':'Forbidden'},403)
   return self.out({'ok':True,'sent':sweep() if p=='/api/tick' else 0,'database':'turso' if TURSO_URL and TURSO_TOKEN else 'sqlite','email':mail_ready() or 'ready'})
  self.out({'error':'Not found'},404)
 def do_POST(self):
  try:
   n=int(self.headers.get('Content-Length',0)); assert 0<n<=25_000_000,'Request too large'; d=json.loads(self.rfile.read(n)); a=self.path; token=self.headers.get('Authorization','')
   with db() as c:
    u=c.execute('SELECT email FROM sessions WHERE token=?',(token,)).fetchone(); owner=u['email'] if u else None
    if a in ['/api/register','/api/login']:
     e=d['email'].strip().lower(); p=d['password']; assert '@' in e and len(p)>=8,'Valid email and 8 character password required'
     if a.endswith('register'):
      if c.execute('SELECT 1 FROM users WHERE email=?',(e,)).fetchone(): return self.out({'error':'Account already exists. Sign in instead.'},409)
      salt=secrets.token_hex(16); c.execute('INSERT INTO users VALUES (?,?)',(e,salt+':'+password(p,salt)))
     else:
      r=c.execute('SELECT pw FROM users WHERE email=?',(e,)).fetchone(); assert r,'Invalid login'; salt,ph=r['pw'].split(':'); assert hmac.compare_digest(ph,password(p,salt)),'Invalid login'
     t=secrets.token_urlsafe(32); c.execute('INSERT INTO sessions VALUES (?,?)',(t,e)); return self.out({'token':t,'email':e})
    if a in ['/api/open','/api/reply']:
     r=c.execute('SELECT * FROM letters WHERE id=?',(d['id'],)).fetchone(); assert r and r['status'] in ['published','sent','scheduled'],'Letter unavailable'; assert r['due']<=time.time(),'This letter is still sealed'; data=json.loads(r['data']); assert not data.get('pin') or hmac.compare_digest(data['pin'],str(d.get('pin',''))),'Incorrect access code'; assert not data.get('expires') or datetime.fromisoformat(data['expires']).timestamp()>time.time(),'Letter expired'
     if a.endswith('reply'): c.execute('INSERT INTO replies(letter,body) VALUES (?,?)',(r['id'],str(d['body'])[:10000])); return self.out({'ok':True})
     data.pop('pin',None); return self.out(data)
    if a=='/api/emailpreview':
     data=d.get('data'); assert isinstance(data,dict),'Invalid letter'
     html,subject,pre,from_name=render_email(data,(os.getenv('PUBLIC_URL') or 'http://localhost:8000').rstrip('/')+'/letter.html?preview=1',owner or 'you@example.com','/email-art/'+email_scene(data)+'.jpg')
     return self.out({'html':html,'subject':subject,'preheader':pre,'from':from_name})
    if not owner: return self.out({'error':'Please sign in again.'},401)
    if a=='/api/logout':
     c.execute('DELETE FROM sessions WHERE token=?',(token,)); return self.out({'ok':True})
    if a=='/api/list': return self.out([dict(r) for r in c.execute('SELECT * FROM letters WHERE owner=? ORDER BY due DESC',(owner,))])
    if a=='/api/save':
     data=d['data']; assert isinstance(data,dict),'Bad letter'; body=json.dumps(data); assert len(body)<40e6,'This letter is too large to save (try smaller photos).'
     ident=d.get('id') or secrets.token_urlsafe(24); old=c.execute('SELECT * FROM letters WHERE id=?',(ident,)).fetchone(); assert not old or old['owner']==owner,'Forbidden'
     if d.get('autosave') and old:
      c.execute('UPDATE letters SET data=? WHERE id=?',(body,ident)); status=old['status']
     else:
      status=d.get('status','draft'); assert status in ['draft','published','scheduled']; due=float(d.get('due',time.time())); recipient=d.get('recipient',''); assert status!='scheduled' or '@' in recipient,'Recipient required'
      c.execute('INSERT OR REPLACE INTO letters VALUES (?,?,?,?,?,?,?,?)',(ident,owner,body,recipient,due,status,'',int(d.get('repeat',0))))
     last=c.execute('SELECT at,data FROM versions WHERE letter=? ORDER BY at DESC LIMIT 1',(ident,)).fetchone()
     if not last or (time.time()-last['at']>600 and last['data']!=body):
      c.execute('INSERT INTO versions(letter,at,label,auto,data) VALUES (?,?,?,?,?)',(ident,time.time(),'Automatic save point',1,body))
      c.execute('DELETE FROM versions WHERE letter=? AND auto=1 AND id NOT IN (SELECT id FROM versions WHERE letter=? AND auto=1 ORDER BY at DESC LIMIT 40)',(ident,ident))
     if status=='scheduled' and not d.get('autosave'): threading.Timer(1.0,sweep).start()
     return self.out({'id':ident,'status':status,'url':os.getenv('PUBLIC_URL','').rstrip('/')+'/letter.html?letter='+ident if os.getenv('PUBLIC_URL') else None})
    if a in ['/api/versions','/api/version','/api/savepoint','/api/deleteversion']:
     ident=d.get('id',''); r=c.execute('SELECT owner,data FROM letters WHERE id=?',(ident,)).fetchone(); assert r and r['owner']==owner,'Save this letter to your account first'
     if a=='/api/versions': return self.out([dict(x) for x in c.execute('SELECT id,at,label,auto,length(data) AS size FROM versions WHERE letter=? ORDER BY at DESC',(ident,))])
     if a=='/api/version':
      v=c.execute('SELECT data FROM versions WHERE letter=? AND id=?',(ident,int(d.get('version',0)))).fetchone(); assert v,'Save point not found'; return self.out(json.loads(v['data']))
     if a=='/api/deleteversion': c.execute('DELETE FROM versions WHERE letter=? AND id=?',(ident,int(d.get('version',0)))); return self.out({'ok':True})
     label=str(d.get('label') or 'Save point')[:80]; data=json.dumps(d['data']) if isinstance(d.get('data'),dict) else r['data']
     c.execute('INSERT INTO versions(letter,at,label,auto,data) VALUES (?,?,?,?,?)',(ident,time.time(),label,0,data)); return self.out({'ok':True})
    if a in ['/api/cancel','/api/retry','/api/replies']:
     ident=d['id']; assert c.execute('SELECT id FROM letters WHERE id=? AND owner=?',(ident,owner)).fetchone(),'Forbidden'
     if a.endswith('replies'): return self.out([dict(r) for r in c.execute('SELECT body FROM replies WHERE letter=?',(ident,))])
     c.execute('UPDATE letters SET status=?,error=? WHERE id=?',('draft' if a.endswith('cancel') else 'scheduled','',ident))
     if a.endswith('retry'): threading.Timer(1.0,sweep).start()
     return self.out({'ok':True})
    if a=='/api/ai':
     if d.get('consent') is not True: return self.out({'error':'Consent required'},400)
     key=os.getenv('GROQ_API_KEY')
     if not key or key=='your_key_here': return self.out({'error':'Add GROQ_API_KEY to .env and restart the server'},503)
     journey=d.get('mode')=='journey'
     system='You are a thoughtful personal letter assistant. Preserve the writer’s voice. Never invent specific shared memories; use editable placeholders for missing details.'
     if d.get('mode')=='chat': system+=' Act as a conversational creative partner inside a scrapbook editor. Ask one specific question at a time, respond to the writer’s answers, and suggest concrete scene ideas. Keep replies short. Do not claim to edit the canvas. When asked for text, provide a ready-to-use draft.'
     if journey: system+=' Return only a JSON object with title, intro, ending, and scenes (3 to 8 objects, each with title, body, secret strings). Follow the requested number of scenes. Build a coherent emotional arc, distinct chapters, short vivid prose, and a meaningful final letter. Use bracketed placeholders for missing facts and photo suggestions. Avoid generic filler and fabricated events.'
     payload={'model':os.getenv('GROQ_MODEL','openai/gpt-oss-20b'),'messages':[{'role':'system','content':system},{'role':'user','content':str(d.get('prompt',''))[:12000]}],'max_completion_tokens':8192}
     if 'gpt-oss' in payload['model']: payload['reasoning_effort']='low'
     if journey: payload['response_format']={'type':'json_object'}
     print(f'[Groq DEBUG] Request model={payload["model"]}, journey={journey}, key configured={bool(key)}',flush=True)
     req=urllib.request.Request('https://api.groq.com/openai/v1/chat/completions',json.dumps(payload).encode(),{'Content-Type':'application/json','Authorization':'Bearer '+key,'User-Agent':'Dearloom/1.0 (Python)'})
     try:
      with urllib.request.urlopen(req,timeout=60) as res: result=json.load(res)['choices'][0]['message']['content']
     except urllib.error.HTTPError as e:
      raw=e.read().decode('utf-8',errors='replace').replace(key,'[REDACTED]')
      detail=f'Groq HTTP {e.code} {e.reason} | model={payload["model"]} | response: {raw[:12000]}'
      print('[Groq DEBUG] '+detail,flush=True)
      return self.out({'error':detail},429 if e.code==429 else 502)
     except (OSError,ValueError,KeyError,IndexError,TypeError) as e:
      detail=f'Groq {type(e).__name__}: {str(e)}'.replace(key,'[REDACTED]')
      print('[Groq DEBUG] '+detail,flush=True)
      return self.out({'error':detail},502)
     print('[Groq DEBUG] API response received successfully',flush=True)
     if journey:
      try:
       j=json.loads(result); assert isinstance(j,dict) and isinstance(j['scenes'],list) and 1<=len(j['scenes'])<=8
       clean={k:str(j.get(k,''))[:10000] for k in ('title','intro','ending')}; clean['scenes']=[{k:str(x.get(k,''))[:10000] for k in ('title','body','secret')} for x in j['scenes']]; return self.out({'journey':clean})
      except (ValueError,KeyError,TypeError,AttributeError,AssertionError) as e:
       detail=f'Journey parsing failed: {type(e).__name__}: {str(e)}'.replace(key,'[REDACTED]'); print('[Groq DEBUG] '+detail,flush=True); return self.out({'error':detail},502)
     return self.out({'text':result})
    self.out({'error':'Unknown endpoint'},404)
  except (ValueError,KeyError,TypeError,AssertionError) as e: self.out({'error':str(e) or 'Invalid request'},400)
  except Exception as e: print(type(e).__name__,str(e)); self.out({'error':'Server error. Check the terminal.'},500)
if __name__=='__main__':
 port=int(os.getenv('PORT','8000')); host='0.0.0.0' if os.getenv('PORT') else os.getenv('HOST','127.0.0.1')
 if not os.getenv('PUBLIC_URL') and not os.getenv('PORT'): os.environ['PUBLIC_URL']=f'http://localhost:{port}'
 threading.Thread(target=worker,daemon=True).start(); print(f'Dearloom: http://localhost:{port}  (email: {mail_ready() or "ready"})',flush=True); ThreadingHTTPServer((host,port),Handler).serve_forever()
