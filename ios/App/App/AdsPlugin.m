#import "AdsPlugin.h"
#import <ExAdsFramework/ExAdsHeader.h>
#import <ExAdsFramework/ExAdsCallBack.h>

// How long the game waits for an ad callback before giving up and
// continuing. Without this, a missing callback (no fill, user closes a
// rewarded video early, SDK hiccup) would leave the game stuck forever:
// the JS promise would never resolve.
static const NSTimeInterval kAdsShowTimeout = 120.0;   // interstitial / rewarded
static const NSTimeInterval kAdsPurchaseTimeout = 180.0; // buy / restore

@interface AdsPlugin ()
@property (nonatomic, strong, nullable) CAPPluginCall *pendingInterstitialCall;
@property (nonatomic, strong, nullable) CAPPluginCall *pendingRewardedCall;
@property (nonatomic, strong, nullable) CAPPluginCall *pendingBuyCall;
@property (nonatomic, strong, nullable) CAPPluginCall *pendingRestoreCall;
@property (nonatomic, assign) BOOL callbacksRegistered;
@end

@implementation AdsPlugin

// CAPBridgedPlugin registration (written out instead of the CAP_PLUGIN
// macro, which declares its own @interface/@implementation and clashes
// with the class extension above).
- (NSString *)identifier { return @"AdsPlugin"; }
- (NSString *)jsName { return @"Ads"; }
- (NSArray<CAPPluginMethod *> *)pluginMethods {
    return @[
        [[CAPPluginMethod alloc] initWithName:@"showInterstitial" returnType:CAPPluginReturnPromise],
        [[CAPPluginMethod alloc] initWithName:@"showRewarded" returnType:CAPPluginReturnPromise],
        [[CAPPluginMethod alloc] initWithName:@"buyRemoveAds" returnType:CAPPluginReturnPromise],
        [[CAPPluginMethod alloc] initWithName:@"restorePurchases" returnType:CAPPluginReturnPromise],
        [[CAPPluginMethod alloc] initWithName:@"setAdFree" returnType:CAPPluginReturnPromise],
    ];
}

- (void)load {
    [self registerCallbacksOnce];
}

/// NbSDK reports results through block properties on a singleton
/// ([ExAdsCallBack shareCallBack]). There is exactly one slot per event,
/// so we register once and route each event to whichever game call is
/// currently waiting. Only one ad / purchase can be in flight at a time;
/// a second concurrent call resolves immediately as not shown / failed.
- (void)registerCallbacksOnce {
    if (self.callbacksRegistered) return;
    self.callbacksRegistered = YES;

    __weak __typeof(self) weakSelf = self;
    ExAdsCallBack *callback = [ExAdsCallBack shareCallBack];

    callback.onInterstitialClose = ^(int actualAdType) {
        [weakSelf resolveInterstitialShown:YES error:nil];
    };
    callback.onInterstitialShowFail = ^(NSString *msg, int actualAdType) {
        [weakSelf resolveInterstitialShown:NO error:msg ?: @"interstitial_failed"];
    };

    // Reward is granted ONLY on onRewardVideoFinish.
    callback.onRewardVideoFinish = ^(int actualAdType) {
        [weakSelf resolveRewarded:YES error:nil];
    };
    callback.onRewardVideoShowFail = ^(NSString *msg, int actualAdType) {
        [weakSelf resolveRewarded:NO error:msg ?: @"rewarded_failed"];
    };
    // Closed before finishing: no reward, but resolve immediately instead
    // of leaving the game waiting for the timeout. (If Finish already
    // resolved, this is a no-op.)
    callback.onRewardVideoClose = ^(int actualAdType) {
        [weakSelf resolveRewarded:NO error:@"rewarded_closed_early"];
    };

    callback.onInAppPurchaseCallBack = ^(BOOL isSuccess, NSString *errorMsg, NSString *info, NSString *transactionID) {
        [weakSelf resolveBuySuccess:isSuccess error:isSuccess ? nil : (errorMsg ?: @"purchase_failed")];
    };
    callback.onRestoreInAppPurchaseCallBack = ^(BOOL success, NSString *message, NSString *productId) {
        [weakSelf resolveRestoreSuccess:success
                             productIds:(success && productId.length > 0) ? @[productId] : @[]
                                  error:success ? nil : (message ?: @"restore_failed")];
    };
}

#pragma mark - Game-facing methods (called from adsBridge.ts)

- (void)showInterstitial:(CAPPluginCall *)call {
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.pendingInterstitialCall != nil) {
            [call resolve:@{@"shown": @NO, @"error": @"interstitial_already_in_flight"}];
            return;
        }
        self.pendingInterstitialCall = call;
        [self armTimeoutForInterstitialCall:call];
        [[ExAdsHeader shareHeader] ExAdsShowInterstitial];
    });
}

- (void)showRewarded:(CAPPluginCall *)call {
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.pendingRewardedCall != nil) {
            [call resolve:@{@"rewarded": @NO, @"error": @"rewarded_already_in_flight"}];
            return;
        }
        self.pendingRewardedCall = call;
        [self armTimeoutForRewardedCall:call];
        [[ExAdsHeader shareHeader] ExAdsShowRewardedVideo];
    });
}

- (void)buyRemoveAds:(CAPPluginCall *)call {
    NSString *productId = call.options[@"productId"];
    if (productId.length == 0) {
        [call resolve:@{@"success": @NO, @"error": @"missing_product_id"}];
        return;
    }
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.pendingBuyCall != nil) {
            [call resolve:@{@"success": @NO, @"error": @"purchase_already_in_flight"}];
            return;
        }
        self.pendingBuyCall = call;
        [self armTimeoutForBuyCall:call];
        [[ExAdsHeader shareHeader] ExAdsLaunchInAppPurchase:productId];
    });
}

- (void)restorePurchases:(CAPPluginCall *)call {
    // NbSDK 1.1.0 restores one product at a time, so the game passes the
    // remove-ads product ID.
    NSString *productId = call.options[@"productId"];
    if (productId.length == 0) {
        [call resolve:@{@"success": @NO, @"productIds": @[], @"error": @"missing_product_id"}];
        return;
    }
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.pendingRestoreCall != nil) {
            [call resolve:@{@"success": @NO, @"productIds": @[], @"error": @"restore_already_in_flight"}];
            return;
        }
        self.pendingRestoreCall = call;
        [self armTimeoutForRestoreCall:call];
        [[ExAdsHeader shareHeader] ExAdsRestoreInAppPurchase:productId];
    });
}

- (void)setAdFree:(CAPPluginCall *)call {
    BOOL adFree = [call.options[@"adFree"] boolValue];
    dispatch_async(dispatch_get_main_queue(), ^{
        if (adFree) {
            [[ExAdsHeader shareHeader] ExAdsSetRemoveAdWithType:ExAdsRemoveTypeAll enable:YES];
        } else {
            [[ExAdsHeader shareHeader] ExAdsCloseRemoveAd];
        }
        [call resolve];
    });
}

#pragma mark - Resolving pending calls (each resolves at most once)

- (void)resolveInterstitialShown:(BOOL)shown error:(nullable NSString *)error {
    dispatch_async(dispatch_get_main_queue(), ^{
        CAPPluginCall *call = self.pendingInterstitialCall;
        if (call == nil) return;
        self.pendingInterstitialCall = nil;
        NSMutableDictionary *result = [@{@"shown": @(shown)} mutableCopy];
        if (error != nil) result[@"error"] = error;
        [call resolve:result];
    });
}

- (void)resolveRewarded:(BOOL)rewarded error:(nullable NSString *)error {
    dispatch_async(dispatch_get_main_queue(), ^{
        CAPPluginCall *call = self.pendingRewardedCall;
        if (call == nil) return;
        self.pendingRewardedCall = nil;
        NSMutableDictionary *result = [@{@"rewarded": @(rewarded)} mutableCopy];
        if (error != nil) result[@"error"] = error;
        [call resolve:result];
    });
}

- (void)resolveBuySuccess:(BOOL)success error:(nullable NSString *)error {
    dispatch_async(dispatch_get_main_queue(), ^{
        CAPPluginCall *call = self.pendingBuyCall;
        if (call == nil) return;
        self.pendingBuyCall = nil;
        NSMutableDictionary *result = [@{@"success": @(success)} mutableCopy];
        if (error != nil) result[@"error"] = error;
        [call resolve:result];
    });
}

- (void)resolveRestoreSuccess:(BOOL)success productIds:(NSArray<NSString *> *)productIds error:(nullable NSString *)error {
    dispatch_async(dispatch_get_main_queue(), ^{
        CAPPluginCall *call = self.pendingRestoreCall;
        if (call == nil) return;
        self.pendingRestoreCall = nil;
        NSMutableDictionary *result = [@{@"success": @(success), @"productIds": productIds ?: @[]} mutableCopy];
        if (error != nil) result[@"error"] = error;
        [call resolve:result];
    });
}

#pragma mark - Timeouts (game must never wait forever on the SDK)

- (void)armTimeoutForInterstitialCall:(CAPPluginCall *)call {
    __weak __typeof(self) weakSelf = self;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(kAdsShowTimeout * NSEC_PER_SEC)),
                   dispatch_get_main_queue(), ^{
        if (weakSelf.pendingInterstitialCall == call) {
            [weakSelf resolveInterstitialShown:NO error:@"interstitial_timeout"];
        }
    });
}

- (void)armTimeoutForRewardedCall:(CAPPluginCall *)call {
    __weak __typeof(self) weakSelf = self;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(kAdsShowTimeout * NSEC_PER_SEC)),
                   dispatch_get_main_queue(), ^{
        if (weakSelf.pendingRewardedCall == call) {
            [weakSelf resolveRewarded:NO error:@"rewarded_timeout"];
        }
    });
}

- (void)armTimeoutForBuyCall:(CAPPluginCall *)call {
    __weak __typeof(self) weakSelf = self;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(kAdsPurchaseTimeout * NSEC_PER_SEC)),
                   dispatch_get_main_queue(), ^{
        if (weakSelf.pendingBuyCall == call) {
            [weakSelf resolveBuySuccess:NO error:@"purchase_timeout"];
        }
    });
}

- (void)armTimeoutForRestoreCall:(CAPPluginCall *)call {
    __weak __typeof(self) weakSelf = self;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(kAdsPurchaseTimeout * NSEC_PER_SEC)),
                   dispatch_get_main_queue(), ^{
        if (weakSelf.pendingRestoreCall == call) {
            [weakSelf resolveRestoreSuccess:NO productIds:@[] error:@"restore_timeout"];
        }
    });
}

@end
