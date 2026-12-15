"""Build the Sora to Tsuchi counter room in Blender and render views from the seats.

Usage (Blender 5.1+):
  blender --background --factory-startup --python scene/build_scene.py -- --seats 5 --preview
  blender --background --factory-startup --python scene/build_scene.py -- --seats all --pano

Axes: X runs along the counter (seat 01 at +X, on the left of a guest facing the chef), guests sit at +Y, the chef works at -Y, Z is up.
Units are metres. Assets come from scene/fetch_assets.py (Poly Haven, CC0).
"""
import argparse
import math
import pathlib
import sys

import bpy
from mathutils import Vector

HERE = pathlib.Path(__file__).resolve().parent
ASSETS = HERE / "assets"
OUT = HERE / "out"
SEAT_COUNT = 10
SEAT_SPACING = 0.72
COUNTER_LEN = SEAT_COUNT * SEAT_SPACING + 1.0
COUNTER_TOP = 0.98
EYE_HEIGHT = 1.22


def seat_x(seat: float) -> float:
    # Guests face the chef (towards -Y), so seat 01 must sit at +X to appear on their left, as on the site's map.
    return -(seat - (SEAT_COUNT + 1) / 2) * SEAT_SPACING


# ---------- materials ----------

def pbr(name: str, texture: str, scale: float = 1.0, tint=(1, 1, 1, 1), roughness_bias: float = 0.0, bump: float = 0.4, rotate_z: float = 0.0):
    """Principled material from a Poly Haven texture set, with box-projected coordinates so no UVs are needed."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (scale, scale, scale)
    mapping.inputs["Rotation"].default_value = (0, 0, rotate_z)
    links.new(coord.outputs["Object"], mapping.inputs["Vector"])

    def image(kind: str, color: bool):
        node = nodes.new("ShaderNodeTexImage")
        node.image = bpy.data.images.load(str(ASSETS / "textures" / texture / f"{kind}.jpg"))
        node.image.colorspace_settings.name = "sRGB" if color else "Non-Color"
        node.projection = "BOX"
        node.projection_blend = 0.25
        links.new(mapping.outputs["Vector"], node.inputs["Vector"])
        return node

    diff = image("diff", True)
    mix = nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    links.new(diff.outputs["Color"], mix.inputs["A"])
    mix.inputs["B"].default_value = tint
    links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])

    rough = image("rough", False)
    add = nodes.new("ShaderNodeMath")
    add.operation = "ADD"
    add.use_clamp = True
    add.inputs[1].default_value = roughness_bias
    links.new(rough.outputs["Color"], add.inputs[0])
    links.new(add.outputs["Value"], bsdf.inputs["Roughness"])

    nor = image("nor", False)
    normal_map = nodes.new("ShaderNodeNormalMap")
    normal_map.inputs["Strength"].default_value = bump
    links.new(nor.outputs["Color"], normal_map.inputs["Color"])
    links.new(normal_map.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def flat(name: str, color, roughness: float = 0.5, metallic: float = 0.0, emission=None, strength: float = 0.0, transmission: float = 0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Transmission Weight"].default_value = transmission
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1)
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def marbled_tuna():
    """Fatty tuna: deep red flesh with soft pale fat lines (wave texture), slightly glossy."""
    mat = bpy.data.materials.new("otoro")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    wave = nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 9
    wave.inputs["Distortion"].default_value = 6
    wave.inputs["Detail"].default_value = 4
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.55
    ramp.color_ramp.elements[0].color = (0.42, 0.04, 0.05, 1)
    ramp.color_ramp.elements[1].position = 0.92
    ramp.color_ramp.elements[1].color = (0.95, 0.72, 0.66, 1)
    links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.25
    bsdf.inputs["Subsurface Weight"].default_value = 0.3
    return mat


# ---------- geometry helpers ----------

def box(name: str, size, location, material, bevel: float = 0.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    obj.data.materials.append(material)
    return obj


def cylinder(name: str, radius: float, depth: float, location, material, vertices: int = 48):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=location, vertices=vertices)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    return obj


def import_model(asset: str, location, rotation_z: float = 0.0, scale: float = 1.0):
    path = next((ASSETS / "models" / asset).glob("*.gltf"))
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    new = [o for o in bpy.data.objects if o not in before]
    roots = [o for o in new if o.parent is None]
    for root in roots:
        root.location = location
        root.rotation_euler = (0, 0, rotation_z)
        root.scale = (scale, scale, scale)
    return new


def duplicate_model(objects, location, rotation_z: float = 0.0):
    copies = []
    for obj in objects:
        if obj.parent is not None:
            continue
        copy = obj.copy()
        copy.data = obj.data
        bpy.context.collection.objects.link(copy)
        copy.location = location
        copy.rotation_euler = (0, 0, rotation_z)
        copies.append(copy)
    return copies


# ---------- the chef ----------

CHEF_IMAGE = ASSETS / "higgsfield" / "chef.png"  # generated once with Higgsfield (Nano Banana 3), transparent background
CHEF_PLANE_HEIGHT = 1.88  # the figure (head to feet) is about 1.70 m of the 1.88 m image


def add_chef():
    """A photo cut-out of the chef on a plane behind the board. It turns to face whichever seat camera renders."""
    if not CHEF_IMAGE.exists():
        return None
    image = bpy.data.images.load(str(CHEF_IMAGE))
    aspect = image.size[0] / image.size[1]
    mat = bpy.data.materials.new("chef")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = image
    links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    # Keep the photo's own light readable in the dark room.
    links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.35
    bsdf.inputs["Roughness"].default_value = 0.85
    mat.surface_render_method = "DITHERED"

    bpy.ops.mesh.primitive_plane_add(size=1)
    plane = bpy.context.object
    plane.name = "chef"
    plane.scale = (CHEF_PLANE_HEIGHT * aspect, CHEF_PLANE_HEIGHT, 1)
    bpy.ops.object.transform_apply(scale=True)
    # Stand the plane up: bottom edge at floor level, facing the guests (+Y).
    plane.rotation_euler = (math.pi / 2, 0, 0)
    bpy.ops.object.transform_apply(rotation=True)
    for vertex in plane.data.vertices:
        vertex.co.z += CHEF_PLANE_HEIGHT / 2 - 0.045
    plane.location = (seat_x(5.5), -1.25, 0)
    plane.data.materials.append(mat)
    track = plane.constraints.new("LOCKED_TRACK")
    track.track_axis = "TRACK_NEGATIVE_Y"
    track.lock_axis = "LOCK_Z"
    return plane


# ---------- the room ----------

def build_room():
    wood = pbr("hinoki", "ash_veneer", scale=0.25, tint=(1.0, 0.9, 0.76, 1), roughness_bias=-0.05, bump=0.2, rotate_z=math.pi / 2)
    plaster = pbr("clay_plaster", "clay_plaster", scale=0.5, tint=(0.45, 0.38, 0.31, 1))
    dark_wood = pbr("dark_planks", "black_painted_planks", scale=0.7, tint=(0.55, 0.5, 0.46, 1))
    floor_mat = pbr("floor", "concrete_floor_worn_001", scale=0.35, tint=(0.32, 0.3, 0.28, 1))
    steel = flat("steel", (0.62, 0.62, 0.6), roughness=0.28, metallic=1.0)
    washi = flat("washi", (0.22, 0.19, 0.16), roughness=0.9, emission=(1.0, 0.7, 0.42), strength=0.22)
    black = flat("black", (0.02, 0.02, 0.02), roughness=0.6)

    box("floor", (16, 12, 0.1), (0, 0, -0.05), floor_mat, bevel=0)
    box("ceiling", (16, 12, 0.1), (0, 0, 3.05), black, bevel=0)
    box("back_wall", (16, 0.1, 3.1), (0, -2.3, 1.55), plaster, bevel=0)
    box("front_wall", (16, 0.1, 3.1), (0, 4.2, 1.55), dark_wood, bevel=0)
    for side in (-1, 1):
        box(f"side_wall_{side}", (0.1, 6.6, 3.1), (side * 6.2, 0.95, 1.55), dark_wood, bevel=0)

    # Back wall: backlit washi panels between dark slats, a low shelf with ceramics.
    for i in range(-4, 5):
        box(f"washi_{i}", (1.2, 0.02, 1.25), (i * 1.4, -2.24, 1.85), washi, bevel=0)
    for i in range(-5, 5):
        box(f"slat_{i}", (0.07, 0.06, 1.5), (i * 1.4 + 0.7, -2.22, 1.85), dark_wood)
    box("shelf", (COUNTER_LEN, 0.32, 0.04), (0, -2.08, 1.08), dark_wood)

    # The counter: one long pale plank on a dark base, with a foot rest.
    box("counter_top", (COUNTER_LEN, 0.82, 0.07), (0, 0.18, COUNTER_TOP - 0.035), wood, bevel=0.012)
    box("counter_base", (COUNTER_LEN - 0.1, 0.1, COUNTER_TOP - 0.07), (0, 0.5, (COUNTER_TOP - 0.07) / 2), dark_wood)
    box("foot_rest", (COUNTER_LEN - 0.1, 0.06, 0.05), (0, 0.62, 0.22), steel)

    # Chef side: lower work counter with steel top.
    box("work_base", (COUNTER_LEN - 0.2, 0.7, 0.84), (0, -0.85, 0.42), dark_wood)
    box("work_top", (COUNTER_LEN - 0.2, 0.72, 0.03), (0, -0.85, 0.855), steel, bevel=0.003)

    # Stations matching the seat zones on the site: fire, rice, chef, fish, tea.
    grill = box("grill", (0.8, 0.38, 0.16), (seat_x(1.5), -0.82, 0.95), flat("iron", (0.05, 0.05, 0.05), 0.5, 0.6))
    charcoal = flat("charcoal", (0.03, 0.03, 0.03), 0.9)
    embers = flat("embers", (0.05, 0.01, 0.0), 1.0, emission=(1.0, 0.28, 0.04), strength=4)
    for i in range(18):
        x = seat_x(1.5) - 0.3 + (i % 9) * 0.075
        y = -0.88 + (i // 9) * 0.09
        log = cylinder(f"charcoal_{i}", 0.022, 0.12, (x, y, 1.02), embers if i % 3 == 0 else charcoal, 10)
        log.rotation_euler = (math.pi / 2, 0, 0.3 * (i % 4))
    for i in range(8):
        box(f"grate_{i}", (0.78, 0.006, 0.006), (seat_x(1.5), -0.98 + i * 0.045, 1.045), flat("grate", (0.1, 0.1, 0.1), 0.4, 1.0), bevel=0)
    bpy.ops.object.light_add(type="POINT", location=(seat_x(1.5), -0.75, 1.2))
    bpy.context.object.data.energy = 60
    bpy.context.object.data.color = (1.0, 0.45, 0.15)

    cylinder("rice_tub", 0.26, 0.2, (seat_x(3.5), -0.82, 0.97), wood)
    cylinder("rice", 0.235, 0.02, (seat_x(3.5), -0.82, 1.07), flat("rice", (0.95, 0.94, 0.9), 0.7))

    box("cutting_board", (0.95, 0.42, 0.05), (seat_x(5.5), -0.95, 0.895), wood, bevel=0.006)
    add_chef()

    glass = flat("glass", (0.9, 0.95, 0.97), roughness=0.02, transmission=1.0)
    box("fish_case", (1.3, 0.3, 0.22), (seat_x(7.5), 0.0, COUNTER_TOP + 0.11), glass, bevel=0.002)
    for i, color in enumerate([(0.85, 0.42, 0.33), (0.92, 0.86, 0.8), (0.62, 0.12, 0.1), (0.95, 0.6, 0.35), (0.8, 0.75, 0.72)]):
        box(f"fish_{i}", (0.2, 0.1, 0.045), (seat_x(7.5) - 0.5 + i * 0.25, 0.0, COUNTER_TOP + 0.03), flat(f"fish_{i}", color, 0.3), bevel=0.008)

    import_model("ceramic_vase_02", (seat_x(9.5) - 0.1, -0.8, 0.87), scale=0.55)  # matcha bowl stand-in
    import_model("ceramic_pot", (seat_x(9.5) + 0.35, -2.0, 1.1), scale=0.6)
    for i, x in enumerate([-3.2, -1.0, 1.6, 3.6]):
        import_model("ceramic_vase_03" if i % 2 else "ceramic_vase_02", (x, -2.05, 1.1), rotation_z=i)

    # Stools and place settings.
    stool = import_model("bar_chair_round_01", (seat_x(1), 0.92, 0.0))
    plate = import_model("carved_wooden_plate", (seat_x(1), 0.33, COUNTER_TOP))
    cup = import_model("ceramic_vase_02", (seat_x(1) + 0.2, 0.2, COUNTER_TOP), scale=0.32)
    chop = flat("chopsticks", (0.12, 0.08, 0.05), 0.4)
    for seat in range(1, SEAT_COUNT + 1):
        x = seat_x(seat)
        if seat > 1:
            duplicate_model(stool, (x, 0.92, 0.0), rotation_z=seat * 0.4)
            duplicate_model(plate, (x, 0.33, COUNTER_TOP))
            duplicate_model(cup, (x + 0.2, 0.2, COUNTER_TOP))
        box(f"chopsticks_{seat}", (0.24, 0.008, 0.008), (x, 0.5, COUNTER_TOP + 0.006), chop, bevel=0.002)

    # Warm spots over the counter, soft fill, very dark room.
    for i in range(5):
        x = seat_x(1.5 + i * 2)
        bpy.ops.object.light_add(type="SPOT", location=(x, -0.2, 2.85))
        spot = bpy.context.object
        spot.data.energy = 320
        spot.data.spot_size = math.radians(55)
        spot.data.spot_blend = 0.6
        spot.data.shadow_soft_size = 0.08
        spot.data.color = (1.0, 0.82, 0.62)
        spot.rotation_euler = (math.radians(12), 0, 0)
        cylinder(f"spot_can_{i}", 0.08, 0.14, (x, -0.2, 2.95), black, 24)
    bpy.ops.object.light_add(type="AREA", location=(0, 1.5, 2.9))
    fill = bpy.context.object
    fill.data.size = 8
    fill.data.energy = 45
    fill.data.color = (1.0, 0.85, 0.7)

    world = bpy.data.worlds.new("dark")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.012, 0.01, 0.008, 1)
    bpy.context.scene.world = world


# ---------- rendering ----------

def setup_render(width: int, height: int, samples: int):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for device in prefs.devices:
        device.use = True
    scene.cycles.device = "GPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 88
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"


def camera_for_seat(seat: int, panorama: bool):
    cam_data = bpy.data.cameras.new(f"seat_{seat}")
    if panorama:
        cam_data.type = "PANO"
        cam_data.panorama_type = "EQUIRECTANGULAR"
    else:
        cam_data.lens = 24
    cam = bpy.data.objects.new(f"seat_{seat}", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = (seat_x(seat), 0.95, EYE_HEIGHT)
    # Face the chef (towards -Y), level horizon.
    target = Vector((seat_x(seat) * 0.75 + seat_x(5.5) * 0.25, -1.0, 1.0 if not panorama else EYE_HEIGHT))
    direction = target - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    # Hide the guest's own stool, which would fill the bottom of the panorama.
    for obj in bpy.data.objects:
        if obj.name.startswith("bar_chair"):
            obj.hide_render = abs(obj.location.x - seat_x(seat)) < 0.1
    chef = bpy.data.objects.get("chef")
    if chef:
        chef.constraints[0].target = cam
    return cam


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--seats", default="5")
    parser.add_argument("--pano", action="store_true", help="equirectangular 360° renders")
    parser.add_argument("--preview", action="store_true", help="ordinary perspective renders")
    parser.add_argument("--samples", type=int, default=128)
    parser.add_argument("--save-blend", action="store_true")
    args = parser.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    build_room()
    OUT.mkdir(exist_ok=True)
    if args.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "counter.blend"))

    seats = range(1, SEAT_COUNT + 1) if args.seats == "all" else [int(s) for s in args.seats.split(",")]
    for seat in seats:
        if args.pano:
            setup_render(4096, 2048, args.samples)
            camera_for_seat(seat, panorama=True)
            bpy.context.scene.render.filepath = str(OUT / f"pano-seat-{seat:02d}.jpg")
            bpy.ops.render.render(write_still=True)
        if args.preview:
            setup_render(1600, 900, args.samples)
            camera_for_seat(seat, panorama=False)
            bpy.context.scene.render.filepath = str(OUT / f"view-seat-{seat:02d}.jpg")
            bpy.ops.render.render(write_still=True)


main()
