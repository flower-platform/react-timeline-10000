# Featurebook > TimeBarTad.md
Go to [Featurebook > Index](../FEATUREBOOK.md)

## TOC

* [`@Scenario` `_quickInstructions()` `📝 has code snippet`](#_quickInstructions)

## Scenarios

<a id="_quickInstructions"></a>
<table>
<tr><td> 

`@Scenario` `_quickInstructions()` `📝 has code snippet`<br />
</td></tr>
<tr><td>

The `TimeBar` component displays time intervals across two distinct header rows (top and bottom).

**Note**: The 2nd row `always` has a smaller time unit (interval) than the top row.

![timebar.png](../../featurebook-img/testsAreDemo/TimeBarTad/_quickInstructions/timebar.png)

## Available Time Units:
---
Snippet extracted from 📝<a href="../../../src/components/timebar/TimeBar.tsx#L270-L299">TimeBar.tsx <small><i>(region AvailableTimeUnits, between lines [270, 299])</i></small></a>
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

## Default Activation:
By default, both rows automatically calculate and select the optimal time unit based on the current view zoom level.

---
Snippet extracted from 📝<a href="../../src/testsAreDemo/TimeBarTad.tsx#L8-L8">TimeBarTad.tsx <small><i>(region Activation, between lines [8, 8])</i></small></a>
```java
render(<Main /*Timeline */ timeBarProps={{}} />);
```
---

## Customization:
Can explicitly configure the time units, formatting, and multipliers for both the top and bottom rows using `timeBarProps`.

![customize.png](../../featurebook-img/testsAreDemo/TimeBarTad/_quickInstructions/customize.png)
</td></tr>
</table>
