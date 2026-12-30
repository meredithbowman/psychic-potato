// Use macOS Vision locally. Always review quantities against the original image.
import Foundation
import Vision
import ImageIO

guard CommandLine.arguments.count == 2 else { exit(2) }
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.usesLanguageCorrection = false
request.recognitionLanguages = ["en-US"]
do {
    try VNImageRequestHandler(url: url, options: [:]).perform([request])
    for observation in request.results ?? [] {
        if let first = observation.topCandidates(1).first {
            print(first.string)
        }
    }
} catch { exit(1) }
