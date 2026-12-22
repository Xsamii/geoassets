import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const env = process.env;
const coordinatorPort = env.PGPORT === '55432' || (env.PGPORT === '55438' && /^geoassets_qa_/.test(env.PGDATABASE ?? ''));
const enabled = env.GEOASSETS_TEST_DATABASE_ISOLATED === 'YES' && coordinatorPort && env.PGHOST === '127.0.0.1' && env.PGDATABASE;
const skip = enabled ? false : 'NOT RUN: explicitly acknowledged loopback QA cluster required (55432, or55438 with geoassets_qa_ database)';
const psql = env.GEOASSETS_PSQL_PATH ?? 'C:\\Program Files\\PostgreSQL\\16\\bin\\psql.exe';
const sql = statement => {
  const result = spawnSync(psql, ['-X', '--no-password', '--no-psqlrc', '--set=ON_ERROR_STOP=1', '--tuples-only', '--no-align', '--command', statement], {
    env, encoding: 'utf8', timeout: 15_000, windowsHide: true,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, `SQL command failed: ${result.stderr}`);
  return result.stdout.trim();
};

test('Supplementary real PostGIS: report actual versions; PG16 is not approved PG18 acceptance', { skip }, () => {
  const version = sql('SELECT current_setting(\'server_version\') || \' / \' || postgis_full_version();');
  assert.match(version, /POSTGIS=/);
  console.log(`Supplementary environment only: ${version}`);
});

test('Supplementary spatial rule: WGS84 geography includes 9.9m, excludes 10.1m', { skip }, () => {
  // ST_Project creates DB fixtures; this proves database mechanics only, not independent application accuracy.
  const result = sql(`WITH origin AS (SELECT ST_SetSRID(ST_MakePoint(46.6753,24.7136),4326)::geography AS p)
    SELECT string_agg(ST_DWithin(p,ST_Project(p,d,0),10)::text,',' ORDER BY d)
    FROM origin CROSS JOIN (VALUES (9.9::float8),(10.1::float8)) AS distances(d);`);
  assert.equal(result, 'true,false');
});

test('Supplementary spatial rule: exact <=10 inclusive comparison on planar metre fixture', { skip }, () => {
  // Exact decimal metre points test the inclusive operator, not geographic metric accuracy or AC-30 completion.
  assert.equal(sql(`SELECT ST_DWithin(ST_SetSRID(ST_Point(0,0),32638),ST_SetSRID(ST_Point(10,0),32638),10);`), 't');
});

test('Supplementary boundary semantics: covers includes the boundary and rejects exterior without tolerance', { skip }, () => {
  // A synthetic polygon establishes ST_Covers behaviour only; it is not the Saudi source boundary.
  const result = sql(`WITH boundary AS (SELECT ST_GeomFromText('POLYGON((0 0,2 0,2 2,0 2,0 0))',4326) AS b)
    SELECT ST_Covers(b,ST_SetSRID(ST_Point(1,1),4326))::text || ',' ||
      ST_Covers(b,ST_SetSRID(ST_Point(0,1),4326))::text || ',' ||
      ST_Covers(b,ST_SetSRID(ST_Point(-0.00000001,1),4326))::text FROM boundary;`);
  assert.equal(result, 'true,true,false');
});

test('Supplementary nearby query semantics: category/deleted/self exclusions retain out_of_service', { skip }, () => {
  const result = sql(`WITH assets(id,category_id,is_deleted,condition,location) AS (
      VALUES (1,1,false,'good',ST_SetSRID(ST_Point(46.6753,24.7136),4326)::geography),
             (2,2,false,'good',ST_SetSRID(ST_Point(46.6753,24.7136),4326)::geography),
             (3,1,true,'good',ST_SetSRID(ST_Point(46.6753,24.7136),4326)::geography),
             (4,1,false,'out_of_service',ST_SetSRID(ST_Point(46.6753,24.7136),4326)::geography))
    SELECT string_agg(id::text,',' ORDER BY id) FROM assets
    WHERE category_id=1 AND NOT is_deleted AND id<>1
      AND ST_DWithin(location,ST_SetSRID(ST_Point(46.6753,24.7136),4326)::geography,10);`);
  assert.equal(result, '4');
});
