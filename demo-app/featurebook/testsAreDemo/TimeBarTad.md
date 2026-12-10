# Featurebook > TimeBarTad.md
Go to [Featurebook > Index](../FEATUREBOOK.md)

## TOC

* [`@Scenario` `_quickInstructions()` `📝 has code snippet`](#_quickInstructions)
* [`@Scenario` `whenDefaultTimeBarProps()`](#whenDefaultTimeBarProps)
* [`@Scenario` `whenCustomTimeUnitsAndFormat()`](#whenCustomTimeUnitsAndFormat)
* [`@Scenario` `whenBottomTimeUnitIsNotSmallerThanTopTimeUnit()`](#whenBottomTimeUnitIsNotSmallerThanTopTimeUnit)
* [`@Scenario` `whenNoTimeUnitFits()`](#whenNoTimeUnitFits)

## Scenarios

<a id="_quickInstructions"></a>
<table>
<tr><td> 

`@Scenario` `_quickInstructions()` `📝 has code snippet`<br />
</td></tr>
<tr><td>

The `TimeBar` component displays time intervals across two distinct header rows (top and bottom).

**Note**: The bottom row **always** has a smaller time unit (interval) than the top row.

![timebar.png](../../featurebook-img/testsAreDemo/TimeBarTad/_quickInstructions/timebar.png)

## Activation:
Pass `timeBarProps` to the `Timeline`. W/ an empty object, both rows use the default time units (i.e. all available ones).

---
Snippet extracted from 📝<a href="../../src/testsAreDemo/TimeBarTad.tsx#L16-L16">TimeBarTad.tsx <small><i>(region Activation, between lines [16, 16])</i></small></a>
```java
render(<Main /*Timeline */ timeBarProps={{}} />);
```
---

## How the time unit of a row is chosen:
Each row has its own list of time units. Each time the displayed interval or the width changes, the **first** time unit from the list that:
- is not longer than the displayed interval,
- AND has a label at least `topMinLabelSizeInPixels` / `bottomMinLabelSizeInPixels` wide,
- AND (bottom row only) is strictly shorter than the time unit chosen for the top row

is used. So the list should be ordered from the shortest to the longest time unit.
If no time unit fits for either row, `unsupportedSizeMessage` is displayed instead.

## Available Time Units:
---
Snippet extracted from 📝<a href="../../../src/components/timebar/TimeBar.tsx#L280-L309">TimeBar.tsx <small><i>(region AvailableTimeUnits, between lines [280, 309])</i></small></a>
```java
export const ALL_TIME_UNITS = [
    new SecondTimeUnit(),
    new FiveSecondTimeUnit(),
    new TenSecondTimeUnit(),
    new FifteenSecondTimeUnit(),
    new ThirtySecondTimeUnit(),
    new MinuteTimeUnit(),
    new FiveMinuteTimeUnit(),
    new TenMinuteTimeUnit(),
    new FifteenMinuteTimeUnit(),
    new ThirtyMinuteTimeUnit(),
    new HourTimeUnit(),
    new TwoHourTimeUnit(),
    new FourHourTimeUnit(),
    new SixHourTimeUnit(),
    new TwelveHourTimeUnit(),
    new DayTimeUnit(),
    new TwoDayTimeUnit(),
    new ThreeDayTimeUnit(),
    new WeekTimeUnit(),
    new TwoWeekTimeUnit(),
    new MonthTimeUnit(),
    new TwoMonthTimeUnit(),
    new ThreeMonthTimeUnit(),
    new SixMonthTimeUnit(),
    new YearTimeUnit(),
    new TwoYearTimeUnit(),
    new FiveYearTimeUnit(),
    new TenYearTimeUnit(),
];
```
---

Each time unit accepts (optionally) in its constructor:
- `multiple`: e.g. `new HourTimeUnit({ multiple: 3 })` => segments of 3 hours
- `timeFormat`: a [moment format](https://momentjs.com/docs/#/displaying/format/), e.g. `new HourTimeUnit({ timeFormat: "h A" })`

## `timeBarProps`:
| Prop | Default | Description |
|---|---|---|
| `topTimeUnits` | `ALL_TIME_UNITS` | Candidate time units for the top row |
| `topMinLabelSizeInPixels` | `60` | Minimum width of a top row interval |
| `bottomTimeUnits` | `ALL_TIME_UNITS` | Candidate time units for the bottom row |
| `bottomMinLabelSizeInPixels` | `30` | Minimum width of a bottom row interval |
| `unsupportedSizeMessage` | the cursor time | Displayed when no time unit fits |

## Customization example:
The top row displays the day; the bottom row displays all the 24 hours, w/ a custom format.

---
Snippet extracted from 📝<a href="../../src/testsAreDemo/TimeBarTad.tsx#L128-L133">TimeBarTad.tsx <small><i>(region Customization, between lines [128, 133])</i></small></a>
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

* GIVEN `timeBarProps={{}}` (i.e. default time units)
* THEN both the top and the bottom rows are displayed
* AND1 the bottom row has more (i.e. smaller) intervals than the top row
* AND2 the intervals of each row cover the whole width of the time bar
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

* GIVEN `topTimeUnits = [HourTimeUnit]` AND `bottomTimeUnits = [HourTimeUnit, ThirtyMinuteTimeUnit]`
* THEN the top row uses hours
* AND the bottom row skips `HourTimeUnit` (not smaller than the top one) and uses `ThirtyMinuteTimeUnit`
</td></tr>
</table>

<a id="whenNoTimeUnitFits"></a>
<table>
<tr><td> 

`@Scenario` `whenNoTimeUnitFits()`<br />
</td></tr>
<tr><td>

* GIVEN only time units bigger than the displayed interval (i.e. `YearTimeUnit` for an interval of 1 day) AND a custom `unsupportedSizeMessage`
* THEN no row is displayed
* AND the custom message is displayed
</td></tr>
</table>
