import sys,time,subprocess,socket,json
from playwright.sync_api import sync_playwright
# schau.py breite hoehe name '{"x":..}' [name '{..}' ...]
w,h=int(sys.argv[1]),int(sys.argv[2]); s=socket.socket()
if s.connect_ex(('127.0.0.1',8090)): subprocess.Popen(['python3','-m','http.server','8090','-d','/home/claude/tonlinge2/public','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True); time.sleep(.8)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':w,'height':h}); z={}
    def log(m):
        t=m.text
        if 'ReadPixels' in t or '404' in t: return
        k=t[:70]; z[k]=z.get(k,0)+1
        if z[k]<3 and len(z)<40: print(m.type if m.type!='log' else '',t[:1500],flush=True)
    g.on('console',log); g.on('pageerror',lambda e:print('FEHLER',(e.stack or str(e))[:900])); g.goto('http://127.0.0.1:8090/schau.html'); g.wait_for_function('window.fertig',timeout=90000)
    A=sys.argv[3:]
    for i in range(0,len(A),2):
        t=time.time(); q=json.loads(A[i+1]); r=g.evaluate('(q)=>q.f?reihe(q):zeig(q)',q); g.screenshot(path=f'/tmp/s_{A[i]}.png'); print(A[i],r,round(time.time()-t,1),'s',flush=True)
    b.close()
