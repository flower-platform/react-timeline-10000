import { DayTimeUnit, HourTimeUnit, ThirtyMinuteTimeUnit, TimeBarProps, YearTimeUnit, timeBarTestIds } from "@famiprog-foundation/react-gantt";
import { Scenario, render, tad } from "@famiprog-foundation/tests-are-demo";
import { Main } from "../stories/basic/Basic.stories";

const ID = "r9k1_";
const TIME_BAR = ID + timeBarTestIds.timeBar;
const INNER_TOP = ID + timeBarTestIds.timeBarInnerTop;
const INNER_BOTTOM = ID + timeBarTestIds.timeBarInnerBottom;
const ITEM = ID + timeBarTestIds.timeBarItem;
const UNSUPPORTED_SIZE_MESSAGE = ID + timeBarTestIds.unsupportedSizeMessage;

export class TimeBarTad {

    async before() {
        // #region Activation
        render(<Main /*Timeline */ timeBarProps={{}} />);
        // #endregion
        await this.waitForTestId(INNER_BOTTOM);
    }

    /**
     * Re-renders the timeline (displaying 2018-09-20 00:00 -> 2018-09-21 00:00) with the given `timeBarProps`.
     * `render(<></>)` first, to be sure the previous Timeline/TimeBar state is discarded.
     */
    private async renderWithTimeBarProps(timeBarProps: Partial<TimeBarProps>, testIdToWaitFor: string) {
        render(<></>);
        render(<Main timeBarProps={timeBarProps} />);
        await this.waitForTestId(testIdToWaitFor);
    }

    private async waitForTestId(testId: string) {
        await tad.waitForWhile(() => !tad.screenCapturing.queryByTestId(testId));
    }

    private getRowItems(row: HTMLElement): HTMLElement[] {
        return Array.from(row.querySelectorAll<HTMLElement>("[data-testid^='" + ITEM + "_']"));
    }

    private getItemLabel(row: HTMLElement, index: number) {
        return tad.withinCapturing(row).getByTestId(ITEM + "_" + index).textContent;
    }

    /**
     * The `TimeBar` component displays time intervals across two distinct header rows (top and bottom).
     *
     * **Note**: The bottom row **always** has a smaller time unit (interval) than the top row.
     *
     * @img timebar.png
     *
     * ## Activation:
     * Pass `timeBarProps` to the `Timeline`. W/ an empty object, both rows use the default time units (i.e. all available ones).
     *
     * <IncludeSnippetJava src="TimeBarTad.tsx" region="Activation" />
     *
     * ## How the time unit of a row is chosen:
     * Each row has its own list of time units. Each time the displayed interval or the width changes, the **first** time unit from the list that:
     * - is not longer than the displayed interval,
     * - AND has a label at least `topMinLabelSizeInPixels` / `bottomMinLabelSizeInPixels` wide,
     * - AND (bottom row only) is strictly shorter than the time unit chosen for the top row
     *
     * is used. So the list should be ordered from the shortest to the longest time unit.
     * If no time unit fits for either row, `unsupportedSizeMessage` is displayed instead.
     *
     * ## Available Time Units:
     * <IncludeSnippetJava src="../../../src/components/timebar/TimeBar.tsx" region="AvailableTimeUnits" />
     *
     * Each time unit accepts (optionally) in its constructor:
     * - `multiple`: e.g. `new HourTimeUnit({ multiple: 3 })` => segments of 3 hours
     * - `timeFormat`: a [moment format](https://momentjs.com/docs/#/displaying/format/), e.g. `new HourTimeUnit({ timeFormat: "h A" })`
     *
     * ## `timeBarProps`:
     * | Prop | Default | Description |
     * |---|---|---|
     * | `topTimeUnits` | `ALL_TIME_UNITS` | Candidate time units for the top row |
     * | `topMinLabelSizeInPixels` | `60` | Minimum width of a top row interval |
     * | `bottomTimeUnits` | `ALL_TIME_UNITS` | Candidate time units for the bottom row |
     * | `bottomMinLabelSizeInPixels` | `30` | Minimum width of a bottom row interval |
     * | `unsupportedSizeMessage` | the cursor time | Displayed when no time unit fits |
     *
     * ## Customization example:
     * The top row displays the day; the bottom row displays all the 24 hours, w/ a custom format.
     *
     * <IncludeSnippetJava src="TimeBarTad.tsx" region="Customization" />
     */
    @Scenario()
    async _quickInstructions() {
    }

    /**
     * * GIVEN `timeBarProps={{}}` (i.e. default time units)
     * * THEN both the top and the bottom rows are displayed
     * * AND1 the bottom row has more (i.e. smaller) intervals than the top row
     * * AND2 the intervals of each row cover the whole width of the time bar
     */
    @Scenario()
    async whenDefaultTimeBarProps() {
        tad.ref("GIVEN");
        // already rendered by before()

        tad.ref("THEN");
        const top = tad.screenCapturing.getByTestId(INNER_TOP);
        const bottom = tad.screenCapturing.getByTestId(INNER_BOTTOM);
        await tad.assertWaitable.exists(top);
        await tad.assertWaitable.exists(bottom);

        tad.ref("AND1");
        const topItems = this.getRowItems(top);
        const bottomItems = this.getRowItems(bottom);
        await tad.assertWaitable.isTrue(topItems.length > 0);
        await tad.assertWaitable.isTrue(bottomItems.length > topItems.length);

        tad.ref("AND2");
        const timeBarWidth = tad.screenCapturing.getByTestId(TIME_BAR).getBoundingClientRect().width;
        const sumWidths = (items: HTMLElement[]) => items.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0);
        await tad.assertWaitable.approximately(sumWidths(topItems), timeBarWidth, 1);
        await tad.assertWaitable.approximately(sumWidths(bottomItems), timeBarWidth, 1);
    }

    /**
     * * GIVEN `topTimeUnits = [DayTimeUnit]` AND `bottomTimeUnits = [HourTimeUnit w/ timeFormat "H"]`
     * * THEN the top row displays one interval, the day, w/ the default format of `DayTimeUnit`
     * * AND the bottom row displays the 24 hours, w/ the custom format
     */
    @Scenario()
    async whenCustomTimeUnitsAndFormat() {
        tad.ref("GIVEN");
        // #region Customization
        const timeBarProps = {
            topTimeUnits: [new DayTimeUnit()],
            bottomTimeUnits: [new HourTimeUnit({ timeFormat: "H" })],
            // the default (30px) might be too big for 24 intervals on a narrow screen
            bottomMinLabelSizeInPixels: 1
        };
        // #endregion
        await this.renderWithTimeBarProps(timeBarProps, INNER_BOTTOM);

        tad.ref("THEN");
        const top = tad.screenCapturing.getByTestId(INNER_TOP);
        await tad.assertWaitable.equal(this.getItemLabel(top, 0), "Thu, 20");

        tad.ref("AND");
        const bottom = tad.screenCapturing.getByTestId(INNER_BOTTOM);
        await tad.assertWaitable.equal(this.getItemLabel(bottom, 0), "0");
        await tad.assertWaitable.equal(this.getItemLabel(bottom, 1), "1");
        await tad.assertWaitable.equal(this.getItemLabel(bottom, 23), "23");
    }

    /**
     * * GIVEN `topTimeUnits = [HourTimeUnit]` AND `bottomTimeUnits = [HourTimeUnit, ThirtyMinuteTimeUnit]`
     * * THEN the top row uses hours
     * * AND the bottom row skips `HourTimeUnit` (not smaller than the top one) and uses `ThirtyMinuteTimeUnit`
     */
    @Scenario()
    async whenBottomTimeUnitIsNotSmallerThanTopTimeUnit() {
        tad.ref("GIVEN");
        await this.renderWithTimeBarProps({
            topTimeUnits: [new HourTimeUnit()],
            topMinLabelSizeInPixels: 1,
            bottomTimeUnits: [new HourTimeUnit(), new ThirtyMinuteTimeUnit()],
            bottomMinLabelSizeInPixels: 1
        }, INNER_BOTTOM);

        tad.ref("THEN");
        const top = tad.screenCapturing.getByTestId(INNER_TOP);
        await tad.assertWaitable.equal(this.getItemLabel(top, 0), "00");
        await tad.assertWaitable.equal(this.getItemLabel(top, 1), "01");

        tad.ref("AND");
        const bottom = tad.screenCapturing.getByTestId(INNER_BOTTOM);
        await tad.assertWaitable.equal(this.getItemLabel(bottom, 0), "00");
        await tad.assertWaitable.equal(this.getItemLabel(bottom, 1), "30");
        await tad.assertWaitable.equal(this.getItemLabel(bottom, 2), "00");
    }

    /**
     * * GIVEN only time units bigger than the displayed interval (i.e. `YearTimeUnit` for an interval of 1 day) AND a custom `unsupportedSizeMessage`
     * * THEN no row is displayed
     * * AND the custom message is displayed
     */
    @Scenario()
    async whenNoTimeUnitFits() {
        tad.ref("GIVEN");
        const message = "Custom unsupported size message";
        await this.renderWithTimeBarProps({
            topTimeUnits: [new YearTimeUnit()],
            bottomTimeUnits: [new YearTimeUnit()],
            unsupportedSizeMessage: message
        }, UNSUPPORTED_SIZE_MESSAGE);

        tad.ref("THEN");
        await tad.assertWaitable.notExists(tad.screenCapturing.queryByTestId(INNER_TOP));
        await tad.assertWaitable.notExists(tad.screenCapturing.queryByTestId(INNER_BOTTOM));

        tad.ref("AND");
        await tad.assertWaitable.equal(tad.screenCapturing.getByTestId(UNSUPPORTED_SIZE_MESSAGE).textContent, message);
    }
}
