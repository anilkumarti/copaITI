// Reads the text in page images with macOS's built-in Vision framework (no download, nothing sent anywhere).
// Used by qb-extract.mjs for response sheets whose text is only pictures. English only: Vision cannot read Hindi.
//   swift scripts/qb-ocr.swift page-1.png page-2.png ...   → each page's lines, top to bottom, then a form feed.
import AppKit
import Vision

for path in CommandLine.arguments.dropFirst() {
  defer { print("\u{0C}") }
  guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
  let req = VNRecognizeTextRequest()
  req.recognitionLevel = .accurate
  req.usesLanguageCorrection = false
  req.recognitionLanguages = ["en-US"]
  try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
  let lines = (req.results ?? []).sorted { $0.boundingBox.minY > $1.boundingBox.minY }
  for o in lines { if let t = o.topCandidates(1).first { print(t.string) } }
}
