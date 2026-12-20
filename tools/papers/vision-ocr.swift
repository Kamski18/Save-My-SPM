// Read page images with Apple's Vision text recogniser and print one JSON
// object per image on stdout: every recognised line with its box, measured in
// pixels from the top-left corner, exactly as Tesseract's hOCR reports it.
//
// Lines only. Vision gives no paragraph element and no language tag, so the
// caller groups lines itself; nothing here invents text or confidence.

import Foundation
import Vision
import CoreImage

struct OutLine: Codable {
    let text: String
    let x0: Double
    let y0: Double
    let x1: Double
    let y1: Double
    let conf: Double
}

struct OutPage: Codable {
    let file: String
    let width: Double
    let height: Double
    let lines: [OutLine]
    let error: String?
}

func readOne(_ path: String) -> OutPage {
    let url = URL(fileURLWithPath: path)
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let image = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
        return OutPage(file: path, width: 0, height: 0, lines: [], error: "cannot decode image")
    }
    let w = Double(image.width)
    let h = Double(image.height)
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    // Malay is written in Latin script, so the Latin model covers it; the
    // language list is left to Vision's own default ordering.
    request.usesLanguageCorrection = false
    request.recognitionLanguages = ["ms", "en-US"]
    request.minimumTextHeight = 0.0
    let handler = VNImageRequestHandler(cgImage: image, options: [:])
    do {
        try handler.perform([request])
    } catch {
        return OutPage(file: path, width: w, height: h, lines: [], error: "\(error)")
    }
    var lines: [OutLine] = []
    for observation in (request.results ?? []) {
        guard let best = observation.topCandidates(1).first else { continue }
        // Vision's box is normalised, origin at the bottom-left.
        let box = observation.boundingBox
        let x0 = box.minX * w
        let x1 = box.maxX * w
        let y0 = (1 - box.maxY) * h
        let y1 = (1 - box.minY) * h
        let text = best.string.trimmingCharacters(in: .whitespacesAndNewlines)
        if text.isEmpty { continue }
        lines.append(OutLine(text: text, x0: x0, y0: y0, x1: x1, y1: y1, conf: Double(best.confidence) * 100))
    }
    return OutPage(file: path, width: w, height: h, lines: lines, error: nil)
}

let encoder = JSONEncoder()
var out = ""
for path in CommandLine.arguments.dropFirst() {
    let page = readOne(path)
    guard let data = try? encoder.encode(page),
          let text = String(data: data, encoding: .utf8) else { continue }
    out += text + "\n"
}
FileHandle.standardOutput.write(out.data(using: .utf8)!)
