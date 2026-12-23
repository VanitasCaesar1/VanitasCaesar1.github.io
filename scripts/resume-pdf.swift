// Prints the resume page on A4, the way Safari would, and writes the PDF the site offers.
// With the dev server running:  swift scripts/resume-pdf.swift http://localhost:3000/resume web/public/Chakravarthi_Chintapatla_Resume.pdf
import AppKit
import WebKit

let address = URL(string: CommandLine.arguments[1])!, file = URL(fileURLWithPath: CommandLine.arguments[2])
let mm = 72 / 25.4, sheet = NSSize(width: 595, height: 842)

final class Printer: NSObject, WKNavigationDelegate {
  let view = WKWebView(frame: NSRect(origin: .zero, size: sheet))
  let window = NSWindow(contentRect: NSRect(origin: .zero, size: sheet), styleMask: .borderless, backing: .buffered, defer: false)
  func start() { window.contentView = view; view.navigationDelegate = self; view.load(URLRequest(url: address)) }
  func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
    // The dev server adds its own tools to the page, and they must not end up on paper. Nothing may be split either: it all fits
    // on one sheet, but WebKit makes room for a page break three quarters down, and the line there would sit too low.
    view.evaluateJavaScript("document.head.insertAdjacentHTML('beforeend', '<style>[data-retouche], nextjs-portal { display: none !important } .sheet { display: inline-block; width: 100% }</style>')")
    DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { // the font
      let info = NSPrintInfo(dictionary: [.jobDisposition: NSPrintInfo.JobDisposition.save, .jobSavingURL: file])
      info.paperSize = sheet
      (info.topMargin, info.bottomMargin, info.leftMargin, info.rightMargin) = (9.5 * mm, 9.5 * mm, 14 * mm, 14 * mm)
      let job = view.printOperation(with: info)
      (job.showsPrintPanel, job.showsProgressPanel) = (false, false)
      job.view?.frame = NSRect(origin: .zero, size: sheet)
      job.runModal(for: self.window, delegate: self, didRun: #selector(self.done), contextInfo: nil)
    }
  }
  func webView(_ view: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { fatalError("\(error)") }
  func webView(_ view: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { fatalError("\(error)") }
  @objc func done(_ job: NSPrintOperation, success: Bool, contextInfo: UnsafeMutableRawPointer?) { print(success ? "wrote \(file.path)" : "printing failed"); exit(success ? 0 : 1) }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let printer = Printer()
printer.start()
app.run()
