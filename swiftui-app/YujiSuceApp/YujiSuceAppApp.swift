import SwiftUI

@main
struct YujiSuceApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .windowStyle(.automatic)
        .commands {
            CommandGroup(replacing: .newItem) { }
            
            CommandMenu("预测") {
                Button("开始新预测") {
                    NotificationCenter.default.post(name: Notification.Name("NewPrediction"), object: nil)
                }
                .keyboardShortcut("n", modifiers: .command)
            }
        }
    }
}
