-- Mise en scène de « Dans cette ville, quand tu mens, ta tête devient rouge » (23,6 s, 20 plans).
-- Scenario.etat(t) met tout le monde en place pour l'instant t (secondes) et règle la caméra.
-- Les temps viennent du minutage mot à mot de la voix (episode/mots.json).
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local L = game:GetService("Lighting")
local Ac = workspace.Acteurs

local S = {}
S.DUREE = 23.6

local function k01(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end
local function doux(x) return x * x * (3 - 2 * x) end
local function sortie(x) return 1 - (1 - x) ^ 3 end
local function lerp(a, b, k) return a + (b - a) * k end
local function racine(p, lacet) return CFrame.new(p) * CFrame.Angles(0, math.rad(lacet or 0), 0) end

-- Lieux
local RUE_Y = -23
local GERARD = Vector3.new(6, RUE_Y, 22)
local BOULANGER = Vector3.new(-408, -22.95, 6.5)
local MAIRE = Vector3.new(-400, -23.75, 302.6)
local ASSIS_Y = -19.31
local LEO_CHAISE = Vector3.new(407, ASSIS_Y, 9.9)
local INES_CHAISE = Vector3.new(407, ASSIS_Y, -5.1)
local PLACES = {{393, -7.6}, {419, -7.6}, {393, 7.4}, {419, 7.4}, {393, 22.4}, {407, 22.4}}
local CHAISES_MAIRIE = {-411, -407.5, -404, -396, -392.5, -389}

-- hauteur d'assise des chaises du public (rayon vers le bas)
local function hauteurAssise(x, z)
	local rp = RaycastParams.new(); rp.FilterDescendantsInstances = {Ac}; rp.FilterType = Enum.RaycastFilterType.Exclude
	local r = workspace:Raycast(Vector3.new(x, -10, z), Vector3.new(0, -30, 0), rp)
	return r and r.Position.Y or -22
end
local ASSISE_MAIRIE = hauteurAssise(-411, 312.3)
local CUISSE = 1.52 -- bas de la cuisse au-dessus de la racine, en position assise (mesuré)

--- Lacet (degrés) du cou pour qu'un personnage dont la racine est `rac` regarde le point `cible`.
local function regard(rac, tete, cible, maxi)
	local d = rac:VectorToObjectSpace(cible - tete)
	local a = math.deg(math.atan2(-d.X, -d.Z))
	return math.clamp(a, -(maxi or 80), maxi or 80)
end

--- Caméra autour d'une tête : `dist` devant le visage, `lat` sur le côté, `haut` au-dessus, regard vers la tête.
local function surTete(m, dist, lat, haut, cibleDy)
	local cf = Kit.tete(m).CFrame
	local p = cf.Position + cf.LookVector * dist + cf.RightVector * lat + Vector3.new(0, haut, 0)
	return CFrame.lookAt(p, cf.Position + Vector3.new(0, cibleDy or 0, 0))
end

local function parle(t, force)
	force = force or 1
	return {math.sin(t * 9) * 3 * force, math.sin(t * 4.3) * 4 * force, math.sin(t * 6.1) * 2 * force}
end

--- Les élèves assis ; `vers` = point regardé (tête de Léo à la fin), `rires` = visage.
local function classe(t, vers, visage, pointe)
	for i, p in ipairs(PLACES) do
		local m = Ac["Eleve" .. i]
		local rac = racine(Vector3.new(p[1], ASSIS_Y, p[2] + 2.5), 0)
		local a = Kit.assis()
		if vers then
			local y = regard(rac, rac.Position + Vector3.new(0, 4, 0), vers, 120)
			a.Waist = {0, y * 0.5, 0}; a.Neck = {math.sin(t * 11 + i) * 4, y * 0.5, 0}
		end
		if pointe and i == 3 then a.RightShoulder = {90, 0, 0}; a.RightElbow = {0, 0, 0} end
		Kit.pose(m, rac, a)
		Kit.visage(m, visage or "neutre")
	end
end

local function public(t)
	for i, x in ipairs(CHAISES_MAIRIE) do
		local m = Ac["Habitant" .. i]
		local rac = racine(Vector3.new(x, ASSISE_MAIRIE - CUISSE, 312.3 + 0.3), 0)
		Kit.pose(m, rac, Kit.assis())
		Kit.visage(m, (i % 2 == 0) and "gene" or "malin")
	end
end

local function exposition(lieu)
	L.ExposureCompensation = (lieu == "classe") and -0.55 or 0
end

-- Plans : {début, fin, fonction(t, k) → caméra CFrame, FOV}
local P = {}

--- Range hors champ (sous la carte) les acteurs absents du plan d'ouverture.
local function ranger()
	for _, m in ipairs(Ac:GetChildren()) do
		if m.Name ~= "Gerard" and m.Name ~= "Habitant1" then
			Kit.pose(m, CFrame.new(0, -400, 0), {})
		end
	end
end

-- 1. Vue aérienne de la ville
P[#P + 1] = {0.0, 1.3, function(t, k)
	exposition("rue")
	ranger()
	Kit.pose(Ac.Gerard, racine(GERARD, 180), {})
	Kit.pose(Ac.Habitant1, racine(Vector3.new(-30 + t * 6, RUE_Y, 17), -90), Kit.marche(t))
	local a = sortie(k)
	return CFrame.lookAt(Vector3.new(lerp(46, 30, a), lerp(26, 8, a), lerp(86, 66, a)), Vector3.new(lerp(-6, 2, a), -14, 6)), 62
end}

-- 2. Gérard, plan moyen, il ment
P[#P + 1] = {1.3, 2.3, function(t, k)
	Kit.pose(Ac.Gerard, racine(GERARD, 180), {Neck = parle(t), RightShoulder = {0, 0, 25}, LeftShoulder = {0, 0, -15}})
	Kit.visage(Ac.Gerard, "malin"); Kit.rouge(Ac.Gerard, 0)
	return surTete(Ac.Gerard, lerp(8.5, 7.2, doux(k)), 1.4, 0.4, -1.6), 40
end}

-- 3. Gros plan : la tête devient rouge
P[#P + 1] = {2.3, 3.15, function(t, k)
	Kit.pose(Ac.Gerard, racine(GERARD, 180), {Neck = {-6 * sortie(k01(t, 2.6, 2.8)), 0, 0}})
	local r = sortie(k01(t, 2.55, 2.8))
	Kit.rouge(Ac.Gerard, r)
	Kit.visage(Ac.Gerard, r > 0.5 and "surpris" or "malin")
	return surTete(Ac.Gerard, lerp(4.4, 3.7, doux(k)), 0.5, 0.15, -0.15), 32
end}

-- 4. Une seconde… puis plus rien
P[#P + 1] = {3.15, 4.5, function(t, k)
	local r = 1 - doux(k01(t, 3.9, 4.25))
	Kit.pose(Ac.Gerard, racine(GERARD, 180), {Neck = {0, -10 * (1 - r), 0}, RightShoulder = {0, 0, 120 * (1 - r)}, RightElbow = {0, 0, 60 * (1 - r)}})
	Kit.rouge(Ac.Gerard, r)
	Kit.visage(Ac.Gerard, r > 0.5 and "gene" or "sourire")
	return surTete(Ac.Gerard, lerp(6.2, 5.6, k), -1.3, 0.5, -0.9), 38
end}

-- 5. La boulangerie
P[#P + 1] = {4.5, 5.7, function(t, k)
	exposition("rue")
	Kit.pose(Ac.Boulanger, racine(BOULANGER, 180), {RightShoulder = {0, 0, 130 + math.sin(t * 10) * 15}, Neck = parle(t, 0.6)})
	Kit.visage(Ac.Boulanger, "sourire"); Kit.rouge(Ac.Boulanger, 0)
	local a = doux(k)
	return CFrame.lookAt(Vector3.new(lerp(-396, -398.5, a), lerp(-15.5, -16.8, a), lerp(24, 19, a)), Vector3.new(-407, -18.6, 5)), 50
end}

-- 6. Jamais rouge
P[#P + 1] = {5.7, 6.9, function(t, k)
	Kit.pose(Ac.Boulanger, racine(BOULANGER, 180), {Neck = {-8, 0, 0}, RightShoulder = {0, 0, 40}, LeftShoulder = {0, 0, -40}})
	Kit.visage(Ac.Boulanger, "fier")
	return surTete(Ac.Boulanger, lerp(4.8, 4.1, doux(k)), 0.9, 0.0, -0.3), 33
end}

-- 7. La mairie, discours
P[#P + 1] = {6.9, 7.9, function(t, k)
	public(t)
	Kit.pose(Ac.Maire, racine(MAIRE, 180), {RightShoulder = {-70 + math.sin(t * 7) * 20, 0, 10}, Neck = parle(t)})
	Kit.visage(Ac.Maire, "sourire"); Kit.rouge(Ac.Maire, 1)
	local a = doux(k)
	return CFrame.lookAt(Vector3.new(lerp(-394, -397, a), lerp(-15, -16.5, a), lerp(330, 323, a)), Vector3.new(-400, -19.5, 303)), 46
end}

-- 8. Rouge à chaque discours
P[#P + 1] = {7.9, 9.1, function(t, k)
	Kit.pose(Ac.Maire, racine(MAIRE, 180), {RightShoulder = {-80 + math.sin(t * 8) * 25, 0, 10}, LeftShoulder = {-40, 0, -10}, Neck = parle(t, 1.3)})
	Kit.visage(Ac.Maire, "sourire"); Kit.rouge(Ac.Maire, 1)
	return surTete(Ac.Maire, lerp(5.6, 4.6, doux(k)), 1.3, 0.35, -0.6), 35
end}

-- 9. Moi, c'est Léo (il marche, puis salue)
P[#P + 1] = {9.1, 10.45, function(t, k)
	exposition("rue")
	local x = lerp(-17, -8, k)
	local pose = Kit.marche(t)
	if t > 9.85 then pose.RightShoulder = {0, 0, 125 + math.sin(t * 14) * 18} end
	Kit.pose(Ac.Leo, racine(Vector3.new(x, RUE_Y, 36), -90 - 75 * doux(k01(t, 9.8, 10.2))), pose)
	Kit.visage(Ac.Leo, "sourire"); Kit.rouge(Ac.Leo, 0)
	local h = Kit.tete(Ac.Leo).Position
	return CFrame.lookAt(h + Vector3.new(2.5, -0.2, 10), h + Vector3.new(0, -1.2, 0)), 42
end}

-- 10. Je n'ai jamais menti
P[#P + 1] = {10.45, 11.7, function(t, k)
	Kit.pose(Ac.Leo, racine(Vector3.new(-8, RUE_Y, 36), 180), {Neck = {-10, 0, 0}, RightShoulder = {60, 0, 20}, RightElbow = {90, 0, 0}})
	Kit.visage(Ac.Leo, "fier")
	return surTete(Ac.Leo, lerp(4.4, 3.6, doux(k)), -0.6, 0.1, -0.2), 31
end}

-- La classe (lundi)
local function leoAssis(t, extra)
	local a = Kit.fusion(Kit.assis(), extra or {})
	Kit.pose(Ac.Leo, racine(LEO_CHAISE, 0), a)
end
local function inesTournee(t, tour)
	local a = Kit.assis()
	a.Waist = {0, 115 * tour, 0}; a.Neck = {0, 55 * tour, 0}
	a.RightShoulder = {50 * tour, 0, 0}
	Kit.pose(Ac.Ines, racine(INES_CHAISE, 0), a)
end

-- 11. Lundi : plan large de la classe
P[#P + 1] = {11.7, 12.7, function(t, k)
	exposition("classe")
	classe(t); leoAssis(t); inesTournee(t, 0)
	Kit.visage(Ac.Leo, "neutre"); Kit.visage(Ac.Ines, "neutre"); Kit.rouge(Ac.Leo, 0); Kit.rouge(Ac.Ines, 0)
	local a = doux(k)
	return CFrame.lookAt(Vector3.new(lerp(426, 423, a), lerp(-10.5, -11.5, a), lerp(31, 27, a)), Vector3.new(403, -16, -6)), 52
end}

-- 12. Inès se retourne (par-dessus l'épaule de Léo)
P[#P + 1] = {12.7, 13.45, function(t, k)
	classe(t); leoAssis(t)
	local tour = sortie(k01(t, 12.72, 13.15))
	inesTournee(t, tour)
	Kit.visage(Ac.Ines, tour > 0.6 and "malin" or "neutre")
	local h = Kit.tete(Ac.Leo).Position
	return CFrame.lookAt(h + Vector3.new(1.6, 0.9, 3.2), Kit.tete(Ac.Ines).Position + Vector3.new(0, -0.6, 0)), 38
end}

-- 13. « Tu m'aimes bien ? »
P[#P + 1] = {13.45, 14.15, function(t, k)
	classe(t); leoAssis(t); inesTournee(t, 1)
	Kit.visage(Ac.Ines, "malin")
	return surTete(Ac.Ines, lerp(4.2, 3.7, k), 0.5, 0.1, -0.2), 31
end}

-- 14. J'ai dit non.
P[#P + 1] = {14.15, 14.85, function(t, k)
	classe(t); inesTournee(t, 1)
	leoAssis(t, {Neck = {-12, 0, 0}})
	Kit.visage(Ac.Leo, "fier"); Kit.rouge(Ac.Leo, 0)
	return surTete(Ac.Leo, lerp(4.2, 3.8, k), -0.5, 0.1, -0.2), 31
end}

-- 15. Et ma tête est devenue rouge
P[#P + 1] = {14.85, 16.65, function(t, k)
	classe(t); inesTournee(t, 1)
	local r = sortie(k01(t, 16.1, 16.4))
	leoAssis(t, {Neck = {-12 * (1 - r) + 6 * r, 0, 0}})
	Kit.rouge(Ac.Leo, r)
	Kit.visage(Ac.Leo, r < 0.3 and "fier" or (t < 16.45 and "surpris" or "gene"))
	return surTete(Ac.Leo, lerp(4.3, 3.3, doux(k)), 0.2, 0.05, -0.15), 30
end}

-- 16a. Toute la classe a vu : l'élève derrière Léo rit et le pointe du doigt
P[#P + 1] = {16.65, 17.4, function(t, k)
	leoAssis(t, {Neck = {12, 0, 0}}); inesTournee(t, 1)
	local cible = Kit.tete(Ac.Leo).Position
	classe(t, cible, "rire", true)
	local e = Ac.Eleve6
	local a = Kit.assis(); a.RightShoulder = {80, 0, 0}; a.RightElbow = {0, 0, 0}
	a.Waist = {math.sin(t * 13) * 4, 0, 0}; a.Neck = {-15 + math.sin(t * 15) * 5, 0, 0}
	Kit.pose(e, racine(Vector3.new(407, ASSIS_Y, 24.9), 0), a)
	Kit.visage(e, "rire")
	Kit.rouge(Ac.Leo, 1); Kit.visage(Ac.Leo, "gene"); Kit.visage(Ac.Ines, "surpris")
	return surTete(e, lerp(5.6, 4.9, doux(k)), -1.4, 0.5, -0.7), 40
end}

-- 16b. … et Léo, tout rouge, au milieu
P[#P + 1] = {17.4, 18.15, function(t, k)
	leoAssis(t, {Neck = {12, 0, 0}}); inesTournee(t, 1)
	local cible = Kit.tete(Ac.Leo).Position
	classe(t, cible, "rire", true)
	Kit.rouge(Ac.Leo, 1); Kit.visage(Ac.Leo, "gene"); Kit.visage(Ac.Ines, "surpris")
	local a = doux(k)
	return CFrame.lookAt(Vector3.new(lerp(399, 400, a), lerp(-12.2, -12.8, a), lerp(-1.5, 0.5, a)), cible + Vector3.new(0, -1.4, 0)), 50
end}

-- 17. Inès m'a regardé
P[#P + 1] = {18.15, 19.3, function(t, k)
	leoAssis(t); inesTournee(t, 1); classe(t, Kit.tete(Ac.Leo).Position, "rire")
	Kit.rouge(Ac.Leo, 1); Kit.rouge(Ac.Ines, 0)
	Kit.visage(Ac.Ines, t < 18.75 and "neutre" or "sourire")
	return surTete(Ac.Ines, lerp(4.3, 3.8, k), 0.8, 0.1, -0.2), 31
end}

-- 18. « Moi non plus. »
P[#P + 1] = {19.3, 21.1, function(t, k)
	leoAssis(t); inesTournee(t, 1); classe(t, Kit.tete(Ac.Ines).Position, "surpris")
	local a = Kit.assis(); a.Waist = {0, 115, 0}; a.Neck = {0, 55, 8}; a.RightShoulder = {50, 0, 0}
	Kit.pose(Ac.Ines, racine(INES_CHAISE, 0), a)
	Kit.visage(Ac.Ines, "sourire")
	return surTete(Ac.Ines, lerp(5.8, 5.0, doux(k)), -1.1, 0.4, -0.5), 37
end}

-- 19. Et sa tête est devenue rouge
P[#P + 1] = {21.1, 22.45, function(t, k)
	leoAssis(t); inesTournee(t, 1); classe(t, Kit.tete(Ac.Ines).Position, "surpris")
	local r = sortie(k01(t, 22.1, 22.35))
	Kit.rouge(Ac.Ines, r)
	Kit.visage(Ac.Ines, r > 0.4 and "gene" or "sourire")
	return surTete(Ac.Ines, lerp(3.8, 2.8, doux(k)), 0.3, 0.05, -0.1), 30
end}

-- 20. Écran partagé : Léo rouge (haut, vue A) / Inès rouge (bas, vue B)
P[#P + 1] = {22.45, S.DUREE, function(t, k, vueB)
	leoAssis(t, {Neck = {8, 0, 0}}); inesTournee(t, 1); classe(t, Kit.tete(Ac.Ines).Position, "amoureux")
	Kit.rouge(Ac.Leo, 1); Kit.rouge(Ac.Ines, 1)
	Kit.visage(Ac.Leo, "gene"); Kit.visage(Ac.Ines, "gene")
	if vueB then
		return surTete(Ac.Ines, lerp(7.0, 6.4, k), -0.5, 0.6, -0.9), 32
	end
	return surTete(Ac.Leo, lerp(7.0, 6.4, k), 0.5, 0.6, -0.9), 32
end, double = true}

S.PLANS = P

--- Met la scène en place à l'instant t ; renvoie true si le plan a une seconde vue (écran partagé).
function S.etat(t, vueB)
	local choisi = P[#P]
	for _, p in ipairs(P) do
		if t >= p[1] and t < p[2] then choisi = p; break end
	end
	local cf, fov = choisi[3](t, k01(t, choisi[1], choisi[2]), vueB)
	Kit.camera(cf, fov)
	return choisi.double == true
end

return S
