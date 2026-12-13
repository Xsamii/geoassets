"""Review engineering documents/contracts only. Never executes application acceptance."""
from pathlib import Path
from datetime import datetime, timezone
import csv, hashlib, importlib.metadata, importlib.util, json, re, subprocess, sys, time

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


def openapi_schema():
    from openapi_spec_validator import validate_spec
    validate_spec(spec)


def contract_policy():
    operations = [(path, method, op) for path, route in spec['paths'].items() for method, op in route.items()]
    assert len(operations) == 25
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
    assert sum(float(t['estimate_low_person_days']) for t in tasks) == model['totals']['low'] == 52.75
    assert sum(float(t['estimate_high_person_days']) for t in tasks) == model['totals']['high'] == 90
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
    for label, bound in [('low', 'estimate_low_person_days'), ('high', 'estimate_high_person_days')]:
        assert longest(bound) == model['dependencyOnlyCriticalPath'][label]['finish']
        for schedule in model['resourceSchedules'].values():
            assert set(schedule[label]['ordering']) == set(graph)
            assert schedule[label]['workingDays'] >= longest(bound)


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


for identifier, title, fn in [
    ('ENG-C01', 'OpenAPI 3.1 document schema validation, not API execution', openapi_schema),
    ('ENG-C02', 'Auth/precondition/DTO contract declarations, not security enforcement', contract_policy),
    ('ENG-C03', '40 existing task/57 planned-case links and no app PASS', traceability),
    ('ENG-C04', 'Estimate sums, graph and critical-path arithmetic', estimate_math),
    ('ENG-C05', 'Approved FR/BR/NFR/AC definitions unchanged', approved_rows_unchanged),
    ('ENG-C06', 'Actual design-review source hashes match current prototypes', design_hashes),
    ('ENG-C07', 'Review-package local links resolve', local_links),
    ('ENG-C08', 'Skill inventory and five verifier regressions execute', skill_checks),
]:
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
    if only is None or identifier in only:
        check(identifier, title, fn)

report = {'runId': run_id, 'started': started.isoformat(), 'finished': datetime.now(timezone.utc).isoformat(), 'scope': 'Engineering document/contract/traceability validation only. No app, database, real map, load, recovery or app security test executed.', 'python': sys.version, 'openapiValidator': importlib.metadata.version('openapi-spec-validator') if importlib.util.find_spec('openapi_spec_validator') else None, 'checks': checks, 'summary': {key: sum(c['result'] == value for c in checks) for key, value in [('passed', 'PASS'), ('failed', 'FAIL'), ('notRun', 'NOT RUN')]}, 'applicationAcceptance': 'NOT RUN', 'engineeringApproval': 'PENDING', 'visualApproval': 'PENDING', 'specSha256': hashlib.sha256((ROOT / 'docs/engineering/openapi.json').read_bytes()).hexdigest()}
(OUT / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
(ROOT / 'dist/latest-engineering-review.txt').write_text(str(OUT), encoding='utf-8', newline='\n')
if report['summary']['failed'] or report['summary']['notRun']:
    sys.exit(1)
