import numpy as np, wave
from numpy import sin,pi,exp
sr=48000;D=23;N=sr*D;L=np.zeros(N);R=np.zeros(N);rev=np.zeros(N);rng=np.random.default_rng(3)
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

def saw(m,d,cut=2600):
    t=T(d);x=0
    for c in(-.09,.09):
        f=hz(m+c);x=x+sum(sin(2*pi*f*k*t)/k*exp(-t*k*1.6) for k in range(1,9))
    return x*.5*exp(-5*t)*np.minimum(1,t/.004)
def pop(m):t=T(.14);return sin(2*pi*(hz(m)*t+ -30*(1-exp(-30*t))*.12))*exp(-26*t)*np.minimum(1,t/.002)
def mclick():t=T(.05);return filt(rng.normal(size=len(t))*(exp(-500*t)),1200,8000)+.5*sin(2*pi*1900*t)*exp(-220*t)
ch=[(45,[69,72,76,79]),(50,[69,74,77,81]),(43,[67,71,74,79]),(48,[67,72,76,79])]
ks=[b for b in np.arange(3,20,.5) if b not in(14.5,18.5)]
duck=np.ones(N)
for b in ks:
    i=int(b*sr);n=int(.26*sr);duck[i:i+n]=np.minimum(duck[i:i+n],.4+.6*np.linspace(0,1,n)**.7)
for k in range(-1,11):
    t0=1+2*k;b,n=ch[k%4] if t0<19 else ch[(3,3)[0]]
    s0=max(0,t0);d=min(2.1,D-s0) if t0>=0 else 1.1
    put(pad([x-12 for x in n]+n[:2],d),s0,.11,0,.5)
    if t0>=3 and t0<21:
        for q,g,o in[(0,1,0),(.75,.8,0),(1,.8,12),(1.5,1,0),(1.75,.7,7)]:put(bass(b-12+o,.2),t0+q,.2*g)
    if t0<21:
        for q in((0,.375,.75,1.25,1.5) if t0>=3 else (0,.75,1.5)):
            if t0+q>=0:
                for j,m in enumerate(n):put(saw(m,.4),t0+q,.052 if t0>=3 else .04,(j-1.5)*.35,.45)
L*=duck;R*=duck
mel=[(3,76),(3.375,79),(3.75,81),(4.5,84),(5,81),(5.375,79),(6,77),(7,79),(7.375,83),(7.75,86),(8.5,83),(9,84),(9.75,79),(10.25,76),(11,81),(11.375,84),(11.75,88),(12.5,84),(13,86),(13.375,84),(14,81),(15,83),(15.375,86),(15.75,91),(16.5,86),(17,88),(17.375,86),(17.75,84),(18.25,79),(19,84),(19.375,88),(19.75,91),(20.5,88),(21,84)]
for t,m in mel:put(pluck(m,.8),t,.13,.15,.8)
for b in ks:put(kick(),b,.5)
for i,b in enumerate(np.arange(3,20,.5)):
    if i%2:put(clap(),b,.28,0,.3)
    if b<19:
        put(hat(),b+.25,.16,.3)
        for q in(.125,.375):put(hat(.025),b+q,.055,-.3)
# hook: ticking identical notes, then change
for q in np.arange(0,1.4,.25):put(pop(72),q,.22)
put(pop(84),1.47,.45,0,.6);put(whoosh(.8,.8),2.3,.32,0,.3)
for a in(3,15,19):put(boom(),a,.3,0,.2)
for s0 in(3,7,11):
    put(pop(79),s0+.08,.35,0,.4)
    for j in range(9):put(pop(67+[0,2,4,7,9,12,14,16,19][j]),s0+.58+j*.055,.16,(j%3-1)*.4,.3)
    put(whoosh(.75,.5),s0+1.35,.2,0,.3)
for a in(6.65,10.65):put(whoosh(.55,.55),a,.3)
for a in(5.62,9.62,13.18,13.82,14.42):put(mclick(),a,.45)
for a in(5.68,9.68,14.48):put(pluck(88,.6),a,.13,0,.8);put(pluck(95,.6),a+.09,.12,0,.8)
put(whoosh(.8,.5),14.85,.3)
for i in range(3):put(pop(74+i*5),15.15+i*.18,.25,-.4+.4*i,.4)
put(whoosh(.7,.7),18.6,.32)
for a0 in(4.55,8.55,12.55):
    put(whoosh(.45,.7),a0-.25,.22,0,.3);put(boom()[:int(.5*sr)]*np.linspace(1,0,int(.5*sr)),a0,.16)
for a0 in(3.02,5.66,9.66,13.24,13.88,14.46,19.36):
    for j in range(7):put(pluck(84+[0,4,7,12,16,19,24][j]%24,.35),a0+j*.028,.05,(j%3-1)*.6,.9)
for a0 in(13.2,13.84):put(whoosh(.3,.4),a0,.22,-.3)
put(whoosh(1.6,.5),15.8,.16,0,.4)
for j in range(5):put(pop(70+j*3),19.2+j*.09,.2,(j%3-1)*.5,.4)
n=int(1.8*sr);tt=np.arange(n)/sr;ir=filt(rng.normal(size=n)*exp(-3.4*tt),250,6000);ir2=filt(rng.normal(size=n)*exp(-3.4*tt),250,6000)
def cv(a,b):m=2**21;return np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(b,m),m)[:N]
k=.35/np.sqrt((ir**2).sum());L+=cv(rev,ir)*k;R+=cv(rev,ir2)*k
m=np.stack([L,R],1);m=np.tanh(m*1.25);f=np.ones(N);f[-int(1.3*sr):]=np.linspace(1,0,int(1.3*sr))**1.5;m*=f[:,None];m*=.9/abs(m).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m*32767).astype('<i2').tobytes())
