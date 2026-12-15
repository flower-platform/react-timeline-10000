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
     * See `.github/workflows/demo-app-test-and-deploy-gh-pages.yml`. It runs the TAD tests, then publishes to GitHub Pages:
     * * sample app: https://flower-platform.github.io/react-timeline-10000/
     * * storybook: https://flower-platform.github.io/react-timeline-10000/storybook/
     */
    @Scenario()
    feature_SB_storybook() {
    }

    /**
     * 
     */
    @Scenario()
    feature_LL_link_lib() {
    }

}