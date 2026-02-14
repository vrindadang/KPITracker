
import { KPI, Role, User } from './types';

export const CATEGORIES = [
  "Academic Leadership & Quality Oversight",
  "Spiritual Foundation & Innovation",
  "Literacy & Resource Optimization",
  "Safety, Discipline & Student Wellness",
  "Infrastructure & Environment Management",
  "Governance, Compliance & Policy Roll-out",
  "Talent Management & Professional Development",
  "Student Life & Holistic Recognition",
  "Community Engagement & Brand Management"
];

export const KPIS: KPI[] = [
  // 1. Academic Leadership & Quality Oversight
  { id: 1, category: "Academic Leadership & Quality Oversight", responsibility: "School Visits & Monitoring", description: "Periodic monitoring visits to ensure academic alignment.", target: "6 visits", frequency: "Quarterly", format: "Log Entry" },
  { id: 2, category: "Academic Leadership & Quality Oversight", responsibility: "Classroom Observations", description: "Assessment of teaching quality and pedagogical effectiveness.", target: "100%", frequency: "Monthly", format: "Assessment" },
  { id: 3, category: "Academic Leadership & Quality Oversight", responsibility: "Principal Interactions & Guidance", description: "Strategic leadership mentoring for school heads.", target: "Monthly", frequency: "Monthly", format: "Meeting Minutes" },
  { id: 6, category: "Academic Leadership & Quality Oversight", responsibility: "Academic Performance", description: "Annual results improvement and target tracking.", target: "90% Pass", frequency: "Annual", format: "Result Analysis" },
  { id: 7, category: "Academic Leadership & Quality Oversight", responsibility: "Curriculum Implementation", description: "Tracking syllabus completion and lesson plan quality.", target: "100%", frequency: "Weekly", format: "Planner" },
  { id: 9, category: "Academic Leadership & Quality Oversight", responsibility: "Board Exam Assistance", description: "Class X & XII preparation and board compliance.", target: "100%", frequency: "Quarterly", format: "Board Prep Log" },
  { id: 17, category: "Academic Leadership & Quality Oversight", responsibility: "Goal Achieving Support", description: "Strategic goal setting and operational alignment.", target: "100%", frequency: "Quarterly", format: "Goal Tracker" },
  { id: 18, category: "Academic Leadership & Quality Oversight", responsibility: "Timetable Efficiency Checks", description: "Optimizing staff utilization and class flow.", target: "100%", frequency: "Annual", format: "Timetable Audit" },
  { id: 19, category: "Academic Leadership & Quality Oversight", responsibility: "Remediation Program Guidance", description: "Tracking support for weak and gifted students.", target: "100%", frequency: "Monthly", format: "Remedial Log" },
  { id: 20, category: "Academic Leadership & Quality Oversight", responsibility: "Notebook Audits", description: "Random sampling of student work and teacher feedback.", target: "Sample 10%", frequency: "Monthly", format: "Audit Sheet" },
  { id: 45, category: "Academic Leadership & Quality Oversight", responsibility: "School Score Card Implementation", description: "Unified performance metrics rollout.", target: "Active", frequency: "Annual", format: "Scorecard" },

  // 2. Spiritual Foundation & Innovation
  { id: 16, category: "Spiritual Foundation & Innovation", responsibility: "Spiritual Curriculum (SPC)", description: "Meditation and SPC periods verification.", target: "100%", frequency: "Weekly", format: "Class Log" },
  { id: 13, category: "Spiritual Foundation & Innovation", responsibility: "Innovation Encouragement", description: "Replication of new best practices across schools.", target: "2/Year", frequency: "Semi-Annual", format: "Case Study" },
  { id: 14, category: "Spiritual Foundation & Innovation", responsibility: "Inter-School Best Practice Sharing", description: "Knowledge exchange sessions between regions.", target: "Quarterly", frequency: "Quarterly", format: "Forum Log" },

  // 3. Literacy & Resource Optimization
  { id: 8, category: "Literacy & Resource Optimization", responsibility: "Spoken English Promotion", description: "Assessment of English proficiency among students.", target: "70%", frequency: "Monthly", format: "Assessment" },
  { id: 26, category: "Literacy & Resource Optimization", responsibility: "Library Promotion", description: "Innovative reading culture and book circulation.", target: "80% Circulation", frequency: "Monthly", format: "Library Log" },

  // 4. Safety, Discipline & Student Wellness
  { id: 21, category: "Safety, Discipline & Student Wellness", responsibility: "Discipline Enforcement Support", description: "Monitoring school discipline standards.", target: "Zero Breaches", frequency: "Ongoing", format: "Incident Log" },
  { id: 22, category: "Safety, Discipline & Student Wellness", responsibility: "Health & Hygiene Inspections", description: "Infirmary checks and hygiene standards audit.", target: "100%", frequency: "Monthly", format: "Health Audit" },
  { id: 24, category: "Safety, Discipline & Student Wellness", responsibility: "Safety Protocol Checks", description: "Safety drills and child protection compliance.", target: "2/year", frequency: "Semi-Annual", format: "Drill Certificate" },
  { id: 34, category: "Safety, Discipline & Student Wellness", responsibility: "Wellness Initiative Support", description: "Anti-bullying and student health programs.", target: "Resolution < 5 days", frequency: "Ongoing", format: "Wellness Tracker" },

  // 5. Infrastructure & Environment Management
  { id: 23, category: "Infrastructure & Environment Management", responsibility: "School Ambience Assessment", description: "Reviewing infrastructure aesthetics and branding.", target: "9/10 Score", frequency: "Quarterly", format: "Ambience Audit" },
  { id: 33, category: "Infrastructure & Environment Management", responsibility: "Display Boards Review", description: "Weekly updates and brand alignment checks.", target: "Weekly", frequency: "Weekly", format: "Visual Audit" },
  { id: 28, category: "Infrastructure & Environment Management", responsibility: "Environmental Initiative Guidance", description: "Green score and sustainability projects.", target: "Active", frequency: "Annual", format: "Green Audit" },

  // 6. Governance, Compliance & Policy Roll-out
  { id: 11, category: "Governance, Compliance & Policy Roll-out", responsibility: "Compliance Verification", description: "CBSE, NABET and local board compliance audit.", target: "100%", frequency: "Quarterly", format: "Compliance Sheet" },
  { id: 25, category: "Governance, Compliance & Policy Roll-out", responsibility: "Committee Functionality Review", description: "SMC and Anti-bullying committee minutes.", target: "100% Active", frequency: "Monthly", format: "Meeting Minutes" },
  { id: 27, category: "Governance, Compliance & Policy Roll-out", responsibility: "Policy Roll-Out Support", description: "Implementation of HO foundation policies.", target: "100%", frequency: "Yearly", format: "Policy Log" },
  { id: 44, category: "Governance, Compliance & Policy Roll-out", responsibility: "Third Party Initiatives", description: "Academic and non-academic partner monitoring.", target: "100%", frequency: "Ongoing", format: "Partner Log" },
  { id: 5, category: "Governance, Compliance & Policy Roll-out", responsibility: "Reporting to Management", description: "Monthly consolidated operational reports.", target: "D+5 Submission", frequency: "Monthly", format: "Executive Summary" },
  { id: 41, category: "Governance, Compliance & Policy Roll-out", responsibility: "Maintenance of Academic Records", description: "Digital and physical record audit per DEF.", target: "100%", frequency: "Monthly", format: "Record Registry" },

  // 7. Talent Management & Professional Development
  { id: 4, category: "Talent Management & Professional Development", responsibility: "Teachers Training & Development", description: "Pedagogical and safety training verification.", target: "40 hrs/year", frequency: "Quarterly", format: "Training Log" },
  { id: 15, category: "Talent Management & Professional Development", responsibility: "Staff Training Delivery", description: "Non-HR training (safety/compliance) delivery.", target: "100%", frequency: "Semi-Annual", format: "Attendance Sheet" },
  { id: 43, category: "Talent Management & Professional Development", responsibility: "Sufficient Staffing", description: "Manpower standards and vacancy monitoring.", target: "95% Fill Rate", frequency: "Monthly", format: "HR Dashboard" },

  // 8. Student Life & Holistic Recognition
  { id: 12, category: "Student Life & Holistic Recognition", responsibility: "Extracurricular Activity", description: "Student participation in holistic activities.", target: "100%", frequency: "Monthly", format: "Participation Log" },
  { id: 29, category: "Student Life & Holistic Recognition", responsibility: "House System", description: "House points updates and internal competitions.", target: "Weekly Update", frequency: "Weekly", format: "House Register" },
  { id: 30, category: "Student Life & Holistic Recognition", responsibility: "Student Council", description: "Student-led initiatives and leadership development.", target: "Monthly Meet", frequency: "Monthly", format: "Council Minutes" },
  { id: 35, category: "Student Life & Holistic Recognition", responsibility: "Major Events", description: "Planning and budgetary adherence for events.", target: "Budget Match", frequency: "Event-based", format: "Event Report" },
  { id: 10, category: "Student Life & Holistic Recognition", responsibility: "Student Recognition Support", description: "Implementation of standardized awards.", target: "Termly", frequency: "Quarterly", format: "Award List" },

  // 9. Community Engagement & Brand Management
  { id: 31, category: "Community Engagement & Brand Management", responsibility: "PR & Reputation Management", description: "Monitoring media mentions and brand voice.", target: "Positive", frequency: "Ongoing", format: "PR Tracker" },
  { id: 39, category: "Community Engagement & Brand Management", responsibility: "Newsletter/Magazine Assistance", description: "Editorial support for school publications.", target: "Termly", frequency: "Quarterly", format: "Publication" },
  { id: 40, category: "Community Engagement & Brand Management", responsibility: "Social Media Content Review", description: "Engagement and post consistency audit.", target: "3 posts/week", frequency: "Weekly", format: "Social Feed" },
  { id: 32, category: "Community Engagement & Brand Management", responsibility: "Visitor Experience Checks", description: "Reception and parent protocol compliance.", target: "8/10 Score", frequency: "Monthly", format: "Feedback Card" },
  { id: 36, category: "Community Engagement & Brand Management", responsibility: "Feedback & PTM Support", description: "Parent-Teacher meeting quality and attendance.", target: "90% Attendance", frequency: "Quarterly", format: "PTM Report" },
  { id: 42, category: "Community Engagement & Brand Management", responsibility: "Parents Feedback Systems", description: "Standardized parent satisfaction surveys.", target: "Annual", frequency: "Annual", format: "Survey Result" },
  { id: 37, category: "Community Engagement & Brand Management", responsibility: "Alumni Engagement", description: "Alumni data maintenance and networking events.", target: "Update Annual", frequency: "Annual", format: "Alumni Database" },
  { id: 38, category: "Community Engagement & Brand Management", responsibility: "Admissions Drive Support", description: "Tracking seat filling targets vs actuals.", target: "90% Target", frequency: "Annual", format: "Admission Register" },
];

// Ensure sorted list
KPIS.sort((a, b) => a.id - b.id);

export const SCHOOLS = [
  "DA Ambala", "DA Amritsar", "DA Bhubaneswar", "DA Dasuya", "DA Delhi",
  "DA Devlali", "DA Ferozepur", "DA Hisar", "DA 5th Mile", "DA Jalandhar",
  "DA Kaithal", "DA Kalka", "DA Lucknow", "DA Ludhiana", "DA Meerut",
  "DA Modasa", "DA Pune", "DA Rathonda", "DA Sundargarh", "DV Gularia Bhat",
  "DV Bigas", "DV Jansath", "DA Raipur", "DA Vizag"
];

export const USERS: User[] = [
  { id: '1', name: 'Mr. Unnikrishnan', role: Role.EO, assignedSchools: SCHOOLS },
  { id: '2', name: 'Ms. Dimple', role: Role.RH2, assignedSchools: SCHOOLS.slice(0, 12) },
  { id: '3', name: 'Mr. David', role: Role.RH1, assignedSchools: SCHOOLS.slice(12) },
  { id: '4', name: 'President Office', role: Role.PRESIDENT, assignedSchools: SCHOOLS }
];
