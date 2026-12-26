#!/usr/bin/env python3
"""Baut public/klang.bin aus echten Aufnahmen (VCSL und VSCO-2-CE, beide CC0).
Tonhöhen werden gemessen, nicht geraten. Aufruf: klang.py <Ordner mit VCSL und VSCO-2-CE>"""
import subprocess, sys, os, re, json, struct, tempfile
import numpy as np
Q = sys.argv[1]
V, S = 'VCSL', 'VSCO-2-CE'
A = 'Aerophones/Edge-blown Aerophones/'; I = 'Idiophones/Struck Idiophones/'; M = 'Membranophones/Struck Membranophones/'
# name: (Sammlung, Ordner, Muster, höchstens n, Länge s, Lautheit)
TON = {
 'blockfloete': (V, A+'Baroque Soprano Recorder/Sustain', r'.', 8, 2.6, 1),
 'tenorfloete': (V, A+'Baroque Tenor Recorder/SusVib', r'.', 7, 2.6, 1),
 'okarina': (V, A+'Ocarina, Typical/Sustains/Sus', r'.', 7, 2.4, 1),
 'harmonika': (V, 'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal', r'_[CEG][3456]', 7, 2.4, .9),
 'orgel': (V, A+"Renaissance Organ/8'", r'_(C|E|G#)[2345]_', 9, 2.8, .9),
 'harfe': (V, 'Chordophones/Composite Chordophones/Folk Harp', r'v3_RR1', 12, 3.0, 1),
 'laute': (V, 'Chordophones/Composite Chordophones/Strumstick/Finger', r'Main_.*vl2_rr1', 9, 2.6, 1),
 'zither': (V, 'Chordophones/Zithers/Dan Tranh/Normal', r'_mf_', 9, 2.8, 1),
 'psalter': (V, 'Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow', r'.', 7, 2.8, .9),
 'glas': (V, 'Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', r'.', 4, 4.0, .9),
 'kalimba': (V, 'Idiophones/Plucked Idiophones/Kalimba, Kenya', r'.', 9, 1.8, 1),
 'balafon': (V, I+'Balafon/Soft Mallet', r'vl2', 6, 1.4, 1),
 'handglocke': (V, I+'Hand Chimes', r'.', 9, 3.0, .9),
 'glockenspiel': (V, I+'Glockenspiel', r'medium', 6, 2.4, .8),
 'vibraphon': (V, I+'Vibraphone/Soft Mallets', r'_v2_', 7, 3.0, .9),
 'roehrenglocke': (V, I+'Tubular Bells 1', r'_p+_', 6, 4.0, .9),
 'geige': (S, 'Strings/Solo Violin/Arco Vib', r'_f\.', 9, 2.8, 1),
 'streicher': (S, 'Strings/Violin Section/susVib', r'_v1', 9, 3.6, .9),
 'bratsche': (S, 'Strings/Viola Section/susvib', r'_v1', 6, 3.6, .9),
 'cello': (S, 'Strings/Cello Section/susvib', r'_v1_1', 9, 3.8, 1),
 'bass': (S, 'Strings/Solo Contrabass/Pizz', r'_v1_rr1', 6, 1.8, 1),
 'zupf': (S, 'Strings/Violin Section/Pizz', r'_v1_rr1', 7, 1.0, 1),
 'querfloete': (S, 'Woodwinds/Flute/susvib', r'_1\.', 8, 3.0, .95),
 'klarinette': (S, 'Woodwinds/Clarinet/susLong', r'_v2_', 7, 3.2, .95),
 'oboe': (S, 'Woodwinds/Oboe/Vib', r'_v1_', 7, 2.8, .9),
 'horn': (S, 'Brass/F Horn/sus', r'_v2_', 7, 3.2, .95),
}
SCHLAG = {
 'rahmentrommel': (V, M+'Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav', 1.4, .9), 'rahmentrommel2': (V, M+'Frame Drum/HDrumL_Hit_v2_rr2_Sum.wav', 1.4, .9),
 'rahmendumpf': (V, M+'Frame Drum/HDrumL_HitMuted_v2_rr1_Sum.wav', .6, .8), 'handtrommel': (V, M+'Frame Drum/HDrumS_Hit_v2_rr1_Sum.wav', 1.0, .8), 'handdumpf': (V, M+'Frame Drum/HDrumS_HitMuted_v2_rr1_Sum.wav', .5, .7),
 'rassel_ab': (V, I+'Shaker, Small/Mid_ShakerHighFaster_Down_rr1.wav', .4, .5), 'rassel_auf': (V, I+'Shaker, Small/Mid_ShakerHighFaster_Up_rr1.wav', .4, .5),
 'schelle': (V, I+'Tambourine 1/Tamb1_Hit_v1_rr1_Mid.wav', .8, .6), 'schelle_wirbel': (V, I+'Tambourine 1/Tamb1_Roll_v2_rr1_Mid.wav', 1.8, .6),
 'holz_hoch': (V, I+'Woodblock/wood_click_mp.wav', .4, .7), 'holz_leise': (V, I+'Woodblock/wood_click_pp_rr1.wav', .4, .5), 'klanghoelzer': (V, I+'Claves/Claves1_Hit_v2_rr1_Mid.wav', .5, .7),
 'tom': (V, M+'Tom 1/Mallet/TomH_HitM_v3_rr1_Mid.wav', 1.4, .9), 'pauke': (V, M+'Timpani 1/Hit/Timpani2_Hit_v3_rr1_Sum.wav', 2.6, 1), 'pauke2': (V, M+'Timpani 1/Hit/Timpani4_Hit_v2_rr1_Sum.wav', 2.4, .9),
 'gong': (V, I+'Gong 1/gong_mf.wav', 5.5, .9), 'gong_leise': (V, I+'Gong 1/gong_p.wav', 5, .8), 'becken_an': (V, I+'Suspended Cymbal 1/susCymb1_cresc_2s.wav', 4.5, .8), 'becken_lang': (V, I+'Suspended Cymbal 1/susCymb1_cresc_4s.wav', 6.5, .85), 'becken': (V, I+'Suspended Cymbal 1/susCymb1_hit_mp1.wav', 3.5, .7),
 'schellenkranz': (V, I+'Sleigh Bells/Sleighbells_Hit_rr1_Mid.wav', .8, .5), 'schlitz_hoch': (V, I+'Slit Drum/LogDrumHi_MedM_v2_rr1_Sum.wav', 1.0, .9), 'schlitz_tief': (V, I+'Slit Drum/LogDrumLo_MedM_v2_rr1_Sum.wav', 1.2, .9),
 'meer1': (V, 'Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_1_Mid.wav', 9, .8), 'meer2': (V, 'Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_2_Mid.wav', 9, .8),
}
NN = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def liste(s, d): return [z.strip('"') for z in subprocess.run(['git','-c','core.quotepath=off','-C',f'{Q}/{s}','ls-tree','HEAD','--name-only',d+'/'],capture_output=True,text=True).stdout.split('\n') if z.lower().strip('"').endswith('.wav')]
wahl = {}
for k,(s,d,m,n,l,g) in TON.items():
    L = [f for f in liste(s,d) if re.search(m, os.path.basename(f))]
    def midi(f):
        b=os.path.basename(f); t=re.findall(r'(?:^|_| |-)([A-Ga-g]#?)(-?\d)(?=[_.])', b); return NN[t[-1][0].upper()]+12*int(t[-1][1]) if t else 0
    L.sort(key=midi); seen=set(); L=[f for f in L if not (midi(f) in seen or seen.add(midi(f)))]
    if len(L)>n: L=[L[round(i*(len(L)-1)/(n-1))] for i in range(n)]
    wahl[k]=[(s,f,midi(f)) for f in L]
alle = {}
for k,L in wahl.items():
    for s,f,_ in L: alle.setdefault(s,set()).add(f)
for k,(s,f,l,g) in SCHLAG.items(): alle.setdefault(s,set()).add(f)
t = [z for z in liste(V, I+'Bell Tree/Stroke')]; 
if t: SCHLAG['glockenbaum']=(V,t[0],4,.6); alle[V].add(t[0])
t = [z for z in liste(V, I+'Triangles') if re.search('(?i)hit|open|sus|1', z)]
if t: SCHLAG['triangel']=(V,t[0],2.2,.5); alle[V].add(t[0])
for s,F in alle.items():
    fehl=[f for f in F if not os.path.exists(f'{Q}/{s}/{f}')]
    print(s,len(F),'Dateien, fehlen',len(fehl),flush=True)
    if fehl: subprocess.run(['git','-C',f'{Q}/{s}','checkout','HEAD','--']+fehl,check=True)
SR=32000
def lade(p): 
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True); return np.frombuffer(r.stdout,np.float32).copy()
def hoehe(x, soll):
    """genaue Tonhöhe (MIDI) per Autokorrelation, in der Nähe eines beliebigen Oktavfehlers des Dateinamens"""
    a=x[int(.25*SR):int(.25*SR)+16384] if len(x)>int(.25*SR)+9000 else x[:16384]
    if len(a)<4096: a=x[:max(4096,len(x))]
    n=1<<17; w=np.hanning(len(a)); F=np.abs(np.fft.rfft(a*w,n)); fr=np.arange(len(F))*SR/n
    best=None
    for o in (-1,0,1,2):
        m0=soll+12+12*o
        for c in np.arange(-.8,.81,.02):
            f=440*2**((m0+c-69)/12)
            if f<30 or f>5000: continue
            s=0
            for h in range(1,7):
                if f*h<SR/2-10: s+=np.sqrt(F[int(round(f*h*n/SR))])/h**.5
            s-= .75*sum(np.sqrt(F[int(round(f*(h+.5)*n/SR))]) for h in range(0,4) if f*(h+.5)<SR/2-10)
            if best is None or s>best[0]: best=(s,m0+c)
    return best[1]
out=[];idx={'ton':{},'schlag':{}};off=0
def rein(x,l,g,kbit):
    global off
    e=np.abs(x);p=e.max() or 1;an=np.argmax(e>p*.03);x=x[max(0,an-60):];x=x[:int(l*SR)];n=len(x);f=min(n//3,int(.35*SR));x[n-f:]*=np.linspace(1,0,f)**1.5;x[:40]*=np.linspace(0,1,40)
    k=int(.05*SR);r=np.sqrt(np.convolve(x*x,np.ones(k)/k,'same')).max() or 1;x=x*min(.95/np.abs(x).max(),.26*g/r)
    y=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kbit}k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout
    o=off;out.append(y);off+=len(y);return o,len(y)
for k,L in wahl.items():
    s,d,m,n,l,g=TON[k];Z=[]
    for sm,f,mi in L:
        x=lade(f'{Q}/{sm}/{f}');h=hoehe(x,mi);o,b=rein(x,l,g,56);Z.append([round(float(h),2),o,b])
    # Ausreißer (falscher Oktavbezug) an die Mehrheit anpassen
    dif=[round((z[0]-(mi))/12) for z,(_,_,mi) in zip(Z,L)];md=max(set(dif),key=dif.count)
    for z,q in zip(Z,dif): z[0]=round(z[0]+12*(md-q),2)
    Z.sort();idx['ton'][k]=Z;print(k,[z[0] for z in Z],flush=True)
for k,(s,f,l,g) in SCHLAG.items():
    o,b=rein(lade(f'{Q}/{s}/{f}'),l,g,56);idx['schlag'][k]=[o,b]
j=json.dumps(idx,separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4)
open('public/klang.bin','wb').write(struct.pack('<I',len(j))+j+b''.join(out));print('klang.bin',round((off+len(j))/1e6,2),'MB')
