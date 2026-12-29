#import "AdsBootstrap.h"
#import <stdio.h>
#import <AppTrackingTransparency/AppTrackingTransparency.h>
#import <ExAdsFramework/ExAdsHeader.h>
#import <ExAdsFramework/ExAdsCallBack.h>

@implementation AdsBootstrap

+ (void)startWithApplication:(UIApplication *)application
               launchOptions:(NSDictionary<UIApplicationLaunchOptionsKey, id> *)launchOptions {
    // Per 《iOS SDK接入文档》: enable logs during integration/testing.
    // TODO before App Store submission: set ExAdsNSLogEnable to NO.
    [[ExAdsHeader shareHeader] ExAdsNSLogEnable:NO];
    [[ExAdsHeader shareHeader] ExAdsApplication:application
                didFinishLaunchingWithOptions:launchOptions];
}

+ (void)handleDidBecomeActive {
    // Unconditional stderr marker: NSLog lines never showed in the Xcode
    // console on device, so use fprintf(stderr) which always lands there.
    fprintf(stderr, "[AdsBootstrap] handleDidBecomeActive called\n");
    // The SDK's ExAdsATT never actually presented the system prompt on
    // device (Settings > Privacy > Tracking stayed empty, IDFA all zero),
    // so request ATT directly through the system framework. The SDK call
    // is kept after the system request resolves; once the status is
    // determined the system will not prompt again, so there is no double
    // prompt.
    if (@available(iOS 14, *)) {
        ATTrackingManagerAuthorizationStatus status =
            ATTrackingManager.trackingAuthorizationStatus;
        fprintf(stderr, "[AdsBootstrap] ATT status before request: %ld\n", (long)status);
        if (status == ATTrackingManagerAuthorizationStatusNotDetermined) {
            // Wait briefly so the UI is stable and the app is fully active;
            // requesting too early can silently drop the prompt.
            static BOOL attRequestPending = NO;
            if (attRequestPending) {
                fprintf(stderr, "[AdsBootstrap] ATT request already pending, skip\n");
                return;
            }
            attRequestPending = YES;
            dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(1.0 * NSEC_PER_SEC)),
                           dispatch_get_main_queue(), ^{
                if ([UIApplication sharedApplication].applicationState != UIApplicationStateActive) {
                    fprintf(stderr, "[AdsBootstrap] ATT request skipped, app not active\n");
                    attRequestPending = NO;
                    return;
                }
                fprintf(stderr, "[AdsBootstrap] requesting ATT authorization now\n");
                [ATTrackingManager requestTrackingAuthorizationWithCompletionHandler:
                    ^(ATTrackingManagerAuthorizationStatus newStatus) {
                        attRequestPending = NO;
                        fprintf(stderr, "[AdsBootstrap] ATT authorization status: %ld\n", (long)newStatus);
                        dispatch_async(dispatch_get_main_queue(), ^{
                            [[ExAdsHeader shareHeader] ExAdsATT];
                        });
                    }];
            });
            return;
        }
        fprintf(stderr, "[AdsBootstrap] ATT already determined, status: %ld\n", (long)status);
    }
    [[ExAdsHeader shareHeader] ExAdsATT];
}

+ (BOOL)handleOpenURL:(NSURL *)url
              options:(NSDictionary<UIApplicationOpenURLOptionsKey, id> *)options {
    [[ExAdsHeader shareHeader] ExAdsApplication:[UIApplication sharedApplication]
                                        openURL:url
                                        options:options];
    return YES;
}

@end
