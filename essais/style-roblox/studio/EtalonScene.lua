-- Étalon interne (jamais publié) : reproduction d'un passage de 6,4 s d'une vidéo de référence
-- (chambre de Peter : Rose saute sur le lit, « En fait, Peter, je préfère celui-là ! », Peter regarde Léo,
-- Léo furieux, puis la foule devant la résidence). Sert à mesurer l'écart de qualité avec la référence.
local SS = game:GetService("ServerStorage")
local HS = game:GetService("HttpService")
local Kit = require(SS.Kit)
local D = require(SS.Decors)

local E = {}
-- énergie de la voix : module EtalonBouche (texte JSON) s'il existe, sinon servi en HTTP (studio/bouche.json)
local BOUCHE = HS:JSONDecode(SS:FindFirstChild("EtalonBouche") and require(SS.EtalonBouche) or HS:GetAsync("http://127.0.0.1:8768/bouche.json", true))
E.DUREE = BOUCHE.duree
local C = Color3.fromRGB

local function k01(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end
local function doux(x) return x * x * (3 - 2 * x) end
local function lerp(a, b, k) return a + (b - a) * k end
local function racine(p, lacet) return CFrame.new(p) * CFrame.Angles(0, math.rad(lacet or 0), 0) end
local function energie(qui, t)
	local e = BOUCHE[qui]; local i = math.clamp(math.floor(t * 30) + 1, 1, #e); return e[i]
end

-- Énergie moyennée sur ±3 images : la tête suit la voix sans à-coups (la bouche garde l'énergie brute)
local function energie_lisse(qui, t)
	local s = 0
	for d = -3, 3 do s += energie(qui, t + d / 30) end
	return s / 7
end

local Ac
function E.distribution()
	local dossier = workspace:FindFirstChild("Acteurs") or Instance.new("Folder", workspace)
	dossier.Name = "Acteurs"; dossier:ClearAllChildren()
	local PEAU = C(242, 205, 172)
	Kit.acteur("Rose", {peau = PEAU, haut = 15374270037, bas = 6603162554, cheveux = 6065692853, chapeau = 108169891333018})
	Kit.acteur("Peter", {peau = PEAU, haut = 13594903178, bas = 129459077, cheveux = 125229663615188})
	Kit.acteur("Leo", {peau = PEAU, haut = 2827013661, bas = 382537569, cheveux = 13645188131})
	local CHEVEUX = {6823338112, 10323360626, 323476364, 5644883846, 7141674388, 63690008, 376524487, 6564177190}
	local HAUTS = {144076358, 607785314, 398633584, 6170187890, 382538059, 7020213212, 4047884939, 6862266654}
	local BAS = {144076760, 398633812, 398635338, 382537806, 129459077, 382538503, 382537569, 5197702014}
	local PEAUX = {C(242, 205, 172), C(198, 140, 105), C(160, 110, 80), C(234, 184, 146), C(120, 80, 58)}
	for i = 1, 8 do
		Kit.acteur("Fan" .. i, {peau = PEAUX[(i % #PEAUX) + 1], haut = HAUTS[i], bas = BAS[i], cheveux = CHEVEUX[i]})
	end
	Ac = dossier
	for _, m in ipairs(Ac:GetChildren()) do Kit.pose(m, CFrame.new(0, -400, 0), {}) end
	return #Ac:GetChildren()
end

local O = D.CHAMBRE -- sol de la chambre (y = -20)
local LIT_Y = O.Y + 2.8 -- dessus du matelas
local CUISSE = 1.52
local PLACE_LIT = Vector3.new(O.X + 6.5, 0, O.Z - 11.6) -- Rose assise dans le lit, dos à la tête de lit
local function dans_le_lit() -- assise, jambes tendues sur le matelas
	return {RightHip = {90, 0, 0}, LeftHip = {90, 0, 0}, RightKnee = {0, 0, 0}, LeftKnee = {0, 0, 0},
		RightShoulder = {25, 0, 6}, LeftShoulder = {25, 0, -6}, RightElbow = {35, 0, 0}, LeftElbow = {35, 0, 0}}
end

-- Couette blanche épaisse qui couvre Rose jusqu'à la taille (comme la référence), visible dans le plan 2 seulement (elle masquerait Peter au plan 3)
local function couette()
	local c = workspace:FindFirstChild("CouetteRose")
	if not c then
		c = Instance.new("Part"); c.Name = "CouetteRose"; c.Anchored = true; c.CanCollide = false
		c.Material = Enum.Material.Fabric; c.Color = C(246, 247, 250)
		c.Size = Vector3.new(8.6, 1.5, 9.2)
		c.CFrame = CFrame.new(O + Vector3.new(6.5, 2.8 + 0.6, -7.6))
		c.Parent = workspace
	end
	return c
end

-- Plans calés sur la voix : 0 → 2,32 Rose saute sur le lit ; 2,32 → 3,95 Rose parle ; 3,95 → 4,76 Peter ;
-- 4,76 → 5,82 Léo furieux ; 5,82 → fin la foule.
local P = {}

-- 1. Par-dessus l'épaule de Léo : Rose traverse la chambre et saute sur le lit de Peter.
P[#P + 1] = {0.0, 2.32, function(t, k)
	Kit.pose(Ac.Leo, racine(O + Vector3.new(5.6, 0, 10.2), -8), Kit.fusion(Kit.vivant(t, 1), {Neck = {0, 14 * doux(k01(t, 0.3, 1.6)), 0}}))
	Kit.calques(Ac.Leo, "leo_colere", "colere_mi")
	-- trajet de Rose : marche (0,1 → 1,35), saut en arc (1,35 → 1,85), assise sur le lit
	local depart, arrivee = O + Vector3.new(1.0, 0, 6.5), O + Vector3.new(5.4, 0, -3.4)
	local rose = Ac.Rose
	local cap_marche = math.deg(math.atan2(-(arrivee - depart).X, -(arrivee - depart).Z))
	if t < 1.35 then
		-- départ et arrivée en douceur : la foulée s'ouvre puis se referme avec la vitesse
		local m = doux(k01(t, 0.1, 1.35))
		local p = depart:Lerp(arrivee, m)
		local foulee = 30 * math.min(1, k01(t, 0.1, 0.4) * 1) * (1 - 0.35 * k01(t, 1.1, 1.35))
		Kit.pose(rose, racine(p, cap_marche), Kit.marche(t * 1.15, foulee))
	elseif t < 1.85 then
		local s = k01(t, 1.35, 1.85)
		local p = arrivee:Lerp(PLACE_LIT, doux(s))
		local h = math.sin(s * math.pi) * 3.6 + (LIT_Y - CUISSE - O.Y) * doux(s)
		local cap = lerp(cap_marche, -180, doux(s)) -- demi-tour en l'air, par le chemin le plus court
		local envol = {RightShoulder = {0, 0, 140 * math.sin(s * math.pi)}, LeftShoulder = {0, 0, -140 * math.sin(s * math.pi)},
			RightHip = {90 * doux(s), 0, 0}, LeftHip = {90 * doux(s), 0, 0}, RightKnee = {-70 * math.sin(s * math.pi), 0, 0}, LeftKnee = {-70 * math.sin(s * math.pi), 0, 0}}
		-- la marche s'efface au décollage, la pose assise arrive à l'atterrissage : aucun saut de pose
		local a = Kit.melange(Kit.marche(t * 1.15, 19.5), envol, doux(math.min(1, s * 3)))
		a = Kit.melange(a, dans_le_lit(), doux(k01(s, 0.6, 1)))
		Kit.pose(rose, racine(Vector3.new(p.X, O.Y + h, p.Z), cap), a)
	else
		local rebond = math.max(0, math.sin(k01(t, 1.85, 2.15) * math.pi)) * 0.25
		local vie = Kit.fusion(dans_le_lit(), Kit.vivant(t, 2, 0.8))
		Kit.pose(rose, racine(Vector3.new(PLACE_LIT.X, LIT_Y - CUISSE + rebond, PLACE_LIT.Z), 180), Kit.melange(dans_le_lit(), vie, doux(k01(t, 1.85, 2.3))))
	end
	Kit.calques(rose, Kit.cligne(t, 2) and "clos" or "rose", "sourire")
	return CFrame.lookAt(O + Vector3.new(lerp(3.6, 3.3, doux(k)), 5.4, lerp(15.7, 15.2, doux(k))), O + Vector3.new(1.0, 3.0, -8)), 54
end}

-- 2. Rose, assise sur le lit, parle (synchro labiale sur sa voix).
P[#P + 1] = {2.32, 3.95, function(t, k)
	local rose = Ac.Rose
	local e = energie("rose", t)
	local el = energie_lisse("rose", t)
	local a = Kit.fusion(dans_le_lit(), Kit.vivant(t, 2, 1.2))
	a.Neck = {a.Neck[1] + el * 6, a.Neck[2] + math.sin(t * 3.2) * 6, a.Neck[3] + 6}
	Kit.pose(rose, racine(Vector3.new(PLACE_LIT.X, LIT_Y - CUISSE, PLACE_LIT.Z), 180), a)
	-- comme la référence : yeux fermés en « ∩ » quand elle parle, ovales ouverts entre deux phrases
	Kit.calques(rose, (e >= 0.12) and "clos_rire" or (Kit.cligne(t, 5) and "clos" or "rose"), Kit.levres(e, t, "sourire", "ouverte", "mi"))
	local cf = Kit.tete(rose).CFrame
	local p = cf.Position + Vector3.new(0, 0.15, 0)
	return CFrame.lookAt(p + Vector3.new(lerp(-1.8, -1.5, doux(k)), 0.4, lerp(7.0, 6.4, doux(k))), p + Vector3.new(0, -0.9, 0)), 32
end}

-- 3. Peter regarde Léo (regard en coin, petite bouche inquiète).
P[#P + 1] = {3.95, 4.76, function(t, k)
	local peter = Ac.Peter
	local pos = O + Vector3.new(11.2, 0, -8.6)
	local a = Kit.fusion(Kit.vivant(t, 3, 0.8), {Neck = {-3, -10 - 14 * doux(k01(t, 4.0, 4.4)), 0}})
	Kit.pose(peter, racine(pos, 205), a)
	local cote = t > 4.08
	Kit.calques(peter, Kit.cligne(t, 3) and "clos" or (cote and "peter_cote" or "peter"), "inquiete")
	local r = racine(pos, 205)
	local h = Vector3.new(pos.X, Kit.tete(peter).Position.Y, pos.Z)
	return CFrame.lookAt(h + r.LookVector * lerp(6.4, 6.0, doux(k)) + r.RightVector * 1.6 + Vector3.new(0, 0.2, 0), h + Vector3.new(0, -1.0, 0)), 33
end}

-- 4. Léo, furieux, tremble de rage (gros plan).
P[#P + 1] = {4.76, 5.82, function(t, k)
	local leo = Ac.Leo
	local pos = O + Vector3.new(-6.5, 0, 3.5)
	local souffle = math.sin(t * 5.2) -- respiration forte et régulière de la colère
	local a = Kit.fusion(Kit.vivant(t, 4, 1.0), {Neck = {-14 + souffle * 2.5, math.sin(t * 1.7) * 3, 0}})
	Kit.pose(leo, racine(pos, 65), a)
	-- cheveux remontés de 0,2 : la frange ne cache plus les sourcils froncés (comme la référence)
	for _, acc in ipairs(leo:GetChildren()) do
		local h = acc:IsA("Accessory") and acc:FindFirstChild("Handle")
		if h then h.CFrame = h.CFrame + Kit.tete(leo).CFrame.UpVector * 0.2 end
	end
	local rage = (math.floor(t * 5) % 2 == 0) and "colere_mi" or "colere"
	Kit.calques(leo, "leo_colere", rage)
	local r = racine(pos, 65)
	local h = Vector3.new(pos.X, Kit.tete(leo).Position.Y, pos.Z)
	return CFrame.lookAt(h + r.LookVector * lerp(5.2, 4.3, doux(k)) + Vector3.new(0, -0.2, 0), h + Vector3.new(0, -0.42, 0)), 34
end}

-- 5. Devant la résidence : la foule de garçons aux yeux en cœur.
P[#P + 1] = {5.82, E.DUREE, function(t, k)
	local o = D.ENTREE
	local places = {{-5.5, 3}, {-2, 4.5}, {1.8, 3.5}, {5.2, 4.8}, {-3.6, 7}, {3.4, 7.5}, {-11.5, -4, 14.0}, {11.5, -4, 14.0}}
	for i, p in ipairs(places) do
		local m = Ac["Fan" .. i]
		local saut = math.max(0, math.sin(t * (7 + i * 0.6) + i)) * (p[3] and 0.2 or 1.1)
		local y = (p[3] or 0) + saut
		local z = p[3] and p[2] or p[2]
		local a = Kit.fusion(Kit.vivant(t, 10 + i, 1.5), {
			RightShoulder = {0, 0, 150 + math.sin(t * 6 + i) * 20}, LeftShoulder = {0, 0, -(150 + math.sin(t * 6 + i + 1) * 20)},
		})
		local pos = p[3] and Vector3.new(o.X + p[1], o.Y + p[3] + saut, o.Z + p[2]) or Vector3.new(o.X + p[1], o.Y + saut, o.Z + p[2])
		Kit.pose(m, racine(pos, 180 + (i % 3 - 1) * 12), a)
		Kit.calques(m, "coeur", "grand_sourire", true)
	end
	return CFrame.lookAt(o + Vector3.new(lerp(1.2, 1.0, doux(k)), 5.6, lerp(21, 19, doux(k))), o + Vector3.new(0, 6.4, 0)), 58
end}

E.PLANS = P

function E.etat(t)
	Ac = Ac or workspace:FindFirstChild("Acteurs") -- module rechargé sans refaire la distribution
	local choisi = P[#P]
	for _, p in ipairs(P) do if t >= p[1] and t < p[2] then choisi = p; break end end
	local L = game:GetService("Lighting")
	L.ExposureCompensation = (choisi == P[5]) and 0 or 0.15
	couette().Transparency = (choisi == P[2]) and 0 or 1
	local cf, fov = choisi[3](t, k01(t, choisi[1], choisi[2]))
	Kit.camera(cf, fov)
	return false
end

return E
