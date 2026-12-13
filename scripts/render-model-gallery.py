"""Render labeled overview pages and Blender-ready gallery files.

Run from the project root with Blender 4.3 or newer.
blender -b art/exhibits.blend --python scripts/render-model-gallery.py -- screenshots/blender-gallery
"""
import bpy
import math
import sys
from pathlib import Path
from mathutils import Vector, Matrix


def arguments():
    return sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def surface(name, color, roughness=0.72, metallic=0.0):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    principled = material.node_tree.nodes.get('Principled BSDF')
    principled.inputs['Base Color'].default_value = (*color, 1)
    principled.inputs['Roughness'].default_value = roughness
    principled.inputs['Metallic'].default_value = metallic
    return material


def text(scene, body, name, location, size, material, align='CENTER'):
    curve = bpy.data.curves.new(name, 'FONT')
    curve.body = body
    curve.size = size
    curve.align_x = align
    curve.align_y = 'CENTER'
    curve.extrude = 0.0008
    obj = bpy.data.objects.new(name, curve)
    scene.collection.objects.link(obj)
    obj.location = location
    obj.data.materials.append(material)
    return obj


def gallery(source, output, page, page_count, start_index, selected, source_name):
    # Keep the source scene intact, then add a separate inspectable gallery.
    scene = bpy.data.scenes.new('Model gallery')
    if bpy.context.window:
        bpy.context.window.scene = scene
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.render.resolution_x = 2000
    scene.render.resolution_y = 1400
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.film_transparent = False
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.studio_light = 'paint.sl'
    scene.display.shading.color_type = 'MATERIAL'
    scene.display.shading.show_shadows = True
    scene.display.shading.show_cavity = True
    scene.display.shading.cavity_type = 'BOTH'
    scene.display.shading.curvature_ridge_factor = 1.2
    scene.display.shading.curvature_valley_factor = 0.8
    scene.display.shading.background_type = 'WORLD'
    scene.display.shading.background_color = (0.033, 0.055, 0.071)
    if scene.world is None:
        scene.world = bpy.data.worlds.new('Gallery world')
    scene.world.color = (0.033, 0.055, 0.071)

    palette = [
        surface('Honeyed maple', (.61, .355, .19), .53),
        surface('Warm ivory', (.81, .72, .54), .63),
        surface('Aged bronze', (.48, .29, .14), .4, .27),
        surface('Blue steel', (.24, .43, .52), .37, .36),
        surface('Terracotta', (.56, .245, .15), .67),
        surface('Natural flax', (.68, .58, .39), .83),
    ]
    card_material = surface('Deep slate display', (.061, .092, .107), .82)
    trim_material = surface('Muted brass lettering', (.76, .54, .28), .55, .16)
    title_material = surface('Warm white lettering', (.93, .86, .7), .6)
    floor_material = surface('Studio floor', (.039, .062, .076), .87)

    columns, rows = 4, 5
    cell_w, cell_h = 2.55, 2.38
    board_w, board_h = columns * cell_w + .55, rows * cell_h + 2.05
    floor_mesh = bpy.data.meshes.new('Gallery ground mesh')
    floor_mesh.from_pydata([(-board_w, -board_h, -.06), (board_w, -board_h, -.06),
                            (board_w, board_h, -.06), (-board_w, board_h, -.06)], [], [(0, 1, 2, 3)])
    floor = bpy.data.objects.new('Gallery ground', floor_mesh)
    scene.collection.objects.link(floor)
    floor.data.materials.append(floor_material)

    for index, original in enumerate(selected):
        row, col = divmod(index, columns)
        cx = (col - (columns - 1) / 2) * cell_w
        cy = (rows - 1) / 2 * cell_h - row * cell_h - .5
        card_mesh = bpy.data.meshes.new('Card mesh | ' + original.name)
        xh, yh, zh = (cell_w-.1)/2, (cell_h-.1)/2, .045
        card_mesh.from_pydata([(-xh,-yh,-zh),(xh,-yh,-zh),(xh,yh,-zh),(-xh,yh,-zh),
                               (-xh,-yh,zh),(xh,-yh,zh),(xh,yh,zh),(-xh,yh,zh)], [],
                              [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
        card = bpy.data.objects.new('Display card | ' + original.name, card_mesh)
        scene.collection.objects.link(card)
        card.location = (cx,cy,-.005)
        card.data.materials.append(card_material)
        bevel = card.modifiers.new('Soft gallery edge', 'BEVEL')
        bevel.width, bevel.segments = .08, 4
        card.modifiers.new('Weighted corner normals', 'WEIGHTED_NORMAL')

        obj = original.copy()
        if original.data:
            obj.data = original.data.copy()
        scene.collection.objects.link(obj)
        obj.matrix_world = original.matrix_world.copy()
        bpy.context.view_layer.update()
        corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
        low = Vector(tuple(min(p[axis] for p in corners) for axis in range(3)))
        high = Vector(tuple(max(p[axis] for p in corners) for axis in range(3)))
        center = (low + high) * .5
        extent = max(high.x-low.x, high.y-low.y, high.z-low.z, .001)
        fit = min(1.08 / extent, .98 / max(high.z-low.z, .001))
        transform = (Matrix.Translation((cx, cy+.09-low.z*fit, .115)) @
                     Matrix.Translation(center) @ Matrix.Scale(fit, 4) @ Matrix.Translation(-center))
        obj.matrix_world = transform @ obj.matrix_world
        material = palette[index % len(palette)]
        if obj.type == 'MESH':
            obj.data.materials.clear()
            obj.data.materials.append(material)
            for face in obj.data.polygons:
                face.use_smooth = True
        elif obj.type == 'CURVE':
            obj.data.materials.clear()
            obj.data.materials.append(material)

        text(scene, original.name, 'Label | ' + original.name,
             (cx, cy-cell_h*.37, .12), .115, title_material)

    title = source_name + '  /  Blender model gallery'
    text(scene, title, 'Gallery title', (-board_w*.47, rows*cell_h/2+.69, .08), .31, title_material, 'LEFT')
    text(scene, 'PAGE %02d / %02d    •    %d MODELS' % (page, page_count, len(selected)),
         'Gallery page', (board_w*.47, rows*cell_h/2+.69, .08), .16, trim_material, 'RIGHT')
    camera_data = bpy.data.cameras.new('Gallery camera')
    camera = bpy.data.objects.new('Gallery camera', camera_data)
    scene.collection.objects.link(camera)
    target = Vector((0, 0, 0))
    camera.location = (7.2, -10.5, 31)
    camera.rotation_euler = (target-camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera_data.type = 'ORTHO'
    camera_data.ortho_scale = board_w * 1.27
    scene.camera = camera
    scene.render.resolution_percentage = 100
    bpy.context.view_layer.objects.active = camera

    # Save an inspectable .blend and a rendered page.
    output.mkdir(parents=True, exist_ok=True)
    slug = '%s-%02d' % (source.stem, page)
    scene.render.filepath = str(output / (slug + '.png'))
    bpy.ops.wm.save_as_mainfile(filepath=str(output / (slug + '.blend')))
    bpy.ops.render.render(write_still=True, scene=scene.name)
    print('Rendered', scene.render.filepath)


def main():
    args = arguments()
    output = Path(args[0] if args else 'screenshots/blender-gallery').resolve()
    source_path = Path(bpy.data.filepath).resolve()
    source_name = {'workshop': 'Workshop', 'textiles': 'Textiles', 'exhibits': 'Exhibits'}.get(source_path.stem, source_path.stem.title())
    source_objects = [obj for obj in bpy.context.scene.objects if obj.type in {'MESH', 'CURVE'}]
    source_objects.sort(key=lambda obj: obj.name.casefold())
    per_page = 20
    page_count = max(1, math.ceil(len(source_objects) / per_page))
    for page in range(page_count):
        selected = source_objects[page*per_page:(page+1)*per_page]
        # Reload original before building every next page, preserving object data.
        if page:
            bpy.ops.wm.open_mainfile(filepath=str(source_path))
            source_objects = [obj for obj in bpy.context.scene.objects if obj.type in {'MESH', 'CURVE'}]
            source_objects.sort(key=lambda obj: obj.name.casefold())
            selected = source_objects[page*per_page:(page+1)*per_page]
        gallery(source_path, output, page+1, page_count, page*per_page, selected, source_name)


if __name__ == '__main__':
    main()
