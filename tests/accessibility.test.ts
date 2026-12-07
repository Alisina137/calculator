import assert from "node:assert/strict";
import test from "node:test";
import {contrastRatio,portraitKeySize} from "../src/theme/accessibility";
import {colorsFor} from "../src/theme/colors";
import {supportedLanguages} from "../src/i18n/languages";
import {uiLabels} from "../src/i18n/uiLabels";
test("readable text and key contrast in both themes",()=>{
 for(const theme of ["light","dark"] as const){const c=colorsFor(theme);
  for(const pair of [[c.text,c.surface],[c.muted,c.background],[c.muted,c.surface],[c.accentText,c.primarySoft],[c.clearKeyText,c.clearKey],[c.clearKeyText,c.clearKeyPressed],[c.deleteKeyText,c.deleteKey],["#FFFFFF",c.primaryButton]])assert.ok(contrastRatio(pair[0],pair[1])>=4.5,theme+" "+pair.join(" "));
 }
});
test("contrast is symmetric with WCAG endpoints",()=>{assert.equal(contrastRatio("#FFFFFF","#000000"),21);assert.equal(contrastRatio("#123456","#123456"),1);});
test("portrait sizing preserves the 44dp minimum and usual width cap",()=>{assert.equal(portraitKeySize(360,800,24,24),60);assert.equal(portraitKeySize(320,480,24,24),44);assert.equal(portraitKeySize(400,900,24,24),68);});
test("all supported languages have shared navigation and result labels",()=>{for(const l of supportedLanguages){assert.ok(uiLabels(l.id).back.trim());assert.ok(uiLabels(l.id).result.trim());}});
