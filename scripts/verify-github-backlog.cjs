/* Read-only remote verification. Project rules/IDs come from the supplied index, not this reusable checker. */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const args=process.argv.slice(2),arg=(n,d)=>args.includes(n)?args[args.indexOf(n)+1]:d;
const file=arg('--index','docs/backlog/issue-index.json'),output=arg('--output','docs/backlog/verification.json');
const index=JSON.parse(fs.readFileSync(file,'utf8')),items=index.items;
const repoParts=new URL(index.repository).pathname.split('/').filter(Boolean),owner=repoParts[0],repo=repoParts[1];
const projectParts=new URL(index.project).pathname.split('/').filter(Boolean),projectOwner=projectParts[1],projectNumber=projectParts[3];
const cli=(a,input)=>JSON.parse(execFileSync('gh',a,{encoding:'utf8',input:input===undefined?undefined:JSON.stringify(input),timeout:45000,maxBuffer:30e6}));
function gql(query,variables={}){const r=cli(['api','graphql','--input','-'],{query,variables});if(r.errors)throw Error(JSON.stringify(r.errors));return r.data;}
const project=cli(['project','view',projectNumber,'--owner',projectOwner,'--format','json']);
let after=null,issues=[];do{const c=gql('query($owner:String!,$repo:String!,$after:String){repository(owner:$owner,name:$repo){issues(first:100,after:$after){nodes{id number state title body parent{id} blockedBy(first:50){nodes{id}} subIssuesSummary{total}}pageInfo{hasNextPage endCursor}}}}',{owner,repo,after}).repository.issues;issues.push(...c.nodes);after=c.pageInfo.hasNextPage?c.pageInfo.endCursor:null;}while(after);
let projectItems=[];after=null;do{const c=gql('query($id:ID!,$after:String){node(id:$id){... on ProjectV2{items(first:100,after:$after){nodes{id content{... on Issue{id}} fieldValues(first:30){nodes{... on ProjectV2ItemFieldSingleSelectValue{name field{... on ProjectV2SingleSelectField{name}}}}}}pageInfo{hasNextPage endCursor}}}}}',{id:project.id,after}).node.items;projectItems.push(...c.nodes);after=c.pageInfo.hasNextPage?c.pageInfo.endCursor:null;}while(after);
const errors=[],states={},types={},by=id=>items.find(i=>i.id===id);let parents=0;
for(const i of items){const actual=issues.find(a=>a.id===i.issue.id),pi=projectItems.find(p=>p.content?.id===i.issue.id);if(!actual||!pi){errors.push('Missing issue/project item '+i.id);continue;}
 const parent=i.parent?by(i.parent)?.issue.id:null;if((actual.parent?.id||null)!==(parent||null))errors.push('Wrong parent '+i.id);if(parent)parents++;
 if(actual.subIssuesSummary.total!==items.filter(x=>x.parent===i.id).length)errors.push('Wrong child count '+i.id);
 if(actual.state!==(i.desiredStatus==='Done'?'CLOSED':'OPEN'))errors.push('Wrong issue state '+i.id);
 if(actual.title!==i.title)errors.push('Wrong current title '+i.id);
 if(i.technicalSpecification&&!actual.body.includes(i.technicalSpecification))errors.push('Missing current technical specification link '+i.id);
 const values=Object.fromEntries(pi.fieldValues.nodes.filter(x=>x.field?.name).map(x=>[x.field.name,x.name]));
 for(const [field,expected]of Object.entries({'Work item type':i.type,'Feature':i.feature,'Phase':i.phase,'Status':i.desiredStatus}))if(values[field]!==expected)errors.push(`${i.id}: ${field} expected ${expected}, got ${values[field]}`);
 types[i.type]=(types[i.type]||0)+1;states[i.desiredStatus]=(states[i.desiredStatus]||0)+1;
 if(i.type==='Bug'&&i.desiredStatus==='Done'&&i.fixCommit&&(!actual.body.includes(i.fixCommit)||!actual.body.includes('results.json')))errors.push('Missing recorded fix/retest '+i.id);
 for(const d of index.workflow?.requiredBlockers?.[i.id]||[])if(!actual.blockedBy.nodes.some(b=>b.id===by(d)?.issue.id))errors.push('Missing required blocker '+i.id+' <- '+d);
 for(const d of index.workflow?.forbiddenBlockers?.[i.id]||[])if(actual.blockedBy.nodes.some(b=>b.id===by(d)?.issue.id))errors.push('Obsolete blocker '+i.id+' <- '+d);
}
for(const id of index.workflow?.requiredClosedIds||[])if(issues.find(a=>a.id===by(id)?.issue.id)?.state!=='CLOSED')errors.push('Required closed gate '+id);
for(const id of index.workflow?.requiredOpenIds||[])if(issues.find(a=>a.id===by(id)?.issue.id)?.state!=='OPEN')errors.push('Prematurely closed review gate '+id);
if(issues.length!==items.length||projectItems.length!==items.length)errors.push('Inventory count differs from declared index');
if(!index.workflow)errors.push('No declared current workflow rules; cannot infer stage gates');
const report={checkedAt:new Date().toISOString(),project:index.project,baseline:index.baseline,issues:issues.length,projectItems:projectItems.length,types,states,parentChildLinks:parents,gates:index.gates,transitionPolicy:index.workflow,errors,scope:'Verifies actual GitHub fields/hierarchy/declared blockers and gate states only; does not approve stages or execute application tests. All application acceptance remains NOT RUN.'};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));if(errors.length)process.exitCode=1;
