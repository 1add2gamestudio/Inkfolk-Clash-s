#import <Foundation/Foundation.h>
#import <Capacitor/Capacitor.h>

NS_ASSUME_NONNULL_BEGIN

/// Capacitor plugin "Ads": the bridge between the web game code
/// (src/game/adsBridge.ts) and the NbSDK (ExAdsFramework) Objective-C API.
///
/// The game only ever calls the five methods declared in AdsPlugin.m via
/// pluginMethods. Everything NbSDK-specific (callbacks, timeouts,
/// ad-free flag, IAP) stays on this native side.
@interface AdsPlugin : CAPPlugin <CAPBridgedPlugin>
@end

NS_ASSUME_NONNULL_END
