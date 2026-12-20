-- « Dans mon monde… » épisode 1 (One Piece, adaptation du script de yougplat, décision de Sacha du 22/11/2026).
-- Méthode animée validée (B01B) : tournage image par image à 30 i/s, personnages vivants, pouvoirs dessinés à chaque
-- image (pas de ParticleEmitter). Troupe : C01Troupe (visages v8 « op »), décors : ponton (x = 3000, sol y = 50,
-- mer y = 48), plage à côté, village méditerranéen OP_Village (rue x = 3800, sol y = 37,2, mairie au fond, toit
-- y = 66,4), monstre de C01Decors. Le héros (Luffy) est le narrateur en voix off : pas de lèvres sur sa voix.
-- Tournage : E.tourner2(0, 2046, 0, 0.7) dans t30/, puis E.tourner2(2047, fin, 2047, 0.7) dans t30b/.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.C01Donnees)
local DEC = require(SS.C01Decors)
local TR = require(SS.C01Troupe)
P.donnees(D)
for k, v in pairs(require(SS.KitV8)) do Kit.CALQUES[k] = v end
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
local DOCK, MER = 50, 48
local function Px(x, z) return V3(3000 + x, DOCK, z) end          -- ponton / plage
local VS = 37.2
local function Vx(x, z) return V3(3800 + x, VS, z) end            -- village
local TOIT = V3(3800, 66.4, -100)
local FONTAINE, PELOUSE, TONNEAU = Vx(0, -74), Vx(-9, -66), Vx(5.5, -44)

-- ---------------------------------------------------------------- distribution
local Props = workspace:FindFirstChild("Accessoires")
local A = P.Ac
local function installer()
	-- nettoyage : restes d'un chargement précédent (monstre, copies de têtes, pièces cachées)
	for _, c in ipairs(Props:GetChildren()) do
		if c.Name == "OP_Monstre" or c.Name:find("^Copie") then c:Destroy() end
	end
	for _, m in ipairs(A:GetChildren()) do
		if m.Name:find("^OP_") then
			for _, p in ipairs(m:GetDescendants()) do
				if p:IsA("BasePart") and p.Name ~= "Head" and p.Name ~= "HumanoidRootPart" then p.Transparency = 0 end
				if p:IsA("Decal") then p.Transparency = 0 end
			end
		end
	end
	if not A:FindFirstChild("OP_Heros") then TR.creer() end
	local ENFANTS = {
		OP_Enfant1 = {peau = C(198, 140, 105), torse = C(232, 96, 60), jambes = C(44, 52, 92), cheveux = 376548738, taille = 0.8},
		OP_Enfant2 = {peau = C(242, 205, 172), torse = C(80, 170, 110), jambes = C(60, 60, 70), cheveux = 6564177190, taille = 0.78},
	}
	for nom, f in pairs(ENFANTS) do
		if not A:FindFirstChild(nom) then Kit.acteur(nom, f); Kit.calques(A[nom], "op_normal", "op_sourire") end
	end
	-- décor fixe : plage à gauche du ponton, fond de la mer (visible quand la mer recule), bâtiment « MAIRIE »
	local f = workspace:FindFirstChild("OP_Ponton")
	local function fixe(nom, taille, cf, couleur, mat, forme)
		local p = f:FindFirstChild(nom) or Instance.new("Part")
		p.Name = nom; p.Anchored = true; p.CanCollide = false; p.Size = taille; p.CFrame = cf; p.Color = couleur
		p.Material = mat or Enum.Material.Sand; if forme then p.Shape = forme end
		p.TopSurface = Enum.SurfaceType.Smooth; p.Parent = f
		return p
	end
	fixe("Plage", V3(46, 4, 60), CFrame.new(2970, 48, -6), C(236, 214, 160))
	fixe("Fond", V3(300, 1, 300), CFrame.new(3000, 43.5, -150), C(210, 190, 140))
	local v = workspace:FindFirstChild("OP_Village")
	if v and not v:FindFirstChild("EnseigneMairie") then
		P.panneau("EnseigneMairie", CFrame.lookAt(Vx(0, -86.6) + V3(0, 14, 0), Vx(0, 0) + V3(0, 14, 0)), V3(12, 2.4, 0.3), "MAIRIE", C(248, 244, 234), C(40, 40, 50))
		Props.EnseigneMairie.Parent = v
	end
end
installer()

-- ---------------------------------------------------------------- état restauré à chaque image
local ORIG = {}           -- [instance] = {propriété = valeur d'origine}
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
--- cache ou montre des pièces d'un acteur (bras, chapeau…)
local function cacher(nom, motif)
	for _, p in ipairs(A[nom]:GetDescendants()) do
		if p:IsA("BasePart") and p.Name:find(motif) then regle(p, "Transparency", 1) end
	end
end
local function chapeau(nom, on)
	if on then return end
	for _, a in ipairs(A[nom]:GetChildren()) do
		if a:IsA("Accessory") and a.AccessoryType == Enum.AccessoryType.Hat then regle(a.Handle, "Transparency", 1) end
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

-- ---------------------------------------------------------------- aides d'animation
local function lum(nom)
	-- lumière relevée sur la vidéo de référence : soleil chaud et fort, exposition haute, halo marqué sur les blancs,
	-- voile doré, fond flou ; le « soir » est une fin d'après-midi dorée (pas un crépuscule)
	P.lumiere("jour")
	local soir = nom == "soir"
	L.ClockTime = soir and 16.6 or 15.2
	L.Brightness = 3.4; L.ExposureCompensation = soir and 0.25 or 0.2
	L.OutdoorAmbient = soir and C(195, 155, 120) or C(185, 162, 135); L.Ambient = C(120, 104, 90)
	L.EnvironmentDiffuseScale = 1; L.EnvironmentSpecularScale = 0.5; L.ShadowSoftness = 0.5
	L.ColorCorrection.TintColor = soir and C(255, 208, 160) or C(255, 228, 190)
	L.ColorCorrection.Saturation = 0.3; L.ColorCorrection.Contrast = 0.15; L.ColorCorrection.Brightness = 0.02
	L.Bloom.Intensity = 0.8; L.Bloom.Size = 40; L.Bloom.Threshold = 0.95
	L.SunRays.Enabled = true; L.SunRays.Intensity = 0.06; L.SunRays.Spread = 0.7
	local at = L.Atmosphere
	at.Density = 0.28; at.Offset = 0.1; at.Haze = 0.9; at.Glare = 0.6
	at.Color = soir and C(255, 210, 170) or C(255, 228, 196); at.Decay = C(255, 190, 140)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = 18; d.InFocusRadius = 12; d.FarIntensity = 0.28; d.NearIntensity = 0
end
local function flou(dist)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 5; d.FarIntensity = 0.3; d.NearIntensity = 0
end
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
-- bouches de la parole (visages op) par locuteur
local PAROLE = {capitaine = {"op_dents", "op_grand_o", "op_o"}, sable = {"op_smirk", "op_pointues", "op_grand_o"}, mere = {"op_sourire", "op_grand_o", "op_o"}}
local function levres(qui, t, fermee)
	local e = P.energie(qui, t)
	if e < 0.12 then return fermee end
	local b = PAROLE[qui]
	if e < 0.4 then return "op_o" end
	return (math.floor(t * 9) % 3 == 2) and b[3] or b[2]
end
--- personnage vivant ; o = {g, a, yeux, bouche, extra, voix, ampl, chapeau (false = sans), sansBras}
local function vit(nom, pos, lacet, t, o)
	o = o or {}
	local a = somme(gestes(o.g), P.vie(t, graine(nom), o.ampl or 1, o.voix), o.a or {})
	P.poser(nom, o.racine or P.racine(pos, lacet), a)
	local f = TR.FICHES[nom]
	local yeux = o.yeux or (f and f.visage[1]) or "op_normal"
	if not o.ouverts and Kit.cligne(t, graine(nom)) then yeux = "op_fermes" end
	local b = o.bouche or (f and f.visage[2]) or "op_sourire"
	if o.voix then b = levres(o.voix, t, b) end
	local extra = o.extra
	if extra == nil and f then extra = f.visage[3] end
	P.visage(nom, yeux, b, extra or nil)
	if o.chapeau == false then chapeau(nom, false) end
	if o.sansBras then cacher(nom, "^LeftUpperArm"); cacher(nom, "^LeftLowerArm"); cacher(nom, "^LeftHand") end
end
--- chute : k = 0 debout → 1 à plat (en avant, autour des pieds)
local function chute(nom, pos, lacet, k, t, yeux, b)
	local rac = CFrame.new(pos) * CFrame.Angles(0, math.rad(lacet), 0) * CFrame.Angles(math.rad(-88 * k), 0, 0)
	P.poser(nom, rac, somme(P.vie(t, graine(nom), 0.4), {RightShoulder = {0, 0, 40 * k}, LeftShoulder = {0, 0, -40 * k}}))
	local f = TR.FICHES[nom]
	P.visage(nom, yeux or "op_surpris", b or "op_grand_o", f and f.visage[3])
end
local function vue(pos, cible) return CFrame.lookAt(pos, cible) end
local function face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.4) end
local function glisse(a, b, k) return a:Lerp(b, doux(math.clamp(k, 0, 1))) end
local function secousse(cf, t, a) return cf * CFrame.new(math.noise(t * 17, 1) * a, math.noise(t * 19, 2) * a, 0) * CFrame.Angles(0, 0, math.noise(t * 13, 3) * a * 0.05) end
local function tete(nom) return Kit.tete(A[nom]).Position end

-- ---------------------------------------------------------------- effets dessinés
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end
local function boule(nom, pos, s, couleur, transp, mat)
	local b = P.bloc(nom, CFrame.new(pos), V3(s, s, s), couleur, mat or Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	b.Transparency = transp or 0
	return b
end
--- fumée : boules blanches qui montent autour d'un centre
local function fumee(nom, centre, n, r, t, haut, couleur, transp)
	for i = 1, n do
		local u = (t * 0.45 + rnd(i, 1)) % 1
		local a = rnd(i, 2) * math.pi * 2 + t * 0.6
		local rr = r * (0.4 + 0.6 * rnd(i, 3)) * (0.7 + u * 0.6)
		boule(nom .. i, centre + V3(math.cos(a) * rr, u * (haut or 3), math.sin(a) * rr), (0.6 + rnd(i, 4) * 0.9) * (0.6 + u * 0.7), couleur or C(245, 245, 248), (transp or 0.2) + u * 0.6)
	end
end
--- tourbillon de sable
local function tourbillon(nom, centre, n, r, t, h)
	for i = 1, n do
		local u = i / n
		local a = u * math.pi * 6 + t * 3
		local rr = r * (0.3 + 0.7 * u)
		local s = 0.18 + rnd(i, 1) * 0.28
		P.bloc(nom .. i, CFrame.new(centre + V3(math.cos(a) * rr, u * (h or r * 2), math.sin(a) * rr)) * CFrame.Angles(i, i * 2 + t, 0), V3(s, s, s), (i % 3 == 0) and C(196, 150, 80) or C(222, 186, 112))
	end
end
local function bulles(nom, centre, n, t)
	for i = 1, n do
		local u = (t * 0.9 + rnd(i, 1)) % 1
		boule(nom .. i, centre + V3((rnd(i, 2) - 0.5) * 2, u * 3.5, (rnd(i, 3) - 0.5) * 2), 0.25 + rnd(i, 4) * 0.35, C(235, 250, 255), 0.25 + u * 0.6)
	end
end
--- éclaboussure : gouttes projetées puis retombées (k de 0 à 1)
local function plouf(nom, centre, k, ampleur)
	if k <= 0 or k >= 1 then return end
	ampleur = ampleur or 1
	for i = 1, 14 do
		local a = i / 14 * math.pi * 2
		local v = (2.2 + rnd(i, 1) * 2) * ampleur
		local p = centre + V3(math.cos(a) * v * k * 0.8, v * 2.2 * k - 9 * k * k * ampleur, math.sin(a) * v * k * 0.8)
		boule(nom .. i, p, (0.35 + rnd(i, 2) * 0.35) * ampleur, C(220, 245, 255), 0.15 + 0.6 * k)
	end
end
local function pluie(nom, centre, n, largeur, hauteur, t, couleur, taille, vitesse)
	for i = 1, n do
		local x, z = (rnd(i, 1) * 2 - 1) * largeur, (rnd(i, 2) * 2 - 1) * largeur
		local y = hauteur - ((t * vitesse * (0.7 + rnd(i, 3) * 0.6) + rnd(i, 4) * hauteur) % hauteur)
		local b = P.bloc(nom .. i, CFrame.new(centre + V3(x, y, z)), taille, couleur, Enum.Material.Glass)
		b.Transparency = 0.3
	end
end
local function onde(nom, centre, k, rmax, couleur, vers)
	local r = math.max(0.1, rmax * k)
	local cf = vers and (CFrame.lookAt(centre, vers) * CFrame.Angles(0, math.rad(90), 0)) or (CFrame.new(centre) * CFrame.Angles(0, 0, math.rad(90)))
	local p = P.bloc(nom, cf, V3(0.15, r * 2, r * 2), couleur, Enum.Material.Neon, Enum.PartType.Cylinder)
	p.Transparency = 0.35 + 0.65 * k
end
local function eclats(nom, centre, n, rayon, t, couleur, taille)
	for i = 1, n do
		local a = rnd(i, 1) * math.pi * 2 + t * (0.8 + rnd(i, 2))
		local r = rayon * (0.55 + 0.45 * rnd(i, 4))
		local h = (rnd(i, 3) * 2 - 1) * rayon * 0.7
		local s = taille * (0.6 + 0.8 * rnd(i, 5)) * (0.55 + 0.45 * math.abs(math.sin(t * 5 + i)))
		P.bloc(nom .. i, CFrame.new(centre + V3(math.cos(a) * r, h, math.sin(a) * r)) * CFrame.Angles(t * 3 + i, t * 2 + i, 0), V3(s, s, s), couleur, Enum.Material.Neon)
	end
end
local function texte(nom, pos, cam, taille, mot, fond, encre)
	P.panneau(nom, CFrame.lookAt(pos, cam), taille, mot, fond or C(255, 214, 40), encre or C(30, 30, 40))
end
--- fruit du démon : boule + anneaux en spirale + queue (s = taille)
local function fruit(nom, pos, s, couleur, clair)
	local R = 0.8 * s
	boule(nom .. "Boule", pos, 2 * R, couleur)
	-- spirales en relief (le signe du fruit) : petites boules claires posées sur la surface le long de dix spirales
	local DIRS = {V3(0, 0, 1), V3(0.87, 0.2, 0.45), V3(-0.87, 0.2, 0.45), V3(0.5, 0.75, -0.3), V3(-0.5, 0.75, -0.3),
		V3(0.6, -0.6, 0.5), V3(-0.6, -0.6, 0.5), V3(0, -0.3, -1), V3(0.9, -0.1, -0.4), V3(-0.9, -0.1, -0.4)}
	for j, d0 in ipairs(DIRS) do
		local d = d0.Unit
		local u = d:Cross(math.abs(d.Y) < 0.9 and V3(0, 1, 0) or V3(1, 0, 0)).Unit
		local v = d:Cross(u)
		for i = 0, 9 do
			local th, r = i * 0.75, 0.05 + 0.033 * i
			local q = (d + (u * math.cos(th) + v * math.sin(th)) * r).Unit
			boule(nom .. "S" .. j .. "_" .. i, pos + q * R, (0.12 + 0.012 * i) * s, clair)
		end
	end
	P.bloc(nom .. "Queue", CFrame.new(pos + V3(0.08 * s, R + 0.22 * s, 0)) * CFrame.Angles(0, 0, math.rad(-25)), V3(0.12 * s, 0.45 * s, 0.12 * s), C(95, 70, 40))
	P.bloc(nom .. "Feuille", CFrame.new(pos + V3(-0.22 * s, R + 0.15 * s, 0)) * CFrame.Angles(0, 0, math.rad(30)), V3(0.45 * s, 0.06 * s, 0.25 * s), C(70, 150, 60))
end
local VIOLET, VIOLET_C = C(150, 70, 200), C(205, 160, 240)
local VERT, VERT_C = C(110, 190, 70), C(190, 235, 150)
--- bras qui s'étire : bloc de peau de l'épaule droite jusqu'à `fin`, poing au bout ; le vrai bras est caché
local function brasLong(nom, fin, poing)
	local m = A[nom]
	local ep = m.RightUpperArm.Position + m.RightUpperArm.CFrame.UpVector * 0.4
	cacher(nom, "^Right[ULH].*Arm"); cacher(nom, "^RightHand")
	local dir = fin - ep
	local l = dir.Magnitude
	local f = TR.FICHES[nom]
	P.bloc(nom .. "BrasLong", CFrame.lookAt(ep + dir / 2, fin), V3(0.75, 0.75, l), f.peau)
	P.bloc(nom .. "Manche", CFrame.lookAt(ep + dir.Unit * 0.5, fin), V3(0.95, 0.95, 1.1), C(24, 24, 28))
	local s = poing or 1.2
	P.bloc(nom .. "Poing", CFrame.lookAt(fin, fin + dir), V3(s, s, s), f.peau)
end
--- tête déportée au bout d'un long cou de girafe (on cache la vraie tête et on en pose une copie plus haut)
local COPIES = {}
local function couGirafe(nom, h, penche)
	local m = A[nom]
	local head = m.Head
	local c = COPIES[nom]
	if not c then
		c = {}
		local liste = {m.Head.TeteClassique}
		for _, a in ipairs(m:GetChildren()) do if a:IsA("Accessory") then table.insert(liste, a.Handle) end end
		for i, p in ipairs(liste) do
			local k = p:Clone()
			for _, d in ipairs(k:GetChildren()) do if d:IsA("Weld") or d:IsA("WeldConstraint") or d:IsA("Attachment") then d:Destroy() end end
			k.Name = "Copie" .. nom .. i; k.Anchored = true; k.CanCollide = false; k.Parent = Props
			table.insert(c, {k, head.CFrame:ToObjectSpace(p.CFrame), p})
		end
		COPIES[nom] = c
	end
	local cou0 = m.UpperTorso.CFrame * CFrame.new(0, 1, 0)
	local cible = cou0 * CFrame.Angles(math.rad(penche or 0), 0, 0) * CFrame.new(0, h, 0)
	local cfH = cible * cou0:ToObjectSpace(head.CFrame)
	for _, e in ipairs(c) do
		local k, off, orig = e[1], e[2], e[3]
		k.CFrame = cfH * off
		regle(orig, "Transparency", 1)
		for _, d in ipairs(orig:GetChildren()) do if d:IsA("Decal") then regle(d, "Transparency", 1) end end
		k.Transparency = (orig.Name == "Head") and 1 or 0
		for _, d in ipairs(k:GetChildren()) do
			if d:IsA("Decal") then
				local src = orig:FindFirstChild(d.Name)
				if src then d.Texture = src.Texture end
				d.Transparency = 0
			end
		end
		P.props[k.Name] = true
	end
	-- le cou, tacheté
	local base, haut = cou0.Position, cible.Position
	local dir = haut - base
	P.bloc("Cou" .. nom, CFrame.lookAt(base + dir / 2, haut), V3(0.8, 0.8, dir.Magnitude), C(242, 198, 90))
	for i = 1, math.floor(h / 1.2) do
		local p = base + dir * (i / (h / 1.2 + 1))
		P.bloc("Tache" .. nom .. i, CFrame.lookAt(p, haut) * CFrame.new((i % 2 == 0) and 0.36 or -0.36, 0, 0), V3(0.12, 0.45, 0.5), C(160, 96, 40))
	end
end
--- morceaux volants du facteur (bras, mains, sacoche) qui filent vers des points
local function morceaux(nom, depart, cibles, k, t)
	cacher(nom, "Arm"); cacher(nom, "Hand$")
	for i, c in ipairs(cibles) do
		local kk = doux(math.clamp(k * 1.3 - i * 0.05, 0, 1))
		local p = depart:Lerp(c, kk) + V3(0, math.sin(kk * math.pi) * 2.5, 0)
		P.bloc("Morceau" .. i, CFrame.new(p) * CFrame.Angles(t * 4 + i, t * 3, 0), V3(0.8, 1.8, 0.8), C(34, 58, 120))
		P.bloc("Lettre" .. i, CFrame.new(p + V3(0, -1.1, 0)) * CFrame.Angles(0, t * 2 + i, 0), V3(0.9, 0.6, 0.06), C(250, 250, 245))
	end
end
--- raisins secs : petites boules brunes qui tombent
local function raisins(nom, centre, n, k)
	for i = 1, n do
		local p = centre + V3((rnd(i, 1) - 0.5) * 5, 3 - 4 * k * (0.6 + rnd(i, 2) * 0.5), (rnd(i, 3) - 0.5) * 3)
		boule(nom .. i, V3(p.X, math.max(p.Y, VS + 0.15), p.Z), 0.3, C(92, 52, 40))
	end
end
local function tasDeSable(nom, pos, k)
	for i = 1, 4 do
		local s = (4.2 - i * 0.9) * k
		if s > 0.05 then P.bloc(nom .. i, CFrame.new(pos + V3(0, (i - 0.5) * 0.7 * k, 0)) * CFrame.Angles(0, i * 0.7, 0), V3(s, 0.8 * k, s), C(222, 186, 112), Enum.Material.Sand) end
	end
end

-- ---------------------------------------------------------------- décors animés
local function tonneau(eau)
	P.bloc("Tonneau", CFrame.new(TONNEAU + V3(0, 1.6, 0)), V3(3.2, 3.2, 3.2), C(130, 78, 40), Enum.Material.Wood, Enum.PartType.Cylinder).CFrame = CFrame.new(TONNEAU + V3(0, 1.6, 0)) * CFrame.Angles(0, 0, math.rad(90))
	for i, y in ipairs({0.5, 2.7}) do
		P.bloc("Cercle" .. i, CFrame.new(TONNEAU + V3(0, y, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.25, 3.35, 3.35), C(60, 60, 64), Enum.Material.Metal, Enum.PartType.Cylinder)
	end
	if eau ~= false then P.bloc("EauTonneau", CFrame.new(TONNEAU + V3(0, 3.05, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.12, 2.9, 2.9), C(80, 180, 230), Enum.Material.Glass, Enum.PartType.Cylinder) end
end
local function fontaine(eau)
	P.bloc("Bassin", CFrame.new(FONTAINE + V3(0, 0.6, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(1.2, 8, 8), C(196, 188, 176), Enum.Material.Concrete, Enum.PartType.Cylinder)
	P.bloc("Colonne", CFrame.new(FONTAINE + V3(0, 2.4, 0)), V3(1.2, 3.6, 1.2), C(196, 188, 176), Enum.Material.Concrete)
	P.bloc("Vasque", CFrame.new(FONTAINE + V3(0, 4.3, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.5, 3, 3), C(196, 188, 176), Enum.Material.Concrete, Enum.PartType.Cylinder)
	if eau and eau > 0 then
		P.bloc("EauBassin", CFrame.new(FONTAINE + V3(0, 0.75 + 0.4 * eau, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.15, 7.2, 7.2), C(90, 190, 235), Enum.Material.Glass, Enum.PartType.Cylinder)
		P.bloc("Jet", CFrame.new(FONTAINE + V3(0, 4.6 + 0.8 * eau, 0)), V3(0.5, 1.6 * eau, 0.5), C(170, 225, 255), Enum.Material.Neon)
	end
end
local function pelouse(k) -- k = 0 verte, 1 sèche
	P.bloc("Pelouse", CFrame.new(PELOUSE + V3(0, 0.1, 0)), V3(7, 0.25, 7), C(90, 170, 70):Lerp(C(176, 140, 80), k), Enum.Material.Grass)
	for i = 1, 6 do
		local p = PELOUSE + V3((rnd(i, 1) - 0.5) * 5.5, 0.6, (rnd(i, 2) - 0.5) * 5.5)
		P.bloc("Fleur" .. i, CFrame.new(p) * CFrame.Angles(math.rad(70 * k), 0, 0), V3(0.3, 1.0 - 0.4 * k, 0.3), C(70, 160, 60):Lerp(C(150, 110, 60), k))
		boule("Petale" .. i, p + V3(0, 0.55 - 0.4 * k, 0.3 * k), 0.45 - 0.2 * k, C(240, 70, 80):Lerp(C(120, 80, 50), k))
	end
end
local function mer(dy) if dy ~= 0 then local m = workspace.OP_Ponton.Mer; regle(m, "CFrame", m.CFrame + V3(0, dy, 0)) end end
local function bateau()
	local b = Px(9, -24)
	P.bloc("Coque", CFrame.new(b + V3(0, -1.2, 0)), V3(6, 3, 15), C(122, 72, 38), Enum.Material.WoodPlanks)
	P.bloc("Mat", CFrame.new(b + V3(0, 6, 0)), V3(0.5, 12, 0.5), C(90, 56, 30), Enum.Material.Wood)
	P.bloc("Voile", CFrame.new(b + V3(0, 7.5, 0.4)), V3(7, 6, 0.15), C(246, 242, 230), Enum.Material.Fabric)
	P.bloc("Drapeau", CFrame.new(b + V3(0, 7.5, 0.6)) * CFrame.Angles(0, math.rad(90), 0) * CFrame.Angles(0, 0, math.rad(90)), V3(0.05, 2.6, 2.6), C(20, 20, 24), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
end
local RADEAU = V3(3000, MER, -64)
local function radeau(t)
	local hz = math.sin(t * 1.6) * 0.12
	P.bloc("Radeau", CFrame.new(RADEAU + V3(0, 0.3 + hz, 0)), V3(12, 0.8, 9), C(150, 98, 52), Enum.Material.WoodPlanks)
	P.bloc("MatR", CFrame.new(RADEAU + V3(-4.5, 5, -3)), V3(0.4, 9.5, 0.4), C(100, 62, 32), Enum.Material.Wood)
	P.bloc("VoileR", CFrame.new(RADEAU + V3(-4.5, 6.5, -2.6)), V3(4.5, 4.5, 0.12), C(246, 240, 226), Enum.Material.Fabric)
	return hz
end
-- monstre marin (créé une fois, posé à chaque image)
local MON
local function monstre(base, gueule)
	if not MON then
		local m = DEC.monstre(CFrame.new(0, -600, 0), Props)
		local b0 = CFrame.new(0, -600, 0)
		MON = {m = m, parts = {}, piv = b0:ToObjectSpace(m:GetAttribute("Pivot")), jaw = {}}
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") then
				if p.Parent.Name == "Machoire" then table.insert(MON.jaw, {p, p:GetAttribute("Repos")})
				else table.insert(MON.parts, {p, b0:ToObjectSpace(p.CFrame)}) end
			end
		end
	end
	for _, e in ipairs(MON.parts) do e[1].CFrame = base * e[2] end
	local rot = base * MON.piv * CFrame.Angles(math.rad(-38 * gueule), 0, 0)
	for _, e in ipairs(MON.jaw) do e[1].CFrame = rot * e[2] end
	MON.vu = true
end
local function rangerMonstre() if MON and not MON.vu then for _, e in ipairs(MON.parts) do e[1].CFrame = CFrame.new(0, -600, 0) * e[2] end; for _, e in ipairs(MON.jaw) do e[1].CFrame = CFrame.new(0, -600, 0) end end end

-- ---------------------------------------------------------------- les plans
local PL = {}
local function plan(t0, f) table.insert(PL, {t = t0, f = f}) end
local LUF, SHA, CRO, MER_, FAC, VOI = "OP_Heros", "OP_Shanks", "OP_Crocodile", "OP_Mere", "OP_Facteur", "OP_Voisin"
local E1, E2 = "OP_Enfant1", "OP_Enfant2"

-- 1. Dans mon monde, pour tes dix ans, la mer t'apporte un fruit.
plan(0, function(t, k, d)
	lum()
	vit(LUF, Px(0, -19), 180, t, {yeux = "op_rire", bouche = "op_sourire"})
	local p = Px(0, -27) + V3(lerp(3.6, 2.5, doux(k)), MER - DOCK + 1.1 + math.sin(t * 3) * 0.15, lerp(-10, 0, doux(k)))
	fruit("Fruit", p, 1.7, VIOLET, VIOLET_C)
	texte("Dix", Px(-0.2, -20) + V3(0, 6.75 + math.sin(t * 2) * 0.2, 0), Px(1, -8) + V3(0, 6, 0), V3(2.4, 1.5, 0.1), "10 ANS", C(255, 205, 50))
	return glisse(vue(Px(1.9, -9) + V3(0, 4.6, 0), Px(0.8, -21) + V3(0, 3.0, 0)), vue(Px(1.7, -12.5) + V3(0, 4.3, 0), Px(0.8, -21) + V3(0, 3.2, 0)), k), 54
end)
-- 2. Il est couvert de spirales, et il a le goût de vieille chaussette.
plan(T(2), function(t, k, d)
	lum(); flou(4)
	local dego = d > 1.1
	vit(LUF, Px(0, -16), 0, t, {g = {"main_tendue"}, yeux = dego and "op_inquiet" or "op_normal", bouche = dego and "op_inquiet" or "op_o"})
	local m = A[LUF]
	local r = m.HumanoidRootPart.CFrame
	fruit("Fruit", tete(LUF) + r.LookVector * 1.5 + r.RightVector * 0.75 - V3(0, 0.75, 0), 0.6, VERT, VERT_C)
	if dego then fumee("Odeur", m.RightHand.Position + V3(0, 1.2, 0), 5, 0.6, t, 2, C(170, 200, 120), 0.45) end
	return face(LUF, lerp(4.6, 3.6, doux(k)), 0.1, 0.8, -0.8), 48
end)
-- 3. Tu le manges, tu as un pouvoir. Pour toujours.
plan(T(3), function(t, k, d)
	lum(); flou(5)
	vit(LUF, Px(0, -16), 0, t, {g = {"bras_leves"}, yeux = "op_surpris", bouche = "op_grand_o", ouverts = true})
	eclats("Pouvoir", tete(LUF) + V3(0, -1.5, 0), 16, 2.4, t, C(255, 214, 60), 0.25)
	onde("OndePouvoir", tete(LUF) + V3(0, -1.5, 0), k01(d, 0, 1.2), 5, C(255, 230, 120), Px(0, 0))
	return face(LUF, lerp(7, 6, doux(k)), 0.5, 0, -1), 52
end)
-- 4. Ma mère se transforme en fumée.
plan(T(4), function(t, k, d)
	lum(); flou(5)
	vit(MER_, Px(-30, -8), 20, t, {yeux = "op_sourcil", bouche = "op_smirk"})
	cacher(MER_, "Leg"); cacher(MER_, "Foot")
	fumee("FumeeMere", Px(-30, -8) + V3(0, 0, 0), 16, 1.6, t, 3.2)
	return face(MER_, lerp(7, 6, doux(k)), 0, 0, -1.2), 50
end)
-- 5. Le facteur se découpe en morceaux volants pour livrer six maisons à la fois.
plan(T(5), function(t, k, d)
	lum()
	vit(FAC, Vx(0, 6), 180, t, {yeux = "op_malin", bouche = "op_dents"})
	local cibles = {Vx(-9, 0), Vx(9, 0), Vx(-9, -12), Vx(9, -12), Vx(-9, -24), Vx(9, -24)}
	for i, c in ipairs(cibles) do cibles[i] = c + V3(0, 4, 0) end
	morceaux(FAC, tete(FAC) + V3(0, -1.5, 0), cibles, k01(d, 0.2, 2.1), t)
	return glisse(vue(Vx(0, 22) + V3(0, 6, 0), Vx(0, 0) + V3(0, 4, 0)), vue(Vx(0, 17) + V3(0, 7, 0), Vx(0, -6) + V3(0, 4, 0)), k), 56
end)
-- 6. Le cou du voisin s'allonge tellement qu'il est devenu une girafe.
plan(T(6), function(t, k, d)
	lum()
	vit(VOI, Vx(-3, -8), 160, t, {yeux = "op_normal", bouche = "op_ligne"})
	couGirafe(VOI, lerp(0.3, 9, doux(k01(d, 0.1, 1.8))), 0)
	return vue(Vx(4, 6) + V3(0, 2.5, 0), Vx(-3, -8) + V3(0, 7.5, 0)), 58
end)
-- 7. Mais il y a un piège.
plan(T(7), function(t, k, d)
	lum(); flou(3.6)
	vit(LUF, Px(0, -16), 0, t, {yeux = "op_un", bouche = "op_ligne", ampl = 0.4})
	return face(LUF, lerp(4, 3.2, doux(k)), 0.15, 0, -0.5), 46
end)
-- 8. Une fois que tu en as mangé un, la mer te déteste.  9. Tu touches l'eau profonde, tu coules comme une pierre.
plan(T(8), function(t, k, d)
	lum()
	vit(VOI, Px(1.5, -21), 0, t, {yeux = "op_peur", bouche = "op_grand_o", ouverts = true, g = {"bras_leves"}})
	return glisse(vue(Px(-6, -10) + V3(0, 4, 0), Px(1.5, -22) + V3(0, 2, 0)), vue(Px(-4, -13) + V3(0, 3.5, 0), Px(1.5, -22) + V3(0, 2, 0)), k), 52
end)
plan(T(9), function(t, k, d)
	lum()
	local y = lerp(MER - 1.5, MER - 8, doux(k01(d, 0, 1.4)))
	vit(VOI, V3(3001.5, y, -25), 0, t, {yeux = "op_peur", bouche = "op_o", ouverts = true, g = {"bras_leves"}})
	bulles("Bulles", V3(3001.5, MER - 3, -25), 12, t)
	plouf("Plouf", V3(3001.5, MER, -25), k01(d, 0, 0.8), 0.9)
	return vue(Px(-3, -17) + V3(0, 1.5, 0), V3(3001.5, MER - 1, -25)), 54
end)
-- 10. C'est pour ça que personne ne sait nager dans ma ville.  11. Personne.
plan(T(10), function(t, k, d)
	lum()
	texte("Baignade", Px(-24, -28) + V3(0, 7.4, 0), Px(-24, 0) + V3(0, 6, 0), V3(5.5, 2, 0.2), "BAIGNADE\nINTERDITE", C(250, 250, 245), C(210, 30, 30))
	P.bloc("Poteau", CFrame.new(Px(-24, -28.3) + V3(0, 3.2, 0)), V3(0.35, 6.4, 0.35), C(110, 70, 40), Enum.Material.Wood)
	vit(MER_, Px(-28, -22), 170, t, {yeux = "op_sourcil", bouche = "op_ligne"})
	vit(FAC, Px(-24, -21), 180, t, {yeux = "op_malin", bouche = "op_dents"})
	vit(VOI, Px(-20, -22), 190, t, {yeux = "op_normal", bouche = "op_ligne"})
	return glisse(vue(Px(-24, -4) + V3(0, 5, 0), Px(-24, -24) + V3(0, 3, 0)), vue(Px(-24, -9) + V3(0, 4.5, 0), Px(-24, -24) + V3(0, 3, 0)), k), 54
end)
plan(T(11), function(t, k, d)
	lum(); flou(4)
	vit(FAC, Px(-24, -21), 180, t, {yeux = "op_un", bouche = "op_ligne", a = {Neck = {0, math.sin(d * 9) * 18, 0}}})
	return face(FAC, 4, 0.2, 0, -0.5), 46
end)
-- 12. Quand j'avais sept ans, un homme aux cheveux rouges est arrivé au port.
plan(T(12), function(t, k, d)
	lum("soir")
	bateau()
	local z = lerp(-21, -12, doux(k))
	vit(SHA, Px(3, z), 180, t, {a = Kit.marche(t, 22), yeux = "op_rire", bouche = "op_dents"})
	vit(LUF, Px(-2.5, -4), 160, t, {chapeau = false, yeux = "op_surpris", bouche = "op_o"})
	return glisse(vue(Px(-5, 4) + V3(0, 3.5, 0), Px(2, -16) + V3(0, 4, 0)), vue(Px(-4, 2) + V3(0, 3.2, 0), Px(2, -12) + V3(0, 4.2, 0)), k), 52
end)
-- 13. Il riait fort, et il me laissait porter son chapeau de paille.
plan(T(13), function(t, k, d)
	lum("soir"); flou(6)
	bateau()
	local rire = math.abs(math.sin(d * 7)) * 8
	vit(SHA, Px(1.6, -6), 200, t, {chapeau = false, yeux = "op_rire", bouche = "op_dents", a = {Neck = {-12 - rire, 0, 0}, Waist = {-rire * 0.4, 0, 0}}})
	vit(LUF, Px(-1.6, -4.5), 150, t, {yeux = "op_rire", bouche = "op_sourire"})
	return glisse(vue(Px(1.0, 3) + V3(0, 3.8, 0), Px(1.2, -6) + V3(0, 3.6, 0)), vue(Px(1.1, 0.5) + V3(0, 3.8, 0), Px(1.2, -6) + V3(0, 3.8, 0)), k), 50
end)
-- 14. Un jour, je suis tombé du ponton. (puis) Un monstre marin gros comme un bus a foncé sur moi.
plan(T(14), function(t, k, d)
	lum("soir")
	local kc = doux(k01(d, 0.2, 1.1))
	local p = Px(0, -22) + V3(0, 0, -kc * 2.5) + V3(0, math.sin(kc * math.pi) * 1.2 - kc * 4, 0)
	chute(LUF, p, 0, kc * 0.9, t, "op_surpris", "op_grand_o")
	chapeau(LUF, false)
	plouf("Plouf", V3(3000, MER, -25), k01(d, 1.0, 1.7), 1)
	return vue(Px(4, -12) + V3(0, 4, 0), Px(0, -23) + V3(0, -0.5, 0)), 54
end)
plan(T(14) + 1.75, function(t, k, d)
	lum("soir")
	local base = CFrame.new(3000, lerp(44, 51, doux(k01(d, 0, 0.9))), lerp(-42, -32, doux(k))) * CFrame.Angles(0, math.pi, 0)
	monstre(base, 0.5 + 0.4 * math.abs(math.sin(d * 3)))
	vit(LUF, V3(3000, MER - 2.6, -27.5), 180, t, {chapeau = false, yeux = "op_peur", bouche = "op_grand_o", ouverts = true, g = {"bras_leves"}})
	plouf("Vague", V3(3000, MER, -30), k01(d, 0, 0.9), 1.6)
	return secousse(vue(Px(3, -15) + V3(0, 4.2, 0), V3(3000, 49.5, -29)), t, 0.25), 60
end)
-- 15. Il a plongé et il m'a sorti de l'eau. (puis) Il y a laissé son bras.
plan(T(15), function(t, k, d)
	lum("soir")
	monstre(CFrame.new(3000, 49, -36) * CFrame.Angles(0, math.pi, 0), 0.3)
	vit(SHA, V3(3001, MER - 2.2, -27.5), 180, t, {chapeau = false, yeux = "op_colere", bouche = "op_ligne", g = {"montre"}})
	vit(LUF, V3(2998.8, MER - 2.0, -26.7), 150, t, {chapeau = false, yeux = "op_peur", bouche = "op_o", ouverts = true})
	plouf("Plouf", V3(3001, MER, -27.5), k01(d, 0, 0.8), 1.2)
	return vue(Px(5, -16) + V3(0, 3.8, 0), V3(3000, MER + 0.5, -28)), 56
end)
plan(T(15) + 1.3, function(t, k, d)
	lum("soir"); flou(5)
	vit(SHA, Px(1.2, -12), 200, t, {chapeau = true, sansBras = true, yeux = "op_fermes", bouche = "op_sourire", ampl = 0.5})
	vit(LUF, Px(-1.4, -10.5), 150, t, {chapeau = false, yeux = "op_inquiet", bouche = "op_inquiet"})
	return glisse(face(SHA, 6.5, 0.4, -1.5, -1.2), face(SHA, 5.2, 0.3, -1.2, -1.2), k), 50
end)
-- 16. Il a juste souri, et il a posé le chapeau sur ma tête.
plan(T(16), function(t, k, d)
	lum("soir"); flou(4.5)
	local pose = doux(k01(d, 0.5, 1.6))
	vit(SHA, Px(1.2, -12), 200, t, {chapeau = false, sansBras = true, yeux = "op_fermes", bouche = "op_sourire", g = {"main_tendue"}})
	vit(LUF, Px(-1.4, -10.5), 150, t, {chapeau = pose > 0.98, yeux = "op_inquiet", bouche = "op_inquiet"})
	if pose <= 0.98 then
		local h = tete(LUF) + V3(0, 1.0, 0)
		local depart = A[SHA].RightHand.Position + V3(0, 0.6, 0)
		P.bloc("ChapeauVol", CFrame.new(depart:Lerp(h, pose)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.25, 3, 3), C(226, 180, 90), Enum.Material.Fabric, Enum.PartType.Cylinder)
		P.bloc("ChapeauVolRuban", CFrame.new(depart:Lerp(h, pose) + V3(0, 0.25, 0)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.4, 1.7, 1.7), C(200, 30, 36), Enum.Material.Fabric, Enum.PartType.Cylinder)
	end
	for i = 1, 3 do
		local u = (t * 1.4 + i / 3) % 1
		local s = (i % 2 == 0) and 1 or -1
		boule("Larme" .. i, tete(LUF) + A[LUF].Head.CFrame.LookVector * 0.62 + A[LUF].Head.CFrame.RightVector * 0.32 * s + V3(0, -0.1 - u * 1.2, 0), 0.18, C(120, 200, 255), 0.1)
	end
	return vue(Px(-2, -3.5) + V3(0, 4, 0), Px(0, -11.5) + V3(0, 3.6, 0)), 46
end)
-- 17. « Tu me le rendras quand tu seras un grand capitaine. »
plan(T(17), function(t, k, d)
	lum("soir"); flou(3.8)
	vit(SHA, Px(1.2, -12), 200, t, {chapeau = false, sansBras = true, voix = "capitaine", yeux = "op_fermes", bouche = "op_dents"})
	vit(LUF, Px(-1.4, -10.5), 150, t, {yeux = "op_surpris", bouche = "op_o"})
	return face(SHA, lerp(4.2, 3.4, doux(k)), 0.1, 0, -0.5), 46
end)
-- 18. Le jour de mes dix ans, mon fruit est arrivé. Violet, avec les plus grosses spirales que j'aie jamais vues.
plan(T(18), function(t, k, d)
	lum()
	vit(LUF, Px(-24, -20), 180, t, {g = {"tient"}, yeux = "op_surpris", bouche = "op_grand_o"})
	local m = A[LUF]
	local r = m.HumanoidRootPart.CFrame
	fruit("Fruit", tete(LUF) + r.LookVector * 1.4 - V3(0, 1.5, 0), 0.75, VIOLET, VIOLET_C)
	texte("Dix", Px(-27, -21) + V3(0, 6.5 + math.sin(t * 2) * 0.2, 0), Px(-24, -5) + V3(0, 6, 0), V3(2.4, 1.5, 0.1), "10 ANS", C(255, 205, 50))
	return glisse(vue(Px(-24, -11) + V3(0, 5, 0), Px(-24, -20) + V3(0, 3, 0)), vue(Px(-23.4, -14.5) + V3(0, 4.2, 0), Px(-24, -20) + V3(0, 3.4, 0)), k), 50
end)
-- 19. Je l'ai mangé.
plan(T(19), function(t, k, d)
	lum(); flou(4)
	vit(LUF, Px(-24, -20), 180, t, {g = {"tient"}, yeux = "op_fermes", bouche = "op_grand_o", a = {RightShoulder = {50, 0, -10}}})
	local m = A[LUF]
	local r = m.HumanoidRootPart.CFrame
	fruit("Fruit", tete(LUF) + r.LookVector * 1.2 - V3(0, 0.75, 0), lerp(0.6, 0.15, k), VIOLET, VIOLET_C)
	return face(LUF, 4, 0.2, 0.6, -0.6), 46
end)
-- 20. J'ai tiré sur ma joue. Elle est descendue jusqu'à mes genoux.
plan(T(20), function(t, k, d)
	lum(); flou(4.5)
	local e = doux(k01(d, 0.3, 1.8))
	vit(LUF, Px(-24, -20), 180, t, {yeux = "op_surpris", bouche = "op_grand_o", ouverts = true, a = {RightShoulder = {lerp(40, 10, e), 0, 25}}})
	local h = A[LUF].Head.CFrame
	local joue = (h * CFrame.new(-0.6, -0.25, -0.45)).Position
	local fin = joue + V3(0, -3.2 * e, 0) + h.LookVector * 0.6 * e
	local dir = fin - joue
	if dir.Magnitude > 0.05 then P.bloc("Joue", CFrame.lookAt(joue + dir / 2, fin), V3(0.55, 0.45, dir.Magnitude + 0.3), TR.FICHES[LUF].peau) end
	return face(LUF, lerp(5, 5.6, e), -0.3, 0.6, -1.2), 50
end)
-- 21. C'est tout. J'étais en caoutchouc.
plan(T(21), function(t, k, d)
	lum(); flou(4)
	vit(LUF, Px(-24, -20), 180, t, {yeux = "op_un", bouche = "op_ligne", ampl = 0.3})
	texte("Caoutchouc", tete(LUF) + V3(1.8, 1.2, 0.6), face(LUF, 4.2).Position, V3(2.8, 0.8, 0.05), "CAOUTCHOUC", C(255, 214, 40))
	return face(LUF, 4.2, 0.2, 0, -0.5), 46
end)
-- 22. À la récré, les autres me prenaient comme lance-pierre. Ils m'ont envoyé deux fois dans la mare.
plan(T(22), function(t, k, d)
	lum()
	local tire = doux(k01(d, 0.2, 1.4))
	local vol = k01(d, 1.5, 2.8)
	vit(E1, Px(-28, -16), 120, t, {g = {"deux_mains"}, yeux = "op_malin", bouche = "op_dents"})
	vit(E2, Px(-20, -16), 240, t, {g = {"deux_mains"}, yeux = "op_malin", bouche = "op_dents"})
	local p
	if vol <= 0 then
		p = Px(-24, -15 + tire * 4)
		vit(LUF, p, 180, t, {yeux = "op_inquiet", bouche = "op_inquiet", g = {"bras_leves"}})
		P.bloc("Elastique1", CFrame.lookAt((A[E1].RightHand.Position + A[LUF].LeftHand.Position) / 2, A[LUF].LeftHand.Position), V3(0.3, 0.3, (A[E1].RightHand.Position - A[LUF].LeftHand.Position).Magnitude), TR.FICHES[LUF].peau)
		P.bloc("Elastique2", CFrame.lookAt((A[E2].LeftHand.Position + A[LUF].RightHand.Position) / 2, A[LUF].RightHand.Position), V3(0.3, 0.3, (A[E2].LeftHand.Position - A[LUF].RightHand.Position).Magnitude), TR.FICHES[LUF].peau)
	else
		p = Px(-24, lerp(-11, -40, vol)) + V3(0, math.sin(vol * math.pi) * 9 - vol * 3, 0)
		chute(LUF, p, 0, 0.6, t, "op_peur", "op_grand_o")
	end
	plouf("Plouf", V3(2976, MER, -40), k01(d, 2.7, 3.3), 1.2)
	return vue(Px(-24, -1) + V3(0, 7, 0), Px(-24, -22) + V3(0, 2, 0)), 60
end)
-- 23. J'ai failli me noyer deux fois. Tout le monde a rigolé.
plan(T(23), function(t, k, d)
	lum()
	if d < 1.0 then
		vit(LUF, V3(2976, MER - 2.8, -38), 180, t, {yeux = "op_peur", bouche = "op_o", ouverts = true, g = {"bras_leves"}})
		bulles("Bulles", V3(2976, MER - 3, -38), 10, t)
		return vue(V3(2976, MER + 2, -30), V3(2976, MER, -38)), 54
	end
	local rire = math.abs(math.sin(d * 8)) * 10
	vit(E1, Px(-26, -22), 180, t, {yeux = "op_rire", bouche = "op_dents", a = {Neck = {-rire, 0, 0}}})
	vit(E2, Px(-22.5, -22), 180, t, {yeux = "op_rire", bouche = "op_dents", a = {Neck = {-rire, 0, 0}}})
	return vue(Px(-24, -14) + V3(0, 3.6, 0), Px(-24, -22) + V3(0, 3, 0)), 50
end)
-- 24. « Bon, au moins, tu ne te casseras jamais rien, mon chéri. »
plan(T(24), function(t, k, d)
	lum(); flou(5)
	vit(MER_, Px(-25.6, -11), 165, t, {voix = "mere", yeux = "op_sourcil", bouche = "op_ligne", g = {"parle_d"}})
	vit(LUF, Px(-23.2, -11.4), 195, t, {yeux = "op_un", bouche = "op_ligne", extra = "extra_op_sueur"})
	pluie("Gouttes", tete(LUF) + V3(0, -1, 0), 6, 0.8, 3, t, C(150, 210, 255), V3(0.12, 0.3, 0.12), 3)
	return glisse(vue(Px(-24.4, -1) + V3(0, 4.2, 0), Px(-24.4, -11) + V3(0, 3.3, 0)), vue(Px(-24.4, -3.5) + V3(0, 4, 0), Px(-24.4, -11) + V3(0, 3.4, 0)), k), 50
end)
-- 25. Et puis l'homme de sable est arrivé.
plan(T(25), function(t, k, d)
	lum()
	local z = lerp(-60, -40, doux(k))
	vit(CRO, Vx(0, z), 180, t, {a = Kit.marche(t, 18)})
	tourbillon("Sable", Vx(0, z), 40, 3, t, 4)
	return vue(Vx(0, -18) + V3(0, 1.5, 0), Vx(0, z) + V3(0, 4, 0)), 50
end)
-- 26. Un grand manteau de fourrure, un crochet à la place de la main, une cicatrice en travers du visage.
plan(T(26), function(t, k, d)
	lum(); flou(4)
	vit(CRO, Vx(0, -40), 180, t, {g = {"main_tendue_g"}, ampl = 0.5})
	local m = A[CRO]
	local cible
	if d < 1.1 then cible = m.UpperTorso.Position + V3(0, 0.6, 0)
	elseif d < 2.2 then cible = m:FindFirstChild("Crochet") and m.Crochet.Position or m.LeftHand.Position
	else cible = tete(CRO) + V3(0, -0.1, 0) end
	local dist = d < 2.2 and 3.4 or 3.0
	return vue(cible + V3(0.6, 0.4, dist), cible), 46
end)
-- 27. Il sentait le cigare, et il souriait tout le temps.
plan(T(27), function(t, k, d)
	lum(); flou(3.6)
	vit(CRO, Vx(0, -40), 180, t, {yeux = "op_sourcil", bouche = "op_smirk", ampl = 0.5})
	local braise = A[CRO]:FindFirstChild("Braise")
	if braise then fumee("FumeeCigare", braise.Position, 6, 0.3, t, 2.2, C(200, 200, 205), 0.35) end
	return face(CRO, lerp(3.8, 3.2, doux(k)), 0.15, 0.4, -0.5), 46
end)
-- 28. Partout où il passait, l'herbe séchait. La fontaine séchait. La mer reculait de la plage.
plan(T(28), function(t, k, d)
	lum()
	if d < 1.25 then
		pelouse(doux(k01(d, 0, 1.1)))
		vit(CRO, PELOUSE + V3(-0.5, 0, -5), 180, t, {a = Kit.marche(t, 14)})
		tourbillon("Sable", PELOUSE, 24, 3, t, 1.5)
		return vue(PELOUSE + V3(2.5, 3.6, 11), PELOUSE + V3(0, 2.2, -2)), 52
	elseif d < 2.55 then
		fontaine(1 - doux(k01(d, 1.25, 2.4)))
		return vue(FONTAINE + V3(5, 5, 9), FONTAINE + V3(0, 2, 0)), 50
	end
	mer(-doux(k01(d, 2.55, 3.8)) * 3)
	return vue(Px(-24, 2) + V3(0, 6, 0), Px(-24, -40) + V3(0, -2, 0)), 56
end)
-- 29. Il est monté sur la mairie et il a crié :
plan(T(29), function(t, k, d)
	lum()
	vit(CRO, TOIT, 180, t, {g = {"bras_leves"}, ampl = 0.6})
	tourbillon("Sable", TOIT, 50, 4, t, 6)
	return glisse(vue(Vx(0, -52) + V3(0, 2, 0), TOIT + V3(0, 3, 0)), vue(Vx(0, -60) + V3(0, 3, 0), TOIT + V3(0, 3.5, 0)), k), 58
end)
-- 30. « Cette ville est à moi ! »
plan(T(30), function(t, k, d)
	lum(); flou(4)
	vit(CRO, TOIT, 180, t, {g = {"bras_leves"}, voix = "sable", yeux = "op_colere", bouche = "op_smirk"})
	tourbillon("Sable", TOIT, 50, 4, t, 6)
	return secousse(face(CRO, 4.2, -0.4, 0, -0.3), t, 0.12), 50
end)
-- 31. La fumée de maman a essayé de l'étouffer. Il l'a soufflée comme de la poussière.
plan(T(31), function(t, k, d)
	lum()
	vit(CRO, Vx(0, -62), 180, t, {yeux = d < 1.6 and "op_colere" or "op_sourcil", bouche = d < 1.6 and "op_ligne" or "op_smirk"})
	local souffle = doux(k01(d, 1.6, 3))
	local c = Vx(0, -62) + V3(0, 0.5, 0) + V3(0, 0, souffle * 10)
	fumee("FumeeMere", c, 22, 2.2 + souffle * 4, t, 5, C(245, 245, 248), 0.2 + souffle * 0.6)
	return vue(Vx(5, -50) + V3(0, 4, 0), Vx(0, -62) + V3(0, 3.5, 0)), 52
end)
-- 32. Les morceaux du facteur lui ont foncé dessus. Il les a tous séchés comme des raisins secs.
plan(T(32), function(t, k, d)
	lum()
	vit(CRO, Vx(0, -62), 180, t, {yeux = "op_sourcil", bouche = "op_smirk"})
	if d < 1.6 then
		local cibles = {}
		for i = 1, 6 do cibles[i] = Vx(0, -62) + V3((i - 3.5) * 0.8, 3 + (i % 2) * 1.2, 1.2) end
		local depart = Vx(0, -48) + V3(0, 4, 0)
		for i, c in ipairs(cibles) do
			local kk = doux(k01(d, i * 0.06, 1.3 + i * 0.04))
			local p = depart:Lerp(c, kk) + V3(math.sin(i * 2) * 4 * (1 - kk), math.sin(kk * math.pi) * 2, 0)
			P.bloc("Morceau" .. i, CFrame.new(p) * CFrame.Angles(t * 5 + i, t * 3, 0), V3(0.8, 1.8, 0.8), C(34, 58, 120))
		end
	else
		raisins("Raisin", Vx(0, -61), 10, doux(k01(d, 1.6, 2.6)))
		tourbillon("Sable", Vx(0, -62), 30, 2.5, t, 4)
	end
	return vue(Vx(-5, -50) + V3(0, 4, 0), Vx(0, -60) + V3(0, 3, 0)), 52
end)
-- 33. Le voisin girafe a voulu lui mettre un coup de tête. Il l'a changé en tas de sable.
plan(T(33), function(t, k, d)
	lum()
	vit(CRO, Vx(0, -62), 180, t, {yeux = "op_sourcil", bouche = "op_smirk"})
	if d < 1.5 then
		vit(VOI, Vx(-6, -55), 140, t, {yeux = "op_colere", bouche = "op_ligne"})
		couGirafe(VOI, 7, lerp(-10, 55, doux(k01(d, 0.4, 1.2))))
	else
		tasDeSable("Tas", Vx(-6, -55), doux(k01(d, 1.5, 2.2)))
		tourbillon("Sable", Vx(-6, -55), 30, 2, t, 3)
	end
	return vue(Vx(4, -44) + V3(0, 5, 0), Vx(-3, -58) + V3(0, 4, 0)), 56
end)
-- 34. Puis il m'a attrapé par le visage.
plan(T(34), function(t, k, d)
	lum(); flou(4)
	vit(CRO, Vx(0, -62), 180, t, {g = {"montre"}, yeux = "op_sourcil", bouche = "op_smirk"})
	local main = A[CRO].RightHand.Position
	vit(LUF, main + V3(0, -4.4, 1.9), 0, t, {yeux = "op_peur", bouche = "op_o", ouverts = true})
	return vue(Vx(4.5, -55) + V3(0, 3.5, 0), Vx(0, -61) + V3(0, 3.8, 0)), 48
end)
-- 35. « Du caoutchouc ? Tu ne peux même pas me toucher ! Je suis du sable ! »
plan(T(35), function(t, k, d)
	lum(); flou(3.8)
	vit(CRO, Vx(0, -62), 180, t, {g = {"montre"}, voix = "sable", yeux = "op_sourcil", bouche = "op_smirk"})
	return face(CRO, lerp(4, 3.3, doux(k)), 0.1, -0.6, -0.4), 46
end)
-- 36. Tous mes coups passaient à travers lui.
plan(T(36), function(t, k, d)
	lum()
	vit(CRO, Vx(0, -62), 180, t, {yeux = "op_rire", bouche = "op_pointues"})
	local coup = math.abs(math.sin(d * 10))
	vit(LUF, Vx(0, -59), 0, t, {yeux = "op_colere", bouche = "op_dents", a = {RightShoulder = {90 * coup, 0, 0}, LeftShoulder = {90 * (1 - coup), 0, 0}}})
	tourbillon("Trou", Vx(0, -61.5) + V3(0, 2, 0), 18, 1.4, t * 2, 2.5)
	return vue(Vx(5, -57) + V3(0, 3.5, 0), Vx(0, -60.5) + V3(0, 3, 0)), 50
end)
-- 37. Il a rigolé, et il m'a attrapé le bras.  38. Ma peau s'est mise à sécher et à craquer comme un vieux raisin.
plan(T(37), function(t, k, d)
	lum(); flou(4.5)
	local rire = math.abs(math.sin(d * 7)) * 8
	vit(CRO, Vx(0, -62), 180, t, {g = {"main_tendue_g"}, yeux = "op_rire", bouche = "op_pointues", a = {Neck = {-rire, 0, 0}}})
	vit(LUF, Vx(0, -59.2), 0, t, {yeux = "op_surpris", bouche = "op_o", a = {RightShoulder = {80, 0, 0}}})
	return vue(Vx(4.5, -58) + V3(0, 4, 0), Vx(0, -60.6) + V3(0, 3.4, 0)), 48
end)
plan(T(38), function(t, k, d)
	lum(); flou(4)
	vit(CRO, Vx(0, -62), 180, t, {g = {"main_tendue_g"}, yeux = "op_sourcil", bouche = "op_smirk"})
	vit(LUF, Vx(0, -59.2), 0, t, {yeux = "op_peur", bouche = "op_inquiet", ouverts = true, a = {RightShoulder = {80, 0, 0}}})
	peau(LUF, C(150, 100, 70), doux(k))
	tourbillon("Seche", A[LUF].RightUpperArm.Position, 14, 1, t * 2, 1.5)
	return face(LUF, 3.6, 0.1, 1.2, -0.6), 46
end)
-- 39. Il m'a jeté dans le dernier tonneau d'eau de la ville.
plan(T(39), function(t, k, d)
	lum()
	tonneau()
	vit(CRO, Vx(0, -62), 180, t, {g = {"montre"}, yeux = "op_sourcil", bouche = "op_smirk"})
	local v = doux(k01(d, 0.1, 1.2))
	local p = Vx(0, -59):Lerp(TONNEAU + V3(0, 1.5, 0), v) + V3(0, math.sin(v * math.pi) * 5, 0)
	chute(LUF, p, 200, 0.7, t, "op_peur", "op_grand_o")
	peau(LUF, C(150, 100, 70), 1)
	plouf("Plouf", TONNEAU + V3(0, 3.2, 0), k01(d, 1.1, 1.6), 0.8)
	return vue(Vx(-6, -40) + V3(0, 5, 0), Vx(2, -52) + V3(0, 2.5, 0)), 56
end)
-- 40. J'en suis ressorti trempé.
plan(T(40), function(t, k, d)
	lum(); flou(5)
	tonneau()
	local y = lerp(-1.5, 1.6, doux(k01(d, 0, 0.6)))
	vit(LUF, TONNEAU + V3(0, y, 0), 200, t, {yeux = "op_un", bouche = "op_ligne", extra = "extra_op_sueur"})
	pluie("Gouttes", TONNEAU + V3(0, y + 1.5, 0), 10, 1, 4, t, C(150, 210, 255), V3(0.14, 0.34, 0.14), 4)
	return face(LUF, 5, 0.5, 0, -1), 50
end)
-- 41. Et c'est là que je l'ai vu.
plan(T(41), function(t, k, d)
	lum(); flou(3.4)
	tonneau()
	vit(LUF, TONNEAU + V3(0, 1.6, 0), 200, t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	return face(LUF, lerp(3.6, 2.9, doux(k)), 0.1, 0, -0.3), 44
end)
-- 42. Là où ma main mouillée l'avait touché, le sable était devenu de la boue.
plan(T(42), function(t, k, d)
	lum(); flou(3)
	vit(CRO, Vx(0, -62), 180, t, {yeux = "op_sourcil", bouche = "op_smirk", ampl = 0.4})
	local to = A[CRO].UpperTorso.CFrame
	local pos = (to * CFrame.new(0.4, 0.3, -0.66)).Position
	P.bloc("Boue", CFrame.lookAt(pos, pos + to.LookVector * -1) * CFrame.Angles(0, 0, math.rad(20)), V3(1.3 * doux(k01(d, 0, 0.6)) + 0.05, 1.0 * doux(k01(d, 0, 0.6)) + 0.05, 0.12), C(84, 58, 36))
	for i = 1, 3 do
		local u = (t * 0.8 + i / 3) % 1
		boule("Goutte" .. i, pos + V3((i - 2) * 0.3, -u * 1.2, 0.2), 0.16, C(84, 58, 36))
	end
	return vue(pos + V3(0.5, 0.2, 2.8), pos), 44
end)
-- 43. La boue, ça ne s'envole pas.
plan(T(43), function(t, k, d)
	lum(); flou(3.6)
	tonneau()
	vit(LUF, TONNEAU + V3(0, 1.6, 0), 200, t, {yeux = "op_malin", bouche = "op_smirk"})
	return face(LUF, 3.4, 0.1, 0.3, -0.4), 44
end)
-- 44. J'ai plongé mes poings dans le tonneau.
plan(T(44), function(t, k, d)
	lum()
	tonneau()
	local plonge = math.abs(math.sin(d * 4))
	vit(LUF, TONNEAU + V3(0, 0, -2.6), 0, t, {yeux = "op_colere", bouche = "op_dents", a = {RightShoulder = {60 + 30 * plonge, 0, 0}, LeftShoulder = {60 + 30 * plonge, 0, 0}, Waist = {20, 0, 0}}})
	plouf("Plouf", TONNEAU + V3(0, 3.1, 0), (d * 1.6) % 1, 0.6)
	return vue(TONNEAU + V3(4, 5, -5), TONNEAU + V3(0, 2.6, -1)), 50
end)
-- 45. J'ai tiré mon bras en arrière. Jusqu'au bout de la rue. Après la boulangerie. Au coin de la rue.
plan(T(45), function(t, k, d)
	lum()
	local lp = Vx(0, -52)
	vit(LUF, lp, 0, t, {yeux = "op_colere", bouche = "op_dents", a = {Waist = {0, -25, 0}}})
	local e = doux(k01(d, 0.2, 3.6))
	local fin = lp + V3(-1.5, 3.2, lerp(2, 60, e))
	brasLong(LUF, fin, 1.4)
	local cam
	if d < 1.2 then cam = vue(lp + V3(5, 4, -6), lp + V3(0, 3, 4))
	else cam = vue(fin + V3(5, 3, -8), fin) end
	return cam, 54
end)
-- 46. Ses yeux se sont écarquillés.
plan(T(46), function(t, k, d)
	lum(); flou(3.2)
	vit(CRO, Vx(0, -62), 180, t, {yeux = "op_surpris", bouche = "op_grand_o", ouverts = true, ampl = 0.3})
	return face(CRO, lerp(3.4, 2.8, doux(k)), 0.1, 0, -0.3), 44
end)
-- 47. Boiiiing !
plan(T(47), function(t, k, d)
	lum()
	local lp = Vx(0, -52)
	vit(LUF, lp, 0, t, {yeux = "op_colere", bouche = "op_dents"})
	vit(CRO, Vx(0, -62), 180, t, {yeux = "op_surpris", bouche = "op_grand_o", ouverts = true})
	local e = doux(math.min(1, d / 0.25))
	local fin = (lp + V3(-1.5, 3.2, 60)):Lerp(Vx(0, -61.2) + V3(0, 3.2, 0), e)
	brasLong(LUF, fin, 1.6)
	if d > 0.22 then onde("Impact", Vx(0, -61) + V3(0, 3.2, 0), k01(d, 0.22, 0.7), 6, C(255, 240, 160), Vx(8, -50)) end
	texte("Boing", Vx(0.5, -58) + V3(0, 7.5, 0), Vx(15, -57) + V3(0, 4.5, 0), V3(4.2, 1.4, 0.1), "BOIIIING !", C(255, 214, 40))
	return secousse(vue(Vx(15, -57) + V3(0, 4.5, 0), Vx(0, -57) + V3(0, 3.5, 0)), t, d > 0.22 and 0.5 or 0), 62
end)
-- 48. Mon poing l'a envoyé si fort qu'il est passé par-dessus les montagnes.
plan(T(48), function(t, k, d)
	lum()
	local v = doux(k)
	local p = Vx(0, -62):Lerp(Vx(0, -320) + V3(0, 160, 0), v) + V3(0, math.sin(v * math.pi) * 40, 0)
	chute(CRO, p, 180, 0.6, t, "op_surpris", "op_grand_o")
	local r = A[CRO].PrimaryPart or A[CRO].HumanoidRootPart
	if v > 0.85 then eclats("Etoile", p + V3(0, 3, 0), 6, 1.5, t, C(255, 255, 230), 1.2) end
	return vue(Vx(0, -40) + V3(0, 3, 0), p + V3(0, 3, 0)), 56
end)
-- 49. La pluie est revenue le soir même. La fontaine est revenue. L'herbe est revenue.
plan(T(49), function(t, k, d)
	lum("soir")
	if d < 1.15 then
		pluie("Pluie", Vx(0, -40), 80, 14, 16, t, C(170, 210, 240), V3(0.08, 0.9, 0.08), 18)
		fontaine(0); pelouse(1)
		return vue(Vx(0, -24) + V3(0, 5, 0), Vx(0, -60) + V3(0, 4, 0)), 56
	elseif d < 2.25 then
		pluie("Pluie", FONTAINE, 50, 8, 14, t, C(170, 210, 240), V3(0.08, 0.9, 0.08), 18)
		fontaine(doux(k01(d, 1.15, 2.1)))
		return vue(FONTAINE + V3(5, 5, 9), FONTAINE + V3(0, 2, 0)), 50
	end
	pelouse(1 - doux(k01(d, 2.25, 3.1)))
	return vue(PELOUSE + V3(4, 3, 9), PELOUSE + V3(0, 1, 0)), 50
end)
-- 50. Maman est revenue, en toussant de la fumée.
plan(T(50), function(t, k, d)
	lum("soir"); flou(5)
	local app = doux(k01(d, 0, 0.7))
	if app > 0.5 then
		local tousse = math.abs(math.sin(d * 8)) * 12
		vit(MER_, Vx(0, -56), 180, t, {yeux = "op_fermes", bouche = "op_grand_o", a = {Neck = {tousse, 0, 0}, Waist = {tousse * 0.5, 0, 0}}})
	end
	fumee("FumeeMere", Vx(0, -56) + V3(0, 3.6, 0.6), 10, 0.8 * (1.5 - app), t, 2.5, C(240, 240, 244), 0.3)
	return vue(Vx(2, -47) + V3(0, 4, 0), Vx(0, -56) + V3(0, 3.3, 0)), 50
end)
-- 51. Maintenant, je fais le tour de la ville tous les jours sur un radeau, avec mes amis.
local function equipage(t)
	local hz = radeau(t)
	local h = RADEAU + V3(0, 0.7 + hz, 0)
	vit(LUF, h + V3(0, 0, 2.5), 180, t, {yeux = "op_rire", bouche = "op_sourire"})
	vit(MER_, h + V3(-3.2, 0, 0.5), 160, t, {yeux = "op_sourcil", bouche = "op_smirk"})
	vit(FAC, h + V3(3.2, 0, 0.5), 200, t, {yeux = "op_malin", bouche = "op_dents"})
	vit(VOI, h + V3(1, 0, -2.5), 180, t, {yeux = "op_normal", bouche = "op_ligne"})
	return h
end
plan(T(51), function(t, k, d)
	lum("soir")
	equipage(t)
	return glisse(vue(RADEAU + V3(14, 6, 18), RADEAU + V3(0, 2, 0)), vue(RADEAU + V3(9, 5, 13), RADEAU + V3(0, 2.5, 0)), k), 54
end)
-- 52. Maman fait la cuisine. Le facteur lit les cartes à six endroits à la fois. Le voisin fait la vigie, évidemment.
plan(T(52), function(t, k, d)
	lum("soir")
	local h = equipage(t)
	if d < 1.25 then
		P.bloc("Marmite", CFrame.new(h + V3(-3.2, 2.6, 1.8)) * CFrame.Angles(0, 0, math.rad(90)), V3(1.2, 1.6, 1.6), C(60, 60, 66), Enum.Material.Metal, Enum.PartType.Cylinder)
		fumee("Vapeur", h + V3(-3.2, 3.3, 1.8), 6, 0.4, t, 2, C(245, 245, 248), 0.35)
		return face(MER_, 4.6, 0.3, 0.6, -0.8), 48
	elseif d < 2.7 then
		cacher(FAC, "Arm"); cacher(FAC, "Hand$")
		for i = 1, 6 do
			local a = i / 6 * math.pi * 2 + t * 0.6
			local p = h + V3(3.2 + math.cos(a) * 2.4, 4 + math.sin(a) * 1.2, 0.5 + math.sin(a) * 1.4)
			P.bloc("Carte" .. i, CFrame.lookAt(p, h + V3(3.2, 4, 8)), V3(1.3, 0.9, 0.05), C(240, 225, 180))
		end
		return face(FAC, 6.5, 0.8, -0.6, -0.2), 52
	end
	couGirafe(VOI, 8, 0)
	return vue(h + V3(8, 8, 10), h + V3(1, 8, -2.5)), 56
end)
-- 53. Je ne sais toujours pas nager.
plan(T(53), function(t, k, d)
	lum("soir"); flou(4)
	local hz = radeau(t)
	local h = RADEAU + V3(0, 0.7 + hz, 0)
	vit(LUF, h + V3(0, 0, 3.6), 180, t, {yeux = "op_un", bouche = "op_ligne", a = {Neck = {22, 0, 0}}})
	return face(LUF, 4, 0.6, 0.4, -1), 46
end)
-- 54. Et je porte toujours le chapeau.
plan(T(54), function(t, k, d)
	lum("soir"); flou(3.6)
	local hz = radeau(t)
	local h = RADEAU + V3(0, 0.7 + hz, 0)
	vit(LUF, h + V3(0, 0, 3.6), 180, t, {g = {"salut"}, yeux = "op_rire", bouche = "op_sourire", a = {RightShoulder = {0, 0, -15}}})
	return face(LUF, 3.4, 0.4, 0, -0.2), 44
end)
-- 55. Mais un jour, je le rendrai.
plan(T(55), function(t, k, d)
	lum("soir")
	local hz = radeau(t)
	local h = RADEAU + V3(0, 0.7 + hz, 0)
	vit(LUF, h + V3(0, 0, 3.6), 0, t, {yeux = "op_normal", bouche = "op_sourire"})
	return glisse(vue(h + V3(2, 3, 9), h + V3(0, 3.5, -20)), vue(h + V3(3, 6, 16), h + V3(0, 3, -40)), k), 54
end)

-- ---------------------------------------------------------------- état et tournage
table.sort(PL, function(a, b) return a.t < b.t end)
function E.etat(t)
	local k = 1
	for i, p in ipairs(PL) do if t >= p.t then k = i end end
	local fin = PL[k + 1] and PL[k + 1].t or E.DUREE
	local d = t - PL[k].t
	restaurer()
	if MON then MON.vu = false end
	for _, c in pairs(COPIES) do
		for _, e in ipairs(c) do
			e[1].CFrame = CFrame.new(0, -600, 0)
			for _, dd in ipairs(e[1]:GetChildren()) do if dd:IsA("Decal") then dd.Transparency = 1 end end
		end
	end
	P.debutImage()
	local cf, fov = PL[k].f(t, math.clamp(d / (fin - PL[k].t), 0, 1), d)
	P.finImage(); P.finProps(); rangerMonstre()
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
--- tournage d'une plage d'images ; code-barres = numéro - decalage (le code-barres s'arrête à 2046)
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
