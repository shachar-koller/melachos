"""Blender source for the villager, portable tools and plant details.
Run with art/figures.blend open and -- export to preserve edited control points.
"""
import bpy
import runpy
import sys
from math import cos, sin, tau, exp, pi
from pathlib import Path

here = Path(__file__).parent
sys.path.insert(0, str(here))
from mesh_tools import bridge, finish, profile

assets = runpy.run_path(str(here/'model-assets.py'))
loft = assets['loft']


def rings(name, rows, point, sides=16, levels=1):
    verts, faces = [], []
    for j, row in enumerate(rows):
        verts.extend(point(*row, tau*k/sides) for k in range(sides))
        if j:
            bridge(faces, (j-1)*sides, j*sides, sides)
    faces.extend([tuple(range(sides)), tuple(range(len(verts)-sides, len(verts)))])
    return finish(name, verts, faces, subdiv=levels)


def portrait():
    # The face looks along +Z. Recess the sockets and carry the brow and
    # bridge of the nose through the same surface as the cheeks.
    def face(y, w, d, center, a):
        x = w*sin(a)
        def spot(u,v,sx,sy):
            return exp(-((abs(x)-u)/sx)**2-((y-v)/sy)**2)
        relief = (.015*spot(.066,.046,.048,.019) - .017*spot(.063,.012,.04,.023)
                  + .014*spot(.085,-.029,.047,.026) + .022*spot(0,-.008,.025,.064)
                  + .045*spot(0,-.041,.031,.026) + .011*spot(.023,-.05,.016,.015)
                  + .012*spot(0,-.092,.056,.026) + .022*spot(0,-.15,.05,.023))
        return x, y, center+d*cos(a)+relief*max(0,cos(a))
    outline=[(-.176,.028,.035,.087),(-.169,.061,.06,.071),(-.14,.107,.091,.045),
             (-.111,.126,.12,.025),(-.053,.148,.146,.006),(-.027,.153,.152,0),
             (.012,.15,.151,0),(.05,.151,.155,-.003),(.105,.143,.153,-.009),
             (.151,.124,.137,-.015),(.185,.088,.108,-.016),(.202,.034,.047,-.02)]
    rows=[]
    for left,right in zip(outline,outline[1:]):
        n=int((right[0]-left[0])*105)+1
        rows.extend(tuple(l+(r-l)*i/n for l,r in zip(left,right)) for i in range(n))
    rings('portrait',rows+[outline[-1]],face,80)
    # Comb the hair back from a side part. Group fine grooves into broad waves.
    def hair(t,r,a):
        wave=11*a+2.5*sin(4*t+a)+.45*cos(5*a)
        line=-.114+.229*(.5+.5*cos(a))**1.74+.009*sin(5*a)+.005*cos(wave)
        radius=r*(1+.045*cos(wave)+.013*cos(2*wave))
        return .93*radius*sin(a),line*(1-t)+.222*t,radius*cos(a)-.019
    rings('hair',[(0,.129),(.027,.164),(.085,.178),(.16,.183),(.29,.185),
         (.45,.184),(.61,.176),(.76,.16),(.87,.135),(.95,.1),(1,.034)],hair,88)

    # The short beard hugs the jaw. The longer cut hangs down from the same
    # cheek line, separating into soft points rather than stretching the mouth.
    for name,length in [('trimBeard',.229),('beard',.217),('fullBeard',.314)]:
        def chin(t,w,d,a):
            phase=15*a+.9*sin(7*t+3*a)+.4*cos(6*a)
            curl=(.006*cos(phase)+.002*cos(2*phase)+.004*sin(8*a+4*t))
            edge=-.032-.079*max(0,cos(a))**5
            scallop=.014*cos(phase)*sin(pi*t)**.5*t
            y=edge*(1-t)-length*t-scallop
            # Sweep the tips over the shirt front and trim the underside at the neck.
            z=.035+.059*t+(d+curl)*cos(a)
            z+=max(0,-cos(a))*.063
            if name=='fullBeard':
                z+=.123*t*t
            if name=='trimBeard':
                y+=.019*t*sin(a)**2+.7*scallop
                # Bring the cheek up to the sideburn and trim the jaw square.
                y+=.033*(1-t)**4*sin(a)**6
                return (w+.25*curl-.007*sin(pi*t))*sin(a),y,z-.75*curl*cos(a)-.014*t
            return (w+curl)*sin(a),y,z
        rings(name,[(0,.119,.098),(.04,.145,.129),(.11,.154,.141),
              (.24,.155,.143),(.4,.147,.14),(.56,.134,.13),(.7,.122,.119),
              (.82,.104,.104),(.92,.084,.083),(.98,.053,.059),(1,.024,.026)],chin,96)

    for side,suffix in [(-1,'L'),(1,'R')]:
        # Tapered sweeps run along the surface of the brow and upper lip.
        def sweep(x,y,z,h,d,a):
            return side*x,y+h*cos(a),z+d*sin(a)
        rings('brow'+suffix,[(.022,.052,.151,.003,.003),(.029,.055,.155,.009,.008),
              (.048,.064,.151,.012,.009),(.074,.069,.141,.011,.008),
              (.096,.063,.124,.008,.007),(.113,.05,.106,.002,.002)],sweep,12,2)
        rings('moustache'+suffix,[(-.004,-.079,.17,.005,.007),(.007,-.078,.176,.013,.014),
              (.027,-.077,.18,.017,.015),(.05,-.084,.171,.016,.015),
              (.065,-.095,.162,.012,.012),(.077,-.105,.156,.006,.006),
              (.086,-.102,.155,.002,.003)],sweep,12,2)
        # A raised helix wraps around a recessed ear bowl and rounded lobe.
        def ear(r,z,a):
            return (side*(.15+.033*r*sin(a)*(1+.16*cos(a))+.006*r*cos(a)),
                    -.014+.053*r*cos(a),z-.011*r*sin(a))
        rings('ear'+suffix,[(.24,-.021),(.85,-.018),(1,-.003),(1,.016),
              (.84,.031),(.65,.034),(.54,.013),(.29,.01),(.13,.014)],ear,20)
        # The changing pitch and taper let the curls fall clear of the cheeks.
        def curl(t,a):
            theta=21*t+.7*sin(4*t)
            r=.011*(1-.42*t)*min(1,.22+12*(1-t))*(1+.12*cos(3*a+theta))
            x=.134+.024*sin(pi*t)+.016*sin(theta)
            return side*(x+r*sin(a)),.077-.273*t,.074+.065*t+.022*cos(theta)+r*cos(a)
        rings('payos'+suffix,[(i/72,) for i in range(73)],curl,10)
    rings('cap', [(-.026,.116),(-.025,.151),(-.018,.156),(-.009,.155),
          (.003,.152),(.042,.127),(.07,.068),(.076,.016)],
          lambda y,r,a:(r*sin(a),y+.0025*cos(8*a),r*cos(a)*1.045), 32)
    rings('lock', [(-.5,.035),(-.394,.27),(-.197,.471),(.04,.52),(.289,.404),
          (.46,.215),(.5,.079)],
          lambda y,r,a:(r*sin(a)+.175*sin(6*y),y,.71*r*cos(a)+.17*cos(5*y)), 10)


def clothing():
    # Pinched waist, a gathered hem, and folds fanning out below the belt.
    def coat(y,w,d,a):
        pleat = .006*sin(11*a+4*y)+.009*cos(17*a-y)*max(0,1-abs(y+.207)*7)
        return (w+pleat)*sin(a), y, (d+pleat)*cos(a)
    rings('tunic', [(-.365,.233,.155),(-.362,.261,.186),(-.342,.26,.184),
          (-.27,.247,.17),(-.179,.219,.153),(-.124,.222,.153),
          (-.106,.236,.162),(-.081,.228,.164),(.03,.243,.171),
          (.162,.257,.171),(.227,.254,.153),(.255,.211,.131),
          (.296,.134,.105),(.298,.091,.078)],coat,40)
    def apron(y,w,a):
        x=w*sin(a)
        return x,y,.175-.053*(x/.196)**2+.013*cos(a)+.004*sin(x*73+7*y)
    rings('apron',[(-.351,.147),(-.338,.191),(-.294,.202),(-.18,.197),
          (-.103,.187),(.07,.136),(.16,.119),(.17,.112)],apron,24)
    rings('boot',[(0,.075,.133,.048),(.008,.096,.162,.052),
          (.04,.097,.166,.052),(.079,.092,.162,.053),(.115,.087,.126,.021),
          (.15,.082,.089,.001),(.18,.086,.09,-.005),(.198,.078,.083,-.004),
          (.26,.096,.103,0),(.301,.097,.108,0),(.31,.091,.098,0)],
          lambda y,w,d,z,a:(w*sin(a), y, z+d*cos(a)),20)
    loft('sleeve',[(-.5,.332),(-.488,.408),(-.455,.455),(-.382,.462),
          (-.364,.429),(-.32,.47),(-.277,.421),(-.24,.477),(-.151,.439),
          (.133,.518),(.308,.51),(.439,.394),(.492,.224),(.5,.094)],sides=16,level=1)
    rings('wrist',[(-.5,.378,.337),(-.444,.426,.371),(-.22,.452,.385),
          (.11,.422,.344),(.329,.438,.364),(.5,.495,.384)],
          lambda y,w,d,a:(w*sin(a),y,d*cos(a)),16)


def equipment():
    def sack(y,r,a):
        fold = .045*cos(11*a+2*y)+.025*sin(7*a-y)
        return (r+fold)*sin(a),y+.026*sin(4*a), (r+fold)*cos(a)
    rings('seedPouch',[(-.5,.183),(-.476,.344),(-.392,.449),(-.12,.517),
          (.127,.485),(.28,.397),(.346,.389),(.416,.465),(.49,.48),
          (.511,.454),(.472,.403),(.351,.335),(.132,.339)],sack,36)
    profile('hoeBlade',[(-.094,-.064),(-.081,.036),(-.058,.061),(-.02,.07),
          (.024,.072),(.066,.055),(.088,.027),(.094,-.064),(.072,-.073),
          (-.069,-.073)],.018,.005)
    # Wheat leaves unfurl from a narrow sheath, with a ridge along the midrib.
    def shoot(t,w,a):
        s = sin(a)
        return (w*s+.068*t*t, .91*t+.144*sin(t*pi), .652*t*t+
                w*(.118*cos(a)+.35*s*s)+.063*sin(5*t)*s)
    rings('shoot',[(0,.027),(.116,.071),(.25,.11),(.425,.126),
          (.653,.107),(.816,.086),(.942,.039),(1,.004)],shoot,12)


def hats():
    # A centre crease runs from front to back, with a pinch on either side
    # of the nose. Leave the foot of the crown straight under the ribbon.
    def crown(y,w,d,a):
        t=max(0,(y-.055)/.15)
        pinch=.045*exp(-((abs(sin(a))-.52)/.24)**2)*max(0,cos(a))*sin(t*2.1)
        x=(w-pinch)*sin(a)
        z=(d-pinch)*cos(a)
        crease=.053*exp(-(x/.058)**2)*max(0,1-(z/.176)**4)
        return x,y+t*(.02*cos(a)-crease),z
    rings('fedora',[(0,.158,.179),(.004,.179,.196),(.056,.178,.194),
          (.09,.176,.19),(.135,.173,.184),(.177,.168,.178),(.195,.162,.172),
          (.205,.151,.158),(.209,.119,.135),(.207,.081,.091),(.204,.043,.055),
          (.203,.012,.017)],crown,56)
    def brim(r,y,a):
        edge=max(0,(r-.54)/.46)
        snap=.014-.012*cos(a)-.031*max(0,cos(a))**2
        return r*.309*sin(a),y+edge**1.6*snap,r*.332*cos(a)
    rings('hatBrim',[(.36,-.004),(.55,-.004),(.74,-.004),(.94,-.004),
          (.997,-.004),(1,.004),(.94,.004),(.74,.004),(.55,.004),(.36,.004)],brim,64)
    rings('hatRibbon',[(.005,.177),(.006,.184),(.012,.184),(.058,.181),
          (.063,.181),(.064,.174)],lambda y,r,a:(r*sin(a),y,(r+.017)*cos(a)),48)
    rings('ribbonBow',[(-.077,.015),(-.074,.029),(-.057,.03),(-.014,.017),
          (0,.012),(.019,.017),(.054,.028),(.065,.027),(.067,.016)],
          lambda z,h,a:(-.19+.009*cos(a)+2*z*z,.034+h*sin(a),z),16)
    # Metal rims with a shallow face curve and rounded rectangular openings.
    for side,suffix in [(-1,'L'),(1,'R')]:
        verts,faces=[],[]
        n=48
        sections=[(.055,.033,-.003),(.055,.033,.003),(.05,.0285,.003),(.05,.0285,-.003)]
        for j,(w,h,offset) in enumerate(sections):
            for i in range(n):
                a=tau*i/n
                u=sin(a)*max(.001,abs(sin(a)))**(-.56)
                v=cos(a)*max(.001,abs(cos(a)))**(-.56)
                x=.068+w*u*(1+.035*v)
                verts.append((side*x,.01+h*v+.003*u,.19-1.54*x*x+offset))
            bridge(faces,n*j,n*((j+1)%4),n)
        finish('spectacles'+suffix,verts,faces,subdiv=1)
        def temple(z,x,y,h,a):
            return side*(x+.0035*sin(a)),y+h*cos(a),z
        rings('temple'+suffix,[(-.049,.156,-.004,.003),(-.024,.16,.02,.004),
              (.008,.164,.03,.004),(.083,.156,.029,.004),(.157,.136,.028,.006),
              (.169,.13,.028,.006),(.169,.119,.028,.005)],temple,10)
    # Uneven tufts lean outwards from the velvet centre.
    def fur(y,r,a):
        t=y/.24
        r+=.006*cos(18*a+3*t)+.002*sin(43*a-2*t)
        r+=.005*sin(24*a+5*t)*sin(pi*t)
        y+=t**4*(.009*sin(17*a)+.004*cos(53*a))
        return r*sin(a),y,r*cos(a)*1.025
    rings('shtreimel',[(0,.16),(.003,.239),(.014,.261),(.052,.273),(.097,.279),(.14,.28),(.18,.28),(.229,.279),
          (.24,.272),(.21,.224),(.185,.17),(.182,.085)],fur,128)
    # A domed knit cap with even rows for the patterned edge.
    rings('srugah',[(-.013,.105),(-.012,.144),(-.007,.151),(.005,.153),
          (.026,.145),(.046,.125),(.069,.087),(.079,.035),(.08,.011)],
          lambda y,r,a:(r*sin(a),y,r*cos(a)*1.05),48,2)


def tailoring():
    # Jacket and frock share the same collar, upper chest and lapel cut.
    def cut(y,w,d,a):
        hem=max(0, min(1,(-y-.13)*2.3))
        fold=hem*(.012*cos(12*a+.3)+.005*sin(19*a+y*3))
        fold+=.004*sin(9*a+y*6)+.006*sin(61*y+4*sin(a*3))*exp(-((y+.12)/.102)**2)
        return (w+fold)*sin(a),y,(d+fold)*cos(a)
    chest=[(-.182,.214,.158),(-.161,.222,.161),(-.127,.215,.154),(-.098,.211,.15),
           (-.07,.208,.152),(-.022,.219,.16),(.046,.238,.17),
           (.188,.256,.169),(.229,.253,.159),(.259,.207,.141),
           (.31,.11,.098),(.314,.082,.078)]
    rings('jacket',[(-.355,.208,.136),(-.353,.25,.174),(-.323,.249,.172)]+chest,cut,48)
    rings('frock',[(-.658,.235,.191),(-.655,.302,.234),(-.621,.302,.231),
          (-.391,.274,.199),(-.282,.248,.176)]+chest,cut,56)
    rings('tee',[(-.275,.202,.145),(-.272,.25,.178),(-.254,.253,.18),
          (-.233,.229,.169),(-.204,.246,.169)]+chest,cut,48)
    # Curve the cloth panels around the chest. The button edge is on the
    # centreline, and the notched lapel is mirrored at the other shoulder.
    def panel(name,points,offset):
        n=len(points)
        verts=[(x,y,offset+z-.94*x*x-.56*max(0,y-.198))
               for z in (-.029,.005) for x,y in points]
        faces=[tuple(range(n)),tuple(range(n,2*n))]
        bridge(faces,0,n,n)
        finish(name,verts,faces,bevel=.003)
    rings('shirtFront',[(-.061,.008,.155),(.004,.032,.159),(.13,.083,.163),
          (.215,.106,.162),(.269,.105,.144),(.292,.081,.112)],
          lambda y,w,d,a:(w*sin(a), y, d+.024*cos(a)-.008*sin(a)**2),20)
    # Roll back the two front edges to expose the shirt down to the belt.
    def shirt(y,w,z,a):
        x=w*sin(a)
        return x,y,z+.015*cos(a)-.61*x*x+.002*sin(66*y+35*x)
    rings('dressShirt',[(-.145,.072,.157),(-.128,.079,.161),(-.083,.08,.161),
          (-.008,.076,.17),(.084,.092,.174),(.196,.113,.171),
          (.242,.107,.156),(.285,.092,.124)],shirt,32)
    for k,suffix in [(-1,'L'),(1,'R')]:
        def edge(y,x,z,w,a):
            u=x+w*sin(a)
            return k*u,y,z+.013*cos(a)-.78*u*u
        rings('suitEdge'+suffix,[(-.339,.146,.182,.009),(-.32,.122,.184,.027),
              (-.258,.097,.184,.032),(-.165,.087,.183,.033),(-.086,.086,.18,.033),
              (.004,.092,.179,.036),(.055,.112,.174,.035),(.107,.132,.171,.028),
              (.144,.137,.165,.015)],edge,16)
        panel('suitLapel'+suffix,[(k*x,y) for x,y in [(.051,-.067),(.164,.131),
              (.122,.148),(.176,.178),(.101,.295),(.087,.249),(.073,.128)]],.207)
    panel('tie',[(0,-.109),(.037,-.065),(.017,.214),(-.017,.214),(-.037,-.065)],.201)
    for k,suffix in [(-1,'L'),(1,'R')]:
        panel('lapel'+suffix,[(x*k,y) for x,y in [(0,-.08),(.148,.14),(.103,.16),
              (.163,.188),(.095,.295),(.081,.246),(.051,.112)]],.198)
        panel('collar'+suffix,[(x*k,y) for x,y in [(.004,.251),(.071,.161),
              (.101,.253),(.081,.298)]],.206)
    # Wrap each flap around the waist with a turned lower edge.
    for side,suffix in [(-1,'L'),(1,'R')]:
        def flap(x,half,a):
            y=.947+.08*(x-.14)+half*cos(a)
            z=.175*(1-(x/.242)**2)**.5+.006+.01*sin(a)
            return side*x,y,z
        rings('flap'+suffix,[(.078,.008),(.082,.021),(.096,.023),
              (.122,.023),(.157,.023),(.183,.023),(.194,.019),(.198,.007)],flap,16)
    def patch(y,w,a):
        x=.129+w*sin(a)
        return x,y-1.25,.177*(1-(x/.255)**2)**.5+.006+.009*cos(a)
    rings('patchPocket',[(1.181,.009),(1.192,.037),(1.201,.055),(1.213,.057),
           (1.28,.057),(1.287,.056),(1.291,.06),(1.301,.06),(1.304,.054)],patch,32)
    # Recess the centre and turn the rim of a horn button.
    rings('hornButton',[(-.25,.28),(-.19,.46),(.02,.5),(.19,.46),
          (.22,.36),(.08,.31),(.06,.16)],
          lambda z,r,a:(r*sin(a),r*cos(a),z),20)
    # The cuff rests just above the instep. Keep both knee and ankle creases.
    def leg(y,w,d,a):
        crease=exp(-((y+.37)/.08)**2)+exp(-((y+.66)/.058)**2)
        fold=.008*crease*sin(110*y+3*sin(a+.6))+.003*sin(8*a+y*5)
        return (w+fold)*sin(a),y,(d+fold)*cos(a)+.019*exp(-((y+.37)/.092)**2)
    rings('trousers',[(-.735,.071,.081),(-.733,.091,.109),(-.701,.096,.11),
          (-.679,.085,.097),(-.66,.092,.104),(-.639,.084,.094),(-.61,.089,.103),
          (-.524,.098,.111),(-.42,.091,.105),(-.402,.098,.111),(-.384,.093,.107),
          (-.365,.099,.113),(-.343,.094,.111),(-.314,.104,.122),(-.227,.113,.13),
          (-.03,.124,.142),(.101,.115,.137),(.132,.083,.092)],leg,32)
    # One continuous sleeve from the rounded shoulder to the turned cuff.
    for side,suffix in [(-1,'L'),(1,'R')]:
        def arm(y,r,a):
            bend=max(0,-y-.259)
            tuck=exp(-((y+.305)/.083)**2)
            radius=r+.009*tuck*sin(87*y+3*cos(a))+.003*sin(6*a+5*y)
            x=.052*min(1,max(0,(.057-y)/.31))
            return side*(x+radius*sin(a)),y+.018*cos(a)*tuck, .27*bend+1.09*radius*cos(a)
        rings('coatArm'+suffix,[(-.553,.06),(-.55,.074),(-.536,.076),(-.501,.08),
              (-.409,.086),(-.36,.094),(-.342,.099),(-.322,.09),(-.304,.1),
              (-.282,.094),(-.263,.103),(-.22,.1),(-.104,.108),(-.041,.112),
              (.014,.105),(.055,.085),(.079,.054),(.087,.019)],arm,32)
    # A pinched knot with a dimple below its top edge.
    rings('tieKnot',[(-.033,.012,.011),(-.026,.019,.015),(.006,.034,.022),
          (.022,.036,.021),(.029,.028,.015)],
          lambda y,w,d,a:(w*sin(a),y,d*cos(a)-.005*max(0,cos(a))**10),24)
    # A shoe last is wider at the ball than at the heel. Transverse sections
    # lift the toe, shape the instep and leave a recess above the welt.
    def last(z,w,bottom,top,a):
        # Flatten the bottom and sides where the upper meets the sole.
        c=cos(a)
        h=(1+c*max(.001,abs(c))**(-.51))/2
        x=sin(a)*max(.001,abs(sin(a)))**(-.48)
        return w*x*(1-.09*c),bottom+(top-bottom)*h,z
    rings('shoe',[(-.108,.04,.029,.135),(-.1,.075,.026,.156),(-.076,.087,.026,.169),
          (-.026,.088,.026,.174),(.045,.085,.026,.167),(.083,.086,.027,.15),
          (.116,.09,.027,.131),(.146,.098,.027,.113),(.177,.1,.028,.098),
          (.21,.086,.03,.096),(.232,.062,.036,.088),(.244,.027,.045,.077)],last,24)
    rings('sole',[(-.117,.034,.004,.038),(-.109,.077,.003,.041),(-.074,.099,.003,.041),
          (-.005,.095,.004,.041),(.031,.09,.014,.041),(.073,.091,.007,.041),
          (.15,.108,.003,.042),(.203,.1,.006,.044),(.24,.07,.014,.051),
          (.254,.027,.023,.055)],last,24)


def create():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for build in (portrait,clothing,equipment,hats,tailoring):
        collection=bpy.data.collections.new(build.__name__.title())
        bpy.context.scene.collection.children.link(collection)
        build()
        for obj in list(bpy.context.scene.collection.objects):
            collection.objects.link(obj)
            bpy.context.scene.collection.objects.unlink(obj)
    for j,obj in enumerate(bpy.context.scene.objects):
        obj.location=((j%4-1.5)*1.48,(j//4-1)*1.48,.5)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(assets['root']/'art/figures.blend'),compress=True)


if 'export' not in sys.argv:
    create()
assets['export']('figure-meshes.json')
