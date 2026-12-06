import SwiftUI
import WebKit
import AVFoundation
import UserNotifications

@main
struct KathaYatraApp: App {
    var body: some Scene {
        WindowGroup { LearningLibrary() }
    }
}

struct LearningLibrary: UIViewRepresentable {
    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        let narrator = AVSpeechSynthesizer()

        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true else { return }
            if message.name == "readingReminder" {
                configureReminder(message)
                return
            }
            if message.name == "shareReading" {
                guard let web = message.webView,
                      let body = message.body as? [String: String],
                      let value = body["content"], value.utf8.count < 4_000_000,
                      var host = web.window?.rootViewController else { return }
                let url: URL
                let data: Data
                if body["kind"] == "calendar" {
                    url = FileManager.default.temporaryDirectory.appendingPathComponent("KathaYatra-reading.ics")
                    data = Data(value.utf8)
                } else {
                    guard body["kind"] == "picture", let bytes = Data(base64Encoded: value) else { return }
                    url = FileManager.default.temporaryDirectory.appendingPathComponent("KathaYatra-reading.png")
                    data = bytes
                }
                do { try data.write(to: url, options: .atomic) } catch { return }
                while let next = host.presentedViewController { host = next }
                let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
                sheet.popoverPresentationController?.sourceView = web
                sheet.popoverPresentationController?.sourceRect = CGRect(x: web.bounds.midX, y: web.bounds.midY, width: 1, height: 1)
                host.present(sheet, animated: true)
                return
            }
            narrator.stopSpeaking(at: .immediate)
            guard let body = message.body as? [String: String], let text = body["text"], !text.isEmpty else { return }
            let utterance = AVSpeechUtterance(string: text)
            utterance.voice = AVSpeechSynthesisVoice(language: body["lang"] ?? "en-IN")
            narrator.speak(utterance)
        }

        private func configureReminder(_ message: WKScriptMessage) {
            let center = UNUserNotificationCenter.current()
            let identifier = "kathayatra.dailyReading"
            let web = message.webView
            func reply(_ text: String) {
                DispatchQueue.main.async {
                    web?.callAsyncJavaScript("const n=document.getElementById('transfer-status'); if(n)n.textContent=status",
                                             arguments: ["status": text], in: nil, contentWorld: .page,
                                             completionHandler: nil)
                }
            }
            guard let body = message.body as? [String: String] else { return }
            if body["action"] == "off" {
                center.removePendingNotificationRequests(withIdentifiers: [identifier])
                reply("Daily reading reminder turned off.")
                return
            }
            let parts = (body["time"] ?? "").split(separator: ":").compactMap { Int($0) }
            guard parts.count == 2, (0..<24).contains(parts[0]), (0..<60).contains(parts[1]) else { return }
            center.requestAuthorization(options: [.alert, .sound]) { granted, _ in
                guard granted else { reply("Allow notifications in iPhone Settings to enable a reminder."); return }
                let content = UNMutableNotificationContent()
                content.title = "KathaYatra"
                content.body = "Your next reading is ready in the library."
                let time = DateComponents(hour: parts[0], minute: parts[1])
                let trigger = UNCalendarNotificationTrigger(dateMatching: time, repeats: true)
                center.add(UNNotificationRequest(identifier: identifier, content: content, trigger: trigger)) { error in
                    reply(error == nil ? "Daily reading reminder scheduled." : "The reminder could not be scheduled.")
                }
            }
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
            if url.isFileURL { decisionHandler(.allow); return }
            if navigationAction.navigationType == .linkActivated && url.scheme == "https" {
                UIApplication.shared.open(url)
            }
            decisionHandler(.cancel)
        }
    }

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator, name: "narrate")
        config.userContentController.add(context.coordinator, name: "shareReading")
        config.userContentController.add(context.coordinator, name: "readingReminder")
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        if let page = Bundle.module.url(forResource: "KathaYatra", withExtension: "html", subdirectory: "Resources") {
            web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        }
        return web
    }

    func updateUIView(_ view: WKWebView, context: Context) {}
    static func dismantleUIView(_ view: WKWebView, coordinator: Coordinator) {
        coordinator.narrator.stopSpeaking(at: .immediate)
        view.configuration.userContentController.removeScriptMessageHandler(forName: "narrate")
        view.configuration.userContentController.removeScriptMessageHandler(forName: "shareReading")
        view.configuration.userContentController.removeScriptMessageHandler(forName: "readingReminder")
    }
}

