"""blender -b -t 2 --python-exit-code 1 -P scripts/textiles.py
For edited meshes, open art/textiles.blend and append -- export.
Parts are in game units. Display locations leave each local pivot intact.
"""
import bpy
import runpy
import sys
from pathlib import Path
from math import cos, sin, tau, pi

tools = runpy.run_path(str(Path(__file__).with_name('model-assets.py')))
loft = tools['loft']
root = tools['root']


sys.path.insert(0, str(Path(__file__).parent))
from mesh_tools import bridge, finish, mirror, profile, turned


def make():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Boat shuttle. Raised noses, hollow central race and rounded cheeks.
    verts, faces = [], []
    n = 32
    for j, (width, span, height, lift, power) in enumerate([
        (.211,.088,0,.025,1.28),(.209,.086,.028,.025,1.28),
        (.198,.079,.035,.025,1.22),(.145,.072,.035,.003,.65),
        (.121,.063,.031,0,.53),(.114,.060,.024,0,.5),
        (.114,.060,-.024,0,.5),(.121,.063,-.031,0,.53),
        (.145,.072,-.035,.003,.65),(.198,.079,-.035,.025,1.22),
        (.209,.086,-.028,.025,1.28)
    ]):
        for k in range(n):
            a = tau*k/n
            u = cos(a)
            x = width * (abs(u)**min(power,1)) * (1 if u>0 else -1)
            z = span * (abs(sin(a))**power) * (1 if sin(a)>0 else -1)
            verts.append((x, height+lift*u**6, z))
        bridge(faces, j*n, ((j+1) % 11)*n, n)
    finish('boatShuttle', verts, faces, subdiv=1)
    turned('bobbin', [(-.134,.023),(-.134,.046),(-.122,.051),(-.121,.088),
        (-.128,.093),(-.126,.103),(-.108,.104),(-.1,.098),(-.099,.048),
        (-.091,.04),(.091,.04),(.099,.048),(.1,.098),(.108,.104),(.126,.103),
        (.128,.093),(.121,.088),(.122,.051),(.134,.046),(.134,.023),
        (.126,.018),(-.126,.018)])
    # The comb has a single carved bridge with room for the fingers.
    profile('combHandle', mirror([(.257,0),(.247,.035),(.217,.052),(.198,.126),
        (.185,.165),(.153,.188),(.099,.19),(.021,.184)]), .079,.011,
        mirror([(.166,.012),(.159,.033),(.155,.051),(.142,.099),
        (.13,.117),(.111,.123),(.078,.124),(.018,.121)]))
    loft('combBack',[(-.422,.019,.039),(-.415,.041,.054),(-.397,.05,.057),
        (-.362,.052,.057),(-.31,.045,.055),(.31,.045,.055),(.362,.052,.057),
        (.397,.05,.057),(.415,.041,.054),(.422,.019,.039)],axis='x',square=.34)
    loft('combTooth',[(-.382,.001),(-.377,.004),(-.337,.008),(-.16,.011),
        (-.065,.012),(-.054,.017),(-.038,.017),(-.03,.013)],sides=8,level=1)
    # A flattened eye blends into a tapered steel shaft.
    profile('needle',mirror([(.004,-.153),(.02,-.147),(.029,-.131),(.03,-.114),
        (.029,-.094),(.018,-.076),(.014,-.053),(.013,.069),(.009,.109),(.0005,.148)]),
        .019,.0035,mirror([(.003,-.14),(.011,-.137),(.017,-.129),(.018,-.114),
        (.017,-.102),(.015,-.096),(.013,-.092),(.01,-.089),(.006,-.087),(.002,-.086)]))
    profile('cordGuide',mirror([(.118,0),(.118,.019),(.092,.028),(.087,.071),
        (.076,.099),(.058,.12),(.034,.132),(.012,.136)]),.071,.005,
        mirror([(.066,.009),(.066,.016),(.065,.03),(.062,.065),
        (.054,.086),(.041,.103),(.025,.112),(.009,.117)]))
    # Curved feet and pierced braces repeated on both sides of the loom.
    profile('loomFoot',mirror([(.456,0),(.464,.022),(.452,.062),(.43,.08),
        (.36,.086),(.203,.107),(.14,.126),(.121,.146),(.015,.146)]),.188,.012)
    profile('loomBrace',[(.02,.06),(.41,.06),(.395,.118),(.33,.14),(.26,.183),
        (.19,.258),(.14,.348),(.12,.413),(.02,.432)],.076,.008,
        [(.103,.114),(.264,.114),(.25,.129),(.218,.152),(.186,.183),
         (.155,.219),(.13,.259),(.114,.286),(.103,.289)])
    # The roller sits forward of the posts, leaving room for the shuttle.
    angles = [tau*k/24 for k in range(24)]
    profile('rollerBearing',
        [(.104*cos(a) if cos(a)>0 else .268*cos(a),.103*sin(a)) for a in angles],
        .122,.006,[(.071*cos(a),.071*sin(a)) for a in angles])
    loft('pegCap',[(-.5,.31),(-.47,.487),(-.35,.518),(-.13,.518),
        (-.055,.426),(.024,.422),(.09,.457),(.18,.417),(.24,.3),
        (.19,.208),(.34,.201),(.48,.142),(.5,.041)],sides=16,level=1)
    # A lock has a fuller root, a crimped middle and a tapered tip.
    # Keep the cage light as the fleece uses hundreds of instances.
    verts, faces = [], []
    n = 12
    for j, (x,r) in enumerate([(-.53,.11),(-.435,.385),(-.24,.53),
                               (-.05,.59),(.13,.46),(.33,.42),(.49,.2),(.59,.055)]):
        for k in range(n):
            a = tau*k/n
            radius = r * (1 + .25*cos(4*a) + .14*sin(3*a+j))
            angle = a + .26*j
            verts.append((x, radius*cos(angle)+.084*sin(10*x),
                          radius*sin(angle)+.066*cos(8*x)))
        if j:
            bridge(faces, (j-1)*n, j*n, n)
    faces.extend([tuple(range(n)), tuple(range(len(verts)-n,len(verts)))])
    finish('woolLock', verts, faces, subdiv=1)
    for i, obj in enumerate(bpy.context.collection.objects):
        obj.location = ((i%3-1)*1.1, 0, 1.65-(i//3)*.72)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/textiles.blend'),compress=True)


if 'export' not in sys.argv:
    make()
tools['export']('textile-meshes.json')
