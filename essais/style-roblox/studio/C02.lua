-- « Dans mon monde… » épisode 2 (Naruto, adaptation du script de craftee_films, décision de Sacha du 23/11/2026).
-- Méthode animée (comme C01) : image par image à 30 i/s, personnages vivants, effets dessinés à chaque image.
-- Troupe : C02Troupe (héros récurrent + bandeau + moustaches), décors : C02Decors (village généré « Sunlit Ninja
-- Village », rue x = 4600, sol y = 0 ; falaise aux visages z = -205 ; tour ; balançoire ; forêt x = 4760).
-- Le héros est le narrateur en voix off : pas de lèvres sur sa voix. Seule réplique à l'image : le garçon masqué
-- (masque, donc pas de bouche).
-- Tournage : E.tourner2(0, 2046, 0, 0.7) dans t30/, puis E.tourner2(2047, fin, 2047, 0.7) dans t30b/.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.C02Donnees:Clone())
local DEC = require(SS.C02Decors:Clone())
local TR = require(SS.C02Troupe:Clone())
P.donnees(D)
for k, v in pairs(require(SS.KitV8:Clone())) do Kit.CALQUES[k] = v end
P.MEMBRES_DROITS = true
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
for _, c in ipairs({"Bloom", "DepthOfField", "Atmosphere", "ColorCorrection", "SunRays"}) do
	if not L:FindFirstChild(c) then local e = Instance.new(c == "Atmosphere" and "Atmosphere" or (c .. "Effect")); e.Name = c; e.Parent = L end
end
local E = {DUREE = D.duree, FPS = 30}
local function T(i) return P.debut(i) end
local doux, lerp, k01 = P.doux, P.lerp, P.k01

-- ---------------------------------------------------------------- repères
local function R(x, z, y) return V3(4600 + x, y or 0, z) end      -- rue (x relatif au centre de la rue)
local B = DEC.BALANCOIRE                                             -- sol sous la balançoire (4596, 0, 24)
local PIV = B + V3(1.2, DEC.BRANCHE - 0.4, 0.4)                      -- pivot de la balançoire
local CL = DEC.CLAIRIERE                                             -- clairière d'entraînement
local CIME = V3(4620, 73, -206)                                      -- bord de la falaise au-dessus de la place vide
local TOIT_KID = R(-9, -58)                                          -- le petit coincé sous le toit tombé

-- ---------------------------------------------------------------- distribution
local Props = workspace:FindFirstChild("Accessoires")
local A = P.Ac
local HE, PE, ME, SA, RA, MA = "NA_Heros", "NA_Pere", "NA_Mere", "NA_Sable", "NA_Rappeur", "NA_Masque"
local VI, PT, P1, E1, E2 = "NA_Villageoise", "NA_Petit", "NA_Parent1", "NA_Enfant1", "NA_Enfant2"
local function installer()
	for _, n in ipairs(TR.NOMS) do if not A:FindFirstChild(n) then TR.creer1(n); task.wait() end end
	if not workspace:FindFirstChild("NA_Decors") then DEC.construire() end
	for _, c in ipairs(Props:GetChildren()) do if c.Name == "NA_Renard" or c.Name == "NA_DixQueues" then c:Destroy() end end
end
installer()

-- ---------------------------------------------------------------- état restauré à chaque image
local ORIG = {}
local function regle(inst, prop, val)
	ORIG[inst] = ORIG[inst] or {}
	if ORIG[inst][prop] == nil then ORIG[inst][prop] = inst[prop] end
	inst[prop] = val
end
local function restaurer()
	for inst, props in pairs(ORIG) do
		for prop, val in pairs(props) do if inst.Parent then inst[prop] = val end end
	end
	ORIG = {}
end
local function cacher(nom, motif)
	for _, p in ipairs(A[nom]:GetDescendants()) do
		if p:IsA("BasePart") and p.Name:find(motif) then regle(p, "Transparency", 1) end
	end
end
local PEAUX = {"Hand", "Arm", "Leg", "Foot", "TeteClassique"}
local function peau(nom, couleur, k)
	for _, p in ipairs(A[nom]:GetDescendants()) do
		if p:IsA("BasePart") then
			for _, m in ipairs(PEAUX) do
				if p.Name:find(m) then regle(p, "Color", p.Color:Lerp(couleur, k)) break end
			end
		end
	end
end

-- ---------------------------------------------------------------- lumière
local function lum(nom)
	-- même base que C01 (soleil chaud, halo, voile doré, fond flou) ; « soir » = coucher de soleil, « nuit » = bleu
	-- profond avec la lune, « feu » = nuit éclairée d'orange par l'incendie
	P.lumiere("jour")
	local cc, at, d = L.ColorCorrection, L.Atmosphere, L.DepthOfField
	L.EnvironmentDiffuseScale = 1; L.EnvironmentSpecularScale = 0.5; L.ShadowSoftness = 0.5
	cc.Saturation = 0.3; cc.Contrast = 0.15; cc.Brightness = 0.02
	L.Bloom.Intensity = 0.8; L.Bloom.Size = 40; L.Bloom.Threshold = 0.95
	L.SunRays.Enabled = true; L.SunRays.Intensity = 0.06; L.SunRays.Spread = 0.7
	at.Density = 0.28; at.Offset = 0.1; at.Haze = 0.9; at.Glare = 0.6; at.Decay = C(255, 190, 140)
	d.Enabled = true; d.FocusDistance = 18; d.InFocusRadius = 12; d.FarIntensity = 0.28; d.NearIntensity = 0
	if nom == "soir" then
		L.ClockTime = 17.6; L.Brightness = 2.6; L.ExposureCompensation = 0.3
		L.OutdoorAmbient = C(200, 140, 110); L.Ambient = C(120, 96, 90)
		cc.TintColor = C(255, 190, 140); at.Color = C(255, 170, 120); at.Decay = C(220, 110, 90); at.Density = 0.16; at.Haze = 0.5
	elseif nom == "nuit" or nom == "feu" then
		L.ClockTime = 0.2; L.Brightness = 1.6; L.ExposureCompensation = 0.55
		L.OutdoorAmbient = nom == "feu" and C(140, 90, 80) or C(90, 100, 150); L.Ambient = nom == "feu" and C(130, 80, 60) or C(80, 90, 130)
		cc.TintColor = nom == "feu" and C(255, 200, 170) or C(190, 210, 255); cc.Saturation = 0.2
		at.Density = 0.16; at.Haze = 0.5; at.Glare = 0.2
		at.Color = nom == "feu" and C(150, 70, 50) or C(60, 70, 110); at.Decay = nom == "feu" and C(120, 40, 30) or C(40, 50, 90)
		L.SunRays.Enabled = false; L.Bloom.Threshold = 0.85
	else
		L.ClockTime = 15.2; L.Brightness = 3.4; L.ExposureCompensation = 0.2
		L.OutdoorAmbient = C(185, 162, 135); L.Ambient = C(120, 104, 90)
		cc.TintColor = C(255, 228, 190); at.Color = C(255, 228, 196)
	end
	if nom == "souvenir" then cc.Saturation = -0.6; cc.TintColor = C(255, 236, 210) end
end
local function flou(dist)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 5; d.FarIntensity = 0.3; d.NearIntensity = 0
end

-- ---------------------------------------------------------------- aides d'animation
local function graine(nom) local g = 0; for i = 1, #nom do g += string.byte(nom, i) end; return g % 23 end
local function somme(...)
	local r = {}
	for _, a in ipairs({...}) do
		for k, v in pairs(a) do
			local x = r[k] or {0, 0, 0}
			r[k] = {x[1] + (v[1] or 0), x[2] + (v[2] or 0), x[3] + (v[3] or 0)}
		end
	end
	return r
end
local function gestes(liste) local b = {} for _, g in ipairs(liste or {}) do b = Kit.fusion(b, P.GESTES[g]) end return b end
local BRAS_CROISES = {RightShoulder = {60, 0, -40}, RightElbow = {0, 0, 0}, LeftShoulder = {60, 0, 40}, LeftElbow = {0, 0, 0}}
local COURSE_NINJA = {Waist = {-25, 0, 0}, Neck = {15, 0, 0}, RightShoulder = {-70, 0, 8}, LeftShoulder = {-70, 0, -8}}
--- personnage vivant ; o = {g, a, yeux, bouche, extra, voix, ampl, racine, ouverts}
local function vit(nom, pos, lacet, t, o)
	o = o or {}
	local a = somme(gestes(o.g), P.vie(t, graine(nom), o.ampl or 1, o.voix), o.a or {})
	P.poser(nom, o.racine or P.racine(pos, lacet), a)
	local f = TR.FICHES[nom]
	local yeux = o.yeux or (f and f.visage[1]) or "op_normal"
	if not o.ouverts and Kit.cligne(t, graine(nom)) and yeux ~= "op_renard" then yeux = "op_fermes" end
	local b = o.bouche or (f and f.visage[2]) or "op_sourire"
	local extra = o.extra
	if extra == nil and f then extra = f.visage[3] end
	P.visage(nom, yeux, b, extra or nil)
end
--- course : marche ample + racine qui avance (de a vers b selon k)
local function court(nom, a, b, k, t, o)
	o = o or {}
	local p = a:Lerp(b, k)
	local dir = (b - a) * V3(1, 0, 1)
	local rac = CFrame.lookAt(p, p + (dir.Magnitude > 0 and dir or V3(0, 0, 1)))
	o.racine = rac * CFrame.new(0, math.abs(math.sin(t * 10)) * 0.25, 0)
	o.a = somme(Kit.marche(t * (o.vite or 1.7), o.ampl_marche or 40), o.a or {})
	vit(nom, p, 0, t, o)
end
--- chute : k = 0 debout → 1 à plat (vers l'arrière si recul)
local function chute(nom, pos, lacet, k, t, yeux, b, recul, extra)
	local s = recul and 1 or -1
	local rac = CFrame.new(pos) * CFrame.Angles(0, math.rad(lacet), 0) * CFrame.Angles(math.rad(s * 88 * k), 0, 0)
	P.poser(nom, rac, somme(P.vie(t, graine(nom), 0.4), {RightShoulder = {0, 0, 40 * k}, LeftShoulder = {0, 0, -40 * k}}))
	local f = TR.FICHES[nom]
	P.visage(nom, yeux or "op_surpris", b or "op_grand_o", extra or (f and f.visage[3]))
end
local function vue(pos, cible) return CFrame.lookAt(pos, cible) end
local function face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.4) end
local function glisse(a, b, k) return a:Lerp(b, doux(math.clamp(k, 0, 1))) end
local function secousse(cf, t, a) return cf * CFrame.new(math.noise(t * 17, 1) * a, math.noise(t * 19, 2) * a, 0) * CFrame.Angles(0, 0, math.noise(t * 13, 3) * a * 0.05) end
local function tete(nom) return Kit.tete(A[nom]).Position end
local function dos(nom, h, recul)          -- repère dans le dos d'un acteur (départ des queues)
	local r = A[nom].HumanoidRootPart.CFrame
	return CFrame.new(r.Position + V3(0, h or 0, 0)) * (r - r.Position) * CFrame.new(0, 0, recul or 0.8)
end

-- ---------------------------------------------------------------- effets dessinés
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end
local function boule(nom, pos, s, couleur, transp, mat)
	local b = P.bloc(nom, CFrame.new(pos), V3(s, s, s), couleur, mat or Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	b.Transparency = transp or 0
	return b
end
--- flammes : boules jaunes → rouges qui montent et rapetissent
local function flammes(nom, centre, n, r, h, t, ech)
	ech = ech or 1
	for i = 1, n do
		local u = (t * 0.9 + rnd(i, 1)) % 1
		local a = rnd(i, 2) * math.pi * 2
		local rr = r * (0.3 + 0.7 * rnd(i, 3)) * (1 - u * 0.6)
		local col = C(255, 230, 90):Lerp(C(230, 60, 20), u)
		boule(nom .. i, centre + V3(math.cos(a) * rr, u * h, math.sin(a) * rr), (0.9 + rnd(i, 4)) * (1 - u * 0.7) * ech, col, 0.1 + u * 0.6, Enum.Material.Neon)
	end
end
local function fumee(nom, centre, n, r, t, haut, couleur, transp)
	for i = 1, n do
		local u = (t * 0.45 + rnd(i, 1)) % 1
		local a = rnd(i, 2) * math.pi * 2 + t * 0.6
		local rr = r * (0.4 + 0.6 * rnd(i, 3)) * (0.7 + u * 0.6)
		boule(nom .. i, centre + V3(math.cos(a) * rr, u * (haut or 3), math.sin(a) * rr), (0.6 + rnd(i, 4) * 0.9) * (0.6 + u * 0.7) * (r / 1.5), couleur or C(70, 64, 64), (transp or 0.3) + u * 0.6)
	end
end
local function onde(nom, centre, k, rmax, couleur, vers)
	local r = math.max(0.1, rmax * k)
	local cf = vers and (CFrame.lookAt(centre, vers) * CFrame.Angles(0, math.rad(90), 0)) or (CFrame.new(centre) * CFrame.Angles(0, 0, math.rad(90)))
	local p = P.bloc(nom, cf, V3(0.15, r * 2, r * 2), couleur, Enum.Material.Neon, Enum.PartType.Cylinder)
	p.Transparency = 0.35 + 0.65 * k
end
local function eclats(nom, centre, n, rayon, k, couleur, taille)
	-- débris projetés puis retombés (k de 0 à 1)
	for i = 1, n do
		local a = rnd(i, 1) * math.pi * 2
		local v = rayon * (0.5 + rnd(i, 2))
		local p = centre + V3(math.cos(a) * v * k, (rnd(i, 3) * 2 + 1) * rayon * k - 14 * k * k, math.sin(a) * v * k)
		local s = taille * (0.5 + rnd(i, 4))
		P.bloc(nom .. i, CFrame.new(p) * CFrame.Angles(k * 6 + i, k * 4 + i * 2, 0), V3(s, s * 0.6, s), couleur)
	end
end
local function etincelles(nom, centre, n, rayon, t, couleur, taille)
	for i = 1, n do
		local a = rnd(i, 1) * math.pi * 2 + t * (0.8 + rnd(i, 2))
		local r = rayon * (0.55 + 0.45 * rnd(i, 4))
		local h = (rnd(i, 3) * 2 - 1) * rayon * 0.7
		local s = taille * (0.6 + 0.8 * rnd(i, 5)) * (0.55 + 0.45 * math.abs(math.sin(t * 5 + i)))
		P.bloc(nom .. i, CFrame.new(centre + V3(math.cos(a) * r, h, math.sin(a) * r)) * CFrame.Angles(t * 3 + i, t * 2 + i, 0), V3(s, s, s), couleur, Enum.Material.Neon)
	end
end
--- queues : n queues en éventail depuis cf0 (LookVector = vers l'arrière du porteur, UpVector = haut) ;
--- o = {ecart (degrés), leve (0..1 déploiement), mat, transp, vers (point visé : les queues s'y tendent), k (tension 0..1)}
local function queues(nom, cf0, n, long, ep, couleur, t, o)
	o = o or {}
	local ecart = o.ecart or 70
	local L0 = long * (o.leve or 1)
	if L0 < 0.3 then return end
	local N = o.seg or 10
	for i = 1, n do
		local a = n == 1 and 0 or math.rad(lerp(-ecart, ecart, (i - 1) / (n - 1)))
		for j = 1, N do
			local u = j / N
			local sway = math.sin(t * 1.6 + i * 1.3 + u * 2.4) * u * 0.18
			local lp = V3(math.sin(a + sway) * L0 * u * 0.85, L0 * (0.15 * u + 0.6 * u * u), math.cos(a) * L0 * 0.55 * u * (1 - 0.35 * u))
			local p = cf0 * lp
			if o.vers and o.k and o.k > 0 then
				local cible = o.vers + V3((rnd(i, 7) - 0.5) * 3, (rnd(i, 8) - 0.5) * 3, 0)
				p = p:Lerp(cf0.Position:Lerp(cible, u), math.clamp(o.k * (0.4 + 0.6 * u), 0, 1))
			end
			local s = ep * (1 - 0.45 * u) + (j == N and ep * 0.2 or 0)
			boule(nom .. i .. "_" .. j, p, s, couleur, o.transp or 0, o.mat or Enum.Material.SmoothPlastic)
		end
	end
end
local ORANGE, ORANGE_N = C(236, 120, 30), C(255, 84, 10)
--- aura du renard : flammes orange autour du corps
local function aura(nom, t, ech)
	local c = A[nom].UpperTorso.Position + V3(0, -0.6, 0)
	flammes("Aura" .. nom, c - V3(0, 2.6, 0), 26, 1.6 * (ech or 1), 6 * (ech or 1), t, 0.9 * (ech or 1))
end
--- boule bleue : cœur lumineux + anneaux de vent qui tournent
local function bouleBleue(nom, centre, s, t)
	if s < 0.05 then return end
	boule(nom .. "Coeur", centre, s * 0.55, C(200, 240, 255), 0, Enum.Material.Neon)
	boule(nom .. "Halo", centre, s, C(80, 170, 255), 0.45, Enum.Material.Neon)
	for k = 1, 3 do
		local ax = CFrame.Angles(k * 1.1, k * 0.7 + t * (2 + k), 0)
		for i = 1, 12 do
			local a = i / 12 * math.pi * 2 + t * (6 + k)
			boule(nom .. "V" .. k .. "_" .. i, centre + (ax * CFrame.new(math.cos(a) * s * 0.52, 0, math.sin(a) * s * 0.52)).Position, s * 0.12, C(230, 250, 255), 0.2, Enum.Material.Neon)
		end
	end
end
--- spirale du sceau (à plat, tournée vers `vers`)
local function sceau(nom, centre, vers, r, k, t)
	local cf = CFrame.lookAt(centre, vers)
	local n = math.floor(30 * k)
	for i = 1, n do
		local u = i / 30
		local a = u * math.pi * 5 + t * 2
		boule(nom .. i, (cf * CFrame.new(math.cos(a) * r * u, math.sin(a) * r * u, 0)).Position, 0.12 + 0.1 * u, C(255, 150, 40), 0.1, Enum.Material.Neon)
	end
end
--- bébé emmailloté (couverture blanche, tête, mèche rose) ; cf = centre, regard vers LookVector
local function bebe(nom, cf)
	P.bloc(nom .. "Lange", cf, V3(1.8, 1.0, 1.0), C(246, 244, 236), Enum.Material.Fabric, Enum.PartType.Cylinder)
	boule(nom .. "Tete", (cf * CFrame.new(0.9, 0.15, -0.1)).Position, 0.85, C(198, 140, 105))
	boule(nom .. "Meche", (cf * CFrame.new(1.05, 0.45, 0)).Position, 0.5, C(246, 160, 196))
end
--- balançoire : angle (degrés) autour de l'axe X ; renvoie le repère du siège
local function balancoire(angle)
	local rot = CFrame.new(PIV) * CFrame.Angles(math.rad(angle), 0, 0)
	for _, s in ipairs({-1, 1}) do
		P.bloc("Corde" .. s, rot * CFrame.new(s * 1.2, -3.6, 0), V3(0.12, 7.2, 0.12), C(160, 130, 90), Enum.Material.Fabric)
	end
	local siege = rot * CFrame.new(0, -7.3, 0)
	P.bloc("Siege", siege, V3(3, 0.3, 1.2), C(150, 96, 52), Enum.Material.Wood)
	return siege
end
--- porte qui se ferme (façade ouest d'une maison) : k = 0 ouverte, 1 fermée
local PORTE = R(-14.2, -20, 0)
local function porte(k)
	local ch = CFrame.new(PORTE + V3(0, 3.6, -1.8)) * CFrame.Angles(0, math.rad(-95 * (1 - k)), 0)
	P.bloc("Porte", ch * CFrame.new(0.15, 0, 1.8), V3(0.3, 7.2, 3.6), C(120, 70, 40), Enum.Material.WoodPlanks)
	P.bloc("Poignee", ch * CFrame.new(0.45, 0, 3.1), V3(0.25, 0.3, 0.3), C(220, 190, 80), Enum.Material.Metal)
	P.bloc("Encadrement", CFrame.new(PORTE + V3(-0.1, 3.7, 0)), V3(0.2, 7.6, 4.2), C(60, 40, 30))
end
--- toit tombé sur le petit : k = 0 posé, 1 soulevé
local function toitTombe(k, t)
	local cf = CFrame.new(TOIT_KID + V3(0, 2.6 + k * 9, 3.5)) * CFrame.Angles(math.rad(14 - 30 * k), math.rad(20), math.rad(-18 + 10 * k))
	P.bloc("ToitTombe", cf, V3(9, 0.8, 7), C(210, 70, 40), Enum.Material.Slate)
	P.bloc("ToitPoutre", cf * CFrame.new(0, -0.6, 0), V3(9.5, 0.6, 0.6), C(110, 70, 40), Enum.Material.Wood)
	for i = 1, 5 do
		P.bloc("Gravat" .. i, CFrame.new(TOIT_KID + V3((rnd(i, 1) - 0.5) * 8, 0.4, (rnd(i, 2) - 0.5) * 6)) * CFrame.Angles(i, i * 2, 0), V3(1.2, 0.8, 1), C(170, 150, 130))
	end
	return cf
end
local function lune() boule("Lune", R(60, -420, 160), 34, C(250, 244, 220), 0, Enum.Material.Neon) end

-- ---------------------------------------------------------------- monstres (créés une fois, posés à chaque image)
local MONS = {}
local function monstre(cle, base, transp)
	local e = MONS[cle]
	if not e then
		local b0 = CFrame.new(0, -600, 0)
		local m = (cle == "renard" and DEC.renard or DEC.dixQueues)(b0, Props)
		e = {m = m, parts = {}}
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") then table.insert(e.parts, {p, b0:ToObjectSpace(p.CFrame), p.Transparency}) end
		end
		MONS[cle] = e
	end
	for _, x in ipairs(e.parts) do
		x[1].CFrame = base * x[2]
		x[1].Transparency = transp and math.max(transp, x[3]) or x[3]
	end
	e.vu = true
	return base * e.m:GetAttribute("Dos")
end
local function rangerMonstres()
	for _, e in pairs(MONS) do
		if not e.vu then for _, x in ipairs(e.parts) do x[1].CFrame = CFrame.new(0, -600, 0) * x[2] end end
	end
end
local GRIS_Q = C(112, 100, 120)
local function renardQueues(base, t, o)
	o = o or {}
	local dos0 = monstre("renard", base, o.transp)
	queues("QRenard", dos0 * CFrame.Angles(math.rad(-20), 0, 0), 9, o.long or 26, o.ep or 4.2, ORANGE, t, {ecart = 80, transp = o.transp, leve = o.leve})
end
local function dixQueues(base, t, o)
	o = o or {}
	local dos0 = monstre("dix", base, o.transp)
	queues("QDix", dos0 * CFrame.Angles(math.rad(-15), 0, 0), 10, o.long or 34, o.ep or 5, GRIS_Q, t, {ecart = 85, transp = o.transp, leve = o.leve, vers = o.vers, k = o.k, mat = Enum.Material.Slate})
end
--- tour qui tombe (angle en degrés, vers la rue)
local TOUR = workspace.NA_Decors.Tour
local function tour(angle)
	if angle <= 0 then return end
	local piv = TOUR:GetAttribute("Pivot")
	local rot = piv * CFrame.Angles(0, 0, math.rad(angle)) * piv:Inverse()
	for _, p in ipairs(TOUR:GetChildren()) do regle(p, "CFrame", rot * p.CFrame) end
end
local MAISONS = {R(-24, -28, 33), R(24, -73, 33), R(-24, -118, 33), R(24, -28, 33), R(-24, -73, 35), R(24, -118, 35)}
local function incendie(t, n)
	for i = 1, (n or 6) do flammes("Feu" .. i, MAISONS[i], 22, 9, 15, t + i * 0.3, 3.2) end
end

-- ---------------------------------------------------------------- les plans
local PL = {}
local function plan(t0, f) table.insert(PL, {t = t0, f = f}) end
local RENARD_RUE = CFrame.new(R(-4, -150)) * CFrame.Angles(0, math.pi, 0)       -- le renard au bout de la rue, face au village
local DIX_RUE = CFrame.new(R(0, -175)) * CFrame.Angles(0, math.pi, 0)

E._ = {lum = lum, flou = flou, vit = vit, court = court, chute = chute, vue = vue, face = face, glisse = glisse, secousse = secousse,
	tete = tete, dos = dos, boule = boule, flammes = flammes, fumee = fumee, onde = onde, eclats = eclats, etincelles = etincelles,
	queues = queues, aura = aura, bouleBleue = bouleBleue, sceau = sceau, bebe = bebe, balancoire = balancoire, porte = porte,
	toitTombe = toitTombe, lune = lune, monstre = monstre, renardQueues = renardQueues, dixQueues = dixQueues, tour = tour,
	incendie = incendie, peau = peau, cacher = cacher, plan = plan, T = T, R = R, B = B, PIV = PIV, CL = CL, CIME = CIME,
	TOIT_KID = TOIT_KID, RENARD_RUE = RENARD_RUE, DIX_RUE = DIX_RUE, PORTE = PORTE, somme = somme, BRAS_CROISES = BRAS_CROISES,
	COURSE_NINJA = COURSE_NINJA, ORANGE = ORANGE, ORANGE_N = ORANGE_N, rnd = rnd, P = P, Kit = Kit, DEC = DEC, A = A, doux = doux, lerp = lerp, k01 = k01}
-- les plans sont dans C02Plans (corrigeables à part)
local okPlans, errPlans = pcall(function() require(SS.C02Plans:Clone())(E._) end)
E.erreurPlans = not okPlans and tostring(errPlans) or nil

-- ---------------------------------------------------------------- état et tournage
table.sort(PL, function(a, b) return a.t < b.t end)
function E.etat(t)
	local k = 1
	for i, p in ipairs(PL) do if t >= p.t then k = i end end
	local fin = PL[k + 1] and PL[k + 1].t or E.DUREE
	local d = t - PL[k].t
	restaurer()
	for _, e in pairs(MONS) do e.vu = false end
	P.debutImage()
	local cf, fov = PL[k].f(t, math.clamp(d / (fin - PL[k].t), 0, 1), d)
	P.finImage(); P.finProps(); rangerMonstres()
	Kit.camera(cf, fov)
	return k
end
function E.essai()
	local err = {}
	for i = 0, math.floor(E.DUREE * E.FPS), 5 do
		local ok, e = pcall(E.etat, i / E.FPS)
		if not ok then table.insert(err, i .. ":" .. tostring(e)); if #err > 5 then break end end
	end
	return #PL .. " plans, " .. #err .. " erreurs " .. table.concat(err, " | ")
end
function E.nImages() return math.ceil(E.DUREE * E.FPS) end
function E.tourner2(a, b, decalage, pause)
	Kit.arret = false
	task.spawn(function()
		for i = a, math.min(b, E.nImages() - 1) do
			if Kit.arret then break end
			E.etat(i / E.FPS)
			Kit.marqueur(i - (decalage or 0))
			task.wait(pause or 0.7)
		end
		Kit.marqueur(2047)
	end)
end
E.PLANS = PL
return E
