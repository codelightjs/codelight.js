import { defineLanguage } from "../lib/engine.js";

/** SQL, for PostgreSQL, MySQL, SQLite and most other databases. */
export default defineLanguage({
  lineComment: ["--"],
  blockComment: [["/*", "*/"]],
  strings: [
    { open: "'", escape: false },
    { open: '"', escape: false, type: "property" },
    { open: "`", escape: false, type: "property" },
  ],
  keywords:
    "select from where and or not insert into values update set delete create table alter drop index primary key foreign references join left right inner outer full cross on as group by order having limit offset union all distinct case when then else end is in like ilike between exists default constraint unique check view begin commit rollback transaction returning with recursive if desc asc add column grant revoke cascade truncate database schema explain using natural over partition window",
  constants: "null true false",
  types:
    "int integer bigint smallint serial bigserial varchar char text boolean bool date time timestamp timestamptz interval decimal numeric float real double precision uuid json jsonb blob bytea",
  caseInsensitive: true,
});
