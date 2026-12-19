create table frame (
  id int primary key,
  r int not null default 0,
  d text not null default '',
  version bigint not null default 0
);
insert into frame (id) values (1);
-- Row level security on with no policies: only the server (service key) can read or write.
alter table frame enable row level security;
