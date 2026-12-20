-- « Dans cette ville… » : les soirs de pleine lune, la lune descend regarder par les fenêtres — version ANIMÉE
-- (22/11/2026, méthode validée sur « Prénom » : image par image à 30 i/s, visages v7, membres d'un seul bloc, actions
-- visibles). Léo narre avec la voix du narrateur de GTA 6 (locuteur « leo », lèvres à l'image), papi a sa voix.
-- La lune : sphère, cratères, un œil qui cligne et regarde ; « toc toc » = elle cogne la vitre (secousse).
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
local D = require(SS.A14BDonnees)
P.donnees(D)
for k, v in pairs(require(SS.KitV6)) do Kit.CALQUES[k] = v end
for k, v in pairs(require(SS.KitV7)) do Kit.CALQUES[k] = v end
P.MEMBRES_DROITS = true
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
for _, c in ipairs({"Bloom", "DepthOfField"}) do
	if not L:FindFirstChild(c) then local e = Instance.new(c .. "Effect"); e.Name = c; e.Parent = L end
end
local E = {DUREE = D.duree, FPS = 30}
local function T(i) return P.debut(i) end
local doux, lerp = P.doux, P.lerp
local BOUL = -22.95
local RUE = -23
local CH = V3(2500, -20, -40)        -- chambre de Léo (fenêtre au fond)
local O = V3(2500, -20, 0)           -- salon (fenêtre au fond)
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)
local LUNE = C(235, 228, 190)
local function Rx(x, z) return V3(x, RUE, z) end
local function k01(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end
local function rnd(i, s) return (math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1 end

-- ---------------------------------------------------------------- outils communs (comme B01B)
local function lum(nom)
	P.lumiere(nom)
	L.ShadowSoftness = 0.15
	L.Bloom.Intensity = 0.4; L.Bloom.Size = 18; L.Bloom.Threshold = 1.4
	L.DepthOfField.Enabled = false
	L.Atmosphere.Density = 0.3; L.Atmosphere.Haze = 0
end
local function flou(dist)
	local d = L.DepthOfField
	d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 3; d.FarIntensity = 0.35; d.NearIntensity = 0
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
local function bouche(qui, t, fermee)
	local e = P.energie(qui, t)
	if e < 0.12 then return fermee end
	if e < 0.4 then return "s_mi" end
	return (math.floor(t * 9) % 3 == 2) and "s_o" or "s_ouverte"
end
local function vit(nom, pos, lacet, t, o)
	o = o or {}
	local a = somme(gestes(o.g), P.vie(t, graine(nom), o.ampl or 1, o.voix), o.a or {})
	P.poser(nom, P.racine(pos, lacet), a)
	local yeux = o.yeux or "s_normal"
	if not o.ouverts and Kit.cligne(t, graine(nom)) then yeux = "s_cligne" end
	local b = o.bouche or "s_petit_sourire"
	if o.voix then b = bouche(o.voix, t, b) end
	P.visage(nom, yeux, b)
end
local function marche(nom, pos, lacet, t, yeux, b)
	P.poser(nom, P.racine(pos, lacet), somme(Kit.marche(t, 26), P.vie(t, graine(nom), 0.4)))
	P.visage(nom, yeux or "s_normal", b or "s_petit_sourire")
end
local function allonge(nom, pos, lacet, t, yeux, b)
	local respire = math.sin(t * 2.2 + graine(nom)) * 0.05
	P.poser(nom, CFrame.new(pos + V3(0, 0.55 + respire, 0)) * CFrame.Angles(0, math.rad(lacet or 0), 0) * CFrame.Angles(math.rad(-90), 0, 0) * CFrame.new(0, -1.2, 0), {})
	P.visage(nom, yeux or "s_fermes", b or "s_o")
end
local function vue(pos, cible) return CFrame.lookAt(pos, cible) end
local function face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.4) end
local function glisse(a, b, k) return a:Lerp(b, doux(math.clamp(k, 0, 1))) end
local function secousse(cf, t, a) return cf * CFrame.new(math.noise(t * 17, 1) * a, math.noise(t * 19, 2) * a, 0) * CFrame.Angles(0, 0, math.noise(t * 13, 3) * a * 0.05) end
local function panneau(nom, pos, vers, taille, texte, fond, encre) return P.panneau(nom, CFrame.lookAt(pos, vers), taille, texte, fond, encre) end
--- « Zzz » qui montent au-dessus d'un dormeur
local function zzz(nom, pos, t, cam)
	for i = 1, 3 do
		local u = (t * 0.6 + i / 3) % 1
		local p = pos + V3(0.6 + u * 1.2, u * 2.6, 0)
		local b = panneau(nom .. i, p, cam, V3(0.9, 0.9, 0.05) * (0.6 + u * 0.6), "Z", BLANC, C(90, 120, 200))
		b.Transparency = u * 0.6
	end
end
--- « TOC » : la lune cogne la vitre deux fois (temps des coups dans le plan) ; renvoie le décalage de la lune
local function toc(d, a, b) return -0.9 * (math.exp(-math.max(0, d - a) * 14) * (d >= a and 1 or 0) + math.exp(-math.max(0, d - b) * 14) * (d >= b and 1 or 0)) end

-- ---------------------------------------------------------------- la lune (œil qui cligne et regarde)
local function lune(nom, centre, d, vers, t, o)
	o = o or {}
	local b = P.bloc(nom, CFrame.new(centre), V3(d, d, d), LUNE, Enum.Material.Neon, Enum.PartType.Ball)
	local dir = (vers - centre).Unit
	local droite = dir:Cross(Vector3.yAxis).Unit
	local haut = droite:Cross(dir).Unit
	for k, c in ipairs({{-0.28, 0.25, 0.16}, {0.3, -0.22, 0.12}, {0.18, 0.32, 0.09}, {-0.32, -0.3, 0.1}}) do
		local p = centre + (dir * 0.93 + droite * c[1] * 1.6 + haut * c[2] * 1.6).Unit * d * 0.47
		P.bloc(nom .. "Cr" .. k, CFrame.new(p), V3(d * c[3], d * c[3], d * c[3]), C(200, 195, 160), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	end
	-- paupière : clignement régulier, ou fermeture imposée (o.ferme 0..1)
	local ferme = o.ferme or 0
	if not o.ouvert and ((t * 1.0 + (o.g or 0)) % 3.1) < 0.14 then ferme = 1 end
	local oeil = centre + dir * d * 0.5 + haut * d * 0.04
	local h = math.max(0.04, 1 - 0.95 * ferme)
	P.bloc(nom .. "Blanc", CFrame.lookAt(oeil, oeil + dir) * CFrame.Angles(0, math.rad(90), 0), V3(0.15, d * 0.34 * h, d * 0.26), BLANC, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	local r = o.regard or Vector2.new(math.sin(t * 0.9) * 0.6, math.sin(t * 1.3) * 0.3)
	local pup = oeil + dir * 0.12 + droite * r.X * d * 0.07 + haut * r.Y * d * 0.07 * h
	P.bloc(nom .. "Pupille", CFrame.lookAt(pup, pup + dir) * CFrame.Angles(0, math.rad(90), 0), V3(0.16, d * 0.14 * math.min(1, h * 1.6), d * 0.14), NOIR, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	if o.cernes then
		local c = oeil - haut * d * 0.18 + dir * 0.05
		P.bloc(nom .. "Cerne", CFrame.lookAt(c, c + dir) * CFrame.Angles(0, math.rad(90), 0), V3(0.1, d * 0.08, d * 0.3), C(130, 110, 170), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	end
	return b
end

-- ---------------------------------------------------------------- décors
local function piece(o, mur, fx)
	fx = fx or 0
	P.bloc("PSol", CFrame.new(o + V3(0, -0.5, 0)), V3(24, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	P.bloc("PMurG", CFrame.new(o + V3(-12, 6, 0)), V3(0.6, 13, 18), mur)
	P.bloc("PMurD", CFrame.new(o + V3(12, 6, 0)), V3(0.6, 13, 18), mur)
	local g, dr = fx - 3, fx + 3
	P.bloc("PFondG", CFrame.new(o + V3((-12 + g) / 2, 6, -9)), V3(g + 12, 13, 0.6), mur)
	P.bloc("PFondD", CFrame.new(o + V3((dr + 12) / 2, 6, -9)), V3(12 - dr, 13, 0.6), mur)
	P.bloc("PFondB", CFrame.new(o + V3(fx, 1.5, -9)), V3(6, 3, 0.6), mur)
	P.bloc("PFondH", CFrame.new(o + V3(fx, 10.25, -9)), V3(6, 5.5, 0.6), mur)
	P.bloc("Vitre", CFrame.new(o + V3(fx, 5.25, -9)), V3(6, 4.5, 0.1), C(180, 210, 255), Enum.Material.Glass).Transparency = 0.7
	P.bloc("Croisee", CFrame.new(o + V3(fx, 5.25, -8.95)), V3(0.2, 4.5, 0.15), BLANC)
end
local function chambre()
	piece(CH, C(150, 185, 230), 2)
	P.bloc("Lit", CFrame.new(CH + V3(-5, 1, -4)), V3(5, 2, 8), C(120, 80, 50), Enum.Material.Wood)
	P.bloc("Couette", CFrame.new(CH + V3(-5, 2.3, -3)), V3(5.2, 0.6, 5.6), C(240, 150, 60), Enum.Material.Fabric)
	P.bloc("Commode", CFrame.new(CH + V3(7.5, 2, -7)), V3(4, 4, 2.4), C(170, 120, 70), Enum.Material.Wood)
	P.bloc("Cartable", CFrame.new(CH + V3(3.5, 0.9, -1)), V3(1.6, 1.8, 0.9), C(220, 60, 60), Enum.Material.Fabric)
end
local function salon(tele)
	piece(O, C(235, 215, 190), 3)
	P.bloc("Canape", CFrame.new(O + V3(-3, 1.2, 1)), V3(6, 2.4, 2.4), C(80, 110, 170), Enum.Material.Fabric)
	P.bloc("Meuble", CFrame.new(O + V3(-8, 1.2, -4)), V3(4.6, 2.4, 1.6), C(120, 85, 55), Enum.Material.Wood)
	local ecran = P.bloc("Ecran", CFrame.new(O + V3(-8, 4.4, -4)) * CFrame.Angles(0, math.rad(25), 0), V3(4, 2.6, 0.3), tele and C(110, 180, 255) or C(20, 22, 30), tele and Enum.Material.Neon or Enum.Material.SmoothPlastic)
end
local function telecommande(nom, pos, appuie)
	P.bloc(nom, CFrame.new(pos), V3(0.45, 1.1, 0.2), C(150, 150, 155))
	P.bloc(nom .. "Bouton", CFrame.new(pos + V3(0, 0.25, 0.12 - (appuie or 0) * 0.06)), V3(0.25, 0.25, 0.08), C(230, 40, 40), Enum.Material.Neon)
end
--- volets roulants : k = 0 ouverts, 1 fermés (ils descendent devant les fenêtres de la façade)
local function volets(x, z, n, k)
	for i = 1, n do
		local cx = x - 5 + i * 3.4
		local h = math.max(0.05, 3 * k)
		P.bloc("Volet" .. i, CFrame.new(Rx(cx, z) + V3(0, 7.5 - h / 2, 0)), V3(2.8, h, 0.3), C(110, 80, 50), Enum.Material.WoodPlanks)
		P.bloc("Caisson" .. i, CFrame.new(Rx(cx, z) + V3(0, 7.7, 0.1)), V3(3, 0.4, 0.5), C(90, 65, 40), Enum.Material.Wood)
	end
end

-- ---------------------------------------------------------------- plans : plan(début, function(t, k, d) → cf, fov)
local PL = {}
local function plan(t0, f) table.insert(PL, {t = t0, f = f}) end

-- 1. Les soirs de pleine lune, la lune descend regarder par les fenêtres. (elle descend)
plan(0, function(t, k, d)
	lum("nuit")
	local cam = Rx(0, 14) + V3(0, 6, 0)
	volets(0, -11.6, 3, 0)
	lune("Lune", Rx(6.5, -5) + V3(0, lerp(34, 12.5, doux(k01(d, 0, 2.6))), 0), 11, cam, t)
	panneau("Regle", Rx(0, -11) + V3(0, 3.2, 0), cam, V3(6.4, 1.6, 0.2), "PLEINE LUNE = VOLETS FERMÉS", BLANC, C(40, 50, 110))
	return glisse(vue(cam, Rx(2, -8) + V3(0, 12, 0)), vue(Rx(1, 12) + V3(0, 6, 0), Rx(2.5, -8) + V3(0, 9.5, 0)), k), 66
end)
-- 2. Toc toc. Un œil géant contre ta vitre.
plan(T(2), function(t, k, d)
	lum("nuit_dedans"); chambre()
	local recul = toc(d, 0.05, 0.32)
	lune("Lune", CH + V3(2, 5.2, -15.2 - recul), 12, CH + V3(2, 5, 6), t, {regard = Vector2.new(0, -0.1)})
	if d < 0.9 then panneau("Toc", CH + V3(2, 8.6, -8.6), CH + V3(2, 6, 6), V3(3, 1.1, 0.1), "TOC TOC", BLANC, NOIR) end
	local cf = vue(CH + V3(2, 5.4, lerp(5, 3.4, doux(k))), CH + V3(2, 5.2, -9))
	return secousse(cf, t, 0.18 * math.max(0, -recul)), 52
end)
-- 3. Tout le monde ferme ses volets. À 20 h pile. (ils descendent)
plan(T(3), function(t, k, d)
	lum("soir")
	local f = doux(k01(d, 0.3, 1.6))
	volets(0, -11.6, 3, f)
	vit("Vieux1", Rx(-1.6, -9.5), 0, t, {g = {"bras_leves"}, yeux = "s_peur", bouche = "s_vague", a = {RightShoulder = {0, 0, -40 * f}, LeftShoulder = {0, 0, 40 * f}}})
	vit("Jeune2", Rx(3, -9.5), 0, t, {g = {"bras_leves"}, yeux = "s_peur", bouche = "s_vague", a = {RightShoulder = {0, 0, -40 * f}, LeftShoulder = {0, 0, 40 * f}}})
	panneau("Heure", Rx(0, -11.5) + V3(0, 9.4, 0), Rx(0, 8) + V3(0, 6, 0), V3(3, 1.4, 0.1), (d < 1.1) and "19:59" or "20:00", BLANC, NOIR)
	return glisse(vue(Rx(0, 9) + V3(0, 5.8, 0), Rx(0, -10) + V3(0, 5.6, 0)), vue(Rx(0, 7) + V3(0, 5.4, 0), Rx(0, -10) + V3(0, 5.6, 0)), k), 54
end)
-- 4. Le boulanger dort dans son four. Éteint, quand même.
plan(T(4), function(t, k, d)
	lum("interieur"); flou(9)
	local o = V3(-400, BOUL, 12)
	P.bloc("Four", CFrame.new(o + V3(0, 2.6, -3.2)), V3(10, 5.2, 0.4), C(110, 110, 120), Enum.Material.Metal)
	P.bloc("FourHaut", CFrame.new(o + V3(0, 5, -1)), V3(10, 0.4, 4.8), C(110, 110, 120), Enum.Material.Metal)
	P.bloc("FourBas", CFrame.new(o + V3(0, 0.2, -1)), V3(10, 0.4, 4.8), C(90, 90, 100), Enum.Material.Metal)
	P.bloc("FourG", CFrame.new(o + V3(-4.8, 2.6, -1)), V3(0.4, 5.2, 4.8), C(110, 110, 120), Enum.Material.Metal)
	P.bloc("FourD", CFrame.new(o + V3(4.8, 2.6, -1)), V3(0.4, 5.2, 4.8), C(110, 110, 120), Enum.Material.Metal)
	allonge("Boulanger", o + V3(-0.6, 1.25, 0.2), 90, t, "s_fermes", (math.floor(t * 1.2) % 2 == 0) and "s_o" or "s_mi")
	local cam = o + V3(0, 6.6, 11)
	zzz("Zzz", Kit.tete(P.Ac.Boulanger).Position, t, cam)
	if d > 1.2 then panneau("Eteint", o + V3(2.6, 6, 1.3), cam, V3(2.6, 0.9, 0.1), "ÉTEINT ✓", BLANC, C(40, 170, 80)) end
	return glisse(vue(o + V3(0, 6.6, 11), o + V3(0, 2.6, -0.8)), vue(o + V3(0, 5.8, 9), o + V3(0, 2.6, -0.8)), k), 58
end)
-- 5. Le maire dort dans son coffre-fort. Avec ses médailles.
plan(T(5), function(t, k, d)
	lum("interieur"); flou(8)
	local o = O + V3(0, 0, 160)
	P.bloc("Sol", CFrame.new(o + V3(0, -0.5, 0)), V3(14, 1, 12), C(80, 80, 90))
	P.bloc("Coffre", CFrame.new(o + V3(0, 3, -4.3)), V3(10, 6, 0.4), C(70, 75, 85), Enum.Material.Metal)
	P.bloc("CoffreHaut", CFrame.new(o + V3(0, 5.8, -1.8)), V3(10, 0.4, 5.4), C(70, 75, 85), Enum.Material.Metal)
	P.bloc("CoffreBas", CFrame.new(o + V3(0, 0.2, -1.8)), V3(10, 0.4, 5.4), C(60, 64, 72), Enum.Material.Metal)
	P.bloc("CoffreG", CFrame.new(o + V3(-4.8, 3, -1.8)), V3(0.4, 6, 5.4), C(70, 75, 85), Enum.Material.Metal)
	P.bloc("CoffreD", CFrame.new(o + V3(4.8, 3, -1.8)), V3(0.4, 6, 5.4), C(70, 75, 85), Enum.Material.Metal)
	P.bloc("CoffrePorte", CFrame.new(o + V3(5, 3, 0.9)) * CFrame.Angles(0, math.rad(-lerp(110, 70, doux(k))), 0) * CFrame.new(2.7, 0, 0), V3(5.4, 5.6, 0.6), C(90, 95, 105), Enum.Material.Metal)
	allonge("Maire", o + V3(-0.6, 1.05, -1.4), 90, t, "s_fermes", "s_sourire")
	for i = 1, 3 do P.bloc("Medaille" .. i, CFrame.new(o + V3(-1.6 + i * 0.8, 4.4, 0.4)) * CFrame.Angles(0, t * 2 + i, math.rad(90)), V3(0.1, 0.6, 0.6), C(240, 200, 60), Enum.Material.Neon, Enum.PartType.Cylinder) end
	local cam = o + V3(0, 7, 11.5)
	zzz("Zzz", Kit.tete(P.Ac.Maire).Position, t, cam)
	return glisse(vue(cam, o + V3(0, 2.8, -1.8)), vue(o + V3(0, 6.2, 9.5), o + V3(0, 2.8, -1.8)), k), 58
end)
-- 6. Les chats rentrent tout seuls. Les pigeons aussi.
plan(T(6), function(t, k, d)
	lum("soir")
	local o = Rx(-12, -9)
	P.bloc("Porte", CFrame.new(o + V3(0, 3.2, -2.6)), V3(3, 6.4, 0.2), C(110, 70, 40), Enum.Material.Wood)
	P.bloc("Chatiere", CFrame.new(o + V3(0, 0.7, -2.45)), V3(1.3, 1.2, 0.1), C(40, 30, 25))
	local cz = lerp(3.5, -2.2, doux(k01(d, 0, 1.2)))
	local pas = math.sin(t * 14) * 0.08
	P.bloc("Chat", CFrame.new(o + V3(-0.1, 0.65 + pas, cz)), V3(1, 0.9, 1.8), C(240, 150, 60))
	P.bloc("ChatTete", CFrame.new(o + V3(-0.1, 1.35 + pas, cz - 1.1)), V3(1, 0.9, 0.9), C(240, 150, 60))
	for e = -1, 1, 2 do
		P.bloc("ChatOreille" .. e, CFrame.new(o + V3(-0.1 + e * 0.3, 2.0 + pas, cz - 1.1)), V3(0.25, 0.45, 0.25), C(240, 150, 60))
		P.bloc("ChatOeil" .. e, CFrame.new(o + V3(-0.1 + e * 0.22, 1.45 + pas, cz - 1.57)), V3(0.16, 0.22, 0.05), NOIR)
	end
	P.bloc("ChatQueue", CFrame.new(o + V3(-0.1, 1.4, cz + 1.1)) * CFrame.Angles(math.rad(-40 + math.sin(t * 5) * 20), 0, 0), V3(0.2, 1.2, 0.2), C(240, 150, 60))
	local saut = math.abs(math.sin(t * 8)) * 0.4
	local pz = lerp(4, -1.5, doux(k01(d, 0.6, 1.8)))
	P.bloc("Pigeon", CFrame.new(o + V3(1.6, 0.6 + saut, pz)), V3(1, 0.9, 1.4), C(95, 105, 140))
	P.bloc("PigeonTete", CFrame.new(o + V3(1.6, 1.3 + saut, pz - 0.8)), V3(0.6, 0.6, 0.6), C(95, 105, 140))
	panneau("Maison", o + V3(0, 7.2, -2.4), o + V3(0, 4, 8), V3(3, 0.9, 0.1), "À LA MAISON", BLANC, C(120, 120, 130))
	return vue(o + V3(4, 5.5, 12.5), o + V3(0.6, 1.6, 0)), 50
end)
-- 7. Et la lune regarde. Elle prend des notes. (le crayon écrit, les lignes apparaissent)
plan(T(7), function(t, k, d)
	lum("nuit")
	local cam = Rx(0, 10) + V3(0, 6, 0)
	volets(0, -11.6, 3, 1)
	lune("Lune", Rx(-3.5, -5) + V3(0, 12.5 + math.sin(t) * 0.4, 0), 10, cam, t, {regard = Vector2.new(0.7, -0.4)})
	local n = math.floor(k01(d, 0.3, 2.4) * 3)
	local txt = "NOTES" .. ((n >= 1) and "\n- volets : OK" or "") .. ((n >= 2) and "\n- volets : OK" or "") .. ((n >= 3) and "\n- Léo : ???" or "")
	local pn = Rx(4.5, -4) + V3(0, 11, 0)
	panneau("Notes", pn, cam, V3(4, 4.6, 0.1), txt, BLANC, NOIR)
	P.bloc("Crayon", CFrame.new(pn + V3(-0.6 + math.sin(t * 9) * 0.6, -1 + n * 0.5 - 0.6, 0.9)) * CFrame.Angles(0, 0, math.rad(35)), V3(0.25, 2.2, 0.25), C(250, 200, 50))
	return glisse(vue(Rx(0.5, 14) + V3(0, 7, 0), Rx(0.5, -6) + V3(0, 11, 0)), vue(Rx(0.5, 11) + V3(0, 8, 0), Rx(0.5, -6) + V3(0, 11.5, 0)), k), 64
end)
-- 8. Moi, c'est Léo. Et moi, je ne ferme jamais mes volets.
plan(T(8), function(t, k, d)
	lum("nuit_dedans"); chambre(); flou(5)
	vit("Leo", CH + V3(0, 0, -3), 180, t, {voix = "leo", g = {"hausse"}, yeux = "s_malin", bouche = "s_smirk"})
	return glisse(face("Leo", 6.2, 0.6, 0.6, -0.9), face("Leo", 4.6, 0.4, 0.4, -0.9), k), 50
end)
-- 9. Pas par courage. Par flemme. (il bâille sur son lit)
plan(T(9), function(t, k, d)
	lum("nuit_dedans"); chambre()
	local baille = d > 0.5 and d < 1.2
	allonge("Leo", CH + V3(-5, 3.1, -4.6), 180, t, baille and "s_fermes" or "s_blase", baille and "s_grand_o" or "s_ligne")
	panneau("Flemme", CH + V3(-5, 6.8, -5), CH + V3(-1, 6.6, 5), V3(3.4, 1.1, 0.1), "FLEMME : 100 %", BLANC, C(120, 120, 130))
	return glisse(vue(CH + V3(-1, 6.6, 5), CH + V3(-4.6, 2.6, -3.6)), vue(CH + V3(-2, 5.6, 2.8), CH + V3(-4.8, 2.8, -4)), k), 52
end)
-- 10. Ce soir-là, la lune est descendue. Juste devant ma fenêtre. (Léo se tourne vers la vitre)
plan(T(10), function(t, k, d)
	lum("nuit_dedans"); chambre()
	lune("Lune", CH + V3(2, lerp(16, 5.5, doux(k01(d, 0, 1.8))), -19), 16, CH + V3(2, 5, 8), t, {regard = Vector2.new(-0.5, -0.4)})
	local tour = doux(k01(d, 1.2, 1.8))
	vit("Leo", CH + V3(-2, 0, -2), lerp(160, 0, tour), t, {yeux = tour > 0.5 and "s_surpris" or "s_normal", bouche = tour > 0.5 and "s_grand_o" or "s_ligne"})
	return glisse(vue(CH + V3(0, 6, 9), CH + V3(0.5, 4.6, -6)), vue(CH + V3(-0.5, 5.4, 6.5), CH + V3(0.5, 4.8, -6)), k), 56
end)
-- 11. Toc toc. Un œil gros comme un bus.
plan(T(11), function(t, k, d)
	lum("nuit_dedans"); chambre()
	local recul = toc(d, 0.05, 0.32)
	lune("Lune", CH + V3(2, 5.2, -15.2 - recul), 12, CH + V3(2, 5, 6), t, {regard = Vector2.new(0.3 * math.sin(t * 3), -0.2)})
	if d > 0.8 then panneau("Bus", CH + V3(2, 8.6, -8.6), CH + V3(2, 6, 6), V3(4, 1.1, 0.1), "ŒIL = 1 BUS", BLANC, C(230, 60, 60)) end
	return secousse(vue(CH + V3(2, 5.4, lerp(3.4, 2.4, doux(k))), CH + V3(2, 5.2, -9)), t, 0.18 * math.max(0, -recul)), 50
end)
-- 12. Elle a regardé sous mon lit. Dans mes tiroirs. Dans mon cartable. (le rayon fouille, la tête de Léo suit)
plan(T(12), function(t, k, d)
	lum("nuit_dedans"); chambre()
	local cibles = {CH + V3(-5, 0.5, -2), CH + V3(7.5, 2.5, -5.8), CH + V3(3.5, 1, -0.5)}
	local seg = math.clamp(d / 1.3, 0, 2)
	local i0 = math.floor(seg) + 1
	local cible = cibles[math.min(i0, 3)]:Lerp(cibles[math.min(i0 + 1, 3)], doux(seg % 1))
	local source = CH + V3(2, 5.2, -9.2)
	lune("Lune", CH + V3(2, 5.2, -15.2), 12, cible, t, {regard = Vector2.new(0, -0.6), ouvert = true})
	local dist = (cible - source).Magnitude
	local r = P.bloc("Rayon", CFrame.lookAt(source, cible) * CFrame.new(0, 0, -dist / 2) * CFrame.Angles(0, math.rad(90), 0), V3(dist, 2.2, 2.2), C(255, 250, 200), Enum.Material.Neon, Enum.PartType.Cylinder)
	r.Transparency = 0.72
	vit("Leo", CH + V3(1.5, 0, 2.5), 150, t, {yeux = "s_surpris", bouche = "s_o", a = {Neck = {15, math.deg(math.atan2((cible - CH).X - 1.5, (cible - CH).Z - 2.5)) - 150, 0}}})
	return vue(CH + V3(6, 7, 9), CH + V3(0, 2.6, -3)), 60
end)
-- 13. Elle cherchait quelque chose. (l'œil fouille partout)
plan(T(13), function(t, k, d)
	lum("nuit_dedans"); chambre()
	lune("Lune", CH + V3(2, 5.2, -15.2), 12, CH + V3(2, 5, 6), t, {regard = Vector2.new(math.sin(t * 7) * 0.8, math.cos(t * 5) * 0.5), ouvert = true})
	panneau("Quoi", CH + V3(2, 8.6, -8.6), CH + V3(2, 6, 6), V3(1.4, 1.2, 0.1), "?", BLANC, NOIR)
	return vue(CH + V3(2, 5.4, 3.6), CH + V3(2, 5.2, -9)), 52
end)
-- 14. Elle m'a montré un dessin : une télécommande grise, un gros bouton rouge. (la feuille monte devant la vitre)
plan(T(14), function(t, k, d)
	lum("nuit_dedans"); chambre(); flou(4)
	local p = CH + V3(2, lerp(1, 5.2, doux(k01(d, 0, 0.8))), -8.4)
	P.bloc("Papier", CFrame.new(p) * CFrame.Angles(0, 0, math.rad(math.sin(t * 3) * 3)), V3(3.6, 4.4, 0.05), C(250, 248, 235))
	P.bloc("Dessin", CFrame.new(p + V3(0, -0.2, 0.05)), V3(1.1, 2.8, 0.03), C(150, 150, 155))
	P.bloc("DessinBouton", CFrame.new(p + V3(0, 0.6, 0.08)), V3(0.6, 0.6, 0.03), C(230, 40, 40))
	return glisse(vue(CH + V3(2, 5.2, -2.6), CH + V3(2, 5.2, -8.4)), vue(CH + V3(2, 5.2, -3.6), CH + V3(2, 5.2, -8.4)), k), 50
end)
-- 15. Perdue en 1969, le jour où des gens étaient venus la visiter. (drapeau qui flotte)
plan(T(15), function(t, k, d)
	lum("nuit")
	local cam = Rx(0, 10) + V3(0, 8, 0)
	local c = Rx(0, -5) + V3(0, 13, 0)
	lune("Lune", c, 11, cam, t, {regard = Vector2.new(0.5, 0.4)})
	P.bloc("Mat", CFrame.new(c + V3(2.6, 6, 1.6)) * CFrame.Angles(0, 0, math.rad(-20)), V3(0.25, 4, 0.25), BLANC)
	P.panneau("Drapeau", CFrame.lookAt(c + V3(3.9, 7.1, 1.8), cam) * CFrame.Angles(0, math.rad(math.sin(t * 6) * 15), 0), V3(2.6, 1.5, 0.05), "1969", BLANC, C(40, 60, 140))
	return glisse(vue(Rx(0, 16) + V3(0, 9, 0), c + V3(1.2, 2, 0)), vue(Rx(1, 12) + V3(0, 10, 0), c + V3(1.6, 2.4, 0)), k), 60
end)
-- 16. Impossible de s'éteindre : pas dormi depuis 50 ans. (œil mi-clos, cernes)
plan(T(16), function(t, k, d)
	lum("nuit")
	local cam = Rx(0, 14) + V3(0, 9, 0)
	local c = Rx(0, -5) + V3(0, 12.5, 0)
	lune("Lune", c + V3(0, math.sin(t * 1.5) * 0.3, 0), 12, cam, t, {regard = Vector2.new(0, -0.3), cernes = true, ferme = 0.45 + 0.15 * math.sin(t * 2), ouvert = true})
	P.panneau("Sommeil", CFrame.lookAt(c + V3(0, -6.6, 7), cam), V3(6, 1.8, 0.1), "SOMMEIL : 0 h DEPUIS 50 ANS", C(250, 220, 90), NOIR)
	return glisse(vue(cam, c + V3(0, -2.6, 0)), vue(Rx(0, 11) + V3(0, 10, 0), c + V3(0, -2.2, 0)), k), 60
end)
-- 17. Depuis, elle fouille toutes les fenêtres. (elle passe de fenêtre en fenêtre)
plan(T(17), function(t, k, d)
	lum("nuit")
	local cam = Rx(10, 12) + V3(0, 7, 0)
	P.bloc("Immeuble", CFrame.new(Rx(10, -13) + V3(0, 9, 0)), V3(14, 18, 1), C(150, 140, 160), Enum.Material.Brick)
	for i = 0, 5 do P.bloc("Fen" .. i, CFrame.new(Rx(6 + (i % 3) * 4, -12.4) + V3(0, 5 + math.floor(i / 3) * 6, 0)), V3(2.4, 3, 0.2), C(255, 220, 120), Enum.Material.Neon) end
	local etape = d * 1.6
	local i = math.floor(etape) % 6
	local j = (i + 1) % 6
	local function fen(n) return Rx(6 + (n % 3) * 4, -7.6) + V3(0, 5 + math.floor(n / 3) * 6, 0) end
	local p = fen(i):Lerp(fen(j), doux(math.clamp((etape % 1) * 2 - 1, 0, 1)))
	lune("Lune", p, 7, p + (cam - p).Unit * 10 + V3(0, 0, -5), t, {regard = Vector2.new(-0.5, 0.2), ouvert = true})
	return vue(cam, Rx(10, -8) + V3(0, 9, 0)), 62
end)
-- 18. J'ai cherché avec elle. Le grenier. La cave. Le garage. (trois pièces, la lampe torche fouille)
plan(T(18), function(t, k, d)
	lum("nuit_dedans"); flou(7)
	local o = O + V3(0, 0, 120)
	local piece_ = math.min(3, math.floor(d / 1.08) + 1)
	local noms = {"GRENIER", "CAVE", "GARAGE"}
	local murs = {C(140, 110, 80), C(110, 100, 95), C(120, 125, 130)}
	P.bloc("GrSol", CFrame.new(o + V3(0, -0.5, 0)), V3(14, 1, 12), C(110, 90, 70), Enum.Material.WoodPlanks)
	P.bloc("GrMur", CFrame.new(o + V3(0, 5, -6)), V3(14, 11, 0.6), murs[piece_], piece_ == 2 and Enum.Material.Brick or Enum.Material.WoodPlanks)
	for i = 1, 4 do P.bloc("Carton" .. i, CFrame.new(o + V3(-5 + i * 2, 1 + (i % 2) * 0.4, -4)), V3(1.8, 2 + (i % 2) * 0.8, 1.6), C(190, 150, 100), Enum.Material.Cardboard) end
	vit("Leo", o + V3(0.6, 0, -1), 160 + math.sin(t * 2.5) * 30, t, {g = {"tient"}, yeux = "s_sceptique", bouche = "s_ligne"})
	local lampe = P.bloc("Torche", CFrame.new(Kit.tete(P.Ac.Leo).Position + V3(0.8, -1.5, 1)), V3(0.4, 0.4, 1), C(255, 230, 120), Enum.Material.Neon)
	local l = lampe:FindFirstChild("L") or Instance.new("SpotLight", lampe); l.Name = "L"; l.Brightness = 3; l.Range = 16; l.Face = Enum.NormalId.Front
	P.panneau("Piece", CFrame.lookAt(o + V3(-3.6, 7, -5.6), o + V3(0, 5, 8)), V3(3.4, 1, 0.1), noms[piece_], BLANC, C(120, 120, 130))
	return vue(o + V3(0, 4.8, 7.5), o + V3(-0.4, 3.4, -2)), 52
end)
-- 19. Rien.
plan(T(19), function(t, k, d)
	lum("nuit_dedans"); flou(5)
	vit("Leo", O + V3(0, 0, 122), 180, t, {g = {"hausse"}, yeux = "s_blase", bouche = "s_ligne", voix = "leo"})
	return face("Leo", lerp(5.2, 4.4, doux(k)), 0.3, 0, -0.8), 48
end)
-- 20. Elle a soupiré. Toutes les marées de la planète ont bougé. (la mer monte)
plan(T(20), function(t, k, d)
	lum("nuit")
	local o = V3(2500, -20, 240)
	local monte = doux(k01(d, 0.4, 1.8))
	P.bloc("Mer", CFrame.new(o + V3(0, -0.3 + monte * 2.2, -10)), V3(80, 1, 40), C(40, 90, 160), Enum.Material.Glass)
	P.bloc("Vague", CFrame.new(o + V3(0, 1.2 + monte * 2, lerp(-2, 3, monte) + math.sin(t * 3) * 0.6)) * CFrame.Angles(math.rad(25), 0, 0), V3(40, 2.4, 3), C(90, 150, 220), Enum.Material.Glass)
	P.bloc("Sable", CFrame.new(o + V3(0, -0.4, 8)), V3(80, 1, 16), C(230, 210, 160), Enum.Material.Sand)
	lune("Lune", o + V3(0, 14, -30), 14, o + V3(0, 6, 14), t, {regard = Vector2.new(0, -0.3), ferme = d < 0.8 and 0.6 or 0, ouvert = true})
	for i = 1, 5 do
		local u = (d * 1.2 + i / 5) % 1
		local s = P.bloc("Souffle" .. i, CFrame.new(o + V3(-6 + i * 2.4, 12 - u * 6, -22 + u * 14)), V3(1.8, 0.2, 0.2), BLANC, Enum.Material.Neon)
		s.Transparency = 0.4 + u * 0.6
	end
	P.panneau("Maree", CFrame.lookAt(o + V3(0, 5.6, 2), o + V3(0, 5, 14)), V3(5, 1.3, 0.1), monte > 0.5 and "MARÉE : + 3 MÈTRES" or "MARÉE : NORMALE", BLANC, C(40, 90, 160))
	return glisse(vue(o + V3(0, 6, 14), o + V3(0, 7, -10)), vue(o + V3(0, 5, 11), o + V3(0, 6.5, -10)), k), 60
end)
-- 21. Papi est descendu en pyjama. Il a allumé la télé. (il marche, vise, la télé s'allume)
plan(T(21), function(t, k, d)
	lum("nuit_dedans")
	local allume = d > 1.7
	salon(allume)
	local va = doux(k01(d, 0, 1.2))
	local pos = O + V3(lerp(4, -0.5, va), 0, lerp(3, -0.5, va))
	if va < 1 then marche("Papi", pos, -70, t, "s_fermes", "s_sourire")
	else vit("Papi", pos, -60, t, {g = {"main_tendue"}, yeux = "s_fermes", bouche = "s_sourire"}) end
	telecommande("Tel", Kit.tete(P.Ac.Papi).Position + V3(-1.2, -1.5, 0.4), allume and 1 or 0)
	return glisse(vue(O + V3(2, 5.6, 11), O + V3(-1.5, 4, -2)), vue(O + V3(1, 5.4, 9), O + V3(-2.5, 4, -2)), k), 58
end)
-- 22. Avec une télécommande grise. Un gros bouton rouge. (le pouce appuie)
plan(T(22), function(t, k, d)
	lum("nuit_dedans"); salon(true); flou(4)
	vit("Papi", O + V3(-1, 0, -1), 180, t, {g = {"tient"}, yeux = "s_fermes", bouche = "s_sourire"})
	local p = Kit.tete(P.Ac.Papi).Position + V3(0.8, -1.5, 1)
	local app = (math.sin(t * 6) > 0.6) and 1 or 0
	telecommande("Tel", p, app)
	return glisse(vue(p + V3(0, 0.8, 4.4), p), vue(p + V3(0, 0.6, 3.4), p), k), 44
end)
-- 23. « Elle marche super bien, celle-là. »
plan(T(23), function(t, k, d)
	lum("nuit_dedans"); salon(true); flou(5)
	vit("Papi", O + V3(-1, 0, -1), 180, t, {g = {"tient"}, yeux = "s_fermes", voix = "papi", bouche = "s_sourire"})
	telecommande("Tel", Kit.tete(P.Ac.Papi).Position + V3(0.8, -1.5, 1))
	return face("Papi", lerp(5.6, 4.6, doux(k)), 0.6, 0, -0.9), 46
end)
-- 24. Toc toc. (la lune à la fenêtre du salon ; papi se retourne)
plan(T(24), function(t, k, d)
	lum("nuit_dedans"); salon(true)
	local recul = toc(d, 0.0, 0.28)
	lune("Lune", O + V3(3, 5.2, -15.2 - recul), 12, O + V3(1, 5, 6), t, {regard = Vector2.new(-0.5, -0.2), ouvert = true})
	local tour = doux(k01(d, 0.15, 0.6))
	vit("Papi", O + V3(0, 0, -1), lerp(180, 20, tour), t, {g = {"tient"}, yeux = "s_surpris", bouche = "s_grand_o"})
	telecommande("Tel", Kit.tete(P.Ac.Papi).Position + V3(-0.8, -1.5, -1))
	if d < 0.9 then panneau("Toc", O + V3(3, 8.6, -8.6), O + V3(3, 6, 6), V3(3, 1.1, 0.1), "TOC TOC", BLANC, NOIR) end
	return secousse(vue(O + V3(-1, 5.6, 8), O + V3(1.4, 5, -6)), t, 0.18 * math.max(0, -recul)), 54
end)
-- 25. Papi l'avait. Depuis 1969. (papi fier ; derrière, l'œil de la lune se plisse)
plan(T(25), function(t, k, d)
	lum("nuit_dedans"); salon(true); flou(6)
	vit("Papi", O + V3(-1, 0, -1), 180, t, {g = {"tient"}, yeux = "s_malin", bouche = "s_smirk"})
	telecommande("Tel", Kit.tete(P.Ac.Papi).Position + V3(0.8, -1.5, 1))
	lune("Lune", O + V3(3, 5.2, -15.2), 12, O + V3(-1, 5, 6), t, {regard = Vector2.new(-0.6, -0.4), ferme = 0.55, ouvert = true})
	P.panneau("Depuis", CFrame.lookAt(Kit.tete(P.Ac.Papi).Position + V3(0.6, 1.7, 0.6), O + V3(1, 5, 6)), V3(2.6, 0.9, 0.05), "DEPUIS 1969", C(250, 200, 40), NOIR)
	return glisse(face("Papi", 7.5, 1, 1.4, -0.6), face("Papi", 6, 0.8, 1.2, -0.6), k), 50
end)

-- ---------------------------------------------------------------- état et tournage
table.sort(PL, function(a, b) return a.t < b.t end)
function E.etat(t)
	local k = 1
	for i, p in ipairs(PL) do if t >= p.t then k = i end end
	local fin = PL[k + 1] and PL[k + 1].t or E.DUREE
	local d = t - PL[k].t
	P.debutImage()
	local cf, fov = PL[k].f(t, math.clamp(d / (fin - PL[k].t), 0, 1), d)
	P.finImage(); P.finProps()
	Kit.camera(cf, fov)
	return k
end
function E.essai()
	local err = {}
	for i = 0, math.floor(E.DUREE * E.FPS), 7 do
		local ok, e = pcall(E.etat, i / E.FPS)
		if not ok then table.insert(err, i .. ":" .. tostring(e)) ; if #err > 5 then break end end
	end
	return #PL .. " plans, " .. #err .. " erreurs " .. table.concat(err, " | ")
end
function E.nImages() return math.ceil(E.DUREE * E.FPS) end
E.PLANS = PL
return E
