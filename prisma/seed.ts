/**
 * EdPath seed data.
 *
 * Scholarship/scheme details are based on publicly-available information
 * (National Scholarship Portal, UGC, AICTE, DST, state DBT portals) as of
 * 2024–25. Income ceilings and deadlines shift year-to-year; values here are
 * reasonable indicative approximations for demo purposes and not legal
 * eligibility guarantees.
 */
import { PrismaClient, SchemeType, Provider } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type SeedScheme = {
  slug: string;
  name: string;
  type: SchemeType;
  provider: Provider;
  providerName: string;
  state?: string;
  description: string;
  benefits: string;
  benefitAmount?: number;
  minIncome?: number;
  maxIncome?: number;
  categories: string;
  educationLevels: string;
  genders: string;
  disabilityRequired?: boolean;
  minorityRequired?: boolean;
  documentsRequired: string[];
  applicationUrl: string;
  deadline?: Date;
};

// Deadlines set relative to "now" so the demo always shows active schemes.
const now = new Date();
const inDays = (d: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);

const schemes: SeedScheme[] = [
  {
    slug: "post-matric-scholarship-sc",
    name: "Post Matric Scholarship for SC Students",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Social Justice & Empowerment",
    description:
      "Financial assistance to Scheduled Caste students pursuing post-matriculation or post-secondary studies to enable them to complete their education.",
    benefits:
      "Full tuition fee reimbursement, maintenance allowance (₹230–₹1,200/month), book & stationery allowance, and additional reimbursements for study tours and thesis typing.",
    benefitAmount: 48000,
    maxIncome: 250000,
    categories: "SC",
    educationLevels: "CLASS_12,UG,PG,PHD",
    genders: "ALL",
    documentsRequired: [
      "Aadhaar card",
      "Caste certificate (SC)",
      "Income certificate",
      "Previous year marksheet",
      "Bank passbook (Aadhaar-linked)",
      "Fee receipt",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(75),
  },
  {
    slug: "post-matric-scholarship-st",
    name: "Post Matric Scholarship for ST Students",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Tribal Affairs",
    description:
      "Post-matriculation scholarship for Scheduled Tribe students to enable completion of higher education and reduce drop-out rates among ST students.",
    benefits:
      "Tuition fees, maintenance allowance (₹250–₹1,200/month), book grant, and compulsory non-refundable fees reimbursement.",
    benefitAmount: 52000,
    maxIncome: 250000,
    categories: "ST",
    educationLevels: "CLASS_12,UG,PG,PHD",
    genders: "ALL",
    documentsRequired: [
      "Aadhaar card",
      "Caste certificate (ST)",
      "Income certificate",
      "Previous marksheet",
      "Bank account details",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(70),
  },
  {
    slug: "post-matric-scholarship-obc",
    name: "Post Matric Scholarship for OBC Students",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Social Justice & Empowerment",
    description:
      "Financial support to Other Backward Class students pursuing post-matriculation courses to enable them to complete education and improve employability.",
    benefits:
      "Maintenance allowance, tuition fees, and reimbursement of non-refundable fees paid to the institution.",
    benefitAmount: 35000,
    maxIncome: 150000,
    categories: "OBC",
    educationLevels: "CLASS_12,UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Aadhaar card",
      "OBC (non-creamy-layer) certificate",
      "Income certificate",
      "Bonafide certificate",
      "Bank passbook",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(65),
  },
  {
    slug: "pre-matric-minorities",
    name: "Pre Matric Scholarship for Minorities",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Minority Affairs",
    description:
      "Scholarship for students from notified minority communities (Muslim, Christian, Sikh, Buddhist, Parsi, Jain) studying Class 9 or 10.",
    benefits:
      "Admission fees, tuition fees, and maintenance allowance for hostellers and day scholars.",
    benefitAmount: 10700,
    maxIncome: 100000,
    categories: "ALL",
    educationLevels: "CLASS_10",
    genders: "ALL",
    minorityRequired: true,
    documentsRequired: [
      "Aadhaar",
      "Minority community self-declaration",
      "Income certificate",
      "Previous marksheet",
      "Bank passbook",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(40),
  },
  {
    slug: "central-sector-scholarship",
    name: "Central Sector Scheme of Scholarships for College & University Students",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Education",
    description:
      "Scholarship awarded to meritorious students from low-income families to meet a part of their day-to-day expenses while pursuing higher studies.",
    benefits:
      "₹12,000 per year for first three years of college and ₹20,000 per year for PG/professional courses.",
    benefitAmount: 20000,
    maxIncome: 800000,
    categories: "ALL",
    educationLevels: "UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Class 12 marksheet (top 20% in board)",
      "Income certificate",
      "Bonafide certificate from college",
      "Aadhaar-linked bank account",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(55),
  },
  {
    slug: "pm-yasasvi",
    name: "PM-YASASVI Scholarship",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Social Justice & Empowerment",
    description:
      "Pradhan Mantri Young Achievers Scholarship Yojana for OBC, EBC, and DNT students to pursue quality education in top-tier schools and colleges.",
    benefits:
      "Up to ₹75,000/year for Class 9–10 and ₹1,25,000/year for Class 11–12 in leading schools.",
    benefitAmount: 125000,
    maxIncome: 250000,
    categories: "OBC,EWS",
    educationLevels: "CLASS_10,CLASS_12",
    genders: "ALL",
    documentsRequired: [
      "Aadhaar",
      "OBC/EBC/DNT certificate",
      "Income certificate",
      "Class 8 / 10 marksheet",
    ],
    applicationUrl: "https://yet.nta.ac.in",
    deadline: inDays(90),
  },
  {
    slug: "pragati-girls",
    name: "Pragati Scholarship for Girls",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "AICTE",
    description:
      "AICTE scheme for girl students pursuing technical education at diploma or degree level, to encourage female participation in engineering and technology.",
    benefits:
      "₹50,000 per annum towards tuition, books, instruments, and incidental expenses for up to 4 years.",
    benefitAmount: 50000,
    maxIncome: 800000,
    categories: "ALL",
    educationLevels: "CLASS_12,UG",
    genders: "FEMALE",
    documentsRequired: [
      "AICTE-approved institute admission letter",
      "Aadhaar",
      "Income certificate",
      "Caste certificate (if applicable)",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(100),
  },
  {
    slug: "saksham-disabled",
    name: "Saksham Scholarship for Specially Abled",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "AICTE",
    description:
      "Scholarship to encourage differently-abled students to pursue technical education. Covers AICTE-approved diploma and degree courses.",
    benefits:
      "₹50,000 per annum for tuition and contingency. Up to 1,000 new students selected each year.",
    benefitAmount: 50000,
    maxIncome: 800000,
    categories: "ALL",
    educationLevels: "CLASS_12,UG",
    genders: "ALL",
    disabilityRequired: true,
    documentsRequired: [
      "Disability certificate (≥40%)",
      "Aadhaar",
      "Income certificate",
      "Admission letter from AICTE institute",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(95),
  },
  {
    slug: "inspire-scholarship",
    name: "INSPIRE Scholarship",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Department of Science & Technology",
    description:
      "Innovation in Science Pursuit for Inspired Research (INSPIRE) — scholarship for top 1% Class 12 students pursuing natural & basic sciences at UG/PG level.",
    benefits:
      "₹80,000 per year scholarship (₹60,000 stipend + ₹20,000 mentorship/research grant) for 5 years.",
    benefitAmount: 80000,
    categories: "ALL",
    educationLevels: "UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Class 12 board certificate (top 1% cutoff)",
      "Admission letter for B.Sc/Int M.Sc",
      "Aadhaar",
      "Bank details",
    ],
    applicationUrl: "https://online-inspire.gov.in",
    deadline: inDays(120),
  },
  {
    slug: "maulana-azad-fellowship",
    name: "Maulana Azad National Fellowship",
    type: "FELLOWSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Minority Affairs",
    description:
      "Fellowship for students from notified minority communities pursuing M.Phil. / PhD programmes in Indian universities.",
    benefits:
      "JRF of ₹37,000/month (first 2 years) and SRF of ₹42,000/month (remaining 3 years), plus contingency and HRA.",
    benefitAmount: 500000,
    maxIncome: 600000,
    categories: "ALL",
    educationLevels: "PHD",
    genders: "ALL",
    minorityRequired: true,
    documentsRequired: [
      "Minority community certificate",
      "PG degree",
      "NET qualification / admission letter",
      "Aadhaar",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(60),
  },
  {
    slug: "nmms-scholarship",
    name: "National Means-cum-Merit Scholarship",
    type: "SCHOLARSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Education",
    description:
      "Awarded to meritorious students of economically weaker sections from Class 9 to 12 to arrest drop-out after Class 8.",
    benefits: "₹12,000 per annum (₹1,000/month) for four years from Class 9 through 12.",
    benefitAmount: 12000,
    maxIncome: 350000,
    categories: "ALL",
    educationLevels: "CLASS_10",
    genders: "ALL",
    documentsRequired: [
      "NMMS exam qualification",
      "Class 7 marksheet (≥55%)",
      "Income certificate",
      "Aadhaar",
      "Government/aided school bonafide",
    ],
    applicationUrl: "https://scholarships.gov.in",
    deadline: inDays(50),
  },
  {
    slug: "pmkvy-skill",
    name: "PMKVY — Pradhan Mantri Kaushal Vikas Yojana",
    type: "SKILL_PROGRAM",
    provider: "CENTRAL",
    providerName: "Ministry of Skill Development & Entrepreneurship",
    description:
      "Flagship short-term skill training scheme to enable youth to take up industry-relevant training, certification, and placement support.",
    benefits:
      "Free short-term training (150–600 hrs), government-recognized certification, monetary reward up to ₹8,000 on successful certification, and placement assistance.",
    benefitAmount: 8000,
    categories: "ALL",
    educationLevels: "ALL",
    genders: "ALL",
    documentsRequired: [
      "Aadhaar",
      "Bank account",
      "Education certificate (Class 8/10/12 as per trade)",
      "Passport-size photograph",
    ],
    applicationUrl: "https://www.pmkvyofficial.org",
    deadline: inDays(365),
  },
  {
    slug: "pm-vidyalaxmi-loan",
    name: "PM Vidyalaxmi Education Loan Scheme",
    type: "LOAN",
    provider: "CENTRAL",
    providerName: "Department of Higher Education",
    description:
      "Collateral-free, guarantor-free education loans for meritorious students admitted to top 860 Quality Higher Education Institutions (QHEIs) in India.",
    benefits:
      "Loans up to ₹10 lakh with full interest subvention during moratorium for annual family income up to ₹8 lakh; 3% subvention for income up to ₹4.5 lakh.",
    benefitAmount: 1000000,
    maxIncome: 800000,
    categories: "ALL",
    educationLevels: "UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Admission letter from QHEI",
      "Aadhaar",
      "PAN",
      "Income certificate",
      "Academic records",
    ],
    applicationUrl: "https://www.pmvidyalaxmi.co.in",
    deadline: inDays(180),
  },
  {
    slug: "mahadbt-scholarship",
    name: "MahaDBT Scholarship",
    type: "SCHOLARSHIP",
    provider: "STATE",
    providerName: "Government of Maharashtra",
    state: "Maharashtra",
    description:
      "Unified platform offering over 40 post-matric scholarships to students of Maharashtra across categories (SC/ST/OBC/VJNT/SBC/EBC/minorities).",
    benefits:
      "Tuition fees, examination fees, and maintenance allowance. Actual amount varies by course and category (up to ₹50,000 per year).",
    benefitAmount: 50000,
    maxIncome: 800000,
    categories: "SC,ST,OBC,EWS",
    educationLevels: "CLASS_12,UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Maharashtra domicile",
      "Caste certificate",
      "Income certificate",
      "Aadhaar",
      "Previous marksheet",
      "Bonafide certificate",
    ],
    applicationUrl: "https://mahadbt.maharashtra.gov.in",
    deadline: inDays(80),
  },
  {
    slug: "karnataka-epass",
    name: "Karnataka e-Pass Scholarship",
    type: "SCHOLARSHIP",
    provider: "STATE",
    providerName: "Government of Karnataka",
    state: "Karnataka",
    description:
      "State post-matric scholarship portal for SC/ST/OBC/minority/EBC students of Karnataka pursuing post-SSLC education.",
    benefits:
      "Fee reimbursement and maintenance allowance — up to ₹35,000/year based on course and category.",
    benefitAmount: 35000,
    maxIncome: 250000,
    categories: "SC,ST,OBC,EWS",
    educationLevels: "CLASS_12,UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Karnataka domicile",
      "Caste certificate",
      "Income certificate",
      "Aadhaar",
      "Previous marksheet",
    ],
    applicationUrl: "https://ssp.postmatric.karnataka.gov.in",
    deadline: inDays(85),
  },
  {
    slug: "up-scholarship",
    name: "UP Scholarship Scheme",
    type: "SCHOLARSHIP",
    provider: "STATE",
    providerName: "Government of Uttar Pradesh",
    state: "Uttar Pradesh",
    description:
      "Pre-matric, post-matric and merit-cum-means scholarships administered by the Social Welfare Department for students of Uttar Pradesh.",
    benefits:
      "Tuition-fee reimbursement and maintenance allowance for SC/ST/OBC/Minority/GEN students of UP.",
    benefitAmount: 30000,
    maxIncome: 200000,
    categories: "ALL",
    educationLevels: "CLASS_10,CLASS_12,UG,PG",
    genders: "ALL",
    documentsRequired: [
      "UP domicile",
      "Income certificate",
      "Caste certificate (if applicable)",
      "Aadhaar",
      "Previous marksheet",
    ],
    applicationUrl: "https://scholarship.up.gov.in",
    deadline: inDays(60),
  },
  {
    slug: "bihar-post-matric",
    name: "Bihar Post Matric Scholarship",
    type: "SCHOLARSHIP",
    provider: "STATE",
    providerName: "Government of Bihar",
    state: "Bihar",
    description:
      "Post-matric scholarship portal for SC/ST/OBC/EBC students domiciled in Bihar pursuing recognized higher-education courses.",
    benefits:
      "Course-fee reimbursement and maintenance allowance; amount varies by course tier (up to ₹25,000/year).",
    benefitAmount: 25000,
    maxIncome: 300000,
    categories: "SC,ST,OBC,EWS",
    educationLevels: "CLASS_12,UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Bihar residence certificate",
      "Caste certificate",
      "Income certificate",
      "Aadhaar",
      "Bonafide certificate",
    ],
    applicationUrl: "https://pmsonline.bih.nic.in",
    deadline: inDays(70),
  },
  {
    slug: "reliance-foundation-ug",
    name: "Reliance Foundation Undergraduate Scholarship",
    type: "SCHOLARSHIP",
    provider: "PRIVATE",
    providerName: "Reliance Foundation",
    description:
      "Merit-cum-means scholarship supporting talented undergraduate students across disciplines, with mentorship and leadership development.",
    benefits:
      "Up to ₹2 lakh for the entire duration of UG studies, plus mentorship, training and community-building programs.",
    benefitAmount: 200000,
    maxIncome: 1500000,
    categories: "ALL",
    educationLevels: "UG",
    genders: "ALL",
    documentsRequired: [
      "Class 12 marksheet",
      "Admission letter",
      "Income proof",
      "Aadhaar",
      "Statement of purpose",
    ],
    applicationUrl: "https://www.scholarships.reliancefoundation.org",
    deadline: inDays(110),
  },
  {
    slug: "tata-trusts-education",
    name: "Tata Trusts Education Grants",
    type: "SCHOLARSHIP",
    provider: "PRIVATE",
    providerName: "Sir Dorabji Tata Trust & Allied Trusts",
    description:
      "Need-based education grants for meritorious students from economically weaker backgrounds for professional and higher-education courses in India.",
    benefits:
      "Partial to full fee support depending on need and merit, up to ₹2.5 lakh for professional courses.",
    benefitAmount: 250000,
    maxIncome: 500000,
    categories: "ALL",
    educationLevels: "UG,PG",
    genders: "ALL",
    documentsRequired: [
      "Class 12 / qualifying exam marksheet",
      "Admission letter",
      "Income proof",
      "Aadhaar",
      "Recommendation letter",
    ],
    applicationUrl: "https://www.tatatrusts.org/our-work/individual-grants/education-grants",
    deadline: inDays(130),
  },
  {
    slug: "pmrf-fellowship",
    name: "PM Research Fellowship (PMRF)",
    type: "FELLOWSHIP",
    provider: "CENTRAL",
    providerName: "Ministry of Education",
    description:
      "Prestigious research fellowship to attract the best talent for doctoral research in frontier areas of science and technology at IITs, IISc and leading institutes.",
    benefits:
      "Fellowship of ₹70,000–₹80,000/month plus research grant of ₹2 lakh/year for contingency, books and travel, for up to 5 years.",
    benefitAmount: 1000000,
    categories: "ALL",
    educationLevels: "PHD",
    genders: "ALL",
    documentsRequired: [
      "B.Tech/M.Tech/M.Sc degree from qualifying institute",
      "CGPA ≥ 8.0",
      "Research proposal",
      "Aadhaar",
      "Admission to PMRF-granting institute",
    ],
    applicationUrl: "https://pmrf.in",
    deadline: inDays(140),
  },
];

async function main() {
  console.log("🌱 Seeding EdPath database...");

  // --- Admin + demo users ------------------------------------------------
  const adminHash = await bcrypt.hash("admin123", 10);
  const student1Hash = await bcrypt.hash("student123", 10);
  const student2Hash = await bcrypt.hash("student123", 10);

  await prisma.user.upsert({
    where: { email: "admin@edpath.in" },
    update: {},
    create: {
      email: "admin@edpath.in",
      passwordHash: adminHash,
      name: "EdPath Admin",
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "priya@edpath.in" },
    update: {},
    create: {
      email: "priya@edpath.in",
      passwordHash: student1Hash,
      name: "Priya Sharma",
      role: "STUDENT",
      profile: {
        create: {
          gender: "FEMALE",
          state: "Maharashtra",
          district: "Pune",
          category: "OBC",
          religion: "Hindu",
          disability: false,
          minority: false,
          educationLevel: "CLASS_12",
          stream: "Science",
          lastPercentage: 87.5,
          annualIncome: 240000,
          parentOccupation: "Teacher",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "arjun@edpath.in" },
    update: {},
    create: {
      email: "arjun@edpath.in",
      passwordHash: student2Hash,
      name: "Arjun Kumar",
      role: "STUDENT",
      profile: {
        create: {
          gender: "MALE",
          state: "Bihar",
          district: "Patna",
          category: "SC",
          religion: "Hindu",
          disability: false,
          minority: false,
          educationLevel: "UG",
          stream: "Engineering",
          lastPercentage: 78.2,
          annualIncome: 180000,
          parentOccupation: "Agricultural labourer",
        },
      },
    },
  });

  // --- Schemes -----------------------------------------------------------
  for (const s of schemes) {
    await prisma.scheme.upsert({
      where: { slug: s.slug },
      update: {},
      create: {
        slug: s.slug,
        name: s.name,
        type: s.type,
        provider: s.provider,
        providerName: s.providerName,
        state: s.state,
        description: s.description,
        benefits: s.benefits,
        benefitAmount: s.benefitAmount,
        minIncome: s.minIncome,
        maxIncome: s.maxIncome,
        categories: s.categories,
        educationLevels: s.educationLevels,
        genders: s.genders,
        disabilityRequired: s.disabilityRequired ?? false,
        minorityRequired: s.minorityRequired ?? false,
        documentsRequired: JSON.stringify(s.documentsRequired),
        applicationUrl: s.applicationUrl,
        deadline: s.deadline,
        isActive: true,
      },
    });
  }

  console.log(`✓ Seeded ${schemes.length} schemes`);
  console.log("✓ Seeded admin + 2 demo students");
  console.log("\nDemo credentials:");
  console.log("  admin@edpath.in / admin123   (ADMIN)");
  console.log("  priya@edpath.in / student123 (STUDENT — Maharashtra, OBC, Class 12)");
  console.log("  arjun@edpath.in / student123 (STUDENT — Bihar, SC, UG Engineering)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
