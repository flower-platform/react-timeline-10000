import { BackgroundLayer, DayTimeUnit, HourTimeUnit, MinuteTimeUnit, SecondTimeUnit, Timeline, timeBarTestIds } from "@famiprog-foundation/react-gantt";
import { Scenario, render, tad } from "@famiprog-foundation/tests-are-demo";
import React from "react";
import { timelineTestids } from "../../../src/timeline";
import { Main } from "../stories/basic/Basic.stories";
import { d } from "../stories/sampleData";

const ID = "r9k1_";
const TIME_BAR = ID + timeBarTestIds.timeBar;
const INNER_TOP = ID + timeBarTestIds.timeBarInnerTop;
const INNER_BOTTOM = ID + timeBarTestIds.timeBarInnerBottom;
const UNSUPPORTED_SIZE_MESSAGE = ID + timeBarTestIds.unsupportedSizeMessage;

const START_DATE = d('2018-09-20');
const THIRTY_MINUTES = 30 * 60 * 1000;

export class TimeBarTad {

    async before() {
        render(<Main timeBarProps={{}} />);
        await this.waitForTestId(INNER_BOTTOM);
    }

    /**
     * Re-renders the timeline (by default displaying 2018-09-20 00:00 -> 2018-09-21 00:00) with the given props.
     * `render(<></>)` first, to be sure the previous Timeline/TimeBar state is discarded.
     */
    private async renderTimeline(props: Partial<React.ComponentProps<typeof Timeline>>, testIdToWaitFor: string) {
        render(<></>);
        render(<Main {...props} />);
        await this.waitForTestId(testIdToWaitFor);
    }

    private async waitForTestId(testId: string) {
        await tad.waitForWhile(() => !tad.screenCapturing.queryByTestId(testId));
    }

    private getRowItems(rowTestId: string): HTMLElement[] {
        const row = tad.screenCapturing.getByTestId(rowTestId);
        return Array.from(row.querySelectorAll<HTMLElement>("[data-testid^='" + rowTestId + "_" + timeBarTestIds.timeBarItem + "_']"));
    }

    private getItemLabel(rowTestId: string, index: number) {
        return tad.screenCapturing.getByTestId(rowTestId + "_" + timeBarTestIds.timeBarItem + "_" + index).textContent;
    }

    /**
     * The `TimeBar` component displays time intervals across two distinct header rows (top and bottom).
     * The top row gives the context (i.e. its labels contain the date, e.g. `20 Sep 2018, 04:00`), and the bottom row the detail (e.g. the hours).
     *
     * **Note**: The bottom row **always** has a smaller time unit (interval) than the top row.
     *
     * @img timebar.png
     *
     * ## Activation:
     * Pass `timeBarProps` to the `Timeline`. W/ an empty object, the default time units are used.
     * If `timeBarProps` is `undefined`, the old `Timebar` is used.
     *
     * ```tsx
     * <Timeline startDate={...} endDate={...} groups={...} items={...} timeBarProps={{}} />
     * ```
     *
     * ## How the time unit of a row is chosen:
     * Each row has its own list of time units. Each time the displayed interval or the width changes, the **first** time unit from the list that:
     * - is not longer than the displayed interval,
     * - AND has a segment at least `topMinLabelSizeInPixels` / `bottomMinLabelSizeInPixels` wide,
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
     * The default time units of the top row are the same, but w/ formats that contain the date:
     * <IncludeSnippetJava src="../../../src/components/timebar/TimeBar.tsx" region="DefaultTopTimeUnits" />
     *
     * ## `timeBarProps`:
     * | Prop | Default | Description |
     * |---|---|---|
     * | `topTimeUnits` | `DEFAULT_TOP_TIME_UNITS` | Candidate time units for the top row |
     * | `topMinLabelSizeInPixels` | `130` | Minimum width of a top row interval |
     * | `bottomTimeUnits` | `ALL_TIME_UNITS` | Candidate time units for the bottom row |
     * | `bottomMinLabelSizeInPixels` | `30` | Minimum width of a bottom row interval |
     * | `unsupportedSizeMessage` | "Time scale unavailable for current view size" | Displayed when no time unit fits |
     *
     * The cursor time (cf. `Timeline.showCursorTime`) is displayed only when no time unit fits (instead of `unsupportedSizeMessage`).
     * Like the old `Timebar`, the selected ranges are highlighted, and the bottom row gives the lines of `BackgroundLayer.verticalGrid`.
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
     * * GIVEN `timeBarProps={{}}` (i.e. default time units) AND an interval of 1 day
     * * THEN both the top and the bottom rows are displayed
     * * AND1 the top row displays the date and the hour
     * * AND2 the bottom row has more (i.e. smaller) intervals than the top row
     * * AND3 the intervals of each row cover the whole width of the time bar
     */
    @Scenario()
    async whenDefaultTimeBarProps() {
        tad.ref("GIVEN");
        // already rendered by before()

        tad.ref("THEN");
        await tad.assertWaitable.exists(tad.screenCapturing.getByTestId(INNER_TOP));
        await tad.assertWaitable.exists(tad.screenCapturing.getByTestId(INNER_BOTTOM));

        tad.ref("AND1");
        await tad.assertWaitable.include(this.getItemLabel(INNER_TOP, 0), "20 Sep 2018, 00:00");

        tad.ref("AND2");
        const topItems = this.getRowItems(INNER_TOP);
        const bottomItems = this.getRowItems(INNER_BOTTOM);
        await tad.assertWaitable.isTrue(topItems.length > 0);
        await tad.assertWaitable.isTrue(bottomItems.length > topItems.length);

        tad.ref("AND3");
        const timeBarWidth = tad.screenCapturing.getByTestId(TIME_BAR).getBoundingClientRect().width;
        const sumWidths = (items: HTMLElement[]) => items.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0);
        await tad.assertWaitable.approximately(sumWidths(topItems), timeBarWidth, 1);
        await tad.assertWaitable.approximately(sumWidths(bottomItems), timeBarWidth, 1);
    }

    /**
     * * GIVEN `timeBarProps={{}}` (i.e. default time units)
     * * WHEN zooming so that a 30 minutes segment is ~40px wide (i.e. 15 minutes is too small, but 1 hour is not needed)
     * * THEN the bottom row uses the intermediate step of 30 minutes
     * * AND the top row displays the date and the hour, every 2 hours (i.e. the 1st time unit >= 130px)
     */
    @Scenario()
    async whenZoomingThenIntermediateStepOf30Minutes() {
        tad.ref("GIVEN");
        const width = tad.screenCapturing.getByTestId(TIME_BAR).getBoundingClientRect().width;

        tad.ref("WHEN");
        const numberOfSegments = Math.round(width / 40);
        await this.renderTimeline({ timeBarProps: {}, startDate: START_DATE, endDate: START_DATE + numberOfSegments * THIRTY_MINUTES }, INNER_BOTTOM);

        tad.ref("THEN");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 0), "00");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 1), "30");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 2), "00");

        tad.ref("AND");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_TOP, 0), "20 Sep 2018, 00:00");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_TOP, 1), "20 Sep 2018, 02:00");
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
        await this.renderTimeline({ timeBarProps }, INNER_BOTTOM);

        tad.ref("THEN");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_TOP, 0), "Thu, 20");

        tad.ref("AND");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 0), "0");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 1), "1");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 23), "23");
    }

    /**
     * * GIVEN `topTimeUnits = [HourTimeUnit]` AND `bottomTimeUnits = [HourTimeUnit, MinuteTimeUnit w/ multiple 30]`
     * * THEN the top row uses hours
     * * AND the bottom row skips `HourTimeUnit` (not smaller than the top one) and uses 30 minutes
     */
    @Scenario()
    async whenBottomTimeUnitIsNotSmallerThanTopTimeUnit() {
        tad.ref("GIVEN");
        await this.renderTimeline({
            timeBarProps: {
                topTimeUnits: [new HourTimeUnit()],
                topMinLabelSizeInPixels: 1,
                bottomTimeUnits: [new HourTimeUnit(), new MinuteTimeUnit({ multiple: 30 })],
                bottomMinLabelSizeInPixels: 1
            }
        }, INNER_BOTTOM);

        tad.ref("THEN");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_TOP, 0), "00");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_TOP, 1), "01");

        tad.ref("AND");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 0), "00");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 1), "30");
        await tad.assertWaitable.equal(this.getItemLabel(INNER_BOTTOM, 2), "00");
    }

    /**
     * * GIVEN only time units too small to be readable (i.e. `SecondTimeUnit` for an interval of 1 day) AND a custom `unsupportedSizeMessage`
     * * THEN no row is displayed
     * * AND the custom message is displayed
     */
    @Scenario()
    async whenNoTimeUnitFits() {
        tad.ref("GIVEN");
        const message = "Custom unsupported size message";
        await this.renderTimeline({
            timeBarProps: {
                topTimeUnits: [new SecondTimeUnit()],
                bottomTimeUnits: [new SecondTimeUnit()],
                unsupportedSizeMessage: message
            }
        }, UNSUPPORTED_SIZE_MESSAGE);

        tad.ref("THEN");
        await tad.assertWaitable.notExists(tad.screenCapturing.queryByTestId(INNER_TOP));
        await tad.assertWaitable.notExists(tad.screenCapturing.queryByTestId(INNER_BOTTOM));

        tad.ref("AND");
        await tad.assertWaitable.equal(tad.screenCapturing.getByTestId(UNSUPPORTED_SIZE_MESSAGE).textContent, message);
    }

    /**
     * * GIVEN only time units too small to be readable
     * * WHEN the mouse moves over the gantt
     * * THEN the cursor time is displayed instead of the unsupported size message
     */
    @Scenario()
    async whenNoTimeUnitFitsAndMouseMoves() {
        tad.ref("GIVEN");
        await this.renderTimeline({ timeBarProps: { topTimeUnits: [new SecondTimeUnit()], bottomTimeUnits: [new SecondTimeUnit()] } }, UNSUPPORTED_SIZE_MESSAGE);
        const message = tad.screenCapturing.getByTestId(UNSUPPORTED_SIZE_MESSAGE).textContent;

        tad.ref("WHEN");
        const row = tad.screenCapturing.getByTestId(ID + timelineTestids.row + "_0");
        const rect = row.getBoundingClientRect();
        await tad.fireEventWaitable.mouseMove(row, { clientX: Math.round(rect.x + rect.width / 2), clientY: Math.round(rect.y + rect.height / 2) });

        tad.ref("THEN");
        await tad.assertWaitable.include(tad.screenCapturing.getByTestId(UNSUPPORTED_SIZE_MESSAGE).textContent, "20 Sep 2018");
        await tad.assertWaitable.notEqual(tad.screenCapturing.getByTestId(UNSUPPORTED_SIZE_MESSAGE).textContent, message);
    }

    /**
     * * GIVEN a start date that cuts the 1st segment of the top row to a few pixels (i.e. 05:50, w/ segments of hours)
     * * THEN the label of the 1st segment is clipped (w/ ellipsis), so it doesn't overlap the 2nd segment
     * * AND the full label is available as tooltip
     */
    @Scenario()
    async whenFirstSegmentIsTooSmallForItsLabel() {
        tad.ref("GIVEN");
        const startDate = START_DATE + 5 * 60 * 60 * 1000 + 50 * 60 * 1000;
        await this.renderTimeline({ timeBarProps: {}, startDate, endDate: startDate + 24 * 60 * 60 * 1000 }, INNER_TOP);

        tad.ref("THEN");
        const [first, second] = this.getRowItems(INNER_TOP);
        await tad.assertWaitable.isTrue(first.scrollWidth > first.clientWidth);
        await tad.assertWaitable.equal(getComputedStyle(first).overflow, "hidden");
        await tad.assertWaitable.equal(getComputedStyle(first).textOverflow, "ellipsis");
        await tad.assertWaitable.approximately(first.getBoundingClientRect().right, second.getBoundingClientRect().left, 1);

        tad.ref("AND");
        await tad.assertWaitable.equal(first.title, first.textContent);
    }

    /**
     * * GIVEN `timeBarProps` AND a `BackgroundLayer` w/ `verticalGrid`
     * * THEN the vertical grid has one line per interval of the bottom row, w/ the same widths
     */
    @Scenario()
    async whenVerticalGrid() {
        tad.ref("GIVEN");
        await this.renderTimeline({
            timeBarProps: { topTimeUnits: [new DayTimeUnit()], bottomTimeUnits: [new HourTimeUnit()], bottomMinLabelSizeInPixels: 1 },
            backgroundLayer: <BackgroundLayer verticalGrid />
        }, INNER_BOTTOM);

        tad.ref("THEN");
        const bottomItems = this.getRowItems(INNER_BOTTOM);
        const getGridLines = () => Array.from(document.querySelectorAll<HTMLElement>(".rct9k-id-r9k1 .rct9k-background-layer-vertical-line"));
        await tad.waitForWhile(() => getGridLines().length === 0);
        const gridLines = getGridLines();
        await tad.assertWaitable.equal(gridLines.length, bottomItems.length);
        await tad.assertWaitable.equal(gridLines.length, 24);
        for (let i = 0; i < gridLines.length; i++) {
            await tad.assertWaitable.approximately(gridLines[i].getBoundingClientRect().width, bottomItems[i].getBoundingClientRect().width, 1);
        }
    }
}
