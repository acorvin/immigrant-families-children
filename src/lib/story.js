import { scaleLinear } from "d3-scale";
import { easeCubicInOut } from "d3-ease";

export const SEP = "#a8793a";

// KFF, 2024 American Community Survey, ages 0 to 18
export const NATIONAL = 26, NONCITIZEN = 3, UNINS_CIT = 5, UNINS_NONCIT_PARENT = 9;

export const STEPS = 9;

// the three survey questions behind the figures, shown one at a time below the room
export const ASKS = ["Where was each person born?", "Is each person a citizen?", "Does each person have health insurance?"];

// a clamped 0-to-1 ramp with a soft start and finish
export function ramp(x) {
  return easeCubicInOut(scaleLinear().domain([0, 1]).range([0, 1]).clamp(true)(x));
}

export const LEGENDS = {
  3: [["amber", "No parent born abroad"], ["rose", "At least one parent born in another country"]],
  4: [["rose", "A US citizen (23 of 26)"], ["rose nc", "Not a citizen (3 of 26)"]],
  5: [["amber", "Had health insurance"], ["pale", "Didn't have health insurance"]],
  6: [["amber", "No parent born abroad"], ["rose", "A parent born in another country"]]
};

export function describe(step, shown, stateName) {
  return [
    "A town at dusk. One hundred windows are lit, each standing for one in every hundred children in the United States.",
    "One lit window has a thin ring around it. It is an illustration and doesn't stand for a real child.",
    "Inside the window is a kitchen. A parent stirs a pot and tastes from the spoon, a child colors at a table, and a cat sleeps on the rug. As the camera settles, three questions appear below the window, one after another: where each person was born, whether each is a citizen, and whether each has health insurance.",
    "Back in the town, twenty-six of the one hundred windows glow rose. They stand for children with at least one parent born in another country. The ringed window is one of them.",
    "Of the twenty-six rose windows, twenty-three belong to US citizens. Three, drawn with a dotted outline, belong to children who are not citizens.",
    "There are two apartment blocks, each with one hundred windows. In the first, every child is a citizen with citizen parents, and five windows are pale because those children had no health insurance in 2024. In the second, every child is a citizen with a noncitizen parent, and nine are pale. The figures show a difference and don't say what causes it.",
    "The town has " + shown + " rose windows out of one hundred for " + stateName + ".",
    "The curtains in the window are drawn. The numbers rest on three questions about each person, and they can't show what any one family's life is like. State estimates have margins of error, and a difference between groups isn't proof of its cause.",
    "This is the town again, with the followed window ringed. The sources are listed below, along with a link to the data table."
  ][step];
}
