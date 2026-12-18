"""Original, algorithmically modeled virtual instruments, no imported samples.
Render the approved V2 score events with distinct physical-model-inspired
timbres. All waveforms, noise and room reflections are generated mathematically.
"""
import numpy as np, subprocess, pathlib, json
from scipy import signal
from scipy.io.wavfile import write
SR=44100;TAU=2*np.pi
OUT=pathlib.Path(__file__).resolve().parents[1]/'assets'/'music'
rng=np.random.default_rng(827421)
def hz(n):return 440*2**((n-69)/12)
def env(t,d,a,r,dec=0):
    return np.minimum(1,t/max(a,1e-4))*np.minimum(1,np.maximum(0,d-t)/max(.002,min(r,d*.55)))*np.exp(-dec*t)
def partials(phase,amps):
    return sum(a*np.sin((k+1)*phase) for k,a in enumerate(amps) if a)
def model(p,n,d,v):
    t=np.arange(max(1,round(d*SR)))/SR; f=hz(n);ph=TAU*f*t
    # Use only harmonics inside the audible band; protect high notes from aliasing.
    def harm(amps,phase=ph):
        return partials(phase,amps[:max(1,int(18000/f))])
    def noise(low,high):
        return signal.sosfilt(signal.butter(2,[low,high],btype='bandpass',fs=SR,output='sos'),rng.normal(0,1,len(t)))
    vr=v/127
    if p in (24,46,27): # picked nylon, harp, clean electric guitar
        amp=[1,.58,.31,.24,.11,.09,.06,.035,.02]
        amp=amp if p!=46 else [1,.38,.24,.12,.08,.03,.025,.01]
        x=sum(a*np.sin(ph*(i+1)+.13*i)*np.exp(-t*(1.2+i*.8 if p==46 else 1.9+i*.72)) for i,a in enumerate(amp[:max(1,int(18000/f))]))
        x+=.055*noise(1300,6000)*np.exp(-70*t)
        x+=(.12 if p==27 else .07)*np.sin(ph*1.002)*np.exp(-2*t)
        return x*env(t,d,.004+(p==46)*.003,.10)*.52
    if p in (29,30): # separately voiced plucked electric guitar into nonlinear amp
        x=harm([1,.48,.35,.22,.18,.12,.1,.07,.05,.03])+.22*np.sin(ph*.997)
        x*=np.exp(-t*(1.8 if p==29 else .6))
        x=np.tanh(x*(2.8 if p==29 else 4.5))
        # Cabinet rolloff; avoid harsh digital clipping.
        x=signal.sosfilt(signal.butter(2,4100,fs=SR,output="sos"),x)
        return x*env(t,d,.009,.045)*.60
    if p in (73,71,68): # breathy flute, clarinet, oboe
        w=ph+.05*np.sin(TAU*5.1*t)*(1-np.exp(-6*t))
        amps={73:[1,.13,.045,.018],71:[1,.045,.48,.04,.18,.02,.075],68:[1,.72,.45,.27,.19,.13,.07,.05]}[p]
        x=harm(amps,w)+(.025 if p==73 else .038)*noise(900,5600)
        return x*env(t,d,.035 if p==73 else .027,.08,.12)*.62
    if p in (42,43,48,49): # bowed cello, contrabass and stereo strings
        w=ph+.15*np.sin(TAU*5.2*t)*(1-np.exp(-4*t))
        amps=[1,.63,.48,.31,.23,.17,.1,.065,.04,.025]
        x=harm(amps,w)+.17*harm([1,.4,.15,.09],w*1.0023)+.018*noise(1800,6500)
        if p in (48,49):x+=.42*harm([1,.4,.2,.12],w*.997)
        return x*env(t,d,.085 if p in (48,49) else .06,.15,.05)*.39
    if p in (11,12,8,14): # bars, celesta, tubular bells - inharmonic resonators
        ratios={11:[1,4.0,9.2],12:[1,3.98,10.3],8:[1,2.76,5.42,8.93],14:[1,1.51,2.0,2.41,3.0]}[p]
        levels={11:[1,.2,.07],12:[1,.38,.09],8:[1,.28,.13,.05],14:[1,.51,.36,.19,.12]}[p]
        x=sum(a*np.sin(ph*r)*np.exp(-t*(1.35+i*2.7 if p!=12 else 4.2+i*6)) for i,(r,a) in enumerate(zip(ratios,levels)) if f*r<19000)
        return x*env(t,d,.003,.16)*.76
    if p in (98,85,95): # spacious granular/twilight pad
        x=harm([1,.18,.08],ph+.12*np.sin(TAU*.43*t))+.65*np.sin(ph*.997)+.18*np.sin(ph*1.502)
        return x*env(t,d,.21,.55,.06)*.37
    if p==33: # electric bass
        x=harm([1,.44,.22,.11,.04])+ .12*np.sin(ph*.5)
        return np.tanh(x*1.5)*env(t,d,.005,.045,1.25)*.7
    if p in (4,0): # tine electric piano / felt piano; detuned and inharmonic strings
        if p==4:
            x=np.sin(ph+1.8*np.sin(ph*2.001)*np.exp(-t*3.8))+.16*np.sin(2*ph)*np.exp(-5*t)
        else:
            x=0
            for k,a in enumerate([1,.50,.28,.16,.09,.04],1):
                if f*k>19000:break
                phase=ph*k*np.sqrt(1+0.00022*k*k)
                x+=a*(np.sin(phase)+.17*np.sin(phase*1.0016)+.16*np.sin(phase*.9984))*np.exp(-t*(.7+.65*k))
            x+=.045*noise(900,5800)*np.exp(-36*t)
        return x*env(t,d,.006,.13,.35)*.63
    if p==19: # cathedral pipe organ, fundamental, octaves and fifth
        x=harm([1,.54,.36,.24,.15,.10,.06,.04])+ .16*np.sin(ph*.5)
        return x*env(t,d,.045,.08)*.40
    if p==52: # choir-like voiced vowel formants, ensemble detune and vibrato
        w=ph+.10*np.sin(TAU*5.0*t)*(1-np.exp(-3*t))
        amps=[(1/(k**.64))*(.6+1.3*np.exp(-((f*k-720)/230)**2)+.9*np.exp(-((f*k-1250)/400)**2)) for k in range(1,17)]
        x=harm(amps,w)+.4*harm(amps,w*.998)+.35*harm(amps,w*1.002)
        return x*env(t,d,.14,.24,.04)*.27
    if p in (56,57,58,60): # trumpet trombone tuba horn, nonidentical spectra
        amps={56:[1,.82,.56,.38,.25,.15,.09,.03],57:[1,.65,.40,.24,.11,.06],58:[1,.40,.19,.07,.04],60:[1,.43,.26,.16,.08,.04]}[p]
        w=ph+.11*np.sin(TAU*5.4*t)*(1-np.exp(-6*t))
        x=harm(amps,w)*(0.82+.18*np.exp(-t*2))+.035*noise(1400,6000)*np.exp(-t*9)
        return x*env(t,d,.024 if p==56 else .042,.10,.13)*.51
    if p in (47,116): # pitched kettle/taiko percussion
        phase=TAU*(f*t+f*.15*.055*(1-np.exp(-t/.055)))
        x=np.sin(phase)+.35*np.sin(phase*1.51)*np.exp(-5*t)+.1*noise(700,3800)*np.exp(-13*t)
        return x*env(t,d,.004,.05,3.8)*.65
    raise ValueError(('program',p))
def percussion(n):
    d=.45 if n in (49,46,41,43,45,47) else .20 if n in (38,54,60,63,64,82) else .32 if n==36 else .10
    t=np.arange(round(SR*d))/SR;z=rng.normal(0,1,len(t))
    if n==36:
        ph=TAU*(47*t+105*.039*(1-np.exp(-t/.039)));x=np.sin(ph)*np.exp(-13*t)+.075*z*np.exp(-70*t)
    elif n==38:
        x=.56*signal.sosfilt(signal.butter(2,[1000,9000],btype='bandpass',fs=SR,output='sos'),z)*np.exp(-18*t)+.36*np.sin(TAU*182*t)*np.exp(-27*t)
    elif n in (41,43,45,47,60,63,64):
        f={41:71,43:85,45:103,47:123,60:205,63:240,64:167}[n];ph=TAU*(f*t+47*.06*(1-np.exp(-t/.06)))
        x=(np.sin(ph)+.19*np.sin(ph*1.58)+.09*z)*np.exp(-(8 if n<50 else 17)*t)
    else:
        x=signal.sosfilt(signal.butter(2,5700 if n in (42,46,49) else 2500,btype='highpass',fs=SR,output='sos'),z)*np.exp(-t*(8 if n==49 else 17 if n==46 else 40))
    return x*env(t,d,.0025,.03)*.62
def render_piece(piece,original_fx):
    count=piece.length;dry=np.zeros((count,2),dtype=np.float32);wet=np.zeros_like(dry)
    def mix(arr,t,pan,gain,room):
        pan=np.clip(pan,-1,1);arr=np.column_stack((arr*np.cos((pan+1)*np.pi/4),arr*np.sin((pan+1)*np.pi/4)))*gain
        if piece.loop:
            t%=count;a=min(len(arr),count-t)
            dry[t:t+a]+=arr[:a];wet[t:t+a]+=arr[:a]*room
            if a<len(arr):dry[:len(arr)-a]+=arr[a:];wet[:len(arr)-a]+=arr[a:]*room
        elif t<count:
            a=min(len(arr),count-t);dry[t:t+a]+=arr[:a];wet[t:t+a]+=arr[:a]*room
    # Render the exact same approved event pitches, timing, orchestration and dynamics.
    playing={}
    for t,k,ch,n,v in sorted(piece.events):
        key=(ch,n)
        if k:
            if key in playing:
                start,vel=playing.pop(key);duration=max(.01,(t-start)/SR)
                p,vol,pan,rv,chorus=piece.instruments[ch]
                sig=percussion(n) if ch==9 else model(p,n,duration,vel)
                mix(sig,start,(pan-64)/64,(vel/127)**1.4*(vol/127)*.39,rv/127)
            playing[key]=(t,v)
        elif key in playing:
            start,vel=playing.pop(key);duration=max(.01,(t-start)/SR)
            p,vol,pan,rv,chorus=piece.instruments[ch]
            # Realistic short release includes the original note duration and
            # 50 ms tail, except string pads and long reverberant sounds.
            release=.08 if p not in (48,49,52,85,95,98) else .16
            sig=percussion(n) if ch==9 else model(p,n,duration+release,vel)
            dynamic=(vel/127)**1.4*(vol/127)*(.48 if ch==9 else .40)
            mix(sig,start,(pan-64)/64,dynamic,rv/127)
    for kind,n,b,d,g,pan,echo in piece.fx:
        a=original_fx(kind,n,d*piece.spb);start=round(b*piece.spb*SR)
        mix(a,start,pan,g,.35)
        for shift,amount in [(.19,echo),(.41,echo*.45),(.72,echo*.2)]:
            if amount:mix(a,start+round(shift*SR),-pan,g*amount,.18)
    # Synthetic stereo room reflections, with loop continuity.
    audio=dry.copy()
    for lag,amp,flip in [(.031,.17,False),(.059,.14,True),(.103,.13,False),(.157,.12,True),(.219,.09,False),(.307,.075,True),(.431,.054,False),(.619,.037,True),(.831,.021,False)]:
        a=round(lag*SR);src=wet[:,::-1] if flip else wet
        if piece.loop:audio+=np.roll(src,a,axis=0)*amp
        else:audio[a:]+=src[:-a]*amp
    audio=np.tanh(audio*1.16)
    if piece.loop:
        n=round(.008*SR);audio[:n]+=(audio[-1]-audio[0])[None,:]*np.linspace(1,0,n)[:,None]
    else:
        n=min(round(.45*SR),len(audio));audio[-n:]*=np.linspace(1,0,n)[:,None]
    peak=max(float(np.max(np.abs(audio))),1e-5);rms=max(float(np.sqrt(np.mean(audio**2))),1e-5)
    target=-16 if piece.name.startswith(('V2-03','V2-04','V2-05','V2-07')) else -18.5
    gain=min(.77/peak,10**(target/20)/rms);audio*=gain
    OUT.mkdir(parents=True,exist_ok=True);wav=OUT/(piece.name+'.wav');mp3=OUT/(piece.name+'.mp3')
    write(wav,SR,np.int16(np.clip(audio,-1,1)*32767))
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-c:a','libmp3lame','-b:a','128k',str(mp3)],check=True)
    wav.unlink()
    print(json.dumps({'file':mp3.name,'seconds':round(count/SR,2),'peak_db':round(20*np.log10(peak*gain),2),'rms_db':round(20*np.log10(rms*gain),2),'bytes':mp3.stat().st_size}),flush=True)
