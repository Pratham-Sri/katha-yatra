// swift-tools-version: 5.9
import PackageDescription
import AppleProductTypes

let package = Package(
    name: "KathaYatra",
    platforms: [.iOS(.v16)],
    products: [.iOSApplication(name: "KathaYatra", targets: ["AppModule"],
        bundleIdentifier: "example.kathayatra.prototype", teamIdentifier: "",
        displayVersion: "0.1", bundleVersion: "1", appIcon: .placeholder(icon: .book),
        accentColor: .presetColor(.indigo), supportedDeviceFamilies: [.phone, .pad],
        supportedInterfaceOrientations: [.portrait, .portraitUpsideDown, .landscapeLeft, .landscapeRight])],
    targets: [.executableTarget(name: "AppModule", path: ".", resources: [.copy("Resources")])]
)

