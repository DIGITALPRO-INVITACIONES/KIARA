import sys,math
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor as H
from reportlab.platypus import Paragraph, Frame, Spacer
from reportlab.lib.styles import ParagraphStyle as S
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
f,out=sys.argv[1:3]
pdfmetrics.registerFont(TTFont('A',f+'/Alegreya%5Bwght%5D.ttf'));pdfmetrics.registerFont(TTFont('I',f+'/Alegreya-Italic%5Bwght%5D.ttf'))
W,HH=396,576
c=canvas.Canvas(out,pagesize=(W,HH));c.setTitle('La Tabla de Esmeralda');c.setAuthor('Hermes Trismegisto (atribuido)')
ink,red,gold,green=H('#14201a'),H('#c4261d'),H('#f4c61f'),H('#0f5b45')
def sol(x,y,r):
    c.setFillColor(gold)
    for i in range(16):
        a=i*math.pi/8;R=r*(1.95 if i%2==0 else 1.6);p=c.beginPath()
        p.moveTo(x+r*1.12*math.cos(a-.14),y+r*1.12*math.sin(a-.14));p.lineTo(x+R*math.cos(a),y+R*math.sin(a));p.lineTo(x+r*1.12*math.cos(a+.14),y+r*1.12*math.sin(a+.14));p.close();c.drawPath(p,stroke=0,fill=1)
    c.circle(x,y,r,stroke=0,fill=1)
def luna(x,y,r,bg):
    c.setFillColor(H('#f3efe2'));c.circle(x,y,r,stroke=0,fill=1);c.setFillColor(bg);c.circle(x+r*.45,y+r*.1,r*.85,stroke=0,fill=1)
# portada
c.setFillColor(green);c.rect(0,0,W,HH,stroke=0,fill=1)
c.setFillColor(H('#0a4030'));c.rect(0,0,W,190,stroke=0,fill=1)
sol(W/2,300,58);luna(W/2,95,46,H('#0a4030'))
c.setFillColor(H('#ffffff'));c.setFont('A',46);c.drawCentredString(W/2,505,'La Tabla');c.drawCentredString(W/2,458,'de Esmeralda')
c.setFont('A',15);c.drawCentredString(W/2,22,'Español y latín');c.showPage()
b=S('b',fontName='A',fontSize=13,leading=19,textColor=ink,spaceAfter=9);i=S('i',parent=b,fontName='I');h=S('h',parent=b,fontSize=23,leading=27,spaceAfter=16)
def pag(n,fl,marca=None):
    if marca: c.bookmarkPage(marca);c.addOutlineEntry(marca,marca)
    Frame(48,54,W-96,HH-104,0,0,0,0).addFromList(fl,c);assert not fl
    c.setFillColor(ink);c.setFont('A',11);c.drawCentredString(W/2,30,str(n));c.showPage()
P=lambda t,s=b:Paragraph(t,s)
pag(2,[P('Sobre este texto',h),P('La Tabla de Esmeralda es uno de los textos más citados de la alquimia. La tradición la atribuye a Hermes Trismegisto, un sabio legendario. Las versiones más antiguas que se conocen están en árabe y son de los primeros siglos del islam. A Europa llegó en traducciones latinas durante la Edad Media.'),
P('La versión latina que sigue es la forma más difundida, impresa en Núremberg en 1541 dentro del libro De Alchemia.'),P('La traducción al español se hizo para esta biblioteca, a partir de ese latín. El texto original es de dominio público.')],'Sobre este texto')
es=['Verdadero, sin falsedad, cierto y muy verdadero.','Lo que está abajo es como lo que está arriba, y lo que está arriba es como lo que está abajo, para realizar los milagros de una sola cosa.','Y así como todas las cosas vinieron de uno, por la meditación de uno, así todas las cosas nacieron de esta única cosa, por adaptación.','Su padre es el Sol; su madre, la Luna. El viento lo llevó en su vientre; su nodriza es la tierra.','El padre de toda la perfección del mundo entero está aquí.','Su fuerza es íntegra si se convierte en tierra.','Separarás la tierra del fuego, lo sutil de lo espeso, con suavidad y gran ingenio.']
es2=['Asciende de la tierra al cielo, y de nuevo desciende a la tierra, y recibe la fuerza de las cosas superiores y de las inferiores.','Así tendrás la gloria del mundo entero. Por eso huirá de ti toda oscuridad.','Esta es la fuerza más fuerte de toda fuerza, porque vencerá toda cosa sutil y penetrará toda cosa sólida.','Así fue creado el mundo.','De aquí saldrán adaptaciones admirables, cuyo modo es este.','Por eso me llaman Hermes Trismegisto, pues tengo las tres partes de la filosofía del mundo entero.','Completo está lo que dije sobre la obra del Sol.']
la=['Verum, sine mendacio, certum et verissimum.','Quod est inferius est sicut quod est superius, et quod est superius est sicut quod est inferius, ad perpetranda miracula rei unius.','Et sicut omnes res fuerunt ab uno, meditatione unius, sic omnes res natae fuerunt ab hac una re, adaptatione.','Pater eius est Sol, mater eius Luna; portavit illud ventus in ventre suo; nutrix eius terra est.','Pater omnis telesmi totius mundi est hic.','Vis eius integra est, si versa fuerit in terram.','Separabis terram ab igne, subtile a spisso, suaviter, cum magno ingenio.']
la2=['Ascendit a terra in caelum, iterumque descendit in terram, et recipit vim superiorum et inferiorum.','Sic habebis gloriam totius mundi. Ideo fugiet a te omnis obscuritas.','Haec est totius fortitudinis fortitudo fortis, quia vincet omnem rem subtilem, omnemque solidam penetrabit.','Sic mundus creatus est.','Hinc erunt adaptationes mirabiles, quarum modus est hic.','Itaque vocatus sum Hermes Trismegistus, habens tres partes philosophiae totius mundi.','Completum est quod dixi de operatione Solis.']
pag(3,[P('La Tabla en español',h)]+[P(t) for t in es],'La Tabla en español')
pag(4,[P(t) for t in es2])
pag(5,[P('Tabula Smaragdina',h)]+[P(t,i) for t in la],'Tabula Smaragdina')
pag(6,[P(t,i) for t in la2])
c.save()
