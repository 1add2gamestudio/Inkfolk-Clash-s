import UIKit
import AVFoundation
import Capacitor

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // NbSDK 广告初始化（内部读 nobody_config.json）
        AdsBootstrap.start(with: application, launchOptions: launchOptions)
        AppDelegate.configureAudioSession()
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { AppDelegate.configureAudioSession() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 3.0) { AppDelegate.configureAudioSession() }
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // ATT 跟踪许可（AdsBootstrap 内部走系统框架请求，只弹一次；
        // scene 生命周期下此回调可能不触发，SceneDelegate 里也调了一次，有防重入）
        AppDelegate.configureAudioSession()
        AdsBootstrap.handleDidBecomeActive()
    }

    /// .playback ignores the hardware silent switch (TikTok-style).
    static func configureAudioSession() {
        let session = AVAudioSession.sharedInstance()
        // Re-activating an already-correct session can interrupt WKWebView
        // WebAudio (music dies ~1s in). Only touch it if category drifted
        // (e.g. ads SDK reset it to .ambient).
        if session.category == .playback {
            NSLog("[AudioSession] already playback, skip")
            return
        }
        do {
            try session.setCategory(.playback, mode: .default, options: [])
            try session.setActive(true)
            NSLog("[AudioSession] category=%@ active ok", session.category.rawValue)
        } catch {
            NSLog("[AudioSession] FAILED %@", String(describing: error))
        }
    }

    func application(_ app: UIApplication,
                     open url: URL,
                     options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // 转发给 NbSDK（广告源回跳处理）
        return AdsBootstrap.handleOpen(url, options: options)
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}
