"""Editable, closed Blender cages in the game coordinate system."""
import bpy
import bmesh
from math import cos, sin, tau

def finish(name, vertices, faces, bevel=0, subdiv=0):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x, -z, y) for x, y, z in vertices], [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges), name
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for f in mesh.polygons:
        f.use_smooth = True
    if bevel:
        mod = obj.modifiers.new('Softened edges', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = 'ANGLE'
        mod.angle_limit = .34
        mod.harden_normals = True
        # Merge edges where the bevel reaches its width limit before packing.
        weld = obj.modifiers.new("Close bevel seams", "WELD")
        weld.merge_threshold = .000025
    if subdiv:
        mod = obj.modifiers.new('Carved profile', 'SUBSURF')
        mod.levels = mod.render_levels = subdiv
    return obj


def bridge(faces, a, b, count):
    for i in range(count):
        j = (i+1) % count
        faces.append((a+i, a+j, b+j, b+i))


def profile(name, outer, depth, bevel, inner=None):
    # Paired outlines leave an actual through-hole, including its inside wall.
    n = len(outer)
    loops = [outer] if inner is None else [outer, inner]
    verts = [(x, y, z) for loop in loops for z in (-depth/2, depth/2) for x, y in loop]
    faces = []
    bridge(faces, 0, n, n)
    if inner is None:
        faces.extend([tuple(range(n)), tuple(range(n, n*2))])
    else:
        assert len(inner) == n
        bridge(faces, n*2, n*3, n)
        bridge(faces, 0, n*2, n)
        bridge(faces, n, n*3, n)
    return finish(name, verts, faces, bevel)


def mirror(points):
    return points + [(-x, y) for x, y in reversed(points)]


def turned(name, sections):
    # Closed lathe section around the axle, with a continuous interior bore.
    n = 24
    verts, faces = [], []
    for j, (x, radius) in enumerate(sections):
        verts.extend((x, radius*cos(tau*k/n), radius*sin(tau*k/n)) for k in range(n))
        bridge(faces, j*n, ((j+1) % len(sections))*n, n)
    return finish(name, verts, faces, subdiv=1)


