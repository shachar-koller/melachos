"""Run from project root with blender -b -t 2 --python-exit-code 1 -P scripts/model-assets.py.
The editable cages and subdivision modifiers live in art/workshop.blend.
To export edited cages, run the script with that file open and append -- export.
"""
import bpy
import base64
import json
import math
import struct
import sys
from pathlib import Path
from math import sin, cos, tau

root = Path(__file__).resolve().parents[1]


def loft(name, sections, axis='y', sides=12, level=2, square=1):
    """Sections give axial distance, two radii, and optional vertical offset."""
    def signed(x):
        return math.copysign(abs(x)**square, x)
    verts, faces = [], []
    for j, section in enumerate(sections):
        t, a = section[:2]
        b = section[2] if len(section) > 2 else a
        offset = section[3] if len(section) > 3 else 0
        for i in range(sides):
            theta = tau*i/sides
            u, v = a*signed(cos(theta)), b*signed(sin(theta))
            # Author dimensions in Y-up game coordinates. Store Z-up in Blender.
            x, y, z = (t, u+offset, v) if axis == 'x' else (v, t, u+offset)
            verts.append((x, -z, y))
            if j:
                n = j*sides+i
                k = j*sides+(i+1)%sides
                faces.append((n-sides, k-sides, k, n))
    faces += [tuple(reversed(range(sides))), tuple(range(len(verts)-sides,len(verts)))]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mod = obj.modifiers.new('Smooth silhouette', 'SUBSURF')
    mod.levels = mod.render_levels = level
    for poly in mesh.polygons:
        poly.use_smooth = True
    return obj


def make():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Support rings keep the grooves and lip crisp after subdivision.
    loft('grip',[(-.5,.24),(-.49,.41),(-.445,.51),(-.39,.52),(-.355,.52),
        (-.34,.447),(-.315,.447),(-.296,.509),(-.21,.49),(.14,.394),(.28,.39),
        (.33,.48),(.37,.49),(.4,.385),(.49,.38),(.5,.32)],sides=16,level=1)
    loft('whorl',[(-.5,.18),(-.48,.31),(-.36,.34),(-.31,.34),(-.29,.43),
        (-.2,.49),(-.06,.51),(.07,.51),(.11,.47),(.17,.47),(.22,.51),
        (.31,.46),(.43,.39),(.43,.34),(.34,.31),(.34,.25),(.5,.21),(.5,.08)],sides=24,level=1)
    loft('roller',[(-.5,.27),(-.5,.445),(-.49,.485),(-.47,.51),(-.439,.51),
        (-.43,.484),(-.42,.51),(.42,.51),(.43,.484),(.44,.51),(.476,.51),
        (.49,.48),(.5,.445),(.5,.27)],sides=24,level=1)
    loft('spindle',[(-.5,.46),(-.48,.53),(-.36,.51),(.32,.34),(.39,.27),(.43,.42),
        (.452,.41),(.49,.22),(.5,.06)],sides=12,level=1)
    loft('post',[(-.5,.52),(-.48,.52),(-.43,.52),(-.42,.4),(-.398,.4),
        (-.38,.505),(-.35,.505),(-.33,.43),(.31,.43),(.335,.51),(.36,.51),
        (.38,.42),(.4,.42),(.42,.51),(.48,.51),(.5,.47)],square=.26,level=1)
    # The lower profile runs from jaw through chin, the top from crown to nose.
    for name, brow, length in [('doe',.179,.331), ('ewe',.198,.291)]:
        loft(name,[(-.197,.034,.047,.02),(-.159,.129,.115,.021),
            (-.086,brow,.156,.022),(-.012,brow,.166,.013),
            (.073,.157,.159,-.001),(.125,.136,.136,-.023),
            (.185,.095,.101,-.07),(length-.065,.093,.087,-.109),
            (length-.023,.079,.087,-.124),(length,.053,.071,-.123),
            (length+.009,.022,.041,-.115)],axis='x',sides=16)
    loft('neck',[(-.5,.42),(-.41,.56),(-.22,.52),(.06,.36),(.27,.298),
        (.38,.33),(.5,.43)],level=2)
    loft('pastern',[(-.5,.4),(-.47,.51),(-.38,.37),(-.26,.32),(.13,.37),
        (.26,.4),(.36,.46),(.47,.48),(.5,.39)],level=1)
    loft('haunch',[(-.5,.414),(-.47,.555),(-.29,.535),(-.13,.436),(.09,.276),
        (.31,.184),(.43,.182),(.47,.203),(.5,.15)],level=2)
    loft('flank',[(-.7,.072,.075,.029),(-.64,.201,.178,.03),
        (-.504,.276,.217,.032),(-.28,.302,.258,.024),
        (-.08,.317,.293,.018),(.139,.33,.297,.015),(.357,.319,.26,.018),
        (.526,.29,.223,.033),(.63,.183,.143,.04),(.64,.076,.064,.044)],axis='x',sides=16)
    loft('pitcher',[(-.5,.19),(-.49,.29),(-.426,.31),(-.212,.437),(-.056,.505),
        (.124,.491),(.312,.24),(.403,.215),(.425,.302),(.473,.315),(.5,.293),
        (.5,.24),(.423,.175),(.32,.166),(.17,.31),(-.1,.431),(-.34,.323),(-.37,.09)],sides=20)
    # Rounded rectangular stock for bending into fabric edges and leather.
    loft('sheet',[(i/48-.5,.5,.5) for i in range(49)],axis='x',sides=16,level=1,square=.083)
    loft('spoon',[(-.5,.08,.12),(-.46,.27,.26),(-.29,.48,.46),(-.04,.526,.5),
        (.14,.48,.41),(.34,.28,.3),(.44,.15,.18),(.5,.12,.15)],sides=12)
    loft('mallet',[(-.5,.435),(-.488,.52),(-.38,.52),(-.34,.39),(-.22,.4),
        (-.12,.485),(.12,.485),(.28,.39),(.34,.4),(.38,.52),(.49,.52),(.5,.43)],square=.37)
    loft('finial',[(-.5,.29),(-.45,.49),(-.36,.51),(-.29,.34),(-.19,.26),(-.12,.27),
        (.01,.47),(.19,.48),(.36,.39),(.47,.22),(.5,.04)],level=1)
    for i, ob in enumerate(bpy.context.collection.objects):
        ob.location=((i%4-1.5)*1.65, (i//4-1)*1.6, .5)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/workshop.blend'),compress=True)


def export(filename='workshop-meshes.json'):
    # Pack local positions in signed fixed point and faces as unsigned indices.
    # Object origins, not the display layout in the .blend, determine pivots.
    graph = bpy.context.evaluated_depsgraph_get()
    models = {}
    for ob in bpy.context.scene.objects:
        if ob.type != 'MESH':
            continue
        mesh = ob.evaluated_get(graph).data
        mesh.calc_loop_triangles()
        data = bytearray(struct.pack('<H',len(mesh.vertices)))
        for v in mesh.vertices:
            x, z, y = v.co
            data.extend(struct.pack('<hhh',*(round(a*32767) for a in (x,y,-z))))
        for tri in mesh.loop_triangles:
            data.extend(struct.pack('<HHH', *tri.vertices))
        models[ob.name] = base64.b64encode(data).decode('ascii')
        print(ob.name, len(mesh.vertices), len(mesh.loop_triangles))
    (root/'src'/filename).write_text(json.dumps(models,sort_keys=True,indent=2)+'\n')


if __name__ == '__main__':
    if 'export' not in sys.argv:
        make()
    export()
