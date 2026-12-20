"""Cuisson de la lumière d'un lieu t4 dans Blender (Cycles) : rebonds (diffus indirect) + occlusion, sur un 2e jeu d'UV.
Usage : /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P outils/cuisson/cuire.py -- <lieu> [prefixe] [taille] [echantillons]
Entrée : outils/cuisson/<lieu>.glb (composition ExportLieu4). Sortie : public/cuisson/<lieu>.glb (lots seuls, UV0 + UV1),
<lieu>-lm.png (sRGB, normalisée ; le facteur est écrit dans <lieu>-lm.json) et <lieu>-ao.png."""
import bpy, bmesh, sys, os, json, math, time
import numpy as np
a = sys.argv[sys.argv.index("--") + 1:]
LIEU = a[0]; PRE = a[1] if len(a) > 1 else "ch_"; TAILLE = int(a[2]) if len(a) > 2 else 2048; ECH = int(a[3]) if len(a) > 3 else 256; DEBRUIT = int(a[4]) if len(a) > 4 else 3
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.dirname(os.path.dirname(ICI)); SORTIE = os.path.join(RAC, "public", "cuisson")
os.makedirs(SORTIE, exist_ok=True)
t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(ICI, f"{LIEU}.glb"))
sc = bpy.context.scene
cibles = [o for o in sc.objects if o.type == "MESH" and o.name.startswith(PRE)]
print("cibles", len(cibles), "lumières", [(o.name, o.data.type, round(o.data.energy, 3)) for o in sc.objects if o.type == "LIGHT"])
# lumières : ombres douces de la taille d'une flamme
for o in sc.objects:
    if o.type == "LIGHT" and o.data.type in ("POINT", "SPOT"): o.data.shadow_soft_size = 0.15
# 1) soudure des sommets (les lots sont des soupes de triangles), arêtes vives au-delà de 35°, 2e jeu d'UV par projection intelligente
for o in cibles:
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = False
    if "lm" not in me.uv_layers: me.uv_layers.new(name="lm")
    me.uv_layers.active = me.uv_layers["lm"]
bpy.ops.object.select_all(action="DESELECT")
for o in cibles: o.select_set(True)
bpy.context.view_layer.objects.active = cibles[0]
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.004, area_weight=0.0, scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.003, rotate=True)
bpy.ops.object.mode_set(mode="OBJECT")
print("UV faites", round(time.time() - t0, 1), "s")
# 2) images cibles + nœud actif dans chaque matière des cibles
lm = bpy.data.images.new(f"{LIEU}-lm", TAILLE, TAILLE, float_buffer=True); ao = bpy.data.images.new(f"{LIEU}-ao", TAILLE, TAILLE, float_buffer=False)
ao.colorspace_settings.name = "Non-Color"
noeuds = []
for o in cibles:
    for s in o.material_slots:
        m = s.material
        if not m: continue
        m.use_nodes = True
        n = next((n for n in m.node_tree.nodes if n.name == "cuisson"), None) or m.node_tree.nodes.new("ShaderNodeTexImage")
        n.name = "cuisson"; m.node_tree.nodes.active = n; noeuds.append(n)
sc.render.engine = "CYCLES"; sc.cycles.samples = ECH; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences; prefs.compute_device_type = "METAL"; prefs.get_devices()
    for d in prefs.devices: d.use = True
    sc.cycles.device = "GPU"
except Exception as e: print("CPU :", e)
sc.render.bake.margin = 6
def cuire(img, **k):
    for n in noeuds: n.image = img
    bpy.ops.object.bake(**k)
cuire(lm, type="DIFFUSE", pass_filter={"INDIRECT"}, use_clear=True)
print("indirect cuit", round(time.time() - t0, 1), "s")
sc.world = sc.world or bpy.data.worlds.new("monde")
cuire(ao, type="AO", use_clear=True)
print("occlusion cuite", round(time.time() - t0, 1), "s")
# 3) normalisation de la lightmap (8 bits) : le facteur est rendu dans Three par lightMapIntensity
px = np.array(lm.pixels[:], dtype=np.float32).reshape(TAILLE, TAILLE, 4)
# débruitage : flou 3 × 3 répété, pondéré par le masque des îlots (ne bave pas dans le vide entre îlots)
rgb = px[..., :3].copy(); M = (rgb.max(2) > 0).astype(np.float32)
for _ in range(DEBRUIT):
    s3 = np.zeros_like(rgb); m3 = np.zeros_like(M)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): s3 += np.roll(np.roll(rgb * M[..., None], dy, 0), dx, 1); m3 += np.roll(np.roll(M, dy, 0), dx, 1)
    rgb = np.where(M[..., None] > 0, s3 / np.maximum(m3, 1e-6)[..., None], rgb)
f = float(np.percentile(rgb[M > 0].max(1), 99.5)) or 1.0
px[..., :3] = np.clip(rgb / f, 0, 1); lm.pixels[:] = px.ravel()
lm.filepath_raw = os.path.join(SORTIE, f"{LIEU}-lm.png"); lm.file_format = "PNG"; lm.save()
ao.filepath_raw = os.path.join(SORTIE, f"{LIEU}-ao.png"); ao.file_format = "PNG"; ao.save()
json.dump({"facteur": f, "taille": TAILLE, "echantillons": ECH}, open(os.path.join(SORTIE, f"{LIEU}-lm.json"), "w"))
# 4) export des lots seuls (UV0 d'origine + UV1 = lightmap)
for n in noeuds: n.image = None
bpy.ops.object.select_all(action="DESELECT")
for o in cibles: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(SORTIE, f"{LIEU}.glb"), export_format="GLB", use_selection=True, export_materials="NONE",
                          export_texcoords=True, export_normals=True, export_lights=False, export_yup=True)
print("fini", round(time.time() - t0, 1), "s ; facteur", f)
