import moment from "moment";
import React from "react";
import { intToPix } from "../../utils/commonUtils";
import { createTestids } from "@famiprog-foundation/tests-are-demo";

export const timeBarTestIds = createTestids("TimeBar", {
    timeBar: "",
    timeBarInnerTop: "",
    timeBarInnerBottom: "",
    timeBarItem: "",
    unsupportedSizeMessage: ""
});

const SECOND_IN_MILLISECONDS: number = 1000;
const MINUTE_IN_MILLISECONDS: number = 60 * SECOND_IN_MILLISECONDS;
const HOUR_IN_MILLISECONDS: number = 60 * MINUTE_IN_MILLISECONDS;
const DAY_IN_MILLISECONDS: number = 24 * HOUR_IN_MILLISECONDS;
const WEEK_IN_MILLISECONDS: number = 7 * DAY_IN_MILLISECONDS;
const MONTH_IN_MILLISECONDS: number = 30 * DAY_IN_MILLISECONDS;
const YEAR_IN_MILLISECONDS: number = 365 * DAY_IN_MILLISECONDS;

/**
 * Fixed references used to align the segments of N days / N weeks. So the alignment doesn't depend on the
 * start of the month (e.g. 2 day segments don't restart on each 1st of the month).
 */
const REFERENCE_DAY = moment([1970, 0, 1]);
const REFERENCE_MONDAY = moment([1970, 0, 5]);

/**
 * @returns `value` modulo `divisor`, positive also for negative values (i.e. for dates before the reference)
 */
function positiveModulo(value: number, divisor: number) {
    return ((value % divisor) + divisor) % divisor;
}

export type TimeUnitOptions = {
    /**
     * The segment has `multiple` x the time unit. E.g. `new HourTimeUnit({ multiple: 3 })` => segments of 3 hours.
     */
    multiple?: number;
    /**
     * A moment format, cf. https://momentjs.com/docs/#/displaying/format/
     */
    timeFormat?: string;
};

export abstract class TimeUnit {
    multiple: number;
    milliseconds: number;
    timeFormat: string;

    constructor(milliseconds: number, defaultTimeFormat: string, options?: TimeUnitOptions) {
        this.milliseconds = milliseconds;
        this.multiple = options?.multiple ?? 1;
        this.timeFormat = options?.timeFormat ?? defaultTimeFormat;
    }

    /**
     * @returns a new time unit of the same type, w/ the same `multiple`, overridden by `options`
     */
    public copy(options?: TimeUnitOptions): TimeUnit {
        const TimeUnitClass = this.constructor as new (options?: TimeUnitOptions) => TimeUnit;
        return new TimeUnitClass({ multiple: this.multiple, timeFormat: this.timeFormat, ...options });
    }

    public averageSegmentPeriod(): number {
        return this.multiple * this.milliseconds;
    }

    /**
     * @returns the start of the segment that contains `date`
     */
    public abstract roundFirstSegmentStartDate(date: moment.Moment): moment.Moment;

    /**
     * @returns the end of the segment that starts at `date`
     */
    public abstract computeSegmentEnd(date: moment.Moment): moment.Moment;
}

export class SecondTimeUnit extends TimeUnit {
    constructor(options?: TimeUnitOptions) {
        super(SECOND_IN_MILLISECONDS, "ss", options);
    }

    public roundFirstSegmentStartDate(date: moment.Moment) {
        const result = date.clone().startOf('second');
        return result.seconds(result.seconds() - result.seconds() % this.multiple);
    }

    public computeSegmentEnd(date: moment.Moment) {
        return date.clone().add(this.multiple, 's');
    }
}

export class MinuteTimeUnit extends TimeUnit {
    constructor(options?: TimeUnitOptions) {
        super(MINUTE_IN_MILLISECONDS, "mm", options);
    }

    public roundFirstSegmentStartDate(date: moment.Moment) {
        const result = date.clone().startOf('minute');
        return result.minutes(result.minutes() - result.minutes() % this.multiple);
    }

    public computeSegmentEnd(date: moment.Moment) {
        return date.clone().add(this.multiple, 'm');
    }
}

export class HourTimeUnit extends TimeUnit {
    constructor(options?: TimeUnitOptions) {
        super(HOUR_IN_MILLISECONDS, "HH", options);
    }

    public roundFirstSegmentStartDate(date: moment.Moment) {
        const result = date.clone().startOf('hour');
        return result.hours(result.hours() - result.hours() % this.multiple);
    }

    public computeSegmentEnd(date: moment.Moment) {
        return date.clone().add(this.multiple, 'h');
    }
}

export class DayTimeUnit extends TimeUnit {
    constructor(options?: TimeUnitOptions) {
        super(DAY_IN_MILLISECONDS, "ddd, DD", options);
    }

    public roundFirstSegmentStartDate(date: moment.Moment) {
        const result = date.clone().startOf('day');
        return result.subtract(positiveModulo(result.diff(REFERENCE_DAY, 'days'), this.multiple), 'days');
    }

    public computeSegmentEnd(date: moment.Moment) {
        return date.clone().add(this.multiple, 'd');
    }
}

/**
 * The segments start on Monday.
 */
export class WeekTimeUnit extends TimeUnit {
    constructor(options?: TimeUnitOptions) {
        super(WEEK_IN_MILLISECONDS, "ddd, DD", options);
    }

    public roundFirstSegmentStartDate(date: moment.Moment) {
        const result = date.clone().startOf('isoWeek');
        return result.subtract(positiveModulo(result.diff(REFERENCE_MONDAY, 'weeks'), this.multiple), 'weeks');
    }

    public computeSegmentEnd(date: moment.Moment) {
        return date.clone().add(this.multiple, 'w');
    }
}

export class MonthTimeUnit extends TimeUnit {
    constructor(options?: TimeUnitOptions) {
        super(MONTH_IN_MILLISECONDS, "MMM. YYYY", options);
    }

    public roundFirstSegmentStartDate(date: moment.Moment) {
        const result = date.clone().startOf('month');
        return result.month(result.month() - result.month() % this.multiple);
    }

    public computeSegmentEnd(date: moment.Moment) {
        return date.clone().add(this.multiple, 'M');
    }
}

export class YearTimeUnit extends TimeUnit {
    constructor(options?: TimeUnitOptions) {
        super(YEAR_IN_MILLISECONDS, "YYYY", options);
    }

    public roundFirstSegmentStartDate(date: moment.Moment) {
        const result = date.clone().startOf('year');
        return result.year(result.year() - result.year() % this.multiple);
    }

    public computeSegmentEnd(date: moment.Moment) {
        return date.clone().add(this.multiple, 'y');
    }
}

// #region AvailableTimeUnits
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
// #endregion

/**
 * @returns a format that contains the date, so that the top row gives the context (e.g. the day) for the bottom row
 */
function getTopTimeFormat(timeUnit: TimeUnit): string {
    if (timeUnit instanceof SecondTimeUnit) {
        return "D MMM YYYY, HH:mm:ss";
    } else if (timeUnit instanceof MinuteTimeUnit || timeUnit instanceof HourTimeUnit) {
        return "D MMM YYYY, HH:mm";
    } else if (timeUnit instanceof DayTimeUnit) {
        return "ddd, D MMM YYYY";
    } else if (timeUnit instanceof WeekTimeUnit) {
        return "D MMM YYYY";
    } else if (timeUnit instanceof MonthTimeUnit) {
        return "MMMM YYYY";
    }
    return timeUnit.timeFormat;
}

/**
 * The same time units as `ALL_TIME_UNITS`, but w/ formats that contain the date.
 */
// #region DefaultTopTimeUnits
export const DEFAULT_TOP_TIME_UNITS: TimeUnit[] = ALL_TIME_UNITS.map(timeUnit => timeUnit.copy({ timeFormat: getTopTimeFormat(timeUnit) }));
// #endregion

/**
 * The props that can be passed via `Timeline.timeBarProps`. The other props of `TimeBar` are set by the `Timeline`.
 */
export type TimelineTimeBarProps = {
    /**
     * Candidate time units for the top row. The 1st one (in the order of the list) that fits is used.
     */
    topTimeUnits?: TimeUnit[];
    topMinLabelSizeInPixels?: number;
    /**
     * Candidate time units for the bottom row. The 1st one (in the order of the list) that fits, and is shorter than the
     * time unit of the top row, is used.
     */
    bottomTimeUnits?: TimeUnit[];
    bottomMinLabelSizeInPixels?: number;
    /**
     * Displayed when no time unit fits.
     */
    unsupportedSizeMessage?: string;
};

export type TimeBarProps = TimelineTimeBarProps & {
    componentId?: string;
    start: moment.Moment;
    end: moment.Moment;
    width: number;
    /**
     * If present, displayed (instead of `unsupportedSizeMessage`) when no time unit fits.
     */
    cursorTime?: string | null;
    /**
     * The segments that intersect these ranges are highlighted.
     */
    selectedRanges?: { start: moment.Moment, end: moment.Moment }[];
    /**
     * Called w/ the segments of the bottom row; used by `BackgroundLayer.verticalGrid`.
     */
    setVerticalGridLines?: (verticalGridLines: { size: number }[]) => void;
};

type Interval = {
    label: string,
    width: number,
    isSelected: boolean
};

type Rows = { topIntervals: Interval[], bottomIntervals: Interval[] };

export class TimeBar extends React.Component<TimeBarProps> {

    static defaultProps = {
        topTimeUnits: DEFAULT_TOP_TIME_UNITS,
        // the labels of the top row are longer, because they contain the date
        topMinLabelSizeInPixels: 130,
        bottomTimeUnits: ALL_TIME_UNITS,
        bottomMinLabelSizeInPixels: 30,
        unsupportedSizeMessage: "Time scale unavailable for current view size"
    };

    /**
     * The rows depend only on the props. They are memoized, because the `Timeline` re-renders often (e.g. on each mouse move,
     * for the cursor time), w/ new (but equal) `start` / `end` instances.
     */
    protected memoizedRows?: { inputs: any[], rows: Rows };

    componentDidMount(): void {
        this.updateVerticalGridLines();
    }

    componentDidUpdate(): void {
        this.updateVerticalGridLines();
    }

    protected updateVerticalGridLines() {
        // the Timeline does a setState only if the lines are different
        this.props.setVerticalGridLines?.(this.getRows().bottomIntervals.map(interval => ({ size: interval.width })));
    }

    protected getRows(): Rows {
        const { start, end, width, topTimeUnits, topMinLabelSizeInPixels, bottomTimeUnits, bottomMinLabelSizeInPixels, selectedRanges } = this.props;
        const inputs = [start.valueOf(), end.valueOf(), width, topTimeUnits, topMinLabelSizeInPixels, bottomTimeUnits, bottomMinLabelSizeInPixels, selectedRanges];
        if (!this.memoizedRows || this.memoizedRows.inputs.some((input, index) => input !== inputs[index])) {
            // the bottom intervals need to be smaller than the top intervals
            const top = this.getIntervals(topTimeUnits!, topMinLabelSizeInPixels!);
            const bottom = this.getIntervals(bottomTimeUnits!, bottomMinLabelSizeInPixels!, top.timeUnit?.averageSegmentPeriod());
            this.memoizedRows = { inputs, rows: { topIntervals: top.intervals, bottomIntervals: bottom.intervals } };
        }
        return this.memoizedRows.rows;
    }

    protected getIntervals(timeUnits: TimeUnit[], minLabelSizeInPixels: number, maxSegmentPeriod?: number): { intervals: Interval[], timeUnit?: TimeUnit } {
        const { start, end, width, selectedRanges } = this.props;
        const duration = end.diff(start);
        if (!(width > 0) || !(duration > 0)) {
            return { intervals: [] };
        }
        const pixelsPerMs = width / duration;

        const timeUnit = timeUnits.find(timeUnit => timeUnit.averageSegmentPeriod() <= duration
            && timeUnit.averageSegmentPeriod() * pixelsPerMs >= minLabelSizeInPixels
            && (!maxSegmentPeriod || timeUnit.averageSegmentPeriod() < maxSegmentPeriod));
        if (!timeUnit) {
            return { intervals: [] };
        }

        const intervals: Interval[] = [];
        // the widths are computed from the absolute positions (and not accumulated), to avoid adding up rounding errors
        const toPixel = (date: moment.Moment) => Math.min(Math.max(date.diff(start) * pixelsPerMs, 0), width);
        for (let segmentStart = timeUnit.roundFirstSegmentStartDate(start); segmentStart.isBefore(end);) {
            const segmentEnd = timeUnit.computeSegmentEnd(segmentStart);
            intervals.push({
                label: segmentStart.format(timeUnit.timeFormat),
                width: toPixel(segmentEnd) - toPixel(segmentStart),
                isSelected: !!selectedRanges?.some(range => range.start.isBefore(segmentEnd) && range.end.isAfter(segmentStart))
            });
            segmentStart = segmentEnd;
        }
        return { intervals, timeUnit };
    }

    protected renderRow(intervals: Interval[], className: string, testId: string) {
        if (!intervals.length) {
            return null;
        }
        return <div className={"rct9k-timebar-inner " + className} data-testid={testId}>
            {intervals.map((interval, index) =>
                <span key={index} className={"rct9k-timebar-item" + (interval.isSelected ? " rct9k-timebar-item-selected" : "")}
                    style={{ width: intToPix(interval.width) }} title={interval.label} data-testid={testId + "_" + timeBarTestIds.timeBarItem + "_" + index}>
                    {interval.label}
                </span>
            )}
        </div>;
    }

    render() {
        const { topIntervals, bottomIntervals } = this.getRows();
        const prefix = this.props.componentId + "_";
        return <div className="rct9k-timebar rct9k-timebar-with-time-units" style={{ width: this.props.width }} data-testid={prefix + timeBarTestIds.timeBar}>
            <div className="rct9k-timebar-outer" style={{ width: this.props.width }}>
                {topIntervals.length === 0 && bottomIntervals.length === 0
                    ? <div className="rct9k-timebar-inner" style={{ textAlign: 'center' }} data-testid={prefix + timeBarTestIds.unsupportedSizeMessage}>
                        {this.props.cursorTime || this.props.unsupportedSizeMessage}
                    </div>
                    : <>
                        {this.renderRow(topIntervals, "rct9k-timebar-inner-top", prefix + timeBarTestIds.timeBarInnerTop)}
                        {this.renderRow(bottomIntervals, "rct9k-timebar-inner-bottom", prefix + timeBarTestIds.timeBarInnerBottom)}
                    </>
                }
            </div>
        </div>;
    }
}
