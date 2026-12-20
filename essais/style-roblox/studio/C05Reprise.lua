-- Reprise après un rechargement de l'environnement Lua de Studio (toutes les ~20 min) : réglages, rechargement de C05,
-- boucles de tournage. Usage : require(game.ServerStorage.C05Reprise:Clone())()
return function()
	settings().Rendering.EditQualityLevel = Enum.QualityLevel.Level21
	settings().Studio["Show Hover Over"] = false
	game:GetService("Selection"):Set({})
	local Kit = require(game.ServerStorage.Kit)
	Kit.ASPECT = 2548 / 1306
	local E = require(game.ServerStorage.C05:Clone())
	_G.C05 = E
	function E.tournerListe(liste, decalage, pause)
		Kit.arret = false
		task.spawn(function()
			for _, i in ipairs(liste) do
				if Kit.arret then break end
				_G.C05.etat(i / 30)
				Kit.marqueur(i - (decalage or 0))
				task.wait(pause or 0.7)
			end
			Kit.marqueur(2047)
		end)
	end
	-- aperçus : une image au milieu de chaque plan, marquée 1700, 1701… (outils/apercus.py)
	local mids = {}
	for i, p in ipairs(E.PLANS) do
		local fin = E.PLANS[i + 1] and E.PLANS[i + 1].t or E.DUREE
		table.insert(mids, math.floor(((p.t + fin) / 2) * 30) / 30)
	end
	E.MIDS = mids
	function E.apercu(liste, pause)
		Kit.arret = false
		task.spawn(function()
			for j, t in ipairs(liste) do
				if Kit.arret then break end
				_G.C05.etat(t)
				Kit.marqueur(1699 + j)
				task.wait(pause or 2.2)
			end
			Kit.marqueur(2047)
		end)
	end
	Kit.marqueur(2047)
	return E
end
