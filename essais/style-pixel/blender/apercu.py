# Aperçu rapide des formes (sans textures) : face, 3/4, profil, dos, gros plan du visage.
#   Blender -b fichier.blend -P blender/apercu.py -- dossier_sortie
import bpy, math, sys
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1]
COULEURS = {"peau": (0.85, 0.8, 0.82), "visage": (0.85, 0.8, 0.82), "cheveux": (0.08, 0.09, 0.13), "haut": (0.62, 0.5, 0.82),
            "manche": (0.55, 0.45, 0.78), "jean": (0.1, 0.1, 0.12), "chaussure": (0.95, 0.95, 0.95)}
for m in bpy.data.materials:
    c = COULEURS.get(m.name, (1, 0, 1))
    m.diffuse_color = (*c, 1)

sc = bpy.context.scene
sc.render.engine = "BLENDER_WORKBENCH"
sc.display.shading.light = "STUDIO"
sc.display.shading.color_type = "MATERIAL"
sc.display.shading.show_shadows = False
sc.render.resolution_x, sc.render.resolution_y = 540, 960
sc.render.film_transparent = False
sc.world = sc.world or bpy.data.worlds.new("w")
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam


def vise(pos, cible, focale):
    cam.location = Vector(pos)
    cam.rotation_euler = (Vector(cible) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = focale


VUES = {
    "face": ((0, -4.2, 0.95), (0, 0, 0.85), 50),
    "trois_quarts": ((2.6, -3.3, 1.0), (0, 0, 0.85), 50),
    "profil": ((4.2, 0, 0.95), (0, 0, 0.85), 50),
    "dos": ((-1.5, 3.9, 1.1), (0, 0, 0.85), 50),
    "visage": ((0.1, -0.8, 1.45), (0, 0, 1.42), 50),
    "visage34": ((0.55, -0.62, 1.47), (0, 0, 1.42), 50),
}
for nom, (p, c, f) in VUES.items():
    vise(p, c, f)
    sc.render.filepath = f"{OUT}/{nom}.png"
    bpy.ops.render.render(write_still=True)
