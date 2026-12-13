"""Generate from the repository root with Blender in background mode.
blender -b -t 2 --python-exit-code 1 -P scripts/exhibits.py
Use blender -b art/exhibits.blend -P scripts/exhibits.py -- export for hand edits.
"""
import bpy
import runpy
import sys
from math import sin, cos, pi, tau, exp
from pathlib import Path

here = Path(__file__).parent
sys.path.insert(0, str(here))
from mesh_tools import bridge, finish, mirror, profile, turned

tools = runpy.run_path(str(here/'model-assets.py'))
loft = tools['loft']


def distort(obj, fn):
    for v in obj.data.vertices:
        x, z, y = v.co
        x, y, z = fn(x, y, -z)
        v.co = x, -z, y
    return obj


def frame(name, sections, point, sides=16, smooth=1):
    verts, faces = [], []
    for j, row in enumerate(sections):
        verts.extend(point(*row, tau*k/sides) for k in range(sides))
        if j:
            bridge(faces, (j-1)*sides, j*sides, sides)
    faces += [tuple(reversed(range(sides))),tuple(range(len(verts)-sides,len(verts)))]
    return finish(name,verts,faces,subdiv=smooth)


def field():
    # Cereals have a long ventral furrow and paired cheeks.
    frame('wheatberry',[(-.5,.12),(-.42,.37),(-.25,.48),(.06,.52),(.32,.43),(.47,.24),(.51,.07)],
          lambda y,r,a:(r*sin(a),y,r*(cos(a)-.58*max(0,cos(a))**36)),12,0)
    frame('hull',[(-.5,.12),(-.42,.38),(-.17,.5),(.14,.412),(.39,.203),(.53,.025)],
          lambda y,r,a:(r*sin(a),y,.115*cos(a)+.42*sin(a)**2+.37*y*y-.11*exp(-24*sin(a)**2)),10,0)
    frame('blade',[(-.5,.063),(-.41,.33),(-.13,.493),(.18,.358),(.413,.145),(.53,.01)],
          lambda y,r,a:(r*sin(a),y,.055*cos(a)+.28*sin(a)**2+.57*y*y+.26*y),10)
    # A single curved mouldboard with the leading point at the furrow floor.
    frame('ploughShare',[(-.2,.248,.14),(-.18,.242,.137),(-.115,.18,.128),(-.035,.099,.11),
          (.062,.034,.056),(.117,.007,.009)],
          lambda x,w,h,a:(x,.08+h*(1+.88*cos(a))-.045*abs(sin(a)),w*sin(a)),16)
    profile('reapingHook',[(-.276,.242),(-.166,.209),(-.063,.15),(-.016,.077),
        (-.009,-.03),(-.036,-.135),(-.143,-.232),(-.026,-.202),(.058,-.119),
        (.085,-.03),(.079,.067),(.044,.155),(-.034,.228),(-.138,.264),(-.257,.303)],.024,.006)
    loft('thresher',[(-.5,.23),(-.498,.411),(-.482,.51),(-.458,.51),(-.45,.419),
        (-.405,.419),(-.4,.49),(-.36,.52),(.36,.52),(.4,.49),(.405,.419),
        (.45,.419),(.458,.51),(.482,.51),(.498,.411),(.5,.23)],square=.58,level=1)
    loft('grainBowl',[(0,.137),(0,.238),(.03,.256),(.083,.257),(.093,.229),(.14,.24),
        (.23,.328),(.44,.407),(.65,.46),(.764,.482),(.85,.483),(.905,.49),
        (.92,.505),(.985,.507),(1,.498),(1,.478),(.98,.466),(.91,.464),
        (.715,.451),(.56,.412),(.398,.354),(.233,.232),(.18,.076)],sides=32,level=1)
    loft('stoneChip',[(-.5,.18),(-.385,.43),(-.126,.534),(.229,.49),
        (.415,.31),(.493,.083)],sides=9,level=1,square=.6)
    distort(bpy.data.objects['stoneChip'],lambda x,y,z:(x+.084*sin(y*9+z*5),y+.05*cos(x*12),z+.113*sin(y*7+x*3)))
    loft('palm',[(-.5,.193,.249),(-.42,.415,.36),(-.29,.511,.45),(.133,.52,.49),
        (.34,.446,.458),(.491,.356,.406),(.5,.266,.341)],square=.65)
    loft('finger',[(-.5,.18),(-.446,.448),(-.311,.511),(.075,.444),(.28,.499),
        (.398,.51),(.48,.394),(.5,.226)],level=1)
    loft('cuff',[(-.5,.32),(-.496,.481),(-.423,.493),(-.33,.492),
        (-.313,.438),(-.29,.43),(-.24,.49),(.08,.529),(.5,.5)],square=.77,level=1)


def bakery():
    # Flutes extend across the working face and rotate with the roller.
    frame('millstone',[(-.5,.318),(-.5,.442),(-.488,.493),(-.463,.51),(-.431,.51),
        (.431,.51),(.463,.51),(.488,.493),(.5,.442),(.5,.318)],
        lambda y,r,a:((r-.034*max(0,cos(16*a)))*sin(a),y,
                       (r-.034*max(0,cos(16*a)))*cos(a)),64)
    # Orient the axle along local Z for a single rolling rotation in the game.
    distort(bpy.data.objects["millstone"],lambda x,y,z:(x,-z,y))
    turned('sieveRim',[(-.5,.454),(-.5,.483),(-.49,.5),(-.4,.502),
        (-.385,.489),(-.323,.489),(-.301,.498),(.31,.498),(.326,.486),(.41,.486),
        (.42,.504),(.495,.504),(.5,.484),(.486,.458),(.398,.457),(-.33,.455)])
    # Dough swells up around the fold. A broad flat sole keeps contact with the bowl.
    frame('dough',[(-.36,.186),(-.349,.394),(-.251,.483),(-.046,.52),(.218,.483),
        (.361,.382),(.464,.247),(.485,.089)],lambda y,r,a:(
        r*sin(a)+.069*y,y+.04*sin(3*a+8*y)-.09*exp(-64*(r*sin(a)-y*.43)**2)*max(0,2*y),
        r*cos(a)+.047*sin(a*3+4*y)),24,2)
    # A segment of an annulus closes the barrel vault, including the keystone.
    profile('archBrick',[(r*cos(a),r*sin(a)) for r in (.618,.875)
        for a in ([.119,.06,0,-.06,-.119] if r==.618 else [-.119,-.06,0,.06,.119])],1.078,.009)
    profile('ovenBack',[(-.73,0),(.73,0)]+[(.73*cos(pi*k/24),.73*sin(pi*k/24)) for k in range(1,24)],.14,.009)
    profile('peel',mirror([(.024,-.36),(.259,-.344),(.362,-.29),(.418,-.196),
        (.426,.043),(.391,.151),(.323,.222),(.162,.284),(.065,.342),(.045,.478)]),.049,.012)
    loft('peelHandle',[(-.5,.43),(-.49,.515),(-.425,.498),(-.412,.381),
        (-.34,.41),(.15,.366),(.306,.441),(.429,.521),(.46,.41),(.472,.496),(.5,.351)],level=1)
    loft('mixingHandle',[(-.5,.414),(-.46,.5),(-.41,.485),(-.29,.361),(.21,.409),
        (.296,.529),(.364,.55),(.407,.423),(.448,.54),(.49,.47),(.5,.24)],level=1)
    # A foot and coved edge around the oven base.
    loft('hearthSlab',[(-.5,.45),(-.494,.496),(-.405,.505),(-.32,.502),
        (-.301,.47),(.279,.47),(.314,.497),(.456,.505),(.5,.482),(.5,.41)],square=.115,sides=24,level=1)


def leather():
    frame('ear',[(-.5,.077),(-.381,.32),(-.206,.476),(.059,.507),(.306,.349),(.427,.182),(.51,.017)],
        lambda y,r,a:(r*sin(a),y,r*(cos(a)-.91*max(0,cos(a))**4)+.5*y*y),16)
    loft('hoof',[(-.5,.38,.42),(-.492,.513,.492),(-.324,.526,.48),(.116,.45,.412),
        (.421,.326,.31),(.5,.248,.231)],square=.48,level=1)
    distort(bpy.data.objects['hoof'],lambda x,y,z:(x-y*.202,y+.213*max(0,x)*exp(-104*z*z),z))
    loft('antler',[(-.5,.508),(-.47,.54),(-.398,.452),(-.24,.405),(-.122,.415),
        (.024,.371),(.202,.261),(.391,.133),(.5,.016)],level=1)
    distort(bpy.data.objects['antler'],lambda x,y,z:(x+.375*sin(5*y),y,z+.184*cos(6*y)))
    loft('gateHinge',[(-.5,.389),(-.48,.49),(-.366,.52),(-.31,.454),(-.235,.441),
        (.235,.441),(.31,.454),(.366,.52),(.48,.49),(.5,.389)],level=1)
    loft('latch',[(-.5,.27),(-.48,.54),(-.374,.547),(-.338,.378),(.276,.371),
        (.31,.491),(.364,.509),(.437,.477),(.49,.338),(.5,.11)],level=1)
    loft('saltCrystal',[(-.48,.39,.31),(-.34,.49,.504),(.27,.458,.497),(.49,.35,.39)],
         sides=8,square=.146,level=1)
    profile('scraper',mirror([(.51,-.117),(.541,-.086),(.534,.03),(.445,.107),
        (.231,.118),(.114,.085),(.021,.082)]),.037,.009)
    profile('rule',[(-.499,-.5),(.499,-.5),(.5,.283),(.431,.498),
        (.357,.5),(.308,.37),(.217,.37),(.159,.5),(-.44,.5),(-.5,.331)],1,.015)
    loft('stylus',[(-.5,.037),(-.448,.175),(-.328,.472),(-.28,.506),
        (.274,.506),(.291,.428),(.321,.418),(.342,.5),(.464,.5),(.5,.41)],square=.48,level=1)
    turned('cutWheel',[(-.5,.12),(-.48,.251),(-.27,.28),(-.24,.379),(0,.52),
        (.24,.379),(.27,.28),(.48,.251),(.5,.12),(.421,.101),(-.421,.101)])


def writing():
    # The feather's vane bends around a thick rachis and splits at its margins.
    sections=[]
    for k in range(45):
        t=k/44
        sections.append((t,.012+.49*sin(pi*t)**.7))
    def vane(t,w,a):
        side=sin(a)
        split=.48 if round(t*44) in ([8,18,21,35] if side>0 else [12,15,25,31,38]) else 1
        return (side*w*split+.24*t*t,t-.5+.101*abs(side)*w,
                .11*cos(a)+.36*side*side+.181*sin(pi*t))
    frame('feather',sections,vane,10)
    loft('nib',[(-.5,.018,.077),(-.277,.25,.154),(-.05,.45,.266),
        (.19,.534,.282),(.297,.37,.35),(.48,.313,.334),(.5,.277,.291)],level=1)
    loft('scrollEnd',[(-.5,.19),(-.491,.409),(-.442,.482),(-.237,.5),
        (-.166,.428),(-.101,.427),(-.07,.497),(.09,.497),(.14,.418),
        (.258,.408),(.29,.354),(.48,.308),(.5,.17)],sides=24,level=1)
    loft('scrollRoll',[(-.5,.404),(-.499,.501),(-.483,.51),(-.465,.491),
        (.46,.49),(.489,.517),(.499,.5),(.5,.413)],sides=24,level=1)
    profile('eraserHandle',mirror([(.49,-.5),(.494,-.32),(.411,-.183),
        (.371,.055),(.389,.25),(.476,.348),(.457,.48),(.292,.5),(.021,.5)]),1,.053)


def stonework():
    # The arrises retain a level bedding surface. Small chips are confined
    # to the corners, so adjacent courses still seat on one another.
    for name, square in [('brick',.168),('fieldstone',.49),('parcelBody',.221)]:
        obj=loft(name,[(-.5,.351),(-.494,.462),(-.454,.498),(-.31,.512),
            (.236,.506),(.398,.498),(.483,.476),(.5,.42),(.5,.352)],sides=24,level=1,square=square)
        def weather(x,y,z):
            chip=sin(29*x+14*z)*cos(24*y-32*x)*sin(25*z-8*y)
            if name=='parcelBody':
                return (x*(1+.029*sin(23*z)*y),y+.009*sin(17*x+z),z*(1+.023*cos(21*x)*y))
            jitter=.024 if name=='brick' else .087
            return (x+jitter*chip,y*(1+jitter*chip),z+jitter*sin(33*x-11*y)*cos(21*z))
        distort(obj,weather)
    frame('firewood',[(-.5,.433),(-.496,.496),(-.438,.502),(-.24,.463),(.01,.492),
        (.28,.511),(.46,.48),(.495,.5),(.5,.43)],
        lambda y,r,a:((r+.061*sin(8*a+1.4*y))*sin(a),y,(r+.057*sin(9*a-y))*cos(a)),24)
    frame('tongue',[(-.5,.178),(-.448,.419),(-.237,.479),(-.11,.346),(.069,.217),
        (.219,.159),(.361,.082),(.465,.029),(.5,.006)],
        lambda y,r,a:(r*sin(a)+.19*sin(10*y)*(y+.52),y,r*.86*cos(a)+.128*sin(8*y)),10)
    loft('dressingHead',[(-.5,.331),(-.486,.473),(-.384,.519),(-.22,.485),
        (-.16,.362),(.39,.36),(.485,.315),(.5,.24)],square=.273,level=1)
    profile('roofTile',[(-.5,-.264),(-.384,-.031),(-.23,.102),(0,.176),
        (.234,.108),(.384,-.031),(.5,-.264),(.5,.014),(.383,.262),
        (.195,.432),(0,.48),(-.219,.422),(-.391,.286),(-.5,.014)],1,.024)
    profile('windowTrim',mirror([(.248,-.218),(.248,.153),(.229,.203),
        (.17,.228),(.05,.235)]),.061,.007,mirror([(.19,-.174),(.19,.126),
        (.169,.154),(.114,.174),(.041,.177)]))
    profile('cornerBrace',[(0,0),(.317,0),(.292,-.052),(.215,-.065),(.124,-.114),
        (.067,-.185),(.049,-.26),(0,-.28)],.056,.008)


def textiles():
    # Staves are wedges cut from the same barrel, wider at the water line.
    frame('stave',[(-.5,.44),(-.473,.47),(-.262,.49),(.315,.516),(.479,.508),(.5,.482)],
          lambda y,r,a:(r*signed(sin(a),.2),y,.48*signed(cos(a),.19)+.22*y-.1*sin(a)**2),12)
    profile('shearLoop',[(.093*cos(k*pi/12),.064*sin(k*pi/12)) for k in range(24)],
            .028,.006,[(.062*cos(k*pi/12),.037*sin(k*pi/12)) for k in range(24)])
    loft('shearJaw',[(-.5,.313,.315),(-.415,.484,.265),(-.28,.464,.239),
        (.261,.274,.17),(.493,.057,.055)],sides=8,square=.25,level=1)
    loft('heddlePull',[(-.5,.364),(-.461,.53),(-.364,.531),(-.331,.381),
        (-.223,.363),(-.184,.462),(.184,.462),(.223,.363),(.331,.381),
        (.364,.531),(.461,.53),(.5,.364)],level=1)
    turned('spindleEye',[(-.5,.35),(-.44,.457),(-.22,.521),(.23,.521),
        (.451,.462),(.5,.34),(.29,.308),(-.321,.308)])
    loft('whipping',[(-.5,.362),(-.492,.458),(-.371,.492),(0,.512),
        (.362,.49),(.49,.463),(.5,.376)],sides=16,level=1)
    loft('stitchPad',[(-.5,.41),(-.45,.482),(-.2,.51),(.164,.496),
        (.396,.46),(.463,.365),(.5,.21)],square=.55,level=1)
    # Wide fabric stripes wrap the parcel, including underneath the parcel.
    profile('ribbon',mirror([(.021,-.49),(.398,-.49),(.472,-.433),(.49,-.3),(.49,.296),(.472,.433),(.398,.49),(.021,.49)]),
            .034,.003,mirror([(.021,-.451),(.392,-.451),(.447,-.41),(.464,-.28),(.464,.296),(.447,.41),(.392,.451),(.021,.451)]))


def signed(x,power):
    return (1 if x>=0 else -1)*abs(x)**power


def surfaces():
    # Three scoring cuts open across the crown. The base remains planar.
    def bread(x,a):
        radius = (1-(abs(x)*2)**2.5)**.42
        z=.5*radius*signed(sin(a),.83)
        y=radius*cos(a)
        crown = -.155+.675*y**.82 if y>0 else -.34+.185*(1+y)**4
        cut=sum(exp(-((x-.18*z-u)/.029)**2-(z/.299)**6) for u in (-.22,0,.22))
        bump=.012*sin(81*x+10*z)*sin(63*z-12*y)+.007*sin(124*x-46*z)
        return (x,crown+min(1,max(0,y*4))*(bump-cut*.112),z)
    frame('loaf',[(i*.998/80-.499,) for i in range(81)],bread,44,0)
    frame('furLock',[(-.5,.412),(-.38,.54),(-.064,.445),(.31,.291),(.53,.019)],
          lambda y,r,a:(r*sin(a)+.48*y,y,r*cos(a)+.143*sin(y*4)),7,0)
    frame('tuft',[(-.5,.103),(-.391,.363),(-.139,.49),(.167,.512),(.413,.357),(.51,.173)],
          lambda y,r,a:((r+.076*sin(3*a+6*y))*sin(a),y,(r+.087*cos(4*a-5*y))*cos(a)),12,1)
    # A broad dressed face with a narrow broken edge.
    obj=loft('ashlar',[(-.5,.338),(-.5,.451),(-.476,.48),(-.436,.499),
        (-.351,.5),(.323,.5),(.433,.5),(.48,.48),(.5,.439),(.5,.337)],
        sides=24,square=.114,level=1)
    distort(obj,lambda x,y,z:(x-.009*cos(25*z+34*y),y,z+.009*sin(38*x+11*y)))
    loft('pinchSleeve',[(-.5,.304),(-.43,.396),(-.371,.402),(-.33,.376),(-.208,.424),
        (.034,.46),(.214,.507),(.41,.525),(.479,.481),(.5,.397)],level=1)
    loft('bowlFoot',[(-.5,.39),(-.491,.5),(-.245,.5),(-.149,.44),(.1,.43),
        (.425,.495),(.5,.486)],level=1)


def create():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for build in [field,bakery,leather,writing,stonework,textiles,surfaces]:
        group=bpy.data.collections.new(build.__name__.title())
        bpy.context.scene.collection.children.link(group)
        build()
        for ob in list(bpy.context.scene.collection.objects):
            group.objects.link(ob)
            bpy.context.scene.collection.objects.unlink(ob)
    for i,ob in enumerate(bpy.context.scene.objects):
        ob.location=((i%7-3)*1.65,(i//7-3)*1.72,.5)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(tools['root']/'art/exhibits.blend'),compress=True)


if 'export' not in sys.argv:
    create()
tools['export']('exhibit-meshes.json')
