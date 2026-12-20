// Capteur permanent de la fenêtre de Roblox Studio (ScreenCaptureKit) : lancé une fois, il capture à la demande.
// `screencapture -l` relance un programme à chaque image (2,5 s quand le Mac manque de mémoire).
// Protocole (stdin/stdout, une ligne par commande, coordonnées en pixels de la fenêtre) :
//   « <id fenêtre> <fichier> <x> <y> <l> <h> <mx> <my> <ml> <mh> »
// écrit les pixels bruts BGRA du rectangle (x, y, l, h) dans <fichier> et ceux du rectangle du code-barres
// (mx, my, ml, mh) dans <fichier>.m, puis répond « ok » (ou « erreur … »).
// Compilation : swiftc -O outils/capteur.swift -o outils/capteur
import Foundation
import ScreenCaptureKit
import CoreGraphics
import AppKit

var filtreCache: (UInt32, SCContentFilter, CGRect)? = nil

func filtre(_ wid: UInt32) async throws -> (SCContentFilter, CGRect)? {
    if let c = filtreCache, c.0 == wid { return (c.1, c.2) }
    let contenu = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: false)
    guard let fen = contenu.windows.first(where: { $0.windowID == wid }) else { return nil }
    let f = SCContentFilter(desktopIndependentWindow: fen)
    filtreCache = (wid, f, fen.frame)
    return (f, fen.frame)
}

func ecrire(_ image: CGImage, _ r: CGRect, _ chemin: String) throws {
    guard let sous = image.cropping(to: r) else { throw NSError(domain: "recadrage", code: 1) }
    let w = sous.width, h = sous.height
    var octets = [UInt8](repeating: 0, count: w * h * 4)
    let info = CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue
    guard let ctx = CGContext(data: &octets, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
                              space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: info) else { throw NSError(domain: "contexte", code: 2) }
    ctx.draw(sous, in: CGRect(x: 0, y: 0, width: w, height: h))
    try Data(octets).write(to: URL(fileURLWithPath: chemin))
}

func capturer(_ wid: UInt32, _ chemin: String, _ zone: CGRect, _ marque: CGRect) async -> String {
    do {
        guard let (f, cadre) = try await filtre(wid) else { return "erreur fenêtre introuvable" }
        let conf = SCStreamConfiguration()
        let echelle = CGFloat(f.pointPixelScale)
        conf.width = Int(cadre.width * echelle)
        conf.height = Int(cadre.height * echelle)
        conf.showsCursor = false
        conf.ignoreShadowsSingleWindow = true
        let image = try await SCScreenshotManager.captureImage(contentFilter: f, configuration: conf)
        try ecrire(image, zone, chemin)
        try ecrire(image, marque, chemin + ".m")
        return "ok"
    } catch {
        filtreCache = nil
        return "erreur \(error.localizedDescription)"
    }
}

_ = NSApplication.shared   // connexion au serveur de fenêtres (sinon CGS_REQUIRE_INIT)
setvbuf(stdout, nil, _IOLBF, 0)
while let ligne = readLine() {
    let p = ligne.split(separator: " ").map(String.init)
    guard p.count == 10, let wid = UInt32(p[0]) else { print("erreur commande"); continue }
    let n = p[2...].compactMap { Double($0) }
    let sem = DispatchSemaphore(value: 0)
    var reponse = ""
    Task {
        reponse = await capturer(wid, p[1], CGRect(x: n[0], y: n[1], width: n[2], height: n[3]), CGRect(x: n[4], y: n[5], width: n[6], height: n[7]))
        sem.signal()
    }
    sem.wait()
    print(reponse)
}
