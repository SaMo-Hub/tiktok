# Fiche de contrôle du corps et du costume : rendus Eevee du .glb (face, 3/4, profil, dos, gros plan du buste).
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P blender/fiche_costume.py -- public/toro-corps.glb fiche/
#
# Lumière studio douce : clé chaude en hauteur, débouchage froid, deux contre-jours colorés (liseré
# lumineux comme la référence). Sortie : <dossier>/face.png, 34.png, profil.png, dos.png, buste.png
# (+ aisselle.png : bras levés, pour vérifier que rien ne traverse), assemblés par outils/planche_costume.py.
import bpy, math, os, sys
from mathutils import Vector, Euler

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
GLB = os.path.abspath(ARGS[0] if ARGS else "public/toro-corps.glb")
DOS = os.path.abspath(ARGS[1] if len(ARGS) > 1 else "fiche")
VUES = ARGS[2].split(",") if len(ARGS) > 2 else ["face", "34", "profil", "dos", "buste", "aisselle"]
os.makedirs(DOS, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=GLB)
rig = next(o for o in sc.objects if o.type == "ARMATURE")

# ------------------------------------------------------------------ rendu
sc.render.engine = "BLENDER_EEVEE"
ee = sc.eevee
for k, v in (("taa_render_samples", 128), ("use_raytracing", True), ("use_shadows", True), ("use_fast_gi", True)):
    if hasattr(ee, k):
        setattr(ee, k, v)
sc.view_settings.view_transform = "AgX"
for look in ("AgX - Punchy", "Punchy", "AgX - Medium High Contrast"):
    try:
        sc.view_settings.look = look
        break
    except Exception:
        pass
print("look :", sc.view_settings.look)
sc.render.film_transparent = False
sc.view_settings.exposure = -0.3

monde = bpy.data.worlds.new("studio")
sc.world = monde
fond = monde.node_tree.nodes["Background"]
fond.inputs["Color"].default_value = (0.03, 0.038, 0.055, 1)
fond.inputs["Strength"].default_value = 1.0

# sol discret pour poser le personnage (ombre de contact)
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
sol = bpy.context.active_object
ms = bpy.data.materials.new("sol")
ms.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.018, 0.021, 0.03, 1)
ms.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9
sol.data.materials.append(ms)

CIBLE = bpy.data.objects.new("cible", None)
sc.collection.objects.link(CIBLE)


def lampe(nom, pos, energie, couleur, taille, cible=(0, 0, 0.95)):
    l = bpy.data.lights.new(nom, "AREA")
    l.energy, l.color, l.size = energie, couleur, taille
    o = bpy.data.objects.new(nom, l)
    sc.collection.objects.link(o)
    o.location = pos
    d = Vector(cible) - Vector(pos)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o


LAMPES = [
    ("cle", (-3.4, -2.3, 3.1), 1500, (1.0, 0.93, 0.84), 2.0),
    ("debouche", (3.0, -2.6, 1.0), 110, (0.78, 0.86, 1.0), 3.0),
    ("contre_g", (-3.3, 0.9, 2.6), 3200, (1.0, 0.72, 0.52), 0.8),
    ("contre_d", (3.3, 1.1, 2.4), 3200, (0.52, 0.8, 1.0), 0.8),
    ("dessus", (0.0, 1.2, 4.2), 220, (1.0, 1.0, 1.0), 1.5),
]
GROUPE = bpy.data.objects.new("lumieres", None)
sc.collection.objects.link(GROUPE)
for nom, pos, e, c, t in LAMPES:
    lampe(nom, pos, e, c, t).parent = GROUPE   # le groupe tourne avec la caméra : même éclairage à chaque angle

cam_d = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
cam_d.sensor_fit = "VERTICAL"
cam_d.sensor_height = 24


def vue(nom, az, cible_z, hauteur, w, h, focale=85, elev=4.0):
    """az : angle autour du perso en degrés (0 = face, 90 = son côté gauche, 180 = dos)."""
    cam_d.lens = focale
    fov = 2 * math.atan(12 / focale)
    d = (hauteur / 2) / math.tan(fov / 2)
    a = math.radians(az)
    e = math.radians(elev)
    cible = Vector((0, 0, cible_z))
    cam.location = cible + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * d
    cam.rotation_euler = (cible - cam.location).to_track_quat("-Z", "Y").to_euler()
    GROUPE.rotation_euler = (0, 0, a)
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(DOS, nom + ".png")
    bpy.ops.render.render(write_still=True)
    print("rendu :", sc.render.filepath)


def pose(bras_leves=False):
    for pb in rig.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0, 0, 0)
    if bras_leves:
        # bras levés sur le côté et un peu vers l'avant, coude plié : contrôle des aisselles et du coude
        for c, s in (("Left", 1), ("Right", -1)):
            rig.pose.bones[f"{c}UpperArm"].rotation_euler = Euler((0.0, 0.0, 0.0))
            rig.pose.bones[f"{c}UpperArm"].rotation_mode = "QUATERNION"
            rig.pose.bones[f"{c}UpperArm"].rotation_quaternion = Euler((math.radians(-20), 0, math.radians(-75 * s))).to_quaternion()
            rig.pose.bones[f"{c}LowerArm"].rotation_euler = (math.radians(-50), 0, 0)
        rig.pose.bones["LeftUpperLeg"].rotation_euler = (math.radians(-25), 0, 0)
        rig.pose.bones["RightUpperLeg"].rotation_euler = (math.radians(20), 0, 0)
        rig.pose.bones["UpperTorso"].rotation_euler = (math.radians(-8), 0, 0)
    bpy.context.view_layer.update()


H = 1.62
pose()
if "face" in VUES: vue("face", 0, 0.86, 1.95, 720, 1280)
if "34" in VUES: vue("34", 35, 0.86, 1.95, 720, 1280)
if "profil" in VUES: vue("profil", 90, 0.86, 1.95, 720, 1280)
if "dos" in VUES: vue("dos", 180, 0.86, 1.95, 720, 1280)
if "buste" in VUES: vue("buste", 22, 1.30, 0.88, 900, 1100, focale=70, elev=2.0)
if "aisselle" in VUES:
    pose(True)
    vue("aisselle", 25, 0.95, 2.2, 900, 1100)
    pose()
