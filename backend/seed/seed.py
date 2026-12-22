"""Fill the database with starter content.
Run from the backend folder:   python -m seed.seed          (adds data if empty)
                               python -m seed.seed --reset  (DELETES everything and re-seeds)
Content is general guidance. Always verify rules, ages, fees and dates on the official links;
admins can edit everything from the Admin Dashboard."""
import os
import sys
from app import create_app
from app.extensions import db
from app.models import (User, StudentProfile, AdminUser, CareerCategory, Career, CareerEligibility,
                        GovernmentJob, EntranceExam, College, Scholarship, Notification)
from app.utils.query import slugify

SAL = ("Varies widely by employer, location, skills and experience. Check current official pay scales and "
       "job listings. No salary is guaranteed.")
OPP = "Openings exist in the public and private sectors; availability changes every year."

CATS = [("engineering-technology", "Engineering & Technology"), ("medical-health", "Medical & Health"),
        ("science-research", "Science & Research"), ("commerce-finance", "Commerce & Finance"),
        ("arts-humanities", "Arts & Humanities"), ("design-creative", "Design & Creative"),
        ("law-civil-services", "Law & Civil Services"), ("aviation", "Pilot & Aviation"),
        ("merchant-navy", "Merchant Navy"), ("defence", "Defence"),
        ("diploma-polytechnic", "Diploma & Polytechnic"), ("iti-vocational", "ITI & Vocational"),
        ("skill-development", "Skill Development")]


def C(title, cat, level, stream, desc, qual, subj, exams, dur, skills, roles, higher, url, tags=""):
    return dict(title=title, cat=cat, level=level, stream=stream, description=desc, required_qualification=qual,
                required_subjects=subj, entrance_exams=exams, duration=dur, skills=skills, job_roles=roles,
                higher_education=higher, official_url=url, tags=tags)


CAREERS = [
    C("Diploma in Engineering (Polytechnic)", "diploma-polytechnic", "after_10th", "any",
      "Technical diploma in branches such as Civil, Mechanical, Electrical and Computer. Admission is usually run by each state.",
      "Class 10 pass (check your state's polytechnic admission rules)", "Mathematics and Science recommended",
      "State polytechnic admission process (varies by state)", "About 3 years",
      "Technical drawing, problem solving, practical skills", "Junior Engineer, Technician, Supervisor",
      "B.Tech/B.E. through lateral entry where available", "https://www.aicte-india.org", "polytechnic diploma engineering technical machines"),
    C("ITI Trades (Electrician, Fitter, Welder, COPA)", "iti-vocational", "after_10th", "any",
      "Hands-on trade training under the Directorate General of Training. Good for quick entry into skilled work and apprenticeships.",
      "Class 8 or 10 depending on trade (check DGT/NCVT)", "Varies by trade", "State ITI admission process",
      "6 months to 2 years depending on trade", "Practical trade skills, safety, tool handling",
      "Electrician, Fitter, Welder, Computer Operator (COPA), Apprentice",
      "Diploma lateral entry in some states; apprenticeships", "https://dgt.gov.in", "iti vocational trade electrician welder fitter apprentice"),
    C("Skill Development Courses (Skill India / NCS)", "skill-development", "after_10th", "any",
      "Short, job-focused courses in areas like retail, IT support, healthcare assistance and construction. Find courses and jobs on the National Career Service portal.",
      "Varies by course", "Varies", "None for most courses", "A few weeks to 1 year", "Job-specific skills, communication",
      "Assistant, Technician, Sales Associate, Field Staff", "Diploma or ITI after skill certification", "https://www.ncs.gov.in", "skill training short course job"),
    C("Science Stream (Class 11-12)", "science-research", "after_10th", "science",
      "Opens the path to engineering, medical, pure science, architecture, aviation, defence and merchant navy options.",
      "Class 10 pass", "Physics, Chemistry, Mathematics and/or Biology", "None for school admission (some schools hold tests)", "2 years",
      "Logical thinking, curiosity, maths and science basics", "Leads to degree courses", "Engineering, medical, science degrees",
      "https://www.ncs.gov.in", "science physics chemistry maths biology stream"),
    C("Commerce Stream (Class 11-12)", "commerce-finance", "after_10th", "commerce",
      "Prepares you for B.Com, BBA, CA, CS, CMA, economics and banking careers.", "Class 10 pass",
      "Accountancy, Business Studies, Economics (Maths optional)", "None for school admission", "2 years",
      "Numeracy, analysis, communication", "Leads to degree courses", "B.Com, BBA, CA, CS, CMA", "https://www.ncs.gov.in", "commerce accounts business economics stream"),
    C("Arts / Humanities Stream (Class 11-12)", "arts-humanities", "after_10th", "arts",
      "Covers history, political science, sociology, psychology, languages and more. Leads to law, journalism, civil services, design and teaching paths.",
      "Class 10 pass", "History, Political Science, Geography, Languages, Psychology etc.", "None for school admission", "2 years",
      "Reading, writing, critical thinking", "Leads to degree courses", "BA, Law, Journalism, Design, Teaching", "https://www.ncs.gov.in", "arts humanities history politics psychology stream"),
    C("GP Rating (Merchant Navy, after Class 10)", "merchant-navy", "after_10th", "any",
      "Entry-level crew role on merchant ships after an approved pre-sea course. Merchant Navy is commercial shipping, not the Indian Navy.",
      "Class 10 pass with criteria set by DG Shipping (verify)", "Science and Mathematics preferred", "Institute-level selection (verify)",
      "About 6 months pre-sea training (verify)", "Physical fitness, teamwork, discipline", "Rating on merchant vessels",
      "Upgrade courses toward higher ranks (verify)", "https://www.dgshipping.gov.in", "merchant navy ship sailor rating"),
    C("Engineering (B.Tech / B.E.)", "engineering-technology", "after_12th", "science",
      "Four-year degree in Computer, Mechanical, Electrical, Civil, Electronics, Chemical and other branches.",
      "Class 12 with Physics, Chemistry and Mathematics", "Physics, Chemistry, Mathematics", "JEE Main, JEE Advanced (IITs), state CETs (e.g. GUJCET)",
      "4 years", "Maths, problem solving, programming, design thinking",
      "Software Engineer, Design Engineer, Site Engineer, Government Engineer", "M.Tech, MBA, GATE-based admissions, research",
      "https://nta.ac.in", "engineering btech computer mechanical electrical civil coding"),
    C("Computer Science, AI & Data Science", "engineering-technology", "after_12th", "science",
      "Degrees such as B.Tech CSE/AI/Data Science, BCA or B.Sc Computer Science focused on software, data and AI.",
      "Class 12 (Mathematics preferred; rules vary by course)", "Mathematics, Computer Science/Physics",
      "JEE Main, state CETs, CUET-UG, university tests", "3-4 years", "Programming, statistics, problem solving",
      "Software Developer, Data Analyst, ML Engineer, Cybersecurity Analyst", "M.Tech, MCA, M.Sc, MBA, research",
      "https://nta.ac.in", "computer science coding programming data ai machine learning software"),
    C("MBBS & Medical Courses (MBBS, BDS, AYUSH)", "medical-health", "after_12th", "science",
      "Doctor and dentist pathways. Admission is through NEET-UG counselling. MBBS includes a compulsory internship.",
      "Class 12 with Physics, Chemistry, Biology", "Physics, Chemistry, Biology", "NEET-UG", "About 5.5 years (MBBS incl. internship)",
      "Biology, empathy, long-term study habits", "Doctor, Dentist, Surgeon (after PG), Public Health Officer",
      "MD/MS, DM/MCh, public health", "https://www.nmc.org.in", "doctor medical mbbs neet biology hospital"),
    C("Nursing (B.Sc Nursing)", "medical-health", "after_12th", "science",
      "Patient-care degree with strong job demand in hospitals and community health.",
      "Class 12 with Physics, Chemistry, Biology (check INC/state rules)", "Physics, Chemistry, Biology",
      "Varies by state/university (some use NEET-UG scores)", "4 years", "Care, communication, attention to detail",
      "Staff Nurse, Nursing Officer, Community Health Nurse", "M.Sc Nursing, nursing specialisations", "https://www.indiannursingcouncil.org", "nursing nurse hospital care health"),
    C("Pharmacy (D.Pharm / B.Pharm)", "medical-health", "after_12th", "science",
      "Study of medicines, their manufacture and safe use.", "Class 12 with PCM or PCB (check Pharmacy Council of India)",
      "Physics, Chemistry, Biology/Mathematics", "State CETs or university tests", "D.Pharm 2 years; B.Pharm 4 years",
      "Chemistry, accuracy, regulatory awareness", "Pharmacist, Drug Inspector, Quality Analyst, Researcher", "M.Pharm, MBA, research",
      "https://www.pci.nic.in", "pharmacy pharmacist medicine drug chemistry"),
    C("Biotechnology & Pure Sciences (B.Sc / Integrated M.Sc)", "science-research", "after_12th", "science",
      "Degrees in Physics, Chemistry, Biology, Mathematics and Biotechnology leading to research and teaching careers.",
      "Class 12 Science", "Subject of choice", "CUET-UG, IISER Aptitude Test, university tests", "3-5 years",
      "Lab skills, analysis, research writing", "Scientist, Lab Analyst, Lecturer, Research Associate", "M.Sc, PhD, CSIR-NET, GATE",
      "https://nta.ac.in", "biotechnology science research physics chemistry biology laboratory"),
    C("Architecture (B.Arch)", "design-creative", "after_12th", "science",
      "Five-year professional degree in building design and planning.", "Class 12 with Mathematics (check Council of Architecture rules)",
      "Mathematics, Physics", "NATA, JEE Main Paper 2", "5 years", "Drawing, spatial thinking, creativity",
      "Architect, Urban Planner, Interior Designer", "M.Arch, Urban Planning", "https://www.coa.gov.in", "architecture design drawing building creative"),
    C("Commercial Pilot (CPL)", "aviation", "after_12th", "science",
      "Fly aircraft professionally after DGCA-approved training and licensing. Training is costly, so compare flying schools and confirm fees directly.",
      "Class 12 with Physics and Mathematics (DGCA requirement, verify) and a valid medical certificate", "Physics, Mathematics",
      "DGCA ground-school exams; some flying schools hold aptitude tests", "Roughly 1.5 to 3 years (varies by school)",
      "Situational awareness, discipline, quick decisions", "Airline Pilot, Charter Pilot, Flight Instructor",
      "ATPL, type ratings, flight instructor rating", "https://www.dgca.gov.in", "pilot aviation aeroplane flying airline dgca"),
    C("Aircraft Maintenance Engineering (AME)", "aviation", "after_12th", "science",
      "Maintain and certify aircraft at DGCA-approved training organisations.", "Class 12 with Physics, Chemistry, Mathematics (verify)",
      "Physics, Chemistry, Mathematics", "Institute-level admission", "About 2-4 years (varies by programme)",
      "Mechanical aptitude, precision, safety mindset", "Aircraft Maintenance Engineer, Technician", "B.Tech Aerospace, specialised licences",
      "https://www.dgca.gov.in", "aircraft maintenance engineer aviation mechanical technician"),
    C("Cabin Crew, Aviation & Airport Management", "aviation", "after_12th", "any",
      "Airline and airport service roles and management programmes.", "Class 12 (any stream) for many programmes; airline criteria vary",
      "Any", "Airline/institute selection", "6 months to 3 years", "Communication, service, languages, grooming standards",
      "Cabin Crew, Ground Staff, Airport Operations Executive", "BBA/MBA Aviation Management", "https://www.dgca.gov.in", "cabin crew airport aviation hospitality management"),
    C("Merchant Navy: Deck Officer (B.Sc Nautical Science / DNS)", "merchant-navy", "after_12th", "science",
      "Navigate and command commercial ships. The Merchant Navy is commercial shipping and is different from the Indian Navy (a military service).",
      "Class 12 with Physics, Chemistry, Mathematics and English (verify DG Shipping/IMU criteria) and medical fitness", "Physics, Chemistry, Mathematics, English",
      "IMU CET", "B.Sc Nautical Science about 3 years; DNS about 1 year (verify)", "Navigation, leadership, fitness, teamwork",
      "Deck Cadet, Third Officer, Second Officer, Master (with sea time)", "Competency exams, MBA Shipping", "https://www.imu.edu.in", "merchant navy ship deck officer nautical sea captain"),
    C("Merchant Navy: Marine Engineering", "merchant-navy", "after_12th", "science",
      "Operate and maintain ship engines and systems.", "Class 12 with Physics, Chemistry, Mathematics (verify) and medical fitness",
      "Physics, Chemistry, Mathematics", "IMU CET", "About 4 years (B.Tech Marine Engineering)", "Mechanical skills, troubleshooting, teamwork",
      "Engineer Cadet, Fourth/Third Engineer, Chief Engineer (with sea time)", "Competency exams, M.Tech", "https://www.imu.edu.in", "marine engineer ship engine merchant navy"),
    C("Electro-Technical Officer (ETO)", "merchant-navy", "after_12th", "science",
      "Maintain ship electrical, electronic and automation systems.", "Electrical/electronics degree or diploma, or an approved ETO course (verify DG Shipping)",
      "Physics, Mathematics", "Institute selection", "Varies by route", "Electronics, automation, troubleshooting",
      "Electro-Technical Officer", "Further maritime and electrical courses", "https://www.dgshipping.gov.in", "eto electrical electronics ship merchant navy"),
    C("Armed Forces Officer Entry (NDA / CDS / AFCAT)", "defence", "after_12th", "any",
      "Join the Army, Indian Navy (military) or Air Force as an officer. Entry type, stream and age rules depend on the scheme and notification.",
      "Class 12 for NDA (Navy/Air Force wing needs Physics and Mathematics); graduation for CDS/AFCAT. Verify in notification.", "Depends on the entry",
      "NDA & NA exam, CDS (UPSC), AFCAT (IAF), SSB interview", "Training length varies by academy", "Fitness, leadership, general awareness",
      "Commissioned Officer in Army/Navy/Air Force", "Technical and staff courses within service", "https://www.upsc.gov.in", "defence army navy air force nda cds afcat officer military"),
    C("B.Com & BBA", "commerce-finance", "after_12th", "commerce", "Core degrees for accounting, finance, business and management careers.",
      "Class 12 (Commerce preferred; rules vary)", "Accountancy, Economics, Business Studies", "CUET-UG, IPMAT, university tests", "3 years",
      "Accounting, Excel, communication, analysis", "Accountant, Business Analyst, Executive, Banking Associate", "M.Com, MBA, CA/CS/CMA",
      "https://nta.ac.in", "bcom bba commerce business accounts management finance"),
    C("Chartered Accountancy (CA)", "commerce-finance", "after_12th", "commerce", "Professional qualification in accounting, audit and tax run by ICAI.",
      "Class 12 for Foundation registration (verify ICAI rules)", "Accountancy, Maths helpful", "ICAI Foundation, Intermediate, Final",
      "About 4.5-5+ years including articleship (varies)", "Accounting, taxation, discipline", "Chartered Accountant, Auditor, Finance Manager",
      "DISA, CFA, MBA", "https://www.icai.org", "ca chartered accountant audit tax accounts"),
    C("Company Secretary (CS) & Cost Accountant (CMA)", "commerce-finance", "after_12th", "commerce",
      "Professional courses in corporate law and compliance (ICSI) or cost and management accounting (ICMAI).",
      "Class 12 for Foundation registration (verify)", "Commerce preferred", "ICSI and ICMAI exams", "About 3-5 years (varies)",
      "Law, compliance, costing, analysis", "Company Secretary, Cost Accountant, Compliance Officer", "LLB, MBA", "https://www.icsi.edu", "cs cma company secretary cost accounting law compliance"),
    C("Banking, Finance & Economics", "commerce-finance", "after_12th", "commerce",
      "Degrees in economics, finance and analytics, with paths into banking exams and financial services.", "Class 12 (Mathematics helpful)",
      "Economics, Mathematics", "CUET-UG, university tests; banking exams after graduation", "3 years", "Quantitative reasoning, analytics, communication",
      "Bank PO/Clerk (via exams), Analyst, Economist", "MA/M.Sc Economics, MBA Finance", "https://www.ibps.in", "banking finance economics analytics bank"),
    C("BA & Humanities (History, Political Science, Languages)", "arts-humanities", "after_12th", "arts",
      "Flexible degrees that build reading, writing and research skills, and prepare for civil services, teaching and media.",
      "Class 12 (any stream)", "Any", "CUET-UG, university tests", "3 years", "Writing, research, critical thinking",
      "Content Writer, Researcher, Teacher, Administrator", "MA, B.Ed, UPSC preparation", "https://nta.ac.in", "ba arts humanities history political science languages"),
    C("Law (BA LLB / BBA LLB)", "law-civil-services", "after_12th", "any", "Integrated five-year law degrees leading to advocacy, corporate and judicial careers.",
      "Class 12 (any stream)", "Any; English and reasoning helpful", "CLAT, AILET, LSAT-India", "5 years", "Reasoning, reading, argumentation",
      "Advocate, Legal Advisor, Judicial Services (after exams)", "LLM, judiciary exams", "https://consortiumofnlus.ac.in", "law lawyer advocate legal clat court"),
    C("Civil Services Preparation (IAS / IPS / IFS)", "law-civil-services", "after_12th", "any",
      "UPSC Civil Services requires a bachelor's degree in any discipline. Many students choose an Arts degree and prepare alongside.",
      "Graduation in any discipline (check UPSC notification)", "Any", "UPSC Civil Services Examination", "Degree plus preparation time (varies)",
      "Current affairs, writing, patience, analytical thinking", "IAS, IPS, IFS and other central services", "Public administration, policy studies",
      "https://www.upsc.gov.in", "upsc ias ips ifs civil services administration government"),
    C("Journalism & Mass Communication", "arts-humanities", "after_12th", "arts", "Study of reporting, media and digital communication.",
      "Class 12 (any stream)", "English helpful", "CUET-UG, institute tests", "3 years", "Writing, storytelling, curiosity, video/audio basics",
      "Reporter, Editor, Content Creator, PR Executive", "MA Journalism, MBA Media", "https://nta.ac.in", "journalism media writing news communication"),
    C("Psychology", "arts-humanities", "after_12th", "arts", "Study of behaviour and mind, leading to counselling, HR and research roles.",
      "Class 12 (any stream)", "Biology/Maths not compulsory", "CUET-UG, university tests", "3 years (then M.A./M.Sc for clinical practice)",
      "Listening, empathy, research methods", "Counsellor, HR Executive, Researcher (higher studies usually needed)", "MA/M.Sc Psychology, M.Phil/PhD",
      "https://nta.ac.in", "psychology counselling mind behaviour mental health"),
    C("Design (B.Des / Fashion / UI-UX)", "design-creative", "after_12th", "any", "Creative degrees in product, fashion, communication and interaction design.",
      "Class 12 (any stream)", "Any", "NID DAT, NIFT entrance, UCEED, CEED", "4 years (B.Des)", "Drawing, creativity, tools like Figma/Adobe",
      "Designer, UI/UX Designer, Fashion Designer", "M.Des", "https://www.nift.ac.in", "design fashion ui ux creative drawing nift nid"),
    C("Teaching (B.Ed / B.El.Ed)", "arts-humanities", "after_12th", "any", "Become a school teacher. Teacher eligibility tests (TET/CTET) are usually needed.",
      "Class 12 for B.El.Ed; graduation for B.Ed", "Subject of choice", "University tests, CTET/TET", "2-4 years", "Communication, patience, subject knowledge",
      "Primary/Secondary Teacher", "M.Ed, PhD", "https://ncte.gov.in", "teaching teacher education school bed"),
    C("Social Work (BSW / MSW)", "arts-humanities", "after_12th", "arts", "Community, child, health and policy work with NGOs and government.",
      "Class 12 (any stream)", "Any", "University tests", "3 years (BSW)", "Empathy, communication, fieldwork",
      "Social Worker, Programme Coordinator", "MSW, Public Policy", "https://nta.ac.in", "social work ngo community welfare"),
]

AGE = "Varies by post and category. See the official notification."


def G(title, cat, edu, sel, pat, syl, url, mil=False, phys="Not applicable or as per notification", dept=None):
    return dict(title=title, category=cat, department=dept, is_military=mil, eligibility="Indian citizen; other criteria as per notification",
                education=edu, age_limit=AGE, physical_requirements=phys, selection_process=sel, exam_pattern=pat, syllabus=syl,
                application_info="Apply only on the official website when a notification is published.", official_url=url,
                status_note="Rules change every recruitment cycle. Confirm the notification year and details on the official site.")


GOV = [
    G("NDA & NA Examination (UPSC)", "Defence", "Class 12 (Army wing: any stream; Navy/Air Force wing: Physics and Mathematics)", "Written exam, SSB interview, medical",
      "Mathematics and General Ability Test (verify current pattern)", "Mathematics, English, general knowledge", "https://www.upsc.gov.in", True, "Medical and physical standards as per notification", "UPSC"),
    G("Combined Defence Services (CDS)", "Defence", "Graduation (details vary by academy)", "Written exam, SSB interview, medical",
      "See UPSC notification", "English, General Knowledge, Elementary Mathematics (varies by academy)", "https://www.upsc.gov.in", True, "As per notification", "UPSC"),
    G("Indian Army (Agniveer and other entries)", "Defence", "Class 10/12 or graduation depending on entry", "Online exam, physical tests, medical",
      "As per recruitment notification", "As per notification", "https://www.joinindianarmy.nic.in", True, "Physical and medical standards as per notification", "Indian Army"),
    G("Indian Navy (military service)", "Defence", "Depends on entry (Agniveer, officer entries)", "Written exam/SSB as applicable, physical, medical",
      "As per notification", "As per notification", "https://www.joinindiannavy.gov.in", True, "Physical and medical standards as per notification", "Indian Navy. Not the same as the Merchant Navy (commercial shipping)."),
    G("Indian Air Force (Agniveervayu, AFCAT)", "Defence", "Class 12 or graduation depending on entry", "Online exam, physical and medical tests, AFSB where applicable",
      "As per notification", "As per notification", "https://careerairforce.gov.in", True, "Physical and medical standards as per notification", "Indian Air Force"),
    G("Indian Coast Guard", "Defence", "Depends on entry", "As per notification", "As per notification", "As per notification",
      "https://joinindiancoastguard.cdac.in", True, "As per notification", "Indian Coast Guard"),
    G("CAPF Assistant Commandant (UPSC)", "Defence", "Graduation", "Written exam, physical standards test, interview, medical",
      "See UPSC notification", "General Ability, Essay and Comprehension", "https://www.upsc.gov.in", False, "Physical standards test as per notification", "UPSC / Central Armed Police Forces"),
    G("UPSC Civil Services (IAS, IPS, IFS)", "Civil Services", "Graduation in any discipline", "Prelims, Mains, Interview",
      "Prelims (objective) and Mains (descriptive); see UPSC notification", "General Studies, optional subject, essay", "https://www.upsc.gov.in", False, "Not applicable", "UPSC"),
    G("GPSC (Gujarat state services)", "Civil Services", "Graduation (post-specific)", "As per GPSC advertisement", "As per advertisement", "As per advertisement",
      "https://gpsc.gujarat.gov.in", False, "Not applicable", "Gujarat Public Service Commission"),
    G("SSC CGL / CHSL / MTS", "Other", "Graduation (CGL), Class 12 (CHSL), Class 10 (MTS)", "Computer-based exams, then skill/document stage as applicable",
      "As per SSC notification", "Reasoning, Quantitative Aptitude, English, General Awareness", "https://ssc.gov.in", False, "Not applicable", "Staff Selection Commission"),
    G("Railway Recruitment (RRB)", "Other", "Class 10/ITI to graduation depending on post", "Computer-based test, document verification, medical",
      "As per RRB notification", "As per notification", "https://indianrailways.gov.in", False, "Medical standards as per notification", "Indian Railways"),
    G("Banking Exams (IBPS, SBI)", "Other", "Graduation", "Prelims, Mains, Interview (post-dependent)", "As per IBPS/SBI notification",
      "Reasoning, Quantitative Aptitude, English, Banking awareness", "https://www.ibps.in", False, "Not applicable", "IBPS / State Bank of India"),
    G("India Post (Gramin Dak Sevak)", "Other", "Class 10 pass (verify)", "Merit-based as per notification", "As per notification", "As per notification",
      "https://indiapost.gov.in", False, "Not applicable", "India Post"),
    G("Police Recruitment (state-wise)", "Other", "Class 10/12 or graduation by post", "Written test, physical test, medical as per state",
      "As per state notification", "As per state notification", "https://www.india.gov.in", False, "Physical standards as per state notification", "State police departments"),
]

EXAMS = [
    ("JEE Main", "National Testing Agency (NTA)", "B.Tech/B.E., B.Arch, B.Plan at NITs, IIITs & CFTIs", "After Class 12", "Class 12 with PCM (verify NTA bulletin for subject/year criteria)", "Computer-based test; Physics, Chemistry, Mathematics", "https://jeemain.nta.nic.in"),
    ("JEE Advanced", "Organising IIT", "B.Tech, B.S., Dual Degree & B.Arch at IITs", "After Class 12", "Top qualifiers of JEE Main (verify attempt & board rules)", "Two computer-based papers; Physics, Chemistry, Maths", "https://jeeadv.ac.in"),
    ("NEET-UG", "National Testing Agency (NTA)", "MBBS, BDS, AYUSH, BVSc & selected B.Sc Nursing seats", "After Class 12", "Class 12 with Physics, Chemistry, Biology & English", "Pen-and-paper MCQ exam; Physics, Chemistry, Biology", "https://neet.nta.nic.in"),
    ("CUET-UG", "National Testing Agency (NTA)", "UG degrees at Central, State & participating universities", "After Class 12", "Class 12 pass/appearing (university-specific rules apply)", "Computer-based/hybrid; Languages, Domain subjects, General Test", "https://exams.nta.ac.in/CUET-UG"),
    ("GUJCET", "GSEB (Gujarat)", "Engineering & Pharmacy degree seats in Gujarat", "After Class 12", "Class 12 Science (PCM/PCB) as per Gujarat ACPC rules", "MCQ test in Physics, Chemistry, Maths/Biology", "https://gujcet.gseb.org"),
    ("CLAT", "Consortium of NLUs", "5-year Integrated Law (BA LLB, BBA LLB) & LLM", "After Class 12", "Class 12 in any stream (verify minimum percentage)", "Passage-based MCQs: English, GK, Legal, Logical, Quant", "https://consortiumofnlus.ac.in"),
    ("IMU CET", "Indian Maritime University", "B.Sc Nautical Science, B.Tech Marine Engg, DNS", "After Class 12", "Class 12 with PCM & English plus DG Shipping medical fitness", "Online MCQ: English, General Aptitude, PCM", "https://www.imu.edu.in"),
    ("NATA", "Council of Architecture", "5-year B.Arch architecture programmes", "After Class 12", "Class 12 with PCM or Diploma with Maths (verify CoA)", "Drawing, composition & aptitude test", "https://www.nata.in"),
    ("NID DAT / NIFT / UCEED", "NID, NIFT & IIT Bombay", "B.Des, Fashion, Communication & Interaction Design", "After Class 12", "Class 12 in any stream (verify programme-specific criteria)", "Creative aptitude, sketching, design thinking & studio test", "https://www.nift.ac.in"),
    ("NDA & NA (UPSC)", "UPSC", "Armed Forces Officer entry (Army, Navy, Air Force)", "After Class 12", "Class 12 (Navy/Air Force need Physics & Maths; verify age/gender rules)", "Written exam (Maths + GAT) followed by SSB Interview & Medical", "https://www.upsc.gov.in"),
    ("CDS (UPSC)", "UPSC", "IMA, INA, AFA & OTA commissioned officer entries", "After graduation", "Graduation (specific degree needed for INA/AFA)", "Objective written papers + SSB Interview & Medical", "https://www.upsc.gov.in"),
    ("AFCAT", "Indian Air Force", "Flying, Ground Duty (Technical & Non-Technical)", "After graduation", "Graduation with required subject/marks per branch", "Online aptitude test + AFSB interview + Medical", "https://afcat.cdac.in"),
    ("CA Foundation", "ICAI", "Chartered Accountancy entry level", "After Class 12", "Class 12 registration (verify ICAI scheme)", "4 papers: Accounting, Business Laws, Quant, Business Economics", "https://www.icai.org"),
    ("UPSC Civil Services", "UPSC", "IAS, IPS, IFS, IRS & central Group A services", "After graduation", "Bachelor's degree in any discipline", "Prelims (objective), Mains (descriptive), Personality Test", "https://www.upsc.gov.in"),
    ("GATE", "IISc / IITs (rotating)", "M.Tech, PhD admissions & PSU engineering recruitments", "After graduation", "Final-year or graduate in Engineering/Science/Architecture", "Computer-based test; General Aptitude + core subject", "https://gate2025.iitr.ac.in"),
    ("CAT", "IIMs (rotating)", "MBA / PGDM at IIMs & top business schools", "After graduation", "Bachelor's degree in any discipline (verify criteria)", "VARC, DILR & Quantitative Ability computer-based test", "https://iimcat.ac.in"),
]

COLLEGES = [
    ("IIT Bombay", "Mumbai", "Maharashtra", "Central institute", "B.Tech, B.S., B.Des, M.Tech, PhD", "https://www.iitb.ac.in"),
    ("IIT Delhi", "New Delhi", "Delhi", "Central institute", "Engineering, Computer Science, Design, Management", "https://home.iitd.ac.in"),
    ("IISc Bengaluru", "Bengaluru", "Karnataka", "Central institute", "Pure Sciences, Research, Engineering, AI", "https://iisc.ac.in"),
    ("AIIMS New Delhi", "New Delhi", "Delhi", "Central institute", "MBBS, B.Sc Nursing, Paramedical, MD/MS", "https://www.aiims.edu"),
    ("IIM Ahmedabad", "Ahmedabad", "Gujarat", "Central institute", "MBA/PGP, PGP-FABM, PhD in Management", "https://www.iima.ac.in"),
    ("NLSIU Bengaluru", "Bengaluru", "Karnataka", "National university", "BA LLB (Hons), LLM, Public Policy", "https://www.nls.ac.in"),
    ("NIT Surathkal", "Mangaluru", "Karnataka", "Central institute", "B.Tech (CS, Mech, Civil, Electrical), M.Tech", "https://www.nitk.ac.in"),
    ("BITS Pilani", "Pilani", "Rajasthan", "Deemed university", "Engineering, Pharmacy, Sciences, Economics", "https://www.bits-pilani.ac.in"),
    ("National Institute of Design (NID)", "Ahmedabad", "Gujarat", "Central institute", "B.Des, M.Des (Industrial, Communication, IT)", "https://www.nid.edu"),
    ("NIFT New Delhi", "New Delhi", "Delhi", "Central institute", "Fashion Design, Fashion Technology, Communication", "https://www.nift.ac.in"),
    ("Indian Maritime University (IMU)", "Chennai", "Tamil Nadu", "Central university", "B.Sc Nautical Science, B.Tech Marine Engg, DNS", "https://www.imu.edu.in"),
    ("AFMC Pune", "Pune", "Maharashtra", "Defence institute", "MBBS, Nursing & Armed Forces Medical Training", "https://afmc.nic.in"),
    ("National Defence Academy (NDA)", "Khadakwasla, Pune", "Maharashtra", "Defence academy", "Tri-service military officer cadet training", "https://nda.nic.in"),
    ("Gujarat Technological University (GTU)", "Ahmedabad", "Gujarat", "State university", "Engineering, Diploma, Pharmacy, Management", "https://www.gtu.ac.in"),
    ("MSU Baroda", "Vadodara", "Gujarat", "State university", "Arts, Science, Commerce, Engineering, Fine Arts", "https://www.msubaroda.ac.in"),
]

SCHOLARSHIPS = [
    ("National Scholarship Portal (NSP)", "Government of India", "School to postgraduate", "Central & state merit/means schemes; category & income criteria apply", "Tuition & maintenance support (varies by scheme)", "https://scholarships.gov.in"),
    ("AICTE Pragati & Saksham Schemes", "AICTE", "Technical degree & diploma", "Pragati (girls in technical edu) & Saksham (PwD students)", "Annual tuition & incidental allowance (verify current circular)", "https://www.aicte-india.org"),
    ("Digital Gujarat Scholarships", "Government of Gujarat", "School to postgraduate", "Domicile students of Gujarat meeting scheme criteria", "Fee reimbursement / stipend per category & course", "https://www.digitalgujarat.gov.in"),
    ("MYSY (Mukhyamantri Yuva Swavalamban Yojana)", "Government of Gujarat", "Diploma, UG & Professional", "Gujarat students meeting percentile & family income norms", "Tuition, hostel & books assistance (verify latest rules)", "https://mysy.guj.nic.in"),
    ("INSPIRE Scholarship (SHE)", "DST, Government of India", "B.Sc / Integrated M.Sc", "Top Science board scorers or JEE/NEET/KVPY rankers", "Annual scholarship + summer research mentorship", "https://online-inspire.gov.in"),
    ("PM-YASASVI Scholarship", "Ministry of Social Justice", "Class 9–12", "OBC, EBC & DNT students in eligible schools", "Academic fee & hostel support as per guidelines", "https://yet.nta.ac.in"),
    ("National Means-cum-Merit (NMMS)", "Ministry of Education", "Class 9–12", "Economically weaker meritorious students passing state test", "Annual stipend paid through NSP", "https://scholarships.gov.in"),
    ("Central Sector Scheme (CSSS)", "Ministry of Education", "UG & PG degree", "Top 20th percentile in Class 12 board exams within income cap", "Yearly college/university financial assistance", "https://scholarships.gov.in"),
]


def run(reset=False):
    if reset:
        db.drop_all()
    db.create_all()
    if CareerCategory.query.first():
        print("Data already present. Use --reset to re-seed.")
        return
    cats = {}
    for slug, name in CATS:
        c = CareerCategory(name=name, slug=slug)
        db.session.add(c)
        cats[slug] = c
    db.session.flush()
    for d in CAREERS:
        d = dict(d)
        cat = cats[d.pop("cat")]
        c = Career(category_id=cat.id, slug=slugify(d["title"]), salary_info=SAL, opportunities=OPP, **d)
        db.session.add(c)
        db.session.flush()
        db.session.add(CareerEligibility(career_id=c.id, criterion="Qualification", detail=c.required_qualification, source_url=c.official_url))
        db.session.add(CareerEligibility(career_id=c.id, criterion="Subjects", detail=c.required_subjects, source_url=c.official_url))
    for g in GOV:
        db.session.add(GovernmentJob(**g))
    for n, b, f, lv, el, pt, u in EXAMS:
        db.session.add(EntranceExam(name=n, conducting_body=b, for_courses=f, level=lv, eligibility=el, pattern=pt, official_url=u,
                                    status_note="Check the official site for the current notification year, dates and pattern."))
    for n, city, st, tp, co, u in COLLEGES:
        db.session.add(College(name=n, city=city, state=st, type=tp, courses=co, official_url=u,
                               approvals_note="Verify recognition and approvals on the official regulator site (UGC/AICTE/NMC/DG Shipping)."))
    for n, p, lv, el, bn, u in SCHOLARSHIPS:
        db.session.add(Scholarship(name=n, provider=p, level=lv, eligibility=el, benefit=bn, deadline_note="Check the official portal for dates.", official_url=u))
    admin = User(name="Admin", email=os.getenv("ADMIN_EMAIL", "admin@careerpath.local").lower(), role="admin")
    admin.set_password(os.getenv("ADMIN_PASSWORD", "ChangeMe123!"))
    db.session.add(admin)
    db.session.flush()
    db.session.add(AdminUser(user_id=admin.id))
    db.session.add(Notification(title="Welcome to CareerPath", message="Explore 33+ careers, 16 entrance exams, 15 colleges, 14 government jobs and 8 scholarship portals.", kind="announcement"))
    db.session.add(Notification(title="Always verify official circulars", message="Rules, age limits, exam dates and fees change every cycle. Always confirm on the official authority link before applying.", kind="announcement"))
    db.session.add(Notification(title="Try the AI Career Advisor", message="Add your subjects, favourite skills and interests to unlock ranked career suggestions and a step-by-step goal roadmap.", kind="announcement"))
    db.session.commit()
    print(f"Seeded: {len(CAREERS)} careers, {len(GOV)} government jobs, {len(EXAMS)} exams, {len(COLLEGES)} colleges, {len(SCHOLARSHIPS)} scholarships.")
    print(f"Admin login: {admin.email}  (change the password via ADMIN_PASSWORD in .env before deploying)")


if __name__ == "__main__":
    with create_app().app_context():
        run(reset="--reset" in sys.argv)
