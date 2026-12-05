-- Animation review settings: pipeline stage and frame rate per project.
-- Safe to run more than once.

alter table public.translate_projects
add column if not exists stage text not null default 'blocking'
check (stage in ('storyboard', 'animatic', 'blocking', 'spline', 'polish', 'lighting', 'render'));

alter table public.translate_projects
add column if not exists fps numeric(7, 3) not null default 24
check (fps >= 1 and fps <= 120);
