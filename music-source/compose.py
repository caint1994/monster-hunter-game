"""Original Scanborn V2 score and independent modeled virtual-instrument renderer."""
import pathlib, json
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
from collections import defaultdict
SR=44100
OUT=pathlib.Path(__file__).parent
rng=np.random.default_rng(827541)
def pitch(n):return 440*2**((n-69)/12)
def envelope(t,d,a=.04,r=.12):return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,d-t)/r)
def original_fx(kind,tone,d):
    t=np.arange(round(d*SR))/SR;p=2*np.pi*t;f=pitch(tone)
    z=rng.normal(0,1,len(t))
    if kind=="sonar":
        # Hollow inharmonic metallic bell with a trailing Doppler-like drift.
        a=np.sin(p*f + .6*np.exp(-2.4*t)*np.sin(p*f*2.713))+ .2*np.sin(p*f*3.13)*np.exp(-2.9*t)
        return a*np.exp(-1.35*t)*envelope(t,d,.007,.15)
    if kind=="drone":
        a=np.sin(p*f+.65*np.sin(p*.31))+.27*np.sin(p*f*1.5+.3*np.sin(p*.21))+.12*np.sin(p*f*2.997)
        return a*.7*envelope(t,d,.6,.6)*(.85+.15*np.sin(p*.17))
    if kind=="static":
        band=signal.sosfilt(signal.butter(2,[700,4500],btype='bandpass',fs=SR,output='sos'),z)
        return band*.55*envelope(t,d,.17,.2)*(.6+.4*np.sin(p*5)**2)
    if kind=="taiko":
        w=2*np.pi*(48*t+(f-48)*.071*(1-np.exp(-t/.071)))
        y=np.sin(w)+.31*np.sin(w*1.72)*np.exp(-9*t)+.13*z*np.exp(-16*t)
        return y*np.exp(-6.5*t)*envelope(t,d,.003,.03)
    if kind=="spark":
        y=np.sin(p*f+.55*np.sin(p*f*1.618))+ .31*np.sin(p*f*2.414)*np.exp(-3*t)
        return y*np.exp(-2.2*t)*envelope(t,d,.004,.20)
    if kind=="riser":
        # Original ascending air/noise shimmer, not an external sample.
        y=signal.sosfilt(signal.butter(2,3500,btype='highpass',fs=SR,output='sos'),z)
        return y*.55*envelope(t,d,.8,.08)
    raise ValueError(kind)
class Piece:
    def __init__(self,name,bpm,beats,bars=None,seconds=None):
        self.name=name;self.spb=60/bpm;self.meter=beats;self.bars=bars
        self.loop=bars is not None;self.length=round((bars*beats*self.spb if self.loop else seconds)*SR)
        self.events=[];self.instruments={};self.fx=[]
    def inst(self,ch,program,vol=90,pan=64,reverb=30,chorus=0):
        self.instruments[ch]=(program,vol,pan,reverb,chorus)
    def note(self,ch,n,b,d,v=80,hum=0):
        if n is None:return
        if isinstance(n,(list,tuple)):
            for k in n:self.note(ch,k,b,d,v,hum)
            return
        if hum:
            b=max(0,b+float(rng.uniform(-hum,hum)));v=round(v+float(rng.uniform(-4,4)))
        t=round(b*self.spb*SR);end=round((b+d)*self.spb*SR)
        end=max(end,t+128)
        # Sort note-offs before note-ons of the same pitch at the same time.
        self.events.extend([(t,1,ch,int(n),int(np.clip(v,1,127))),(end,0,ch,int(n),0)])
    def strum(self,ch,notes,b,d,v=75,delta=.035):
        for i,n in enumerate(notes):self.note(ch,n,b+i*delta,max(.08,d-i*delta),v-i%3*3,.006)
    def phrase(self,ch,b,notes,offsets,durations,vel=83):
        for j,(n,o,d) in enumerate(zip(notes,offsets,durations)):self.note(ch,n,b+o,d,vel-(j%3)*4,.007)
    def special(self,k,n,b,d,g,pan=0,echo=0):self.fx.append((k,n,b,d,g,pan,echo))
    def drum(self,n,b,v=80,d=.12):self.note(9,n,b,d,v,.006)
    def make(self):
        from render_original import render_piece
        render_piece(self, original_fx)
# 1. HOME: sunlit acoustic expedition. 6/8 sway in G major.
# Nylon guitar, flute, woodwind answers, cello and brushed percussion.
s=Piece('V2-01-Home-Dawn-of-the-Seeker',100,3,20)
s.inst(0,24,99,38,29);s.inst(1,73,101,76,38);s.inst(2,42,82,62,40)
s.inst(3,71,85,95,38);s.inst(4,46,79,90,37);s.inst(9,0,57,64,18)
home=[(43,[55,59,62,67]),(47,[54,59,62,66]),(40,[55,59,64,67]),(36,[55,60,64,67]),
      (45,[57,60,64,69]),(38,[57,62,66,69]),(43,[55,59,62,67]),(38,[54,57,62,66]),
      (40,[55,59,64,67]),(36,[55,60,64,67]),(43,[55,59,62,67]),(38,[57,62,66,69]),
      (45,[57,60,64,69]),(47,[54,59,62,66]),(36,[55,60,64,67]),(38,[57,62,66,69]),
      (43,[55,59,62,67]),(40,[55,59,64,67]),(36,[55,60,64,67]),(38,[54,57,62,66])]
mel=[[74,71,69,67],[66,69,71,None],[71,76,74,71],[67,69,72,None],
     [72,76,81,79],[78,76,74,69],[71,74,79,76],[74,69,66,None],
     [76,79,83,81],[79,76,72,74],[71,74,79,81],[78,76,74,None],
     [81,79,76,72],[74,71,66,69],[72,76,79,81],[78,74,69,None],
     [74,71,67,69],[71,76,74,71],[72,67,69,71],[69,66,62,None]]
for i,(r,ch) in enumerate(home):
    p=i*3
    for j,k in enumerate([r,ch[1],ch[2],r+12,ch[3],ch[1]]):s.note(0,k,p+j*.5,.42,72 if j in (0,3) else 62,.017)
    s.note(2,r,p,2.83,63);s.note(4,ch[3]+12,p+2.5,.47,62)
    if i%2==0:s.note(3,ch[2]+12,p+1.5,1.27,65)
    s.phrase(1,p,mel[i],[0,.75,1.5,2.5],[.69,.66,.88,.43],76)
    if i>=8:
        s.drum(54,p+.5,52);s.drum(82,p+2.5,41);s.note(3,ch[0]+12,p,1.18,58)
        if i%4==3:s.strum(0,ch,p+1.5,1.1,62)
s.make()
# 2. SCANNER: uncanny spectral atmosphere in 5/4, almost no rhythmic kit.
# Sampled vibraphone, reversed-palette ice pad, independent sonar and air.
s=Piece('V2-02-Scanner-Beneath-the-Signal',82,5,10)
s.inst(0,11,83,41,75);s.inst(1,98,62,73,88,20);s.inst(2,85,65,95,60,21)
sc=[(36,[55,60,61,67]),(35,[54,59,62,66]),(32,[55,60,63,68]),(33,[55,57,62,65]),
    (36,[55,60,61,67]),(39,[55,58,63,67]),(32,[55,60,63,68]),(35,[54,59,62,66]),
    (36,[55,60,61,67]),(35,[54,59,62,66])]
for i,(r,ch) in enumerate(sc):
    p=i*5;s.special('drone',r,p,5.5,.14,-.2,.2)
    s.note(1,ch[1:3],p,4.85,48)
    s.note(0,ch[2]+12,p+(.8 if i%2==0 else 1.4),1.05,63)
    s.note(0,ch[-1]+12,p+3.4,.68,50)
    s.special('sonar',ch[1]+12,p+2.1,2.4,.11,.58,.46)
    if i%3==1:s.special('static',r,p+4,.62,.08,-.4,.16)
    if i>=5:s.note(2,ch[0]+12,p+2.75,1.7,40)
s.make()
# 3. WILD: irregular 7/8 stalking rhythm, hand drums, taiko, marimba,
# reed calls and low cello ostinato; no synth lead or conventional rock beat.
s=Piece('V2-03-Wild-Encounter-Predators-Pulse',138,3.5,20)
s.inst(0,42,97,53,19);s.inst(1,12,93,93,25);s.inst(2,68,98,35,31)
s.inst(3,48,82,79,25);s.inst(4,116,87,64,25);s.inst(9,0,94,64,16)
wc=[(38,[53,57,62,65]),(36,[55,60,63,67]),(34,[53,58,62,65]),(33,[52,57,61,64]),
    (38,[53,57,62,65]),(41,[53,57,60,65]),(34,[53,58,62,65]),(33,[52,57,61,64])]
wm=[[74,77,76],[72,75,74],[70,74,77],[73,76,73],[74,81,77],[77,81,79],[77,74,70],[76,73,69]]
for i in range(20):
    r,ch=wc[i%8];p=i*3.5
    for j,o in enumerate([0,.5,1.0,1.5,2.5,3.]):s.note(0,r+(12 if j in (2,5) else 0),p+o,.36,93 if j in (0,3,4) else 72,.01)
    for j,o in enumerate([.25,.75,1.75,2.25,3.0]):s.note(1,ch[[0,2,1,3,2][j]]+12,p+o,.24,78 if j%2==0 else 61,.009)
    for o,n,v in [(0,41,90),(.5,64,69),(1.5,43,98),(2,63,71),(2.5,41,92),(3,60,73)]:s.drum(n,p+o,v)
    for o in [0,1.5,2.5]:s.special('taiko',r+12,p+o,.64,.14,0,.06)
    s.note(4,r+12,p,1.1,70)
    if i%2==0 or i>=12:s.phrase(2,p+.05,wm[i%8],[0,.75,2.0],[.62,.8,1.04],90)
    if i>=8:s.note(3,ch[1:3],p+1.15,2.1,68)
    if i%4==3:
        for o in [2.75,3,3.25]:s.drum(47,p+o,91)
s.make()
# 4. STANDARD ARENA: melodic guitar rock, backbeat and electric bass.
# New Dorian-inspired riff; electric piano rather than scanner chimes.
s=Piece('V2-04-Standard-Arena-Break-the-Limit',132,4,16)
s.inst(0,29,94,33,14);s.inst(1,33,103,61,9);s.inst(2,30,90,92,21)
s.inst(3,4,81,85,35);s.inst(4,27,82,48,13);s.inst(9,0,100,64,16)
ac=[(45,[57,64,69]),(43,[55,62,67]),(38,[57,62,69]),(40,[59,64,71]),
    (45,[57,64,69]),(47,[59,66,71]),(38,[57,62,69]),(40,[59,64,71])]
am=[[76,79,81,84,83],[79,74,76,79,81],[81,78,74,76,81],[83,81,76,79,76],
    [81,84,88,86,83],[83,86,90,88,86],[81,78,74,78,81],[83,80,76,80,83]]
for i in range(16):
    r,ch=ac[i%8];p=i*4
    for j,o in enumerate([0,.5,1.25,1.75,2.25,3,3.5]):s.strum(0,[ch[0]-12,ch[1]-12,ch[2]-12],p+o,.24,82 if j in (0,4) else 67,.018)
    for j,n in enumerate([r-12,r-12,r-5,r,r-12,r-5,r-2,r]):s.note(1,n,p+j*.5,.42,85 if j%2==0 else 76,.013)
    for o in [0,1.5,2,2.75]:s.drum(36,p+o,99 if o==0 else 88)
    for o in [1,3]:s.drum(38,p+o,102)
    for j in range(8):s.drum(42 if j!=7 else 46,p+j*.5,55 if j%2 else 66)
    for o in [.5,2.5]:s.strum(4,ch,p+o,.65,71,.02)
    if i in (0,4,8,12):s.drum(49,p,95,.2)
    if i>=8:s.phrase(2,p,am[i%8],[0,.75,1.5,2.25,3.25],[.7,.62,.63,.87,.64],90)
    else:
        s.phrase(3,p,am[i%8],[0,.75,1.5,2.25,3.25],[.45,.4,.5,.6,.38],73)
        if i%2==1:s.phrase(2,p+1.5,am[i%8][2:],[0,.75,1.5],[.65,.61,.75],79)
    if i%4==3:
        for o in [3.25,3.5,3.75]:s.drum(45,p+o,83)
s.make()
# 5. RIVAL/BOSS: gothic orchestral waltz. Pipe organ, choir, contrabass,
# French horn, timpani; turns into massive chorus without guitar or electronics.
s=Piece('V2-05-Rival-Boss-Cathedral-of-the-Rift',106,3,20)
s.inst(0,19,96,64,56);s.inst(1,52,84,94,73);s.inst(2,60,99,34,35)
s.inst(3,49,92,72,38);s.inst(4,43,90,42,33);s.inst(5,47,95,57,33);s.inst(9,0,83,64,35)
bc=[(36,[55,60,63,67]),(35,[55,59,62,67]),(32,[55,60,63,68]),(31,[55,59,62,65]),
    (36,[55,60,63,67]),(34,[53,58,62,65]),(32,[55,60,63,68]),(31,[55,59,62,65])]
bm=[[72,79,75,74],[71,74,79,77],[75,80,84,82],[79,77,74,71],[72,75,79,84],[82,77,74,77],[80,84,87,84],[83,79,74,71]]
for i in range(20):
    r,ch=bc[i%8];p=i*3
    s.note(4,r-12,p,2.85,80);s.note(0,ch[:3],p,2.82,65 if i<8 else 80)
    for j,o in enumerate([0,.5,1,1.5,2,2.5]):s.note(3,ch[[0,1,2,1,3,2][j]]+12,p+o,.37,71 if j%2 else 86,.01)
    if i%2==0:s.note(5,r,p,.78,93);s.drum(36,p,74)
    if i>=4:s.phrase(2,p,bm[i%8],[0,.75,1.5,2.25],[.67,.67,.64,.65],79 if i<8 else 91)
    if i>=8:s.note(1,[ch[1]+12,ch[2]+12],p,2.85,67)
    if i>=12:s.note(0,ch[-1]+12,p+1.5,1.35,74);s.note(5,r+7,p+2,.7,85)
    if i%4==3:s.drum(49,p+2.5,75,.3)
s.make()
# 6. DISCOVERY: curious fairy-tale harp, celesta, glint; no battery drums.
s=Piece('V2-06-Discovery-A-Spark-of-Wonder',108,4,seconds=5.3)
s.inst(0,46,102,35,58);s.inst(1,8,96,83,65);s.inst(2,95,60,64,67);s.inst(3,14,74,95,75)
for j,n in enumerate([60,64,67,71,74,76,79,83,86]):s.note(0,n,j*.23,.75,73+j*2)
for n,o in [(79,.6),(83,1.2),(86,1.95),(91,2.7)]:s.note(1,n,o,1.4,88)
s.special('riser',72,0,1.9,.09,0,.2);s.special('spark',86,2.7,2.1,.12,.4,.4)
s.note(2,[60,64,67,74],1.2,5.6,48);s.note(3,79,2.7,2.6,62)
s.make()
# 7. VICTORY: playful heroic military brass and marching snare, emphatic final chord.
s=Piece('V2-07-Victory-Seekers-Triumph',128,4,seconds=5.2)
s.inst(0,56,110,43,26);s.inst(1,57,100,84,23);s.inst(2,58,101,64,22);s.inst(3,47,80,64,28);s.inst(9,0,99,64,20)
for n,o,d in [(67,0,.36),(72,.5,.36),(76,1,.75),(74,1.85,.36),(76,2.3,.45),(79,2.85,.8),(84,4.1,1.7)]:
    s.note(0,n,o,d,102);s.note(1,n-12,o,d,80)
for p,ch,bass in [(0,[55,60,64],36),(2,[55,59,62],43),(4.1,[60,64,67,72],36)]:
    s.note(1,ch,p,1.65,84);s.note(2,bass,p,1.2,94);s.note(3,bass+12,p,.65,88);s.drum(36,p,90)
for o in [.5,1,1.25,1.5,2,2.5,3,3.25,3.5,3.75]:s.drum(38,o,75 if o<3 else 91)
s.drum(49,4.1,100,.45)
s.make()
# 8. DEFEAT: sparse close-up piano with a lone cello descending, no shimmer or percussion.
s=Piece('V2-08-Defeat-The-Quiet-After',70,4,seconds=7.0)
s.inst(0,0,94,59,41);s.inst(1,42,90,80,55)
for n,o,d,v in [(69,0,1.35,68),(65,1.5,.85,62),(64,2.5,1.2,57),(60,4,2.1,48)]:
    s.note(0,n,o,d,v)
s.strum(0,[45,52,57,60],0,2.5,47,.06);s.strum(0,[41,48,53,57],2.6,2.4,42,.07)
s.note(1,57,.3,2.1,56);s.note(1,53,2.55,1.35,51);s.note(1,48,4,1.9,42)
s.make()
