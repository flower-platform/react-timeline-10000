import { createTestids } from "@famiprog-foundation/tests-are-demo";

// Used by both Table.stories.tsx and TableTestsAreDemo.
// Not exported from Table.stories.tsx because everything exported there becomes a story entry in the storybook tree.
export const tableTestIds = createTestids("Table", {row:""});
export const DEMO_TABLE_WIDTH = 275;
