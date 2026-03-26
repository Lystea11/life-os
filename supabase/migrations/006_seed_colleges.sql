-- ============================================================
-- Seed all 18 colleges + deadlines
-- ============================================================
-- IMPORTANT: Replace YOUR_USER_ID_HERE with your actual user UUID

DO $$
DECLARE
  uid uuid := 'YOUR_USER_ID_HERE';
  cid uuid;
BEGIN

  -- ════════════════════════════════════════════════════════════
  -- 1. UTD
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UTD', 'US', 'https://www.utdallas.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Safety','acceptanceRate','65%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$40,144','applicationFee','$75','superscores',true,'hasInterview',false,
      'hasSupplements',false,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://www.utdallas.edu/enroll/',
      'benefits','Affordable out-of-state tuition for publics; strong STEM programs; proximity to Dallas tech hub',
      'downfalls','Competitive admissions; large commuter feel',
      'majorDevelopmentScore',8,'targetMajor','Bachelor of Science in Cybersecurity and Risk Management',
      'majorReasoning','Much higher paying jobs compared to Computer Information Systems and Technology. Job paths include Cybersecurity Analyst, Information Security Officer, Risk Management Consultant.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UTD'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'ea', '2026-11-01'),
    (uid, cid, 'rd', '2027-05-01')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 2. Indiana
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'Indiana', 'US', 'https://www.indiana.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Safety','acceptanceRate','76% EA: 86%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$40,482','applicationFee','$65','superscores',true,'hasInterview',false,
      'hasSupplements',false,'interestLevel','Kinda','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admissions.indiana.edu/',
      'benefits','High acceptance rate; vibrant campus life; strong business and arts programs',
      'downfalls','Large size may feel overwhelming; variable weather',
      'notes','High out-of-state acceptance',
      'majorDevelopmentScore',7,'targetMajor','Information Systems Major',
      'majorReasoning','Because of the underdeveloped nature of the school''s Cybersecurity pathway, I feel that taking this information systems major supports me more in both knowledge and application.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'Indiana'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date, notes) VALUES
    (uid, cid, 'ea', '2026-11-01', NULL),
    (uid, cid, 'rd', '2027-06-01', 'Rolling admissions')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 3. UMD
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UMD', 'US', 'https://www.umd.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Target','acceptanceRate','42%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$40,306','applicationFee','$75','superscores',true,'hasInterview',false,
      'hasSupplements',false,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admissions.umd.edu/',
      'benefits','Strong engineering and computer science; proximity to DC for internships',
      'downfalls','Competitive out-of-state rate; traffic and urban sprawl',
      'notes','Priority for EA; limited enrollment programs competitive',
      'majorDevelopmentScore',9,'targetMajor','Information Systems Major at the Robert H. Smith School of Business',
      'majorReasoning','UMD offers a lot of majors with various depths in technical knowledge and business involvement. I want the normal college experience.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UMD'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'ea', '2026-11-01'),
    (uid, cid, 'rd', '2027-01-20')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 4. UT Austin
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UT Austin', 'US', 'https://www.utexas.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Reach','acceptanceRate','10-12%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$40,000','applicationFee','$90','superscores',true,'hasInterview',false,
      'hasSupplements',false,'interestLevel','Kinda','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admissions.utexas.edu/',
      'benefits','Flagship university; strong alumni network; Austin''s tech and music scene',
      'downfalls','Very low out-of-state acceptance; high cost for non-residents',
      'notes','Very competitive for out-of-state',
      'majorDevelopmentScore',7,'targetMajor','Bachelor of Science in Informatics',
      'majorReasoning','Hands-on major driven on technical computing, programming, and systems engineering.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UT Austin'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'ea', '2026-10-15'),
    (uid, cid, 'rd', '2026-12-01')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 5. CMU
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'CMU', 'US', 'https://www.cmu.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Reach','acceptanceRate','11% EA: 14%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$64,596','applicationFee','$75','superscores',true,'hasInterview','Optional',
      'hasSupplements',true,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://www.cmu.edu/admission/',
      'benefits','Elite STEM and arts programs; innovative research; Pittsburgh''s growing tech scene',
      'downfalls','Extremely competitive; high tuition; urban but smaller city',
      'notes','Highly selective by college (e.g., Computer Science 7%)',
      'majorDevelopmentScore',10,'targetMajor','Information Systems Major',
      'majorReasoning','The only major in the School of Information for CMU. You learn in-demand technical skills ranging from data science to physical computing.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'CMU'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'ed', '2026-11-01'),
    (uid, cid, 'rd', '2027-01-01')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 6. Georgia State
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'Georgia State', 'US', 'https://www.gsu.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Safety','acceptanceRate','~50%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$25,692','applicationFee','$60','superscores',true,'hasInterview',false,
      'hasSupplements',false,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admissions.gsu.edu/',
      'benefits','Affordable tuition; strong business and law programs; Atlanta location for opportunities',
      'downfalls','Lower prestige; commuter-heavy campus',
      'notes','High acceptance for publics; urban campus in Atlanta',
      'majorDevelopmentScore',8,'targetMajor','Computer Information Systems, B.B.A.',
      'majorReasoning','Ranked #8 in the US. Applications in cybersecurity, data analytics, and application development. They offer field-study classes.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'Georgia State'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date, notes) VALUES
    (uid, cid, 'ea', '2026-11-15', NULL),
    (uid, cid, 'rd', '2027-06-01', 'Rolling admissions')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 7. Penn State
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'Penn State', 'US', 'https://www.psu.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Safety','acceptanceRate','~59%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$40,188','applicationFee','$65','superscores',true,'hasInterview',false,
      'hasSupplements',false,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admissions.psu.edu/',
      'benefits','Large alumni network; strong engineering and business; vibrant college town',
      'downfalls','Competitive for main campus; cold weather',
      'majorDevelopmentScore',8,'targetMajor','Information Sciences and Technology (IST), B.S.',
      'majorReasoning','Well-known flagship degree for tech at Penn State. Opens job opportunities as Cybersecurity Analyst and Technical Consultant.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'Penn State'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date, notes) VALUES
    (uid, cid, 'ea', '2026-11-01', NULL),
    (uid, cid, 'rd', '2027-06-01', 'Rolling admissions')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 8. UIUC
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UIUC', 'US', 'https://illinois.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Target','acceptanceRate','30%','applicationPortal','Common','earlyOption','EA',
      'annualTuition','~$36,760','applicationFee','$75','superscores',true,'hasInterview',false,
      'hasSupplements',true,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admissions.illinois.edu/',
      'benefits','Top engineering and CS programs; Big Ten resources; research opportunities',
      'downfalls','Lower acceptance rate; Midwest location',
      'notes','Highly competitive by major (e.g., CS ~7%); strong research focus',
      'majorDevelopmentScore',9,'targetMajor','Information Sciences, BS',
      'majorReasoning','Covers everything in IT from cloud architecture to cybersecurity governance. Most prestigious of the 3 Information majors at UIUC.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UIUC'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'ea', '2026-11-01'),
    (uid, cid, 'rd', '2027-01-05')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 9. ASU
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'ASU', 'US', 'https://www.asu.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Safety','acceptanceRate','90%','applicationPortal','Separate','earlyOption','Rolling',
      'annualTuition','~$32,193','applicationFee','$70','superscores',true,'hasInterview',false,
      'hasSupplements',false,'interestLevel',NULL,'wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admission.asu.edu/',
      'benefits','High acceptance; strong online options; growing tech hub in Phoenix',
      'downfalls','Large size; hot climate',
      'notes','Very high acceptance; multiple campuses; competency-based admission',
      'majorDevelopmentScore',8,'targetMajor','Computer Information Systems, BS',
      'majorReasoning','Prestigious CIS degree. Would also take a minor in CS to prove real technical knowledge.'
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'ASU'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date, notes) VALUES
    (uid, cid, 'rd', '2027-05-01', 'Rolling; priority deadline May 1')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 10. UWashington
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UWashington', 'US', 'https://www.washington.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Super reach','acceptanceRate','1-2%','applicationPortal','Common','earlyOption','RD',
      'annualTuition','~$44,640','applicationFee','$80','superscores',true,'hasInterview',false,
      'hasSupplements',true,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://admit.washington.edu/',
      'benefits','World-class research/STEM programs; Seattle''s innovation ecosystem and outdoor access; large alumni network',
      'downfalls','Higher non-resident tuition; no early admission rounds; competitive for popular majors; rainy weather',
      'notes','No early options; holistic review focused on GPA, rigor, essays, activities',
      'majorDevelopmentScore',9,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UWashington'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'rd', '2026-11-15')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 11. UWaterloo
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UWaterloo', 'CA', 'https://uwaterloo.ca', 'researching',
    jsonb_build_object(
      'admissionTier','Reach','acceptanceRate','6-12%','applicationPortal','OUAC','earlyOption','RD',
      'annualTuition','~$52,807','applicationFee','$100','superscores',false,'hasInterview','Optional',
      'hasSupplements',true,'interestLevel','Kinda','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://uwaterloo.ca/future-students/admissions',
      'benefits','World-leading co-op program (earn while learning); top CS/Engineering; high post-grad outcomes',
      'downfalls','Extremely competitive for popular programs; intense workload; cold winters',
      'notes','Co-op powerhouse; AIF critical for holistic review',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UWaterloo'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'rd', '2026-01-30')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 12. UToronto
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UToronto', 'CA', 'https://www.utoronto.ca', 'researching',
    jsonb_build_object(
      'admissionTier','Target','acceptanceRate','5-10%','applicationPortal','OUAC','earlyOption','RD',
      'annualTuition','~$47,013','applicationFee','$130','superscores',true,'hasInterview',false,
      'hasSupplements',true,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://future.utoronto.ca/apply/',
      'benefits','Prestigious global ranking; vast program options; Toronto''s opportunities/internships',
      'downfalls','Very large classes; competitive/impersonal feel; high cost for internationals',
      'notes','Multi-campus (St. George, Mississauga, Scarborough)',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UToronto'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'rd', '2026-01-15')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 13. UBC
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UBC', 'CA', 'https://www.ubc.ca', 'researching',
    jsonb_build_object(
      'admissionTier','Safety','acceptanceRate','30%','applicationPortal','Separate','earlyOption','RD',
      'annualTuition','~$40,000','applicationFee','$100-150','superscores',false,'hasInterview',false,
      'hasSupplements',true,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://you.ubc.ca/applying-ubc/',
      'benefits','Top research/STEM; beautiful campus/outdoors; Vancouver tech/Asia-Pacific ties',
      'downfalls','High international tuition; competitive for top programs; rainy weather',
      'notes','Personal Profile very important',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UBC'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'rd', '2026-01-15')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 14. ETH Zürich
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'ETH Zürich', 'CH', 'https://ethz.ch', 'researching',
    jsonb_build_object(
      'admissionTier','Reach','acceptanceRate','25-30%','applicationPortal','Separate','earlyOption','RD',
      'annualTuition','4,000 CHF/year','applicationFee','~200 CHF','superscores',false,'hasInterview',false,
      'hasSupplements',false,'interestLevel','Yes','wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://ethz.ch/en/studies/bachelor/application.html',
      'benefits','Top global STEM ranking; innovative research; high employability; Zurich''s quality of life',
      'downfalls','Mostly German-taught bachelor''s; entrance exam hurdle; high living costs; tripled fees for internationals starting 2025',
      'notes','Bachelor''s mostly in German; entrance exam often required for non-equivalent diplomas',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'ETH Zürich'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date, notes) VALUES
    (uid, cid, 'rd', '2026-11-01', 'Application window Nov 1 – Apr 30')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 15. UAmsterdam
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'UAmsterdam', 'NL', 'https://www.uva.nl', 'researching',
    jsonb_build_object(
      'admissionTier','Reach','acceptanceRate','14-22%','applicationPortal','Separate','earlyOption','RD',
      'annualTuition','~€5,000/year','applicationFee','€100','superscores',true,'hasInterview',false,
      'hasSupplements',true,'interestLevel',NULL,'wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://www.uva.nl/en/education/bachelor-s',
      'benefits','Prestigious in humanities/social sciences; English programs; Amsterdam''s culture/startup scene',
      'downfalls','Very selective for popular programs; high institutional fees for non-EU; large classes',
      'notes','Many English-taught bachelor''s; selective programs have quotas/numerus fixus',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'UAmsterdam'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date) VALUES
    (uid, cid, 'rd', '2026-01-15')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 16. École Polytechnique
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'École Polytechnique', 'FR', 'https://www.polytechnique.edu', 'researching',
    jsonb_build_object(
      'admissionTier','Reach','acceptanceRate','10-15%','applicationPortal','Separate','earlyOption','RD',
      'annualTuition','~€15,000/year','applicationFee','€100','superscores',true,'hasInterview',true,
      'hasSupplements',true,'interestLevel',NULL,'wouldBeHappy',true,'visited',false,
      'admissionsUrl','https://www.polytechnique.edu/en',
      'benefits','Elite French engineering school; strong research/math; international program; alumni network',
      'downfalls','Extremely competitive; high workload; French culture/language outside program',
      'notes','Highly selective Bachelor of Science (English-taught); international cohort ~60%',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'École Polytechnique'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date, notes) VALUES
    (uid, cid, 'rd', '2026-02-01', 'Jan/Feb window (TBD)')
  ON CONFLICT DO NOTHING;

  -- ════════════════════════════════════════════════════════════
  -- 17. Sorbonne
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'Sorbonne', 'FR', 'https://www.sorbonne-universite.fr', 'researching',
    jsonb_build_object(
      'admissionTier','Target','acceptanceRate','20-28%','applicationPortal','Separate','earlyOption','RD',
      'annualTuition','~€175/year','applicationFee','€100','superscores',false,'hasInterview',false,
      'hasSupplements',false,'interestLevel',NULL,'wouldBeHappy',NULL,'visited',false,
      'admissionsUrl','https://www.sorbonne-universite.fr/en',
      'benefits','Very affordable tuition; strong sciences/humanities; Paris location/culture',
      'downfalls','Mostly French-taught; bureaucratic process (Campus France); large/impersonal classes',
      'notes','Public French uni; many programs in French; some English',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'Sorbonne'; END IF;
  -- No specific deadline provided for Sorbonne

  -- ════════════════════════════════════════════════════════════
  -- 18. Oxford
  -- ════════════════════════════════════════════════════════════
  INSERT INTO colleges (user_id, name, country, website, status, metadata) VALUES (
    uid, 'Oxford', 'GB', 'https://www.ox.ac.uk', 'researching',
    jsonb_build_object(
      'admissionTier','Reach','acceptanceRate','~17%','applicationPortal','UCAS','earlyOption','RD',
      'annualTuition','~£26,770/year','applicationFee',NULL,'superscores',false,'hasInterview',true,
      'hasSupplements',true,'interestLevel','Yes','wouldBeHappy',NULL,'visited',false,
      'admissionsUrl','https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/for-international-students',
      'benefits','World''s top university; PPE and Mathematics world-class; exceptional alumni/research',
      'downfalls','Extremely competitive; interview required; no superscoring',
      'notes','Courses considered: PPE and Mathematics. Tests: TSA (for PPE), MAT (for Maths). Requires SAT 1470+ or ACT 32+. 3+ 5''s on AP tests. No superscoring.',
      'majorDevelopmentScore',NULL,'targetMajor',NULL,'majorReasoning',NULL,
      'oxfordSpecific', jsonb_build_object(
        'coursesConsidered', '["PPE (Philosophy, Politics, Economics)", "Mathematics"]'::jsonb,
        'requiredTests', '["TSA", "MAT"]'::jsonb,
        'satMinimum', 1470,
        'actMinimum', 32,
        'apRequirement', '3+ fives on AP tests',
        'resources', jsonb_build_object(
          'tsa', 'https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/tests/tsa',
          'mat', 'https://www.maths.ox.ac.uk/study-here/undergraduate-study/maths-admissions-test',
          'ppe', 'https://www.ox.ac.uk/admissions/undergraduate/courses-listing/philosophy-politics-and-economics',
          'ppeReadings', 'https://drive.google.com/drive/folders/16--7NbA1Q66OAwMmOxKX0_IO4fkWYPPF'
        )
      )
    )
  ) ON CONFLICT DO NOTHING
  RETURNING id INTO cid;
  IF cid IS NULL THEN SELECT id INTO cid FROM colleges WHERE user_id = uid AND name = 'Oxford'; END IF;
  INSERT INTO college_deadlines (user_id, college_id, type, deadline_date, notes) VALUES
    (uid, cid, 'rd', '2026-10-15', 'UCAS deadline for Oxford (mid-October)')
  ON CONFLICT DO NOTHING;

END $$;
