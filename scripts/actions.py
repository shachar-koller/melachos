"""Generate art/actions.blend or use -- export to pack edited meshes and curves."""
import bpy
import json
import runpy
import sys
from math import sin, cos, pi, tau
from mathutils import Vector
from pathlib import Path

here = Path(__file__).parent
sys.path.insert(0, str(here))
from mesh_tools import finish, bridge, profile, turned

tools = runpy.run_path(str(here / 'model-assets.py'))
root, loft = tools['root'], tools['loft']


def tube(name, rings, axis=(1, 0, 0), sides=12):
    # Sweep rounded cross sections along each bent digit. Local Y is up.
    points = [Vector(r[:3]) for r in rings]
    vertices, faces = [], []
    for j, center in enumerate(points):
        tangent = (points[min(j+1,len(points)-1)] - points[max(j-1,0)]).normalized()
        b = tangent.cross(Vector(axis)).normalized()
        a = b.cross(tangent)
        for k in range(sides):
            angle = tau*k/sides
            vertices.append(center+a*(rings[j][3]*cos(angle))+b*(rings[j][-1]*sin(angle)))
        if j:
            bridge(faces, (j-1)*sides, j*sides, sides)
    faces.extend([tuple(range(sides)),tuple(range(len(vertices)-sides,len(vertices)))])
    return finish(name, vertices, faces, subdiv=1)


def hands():
    # Pinch point at the origin. The thumb and forefinger can open independently.
    tube('thenar',[(.044,.08,-.07,.043,.019),(.041,.102,-.075,.072,.038),
        (.034,.137,-.105,.085,.051),(.021,.171,-.149,.063,.041),
        (.007,.188,-.183,.054,.04),(0,.203,-.21,.042,.034)])
    tube('pointer',[(.046,.124,-.077,.021),(.034,.096,-.016,.021),
        (.027,.072,.009,.018),(.024,.049,.014,.016),(.019,.018,.005,.016),
        (.018,.003,0,.016),(.018,-.009,-.002,.011),(.018,-.012,-.003,.004)])
    tube('opposedThumb',[(.015,.151,-.113,.045),(-.026,.116,-.089,.04),
        (-.043,.075,-.043,.024),(-.033,.049,-.017,.022),(-.021,.018,-.004,.021),
        (-.021,.002,0,.02),(-.021,-.009,0,.014),(-.021,-.013,0,.005)])
    for j in range(3):
        x, y = .066+.031*j, .013*j
        tube('curled'+str(j),[(x-.015,.137,-.099,.019),(x,.111,-.062,.02),
            (x,.073+y,-.034,.018),(x-.004,.049+y,-.047,.017),
            (x-.01,.046+y,-.079,.016),(x-.017,.063+y,-.094,.015),
            (x-.02,.077+y,-.093,.008)])
    # Four fingers close around a handle running along X.
    tube('powerGrip',[(0,.006,.048,.067,.019),(0,.038,.039,.093,.035),
        (0,.058,-.006,.102,.043),(0,.054,-.069,.085,.047),
        (0,.068,-.117,.059,.041),(0,.085,-.156,.054,.04)])
    tube('wrappedDigit',[(0,.048,.014,.027),(0,.037,.051,.026),(0,.003,.066,.023),
        (0,-.038,.051,.022),(0,-.056,.019,.021),(0,-.046,-.018,.021),
        (0,-.031,-.034,.018),(0,-.02,-.036,.008)])
    tube('gripThumb',[(-.059,.059,-.048,.029),(-.098,.052,-.012,.03),
        (-.104,.049,.035,.028),(-.086,.039,.07,.024),
        (-.048,.019,.082,.022),(-.034,.01,.084,.012)],(0,1,0))
    loft('linenSleeve',[(-.5,.34),(-.48,.397),(-.37,.432),(-.315,.413),
        (-.265,.47),(-.19,.423),(.04,.501),(.39,.54),(.49,.48),(.5,.27)],level=1)


def track(obj, keys, slot):
    # Frame 100 is the held pose between the two player actions. The parent
    # only arranges the workstations in Blender and never affects export.
    parent = bpy.data.objects.new('Stage '+obj.name, None)
    bpy.context.collection.objects.link(parent)
    parent.location = ((slot%3-1)*2.9, (slot//3)*2.3, 0)
    obj.parent = parent
    for frame,x,y,z in keys:
        obj.location = (x,-z,y)
        obj.keyframe_insert(data_path='location',frame=frame)
    for curve in obj.animation_data.action.fcurves:
        for p in curve.keyframe_points:
            p.handle_left_type = p.handle_right_type = 'AUTO_CLAMPED'


def create():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = 0, 200
    scene.render.fps = 24
    for t,name in [(0,'Before'),(100,'Hold'),(200,'After')]:
        scene.timeline_markers.new(name,frame=t)
    hands()
    for i,ob in enumerate(scene.objects):
        ob.location=((i%5-2)*.4,-2-i//5*.45,.36)

    # The concave arc opens to the left. Its innermost point is the origin.
    hook = profile('sickle',[(-.225,.255),(-.112,.217),(-.036,.146),
        (-.006,.074),(0,0),(-.018,-.091),(-.082,-.183),(-.199,-.25),
        (-.102,-.247),(.006,-.193),(.072,-.096),(.088,.012),
        (.067,.119),(.008,.218),(-.094,.284),(-.215,.31)],.021,.004)
    hook.rotation_euler.x = pi/2
    track(hook,[(0,.93,.47,.08),(15,.90,.3,.015),(37,.57,.3,.037),
        (68,.153,.3,.078),(85,.04,.35,.245),(100,-.015,.467,.32),
        (116,-.012,.30,.015),(137,-.344,.30,.037),(168,-.762,.3,.078),
        (181,-.858,.35,.285),(200,-.381,.42,.42)],0)
    beater=loft('paddle',[(-.61,.012),(-.605,.037),(-.57,.045),(-.53,.038),
        (-.28,.034),(-.243,.048),(-.222,.072,.101),(-.193,.074,.106),
        (.411,.074,.106),(.433,.071,.1),(.44,.052,.079)],axis='x',square=.51)
    track(beater,[(0,-.137,1.35,-.355),(18,-.04,1.481,-.243),
        (39,0,1.123,-.234),(44,0,1.123,-.234),(66,-.049,1.316,-.238),
        (100,-.114,1.37,.072),(118,-.04,1.481,.239),(139,0,1.123,.234),
        (144,0,1.123,.234),(168,-.069,1.337,.17),(200,-.455,1.386,-.45)],1)
    pick = bpy.data.objects.new('pick',None)
    pick.empty_display_type='SPHERE'
    pick.empty_display_size=.08
    bpy.context.collection.objects.link(pick)
    keys=[(0,-.611,1.403,-.154)]
    for j,(start,duration) in enumerate([(0,100),(100,50),(150,50)]):
        x,z=-.611+.23*j, .154 if j==1 else -.154
        u,v=.502+.155*j, .103 if j==1 else -.062
        for f,X,Y,Z in [(14,x,1.204,z),(22,x,1.204,z),(32,x+.027,1.411,z),
                        (50,(u+x)/2,1.51,(z+v)/2),(66,u,1.34,v),(74,u,1.34,v),
                        (84,(u+x+.23)/2 if j<2 else .877,1.576,0),
                        (100,x+.23 if j<2 else 1.34,1.403,-z)]:
            keys.append((start+duration*f//100,X,Y,Z))
    track(pick,keys,2)
    rim=turned('flourSieve',[(-.075,.425),(-.076,.453),(-.061,.469),(-.041,.468),
        (-.033,.46),(.03,.46),(.034,.47),(.064,.47),(.077,.459),(.076,.425),
        (.068,.421),(-.067,.421)])
    rim.rotation_euler.y=-pi/2
    track(rim,[(0,0,.737,0),(15,0,.737,0),(75,0,1.102,0),(100,0,1.102,0)]+
        [(105+10*j,.105*(-1)**j,1.115,0) for j in range(8)]+
        [(180,0,1.102,0),(200,0,1.112,-.261)],3)
    # Two identical passes. The eye is at x=-.055 and the point at +.065.
    eye=[(-.065,.001),(-.064,.004),(-.059,.005),(-.052,.005),(-.044,.004),
         (-.033,.0025),(.028,.0022),(.055,.0014),(.065,.00032)]
    bore=[(-.061,.00045),(-.060,.0016),(-.058,.0023),(-.056,.0025),(-.054,.0024),
          (-.052,.0021),(-.05,.0016),(-.049,.0011),(-.048,.00035)]
    needle=profile('sewingNeedle',eye+[(x,-y) for x,y in eye[::-1]],.0034,.00022,
                   bore+[(x,-y) for x,y in bore[::-1]])
    needle.rotation_euler.x=pi/2
    track(needle,[(0,-.187,1.069,-.051),(12,-.142,1.014,-.051),
        (42,.009,1.014,-.051),(64,.152,1.014,-.051),(78,.242,1.069,-.051),
        (88,.061,1.146,-.051),(100,-.149,1.087,-.051),(123,-.144,1.074,.051),
        (131,-.137,1.014,.051),(151,.01,1.014,.051),(169,.151,1.014,.051),
        (176,.202,1.081,.051),(184,.056,1.143,.051),(193,-.131,1.078,.051),(200,-.213,.959,.107)],4)
    # Timing control for the two hand grips on the flexible cords.
    knot=bpy.data.objects.new('turns',None)
    knot.empty_display_type='ARROWS'
    knot.empty_display_size=.15
    bpy.context.collection.objects.link(knot)
    track(knot,[(0,0,.074,.016),(9,0,0,0),(36,.31,0,0),(61,.59,0,0),
        (93,1,0,0),(100,1,0,0),(128,1.316,0,0),(162,1.71,0,0),
        (187,2,0,0),(192,2,0,.012),(200,2,.112,.018)],5)
    gate=profile('slidingGate',[(-.568,-.687),(.568,-.687),(.568,.687),(-.568,.687)],
        .062,.009,[(-.503,-.612),(.503,-.612),(.503,.612),(-.503,.612)])
    track(gate,[(0,-.583,.81,.924),(15,-.583,.81,.924),(100,-.049,.81,.924),
        (178,.569,.81,.924),(200,.569,.81,.924)],6)
    worker=loft('workShirt',[(-.34,.189,.151),(-.316,.227,.148),(-.24,.204,.159),
        (.061,.22,.154),(.203,.247,.137),(.246,.234,.134),
        (.301,.119,.104),(.31,.075,.072)],square=.7)
    track(worker,[(0,-.071,1.27,-.459),(28,-.067,1.203,-.47),(88,.066,.709,-.416),
        (100,.066,.709,-.416),(135,.104,.636,-.383),(157,.104,.64,-.384),
        (196,.064,.745,-.437),(200,.064,.745,-.437)],7)
    scene.frame_set(0)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/actions.blend'),compress=True)


def export():
    tools['export']('action-meshes.json')
    scene = bpy.context.scene
    tracks = {obj.name: [] for obj in scene.objects if obj.animation_data}
    for frame in range(201):
        scene.frame_set(frame)
        for name,samples in tracks.items():
            x,z,y = scene.objects[name].location
            samples.append([round(v,5) for v in (x,y,-z)])
    (root/'src/action-tracks.json').write_text(json.dumps(tracks,separators=(',',':'))+'\n')


if 'export' not in sys.argv:
    create()
export()
