import { Scenario } from "@famiprog-foundation/tests-are-demo";
import type { CM_ContextMenuTestsAreDemo } from "../../demo-app/src/testsAreDemo/CM_ContextMenuTestsAreDemo";
import { testedBy } from "./dummyTadAnnotations";

export class CM_ContextMenuTad {
    
    /**
     * There are a few steps needed to attach the CM logic to any component (list, table, etc).
     * 
     * The lib has some logic: utility functions, context menu component. The host component has also some responsibilities
     * (e.g. store the selection cf. its technology: React state, Redux, etc.).
     * 
     * Demo for attaching to a simple list component (not from an UI lib; plain React & CSS):
     * 
     * @img image.png
     * 
     * * [Doc](https://flower-platform.github.io/react-timeline-10000/storybook/?path=/docs/features-context-menu-standalone-doc--docs)
     * * [Storybook](https://flower-platform.github.io/react-timeline-10000/storybook/?path=/story/features-context-menu-standalone--simple-list)
     */
    @Scenario()
    feature_ATT_attach_to_user_component() {
    }

    /**
     * @img image.png
     */
    @Scenario()
    feature_MS_multiple_selection() {
        testedBy<typeof CM_ContextMenuTestsAreDemo.prototype.feature_MS_multiple_selection>();
    }

    /**
     * Composed actions a.k.a. sub menus.
     * 
     * @img image.png
     */
    @Scenario()
    feature_CA_composed_actions() {
        testedBy<typeof CM_ContextMenuTestsAreDemo.prototype.feature_CA_composed_actions>();
    }

}