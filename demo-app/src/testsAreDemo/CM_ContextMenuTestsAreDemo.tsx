import { contextMenuTestIds } from "@famiprog-foundation/react-gantt";
import { Scenario, render, tad } from "@famiprog-foundation/tests-are-demo";
import { CM_ContextMenuTad } from "../../../src/featurebookTs/CM_ContextMenuTad";
import { SimpleList, contextMenuStandaloneStoryTestids as storyTestids } from "../stories/contextMenuStandalone/ContextMenuStandalone.stories";
import { simpleListTestids } from "../stories/contextMenuStandalone/SimpleListWithContextMenu";
import { rightClick } from "./testUtils";

const BUY_MILK = 0;
const WALK_THE_DOG = 1;
const WRITE_THE_REPORT = 2;

/**
 * Uses the story `SimpleList` (`ContextMenuStandalone.stories.tsx`).
 */
export class CM_ContextMenuTestsAreDemo {

    async before() {
        render(<></>);
        render(<SimpleList />);
    }

    /**
     * ## GWT
     *
     * * GIVEN1 "Buy milk" is selected
     * * WHEN1 CTRL + click on "Write the report", then right click on "Buy milk"
     * * THEN1 Selected: 1, 3 (the right click didn't change it)
     * * THEN2 the menu acts on both: "Toggle done (2 items)", "Delete (2 items)"; "Show details (only for 1 item)" is disabled
     * ---
     * * WHEN2 click on "Buy milk", then SHIFT + click on "Write the report"
     * * THEN3 Selected: 1, 2, 3
     */
    @Scenario()
    async feature_MS_multiple_selection() {
        new CM_ContextMenuTad().feature_MS_multiple_selection();

        tad.ref("GIVEN1");
        await tad.userEventWaitable.click(this.item(BUY_MILK));

        tad.ref("WHEN1");
        await tad.userEventWaitable.click(this.item(WRITE_THE_REPORT), { ctrlKey: true });
        rightClick(this.item(BUY_MILK));

        tad.ref("THEN1");
        await this.assertSelected("1, 3");

        tad.ref("THEN2");
        await tad.assertWaitable.exists(this.menuEntry("Toggle done (2 items)"));
        await tad.assertWaitable.exists(this.menuEntry("Delete (2 items)"));
        await tad.assertWaitable.include(this.menuEntry("Show details (only for 1 item)").className, "disabled");

        tad.ref("WHEN2");
        await tad.userEventWaitable.click(this.item(BUY_MILK));
        await tad.userEventWaitable.click(this.item(WRITE_THE_REPORT), { shiftKey: true });

        tad.ref("THEN3");
        await this.assertSelected("1, 2, 3");
    }

    /**
     * ## GWT
     *
     * * GIVEN1 "Buy milk" is selected
     * * WHEN1 right click on it
     * * THEN1 the menu has "Set priority", collapsed
     * * WHEN2 click on "Set priority"
     * * THEN2 "High (1 item)", "Normal (1 item)", "Low (1 item)" appear indented below it; the menu stays open
     * * WHEN3 click on "High (1 item)"
     * * THEN3 Last action: "Set priority High: Buy milk"
     * ---
     * * GIVEN2 "Buy milk" and "Walk the dog" are selected => from the group "Share", only "by email" is visible
     * * WHEN4 right click on "Buy milk"
     * * THEN4 the menu has "Share by email", and no group "Share" (cf. `delegateIfSingleChild`)
     */
    @Scenario()
    async feature_CA_composed_actions() {
        new CM_ContextMenuTad().feature_CA_composed_actions();

        tad.ref("GIVEN1");
        await tad.userEventWaitable.click(this.item(BUY_MILK));

        tad.ref("WHEN1");
        rightClick(this.item(BUY_MILK));

        tad.ref("THEN1");
        const priority = this.menuItemByKey("priority");
        await tad.assertWaitable.exists(priority);
        await tad.assertWaitable.notExists(this.queryMenuItemByKey("priority_high"));

        tad.ref("WHEN2");
        await tad.userEventWaitable.click(priority);

        tad.ref("THEN2");
        for (const [key, label] of [["high", "High (1 item)"], ["normal", "Normal (1 item)"], ["low", "Low (1 item)"]]) {
            await tad.assertWaitable.equal(this.menuItemByKey("priority_" + key).textContent, label);
        }
        await tad.assertWaitable.notEqual(this.menuItemByKey("priority_high").style.paddingLeft, "");

        tad.ref("WHEN3");
        await tad.userEventWaitable.click(this.menuItemByKey("priority_high"));

        tad.ref("THEN3");
        await tad.assertWaitable.equal(tad.screenCapturing.getByTestId(storyTestids.lastActionSpan).textContent, "Set priority High: Buy milk");

        tad.ref("GIVEN2");
        await tad.userEventWaitable.click(this.item(WALK_THE_DOG), { ctrlKey: true });

        tad.ref("WHEN4");
        rightClick(this.item(BUY_MILK));

        tad.ref("THEN4");
        await tad.assertWaitable.equal(this.menuItemByKey("share_email").textContent, "Share by email");
        await tad.assertWaitable.notExists(this.queryMenuItemByKey("share"));
    }

    protected item(index: number) {
        return tad.screenCapturing.getByTestId(simpleListTestids.item + "_" + index);
    }

    protected popup() {
        return tad.screenCapturing.getByTestId(contextMenuTestIds.popup);
    }

    /**
     * For the actions w/o `key`.
     */
    protected menuEntry(label: string) {
        return tad.withinCapturing(this.popup()).getByText(label).closest<HTMLElement>(".item")!;
    }

    protected menuItemByKey(key: string) {
        return tad.withinCapturing(this.popup()).getByTestId(contextMenuTestIds.menuItem + "_" + key);
    }

    protected queryMenuItemByKey(key: string) {
        return tad.withinCapturing(this.popup()).queryByTestId(contextMenuTestIds.menuItem + "_" + key);
    }

    protected async assertSelected(expected: string) {
        await tad.assertWaitable.equal(tad.screenCapturing.getByTestId(storyTestids.selectedItemsSpan).textContent, expected);
    }
}
