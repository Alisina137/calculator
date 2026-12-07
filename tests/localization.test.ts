import assert from "node:assert/strict";
import test from "node:test";
import { displayDigits, normalizeDigits } from "../src/utils/numerals";
import { isRtlLanguage, supportedLanguages, textDirection } from "../src/i18n/languages";
import { t } from "../src/i18n/translations";
import {
  defaultNumeralStyleForLanguage,
  numeralStyles,
  numeralStylesForLanguage
} from "../src/i18n/numeralStyles";

test("normalizes all supported numeral systems", () => {
  assert.equal(normalizeDigits("۱۲3٤٥"), "12345");
  assert.equal(normalizeDigits("۱۲٫۵"), "12.5");
  assert.equal(normalizeDigits("۱٬۲۳۴"), "1,234");
  assert.equal(normalizeDigits("१२३"), "123");
});

test("Persian display changes presentation only", () => {
  assert.equal(displayDigits("1234.5", "persian"), "۱۲۳۴٫۵");
  assert.equal(displayDigits("1,234.5", "persian"), "۱٬۲۳۴٫۵");
  assert.equal(displayDigits("۱۲۳۴٫۵", "latin"), "1234.5");
});


test("supports exactly 20 app languages with English first", () => {
  assert.equal(supportedLanguages.length, 20);
  assert.equal(supportedLanguages[0].id, "en");
  assert.equal(t("en", "calculator"), "Calculator");
  assert.equal(supportedLanguages.some((item) => item.id === "fa"), true);
  assert.equal(supportedLanguages.some((item) => item.id === "pl"), true);
  assert.equal(supportedLanguages.some((item) => item.id === "ro"), true);
  assert.equal(supportedLanguages.some((item) => item.id === "sv"), true);
  const ids = supportedLanguages.map((item) => String(item.id));
  assert.equal(ids.includes("ko"), false);
  assert.equal(ids.includes("bn"), false);
  assert.equal(ids.includes("th"), false);
});

test("uses RTL only for RTL languages", () => {
  assert.equal(isRtlLanguage("fa"), true);
  assert.equal(isRtlLanguage("ar"), true);
  assert.equal(isRtlLanguage("ur"), true);
  assert.equal(isRtlLanguage("en"), false);
  assert.equal(isRtlLanguage("es"), false);
  assert.equal(textDirection("fa"), "rtl");
  assert.equal(textDirection("en"), "ltr");
});


test("renders every supported numeral system", () => {
  assert.equal(numeralStyles.length, 4);
  assert.equal(displayDigits("123", "latin"), "123");
  assert.equal(displayDigits("123", "persian"), "۱۲۳");
  assert.equal(displayDigits("123", "arabic"), "١٢٣");
  assert.equal(displayDigits("123", "devanagari"), "१२३");
});

test("chooses the common numeral style for each language", () => {
  assert.equal(defaultNumeralStyleForLanguage("en"), "latin");
  assert.equal(defaultNumeralStyleForLanguage("es"), "latin");
  assert.equal(defaultNumeralStyleForLanguage("fa"), "persian");
  assert.equal(defaultNumeralStyleForLanguage("ur"), "persian");
  assert.equal(defaultNumeralStyleForLanguage("ar"), "arabic");
  assert.equal(defaultNumeralStyleForLanguage("hi"), "devanagari");
});


test("filters numeral choices by the selected language", () => {
  assert.deepEqual(numeralStylesForLanguage("en"), ["latin"]);
  assert.deepEqual(numeralStylesForLanguage("es"), ["latin"]);
  assert.deepEqual(numeralStylesForLanguage("fa"), ["persian", "latin"]);
  assert.deepEqual(numeralStylesForLanguage("ur"), ["persian", "latin"]);
  assert.deepEqual(numeralStylesForLanguage("ar"), ["arabic", "latin"]);
  assert.deepEqual(numeralStylesForLanguage("hi"), ["devanagari", "latin"]);
});

import {toolGuideIds, toolGuidance, normalizeToolGuidance} from "../src/i18n/toolGuidance";
import {toolIds} from "../src/tools/toolsWorkspace";

test("all twelve tools have complete guides across supported languages",()=>{
 assert.deepEqual([...toolGuideIds].sort(),[...toolIds].sort());
 for(const language of supportedLanguages) for(const id of toolGuideIds){
  const guide=toolGuidance(language.id,id);
  assert.ok(guide.purpose.trim());assert.ok(guide.inputs.length>=2);assert.ok(guide.inputs.every(x=>x.trim()));assert.ok(guide.result.trim());
 }
 assert.notEqual(toolGuidance("fa","loan").purpose,toolGuidance("en","loan").purpose);
});
test("guide preferences migrate and reset independently, rejecting malformed saved flags",()=>{
 const migrated=normalizeToolGuidance({percentage:true,loan:true,tax:"true",unknown:true});
 assert.equal(migrated.percentage,true);assert.equal(migrated.loan,true);assert.equal(migrated.tax,false);assert.equal(migrated.currency,false);
 assert.equal(Object.keys(migrated).length,12);
 assert.ok(Object.values(normalizeToolGuidance(null)).every(v=>v===false));
});

import {formatRunningUpdateDate} from "../src/utils/updateDate";
test("running update timestamp safely handles missing or invalid dates",()=>{
 assert.equal(formatRunningUpdateDate(null,"en"),null);
 assert.equal(formatRunningUpdateDate(new Date(NaN),"en"),null);
 const date=new Date("2026-12-07T10:00:00Z");
 assert.equal(formatRunningUpdateDate(date,"en"),new Intl.DateTimeFormat("en",{dateStyle:"medium",timeStyle:"short"}).format(date));
 assert.equal(formatRunningUpdateDate(date,"invalid_locale"),date.toISOString());
});
