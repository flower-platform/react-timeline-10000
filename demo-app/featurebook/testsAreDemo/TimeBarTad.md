# Featurebook > TimeBarTad.md
Go to [Featurebook > Index](../FEATUREBOOK.md)

## TOC

* [`@Scenario` `_quickInstructions()` `📝 has code snippet`](#_quickInstructions)
* [`@Scenario` `whenDefaultTimeBarProps()`](#whenDefaultTimeBarProps)
* [`@Scenario` `whenZoomingThenIntermediateStepOf30Minutes()`](#whenZoomingThenIntermediateStepOf30Minutes)
* [`@Scenario` `whenCustomTimeUnitsAndFormat()`](#whenCustomTimeUnitsAndFormat)
* [`@Scenario` `whenBottomTimeUnitIsNotSmallerThanTopTimeUnit()`](#whenBottomTimeUnitIsNotSmallerThanTopTimeUnit)
* [`@Scenario` `whenNoTimeUnitFits()`](#whenNoTimeUnitFits)
* [`@Scenario` `whenNoTimeUnitFitsAndMouseMoves()`](#whenNoTimeUnitFitsAndMouseMoves)
* [`@Scenario` `whenFirstSegmentIsTooSmallForItsLabel()`](#whenFirstSegmentIsTooSmallForItsLabel)
* [`@Scenario` `whenVerticalGrid()`](#whenVerticalGrid)

## Scenarios

<a id="_quickInstructions"></a>
<table>
<tr><td> 

`@Scenario` `_quickInstructions()` `📝 has code snippet`<br />
</td></tr>
<tr><td>

The `TimeBar` component displays time intervals across two distinct header rows (top and bottom).
The top row gives the context (i.e. its labels contain the date, e.g. `20 Sep 2018, 04:00`), and the bottom row the detail (e.g. the hours).

**Note**: The bottom row **always** has a smaller time unit (interval) than the top row.

![timebar.png](../../featurebook-img/testsAreDemo/TimeBarTad/_quickInstructions/timebar.png)

## Activation:
Pass `timeBarProps` to the `Timeline`. W/ an empty object, the default time units are used.
If `timeBarProps` is `undefined`, the old `Timebar` is used.

```tsx
<Timeline startDate={...} endDate={...} groups={...} items={...} timeBarProps={{}} />
```

## How the time unit of a row is chosen:
Each row has its own list of time units. Each time the displayed interval or the width changes, the **first** time unit from the list that:
- is not longer than the displayed interval,
- AND has a segment at least `topMinLabelSizeInPixels` / `bottomMinLabelSizeInPixels` wide,
- AND (bottom row only) is strictly shorter than the time unit chosen for the top row

is used. So the list should be ordered from the shortest to the longest time unit.
If no time unit fits for either row, `unsupportedSizeMessage` is displayed instead.

## Available Time Units:
---
Snippet extracted from 📝<a href="../../../src/components/timebar/TimeBar.tsx#L190-L219">TimeBar.tsx <small><i>(region AvailableTimeUnits, between lines [190, 219])</i></small></a>
```java
export const ALL_TIME_UNITS: TimeUnit[] = [
    new SecondTimeUnit(),
    new SecondTimeUnit({ multiple: 5 }),
    new SecondTimeUnit({ multiple: 10 }),
    new SecondTimeUnit({ multiple: 15 }),
    new SecondTimeUnit({ multiple: 30 }),
    new MinuteTimeUnit(),
    new MinuteTimeUnit({ multiple: 5 }),
    new MinuteTimeUnit({ multiple: 10 }),
    new MinuteTimeUnit({ multiple: 15 }),
    new MinuteTimeUnit({ multiple: 30 }),
    new HourTimeUnit(),
    new HourTimeUnit({ multiple: 2 }),
    new HourTimeUnit({ multiple: 4 }),
    new HourTimeUnit({ multiple: 6 }),
    new HourTimeUnit({ multiple: 12 }),
    new DayTimeUnit(),
    new DayTimeUnit({ multiple: 2 }),
    new DayTimeUnit({ multiple: 3 }),
    new WeekTimeUnit(),
    new WeekTimeUnit({ multiple: 2 }),
    new MonthTimeUnit(),
    new MonthTimeUnit({ multiple: 2 }),
    new MonthTimeUnit({ multiple: 3 }),
    new MonthTimeUnit({ multiple: 6 }),
    new YearTimeUnit(),
    new YearTimeUnit({ multiple: 2 }),
    new YearTimeUnit({ multiple: 5 }),
    new YearTimeUnit({ multiple: 10 }),
];
```
---

Each time unit accepts (optionally) in its constructor:
- `multiple`: e.g. `new HourTimeUnit({ multiple: 3 })` => segments of 3 hours
- `timeFormat`: a [moment format](https://momentjs.com/docs/#/displaying/format/), e.g. `new HourTimeUnit({ timeFormat: "h A" })`

The default time units of the top row are the same, but w/ formats that contain the date:
---
Snippet extracted from 📝<a href="../../../src/components/timebar/TimeBar.tsx#L244-L244">TimeBar.tsx <small><i>(region DefaultTopTimeUnits, between lines [244, 244])</i></small></a>
```java
export const DEFAULT_TOP_TIME_UNITS: TimeUnit[] = ALL_TIME_UNITS.map(timeUnit => timeUnit.copy({ timeFormat: getTopTimeFormat(timeUnit) }));
```
---

## `timeBarProps`:
| Prop | Default | Description |
|---|---|---|
| `topTimeUnits` | `DEFAULT_TOP_TIME_UNITS` | Candidate time units for the top row |
| `topMinLabelSizeInPixels` | `130` | Minimum width of a top row interval |
| `bottomTimeUnits` | `ALL_TIME_UNITS` | Candidate time units for the bottom row |
| `bottomMinLabelSizeInPixels` | `30` | Minimum width of a bottom row interval |
| `unsupportedSizeMessage` | "Time scale unavailable for current view size" | Displayed when no time unit fits |

The cursor time (cf. `Timeline.showCursorTime`) is displayed only when no time unit fits (instead of `unsupportedSizeMessage`).
Like the old `Timebar`, the selected ranges are highlighted, and the bottom row gives the lines of `BackgroundLayer.verticalGrid`.

## Customization example:
The top row displays the day; the bottom row displays all the 24 hours, w/ a custom format.

---
Snippet extracted from 📝<a href="../../src/testsAreDemo/TimeBarTad.tsx#L169-L174">TimeBarTad.tsx <small><i>(region Customization, between lines [169, 174])</i></small></a>
```java
const timeBarProps = {
    topTimeUnits: [new DayTimeUnit()],
    bottomTimeUnits: [new HourTimeUnit({ timeFormat: "H" })],
    // the default (30px) might be too big for 24 intervals on a narrow screen
    bottomMinLabelSizeInPixels: 1
};
```
---
</td></tr>
</table>

<a id="whenDefaultTimeBarProps"></a>
<table>
<tr><td> 

`@Scenario` `whenDefaultTimeBarProps()`<br />
</td></tr>
<tr><td>

* GIVEN `timeBarProps={{}}` (i.e. default time units) AND an interval of 1 day
* THEN both the top and the bottom rows are displayed
* AND1 the top row displays the date and the hour
* AND2 the bottom row has more (i.e. smaller) intervals than the top row
* AND3 the intervals of each row cover the whole width of the time bar
</td></tr>
</table>

<a id="whenZoomingThenIntermediateStepOf30Minutes"></a>
<table>
<tr><td> 

`@Scenario` `whenZoomingThenIntermediateStepOf30Minutes()`<br />
</td></tr>
<tr><td>

* GIVEN `timeBarProps={{}}` (i.e. default time units)
* WHEN zooming so that a 30 minutes segment is ~40px wide (i.e. 15 minutes is too small, but 1 hour is not needed)
* THEN the bottom row uses the intermediate step of 30 minutes
* AND the top row displays the date and the hour, every 2 hours (i.e. the 1st time unit >= 130px)
</td></tr>
</table>

<a id="whenCustomTimeUnitsAndFormat"></a>
<table>
<tr><td> 

`@Scenario` `whenCustomTimeUnitsAndFormat()`<br />
</td></tr>
<tr><td>

* GIVEN `topTimeUnits = [DayTimeUnit]` AND `bottomTimeUnits = [HourTimeUnit w/ timeFormat "H"]`
* THEN the top row displays one interval, the day, w/ the default format of `DayTimeUnit`
* AND the bottom row displays the 24 hours, w/ the custom format
</td></tr>
</table>

<a id="whenBottomTimeUnitIsNotSmallerThanTopTimeUnit"></a>
<table>
<tr><td> 

`@Scenario` `whenBottomTimeUnitIsNotSmallerThanTopTimeUnit()`<br />
</td></tr>
<tr><td>

* GIVEN `topTimeUnits = [HourTimeUnit]` AND `bottomTimeUnits = [HourTimeUnit, MinuteTimeUnit w/ multiple 30]`
* THEN the top row uses hours
* AND the bottom row skips `HourTimeUnit` (not smaller than the top one) and uses 30 minutes
</td></tr>
</table>

<a id="whenNoTimeUnitFits"></a>
<table>
<tr><td> 

`@Scenario` `whenNoTimeUnitFits()`<br />
</td></tr>
<tr><td>

* GIVEN only time units too small to be readable (i.e. `SecondTimeUnit` for an interval of 1 day) AND a custom `unsupportedSizeMessage`
* THEN no row is displayed
* AND the custom message is displayed
</td></tr>
</table>

<a id="whenNoTimeUnitFitsAndMouseMoves"></a>
<table>
<tr><td> 

`@Scenario` `whenNoTimeUnitFitsAndMouseMoves()`<br />
</td></tr>
<tr><td>

* GIVEN only time units too small to be readable
* WHEN the mouse moves over the gantt
* THEN the cursor time is displayed instead of the unsupported size message
</td></tr>
</table>

<a id="whenFirstSegmentIsTooSmallForItsLabel"></a>
<table>
<tr><td> 

`@Scenario` `whenFirstSegmentIsTooSmallForItsLabel()`<br />
</td></tr>
<tr><td>

* GIVEN a start date that cuts the 1st segment of the top row to a few pixels (i.e. 05:50, w/ segments of hours)
* THEN the label of the 1st segment is clipped (w/ ellipsis), so it doesn't overlap the 2nd segment
* AND the full label is available as tooltip
</td></tr>
</table>

<a id="whenVerticalGrid"></a>
<table>
<tr><td> 

`@Scenario` `whenVerticalGrid()`<br />
</td></tr>
<tr><td>

* GIVEN `timeBarProps` AND a `BackgroundLayer` w/ `verticalGrid`
* THEN the vertical grid has one line per interval of the bottom row, w/ the same widths
</td></tr>
</table>
