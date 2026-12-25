'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const html = document.documentElement;
const themeButton = $('.theme-toggle');
function setTheme(theme) {
  html.dataset.theme = theme;
  themeButton.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
  $('span', themeButton).textContent = theme === 'dark' ? '☀' : '◐';
  $('meta[name="theme-color"]').content = theme === 'dark' ? '#111c20' : '#f7f9f8';
  try { localStorage.setItem('sk-theme', theme); } catch {}
}
try { setTheme(localStorage.getItem('sk-theme') === 'dark' ? 'dark' : 'light'); } catch { setTheme('light'); }
themeButton.addEventListener('click', () => setTheme(html.dataset.theme === 'dark' ? 'light' : 'dark'));
const menu = $('.menu-button'), nav = $('#navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
$$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
function updateProgress() {
  const total = html.scrollHeight - innerHeight;
  $('.progress').style.width = (total > 0 ? Math.min(100, scrollY / total * 100) : 0) + '%';
  let active='';
  for (const link of $$('a', nav)) {
    const section = $(link.hash);
    if (section && section.getBoundingClientRect().top < 155) active=link.hash;
  }
  $$('a', nav).forEach(a => {
    if (a.hash === active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
    a.classList.toggle('active', a.hash === active);
  });
}
addEventListener('scroll', updateProgress, {passive:true});
addEventListener('resize', updateProgress);
updateProgress();

$$('.filter').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.filter;
  $$('.filter').forEach(b => {
    b.classList.toggle('active', b === button);
    b.setAttribute('aria-pressed', String(b === button));
  });
  $$('.project').forEach(p => p.hidden = key !== 'all' && p.dataset.category !== key);
}));

const cases = {
  healthcare: {
    image:'health.png', category:'Healthcare analytics · Merilytics', title:'Medical expenses & consumption',
    challenge:'Complex hospital reporting workflows needed faster SQL transformations, consistent ingestion across source systems, and more dependable datasets for business users.',
    approach:['Built ingestion pipelines with Azure Data Factory across SFTP, REST APIs, Dynamics 365 and SharePoint.','Optimized Databricks SQL and PySpark transformations and built analytical datasets for Power BI.','Implemented automated data checks and validation routines to improve quality and consistency.'],
    metrics:[['94.4%','SQL runtime reduction (3 hours to 10 minutes)'],['15%','Reduction in data inconsistencies'],['30%','Improvement in dashboard performance']],
    tags:['Azure Data Factory','Databricks','SQL','PySpark','Power BI','Data quality'],
    chart: true
  },
  supply: {
    image:'supply.png', category:'Supply chain · Tredence / Novelis', title:'Enterprise supply chain lakehouse',
    challenge:'Production, planning, inventory, shipping and financial data needed resilient, incremental processing across multiple SAP source systems and enterprise models.',
    approach:['Enhanced 50+ Databricks jobs orchestrated through Apache Airflow.','Contributed to enterprise models across inventory, production planning, goods movement and financial reporting.','Optimized financial inventory reporting and supported platform upgrades, environment validation, and column-level security.'],
    metrics:[['50+','Production jobs enhanced'],['65–70%','Financial inventory reporting optimization'],['99%','Pipeline continuity during platform upgrade']],
    tags:['Apache Airflow','Databricks','SAP','Delta Lake','PySpark','Spark SQL','Column-level security']
  },
  modernization: {
    image:'migration.png', category:'Modernization · Tredence / Bayada', title:'AI-assisted legacy migration',
    challenge:'Legacy C# and .NET integrations needed to be understood and translated into maintainable, governed cloud-native data pipelines.',
    approach:['Used AI-assisted analysis to understand integration flows, SQL Server logic, REST APIs and file transfers.','Converted legacy patterns into reusable PySpark and Databricks Workflows components with Delta Lake.','Supported automated validations, environment-specific catalogs, Databricks Asset Bundles and approval-based release workflows.'],
    metrics:[['PySpark','Cloud-native transformation'],['CI/CD','Governed deployment patterns'],['Validation','Automated data checks']],
    tags:['PySpark','Databricks Workflows','Delta Lake','Unity Catalog','Asset Bundles','AI-assisted discovery']
  }
};
function fillTags(el, tags) { el.replaceChildren(...tags.map(t => { const s=document.createElement('span'); s.textContent=t;return s; })); }
const dialog = $('#case-dialog');
let lastCaseButton;
function openCase(key, button) {
  const c = cases[key]; if (!c) return;
  lastCaseButton=button;
  $('#case-image').src=c.image;
  $('#case-category').textContent=c.category;
  $('#case-title').textContent=c.title;
  $('#case-challenge').textContent=c.challenge;
  $('#case-approach').replaceChildren(...c.approach.map(text => {const li=document.createElement('li');li.textContent=text;return li;}));
  $('#case-metrics').replaceChildren(...c.metrics.map(([n,l]) => {
    const item=document.createElement('div'), value=document.createElement('strong'), label=document.createElement('small');
    value.textContent=n; label.textContent=l; item.append(value,label); return item;
  }));
  $('#case-chart').innerHTML=c.chart ? '<div class="runtime-chart"><b>SQL workload runtime comparison</b><div class="chart-row"><div class="bar-label"><span>Before optimization</span><b>180 min</b></div><div class="chart-track"><span style="width:100%"></span></div></div><div class="chart-row"><div class="bar-label"><span>After optimization</span><b>10 min</b></div><div class="chart-track"><span class="after" style="width:5.56%"></span></div></div></div>' : '';
  fillTags($('#case-tags'), c.tags);
  if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open','');
  document.body.classList.add('modal-open'); dialog.scrollTop=0;
}
function closeCase() {
  if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
  document.body.classList.remove('modal-open');
}
$$('.case-button').forEach(b => b.addEventListener('click', () => openCase(b.dataset.case,b)));
$$('.close-dialog,.close-dialog-text').forEach(b => b.addEventListener('click', closeCase));
dialog.addEventListener('click', e => { if(e.target===dialog) closeCase(); });
dialog.addEventListener('close', () => {document.body.classList.remove('modal-open');lastCaseButton?.focus({preventScroll:true});});
$('.case-contact').addEventListener('click', closeCase);

const stages=[
  {label:'DATA SOURCES',title:'Connect enterprise systems.',desc:'Bring structured and semi-structured data from SAP, Dynamics 365, REST APIs, SFTP, SQL Server and SharePoint into a consistent ingestion flow.',tags:['SAP','D365','REST APIs','SFTP','SQL Server'],diagram:'<div class="diagram sources-diagram"><div><i></i>SAP</div><div><i></i>REST APIs</div><div><i></i>SQL / Files</div><div class="diagram-line"></div><div class="diagram-result">Source data</div></div>'},
  {label:'INGESTION',title:'Ingest data reliably.',desc:'Use parameterized orchestration, incremental loads and dependency-aware jobs to bring data into cloud storage, with logging and retry patterns.',tags:['Azure Data Factory','Apache Airflow','Databricks Jobs','ADLS Gen2'],diagram:'<div class="diagram wide-diagram"><div><i></i>Source connectors</div><div class="diagram-line"></div><div>ADF / Airflow orchestration</div><div class="diagram-line"></div><div class="diagram-result">Landing zone · ADLS Gen2</div></div>'},
  {label:'LAKEHOUSE',title:'Transform raw data into business models.',desc:'Build medallion pipelines with incremental transformations, Delta Lake tables, SCD logic and enterprise data models — from raw records to curated facts and dimensions.',tags:['Databricks','PySpark','Spark SQL','Delta Lake','Medallion'],diagram:'<div class="diagram layer-diagram"><div class="bronze">Bronze<br>Raw data</div><div class="silver">Silver<br>Clean data</div><div class="gold">Gold<br>Business data</div><div class="diagram-line"></div><div class="diagram-result">Delta Lake · curated data</div></div>'},
  {label:'GOVERNANCE',title:'Keep the platform trusted and controlled.',desc:'Apply automated quality checks, validation, access controls, catalog governance and environment-specific deployment patterns to support reliable production systems.',tags:['Unity Catalog','Data quality','Key Vault','Column-level security'],diagram:'<div class="diagram wide-diagram"><div><i></i>Validation & quality rules</div><div class="diagram-line"></div><div>Catalog · permissions · security</div><div class="diagram-line"></div><div class="diagram-result">Trusted, governed data</div></div>'},
  {label:'DELIVERY',title:'Deliver actionable business insights.',desc:'Expose curated facts, dimensions and summary datasets to analytics teams through SQL and Power BI, optimizing workloads and validating outputs for business reporting.',tags:['Power BI','Spark SQL','Star schema','KPI models'],diagram:'<div class="diagram sources-diagram"><div class="diagram-result">Curated gold models</div><div class="diagram-line"></div><div><i></i>Power BI</div><div><i></i>SQL users</div><div><i></i>Reports</div></div>'}
];
let currentStage=0;
const stageTabs=$$('.step'), prev=$('#prev-stage'), next=$('#next-stage');
function renderStage(i) {
  currentStage=i; const s=stages[i];
  stageTabs.forEach((b,j)=> {b.classList.toggle('active',j===i);b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1;});
  $('#stage-panel').setAttribute('aria-labelledby','stage-tab-'+i);
  $('#stage-label').textContent=String(i+1).padStart(2,'0')+' / '+s.label;
  $('#stage-title').textContent=s.title; $('#stage-desc').textContent=s.desc;
  fillTags($('#stage-tags'),s.tags); $('#stage-visual').innerHTML=s.diagram;
  $('#stage-count').textContent='Stage '+(i+1)+' of '+stages.length;
  prev.disabled=i===0; next.disabled=i===stages.length-1;
}
function setupTabs(tabs, render) {
  tabs.forEach((button,i) => {
    button.addEventListener('click',()=>render(i));
    button.addEventListener('keydown',e=>{
      let target;
      if(e.key==='ArrowRight'||e.key==='ArrowDown') target=(i+1)%tabs.length;
      if(e.key==='ArrowLeft'||e.key==='ArrowUp') target=(i-1+tabs.length)%tabs.length;
      if(e.key==='Home') target=0; if(e.key==='End') target=tabs.length-1;
      if(target!==undefined){e.preventDefault();render(target);tabs[target].focus();}
    });
  });
}
setupTabs(stageTabs,renderStage);
prev.addEventListener('click',()=>{if(currentStage>0)renderStage(currentStage-1);});
next.addEventListener('click',()=>{if(currentStage<stages.length-1)renderStage(currentStage+1);});
const skills=[
  ['Cloud data engineering','Azure cloud','Designing secure, cloud-native ingestion, storage and integration solutions across enterprise data sources.',[['ADF','Azure Data Factory','Dynamic orchestration and ingestion'],['ADLS','ADLS Gen2','Lakehouse storage'],['SQL','Azure Synapse','Cloud analytics'],['KV','Key Vault','Credential management'],['BLOB','Blob Storage','File ingestion and staging'],['LA','Logic Apps','Integration workflows']]],
  ['Lakehouse engineering','Databricks & Spark','Designing scalable batch and incremental transformations, lakehouse tables and analytics-ready datasets.',[['DB','Databricks','Lakehouse engineering'],['PY','PySpark','Distributed transformations'],['SQL','Spark SQL','Data processing'],['Δ','Delta Lake','Reliable table operations'],['DLT','Delta Live Tables','Managed declarative pipelines'],['UC','Unity Catalog','Data discovery and governance']]],
  ['Production workflows','Orchestration & DevOps','Building dependency-aware workflows, reusable release patterns and production job orchestration.',[['AF','Apache Airflow','DAG orchestration'],['DB','Databricks Workflows','Production jobs'],['ADF','Azure Data Factory','Parameterized pipelines'],['DAB','Asset Bundles','Deployment patterns'],['GIT','Git & Azure DevOps','Version control / release workflows'],['JIRA','Jira','Engineering delivery']]],
  ['Business data','Data modeling & analytics','Translating enterprise requirements into trusted business models, reusable transformations and reporting datasets.',[['DIM','Dimensional modeling','Facts and dimensions'],['SCD','SCD 1 & 2','Historical and current data'],['CDC','Incremental loads','Change data processing'],['SQL','SQL Server / Spark SQL','Transformations and queries'],['BI','Power BI','Business reporting'],['KPI','KPI modeling','Analytical datasets']]],
  ['Trusted platforms','Governance & reliability','Supporting reliable production pipelines through validation, access management and governed releases.',[['UC','Unity Catalog','Catalog governance'],['DQ','Data quality','Checks and validation'],['KV','Key Vault','Secrets management'],['RLS','Row / column security','Access controls'],['QA','Environment validation','QA / preproduction checks'],['LOG','Pipeline monitoring','Operational reliability']]],
  ['Scale and efficiency','Performance engineering','Diagnosing expensive workloads and tuning distributed data processing for improved runtime and throughput.',[['AQE','Adaptive query execution','Runtime optimization'],['JOIN','Broadcast joins','Efficient joins'],['SKEW','Skew handling','Balanced processing'],['PART','Partitioning','Data layout'],['PLAN','SQL execution plans','Query analysis'],['CACHE','Caching / persistence','Reuse of computed data']]]
];
const skillTabs=$$('.skill-tab');
function renderSkill(i) {
  const [label,title,desc,tools]=skills[i];
  skillTabs.forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1;});
  $('#skill-panel').setAttribute('aria-labelledby','skill-tab-'+i);
  $('.skill-panel-label').textContent=label.toUpperCase();
  $('#skill-title').textContent=title;$('#skill-desc').textContent=desc;
  $('#skill-tools').replaceChildren(...tools.map(([short,name,detail])=>{
    const el=document.createElement('div'), s=document.createElement('span'),b=document.createElement('b'),sm=document.createElement('small');
    s.textContent=short;b.textContent=name;sm.textContent=detail;el.append(s,b,sm);return el;
  }));
}
setupTabs(skillTabs,renderSkill);
$('.copy-button').addEventListener('click', async e => {
  const email=e.currentTarget.dataset.email;
  try { await navigator.clipboard.writeText(email);$('.copy-status').textContent='Email address copied.'; }
  catch { $('.copy-status').textContent='Email: '+email; }
});
