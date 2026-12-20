-- « Dans ce monde… » épisode 5 (22/11/2026, 66 s) : ton ombre montre qui tu es vraiment.
-- Clémence cache la sienne : c'est la silhouette de Jade, la sœur qui claque les portes. Jade change ; son ombre, en trois semaines.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.B05Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face, taille = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face, F.taille
local M, BOUL = F.MAIRIE, -22.95
local ROUGE, VIOLET, GRIS = F.MAX.rouge, F.MAX.violet, F.MAX.gris
local BLANC, NOIR, OMBRE = C(255, 255, 255), C(30, 30, 40), C(22, 22, 30)
local O_CH = V3(1700, -20, 0)
local PARC = V3(1500, -20, 0)
P.GESTES.croises = {RightShoulder = {45, 0, -28}, RightElbow = {95, 0, 0}, LeftShoulder = {45, 0, 28}, LeftElbow = {95, 0, 0}}

--- Change un acteur en ombre (silhouette noire, sans visage ni vêtements) ; remis à zéro à chaque image.
local SOMBRES = {}
local function assombrir(nom)
	local m = P.Ac[nom]
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") and p.Name ~= "HumanoidRootPart" then
			SOMBRES[p] = SOMBRES[p] or {c = p.Color, t = p.Transparency, m = p.Material, tex = p:IsA("MeshPart") and p.TextureID or nil}
			if p.Transparency < 1 then p.Transparency = 0.12 end
			p.Color = OMBRE; p.Material = Enum.Material.SmoothPlastic
			if p:IsA("MeshPart") then p.TextureID = "" end
		elseif p:IsA("Decal") then
			SOMBRES[p] = SOMBRES[p] or {t = p.Transparency}; p.Transparency = 1
		elseif p:IsA("Shirt") then
			SOMBRES[p] = SOMBRES[p] or {tpl = p.ShirtTemplate}; p.ShirtTemplate = ""
		elseif p:IsA("Pants") then
			SOMBRES[p] = SOMBRES[p] or {tpl = p.PantsTemplate}; p.PantsTemplate = ""
		elseif p:IsA("SurfaceAppearance") or p:IsA("ShirtGraphic") then
			SOMBRES[p] = SOMBRES[p] or {parent = p.Parent}; p.Parent = nil
		end
	end
end
table.insert(F.reset, function()
	for p, s in pairs(SOMBRES) do
		if s.parent then p.Parent = s.parent
		elseif p:IsA("BasePart") then p.Color = s.c; p.Transparency = s.t; p.Material = s.m; if s.tex then p.TextureID = s.tex end
		elseif p:IsA("Decal") then p.Transparency = s.t
		elseif p:IsA("Shirt") then p.ShirtTemplate = s.tpl
		elseif p:IsA("Pants") then p.PantsTemplate = s.tpl end
	end
	SOMBRES = {}
end)
--- mur clair derrière un personnage, et son ombre (un autre acteur assombri) plaquée dessus
local function mur(nom, pos, larg)
	bloc(nom, CFrame.new(pos + V3(0, 6, 0)), V3(larg or 14, 12, 0.6), C(245, 238, 220), Enum.Material.Plaster)
end
local function ombre(acteur, pos, lacet, gestes, s)
	taille(acteur, s or 1)
	debout(acteur, pos, lacet, gestes, "s_normal", "s_ligne")
	assombrir(acteur)
end
local function parapluie(pos, angle)
	local cf = CFrame.new(pos) * CFrame.Angles(0, 0, math.rad(angle or 0))
	bloc("Toile", cf * CFrame.new(0, 2.2, 0) * CFrame.Angles(0, 0, math.rad(90)), V3(0.5, 4.2, 4.2), C(250, 200, 60), Enum.Material.Fabric, Enum.PartType.Cylinder)
	bloc("Manche", cf, V3(0.15, 4.4, 0.15), NOIR)
end
local function chambre()
	local o = O_CH
	bloc("ChSol", CFrame.new(o + V3(0, -0.5, 0)), V3(18, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("ChMurFond", CFrame.new(o + V3(0, 6, -9)), V3(18, 13, 0.6), C(150, 185, 230))
	bloc("ChMurG", CFrame.new(o + V3(-9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChMurD", CFrame.new(o + V3(9, 6, 0)), V3(0.6, 13, 18), C(140, 175, 220))
	bloc("ChBureau", CFrame.new(o + V3(0, 1.6, -6.5)), V3(6, 0.3, 2.6), C(120, 80, 50), Enum.Material.Wood)
	bloc("ChPied1", CFrame.new(o + V3(-2.7, 0.75, -6.5)), V3(0.3, 1.5, 2.4), C(120, 80, 50), Enum.Material.Wood)
	bloc("ChPied2", CFrame.new(o + V3(2.7, 0.75, -6.5)), V3(0.3, 1.5, 2.4), C(120, 80, 50), Enum.Material.Wood)
	bloc("ChCahier", CFrame.new(o + V3(-1, 1.8, -6.3)), V3(1.4, 0.1, 1), BLANC)
end
local function base()
	for _, n in ipairs({"Jade", "Clemence", "Rose", "Jeune6", "Jeune7", "Vieux2", "Vieux3"}) do taille(n, 1) end
end
--- à appeler après le tournage : remet les acteurs assombris et redimensionnés comme avant (les autres épisodes les partagent)
function F.E.nettoyer() for _, r in ipairs(F.reset) do r() end; base() end

-- 1-2. Ton ombre montre qui tu es vraiment. Pas ce que tu dis : ce que tu es.
plan(0, "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	local cam = Rx(0, 14) + V3(0, 5, 0)
	mur("Mur", Rx(0, -11))
	panneau("Regle", Rx(0, -10.6) + V3(0, 10.4, 0), cam, V3(7, 2.4, 0.2), "TON OMBRE\n= QUI TU ES", C(255, 245, 200), NOIR)
	debout("Jeune5", Rx(-1.2, -6), 180, nil, "s_peur", "s_vague")
	ombre("Jeune6", Rx(2, -10.3), 180, {"bras_leves"}, 1.25)
	return vue(Rx(0, 9) + V3(0, 6, 0), Rx(0, -8) + V3(0, 6, 0)), 56
end)
plan(T(2), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(8); base()
	mur("Mur", Rx(0, -11))
	debout("Jeune5", Rx(0, -6), 180, nil, "s_peur", "s_vague"); etiquette("Jeune5", "DIT", "« je suis timide »", GRIS)
	ombre("Jeune6", Rx(1.6, -10.3), 180, {"bras_leves"}, 1.25)
	panneau("Vrai", Rx(1.6, -10.6) + V3(0, 9.6, 0), Rx(0.6, 4) + V3(0, 5, 0), V3(3.6, 1.1, 0.1), "VRAI : CHAMPION", BLANC, F.MAX.vert)
	return vue(Rx(0.6, 4) + V3(0, 5.2, 0), Rx(0.8, -8) + V3(0, 5, 0)), 54
end)
-- 3. Le boulanger, couvert de farine : une ombre de danseuse étoile.
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(9); base()
	local o = V3(-400, BOUL, 14)
	mur("Mur", o + V3(0, 0, -4.5), 12)
	debout("Boulanger", o + V3(-1.4, 0, 0), 180, {"tient"}, "s_blase", "s_ligne")
	bloc("Farine", CFrame.new(o + V3(-1.4, 3.2, 0.7)), V3(2.4, 2.6, 0.2), C(250, 248, 240), Enum.Material.Sand).Transparency = 0.35
	ombre("Jeune6", o + V3(1.6, 0, -4), 180, {"salut"}, 1.1)
	bloc("Tutu", CFrame.new(o + V3(1.6, 2.5, -3.9)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.35, 3.2, 3.2), OMBRE, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	etiquette("Boulanger", "BOULANGER", "ombre : danseuse étoile", VIOLET)
	return vue(o + V3(0, 5, 11), o + V3(0, 3.8, -2)), 52
end)
-- 4. Le principal, si sévère : une ombre d'enfant qui boude.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(8); base()
	mur("Mur", Rx(-8, -11))
	debout("Prof", Rx(-9, -6.5), 180, {"montre"}, "s_colere", "s_dents"); etiquette("Prof", "LE PRINCIPAL", "sévère", ROUGE)
	ombre("Jeune7", Rx(-6.6, -10.3), 180, {"croises"}, 0.7)
	panneau("Boude", Rx(-6.6, -10.6) + V3(0, 5.4, 0), Rx(-8, 3) + V3(0, 4.6, 0), V3(2.6, 0.9, 0.1), "BOUDE", BLANC, GRIS)
	return vue(Rx(-8, 4) + V3(0, 5, 0), Rx(-8, -8) + V3(0, 4, 0)), 52
end)
-- 5. L'ombre du maire vote pour l'autre candidat.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(8); base()
	local o = Rx(-16, -6.5)
	mur("Mur", o + V3(0, 0, -4.5), 12)
	debout("Maire", o + V3(-2.4, 0, 0), 180, {"tient"}, "s_malin", "s_smirk")
	panneau("UrneMaire", o + V3(-2.4, 2.2, 1.6), o + V3(0, 4, 12), V3(1.6, 1.8, 0.2), "MAIRE", BLANC, C(30, 30, 90))
	ombre("Vieux2", o + V3(2, 0, -4), 180, {"tient"}, 1.1)
	panneau("UrneAutre", o + V3(3.4, 2.2, -2.6), o + V3(0, 4, 12), V3(1.8, 1.8, 0.2), "L'AUTRE", BLANC, ROUGE)
	return vue(o + V3(0, 5, 11), o + V3(0, 3.6, -1.5)), 52
end)
-- 6. Papi : une ombre de chevalier. Il dit que c'est la lumière.
plan(T(6), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(8); base()
	mur("Mur", Rx(8, -11))
	debout("Papi", Rx(7, -6.5), 180, {"hausse"}, "s_fermes", "s_sourire"); etiquette("Papi", "PAPI", "« c'est la lumière »", VIOLET)
	ombre("Vieux3", Rx(9.4, -10.3), 180, {"montre"}, 1.25)
	bloc("Epee", CFrame.new(Rx(9.4, -10.1) + V3(0, 7.4, 2.4)) * CFrame.Angles(math.rad(-80), 0, 0), V3(0.3, 4.6, 0.15), OMBRE)
	bloc("Bouclier", CFrame.new(Rx(8.2, -10) + V3(0, 3.6, 0.4)), V3(1.8, 2.4, 0.2), OMBRE)
	return vue(Rx(8, 4) + V3(0, 5, 0), Rx(8, -8) + V3(0, 4.4, 0)), 54
end)
-- 7. Moi, c'est Jade. Mon ombre ? Une fille, les bras croisés. Pfff.
plan(T(7), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(7); base()
	mur("Mur", Rx(0, -11))
	debout("Jade", Rx(-1, -6.5), 180, nil, "s_normal", "s_petit_sourire"); etiquette("Jade", "JADE", "15 ans", ROUGE)
	ombre("Rose", Rx(1.2, -10.3), 180, {"croises"}, 1.05)
	panneau("Pfff", Rx(2.6, -10.6) + V3(0, 6.6, 0), Rx(0, 4) + V3(0, 5, 0), V3(2.4, 0.9, 0.1), "PFFF.", BLANC, GRIS)
	return vue(Rx(0, 3.5) + V3(0, 5, 0), Rx(0, -8) + V3(0, 4.4, 0)), 52
end)
-- 8. Ma petite sœur, Clémence, cachait la sienne.
plan(T(8), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("jour"); flou(6); base()
	debout("Clemence", Rx(0, -6), 180, {"tient"}, "s_regard_gauche", "s_ligne"); etiquette("Clemence", "CLÉMENCE", "ombre : cachée", C(220, 80, 130))
	parapluie(F.tete("Clemence") + V3(0.7, -1.2, 0.4), -8)
	return face("Clemence", 7.5, 1.2, 0.3), 48
end)
-- 9. Elle marchait collée aux murs, du côté de l'ombre.
plan(T(9), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	mur("Mur", Rx(-2, -11), 20)
	bloc("Auvent", CFrame.new(Rx(-2, -9.5) + V3(0, 7.5, 0)), V3(20, 0.3, 3.6), C(90, 120, 170))
	P.poser("Clemence", P.racine(Rx(-4, -9.8), -90), Kit.marche(0.15, 30)); P.visage("Clemence", "s_regard_gauche", "s_ligne")
	debout("Jeune1", Rx(3, -3), 200, nil, "s_sceptique", "s_ligne")
	return vue(Rx(-2, 3) + V3(0, 4.4, 0), Rx(-3.5, -9.8) + V3(0, 3, 0)), 50
end)
-- 10. Un parapluie. Même quand il ne pleuvait pas.
plan(T(10), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(7); base()
	debout("Clemence", Rx(0, -6), 180, {"tient"}, "s_fermes", "s_petit_sourire")
	parapluie(F.tete("Clemence") + V3(0.7, -1.2, 0.4), -8)
	panneau("Meteo", Rx(-2.8, -7) + V3(0, 5.2, 0), Rx(0, 4) + V3(0, 4, 0), V3(2.6, 1.6, 0.1), "☀\n0 % PLUIE", C(255, 220, 60), NOIR)
	return vue(Rx(-0.8, 3.5) + V3(0, 4.2, 0), Rx(-0.8, -6) + V3(0, 3.6, 0)), 52
end)
-- 11. Le soir, elle me regardait faire mes devoirs. Elle tenait son stylo comme moi.
plan(T(11), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(); base()
	assis("Jade", O_CH + V3(-1, 0, -4.4), 0, "s_blase", "s_ligne", {"tient"})
	debout("Clemence", O_CH + V3(-3.4, 0, -3.2), -100, {"tient"}, "s_normal", "s_petit_sourire"); etiquette("Clemence", "MÊME STYLO", "même main", C(220, 80, 130))
	return vue(O_CH + V3(6, 5.6, 1.5), O_CH + V3(-1.6, 3, -4.2)), 52
end)
-- 12. Moi, je n'avais pas le temps pour elle.
plan(T(12), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); base()
	debout("Jade", Rx(0, -6), 180, {"telephone"}, "s_blase", "s_ligne")
	return face("Jade", 6.5, 0.8, 0.4), 46
end)
-- 13. Je claquais les portes. « Laisse-moi tranquille. »
plan(T(13), "secousse", 1.1, {0.5, 0.5}, nil, function()
	lum("interieur"); chambre(); base()
	bloc("Porte", CFrame.new(O_CH + V3(8.6, 4, 2)), V3(0.3, 8, 4), C(130, 90, 60))
	panneau("Bam", O_CH + V3(8.3, 9.2, 2), O_CH + V3(0, 6, 8), V3(2.6, 1.1, 0.1), "BAM !", BLANC, ROUGE)
	debout("Jade", O_CH + V3(6.4, 0, 2), 120, {"montre"}, "s_colere", "s_dents")
	debout("Clemence", O_CH + V3(3.2, 0, 3), 150, nil, "s_triste", "s_vague")
	return vue(O_CH + V3(5.8, 5.4, 15), O_CH + V3(5.8, 3.8, 2)), 54
end)
-- 14. Et mon ombre croisait les bras un peu plus fort. Pfff.
plan(T(14), "pousse", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(7); base()
	mur("Mur", Rx(0, -11))
	debout("Jade", Rx(-1, -6.5), 180, {"croises"}, "s_colere", "s_ligne")
	ombre("Rose", Rx(1.2, -10.3), 180, {"croises"}, 1.3)
	panneau("Pfff", Rx(2.8, -10.6) + V3(0, 8, 0), Rx(0, 4) + V3(0, 5, 0), V3(3, 1.1, 0.1), "PFFF !!", BLANC, ROUGE)
	return vue(Rx(0, 3.5) + V3(0, 5.4, 0), Rx(0, -8) + V3(0, 4.8, 0)), 54
end)
-- 15. Un dimanche, au parc, un coup de vent a emporté son parapluie.
plan(T(15), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	bloc("Herbe", CFrame.new(PARC + V3(0, -0.5, 0)), V3(60, 1, 40), C(80, 165, 70), Enum.Material.Grass)
	for k, x in ipairs({-8, 9}) do
		bloc("Tronc" .. k, CFrame.new(PARC + V3(x, 3, -8)), V3(1, 6, 1), C(110, 75, 45), Enum.Material.Wood)
		bloc("Feuilles" .. k, CFrame.new(PARC + V3(x, 7.5, -8)), V3(6, 5, 6), C(70, 150, 60), Enum.Material.Grass, Enum.PartType.Ball)
	end
	debout("Clemence", PARC + V3(-1, 0, 0), 180, {"bras_leves"}, "s_surpris", "s_grand_o")
	parapluie(PARC + V3(3, 8, -2), 55)
	return vue(PARC + V3(0.5, 5, 12), PARC + V3(0.5, 4, 0)), 56
end)
-- 16-17. En plein soleil, tout le monde a vu son ombre. Pas une princesse. Pas une danseuse.
plan(T(16), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	bloc("Herbe", CFrame.new(PARC + V3(0, -0.5, 0)), V3(60, 1, 40), C(80, 165, 70), Enum.Material.Grass)
	debout("Clemence", PARC + V3(0, 0, -3), 180, nil, "s_peur", "s_vague")
	for k, n in ipairs({"Jeune1", "Jeune2", "Jeune3", "Jeune4"}) do
		local x = ({-6, -3.5, 3.5, 6})[k]
		debout(n, PARC + V3(x, 0, 1 + math.abs(x) * 0.3), x < 0 and 140 or 220, nil, "s_surpris", "s_grand_o")
	end
	return vue(PARC + V3(0, 6, 14), PARC + V3(0, 3, -2)), 56
end)
plan(T(17), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("jour"); flou(6); base()
	bloc("Herbe", CFrame.new(PARC + V3(0, -0.5, 0)), V3(60, 1, 40), C(80, 165, 70), Enum.Material.Grass)
	debout("Jeune2", PARC + V3(-1.3, 0, 2), 180, nil, "s_surpris", "s_o"); debout("Jeune3", PARC + V3(1.3, 0, 2), 180, nil, "s_surpris", "s_grand_o")
	panneau("PasPrincesse", PARC + V3(0, 7.6, 1), PARC + V3(0, 5, 12), V3(5.4, 2.4, 0.1), "PAS PRINCESSE\nPAS DANSEUSE", BLANC, GRIS)
	return vue(PARC + V3(0, 5, 9.5), PARC + V3(0, 4.4, 2)), 50
end)
-- 18. C'était moi.
plan(T(18), "secousse", 1.08, {0.5, 0.5}, nil, function()
	lum("jour"); base()
	mur("Mur", PARC + V3(0, 0, -6), 16)
	debout("Clemence", PARC + V3(-1.2, 0, -1), 180, nil, "s_peur", "s_ligne")
	ombre("Jade", PARC + V3(1, 0, -5.3), 180, {"tient"}, 1)
	bloc("Sac", CFrame.new(PARC + V3(0.1, 2.8, -5.2)), V3(0.9, 1.3, 0.5), OMBRE)
	return vue(PARC + V3(0, 5, 10), PARC + V3(0, 4.2, -3)), 52
end)
-- 19. Mes cheveux. Mon sac. Ma façon de marcher.
plan(T(19), "pousse", 1.15, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); base()
	mur("Mur", PARC + V3(0, 0, -6), 16)
	ombre("Jade", PARC + V3(1, 0, -5.3), 180, {"tient"}, 1)
	bloc("Sac", CFrame.new(PARC + V3(0.1, 2.8, -5.2)), V3(0.9, 1.3, 0.5), OMBRE)
	etiquette("Jade", "OMBRE DE CLÉMENCE", "= JADE", ROUGE)
	return face("Jade", 8, 1, 0), 48
end)
-- 20. « Pardon… Je voulais juste te ressembler. »
plan(T(20), "pousse", 1.12, {0.5, 0.42}, "clemence", function(ouvert)
	lum("jour"); flou(6); base()
	debout("Clemence", PARC + V3(-1.2, 0, -1), 180, nil, "s_triste", ouvert and "s_ouverte" or "s_vague")
	return face("Clemence", 5.5, 0.6, 0), 44
end)
-- 21-22. Ton ombre, c'est ce que tu veux devenir. Elle voulait devenir une fille qui claque les portes.
plan(T(21), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); base()
	debout("Jade", PARC + V3(3, 0, 2), 200, nil, "s_triste", "s_ligne")
	return face("Jade", 6, 0.7, 0), 44
end)
plan(T(22), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("jour"); flou(6); base()
	debout("Jade", PARC + V3(3, 0, 2), 200, nil, "s_pleure", "s_triste")
	return face("Jade", 5, 0.5, 0), 42
end)
-- 23. Ce soir-là, j'ai décroisé les bras. Devenir quelqu'un de bien. Vite.
plan(T(23), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("soir"); chambre(); base()
	debout("Jade", O_CH + V3(-1.1, 0, -1), -125, {"main_tendue"}, "s_fermes", "s_sourire")
	debout("Clemence", O_CH + V3(1.2, 0, -0.6), 125, {"bras_leves"}, "s_fermes", "s_rire")
	return vue(O_CH + V3(0, 5.4, 9), O_CH + V3(0, 3.2, -1)), 52
end)
-- 24. Mon ombre, elle, a mis trois semaines. Pfff.
plan(T(24), "rapide", 1.12, {0.5, 0.48}, nil, function()
	lum("jour"); flou(7); base()
	mur("Mur", Rx(0, -11))
	debout("Jade", Rx(-1, -6.5), 180, {"hausse"}, "s_fermes", "s_sourire")
	ombre("Rose", Rx(1.2, -10.3), 180, {"croises"}, 1.05)
	panneau("Trois", Rx(1.4, -10.6) + V3(0, 8.4, 0), Rx(0, 4) + V3(0, 5, 0), V3(4.6, 1.6, 0.1), "ENCORE\n3 SEMAINES", BLANC, GRIS)
	return vue(Rx(0, 3.5) + V3(0, 5, 0), Rx(0, -8) + V3(0, 4.4, 0)), 52
end)

return F.E
