import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../beta-report.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../beta-feedback.html',import.meta.url),'utf8');
function fixture(search='?build=20261219-scan-recovery1'){
 const nodes={};for(const id of ['reportForm','reportResult','reportText','reportStatus','category','description','loading','diagnostics','safeToShare','copyReport','steps','severity','frequency','gameBuild']){
  assert.match(html,new RegExp('id="'+id+'"'));
  nodes[id]={value:'',checked:false,hidden:true,handlers:{},addEventListener(k,v){this.handlers[k]=v},reportValidity(){return true},focus(){this.focused=true},select(){this.selected=true}};
 }
 let copied=null,prevented=false;
 const navigator={userAgent:'Mozilla/5.0 iPhone Version/18.0 Safari/604.1',clipboard:{writeText:async v=>{copied=v}}};
 vm.runInNewContext(js,{document:{getElementById:k=>nodes[k]},navigator,innerWidth:390,location:{search},URLSearchParams});
 const submit=()=>nodes.reportForm.handlers.submit({preventDefault(){prevented=true}});
 Object.assign(nodes.category,{value:'Scanner'});nodes.description.value='Synthetic scan issue';
 return {nodes,navigator,submit,copied:()=>copied,prevented:()=>prevented};
}
test('consent required, no submission and no optional device info by default',()=>{
 const f=fixture();f.submit();assert.ok(f.prevented());assert.equal(f.nodes.reportResult.hidden,true);
 f.nodes.safeToShare.checked=true;f.submit();assert.equal(f.nodes.reportResult.hidden,false);
 assert.match(f.nodes.reportText.value,/Game build: 20261219-scan-recovery1/);assert.doesNotMatch(f.nodes.reportText.value,/Safari|Compact|Mozilla/);
});
test('impact, frequency, reproduction and optional broad diagnostics',()=>{
 const f=fixture();Object.assign(f.nodes.safeToShare,{checked:true});f.nodes.severity.value='Major problem';f.nodes.frequency.value='Sometimes';f.nodes.steps.value='Open scanner\nScan sample';f.nodes.diagnostics.checked=true;f.nodes.loading.value='3–10 seconds';f.submit();
 for(const value of ['Impact: Major problem','Frequency: Sometimes','Steps to reproduce','Open scanner','Browser family: Safari','Screen category: Compact','3–10 seconds'])assert.ok(f.nodes.reportText.value.includes(value));
 assert.doesNotMatch(f.nodes.reportText.value,/Mozilla|604.1/);
});
test('unknown build and enumerations do not echo arbitrary query values or form options',()=>{
 const f=fixture('?build=private%40example.com');f.nodes.safeToShare.checked=true;f.nodes.severity.value='tampered';f.nodes.category.value='tampered';f.nodes.frequency.value='tampered';f.nodes.gameBuild.value='also tampered';f.nodes.loading.value='tampered';f.nodes.description.value='x'.repeat(2000);f.nodes.steps.value='y'.repeat(1200);f.submit();
 const t=f.nodes.reportText.value;assert.match(t,/Game build: Not available/);assert.match(t,/Category: Other/);assert.doesNotMatch(t,/private|tampered/);assert.ok(!t.includes('x'.repeat(1801)));assert.ok(!t.includes('y'.repeat(1001)));
});
test('copy only on explicit action and manual selection fallback',async()=>{
 const f=fixture();f.nodes.safeToShare.checked=true;f.submit();assert.equal(f.copied(),null);await f.nodes.copyReport.handlers.click();assert.equal(f.copied(),f.nodes.reportText.value);assert.match(f.nodes.reportStatus.textContent,/Nothing has been sent/);
 f.navigator.clipboard=null;await f.nodes.copyReport.handlers.click();assert.ok(f.nodes.reportText.selected);
});
test('editing invalidates preview; blank report cannot be built',()=>{
 const f=fixture();f.nodes.safeToShare.checked=true;f.submit();f.nodes.reportForm.handlers.input();assert.equal(f.nodes.reportResult.hidden,true);assert.equal(f.nodes.reportText.value,'');
 f.nodes.description.value=' ';f.submit();assert.equal(f.nodes.reportResult.hidden,true);assert.ok(f.nodes.description.focused);
});
test('no automatic network, browser storage, account APIs or form action',()=>{
 assert.doesNotMatch(js,/\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|supabase)\b/);
 assert.match(html,/<form id="reportForm" class="report-form">/);
 // Prevent native form submission from exposing player report text if JS fails:
 assert.doesNotMatch(html,/<(?:textarea|input|select)\b[^>]*\bname=/i);
 assert.match(html,/Public gameplay reports only/);
 assert.match(html,/Do not clear browser storage/);
});
test('game link carries only the exact loaded public script build',()=>{
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const hook=[...index.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('betaFeedbackLink'))[1];
 for(const [src,expected] of [['https://example.test/script.js?v=20261219-onboarding1','beta-feedback.html?build=20261219-onboarding1'],['https://example.test/script.js?v=private%40example.com','beta-feedback.html']]){
  const link={href:'beta-feedback.html'};
  vm.runInNewContext(hook,{document:{addEventListener:(_,fn)=>fn(),getElementById:()=>link,querySelector:()=>({src})},location:{href:'https://example.test/'},URL,encodeURIComponent});
  assert.equal(link.href,expected);
 }
});

test("public beta guide matches the activated release limits and explains recovery",()=>{
 const guide=readFileSync(new URL('../beta.html',import.meta.url),'utf8');
 assert.match(guide,/The public beta is open/);
 assert.match(guide,/campaign limits are active during the public beta/);
 const game=readFileSync(new URL("../script.js",import.meta.url),"utf8");
 assert.match(game,/const PUBLIC_BETA_CONTENT_LIMITS = true;/);
 assert.match(guide,/Existing progress beyond the beta limits remains saved/);
 assert.match(guide,/Guest play is available without an account/);
 assert.match(guide,/wider online access and Competitive rankings are not part of the public guest beta/);
 assert.match(guide,/<strong>3<\/strong><h3>Story chapters<\/h3>/);
 assert.match(guide,/<strong>50<\/strong><h3>Standard Arena battles<\/h3>/);
 assert.match(guide,/<strong>50<\/strong><h3>Rival Trainer battles<\/h3>/);
 assert.match(guide,/100 ladder battles in total/);
 assert.match(guide,/Existing testers retain their saved progress/);
 assert.match(guide,/Save &amp; Recovery/);
 assert.match(guide,/href="privacy.html">Privacy &amp; support/);
 assert.match(guide,/Do not include email addresses, save exports, account details, passwords or real barcodes/);
 assert.doesNotMatch(guide,/<script\b/);
});

test("support uses a clear private email route without auto-submitting player information",()=>{
 const support=readFileSync(new URL('../privacy.html',import.meta.url),'utf8');
 const guide=readFileSync(new URL('../beta.html',import.meta.url),'utf8');
 assert.match(support,/id="privateSupportEmail" href="mailto:scanbornmonsters@gmail\.com">scanbornmonsters@gmail\.com<\/a>/);
 assert.match(guide,/href="mailto:scanbornmonsters@gmail\.com"/);
 assert.match(html,/href="privacy\.html#privateSupportEmail">private support<\/a>/);
 assert.doesNotMatch(support,/Dedicated private email support is not active yet/);
 assert.match(support,/Never send passwords, sign-in links or recovery tokens/);
 assert.match(support,/Provider transfer arrangements and the wider children’s data-protection review remain under review/);
 assert.doesNotMatch(support,/<script\b|<form\b/);
 assert.doesNotMatch(js,/scanbornmonsters@gmail\.com|mailto:/);
});


test('public beta guide shares the verified custom domain',()=>{
 const guide=readFileSync(new URL('../beta.html',import.meta.url),'utf8');
 const domain=readFileSync(new URL('../CNAME',import.meta.url),'utf8').trim();
 const origin='https://'+domain;
 assert.ok(guide.includes('<link rel="canonical" href="'+origin+'/beta.html">'));
 assert.ok(guide.includes('<meta property="og:url" content="'+origin+'/beta.html">'));
 assert.ok(guide.includes('<meta property="og:image" content="'+origin+'/assets/beta/cover.jpg">'));
 assert.doesNotMatch(guide,/https:\/\/caint1994\.github\.io\/monster-hunter-game\//);
 assert.match(guide,/The public beta is open/);
});

test('family safety guidance and private reporting links are present without collecting extra information',()=>{
 const support=readFileSync(new URL('../privacy.html',import.meta.url),'utf8');
 const account=readFileSync(new URL('../account.html',import.meta.url),'utf8');
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const guide=readFileSync(new URL('../beta.html',import.meta.url),'utf8');
 assert.match(support,/id="familyPrivacy"/);
 assert.match(support,/id="playerSafety"/);
 assert.match(support,/You can play as a guest without giving Scanborn an email address/);
 assert.match(support,/href="mailto:scanbornmonsters@gmail\.com\?subject=Scanborn%20player%20safety%20report"/);
 assert.match(support,/does not automatically send a report/);
 assert.match(support,/Do not report safety concerns in public GitHub issues/);
 assert.doesNotMatch(support,/<script\b|<form\b|<input\b|<iframe\b/);
 assert.match(account,/id="familyAccountGuidance"[\s\S]*?href="privacy\.html#familyPrivacy" target="_blank" rel="noopener noreferrer"/);
 assert.match(index,/id="hunterClubsHeading"[\s\S]*?href="privacy\.html#playerSafety" target="_blank" rel="noopener noreferrer"/);
 assert.match(index,/id="liveSeekerLobbyTitle"[\s\S]*?href="privacy\.html#playerSafety" target="_blank" rel="noopener noreferrer"/);
 assert.match(index,/id="clubNameSafety">Use a game nickname/);
 assert.match(guide,/href="privacy\.html#familyPrivacy"/);
 assert.match(guide,/href="privacy\.html#playerSafety"/);
 assert.match(html,/href="privacy\.html#playerSafety">report it privately/);
 assert.match(guide,/The public beta is open/);
 assert.doesNotMatch(guide,/<script\b/);
});

test("open beta discloses the known password recovery limitation without requesting secrets",()=>{
 const guide=readFileSync(new URL('../beta.html',import.meta.url),'utf8');
 assert.match(guide,/Password recovery is a known beta issue/);
 assert.match(guide,/href="privacy.html#privateSupportEmail">private account support<\/a>/);
 assert.match(guide,/Do not share passwords, email codes or recovery links/);
});

test("guest-first release advertises only guest gameplay and preserves existing account access",()=>{
 const guide=readFileSync(new URL('../beta.html',import.meta.url),'utf8');
 const account=readFileSync(new URL('../account.html',import.meta.url),'utf8');
 const families=readFileSync(new URL('../families.html',import.meta.url),'utf8');
 assert.match(guide,/href="\.\/\?guest=1">Play Scanborn/);
 assert.match(guide,/New account registration is temporarily paused/);
 assert.match(guide,/href="account.html">Existing testers can log in/);
 assert.match(families,/The public beta starts with guest play/);
 assert.match(account,/const PUBLIC_GUEST_ONLY_BETA = true;/);
 assert.match(account,/id="registerAccount"[^>]*hidden disabled/);
 assert.match(account,/if \(register && PUBLIC_GUEST_ONLY_BETA\)/);
 assert.match(account,/client.auth.signInWithPassword/);
});

test("privacy review records the approved operator, guest storage, retention and accessible rights",()=>{
 const support=readFileSync(new URL('../privacy.html',import.meta.url),'utf8');
 assert.match(support,/Scanborn is operated by Cain Thomas as an individual/);
 assert.match(support,/Guest play does not use cloud account saving/);
 assert.match(support,/id="processingPurpose"/);
 assert.match(support,/id="dataRetention"/);
 assert.match(support,/reviewed for deletion after 12 months/);
 assert.match(support,/not an automatic deletion feature/);
 assert.match(support,/no new automatic deletion of existing saves/);
 assert.match(support,/id="privacyRights"/);
 assert.match(support,/You may object to processing based on legitimate interests/);
 assert.match(support,/https:\/\/ico\.org\.uk\/make-a-complaint\//);
 assert.match(support,/review of provider arrangements is ongoing/);
 assert.doesNotMatch(support,/<(?:form|input|script|iframe)\b/);
});
