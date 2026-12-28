import numpy as np, wave
from numpy import sin,pi,exp
sr=48000;D=25;N=sr*D;L=np.zeros(N);R=np.zeros(N);rev=np.zeros(N);rng=np.random.default_rng(3)
def T(d):return np.arange(int(d*sr))/sr
def put(x,t,g=1,p=0,s=0):
    i=int(t*sr);
    if i<0 or i>=N:return
    x=x[:N-i];L[i:i+len(x)]+=x*g*(1-max(0,p));R[i:i+len(x)]+=x*g*(1+min(0,p));rev[i:i+len(x)]+=x*g*s
def filt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);F*=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4));return np.fft.irfft(F,len(x))
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=.5):t=T(d);f=hz(m);return (sin(2*pi*f*t)+.45*sin(4*pi*f*t)*exp(-8*t)+.25*sin(6*pi*f*t)*exp(-14*t))*exp(-7*t)*np.minimum(1,t/.003)
def pad(ns,d):
    t=T(d);x=0
    for m in ns:
        for c in(-.06,0,.07):
            f=hz(m+c);x=x+sum(sin(2*pi*f*k*t+c*40*k)/k**1.6 for k in(1,2,3,4))
    return x/len(ns)/3*np.minimum(1,np.minimum(t/.12,(d-t)/.15))
def bass(m,d):t=T(d);f=hz(m);return np.tanh(1.6*(sin(2*pi*f*t)+.4*sin(4*pi*f*t)))*np.minimum(1,np.minimum(t/.006,(d-t)/.03))
def kick():t=T(.32);return np.tanh(1.8*sin(2*pi*(48*t+ (120/28)*(1-exp(-28*t))))*exp(-9*t))
def clap():
    t=T(.25);e=exp(-22*t)+.6*exp(-90*np.maximum(0,t-.012))*(t>.012);return filt(rng.normal(size=len(t))*e,900,6500)*.8
def hat(d=.05):t=T(d*4);return filt(rng.normal(size=len(t))*exp(-t/d*1.6),6500,15000)
def whoosh(d,pk=.6):
    n=int(d*sr);x=rng.normal(size=n);a=filt(x,200,1200);b=filt(x,1200,5000);u=np.arange(n)/n;e=np.where(u<pk,(u/pk)**2.2,((1-u)/(1-pk))**1.6);return (a*(1-e*.6)*1.8+b*e)*e
def boom():t=T(1.6);return sin(2*pi*(38*t+6*(1-exp(-9*t))))*exp(-3*t)
def click():t=T(.09);n=rng.normal(size=len(t));return filt(n*(exp(-260*t)+.8*exp(-300*np.maximum(0,t-.05))*(t>.05)),1500,9000)
ch=[(53,[65,69,72,76]),(55,[67,71,74,79]),(57,[69,72,76,79]),(48,[64,67,72,76])]
duck=np.ones(N);ks=[]
bt=[3+.5*i for i in range(36)]
for b in bt:
    if 12<=b<12.5 or b==14.5 or 20.5<=b<21: continue
    ks.append(b)
for b in ks:
    i=int(b*sr);n=int(.28*sr);e=.45+.55*np.linspace(0,1,n)**.7;duck[i:i+n]=np.minimum(duck[i:i+n],e)
# tonal bed. bars begin at t=1 (2s chords)
for k in range(-1,12):
    t0=1+2*k;b,n=ch[k%4]
    if t0>=23: b,n=ch[3]
    s0=max(0,t0);d=min(2.1,25-s0) if t0>=0 else 1.1
    put(pad([x-12 for x in n]+n[:2],d),s0,.13,0,.5)
    if t0>=3:
        for q in range(8 if t0<23 else 3):
            if q%4!=3:put(bass(b-12,.22),t0+q*.25,.20)
    if t0<23:
        for q in range(8):
            tt=t0+q*.25
            if tt>=0:put(pluck(n[[0,2,1,3,2,1,3,2][q]]+(12 if q%4==3 else 0)),tt,.10 if tt>=3 else .07,(-.45,.45)[q%2],.6)
L*=duck;R*=duck
mel=[(3,81),(3.5,84),(3.75,83),(4.5,79),(5,76),(7,81),(7.5,84),(7.75,88),(8.5,86),(9,84),(11,81),(11.5,84),(13,88),(13.5,91),(14,88),(15,84),(15.5,86),(15.75,88),(17,83),(17.5,86),(17.75,88),(19,84),(19.5,88),(19.75,91),(21,91),(21.5,88),(21.75,84),(22.5,86),(23,84)]
for t,m in mel:put(pluck(m,.9),t,.13,.1,.9)
for b in ks:put(kick(),b,.50)
for i,b in enumerate(bt):
    if i%2==1 and not 12<=b<12.5:put(clap(),b,.30,0,.3)
    if b<21:
        put(hat(),b+.25,.16,.3)
        for q in(.125,.375):put(hat(.025),b+q,.06,-.3)
# sfx
t=T(2.9);prop=(sin(2*pi*92*t+2*sin(2*pi*7*t))+.6*sin(2*pi*184*t)+.4*sin(2*pi*276*t))*(.7+.3*sin(2*pi*23*t))*np.minimum(1,t/.2)*(.35+.65*(t/2.9)**3)*np.minimum(1,(2.9-t)/.1)
put(prop,0,.045)
put(whoosh(1.0,.9),2.0,.35,0,.3)
for a in(3,9.98+.02,15,21):put(boom(),a,.33 if a!=10 else .15,0,.2)
for a in(5.45,8.45,11.45):put(whoosh(.95,.5),a,.34,0,.3)
t=T(.16);sn=filt(rng.normal(size=len(t))*(exp(-60*t)+1.3*exp(-120*np.maximum(0,t-.07))*(t>.07)),2500,12000)
put(sn,9.95,.55,.1,.4)
t=T(.8);put(filt(rng.normal(size=len(t))*exp(-6*t),2500,9000),10.06,.16,0,.5)
for i,(a,p) in enumerate([(12.1,-.4),(12.5,.4),(13,0),(13.35,.4),(13.75,-.4),(14.1,.2),(14.4,-.2)]):
    t=T(1.2);x=filt(rng.normal(size=len(t))*exp(-5*t),50,900)*1.6+filt(rng.normal(size=len(t))*exp(-4*t)*(rng.random(len(t))>.985),2000,9000)*2.5;put(x,a,.17,p,.6)
put(whoosh(.6,.6),14.85,.25);put(click(),15.75,.4)
for i in range(4):put(click(),17.3+i*.13,.32,-.4+.27*i)
put(whoosh(.8,.5),17.75,.14);put(whoosh(1.1,.45),18.95,.26,.2);put(whoosh(.7,.7),20.6,.32)
n=int(1.8*sr);tt=np.arange(n)/sr;ir=filt(rng.normal(size=n)*exp(-3.4*tt),250,6000);ir2=filt(rng.normal(size=n)*exp(-3.4*tt),250,6000)
def cv(a,b):m=2**21;return np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(b,m),m)[:N]
k=.35/np.sqrt((ir**2).sum());L+=cv(rev,ir)*k;R+=cv(rev,ir2)*k
m=np.stack([L,R],1);m=np.tanh(m*1.25);f=np.ones(N);f[-int(1.3*sr):]=np.linspace(1,0,int(1.3*sr))**1.5;m*=f[:,None];m*=.9/abs(m).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m*32767).astype('<i2').tobytes())
