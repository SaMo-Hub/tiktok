-- Outils communs des épisodes « images fixes » (22/11/2026) : style craftee_films, un plan = une pose fixe,
-- la caméra bouge au montage (outils/monteur_plans.py, plans.json par outils/plans_depuis_lua.py).
-- Usage dans un module d'épisode :  local F = require(SS.Fixe)(require(SS.XxxDonnees))
--   F.plan(début, mouvement, zoom, {cx, cy}, parle, function(ouvert) … return cf, fov end)  puis  return F.E
-- Convention de lacet : 180 = regarde vers +Z (vers une caméra placée côté +Z) ; 0 = vers -Z.
local SS = game:GetService("ServerStorage")
local Kit = require(SS.Kit)
local P = require(SS.Plateau)
for k, v in pairs(require(SS.KitV6)) do Kit.CALQUES[k] = v end   -- le kit est en cache : visages simples v6
local V3, C = Vector3.new, Color3.fromRGB
local L = game:GetService("Lighting")
for _, c in ipairs({"Bloom", "DepthOfField"}) do
	if not L:FindFirstChild(c) then local e = Instance.new(c .. "Effect"); e.Name = c; e.Parent = L end
end

return function(D)
	P.donnees(D)
	local F = {P = P, Kit = Kit, L = L, V3 = V3, C = C, RUE = -23, MAIRIE = -23.75}
	F.E = {DUREE = D.duree}
	function F.T(i) return P.debut(i) end
	function F.Rx(x, z) return V3(x, F.RUE, z) end
	F.MAX = {jaune = C(250, 200, 40), rouge = C(230, 60, 60), vert = C(40, 170, 80), bleu = C(40, 110, 230), violet = C(150, 70, 210), gris = C(120, 120, 130)}

	--- acteurs propres à l'épisode (créés une fois)
	function F.acteurs(fiches)
		for nom, f in pairs(fiches) do
			if not P.Ac:FindFirstChild(nom) then Kit.pose(Kit.acteur(nom, f), CFrame.new(0, -400, 0), {}) end
		end
	end
	local ECHELLE = {}
	function F.taille(nom, s)
		local m = P.Ac[nom]
		if math.abs(m:GetScale() - s) > 1e-3 then m:ScaleTo(s); Kit.releve(m) end
		ECHELLE[nom] = s
	end
	function F.lum(nom)
		P.lumiere(nom)
		L.ShadowSoftness = 0.15
		L.Bloom.Intensity = 0.4; L.Bloom.Size = 18; L.Bloom.Threshold = 1.4
		L.DepthOfField.Enabled = false
	end
	function F.flou(dist)
		local d = L.DepthOfField
		d.Enabled = true; d.FocusDistance = dist; d.InFocusRadius = 4; d.FarIntensity = 0.3; d.NearIntensity = 0
	end
	--- debout(nom, pos au sol, lacet, {gestes}, yeux, bouche, extra) ; yeux/bouche : calques sans préfixe (« s_normal »)
	function F.debout(nom, pos, lacet, gestes, yeux, bouche, extra)
		local base = {}
		if gestes then for _, g in ipairs(gestes) do base = Kit.fusion(base, P.GESTES[g]) end end
		P.poser(nom, P.racine(pos, lacet), base)
		-- pieds au sol : après un changement de taille, la hauteur des hanches calculée par le kit est fausse
		local cf, sz = P.Ac[nom]:GetBoundingBox()
		local ecart = pos.Y - (cf.Position.Y - sz.Y / 2)
		if math.abs(ecart) > 0.12 then P.poser(nom, P.racine(pos + V3(0, ecart, 0), lacet), base) end
		P.visage(nom, yeux or "s_normal", bouche or "s_petit_sourire", extra)
	end
	function F.assis(nom, pos, lacet, yeux, bouche, gestes)
		local base = P.assis()
		if gestes then for _, g in ipairs(gestes) do base = Kit.fusion(base, P.GESTES[g]) end end
		P.poser(nom, P.racine(pos, lacet), base)
		P.visage(nom, yeux or "s_normal", bouche or "s_petit_sourire")
	end
	function F.allonge(nom, pos, lacet, yeux, bouche)
		P.poser(nom, CFrame.new(pos + V3(0, 0.55, 0)) * CFrame.Angles(0, math.rad(lacet or 0), 0) * CFrame.Angles(math.rad(-90), 0, 0) * CFrame.new(0, -1.2, 0), {})
		P.visage(nom, yeux or "s_cligne", bouche or "s_o")
	end
	--- étiquette au-dessus de la tête : titre (gras, en couleur) et sous-titre
	function F.etiquette(nom, titre, sous, couleur)
		local tete = Kit.tete(P.Ac[nom])
		local e = ECHELLE[nom] or 1
		local b = P.bloc("Etiq" .. nom, tete.CFrame + V3(0, 2.1 * e, 0), V3(0.1, 0.1, 0.1), C(255, 255, 255))
		b.Transparency = 1
		local g = b:FindFirstChild("B")
		if not g then
			g = Instance.new("BillboardGui"); g.Name = "B"; g.LightInfluence = 0; g.AlwaysOnTop = false; g.Parent = b
			local f = Instance.new("Frame"); f.Name = "F"; f.Size = UDim2.fromScale(1, 1); f.BackgroundColor3 = C(255, 255, 255); f.Parent = g
			Instance.new("UICorner", f).CornerRadius = UDim.new(0.25, 0)
			local s = Instance.new("UIStroke"); s.Thickness = 4; s.Color = C(20, 20, 24); s.Parent = f
			local t1 = Instance.new("TextLabel"); t1.Name = "N"; t1.Size = UDim2.fromScale(0.94, 0.55); t1.Position = UDim2.fromScale(0.03, 0.04)
			t1.BackgroundTransparency = 1; t1.TextScaled = true; t1.Font = Enum.Font.FredokaOne; t1.Parent = f
			local t2 = Instance.new("TextLabel"); t2.Name = "S"; t2.Size = UDim2.fromScale(0.94, 0.36); t2.Position = UDim2.fromScale(0.03, 0.6)
			t2.BackgroundTransparency = 1; t2.TextScaled = true; t2.Font = Enum.Font.GothamBold; t2.TextColor3 = C(70, 70, 80); t2.Parent = f
		end
		g.Size = UDim2.fromScale(3.6 * e, (sous and sous ~= "" and 1.3 or 0.85) * e); g.Adornee = b; g.Enabled = true
		g.F.N.Text = titre; g.F.N.TextColor3 = couleur or C(20, 20, 24); g.F.S.Text = sous or ""
		g.F.N.Size = (sous and sous ~= "") and UDim2.fromScale(0.94, 0.55) or UDim2.fromScale(0.94, 0.9)
		return b
	end
	--- panneau tourné vers un point (la caméra, en général)
	function F.panneau(nom, pos, vers, taille, texte, fond, encre)
		return P.panneau(nom, CFrame.lookAt(pos, vers), taille, texte, fond or C(255, 255, 255), encre or C(30, 30, 40))
	end
	F.bloc = P.bloc
	function F.vue(pos, cible) return P.vue(pos, cible) end
	function F.face(nom, dist, haut, lat, vise) return P.devant(nom, dist, lat or 0, haut or 0, vise or -0.3) end
	function F.tete(nom) return Kit.tete(P.Ac[nom]).Position end

	-- ---------------------------------------------------------------- plans, état, tournage
	local PL = {}
	F.reset = {}   -- fonctions appelées au début de chaque image (remettre un décor caché, etc.)
	function F.plan(t, mouv, zoom, centre, parle, f) table.insert(PL, {t = t, mouv = mouv, zoom = zoom, centre = centre, parle = parle, f = f}) end
	local trie = false
	local function tri() if not trie then table.sort(PL, function(a, b) return a.t < b.t end); trie = true end end
	function F.E.etat(t, ouvert)
		tri()
		local k = 1
		for i, p in ipairs(PL) do if t >= p.t then k = i end end
		P.debutImage()
		for _, r in ipairs(F.reset) do r() end
		local cf, fov = PL[k].f(ouvert)
		P.finImage(); P.finProps()
		Kit.camera(cf, fov)
		return k
	end
	function F.E.fixes()
		tri()
		local out = {}
		for i, p in ipairs(PL) do
			table.insert(out, {i = i, ouvert = false})
			if p.parle then table.insert(out, {i = i, ouvert = true}) end
		end
		return out
	end
	function F.E.tourner(pause)
		local FX = F.E.fixes()
		Kit.arret = false
		task.spawn(function()
			Kit.marqueur(2047)
			for _, f in ipairs(FX) do F.E.etat(PL[f.i].t + 0.01, f.ouvert); Kit.marqueur(2047); task.wait(0.3) end
			task.wait(2)
			for n, f in ipairs(FX) do
				if Kit.arret then break end
				F.E.etat(PL[f.i].t + 0.01, f.ouvert); Kit.marqueur(n - 1)
				task.wait(pause or 1.3)
			end
			Kit.marqueur(2047)
		end)
		return #FX
	end
	--- vérifie que tous les plans s'affichent sans erreur ; renvoie un résumé
	function F.E.essai()
		tri()
		local erreurs = {}
		for i, p in ipairs(PL) do
			local ok, err = pcall(F.E.etat, p.t + 0.01, false)
			if not ok then table.insert(erreurs, i .. ":" .. tostring(err)) end
		end
		return #PL .. " plans, " .. #erreurs .. " erreurs " .. table.concat(erreurs, " | ")
	end
	F.E.PLANS = PL
	return F
end
