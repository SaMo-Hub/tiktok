// Affiche l'identifiant et la taille de la fenêtre principale de Roblox Studio (pour screencapture -l).
import CoreGraphics
import Foundation
let opts = CGWindowListOption(arrayLiteral: .optionAll)
let infos = CGWindowListCopyWindowInfo(opts, kCGNullWindowID) as! [[String: Any]]
var best: (Int, Double, String, [String: Any])? = nil
for w in infos {
  guard let owner = w[kCGWindowOwnerName as String] as? String, owner.lowercased().contains("roblox") else { continue }
  let b = w[kCGWindowBounds as String] as! [String: Any]
  let area = (b["Width"] as! Double) * (b["Height"] as! Double)
  let id = w[kCGWindowNumber as String] as! Int
  let name = (w[kCGWindowName as String] as? String) ?? ""
  if best == nil || area > best!.1 { best = (id, area, name, b) }
}
if let b = best { print(b.0, Int(b.3["X"] as! Double), Int(b.3["Y"] as! Double), Int(b.3["Width"] as! Double), Int(b.3["Height"] as! Double), b.2) } else { print("aucune") }
