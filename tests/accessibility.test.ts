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

import {standardRows,memoryKeys,primaryScientificRows,secondaryScientificRows} from "../src/calculation/keypadLayout";
import {landscapeKeyHeight} from "../src/theme/accessibility";
test("keypad preserves standard positions and groups memory controls",()=>{
 assert.deepEqual(standardRows,[["AC","±","%","÷"],["7","8","9","×"],["4","5","6","−"],["1","2","3","+"],["⌫","0",".","="]]);
 assert.deepEqual(memoryKeys,["MC","M+","M−","MR","ANS"]);
});
test("scientific layers are complete, aligned and preserve paired positions",()=>{
 for(const layer of [primaryScientificRows,secondaryScientificRows]){assert.equal(layer.length,5);assert.ok(layer.every(row=>row.length===4));assert.equal(new Set(layer.flat()).size,20);}
 assert.deepEqual(primaryScientificRows[0],secondaryScientificRows[0]);assert.deepEqual(primaryScientificRows[4],secondaryScientificRows[4]);assert.deepEqual(primaryScientificRows[2],["ln","log","√","x²"]);assert.deepEqual(secondaryScientificRows[2],["eˣ","10ˣ","ⁿ√x","mod"]);assert.deepEqual(secondaryScientificRows[3],["sinh","cosh","tanh","RND"]);assert.equal(primaryScientificRows[3][3],secondaryScientificRows[3][3]);assert.equal(primaryScientificRows[1][3],secondaryScientificRows[1][3]);
});
test("landscape rows grow together while retaining short-screen fallback",()=>{
 assert.equal(landscapeKeyHeight(320,24,24),34);assert.equal(landscapeKeyHeight(480,24,24),47);assert.equal(landscapeKeyHeight(600,24,24),48);
});


import {landscapePanelRatio,landscapePanelSpacing,landscapePanelWidths,landscapeKeypadInsets} from "../src/theme/accessibility";
test("approved landscape panel ratio and compact five-row scientific distribution",()=>{
 assert.deepEqual(landscapePanelRatio,{scientific:45,standard:55});
 for(const h of [34,40,48]){
  const spacing=landscapePanelSpacing(800,h);
  assert.equal(5*h+4*spacing.scientificGap,6*h+5*6);
  assert.ok(spacing.memoryInset>0&&spacing.memoryInset<=28);
 }
 assert.equal(landscapePanelSpacing(400,34).memoryInset,0);
 assert.ok(landscapePanelSpacing(600,34).memoryInset<landscapePanelSpacing(900,34).memoryInset);
});

 test("measured landscape viewport allocates exactly 45/55 after padding and gutter",()=>{
  for(const viewport of [320,480,640,758,800,1000,1366.5]){
   const {scientific,standard,available}=landscapePanelWidths(viewport);
   assert.ok(Math.abs(scientific/available-0.45)<1e-10);
   assert.ok(Math.abs(standard/available-0.55)<1e-10);
   assert.ok(Math.abs(scientific+standard+2*landscapeKeypadInsets.contentPadding+landscapeKeypadInsets.gutter-viewport)<1e-9);
  }
  assert.deepEqual(landscapePanelWidths(826),{scientific:360,standard:440,available:800});
  assert.deepEqual(landscapePanelWidths(0),{scientific:0,standard:0,available:0});
 });

import {landscapeStandardKeyWidth,landscapeStandardKeyGap} from "../src/theme/accessibility";
test("landscape mode toggle matches the numeric key width and division column",()=>{
 for(const viewport of [320,480,640,758,826,1000,1366.5]){
  const panel=landscapePanelWidths(viewport).standard;
  const key=landscapeStandardKeyWidth(panel);
  assert.ok(Math.abs(4*key+3*landscapeStandardKeyGap-panel)<1e-9);
  assert.ok(Math.abs(panel-key-3*(key+landscapeStandardKeyGap))<1e-9);
 }
 assert.equal(landscapeStandardKeyWidth(440),102.5);
 assert.equal(landscapeStandardKeyWidth(0),0);
});
