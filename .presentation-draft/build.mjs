import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Presentation, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1216-1161-0_26.1216.1161.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const workspaceDir = 'D:/Embeddathon/government-scheme-finder';
const draftDir = path.join(workspaceDir, '.presentation-draft');
const outDir = path.join(workspaceDir, 'presentation');
const finalPath = path.join(outDir, 'JanSahayak_BharatGen_Embeddathon_screenshots.pptx');
const skillDir = 'C:/Users/pallavi/.codex/plugins/cache/openai-primary-runtime/presentations/26.1216.11921/skills/presentations';
const python = 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1216-1161-0_26.1216.1161.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe';
const nodeModules = 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1216-1161-0_26.1216.1161.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';

await fs.mkdir(draftDir, { recursive: true });
await fs.mkdir(outDir, { recursive: true });

const C = {
  terracotta: '#A65D3F', darkTerracotta: '#85452F', cream: '#F8F1E8',
  sand: '#E9D8C8', olive: '#7D8B68', charcoal: '#343A32',
  muted: '#77766F', white: '#FFFFFF', paleOlive: '#EDF0E8', paleTerra: '#F2E4DA',
};
const FONT = 'Arial';
const ppt = Presentation.create({ slideSize: { width: 1280, height: 720 } });
ppt.theme.defaultFont = FONT;

function shape(slide, geom, name, x, y, w, h, fill = 'none', stroke = 'none', sw = 0) {
  return slide.shapes.add({
    geometry: geom, name,
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { style: 'solid', fill: stroke, width: sw },
  });
}
function text(slide, name, value, x, y, w, h, opts = {}) {
  const s = shape(slide, 'textbox', name, x, y, w, h, 'none', 'none', 0);
  s.text = value;
  s.text.insets = 0;
  s.text.style = {
    fontFamily: FONT,
    fontSize: `${opts.pt ?? 18}pt`,
    color: opts.color ?? C.charcoal,
    bold: opts.bold ?? false,
    italic: opts.italic ?? false,
    alignment: opts.align ?? 'left',
    verticalAlignment: opts.valign ?? 'middle',
    wrap: true,
  };
  return s;
}
function line(slide, name, x, y, w, color = C.sand, h = 2) {
  shape(slide, 'rect', name, x, y, w, h, color, 'none', 0);
}
function baseSlide(title, subtitle, page, dark = false) {
  const s = ppt.slides.add();
  s.background.fill = dark ? C.charcoal : C.cream;
  const fg = dark ? C.cream : C.charcoal;
  text(s, 'Slide title', title, 72, 42, 1136, 54, { pt: 30, bold: true, color: fg });
  if (subtitle) text(s, 'Subtitle', subtitle, 72, 100, 1136, 40, { pt: 15, color: dark ? C.sand : C.muted });
  line(s, 'Title rule', 72, 151, 940, dark ? '#69705F' : C.sand, 2);
  if (page) {
    text(s, 'Deck name', 'JANSAHAYAK  /  BHARATGEN EMBEDDATHON', 72, 678, 780, 16, { pt: 8.5, color: dark ? C.sand : C.muted });
    text(s, 'Page number', String(page).padStart(2, '0'), 1168, 674, 40, 22, { pt: 10, color: dark ? C.sand : C.muted, align: 'right' });
  }
  return s;
}
function bar(slide, name, label, val, max, x, y, width, color, scoreText = val.toFixed(3)) {
  text(slide, `${name}-label`, label, x, y, 235, 30, { pt: 14.5, bold: label === 'Farmer assistance' });
  shape(slide, 'roundRect', `${name}-track`, x + 247, y + 5, width, 18, C.sand, 'none', 0);
  shape(slide, 'roundRect', `${name}-value`, x + 247, y + 5, width * val / max, 18, color, 'none', 0);
  text(slide, `${name}-score`, scoreText, x + 247 + width + 14, y, 78, 30, { pt: 14, bold: true, color: C.charcoal });
}
function addNote(slide, note) { slide.speakerNotes.text = note; }
async function addScreenshot(slide, name, imagePath, alt, position) {
  const data = await fs.readFile(imagePath);
  const blob = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
  return slide.images.add({ blob, contentType: 'image/png', alt, fit: 'contain', name, position });
}

// 1. Cover: native editable visual about a question resolving into a scheme match.
{
  const s = ppt.slides.add();
  s.background.fill = C.charcoal;
  shape(s, 'rect', 'Cover right field', 750, 0, 530, 720, C.cream, 'none', 0);
  text(s, 'Cover eyebrow', 'BHARATGEN EMBEDDATHON 2026', 82, 84, 580, 32, { pt: 13, bold: true, color: C.sand });
  text(s, 'Cover title', 'JanSahayak', 82, 166, 600, 75, { pt: 44, bold: true, color: C.cream });
  text(s, 'Cover descriptor', 'Government Scheme Finder', 84, 248, 590, 48, { pt: 25, bold: true, color: C.sand });
  text(s, 'Cover summary', 'Meaning based scheme search for people asking in their own language.', 84, 328, 550, 86, { pt: 19, color: C.cream });
  line(s, 'Cover accent', 84, 450, 104, C.terracotta, 5);
  text(s, 'Cover model', 'Built with the BharatGen Param 2 Embedding API', 84, 476, 570, 34, { pt: 15, color: C.sand });
  text(s, 'Cover date', 'Project findings  |  17 December 2026', 84, 634, 570, 24, { pt: 11, italic: true, color: C.sand });
  // Schematic query-to-meaning illustration, built from editable shapes.
  shape(s, 'roundRect', 'Question document', 810, 235, 164, 198, C.white, C.sand, 2);
  text(s, 'Query mark', 'शेतकरी?', 826, 268, 132, 54, { pt: 23, bold: true, color: C.terracotta, align: 'center' });
  line(s, 'Doc line 1', 836, 340, 112, C.sand, 5);
  line(s, 'Doc line 2', 836, 360, 88, C.sand, 5);
  line(s, 'Doc line 3', 836, 380, 102, C.sand, 5);
  const dots = [[1025,257,14],[1064,281,10],[1100,250,8],[1144,286,12],[1191,253,9],[1039,327,9],[1080,349,14],[1124,326,8],[1174,355,12],[1035,406,12],[1082,420,8],[1133,399,13],[1181,426,8]];
  dots.forEach(([x,y,d],i) => shape(s,'ellipse',`Language vector ${i+1}`,x,y,d,d,i%3===0?C.olive:i%3===1?C.terracotta:C.sand,'none',0));
  shape(s, 'ellipse', 'Shared meaning point outer', 1080, 488, 88, 88, C.paleOlive, C.olive, 2);
  shape(s, 'ellipse', 'Shared meaning point inner', 1102, 510, 44, 44, C.olive, 'none', 0);
  text(s, 'Illustration caption', 'One intent, many ways to ask', 820, 604, 370, 28, { pt: 13, italic: true, color: C.muted, align: 'center' });
  addNote(s, 'Project: JanSahayak Government Scheme Finder. Product details and palette come from the supplied repository and evaluation notes. The artwork is an editable schematic illustration, not a model output or measured embedding visualization. Public event context: https://bharatgen.com/events/techfest-2026/');
}

// 2. User problem.
{
  const s = baseSlide('Finding the right scheme starts with the question', 'A citizen may describe a need in everyday language while scheme details use formal terms', 2);
  text(s, 'Example query label', 'A farmer asks', 78, 190, 380, 34, { pt: 16, bold: true, color: C.terracotta });
  shape(s, 'roundRect', 'Marathi query panel', 78, 235, 510, 192, C.white, C.sand, 1);
  text(s, 'Marathi example', '“माझ्या पिकांसाठी आर्थिक मदत मिळू शकते का?”', 108, 270, 450, 88, { pt: 24, bold: true, color: C.charcoal });
  text(s, 'Translation', 'Can I get financial help for my crops?', 108, 370, 450, 34, { pt: 15, color: C.muted });
  text(s, 'Search response heading', 'JanSahayak searches by meaning', 688, 202, 480, 36, { pt: 19, bold: true, color: C.charcoal });
  const steps = [
    ['01', 'Understand intent', 'Farmer seeking crop support'],
    ['02', 'Rank schemes', 'Compare query with scheme text'],
    ['03', 'Show useful details', 'Benefit, eligibility, official link'],
  ];
  steps.forEach((st, i) => {
    const y = 264 + i * 108;
    shape(s, 'ellipse', `Step ${i+1} dot`, 690, y, 46, 46, i === 2 ? C.olive : C.terracotta, 'none', 0);
    text(s, `Step ${i+1} number`, st[0], 690, y, 46, 46, { pt: 13, bold: true, color: C.white, align: 'center' });
    text(s, `Step ${i+1} title`, st[1], 758, y - 2, 420, 30, { pt: 17, bold: true });
    text(s, `Step ${i+1} detail`, st[2], 758, y + 32, 420, 32, { pt: 14.5, color: C.muted });
    if (i < 2) line(s, `Step connector ${i+1}`, 712, y + 49, 2, C.sand, 59);
  });
  text(s, 'Caution', 'Search results guide discovery. They do not decide eligibility.', 78, 548, 1080, 44, { pt: 17, bold: true, color: C.darkTerracotta });
  addNote(s, 'The project frames a citizen-facing government scheme search problem. The supplied dataset stores scheme name, category, eligibility, benefits, documents, official URL and searchable text. BharatGen event materials describe Param 2 Embedding as supporting meaning based cross-language search: https://bharatgen.com/events/techfest-2026/');
}

// 3. Product screenshot.
{
  const s = baseSlide('JanSahayak starts with a plain-language question', 'The search screen asks what kind of help the person needs and lets them choose a language', 3);
  await addScreenshot(s,'Search screen screenshot','C:/Users/pallavi/AppData/Local/Temp/codex-clipboard-58dcd352-1d18-4960-8ff8-41495a066819.png','Screenshot of JanSahayak search page with query box, language selector and example prompts',{left:170,top:170,width:940,height:470});
  text(s,'Search screen caption','Search page from the JanSahayak local demo',150,643,980,22,{pt:11,color:C.muted,align:'center'});
  addNote(s,'User supplied screenshot of the project website, captured at a local development address. The displayed page includes a plain-language query box, language selector and example prompts. It is a screenshot, while all surrounding slide text remains editable.');
}

// 4. Product result screenshot.
{
  const s = baseSlide('The results page shows ranked scheme suggestions', 'Example from the project demo for the query “scholarship for girls”', 4);
  await addScreenshot(s,'Results screen screenshot','C:/Users/pallavi/AppData/Local/Temp/codex-clipboard-537ceca4-cfc9-4ad0-9e33-bccf8a78ef51.png','Screenshot of JanSahayak results showing three scheme suggestions with similarity scores',{left:185,top:170,width:910,height:470});
  text(s,'Results screen caption','Example product output  |  similarity scores help rank candidates',185,643,910,22,{pt:11,color:C.muted,align:'center'});
  addNote(s,'User supplied screenshot of a JanSahayak demo result for the English query “scholarship for girls”. It displays AICTE Pragati Scholarship, Beti Bachao Beti Padhao and Sukanya Samriddhi Account Scheme with similarity scores. These are example results shown by the product and are not the labelled benchmark findings reported later in the deck.');
}

// 5. Cross language findings.
{
  const s = baseSlide('Farmer intent matched across four languages', 'Similarity ranged from 0.961 to 0.995 for equivalent farmer-assistance queries', 5);
  const vals=[['Marathi',0.995],['Hindi',0.987],['Tamil',0.975],['English',0.961],['Unrelated query',0.631]];
  vals.forEach((d,i)=>bar(s,`Language ${i+1}`,d[0],d[1],1.0,90,205+i*69,430,i===4?C.muted:(i===0?C.terracotta:C.olive),d[1].toFixed(3)));
  shape(s,'roundRect','Finding panel',900,232,295,254,C.white,C.sand,1);
  text(s,'Finding score range','0.961–0.995',918,270,258,64,{pt:28,bold:true,color:C.terracotta,align:'center'});
  text(s,'Finding descriptor','Across English, Hindi, Marathi and Tamil',920,342,254,54,{pt:14.5,bold:true,align:'center'});
  line(s,'Finding separator',948,410,198,C.sand,2);
  text(s,'Finding caution','One query family only. This is an encouraging signal, not a broad language benchmark.',918,432,258,76,{pt:13,color:C.muted,align:'center'});
  text(s,'Experiment source','Experiment 2  |  Marathi farmer intent as the reference query',90,576,1040,28,{pt:11,color:C.muted});
  addNote(s,'Source: supplied project evaluation report, Experiment 2. Marathi base query: “मी एक शेतकरी आहे आणि मला सरकारी आर्थिक मदत हवी आहे.” Scores: English 0.961, Hindi 0.987, Marathi 0.995, Tamil 0.975, unrelated query 0.631. Individual examples only; no statistical generalization.');
}

// 6. Category distinction sensitivity.
{
  const s = baseSlide('Category ranking shifted with query wording', 'Two farmer-category experiments returned different rankings after the prompts were reformulated', 6);
  text(s,'Unexpected result header','Initial wording',88,194,475,36,{pt:18,bold:true,color:C.darkTerracotta});
  text(s,'Revised result header','More descriptive wording',665,194,510,36,{pt:18,bold:true,color:C.olive});
  line(s,'Left panel rule',88,236,490,C.sand,2); line(s,'Right panel rule',665,236,510,C.sand,2);
  const left=[['Travel',0.630],['Farmer assistance',0.616],['Student scholarship',0.477],['Health insurance',0.463]];
  left.forEach((d,i)=>bar(s,`Initial ${i+1}`,d[0],d[1],1,91,264+i*56,220,d[0]==='Travel'?C.terracotta:C.olive,d[1].toFixed(3)));
  const right=[['Farmer assistance',0.837],['Student scholarship',0.601],['Health insurance',0.537],['Travel',0.430]];
  right.forEach((d,i)=>bar(s,`Revised ${i+1}`,d[0],d[1],1,668,264+i*56,220,d[0]==='Farmer assistance'?C.terracotta:C.olive,d[1].toFixed(3)));
  text(s,'Interpretation','The result points to wording sensitivity. It does not establish a general category error rate.',90,520,1080,50,{pt:18,bold:true,color:C.charcoal});
  text(s,'Method note','Candidate wording and query context differed between experiments.',90,584,1080,25,{pt:11,color:C.muted});
  addNote(s,'Source: supplied project evaluation report, Experiments 3 and 4. Experiment 3 scores: farmer assistance .616, scholarship .477, health .463, travel .630. Experiment 4 with descriptive sentences: farmer .837, scholarship .601, health .537, travel .430. The candidate sentences and base query were reformulated, so the two experiments do not isolate a single causal factor.');
}

// 7. Paraphrase robustness.
{
  const s = baseSlide('Farmer help ranked first in four Marathi paraphrases', 'The candidate scheme descriptions stayed fixed while the user query changed', 7);
  const vals=[0.794,0.760,0.772,0.710];
  const labels=['Subsidy for farming','Help for crop costs','Seeds for my farm','Schemes for landowners'];
  vals.forEach((v,i)=>{
    const x=105+i*277;
    text(s,`Paraphrase ${i+1} label`,`QUERY ${i+1}`,x,218,230,28,{pt:12,bold:true,color:C.terracotta});
    shape(s,'roundRect',`Paraphrase panel ${i+1}`,x,255,224,240,C.white,C.sand,1);
    shape(s,'ellipse',`Paraphrase rank circle ${i+1}`,x+77,286,70,70,C.paleOlive,C.olive,1);
    text(s,`Paraphrase rank ${i+1}`,'#1',x+77,286,70,70,{pt:24,bold:true,color:C.olive,align:'center'});
    text(s,`Paraphrase score ${i+1}`,v.toFixed(3),x+24,374,176,44,{pt:25,bold:true,color:C.charcoal,align:'center'});
    text(s,`Paraphrase intent ${i+1}`,labels[i],x+18,432,188,38,{pt:13,color:C.muted,align:'center'});
  });
  text(s,'Top one metric','4 / 4',116,548,260,62,{pt:34,bold:true,color:C.terracotta,align:'center'});
  text(s,'Top one explanation','Top 1 consistency in this small test set',390,548,700,62,{pt:20,bold:true});
  text(s,'Scope note','Four queries and four fixed candidate descriptions. More varied paraphrases are needed.',116,616,1040,24,{pt:11,color:C.muted});
  addNote(s,'Source: supplied project evaluation report, Experiment 5. Marathi farmer-assistance scores across four paraphrases were .794, .760, .772 and .710. Farmer assistance ranked first in 4/4 queries. The report labels this 100% Top-1 consistency for this test set; do not generalize beyond these four examples.');
}

// 8. Product evaluation readiness.
{
  const s = baseSlide('A retrieval benchmark is ready to run', 'The labelled test set and metrics runner exist, but no benchmark output is recorded yet', 8);
  const stats=[['100','scheme records'],['16','labelled queries'],['4','query languages'],['3','results per search']];
  stats.forEach((d,i)=>{
    const x=80+i*285;
    text(s,`Benchmark stat value ${i+1}`,d[0],x,210,244,70,{pt:35,bold:true,color:i===0?C.terracotta:C.olive,align:'center'});
    line(s,`Benchmark stat line ${i+1}`,x+56,286,132,C.sand,2);
    text(s,`Benchmark stat label ${i+1}`,d[1],x,302,244,48,{pt:16,bold:true,align:'center'});
  });
  text(s,'Metrics heading','Planned measures in the repository runner',82,390,730,34,{pt:18,bold:true});
  const metrics=[
    ['Recall@3','Did a labelled relevant scheme appear in the top three?'],
    ['MRR','How high did the first relevant result rank?'],
    ['Latency','How long did each search take?'],
  ];
  metrics.forEach((m,i)=>{
    const y=440+i*56;
    text(s,`Metric name ${i+1}`,m[0],90,y,190,36,{pt:17,bold:true,color:C.darkTerracotta});
    text(s,`Metric description ${i+1}`,m[1],286,y,880,36,{pt:15,color:C.muted});
  });
  shape(s,'roundRect','Benchmark status strip',82,622,1090,34,C.paleTerra,'none',0);
  text(s,'Benchmark status','Benchmark queries are prepared. Retrieval scores remain to be measured.',96,622,1060,34,{pt:13,bold:true,color:C.darkTerracotta,align:'center'});
  addNote(s,'Source: evaluation/evaluation_queries.json contains 16 manually labelled sample queries, four each in English, Hindi, Marathi and Gujarati. evaluation/evaluate_search.py computes Recall@3, MRR and query latency, and writes per-query rankings to evaluation/results. At deck creation no evaluation/results output existed. The counts in this slide describe the benchmark inputs and runner, not measured performance.');
}

// 9. Evidence and limitations.
{
  const s = baseSlide('Current evidence supports a prototype', 'Separate promising embedding behavior from scheme retrieval accuracy and user outcomes', 9);
  text(s,'Supported header','What the current tests support',84,194,500,38,{pt:18,bold:true,color:C.olive});
  text(s,'Pending header','What remains to be measured',673,194,500,38,{pt:18,bold:true,color:C.terracotta});
  line(s,'Supported rule',84,238,490,C.sand,2); line(s,'Pending rule',673,238,500,C.sand,2);
  const good=['High similarity for four equivalent language versions','Farmer assistance ranked first in 4/4 tested Marathi paraphrases','A 100-record catalogue and a working top-3 search pipeline'];
  const todo=['Recall@3, MRR and latency on the labelled queries','Ranking quality across categories and harder negatives','Eligibility correctness and usefulness for real users'];
  good.forEach((v,i)=>{
    const y=270+i*89;
    shape(s,'ellipse',`Evidence marker ${i+1}`,90,y+7,16,16,C.olive,'none',0);
    text(s,`Evidence line ${i+1}`,v,123,y,435,62,{pt:16});
  });
  todo.forEach((v,i)=>{
    const y=270+i*89;
    shape(s,'ellipse',`Pending marker ${i+1}`,679,y+7,16,16,C.terracotta,'none',0);
    text(s,`Pending line ${i+1}`,v,712,y,435,62,{pt:16});
  });
  shape(s,'roundRect','Interpretation box',84,554,1090,68,C.white,C.sand,1);
  text(s,'Interpretation text','Cosine similarity is a ranking score. It is not a probability, eligibility decision or accuracy metric.',104,564,1048,48,{pt:16,bold:true,color:C.darkTerracotta,align:'center'});
  addNote(s,'The embedding findings and limitations come from the supplied evaluation report. Product implementation details come from search.py and README. The retrieval benchmark is specified in the repository but has not yet been executed into a results file. No user study, eligibility audit, Precision@K, Recall@K or MRR measurement is included in the supplied results.');
}

// 10. Future plans.
{
  const s = baseSlide('Future plans for a more accessible scheme finder', 'Planned improvements will keep scheme information current and make search easier to use', 10, true);
  const tasks=[
    ['01','Connect to official scheme websites','Fetch current scheme details, benefits and eligibility updates.'],
    ['02','Support more Indian languages','Expand beyond the four languages currently available in the app.'],
    ['03','Add voice search and spoken results','Let people ask questions and hear scheme information aloud.'],
    ['04','Check freshness and accessibility','Show official sources and test the experience with users.'],
  ];
  tasks.forEach((t,i)=>{
    const y=196+i*96;
    text(s,`Roadmap number ${i+1}`,t[0],88,y,58,42,{pt:21,bold:true,color:i===3?C.olive:C.sand});
    text(s,`Roadmap title ${i+1}`,t[1],164,y-2,470,38,{pt:18,bold:true,color:C.cream});
    text(s,`Roadmap detail ${i+1}`,t[2],164,y+37,800,32,{pt:14,color:C.sand});
    if(i<3) line(s,`Roadmap rule ${i+1}`,164,y+80,940,'#555C50',1);
  });
  shape(s,'roundRect','Final conclusion panel',164,598,950,54,'#454C42','#69705F',1);
  text(s,'Final conclusion','Live scheme information. More languages. Voice access.',184,598,910,54,{pt:18,bold:true,color:C.cream,align:'center'});
  addNote(s,'Future plans supplied by the project owner: connect to official scheme websites for fresher data, add support for additional Indian languages, and add voice input and spoken results. These are proposed capabilities and are not described as current features. A further plan is to verify source freshness and accessibility with users.');
}

if (ppt.slides.items.length !== 10) throw new Error(`Expected 10 slides, found ${ppt.slides.items.length}`);
for (let i=0; i<ppt.slides.items.length; i++) {
  const blob = await ppt.export({ slide: ppt.slides.items[i], format: 'png', scale: 1 });
  await fs.writeFile(path.join(draftDir, `slide-${String(i+1).padStart(2,'0')}.png`), new Uint8Array(await blob.arrayBuffer()));
}
const montage = await ppt.export({ format: 'webp', montage: true });
await fs.writeFile(path.join(draftDir, 'montage.webp'), new Uint8Array(await montage.arrayBuffer()));
const candidatePath = path.join(draftDir, 'candidate.pptx');
await (await PresentationFile.exportPptx(ppt)).save(candidatePath);

const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, 'container_tools/artifact_tool_utils.mjs')).href);
const finalResult = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath,
  pythonExecutable: python,
  integrityValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs: ['--expected-slide-size-emu', '12192000,6858000', '--validate-bullet-geometry', '--cover-role', 'cover'],
  requestedSlideCount: 10,
  explicitTotalSlideCount: 10,
  requiredNativeTableOwnerSlides: [],
  requiredNativeChartOwnerSlides: [],
  fontPolicy: { basis: 'design', families: [FONT] },
  verifyArtifactToolImport: true,
  receiptPath: path.join(draftDir, 'validation.json'),
});
console.log(JSON.stringify({ finalPath: finalResult.finalPath, slideCount: ppt.slides.items.length, receiptPath: finalResult.receiptPath }, null, 2));
