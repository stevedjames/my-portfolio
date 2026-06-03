-- ============================================================
-- Steve D James Portfolio — Supabase Database Schema
-- Run this in your Supabase SQL editor (Project → SQL Editor)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- 1. EXPERIENCE
-- ────────────────────────────────────────────────────────────
create table if not exists experience (
  id               uuid primary key default uuid_generate_v4(),
  company_name     text not null,
  role_title       text not null,
  location         text,
  start_date       date not null,
  end_date         date,
  is_current       boolean default false,
  show_on_portfolio boolean default true,
  include_in_resume boolean default true,
  display_order    integer default 0,
  created_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 2. EXPERIENCE BULLETS (one-to-many)
-- ────────────────────────────────────────────────────────────
create table if not exists experience_bullets (
  id               uuid primary key default uuid_generate_v4(),
  experience_id    uuid not null references experience(id) on delete cascade,
  description      text not null,
  display_order    integer default 0,
  show_on_portfolio boolean default true,
  include_in_resume boolean default true,
  created_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 3. EDUCATION
-- ────────────────────────────────────────────────────────────
create table if not exists education (
  id               uuid primary key default uuid_generate_v4(),
  institution      text not null,
  degree           text not null,
  field            text,
  specialization   text,
  start_year       integer,
  end_year         integer,
  cgpa             numeric(4,2),
  show_on_portfolio boolean default true,
  include_in_resume boolean default true,
  display_order    integer default 0,
  created_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 4. SKILLS
-- ────────────────────────────────────────────────────────────
create table if not exists skills (
  id               uuid primary key default uuid_generate_v4(),
  category         text not null,
  skill_name       text not null,
  show_on_portfolio boolean default true,
  include_in_resume boolean default true,
  display_order    integer default 0,
  created_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 5. PROJECTS
-- ────────────────────────────────────────────────────────────
create table if not exists projects (
  id               uuid primary key default uuid_generate_v4(),
  title            text not null,
  description      text,
  tech_stack       text[] default '{}',
  show_on_portfolio boolean default true,
  include_in_resume boolean default true,
  display_order    integer default 0,
  created_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- 6. PUBLICATIONS
-- ────────────────────────────────────────────────────────────
create table if not exists publications (
  id               uuid primary key default uuid_generate_v4(),
  title            text not null,
  journal          text,
  year             integer,
  show_on_portfolio boolean default true,
  include_in_resume boolean default true,
  created_at       timestamptz default now()
);

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- Public can only SELECT rows where show_on_portfolio = true
-- Admin (authenticated) can do everything
-- ────────────────────────────────────────────────────────────
alter table experience        enable row level security;
alter table experience_bullets enable row level security;
alter table education          enable row level security;
alter table skills             enable row level security;
alter table projects           enable row level security;
alter table publications       enable row level security;

-- Public read policy (portfolio display)
create policy "Public can view portfolio items" on experience
  for select using (show_on_portfolio = true);

create policy "Public can view portfolio bullets" on experience_bullets
  for select using (show_on_portfolio = true);

create policy "Public can view education" on education
  for select using (show_on_portfolio = true);

create policy "Public can view skills" on skills
  for select using (show_on_portfolio = true);

create policy "Public can view projects" on projects
  for select using (show_on_portfolio = true);

create policy "Public can view publications" on publications
  for select using (show_on_portfolio = true);

-- Authenticated admin full access (service role bypasses RLS automatically)
create policy "Admin full access experience" on experience
  for all using (auth.role() = 'authenticated');

create policy "Admin full access bullets" on experience_bullets
  for all using (auth.role() = 'authenticated');

create policy "Admin full access education" on education
  for all using (auth.role() = 'authenticated');

create policy "Admin full access skills" on skills
  for all using (auth.role() = 'authenticated');

create policy "Admin full access projects" on projects
  for all using (auth.role() = 'authenticated');

create policy "Admin full access publications" on publications
  for all using (auth.role() = 'authenticated');

-- ────────────────────────────────────────────────────────────
-- SEED DATA — Steve D James career history
-- ────────────────────────────────────────────────────────────

-- Experience
insert into experience (company_name, role_title, location, start_date, end_date, is_current, show_on_portfolio, include_in_resume, display_order) values
  ('EY GDS', 'Data Engineer', 'Trivandrum, Kerala', '2025-01-01', null, true, true, true, 1),
  ('DataBeat Consulting Pvt. Ltd.', 'Data Analyst', 'Remote', '2023-02-01', '2025-01-01', false, true, true, 2),
  ('Vanilla Networks Pvt. Ltd.', 'Software Engineer', 'Remote', '2021-03-01', '2021-09-01', false, false, true, 3),
  ('TCS iON', 'Intern (Full Stack Developer)', 'Remote', '2021-02-01', '2021-03-01', false, false, true, 4);

-- Experience Bullets (EY GDS)
insert into experience_bullets (experience_id, description, display_order, show_on_portfolio, include_in_resume)
select id, bullet, ord, show_p, inc_r from experience
cross join (values
  ('Building and maintaining scalable data pipelines using BigQuery and Dataflow to support global delivery models.', 1, true, true),
  ('Developing ETL workflows with Google Cloud Dataprep and Apache Beam for structured and semi-structured data.', 2, false, true),
  ('Collaborating with cross-functional teams to design data architecture aligned with business intelligence requirements.', 3, false, true),
  ('Automating pipeline monitoring and alerting using Cloud Composer (Airflow) and GCP-native tooling.', 4, false, true),
  ('Contributing to ATS-integrated data platforms supporting large-scale recruitment and workforce analytics.', 5, false, true)
) as t(bullet, ord, show_p, inc_r)
where company_name = 'EY GDS';

-- Experience Bullets (DataBeat)
insert into experience_bullets (experience_id, description, display_order, show_on_portfolio, include_in_resume)
select id, bullet, ord, show_p, inc_r from experience
cross join (values
  ('Maintained ETL pipelines scheduled on a daily basis using BigQuery and Google Cloud Dataprep.', 1, true, true),
  ('Created and updated APIs to automate tasks using GCP Cloud Functions.', 2, true, true),
  ('Investigated discrepancies in metrics and produced data quality reports for stakeholders.', 3, false, true),
  ('Worked with data from Google Analytics and Google Ads Manager platforms.', 4, false, true),
  ('Developed Looker dashboards and reports to visualize KPIs for marketing and operations teams.', 5, false, true)
) as t(bullet, ord, show_p, inc_r)
where company_name = 'DataBeat Consulting Pvt. Ltd.';

-- Experience Bullets (Vanilla Networks)
insert into experience_bullets (experience_id, description, display_order, show_on_portfolio, include_in_resume)
select id, bullet, ord, show_p, inc_r from experience
cross join (values
  ('Worked on web development projects using PHP and MySQL for UK-based clients.', 1, false, true),
  ('Developed backend features using Node.js, Express, and MongoDB.', 2, false, true),
  ('Delivered a full client project independently with minimal supervision.', 3, false, true)
) as t(bullet, ord, show_p, inc_r)
where company_name = 'Vanilla Networks Pvt. Ltd.';

-- Experience Bullets (TCS iON)
insert into experience_bullets (experience_id, description, display_order, show_on_portfolio, include_in_resume)
select id, bullet, ord, show_p, inc_r from experience
cross join (values
  ('Developed a Full Stack web application (Content Management System) with distinct User and Admin roles using the MEAN stack.', 1, false, true)
) as t(bullet, ord, show_p, inc_r)
where company_name = 'TCS iON';

-- Education
insert into education (institution, degree, field, specialization, start_year, end_year, cgpa, show_on_portfolio, include_in_resume, display_order) values
  ('Digital University Kerala', 'Master of Technology', 'Computer Science and Engineering', 'Artificial Intelligence', 2021, 2023, 7.6, true, true, 1),
  ('APJ Abdul Kalam Technological University, Trivandrum', 'Bachelor of Technology', 'Computer Science and Engineering', null, 2016, 2020, 7.36, true, true, 2);

-- Skills
insert into skills (category, skill_name, show_on_portfolio, include_in_resume, display_order) values
  ('Programming Languages', 'Python', true, true, 1),
  ('Programming Languages', 'SQL', true, true, 2),
  ('Programming Languages', 'C', true, true, 3),
  ('Web Technologies', 'Node.js', true, true, 1),
  ('Web Technologies', 'Express.js', true, true, 2),
  ('Web Technologies', 'Next.js', true, true, 3),
  ('Web Technologies', 'JavaScript', true, true, 4),
  ('Database', 'MongoDB', true, true, 1),
  ('Database', 'MySQL', true, true, 2),
  ('Cloud Technologies', 'BigQuery', true, true, 1),
  ('Cloud Technologies', 'Google Cloud Dataprep', true, true, 2),
  ('Cloud Technologies', 'Looker', true, true, 3),
  ('Cloud Technologies', 'Azure Synapse', true, true, 4),
  ('Cloud Technologies', 'Cloud Functions', true, true, 5),
  ('Cloud Technologies', 'Cloud Composer', false, true, 6);

-- Projects
insert into projects (title, description, tech_stack, show_on_portfolio, include_in_resume, display_order) values
  ('Anomaly Detection in Infected Cells',
   'Developed a deep learning model for anomaly detection in biological cell images using autoencoders and Kernel Density Estimation (KDE), achieving high accuracy in identifying infected cell patterns.',
   ARRAY['Python', 'TensorFlow', 'Keras', 'KDE', 'OpenCV'],
   true, true, 1),
  ('Decentralized Data Lakehouse DApp',
   'Worked on developing a decentralized application (DApp) for storing and retrieving data logs from a blockchain-backed data lakehouse architecture.',
   ARRAY['Solidity', 'Web3.js', 'IPFS', 'Node.js'],
   true, true, 2),
  ('Event Camera Denoising — M.Tech Thesis',
   'Thesis research on event camera denoising by leveraging distance metrics for noise reduction, improving signal quality in neuromorphic vision applications.',
   ARRAY['Python', 'NumPy', 'OpenCV', 'Signal Processing'],
   true, true, 3);

-- Publications
insert into publications (title, journal, year, show_on_portfolio, include_in_resume) values
  ('Solar Tracking System Using Cloud Computing',
   'International Journal for Scientific Research and Development (IJSRD)',
   2020, true, true);
