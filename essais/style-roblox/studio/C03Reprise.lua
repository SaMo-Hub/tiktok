-- Reprise après un rechargement de l'environnement Lua de Studio (toutes les ~20 min) : réglages, rechargement de C03,
-- boucles de tournage. Usage : require(game.ServerStorage.C03Reprise:Clone())()
return function()
	settings().Rendering.EditQualityLevel = Enum.QualityLevel.Level21
	settings().Studio["Show Hover Over"] = false
	game:GetService("Selection"):Set({})
	local Kit = require(game.ServerStorage.Kit)
	Kit.ASPECT = 2548 / 1306
	local E = require(game.ServerStorage.C03:Clone())
	_G.C03 = E
	function E.tournerListe(liste, decalage, pause)
		Kit.arret = false
		task.spawn(function()
			for _, i in ipairs(liste) do
				if Kit.arret then break end
				_G.C03.etat(i / 30)
				Kit.marqueur(i - (decalage or 0))
				task.wait(pause or 0.7)
			end
			Kit.marqueur(2047)
		end)
	end
	Kit.marqueur(2047)
	return E
end
