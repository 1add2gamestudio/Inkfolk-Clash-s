#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/// Thin Objective-C wrapper around NbSDK (ExAdsFramework) startup calls.
/// AppDelegate.swift talks to this class (predictable Swift names) instead of
/// calling the SDK's Objective-C API directly from Swift.
@interface AdsBootstrap : NSObject

/// Call from application(_:didFinishLaunchingWithOptions:).
+ (void)startWithApplication:(UIApplication *)application
               launchOptions:(nullable NSDictionary<UIApplicationLaunchOptionsKey, id> *)launchOptions;

/// Call from applicationDidBecomeActive(_:) — requests ATT via the system
/// framework (the SDK call alone never presented the prompt), then notifies the SDK.
+ (void)handleDidBecomeActive;

/// Call from application(_:open:options:) — forwards the URL to the SDK (Facebook etc.).
+ (BOOL)handleOpenURL:(NSURL *)url
              options:(NSDictionary<UIApplicationOpenURLOptionsKey, id> *)options;

@end

NS_ASSUME_NONNULL_END
