// Preserve standard keypad muscle memory; both scientific orientations use
// the same five rows and positionally paired secondary functions.
export const standardRows = [
  ["AC","±","%","÷"],
  ["7","8","9","×"],
  ["4","5","6","−"],
  ["1","2","3","+"],
  ["⌫","0",".","="]
];
export const memoryKeys = ["MC","M+","M−","MR","ANS"] as const;
export const primaryScientificRows = [
  ["2nd","ANGLE","(",")"],
  ["sin","cos","tan","|x|"],
  ["ln","log","√","x²"],
  ["xʸ","1/x","!","RND"],
  ["π","e","floor","ceil"]
];
export const secondaryScientificRows = [
  ["2nd","ANGLE","(",")"],
  ["sin⁻¹","cos⁻¹","tan⁻¹","|x|"],
  ["eˣ","10ˣ","ⁿ√x","mod"],
  ["sinh","cosh","tanh","RND"],
  ["π","e","floor","ceil"]
];
