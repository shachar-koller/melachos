"""Close-up right hand. Dimensions are in mm, measured forward from the wrist."""
import base64
import json
import runpy
import sys
from math import cos, sin, exp, radians, sqrt, tau
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from mesh_tools import finish

assets = runpy.run_path(str(here/'model-assets.py'))
root = assets['root']
unit = .0022


class Cage:
    def __init__(self):
        self.points, self.faces, self.colors = [], [], []

    def point(self, p, color):
        x, y, d = p
        self.points.append((unit*x, unit*y, -unit*d))
        self.colors.append(color)
        return len(self.points)-1

    def connect(self, a, b, skip=()):
        for i in range(len(a)):
            if i not in skip:
                self.faces.append((a[i-1], a[i], b[i], b[i-1]))

    def build(self, name, levels):
        obj = finish(name, self.points, self.faces, subdiv=levels)
        colors = obj.data.color_attributes.new(name='Tone', type='FLOAT_COLOR', domain='POINT')
        for entry, rgb in zip(colors.data, self.colors):
            entry.color = (*rgb, 1)
        if levels == 2:
            # Keep the silhouette and fine joint relief, simplify broad surfaces.
            reduce = obj.modifiers.new('Game resolution', 'DECIMATE')
            reduce.ratio = .39
        return obj


def skin(blush=0, shade=1):
    return tuple(shade*c for c in (.74+.054*blush, .389-.163*blush, .26-.096*blush))


# Index through little finger. The metacarpal heads step down toward the pinky.
fingers = [
    (-31, 4, 86, 1, 2, 46, 73, 37),
    (-9.5, 5, 89, 1.05, .5, 48, 76, 39),
    (12.5, 3, 85, .97, -2, 50, 77, 40),
    (31, 0, 78, .82, -4, 52, 74, 34),
]


def palm(hand):
    # The last row is shared by all four fingers. Leave the radial side open
    # between the heel and forefinger for the thumb and its web.
    rows = [(-200,41,34), (-120,36,29), (-56,31,24), (-18,29,21),
            (-6,29,20), (2,30,20), (12,32,21), (26,36,21), (39,39,20),
            (53,40,18), (64,41,17), (74,42,16), (79,42,16), (84,42,14), (90,42,12)]
    rings = []
    for d, w, h in rows:
        top, bottom = [], []
        fan = max(0, (d-53)/37)
        for i in range(17):
            t = (i-8)/8
            x = w*t
            depth = d+fan*(1-8*t*t-4*t)
            arch = h*sqrt(1-.72*abs(t)**3)
            back = arch-2*t*fan
            pad = -arch
            red = 0
            for cx, _, joint, *_ in fingers:
                axis = cx*(.46+.54*min(1, max(0,d/80)))
                tendon = exp(-((x-axis)/4)**2-((d-46)/38)**2)
                bump = exp(-((x-cx)/8)**2-((depth-joint)/9)**2)
                back += 1.9*tendon + 4.6*bump
                red += .76*bump
            pad -= 7*exp(-((x+21)/15)**2-((d-37)/27)**2)
            pad += 5*exp(-(x/16)**2-((d-55)/21)**2)
            top.append(hand.point((x, back, depth), skin(red, .94+.04*cos(i*tau/4)*fan)))
            bottom.append(hand.point((x, pad, depth-11*fan**2), skin(.32)))
        left = hand.point((-w-1, -2, d-7*fan), skin()) if not 12 < d < 64 else None
        right = hand.point((w+1, -2, depth-4*fan), skin())
        ring = top+[right]+bottom[::-1]+[left]
        if rings:
            hand.connect(rings[-1], ring, [0,35] if 12 < d <= 64 else [])
        else:
            hand.faces.append(ring)
        rings.append(ring)

    thumb = [r[0] for r in rings[6:11]]+[rings[10][-1]]+[
        r[-2] for r in rings[6:11][::-1]]+[rings[6][-1]]
    dividers = [left]+[hand.point((x, 0, d), skin(.42)) for x,d in
                       [(-20,85), (2,86), (22,80)]]+[right]
    roots = [top[i:i+5]+[dividers[i//4+1]]+bottom[i:i+5][::-1]+[dividers[i//4]]
             for i in range(0,16,4)]
    return roots, thumb


# Rounded rectangular cross-section, flatter on the nail side.
section = [(-.91,.61),(-.55,.96),(0,1.06),(.55,.96),(.91,.61),(1.07,0),
           (.91,-.64),(.5,-.97),(0,-1.07),(-.5,-.97),(-.91,-.64),(-1.07,0)]


def ring(hand, last, p, side, up, w, h, blush=0, crease=0, bed=0):
    loop = []
    for x,y in section:
        fold = crease*max(y,0)**2
        loop.append(hand.point(p+side*(x*w)+up*(y*h-fold-bed*max(0,y)**3), skin(blush, 1-.59*fold)))
    hand.connect(last, loop)
    return loop


def fingertip(hand, nails, last, base, side, up, along, s):
    # Side folds enclose a domed nail plate. Its free edge sits just short
    # of the fleshy pad, with a pale crescent at the cuticle.
    def at(d, x, y):
        return base+(along*d+side*x+up*y)*s

    for d,w,h,y in [(1,8,7.5,0),(3,7.6,7.3,0),(5,7.6,7.1,-.2),(8,7.8,7,-.4),
                    (13,7.7,6.7,-.6),(16,7.3,6.1,-.8),(18.6,6.4,5.4,-1),
                    (20.5,4.9,4,-1.2),(21.5,2.7,2.6,-1.4)]:
        bed = .18*s if 5 <= d <= 18.6 else 0
        last = ring(hand, last, at(d,0,y), side, up, w*s, h*s, .48,
                    .52 if d == 3 else 0, bed)
    hand.faces.append(last)

    prev = None
    for d,w,tone in [(4.7,2,(.81,.36,.29)), (5.8,4,(.93,.6,.47)), (7,5.15,(.97,.62,.5)),
                     (8,5.6,(.86,.437,.36)), (14,5.8,(.92,.494,.405)), (16.9,5.5,(.96,.55,.46)),
                     (17.3,5.3,(1,.81,.64)), (18.5,4.4,(1,.83,.68)), (18.8,3,(1,.78,.61))]:
        loop = []
        for i in range(9):
            u = (i-4)/4
            v = d+u*u*(1 if d<9 else -1) if 5<d<18.8 else d
            height = 8.26-.14*v-.044*(u*w)**2-.078*max(0,v-15)**2
            # Tuck the proximal edge under the skin rather than leaving a lip.
            height -= .82*exp(-((v-4.7)/1.73)**2) + .13*u**4
            loop.append(nails.point(at(v, u*w, height), tone))
        loop.extend(nails.point(at(d,x*w,2),tone) for x in [.95,0,-.95])
        if prev:
            nails.connect(prev,loop)
        else:
            nails.faces.append(loop)
        prev = loop
    nails.faces.append(prev)


def finger(hand, nails, last, spec):
    x,y,d,s,spread,bend,curl,tip = spec
    a = radians(spread)
    side = Vector((cos(a),0,-sin(a)))
    p = Vector((x,y,d))
    distance = 0
    for t,angle,w,h,red,fold in [
        (13,0,9.55,11,.15,0),(20,0,9.4,9.7,0,0),(26,.04,9.3,9.1,.13,0),
        (30,.17,9.55,9.2,.57,0),(32,.32,9.7,9.35,.6,.48),(34,.47,9.7,9.5,.8,0),
        (36,.62,9.6,9.35,.7,.54),(39,.83,9.3,8.8,.52,0),(44,1,8.5,8.3,.1,0),
        (50,1,8.1,7.7,.1,0),(54,1.16,8.5,8,.47,.43),(57,1.57,8.4,8,.61,0),
        (59,2,8.1,7.7,.59,0)]:
        b = radians(bend+curl*min(angle,1)+tip*max(0,angle-1))
        along = Vector((sin(a)*cos(b),-sin(b),cos(a)*cos(b)))
        up = along.cross(side)
        p += along*((t-distance)*s)
        # As the joints bend, the fingertips converge toward the middle of the palm.
        p.x -= .17*x*((t/59)**4-(distance/59)**4)
        distance = t
        last = ring(hand,last,p,side,up,w*s,h*s,red,fold)
    fingertip(hand,nails,last,p,side,up,along,s)


def thumb(hand, nails, last):
    for x,y,d,yaw,pitch,roll,w,h,red,fold in [
        (-45,-6,37,-81,14,5,21,15,.12,0),(-52,-11,51,-59,22,24,15,14,.16,0),
        (-55,-15,61,-29,26,46,13,13,.48,0),(-55,-17,66,-12,26,59,12.6,13,.42,0),
        (-54,-20,71,-2,25,66,11.6,11.9,.22,0),(-54,-23,76,4,31,74,11,10.5,.1,0),
        (-54,-26,81,5,36,81,11.5,10.7,.44,0),(-54,-28,84,6,40,85,11.8,11,.5,.55),
        (-53.5,-30,86,10,38,88,11.8,11.1,.62,0),(-53,-32,88,14,40,90,11.5,10.7,.53,.6)]:
        a,b,c = map(radians,(yaw,pitch,roll))
        along = Vector((sin(a)*cos(b),-sin(b),cos(a)*cos(b)))
        lateral = Vector((cos(a),0,-sin(a)))
        side = lateral*cos(c)+along.cross(lateral)*sin(c)
        up = along.cross(side)
        p = Vector((x,y,d))
        last = ring(hand,last,p,side,up,w,h,red,fold)
    fingertip(hand,nails,last,p,side,up,along,1.38)


def clothing():
    # Fold the sleeve back at its lip and fit an oval shirt cuff inside.
    for name, rows in [
        ('firstCuff', [(-28,32,24), (5,31,22), (6,33,24), (6,36,27),
            (4,36,27), (2,35.5,26.5), (1,36,27), (-1,36.5,27.5),
            (-2,36,27), (-16,37,28), (-30,37,29)]),
        ('firstSleeve', [(-250,47,41), (-32,38,29), (-15,38,29), (-13,39,30),
            (-13,43,34), (-15,44,35), (-17,44,35), (-19,43.5,34.5),
            (-21,44,35), (-53,45,36), (-82,48,39), (-121,47,40),
            (-153,52,42), (-193,52,45), (-252,55,47)])]:
        cloth = Cage()
        rings = []
        for d,w,h in rows:
            row = []
            for i in range(32):
                a = tau*i/32
                drape = (.43 if name=='firstCuff' else 1.22)*sin(6*a+.012*d)
                row.append(cloth.point(((w+drape)*sin(a), (h+drape)*cos(a), d+2*sin(a)), (1,1,1)))
            if rings:
                cloth.connect(rings[-1],row)
            rings.append(row)
        cloth.connect(rings[-1],rings[0])
        cloth.build(name,1)


def create():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    hand, nails = Cage(), Cage()
    roots, thenar = palm(hand)
    for start, spec in zip(roots, fingers):
        finger(hand,nails,start,spec)
    thumb(hand,nails,thenar)
    clothing()
    hand.build('firstHand',2)
    nails.build('firstNails',1)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/hand.blend'), compress=True)


def bake():
    graph = bpy.context.evaluated_depsgraph_get()
    meshes = {name: bpy.data.objects[name].evaluated_get(graph).data
              for name in ('firstHand', 'firstNails')}
    # Bake contact shadows in the webbing, between bent fingers, and
    # along the cuticles. The only lights needed at runtime are for the whole hand.
    surface = meshes['firstHand']
    tree = BVHTree.FromPolygons([v.co for v in surface.vertices],
                               [f.vertices[:] for f in surface.polygons])
    limit = 45*unit
    samples = 96
    rays = []
    for i in range(samples):
        r = sqrt((i+.5)/samples)
        a = i*2.399963
        rays.append(Vector((r*cos(a), r*sin(a), sqrt(1-r*r))))
    result = {}
    for name, mesh in meshes.items():
        colors = bytearray()
        for v, tint in zip(mesh.vertices, mesh.color_attributes['Tone'].data):
            rot = v.normal.to_track_quat('Z', 'Y')
            origin = v.co+v.normal*(.14*unit)
            occlusion = 0
            for ray in rays:
                direction = rot @ ray
                hit = tree.ray_cast(origin, direction, limit)[3]
                if hit is not None:
                    occlusion += (1-hit/limit)**2
            shade = .82*(1-exp(-2*occlusion/samples))
            colors.extend(round(255*c*(1-shade*k)) for c,k in zip(tint.color,(.83,.98,1)))
        result[name] = base64.b64encode(colors).decode('ascii')
    (root/'src/hand-colors.json').write_text(json.dumps(result,sort_keys=True,indent=2)+'\n')


if 'export' not in sys.argv:
    create()
assets['export']('hand-meshes.json')
bake()
