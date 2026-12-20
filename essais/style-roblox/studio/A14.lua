-- « Dans cette ville… » : les soirs de pleine lune, la lune descend regarder par les fenêtres (22/11/2026, 68 s).
-- Toute la ville ferme ses volets, sauf Léo, par flemme. La lune cherche sa télécommande, perdue en 1969 : papi l'avait.
local SS = game:GetService("ServerStorage")
local F = require(SS.Fixe)(require(SS.A14Donnees))
local P, Kit, L, V3, C = F.P, F.Kit, F.L, F.V3, F.C
local plan, T, Rx, lum, flou, debout, assis, etiquette, panneau, bloc, vue, face = F.plan, F.T, F.Rx, F.lum, F.flou, F.debout, F.assis, F.etiquette, F.panneau, F.bloc, F.vue, F.face
local BOUL = -22.95
local ROUGE, JAUNE, VIOLET, GRIS, VERT = F.MAX.rouge, F.MAX.jaune, F.MAX.violet, F.MAX.gris, F.MAX.vert
local BLANC, NOIR = C(255, 255, 255), C(30, 30, 40)
local LUNE = C(235, 228, 190)
local CH = V3(2500, -20, -40)        -- chambre de Léo (fenêtre au fond)
local O = V3(2500, -20, 0)           -- salon (fenêtre au fond)

--- la lune : sphère pâle, cratères, un œil tourné vers `vers` ; regard = décalage de la pupille ; cernes en option
local function lune(centre, d, vers, regard, cernes)
	bloc("Lune", CFrame.new(centre), V3(d, d, d), LUNE, Enum.Material.Neon, Enum.PartType.Ball)
	local dir = (vers - centre).Unit
	local droite = dir:Cross(Vector3.yAxis).Unit
	local haut = droite:Cross(dir).Unit
	for k, o in ipairs({{-0.28, 0.25, 0.16}, {0.3, -0.22, 0.12}, {0.18, 0.32, 0.09}}) do
		local p = centre + (dir * 0.93 + droite * o[1] * 1.6 + haut * o[2] * 1.6).Unit * d * 0.47
		bloc("Cratere" .. k, CFrame.new(p), V3(d * o[3], d * o[3], d * o[3]), C(200, 195, 160), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	end
	local oeil = centre + dir * d * 0.5 + haut * d * 0.04
	local axe = CFrame.lookAt(oeil, oeil + dir) * CFrame.Angles(0, math.rad(90), 0)
	bloc("Blanc", axe, V3(0.15, d * 0.34, d * 0.26), BLANC, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	local r = regard or Vector2.new(0, 0)
	local pup = oeil + dir * 0.12 + droite * r.X * d * 0.07 + haut * r.Y * d * 0.07
	bloc("Pupille", CFrame.lookAt(pup, pup + dir) * CFrame.Angles(0, math.rad(90), 0), V3(0.16, d * 0.14, d * 0.14), NOIR, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	if cernes then
		local c = oeil - haut * d * 0.17 + dir * 0.05
		bloc("Cerne", CFrame.lookAt(c, c + dir) * CFrame.Angles(0, math.rad(90), 0), V3(0.1, d * 0.08, d * 0.3), C(130, 110, 170), Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	end
end
--- pièce avec une fenêtre vitrée au fond (le mur est en quatre morceaux autour de la vitre)
local function piece(o, mur, fx)
	fx = fx or 0
	bloc("PSol", CFrame.new(o + V3(0, -0.5, 0)), V3(24, 1, 18), C(150, 105, 70), Enum.Material.WoodPlanks)
	bloc("PMurG", CFrame.new(o + V3(-12, 6, 0)), V3(0.6, 13, 18), mur)
	bloc("PMurD", CFrame.new(o + V3(12, 6, 0)), V3(0.6, 13, 18), mur)
	local g, dr = fx - 3, fx + 3
	bloc("PFondG", CFrame.new(o + V3((-12 + g) / 2, 6, -9)), V3(g + 12, 13, 0.6), mur)
	bloc("PFondD", CFrame.new(o + V3((dr + 12) / 2, 6, -9)), V3(12 - dr, 13, 0.6), mur)
	bloc("PFondB", CFrame.new(o + V3(fx, 1.5, -9)), V3(6, 3, 0.6), mur)
	bloc("PFondH", CFrame.new(o + V3(fx, 10.25, -9)), V3(6, 5.5, 0.6), mur)
	bloc("Vitre", CFrame.new(o + V3(fx, 5.25, -9)), V3(6, 4.5, 0.1), C(180, 210, 255), Enum.Material.Glass).Transparency = 0.7
	bloc("Croisee", CFrame.new(o + V3(fx, 5.25, -8.95)), V3(0.2, 4.5, 0.15), BLANC)
end
local function chambre()
	piece(CH, C(150, 185, 230), 2)
	bloc("Lit", CFrame.new(CH + V3(-5, 1, -4)), V3(5, 2, 8), C(120, 80, 50), Enum.Material.Wood)
	bloc("Couette", CFrame.new(CH + V3(-5, 2.3, -3)), V3(5.2, 0.6, 5.6), C(240, 150, 60), Enum.Material.Fabric)
end
local function salon()
	piece(O, C(235, 215, 190), 3)
	bloc("Canape", CFrame.new(O + V3(-3, 1.2, 1)), V3(6, 2.4, 2.4), C(80, 110, 170), Enum.Material.Fabric)
	panneau("Tele", O + V3(-8, 4.4, -4), O + V3(0, 4.4, 6), V3(4, 2.6, 0.3), "TÉLÉ", C(20, 30, 60), C(120, 200, 255))
end
local function telecommande(nom, pos)
	bloc(nom, CFrame.new(pos), V3(0.45, 1.1, 0.2), C(150, 150, 155))
	bloc(nom .. "Bouton", CFrame.new(pos + V3(0, 0.25, 0.12)), V3(0.25, 0.25, 0.08), C(230, 40, 40), Enum.Material.Neon)
end
local function volets(x, z, n)
	for i = 1, n do bloc("Volet" .. x .. i, CFrame.new(Rx(x - 5 + i * 3.4, z) + V3(0, 6, 0)), V3(2.6, 3, 0.3), C(110, 80, 50), Enum.Material.Wood) end
end

-- 1. Les soirs de pleine lune, la lune descend regarder par les fenêtres.
plan(0, "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit")
	local cam = Rx(0, 14) + V3(0, 6, 0)
	volets(0, -11.6, 3)
	lune(Rx(-1, -24) + V3(0, 15, 0), 16, cam, Vector2.new(0, -0.4))
	panneau("Regle", Rx(0, -11) + V3(0, 3.2, 0), cam, V3(6.4, 1.6, 0.2), "PLEINE LUNE = VOLETS FERMÉS", BLANC, C(40, 50, 110))
	return vue(cam, Rx(0, -12) + V3(0, 10, 0)), 62
end)
-- 2. Toc toc. Un œil géant contre ta vitre.
plan(T(2), "secousse", 1.1, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); chambre()
	lune(CH + V3(2, 5.2, -15.6), 12, CH + V3(2, 5, 6), Vector2.new(0, 0))
	panneau("Toc", CH + V3(2, 8.6, -8.6), CH + V3(2, 6, 6), V3(3, 1.1, 0.1), "TOC TOC", BLANC, NOIR)
	return vue(CH + V3(2, 5.4, 4), CH + V3(2, 5.2, -9)), 52
end)
-- 3. Tout le monde ferme ses volets. À 20 h pile.
plan(T(3), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("soir")
	volets(0, -11.6, 3)
	debout("Vieux1", Rx(-1.6, -9.5), 0, {"bras_leves"}, "s_peur", "s_vague")
	debout("Jeune2", Rx(3, -9.5), 0, {"bras_leves"}, "s_peur", "s_vague")
	panneau("Heure", Rx(0, -11.5) + V3(0, 9.4, 0), Rx(0, 8) + V3(0, 6, 0), V3(3, 1.4, 0.1), "20:00", BLANC, NOIR)
	return vue(Rx(0, 8) + V3(0, 5.6, 0), Rx(0, -10) + V3(0, 5, 0)), 54
end)
-- 4. Le boulanger dort dans son four. Éteint, quand même.
plan(T(4), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); flou(8)
	local o = V3(-400, BOUL, 12)
	bloc("Four", CFrame.new(o + V3(0, 2.4, -2.8)), V3(6, 4.8, 0.4), C(110, 110, 120), Enum.Material.Metal)
	bloc("FourHaut", CFrame.new(o + V3(0, 4.6, -1)), V3(6, 0.4, 4), C(110, 110, 120), Enum.Material.Metal)
	bloc("FourG", CFrame.new(o + V3(-2.8, 2.4, -1)), V3(0.4, 4.8, 4), C(110, 110, 120), Enum.Material.Metal)
	bloc("FourD", CFrame.new(o + V3(2.8, 2.4, -1)), V3(0.4, 4.8, 4), C(110, 110, 120), Enum.Material.Metal)
	F.allonge("Boulanger", o + V3(0, 1.4, 0.6), 90, "s_fermes", "s_o"); etiquette("Boulanger", "LE BOULANGER", "dort dans son four", VIOLET)
	panneau("Eteint", o + V3(0, 5.4, 1.1), o + V3(0, 4, 10), V3(2.6, 0.9, 0.1), "ÉTEINT ✓", BLANC, VERT)
	return vue(o + V3(-1.8, 6.5, 8.5), o + V3(-1.8, 2.4, -0.4)), 58
end)
-- 5. Le maire dort dans son coffre-fort. Avec ses médailles.
plan(T(5), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("interieur"); flou(8)
	local o = O + V3(0, 0, 160)
	bloc("Sol", CFrame.new(o + V3(0, -0.5, 0)), V3(14, 1, 12), C(80, 80, 90))
	bloc("Coffre", CFrame.new(o + V3(0, 3, -4.3)), V3(6.4, 6, 0.4), C(70, 75, 85), Enum.Material.Metal)
	bloc("CoffreHaut", CFrame.new(o + V3(0, 5.8, -2)), V3(6.4, 0.4, 5), C(70, 75, 85), Enum.Material.Metal)
	bloc("CoffreG", CFrame.new(o + V3(-3, 3, -2)), V3(0.4, 6, 5), C(70, 75, 85), Enum.Material.Metal)
	bloc("CoffreD", CFrame.new(o + V3(3, 3, -2)), V3(0.4, 6, 5), C(70, 75, 85), Enum.Material.Metal)
	bloc("CoffrePorte", CFrame.new(o + V3(4.4, 3, 1.6)) * CFrame.Angles(0, math.rad(-60), 0), V3(5.4, 5.6, 0.6), C(90, 95, 105), Enum.Material.Metal)
	F.allonge("Maire", o + V3(0, 1, -0.6), 90, "s_fermes", "s_sourire"); etiquette("Maire", "LE MAIRE", "dort dans son coffre", VIOLET)
	for i = 1, 3 do bloc("Medaille" .. i, CFrame.new(o + V3(-1.6 + i * 0.8, 4.4, 0.4)) * CFrame.Angles(0, 0, math.rad(90)), V3(0.1, 0.6, 0.6), C(240, 200, 60), Enum.Material.Metal, Enum.PartType.Cylinder) end
	return vue(o + V3(-1.8, 6.5, 9.5), o + V3(-1.8, 2.4, -1.4)), 58
end)
-- 6. Les chats rentrent tout seuls. Les pigeons aussi.
plan(T(6), "rapide", 1.12, {0.5, 0.55}, nil, function()
	lum("soir")
	local o = Rx(-12, -9)
	bloc("Porte", CFrame.new(o + V3(0, 3.2, -2.6)), V3(3, 6.4, 0.2), C(110, 70, 40), Enum.Material.Wood)
	bloc("Chat", CFrame.new(o + V3(-0.4, 0.6, 0)), V3(1, 1, 1.8), C(240, 150, 60))
	bloc("ChatTete", CFrame.new(o + V3(-0.4, 1.4, -1.1)), V3(1, 1, 1), C(240, 150, 60))
	bloc("Pigeon", CFrame.new(o + V3(1.6, 0.6, 0.6)), V3(1, 0.9, 1.4), C(95, 105, 140))
	bloc("PigeonTete", CFrame.new(o + V3(1.6, 1.3, -0.2)), V3(0.6, 0.6, 0.6), C(95, 105, 140))
	panneau("Maison", o + V3(0, 7.2, -2.4), o + V3(0, 4, 8), V3(3, 0.9, 0.1), "À LA MAISON", BLANC, GRIS)
	return vue(o + V3(0.6, 4, 10), o + V3(0.4, 2, -1)), 50
end)
-- 7. Et la lune regarde. Elle prend des notes.
plan(T(7), "pousse", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit")
	local cam = Rx(0, 10) + V3(0, 6, 0)
	volets(0, -11.6, 3)
	lune(Rx(0, -24) + V3(0, 14, 0), 14, cam, Vector2.new(-0.5, -0.3))
	panneau("Notes", Rx(5, -16) + V3(0, 10, 0), cam, V3(4, 4.6, 0.1), "NOTES\n- volets : OK\n- volets : OK\n- Léo : ???", BLANC, NOIR)
	return vue(cam, Rx(2.4, -14) + V3(0, 11, 0)), 64
end)
-- 8-9. Moi, c'est Léo. Je ne ferme jamais mes volets. Par flemme.
plan(T(8), "pousse", 1.12, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); chambre(); flou(6)
	debout("Leo", CH + V3(0, 0, -3), 180, nil, "s_normal", "s_ligne"); etiquette("Leo", "LÉO", "volets : ouverts", JAUNE)
	return face("Leo", 7.5, 0.9, 0.4), 48
end)
plan(T(9), "rapide", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre()
	F.allonge("Leo", CH + V3(-5, 2.6, -4.6), 180, "s_blase", "s_ligne"); etiquette("Leo", "FLEMME", "100 %", GRIS)
	return vue(CH + V3(-1, 6.6, 5), CH + V3(-4.6, 2.6, -3.6)), 52
end)
-- 10-11. La lune est descendue devant ma fenêtre. Toc toc. Un œil gros comme un bus.
plan(T(10), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre()
	lune(CH + V3(2, 5.5, -19), 16, CH + V3(2, 5, 8))
	debout("Leo", CH + V3(-2, 0, -2), 160, nil, "s_surpris", "s_grand_o")
	return vue(CH + V3(0, 6, 9), CH + V3(0.5, 4.6, -6)), 56
end)
plan(T(11), "secousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre()
	lune(CH + V3(2, 5.2, -15.2), 12, CH + V3(2, 5, 6), Vector2.new(0.4, -0.2))
	panneau("Bus", CH + V3(2, 8.6, -8.6), CH + V3(2, 6, 6), V3(4, 1.1, 0.1), "ŒIL = 1 BUS", BLANC, ROUGE)
	return vue(CH + V3(2, 5.4, 2.6), CH + V3(2, 5.2, -9)), 50
end)
-- 12-13. Elle a regardé sous mon lit, mes tiroirs, mon cartable. Elle cherchait quelque chose.
plan(T(12), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre()
	lune(CH + V3(2, 5.2, -15.2), 12, CH + V3(-5, 1, -3), Vector2.new(-0.6, -0.6))
	bloc("Rayon", CFrame.lookAt(CH + V3(-1.5, 3.2, -6), CH + V3(-5, 0.5, -2)) * CFrame.new(0, 0, -1.5) * CFrame.Angles(0, math.rad(90), 0), V3(7, 2.2, 2.2), C(255, 250, 200), Enum.Material.Neon, Enum.PartType.Cylinder).Transparency = 0.7
	debout("Leo", CH + V3(3, 0, -1), -150, nil, "s_surpris", "s_o")
	return vue(CH + V3(1, 6.4, 9), CH + V3(-1.5, 3, -4)), 56
end)
plan(T(13), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre()
	lune(CH + V3(2, 5.2, -15.2), 12, CH + V3(2, 5, 6), Vector2.new(0, -0.5))
	panneau("Quoi", CH + V3(2, 8.6, -8.6), CH + V3(2, 6, 6), V3(1.4, 1.2, 0.1), "?", BLANC, NOIR)
	return vue(CH + V3(2, 5.4, 4), CH + V3(2, 5.2, -9)), 52
end)
-- 14. Un dessin : une télécommande grise, un gros bouton rouge.
plan(T(14), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); chambre(); flou(4)
	local p = CH + V3(2, 5.2, -8.4)
	bloc("Papier", CFrame.new(p), V3(3.6, 4.4, 0.05), C(250, 248, 235))
	bloc("Dessin", CFrame.new(p + V3(0, -0.2, 0.05)), V3(1.1, 2.8, 0.03), C(150, 150, 155))
	bloc("DessinBouton", CFrame.new(p + V3(0, 0.6, 0.08)), V3(0.6, 0.6, 0.03), C(230, 40, 40))
	return vue(p + V3(0, 0, 5.5), p), 50
end)
-- 15. Perdue en 1969, le jour où des gens étaient venus la visiter.
plan(T(15), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit")
	local cam = Rx(0, 10) + V3(0, 8, 0)
	local c = Rx(0, -22) + V3(0, 14, 0)
	lune(c, 14, cam, Vector2.new(0.5, 0.4))
	bloc("Mat", CFrame.new(c + V3(3.2, 7.4, 2.4)) * CFrame.Angles(0, 0, math.rad(-20)), V3(0.25, 4, 0.25), BLANC)
	panneau("Drapeau", c + V3(4.6, 8.6, 2.6), cam, V3(2.6, 1.5, 0.05), "1969", BLANC, C(40, 60, 140))
	return vue(cam, c + V3(1.5, 2.6, 0)), 60
end)
-- 16. Impossible de s'éteindre : pas dormi depuis 50 ans.
plan(T(16), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit")
	local cam = Rx(0, 8) + V3(0, 8, 0)
	local c = Rx(0, -16) + V3(0, 12, 0)
	lune(c, 12, cam, Vector2.new(0, 0), true)
	panneau("Sommeil", c + V3(0, -6.6, 7), cam, V3(6, 1.8, 0.1), "SOMMEIL : 0 h DEPUIS 50 ANS", C(250, 220, 90), NOIR)
	return vue(cam, c + V3(0, -2.6, 0)), 60
end)
-- 17. Depuis, elle fouille toutes les fenêtres.
plan(T(17), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit")
	local cam = Rx(10, 10) + V3(0, 7, 0)
	bloc("Immeuble", CFrame.new(Rx(10, -13) + V3(0, 9, 0)), V3(14, 18, 1), C(150, 140, 160), Enum.Material.Brick)
	for i = 0, 5 do bloc("Fen" .. i, CFrame.new(Rx(6 + (i % 3) * 4, -12.4) + V3(0, 5 + math.floor(i / 3) * 6, 0)), V3(2.4, 3, 0.2), C(255, 220, 120), Enum.Material.Neon) end
	lune(Rx(17, -4) + V3(0, 9, 0), 10, Rx(10, -12.4) + V3(0, 9, 0), Vector2.new(-0.5, 0))
	return vue(cam, Rx(12, -8) + V3(0, 9, 0)), 60
end)
-- 18-20. Le grenier, la cave, le garage. Rien. Elle a soupiré : les marées ont bougé.
plan(T(18), "pousse", 1.12, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); flou(7)
	local o = O + V3(0, 0, 120)
	bloc("GrSol", CFrame.new(o + V3(0, -0.5, 0)), V3(14, 1, 12), C(120, 90, 60), Enum.Material.WoodPlanks)
	bloc("GrMur", CFrame.new(o + V3(0, 5, -6)), V3(14, 11, 0.6), C(140, 110, 80), Enum.Material.WoodPlanks)
	for i = 1, 4 do bloc("Carton" .. i, CFrame.new(o + V3(-5 + i * 2, 1 + (i % 2) * 0.4, -4)), V3(1.8, 2 + (i % 2) * 0.8, 1.6), C(190, 150, 100), Enum.Material.Cardboard) end
	debout("Leo", o + V3(0.6, 0, -1), 160, {"tient"}, "s_sceptique", "s_ligne")
	local lampe = bloc("Torche", CFrame.new(F.tete("Leo") + V3(0.8, -1.5, 1)), V3(0.4, 0.4, 1), C(255, 230, 120), Enum.Material.Neon)
	local l = lampe:FindFirstChild("L") or Instance.new("SpotLight", lampe); l.Name = "L"; l.Brightness = 3; l.Range = 16; l.Face = Enum.NormalId.Front
	panneau("Grenier", o + V3(-3.6, 7, -5.6), o + V3(0, 5, 8), V3(3.4, 1, 0.1), "GRENIER", BLANC, GRIS)
	return vue(o + V3(0, 4.8, 7.5), o + V3(-0.4, 3.4, -2)), 52
end)
plan(T(19), "rapide", 1.12, {0.5, 0.42}, nil, function()
	lum("nuit_dedans"); flou(6)
	debout("Leo", O + V3(0, 0, 122), 180, {"hausse"}, "s_blase", "s_ligne"); etiquette("Leo", "RIEN", "", GRIS)
	return face("Leo", 7, 0.9, 0), 46
end)
plan(T(20), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit")
	local o = V3(2500, -20, 240)
	bloc("Mer", CFrame.new(o + V3(0, -0.3, -10)), V3(80, 1, 40), C(40, 90, 160), Enum.Material.Glass)
	bloc("Vague", CFrame.new(o + V3(0, 1.2, -2)) * CFrame.Angles(math.rad(25), 0, 0), V3(40, 2.4, 3), C(90, 150, 220), Enum.Material.Glass)
	bloc("Sable", CFrame.new(o + V3(0, -0.4, 8)), V3(80, 1, 16), C(230, 210, 160), Enum.Material.Sand)
	lune(o + V3(0, 14, -30), 14, o + V3(0, 6, 14), Vector2.new(0, -0.3))
	panneau("Maree", o + V3(0, 5.6, 2), o + V3(0, 5, 14), V3(5, 1.3, 0.1), "MARÉE : + 3 MÈTRES", BLANC, C(40, 90, 160))
	return vue(o + V3(0, 6, 14), o + V3(0, 7, -10)), 60
end)
-- 21-23. Papi descend en pyjama, allume la télé : télécommande grise, gros bouton rouge. « Elle marche super bien. »
plan(T(21), "pousse", 1.1, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); salon()
	lune(O + V3(3, 5.2, -15.2), 12, O + V3(3, 5, 6), Vector2.new(-0.4, -0.3))
	debout("Papi", O + V3(-1, 0, -1), -110, {"montre"}, "s_fermes", "s_sourire")
	telecommande("Tel", F.tete("Papi") + V3(1.6, -1.0, 0.6))
	debout("Leo", O + V3(4.6, 0, 1.6), 130, nil, "s_surpris", "s_grand_o")
	return vue(O + V3(0, 5.6, 11), O + V3(0, 4, -3)), 56
end)
plan(T(22), "pousse", 1.15, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); salon(); flou(4)
	debout("Papi", O + V3(-1, 0, -1), 180, {"tient"}, "s_fermes", "s_sourire")
	local p = F.tete("Papi") + V3(0.8, -1.5, 1)
	telecommande("Tel", p)
	return vue(p + V3(0, 0.6, 4), p), 44
end)
plan(T(23), "pousse", 1.12, {0.5, 0.42}, "papi", function(ouvert)
	lum("nuit_dedans"); salon(); flou(6)
	debout("Papi", O + V3(-1, 0, -1), 180, {"tient"}, "s_fermes", ouvert and "s_ouverte" or "s_sourire")
	telecommande("Tel", F.tete("Papi") + V3(0.8, -1.5, 1))
	return face("Papi", 6, 0.8, 0), 44
end)
-- 24. Toc toc.
plan(T(24), "secousse", 1.08, {0.5, 0.5}, nil, function()
	lum("nuit_dedans"); salon()
	lune(O + V3(3, 5.2, -15.2), 12, O + V3(1, 5, 6), Vector2.new(-0.5, -0.2))
	debout("Papi", O + V3(0, 0, -1), 20, {"tient"}, "s_surpris", "s_grand_o")
	telecommande("Tel", F.tete("Papi") + V3(-0.8, -1.5, -1))
	panneau("Toc", O + V3(3, 8.6, -8.6), O + V3(3, 6, 6), V3(3, 1.1, 0.1), "TOC TOC", BLANC, NOIR)
	return vue(O + V3(-1, 5.6, 8), O + V3(1.4, 5, -6)), 54
end)
-- 25. Papi l'avait. Depuis 1969.
plan(T(25), "rapide", 1.12, {0.5, 0.45}, nil, function()
	lum("nuit_dedans"); salon(); flou(6)
	debout("Papi", O + V3(-1, 0, -1), 180, {"tient"}, "s_malin", "s_smirk"); etiquette("Papi", "PAPI", "télécommande depuis 1969", VIOLET)
	telecommande("Tel", F.tete("Papi") + V3(0.8, -1.5, 1))
	return face("Papi", 7.5, 1.2, 0), 48
end)

return F.E
