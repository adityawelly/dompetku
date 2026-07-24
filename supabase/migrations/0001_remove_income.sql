-- Run this in the Supabase SQL editor ONLY if you already executed the old
-- schema.sql (with income/expense `type` columns) against your project.
-- If you haven't created the tables yet, just use the updated schema.sql instead.

delete from transactions where type = 'income';
delete from categories where type = 'income';

update transactions set note = '' where note is null;

alter table transactions alter column note set not null;
alter table transactions drop column type;
alter table categories drop column type;

-- dropping `type` above also drops the old `unique (lower(name), type)`
-- constraint. Expression-based uniqueness needs an index, not a table
-- constraint (`unique (...)` constraints only accept column names).
create unique index categories_name_lower_idx on categories (lower(name));
