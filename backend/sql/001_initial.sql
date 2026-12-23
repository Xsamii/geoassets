-- R01-02 / T-09-02-01, T-02-01-01. Apply only to the dedicated GeoAssets DB.
BEGIN;
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE TABLE IF NOT EXISTS app_user (
 id uuid PRIMARY KEY, username varchar(30) NOT NULL, normalized_username varchar(30) UNIQUE NOT NULL,
 full_name varchar(100) NOT NULL CHECK(char_length(full_name) BETWEEN 1 AND 100),
 password_hash text NOT NULL, role text NOT NULL CHECK(role IN ('administrator','viewer')),
 is_active boolean NOT NULL DEFAULT true, security_version bigint NOT NULL DEFAULT 1,
 version bigint NOT NULL DEFAULT 1, failed_attempts integer NOT NULL DEFAULT 0, locked_until timestamptz,
 CHECK(username ~ '^[A-Za-z0-9._-]{3,30}$'), CHECK(normalized_username=upper(username COLLATE "C"))
);
CREATE TABLE IF NOT EXISTS admin_guard(id integer PRIMARY KEY CHECK(id=1));
INSERT INTO admin_guard VALUES(1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS auth_session (
 ticket_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES app_user(id), security_version bigint NOT NULL,
 issued_at timestamptz NOT NULL DEFAULT now(), idle_expires_at timestamptz NOT NULL,
 absolute_expires_at timestamptz NOT NULL, revoked boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS session_user_idx ON auth_session(user_id);
CREATE TABLE IF NOT EXISTS category (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 name_ar varchar(50) COLLATE "C" NOT NULL UNIQUE CHECK(char_length(name_ar) BETWEEN 1 AND 50),
 name_en varchar(50) COLLATE "C" NOT NULL UNIQUE CHECK(char_length(name_en) BETWEEN 1 AND 50),
 version bigint NOT NULL DEFAULT 1 CHECK(version>0)
);
CREATE TABLE IF NOT EXISTS boundary_version (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, geometry geometry(MultiPolygon,4326) NOT NULL,
 checksum text NOT NULL UNIQUE, source_license_version text NOT NULL,
 active boolean NOT NULL DEFAULT false, CHECK(ST_IsValid(geometry) AND NOT ST_IsEmpty(geometry))
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_boundary ON boundary_version(active) WHERE active;
CREATE TABLE IF NOT EXISTS asset (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 asset_number text GENERATED ALWAYS AS ('GA-' || id::text) STORED UNIQUE,
 name varchar(100) NOT NULL CHECK(char_length(name) BETWEEN 1 AND 100),
 category_id bigint NOT NULL REFERENCES category(id) ON DELETE RESTRICT,
 condition text NOT NULL CHECK(condition IN ('good','maintenance','out_of_service')),
 location geography(Point,4326) NOT NULL, notes varchar(1000) NOT NULL DEFAULT '',
 registered_at timestamptz NOT NULL DEFAULT clock_timestamp(), deleted_at timestamptz,
 boundary_version_id bigint NOT NULL REFERENCES boundary_version(id), version bigint NOT NULL DEFAULT 1,
 search_name text NOT NULL, search_number text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS asset_location_idx ON asset USING gist(location) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS asset_category_idx ON asset(category_id);
CREATE INDEX IF NOT EXISTS asset_registered_idx ON asset(registered_at DESC,id DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS asset_search_name_idx ON asset USING gin(search_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS asset_search_number_idx ON asset USING gin(search_number gin_trgm_ops);
CREATE TABLE IF NOT EXISTS operation_outcome (
 actor_id uuid NOT NULL REFERENCES app_user(id), idempotency_key uuid NOT NULL,
 request_digest text NOT NULL, resource_type text NOT NULL, resource_id bigint,
 result_version bigint, http_status integer NOT NULL, committed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(actor_id,idempotency_key)
);
COMMIT;
