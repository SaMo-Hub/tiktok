-- « Dans mon monde… » épisode 2 (Naruto) : les plans, séparés du moteur (C02.lua) pour pouvoir les corriger sans
-- renvoyer tout le module dans Studio. C02 appelle ce module avec ses aides : require(SS.C02Plans)(E._).
return function(_)
local lum, flou, vit, court, chute, vue, face, glisse, secousse = _.lum, _.flou, _.vit, _.court, _.chute, _.vue, _.face, _.glisse, _.secousse
local tete, dos, boule, flammes, fumee, onde, eclats, etincelles = _.tete, _.dos, _.boule, _.flammes, _.fumee, _.onde, _.eclats, _.etincelles
local queues, aura, bouleBleue, sceau, bebe, balancoire, porte = _.queues, _.aura, _.bouleBleue, _.sceau, _.bebe, _.balancoire, _.porte
local toitTombe, lune, monstre, renardQueues, dixQueues, tour, incendie, peau, cacher = _.toitTombe, _.lune, _.monstre, _.renardQueues, _.dixQueues, _.tour, _.incendie, _.peau, _.cacher
local plan, T, R, B, PIV, CL, CIME, TOIT_KID, RENARD_RUE, DIX_RUE, PORTE = _.plan, _.T, _.R, _.B, _.PIV, _.CL, _.CIME, _.TOIT_KID, _.RENARD_RUE, _.DIX_RUE, _.PORTE
local somme, BRAS_CROISES, COURSE_NINJA, ORANGE, ORANGE_N, rnd = _.somme, _.BRAS_CROISES, _.COURSE_NINJA, _.ORANGE, _.ORANGE_N, _.rnd
local P, Kit, DEC, A, doux, lerp, k01 = _.P, _.Kit, _.DEC, _.A, _.doux, _.lerp, _.k01
local V3, C = Vector3.new, Color3.fromRGB
local HE, PE, ME, SA, RA, MA = "NA_Heros", "NA_Pere", "NA_Mere", "NA_Sable", "NA_Rappeur", "NA_Masque"
local VI, PT, P1, E1, E2 = "NA_Villageoise", "NA_Petit", "NA_Parent1", "NA_Enfant1", "NA_Enfant2"

-- 1. Dans mon monde, un renard à neuf queues a détruit tout un village.
plan(0, function(t, k, d)
	lum("feu"); lune(); flou(90)
	renardQueues(RENARD_RUE, t)
	incendie(t)
	return secousse(glisse(vue(R(2, -14, 3), R(-4, -160, 26)), vue(R(1, -40, 4), R(-4, -160, 30)), k), t, 0.12), 62
end)
plan(1.3, function(t, k, d)
	lum("feu")
	renardQueues(RENARD_RUE, t)
	local tc = RENARD_RUE * CFrame.new(0, 25, -10)
	return glisse(vue((tc * CFrame.new(-4, -3, -46)).Position, tc.Position), vue((tc * CFrame.new(-3, -3, -36)).Position, tc.Position + V3(0, 0.5, 0)), k), 52
end)
-- 2. Les maisons brûlaient. Les rues se fendaient. Les gens couraient.
plan(T(2), function(t, k, d)
	lum("feu")
	incendie(t)
	return glisse(vue(R(8, -40, 10), R(-31, -28, 26)), vue(R(6, -36, 12), R(-31, -28, 28)), k), 56
end)
plan(3.38, function(t, k, d)
	lum("feu")
	incendie(t, 3)
	local o = doux(k01(d, 0, 0.6))
	for i = 1, 7 do
		P.bloc("Fissure" .. i, CFrame.new(R((i - 4) * 1.4 + math.sin(i) * 0.8, -60 + i * 3.2, 0.06)) * CFrame.Angles(0, math.rad(30 + i * 23), 0), V3(0.5 * o + 0.05, 0.12, 4 * o + 0.1), C(30, 20, 18))
	end
	return secousse(vue(R(3, -40, 5), R(0, -52, 0)), t, 0.3), 56
end)
plan(4.34, function(t, k, d)
	lum("feu")
	incendie(t, 4)
	court(P1, R(-3, -70), R(-2, -40), k, t, {yeux = "op_peur", bouche = "op_cri", ouverts = true})
	court(VI, R(2.5, -74), R(3, -44), k, t + 0.4, {yeux = "op_peur", bouche = "op_grand_o", ouverts = true})
	court(E1, R(-0.5, -68), R(0, -40), k, t + 0.2, {yeux = "op_peur", bouche = "op_o", ouverts = true})
	return vue(R(1, -32, 4), R(0, -50, 3)), 56
end)
-- 3. Seules deux personnes pouvaient l'arrêter. Mon père, aux cheveux jaunes, et ma mère, aux longs cheveux rouges.
plan(T(3), function(t, k, d)
	lum("feu"); lune()
	renardQueues(RENARD_RUE, t)
	incendie(t, 3)
	vit(PE, R(-1.6, -96), 0, t, {a = {Waist = {0, -10, 0}}})
	vit(ME, R(1.6, -96), 0, t, {a = {Waist = {0, 10, 0}}})
	return glisse(vue(R(0, -84, 3.5), R(0, -150, 20)), vue(R(0, -88, 3.2), R(0, -150, 22)), k), 58
end)
plan(6.75, function(t, k, d)
	lum("feu"); flou(4)
	vit(PE, R(-1.6, -96), 180, t, {yeux = "op_colere", bouche = "op_ligne", a = {Waist = {0, 10, 0}}})
	return face(PE, lerp(4.4, 3.6, doux(k)), 0.2, 0.6, -0.3), 46
end)
plan(7.98, function(t, k, d)
	lum("feu"); flou(4)
	vit(ME, R(1.6, -96), 180, t, {yeux = "op_colere", bouche = "op_ligne", a = {Waist = {0, -10, 0}}})
	return face(ME, lerp(4.4, 3.6, doux(k)), 0.2, -0.6, -0.3), 46
end)
-- 4. Ils ont enfermé le renard dans le ventre de leur bébé. Moi.
plan(T(4), function(t, k, d)
	lum("feu"); lune()
	local f = doux(k01(d, 0.3, 1.9))
	renardQueues(RENARD_RUE, t, {transp = f * 0.95, leve = 1 - f * 0.6})
	vit(PE, R(-1.6, -96), 0, t, {g = {"main_tendue"}})
	vit(ME, R(1.6, -96), 0, t, {g = {"deux_mains"}})
	local cb = A[ME].UpperTorso.CFrame * CFrame.new(0, -0.3, -1.1)
	bebe("Bebe", cb)
	-- tourbillon de lumière orange qui va du renard au bébé
	for i = 1, 40 do
		local u = (i / 40 + t * 0.6) % 1
		local a = u * math.pi * 8 + t * 3
		local p = (RENARD_RUE * CFrame.new(0, 22, -6)).Position:Lerp(cb.Position, u) + V3(math.cos(a), math.sin(a), 0) * (1 - u) * 6
		boule("Sceau" .. i, p, 0.6 + (1 - u) * 1.2, ORANGE_N, 0.2, Enum.Material.Neon)
	end
	return glisse(vue(R(-9, -90, 4), R(0, -112, 10)), vue(R(-8, -92, 3.6), R(0, -110, 8)), k), 60
end)
plan(11.44, function(t, k, d)
	lum("feu"); flou(3)
	vit(ME, R(1.6, -96), 180, t, {g = {"deux_mains"}, yeux = "op_fermes", bouche = "op_sourire"})
	local cb = A[ME].UpperTorso.CFrame * CFrame.new(0, -0.3, -1.1)
	bebe("Bebe", cb)
	sceau("Spirale", cb.Position + cb.LookVector * 0.55, cb.Position + cb.LookVector * 5, 0.5, doux(k), t)
	return vue(cb.Position + cb.LookVector * 4.6 + V3(0, 1.2, 0), cb.Position + V3(0, 0.3, 0)), 46
end)
-- 5. Et ils sont morts en le faisant.
plan(T(5), function(t, k, d)
	lum("nuit"); flou(6)
	local c = doux(k01(d, 0, 0.8))
	chute(PE, R(-1.8, -97), 180, c * 0.95, t, "op_fermes", "op_sourire", true)
	chute(ME, R(1.8, -97), 180, c * 0.95, t, "op_fermes", "op_sourire", true)
	bebe("Bebe", CFrame.new(R(0, -95.5, 0.5)) * CFrame.Angles(0, math.rad(90), 0))
	sceau("Spirale", R(0, -95.5, 1.0), R(0, -95.5, 8), 0.4, 1, t)
	return vue(R(0, -86, 7), R(0, -97, 0.5)), 50
end)
-- 6. J'ai grandi dans le village qu'ils avaient sauvé. Mais personne ne voulait de moi.
plan(T(6), function(t, k, d)
	lum()
	court(HE, R(0, -70), R(0, -58), k, t, {vite = 1.1, ampl_marche = 22, yeux = "op_normal", bouche = "op_ligne"})
	vit(P1, R(-9, -66), 90, t, {yeux = "op_sourcil", bouche = "op_ligne"})
	vit(VI, R(9, -62), -90, t, {yeux = "op_sourcil", bouche = "op_ligne"})
	return glisse(vue(R(0, -44, 5), R(0, -64, 3)), vue(R(0, -47, 4.5), R(0, -62, 3.2)), k), 56
end)
plan(15.29, function(t, k, d)
	lum(); flou(3.6)
	vit(HE, R(0, -58), 180, t, {yeux = "op_inquiet", bouche = "op_inquiet", ampl = 0.5})
	return face(HE, lerp(4, 3.2, doux(k)), 0.15, 0, -0.4), 46
end)
-- 7. Quand je m'approchais de la balançoire, les parents attrapaient leurs enfants et partaient en courant.
plan(T(7), function(t, k, d)
	lum()
	local s = balancoire(math.sin(t * 2.4) * 28)
	P.poser(E1, s * CFrame.new(0, 0.15, 0) * CFrame.Angles(0, math.pi, 0), somme(Kit.assis(), {RightShoulder = {150, 0, 0}, LeftShoulder = {150, 0, 0}}))
	P.visage(E1, "op_rire", "op_sourire")
	vit(E2, B + V3(6, 0, 4), 200, t, {yeux = "op_rire", bouche = "op_sourire"})
	vit(PT, B + V3(-4, 0, 7), 160, t, {yeux = "op_normal", bouche = "op_sourire"})
	court(HE, B + V3(3, 0, 20), B + V3(2, 0, 12), math.min(1, k * 1.3), t, {vite = 1.0, ampl_marche = 20, yeux = "op_normal", bouche = "op_sourire"})
	return glisse(vue(B + V3(10, 4, 20), B + V3(0, 3, 2)), vue(B + V3(8, 4, 16), B + V3(0, 3, 3)), k), 56
end)
plan(17.78, function(t, k, d)
	lum()
	balancoire(math.sin(t * 2.4) * 28 * (1 - k))
	local f = doux(k01(d, 0.2, 1.3))
	court(P1, B + V3(-10, 0, 2):Lerp(B + V3(-3, 0, 4), math.min(1, k * 2)), B + V3(-14, 0, -10), f, t, {yeux = "op_sourcil", bouche = "op_ligne"})
	court(E2, B + V3(6, 0, 4), B + V3(-12, 0, -8), f, t + 0.2, {yeux = "op_inquiet", bouche = "op_o", ouverts = true})
	court(VI, B + V3(-6, 0, 8), B + V3(-16, 0, -4), f, t + 0.5, {yeux = "op_sourcil", bouche = "op_ligne"})
	court(PT, B + V3(-4, 0, 7), B + V3(-15, 0, -2), f, t + 0.7, {yeux = "op_inquiet", bouche = "op_o", ouverts = true})
	vit(HE, B + V3(2, 0, 12), 200, t, {yeux = "op_inquiet", bouche = "op_ligne"})
	return vue(B + V3(9, 5, 22), B + V3(-4, 2.5, 2)), 58
end)
-- 8. Les jeux s'arrêtaient. Les portes se fermaient. Tout le monde voyait le monstre en moi.
plan(T(8), function(t, k, d)
	lum(); flou(6)
	balancoire(math.sin(t * 2.4) * 14 * (1 - k))
	return glisse(vue(B + V3(4, 4, 9), PIV - V3(0, 6, 0)), vue(B + V3(3, 3.6, 7), PIV - V3(0, 6.5, 0)), k), 50
end)
plan(20.55, function(t, k, d)
	lum(); flou(5)
	porte(doux(k01(d, 0.1, 0.6)))
	return vue(PORTE + V3(11, 4.5, 4), PORTE + V3(0, 3.6, -1.6)), 50
end)
plan(21.6, function(t, k, d)
	lum(); flou(4)
	vit(HE, B + V3(2, 0, 12), 180, t, {yeux = "op_inquiet", bouche = "op_inquiet", ampl = 0.4})
	local o = doux(k01(d, 0, 0.9))
	monstre("renard", CFrame.new(B + V3(2, -6, -14)) * CFrame.Angles(0, math.pi, 0), 1 - 0.6 * o)
	local h = tete(HE)
	return vue(h + V3(0.5, -1.2, 8), h + V3(0, 7, -10)), 62
end)
-- 9. Alors chaque soir, je regardais le village du haut de la falaise aux visages, et je me suis fait une promesse.
local function assisCime(t, o)
	o = o or {}
	P.poser(HE, CFrame.new(CIME + V3(0, -0.4, 1.2)) * CFrame.Angles(0, math.pi, 0), somme(Kit.assis(), P.vie(t, 3, 0.4), o.a or {}))
	P.visage(HE, o.yeux or "op_normal", o.bouche or "op_ligne", o.extra or "extra_op_moustaches")
end
plan(T(9), function(t, k, d)
	lum("soir"); flou(110)
	assisCime(t)
	return glisse(vue(CIME + V3(-6, -36, 120), CIME + V3(-6, -16, 0)), vue(CIME + V3(-5, -32, 100), CIME + V3(-5, -14, 0)), k), 52
end)
plan(24.06, function(t, k, d)
	lum("soir"); flou(30)
	assisCime(t)
	return glisse(vue(CIME + V3(2, 9, -10), R(0, -60, 4)), vue(CIME + V3(1.6, 8, -8.5), R(0, -60, 4)), k), 54
end)
-- 10. Un jour, je serai le chef de ce village. Et mon visage sera sur cette falaise.
plan(T(10), function(t, k, d)
	lum("soir"); flou(4)
	assisCime(t, {yeux = "op_colere", bouche = "op_sourire"})
	local r = A[HE].HumanoidRootPart.CFrame
	return vue(tete(HE) + r.LookVector * 3.6 + V3(0.4, 0.3, 0), tete(HE) - V3(0, 0.3, 0)), 46
end)
plan(28.97, function(t, k, d)
	lum("soir"); flou(85)
	assisCime(t)
	local vise = DEC.VISAGES[1]:Lerp(DEC.VIDE, doux(k))
	return vue(vise + V3(0, 20, 84), vise + V3(0, 3, 0)), 46
end)
-- 11. Pas pour le pouvoir. Pour que les gens me fassent confiance. Pour que plus personne ne me fuie.
plan(T(11), function(t, k, d)
	lum("soir"); flou(4)
	assisCime(t, {yeux = "op_inquiet", bouche = "op_ligne"})
	local r = A[HE].HumanoidRootPart.CFrame
	return glisse(vue(tete(HE) + r.LookVector * 4 - r.RightVector * 1.5 + V3(0, 0.6, 0), tete(HE)), vue(tete(HE) + r.LookVector * 3.2 - r.RightVector * 1 + V3(0, 0.4, 0), tete(HE)), k), 46
end)
plan(32.96, function(t, k, d)
	lum("soir"); flou(120)
	assisCime(t, {yeux = "op_inquiet", bouche = "op_ligne"})
	return glisse(vue(CIME + V3(1.5, 4, -7), CIME + V3(-6, -26, 70)), vue(CIME + V3(1.5, 6, -10), CIME + V3(-6, -26, 70)), k), 60
end)
-- 12. Puis j'en ai rencontré deux autres, comme moi.
plan(T(12), function(t, k, d)
	lum()
	court(HE, CL + V3(0, 0, 16), CL + V3(0, 0, 8), k, t, {vite = 1.0, ampl_marche = 20, yeux = "op_surpris", bouche = "op_o"})
	vit(SA, CL + V3(-3, 0, -4), 160, t, {a = BRAS_CROISES})
	vit(RA, CL + V3(3.5, 0, -5), 200, t)
	return vue(CL + V3(2, 5, 20), CL + V3(0, 3, -3)), 54
end)
-- 13. Le garçon à la gourde de sable. Lui, il avait le monstre à une queue.
plan(T(13), function(t, k, d)
	lum(); flou(5)
	vit(SA, CL + V3(-3, 0, -4), 180, t, {a = BRAS_CROISES})
	for i = 1, 30 do
		local a = i / 30 * math.pi * 2 + t * 2
		local r = 2.2 + math.sin(i * 1.7) * 0.4
		P.bloc("Sable" .. i, CFrame.new(CL + V3(-3 + math.cos(a) * r, 0.4 + (i % 5) * 0.5 + math.sin(t * 3 + i) * 0.2, -4 + math.sin(a) * r)) * CFrame.Angles(i, t + i, 0), V3(0.3, 0.3, 0.3), C(214, 176, 110), Enum.Material.Sand)
	end
	return glisse(face(SA, 6, 0.6, 0.8, -0.6), face(SA, 4.6, 0.4, 0.6, -0.4), k), 48
end)
plan(37.69, function(t, k, d)
	lum()
	vit(SA, CL + V3(-3, 0, -4), 180, t, {a = BRAS_CROISES})
	queues("QSable", dos(SA, 0.2, 1.4) * CFrame.Angles(math.rad(-10), 0, 0), 1, 9, 2.2, C(214, 176, 110), t, {leve = doux(k01(d, 0, 0.8)), mat = Enum.Material.Sand})
	return vue(CL + V3(1, 5, 9), CL + V3(-3, 4.5, -5)), 56
end)
-- 14. Et le grand à lunettes noires qui rappait tout le temps. Lui, il avait celui à huit queues.
plan(T(14), function(t, k, d)
	lum(); flou(5)
	local b = math.abs(math.sin(t * 6)) * 10
	vit(RA, CL + V3(3.5, 0, -5), 180, t, {g = {"parle_d", "parle_g"}, bouche = "op_dents", a = {Neck = {b, math.sin(t * 3) * 10, 0}, RightShoulder = {math.sin(t * 6) * 25, 0, 0}, LeftShoulder = {-math.sin(t * 6) * 25, 0, 0}}})
	return glisse(face(RA, 6.5, 0.6, -0.8, -0.8), face(RA, 5, 0.4, -0.6, -0.5), k), 48
end)
plan(41.03, function(t, k, d)
	lum()
	vit(RA, CL + V3(3.5, 0, -5), 180, t, {bouche = "op_dents"})
	queues("QHuit", dos(RA, 0.4, 1.0) * CFrame.Angles(math.rad(-10), 0, 0), 8, 9, 1.5, C(96, 84, 112), t, {leve = doux(k01(d, 0, 0.8)), ecart = 75})
	return vue(CL + V3(6, 5.5, 10), CL + V3(3.5, 5, -5)), 58
end)
-- 15. Des monstres différents. La même vie, tout seul.  16. Pour la première fois, je n'étais plus seul.
plan(T(15), function(t, k, d)
	lum("soir")
	vit(SA, CL + V3(-3.4, 0, 4), 180, t, {yeux = "op_inquiet", bouche = "op_ligne"})
	vit(HE, CL + V3(0, 0, 4.4), 180, t, {yeux = "op_inquiet", bouche = "op_ligne"})
	vit(RA, CL + V3(3.6, 0, 4), 180, t, {yeux = "op_inquiet", bouche = "op_ligne"})
	return glisse(vue(CL + V3(0, 4, 22), CL + V3(0, 3, 4)), vue(CL + V3(0, 3.8, 18), CL + V3(0, 3, 4)), k), 58
end)
plan(T(16), function(t, k, d)
	lum("soir"); flou(4)
	vit(SA, CL + V3(-3.4, 0, 4), 160, t, {yeux = "op_normal", bouche = "op_sourire"})
	vit(HE, CL + V3(0, 0, 4.4), 180, t, {yeux = "op_rire", bouche = "op_sourire"})
	vit(RA, CL + V3(3.6, 0, 4), 200, t, {g = {"salut"}, yeux = "op_rire", bouche = "op_dents"})
	return face(HE, lerp(5.5, 4.2, doux(k)), 0.4, 0, -0.5), 50
end)
-- 17. On s'entraînait tous les jours. Courir, tomber, se relever, frapper, esquiver. Encore.
plan(T(17), function(t, k, d)
	lum()
	for i, n in ipairs({SA, HE, RA}) do
		vit(n, CL + V3(-4 + i * 2.6, 0, 0), 180, t + i, {g = {"main_tendue"}, a = {RightShoulder = {math.sin(t * 7 + i) * 30, 0, 0}}})
	end
	return vue(CL + V3(-4, 4, 13), CL + V3(1, 3, 0)), 56
end)
plan(48.20, function(t, k, d)       -- courir
	lum()
	court(HE, CL + V3(-14, 0, -2), CL + V3(14, 0, -2), k, t, {ampl_marche = 50, vite = 2.2, a = COURSE_NINJA, yeux = "op_colere", bouche = "op_ligne"})
	court(SA, CL + V3(-17, 0, 1), CL + V3(11, 0, 1), k, t + 0.3, {ampl_marche = 50, vite = 2.2, a = COURSE_NINJA})
	return vue(CL + V3(0, 3, 14), CL + V3(lerp(-6, 6, k), 2.5, -1)), 56
end)
plan(48.81, function(t, k, d)       -- tomber
	lum(); flou(5)
	chute(HE, CL + V3(0, 0, 0), 90, doux(math.min(1, d / 0.35)), t, "op_peur", "op_grand_o", true)
	return vue(CL + V3(4.5, 7, 2.5), CL + V3(2.5, 0.5, 0)), 54
end)
plan(49.28, function(t, k, d)       -- se relever
	lum(); flou(5)
	chute(HE, CL + V3(0, 0, 0), 90, 1 - doux(k), t, "op_colere", "op_ligne", true)
	return vue(CL + V3(4.5, 6, 5), CL + V3(1.5, 1.5, 0)), 54
end)
plan(49.96, function(t, k, d)       -- frapper
	lum(); flou(4)
	local p = doux(math.min(1, d / 0.2))
	vit(HE, CL + V3(-1.5, 0, 0), -90, t, {yeux = "op_colere", bouche = "op_dents", a = {RightShoulder = {90 * p, 0, 0}, Waist = {0, -20 * p, 0}}})
	vit(RA, CL + V3(1.8, 0, 0), 90, t, {yeux = "op_surpris", bouche = "op_o", g = {"deux_mains"}})
	if d > 0.18 then onde("Choc", A[HE].RightHand.Position + V3(0.4, 0, 0), k01(d, 0.18, 0.5), 2.5, C(255, 255, 230), A[HE].RightHand.Position + V3(5, 0, 0)) end
	return vue(CL + V3(0.2, 3.8, 11), CL + V3(0.2, 3, 0)), 52
end)
plan(50.54, function(t, k, d)       -- esquiver
	lum(); flou(4)
	local e = math.sin(math.min(1, d / 0.4) * math.pi)
	vit(SA, CL + V3(1.5 + e * 1.2, 0, 0), 90, t, {yeux = "op_malin", bouche = "op_smirk", a = {Waist = {0, 0, 30 * e}, Neck = {0, 0, 20 * e}}})
	vit(HE, CL + V3(-1.5, 0, 0), -90, t, {yeux = "op_surpris", bouche = "op_o", a = {RightShoulder = {90, 0, 0}}})
	return vue(CL + V3(0.3, 3.8, 11), CL + V3(0.5, 3, 0)), 52
end)
plan(51.17, function(t, k, d)       -- encore
	lum()
	for i, n in ipairs({SA, HE, RA}) do
		court(n, CL + V3(-12 + i * 3, 0, -10 + i), CL + V3(12 + i * 3, 0, -10 + i), k, t + i * 0.2, {ampl_marche = 50, vite = 2.2, a = COURSE_NINJA, yeux = "op_colere"})
	end
	return vue(CL + V3(0, 4, 16), CL + V3(lerp(-4, 8, k), 2.5, -8)), 58
end)
-- 18. Et petit à petit, on est devenus plus forts.
plan(T(18), function(t, k, d)
	lum("soir")
	vit(SA, CL + V3(-3, 0, 0), 170, t, {a = BRAS_CROISES, yeux = "op_malin", bouche = "op_smirk"})
	vit(HE, CL + V3(0, 0, 0.6), 180, t, {g = {"bras_leves"}, yeux = "op_rire", bouche = "op_dents"})
	vit(RA, CL + V3(3.2, 0, 0), 190, t, {g = {"salut"}, yeux = "op_malin", bouche = "op_dents"})
	return glisse(vue(CL + V3(0, 0.8, 9), CL + V3(0, 3.5, 0)), vue(CL + V3(0, 1.4, 7.5), CL + V3(0, 4, 0)), k), 58
end)
-- 19. Mais il restait un dernier garçon comme nous. Le garçon au masque orange en spirale.
local TOUR_HAUT = DEC.TOUR + V3(0, 40.4, 0)
plan(T(19), function(t, k, d)
	lum("soir")
	vit(MA, TOUR_HAUT, 180, t, {ampl = 0.4})
	flou(18)
	return glisse(vue(TOUR_HAUT + V3(-10, 3, 20), TOUR_HAUT + V3(0, 3, 0)), vue(TOUR_HAUT + V3(-7, 3.5, 14), TOUR_HAUT + V3(0, 3, 0)), k), 52
end)
plan(55.44, function(t, k, d)
	lum("soir"); flou(4)
	vit(MA, TOUR_HAUT, 180, t, {ampl = 0.3})
	return face(MA, lerp(4.4, 3.2, doux(k)), 0.2, 0, -0.2), 44
end)
-- 20. En lui vivait le monstre à dix queues.
plan(T(20), function(t, k, d)
	lum("nuit"); lune(); flou(60)
	vit(MA, TOUR_HAUT, 180, t, {ampl = 0.3})
	local o = doux(k01(d, 0, 0.8))
	dixQueues(CFrame.new(DEC.TOUR + V3(0, -6, -26)) * CFrame.Angles(0, math.pi, 0), t, {transp = 1 - 0.6 * o})
	return vue(TOUR_HAUT + V3(-6, 6, 60), TOUR_HAUT + V3(0, 10, -10)), 58
end)
-- 21. On lui avait fait du mal toute sa vie. Maintenant, il voulait contrôler le monde entier…
plan(T(21), function(t, k, d)
	lum("nuit"); flou(5)
	vit(MA, R(10, -100), 180, t, {ampl = 0.3, a = {Neck = {30, 0, 0}, Waist = {10, 0, 0}}})
	return glisse(face(MA, 7, 2, 2, -1), face(MA, 5.5, 1.5, 1.5, -1), k), 50
end)
plan(59.92, function(t, k, d)
	lum("nuit"); lune()
	vit(MA, R(10, -100), 180, t, {g = {"bras_leves"}, ampl = 0.3})
	dixQueues(CFrame.new(R(10, -130)) * CFrame.Angles(0, math.pi, 0), t, {transp = 0.35})
	return glisse(vue(R(10, -86, 2), R(10, -120, 24)), vue(R(10, -82, 1.5), R(10, -120, 28)), k), 62
end)
-- 22. Une nuit, il est venu dans notre village.
plan(T(22), function(t, k, d)
	lum("nuit"); lune()
	court(MA, R(0, -128), R(0, -110), k, t, {vite = 0.9, ampl_marche = 18})
	return vue(R(1.5, -103, 3.5), R(0, -118, 4)), 54
end)
-- 23. Dix queues géantes se sont levées au-dessus des toits.
plan(T(23), function(t, k, d)
	lum("nuit"); lune(); flou(90)
	dixQueues(DIX_RUE, t, {leve = 0.3 + 0.7 * doux(k)})
	vit(MA, R(0, -110), 180, t, {g = {"bras_leves"}})
	return vue(R(0, -40, 6), R(0, -150, 30)), 62
end)
-- 24. Crac ! La grande tour est tombée. Les maisons se cassaient. Les gens couraient.
plan(T(24), function(t, k, d)
	lum("feu"); flou(60)
	dixQueues(DIX_RUE, t)
	local a = 85 * doux(k01(d, 0.1, 1.4)) ^ 1.6
	tour(a)
	if a > 80 then fumee("PoussiereTour", R(-14, -160, 0), 16, 6, t, 8, C(150, 140, 130), 0.3) end
	return secousse(vue(R(-8, -100, 6), R(20, -160, 24)), t, a > 80 and 0.6 or 0.1), 64
end)
plan(69.0, function(t, k, d)
	lum("feu")
	tour(85)
	incendie(t, 3)
	eclats("Debris", R(-31, -73, 34), 18, 8, k, C(210, 70, 40), 1.6)
	eclats("Debris2", R(31, -28, 30), 14, 7, math.max(0, k - 0.15), C(230, 220, 200), 1.4)
	return secousse(vue(R(0, -52, 6), R(-20, -73, 26)), t, 0.4), 62
end)
plan(70.03, function(t, k, d)
	lum("feu")
	incendie(t, 4)
	court(P1, R(-3, -66), R(-1, -40), k, t, {yeux = "op_peur", bouche = "op_cri", ouverts = true})
	court(VI, R(3, -70), R(2, -42), k, t + 0.4, {yeux = "op_peur", bouche = "op_grand_o", ouverts = true})
	court(E2, R(0.5, -64), R(0.5, -38), k, t + 0.2, {yeux = "op_peur", bouche = "op_o", ouverts = true})
	return vue(R(1, -30, 4), R(0, -50, 3)), 56
end)
-- 25. Le garçon au sable a attaqué le premier. Le rappeur par-derrière.
local MA_COMBAT = R(0, -100)
plan(T(25), function(t, k, d)
	lum("feu")
	dixQueues(DIX_RUE, t)
	vit(MA, MA_COMBAT, 180, t)
	vit(SA, R(-3, -78), 160, t, {g = {"main_tendue"}, yeux = "op_colere", bouche = "op_ligne"})
	local v = doux(k01(d, 0.1, 0.8))
	for i = 1, 40 do
		local u = i / 40
		local p = R(-3, -79):Lerp(MA_COMBAT + V3(0, 2, 0), u * v) + V3(math.sin(u * 12 + t * 6) * 1.2, 1.5 + math.cos(u * 9 + t * 5), 0)
		P.bloc("Vague" .. i, CFrame.new(p) * CFrame.Angles(i, t * 3, i), V3(0.9, 0.9, 0.9) * (1.4 - u * 0.6), C(214, 176, 110), Enum.Material.Sand)
	end
	return vue(R(7, -72, 5), R(-1, -92, 3)), 56
end)
plan(72.75, function(t, k, d)
	lum("feu")
	vit(MA, MA_COMBAT, 180, t)
	local s = doux(k)
	local p = R(2, -116):Lerp(MA_COMBAT + V3(0.5, 0, -2), s) + V3(0, math.sin(s * math.pi) * 6, 0)
	vit(RA, p, 180, t, {g = {"bras_leves"}, yeux = "op_colere", bouche = "op_dents"})
	return vue(R(-8, -96, 4), R(1, -106, 6)), 56
end)
-- 26. Une queue. Huit queues.
plan(T(26), function(t, k, d)
	lum("feu")
	vit(SA, R(-3, -78), 160, t, {g = {"main_tendue"}, yeux = "op_colere", bouche = "op_ligne"})
	queues("QSable", dos(SA, 0.2, 1.4) * CFrame.Angles(math.rad(-10), 0, 0), 1, 11, 2.4, C(214, 176, 110), t, {leve = doux(k01(d, 0, 0.4)), mat = Enum.Material.Sand})
	return vue(R(4, -72, 4), R(-3, -80, 5)), 56
end)
plan(74.62, function(t, k, d)
	lum("feu")
	vit(RA, R(2.5, -104), 0, t, {g = {"bras_leves"}, yeux = "op_colere", bouche = "op_dents"})
	queues("QHuit", dos(RA, 0.4, 1.0) * CFrame.Angles(math.rad(-10), 0, 0), 8, 11, 1.7, C(96, 84, 112), t, {leve = doux(k01(d, 0, 0.4)), ecart = 80})
	return vue(R(-10, -88, 7), R(2.5, -106, 7)), 60
end)
-- 27. Mais le garçon masqué les a écrasés tous les deux par terre.
plan(T(27), function(t, k, d)
	lum("feu")
	local s = doux(k01(d, 0.5, 0.9))
	dixQueues(DIX_RUE, t, {vers = R(0, -88), k = s})
	vit(MA, MA_COMBAT, 180, t, {g = {"montre"}})
	if s > 0.95 then
		chute(SA, R(-3, -84), 160, doux(k01(d, 0.9, 1.2)), t, "op_peur", "op_grand_o", true, "extra_op_cernes")
		chute(RA, R(3, -86), 200, doux(k01(d, 0.9, 1.2)), t, "op_peur", "op_grand_o", true)
		onde("Ecrase", R(0, -86, 0.3), k01(d, 0.9, 1.5), 8, C(255, 230, 200))
		fumee("Poussiere", R(0, -86, 0), 14, 4, t, 4, C(160, 150, 140), 0.3)
	else
		vit(SA, R(-3, -84), 160, t, {yeux = "op_peur", bouche = "op_grand_o", ouverts = true})
		vit(RA, R(3, -86), 200, t, {yeux = "op_peur", bouche = "op_grand_o", ouverts = true})
	end
	return secousse(vue(R(10, -70, 9), R(0, -92, 6)), t, s > 0.95 and 0.5 or 0), 62
end)
-- 28. Puis il s'est tourné vers moi.  29. « Ils te détestaient ! Pourquoi tu les sauves ? »
plan(T(28), function(t, k, d)
	lum("feu")
	vit(MA, MA_COMBAT, lerp(130, 180, doux(k)), t)
	return glisse(face(MA, 7, 0.6, 2, -0.5), face(MA, 5, 0.4, 0.5, -0.3), k), 50
end)
plan(T(29), function(t, k, d)
	lum("feu"); flou(4)
	vit(MA, MA_COMBAT, 180, t, {g = {"montre"}, voix = "masque"})
	return face(MA, lerp(5.8, 4.8, doux(k)), 0.2, 0, -0.2), 46
end)
plan(79.54, function(t, k, d)
	lum("feu")
	incendie(t, 2)
	vit(MA, MA_COMBAT, 180, t, {g = {"montre_cote"}, voix = "masque"})
	vit(HE, R(0, -88), 0, t, {yeux = "op_surpris", bouche = "op_o", ouverts = true})
	return vue(R(1.8, -84, 4.6), R(-0.5, -100, 3.6)), 54
end)
-- 30. Une seconde, je me suis figé. Parce que c'était vrai.
plan(T(30), function(t, k, d)
	lum("feu"); flou(3.4)
	vit(HE, R(0, -88), 0, t, {yeux = "op_surpris", bouche = "op_ligne", ouverts = true, ampl = 0.1})
	local r = A[HE].HumanoidRootPart.CFrame
	return glisse(vue(tete(HE) + r.LookVector * 5, tete(HE)), vue(tete(HE) + r.LookVector * 4, tete(HE)), k), 46
end)
plan(82.45, function(t, k, d)
	lum("feu"); flou(3.4)
	vit(HE, R(0, -88), 0, t, {yeux = "op_inquiet", bouche = "op_inquiet", extra = "extra_op_moustaches_larmes", a = {Neck = {25, 0, 0}}})
	local r = A[HE].HumanoidRootPart.CFrame
	return vue(tete(HE) + r.LookVector * 4.4 - V3(0, 0.4, 0), tete(HE) - V3(0, 0.4, 0)), 46
end)
-- 31. Puis j'ai vu un petit garçon coincé sous un toit tombé.
local function petitCoince(t, k, yeux)
	chute(PT, TOIT_KID + V3(0, 0, 1.5), 180, 1, t, yeux or "op_peur", "op_cri", true, "extra_op_larmes")
	toitTombe(k or 0, t)
end
plan(T(31), function(t, k, d)
	lum("feu")
	incendie(t, 2)
	petitCoince(t)
	return glisse(vue(TOIT_KID + V3(2, 6.5, -8), TOIT_KID + V3(0, 0.5, -2)), vue(TOIT_KID + V3(1.6, 5.5, -6.5), TOIT_KID + V3(0, 0.5, -2)), k), 54
end)
-- 32. Le même petit garçon que sa mère avait éloigné de moi, la veille.
plan(T(32), function(t, k, d)
	lum("souvenir")
	local f = doux(k01(d, 0.6, 2.0))
	court(VI, B + V3(-4, 0, 9), B + V3(-14, 0, -2), f, t, {yeux = "op_sourcil", bouche = "op_ligne"})
	court(PT, B + V3(-3, 0, 8), B + V3(-13, 0, -3), f, t + 0.3, {yeux = "op_inquiet", bouche = "op_o", ouverts = true})
	vit(HE, B + V3(2, 0, 12), 230, t, {yeux = "op_inquiet", bouche = "op_ligne"})
	balancoire(0)
	return vue(B + V3(12, 4, 14), B + V3(-8, 2.5, 4)), 58
end)
-- 33. J'ai couru vers lui.
plan(T(33), function(t, k, d)
	lum("feu")
	incendie(t, 2)
	court(HE, R(0, -88), R(-6, -66), k, t, {ampl_marche = 50, vite = 2.2, a = COURSE_NINJA, yeux = "op_colere", bouche = "op_ligne"})
	return vue(R(-5, -58, 3), R(-3, -76, 3)), 54
end)
-- 34. Le renard s'est réveillé dans mon ventre. Des flammes orange m'ont recouvert.
local HE_POS = R(-6, -64)
plan(T(34), function(t, k, d)
	lum("feu"); flou(3.4)
	local r = doux(k01(d, 0.4, 0.8))
	vit(HE, HE_POS, 180, t, {yeux = r > 0.5 and "op_renard" or "op_colere", bouche = "op_dents", extra = r > 0.5 and "extra_op_moustaches_fortes" or nil, ouverts = true})
	return glisse(face(HE, 3.6, 0.15, 0, -0.2), face(HE, 2.8, 0.1, 0, -0.1), k), 42
end)
plan(91.09, function(t, k, d)
	lum("feu")
	vit(HE, HE_POS, 180, t, {g = {"bras_leves"}, yeux = "op_renard", bouche = "op_dents", extra = "extra_op_moustaches_fortes", ouverts = true})
	peau(HE, C(255, 140, 40), 0.4 * doux(k))
	aura(HE, t, 0.6 + 0.6 * doux(k))
	return glisse(face(HE, 9, 1, 0, 0.5), face(HE, 7, 0.8, 0, 0.6), k), 54
end)
-- 35. Les villageois ont hurlé. Ils croyaient que le monstre était revenu.
plan(T(35), function(t, k, d)
	lum("feu")
	vit(P1, R(4, -50), 180, t, {g = {"bras_leves"}, yeux = "op_peur", bouche = "op_cri", ouverts = true})
	vit(VI, R(7, -51), 200, t, {g = {"deux_mains"}, yeux = "op_peur", bouche = "op_cri", ouverts = true})
	vit(E2, R(5.5, -48), 190, t, {yeux = "op_peur", bouche = "op_grand_o", ouverts = true})
	return glisse(vue(R(3, -42, 4), R(5.5, -50, 3.5)), vue(R(4, -43.5, 4), R(5.5, -50, 3.5)), k), 50
end)
plan(93.74, function(t, k, d)
	lum("feu")
	vit(HE, HE_POS, 180, t, {yeux = "op_renard", bouche = "op_dents", extra = "extra_op_moustaches_fortes", ouverts = true})
	peau(HE, C(255, 140, 40), 0.4)
	aura(HE, t, 1.2)
	monstre("renard", CFrame.new(HE_POS + V3(0, -2, -26)) * CFrame.Angles(0, math.pi, 0), 0.4)
	return vue(HE_POS + V3(3, 3, 20), HE_POS + V3(0, 12, -10)), 64
end)
-- 36. Mais cette fois, je ne me suis pas battu contre le renard. Je me suis battu avec lui.
plan(T(36), function(t, k, d)
	lum("feu")
	vit(HE, HE_POS, 0, t, {yeux = "op_colere", bouche = "op_ligne", ouverts = true})
	monstre("renard", CFrame.new(HE_POS + V3(0, 0, -32)) * CFrame.Angles(0, math.pi, 0))
	return glisse(vue(HE_POS + V3(4, 3, 8), HE_POS + V3(0, 21, -24)), vue(HE_POS + V3(3.5, 3, 6.5), HE_POS + V3(0, 22, -24)), k), 64
end)
plan(97.5, function(t, k, d)
	lum("feu")
	vit(HE, HE_POS, 180, t, {yeux = "op_renard", bouche = "op_sourire", extra = "extra_op_moustaches_fortes", ouverts = true})
	peau(HE, C(255, 140, 40), 0.4)
	aura(HE, t, 1.2)
	monstre("renard", CFrame.new(HE_POS + V3(0, -1, -22)) * CFrame.Angles(0, math.pi, 0), 0.25)
	return glisse(vue(HE_POS + V3(0, 4, 22), HE_POS + V3(0, 13, -10)), vue(HE_POS + V3(0, 3.5, 18), HE_POS + V3(0, 13, -10)), k), 66
end)
-- 37. Neuf queues énormes ont jailli.
local function heroRenard(t, o)
	o = o or {}
	vit(HE, HE_POS, o.lacet or 180, t, {g = o.g, yeux = "op_renard", bouche = o.bouche or "op_dents", extra = "extra_op_moustaches_fortes", ouverts = true})
	peau(HE, C(255, 140, 40), 0.4)
	aura(HE, t, 1.2)
	queues("QHeros", dos(HE, 0.6, 1.0) * CFrame.Angles(math.rad(-10), 0, 0), 9, o.long or 16, 2.4, ORANGE_N, t,
		{leve = o.leve or 1, ecart = 85, mat = Enum.Material.Neon, transp = 0.35, vers = o.vers, k = o.k})
end
plan(T(37), function(t, k, d)
	lum("feu")
	heroRenard(t, {leve = doux(k01(d, 0, 0.6)), g = {"bras_leves"}})
	return secousse(vue(HE_POS + V3(2, 5, 30), HE_POS + V3(0, 9, 0)), t, 0.3), 62
end)
-- 38. Une a soulevé le toit. Deux ont protégé les enfants. Les autres ont frappé le garçon masqué.
plan(T(38), function(t, k, d)
	lum("feu")
	local s = doux(k01(d, 0.2, 0.9))
	heroRenard(t, {lacet = 200})
	local cf = toitTombe(s, t)
	chute(PT, TOIT_KID + V3(0, 0, 1.5), 180, 1 - 0.3 * s, t, s > 0.5 and "op_surpris" or "op_peur", "op_o", true, "extra_op_larmes")
	-- la queue qui soulève : de la nuque du héros jusque sous le toit
	local a, b = dos(HE, 1.0, 0.8).Position, cf.Position - V3(0, 0.6, 0)
	for j = 1, 14 do
		local u = j / 14
		boule("QLeve" .. j, a:Lerp(b, u) + V3(0, math.sin(u * math.pi) * 5, 0), 2.4 * (1 - 0.4 * u), ORANGE_N, 0.25, Enum.Material.Neon)
	end
	return vue(TOIT_KID + V3(8, 6, 14), TOIT_KID + V3(1, 4, 0)), 58
end)
plan(101.14, function(t, k, d)
	lum("feu")
	vit(E1, R(5, -54), 180, t, {yeux = "op_peur", bouche = "op_o", ouverts = true})
	vit(E2, R(7, -55), 180, t, {yeux = "op_peur", bouche = "op_o", ouverts = true})
	-- deux queues en arche au-dessus des enfants
	for q, c in ipairs({R(5, -54), R(7, -55)}) do
		for j = 1, 14 do
			local a = j / 14 * math.pi
			boule("QProtege" .. q .. "_" .. j, c + V3(math.cos(a) * 2.6, 0.5 + math.sin(a) * 5.5, (q - 1.5) * 1.6), 1.7, ORANGE_N, 0.3, Enum.Material.Neon)
		end
	end
	eclats("Pluie", R(6, -54, 12), 10, 4, k, C(210, 70, 40), 1.2)
	return vue(R(3, -38, 6), R(6, -55, 3)), 60
end)
plan(102.4, function(t, k, d)
	lum("feu")
	local s = doux(k01(d, 0.1, 0.5))
	heroRenard(t, {lacet = 0, vers = MA_COMBAT + V3(0, 3, 0), k = s, long = 18})
	local v = doux(k01(d, 0.45, 1.3))
	chute(MA, MA_COMBAT + V3(0, v * 4, -v * 12), 180, v * 0.8, t, "op_normal", "op_ligne", true)
	if s > 0.9 then onde("Frappe", MA_COMBAT + V3(0, 3, 0), k01(d, 0.45, 1.0), 6, C(255, 200, 120), HE_POS) end
	return vue(HE_POS + V3(12, 6, -4), MA_COMBAT + V3(-2, 3, 14)), 66
end)
-- 39. Le garçon au sable s'est relevé. Le rappeur, à côté de lui.
plan(T(39), function(t, k, d)
	lum("feu"); flou(5)
	chute(SA, R(-3, -84), 160, 1 - doux(k01(d, 0, 0.9)), t, "op_colere", "op_ligne", true, "extra_op_cernes")
	return glisse(face(SA, 6, 0.6, 0.8, -0.6), face(SA, 4.6, 0.4, 0.6, -0.4), k), 50
end)
plan(105.57, function(t, k, d)
	lum("feu")
	vit(SA, R(-3, -84), 160, t, {yeux = "op_colere", bouche = "op_ligne"})
	vit(RA, R(0.5, -84), 200, t, {g = {"salut"}, yeux = "op_malin", bouche = "op_dents"})
	return vue(R(-1, -74, 4.5), R(-1.3, -84, 3.5)), 54
end)
-- 40. Une queue. Huit queues. Neuf queues.
local TRIO = {SA = R(-5, -82), HE = R(0, -81), RA = R(5, -82)}
plan(T(40), function(t, k, d)
	lum("feu")
	vit(SA, TRIO.SA, 180, t, {yeux = "op_colere", bouche = "op_ligne"})
	vit(RA, TRIO.RA, 180, t, {yeux = "op_malin", bouche = "op_dents"})
	vit(HE, TRIO.HE, 180, t, {yeux = "op_renard", bouche = "op_dents", extra = "extra_op_moustaches_fortes", ouverts = true})
	peau(HE, C(255, 140, 40), 0.4)
	local q1, q8, q9 = doux(k01(d, 0, 0.4)), doux(k01(d, 0.6, 1.0)), doux(k01(d, 1.29, 1.7))
	queues("QSable", dos(SA, 0.2, 1.4) * CFrame.Angles(math.rad(-10), 0, 0), 1, 11, 2.4, C(214, 176, 110), t, {leve = q1, mat = Enum.Material.Sand})
	queues("QHuit", dos(RA, 0.4, 1.0) * CFrame.Angles(math.rad(-10), 0, 0), 8, 11, 1.7, C(96, 84, 112), t, {leve = q8, ecart = 80})
	queues("QHeros", dos(HE, 0.6, 1.0) * CFrame.Angles(math.rad(-10), 0, 0), 9, 14, 2.2, ORANGE_N, t, {leve = q9, ecart = 85, mat = Enum.Material.Neon, transp = 0.25})
	if q9 > 0 then aura(HE, t, 1) end
	return vue(R(0, -60, 6), R(0, -82, 8)), 60
end)
-- 41. Une dernière attaque. Une boule bleue, grosse comme une maison.
plan(T(41), function(t, k, d)
	lum("feu")
	heroRenard(t, {g = {"salut"}, bouche = "op_dents"})
	local s = lerp(0.6, 10, doux(k01(d, 0.3, 2.3)))
	bouleBleue("Rasengan", tete(HE) + V3(0, 2.2 + s * 0.5, 0), s, t)
	return glisse(vue(HE_POS + V3(4, 3, 14), HE_POS + V3(0, 5, 0)), vue(HE_POS + V3(6, 4, 24), HE_POS + V3(0, 8, 0)), k), 60
end)
-- 42. Boum !
plan(T(42), function(t, k, d)
	lum("feu")
	dixQueues(DIX_RUE, t)
	local p = MA_COMBAT + V3(0, 6, 0)
	bouleBleue("Rasengan", p, 10 + d * 6, t)
	onde("Boum", p, k01(d, 0, 0.6), 30, C(200, 240, 255), p + V3(0, 0, 10))
	etincelles("Eclair", p, 16, 9, t, C(220, 245, 255), 1.4)
	return secousse(vue(R(10, -60, 10), p), t, 0.9), 64
end)
-- 43. Le garçon masqué est tombé. Les dix queues ont disparu. Le village était sauvé.
plan(T(43), function(t, k, d)
	lum("feu"); flou(5)
	chute(MA, MA_COMBAT + V3(0, 0, -6), 180, doux(k01(d, 0, 0.6)), t, "op_normal", "op_ligne", true)
	fumee("Fumee", MA_COMBAT + V3(0, 0, -6), 10, 3, t, 3, C(120, 110, 110), 0.4)
	return vue(MA_COMBAT + V3(5, 4, 4), MA_COMBAT + V3(0, 0.5, -7)), 52
end)
plan(114.09, function(t, k, d)
	lum("nuit"); lune(); flou(100)
	local f = doux(k)
	dixQueues(DIX_RUE, t, {transp = f, leve = 1 - f * 0.8})
	return vue(R(0, -50, 6), R(0, -160, 26)), 62
end)
plan(115.23, function(t, k, d)
	lum("soir"); flou(110)
	return glisse(vue(R(-40, 4, 70), R(0, -100, 10)), vue(R(-32, 0, 60), R(0, -100, 10)), k), 60
end)
-- 44. Le lendemain matin, je suis passé devant la balançoire.
plan(T(44), function(t, k, d)
	lum()
	court(HE, B + V3(14, 0, 14), B + V3(5, 0, 10), k, t, {vite = 1.0, ampl_marche = 20, yeux = "op_normal", bouche = "op_ligne"})
	local s = balancoire(math.sin(t * 2.4) * 24)
	P.poser(E1, s * CFrame.new(0, 0.15, 0) * CFrame.Angles(0, math.pi, 0), somme(Kit.assis(), {RightShoulder = {150, 0, 0}, LeftShoulder = {150, 0, 0}}))
	P.visage(E1, "op_rire", "op_sourire")
	vit(P1, B + V3(-6, 0, 6), 160, t)
	vit(VI, B + V3(-3, 0, 9), 170, t)
	vit(PT, B + V3(-2, 0, 7), 160, t)
	return vue(B + V3(10, 4.5, 24), B + V3(0, 3, 4)), 56
end)
-- 45. Personne n'est parti en courant.
plan(T(45), function(t, k, d)
	lum(); flou(6)
	vit(HE, B + V3(5, 0, 10), 250, t, {yeux = "op_surpris", bouche = "op_o"})
	vit(P1, B + V3(-6, 0, 6), 110, t, {yeux = "op_normal", bouche = "op_sourire"})
	vit(VI, B + V3(-3, 0, 9), 110, t, {yeux = "op_normal", bouche = "op_sourire"})
	vit(PT, B + V3(-2, 0, 7), 110, t, {yeux = "op_normal", bouche = "op_sourire"})
	balancoire(math.sin(t * 2.4) * 10)
	return vue(B + V3(2, 4, 24), B + V3(-1, 3, 7)), 58
end)
-- 46. Et le même petit garçon a couru vers moi.
plan(T(46), function(t, k, d)
	lum()
	court(PT, B + V3(-2, 0, 7), B + V3(3.6, 0, 9.4), k, t, {vite = 1.6, yeux = "op_rire", bouche = "op_sourire"})
	vit(HE, B + V3(5, 0, 10), 250, t, {yeux = "op_surpris", bouche = "op_o"})
	return vue(B + V3(2, 3.4, 18), B + V3(1.5, 2.6, 8)), 52
end)
-- 47. Pour la première fois, quelqu'un voulait jouer avec moi.
plan(T(47), function(t, k, d)
	lum()
	local s = balancoire(math.sin(t * 2.4) * 26)
	P.poser(PT, s * CFrame.new(0, 0.15, 0) * CFrame.Angles(0, math.pi, 0), somme(Kit.assis(), {RightShoulder = {150, 0, 0}, LeftShoulder = {150, 0, 0}}))
	P.visage(PT, "op_rire", "op_dents")
	vit(HE, B + V3(1.2, 0, 4.2), 180, t, {g = {"deux_mains"}, yeux = "op_rire", bouche = "op_sourire", extra = "extra_op_moustaches_larmes"})
	return glisse(vue(B + V3(3, 3.6, 14), B + V3(1, 3, 2)), vue(B + V3(6, 6, 26), B + V3(0, 4, 0)), k), 56
end)

end
