-- Kit de tournage image par image dans Roblox Studio (mode Édition), installé comme ModuleScript
-- ServerStorage.Kit. Les articulations R15 sont en lecture seule hors du jeu : on recalcule nous-mêmes
-- la position de chaque pièce (cinématique directe) à partir des C0/C1 relevés au repos.
local Players = game:GetService("Players")
local HS = game:GetService("HttpService")

local Kit = {}

Kit.VISAGES = {
	neutre = "rbxassetid://77908651973479", sourire = "rbxassetid://88891909076467", fier = "rbxassetid://118841391340548",
	surpris = "rbxassetid://128043681423450", gene = "rbxassetid://131679398073308", amoureux = "rbxassetid://103996500900849",
	rire = "rbxassetid://83531000454289", colere = "rbxassetid://79013072213635", triste = "rbxassetid://81989387093278",
	malin = "rbxassetid://128393807056048",
}
Kit.ROUGE = Color3.fromRGB(232, 38, 38)

local REPOS = {} -- [modèle] = {joints = {...}, pieds = décalage vertical racine → pieds, peau = Color3}

local function dossier()
	local d = workspace:FindFirstChild("Acteurs")
	if not d then d = Instance.new("Folder"); d.Name = "Acteurs"; d.Parent = workspace end
	return d
end

function Kit.releve(m)
	local hrp = m:FindFirstChild("HumanoidRootPart")
	local joints = {}
	for _, j in ipairs(m:GetDescendants()) do
		if (j:IsA("Motor6D") or j:IsA("Weld") or j:IsA("ManualWeld")) and j.Part0 and j.Part1 then
			table.insert(joints, {nom = j.Name, p0 = j.Part0, p1 = j.Part1, c0 = j.C0, c1 = j.C1})
		elseif (j:IsA("AnimationConstraint") or j:IsA("RigidConstraint")) and j.Attachment0 and j.Attachment1 then
			-- rigs R15 récents : articulation = contrainte entre deux points d'attache
			local a0, a1 = j.Attachment0, j.Attachment1
			table.insert(joints, {nom = j.Name, p0 = a0.Parent, p1 = a1.Parent, c0 = a0.CFrame, c1 = a1.CFrame})
		end
	end
	local bas = math.huge
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") and p.Name ~= "HumanoidRootPart" and not p:FindFirstAncestorOfClass("Accessory") then
			bas = math.min(bas, p.Position.Y - p.Size.Y / 2)
		end
	end
	local tc = m.Head:FindFirstChild("TeteClassique")
	-- hauteur des pieds et couleur de peau mémorisées en attributs : elles ne dépendent pas de la pose courante
	if m:GetAttribute("Pieds") == nil then
		m:SetAttribute("Pieds", hrp.Position.Y - bas)
		m:SetAttribute("Peau", (tc or m.Head).Color)
	end
	REPOS[m] = {joints = joints, pieds = m:GetAttribute("Pieds"), peau = m:GetAttribute("Peau"), tete = tc or m.Head}
end

--- Calques de visage v5 (outils/visages4.py → visages/v5, relevés sur la référence de l'étalon)
Kit.CALQUES = {
	bouche_colere = "rbxassetid://74803470764068", bouche_colere_mi = "rbxassetid://105292914608461", bouche_grand_sourire = "rbxassetid://76961832122198",
	bouche_inquiete = "rbxassetid://83998659343655", bouche_inquiete_o = "rbxassetid://139743838017373", bouche_mi = "rbxassetid://116984492181800",
	bouche_o = "rbxassetid://115361200744862", bouche_ouverte = "rbxassetid://71124018174650", bouche_sourire = "rbxassetid://91314340797557",
	joues = "rbxassetid://81150833425194", yeux_clos = "rbxassetid://133316933063965", yeux_clos_rire = "rbxassetid://130854083801314",
	yeux_coeur = "rbxassetid://81797279543876", yeux_leo_colere = "rbxassetid://105690487961216", yeux_peter = "rbxassetid://128928374472320",
	yeux_peter_cote = "rbxassetid://77555572363094", yeux_rose = "rbxassetid://99072187067906", yeux_rose_cote = "rbxassetid://134791405626940",
	yeux_surpris = "rbxassetid://97788405627325", yeux_triste = "rbxassetid://91317761174837", yeux_larmes = "rbxassetid://104952852933688",
	yeux_papi = "rbxassetid://83263101944961", yeux_mi_clos = "rbxassetid://125534845000622", bouche_neutre = "rbxassetid://137258164940739",
	bouche_triste = "rbxassetid://123741192304047", moustache = "rbxassetid://88340208661744",
	-- style « jeu » (21/11/2026, épisode GTA) : petits yeux noirs, sourcils épais
	bouche_jeu_grimace = "rbxassetid://119182381428304", bouche_jeu_ligne = "rbxassetid://139580500150144", bouche_jeu_moue = "rbxassetid://125522818890979", bouche_jeu_o = "rbxassetid://110534787365892", bouche_jeu_ouverte = "rbxassetid://103132144186858", bouche_jeu_sourire = "rbxassetid://109206188180364", moustache_jeu = "rbxassetid://80304515013642", yeux_jeu = "rbxassetid://74978653530336", yeux_jeu_blase = "rbxassetid://132250694326988", yeux_jeu_clos = "rbxassetid://84867953573513", yeux_jeu_colere = "rbxassetid://104400600737743", yeux_jeu_joie = "rbxassetid://110677709671181", yeux_jeu_surpris = "rbxassetid://79049947131987",
}

-- style « simple » v6 (22/11/2026, outils/visages6.py) : deux ovales noirs, trait fin, comme les visages classiques de Roblox
for k, v in pairs({
	bouche_s_dents = "rbxassetid://129881464128813", bouche_s_grand_o = "rbxassetid://109143638697472", bouche_s_ligne = "rbxassetid://99918524017833",
	bouche_s_mi = "rbxassetid://117820750398089", bouche_s_o = "rbxassetid://91275060917197", bouche_s_ouverte = "rbxassetid://88384789884451",
	bouche_s_petit_sourire = "rbxassetid://77427775028382", bouche_s_rire = "rbxassetid://113676804215426", bouche_s_smirk = "rbxassetid://86046218861160",
	bouche_s_sourire = "rbxassetid://114368649827617", bouche_s_triste = "rbxassetid://107903924428650", bouche_s_vague = "rbxassetid://76384185464981",
	yeux_s_blase = "rbxassetid://92422548164202", yeux_s_cligne = "rbxassetid://71187821538871", yeux_s_coeur = "rbxassetid://72937851070345",
	yeux_s_colere = "rbxassetid://85486894673708", yeux_s_fermes = "rbxassetid://73725161727832", yeux_s_malin = "rbxassetid://74513256863108",
	yeux_s_normal = "rbxassetid://120552752714567", yeux_s_peur = "rbxassetid://101051137230776", yeux_s_pleure = "rbxassetid://77830909949721",
	yeux_s_regard_droite = "rbxassetid://133498133169247", yeux_s_regard_gauche = "rbxassetid://120216655281979", yeux_s_sceptique = "rbxassetid://108481129158183",
	yeux_s_surpris = "rbxassetid://118895012040161", yeux_s_triste = "rbxassetid://92002621095387",
}) do Kit.CALQUES[k] = v end

--- Pose les calques : `yeux` et `bouche` sont des noms de Kit.CALQUES (sans préfixe) ; `joues` : true (joues roses)
--- ou le nom d'un calque (ex. "moustache") posé dans la 3ᵉ couche. Ne réécrit une texture que si elle change.
function Kit.calques(m, yeux, bouche, joues)
	local t = Kit.tete(m)
	local function couche(nom, id)
		local d = t:FindFirstChild(nom)
		if not d then d = Instance.new("Decal"); d.Name = nom; d.Face = Enum.NormalId.Front; d.Parent = t end
		if d.Texture ~= (id or "") then d.Texture = id or "" end
	end
	local f = t:FindFirstChild("face"); if f then f.Texture = "" end
	couche("yeux", yeux and Kit.CALQUES["yeux_" .. yeux] or Kit.CALQUES[yeux])
	couche("bouche", bouche and Kit.CALQUES["bouche_" .. bouche])
	couche("joues", (type(joues) == "string" and Kit.CALQUES[joues]) or (joues and Kit.CALQUES.joues) or nil)
end

--- Bouche synchronisée sur l'énergie de la voix (0..1) : fermée, entrouverte, puis ouverte / « o » en alternance.
function Kit.levres(ouverture, t, fermee, ouverte, rond)
	if ouverture < 0.12 then return fermee end
	if ouverture < 0.4 then return "mi" end
	return (math.floor(t * 9) % 3 == 2) and (rond or "o") or (ouverte or "ouverte")
end

--- Clignement : vrai pendant ~0,12 s toutes les 2,5 à 4 s (décalé par `graine`).
function Kit.cligne(t, graine)
	local periode = 2.6 + (graine % 5) * 0.35
	local phase = (t + graine * 0.77) % periode
	return phase < 0.12
end

--- Mouvements de vie : respiration, balancement, petits mouvements de tête (angles à fusionner).
function Kit.vivant(t, graine, ampl)
	ampl = ampl or 1
	local g = graine or 0
	return {
		Waist = {math.sin(t * 2.1 + g) * 2.5 * ampl, math.sin(t * 0.9 + g * 2) * 4 * ampl, math.sin(t * 1.3 + g) * 1.5 * ampl},
		Neck = {math.sin(t * 2.7 + g * 3) * 3 * ampl, math.sin(t * 1.1 + g) * 6 * ampl, math.sin(t * 1.9 + g * 1.5) * 3 * ampl},
		RightShoulder = {math.sin(t * 2.1 + g) * 3 * ampl, 0, 2 + math.sin(t * 2.1 + g) * 2 * ampl},
		LeftShoulder = {math.sin(t * 2.1 + g + 0.5) * 3 * ampl, 0, -2 - math.sin(t * 2.1 + g) * 2 * ampl},
	}
end

--- Crée un personnage R15 à partir du catalogue (vêtements et cheveux gratuits de Roblox) et de notre visage.
function Kit.acteur(nom, s)
	local ancien = dossier():FindFirstChild(nom)
	if ancien then ancien:Destroy() end
	local d = Instance.new("HumanoidDescription")
	d.HeadColor = s.peau; d.LeftArmColor = s.peau; d.RightArmColor = s.peau
	d.TorsoColor = s.torse or s.peau; d.LeftLegColor = s.jambes or s.peau; d.RightLegColor = s.jambes or s.peau
	if s.haut then d.Shirt = s.haut end
	if s.bas then d.Pants = s.bas end
	if s.cheveux then d.HairAccessory = tostring(s.cheveux) end
	if s.chapeau then d.HatAccessory = tostring(s.chapeau) end
	if s.dos then d.BackAccessory = tostring(s.dos) end
	if s.lunettes then d.FaceAccessory = tostring(s.lunettes) end
	if s.taille then d.HeightScale = s.taille; d.HeadScale = 1 end
	local m = Players:CreateHumanoidModelFromDescription(d, Enum.HumanoidRigType.R15)
	m.Name = nom
	-- la tête maillée récente n'affiche pas les décalcomanies : on la cache et on soude une tête classique
	local tete = m:FindFirstChild("Head")
	for _, c in ipairs(tete:GetChildren()) do
		if c:IsA("Decal") or c.ClassName == "FaceControls" then c:Destroy() end
	end
	tete.TextureID = ""; tete.Transparency = 1
	local tc = Instance.new("Part"); tc.Name = "TeteClassique"; tc.Size = Vector3.new(2, 1, 1); tc.CanCollide = false
	tc.Color = s.peau; tc.Material = Enum.Material.SmoothPlastic
	local sm = Instance.new("SpecialMesh"); sm.MeshType = Enum.MeshType.Head; sm.Scale = Vector3.new(1.25, 1.25, 1.25); sm.Parent = tc
	local v = Instance.new("Decal"); v.Name = "face"; v.Face = Enum.NormalId.Front; v.Texture = Kit.VISAGES.neutre; v.Parent = tc
	tc.CFrame = tete.CFrame; tc.Parent = tete
	local w = Instance.new("Weld"); w.Name = "SoudureTete"; w.Part0 = tete; w.Part1 = tc; w.Parent = tc
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") then p.Anchored = true; p.CanCollide = false; p.CastShadow = true end
	end
	local hum = m:FindFirstChildOfClass("Humanoid")
	if hum then hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None end
	m.Parent = dossier()
	Kit.releve(m)
	if s.pos then Kit.pose(m, CFrame.new(s.pos) * CFrame.Angles(0, math.rad(s.lacet or 0), 0), {}) end
	return m
end

--- Place la racine (pieds au sol en `racine`) et applique les rotations d'articulations, en degrés {x, y, z}.
function Kit.pose(m, racine, angles)
	local r = REPOS[m]
	if not r then Kit.releve(m); r = REPOS[m] end
	local hrp = m.HumanoidRootPart
	hrp.CFrame = racine * CFrame.new(0, r.pieds, 0)
	local fait = {[hrp] = true}
	local file = {hrp}
	local i = 1
	while i <= #file do
		local cur = file[i]; i += 1
		for _, j in ipairs(r.joints) do
			if j.p0 == cur and not fait[j.p1] then
				local a = angles[j.nom]
				local R = a and CFrame.Angles(math.rad(a[1] or 0), math.rad(a[2] or 0), math.rad(a[3] or 0)) or CFrame.identity
				j.p1.CFrame = cur.CFrame * j.c0 * R * j.c1:Inverse()
				fait[j.p1] = true; table.insert(file, j.p1)
			elseif j.p1 == cur and not fait[j.p0] then
				j.p0.CFrame = cur.CFrame * j.c1 * j.c0:Inverse()
				fait[j.p0] = true; table.insert(file, j.p0)
			end
		end
	end
end

function Kit.tete(m)
	if not REPOS[m] then Kit.releve(m) end
	return REPOS[m].tete
end

function Kit.visage(m, nom)
	local v = Kit.tete(m):FindFirstChild("face")
	if v then v.Texture = Kit.VISAGES[nom] or Kit.VISAGES.neutre end
end

--- k = 0 : couleur de peau ; k = 1 : tête rouge vif.
function Kit.rouge(m, k)
	if not REPOS[m] then Kit.releve(m) end
	local r = REPOS[m]
	r.tete.Color = r.peau:Lerp(Kit.ROUGE, math.clamp(k, 0, 1))
end

function Kit.camera(cf, fov)
	local c = workspace.CurrentCamera
	c.CameraType = Enum.CameraType.Scriptable
	c.CFrame = cf
	c.FieldOfView = fov or 50
end

-- Poses toutes faites (angles en degrés par articulation)
function Kit.marche(t, ampl)
	ampl = ampl or 28
	local s = math.sin(t * 2 * math.pi * 1.6)
	return {
		RightHip = {s * ampl, 0, 0}, LeftHip = {-s * ampl, 0, 0},
		RightKnee = {-math.max(0, -s) * ampl * 0.8, 0, 0}, LeftKnee = {-math.max(0, s) * ampl * 0.8, 0, 0},
		RightShoulder = {-s * ampl * 0.8, 0, 0}, LeftShoulder = {s * ampl * 0.8, 0, 0},
	}
end

function Kit.assis()
	return {RightHip = {90, 0, 0}, LeftHip = {90, 0, 0}, RightKnee = {-90, 0, 0}, LeftKnee = {-90, 0, 0},
		RightShoulder = {40, 0, 0}, LeftShoulder = {40, 0, 0}, RightElbow = {30, 0, 0}, LeftElbow = {30, 0, 0}}
end

--- Interpolation de deux poses (articulation absente = {0, 0, 0}) : w = 0 → a, w = 1 → b.
function Kit.melange(a, b, w)
	local r, z = {}, {0, 0, 0}
	for k in pairs(a) do r[k] = true end
	for k in pairs(b) do r[k] = true end
	for k in pairs(r) do
		local x, y = a[k] or z, b[k] or z
		r[k] = {x[1] + (y[1] - x[1]) * w, x[2] + (y[2] - x[2]) * w, x[3] + (y[3] - x[3]) * w}
	end
	return r
end

function Kit.fusion(...)
	local r = {}
	for _, t in ipairs({...}) do for k, v in pairs(t) do r[k] = v end end
	return r
end

--- Code-barres du numéro d'image, affiché dans la marge gauche de la zone 3D (hors du cadre 9:16) :
--- 1 case blanche de repère puis 10 bits (blanc = 1). Le serveur de capture ne garde l'image que si
--- le numéro lu correspond, ce qui règle le retard d'affichage de Studio en arrière-plan.
Kit.ASPECT = 2548 / 1386 -- largeur / hauteur de la zone 3D (mise à jour après calibrage)
Kit.MARQUEUR_NDC = Vector2.new(-0.78, 0.82)
function Kit.marqueur(n)
	local p = workspace:FindFirstChild("Marqueur")
	if not p then
		p = Instance.new("Part"); p.Name = "Marqueur"; p.Anchored = true; p.CanCollide = false; p.CanQuery = false
		p.Transparency = 1; p.Size = Vector3.new(0.1, 0.1, 0.1); p.CastShadow = false; p.Parent = workspace
		local b = Instance.new("BillboardGui"); b.Name = "Code"; b.AlwaysOnTop = true; b.LightInfluence = 0
		b.Size = UDim2.fromOffset(120, 14); b.Adornee = p; b.Parent = p
		for j = 0, 11 do
			local f = Instance.new("Frame"); f.Name = "B" .. j; f.BorderSizePixel = 0
			f.Size = UDim2.fromOffset(10, 14); f.Position = UDim2.fromOffset(j * 10, 0); f.Parent = b
		end
	end
	local cam = workspace.CurrentCamera
	local d = 4
	local hy = d * math.tan(math.rad(cam.FieldOfView / 2))
	local hx = hy * Kit.ASPECT
	p.CFrame = cam.CFrame * CFrame.new(Kit.MARQUEUR_NDC.X * hx, Kit.MARQUEUR_NDC.Y * hy, -d)
	local b = p.Code
	b.B0.BackgroundColor3 = Color3.new(1, 1, 1)
	for j = 1, 11 do
		local bit = math.floor(n / 2 ^ (j - 1)) % 2
		b["B" .. j].BackgroundColor3 = bit == 1 and Color3.new(1, 1, 1) or Color3.new(0, 0, 0)
	end
end

--- Tournage : pour chaque image, `scene(t)` met le monde en place, on laisse Studio dessiner,
--- puis on prévient le récepteur local qui capture la fenêtre. Lancé dans un fil à part.
function Kit.tournage(scene, nImages, fps, url, depart)
	HS.HttpEnabled = true
	Kit.arret = false
	task.spawn(function()
		for i = depart or 0, nImages - 1 do
			if Kit.arret then break end
			local double = scene(i / fps)
			Kit.marqueur(i)
			task.wait()
			local ok, err = pcall(function() return HS:PostAsync(url .. "/image/" .. i, "x") end)
			if not ok then warn("tournage", i, err); task.wait(0.5) end
			if double then -- seconde vue (écran partagé) pour la même image
				scene(i / fps, true)
				Kit.marqueur(i + 1024)
				task.wait()
				pcall(function() return HS:PostAsync(url .. "/imageb/" .. i, "x") end)
			end
		end
		pcall(function() HS:PostAsync(url .. "/fin", "x") end)
	end)
end

--- Tournage sans HTTP (quand Studio refuse les requêtes vers 127.0.0.1) : chaque image reste affichée
--- `pause` secondes avec son code-barres ; `outils/capture.py --continu` capture en boucle et garde
--- chaque numéro lu deux fois de suite.
function Kit.tournage_fixe(scene, nImages, fps, pause, depart)
	Kit.arret = false
	task.spawn(function()
		for i = depart or 0, nImages - 1 do
			if Kit.arret then break end
			scene(i / fps)
			Kit.marqueur(i)
			task.wait(pause or 1.6)
		end
		Kit.marqueur(2047) -- fin
	end)
end

return Kit
