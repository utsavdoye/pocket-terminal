# MCP tools ("npx pocket-terminal mcp"), end to end with a real phone app:
#   an AI agent asks a question → the phone shows it (app + notification) → you answer Yes, No or
#   in your own words → the agent gets the answer. Also: notes, the terminal list, reading a screen.
#   Run: python3 test/e2e_mcp.py
import subprocess, time, os, json, sys, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pairing_helper as ph
from playwright.sync_api import sync_playwright
S=__import__('tempfile').mkdtemp(); os.makedirs(S+'/home'); os.makedirs(S+'/u/proj'); R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
svc=subprocess.Popen(['node','test/run-services.js','8930','8931',S+'/board.json'],cwd=R,stdout=subprocess.PIPE,text=True)
ports=json.loads(svc.stdout.readline()); BOARD=f"http://127.0.0.1:{ports['board']}"; APP=f"http://localhost:{ports['app']}/app/"
push=subprocess.Popen(['node','test/push-receiver.js'],cwd=R,stdout=subprocess.PIPE,text=True); SUB=json.loads(push.stdout.readline())
pushed=[]; threading.Thread(target=lambda: [pushed.append(json.loads(l)) for l in push.stdout],daemon=True).start()
env=dict(os.environ,POCKET_HOLDER='0',POCKET_HOME=S+'/home',POCKET_APP_URL=APP,SHELL='/bin/bash')
ph.setup(R, env, 'TestMac', BOARD)
agent=subprocess.Popen(['node','agent.js'],cwd=R+'/agent',env=dict(env,POWER_BRAIN='0',HOME=S+'/u',POCKET_PUSH_TEST='1'),stdout=open(S+'/agent.log','w'),stderr=subprocess.STDOUT)
awake=lambda pg: 'awake' in (pg.get_attribute('#presence','class') or '')
def wait(fn, t=20):
    t0=time.time()
    while time.time()-t0<t:
        try:
            v=fn()
            if v: return v
        except Exception: pass
        time.sleep(0.3)
ok=True
def check(n, label, v):
    global ok; ok = ok and bool(v); print(f'{n} {label}:', bool(v))
    if not v: ph.ci(f'check {n} failed: {label}')

# The AI agent's side: mcp.js over stdin/stdout, as Claude Code runs it.
mcp=subprocess.Popen(['node',R+'/agent/mcp.js'],cwd=S+'/u/proj',env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
got={}; nid=[0]
threading.Thread(target=lambda: [got.__setitem__(m.get('id'), m) for m in (json.loads(l) for l in mcp.stdout if l.strip())],daemon=True).start()
def send(method, params=None):
    nid[0]+=1; i=nid[0]; mcp.stdin.write(json.dumps({'jsonrpc':'2.0','id':i,'method':method,'params':params or {}})+'\n'); mcp.stdin.flush(); return i
def result(i, t=20):
    m=wait(lambda: got.get(i), t); return (m or {}).get('result') or {}
text=lambda r: ''.join(c.get('text','') for c in r.get('content',[]))
tool=lambda name, args=None, t=20: result(send('tools/call',{'name':name,'arguments':args or {}}), t)

try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    ctx=b.new_context(**p.devices['iPhone 13']); pg=ctx.new_page()
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    ph.pair(pg, R, env); check(1, 'phone connected', wait(lambda: awake(pg), 40))
    dev=json.load(open(S+'/home/direct.json'))['devices'][0]['id']
    json.dump({dev:[SUB]}, open(S+'/home/push-subs.json','w'))
    check(2, 'mcp: says hello', result(send('initialize',{'protocolVersion':'2025-06-18','clientInfo':{'name':'Test Agent'}})).get('serverInfo',{}).get('name')=='pocket-terminal')

    # 1. The terminal list: each terminal once (the old "shared" one made every row show twice).
    ids=wait(lambda: [i for i in (t['id'] for t in json.loads(text(tool('list_terminals')) or '[]')) if i.startswith(dev+':')] and [t['id'] for t in json.loads(text(tool('list_terminals')))], 15) or []
    check(3, 'list_terminals: the phone\'s terminal is there, and no terminal is listed twice', any(i.startswith(dev+':') for i in ids) and len(ids)==len(set(ids)))
    pg.click('#term'); pg.keyboard.type('echo mcp-reads-$((6*7))\n'); time.sleep(1)
    tid=next(i for i in ids if i.startswith(dev+':'))
    check(4, 'read_terminal: reads the phone\'s terminal', wait(lambda: 'mcp-reads-42' in text(tool('read_terminal',{'id':tid})), 8))
    hk=subprocess.Popen(['node','hook.js'],cwd=R+'/agent',env=dict(env,POCKET_IDLE_SECONDS='600'),stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
    hk.communicate(json.dumps({'hook_event_name':'UserPromptSubmit','session_id':'sess-9','cwd':S+'/u/proj'}), timeout=10)
    cc=wait(lambda: [t for t in json.loads(text(tool('list_terminals'))) if t['program']=='Claude Code'], 8)
    r=tool('read_terminal',{'id':cc[0]['id']}) if cc else {}
    check(5, 'read_terminal on Claude Code started outside: says plainly there is no screen to read', r.get('isError') and 'no screen' in text(r))

    # 2. A note to the phone.
    n=len(pushed)
    check(6, 'notify_phone: sent', 'Sent' in text(tool('notify_phone',{'title':'Build done','message':'All 12 tests pass'})))
    check(7, 'notify_phone: the phone gets it as a notification', wait(lambda: [x for x in pushed[n:] if x.get('ok') and 'Build done' in json.dumps(x)], 15))

    # 3. A question answered in your own words, in the open app.
    n=len(pushed); i=send('tools/call',{'name':'ask_phone','arguments':{'question':'Tea or coffee?','wait_minutes':2}})
    check(8, 'ask_phone: the app shows "Test Agent asks you" with the question', wait(lambda: pg.is_visible('#needs') and 'asks you' in pg.inner_text('#needsTitle') and 'Tea or coffee' in pg.inner_text('#needsLine'), 15))
    check(9, 'ask_phone: with Yes, No and a button to answer in your own words', wait(lambda: [w for w in pg.inner_text('#needsBtns').split() if w.isalpha()]==['Yes','No','Say'], 5))
    note=wait(lambda: [x for x in pushed[n:] if x.get('ok') and 'Tea or coffee' in json.dumps(x)], 15)
    msg=note[-1]['msg'] if note else {}
    check(10, 'ask_phone: the notification has Yes / No, and says to tap it to answer in your own words', [a['title'] for a in (msg.get('ans') or {}).get('acts',[])]==['Yes','No'] and 'own words' in msg.get('body',''))
    pg.click('#needsBtns >> text=Say'); wait(lambda: pg.is_visible('#sayBox'), 5)
    pg.fill('#sayIn', 'Coffee, no sugar'); pg.click('#saySend')
    check(11, 'ask_phone: the agent gets your words', 'own words: "Coffee, no sugar"' in text(result(i, 15)))
    check(12, 'ask_phone: the question is gone from the phone', wait(lambda: not pg.is_visible('#needs'), 5))

    # 4. Answered Yes from the Agents list (the app was on another screen).
    i=send('tools/call',{'name':'ask_phone','arguments':{'question':'Deploy to staging now?','wait_minutes':2}})
    ph.nav(pg,'sessions'); card='#sessList .agent.s-wait:has-text("Deploy to staging")'
    check(13, 'ask_phone: the Agents list shows it with Yes, No and Say', wait(lambda: pg.is_visible(card) and all(w in pg.inner_text(card) for w in ['Yes','No','Say']), 15))
    pg.click(card+' button:has-text("Yes")')
    check(14, 'ask_phone: Yes goes back to the agent', 'answered: yes' in text(result(i, 15)))
    ph.close_menu(pg)

    # 5. The agent stops waiting (it was closed): the question leaves the phone.
    i=send('tools/call',{'name':'ask_phone','arguments':{'question':'Delete the old branch?','wait_minutes':2}})
    wait(lambda: pg.is_visible('#needs') and 'old branch' in pg.inner_text('#needsLine'), 15)
    mcp.stdin.close()
    check(15, 'agent closed: its question vanishes from the phone', wait(lambda: not pg.is_visible('#needs'), 10))

    log=open(S+'/agent.log').read()
    check(16, 'never logs what the agent asked or said', all(s not in log for s in ['Tea or coffee','Coffee, no sugar','Deploy to staging','Build done','All 12 tests']))
    check(17, 'no page errors', not errs)
    if not ok: L=log[-2500:]; print(L); ph.ci(L, 'agent log')
    print('ALL OK' if ok else 'FAILED')
finally:
    agent.kill(); svc.kill(); push.kill(); mcp.kill()
