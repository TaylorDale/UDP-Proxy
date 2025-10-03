
#ifdef RCT_NEW_ARCH_ENABLED
#import "RNProxySpec.h"

@interface Proxy : NSObject <NativeProxySpec>
#else
#import <React/RCTBridgeModule.h>

@interface Proxy : NSObject <RCTBridgeModule>
#endif

@end
