"""Review engineering documents/contracts only. Never executes application acceptance."""
from pathlib import Path
from datetime import datetime, timezone
import copy, csv, hashlib, importlib.metadata, importlib.util, json, math, re, subprocess, sys, time

ROOT = Path(__file__).resolve().parents[1]
started = datetime.now(timezone.utc)
run_id = 'ENG-REVIEW-' + started.strftime('%Y%m%dT%H%M%S%fZ')
OUT = ROOT / 'docs/engineering/evidence' / run_id
OUT.mkdir(parents=True, exist_ok=True)
checks = []


def check(identifier, title, fn):
    tick = time.perf_counter()
    try:
        fn()
        value = {'id': identifier, 'title': title, 'result': 'PASS'}
    except ImportError as error:
        value = {'id': identifier, 'title': title, 'result': 'NOT RUN', 'reason': str(error)}
    except Exception as error:
        value = {'id': identifier, 'title': title, 'result': 'FAIL', 'reason': str(error)}
    value['elapsedSeconds'] = round(time.perf_counter() - tick, 4)
    checks.append(value)
    print(value['result'], identifier, value.get('reason', ''))


def load_csv(name):
    with (ROOT / name).open(encoding='utf-8', newline='') as handle:
        rows = list(csv.DictReader(handle))
    assert all(None not in row for row in rows), 'Invalid CSV row width: ' + name
    return rows


spec = json.loads((ROOT / 'docs/engineering/openapi.json').read_text(encoding='utf-8'))
index = json.loads((ROOT / 'docs/backlog/issue-index.json').read_text(encoding='utf-8'))
tasks = load_csv('docs/engineering/Task-Plan.csv')
tests = load_csv('docs/engineering/Test-Cases.csv')
model = json.loads((ROOT / 'docs/engineering/Estimate-Model.json').read_text(encoding='utf-8'))
task_specs = json.loads((ROOT / 'docs/engineering/Task-Specifications.json').read_text(encoding='utf-8'))['tasks']


def openapi_schema():
    from openapi_spec_validator import validate_spec
    validate_spec(spec)


def contract_policy():
    operations = [(path, method, op) for path, route in spec['paths'].items() for method, op in route.items()]
    assert len(operations) == 23
    assert len({op['operationId'] for _, _, op in operations}) == len(operations)
    for path, method, op in operations:
        if op['x-required-role'] != 'anonymous':
            assert all('cookieAuth' in security for security in op['security'])
        if method in ('put', 'delete') or path.endswith('/password'):
            assert any(p['name'] == 'If-Match' and p['required'] for p in op['parameters'])
        if method not in ('get', 'head'):
            assert all('csrf' in security for security in op['security'])
            if op['x-required-role'] != 'anonymous' and not op.get('x-read-query'):
                assert any(p['name'] == 'Idempotency-Key' and p['required'] for p in op['parameters'])
        if method == 'delete' or (method in ('post', 'put') and any(part in path for part in ('/assets', '/users', '/categories'))):
            assert op['x-required-role'] == 'administrator'
    for field in ('assetNumber', 'registeredAt', 'version', 'deletedAt'):
        assert field not in spec['components']['schemas']['AssetWrite']['properties']
    assert '/api/v1/users/{userId}' not in spec['paths'] or 'delete' not in spec['paths']['/api/v1/users/{userId}']
    assert not any(part in path for path, _, _ in operations for part in ('signup', 'forgot-password', 'maintenance', 'inventory'))
    assert spec['components']['schemas']['AssetWrite']['properties']['name']['x-trim-before-validation']
    query=spec['paths']['/api/v1/asset-queries']['post']
    assert '200' in query['responses'] and '201' not in query['responses']
    assert any(p['name']=='X-Query-ID' and p['required'] for p in query['parameters'])
    assert not any('{snapshotId}' in p for p in spec['paths'])
    assert not {'Snapshot','QueryPage'} & set(spec['components']['schemas'])
    assert spec['components']['schemas']['AssetSearchResult']['properties']['items']['items']['$ref'].endswith('/AssetSummary')


def traceability():
    expected_tasks = {i['id'] for i in index['items'] if i['type'] == 'Task' and i['phase'] == 'Delivery'}
    assert {t['task_id'] for t in tasks} == expected_tasks and len(tasks) == len(expected_tasks) == 40
    assert len(tests) == 57 and {t['acceptance_id'] for t in tests} == {f'AC-{n:02}' for n in range(1, 58)}
    for case in tests:
        assert case['mandatory'] == 'true' and case['result'] == 'NOT RUN'
        assert set(case['task_ids'].split(';')) <= expected_tasks
        assert case['story_ids'] and case['task_ids']
    assert all(t['state'] == 'Blocked' and 'not actual' in t['estimate_kind'] for t in tasks)
    coverage = load_csv('docs/quality/Acceptance-Coverage.csv')
    assert len(coverage) == 57 and all(any(v.lower() == 'not run' for v in c.values()) for c in coverage)
    assert len(load_csv('docs/quality/Test-Runs.csv')) == 0, 'No application run may be invented by a spec review'


def estimate_math():
    dimensions={'aiElapsedHours':'ai_hours','humanActiveHours':'human_hours','machineCheckHours':'machine_hours'}
    for dim,col in dimensions.items():
        for bound in ('low','high'):
            total=sum(float(t[col+'_'+bound]) for t in tasks)
            assert total == model['totals'][dim][bound]
            assert total == sum(t['estimate'][dim][bound] for t in task_specs)
        assert all(0<float(t[col+'_low'])<=float(t[col+'_high']) for t in tasks)
    graph = {t['task_id']: t['dependencies'].split(';') if t['dependencies'] else [] for t in tasks}
    def longest(bound):
        done, visiting = {}, set()
        def finish(identifier):
            if identifier in done:
                return done[identifier]
            assert identifier not in visiting, 'Dependency cycle: ' + identifier
            visiting.add(identifier)
            row = next(t for t in tasks if t['task_id'] == identifier)
            done[identifier] = max([finish(d) for d in graph[identifier]] or [0]) + float(row[bound])
            visiting.remove(identifier)
            return done[identifier]
        return max(finish(identifier) for identifier in graph)
    for label, bound in [('low', 'ai_hours_low'), ('high', 'ai_hours_high')]:
        assert longest(bound) == model['dependencyOnlyAiCriticalPath'][label]['hours']
        path=model['dependencyOnlyAiCriticalPath'][label]['path']
        assert sum(float(next(t for t in tasks if t['task_id']==i)[bound]) for i in path)==longest(bound)
        assert all(path[n-1] in graph[path[n]] for n in range(1,len(path)))
    assert model['actualTokenUsage'] is None and model['actualCost'] is None
    assert model['workdayHours']==8 and model['workdaySource']=='SRC-09'
    target=model['requestedFirstReleaseTarget']
    assert target['workingDays']==2 and target['hoursPerDay']==8 and target['source']=='SRC-12'
    assert target['scheduledHours']==target['workingDays']*target['hoursPerDay']==16
    for bound in ('low','high'):
        assert model['fullScopeAiCapacityDays'][bound]==model['totals']['aiElapsedHours'][bound]/model['workdayHours']
    pilot=model['firstReleasePlan']
    assert pilot['id']=='R0.1' and pilot['source']=='SRC-10'
    assert pilot['scheduledHours']==sum(day['hours'] for day in pilot['requestedTimeboxSlots'])==target['scheduledHours']
    assert [day['day'] for day in pilot['requestedTimeboxSlots']]==list(range(1,target['workingDays']+1))
    assert all(0<day['hours']<=8 and day['focus'] and day['taskSlices'] for day in pilot['days'])
    assert {task for day in pilot['days'] for task in day['taskSlices']}<=set(graph)
    assert pilot['fullProductScopeUnchanged'] and pilot['deferredMandatoryRequirementsRemainUnmet']
    assert not pilot['forecastsReestimated'] and pilot['deferred']
    assert pilot['applicationAcceptance']=='NOT RUN' and pilot['engineeringApproval']=='PENDING'
    basis=pilot['estimateBasis']
    parent_ids={t['taskId'] for t in pilot['detailedEstimate']['parentTaskRollups']}
    assert basis['referencedWholeParentTaskCount']==len(parent_ids)
    for bound in ('low','high'):
        assert basis['referencedWholeParentAiForecastHours'][bound]==sum(float(next(t for t in tasks if t['task_id']==i)['ai_hours_'+bound]) for i in parent_ids)
    assert basis['independentReleaseSliceForecastHours']==pilot['detailedEstimate']['scenarioTotals']
    assert basis['deliveryVelocityEvidence'] is None and 'Uncalibrated' in basis['forecastConfidence']
    assert pilot['searchScope']['textSearch']['status']=='Included'
    assert pilot['searchScope']['combinedFilters']['status']=='Deferred'
    assert pilot['searchScope']['proximity']['status']=='Included'
    validate_release_estimate(pilot)
    for mutation in ('missing_test_hours','overclaimed_overlap'):
        bad=copy.deepcopy(pilot)
        if mutation=='missing_test_hours':bad['detailedEstimate']['units'][0]['hours'].pop('testing')
        else:bad['optimizedSchedule']['overlapCredits'][0]['hours']=999
        try:
            validate_release_estimate(bad)
        except (AssertionError, KeyError) as error:
            (OUT/('estimate-negative-'+mutation+'.json')).write_text(json.dumps({'scope':'Document/model negative control, not application test','mutation':mutation,'observed':'Rejected','reason':str(error)},indent=2)+'\n',encoding='utf-8',newline='\n')
        else:raise AssertionError('Incomplete/unsupported estimate accepted: '+mutation)
    validate_parallel_scenarios(pilot)


def validate_release_estimate(pilot):
    detail=pilot['detailedEstimate']; phase=('implementation','testing','fixRetest','humanReview')
    units=detail['units']; by={u['id']:u for u in units}; assert len(by)==len(units)==15
    expected_tasks={t['task_id'] for t in tasks}; roll={}
    for u in units:
        assert all(u.get(k) for k in ('scope','checks','reuseAssumption','phaseAssignments','state'))
        assert set(u['hours'])==set(phase), 'Missing required phase: '+u['id']
        assert all(u['hours'][p]>0 for p in phase), 'Required phase has no budget: '+u['id']
        assert u['scenarioTotals']['expected']==sum(u['hours'].values())
        assert 0<u['scenarioTotals']['low']<=u['scenarioTotals']['expected']<=u['scenarioTotals']['high']
        assert 0<=u['machineRuntimeEmbeddedInTestingHours']<=u['hours']['testing']
        assert all(d in by and d!=u['id'] for d in u['dependencies'])
        for p in phase:
            assert sum(a['hours'] for a in u['phaseAssignments'][p])==u['hours'][p]
            for a in u['phaseAssignments'][p]:
                assert a['taskId'] in expected_tasks and a['hours']>0
                values=roll.setdefault(a['taskId'],{p:0 for p in phase});values[p]+=a['hours']
    for p in phase:assert detail['phaseTotals'][p]==sum(u['hours'][p] for u in units)
    for bound in ('low','expected','high'):assert detail['scenarioTotals'][bound]==sum(u['scenarioTotals'][bound] for u in units)
    assert detail['machineRuntimeEmbeddedInTestingHours']==sum(u['machineRuntimeEmbeddedInTestingHours'] for u in units)
    stored={r['taskId']:r for r in detail['parentTaskRollups']};assert set(stored)==set(roll)
    for i,values in roll.items():
        assert stored[i]['hours']==values and stored[i]['expectedHours']==sum(values.values())
    csv_rows=load_csv('docs/engineering/R0.1-Task-Estimates.csv')
    assert len(csv_rows)==len(roll)==26 and {r['task_id'] for r in csv_rows}==set(roll)
    cols={'implementation':'implementation_hours','testing':'testing_hours','fixRetest':'fix_retest_hours','humanReview':'human_review_hours'}
    for row in csv_rows:
        assert all(float(row[cols[p]])==roll[row['task_id']][p] for p in phase)
        assert float(row['expected_total_hours'])==sum(roll[row['task_id']].values())
        assert row['state']=='Blocked' and 'not actual' in row['estimate_kind']
    schedule=pilot['optimizedSchedule'];order=schedule['order']
    assert set(order)==set(by) and len(order)==len(by)
    for i in order:assert all(order.index(d)<order.index(i) for d in by[i]['dependencies']), 'Invalid unit dependency order'
    seen_machine={};seen_sink={}
    intervals={r['unitId']:r for r in schedule['remainingIntervals']}
    assert [r['unitId'] for r in schedule['remainingIntervals']]==order
    for c in schedule['overlapCredits']:
        assert c['hours']>0 and c['preparatoryLeafOnly']
        src=by[c['machineUnit']];dst=by[c['independentUnit']]
        seen_machine[src['id']]=seen_machine.get(src['id'],0)+c['hours']
        assert seen_machine[src['id']]<=src['machineRuntimeEmbeddedInTestingHours'], 'Overlap exceeds machine runtime'
        allocations=c.get('phaseHours',{c['independentPhase']:c['hours']})
        assert sum(allocations.values())==c['hours']
        for p,h in allocations.items():
            key=(dst['id'],p);seen_sink[key]=seen_sink.get(key,0)+h
            assert seen_sink[key]<=dst['hours'][p], 'Overlap double-counts independent work'
        lo=intervals[src['id']]['startHour']+src['hours']['implementation']+src['hours']['testing']-src['machineRuntimeEmbeddedInTestingHours']
        hi=lo+src['machineRuntimeEmbeddedInTestingHours']
        assert lo<=c['scheduledStartHour']<c['scheduledEndHour']<=hi
        assert c['scheduledEndHour']-c['scheduledStartHour']==c['hours']
    assert schedule['modeledOverlapHours']==sum(c['hours'] for c in schedule['overlapCredits'])
    assert schedule['baseExpectedHours']==sum(detail['phaseTotals'].values())
    assert schedule['expectedElapsedHours']==schedule['baseExpectedHours']-schedule['modeledOverlapHours']
    cursor=0
    for r in schedule['remainingIntervals']:
        assert r['startHour']==cursor and r['endHour']>cursor
        credit=sum(c['hours'] for c in schedule['overlapCredits'] if c['independentUnit']==r['unitId'])
        assert r['endHour']-cursor==by[r['unitId']]['scenarioTotals']['expected']-credit
        cursor=r['endHour']
    assert cursor==schedule['expectedElapsedHours']==sum(d['hours'] for d in pilot['days'])
    for day in pilot['days']:
        start=(day['day']-1)*8;end=min(day['day']*8,cursor)
        expected_segments={r['unitId']:min(end,r['endHour'])-max(start,r['startHour']) for r in schedule['remainingIntervals'] if r['startHour']<end and r['endHour']>start}
        assert day['hours']==end-start
        assert {s['unitId']:s['hours'] for s in day['units']}==expected_segments
    assessment=pilot['targetAssessment']
    assert assessment['expectedTargetGapHours']==cursor-pilot['scheduledHours']
    assert assessment['recommendedWorkingDays']==math.ceil(cursor/8)
    assert not assessment['targetSufficientForExpectedScope'] and not assessment['reduceBelow40Recommended']
    assert schedule['measuredSavingHours'] is None and detail['actualEffort'] is None


def validate_phase_witness(expected_jobs, rows):
    by={r['job_id']:r for r in rows}
    assert len(by)==len(rows) and set(by)==set(expected_jobs), 'Missing/duplicate required phase job'
    for identifier,job in expected_jobs.items():
        row=by[identifier];start=float(row['start_work_hour']);end=float(row['end_work_hour'])
        assert start>=0 and abs(end-start-job['hours'])<1e-7, 'Changed phase duration: '+identifier
        assert abs(float(row['hours'])-job['hours'])<1e-7
        assert row['phase']==job['phase'] and (row['unit_id'] or None)==job['unit']
        assert row['resources'].split(';')==job['resources']
        assert set(filter(None,row['dependencies'].split(';')))==set(job['dependencies'])
    # Independent capacity check, not merely replaying the dispatch algorithm.
    for resource in {r for job in expected_jobs.values() for r in job['resources']}:
        occupied=sorted((float(by[i]['start_work_hour']),float(by[i]['end_work_hour']),i) for i,j in expected_jobs.items() if resource in j['resources'] and j['hours']>1e-8)
        assert all(occupied[n-1][1]<=occupied[n][0]+1e-7 for n in range(1,len(occupied))), 'Resource overlap: '+resource
    for i,job in expected_jobs.items():
        assert all(float(by[d]['end_work_hour'])<=float(by[i]['start_work_hour'])+1e-7 for d in job['dependencies']), 'Premature phase: '+i
    return max(float(row['end_work_hour']) for row in rows)


def validate_parallel_scenarios(pilot):
    import importlib.util
    analysis=pilot['parallelAgentScenario'];assert analysis['inputs']['source']=='SRC-11'
    assert analysis['results']['scopeOrChecksRemoved'] is False
    assert analysis['results']['originalOverlapCreditsAppliedAgain'] is False
    assert analysis['results']['actualParallelRun'] is None
    modspec=importlib.util.spec_from_file_location('r01_parallel_estimate',ROOT/'scripts/estimate-r01-parallel.py')
    calc=importlib.util.module_from_spec(modspec);modspec.loader.exec_module(calc)
    assert analysis['results']['originalCoarseUnitDependencyBoundHours']==calc.original_unit_bound()
    rows=load_csv('docs/engineering/R0.1-Parallel-Schedule.csv')
    cases={c['profileId']:c for c in analysis['results']['cases']}
    profiles=analysis['inputs']['profiles'];assert set(cases)=={p['id'] for p in profiles}=={r['profile_id'] for r in rows}
    for profile in profiles:
        case=cases[profile['id']]
        for bound in ('low','expected','high'):
            jobs=calc.build(profile['agents'],bound,profile['variant'])
            value=case['scenarios'][bound];replay=calc.schedule(jobs,value['dispatchSeed'])
            assert abs(value['makespanHours']-replay['makespanHours'])<1e-7
            assert abs(value['dependencyOnlyLowerBound']-replay['dependencyOnlyLowerBound'])<1e-7
            assert abs(value['totalActivityHours']-sum(j['hours'] for j in jobs.values()))<1e-7
            assert abs(value['marginTo40Hours']-(40-value['makespanHours']))<1e-7
            target=model['requestedFirstReleaseTarget']['scheduledHours']
            assert value['evaluatedTargetHours']==target
            assert abs(value['marginToTargetHours']-(target-value['makespanHours']))<1e-7
            for number,u in calc.units.items():
                stages={p:sum(j['hours'] for j in jobs.values() if j['unit']==number and j['phase']==p) for p in ('implementation','testPreparation','testRun','testAssessment','fixRetest','humanReview')}
                factor=u['scenarioTotals'][bound]/u['scenarioTotals']['expected']
                for phase in ('implementation','fixRetest','humanReview'):
                    assert abs(stages[phase]-u['hours'][phase]*factor)<1e-7
                assert abs(sum(stages[p] for p in ('testPreparation','testRun','testAssessment'))-u['hours']['testing']*factor)<1e-7
                assert 'H'+number in jobs and jobs['H'+number]['resources']==['HUMAN']
                assert 'M'+number in jobs and jobs['M'+number]['resources']==['CHECK']
            if bound=='expected':
                selected=[r for r in rows if r['profile_id']==profile['id']]
                elapsed=validate_phase_witness(jobs,selected)
                assert abs(elapsed-value['makespanHours'])<1e-7
                assert abs(sum(j['hours'] for j in jobs.values() if j['unit'] is not None)-51)<1e-7
    best=analysis['assessment'];two=cases['two']['scenarios']['expected']
    target=model['requestedFirstReleaseTarget']['scheduledHours']
    assert best['recommendedAgentCount']==2 and best['requestedTimeboxHours']==target
    assert best['expectedElapsedHours']==two['makespanHours'] and best['marginToRequestedTargetHours']==target-two['makespanHours']
    assert best['expectedScenarioFitsTargetHours']==(two['makespanHours']<=target)
    assert not best['guaranteedFitsTargetHours']
    control=cases['one_refined']['scenarios']['expected']
    assert best['zeroCoordinationDependencyBoundHours']==control['dependencyOnlyLowerBound']
    assert best['targetBelowZeroCoordinationDependencyBound']==(target<control['dependencyOnlyLowerBound'])
    diag=analysis['currentTargetDiagnostic']
    assert diag['targetHours']==target and diag['centralGapHours']==two['makespanHours']-target
    assert diag['status']=='NOT_SUPPORTED_BY_CURRENT_ESTIMATE' and not diag['scopeOrChecksRemoved'] and not diag['forecastHoursReduced']
    assert diag['anyPublishedScenarioFitsTarget']==any(s['makespanHours']<=target for c in cases.values() for s in c['scenarios'].values())
    expected=calc.build(2,'expected','qa');selected=[r for r in rows if r['profile_id']=='two']
    for mutation in ('missing_human_review','overlapping_human_reviews'):
        bad=copy.deepcopy(selected)
        if mutation=='missing_human_review':bad=[r for r in bad if r['job_id']!='H13']
        else:
            first=next(r for r in bad if r['job_id']=='H01');other=next(r for r in bad if r['job_id']=='H02')
            other['start_work_hour']=first['start_work_hour'];other['end_work_hour']=str(float(other['start_work_hour'])+float(other['hours']))
        try:validate_phase_witness(expected,bad)
        except AssertionError as error:
            (OUT/('parallel-negative-'+mutation+'.json')).write_text(json.dumps({'scope':'Schedule validator negative control only','mutation':mutation,'observed':'Rejected','reason':str(error),'applicationAcceptance':'NOT RUN'},indent=2)+'\n',encoding='utf-8',newline='\n')
        else:raise AssertionError('Missing/colliding review accepted: '+mutation)


def validate_task_specs(values):
    expected={t['task_id']:t for t in tasks}
    assert len(values)==len(expected) and {t['taskId'] for t in values}==set(expected)
    ops={op['operationId'] for route in spec['paths'].values() for op in route.values()}
    required=('method','components','apiOperationIds','dataReferences','rulesAndSecurity','errorsConcurrencyTransaction',
              'order','independentTestExamples','plannedCases','definitionOfDone','aiResponsibility','humanResponsibility','estimate')
    for t in values:
        identifier=t['taskId']; row=expected[identifier]
        assert all(t.get(k) for k in required), identifier+': missing mandatory technical dimension'
        assert set(t['apiOperationIds'])<=ops, identifier+': unknown API operation'
        assert set(t['acceptanceRefs'])==set(row['ac'].split())
        assert set(t['plannedCases'])=={'TC-'+a[3:] for a in t['acceptanceRefs']}
        assert t['dependencies']==(row['dependencies'].split(';') if row['dependencies'] else [])
        assert all(d in expected and d!=identifier for d in t['dependencies'])
        assert all((ROOT/'docs/engineering'/p.split('#')[0]).exists() for p in t['dataReferences'])
        assert 'Blocked' in t['state'] and 'not actual' in t['estimate']['kind']
        assert 'Unrun/failed mandatory' in t['definitionOfDone']
    return True


def technical_task_contracts():
    validate_task_specs(task_specs)
    view=(ROOT/'docs/engineering/Task-Specifications.md').read_text(encoding='utf-8')
    for t in task_specs:
        for field in ('method','rulesAndSecurity','errorsConcurrencyTransaction','independentTestExamples','definitionOfDone'):
            assert t[field] in view, t['taskId']+': stale human-readable '+field
    # A required dimension cannot disappear and still produce a positive result.
    broken=copy.deepcopy(task_specs); broken[0].pop('errorsConcurrencyTransaction')
    try:
        validate_task_specs(broken)
    except AssertionError as exc:
        (OUT/'task-spec-negative-fixture.json').write_text(json.dumps({'scope':'Document validator negative control, not app test','mutation':'Remove mandatory errorsConcurrencyTransaction from first task','observed':'Rejected','reason':str(exc)},indent=2)+'\n',encoding='utf-8')
    else:
        raise AssertionError('Missing mandatory technical dimension incorrectly accepted')


def source_and_comparison():
    folder=ROOT/'docs/engineering/evidence/boundary-source'
    report=json.loads((folder/'inspection.json').read_text(encoding='utf-8'))
    assert report['sha256']==hashlib.sha256((folder/'geoBoundaries-SAU-ADM0.geojson').read_bytes()).hexdigest()
    assert report['isValid'] and all(f['result']=='PASS' for f in report['fixtures'])
    assert report['geodeticAccuracyMetres'] is None and report['applicationAcceptance']=='NOT RUN'
    meta=json.loads((folder/'source-metadata.json').read_text(encoding='utf-8'))
    assert meta['boundaryLicense']=='Open Data Commons Open Database License 1.0'
    assert (folder/'NOTICE.md').exists() and (folder/'ODbL-1.0.txt').exists()
    comparison=ROOT/'docs/process/evaluations/TaskSpec-Comparison-02'
    artifacts=json.loads((comparison/'artifacts.json').read_text(encoding='utf-8'))
    for filename in ('brief.md','protocol.json','output-A.md','output-B.md'):
        assert artifacts[filename]['sha256']==hashlib.sha256((comparison/filename).read_bytes()).hexdigest(),filename
    assert artifacts['methodSha256']==hashlib.sha256((ROOT/'docs/process/TASK-TECHNICAL-SPEC.md').read_bytes()).hexdigest()
    assert artifacts['verificationSkillSha256']==hashlib.sha256((ROOT/'.agents/skills/verification-before-completion/SKILL.md').read_bytes()).hexdigest()
    assert artifacts['applicationAcceptance']=='NOT RUN'


def approved_rows_unchanged():
    for name, prefix in [('GeoAssets-Business-Analysis-v0.3.md', ('FR-', 'BR-', 'NFR-')), ('docs/Acceptance-Criteria.md', ('AC-',))]:
        previous = subprocess.check_output(['git', 'show', '35f35bf6d954adafd1b47086199952ca619fe03a:' + name], cwd=ROOT).decode('utf-8')
        current = (ROOT / name).read_text(encoding='utf-8')
        def rows(text):
            return [line.strip() for line in text.splitlines() if any(line.startswith('| ' + p) for p in prefix)]
        assert rows(previous) == rows(current), 'Approved definition rows changed: ' + name


def design_hashes():
    pointer = ROOT / 'dist/latest-design-run.txt'
    if not pointer.exists():
        raise ImportError('No current design-review pointer; supply/reproduce a real design run')
    report = json.loads((Path(pointer.read_text(encoding='utf-8').strip()) / 'results.json').read_text(encoding='utf-8'))
    assert report['summary']['passed'] == report['summary']['required'] == 38
    assert not report['summary']['failed'] and not report['summary']['notRun'] and not report['errors']
    for name, digest in report['prototypeFiles'].items():
        assert hashlib.sha256((ROOT / 'docs/product-design/prototype' / name).read_bytes()).hexdigest() == digest, name
    assert report['applicationAcceptance'] == 'NOT RUN'


def local_links():
    names = [ROOT / 'README.md', ROOT / 'docs/Approval-Checklist.md']
    names += list((ROOT / 'docs/engineering').glob('*.md'))
    names += [ROOT / 'docs/product-design/README.md', ROOT / 'docs/product-design/Design-System.md', ROOT / 'docs/process/evaluations/RoomBook-Transfer-01.md']
    for name in names:
        for target in re.findall(r'\]\(([^)]+)\)', name.read_text(encoding='utf-8')):
            target = target.split('#')[0]
            if not target or re.match(r'[A-Za-z]+:', target):
                continue
            assert (name.parent / target).exists(), f'{name}: missing {target}'


def skill_checks():
    for command in [[sys.executable, 'scripts/verify-skills.py'], [sys.executable, '-m', 'unittest', 'discover', '-s', 'scripts/tests', '-v']]:
        result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True)
        (OUT / ('skills-integrity.txt' if 'scripts/verify-skills.py' in command else 'skills-verifier-tests.txt')).write_text(result.stdout + result.stderr, encoding='utf-8', newline='\n')
        assert result.returncode == 0, result.stdout + result.stderr


definitions = [
    ('ENG-C01', 'OpenAPI 3.1 document schema validation, not API execution', openapi_schema),
    ('ENG-C02', 'Auth/precondition/DTO contract declarations, not security enforcement', contract_policy),
    ('ENG-C03', '40 existing task/57 planned-case links and no app PASS', traceability),
    ('ENG-C04', 'Estimate sums, graph and critical-path arithmetic', estimate_math),
    ('ENG-C05', 'Approved FR/BR/NFR/AC definitions unchanged', approved_rows_unchanged),
    ('ENG-C06', 'Actual design-review source hashes match current prototypes', design_hashes),
    ('ENG-C07', 'Review-package local links resolve', local_links),
    ('ENG-C08', 'Skill inventory and five verifier regressions execute', skill_checks),
    ('ENG-C09', 'All task technical dimensions/references plus missing-dimension negative control', technical_task_contracts),
    ('ENG-C10', 'Pinned boundary/comparison artifact integrity, not application spatial/quality proof', source_and_comparison),
]
only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
if only is not None and (not only or set(only)-{d[0] for d in definitions}):
    print('Invalid/unknown required check selection; no checks claimed PASS',file=sys.stderr)
    sys.exit(2)
for identifier, title, fn in definitions:
    if only is None or identifier in only:
        check(identifier, title, fn)

report = {'runId': run_id, 'started': started.isoformat(), 'finished': datetime.now(timezone.utc).isoformat(), 'scope': 'Engineering document/contract/traceability validation only. No app, database, real map, load, recovery or app security test executed.', 'python': sys.version, 'openapiValidator': importlib.metadata.version('openapi-spec-validator') if importlib.util.find_spec('openapi_spec_validator') else None, 'checks': checks, 'summary': {key: sum(c['result'] == value for c in checks) for key, value in [('passed', 'PASS'), ('failed', 'FAIL'), ('notRun', 'NOT RUN')]}, 'applicationAcceptance': 'NOT RUN', 'engineeringApproval': 'PENDING', 'visualApproval': 'PENDING', 'specSha256': hashlib.sha256((ROOT / 'docs/engineering/openapi.json').read_bytes()).hexdigest()}
report['reviewSet']='full' if only is None else 'scoped'
report['deliveryTargetAssessment']=model['firstReleasePlan']['parallelAgentScenario']['currentTargetDiagnostic']
report['requiredSelectedChecks']=len(definitions) if only is None else len(set(only))
report['inputSha256']={name:hashlib.sha256((ROOT/name).read_bytes()).hexdigest() for name in (
    'scripts/review-engineering-package.py','docs/engineering/Solution-Design.md','docs/engineering/Data-Model.md',
    'docs/engineering/openapi.json','docs/engineering/Task-Plan.csv','docs/engineering/Task-Specifications.json',
    'docs/engineering/Task-Specifications.md','docs/engineering/Estimate-Model.json','docs/engineering/Delivery-Plan.md',
    'docs/engineering/Geography-and-Storage.md','docs/engineering/R0.1-Task-Estimates.csv',
    'docs/engineering/R0.1-Parallel-Schedule.csv','scripts/estimate-r01-parallel.py','docs/process/TASK-TECHNICAL-SPEC.md','.agents/skills.lock.json')}
(OUT / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
(ROOT / 'dist/latest-engineering-review.txt').write_text(str(OUT), encoding='utf-8', newline='\n')
if report['summary']['failed'] or report['summary']['notRun']:
    sys.exit(1)
