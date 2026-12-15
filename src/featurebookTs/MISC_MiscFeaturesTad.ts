import { Scenario } from "@famiprog-foundation/tests-are-demo";

export class MISC_MiscFeaturesTad {
    
    /**
     * This lib has a lot of stuff built around storybook. Doc and demo.
     * 
     * ```sh
     * # in demo
     * yarn storybook
     * ```
     * 
     * Some of the demos are also used by TAD during tests.
     * 
     * There is a GitHub Actions script to publish the storybook & sample app on each push.
     */
    @Scenario()
    feature_SB_storybook() {
    }

    @Scenario()
    feature_LL_link_lib() {
    }

}