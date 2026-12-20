-- « Dans ce monde… » épisode 1, version LUCAS (narrateur garçon, Lucas = lumière, voix du narrateur de GTA 6 ; sa petite sœur
-- Clémence garde sa voix), ANIMÉE + POUVOIRS VISIBLES (22/11/2026, demande de Sacha : « les pouvoirs
-- doivent se voir physiquement, pas en texte »). Effets dessinés image par image (pas de ParticleEmitter : le tournage
-- est trop lent pour leur horloge) : crinière de Léo, aura dorée de Victor, « ? » de Kevin, cœurs de Clément, éclats de
-- Lucas, onde de l'éternuement, rue soufflée, étincelles, pluie de billets et de confettis, onde rose du pardon.
-- Base : B01A (même script, mêmes plans). : « ton prénom, c'est ton super-pouvoir ».
-- Tournage image par image à 15 images/s (Kit.tournage_fixe + capture.py --continu), plus d'images fixes :
-- les personnages vivent en permanence (tête, respiration, clignements, bouche de Lucas sur sa voix), les actions
-- sont animées (éternuement, chutes, seringue, croissance du géant, départ de Kevin…), gros plans à 4,5 studs,
-- prénoms sur un badge de poitrine (lisible en gros plan) au lieu des étiquettes au-dessus des têtes.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.B01BDonnees)
P.donnees(D)
for k, v in pairs(require(SS.KitV6)) do Kit.CALQUES[k] = v end
for k, v in pairs(require(SS.KitV7)) do Kit.CALQUES[k] = v end   -- visages v7 : plus grands, yeux et bouche rapprochés
P.MEMBRES_DROITS = true                                           -- bras et jambes d'un seul bloc
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
for _, c in ipairs({"Bloom", "DepthOfField"}) do
	if not L:FindFirstChild(c) then local e = Instance.new(c .. "Effect"); e.Name = c; e.Parent = L end
end
local E = {DUREE = D.duree, FPS = 30}
local function T(i) return P.debut(i) end
local doux, lerp = P.doux, P.lerp

-- ---------------------------------------------------------------- distribution (mêmes acteurs que B01)
local PEAU = C(242, 205, 172)
local FICHES = {
	Lucas = {peau = PEAU, haut = 4047884939, bas = 5197702014, cheveux = 6823338112, taille = 0.92},     -- narrateur (garçon, voix de GTA 6)
	Clemence = {peau = PEAU, haut = 607785314, bas = 398633812, cheveux = 6413290259, taille = 0.72},    -- sa petite sœur (voix « clemence »)
	Maxime = {peau = C(224, 172, 132), haut = 144076358, bas = 144076760, cheveux = 7259123616, taille = 0.8},
	LeoLion = {peau = C(234, 184, 146), haut = 382538059, bas = 398635338, cheveux = 376524487, taille = 0.92},
	Pierre = {peau = C(150, 150, 152), haut = 398633584, bas = 382537806, cheveux = 63690008, taille = 0.95},
	Victor = {peau = C(198, 140, 105), haut = 7020213212, bas = 129459077, cheveux = 376548738, taille = 0.92},
	Kevin = {peau = PEAU, haut = 6862266654, bas = 382538503, cheveux = 1103003368, taille = 0.92},
}
for nom, f in pairs(FICHES) do
	if not P.Ac:FindFirstChild(nom) then Kit.pose(Kit.acteur(nom, f), CFrame.new(0, -400, 0), {}) end
end
local function taille(nom, s)
	local m = P.Ac[nom]
	if math.abs(m:GetScale() - s) > 1e-3 then m:ScaleTo(s); Kit.releve(m) end
end
local function brille(on, niveau)
	local m = P.Ac.Lucas
	local l = m.UpperTorso:FindFirstChild("Veilleuse") or Instance.new("PointLight")
	l.Name = "Veilleuse"; l.Parent = m.UpperTorso; l.Color = C(255, 226, 150); l.Shadows = true
	niveau = niveau or 0.4
	l.Enabled = on; l.Brightness = 0.5 + 5.5 * niveau; l.Range = 8 + 14 * niveau
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") and (p.Name:find("Hand") or p.Name:find("Arm")) then
			p.Material = on and Enum.Material.Neon or Enum.Material.SmoothPlastic
			p.Color = on and PEAU:Lerp(C(255, 238, 200), niveau) or PEAU
		end
	end
end

-- ---------------------------------------------------------------- aides d'animation
local RUE, MAIRIE = -23, -23.75
local O_STADE, O_CHAMBRE = V3(1500, -20, 0), V3(1700, -20, 0)
local G = V3(-452, MAIRIE, 262)
local function Rx(x, z) return V3(x, RUE, z) end
local MAX = {jaune = C(250, 200, 40), rouge = C(230, 60, 60), vert = C(40, 170, 80), bleu = C(40, 110, 230), violet = C(150, 70, 210), gris = C(120, 120, 130)}
local function lum(nom)
	P.lumiere(nom)
	L.ShadowSoftness = 0.15
	L.Bloom.Intensity = 0.4; L.Bloom.Size = 18; L.Bloom.Threshold = 1.4
	L.DepthOfField.Enabled = false
	L.Atmosphere.Density = 0.3; L.Atmosphere.Haze = 0
end
local function crepuscule() lum("soir"); L.ClockTime = 18.05; L.ExposureCompensation = 0.55 end
local function flou(dist)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 3; d.FarIntensity = 0.35; d.NearIntensity = 0
end
local function graine(nom) local g = 0; for i = 1, #nom do g += string.byte(nom, i) end; return g % 23 end
--- addition d'angles (les gestes + la vie + un mouvement propre au plan)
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
local function bouche(qui, t, fermee)
	local e = P.energie(qui, t)
	if e < 0.12 then return fermee end
	if e < 0.4 then return "s_mi" end
	return (math.floor(t * 9) % 3 == 2) and "s_o" or "s_ouverte"
end
--- personnage vivant. o = {g = gestes, a = angles en plus, yeux, bouche, voix (lèvres sur cette voix), ampl, sol (recale les pieds)}
local function vit(nom, pos, lacet, t, o)
	o = o or {}
	local a = somme(gestes(o.g), P.vie(t, graine(nom), o.ampl or 1, o.voix), o.a or {})
	local rac = o.racine or P.racine(pos, lacet)
	P.poser(nom, rac, a)
	if o.sol then
		local cf, sz = P.Ac[nom]:GetBoundingBox()
		local ecart = pos.Y - (cf.Position.Y - sz.Y / 2)
		if math.abs(ecart) > 0.12 then P.poser(nom, rac + V3(0, ecart, 0), a) end
	end
	local yeux = o.yeux or "s_normal"
	if not o.ouverts and Kit.cligne(t, graine(nom)) then yeux = "s_cligne" end
	local b = o.bouche or "s_petit_sourire"
	if o.voix then b = bouche(o.voix, t, b) end
	P.visage(nom, yeux, b)
end
--- personnage allongé (dort, tombé) ; k = 0 debout → 1 à plat (chute en avant autour des pieds)
local function chute(nom, pos, lacet, k, t, yeux, b)
	local rac = CFrame.new(pos) * CFrame.Angles(0, math.rad(lacet), 0) * CFrame.Angles(math.rad(-88 * k), 0, 0)
	P.poser(nom, rac, somme(P.vie(t, graine(nom), 0.4), {RightShoulder = {0, 0, 40 * k}, LeftShoulder = {0, 0, -40 * k}}))
	P.visage(nom, yeux or "s_surpris", b or "s_grand_o")
end
local function allonge(nom, pos, lacet, t, yeux, b)
	local respire = math.sin(t * 2.2 + graine(nom)) * 0.04
	P.poser(nom, CFrame.new(pos + V3(0, 0.55 + respire, 0)) * CFrame.Angles(0, math.rad(lacet or 0), 0) * CFrame.Angles(math.rad(-90), 0, 0) * CFrame.new(0, -1.2, 0), {})
	P.visage(nom, yeux or "s_fermes", b or "s_o")
end
--- badge « Bonjour, je m'appelle » façon jeu : prénom = sens, sur la poitrine
local function badge(nom, prenom, sens, couleur)
	local m = P.Ac[nom]
	local to = m.UpperTorso
	local s = m:GetScale()
	local pos = to.Position + to.CFrame.LookVector * (to.Size.Z / 2 + 0.03) + to.CFrame.UpVector * (to.Size.Y * 0.12)
	P.panneau("Badge" .. nom, CFrame.lookAt(pos, pos + to.CFrame.LookVector) * CFrame.Angles(0, 0, math.rad(-4)), V3(1.15, 0.62, 0.04) * s, prenom .. "\n" .. sens, C(255, 255, 255), couleur or C(20, 20, 24))
end
local function vue(pos, cible) return CFrame.lookAt(pos, cible) end
--- caméra devant un acteur (calée sur sa racine, pas sur sa tête qui bouge)
local function face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.4) end
local function glisse(a, b, k) return a:Lerp(b, doux(math.clamp(k, 0, 1))) end
local function secousse(cf, t, a) return cf * CFrame.new(math.noise(t * 17, 1) * a, math.noise(t * 19, 2) * a, 0) * CFrame.Angles(0, 0, math.noise(t * 13, 3) * a * 0.05) end
local function k01(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end

-- ---------------------------------------------------------------- effets des pouvoirs (déterministes, recalculés à chaque image)
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end
local OR, ROSE_P, CYAN = C(255, 205, 60), C(255, 110, 170), C(170, 235, 255)
--- petits éclats qui tournent autour d'un centre
local function eclats(nom, centre, n, rayon, t, couleur, taille, haut)
	for i = 1, n do
		local a = rnd(i, 1) * math.pi * 2 + t * (0.8 + rnd(i, 2))
		local r = rayon * (0.55 + 0.45 * rnd(i, 4))
		local h = ((rnd(i, 3) * 2 - 1) * (haut or rayon)) + math.sin(t * 2 + i) * 0.25
		local sz = taille * (0.6 + 0.8 * rnd(i, 5)) * (0.55 + 0.45 * math.abs(math.sin(t * 5 + i)))
		P.bloc(nom .. i, CFrame.new(centre + V3(math.cos(a) * r, h, math.sin(a) * r)) * CFrame.Angles(t * 3 + i, t * 2 + i, 0), V3(sz, sz, sz), couleur, Enum.Material.Neon)
	end
end
--- pluie qui tombe en boucle (billets, confettis)
local function pluie(nom, centre, n, largeur, hauteur, t, couleurs, taille, vitesse)
	for i = 1, n do
		local x, z = (rnd(i, 1) * 2 - 1) * largeur, (rnd(i, 2) * 2 - 1) * largeur * 0.6
		local y = hauteur - ((t * vitesse * (0.7 + rnd(i, 3) * 0.6) + rnd(i, 4) * hauteur) % hauteur)
		P.bloc(nom .. i, CFrame.new(centre + V3(x + math.sin(t * 3 + i) * 0.4, y, z)) * CFrame.Angles(t * 4 + i, t * 3 + i * 2, 0), taille, couleurs[(i % #couleurs) + 1])
	end
end
--- disque d'onde de choc qui s'élargit et s'efface ; vers = point que le disque regarde (nil = disque au sol)
local function onde(nom, centre, k, rmax, couleur, vers)
	local r = math.max(0.1, rmax * k)
	local cf = vers and (CFrame.lookAt(centre, vers) * CFrame.Angles(0, math.rad(90), 0)) or (CFrame.new(centre) * CFrame.Angles(0, 0, math.rad(90)))
	local p = P.bloc(nom, cf, V3(0.15, r * 2, r * 2), couleur, Enum.Material.Neon, Enum.PartType.Cylinder)
	p.Transparency = 0.35 + 0.65 * k
end
--- cœur en trois volumes, tourné vers la caméra
local function coeur(nom, pos, s, cam, couleur)
	local b = CFrame.lookAt(pos, cam)
	couleur = couleur or ROSE_P
	P.bloc(nom .. "a", b * CFrame.new(-0.22 * s, 0.12 * s, 0), V3(0.5, 0.5, 0.5) * s, couleur, Enum.Material.Neon, Enum.PartType.Ball)
	P.bloc(nom .. "b", b * CFrame.new(0.22 * s, 0.12 * s, 0), V3(0.5, 0.5, 0.5) * s, couleur, Enum.Material.Neon, Enum.PartType.Ball)
	P.bloc(nom .. "c", b * CFrame.new(0, -0.14 * s, 0) * CFrame.Angles(0, 0, math.rad(45)), V3(0.5, 0.5, 0.3) * s, couleur, Enum.Material.Neon)
end
--- crinière de lion autour de la tête de Léo (pointes dorées en couronne derrière la tête)
local function criniere(n, ampl)
	local h = Kit.tete(P.Ac[n]).CFrame
	for i = 1, 14 do
		local a = (i - 1) / 14 * math.pi * 2
		local r = 1.0 * ampl
		P.bloc("Criniere" .. i, h * CFrame.new(math.cos(a) * r, math.sin(a) * r * 0.9 + 0.1, 0.45) * CFrame.Angles(0, 0, a), V3(0.95 * ampl, 0.5 * ampl, 0.3), i % 2 == 0 and C(225, 140, 35) or C(250, 190, 55))
	end
end
--- rayons qui tournent derrière Lucas quand il brille
local function rayons(n, niveau, t, cam)
	local c = P.Ac[n].UpperTorso.Position
	local b = CFrame.lookAt(c, cam)
	for i = 1, 10 do
		local a = i / 10 * math.pi * 2 + t * 0.8
		local l = (1.6 + 2.6 * niveau) * (0.8 + 0.2 * math.sin(t * 4 + i))
		local p = P.bloc("Rayon" .. i, b * CFrame.Angles(0, 0, a) * CFrame.new(l / 2 + 0.5, 0, 0.9), V3(l, 0.12 + 0.1 * niveau, 0.05), C(255, 240, 190), Enum.Material.Neon)
		p.Transparency = 0.45
	end
end

-- ---------------------------------------------------------------- décors
local function stade(croque)
	local o = O_STADE
	P.bloc("StSol", CFrame.new(o + V3(0, -0.5, 0)), V3(110, 1, 80), C(70, 150, 60), Enum.Material.Grass)
	P.bloc("StPelouse", CFrame.new(o + V3(0, 0.02, 0)), V3(70, 0.06, 44), C(90, 175, 70), Enum.Material.Grass)
	local blanc = C(245, 245, 245)
	for i, b in ipairs({{V3(0, 0.1, 22), V3(70, 0.08, 0.5)}, {V3(0, 0.1, -22), V3(70, 0.08, 0.5)}, {V3(35, 0.1, 0), V3(0.5, 0.08, 44)},
		{V3(-35, 0.1, 0), V3(0.5, 0.08, 44)}, {V3(0, 0.1, 0), V3(0.5, 0.08, 44)}}) do
		P.bloc("StLigne" .. i, CFrame.new(o + b[1]), b[2], blanc)
	end
	for k, x in ipairs({-34, 34}) do
		if not (croque and x > 0) then
			P.bloc("StPoteauA" .. k, CFrame.new(o + V3(x, 2.5, -5)), V3(0.6, 5, 0.6), blanc)
			P.bloc("StPoteauB" .. k, CFrame.new(o + V3(x, 2.5, 5)), V3(0.6, 5, 0.6), blanc)
			P.bloc("StBarre" .. k, CFrame.new(o + V3(x, 5, 0)), V3(0.6, 0.6, 10.6), blanc)
		end
	end
	for i = 1, 3 do
		P.bloc("StTribune" .. i, CFrame.new(o + V3(0, i * 1.5, -26 - i * 2.2)), V3(76, 3 * i, 2.2), ({C(220, 60, 60), C(60, 100, 220), C(240, 200, 60)})[i])
	end
	if croque then P.bloc("StCroc", CFrame.new(o + V3(28, 0.06, 6)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.1, 26, 26), C(110, 80, 50), Enum.Material.Ground, Enum.PartType.Cylinder) end
end
local function chambre(nuit)
	local o = O_CHAMBRE
	P.bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	P.bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	P.bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	P.bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	P.bloc("ChLitCadre", CFrame.new(o + V3(-3, 0.9, -4.5)), V3(5, 1.8, 8.5), C(120, 80, 50), Enum.Material.Wood)
	P.bloc("ChLitMatelas", CFrame.new(o + V3(-3, 2, -4.5)), V3(4.6, 0.6, 8.1), C(245, 245, 245), Enum.Material.Fabric)
	P.bloc("ChLitCouette", CFrame.new(o + V3(-3, 2.35, -3.3)), V3(4.8, 0.45, 5.6), C(90, 120, 200), Enum.Material.Fabric)
	P.bloc("ChOreiller", CFrame.new(o + V3(-3, 2.55, -7.8)), V3(3.4, 0.6, 1.3), C(250, 250, 250), Enum.Material.Fabric)
	P.panneau("ChFenetre", CFrame.new(o + V3(4, 7, -8.65)), V3(5, 4, 0.2), nuit and "☾" or "", nuit and C(25, 35, 80) or C(150, 210, 255), C(255, 245, 190))
end
local function cacherBoulangerie(cache)
	local b = workspace:FindFirstChild("Sunny Boulangerie")
	if not b then return end
	for _, d in ipairs(b:GetDescendants()) do
		if d:IsA("BasePart") and not d:FindFirstAncestor("street-and-sidewalk") then
			if d:GetAttribute("T0") == nil then d:SetAttribute("T0", d.Transparency) end
			d.Transparency = cache and 1 or d:GetAttribute("T0")
		elseif d:IsA("Decal") or d:IsA("Texture") then
			if d:GetAttribute("T0") == nil then d:SetAttribute("T0", d.Transparency) end
			d.Transparency = cache and 1 or d:GetAttribute("T0")
		elseif d:IsA("SurfaceGui") then d.Enabled = not cache end
	end
end
local function teteMax() return Kit.tete(P.Ac.Maxime).Position end
local function geant(s, pos, lacet, t, o)
	o = o or {}; o.sol = true
	taille("Maxime", s); vit("Maxime", pos, lacet, t, o)
end

-- ---------------------------------------------------------------- plans : plan(début, function(t, k, d) → cf, fov)
-- t = temps de l'épisode, d = temps depuis le début du plan, k = avancement 0 → 1 du plan
local PL = {}
local function plan(t0, f) table.insert(PL, {t = t0, f = f}) end

-- 1. Dans ce monde, ton prénom, c'est ton super-pouvoir.
plan(0, function(t, k)
	lum("jour")
	vit("LeoLion", Rx(-4.2, -2), 195, t, {yeux = "s_colere", bouche = "s_smirk"}); badge("LeoLion", "LÉO", "= lion", MAX.jaune)
	vit("Pierre", Rx(-1.4, -3.5), 185, t, {yeux = "s_blase", bouche = "s_ligne"}); badge("Pierre", "PIERRE", "= pierre", MAX.gris)
	vit("Victor", Rx(1.4, -3.5), 175, t, {g = {"montre"}, yeux = "s_malin", bouche = "s_sourire"}); badge("Victor", "VICTOR", "= vainqueur", MAX.vert)
	vit("Lucas", Rx(4.2, -2), 165, t, {voix = "lucas"}); badge("Lucas", "LUCAS", "= ?", MAX.rouge)
	return glisse(vue(Rx(0, 16) + V3(0, 5.6, 0), Rx(0, -3) + V3(0, 3.6, 0)), vue(Rx(1.2, 9) + V3(0, 4.6, 0), Rx(1.2, -3) + V3(0, 4, 0)), k), 50
end)
-- 2. Et il fait exactement ce que veut dire ton prénom.
plan(T(2), function(t, k)
	lum("jour")
	P.panneau("Regle", CFrame.lookAt(Rx(-1.6, -9) + V3(0, 5.8, 0), Rx(-1.6, 6) + V3(0, 5.8, 0)), V3(7, 4, 0.4), "TON PRÉNOM\n=\nTON POUVOIR", C(255, 245, 200), C(30, 30, 40))
	vit("Lucas", Rx(3, -5.5), 160, t, {g = {"montre_cote"}, voix = "lucas", bouche = "s_sourire"}); badge("Lucas", "LUCAS", "= ?", MAX.rouge)
	return glisse(vue(Rx(0.6, 8) + V3(0, 5, 0), Rx(0.6, -7) + V3(0, 4.8, 0)), vue(Rx(1.2, 5) + V3(0, 4.8, 0), Rx(1.2, -7) + V3(0, 4.6, 0)), k), 54
end)
-- 3. Léo, ça veut dire lion…
plan(T(3), function(t, k, d)
	lum("jour"); flou(4.6)
	vit("LeoLion", Rx(0, -2), 180, t, {g = {"hausse"}, yeux = "s_malin", bouche = "s_smirk", ampl = 1.3}); badge("LeoLion", "LÉO", "= lion", MAX.jaune)
	return face("LeoLion", lerp(5.6, 4.4, doux(k)), 0.3, 0, -0.8), 50
end)
-- 4. …quand Léo éternue (il prend son élan, tête en arrière, puis « ATCHOUM »)
plan(T(3) + 0.9, function(t, k, d)
	lum("jour"); flou(4.4)
	local elan = doux(k01(d, 0, 0.55))
	local coup = k01(d, 0.55, 0.7)
	local neck = d < 0.55 and -22 * elan or lerp(-22, 30, coup) - 6 * math.max(0, d - 0.9)
	vit("LeoLion", Rx(0, -2), 180, t, {a = {Neck = {neck, 0, 0}, Waist = {neck * 0.4, 0, 0}}, yeux = d < 0.55 and "s_surpris" or "s_fermes", bouche = d < 0.55 and "s_o" or "s_grand_o", ouverts = true})
	badge("LeoLion", "LÉO", "= lion", MAX.jaune)
	local cf = face("LeoLion", 4.6, 0.3, 0, -0.6)
	if d > 0.55 then cf = secousse(cf, t, 0.25 * (1 - k01(d, 0.6, 1.4))) end
	if d > 0.55 then P.panneau("Atchoum", CFrame.lookAt(Kit.tete(P.Ac.LeoLion).Position + V3(1.4, 1.1, 0.8), cf.Position), V3(2.6, 0.9, 0.05), "ATCHOUM !", MAX.jaune, C(30, 30, 40)) end
	return cf, 50
end)
-- 5. …toute la rue se couche.
plan(T(3) + 1.8, function(t, k, d)
	lum("jour")
	vit("LeoLion", Rx(0, -2), 180, t, {yeux = "s_fermes", bouche = "s_grand_o", a = {Neck = {20, 0, 0}}})
	local gens = {{"Jeune1", Rx(-6, 1), 90}, {"Jeune2", Rx(5, 2), -80}, {"Vieux1", Rx(-3, 5), 180}, {"Jeune3", Rx(7, -6), 20}, {"Vieux2", Rx(-4, -6), -30}, {"Jeune6", Rx(3, 6), 60}, {"Vieux5", Rx(-1, 9), 120}}
	for i, g in ipairs(gens) do
		local kk = doux(k01(d, 0.03 * i, 0.03 * i + 0.55))
		local dir = (g[2] - Rx(0, -2)) * V3(1, 0, 1); dir = dir.Unit
		chute(g[1], g[2] + dir * 7 * kk + V3(0, math.sin(kk * math.pi) * 3, 0), g[3], kk, t)
	end
	onde("OndeRue", Rx(0, -2) + V3(0, 0.3, 0), k01(d, 0, 0.9), 14, C(255, 255, 255))
	return secousse(vue(Rx(0, 17) + V3(0, 6, 0), Rx(0, 0) + V3(0, 1.6, 0)), t, 0.35 * (1 - k)), 64
end)
-- 6. Pierre a la peau en pierre. Il ne sent rien. Même pas les vaccins.
plan(T(4), function(t, k, d)
	lum("jour"); flou(5.2)
	vit("Pierre", Rx(0, -3), 180, t, {yeux = "s_blase", bouche = "s_ligne", a = {Neck = {0, -25 * doux(k01(d, 1.2, 1.6)), 0}}}); badge("Pierre", "PIERRE", "= pierre", MAX.gris)
	vit("Mere", Rx(2.6, -2.2), 90, t, {g = {"main_tendue"}, yeux = "s_surpris", bouche = d > 1.9 and "s_grand_o" or "s_o"})
	local avance = doux(k01(d, 0.3, 1.6))
	local pli = doux(k01(d, 1.7, 2.1))
	local base = Rx(lerp(1.9, 0.95, avance), -2.5) + V3(0, 3.3, 0)
	P.bloc("Seringue", CFrame.new(base + V3(0.6, 0.1, 0)) * CFrame.Angles(0, 0, math.rad(15)), V3(1.2, 0.25, 0.25), C(230, 235, 245))
	P.bloc("Aiguille", CFrame.new(base + V3(-0.15, -0.05, 0)) * CFrame.Angles(0, 0, math.rad(lerp(10, 95, pli))), V3(0.6, 0.06, 0.06), C(180, 180, 190), Enum.Material.Metal)
	return face("Pierre", lerp(7.5, 6.2, doux(k)), 0.1, 2.4, -1), 52
end)
-- 7. Victor = vainqueur. Il gagne tout. Le loto…
plan(T(5), function(t, k, d)
	lum("jour"); flou(5)
	local saut = math.abs(math.sin(d * 5.5)) * 0.7
	vit("Victor", Rx(0, -3) + V3(0, saut, 0), 180, t, {g = {"tient"}, yeux = "s_fermes", bouche = "s_rire", ampl = 1.4}); badge("Victor", "VICTOR", "= vainqueur", MAX.vert)
	P.panneau("Cheque", CFrame.lookAt(Rx(-2.3, -2.6) + V3(0, 2.4 + saut, 0), Rx(-2.3, 10) + V3(0, 2.4, 0)), V3(2.6, 1.3, 0.15), "LOTO\n1 000 000 €", C(255, 255, 255), MAX.vert)
	return face("Victor", lerp(7, 5.5, doux(k)), 0.4, 0.3, -0.8), 50
end)
-- 8. …les procès…
plan(T(5) + 2.2, function(t, k, d)
	lum("jour")
	local saut = math.abs(math.sin(d * 6)) * 0.9
	vit("Victor", Rx(-28, 11) + V3(0, saut, 0), 180, t, {g = {"bras_leves"}, yeux = "s_fermes", bouche = "s_rire"})
	P.panneau("Proces", CFrame.lookAt(Rx(-28, 7.5) + V3(0, 6.6, 0), Rx(-28, 20) + V3(0, 6.6, 0)), V3(6, 2, 0.2), "PROCÈS N°27 : GAGNÉ", C(40, 40, 50), C(255, 255, 255))
	vit("Vieux3", Rx(-24.5, 10), 140, t, {g = {"hausse"}, yeux = "s_triste", bouche = "s_triste", a = {Neck = {18, 0, 0}}})
	return glisse(vue(Rx(-27, 22) + V3(0, 5, 0), Rx(-27, 9) + V3(0, 4, 0)), vue(Rx(-27, 18) + V3(0, 4.6, 0), Rx(-27, 9) + V3(0, 4.2, 0)), k), 52
end)
-- 9. …même à cache-cache, alors qu'il est nul (il se cache derrière un poteau trop fin)
plan(T(5) + 3.7, function(t, k, d)
	lum("jour")
	P.bloc("Poteau", CFrame.new(Rx(15.6, 15.4) + V3(0, 4, 0)), V3(0.5, 8, 0.5), C(70, 70, 80), Enum.Material.Metal)
	vit("Victor", Rx(15.6, 16.4), 20, t, {yeux = "s_malin", bouche = "s_smirk", a = {Waist = {0, 0, 8}}})
	vit("Jeune4", Rx(11.5, 12), 40, t, {g = {"hausse"}, yeux = "s_sceptique", bouche = "s_ligne", a = {Neck = {0, math.sin(d * 2.5) * 35, 0}}})
	P.panneau("Trouve", CFrame.lookAt(Rx(19, 14.5) + V3(0, 3, 0), Rx(10, 4) + V3(0, 3, 0)), V3(3.6, 1.4, 0.15), "TROUVÉ ? NON.", C(255, 255, 255), MAX.rouge)
	return glisse(vue(Rx(12, 1) + V3(0, 4.5, 0), Rx(15, 15) + V3(0, 3, 0)), vue(Rx(13, 5) + V3(0, 4.2, 0), Rx(15, 15) + V3(0, 3.2, 0)), k), 52
end)
-- 10. Et Kevin.
plan(T(6), function(t, k, d)
	lum("jour"); flou(6)
	vit("Kevin", Rx(0, -3), 180, t, {yeux = "s_normal", bouche = "s_ligne", a = {Neck = {0, math.sin(d * 3) * 12, 0}}}); badge("Kevin", "KEVIN", "= ???", MAX.gris)
	return glisse(face("Kevin", 8, 0.6, 0, -1), face("Kevin", 6.5, 0.6, 0, -1), k), 50
end)
-- 11. Personne ne sait ce que veut dire Kevin (tout le monde hausse les épaules autour de lui)
plan(T(7), function(t, k, d)
	lum("jour")
	vit("Kevin", Rx(0, -3), 180, t, {yeux = "s_regard_droite", bouche = "s_ligne"}); badge("Kevin", "KEVIN", "= ???", MAX.gris)
	for i, g in ipairs({{"Jeune1", Rx(-3, -1), 150}, {"Vieux1", Rx(3, -1.2), 210}, {"Jeune2", Rx(-2, -6), 170}, {"Vieux2", Rx(2.4, -6), 190}}) do
		vit(g[1], g[2], g[3], t, {g = {"hausse"}, yeux = "s_sceptique", bouche = "s_ligne", a = {Neck = {0, 0, math.sin(d * 4 + i) * 12}}})
	end
	return glisse(vue(Rx(0, 9) + V3(0, 5, 0), Rx(0, -3) + V3(0, 3.6, 0)), vue(Rx(0, 7) + V3(0, 4.6, 0), Rx(0, -3) + V3(0, 3.8, 0)), k), 54
end)
-- 12. Même pas Kevin.
plan(T(8), function(t, k, d)
	lum("jour"); flou(4.4)
	vit("Kevin", Rx(0, -3), 180, t, {g = {"hausse"}, yeux = "s_sceptique", bouche = "s_vague", a = {Neck = {0, 0, -14 * doux(k01(d, 0, 0.5))}}}); badge("Kevin", "KEVIN", "= ???", MAX.gris)
	return face("Kevin", lerp(5, 4.3, doux(k)), 0.3, 0, -0.8), 48
end)
-- 13. Moi, c'est Lucas. Pierre précieuse.
plan(T(9), function(t, k)
	lum("jour"); flou(4.6); brille(false)
	vit("Lucas", Rx(0, -9), 180, t, {voix = "lucas", bouche = "s_sourire"}); badge("Lucas", "LUCAS", "= lumière", MAX.rouge)
	return face("Lucas", lerp(6, 4.5, doux(k)), 0.2, 0.4, -0.9), 48
end)
-- 14. Mon pouvoir ? Je brille. (la lumière monte)
plan(T(10), function(t, k, d)
	lum("nuit_dedans"); chambre(true)
	local n = doux(k01(d, 0.4, 1.3))
	brille(true, 0.15 + 0.85 * n)
	vit("Lucas", O_CHAMBRE + V3(2, 0, 0), 170, t, {g = n > 0.3 and {"bras_leves"} or nil, yeux = n > 0.3 and "s_fermes" or "s_normal", voix = "lucas", bouche = "s_rire"})
	return glisse(vue(O_CHAMBRE + V3(3.5, 5, 8), O_CHAMBRE + V3(2, 3.6, 0)), vue(O_CHAMBRE + V3(3, 4.6, 6), O_CHAMBRE + V3(2, 3.8, 0)), k), 52
end)
-- 15. Un peu. Dans le noir. Comme une veilleuse.
plan(T(11), function(t, k, d)
	lum("nuit_dedans"); chambre(true); brille(true, 0.3 + math.sin(t * 3) * 0.03)
	vit("Lucas", O_CHAMBRE + V3(1.2, 0, -7), 180, t, {yeux = "s_blase", voix = "lucas", bouche = "s_ligne"})
	allonge("Jeune5", O_CHAMBRE + V3(-3, 2.1, -4.2), 180, t, "s_fermes", "s_petit_sourire")
	return glisse(vue(O_CHAMBRE + V3(5, 7, 7), O_CHAMBRE + V3(-1, 2.4, -5)), vue(O_CHAMBRE + V3(4, 6, 4), O_CHAMBRE + V3(-0.5, 2.8, -5.4)), k), 52
end)
-- 16. Les voisins me louent pour les nuits d'orage.
plan(T(12), function(t, k, d)
	lum("nuit_dedans"); chambre(true); brille(true, 0.35)
	vit("Lucas", O_CHAMBRE + V3(2.5, 0, -6), 165, t, {g = {"tient"}, yeux = "s_blase", voix = "lucas", bouche = "s_ligne"})
	P.panneau("Tarif", CFrame.lookAt(O_CHAMBRE + V3(1.9, 3.4, -4.6), O_CHAMBRE + V3(4, 5, 7.5)), V3(2.6, 1.5, 0.12), "VEILLEUSE\n5 € / NUIT", C(255, 255, 255), C(30, 30, 40))
	local entre = doux(k01(d, 0, 0.9))
	local pos = O_CHAMBRE + V3(lerp(-7, -3.6, entre), 0, lerp(3, 0, entre))
	if entre < 1 then
		P.poser("Pere", P.racine(pos, -50), somme(Kit.marche(t, 26), P.vie(t, 4, 0.5))); P.visage("Pere", "s_fermes", "s_sourire")
	else
		vit("Pere", pos, -50, t, {g = {"main_tendue"}, yeux = "s_fermes", bouche = "s_sourire"})
	end
	return vue(O_CHAMBRE + V3(4, 5, 7.5), O_CHAMBRE + V3(0, 3.2, -3)), 54
end)
-- 17. Ma petite sœur, Clément : celle qui pardonne.
plan(T(13), function(t, k, d)
	lum("jour"); flou(5); brille(false)
	vit("Clemence", Rx(1.1, -10), 170, t, {g = {"salut"}, a = {RightElbow = {0, 0, math.sin(d * 7) * 25}}, yeux = "s_fermes", bouche = "s_sourire"}); badge("Clemence", "CLÉMENCE", "= celle qui pardonne", MAX.bleu)
	vit("Lucas", Rx(-1.3, -10.5), 190, t, {voix = "lucas"})
	return glisse(vue(Rx(0, -3) + V3(0, 4, 0), Rx(0, -10) + V3(0, 3, 0)), vue(Rx(0.4, -5) + V3(0, 3.4, 0), Rx(0.6, -10) + V3(0, 2.8, 0)), k), 50
end)
-- 18. J'ai mangé son gâteau d'anniversaire… (le gâteau va et vient vers la bouche)
plan(T(14), function(t, k, d)
	lum("interieur"); chambre(false)
	local croque = (math.sin(d * 7) + 1) / 2
	vit("Lucas", O_CHAMBRE + V3(1.4, 0, -3), 160, t, {g = {"tient"}, a = {RightShoulder = {35 * croque, 0, 0}, RightElbow = {40 * croque, 0, 0}}, yeux = "s_fermes", bouche = croque > 0.6 and "s_grand_o" or "s_rire", ouverts = true})
	local tete = Kit.tete(P.Ac.Lucas).Position
	P.bloc("Gateau", CFrame.new(tete + V3(0.5, lerp(-1.7, -0.6, croque), lerp(1.1, 0.8, croque))), V3(0.6, 0.6, 0.6), C(250, 160, 190))
	vit("Clemence", O_CHAMBRE + V3(-2.4, 0, -1.6), -72, t, {yeux = "s_triste", bouche = "s_triste"})
	return glisse(vue(O_CHAMBRE + V3(0, 5, 8), O_CHAMBRE + V3(0, 3, -2)), vue(O_CHAMBRE + V3(0.6, 4.4, 5.5), O_CHAMBRE + V3(0.3, 3.2, -2.2)), k), 50
end)
-- 19. …elle m'a fait un câlin. (Clément vient serrer Lucas)
plan(T(14) + 1.9, function(t, k, d)
	lum("interieur"); chambre(false); flou(5)
	local va = doux(k01(d, 0, 0.7))
	vit("Lucas", O_CHAMBRE + V3(0.7, 0, -2.6), 160, t, {yeux = va > 0.9 and "s_surpris" or "s_peur", bouche = "s_vague"})
	local pos = O_CHAMBRE + V3(lerp(-2.4, -0.6, va), 0, lerp(-1.6, -1.6, va))
	vit("Clemence", pos, -59, t, {g = va > 0.6 and {"deux_mains"} or nil, a = va < 1 and Kit.marche(t, 22) or {}, yeux = "s_fermes", bouche = "s_sourire"})
	return vue(O_CHAMBRE + V3(1.5, 4.2, 5.6), O_CHAMBRE + V3(0, 3, -2)), 46
end)
-- 20. Une nouvelle famille en face. Leur fils s'appelait… (ils portent les cartons)
plan(T(15), function(t, k, d)
	lum("jour"); taille("Maxime", 1)
	for i, b in ipairs({V3(-3, 0.9, 2), V3(-1.2, 0.9, 3), V3(-2.1, 2.5, 2.4), V3(3, 0.9, 1.5)}) do
		P.bloc("Carton" .. i, CFrame.new(Rx(20, 9) + b) * CFrame.Angles(0, 0.3 * i, 0), V3(1.8, 1.8, 1.8), C(190, 150, 100), Enum.Material.Cardboard)
	end
	for i, g in ipairs({{"Vieux4", Rx(17.5, 9), 20}, {"Mere", Rx(23.5, 9.5), 20}, {"Maxime", Rx(20.5, 8), 20}}) do
		local pos = g[2] + V3(0, 0, -d * 0.9)
		P.poser(g[1], P.racine(pos, g[3]), somme(Kit.marche(t + i * 0.3, 24), gestes({"tient"}), P.vie(t, i, 0.4)))
		P.visage(g[1], g[1] == "Maxime" and "s_triste" or "s_normal", g[1] == "Maxime" and "s_ligne" or "s_sourire")
	end
	return glisse(vue(Rx(12, -8) + V3(0, 6, 0), Rx(20, 7) + V3(0, 2.5, 0)), vue(Rx(15, -6) + V3(0, 5, 0), Rx(20, 6) + V3(0, 3, 0)), k), 50
end)
-- 21. Maxime, ça veut dire le plus grand.
plan(T(16), function(t, k, d)
	lum("jour"); flou(4.6); taille("Maxime", 1)
	vit("Maxime", Rx(20.5, 5.5), 20, t, {yeux = "s_normal", bouche = "s_ligne"}); badge("Maxime", "MAXIME", "= le plus grand", MAX.violet)
	return face("Maxime", lerp(5.6, 4.4, doux(k)), 0.3, 0, -0.9), 48
end)
-- 22. Lundi, deux mètres (il grandit sous nos yeux)
plan(T(17), function(t, k, d)
	lum("jour")
	geant(lerp(1.2, 2, doux(k)), Rx(0, -10.5), 180, t, {yeux = "s_surpris", bouche = "s_o"})
	P.panneau("Jour", CFrame.lookAt(Rx(6, -6) + V3(0, 6, 0), Rx(6, 10) + V3(0, 6, 0)), V3(4.5, 1.6, 0.2), "LUNDI", C(255, 255, 255), C(30, 30, 40))
	return vue(Rx(2, 10) + V3(0, 5.5, 0), Rx(2, -11) + V3(0, lerp(4.5, 6.5, k), 0)), 55
end)
-- 23. Mardi, plus haut que la mairie.
plan(T(17) + 1.6, function(t, k, d)
	lum("jour"); geant(lerp(8, 11, doux(k)), V3(-372, MAIRIE, 280), 200, t, {yeux = "s_surpris", bouche = "s_o", ampl = 0.6})
	P.panneau("Jour", CFrame.lookAt(V3(-412, MAIRIE + 8, 336), V3(-404, MAIRIE + 10, 392)), V3(10, 3.5, 0.3), "MARDI", C(255, 255, 255), C(30, 30, 40))
	return vue(V3(-404, MAIRIE + 10, 392), V3(-392, MAIRIE + lerp(18, 26, k), 290)), 62
end)
-- 24. Mercredi, il marchait dans les nuages.
plan(T(17) + 3.2, function(t, k, d)
	lum("jour"); L.Atmosphere.Density = 0.42; L.Atmosphere.Haze = 2
	local pos = V3(-462, MAIRIE, 246) + V3(d * 2.2, 0, d * 1.2)
	taille("Maxime", 30)
	P.poser("Maxime", P.racine(pos, 160), somme(Kit.marche(t, 18), P.vie(t, 7, 0.5))); P.visage("Maxime", "s_normal", "s_ligne")
	P.panneau("Jour", CFrame.lookAt(V3(-404, MAIRIE + 5, 352), V3(-400, MAIRIE + 2, 372)), V3(5, 1.8, 0.2), "MERCREDI", C(255, 255, 255), C(30, 30, 40))
	return vue(V3(-404, MAIRIE + 2, 372), V3(-445, MAIRIE + 86, 250)), 80
end)
-- 25. Et il avait faim. Tout le temps. (il se frotte le ventre, regarde en bas)
plan(T(18), function(t, k, d)
	lum("jour")
	geant(12, G, 180, t, {g = {"deux_mains"}, a = {RightElbow = {math.sin(d * 6) * 15, 0, 0}, Neck = {20, 0, 0}}, yeux = "s_triste", bouche = (math.floor(d * 3) % 2 == 0) and "s_o" or "s_grand_o"})
	local h = teteMax()
	return vue(h + V3(6, -10, lerp(48, 40, k)), h + V3(0, -6, 0)), 50
end)
-- 26. Il a mangé le stade de foot. Avec les cages. (la cage monte jusqu'à sa bouche)
plan(T(19), function(t, k, d)
	lum("jour"); stade(true)
	local m = doux(k01(d, 0.2, 1.4))
	geant(12, O_STADE + V3(46, 0, 12), 90, t, {g = {"tient"}, a = {RightShoulder = {60 * m, 0, 0}, RightElbow = {50 * m, 0, 0}}, yeux = "s_fermes", bouche = (m > 0.9 and math.floor(d * 4) % 2 == 0) and "s_grand_o" or "s_rire"})
	local h = teteMax()
	P.bloc("CageMain", CFrame.new(h:Lerp(O_STADE + V3(36, 3, 6), 1 - m) + V3(-3 * m, -2 * m, -2 * m)) * CFrame.Angles(0, 0, math.rad(30)), V3(0.6, 0.6, 10.6), C(245, 245, 245))
	return vue(O_STADE + V3(-14, 30, 82), O_STADE + V3(26, 24, 6)), 66
end)
-- 27. Léo a rugi…
plan(T(20), function(t, k, d)
	lum("jour")
	vit("LeoLion", G + V3(8, 0, 34), 15, t, {g = {"bras_leves"}, a = {Neck = {-10, math.sin(d * 18) * 8, 0}}, yeux = "s_colere", bouche = "s_grand_o", ouverts = true})
	local cf = face("LeoLion", 5, 0.4, 0, -0.6)
	P.panneau("Roar", CFrame.lookAt(Kit.tete(P.Ac.LeoLion).Position + V3(-1.6, 1.2, 1), cf.Position), V3(2.6, 0.9, 0.05), "ROAAAR !", MAX.jaune, C(30, 30, 40))
	return secousse(cf, t, 0.12), 50
end)
-- 28. …Maxime a ri.
plan(T(20) + 0.95, function(t, k, d)
	lum("jour")
	geant(12, G, 180, t, {a = {Neck = {-10 + math.sin(d * 10) * 8, 0, 0}, Waist = {math.sin(d * 10) * 4, 0, 0}}, yeux = "s_fermes", bouche = "s_rire", ouverts = true})
	vit("LeoLion", G + V3(8, 0, 34), 15, t, {g = {"bras_leves"}, yeux = "s_peur", bouche = "s_o"})
	return vue(G + V3(12, 2.5, 44), G + V3(4, 28, 0)), 72
end)
-- 29. Pierre l'a frappé. Pierre s'est cassé.
plan(T(21), function(t, k, d)
	lum("jour")
	geant(12, G, 180, t, {yeux = "s_blase", bouche = "s_ligne"})
	local coup = doux(k01(d, 0.2, 0.55))
	if d < 0.85 then
		vit("Pierre", G + V3(2, 0, 9 - coup * 1.2), 0, t, {g = {"main_tendue"}, a = {RightShoulder = {30 * coup, 0, 0}}, yeux = "s_colere", bouche = "s_dents"})
		return vue(G + V3(13, 3.5, 16), G + V3(1, 4, 6)), 58
	end
	local c = doux(k01(d, 0.85, 1.3))
	chute("Pierre", G + V3(3, 0, 11), 30, c * -1, t, "s_pleure", "s_triste")
	for i = 1, 6 do
		local vol = (i % 3 + 1) * c
		P.bloc("Caillou" .. i, CFrame.new(G + V3(1 + i * 0.7 * (0.5 + c), 0.3 + math.sin(c * math.pi) * vol, 13 + (i % 3))), V3(0.5, 0.4, 0.5), C(140, 140, 142), Enum.Material.Slate)
	end
	P.panneau("Crac", CFrame.lookAt(G + V3(6, 4.5, 14), G + V3(4, 6, 24)), V3(3.2, 1.5, 0.15), "CRAC", C(255, 255, 255), MAX.rouge)
	return secousse(vue(G + V3(4, 6.5, 24), G + V3(3, 1.6, 12)), t, 0.2 * (1 - c)), 52
end)
-- 30. Victor a voulu le battre. Mais Victor gagne toujours.
plan(T(22), function(t, k, d)
	lum("jour"); flou(5); geant(12, G, 180, t, {yeux = "s_sceptique", bouche = "s_ligne"})
	local boxe = math.sin(d * 9)
	vit("Victor", G + V3(0, 0, 24), 180, t, {g = {"deux_mains"}, a = {RightShoulder = {25 * math.max(0, boxe), 0, 0}, LeftShoulder = {25 * math.max(0, -boxe), 0, 0}, Waist = {0, boxe * 8, 0}}, yeux = "s_colere", bouche = "s_smirk"})
	badge("Victor", "VICTOR", "= vainqueur", MAX.vert)
	return face("Victor", lerp(6, 4.8, doux(k)), 0.6, 0, -0.9), 52
end)
-- 31. Alors il a gagné le droit d'être mangé en premier. (le géant l'attrape)
plan(T(23), function(t, k, d)
	lum("jour")
	local prise = doux(k01(d, 0.5, 1.5))
	geant(12, G, 180, t, {g = {"deux_mains"}, a = {RightShoulder = {40 * prise, 0, 0}, Neck = {10, 0, 0}}, yeux = "s_fermes", bouche = prise > 0.5 and "s_grand_o" or "s_o"})
	local h = teteMax()
	local depart, arrivee = G + V3(0, 0.6, 14), h + V3(0, -3, 4)
	vit("Victor", depart:Lerp(arrivee, prise), 180, t, {g = {"bras_leves"}, yeux = "s_fermes", bouche = "s_rire"})
	P.bloc("Podium", CFrame.new(G + V3(0, 0.3, 14)), V3(3, 0.6, 3), C(240, 200, 60))
	P.panneau("Prix", CFrame.lookAt(G + V3(4.2, 6, 16), G + V3(6, 7, 38)), V3(4.4, 1.8, 0.2), "1er PRIX :\nÊTRE MANGÉ", C(255, 255, 255), MAX.vert)
	return vue(G + V3(6, 4, 48), G + V3(0, lerp(12, 22, prise), 6)), 70
end)
-- 32. Et Kevin ?
plan(T(24), function(t, k, d)
	lum("jour"); flou(4.6)
	vit("Kevin", G + V3(14, 0, 32), 0, t, {yeux = "s_surpris", bouche = "s_o", a = {Neck = {-18, 0, 0}}}); badge("Kevin", "KEVIN", "= ???", MAX.gris)
	return face("Kevin", 4.8, 0.2, 0, -0.6), 48
end)
-- 33. Kevin a regardé Maxime. Et Kevin est parti. (il se retourne et s'en va en marchant)
plan(T(25), function(t, k, d)
	lum("jour"); geant(12, G, 180, t, {yeux = "s_sceptique", bouche = "s_o"})
	local tour = doux(k01(d, 0.8, 1.3))
	local lacet = lerp(0, -100, tour)
	local p0 = G + V3(14, 0, 32)
	local rac = P.racine(p0, lacet)
	local pas = math.max(0, d - 1.3)
	local pos = p0 + rac.LookVector * pas * 3.2
	if pas > 0 then
		P.poser("Kevin", P.racine(pos, lacet), somme(Kit.marche(t, 26), P.vie(t, 6, 0.4))); P.visage("Kevin", "s_blase", "s_ligne")
	else
		vit("Kevin", pos, lacet, t, {yeux = "s_blase", bouche = "s_ligne", a = {Neck = {-18 * (1 - tour), 0, 0}}})
	end
	return vue(G + V3(22, 4.5, 54), G + V3(10, 10, 20)), 60
end)
-- 34. Il ne restait plus que moi. Et Clément.
plan(T(26), function(t, k, d)
	crepuscule(); brille(false); geant(12, G, 180, t, {yeux = "s_colere", bouche = "s_ligne", ampl = 0.6})
	vit("Lucas", G + V3(-1.4, 0, 24), 0, t, {yeux = "s_peur", bouche = "s_vague"})
	vit("Clemence", G + V3(1.4, 0, 24), 0, t, {yeux = "s_normal", bouche = "s_ligne"})
	return glisse(vue(G + V3(0, 3.2, 38), G + V3(0, 24, 0)), vue(G + V3(0, 2.8, 33), G + V3(0, 20, 0)), k), 64
end)
-- 35. Maxime s'est penché sur nous. Sa bouche, la taille du collège.
plan(T(27), function(t, k, d)
	crepuscule(); taille("Maxime", 12)
	local pen = doux(k01(d, 0, 1.6))
	P.poser("Maxime", CFrame.new(G + V3(0, 0, 4)) * CFrame.Angles(0, math.rad(180), 0) * CFrame.Angles(math.rad(-35 * pen), 0, 0), somme(gestes({"deux_mains"}), P.vie(t, 7, 0.4)))
	P.visage("Maxime", "s_colere", pen > 0.6 and "s_grand_o" or "s_o")
	vit("Lucas", G + V3(-1.4, 0, 24), 0, t, {yeux = "s_peur", bouche = "s_vague", a = {Neck = {-25, 0, 0}}})
	vit("Clemence", G + V3(1.4, 0, 24), 0, t, {yeux = "s_normal", bouche = "s_ligne", a = {Neck = {-25, 0, 0}}})
	return glisse(vue(G + V3(3, 2.4, 34), G + V3(0, 26, 14)), vue(G + V3(2, 2.2, 31), G + V3(0, 22, 16)), k), 70
end)
-- 36. J'ai fait la seule chose que je sais faire. J'ai éclairé.
plan(T(28), function(t, k, d)
	crepuscule(); flou(5)
	local n = doux(k01(d, 1.4, 2.3))
	brille(n > 0.01, n)
	vit("Lucas", G + V3(-1.4, 0, 24), 180, t, {g = n > 0.2 and {"bras_leves"} or nil, yeux = n > 0.2 and "s_fermes" or "s_peur", voix = "lucas", bouche = "s_ligne"})
	return face("Lucas", lerp(6, 4.6, doux(k)), 0.4, 0, -0.8), 48
end)
-- 37. Et Clément a levé la tête.
plan(T(29), function(t, k, d)
	crepuscule(); flou(4.6); brille(true, 0.5)
	vit("Clemence", G + V3(1.4, 0, 24), 0, t, {yeux = "s_normal", bouche = "s_petit_sourire", a = {Neck = {lerp(15, -12, doux(k)), 0, 0}}})
	return face("Clemence", 4.6, -0.5, 0, 0.4), 48
end)
-- 38. « Je te pardonne. »
plan(T(30), function(t, k, d)
	crepuscule(); flou(4.2); brille(true, 0.5)
	vit("Clemence", G + V3(1.4, 0, 24), 0, t, {yeux = "s_normal", voix = "clemence", bouche = "s_petit_sourire", a = {Neck = {-12, 0, 0}}})
	return face("Clemence", lerp(4.6, 3.9, doux(k)), -0.6, 0, 0.5), 46
end)
-- 39. Le stade. Victor. Tout.
plan(T(31), function(t, k, d)
	crepuscule(); geant(12, G, 180, t, {yeux = "s_surpris", bouche = "s_o", a = {Neck = {15, 0, 0}}})
	local h = teteMax()
	return vue(h + V3(0, -5, lerp(30, 22, doux(k))), h + V3(0, -1, 0)), 50
end)
-- 40. Il s'est mis à pleurer.
plan(T(32), function(t, k, d)
	crepuscule(); geant(12, G, 180, t, {g = {"deux_mains"}, a = {Neck = {20, math.sin(d * 9) * 5, 0}, Waist = {math.sin(d * 9) * 3, 0, 0}}, yeux = "s_pleure", bouche = "s_triste", ouverts = true})
	local h = teteMax()
	return vue(h + V3(4, -6, lerp(32, 26, k)), h + V3(0, -2, 0)), 52
end)
-- 41. Et il a rétréci jusqu'à la taille d'un enfant de sept ans. (en continu)
plan(T(33), function(t, k, d)
	crepuscule(); brille(true, 0.5)
	local s = lerp(12, 1, doux(k))
	geant(s, G + V3(0, 0, lerp(4, 18, doux(k))), 180, t, {yeux = "s_pleure", bouche = "s_triste", ampl = 0.6})
	vit("Lucas", G + V3(-1.6, 0, 22.5), 15, t, {yeux = "s_surpris", bouche = "s_o", a = {Neck = {lerp(-25, 5, doux(k)), 0, 0}}})
	vit("Clemence", G + V3(1.4, 0, 22.5), -15, t, {yeux = "s_triste", bouche = "s_petit_sourire", a = {Neck = {lerp(-25, 5, doux(k)), 0, 0}}})
	return vue(G + V3(4, lerp(6, 3.6, k), lerp(38, 30, k)), G + V3(0, lerp(18, 2.6, doux(k)), 18)), lerp(64, 50, k)
end)
-- 42. Parce que c'en était un. (Clément le serre dans ses bras)
plan(T(34), function(t, k, d)
	crepuscule(); flou(5); brille(true, 0.5); taille("Maxime", 1)
	vit("Maxime", G + V3(0, 0, 18.4), 180, t, {g = {"deux_mains"}, yeux = "s_pleure", bouche = "s_petit_sourire", ouverts = true})
	vit("Clemence", G + V3(0.1, 0, 20.2), 0, t, {g = {"deux_mains"}, yeux = "s_fermes", bouche = "s_sourire"})
	vit("Lucas", G + V3(-2.6, 0, 22.5), 30, t, {yeux = "s_triste", bouche = "s_petit_sourire"})
	return glisse(vue(G + V3(8.5, 3.4, 20.5), G + V3(-0.4, 2.5, 19.6)), vue(G + V3(6, 3, 20.2), G + V3(-0.2, 2.6, 19.4)), k), 44
end)
-- 43. Depuis, Maxime habite chez nous. Il dort avec ma lumière allumée.
plan(T(35), function(t, k, d)
	lum("nuit_dedans"); chambre(true); taille("Maxime", 1); brille(true, 0.35)
	allonge("Maxime", O_CHAMBRE + V3(-3, 2.1, -4.2), 180, t, "s_fermes", "s_petit_sourire")
	vit("Lucas", O_CHAMBRE + V3(0.8, 0, -7.3), 180, t, {yeux = "s_blase", voix = "lucas", bouche = "s_ligne"})
	return glisse(vue(O_CHAMBRE + V3(5, 7, 7), O_CHAMBRE + V3(-1, 2.2, -5)), vue(O_CHAMBRE + V3(3.6, 5.6, 3.6), O_CHAMBRE + V3(-0.6, 2.8, -5.6)), k), 52
end)
-- 44. Et ce matin, on a enfin découvert ce que voulait dire Kevin.
plan(T(36), function(t, k, d)
	lum("jour"); flou(4.6); brille(false)
	vit("Kevin", Rx(8, 2), 180, t, {yeux = "s_malin", bouche = "s_smirk", a = {Neck = {0, 0, math.sin(d * 2) * 8}}}); badge("Kevin", "KEVIN", "= ???", MAX.gris)
	return face("Kevin", lerp(5.4, 4.2, doux(k)), 0.3, 0, -0.8), 48
end)
-- 45. On ne retrouve plus la boulangerie. (il mâche)
plan(T(37), function(t, k, d)
	lum("jour"); cacherBoulangerie(true)
	vit("Kevin", V3(-402, -22.95, 4), 180, t, {yeux = "s_malin", bouche = (math.floor(d * 5) % 2 == 0) and "s_smirk" or "s_o"}); badge("Kevin", "KEVIN", "= ???", MAX.gris)
	P.panneau("Enseigne", CFrame.new(V3(-397, -22.4, 2)) * CFrame.Angles(math.rad(-80), 0, math.rad(15)), V3(6, 1.4, 0.2), "BOULANGERIE", C(250, 235, 200), C(120, 70, 30))
	for i = 1, 5 do P.bloc("Miette" .. i, CFrame.new(V3(-404 + i * 1.1, -22.8, 5.5 + (i % 2))), V3(0.3, 0.2, 0.3), C(215, 165, 90)) end
	return glisse(vue(V3(-402, -17, 18), V3(-402, -19.5, 2)), vue(V3(-402, -18, 12), V3(-402, -19.4, 3)), k), 55
end)

-- ---------------------------------------------------------------- état et tournage
-- ---------------------------------------------------------------- effets : pouvoirs permanents + moments forts
function E.effets(t, cam)
	local vus = P.vus
	local function entre(a, b) return t >= a and t < b end
	-- pouvoirs permanents (dès que le personnage est à l'image)
	if vus.LeoLion then criniere("LeoLion", 1) end
	if vus.Victor then eclats("Or", P.Ac.Victor.UpperTorso.Position, 9, 1.7, t, OR, 0.2, 1.4) end
	if vus.Kevin then
		local h = Kit.tete(P.Ac.Kevin).Position
		for i = 1, 3 do
			local a = t * 1.6 + i * 2.1
			local p = h + V3(math.cos(a) * 1.3, 1.1 + math.sin(t * 2 + i) * 0.2, math.sin(a) * 1.3)
			P.panneau("Question" .. i, CFrame.lookAt(p, cam), V3(0.55, 0.7, 0.04), "?", C(255, 255, 255), C(120, 120, 130))
		end
	end
	if vus.Clemence then
		local c = P.Ac.Clemence.UpperTorso.Position
		for i = 1, 3 do
			local y = ((t * 0.7 + i / 3) % 1)
			coeur("CoeurC" .. i, c + V3(math.cos(i * 2.1) * 1.4, y * 3 - 0.5, math.sin(i * 2.1) * 0.8), 0.45 * (1 - y * 0.6), cam)
		end
	end
	local v = vus.Lucas and P.Ac.Lucas.UpperTorso:FindFirstChild("Veilleuse")
	if v and v.Enabled then
		local n = (v.Brightness - 0.5) / 5.5
		eclats("Cristal", P.Ac.Lucas.UpperTorso.Position, 10, 1.8 + n, t, CYAN, 0.22, 1.6)
		rayons("Lucas", n, t, cam)
	end
	-- l'éternuement : onde de choc devant la bouche
	local tE = T(3) + 0.9 + 0.55
	if entre(tE, tE + 0.9) then onde("OndeAtchoum", Kit.tete(P.Ac.LeoLion).Position + V3(0, -0.3, 1), k01(t, tE, tE + 0.8), 2.4, C(255, 255, 255), cam) end
	-- Pierre : l'aiguille se plie dans une gerbe d'étincelles
	if entre(T(4) + 1.6, T(4) + 2.4) then eclats("Etincelle", Rx(0.95, -2.5) + V3(-0.3, 3.25, 0), 12, 0.6, t * 3, C(255, 230, 120), 0.12, 0.5) end
	-- Victor : pluie de billets (loto), confettis (procès)
	if entre(T(5), T(5) + 2.2) then pluie("Billet", Rx(0, -3), 26, 4, 9, t, {C(120, 190, 110), C(90, 160, 90)}, V3(0.9, 0.05, 0.45), 3) end
	if entre(T(5) + 2.2, T(5) + 3.7) then pluie("Confetti", Rx(-28, 11), 46, 5, 10, t, {C(255, 80, 80), C(255, 210, 60), C(80, 160, 255), C(120, 220, 120)}, V3(0.28, 0.28, 0.05), 4) end
	-- Maxime grandit : nuages de poussière
	if entre(T(17), T(18)) and vus.Maxime then
		local p = P.Ac.Maxime.HumanoidRootPart.Position
		local s = P.Ac.Maxime:GetScale()
		local base = V3(p.X, (t < T(17) + 1.6) and RUE or MAIRIE, p.Z)
		for i = 1, 7 do
			local a = i / 7 * math.pi * 2
			local g = (0.8 + 0.4 * math.sin(t * 3 + i)) * s
			local b = P.bloc("Poussiere" .. i, CFrame.new(base + V3(math.cos(a) * 1.6 * s, 0.4 * s, math.sin(a) * 1.6 * s)), V3(g, g * 0.7, g), C(200, 190, 170), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
			b.Transparency = 0.25
		end
	end
	-- Pierre frappe le géant : étincelles
	if entre(T(21) + 0.4, T(21) + 1.1) then eclats("Choc", G + V3(1.8, 4.2, 7.4), 12, 0.9, t * 3, C(255, 230, 120), 0.18, 0.7) end
	-- Victor gagne : confettis
	if entre(T(23), T(24)) then pluie("Confetti", G + V3(0, 0, 14), 40, 6, 16, t, {C(255, 80, 80), C(255, 210, 60), C(80, 160, 255), C(120, 220, 120)}, V3(0.4, 0.4, 0.06), 5) end
	-- le pardon de Clémence : onde rose et cœurs
	if entre(T(30), T(31)) then
		local c = P.Ac.Clemence.UpperTorso.Position
		for i = 1, 6 do
			local y = ((t * 1.2 + i / 6) % 1)
			coeur("CoeurP" .. i, c + V3(math.cos(i) * (1 + y * 2), y * 4, math.sin(i) * 0.8), 0.5, cam)
		end
	end
	if entre(T(31), T(32)) then
		local h = teteMax()
		onde("OndeRose", h + V3(0, -3, 6), k01(t, T(31), T(31) + 1.4), 14, ROSE_P, cam)
		for i = 1, 8 do coeur("CoeurM" .. i, h + V3(math.cos(t + i) * 7, -6 + ((t * 2 + i) % 8), 4 + math.sin(t + i) * 2), 1.4, cam) end
	end
	-- il rétrécit dans un tourbillon rose
	if entre(T(33), T(34)) and vus.Maxime then
		local s = P.Ac.Maxime:GetScale()
		eclats("Tourbillon", P.Ac.Maxime.UpperTorso.Position, 16, 1.6 * s, t * 1.5, ROSE_P, 0.18 * s, 1.6 * s)
	end
	-- Kevin a mangé la boulangerie : il recrache des miettes
	if t >= T(37) and vus.Kevin then
		local h = Kit.tete(P.Ac.Kevin).CFrame
		for i = 1, 6 do
			local u = (t * 1.5 + i / 6) % 1
			P.bloc("Crache" .. i, h * CFrame.new((rnd(i, 1) - 0.5) * 1.2 * u, -0.3 + u * 0.4 - u * u * 1.6, -0.6 - u * 2.4), V3(0.18, 0.14, 0.18), C(215, 165, 90))
		end
	end
end
table.sort(PL, function(a, b) return a.t < b.t end)
function E.etat(t)
	local k = 1
	for i, p in ipairs(PL) do if t >= p.t then k = i end end
	local fin = PL[k + 1] and PL[k + 1].t or E.DUREE
	local d = t - PL[k].t
	P.debutImage()
	cacherBoulangerie(false)
	local cf, fov = PL[k].f(t, math.clamp(d / (fin - PL[k].t), 0, 1), d)
	E.effets(t, cf.Position)
	P.finImage(); P.finProps()
	Kit.camera(cf, fov)
	return k
end
--- vérifie que tout l'épisode s'affiche sans erreur (une image sur 5)
function E.essai()
	local err = {}
	for i = 0, math.floor(E.DUREE * E.FPS), 5 do
		local ok, e = pcall(E.etat, i / E.FPS)
		if not ok then table.insert(err, i .. ":" .. tostring(e)) ; if #err > 5 then break end end
	end
	return #PL .. " plans, " .. #err .. " erreurs " .. table.concat(err, " | ")
end
function E.nImages() return math.ceil(E.DUREE * E.FPS) end
function E.tourner(pause, depart)
	Kit.marqueur(2047)
	Kit.tournage_fixe(E.etat, E.nImages(), E.FPS, pause or 0.6, depart)
	return E.nImages()
end
E.PLANS = PL
return E
