-- « Dans mon monde… » épisode 3 (Star Wars) : les plans, séparés du moteur (C03.lua) pour pouvoir les corriger sans
-- renvoyer tout le module dans Studio. C03 appelle ce module avec ses aides : require(SS.C03Plans)(E._).
-- Repères : cour R(x, z) (centre 5400, 0, 0 ; temple vers -Z, première marche à z = -37) ; statue en (5436, 0, -14) ;
-- salle SA (5650) ; chambre CH (5750). Lacet 180 = regarde vers +Z, 0 = vers -Z (le temple), -90 = vers +X.
return function(_)
local lum, flou, vit, marche, chute, vue, face, glisse, secousse = _.lum, _.flou, _.vit, _.marche, _.chute, _.vue, _.face, _.glisse, _.secousse
local tete, main, boule, cylindre, sabre, arc, rocher = _.tete, _.main, _.boule, _.cylindre, _.sabre, _.arc, _.rocher
local eclats, etincelles, cailloux, fissures, cadreMiroir, mains, panneau = _.eclats, _.etincelles, _.cailloux, _.fissures, _.cadreMiroir, _.mains, _.panneau
local plan, T, R, SA, CH, somme = _.plan, _.T, _.R, _.SA, _.CH, _.somme
local BRAS_CROISES, GARDE, GARDE2, FORCE, FORCE2, MONTRE, COUL, rnd = _.BRAS_CROISES, _.GARDE, _.GARDE2, _.FORCE, _.FORCE2, _.MONTRE, _.COUL, _.rnd
local P, Kit, DEC, A, doux, lerp, k01, regle = _.P, _.Kit, _.DEC, _.A, _.doux, _.lerp, _.k01, _.regle
local HE, MA, CA, EL = _.HE, _.MA, _.CA, _.EL
local E1, E2, E3, E4, E5, E6 = EL[1], EL[2], EL[3], EL[4], EL[5], EL[6]
local V3, C = Vector3.new, Color3.fromRGB
local BAL = "extra_op_balafre"
local BAS = {RightShoulder = {15, 0, 28}, RightElbow = {0, 0, 0}}
local STATUE = DEC.STATUE
local LAME_STATUE = STATUE + V3(0, 32, 0)

-- rang de la cérémonie : élèves face au temple (lacet 0), maître devant les marches face à eux (180)
local RANG = {[E1] = R(-11, -20), [E2] = R(-7, -20.5), [E3] = R(-3, -21), [CA] = R(3, -21), [E4] = R(7, -20.5), [E5] = R(11, -20), [E6] = R(15, -19.5)}
local HE_RANG = R(-15, -19)
local MA_CER = R(0, -31)
local ORDRE = {E1, E2, E3, CA, E4, E5, E6}
local SABRES = {[E1] = "bleu", [E2] = "vert", [E3] = "jaune", [CA] = "violet", [E4] = "bleu", [E5] = "vert", [E6] = "jaune"}
--- le rang ; o = {yeux, bouche, rire, allumes (true : sabres allumés), vers (point regardé), sauf (nom à ne pas poser), clignote}
local function rang(t, o)
	o = o or {}
	for _, n in ipairs(ORDRE) do
		if n ~= o.sauf then
			local lac = 0
			if o.vers then local d = o.vers - RANG[n]; lac = math.deg(math.atan2(-d.X, -d.Z)) end
			vit(n, RANG[n], lac, t + #n, {yeux = o.yeux, bouche = o.bouche, rire = o.rire, g = o.allumes and nil, a = o.allumes and GARDE or o.a})
			if o.allumes then sabre("S" .. n, n, SABRES[n], 1, {clignote = o.clignote, t = t}) end
		end
	end
end
-- cercle du duel (cour, centre R(0, 2)) : héros à l'ouest, caïd à l'est, élèves autour
local HE_DUEL, CA_DUEL = R(-3.2, 2), R(3.2, 2)
local CERCLE = {[E1] = R(-6, -7), [E2] = R(0, -8.5), [E3] = R(6, -7), [E4] = R(-8, 9), [E5] = R(8, 9), [E6] = R(0, 11)}
local function cercle(t, o)
	o = o or {}
	for n, p in pairs(CERCLE) do
		local d = R(0, 2) - p
		vit(n, p, math.deg(math.atan2(-d.X, -d.Z)), t + #n, {yeux = o.yeux, bouche = o.bouche, rire = o.rire, a = o.allumes and GARDE or nil})
		if o.allumes then sabre("S" .. n, n, SABRES[n], 1, {clignote = o.clignote, t = t}) end
	end
end

-- ================================================================ 1. Dans mon monde, tout le monde reçoit un sabre laser à 18 ans.
local DUELS = {{E1, R(-9, 6), -90, "bleu"}, {E2, R(-4.6, 6), 90, "vert"}, {E3, R(5, -6), -90, "jaune"}, {E4, R(9.4, -6), 90, "bleu"}, {E5, R(-2, 16), -90, "vert"}, {E6, R(2.4, 16), 90, "jaune"}}
local function duels(t)
	for i, x in ipairs(DUELS) do
		local s = math.sin(t * 3.2 + i * 1.7)
		vit(x[1], x[2], x[3], t + i, {a = {RightShoulder = {50 + 35 * s, 0, 10 + 20 * math.cos(t * 2.6 + i)}, RightElbow = {40, 0, 0}, Waist = {0, 10 * s, 0}}, yeux = "op_colere", bouche = "op_ligne"})
		sabre("S" .. x[1], x[1], x[4], 1)
	end
end
plan(0, function(t, k, d)
	lum(); flou(60)
	duels(t)
	return glisse(vue(R(-12, 30, 13), R(0, -20, 8)), vue(R(-7, 22, 7), R(0, -10, 4)), k), 58
end)
plan(1.25, function(t, k, d)
	lum(); flou(4)
	vit(E3, R(5, -6), -90, t, {a = GARDE, yeux = "op_colere", bouche = "op_smirk"})
	sabre("S3", E3, "jaune", doux(k01(d, 0.15, 0.55)))
	local m = main(E3).Position
	return vue(m + V3(1.8, 0.6, 4.2), m + V3(0, 1.4, 0)), 48
end)
-- 2. Et sa couleur décide du héros que tu vas devenir.
plan(T(2), function(t, k, d)
	lum(); flou(10)
	for i, n in ipairs({E1, E2, E3, E5}) do
		local p = R(-6 + i * 3, -26)
		vit(n, p, 180, t + i, {a = GARDE, yeux = "op_normal", bouche = "op_sourire"})
		sabre("S" .. n, n, ({"bleu", "vert", "jaune", "violet"})[i], doux(k01(d - (i - 1) * 0.3, 0, 0.25)))
	end
	return glisse(vue(R(-8, -14, 4.2), R(1, -26, 3.6)), vue(R(5, -15, 4), R(3, -26, 3.6)), k), 54
end)
-- 3. Bleu, c'est guerrier.
plan(T(3), function(t, k, d)
	lum(); flou(3.6)
	vit(E1, R(-3, -26), 180, t, {a = {RightShoulder = {120, 0, 10}, RightElbow = {10, 0, 0}}, yeux = "op_colere", bouche = "op_dents"})
	sabre("S1", E1, "bleu", 1)
	return face(E1, lerp(5.2, 4.2, doux(k)), 0.4, 1, -0.1), 50
end)
-- 4. Vert, c'est gardien.
plan(T(4), function(t, k, d)
	lum(); flou(3.6)
	vit(E2, R(0, -26), 180, t, {a = GARDE2, yeux = "op_normal", bouche = "op_ligne"})
	sabre("S2", E2, "vert", 1)
	return face(E2, lerp(5, 4, doux(k)), 0.3, -0.8, -0.1), 50
end)
-- 5. Jaune, c'est protecteur.
plan(T(5), function(t, k, d)
	lum(); flou(4)
	vit(E3, R(3, -26), 180, t, {a = {RightShoulder = {70, 0, -20}, RightElbow = {30, 0, 0}, LeftShoulder = {20, 0, -50}}, yeux = "op_normal", bouche = "op_sourire"})
	sabre("S3", E3, "jaune", 1)
	return face(E3, lerp(5, 4.2, doux(k)), 0.3, 0.8, -0.1), 50
end)
-- 6. Et violet ? 7. Seules les plus grandes légendes ont le violet.
plan(T(6), function(t, k, d)
	lum(); flou(30)
	return glisse(vue(STATUE + V3(-22, 3, 6), STATUE + V3(0, 14, 0)), vue(STATUE + V3(-20, 4, 5), STATUE + V3(0, 22, 0)), k), 56
end)
plan(T(7), function(t, k, d)
	lum(); flou(30)
	return glisse(vue(STATUE + V3(-18, 12, 4), STATUE + V3(0, 26, 0)), vue(STATUE + V3(-14, 18, 3), LAME_STATUE), k), 52
end)
-- 8. Depuis tout petit, je rêve d'avoir le mien.
local HE_STATUE = STATUE + V3(-9, 0, 1)
local function reveStatue(t, k, ambiance)
	lum(ambiance); flou(8)
	vit(HE, HE_STATUE, -80, t, {yeux = "op_coeur", bouche = "op_sourire", a = {Neck = {-25, 0, 0}}, extra = false})
	return glisse(vue(HE_STATUE + V3(-4.5, 3.6, 3), STATUE + V3(-4, 9, 0)), vue(HE_STATUE + V3(-3.8, 3.4, 2.4), STATUE + V3(-3, 11, 0)), k), 62
end
plan(T(8), function(t, k, d) return reveStatue(t, k) end)
-- 9. Mais il y avait un problème.
plan(T(9), function(t, k, d)
	lum(); flou(3.4)
	vit(HE, HE_STATUE, -80, t, {yeux = k < 0.35 and "op_coeur" or "op_inquiet", bouche = k < 0.35 and "op_sourire" or "op_inquiet", extra = false})
	return face(HE, lerp(4.2, 3.4, doux(k)), 0.2, 0.3, -0.3), 46
end)
-- 10. J'étais l'élève le plus nul de toute l'académie.
local EXO = {[E1] = R(-9, -4), [E2] = R(-4.5, -4), [E3] = R(0, -4), [E4] = R(4.5, -4), [E5] = R(9, -4)}
local HE_EXO = R(13.5, -4)
plan(T(10), function(t, k, d)
	lum(); flou(10)
	for n, p in pairs(EXO) do
		vit(n, p, 0, t + #n, {a = FORCE, yeux = "op_normal", bouche = "op_ligne"})
		rocher("Roc" .. n, p + V3(0, 0, -5), 1.8, doux(k01(d, 0.2, 1.2)), t, #n)
	end
	vit(HE, HE_EXO, 0, t, {a = FORCE, yeux = "op_inquiet", bouche = "op_inquiet", extra = "extra_op_sueur"})
	return glisse(vue(R(2, -19, 4.5), R(6, -4, 3)), vue(R(8, -19, 4.5), R(11, -4, 3)), k), 56
end)
-- 11. Les autres soulevaient des rochers par la pensée.
plan(T(11), function(t, k, d)
	lum(); flou(14)
	for n, p in pairs(EXO) do
		vit(n, p, 0, t + #n, {a = FORCE2, yeux = "op_colere", bouche = "op_ligne"})
		rocher("Roc" .. n, p + V3(0, 0, -5), 1.8 + (#n % 3) * 0.6, 0.7 + doux(k) * 0.6, t, #n)
	end
	return glisse(vue(R(-3, -24, 5), R(0, -5, 4.5)), vue(R(3, -24, 5.5), R(0, -5, 5)), k), 60
end)
-- 12. Moi, j'arrivais à peine à soulever un caillou.
plan(T(12), function(t, k, d)
	lum(); flou(2.2)
	vit(HE, HE_EXO, 0, t, {a = FORCE, yeux = "op_colere", bouche = "op_cri", extra = "extra_op_sueur", ouverts = true})
	local c = HE_EXO + V3(0, 0, -3.2)
	local h = 0.05 + doux(k01(d, 0.2, 0.8)) * 0.25 + math.sin(t * 22) * 0.03
	P.bloc("Caillou", CFrame.new(c + V3(0, 0.12 + h, 0)) * CFrame.Angles(0.3, t, 0), V3(0.3, 0.22, 0.26), C(140, 128, 114), Enum.Material.Slate)
	if d < 0.75 then return vue(c + V3(0.8, 0.5, 1.6), c + V3(0, 0.25, 0)), 40 end
	return face(HE, 3.4, 0.2, -0.4, -0.3), 46
end)
-- 13. Ils se moquaient de moi, me bousculaient, m'appelaient « le nul ».
local function bouscule(t, d, ambiance, rouge)
	lum(ambiance); flou(6)
	local p = math.clamp((d - 0.5) / 0.35, 0, 1)
	chute(HE, R(-1.5, 8), -90, doux(p) * 0.3, t, "op_surpris", "op_o", true, false)
	vit(CA, R(1.4, 8), 90, t, {a = p > 0 and {RightShoulder = {85, 0, 0}, LeftShoulder = {85, 0, 0}} or {}, yeux = "op_malin", bouche = "op_dents"})
	vit(E4, R(3, 4.5), 120, t, {rire = true})
	vit(E5, R(4.5, 6.8), 100, t + 1, {rire = true})
	vit(E2, R(-4, 4.5), -150, t + 2, {rire = true})
	return glisse(vue(R(0, 18, 4), R(0, 7, 3)), vue(R(0.5, 16, 3.6), R(0, 7, 3)), math.min(1, d / 2)), 52
end
plan(T(13), function(t, k, d) return bouscule(t, d) end)
-- 14. Mais je continuais à m'entraîner. Je pensais que tout changerait le jour de mes 18 ans.
plan(T(14), function(t, k, d)
	lum("soir"); flou(6)
	local s = math.sin(t * 3.4)
	vit(HE, R(-4, -8), 130, t, {a = {RightShoulder = {60 + 40 * s, 0, 10 + 20 * math.cos(t * 2.4)}, RightElbow = {40, 0, 0}, Waist = {0, 10 * s, 0}}, yeux = "op_colere", bouche = "op_ligne", extra = false})
	sabre("SH", HE, "rouge", 0)
	return glisse(vue(R(-12, -1, 3.5), R(-3, -10, 3.2)), vue(R(-10, -2, 3.2), R(-3, -10, 3.2)), k), 56
end)
plan(21.0, function(t, k, d)
	lum("soir"); flou(5)
	local siege = CFrame.new(R(-2, -39.1, 2.15)) * CFrame.Angles(0, math.pi, 0)
	P.poser(HE, siege, somme(Kit.assis(), P.vie(t, 3, 0.5), {RightShoulder = {25, 0, 0}, Neck = {-10, 0, 0}}))
	P.visage(HE, "op_normal", "op_sourire", nil)
	sabre("SH", HE, "rouge", 0)
	return glisse(vue(R(-6, -28.5, 4.2), R(-2, -38.5, 3.4)), vue(R(-5.4, -29.5, 4), R(-2, -38.5, 3.4)), k), 50
end)
-- 15. Enfin, le jour est arrivé !
plan(T(15), function(t, k, d)
	lum(); flou(40)
	rang(t, {yeux = "op_normal", bouche = "op_sourire"})
	vit(HE, HE_RANG, 0, t, {yeux = "op_rire", bouche = "op_sourire", extra = false})
	vit(MA, MA_CER, 180, t, {yeux = "op_normal", bouche = "op_sourire"})
	return glisse(vue(R(0, 22, 22), R(0, -30, 8)), vue(R(0, 14, 10), R(0, -28, 4)), k), 58
end)
-- 16. Un par un, mes camarades ont reçu leur sabre.
plan(T(16), function(t, k, d)
	lum(); flou(4.5)
	local p = R(0, -27.4)
	vit(E1, p, 0, t, {a = d > 0.8 and GARDE or {RightShoulder = {50, 0, 0}}, yeux = "op_normal", bouche = "op_sourire"})
	vit(MA, MA_CER, 180, t, {g = d < 0.8 and {"main_tendue"} or nil, yeux = "op_normal", bouche = "op_sourire"})
	if d < 0.8 then sabre("S1", MA, "bleu", 0) else sabre("S1", E1, "bleu", doux(k01(d, 1.0, 1.3))) end
	return glisse(vue(R(-11, -29.2, 4), R(0, -29.2, 2.8)), vue(R(-10, -29.2, 3.9), R(0, -29.2, 2.9)), k), 50
end)
-- 17. Bleu, vert, jaune.
plan(T(17), function(t, k, d)
	lum(); flou(3.4)
	vit(E1, RANG[E1], 0, t, {a = GARDE, yeux = "op_rire", bouche = "op_dents"})
	sabre("S1", E1, "bleu", doux(k01(d, 0, 0.2)))
	return face(E1, 3.6, 0.4, -1, 0), 48
end)
plan(26.0, function(t, k, d)
	lum(); flou(3.4)
	vit(E2, RANG[E2], 0, t, {a = GARDE, yeux = "op_rire", bouche = "op_sourire"})
	sabre("S2", E2, "vert", doux(k01(d, 0, 0.2)))
	return face(E2, 3.6, 0.4, 1, 0), 48
end)
plan(26.4, function(t, k, d)
	lum(); flou(3.4)
	vit(E3, RANG[E3], 0, t, {a = GARDE, yeux = "op_rire", bouche = "op_dents"})
	sabre("S3", E3, "jaune", doux(k01(d, 0, 0.2)))
	return face(E3, 3.6, 0.4, -1, 0), 48
end)
-- 18. Même le pire caïd de l'académie a eu le violet.
plan(T(18), function(t, k, d)
	lum(); flou(4)
	vit(CA, RANG[CA], 0, t, {a = {RightShoulder = {130, 0, 10}, RightElbow = {10, 0, 0}}, yeux = "op_malin", bouche = "op_dents"})
	sabre("SC", CA, "violet", doux(k01(d, 0.1, 0.4)), {long = 5})
	vit(E3, RANG[E3], 30, t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	vit(E4, RANG[E4], -30, t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	local r = P.racineDe(CA)
	return glisse(vue(r.Position + r.LookVector * 5 + V3(0.8, 0.8, 0), r.Position + V3(0, 5.5, 0)), vue(r.Position + r.LookVector * 4.2 + V3(0.6, 1, 0), r.Position + V3(0, 6, 0)), k), 54
end)
-- 19. Puis ils ont appelé mon nom.
plan(T(19), function(t, k, d)
	lum(); flou(5)
	rang(t, {vers = HE_RANG})
	vit(HE, HE_RANG, 0, t, {yeux = "op_inquiet", bouche = "op_inquiet", extra = "extra_op_sueur"})
	return glisse(vue(HE_RANG + V3(-3, 3.6, -5.5), HE_RANG + V3(1, 3.4, 0)), vue(HE_RANG + V3(-2.4, 3.6, -4.6), HE_RANG + V3(0.5, 3.6, 0)), k), 50
end)
-- 20. Je me suis avancé, j'ai pris mon sabre, et j'ai appuyé sur le bouton.
local HE_CER = R(0, -27.4)
plan(T(20), function(t, k, d)
	lum(); flou(10)
	rang(t, {vers = R(0, -28)})
	local f = doux(k01(d, 0, 1.0))
	marche(HE, HE_RANG, HE_CER, f, t, {yeux = "op_normal", bouche = "op_ligne", extra = false})
	vit(MA, MA_CER, 180, t, {yeux = "op_normal", bouche = "op_sourire"})
	return vue(R(12, -38, 5), R(-6, -23, 3)), 56
end)
plan(30.9, function(t, k, d)
	lum(); flou(4.2)
	vit(HE, HE_CER, 0, t, {a = d > 0.35 and GARDE or {RightShoulder = {50, 0, 0}}, yeux = "op_rire", bouche = "op_sourire", extra = false})
	vit(MA, MA_CER, 180, t, {g = d < 0.35 and {"main_tendue"} or nil, yeux = "op_normal", bouche = "op_sourire"})
	if d < 0.35 then sabre("SH", MA, "rouge", 0) else sabre("SH", HE, "rouge", 0) end
	return vue(R(11, -29.2, 4.2), R(0, -29.2, 2.9)), 46
end)
plan(31.6, function(t, k, d)
	lum(); flou(1.4)
	vit(HE, HE_CER, 0, t, {a = GARDE, yeux = "op_normal", bouche = "op_ligne", extra = false})
	sabre("SH", HE, "rouge", 0)
	local m = main(HE)
	local r = P.racineDe(HE)
	return vue(m.Position + r.LookVector * 2 + r.RightVector * 1.1 + V3(0, 0.6, 0), m.Position + V3(0, 0.3, 0)), 42
end)
-- 21. Rien.
plan(T(21), function(t, k, d)
	lum(); flou(3.2)
	vit(HE, HE_CER, 0, t, {a = GARDE, yeux = "op_normal", bouche = "op_ligne", extra = false, ampl = 0.2})
	sabre("SH", HE, "rouge", 0)
	local r = P.racineDe(HE)
	return face(HE, 3.2, 0.1, 0, -0.5), 46
end)
-- 22. J'ai réappuyé.
plan(T(22), function(t, k, d)
	lum(); flou(2)
	local s = math.sin(t * 30) * 4
	vit(HE, HE_CER, 0, t, {a = {RightShoulder = {45 + s, 0, 10}, RightElbow = {45, 0, 0}}, yeux = "op_surpris", bouche = "op_o", extra = false, ouverts = true})
	sabre("SH", HE, "rouge", 0)
	local m = main(HE)
	return vue(m.Position + V3(-1.2, 0.8, -2), m.Position + V3(0, 0.4, 0)), 44
end)
-- 23. Toujours rien.
plan(T(23), function(t, k, d)
	lum(); flou(3.2)
	vit(HE, HE_CER, 0, t, {a = GARDE, yeux = "op_inquiet", bouche = "op_inquiet", extra = "extra_op_sueur"})
	sabre("SH", HE, "rouge", 0)
	local r = P.racineDe(HE)
	return face(HE, lerp(3.2, 2.7, doux(k)), 0.1, 0.3, -0.4), 46
end)
-- 24. Toute l'académie s'est tue. Puis quelqu'un a ri, et très vite, tout le monde riait.
plan(T(24), function(t, k, d)
	lum(); flou(12)
	rang(t, {vers = HE_CER, yeux = "op_normal", bouche = "op_ligne", allumes = true})
	vit(HE, HE_CER, 0, t, {a = GARDE, yeux = "op_inquiet", bouche = "op_ligne", extra = false})
	sabre("SH", HE, "rouge", 0)
	return glisse(vue(R(0, -34, 5), R(0, -21, 3)), vue(R(0, -33, 4.6), R(0, -21, 3.2)), k), 60
end)
plan(36.2, function(t, k, d)
	lum(); flou(8)
	for _, n in ipairs(ORDRE) do
		local dl = n == CA and 0 or 0.4 + (#n % 4) * 0.15
		local r = d > dl
		local dd = HE_CER - RANG[n]
		vit(n, RANG[n], math.deg(math.atan2(-dd.X, -dd.Z)), t + #n, {rire = r, a = GARDE, yeux = r and nil or "op_normal", bouche = r and nil or "op_ligne"})
		sabre("S" .. n, n, SABRES[n], 1)
	end
	return glisse(vue(R(-2, -30, 4.6), R(1, -20, 3.6)), vue(R(0, -30, 4.4), R(1, -20, 3.8)), k), 60
end)
-- 25. Le vieux maître vert aux grandes oreilles a regardé mon sabre, et il a dit une phrase que je n'oublierai jamais.
plan(T(25), function(t, k, d)
	lum(); flou(3)
	vit(MA, MA_CER, 180, t, {a = {Neck = {-20, 0, 0}}, yeux = "op_sourcil", bouche = "op_ligne"})
	vit(HE, HE_CER, 0, t, {a = GARDE, yeux = "op_inquiet", bouche = "op_ligne", extra = false})
	sabre("SH", HE, "rouge", 0)
	return face(MA, lerp(3.4, 2.8, doux(k)), 0.1, 0.6, -0.3), 46
end)
plan(40.0, function(t, k, d)
	lum(); flou(4)
	vit(MA, MA_CER, 180, t, {yeux = "op_fermes", bouche = "op_ligne"})
	vit(HE, HE_CER, 0, t, {a = GARDE, yeux = "op_inquiet", bouche = "op_ligne", extra = false})
	sabre("SH", HE, "rouge", 0)
	return vue(R(-11, -29.2, 4), R(0, -29.2, 2.8)), 48
end)
-- 26. « En neuf cents ans, une lame rejeter son maître, jamais je n'ai vu. »
plan(T(26), function(t, k, d)
	lum(); flou(2.8)
	vit(MA, MA_CER, 180, t, {voix = "maitre", yeux = d < 2.2 and "op_sourcil" or "op_fermes", bouche = "op_ligne"})
	return face(MA, lerp(3.0, 2.4, doux(k)), 0.1, -0.4, -0.25), 44
end)
-- 27. Mais j'ai refusé d'abandonner.
plan(T(27), function(t, k, d)
	lum(); flou(3)
	vit(HE, HE_CER, 0, t, {a = GARDE, yeux = "op_colere", bouche = "op_ligne", extra = false})
	sabre("SH", HE, "rouge", 0)
	return face(HE, lerp(3.2, 2.6, doux(k)), 0.2, -0.3, -0.3), 46
end)
-- 28. Chaque nuit, je me glissais dans la salle d'entraînement. J'étudiais les vieux livres, je m'entraînais jusqu'à avoir les mains en sang.
plan(T(28), function(t, k, d)
	lum("nuit"); flou(10)
	marche(HE, SA + V3(-6, 0, 16), SA + V3(4, 0, 4), doux(k01(d, 0, 1.9)), t, {vite = 0.9, ampl_marche = 18, yeux = "op_normal", bouche = "op_ligne", extra = false})
	return vue(SA + V3(-14, 6, 12), SA + V3(0, 3, 6)), 58
end)
plan(49.0, function(t, k, d)
	lum("nuit"); flou(3)
	vit(HE, SA + V3(8, 0, 9.2), 0, t, {g = {"deux_mains"}, a = {Neck = {-25, 0, 0}}, yeux = "op_normal", bouche = "op_ligne", extra = false})
	return glisse(vue(SA + V3(11, 4.4, 4), SA + V3(8, 3.2, 7.5)), vue(SA + V3(10.5, 4.2, 4.4), SA + V3(8, 3.4, 7.8)), k), 46
end)
plan(50.2, function(t, k, d)
	lum("nuit"); flou(5)
	local s = math.sin(t * 5)
	local p = SA + V3(-7, 0, -4)
	vit(HE, p, 0, t, {a = {RightShoulder = {70 + 50 * s, 0, 10}, RightElbow = {30, 0, 0}, Waist = {0, 14 * s, 0}}, yeux = "op_colere", bouche = "op_cri", extra = "extra_op_sueur", ouverts = true})
	mains(HE, C(170, 20, 20), 0.55)
	sabre("SH", HE, "rouge", 0)
	return vue(p + V3(3.5, 3.8, -5), p + V3(0, 3, 0)), 52
end)
-- 29. J'ai tout essayé. Mais la lame ne s'allumait jamais, et ils me harcelaient de plus en plus.
plan(T(29), function(t, k, d)
	lum("nuit"); flou(2)
	local s = math.sin(t * 24) * 5
	vit(HE, SA + V3(-7, 0, -4), 0, t, {a = {RightShoulder = {45 + s, 0, 10}, RightElbow = {45, 0, 0}}, yeux = "op_colere", bouche = "op_cri", ouverts = true, extra = false})
	mains(HE, C(170, 20, 20), 0.55)
	sabre("SH", HE, "rouge", 0)
	local m = main(HE)
	local p = SA + V3(-7, 0, -4)
	return vue(p + V3(2.4, 4, -4.4), p + V3(0, 3.3, 0)), 46
end)
plan(53.2, function(t, k, d)
	lum(); flou(6)
	local p = R(-2, 10)
	vit(HE, p, 188, t, {g = {"deux_mains"}, yeux = "op_surpris", bouche = "op_o", extra = false, ouverts = true})
	local u = doux(k01(d, 0.1, 0.9))
	for i = 1, 3 do
		local c = p + V3(0, 2.6, 1.2):Lerp(V3(-1 + i, 0.25, 2 + i * 0.6), u) + V3(0, math.sin(u * math.pi) * 1.4, 0)
		P.bloc("Livre" .. i, CFrame.new(p + c - p) * CFrame.Angles(u * 4 + i, u * 2, i), V3(1.0, 0.25, 1.3), ({C(150, 40, 40), C(40, 70, 140), C(60, 110, 50)})[i], Enum.Material.Fabric)
	end
	vit(E4, R(2.6, 11.8), 69, t, {rire = true, a = MONTRE})
	vit(E5, R(-6, 12), -63, t + 1, {rire = true})
	return vue(R(-1, 18, 4), R(-1.5, 10, 2.8)), 54
end)
-- 30. Un jour, le garçon au sabre violet m'a défié devant tout le monde.
plan(T(30), function(t, k, d)
	lum(); flou(14)
	cercle(t, {yeux = "op_surpris", bouche = "op_o"})
	vit(HE, HE_DUEL, -90, t, {yeux = "op_inquiet", bouche = "op_inquiet", extra = false})
	vit(CA, CA_DUEL, 90, t, {a = {RightShoulder = {85, 0, 0}, RightElbow = {0, 0, 0}}, yeux = "op_malin", bouche = "op_dents"})
	sabre("SC", CA, "violet", doux(k01(d, 0.3, 0.7)), {axe = "bras", long = 5})
	return glisse(vue(R(-2, 20, 9), R(0, 2, 2.5)), vue(R(-1, 15, 6), R(0, 2, 3)), k), 56
end)
-- 31. Je lui ai dit que je ne voulais pas me battre.
plan(T(31), function(t, k, d)
	lum(); flou(3.4)
	vit(HE, HE_DUEL, -90, t, {g = {"hausse"}, yeux = "op_inquiet", bouche = "op_inquiet", extra = false})
	vit(CA, CA_DUEL, 90, t, {a = {RightShoulder = {85, 0, 0}}, yeux = "op_malin", bouche = "op_dents"})
	sabre("SC", CA, "violet", 1, {axe = "bras", long = 5})
	return face(HE, 3.4, 0.2, -1, -0.3), 46
end)
local function beginsCaid(t, k, d, o)
	lum(); flou(3.4)
	vit(CA, CA_DUEL, 90, t, o)
	sabre("SC", CA, "violet", 1, {long = 5})
	vit(HE, HE_DUEL, -90, t, {g = {"hausse"}, yeux = "op_inquiet", bouche = "op_inquiet", extra = false})
	return face(CA, lerp(3.8, 3.2, doux(k)), 0.4, 0.8, -0.2), 46
end
-- 32. Il a ri.
plan(T(32), function(t, k, d) return beginsCaid(t, k, d, {rire = true, a = GARDE}) end)
-- 33. « C'est parce que t'es pas des nôtres. »
plan(T(33), function(t, k, d) return beginsCaid(t, k, d, {voix = "caid", a = GARDE, yeux = "op_malin", bouche = "op_smirk"}) end)
-- 34. Avant que je puisse bouger, sa lame m'a frappé en travers du visage.
plan(T(34), function(t, k, d)
	lum(); flou(5)
	local arm = math.clamp(d / 0.9, 0, 1)
	local coup = math.clamp((d - 1.0) / 0.25, 0, 1)
	local z = coup > 0 and lerp(80, -40, doux(coup)) or lerp(0, 80, doux(arm))
	vit(CA, CA_DUEL, 90, t, {a = {RightShoulder = {90, 0, z}, RightElbow = {0, 0, 0}, Waist = {0, coup > 0 and -20 * coup or 15 * arm, 0}}, yeux = "op_colere", bouche = "op_dents", ouverts = true})
	sabre("SC", CA, "violet", 1, {axe = "bras", long = 5})
	local tete0 = tete(HE)
	local recul = coup >= 1 and doux(k01(d, 1.25, 1.6)) or 0
	vit(HE, HE_DUEL, -90, t, {a = {Neck = {0, 35 * recul, 0}, Waist = {0, 20 * recul, 0}}, g = {"hausse"}, yeux = recul > 0 and "op_fermes" or "op_surpris", bouche = recul > 0 and "op_cri" or "op_o", extra = recul > 0 and BAL or false, ouverts = true})
	if coup > 0 and coup < 1 then
		local cf = CFrame.lookAt(CA_DUEL + V3(0, 4.2, 0), HE_DUEL + V3(0, 4.2, 0))
		arc("Arc", CFrame.new(CA_DUEL + V3(0, 4.2, 0)) * CFrame.Angles(math.rad(90), 0, 0), 5.2, -90, -90 - 110 * coup, "violet")
	end
	if d < 1.0 then return vue(R(0, -9, 5), R(0, 2, 3.8)), 52 end
	if d < 1.3 then return secousse(vue(R(-0.5, -7, 4.6), R(-1.5, 2, 3.9)), t, 0.4), 48 end
	return secousse(face(HE, 2.8, 0.2, -0.6, -0.3), t, 0.08 * (1 - k)), 44
end)
-- 35. Je suis tombé par terre.
plan(T(35), function(t, k, d)
	lum(); flou(6)
	chute(HE, HE_DUEL, -90, doux(k01(d, 0, 0.5)), t, "op_fermes", "op_cri", true, BAL)
	vit(CA, CA_DUEL, 90, t, {a = GARDE, yeux = "op_malin", bouche = "op_dents"})
	sabre("SC", CA, "violet", 1, {long = 5})
	return vue(R(2, 7, 3), R(-5, 2, 0.8)), 54
end)
-- 36. Personne ne m'a aidé.
local function auSol(t, k, d, ambiance)
	lum(ambiance); flou(10)
	chute(HE, HE_DUEL, -90, 1, t, "op_fermes", "op_inquiet", true, BAL)
	for n, p in pairs(CERCLE) do
		local dir = p - R(0, 2)
		local q = p + dir.Unit * doux(k) * 3
		marche(n, p, q, 1, t + #n, {vite = 0.8, ampl_marche = 14})
	end
	return glisse(vue(HE_DUEL + V3(0.3, 20, 0.6), HE_DUEL + V3(0, 0, 0)), vue(HE_DUEL + V3(0.3, 24, 0.6), HE_DUEL), k), 60
end
plan(T(36), function(t, k, d) return auSol(t, k, d) end)
-- 37. Pas même les maîtres.
plan(T(37), function(t, k, d)
	lum(); flou(10)
	local pos = R(0, -40.5, 3)
	local tour = doux(k01(d, 0, 0.4))
	vit(MA, pos, lerp(180, 0, tour), t, {yeux = "op_fermes", bouche = "op_ligne"})
	chute(HE, HE_DUEL, -90, 1, t, "op_fermes", "op_inquiet", true, BAL)
	return vue(R(-3, -24, 4), R(0, -40, 3.5)), 50
end)
-- 38. Ce soir-là, j'ai regardé dans le miroir la cicatrice qu'il m'avait laissée sur l'œil.
local HE_MIR = CH + V3(0, 0, 3.4)
local function lumMiroir(cf)
	local b = P.bloc("LumMiroir", cf * CFrame.new(0, 0.6, -0.6), V3(0.1, 0.1, 0.1), C(255, 220, 190), Enum.Material.SmoothPlastic)
	b.Transparency = 1
	if not b:FindFirstChild("L") then local l = Instance.new("PointLight"); l.Name = "L"; l.Color = C(255, 214, 180); l.Range = 7; l.Brightness = 1.3; l.Shadows = false; l.Parent = b end
end
plan(T(38), function(t, k, d)
	lum("nuit"); flou(4)
	vit(HE, HE_MIR, 180, t, {yeux = "op_inquiet", bouche = "op_ligne", extra = BAL})
	if d < 0.9 then return vue(CH + V3(4.5, 4.6, -1.5), CH + V3(0, 4, 5.5)), 52 end
	local r = P.racineDe(HE)
	local th = tete(HE)
	local cf = vue(th + r.LookVector * lerp(3.2, 2.6, doux(k)) + V3(0, 0.1, 0), th - V3(0, 0.15, 0))
	lumMiroir(cf)
	cadreMiroir(cf, 46)
	return cf, 46
end)
-- 39. Et pour la première fois, je ne voulais plus devenir un héros.
plan(T(39), function(t, k, d)
	lum("nuit"); flou(3)
	vit(HE, HE_MIR, 180, t, {yeux = "op_fermes", bouche = "op_ligne", extra = BAL, a = {Neck = {-12, 0, 0}}})
	local r = P.racineDe(HE)
	local th = tete(HE)
	local cf = vue(th + r.LookVector * 2.5 + V3(0, 0.1, 0), th - V3(0, 0.2, 0))
	lumMiroir(cf)
	cadreMiroir(cf, 46)
	return cf, 46
end)
-- 40. Je voulais juste être assez fort pour qu'ils aient peur de moi.
plan(T(40), function(t, k, d)
	lum("nuit"); flou(2.6)
	vit(HE, HE_MIR, 180, t, {yeux = "op_colere", bouche = "op_ligne", extra = BAL})
	local r = P.racineDe(HE)
	local lueur = P.bloc("LueurRouge", CFrame.new(r.Position + r.LookVector * 1.4 + V3(0, 1.2, 0)), V3(0.1, 0.1, 0.1), C(255, 40, 40), Enum.Material.Neon)
	lueur.Transparency = 1
	if not lueur:FindFirstChild("L") then local l = Instance.new("PointLight"); l.Name = "L"; l.Color = C(255, 30, 30); l.Shadows = false; l.Parent = lueur end
	lueur.L.Range = 8; lueur.L.Brightness = 2 * doux(k)
	return face(HE, lerp(2.8, 2.2, doux(k)), 0.1, -0.2, -0.3), 42
end)
-- 41. Le lendemain matin, je suis retourné à l'académie une dernière fois.
plan(T(41), function(t, k, d)
	lum("gris"); flou(16)
	marche(HE, R(0, 30), R(0, 18), k, t, {vite = 1.0, ampl_marche = 20, yeux = "op_normal", bouche = "op_ligne", extra = BAL})
	return vue(R(1.5, 38, 4.5), R(0, 0, 8)), 56
end)
-- 42. Les autres m'attendaient déjà.
local ATTENTE = {[CA] = R(0, 4), [E1] = R(-4, 3), [E2] = R(-7.5, 1.5), [E3] = R(4, 3), [E4] = R(7.5, 1.5), [E5] = R(-2.5, 0), [E6] = R(2.5, 0)}
local HE_RETOUR = R(0, 14)
local function attente(t, o)
	o = o or {}
	for n, p in pairs(ATTENTE) do
		if n ~= CA or not o.sansCaid then
			local dd = HE_RETOUR - p
			vit(n, p, math.deg(math.atan2(-dd.X, -dd.Z)), t + #n, {a = o.allumes and GARDE or BRAS_CROISES, rire = o.rire, yeux = o.yeux or "op_malin", bouche = o.bouche or "op_smirk"})
			if o.allumes then sabre("S" .. n, n, SABRES[n], 1, {clignote = o.clignote, t = t}) end
		end
	end
end
plan(T(42), function(t, k, d)
	lum("gris"); flou(12)
	attente(t)
	vit(HE, HE_RETOUR, 0, t, {yeux = "op_normal", bouche = "op_ligne", extra = BAL})
	return glisse(vue(HE_RETOUR + V3(2.8, 4.6, 3.2), R(0, 2, 3)), vue(HE_RETOUR + V3(2.4, 4.4, 2.6), R(0, 2, 3.2)), k), 54
end)
-- 43. « Regardez qui revient ! Tu traînes toujours ton jouet cassé ? »
plan(T(43), function(t, k, d)
	lum("gris"); flou(3.6)
	attente(t, {sansCaid = true})
	vit(CA, ATTENTE[CA], 180, t, {voix = "caid", a = d > 0.9 and MONTRE or nil, yeux = "op_malin", bouche = "op_smirk"})
	vit(HE, HE_RETOUR, 0, t, {yeux = "op_normal", bouche = "op_ligne", extra = BAL})
	return face(CA, lerp(4, 3.3, doux(k)), 0.4, 0.8, -0.2), 46
end)
plan(78.3, function(t, k, d)
	lum("gris"); flou(10)
	attente(t, {rire = true})
	return vue(HE_RETOUR + V3(0, 3.8, -2), R(0, 2, 3.2)), 56
end)
-- 44. Je n'ai pas répondu.
plan(T(44), function(t, k, d)
	lum("gris"); flou(3)
	vit(HE, HE_RETOUR, 0, t, {a = GARDE, yeux = "op_normal", bouche = "op_ligne", extra = BAL, ampl = 0.3})
	sabre("SH", HE, "rouge", 0)
	return face(HE, 3, 0.15, -0.4, -0.3), 44
end)
-- 45. J'ai juste fixé mon sabre.
plan(T(45), function(t, k, d)
	lum("gris"); flou(1.6)
	vit(HE, HE_RETOUR, 0, t, {a = somme(GARDE, {Neck = {-20, 0, 0}}), yeux = "op_normal", bouche = "op_ligne", extra = BAL, ampl = 0.3})
	sabre("SH", HE, "rouge", 0)
	local m = main(HE)
	local r = P.racineDe(HE)
	return glisse(vue(m.Position + r.LookVector * 2.4 + V3(0.6, -0.5, 0), m.Position + V3(0, 0.7, 0)), vue(m.Position + r.LookVector * 1.9 + V3(0.5, -0.4, 0), m.Position + V3(0, 0.8, 0)), k), 50
end)
-- 46. Et d'un coup, j'ai compris.
plan(T(46), function(t, k, d)
	lum("gris"); flou(2.4)
	vit(HE, HE_RETOUR, 0, t, {a = GARDE, yeux = "op_surpris", bouche = "op_o", extra = BAL, ouverts = true})
	sabre("SH", HE, "rouge", 0)
	return face(HE, lerp(3.2, 2.2, doux(k01(d, 0, 0.35))), 0.15, -0.3, -0.3), 44
end)
-- 47. Chaque fois que j'essayais de l'allumer, je pensais à devenir un héros.
plan(T(47), function(t, k, d) return reveStatue(t, k, "souvenir") end)
-- 48. Mais là, je ne pensais pas à sauver qui que ce soit.
plan(T(48), function(t, k, d)
	lum("gris"); flou(2.4)
	local L = game:GetService("Lighting"); L.ExposureCompensation = -0.2
	vit(HE, HE_RETOUR, 0, t, {a = GARDE, yeux = "op_colere", bouche = "op_ligne", extra = BAL})
	sabre("SH", HE, "rouge", 0)
	return face(HE, lerp(2.6, 2.2, doux(k)), 0.1, 0.3, -0.3), 42
end)
-- 49. Je pensais à tout ce qu'ils m'avaient fait. 50. Chaque insulte. 51. Chaque humiliation.
plan(T(49), function(t, k, d) return bouscule(t, d + 0.4, "souvenir_rouge") end)
plan(T(50), function(t, k, d)
	lum("souvenir_rouge"); flou(8)
	for _, n in ipairs(ORDRE) do
		local dd = HE_CER - RANG[n]
		vit(n, RANG[n], math.deg(math.atan2(-dd.X, -dd.Z)), t + #n, {rire = true, a = GARDE})
		sabre("S" .. n, n, SABRES[n], 1)
	end
	return vue(R(0, -30, 4.6), R(1, -20, 3.8)), 58
end)
plan(T(51), function(t, k, d) return auSol(t, 0.6 + k * 0.4, d, "souvenir_rouge") end)
-- 52. Chaque fois que je les avais suppliés d'arrêter. Ma main s'est mise à trembler.
plan(T(52), function(t, k, d)
	lum("souvenir_rouge"); flou(3.4)
	vit(HE, HE_DUEL, -90, t, {g = {"hausse"}, yeux = "op_inquiet", bouche = "op_cri", extra = false, ouverts = true})
	return face(HE, 3, 0.2, -0.8, -0.3), 44
end)
plan(91.2, function(t, k, d)
	lum("gris"); flou(1.6)
	local s = math.sin(t * 40) * (2 + 4 * k)
	vit(HE, HE_RETOUR, 0, t, {a = {RightShoulder = {45 + s, 0, 10 + s * 0.5}, RightElbow = {45, 0, 0}}, yeux = "op_colere", bouche = "op_ligne", extra = BAL})
	sabre("SH", HE, "rouge", 0)
	local m = main(HE)
	local r = P.racineDe(HE)
	return vue(m.Position + r.LookVector * 2.2 + r.RightVector * 1.2 + V3(0, 0.5, 0), m.Position + V3(0, 0.3, 0)), 42
end)
-- 53. Le sol a commencé à trembler.
plan(T(53), function(t, k, d)
	lum("gris"); flou(12)
	attente(t, {yeux = "op_peur", bouche = "op_o"})
	vit(HE, HE_RETOUR, 0, t, {a = BAS, yeux = "op_colere", bouche = "op_ligne", extra = BAL})
	sabre("SH", HE, "rouge", 0, {axe = "bas"})
	cailloux("Caillou", HE_RETOUR, 26, 6, doux(k), t)
	fissures("Fissure", HE_RETOUR, doux(k))
	return secousse(vue(HE_RETOUR + V3(6, 3, 6), HE_RETOUR + V3(-2, 2.4, -6)), t, 0.25 + 0.3 * k), 58
end)
-- 54. Et pour la première fois de ma vie, mon sabre s'est allumé.
plan(T(54), function(t, k, d)
	lum("gris"); flou(1.8)
	local L = game:GetService("Lighting"); L.ExposureCompensation = -0.3 * k
	vit(HE, HE_RETOUR, 0, t, {a = BAS, yeux = "op_colere", bouche = "op_ligne", extra = BAL})
	sabre("SH", HE, "rouge", 0, {axe = "bas"})
	local m = main(HE)
	etincelles("Etin", m.Position - m.CFrame.UpVector * 0.9, 10 + math.floor(20 * k), 0.6 + 0.6 * k, t, C(255, 40, 30), 0.14)
	cailloux("Caillou", HE_RETOUR, 26, 6, 1, t)
	fissures("Fissure", HE_RETOUR, 1)
	if d > 1.35 then sabre("SH", HE, "rouge", 0.25 * k01(d, 1.35, 1.9), {clignote = true, t = t, axe = "bas"}) end
	local r = P.racineDe(HE)
	return secousse(vue(m.Position + r.RightVector * 2.4 + r.LookVector * 1.2 + V3(0, 0.2, 0), m.Position - m.CFrame.UpVector * 0.8), t, 0.06 + 0.1 * k), 46
end)
-- 55. Rouge.
plan(T(55), function(t, k, d)
	lum("rouge"); flou(6)
	vit(HE, HE_RETOUR, 0, t, {a = BAS, yeux = "op_colere", bouche = "op_ligne", extra = BAL})
	sabre("SH", HE, "rouge", doux(k01(d, 0, 0.18)), {long = 4.8, axe = "bas", lumiere = 0.25})
	cailloux("Caillou", HE_RETOUR, 26, 6, 1 - doux(k01(d, 0.1, 0.5)), t)
	fissures("Fissure", HE_RETOUR, 1)
	local r = P.racineDe(HE)
	return secousse(vue(r.Position + r.LookVector * 7.5 + V3(1.2, 2.2, 0), r.Position + V3(0, 2.8, 0)), t, 0.3 * (1 - k)), 54
end)
-- 56. Plus personne ne riait.
plan(T(56), function(t, k, d)
	lum("rouge"); flou(8)
	attente(t, {yeux = "op_peur", bouche = "op_o", allumes = true})
	fissures("Fissure", HE_RETOUR, 1)
	return glisse(vue(HE_RETOUR + V3(0.5, 4, -3), R(0, 2, 3.2)), vue(HE_RETOUR + V3(0.5, 3.8, -4.5), R(0, 2, 3.2)), k), 52
end)
-- 57. Le vieux maître vert a regardé ma lame, et il a reculé.
plan(T(57), function(t, k, d)
	lum("rouge"); flou(5)
	local recul = doux(k01(d, 0.9, 1.9))
	local p = R(-5, 6):Lerp(R(-6.5, 3.5), recul)
	vit(MA, p, 150, t, {yeux = recul > 0 and "op_peur" or "op_sourcil", bouche = recul > 0 and "op_o" or "op_ligne", ouverts = true})
	vit(HE, HE_RETOUR, 0, t, {a = BAS, yeux = "op_colere", bouche = "op_ligne", extra = BAL})
	sabre("SH", HE, "rouge", 1, {long = 4.8, axe = "bas", lumiere = 0.25})
	return vue(R(-1, 11, 4.2), R(-5.5, 5, 2.4)), 50
end)
-- 58. « Impossible, cela est. »
plan(T(58), function(t, k, d)
	lum("rouge"); flou(2.6)
	vit(MA, R(-6.5, 3.5), 150, t, {voix = "maitre", yeux = "op_peur", bouche = "op_ligne", ouverts = true})
	return face(MA, lerp(2.8, 2.3, doux(k)), 0.1, 0.4, -0.25), 44
end)
-- 59. J'ai relevé la tête.
plan(T(59), function(t, k, d)
	lum("rouge"); flou(2.4)
	local u = doux(k01(d, 0, 0.7))
	vit(HE, HE_RETOUR, 0, t, {a = somme(BAS, {Neck = {lerp(-30, 0, u), 0, 0}}), yeux = "op_colere", bouche = "op_ligne", extra = BAL, ampl = 0.3})
	sabre("SH", HE, "rouge", 1, {long = 4.8, axe = "bas", lumiere = 0.25})
	return face(HE, 2.6, -0.3, 0.2, -0.1), 44
end)
-- 60. Mes yeux brillaient en jaune. Et pendant que tous les sabres de l'académie se mettaient à clignoter…
plan(T(60), function(t, k, d)
	lum("rouge"); flou(1.4)
	vit(HE, HE_RETOUR, 0, t, {a = BAS, yeux = "op_sith", bouche = "op_ligne", extra = BAL, ampl = 0.2})
	sabre("SH", HE, "rouge", 1, {long = 4.8, axe = "bas", lumiere = 0.25})
	return face(HE, lerp(2.4, 1.9, doux(k01(d, 0, 1.4))), 0.15, 0, -0.1), 40
end)
plan(104.9, function(t, k, d)
	lum("rouge"); flou(10)
	attente(t, {yeux = "op_peur", bouche = "op_o", allumes = true, clignote = true})
	vit(HE, HE_RETOUR, 0, t, {a = BAS, yeux = "op_sith", bouche = "op_ligne", extra = BAL})
	sabre("SH", HE, "rouge", 1, {long = 4.8, axe = "bas", lumiere = 0.25})
	return glisse(vue(HE_RETOUR + V3(-3, 5, 5), R(0, 2, 2.4)), vue(HE_RETOUR + V3(-2, 4.6, 3.5), R(0, 2, 2.6)), k), 56
end)
-- 61. j'ai souri.
plan(T(61), function(t, k, d)
	lum("rouge"); flou(2)
	vit(HE, HE_RETOUR, 0, t, {a = BAS, yeux = "op_sith_colere", bouche = "op_smirk", extra = BAL, ampl = 0.2})
	sabre("SH", HE, "rouge", 1, {long = 4.8, axe = "bas", lumiere = 0.25})
	return face(HE, 2.0, 0.15, -0.2, -0.2), 40
end)
-- 62. Qui est le nul maintenant ?
plan(107.4, function(t, k, d)
	lum("rouge"); flou(5)
	vit(HE, HE_RETOUR, 0, t, {a = {RightShoulder = {150, 0, 10}, RightElbow = {10, 0, 0}}, yeux = "op_sith_colere", bouche = "op_smirk", extra = BAL})
	sabre("SH", HE, "rouge", 1, {long = 4.8, axe = "bras", lumiere = 0.25})
	attente(t, {yeux = "op_peur", bouche = "op_o"})
	local r = P.racineDe(HE)
	return glisse(vue(r.Position + r.LookVector * 9 + V3(1.6, 1, 0), r.Position + V3(0, 4.6, 0)), vue(r.Position + r.LookVector * 7 + V3(1.2, 0.8, 0), r.Position + V3(0, 5, 0)), k), 58
end)
end
