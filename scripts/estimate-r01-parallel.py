"""Resource-constrained planning calculation only; never starts application agents/tests.

Project inputs are in Estimate-Model.json. --write updates comparative forecasts
and a phase schedule CSV. Results are uncalibrated feasible list schedules,
not observed throughput, optimality certificates or scope/approval decisions.
"""
from pathlib import Path
import csv,hashlib,json,math,random,sys
R=Path(__file__).resolve().parents[1]
model=json.loads((R/'docs/engineering/Estimate-Model.json').read_text(encoding='utf-8'))
units={u['id'][-2:]:u for u in model['firstReleasePlan']['detailedEstimate']['units']}
config=model['firstReleasePlan']['parallelAgentScenario']['inputs']
split=config['implementationSplits'];fix=config['fixRetestSplits'];deps=config['authoringDependencies'];run_pre=config['realRunPrerequisiteUnits']

def build(count,bound='expected',variant='qa'):
    def owner(role):
        if count==1:return 'AI1'
        if count==2:return 'AI1' if role=='A' else 'AI2'
        if variant=='geo':return {'A':'AI1','B':'AI2','C':'AI2','G':'AI3'}[role]
        return 'AI'+str({'A':1,'B':2,'C':3}[role])
    coordinator=owner('A') if count==3 and variant=='geo' else owner('C')
    jobs={}
    def add(i,h,ds,resources,unit=None,phase=None):
        factor=units[unit]['scenarioTotals'][bound]/units[unit]['scenarioTotals']['expected'] if unit else 1
        jobs[i]={'id':i,'hours':h*factor,'dependencies':ds,'resources':resources,'unit':unit,'phase':phase,'nominalHours':h}
    overhead=config['overheadHoursByAgentCount'][str(count)]
    overhead=[h*config['overheadScenarioFactors'][bound] for h in overhead]
    # All overhead is incremental to the preserved51-hour phase budget.
    add('O00',overhead[0],[],[coordinator],phase='coordination')
    add('O01',overhead[1],['O00'],[coordinator],phase='coordination')
    for n,u in units.items():
        assert sum(split[n].values())==u['hours']['implementation']
        assert sum(fix[n].values())==u['hours']['fixRetest']
        impl_ids=[]
        for role,h in split[n].items():
            i='I'+n+role;ds=['I'+d for d in deps[n+role]] or ['O01']
            actual_role='G' if count==3 and variant=='geo' and role=='A' and n in ('06','07','09','10') else role
            add(i,h,ds,[owner(actual_role)],n,'implementation');impl_ids.append(i)
        # Test prep is authoring/setup only. No results from a not-yet-built application.
        assess=config['testAssessmentHours'][n]
        prep=u['hours']['testing']-u['machineRuntimeEmbeddedInTestingHours']-assess
        assert prep>=0
        add('P'+n,prep,['O01'],[owner('C')],n,'testPreparation')
        required=['P'+n]+impl_ids+['H'+p for p in run_pre[n]]
        if n in ('03',):required+=['O02']
        if n in ('09','10'):required+=['O03','O04']
        if n=='11':required+=['I03B','I04B','I05B','I09B','I10B']
        if n=='13':required+=['O04','O05']
        if n=='14':required+=['O06']
        add('M'+n,u['machineRuntimeEmbeddedInTestingHours'],required,['CHECK'],n,'testRun')
        add('E'+n,assess,['M'+n],[owner('C')],n,'testAssessment')
        fs=[]
        for role,h in fix[n].items():
            i='F'+n+role;actual_role='G' if count==3 and variant=='geo' and role=='A' and n in ('06','07','10','14') else role
            add(i,h,['E'+n],[owner(actual_role),'CHECK'],n,'fixRetest');fs.append(i)
        add('H'+n,u['hours']['humanReview'],fs,['HUMAN'],n,'humanReview')
    add('O02',overhead[2],['I03A','I03B'],[coordinator],phase='coordination')
    add('O03',overhead[3],['I09A','I09B','I10A','I10B'],[coordinator],phase='coordination')
    add('O04',overhead[4],['H'+f'{i:02}' for i in range(1,9)],[coordinator],phase='coordination')
    add('O05',overhead[5],['H09','H10','H11','H12'],[coordinator],phase='coordination')
    add('O06',overhead[6],['H13'],[coordinator,'CHECK'],phase='mergeRetest')
    return jobs

def schedule(jobs,seed=0):
    # Deterministic nonpreemptive list scheduling by remaining critical-path length.
    successors={i:[] for i in jobs}
    for i,j in jobs.items():
        assert all(d in jobs for d in j['dependencies']),(i,j['dependencies'])
        for d in j['dependencies']:successors[d].append(i)
    memo={};visiting=set()
    def tail(i):
        if i in memo:return memo[i]
        assert i not in visiting,'cycle '+i
        visiting.add(i);memo[i]=jobs[i]['hours']+max((tail(s) for s in successors[i]),default=0);visiting.remove(i);return memo[i]
    for i in jobs:tail(i)
    rng=random.Random(seed);jitter={i:rng.uniform(-1,1) for i in jobs}
    amplitude=(seed%7)*.75
    done={};active={};starts={};time=0
    while len(done)<len(jobs):
        for i in list(active):
            if active[i]<=time+1e-8:done[i]=active.pop(i)
        while True:
            busy={r for i in active for r in jobs[i]['resources']}
            ready=[i for i,j in jobs.items() if i not in starts and all(d in done for d in j['dependencies']) and not set(j['resources'])&busy]
            if not ready:break
            i=max(ready,key=lambda i:(memo[i]+amplitude*jitter[i],jobs[i]['hours'],i));starts[i]=time
            if jobs[i]['hours']<1e-8:done[i]=time
            else:active[i]=time+jobs[i]['hours']
        if len(done)==len(jobs):break
        assert active,'blocked with no running jobs'
        time=min(active.values())
    root=max(memo,key=memo.get);critical=[];current=root
    while current:
        critical.append(current);current=max(successors[current],key=memo.get) if successors[current] else None
    return {'makespanHours':max(done.values()),'dependencyOnlyLowerBound':max(memo.values()),'dispatchSeed':seed,'criticalPathJobs':critical,
            'resourceHours':{r:sum(j['hours'] for j in jobs.values() if r in j['resources']) for r in sorted({r for j in jobs.values() for r in j['resources']})},
            'jobs':[dict(j,start=starts[i],end=done[i]) for i,j in jobs.items()]}

def original_unit_bound():
    done={}
    def finish(i):
        if i not in done:
            u=units[i];done[i]=u['scenarioTotals']['expected']+max((finish(d[-2:]) for d in u['dependencies']),default=0)
        return done[i]
    return max(finish(i) for i in units)

def apply_target_assessment(analysis):
    target=model['requestedFirstReleaseTarget']['scheduledHours']
    for case in analysis['results']['cases']:
        for summary in case['scenarios'].values():
            summary['evaluatedTargetHours']=target
            summary['marginToTargetHours']=target-summary['makespanHours']
    best_two=next(c for c in analysis['results']['cases'] if c['profileId']=='two')['scenarios']['expected']
    control=next(c for c in analysis['results']['cases'] if c['profileId']=='one_refined')['scenarios']['expected']
    analysis['assessment']={'recommendedAgentCount':2,'resourceChoiceMeaning':'Least complex existing arrangement, not evidence the current target is attainable',
        'expectedElapsedHours':best_two['makespanHours'],'additionalCoordinationHours':best_two['incrementalCoordinationHours'],
        'combinedActivityHours':best_two['totalActivityHours'],'marginToRequestedTargetHours':target-best_two['makespanHours'],
        'requestedTimeboxHours':target,'expectedScenarioFitsTargetHours':best_two['makespanHours']<=target,
        'guaranteedFitsTargetHours':False,'zeroCoordinationDependencyBoundHours':control['dependencyOnlyLowerBound'],
        'targetBelowZeroCoordinationDependencyBound':target<control['dependencyOnlyLowerBound'],
        'recommendation':('No current supported schedule fits this target; preserve forecasts/scope/checks and report the gap. More agents alone do not remove dependency duration.' if best_two['makespanHours']>target else 'Retain the requested timebox with modeled margin; do not cut scope/checks or promise the high scenario fits.')}
    analysis['currentTargetDiagnostic']={'source':model['requestedFirstReleaseTarget'].get('source','SRC-09'),
        'targetHours':target,'centralTwoAgentHours':best_two['makespanHours'],'centralGapHours':best_two['makespanHours']-target,
        'zeroCoordinationDependencyBoundHours':control['dependencyOnlyLowerBound'],
        'anyPublishedScenarioFitsTarget':any(s['makespanHours']<=target for c in analysis['results']['cases'] for s in c['scenarios'].values()),
        'status':'NOT_SUPPORTED_BY_CURRENT_ESTIMATE' if best_two['makespanHours']>target else 'CONDITIONALLY_SUPPORTED_CENTRAL_ONLY',
        'scopeOrChecksRemoved':False,'forecastHoursReduced':False,'aggregatedTwoAgentActivityHours':best_two['totalActivityHours']}

def main():
    if '--retarget-only' in sys.argv:
        analysis=model['firstReleasePlan']['parallelAgentScenario']
        current=hashlib.sha256(json.dumps({'inputs':config,'units':units},sort_keys=True,ensure_ascii=False).encode()).hexdigest()
        assert current==analysis['results']['inputSha256'],'Work/resource inputs changed; recompute schedules instead'
        apply_target_assessment(analysis)
        if '--write' in sys.argv:
            (R/'docs/engineering/Estimate-Model.json').write_text(json.dumps(model,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
        print(json.dumps(analysis['currentTargetDiagnostic']))
        return
    cases=[];rows=[]
    for profile in config['profiles']:
        summaries={}
        for bound in ('low','expected','high'):
            jobs=build(profile['agents'],bound,profile['variant'])
            best=min((schedule(jobs,seed) for seed in range(140)),key=lambda value:value['makespanHours'])
            baseline=sum(units[n]['scenarioTotals'][bound] for n in units)
            overhead=sum(j['hours'] for j in jobs.values() if j['unit'] is None)
            summaries[bound]={k:best[k] for k in ('makespanHours','dependencyOnlyLowerBound','dispatchSeed','criticalPathJobs','resourceHours')}
            summaries[bound].update({'baselineActivityHours':baseline,'incrementalCoordinationHours':overhead,'totalActivityHours':sum(j['hours'] for j in jobs.values()),'workingDaysTouched':math.ceil(best['makespanHours']/8),'marginTo40Hours':40-best['makespanHours'],'proof':'Feasible schedule witness only; not optimal or measured'})
            if bound=='expected':
                for j in best['jobs']:
                    rows.append({'profile_id':profile['id'],'agent_count':profile['agents'],'job_id':j['id'],'unit_id':j['unit'] or '',
                        'phase':j['phase'],'hours':j['hours'],'start_work_hour':j['start'],'end_work_hour':j['end'],
                        'resources':';'.join(j['resources']),'dependencies':';'.join(j['dependencies'])})
        cases.append({'profileId':profile['id'],'agents':profile['agents'],'variant':profile['variant'],'roles':profile['roles'],'scenarios':summaries})
    analysis=model['firstReleasePlan']['parallelAgentScenario']
    analysis['results']={'cases':cases,'originalCoarseUnitDependencyBoundHours':original_unit_bound(),
        'singleLimitedOverlapReferenceHours':model['firstReleasePlan']['optimizedSchedule']['expectedElapsedHours'],
        'refinedOneAgentControl':'Same51-hour work, separate single human/check resources and finer authoring-versus-real-run dependencies; part of improvement is scheduling refinement, not extra agents',
        'schedulingMethod':'Best of140fixed seeded nonpreemptive priority list dispatches per scenario; no mathematical optimum claim',
        'scopeOrChecksRemoved':False,'originalOverlapCreditsAppliedAgain':False,'actualParallelRun':None,
        'scheduleCsv':'docs/engineering/R0.1-Parallel-Schedule.csv',
        'inputSha256':hashlib.sha256(json.dumps({'inputs':config,'units':units},sort_keys=True,ensure_ascii=False).encode()).hexdigest()}
    apply_target_assessment(analysis)
    if '--write' in sys.argv:
        (R/'docs/engineering/Estimate-Model.json').write_text(json.dumps(model,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
        with (R/'docs/engineering/R0.1-Parallel-Schedule.csv').open('w',encoding='utf-8',newline='') as f:
            writer=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n');writer.writeheader();writer.writerows(rows)
    for case in cases:
        print(case['profileId'],json.dumps({b:{k:round(v,3) if isinstance(v,float) else v for k,v in summary.items() if k in ('makespanHours','baselineActivityHours','incrementalCoordinationHours','totalActivityHours','marginTo40Hours')} for b,summary in case['scenarios'].items()}))

if __name__=='__main__':main()
