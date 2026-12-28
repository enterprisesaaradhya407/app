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
ch=[(48,[67,72,76,79]),(43,[67,71,74,79]),(45,[69,72,76,79]),(41,[65,69,72,77])]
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
mel=[(3,83),(3.375,86),(3.75,79),(4.5,83),(5,84),(5.375,88),(5.75,81),(6.5,84),(7,84),(7.375,81),(7.75,77),(8.5,81),(9,88),(9.25,84),(9.75,91),(10.5,88),(11,86),(11.375,91),(11.75,95),(12.5,93),(13,88),(13.375,84),(13.75,91),(14,88),(15,93),(15.375,89),(15.75,84),(16.5,86),(17,88),(17.375,91),(17.75,96),(18.25,95),(19,86),(19.375,91),(19.75,95),(20.5,91),(21,96)]
for t,m in mel:put(pluck(m,.8),t,.13,.15,.8)
for b in ks:put(kick(),b,.5)
for i,b in enumerate(np.arange(3,20,.5)):
    if i%2:put(clap(),b,.28,0,.3)
    if b<19:
        put(hat(),b+.25,.16,.3)
        for q in(.125,.375):put(hat(.025),b+q,.055,-.3)

def shut():t=T(.12);n=rng.normal(size=len(t));return filt(n*(exp(-240*t)+.9*exp(-260*np.maximum(0,t-.06))*(t>.06)),1500,9500)

for q0 in(0,.25,.5,.75):put(filt(rng.normal(size=int(.16*sr))*np.hanning(int(.16*sr)),1200,6000),q0,.16,(-.4,.4)[int(q0*4)%2])  # paper
put(pop(72),1.3,.3,0,.4);put(pop(84),1.4,.4,0,.6);put(whoosh(.8,.8),2.25,.32,0,.3)
for x in(3,15,19):put(boom(),x,.28,0,.2)
pent=[72,74,76,79,81,84,86,88,91,93,96,98]
for s0 in(3,7,11):
    put(pop(79),s0+.08,.35,0,.4);put(mclick(),s0+1.48,.5);put(whoosh(1.0,.45),s0+1.35,.3,0,.3);put(boom(),s0+1.5,.22,0,.2)
    for j in range(12):put(pop(pent[j]-5),s0+1.58+j*.075,.17,(j%3-1)*.45,.35)
    for j in range(7):put(pluck([84,88,91,96,100,103,96][j],.4),s0+2.55+j*.03,.05,(j%3-1)*.6,.9)
for x in(6.65,10.65):put(whoosh(.55,.55),x,.3)
put(whoosh(.8,.5),14.85,.3);put(whoosh(1.6,.5),15.8,.16,0,.4)
for i in range(3):put(pop(74+i*5),15.15+i*.18,.25,-.4+.4*i,.4)
put(whoosh(.7,.7),18.6,.32)
for j in range(4):put(pop(70+j*3),19.25+j*.09,.2,(j%3-1)*.5,.4)
for j in range(7):put(pluck(84+[0,4,7,12,16,19,12][j],.35),19.36+j*.028,.05,(j%3-1)*.6,.9)
n=int(1.8*sr);tt=np.arange(n)/sr;ir=filt(rng.normal(size=n)*exp(-3.4*tt),250,6000);ir2=filt(rng.normal(size=n)*exp(-3.4*tt),250,6000)
def cv(a,b):m=2**21;return np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(b,m),m)[:N]
k=.35/np.sqrt((ir**2).sum());L+=cv(rev,ir)*k;R+=cv(rev,ir2)*k
m=np.stack([L,R],1);m=np.tanh(m*1.25);f=np.ones(N);f[-int(1.3*sr):]=np.linspace(1,0,int(1.3*sr))**1.5;m*=f[:,None];m*=.9/abs(m).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((m*32767).astype('<i2').tobytes())
