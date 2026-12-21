> **@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#21** **@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#28** 
>
> propose one or 2 tests, format GWT. I want to read the GWT narrative. Optimize for concision. This text is read by me (human) and other humans. So short, concise, demonstrative.
>
> **File refs**
>
> *@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#21*
> ```
>     feature_MS_multiple_selection() {
> ```
> *@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#28*
> ```
>     feature_CA_composed_actions() {
> ```

> write files; no logic but w/ such comments

> @/home/poweruser/git/react-timeline-10000/demo-app/src/testsAreDemo/CM_ContextMenuTestsAreDemo.tsx  here the GWT comments; inspiration and crosss reference cf. /mnt/d/data/git-repos/famiprog/famiprog-runtime-browser/packages/runtime-browser/test
>
> cross ref like
>
> new ESW_EsbuildWasmTad().feature_M_main();  
>         testedBy<typeof test_feature_M_main_e2e>();
>
> but here the tests are like **@/home/poweruser/git/react-timeline-10000/demo-app/src/testsAreDemo/CM_ContextMenuTestsAreDemo.tsx#10**
>
> **File refs**
>
> *@/home/poweruser/git/react-timeline-10000/demo-app/src/testsAreDemo/CM_ContextMenuTestsAreDemo.tsx#10*
> ```
>     feature_MS_multiple_selection() {
> ```

> **@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#30**  add the type; in "dummy" mode; to obtain ctrl + click navigation|
>
> **@/home/poweruser/git/react-timeline-10000/demo-app/src/testsAreDemo/CM_ContextMenuTestsAreDemo.tsx#9**  don't use generic stuff; you'll reuse this storybook @/home/poweruser/git/react-timeline-10000/demo-app/src/stories/contextMenuStandalone/ContextMenuStandalone.stories.tsx ; so use the terminology there.
>
> **File refs**
>
> *@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#30*
> ```
>         // testedBy CM_ContextMenuTestsAreDemo.feature_CA_composed_actions()
> ```
> *@/home/poweruser/git/react-timeline-10000/demo-app/src/testsAreDemo/CM_ContextMenuTestsAreDemo.tsx#9*
> ```
>      * * GIVEN1 items A, B, C, D; A is selected
> ```

> now implement and run tests

> this test will also be ran by GitHub Actions, right?

> **@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#3**  i have ts error
>
> **File refs**
>
> *@/home/poweruser/git/react-timeline-10000/src/featurebookTs/CM_ContextMenuTad.ts#3*
> ```
> import { testedBy } from "./dummyTadAnnotations";
> ```

