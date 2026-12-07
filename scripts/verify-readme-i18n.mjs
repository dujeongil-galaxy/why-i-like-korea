/* 校验四份 README 的语言切换栏互链、章节结构与链接/代码围栏一致 + 故障注入自检。
   Run: node scripts/verify-readme-i18n.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = { zh: 'README.md', en: 'README.en.md', ja: 'README.ja.md', ko: 'README.ko.md' };
const LABEL = { zh: '中文', en: 'English', ja: '日本語', ko: '한국어' };
const LANGS = Object.keys(FILES);

const read = (lang) => fs.readFileSync(path.join(ROOT, FILES[lang]), 'utf8');
const firstLine = (s) => s.split(/\r?\n/).find((l) => l.trim()) || '';
const headings = (s) => s.split('\n').filter((l) => /^#{1,3} /.test(l)).length;
const urls = (s) => (s.match(/https?:\/\//g) || []).length;
const fences = (s) => (s.match(/^```/gm) || []).length;
const tableRows = (s) => (s.match(/^\|/gm) || []).length;

function switcherErrors(s, lang, where = FILES[lang]) {
  const errors = [];
  const first = firstLine(s);
  if (!first) return [where + ': no switcher line'];
  for (const code of LANGS) {
    const label = LABEL[code];
    const link = '[' + label + '](' + FILES[code] + ')';
    const bold = '**' + label + '**';
    if (code === lang) {
      if (!first.includes(bold)) errors.push(where + ': current language not bold ' + label);
      if (first.includes(link)) errors.push(where + ': current language should not be a link ' + label);
    } else if (!first.includes(link)) {
      errors.push(where + ': missing link ' + label + ' -> ' + FILES[code]);
    }
  }
  return errors;
}

const errors = [];
const texts = {};
for (const lang of LANGS) {
  texts[lang] = read(lang);
  errors.push(...switcherErrors(texts[lang], lang));
}

const base = { h: headings(texts.zh), u: urls(texts.zh), f: fences(texts.zh), t: tableRows(texts.zh) };
for (const lang of LANGS) {
  const s = texts[lang];
  if (headings(s) !== base.h) errors.push(FILES[lang] + ': headings ' + headings(s) + ' != ' + base.h);
  if (urls(s) !== base.u) errors.push(FILES[lang] + ': urls ' + urls(s) + ' != ' + base.u);
  if (fences(s) !== base.f) errors.push(FILES[lang] + ': fences ' + fences(s) + ' != ' + base.f);
  if (tableRows(s) !== base.t) errors.push(FILES[lang] + ': table rows ' + tableRows(s) + ' != ' + base.t);
}

/* 2026-12-08 站长重申「2月份要计算年份，不是每一年的2月都有28号」：
   四语 README 必须写明 2 月按年份算（平年 28 / 闰年 29），
   禁止旧的「2 月不再出现 29」错误表述回潮——那等于把闰年 29 号也排除了。 */
const LEAP_RULE = {
  zh: { require: /平年\s*28\s*天[、,，]\s*闰年\s*29\s*天/, forbid: /2\s*月不再出现\s*29/ },
  en: { require: /28 in a common year, 29 in a leap year/, forbid: /February never offers 29/ },
  ja: { require: /平年は28日[、,，]\s*閏年は29日/, forbid: /2月に\s*29\/30\/31\s*は出ない/ },
  ko: { require: /평년은\s*28일[、,，]\s*윤년은\s*29일/, forbid: /2월에\s*29\/30\/31이\s*나오지/ }
};
function leapRuleErrors(allTexts) {
  const out = [];
  for (const lang of LANGS) {
    const s = allTexts[lang] || '';
    const r = LEAP_RULE[lang];
    if (!r.require.test(s)) out.push(FILES[lang] + ': 2 月闰年规则表述缺失（须写明平年 28 / 闰年 29）');
    if (r.forbid.test(s)) out.push(FILES[lang] + ': 旧的「2 月不再出现 29」错误表述回潮');
  }
  return out;
}
errors.push(...leapRuleErrors(texts));

/* 故障注入：改错链接、删当前语言加粗、删章节，确认断言真的判红 */
const sample = texts.en;
if (!switcherErrors(sample.replace('[日本語](README.ja.md)', '[日本語](README.wrong.md)'), 'en', 'selftest').some((e) => e.includes('missing link'))) {
  throw new Error('fault injection failed: wrong README link not detected');
}
if (!switcherErrors(sample.replace('**English**', 'English'), 'en', 'selftest').some((e) => e.includes('current language not bold'))) {
  throw new Error('fault injection failed: missing bold current language not detected');
}
if (headings(sample.replace(/^## .+$/m, '')) === base.h) throw new Error('fault injection failed: removed heading not detected');
/* 闰年表述故障注入：①抹掉正确表述须判「缺失」；②塞回旧错误表述须判「回潮」。 */
const noLeap = Object.assign({}, texts, { en: texts.en.replace('28 in a common year, 29 in a leap year', '28 days') });
if (!leapRuleErrors(noLeap).some((e) => e.includes('闰年规则表述缺失')))
  throw new Error('fault injection failed: removed leap-year rule not detected');
const oldLeap = Object.assign({}, texts, { zh: texts.zh.replace('2 月按年份算天数', '2 月不再出现 29') });
if (!leapRuleErrors(oldLeap).some((e) => e.includes('错误表述回潮')))
  throw new Error('fault injection failed: old "Feb no 29" wording not detected');
console.log('fault injection: 5/5 detected');

if (errors.length) {
  console.error('VERIFY FAIL (' + errors.length + ')');
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
}
console.log('VERIFY OK: 4 READMEs, ' + base.h + ' sections, ' + base.u + ' urls, ' + base.t + ' table rows, mutual switcher links.');
