/**
 * Japan Shito Kai Karate Academy — Academy Management System v2.0
 * Frontend-only: localStorage persistence, auth, CRUD, attendance, events, certificates
 */

(function () {
  'use strict';

  const DEMO_CREDENTIALS = {
    admin: { username: 'admin', password: 'admin123', redirect: 'admin.html', role: 'Admin' },
    student: { username: 'student', password: 'student123', redirect: 'student.html', role: 'Student', studentId: 'STU001' },
    parent: { username: 'parent', password: 'parent123', redirect: 'parent.html', role: 'Parent', studentId: 'STU001' }
  };

  const STORAGE_KEYS = {
    students: 'eka_students',
    events: 'eka_events',
    branches: 'eka_branches',
    enquiries: 'eka_enquiries',
    gallery: 'eka_gallery',
    settings: 'eka_settings',
    session: 'eka_session',
    dataVersion: 'eka_data_version',
    achievementCatalog: 'eka_achievement_catalog',
    achievementCatalogFull: 'eka_achievement_catalog_full',
    trainingLocations: 'eka_training_locations',
    karateMasters: 'eka_karate_masters',
    homepageStats: 'eka_homepage_stats',
    beltHierarchy: 'eka_belt_hierarchy',
    cmsPing: 'eka_cms_ping',
    activityLog: 'eka_activity_log'
  };

  const CMS_SCOPE = {
    all: 'all',
    stats: 'stats',
    students: 'students',
    locations: 'locations',
    masters: 'masters',
    belts: 'belts',
    achievements: 'achievements',
    gallery: 'gallery',
    branches: 'branches',
    events: 'events',
    settings: 'settings',
    admissions: 'admissions'
  };

  const DATA_VERSION = 'jsk_v18_premium_belts';

  /** All image files in images/ folder — keep in sync with disk */
  const KNOWN_SITE_IMAGES = [
    'japan_shito_kai_logo.png',
    'master_photo.png',
    'academy_champions.jpg',
    'hanshi_anandan.jpg',
    'master_group.jpg',
    'black_belt_certificate.png',
    'best_student_award.png',
    'grand_champion_2019.png',
    'karate_maanavar_2026.png',
    'kolli_hills_2025.png'
  ];

  const SITE_CONTACT = {
    phone: '9342230603',
    email: 'thamaraikannan20060415@gmail.com'
  };

  let storageReady = false;

  const ADMISSION_STATUSES = ['Pending', 'Approved', 'Rejected'];

  const ADMISSION_AGE_CATEGORIES = [
    { key: 'little-dragons', label: 'Little Dragons (4–8 years)' },
    { key: 'youth-warriors', label: 'Youth Warriors (9–15 years)' },
    { key: 'adult-elite', label: 'Adult Elite (16+ years)' },
    { key: 'senior-masters', label: 'Senior / Masters Track (40+ years)' }
  ];

  /** @deprecated use ADMISSION_STATUSES */
  const ENQUIRY_STATUSES = ADMISSION_STATUSES;

  const IMAGE_DIR = 'images/';
  const PROFILE_IMAGE = IMAGE_DIR + 'master_photo.png';
  const LOGO_IMAGE = IMAGE_DIR + 'japan_shito_kai_logo.png';
  const KOHAI_FULL_NAME = 'Kohai Thamaraikannan G';
  const DEFAULT_INSTRUCTOR_GUIDE = 'Japan Shito-Kai Karate-Do India';
  const DEFAULT_BELT_DISPLAY = 'Black Belt I DAN – Sho Dan';
  const DEFAULT_PROGRAM = 'Shito-Kai Karate-Do';

  const DEFAULT_ACHIEVEMENT_CATALOG = [
    {
      slug: 'maanavar-2026',
      title: 'Karate Maanavar Viruthu – 2026',
      year: '2026',
      organization: 'Japan Shito-Kai Karate-Do India',
      level: 'Honour',
      tag: 'Honour',
      image: 'karate_maanavar_2026.png',
      description:
        'Kohai Thamaraikannan G was honoured with the prestigious Karate Maanavar Viruthu 2026 and testimonial award. This recognition reflects years of dedication, discipline, continuous learning, and contribution to karate.',
      skills: ['Discipline', 'Dedication', 'Continuous learning', 'Contribution to karate', 'Respect for tradition']
    },
    {
      slug: 'kolli-hills-2025',
      title: 'Kolli Hills Cup 2025 Recognition',
      year: '2025',
      organization: 'Muthusamy Goju-Ryu Karate Academy',
      level: 'National',
      tag: 'National',
      image: 'kolli_hills_2025.png',
      description:
        'Recognized at the Kolli Hills Cup 2025 – 2nd Okinawa Goju Ryu National Level Open Karate Championship, organized by Muthusamy Goju-Ryu Karate Academy. This acknowledgment motivates continued growth, discipline, and excellence in martial arts.',
      skills: ['Tournament focus', 'National-level exposure', 'Discipline', 'Excellence in kumite & kata', 'Competitive spirit']
    },
    {
      slug: 'black-belt-shodan',
      title: 'Black Belt I DAN – Sho Dan',
      year: '2024',
      organization: 'Japan Shito-Kai Karate-Do India · World Shito Ryu Karate-Do Federation',
      level: 'Black Belt',
      tag: 'Black Belt',
      image: 'black_belt_certificate.png',
      description:
        'Awarded Black Belt I DAN – Sho Dan in Shito-Kai Karate-Do by Japan Shito-Kai Karate-Do India, affiliated with World Shito Ryu Karate-Do Federation and Shito-Kai Karate-Do International. This milestone represents training, discipline, perseverance, focus, resilience, and continuous self-improvement.',
      skills: ['Perseverance', 'Focus', 'Resilience', 'Technical mastery', 'Self-improvement', 'Shito-ryu tradition']
    },
    {
      slug: 'best-student',
      title: 'Best Student Award',
      year: '2023',
      organization: 'Japan Shito-Kai Karate & Kobudo School of India',
      level: 'Academy',
      tag: 'Academy',
      image: 'best_student_award.png',
      description:
        'Received recognition from Japan Shito-Kai Karate & Kobudo School of India for karate performance, discipline, dedication, and learning spirit.',
      skills: ['Learning spirit', 'Dedication', 'Discipline', 'Performance excellence', 'Dojo etiquette']
    },
    {
      slug: 'grand-champion-2019',
      title: 'Grand Champion Award 2019',
      year: '2019',
      organization: 'Tournament Circuit · Japan Shito-Kai Karate-Do India',
      level: 'Champion',
      tag: 'Champion',
      image: 'grand_champion_2019.png',
      description:
        'Awarded Grand Champion recognition in 2019, representing strong performance, commitment, and consistent growth in karate.',
      skills: ['Commitment', 'Consistent growth', 'Championship mindset', 'Physical fitness', 'Mental toughness']
    }
  ];

  function catalogToStudentAchievements(catalog) {
    return catalog.map(function (a, i) {
      return {
        id: 'ACH' + String(i + 1).padStart(3, '0'),
        slug: a.slug,
        medalName: a.title,
        description: a.description,
        eventName: a.organization,
        year: a.year,
        level: a.level,
        imageUrl: a.image,
        skills: a.skills || []
      };
    });
  }

  const BELTS = ['White', 'Yellow', 'Orange', 'Green', 'Blue', 'Purple', 'Brown', 'Black'];
  const BELT_COLORS = {
    White: '#f0f0f0',
    Yellow: '#f4d03f',
    Orange: '#e67e22',
    Green: '#27ae60',
    Blue: '#2980b9',
    Purple: '#7d3c98',
    Brown: '#6e4c2e',
    Black: '#111111'
  };

  const DEFAULT_STUDENTS = [
    {
      id: 'STU001',
      name: KOHAI_FULL_NAME,
      age: 22,
      belt: DEFAULT_BELT_DISPLAY,
      branch: 'Namakkal, Namakkal - 637001',
      instructor: DEFAULT_INSTRUCTOR_GUIDE,
      program: DEFAULT_PROGRAM,
      fees: 'Paid',
      monthlyFee: 800,
      feesDueDate: '2026-07-01',
      phone: '9876543210',
      email: 'kohai.thamaraikannan@karate.demo',
      memberSince: '2019',
      attendancePercent: 92,
      attendancePresent: 46,
      attendanceAbsent: 4,
      performance: 'Excellent',
      nextBeltExam: '2026-12-15',
      profileImage: PROFILE_IMAGE,
      certificates: [
        {
          id: 'CERT001',
          achievementSlug: 'maanavar-2026',
          title: 'Karate Maanavar Viruthu – 2026',
          type: 'achievement',
          date: '2026-01-15',
          icon: '🏆',
          image: 'karate_maanavar_2026.png'
        },
        {
          id: 'CERT002',
          achievementSlug: 'kolli-hills-2025',
          title: 'Kolli Hills Cup 2025 Recognition',
          type: 'tournament',
          date: '2025-08-20',
          icon: '🥇',
          image: 'kolli_hills_2025.png'
        },
        {
          id: 'CERT003',
          achievementSlug: 'black-belt-shodan',
          title: 'Black Belt I DAN – Sho Dan',
          type: 'belt',
          date: '2024-11-10',
          icon: '🥋',
          image: 'black_belt_certificate.png'
        },
        {
          id: 'CERT004',
          achievementSlug: 'best-student',
          title: 'Best Student Award',
          type: 'achievement',
          date: '2023-06-05',
          icon: '⭐',
          image: 'best_student_award.png'
        },
        {
          id: 'CERT005',
          achievementSlug: 'grand-champion-2019',
          title: 'Grand Champion Award 2019',
          type: 'tournament',
          date: '2019-12-18',
          icon: '🏅',
          image: 'grand_champion_2019.png'
        }
      ],
      feedback: [
        {
          author: DEFAULT_INSTRUCTOR_GUIDE,
          date: '2026-05-20',
          text: 'Outstanding dedication to Shito-Kai kata and kumite. Continue refining advanced techniques and tournament preparation.'
        },
        {
          author: DEFAULT_INSTRUCTOR_GUIDE,
          date: '2026-05-05',
          text: 'Exemplary discipline and respect on the dojo floor. A role model for junior students.'
        }
      ],
      achievements: catalogToStudentAchievements(DEFAULT_ACHIEVEMENT_CATALOG)
    },
    {
      id: 'STU002',
      name: 'Priya Sharma',
      age: 12,
      belt: 'Yellow',
      branch: 'Pavithram, Namakkal - 637021',
      fees: 'Pending',
      monthlyFee: 95,
      feesDueDate: '2026-06-05',
      phone: '9876543211',
      email: 'priya@email.com',
      program: 'Youth Warriors',
      memberSince: 'Sep 2024',
      attendancePresent: 28,
      attendanceAbsent: 2,
      certificates: [
        { id: 'CERT005', title: 'Yellow Belt Certificate', type: 'belt', date: '2025-08-12', icon: '📜' },
        { id: 'CERT006', title: 'Beginner Kata Award', type: 'achievement', date: '2025-01-20', icon: '🎯' }
      ]
    },
    {
      id: 'STU003',
      name: 'Rohan Das',
      age: 16,
      belt: 'Brown',
      branch: 'Erumapatti, Namakkal - 637013',
      fees: 'Paid',
      monthlyFee: 140,
      feesDueDate: '2026-06-01',
      phone: '9876543212',
      email: 'rohan@email.com',
      program: 'Adult Elite',
      memberSince: 'Mar 2021',
      attendancePresent: 24,
      attendanceAbsent: 6,
      certificates: [
        { id: 'CERT007', title: 'Brown Belt Certificate', type: 'belt', date: '2025-11-01', icon: '📜' }
      ]
    },
    {
      id: 'STU004',
      name: 'Ananya Reddy',
      age: 10,
      belt: 'White',
      branch: 'Namakkal, Namakkal - 637001',
      fees: 'Overdue',
      monthlyFee: 85,
      feesDueDate: '2026-05-15',
      phone: '9876543213',
      email: 'ananya@email.com',
      program: 'Little Dragons',
      memberSince: 'Feb 2026',
      attendancePresent: 18,
      attendanceAbsent: 12,
      certificates: []
    },
    {
      id: 'STU005',
      name: 'Vikram Singh',
      age: 18,
      belt: 'Black',
      branch: 'Namakkal, Namakkal - 637001',
      fees: 'Paid',
      monthlyFee: 160,
      feesDueDate: '2026-06-01',
      phone: '9876543214',
      email: 'vikram@email.com',
      program: 'Adult Elite',
      memberSince: 'Jun 2019',
      attendancePresent: 29,
      attendanceAbsent: 1,
      certificates: [
        { id: 'CERT008', title: '1st Dan Black Belt', type: 'belt', date: '2024-06-20', icon: '🥋' }
      ]
    },
    {
      id: 'STU006',
      name: 'Arjun Murali',
      age: 14,
      belt: 'Orange',
      branch: 'Erumapatti, Namakkal - 637013',
      fees: 'Paid',
      monthlyFee: 110,
      feesDueDate: '2026-07-01',
      phone: '9876543215',
      email: 'arjun@email.com',
      program: 'Youth Warriors',
      memberSince: 'Jan 2025',
      attendancePresent: 32,
      attendanceAbsent: 3,
      certificates: []
    },
    {
      id: 'STU007',
      name: 'Meera Krishnan',
      age: 13,
      belt: 'Green',
      branch: 'Pavithram, Namakkal - 637021',
      fees: 'Paid',
      monthlyFee: 120,
      feesDueDate: '2026-07-01',
      phone: '9876543216',
      email: 'meera@email.com',
      program: 'Youth Warriors',
      memberSince: 'Aug 2023',
      attendancePresent: 40,
      attendanceAbsent: 5,
      certificates: []
    },
    {
      id: 'STU008',
      name: 'Karthik Babu',
      age: 17,
      belt: 'Blue',
      branch: 'Namakkal, Namakkal - 637001',
      fees: 'Pending',
      monthlyFee: 130,
      feesDueDate: '2026-06-20',
      phone: '9876543217',
      email: 'karthik@email.com',
      program: 'Adult Elite',
      memberSince: 'May 2022',
      attendancePresent: 35,
      attendanceAbsent: 4,
      certificates: []
    },
    {
      id: 'STU009',
      name: 'Divya Lakshmi',
      age: 15,
      belt: 'Purple',
      branch: 'Erumapatti, Namakkal - 637013',
      fees: 'Paid',
      monthlyFee: 135,
      feesDueDate: '2026-07-01',
      phone: '9876543218',
      email: 'divya@email.com',
      program: 'Youth Warriors',
      memberSince: 'Nov 2022',
      attendancePresent: 38,
      attendanceAbsent: 2,
      certificates: []
    }
  ];

  const DEFAULT_EVENTS = [
    { id: 'EVT001', title: 'Belt Grading Exam', type: 'Belt Exam', date: '2026-06-15', time: '10:00 AM', location: 'Namakkal, Namakkal - 637001', description: 'Quarterly belt grading for eligible students across all Namakkal dojos.' },
    { id: 'EVT002', title: 'District Kumite Tournament', type: 'Tournament', date: '2026-06-22', time: '9:00 AM', location: 'Erumapatti, Namakkal - 637013', description: 'Kumite and Kata divisions — district qualifiers under Japan Shito-Kai.' },
    { id: 'EVT003', title: 'Summer Shito-Kai Camp', type: 'Camp', date: '2026-07-01', time: '8:00 AM', location: 'All Namakkal Locations', description: '5-day intensive camp with Hanshi D.M. Anandan and senior instructors.' },
    { id: 'EVT004', title: 'Orange Belt Promotion', type: 'Belt Exam', date: '2026-07-18', time: '2:00 PM', location: 'Pavithram, Namakkal - 637021', description: 'Promotion test for Orange belt candidates.' },
    { id: 'EVT005', title: 'National Championship Prep', type: 'Tournament', date: '2026-08-10', time: '11:00 AM', location: 'Namakkal, Namakkal - 637001', description: 'Selection trials for national team representation.' },
    { id: 'EVT006', title: 'Family Open Dojo Day', type: 'Camp', date: '2026-06-28', time: '10:00 AM', location: 'Pavithram, Namakkal - 637021', description: 'Parents welcome to observe training and meet instructors.' }
  ];

  const GALLERY_CATEGORIES = [
    { key: 'all', label: 'All' },
    { key: 'training', label: 'Training' },
    { key: 'tournaments', label: 'Tournaments' },
    { key: 'awards', label: 'Awards' },
    { key: 'certificates', label: 'Certificates' },
    { key: 'masters', label: 'Masters' }
  ];

  const DEFAULT_GALLERY = [
    { id: 'GAL001', title: 'Academy Champions', imageUrl: 'academy_champions.jpg', featured: true, category: 'training' },
    { id: 'GAL002', title: 'Senior Masters Team', imageUrl: 'master_group.jpg', featured: false, category: 'masters' },
    { id: 'GAL003', title: 'Hanshi D.M. Anandan', imageUrl: 'hanshi_anandan.jpg', featured: false, category: 'masters' },
    { id: 'GAL004', title: 'Kohai Thamaraikannan G', imageUrl: 'master_photo.png', featured: false, category: 'masters' },
    { id: 'GAL005', title: 'Black Belt Certificate', imageUrl: 'black_belt_certificate.png', featured: false, category: 'certificates' },
    { id: 'GAL006', title: 'Grand Champion 2019', imageUrl: 'grand_champion_2019.png', featured: true, category: 'tournaments' },
    { id: 'GAL007', title: 'Karate Maanavar Viruthu 2026', imageUrl: 'karate_maanavar_2026.png', featured: false, category: 'awards' },
    { id: 'GAL008', title: 'Kolli Hills Cup 2025', imageUrl: 'kolli_hills_2025.png', featured: false, category: 'tournaments' },
    { id: 'GAL009', title: 'Dojo Training Session', imageUrl: 'academy_champions.jpg', featured: false, category: 'training' },
    { id: 'GAL010', title: 'State Championship Medal', imageUrl: 'grand_champion_2019.png', featured: false, category: 'awards' }
  ];

  const DEFAULT_SETTINGS = {
    globalNextBeltExam: '2026-12-15',
    globalNextBeltExamTitle: 'Advanced Dan Preparation'
  };

  const DEFAULT_HOME_BELTS = [
    { key: 'white', label: 'White Belt', stepClass: 'belt-step--white', letter: 'W' },
    { key: 'yellow', label: 'Yellow Belt', stepClass: 'belt-step--yellow', letter: 'Y' },
    { key: 'orange', label: 'Orange Belt', stepClass: 'belt-step--orange', letter: 'O' },
    { key: 'green', label: 'Green Belt', stepClass: 'belt-step--green', letter: 'G' },
    { key: 'blue', label: 'Blue Belt', stepClass: 'belt-step--blue', letter: 'B' },
    { key: 'purple', label: 'Purple Belt', stepClass: 'belt-step--purple', letter: 'P' },
    { key: 'brown', label: 'Brown Belt', stepClass: 'belt-step--brown', letter: 'Br' },
    { key: 'black', label: 'Black Belt', stepClass: 'belt-step--black', letter: '★' }
  ];

  const DEFAULT_TRAINING_LOCATIONS = [
    {
      id: 'LOC001',
      name: 'Erumapatti',
      district: 'Namakkal',
      pincode: '637013',
      address: 'Erumapatti, Namakkal, Tamil Nadu 637013',
      timing: 'Mon–Sat 6:00 AM – 9:00 PM',
      phone: SITE_CONTACT.phone,
      email: SITE_CONTACT.email,
      instructors: ['Hanshi D.M. Anandan', 'Kohai Thamaraikannan G'],
      masterList: ['Hanshi D.M. Anandan — 8th Dan', 'Kohai Thamaraikannan G — Black Belt I DAN'],
      studentCount: 48,
      lat: 11.2482,
      lng: 78.1478
    },
    {
      id: 'LOC002',
      name: 'Pavithram',
      district: 'Namakkal',
      pincode: '637021',
      address: 'Pavithram, Namakkal, Tamil Nadu 637021',
      timing: 'Mon–Fri 5:00 PM – 9:00 PM · Sat 8:00 AM – 12:00 PM',
      phone: SITE_CONTACT.phone,
      email: SITE_CONTACT.email,
      instructors: ['Kohai Thamaraikannan G'],
      masterList: ['Kohai Thamaraikannan G — Gokarido Karate Trainer'],
      studentCount: 36,
      lat: 11.2055,
      lng: 78.1821
    },
    {
      id: 'LOC003',
      name: 'Namakkal',
      district: 'Namakkal',
      pincode: '637001',
      address: 'Namakkal Town, Tamil Nadu 637001',
      timing: 'Daily batches — Morning & Evening',
      phone: SITE_CONTACT.phone,
      email: SITE_CONTACT.email,
      instructors: ['Hanshi D.M. Anandan', 'Kohai Thamaraikannan G'],
      masterList: ['Hanshi D.M. Anandan — Senior Master', 'Kohai Thamaraikannan G — Black Belt I DAN'],
      studentCount: 62,
      lat: 11.2194,
      lng: 78.1672
    }
  ];

  function getDefaultBranches() {
    return DEFAULT_TRAINING_LOCATIONS.map(function (loc) {
      return {
        id: loc.id,
        name: loc.name + ', ' + loc.district + ' - ' + loc.pincode,
        location: loc.address,
        instructor: (loc.instructors || []).join(', '),
        timing: loc.timing,
        lat: loc.lat,
        lng: loc.lng,
        pincode: loc.pincode
      };
    });
  }

  const DEFAULT_KARATE_MASTERS = [
    {
      id: 'MST001',
      name: 'Hanshi D.M. Anandan',
      belt: '8th Dan',
      role: 'Chief Technical Director',
      location: 'Namakkal, Tamil Nadu',
      image: 'hanshi_anandan.jpg',
      featured: true,
      badgeTier: 'hanshi',
      achievements: [
        'Chief Technical Director',
        'Japan Shito-Kai Senior Hanshi',
        'National & State Championship Mentor',
        'Technical guide for all Namakkal branches'
      ]
    },
    {
      id: 'MST002',
      name: 'Kohai Thamaraikannan G',
      belt: 'Black Belt I DAN (Sho Dan)',
      role: 'Japan Shito-Kai Karate-Do India',
      location: 'Namakkal, Tamil Nadu',
      image: 'master_photo.png',
      featured: true,
      badgeTier: 'shodan',
      achievements: [
        'Certified Sho Dan — Black Belt I DAN',
        'Lead academy instructor & trainer',
        'Tournament & kata coaching',
        'Youth, adult & family programs'
      ]
    },
    {
      id: 'MST003',
      name: 'Senpai R. Kumar',
      belt: 'Brown Belt',
      role: 'Assistant Instructor — Erumapatti',
      location: 'Erumapatti, Namakkal',
      image: 'master_group.jpg',
      featured: false
    },
    {
      id: 'MST004',
      name: 'Senpai M. Priya',
      belt: 'Green Belt',
      role: 'Youth Program Coach',
      location: 'Pavithram, Namakkal',
      image: 'master_group.jpg',
      featured: false
    },
    {
      id: 'MST005',
      name: 'Senpai V. Arun',
      belt: 'Blue Belt',
      role: 'Kata & Discipline Coach',
      location: 'Namakkal Town',
      image: 'master_group.jpg',
      featured: false
    }
  ];

  const DEFAULT_HOMEPAGE_STATS = [
    { id: 'students', value: 2500, suffix: '+', label: 'Students Trained' },
    { id: 'years', value: 15, suffix: '+', label: 'Years Excellence' },
    { id: 'medals', value: 48, suffix: '', label: 'Tournament Medals' },
    { id: 'branches', value: 3, suffix: '', label: 'Academy Branches' },
    { id: 'satisfaction', value: 98, suffix: '%', label: 'Parent Satisfaction' }
  ];

  const ADMIN_SECTION_TITLES = {
    overview: 'Academy Control Panel',
    students: 'Student Management',
    attendance: 'Attendance Management',
    fees: 'Fees Management',
    events: 'Event Management',
    certificates: 'Issue Student Certificates',
    branches: 'Branch Registry',
    enquiries: 'Admission Applications',
    gallery: 'Gallery Management',
    achievements: 'Certificates — Website Gallery',
    awards: 'Awards & Tournament Medals',
    beltexams: 'Belt Exam Management',
    locations: 'Branch Management',
    masters: 'Masters & Instructors',
    sitestats: 'Site Statistics',
    belts: 'Belt Hierarchy'
  };

  const ACTIVITY_ICONS = {
    students: '👥',
    masters: '🥋',
    branches: '🏫',
    belts: '🎖',
    certificates: '📜',
    awards: '🏅',
    gallery: '🖼',
    events: '📅',
    fees: '💰',
    enquiries: '📩',
    system: '⚙',
    dashboard: '📊'
  };

  /* ---------- Utilities ---------- */
  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.from((ctx || document).querySelectorAll(sel));
  }

  function assetPath(file) {
    if (!file) return '';
    const f = String(file).trim();
    if (/^(https?:|data:|\/)/i.test(f)) return f;
    if (f.indexOf(IMAGE_DIR) === 0) return f;
    return IMAGE_DIR + f.replace(/^\.?\//, '').replace(/^images\//, '');
  }

  function isLocalImageRef(file) {
    const f = String(file || '').trim();
    if (!f) return false;
    if (/^https?:\/\//i.test(f)) return false;
    const name = f.replace(/^\.?\//, '').replace(/^images\//, '');
    return KNOWN_SITE_IMAGES.indexOf(name) >= 0 || /\.(png|jpe?g|webp|gif)$/i.test(name);
  }

  function handleSiteImgError(img) {
    if (!img || img.dataset.fallbackDone) return;
    img.dataset.fallbackDone = '1';
    img.classList.add('site-img--missing');
    img.removeAttribute('src');
  }

  /** Standard visible &lt;img&gt; — use instead of CSS background-image */
  function siteImg(src, alt, className, attrs) {
    const extra = attrs || '';
    const hasOnerror = extra.indexOf('onerror') >= 0;
    return (
      '<img src="' +
      escapeHtml(assetPath(src)) +
      '" alt="' +
      escapeHtml(alt || '') +
      '" class="' +
      escapeHtml(className || 'site-img') +
      '" loading="lazy" decoding="async"' +
      (hasOnerror ? '' : ' onerror="handleSiteImgError(this)"') +
      extra +
      '>'
    );
  }

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === '') return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('[JSK] Could not read localStorage key:', key, e);
      return fallback;
    }
  }

  function writeJsonStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn('[JSK] Could not write localStorage key:', e);
      if (typeof showToast === 'function') {
        showToast('Unable to save data. Check browser storage settings.', 'error');
      }
      return false;
    }
  }

  /* ---------- CMS sync (localStorage → all pages) ---------- */
  function notifyCmsChange(scope) {
    const payload = { scope: scope || CMS_SCOPE.all, t: Date.now() };
    try {
      localStorage.setItem(STORAGE_KEYS.cmsPing, JSON.stringify(payload));
    } catch (e) {
      console.warn('[JSK] CMS ping failed', e);
    }
    window.dispatchEvent(
      new CustomEvent('jsk:cms-update', { detail: { scope: payload.scope } })
    );
  }

  function parseCmsPingScope(raw) {
    if (!raw) return CMS_SCOPE.all;
    try {
      const data = JSON.parse(raw);
      return (data && data.scope) || CMS_SCOPE.all;
    } catch (e) {
      return CMS_SCOPE.all;
    }
  }

  function scopeMatches(requested, scope) {
    if (!requested || requested === CMS_SCOPE.all || scope === CMS_SCOPE.all) return true;
    if (requested === scope) return true;
    if (requested === CMS_SCOPE.locations && scope === CMS_SCOPE.branches) return true;
    if (requested === CMS_SCOPE.branches && scope === CMS_SCOPE.locations) return true;
    return false;
  }

  function refreshHomepageCms(scope) {
    if (scopeMatches(scope, CMS_SCOPE.stats)) {
      renderHeroStats();
      renderHomepageStats();
    }
    if (scopeMatches(scope, CMS_SCOPE.achievements)) renderHomeAchievements();
    if (scopeMatches(scope, CMS_SCOPE.gallery)) renderHomeGallery();
    if (scopeMatches(scope, CMS_SCOPE.locations)) {
      renderLocationPrograms();
      renderHomeBranchesList();
      initAcademyMap();
    }
    if (scopeMatches(scope, CMS_SCOPE.masters)) renderMastersCarousel();
    if (scopeMatches(scope, CMS_SCOPE.belts)) renderBeltTimeline();
    if (scopeMatches(scope, CMS_SCOPE.students)) renderBeltTimeline();
    if (scopeMatches(scope, CMS_SCOPE.students)) {
      /* belt modals use live student data on next open */
    }
  }

  function refreshAchievementsCms() {
    renderAchievementsPage();
  }

  function refreshStudentCms() {
    const session = getSession();
    if (!session || session.role !== 'Student') return;
    const student = getStudentById(session.studentId || 'STU001');
    if (!student) return;
    populateStudentDashboard(student, 'student');
    setProfileImage($('#studentProfileAvatar'), student);
    renderAchievements($('#studentAchievementsList'), student);
    renderCertificates(student);
    renderEventList($('#studentEventsList'), getUpcomingEvents(5), 'No upcoming events.');
  }

  function refreshParentCms() {
    const session = getSession();
    if (!session || session.role !== 'Parent') return;
    const student = getStudentById(session.studentId || 'STU001');
    if (!student) return;
    const pct = attendancePercent(student);
    const readiness = gradingReadiness(student);
    const performance = student.performance || (pct >= 85 ? 'Excellent' : 'Good');
    populateStudentDashboard(student, 'child');
    setText('#statAttendance', pct + '%');
    setText('#statBelt', formatBelt(student.belt));
    setText('#statFees', student.fees);
    setText('#statEvents', String(getUpcomingEvents(99).length));
    const feesCard = $('#statFeesCard');
    if (feesCard) {
      feesCard.classList.toggle('stat-card--red', student.fees === 'Overdue');
      feesCard.classList.toggle('stat-card--gold', student.fees === 'Pending');
      feesCard.classList.toggle('stat-card--green', student.fees === 'Paid');
    }
    const progressBadge = $('#progressBadge');
    if (progressBadge) {
      progressBadge.textContent = performance;
      progressBadge.className = 'badge ' + (readiness >= 75 ? 'badge--success' : 'badge--info');
    }
    renderAchievements($('#childAchievementsList'), student);
    renderEventList($('#parentEventsList'), getUpcomingEvents(5), 'No upcoming activities scheduled.');
  }

  function refreshAdminCms(scope) {
    if (typeof window.__jskAdminRefresh === 'function') {
      window.__jskAdminRefresh(scope);
    }
  }

  function handleCmsRefresh(scope) {
    scope = scope || CMS_SCOPE.all;
    const page = document.body ? document.body.getAttribute('data-page') || '' : '';
    if (!page) refreshHomepageCms(scope);
    else if (page === 'achievements') refreshAchievementsCms();
    else if (page === 'student') refreshStudentCms();
    else if (page === 'parent') refreshParentCms();
    else if (page === 'admin') refreshAdminCms(scope);
  }

  function initCmsSync() {
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEYS.cmsPing) {
        handleCmsRefresh(parseCmsPingScope(e.newValue));
      }
    });
    window.addEventListener('jsk:cms-update', function (e) {
      handleCmsRefresh((e.detail && e.detail.scope) || CMS_SCOPE.all);
    });
  }

  function getHomeBelts() {
    initStorage();
    const data = readJsonStorage(STORAGE_KEYS.beltHierarchy, null);
    if (Array.isArray(data) && data.length) {
      return data.map(function (b) {
        return Object.assign({}, b);
      });
    }
    return DEFAULT_HOME_BELTS.map(function (b) {
      return Object.assign({}, b);
    });
  }

  function saveHomeBelts(list) {
    writeJsonStorage(STORAGE_KEYS.beltHierarchy, list);
    notifyCmsChange(CMS_SCOPE.belts);
  }

  function initStorage() {
    if (storageReady) return;
    const version = localStorage.getItem(STORAGE_KEYS.dataVersion);
    if (version !== DATA_VERSION) {
      if (!localStorage.getItem(STORAGE_KEYS.students)) {
        localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(DEFAULT_STUDENTS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.events)) {
        localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(DEFAULT_EVENTS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.branches)) {
        localStorage.setItem(STORAGE_KEYS.branches, JSON.stringify(getDefaultBranches()));
      }
      if (!localStorage.getItem(STORAGE_KEYS.enquiries)) {
        localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify([]));
      }
      if (!localStorage.getItem(STORAGE_KEYS.gallery)) {
        localStorage.setItem(STORAGE_KEYS.gallery, JSON.stringify(DEFAULT_GALLERY));
      }
      if (!localStorage.getItem(STORAGE_KEYS.settings)) {
        localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(DEFAULT_SETTINGS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.achievementCatalog)) {
        localStorage.setItem(STORAGE_KEYS.achievementCatalog, JSON.stringify([]));
      }
      if (!localStorage.getItem(STORAGE_KEYS.trainingLocations)) {
        localStorage.setItem(STORAGE_KEYS.trainingLocations, JSON.stringify(DEFAULT_TRAINING_LOCATIONS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.karateMasters)) {
        localStorage.setItem(STORAGE_KEYS.karateMasters, JSON.stringify(DEFAULT_KARATE_MASTERS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.homepageStats)) {
        localStorage.setItem(STORAGE_KEYS.homepageStats, JSON.stringify(DEFAULT_HOMEPAGE_STATS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.beltHierarchy)) {
        localStorage.setItem(STORAGE_KEYS.beltHierarchy, JSON.stringify(DEFAULT_HOME_BELTS));
      }
      localStorage.setItem(STORAGE_KEYS.dataVersion, DATA_VERSION);
      applyKohaiProfileUpgrade();
      applyPremiumMigration();
      syncBranchesFromLocations();
    }
    if (!localStorage.getItem(STORAGE_KEYS.students)) {
      localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(DEFAULT_STUDENTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.events)) {
      localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(DEFAULT_EVENTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.branches)) {
      localStorage.setItem(STORAGE_KEYS.branches, JSON.stringify(getDefaultBranches()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.enquiries)) {
      localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.gallery)) {
      localStorage.setItem(STORAGE_KEYS.gallery, JSON.stringify(DEFAULT_GALLERY));
    }
    if (!localStorage.getItem(STORAGE_KEYS.settings)) {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.achievementCatalog)) {
      localStorage.setItem(STORAGE_KEYS.achievementCatalog, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.trainingLocations)) {
      localStorage.setItem(STORAGE_KEYS.trainingLocations, JSON.stringify(DEFAULT_TRAINING_LOCATIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.karateMasters)) {
      localStorage.setItem(STORAGE_KEYS.karateMasters, JSON.stringify(DEFAULT_KARATE_MASTERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.homepageStats)) {
      localStorage.setItem(STORAGE_KEYS.homepageStats, JSON.stringify(DEFAULT_HOMEPAGE_STATS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.beltHierarchy)) {
      localStorage.setItem(STORAGE_KEYS.beltHierarchy, JSON.stringify(DEFAULT_HOME_BELTS));
    }
    storageReady = true;
    syncBranchesFromLocations();
  }

  function getTrainingLocations() {
    initStorage();
    const data = readJsonStorage(STORAGE_KEYS.trainingLocations, DEFAULT_TRAINING_LOCATIONS);
    return Array.isArray(data) && data.length ? data : DEFAULT_TRAINING_LOCATIONS.slice();
  }

  function saveTrainingLocations(list) {
    writeJsonStorage(STORAGE_KEYS.trainingLocations, list);
    syncBranchesFromLocations();
    notifyCmsChange(CMS_SCOPE.locations);
  }

  function getLocationById(id) {
    return getTrainingLocations().find(function (l) {
      return l.id === id;
    });
  }

  function locationBranchLabel(loc) {
    return loc.name + ', ' + loc.district + ' - ' + loc.pincode;
  }

  function syncBranchesFromLocations() {
    const data = readJsonStorage(STORAGE_KEYS.trainingLocations, DEFAULT_TRAINING_LOCATIONS);
    const locations =
      Array.isArray(data) && data.length ? data : DEFAULT_TRAINING_LOCATIONS.slice();
    const branches = locations.map(function (loc) {
      return {
        id: loc.id,
        name: locationBranchLabel(loc),
        location: loc.address,
        instructor: (loc.instructors || []).join(', '),
        timing: loc.timing,
        lat: loc.lat,
        lng: loc.lng,
        pincode: loc.pincode
      };
    });
    writeJsonStorage(STORAGE_KEYS.branches, branches);
  }

  function getKarateMasters() {
    initStorage();
    const data = readJsonStorage(STORAGE_KEYS.karateMasters, DEFAULT_KARATE_MASTERS);
    return Array.isArray(data) && data.length ? data : DEFAULT_KARATE_MASTERS.slice();
  }

  function saveKarateMasters(list) {
    writeJsonStorage(STORAGE_KEYS.karateMasters, list);
    notifyCmsChange(CMS_SCOPE.masters);
  }

  function getHomepageStats() {
    initStorage();
    const data = readJsonStorage(STORAGE_KEYS.homepageStats, DEFAULT_HOMEPAGE_STATS);
    return Array.isArray(data) && data.length ? data : DEFAULT_HOMEPAGE_STATS.slice();
  }

  function saveHomepageStats(list) {
    writeJsonStorage(STORAGE_KEYS.homepageStats, list);
    notifyCmsChange(CMS_SCOPE.stats);
  }

  function studentMatchesBeltKey(student, beltKey) {
    const belt = String(student.belt || '').toLowerCase();
    const key = String(beltKey || '').toLowerCase();
    if (key === 'black' || key === 'black-dan') {
      return /black|dan|sho dan/i.test(belt);
    }
    if (key === 'purple') {
      return /purple/i.test(belt);
    }
    if (key === 'brown') {
      return /brown/i.test(belt) && !/purple/i.test(belt);
    }
    return belt.indexOf(key) >= 0;
  }

  function getStudentsByBeltKey(beltKey) {
    return getStudents()
      .filter(function (s) {
        return studentMatchesBeltKey(s, beltKey);
      })
      .sort(function (a, b) {
        return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
      });
  }

  function countStudentsByBeltKey(beltKey) {
    return getStudentsByBeltKey(beltKey).length;
  }

  function populateBeltSelect(selectEl, includeEmpty) {
    if (!selectEl) return;
    let html = includeEmpty ? '<option value="">Select belt</option>' : '';
    getHomeBelts().forEach(function (b) {
      html += '<option value="' + escapeHtml(b.label) + '">' + escapeHtml(b.label) + '</option>';
    });
    html += '<option value="Black Belt I DAN – Sho Dan">Black Belt I DAN – Sho Dan</option>';
    selectEl.innerHTML = html;
  }

  function locationContactPhone(loc) {
    return (loc && loc.phone) || SITE_CONTACT.phone;
  }

  function locationContactEmail(loc) {
    return (loc && loc.email) || SITE_CONTACT.email;
  }

  function studentPortraitHtml(student) {
    const name = student && student.name ? student.name : 'Student';
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .map(function (w) {
        return w.charAt(0);
      })
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const raw = (student && student.profileImage) || '';
    if (/^data:/i.test(raw)) {
      return (
        '<div class="belt-student-card__photo">' +
        '<img src="' +
        raw +
        '" alt="' +
        escapeHtml(name) +
        '" class="belt-student-card__img" loading="lazy">' +
        '<span class="belt-student-card__initials" aria-hidden="true">' +
        escapeHtml(initials) +
        '</span></div>'
      );
    }
    if (raw) {
      const file = String(raw).replace(/^images\//, '');
      return (
        '<div class="belt-student-card__photo">' +
        siteImg(
          file,
          name,
          'belt-student-card__img',
          ' onerror="this.style.display=\'none\';var s=this.nextElementSibling;if(s)s.classList.add(\'is-visible\')"'
        ) +
        '<span class="belt-student-card__initials" aria-hidden="true">' +
        escapeHtml(initials) +
        '</span></div>'
      );
    }
    return (
      '<div class="belt-student-card__photo belt-student-card__photo--fallback">' +
      '<span class="belt-student-card__initials is-visible" aria-hidden="true">' +
      escapeHtml(initials) +
      '</span></div>'
    );
  }

  function buildBeltStudentsListHtml(students) {
    if (!students.length) {
      return (
        '<div class="belt-roster-empty">' +
        '<p class="empty-state">No students on this belt yet.</p>' +
        '<p class="text-muted">Add or update student belts in the <a href="login.html">Admin portal</a>.</p></div>'
      );
    }
    return (
      '<div class="belt-students-grid" role="list">' +
      students
        .map(function (s, i) {
          return (
            '<article class="belt-student-card glass-card" role="listitem">' +
            '<span class="belt-student-card__index" aria-label="List position">' +
            String(i + 1).padStart(2, '0') +
            '</span>' +
            studentPortraitHtml(s) +
            '<div class="belt-student-card__body">' +
            '<h4 class="belt-student-card__name">' +
            escapeHtml(s.name) +
            '</h4>' +
            '<p class="belt-student-card__branch"><span class="belt-student-card__field-label">Branch</span> ' +
            escapeHtml(s.branch || '—') +
            '</p>' +
            '<p class="belt-student-card__rank"><span class="belt-student-card__field-label">Rank</span> ' +
            escapeHtml(formatBelt(s.belt)) +
            '</p></div></article>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function beltStepColorClass(stepClass) {
    const m = String(stepClass || '').match(/belt-step--(\w+)/);
    return m ? m[1] : 'white';
  }

  function buildLocationDetailHtml(loc) {
    const students = studentsAtLocation(loc.id).sort(function (a, b) {
      return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    });
    const masters = loc.masterList || loc.instructors || [];
    const phone = locationContactPhone(loc);
    const email = locationContactEmail(loc);

    return (
      '<div class="location-detail location-detail--panel">' +
      '<header class="location-detail__header">' +
      '<span class="location-detail__pin">📍 Namakkal District</span>' +
      '<h3>' +
      escapeHtml(loc.name) +
      ', ' +
      escapeHtml(loc.district) +
      ' — ' +
      escapeHtml(loc.pincode) +
      '</h3></header>' +
      '<div class="detail-panel-grid">' +
      '<section class="detail-panel"><h4>📍 Address</h4><p>' +
      escapeHtml(loc.address) +
      '</p></section>' +
      '<section class="detail-panel"><h4>⏱ Class Timings</h4><p>' +
      escapeHtml(loc.timing) +
      '</p></section>' +
      '<section class="detail-panel"><h4>📞 Contact</h4><p>' +
      '<a href="tel:' +
      escapeHtml(phone.replace(/\s/g, '')) +
      '">' +
      escapeHtml(phone) +
      '</a><br><a href="mailto:' +
      escapeHtml(email) +
      '">' +
      escapeHtml(email) +
      '</a></p></section>' +
      '<section class="detail-panel"><h4>🥋 Masters &amp; Instructors</h4><ul class="detail-list">' +
      masters
        .map(function (m) {
          return '<li>' + escapeHtml(m) + '</li>';
        })
        .join('') +
      '</ul></section></div>' +
      '<section class="detail-panel detail-panel--full"><h4>👥 Students at this branch (A–Z) · ' +
      students.length +
      '</h4>' +
      (students.length
        ? '<ul class="belt-student-list belt-student-list--detailed">' +
          students
            .map(function (s, i) {
              return (
                '<li class="belt-student-list__item">' +
                '<span class="belt-student-list__rank">' +
                (i + 1) +
                '</span>' +
                '<div class="belt-student-list__main"><strong>' +
                escapeHtml(s.name) +
                '</strong><span class="text-muted">' +
                escapeHtml(formatBelt(s.belt)) +
                ' · ' +
                escapeHtml(s.program || '') +
                '</span></div></li>'
              );
            })
            .join('') +
          '</ul>'
        : '<p class="empty-state">No students assigned to this branch yet.</p>') +
      '</section></div>'
    );
  }

  function studentsAtLocation(locationId) {
    const loc = getLocationById(locationId);
    if (!loc) return [];
    const label = loc.name + ', ' + loc.district;
    const pin = loc.pincode;
    return getStudents().filter(function (s) {
      const b = String(s.branch || '');
      return b.indexOf(loc.name) >= 0 || b.indexOf(pin) >= 0 || b === label;
    });
  }

  function beltCountsForLocation(locationId) {
    const students = studentsAtLocation(locationId);
    const counts = {};
    getHomeBelts().forEach(function (b) {
      counts[b.key] = 0;
    });
    students.forEach(function (s) {
      getHomeBelts().forEach(function (b) {
        if (studentMatchesBeltKey(s, b.key)) counts[b.key]++;
      });
    });
    return counts;
  }

  function populateLocationSelect(selectEl, includeEmpty) {
    if (!selectEl) return;
    let html = includeEmpty ? '<option value="">Select location</option>' : '';
    getTrainingLocations().forEach(function (loc) {
      const label = loc.name + ', ' + loc.district + ' - ' + loc.pincode;
      html +=
        '<option value="' +
        escapeHtml(loc.id) +
        '">' +
        escapeHtml(label) +
        '</option>';
    });
    selectEl.innerHTML = html;
  }

  function getDefaultAchievementSlugs() {
    const slugs = {};
    DEFAULT_ACHIEVEMENT_CATALOG.forEach(function (a) {
      if (a.slug) slugs[a.slug] = true;
    });
    return slugs;
  }

  function getUserAddedAchievements() {
    const defaults = getDefaultAchievementSlugs();
    return getAchievementCatalog().filter(function (a) {
      return a.slug && !defaults[a.slug];
    });
  }

  function getCustomAchievementCatalog() {
    const parsed = readJsonStorage(STORAGE_KEYS.achievementCatalog, []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function saveCustomAchievementCatalog(list) {
    writeJsonStorage(STORAGE_KEYS.achievementCatalog, list);
    notifyCmsChange(CMS_SCOPE.achievements);
  }

  function getAchievementCatalogFull() {
    const full = readJsonStorage(STORAGE_KEYS.achievementCatalogFull, null);
    return Array.isArray(full) && full.length ? full : null;
  }

  function saveAchievementCatalogFull(list) {
    writeJsonStorage(STORAGE_KEYS.achievementCatalogFull, list);
    notifyCmsChange(CMS_SCOPE.achievements);
  }

  function getAchievementCatalog() {
    const full = getAchievementCatalogFull();
    if (full) {
      return full.map(function (a) {
        return Object.assign({}, a);
      });
    }
    const merged = DEFAULT_ACHIEVEMENT_CATALOG.map(function (a) {
      return Object.assign({}, a);
    });
    const slugs = {};
    merged.forEach(function (a) {
      slugs[a.slug] = true;
    });
    getCustomAchievementCatalog().forEach(function (a) {
      const slug = a.slug || slugifyTitle(a.title || a.medalName || 'custom-' + Date.now());
      if (!slugs[slug]) {
        merged.push(
          Object.assign(
            {
              slug: slug,
              skills: [],
              tag: a.level || 'Award',
              organization: a.organization || a.eventName || ''
            },
            a
          )
        );
        slugs[slug] = true;
      }
    });
    return merged;
  }

  function slugifyTitle(title) {
    return String(title || 'award')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function getAchievementBySlug(slug) {
    if (!slug) return null;
    return (
      getAchievementCatalog().find(function (a) {
        return a.slug === slug;
      }) || null
    );
  }

  function achievementPageUrl(slug) {
    return slug ? 'achievements.html?id=' + encodeURIComponent(slug) : 'achievements.html';
  }

  function applyPremiumMigration() {
    try {
      const events = readJsonStorage(STORAGE_KEYS.events, []);
      const legacyLocation =
        Array.isArray(events) &&
        events.some(function (ev) {
          const loc = String(ev.location || '');
          return /downtown|westside|east branch|hq/i.test(loc);
        });
      if (legacyLocation || !events.length) {
        writeJsonStorage(STORAGE_KEYS.events, DEFAULT_EVENTS);
      }

      const gallery = readJsonStorage(STORAGE_KEYS.gallery, []);
      const legacyGallery =
        !gallery.length ||
        (Array.isArray(gallery) &&
          gallery.some(function (item) {
            const u = String(item.imageUrl || '');
            return (
              u.indexOf('unsplash.com') >= 0 ||
              (/^https?:\/\//i.test(u) && u.indexOf('images/') < 0)
            );
          }));
      if (legacyGallery) {
        writeJsonStorage(STORAGE_KEYS.gallery, DEFAULT_GALLERY);
      }

      const galleryItems = readJsonStorage(STORAGE_KEYS.gallery, []);
      if (Array.isArray(galleryItems) && galleryItems.length) {
        let galleryChanged = false;
        const mergedGallery = galleryItems.map(function (item) {
          if (item.category) return item;
          galleryChanged = true;
          return Object.assign({}, item, { category: inferGalleryCategory(item) });
        });
        if (galleryChanged) writeJsonStorage(STORAGE_KEYS.gallery, mergedGallery);
      }

      const stats = readJsonStorage(STORAGE_KEYS.homepageStats, []);
      if (!Array.isArray(stats) || !stats.length || !stats.find(function (s) { return s.id === 'years'; })) {
        writeJsonStorage(STORAGE_KEYS.homepageStats, DEFAULT_HOMEPAGE_STATS);
      }

      const belts = readJsonStorage(STORAGE_KEYS.beltHierarchy, []);
      const legacyBelt =
        Array.isArray(belts) &&
        belts.some(function (b) {
          return b.key === 'black-dan' || !belts.some(function (x) { return x.key === 'purple'; });
        });
      if (legacyBelt || !belts.length) {
        writeJsonStorage(STORAGE_KEYS.beltHierarchy, DEFAULT_HOME_BELTS);
      }

      const locations = readJsonStorage(STORAGE_KEYS.trainingLocations, []);
      if (Array.isArray(locations) && locations.length) {
        let locChanged = false;
        const merged = locations.map(function (loc) {
          const next = Object.assign({}, loc);
          if (!next.phone) {
            next.phone = SITE_CONTACT.phone;
            locChanged = true;
          }
          if (!next.email) {
            next.email = SITE_CONTACT.email;
            locChanged = true;
          }
          return next;
        });
        if (locChanged) writeJsonStorage(STORAGE_KEYS.trainingLocations, merged);
      }

      migrateAdmissionRecords();

      const studentsStored = readJsonStorage(STORAGE_KEYS.students, []);
      if (Array.isArray(studentsStored)) {
        const idSet = {};
        studentsStored.forEach(function (s) {
          idSet[s.id] = true;
        });
        let studentsAdded = false;
        DEFAULT_STUDENTS.forEach(function (def) {
          if (!idSet[def.id]) {
            studentsStored.push(def);
            studentsAdded = true;
          }
        });
        if (studentsAdded) {
          writeJsonStorage(STORAGE_KEYS.students, studentsStored);
        }
      }

      const masters = readJsonStorage(STORAGE_KEYS.karateMasters, []);
      const needsMastersPremium =
        !Array.isArray(masters) ||
        !masters.length ||
        !masters.find(function (m) {
          return m.id === 'MST001' && /Chief Technical Director/i.test(String(m.role || ''));
        });
      if (needsMastersPremium) {
        const extras = Array.isArray(masters)
          ? masters.filter(function (m) {
              return m.id !== 'MST001' && m.id !== 'MST002';
            })
          : [];
        const featured = DEFAULT_KARATE_MASTERS.filter(function (m) {
          return m.featured;
        });
        const rest = DEFAULT_KARATE_MASTERS.filter(function (m) {
          return !m.featured;
        });
        writeJsonStorage(STORAGE_KEYS.karateMasters, featured.concat(extras.length ? extras : rest));
      }
    } catch (e) {
      console.warn('[JSK] Premium migration failed.', e);
    }
  }

  function applyKohaiProfileUpgrade() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.students);
      if (!stored) return;
      const students = JSON.parse(stored);
      const kohaiDefault = DEFAULT_STUDENTS.find(function (s) {
        return s.id === 'STU001';
      });
      const idx = students.findIndex(function (s) {
        return s.id === 'STU001';
      });
      if (idx < 0 || !kohaiDefault) return;
      students[idx] = Object.assign({}, students[idx], {
        name: kohaiDefault.name,
        belt: kohaiDefault.belt,
        program: kohaiDefault.program,
        instructor: kohaiDefault.instructor,
        profileImage: kohaiDefault.profileImage,
        certificates: kohaiDefault.certificates,
        achievements: catalogToStudentAchievements(getAchievementCatalog()),
        feedback: kohaiDefault.feedback,
        performance: kohaiDefault.performance,
        memberSince: kohaiDefault.memberSince
      });
      writeJsonStorage(STORAGE_KEYS.students, students);
    } catch (e) {
      console.warn('[JSK] Kohai profile upgrade failed.', e);
    }
  }

  function migrateStudent(s, defaultsMap) {
    const def = defaultsMap[s.id] || {};
    return {
      id: s.id || def.id || 'STU000',
      name: s.name || def.name || 'Student',
      age: s.age != null ? s.age : def.age != null ? def.age : 0,
      belt: s.belt || def.belt || 'White Belt',
      branch: s.branch || def.branch || 'Namakkal Main Dojo',
      instructor: s.instructor || def.instructor || DEFAULT_INSTRUCTOR_GUIDE,
      fees: s.fees || def.fees || 'Pending',
      monthlyFee: s.monthlyFee != null ? s.monthlyFee : def.monthlyFee != null ? def.monthlyFee : 800,
      feesDueDate: s.feesDueDate || def.feesDueDate || new Date().toISOString().slice(0, 10),
      phone: s.phone || def.phone || '',
      email: s.email || def.email || '',
      program: s.program || def.program || 'Karate Training',
      memberSince: s.memberSince || def.memberSince || '2024',
      attendancePercent: s.attendancePercent != null ? s.attendancePercent : def.attendancePercent,
      attendancePresent: s.attendancePresent != null ? s.attendancePresent : def.attendancePresent || 0,
      attendanceAbsent: s.attendanceAbsent != null ? s.attendanceAbsent : def.attendanceAbsent || 0,
      performance: s.performance || def.performance || 'Good',
      nextBeltExam: s.nextBeltExam || def.nextBeltExam || '',
      profileImage: s.profileImage || def.profileImage || PROFILE_IMAGE,
      certificates: s.certificates && s.certificates.length ? s.certificates : def.certificates || [],
      feedback: s.feedback && s.feedback.length ? s.feedback : def.feedback || [],
      achievements: s.achievements && s.achievements.length ? s.achievements : def.achievements || []
    };
  }

  function getStudents() {
    initStorage();
    const defaultsMap = {};
    DEFAULT_STUDENTS.forEach(function (d) {
      defaultsMap[d.id] = d;
    });

    const stored = localStorage.getItem(STORAGE_KEYS.students);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(DEFAULT_STUDENTS));
      return JSON.parse(JSON.stringify(DEFAULT_STUDENTS));
    }
    try {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed) || !parsed.length) {
        writeJsonStorage(STORAGE_KEYS.students, DEFAULT_STUDENTS);
        return JSON.parse(JSON.stringify(DEFAULT_STUDENTS));
      }
      const migrated = parsed.map(function (s) {
        return migrateStudent(s, defaultsMap);
      });
      const migratedJson = JSON.stringify(migrated);
      if (migratedJson !== stored) {
        writeJsonStorage(STORAGE_KEYS.students, migrated);
      }
      return migrated;
    } catch (e) {
      console.warn('[JSK] Student data corrupt; resetting defaults.', e);
      writeJsonStorage(STORAGE_KEYS.students, DEFAULT_STUDENTS);
      return JSON.parse(JSON.stringify(DEFAULT_STUDENTS));
    }
  }

  function getStudentById(id) {
    const students = getStudents();
    if (id) {
      const found = students.find(function (s) {
        return s.id === id;
      });
      if (found) return found;
    }
    return students[0] || null;
  }

  function saveStudents(students) {
    writeJsonStorage(STORAGE_KEYS.students, students);
    notifyCmsChange(CMS_SCOPE.students);
  }

  function getEvents() {
    initStorage();
    const stored = localStorage.getItem(STORAGE_KEYS.events);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(DEFAULT_EVENTS));
      return JSON.parse(JSON.stringify(DEFAULT_EVENTS));
    }
    try {
      return JSON.parse(stored);
    } catch {
      localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(DEFAULT_EVENTS));
      return JSON.parse(JSON.stringify(DEFAULT_EVENTS));
    }
  }

  function saveEvents(events) {
    localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
    notifyCmsChange(CMS_SCOPE.events);
  }

  function getBranches() {
    initStorage();
    const stored = localStorage.getItem(STORAGE_KEYS.branches);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.branches, JSON.stringify(getDefaultBranches()));
      return JSON.parse(JSON.stringify(getDefaultBranches()));
    }
    try {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed) || !parsed.length) {
        localStorage.setItem(STORAGE_KEYS.branches, JSON.stringify(getDefaultBranches()));
        return JSON.parse(JSON.stringify(getDefaultBranches()));
      }
      return parsed;
    } catch {
      localStorage.setItem(STORAGE_KEYS.branches, JSON.stringify(getDefaultBranches()));
      return JSON.parse(JSON.stringify(getDefaultBranches()));
    }
  }

  function saveBranches(branches) {
    localStorage.setItem(STORAGE_KEYS.branches, JSON.stringify(branches));
    notifyCmsChange(CMS_SCOPE.branches);
  }

  function getEnquiries() {
    initStorage();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.enquiries);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveEnquiries(list) {
    localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify(list));
    notifyCmsChange(CMS_SCOPE.admissions);
  }

  function normalizeAdmissionStatus(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'approved' || s === 'joined') return 'Approved';
    if (s === 'rejected') return 'Rejected';
    if (s === 'contacted') return 'Pending';
    return 'Pending';
  }

  function admissionAgeCategoryLabel(keyOrLabel) {
    const raw = String(keyOrLabel || '').trim();
    if (!raw) return '—';
    const found = ADMISSION_AGE_CATEGORIES.find(function (c) {
      return c.key === raw || c.label === raw;
    });
    return found ? found.label : raw;
  }

  function migrateAdmissionRecords() {
    const list = readJsonStorage(STORAGE_KEYS.enquiries, []);
    if (!Array.isArray(list) || !list.length) return;
    let changed = false;
    const next = list.map(function (enq) {
      const row = Object.assign({}, enq);
      const nextStatus = normalizeAdmissionStatus(row.status);
      if (row.status !== nextStatus) {
        row.status = nextStatus;
        changed = true;
      }
      if (!row.ageCategory && row.program) {
        const prog = String(row.program).toLowerCase();
        if (prog.indexOf('little') >= 0) row.ageCategory = 'little-dragons';
        else if (prog.indexOf('youth') >= 0) row.ageCategory = 'youth-warriors';
        else if (prog.indexOf('adult') >= 0) row.ageCategory = 'adult-elite';
        else if (prog.indexOf('senior') >= 0) row.ageCategory = 'senior-masters';
        changed = true;
      }
      if (!row.branchLabel && row.locationLabel) {
        row.branchLabel = row.locationLabel;
        changed = true;
      }
      return row;
    });
    if (changed) writeJsonStorage(STORAGE_KEYS.enquiries, next);
  }

  function populateAgeCategorySelect(selectEl, includeEmpty) {
    if (!selectEl) return;
    let html = includeEmpty ? '<option value="">Select age category</option>' : '';
    ADMISSION_AGE_CATEGORIES.forEach(function (cat) {
      html +=
        '<option value="' +
        escapeHtml(cat.key) +
        '">' +
        escapeHtml(cat.label) +
        '</option>';
    });
    selectEl.innerHTML = html;
  }

  function getGallery() {
    initStorage();
    const stored = localStorage.getItem(STORAGE_KEYS.gallery);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.gallery, JSON.stringify(DEFAULT_GALLERY));
      return JSON.parse(JSON.stringify(DEFAULT_GALLERY));
    }
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) && parsed.length ? parsed : JSON.parse(JSON.stringify(DEFAULT_GALLERY));
    } catch {
      localStorage.setItem(STORAGE_KEYS.gallery, JSON.stringify(DEFAULT_GALLERY));
      return JSON.parse(JSON.stringify(DEFAULT_GALLERY));
    }
  }

  function saveGallery(items) {
    localStorage.setItem(STORAGE_KEYS.gallery, JSON.stringify(items));
    notifyCmsChange(CMS_SCOPE.gallery);
  }

  function getSettings() {
    initStorage();
    const stored = localStorage.getItem(STORAGE_KEYS.settings);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(DEFAULT_SETTINGS));
      return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    }
    try {
      return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(stored));
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    notifyCmsChange(CMS_SCOPE.settings);
  }

  function enquiryStatusClass(status) {
    const s = normalizeAdmissionStatus(status).toLowerCase();
    if (s === 'approved') return 'badge--success';
    if (s === 'rejected') return 'badge--danger';
    return 'badge--warning';
  }

  function countAllCertificates() {
    return getStudents().reduce(function (sum, s) {
      return sum + (s.certificates ? s.certificates.length : 0);
    }, 0);
  }

  function countStudentAwards() {
    return getStudents().reduce(function (sum, s) {
      return sum + (s.achievements ? s.achievements.length : 0);
    }, 0);
  }

  function getMedalStatValue() {
    const stats = getHomepageStats();
    const medal = stats.find(function (s) {
      return s.id === 'medals';
    });
    if (medal) return { value: medal.value, suffix: medal.suffix || '' };
    return { value: countStudentAwards(), suffix: '' };
  }

  function getAdminActivities() {
    initStorage();
    const data = readJsonStorage(STORAGE_KEYS.activityLog, []);
    return Array.isArray(data) ? data : [];
  }

  function logAdminActivity(category, message, meta) {
    try {
      const log = getAdminActivities();
      log.unshift({
        id: 'ACT' + Date.now() + Math.random().toString(36).slice(2, 6),
        category: category || 'system',
        message: message || 'Activity recorded',
        meta: meta || null,
        at: new Date().toISOString()
      });
      if (log.length > 80) log.length = 80;
      writeJsonStorage(STORAGE_KEYS.activityLog, log);
    } catch (e) {
      console.warn('[JSK] Activity log failed', e);
    }
  }

  function seedAdminActivityLog() {
    if (getAdminActivities().length) return;
    logAdminActivity('dashboard', 'Academy control panel initialized');
    logAdminActivity('students', 'Student records ready — ' + getStudents().length + ' enrolled');
    logAdminActivity('branches', getTrainingLocations().length + ' Namakkal branches active');
  }

  function formatActivityTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' min ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' hr ago';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function populateBranchSelect(selectEl) {
    if (!selectEl) return;
    const current = selectEl.value;
    const locations = getTrainingLocations();
    selectEl.innerHTML = locations
      .map(function (loc) {
        const label = locationBranchLabel(loc);
        return '<option value="' + escapeHtml(label) + '">' + escapeHtml(label) + '</option>';
      })
      .join('');
    if (current) {
      const match = Array.from(selectEl.options).some(function (o) {
        return o.value === current;
      });
      if (match) selectEl.value = current;
    }
  }

  function populateStudentSelect(selectEl, includeAll) {
    if (!selectEl) return;
    const students = getStudents();
    let html = '';
    if (includeAll) {
      html += '<option value="">All Students</option>';
    }
    html += students
      .map(function (s) {
        return (
          '<option value="' +
          escapeHtml(s.id) +
          '">' +
          escapeHtml(s.name) +
          ' (' +
          escapeHtml(s.id) +
          ')</option>'
        );
      })
      .join('');
    selectEl.innerHTML = html;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.session);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(data) {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(data));
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.session);
  }

  function showToast(message, type) {
    let toast = $('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = 'toast show' + (type ? ' toast--' + type : '');
    setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  }

  function generateId(prefix, existing) {
    let max = 0;
    existing.forEach(function (item) {
      const num = parseInt(String(item.id).replace(/\D/g, ''), 10);
      if (num > max) max = num;
    });
    return prefix + String(max + 1).padStart(3, '0');
  }

  function feesBadgeClass(fees) {
    const f = (fees || '').toLowerCase();
    if (f === 'paid') return 'badge--success';
    if (f === 'pending') return 'badge--warning';
    return 'badge--danger';
  }

  function attendancePercent(student) {
    if (!student) return 0;
    if (student.attendancePercent != null && !isNaN(student.attendancePercent)) {
      return Math.round(Number(student.attendancePercent));
    }
    const present = student.attendancePresent || 0;
    const absent = student.attendanceAbsent || 0;
    const total = present + absent;
    if (total === 0) return 0;
    return Math.round((present / total) * 100);
  }

  function formatCurrency(amount) {
    const n = Number(amount);
    if (isNaN(n)) return '₹0';
    return '₹' + n.toLocaleString('en-IN');
  }

  function formatBelt(belt) {
    if (!belt) return 'White Belt';
    const s = String(belt);
    if (/dan|sho dan|black belt/i.test(s)) return s;
    if (/belt/i.test(s)) return s;
    return s + ' Belt';
  }

  function normalizeBeltKey(belt) {
    return String(belt || '')
      .replace(/\s*belt\s*/gi, '')
      .trim();
  }

  function formatNextBeltExam(student) {
    if (!student) return 'To be announced';
    const dateStr = student.nextBeltExam || getSettings().globalNextBeltExam;
    if (dateStr) {
      const d = new Date(dateStr + 'T12:00:00');
      if (!isNaN(d.getTime())) {
        const title = getSettings().globalNextBeltExamTitle;
        const formatted = d.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
        return title ? formatted + ' — ' + title : formatted;
      }
    }
    const next = getUpcomingEvents(1).filter(function (ev) {
      return (ev.type || '').toLowerCase().indexOf('belt') >= 0;
    })[0];
    return next ? formatDate(next.date) : 'To be announced';
  }

  function achievementTitle(a) {
    return a.title || a.medalName || 'Achievement';
  }

  function achievementDescription(a) {
    return a.description || a.eventName || '';
  }

  function renderAchievements(container, student) {
    if (!container || !student) return;
    const items = student.achievements || [];
    if (!items.length) {
      container.innerHTML =
        '<p class="empty-state">No tournament medals or awards recorded yet.</p>';
      return;
    }
    container.innerHTML = items
      .map(function (a) {
        const slug = a.slug || slugifyTitle(achievementTitle(a));
        const cat = getAchievementBySlug(slug);
        const imgSrc = assetPath(a.imageUrl || (cat && cat.image) || '');
        const href = achievementPageUrl(slug);
        return (
          '<a href="' +
          href +
          '" class="achievement-card achievement-card--link glass-card">' +
          '<div class="achievement-card__thumb">' +
          certImageBlock(imgSrc, achievementTitle(a), 'achievement-card__img') +
          '</div>' +
          '<div class="achievement-card__body">' +
          '<strong>' +
          escapeHtml(achievementTitle(a)) +
          '</strong>' +
          '<p class="achievement-card__desc">' +
          escapeHtml(achievementDescription(a)) +
          '</p>' +
          '<div class="achievement-card__meta">' +
          '<span class="badge badge--info badge--sm">' +
          escapeHtml(a.level || 'Award') +
          '</span>' +
          '<span class="achievement-card__year">' +
          escapeHtml(a.year || '') +
          '</span></div>' +
          '<span class="achievement-card__link">View certificate →</span></div></a>'
        );
      })
      .join('');
  }

  function renderHomeAchievements() {
    const grid = $('#homeAchievementsGrid');
    if (!grid) return;
    grid.innerHTML = getAchievementCatalog()
      .map(function (a) {
        const href = achievementPageUrl(a.slug);
        return (
          '<article class="cert-award-card reveal glass-card" data-cert-slug="' +
          escapeHtml(a.slug) +
          '">' +
          '<a href="' +
          href +
          '" class="cert-award-card__link-area">' +
          '<div class="cert-award-card__frame">' +
          '<div class="cert-award-card__visual">' +
          certImageBlock(a.image, a.title, 'cert-award-card__img') +
          '<span class="cert-award-card__tag">' +
          escapeHtml(a.tag || a.level) +
          '</span></div></div>' +
          '<div class="cert-award-card__body">' +
          '<span class="cert-award-card__year">' +
          escapeHtml(a.year) +
          '</span>' +
          '<h3 class="cert-award-card__title">' +
          escapeHtml(a.title) +
          '</h3>' +
          '<p class="cert-award-card__desc">' +
          escapeHtml(truncateText(a.description, 120)) +
          '</p>' +
          '<span class="cert-award-card__cta">View full details →</span></div></a>' +
          '<button type="button" class="btn btn--sm btn--outline cert-award-card__preview" data-preview-slug="' +
          escapeHtml(a.slug) +
          '">Quick Preview</button></article>'
        );
      })
      .join('');
    $$('.cert-award-card__preview', grid).forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openCertPreviewModal(btn.getAttribute('data-preview-slug'));
      });
    });
    observeRevealElements(grid.querySelectorAll('.reveal'));
  }

  function truncateText(text, max) {
    const t = String(text || '');
    if (t.length <= max) return t;
    return t.slice(0, max).trim() + '…';
  }

  function normalizeGalleryCategory(cat) {
    const c = String(cat || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-');
    const valid = ['training', 'tournaments', 'awards', 'certificates', 'masters'];
    if (valid.indexOf(c) >= 0) return c;
    if (c === 'tournament') return 'tournaments';
    if (c === 'certificate') return 'certificates';
    if (c === 'master') return 'masters';
    if (c === 'award') return 'awards';
    return '';
  }

  function inferGalleryCategory(item) {
    const existing = normalizeGalleryCategory(item && item.category);
    if (existing) return existing;
    const blob = ((item && item.title) || '') + ' ' + ((item && item.imageUrl) || '');
    const t = blob.toLowerCase();
    if (/master|hanshi|kohai|instructor|sensei|team/.test(t)) return 'masters';
    if (/cert|certificate|shodan|dan cert|belt cert/.test(t)) return 'certificates';
    if (/tournament|champion|cup|kolli|competition|championship/.test(t)) return 'tournaments';
    if (/award|maanavar|medal|honou?r|viruthu|trophy/.test(t)) return 'awards';
    if (/training|academy|class|dojo|session|kata|kumite/.test(t)) return 'training';
    return 'training';
  }

  function galleryCategoryLabel(key) {
    const row = GALLERY_CATEGORIES.find(function (c) {
      return c.key === key;
    });
    return row ? row.label : key;
  }

  function ensureGalleryCategories() {
    const items = getGallery();
    let changed = false;
    const next = items.map(function (item) {
      const cat = normalizeGalleryCategory(item.category) || inferGalleryCategory(item);
      if (item.category === cat) return item;
      changed = true;
      return Object.assign({}, item, { category: cat });
    });
    if (changed) saveGallery(next);
    return changed ? next : items;
  }

  let galleryFilterActive = 'all';
  let galleryLightboxItems = [];
  let galleryLightboxIndex = 0;
  let galleryLightboxReady = false;

  function renderGalleryFilters() {
    const wrap = $('#galleryFilters');
    if (!wrap) return;
    const items = ensureGalleryCategories();
    const counts = { all: items.length };
    GALLERY_CATEGORIES.forEach(function (c) {
      if (c.key !== 'all') counts[c.key] = 0;
    });
    items.forEach(function (item) {
      const cat = normalizeGalleryCategory(item.category) || inferGalleryCategory(item);
      counts[cat] = (counts[cat] || 0) + 1;
    });

    wrap.innerHTML = GALLERY_CATEGORIES.map(function (c) {
      const count = counts[c.key] != null ? counts[c.key] : 0;
      const active = galleryFilterActive === c.key ? ' gallery-filter--active' : '';
      return (
        '<button type="button" class="gallery-filter' +
        active +
        '" role="tab" aria-selected="' +
        (galleryFilterActive === c.key) +
        '" data-filter="' +
        escapeHtml(c.key) +
        '">' +
        '<span class="gallery-filter__label">' +
        escapeHtml(c.label) +
        '</span>' +
        '<span class="gallery-filter__count">' +
        count +
        '</span></button>'
      );
    }).join('');
  }

  function applyGalleryFilter(filterKey) {
    galleryFilterActive = filterKey || 'all';
    const grid = $('#galleryGrid');
    const empty = $('#galleryEmpty');
    if (!grid) return;

    $$('.gallery-filter', $('#galleryFilters')).forEach(function (btn) {
      const on = btn.getAttribute('data-filter') === galleryFilterActive;
      btn.classList.toggle('gallery-filter--active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const cards = $$('.gallery-masonry__card', grid);
    let visible = 0;
    cards.forEach(function (card, i) {
      const cat = card.getAttribute('data-category');
      const show = galleryFilterActive === 'all' || cat === galleryFilterActive;
      card.classList.toggle('gallery-masonry__card--hidden', !show);
      card.classList.toggle('gallery-masonry__card--visible', show);
      if (show) {
        visible++;
        card.style.animationDelay = visible * 0.05 + 's';
      }
    });

    if (empty) {
      empty.hidden = visible > 0;
    }
    grid.classList.toggle('gallery-masonry--filtered', galleryFilterActive !== 'all');
  }

  function openGalleryLightbox(index) {
    const box = $('#galleryLightbox');
    if (!box || !galleryLightboxItems.length) return;
    galleryLightboxIndex = (index + galleryLightboxItems.length) % galleryLightboxItems.length;
    const item = galleryLightboxItems[galleryLightboxIndex];
    const img = $('#galleryLightboxImg');
    const titleEl = $('#galleryLightboxTitle');
    const catEl = $('#galleryLightboxCategory');
    const counterEl = $('#galleryLightboxCounter');
    const cat = normalizeGalleryCategory(item.category) || inferGalleryCategory(item);

    if (img) {
      img.src = assetPath(item.imageUrl);
      img.alt = item.title || 'Gallery image';
    }
    if (titleEl) titleEl.textContent = item.title || '';
    if (catEl) catEl.textContent = galleryCategoryLabel(cat);
    if (counterEl) {
      counterEl.textContent = galleryLightboxIndex + 1 + ' / ' + galleryLightboxItems.length;
    }

    box.removeAttribute('hidden');
    box.classList.add('gallery-lightbox--open');
    document.body.classList.add('gallery-lightbox-open');
  }

  function closeGalleryLightbox() {
    const box = $('#galleryLightbox');
    if (!box) return;
    box.classList.remove('gallery-lightbox--open');
    box.setAttribute('hidden', '');
    document.body.classList.remove('gallery-lightbox-open');
  }

  function stepGalleryLightbox(delta) {
    openGalleryLightbox(galleryLightboxIndex + delta);
  }

  function initGalleryLightbox() {
    if (galleryLightboxReady) return;
    galleryLightboxReady = true;

    const box = $('#galleryLightbox');
    if (!box) return;

    if ($('#galleryLightboxClose')) {
      $('#galleryLightboxClose').addEventListener('click', closeGalleryLightbox);
    }
    $$('[data-close-gallery-lightbox]', box).forEach(function (el) {
      el.addEventListener('click', closeGalleryLightbox);
    });
    if ($('#galleryLightboxPrev')) {
      $('#galleryLightboxPrev').addEventListener('click', function () {
        stepGalleryLightbox(-1);
      });
    }
    if ($('#galleryLightboxNext')) {
      $('#galleryLightboxNext').addEventListener('click', function () {
        stepGalleryLightbox(1);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('gallery-lightbox--open')) return;
      if (e.key === 'Escape') closeGalleryLightbox();
      if (e.key === 'ArrowLeft') stepGalleryLightbox(-1);
      if (e.key === 'ArrowRight') stepGalleryLightbox(1);
    });
  }

  function initGalleryFilters() {
    const wrap = $('#galleryFilters');
    if (!wrap) return;
    wrap.addEventListener('click', function (e) {
      const btn = e.target.closest('.gallery-filter');
      if (!btn) return;
      applyGalleryFilter(btn.getAttribute('data-filter'));
    });
  }

  function renderHomeGallery() {
    const grid = $('#galleryGrid');
    if (!grid) return;
    initGalleryLightbox();
    const items = ensureGalleryCategories();
    renderGalleryFilters();

    if (!items.length) {
      grid.innerHTML = '';
      const empty = $('#galleryEmpty');
      if (empty) {
        empty.hidden = false;
        empty.textContent = 'Gallery coming soon.';
      }
      return;
    }

    const empty = $('#galleryEmpty');
    if (empty) empty.hidden = true;

    grid.innerHTML = items
      .map(function (item, i) {
        const cat = normalizeGalleryCategory(item.category) || inferGalleryCategory(item);
        const tall = item.featured || i % 5 === 0 ? ' gallery-masonry__card--tall' : '';
        const wide = i % 7 === 3 ? ' gallery-masonry__card--wide' : '';
        return (
          '<article class="gallery-masonry__card reveal' +
          tall +
          wide +
          '" data-category="' +
          escapeHtml(cat) +
          '" data-gallery-id="' +
          escapeHtml(item.id) +
          '" data-index="' +
          i +
          '">' +
          '<button type="button" class="gallery-masonry__trigger" aria-label="View ' +
          escapeHtml(item.title) +
          '">' +
          siteImg(item.imageUrl, item.title, 'gallery-masonry__img site-img') +
          '<span class="gallery-masonry__shine" aria-hidden="true"></span>' +
          '<span class="gallery-masonry__overlay">' +
          '<span class="gallery-masonry__cat">' +
          escapeHtml(galleryCategoryLabel(cat)) +
          '</span>' +
          '<span class="gallery-masonry__title">' +
          escapeHtml(item.title) +
          '</span>' +
          '<span class="gallery-masonry__zoom" aria-hidden="true">⊕</span>' +
          '</span></button></article>'
        );
      })
      .join('');

    $$('.gallery-masonry__trigger', grid).forEach(function (btn) {
      btn.addEventListener('click', function () {
        const card = btn.closest('.gallery-masonry__card');
        if (!card || card.classList.contains('gallery-masonry__card--hidden')) return;
        const filter = galleryFilterActive;
        galleryLightboxItems = items.filter(function (item) {
          const cat = normalizeGalleryCategory(item.category) || inferGalleryCategory(item);
          return filter === 'all' || cat === filter;
        });
        const id = card.getAttribute('data-gallery-id');
        const idx = galleryLightboxItems.findIndex(function (g) {
          return g.id === id;
        });
        openGalleryLightbox(idx >= 0 ? idx : 0);
      });
    });

    applyGalleryFilter(galleryFilterActive);
    observeRevealElements(grid.querySelectorAll('.gallery-masonry__card'));
  }

  function setText(id, text) {
    const el = $(id);
    if (el) el.textContent = text != null && text !== '' ? String(text) : 'Not available';
  }

  function setProfileImage(imgEl, student) {
    if (!imgEl) return;
    imgEl.src = assetPath((student && student.profileImage) || PROFILE_IMAGE);
    imgEl.alt = (student && student.name ? student.name + ' profile' : 'Student profile');
  }

  function attendanceBadgeClass(pct) {
    if (pct >= 85) return 'badge--success';
    if (pct >= 70) return 'badge--warning';
    return 'badge--danger';
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function parseEventDateParts(dateStr) {
    const d = new Date(dateStr + 'T12:00:00');
    return {
      day: String(d.getDate()).padStart(2, '0'),
      month: d.toLocaleDateString('en-US', { month: 'short' })
    };
  }

  function getUpcomingEvents(limit) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return getEvents()
      .filter(function (ev) {
        return new Date(ev.date + 'T12:00:00') >= today;
      })
      .sort(function (a, b) {
        return new Date(a.date) - new Date(b.date);
      })
      .slice(0, limit || 10);
  }

  function beltIndex(belt) {
    const raw = String(belt || '');
    if (/black|dan|sho dan/i.test(raw)) {
      return BELTS.indexOf('Black');
    }
    if (/purple/i.test(raw)) {
      return BELTS.indexOf('Purple');
    }
    const key = normalizeBeltKey(belt);
    let i = BELTS.indexOf(key);
    if (i < 0) {
      i = BELTS.findIndex(function (b) {
        return key.toLowerCase().indexOf(b.toLowerCase()) >= 0;
      });
    }
    return i >= 0 ? i : 0;
  }

  function gradingReadiness(student) {
    const idx = beltIndex(student.belt);
    const pct = attendancePercent(student);
    const base = 40 + idx * 8 + Math.min(pct, 100) * 0.25;
    return Math.min(98, Math.round(base));
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function handleCertImgError(img) {
    if (!img) return;
    img.classList.add('cert-img--hidden');
    const wrap = img.closest('.cert-img-fallback');
    if (wrap) {
      const ph = wrap.querySelector('.cert-img-placeholder');
      if (ph) ph.classList.add('cert-img-placeholder--visible');
    }
  }

  function certImageBlock(imageSrc, alt, imgClass) {
    const src = assetPath(imageSrc || '');
    const cls = (imgClass || 'cert-img') + ' site-img';
    return (
      '<div class="cert-img-fallback">' +
      '<img src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(alt || 'Certificate') +
      '" class="' +
      escapeHtml(cls) +
      '" loading="lazy" decoding="async" onerror="handleCertImgError(this)">' +
      '<div class="cert-img-placeholder" aria-hidden="true">' +
      '<span class="cert-img-placeholder__seal">🥋</span>' +
      '<span class="cert-img-placeholder__title">Image not found</span>' +
      '<small class="cert-img-placeholder__file">Expected: images/' +
      escapeHtml(String(imageSrc || '').replace(/^images\//, '')) +
      '</small></div></div>'
    );
  }

  function renderSkillsTags(skills) {
    if (!skills || !skills.length) return '';
    const list = Array.isArray(skills) ? skills : String(skills).split(',');
    return list
      .map(function (s) {
        return '<span class="skill-tag">' + escapeHtml(String(s).trim()) + '</span>';
      })
      .join('');
  }

  function renderEventList(container, events, emptyMsg) {
    if (!container) return;
    if (!events.length) {
      container.innerHTML = '<p class="empty-state">' + (emptyMsg || 'No upcoming events.') + '</p>';
      return;
    }
    container.innerHTML = events
      .map(function (ev) {
        const parts = parseEventDateParts(ev.date);
        return (
          '<div class="event-list__item">' +
          '<div class="event-date"><span class="event-date__day">' +
          parts.day +
          '</span><span class="event-date__month">' +
          parts.month +
          '</span></div>' +
          '<div class="event-list__content">' +
          '<div class="event-list__title-row">' +
          '<strong>' +
          escapeHtml(ev.title) +
          '</strong>' +
          '<span class="badge badge--info badge--sm">' +
          escapeHtml(ev.type) +
          '</span></div>' +
          '<p class="event-list__meta">' +
          escapeHtml(ev.location) +
          ' · ' +
          escapeHtml(ev.time || '') +
          '</p>' +
          (ev.description ? '<p class="event-list__desc">' + escapeHtml(ev.description) + '</p>' : '') +
          '</div></div>'
        );
      })
      .join('');
  }

  /* ---------- Public site ---------- */
  function setMobileNavOpen(open) {
    const nav = $('.nav');
    const toggle = $('.nav-toggle');
    let backdrop = $('.nav-backdrop');
    if (!backdrop && open !== false) {
      backdrop = document.createElement('div');
      backdrop.className = 'nav-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', function () {
        setMobileNavOpen(false);
      });
    }
    if (nav) nav.classList.toggle('open', !!open);
    if (toggle) toggle.classList.toggle('open', !!open);
    if (backdrop) backdrop.classList.toggle('show', !!open);
    document.body.classList.toggle('nav-open', !!open);
  }

  let publicNavReady = false;

  function initPublicNav() {
    if (publicNavReady) return;
    publicNavReady = true;

    const header = $('.header');
    const toggle = $('.nav-toggle');
    const nav = $('.nav');

    if (header) {
      window.addEventListener('scroll', function () {
        header.classList.toggle('scrolled', window.scrollY > 50);
      });
    }

    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        setMobileNavOpen(!nav.classList.contains('open'));
      });
      $$('.nav__link').forEach(function (link) {
        link.addEventListener('click', function () {
          setMobileNavOpen(false);
        });
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 768) setMobileNavOpen(false);
      });
    }

    $$('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const href = link.getAttribute('href');
        if (!href || href.length < 2) return;
        const target = document.getElementById(href.slice(1));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setMobileNavOpen(false);
        }
      });
    });

    const sections = $$('section[id]');
    const navLinks = $$('.nav__link[href^="#"]');
    if (sections.length && navLinks.length) {
      window.addEventListener('scroll', function () {
        let current = '';
        sections.forEach(function (sec) {
          const top = sec.offsetTop - 120;
          if (window.scrollY >= top) current = sec.getAttribute('id');
        });
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + current);
        });
      });
    }
  }

  function initCounters() {
    const counters = $$('[data-count]:not([data-counter-ready])');
    if (!counters.length) return;

    function animateCounter(el) {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 2000;
      const start = performance.now();

      function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(target * ease) + suffix;
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach(function (c) {
      c.setAttribute('data-counter-ready', '1');
      observer.observe(c);
    });
  }

  function observeRevealElements(nodes) {
    let els = [];
    if (nodes) {
      els = nodes.length !== undefined ? Array.from(nodes) : [nodes];
    } else {
      els = Array.from(document.querySelectorAll('.reveal'));
    }
    if (!els.length) return;
    els.forEach(function (el) {
      if (!el || !el.classList) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('reveal--visible');
      }
    });
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach(function (el) {
        el.classList.add('reveal--visible');
      });
      return;
    }
    const obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach(function (el) {
      obs.observe(el);
    });
  }

  function initScrollReveal() {
    observeRevealElements();
  }

  function initHeroAnimation() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    hero.classList.add('hero--animated');
    const animItems = hero.querySelectorAll('.hero__anim-item');
    animItems.forEach(function (el, i) {
      el.style.animationDelay = 0.08 + i * 0.1 + 's';
    });
    const portrait = hero.querySelector('.hero__portrait-wrap');
    if (portrait) portrait.style.animationDelay = '0.55s';
  }

  function initHeroParticles() {
    const canvas = document.getElementById('heroParticles');
    const hero = document.querySelector('.hero--luxury');
    if (!canvas || !hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = 0;
    const count = window.innerWidth < 768 ? 36 : 64;

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = Math.floor(rect.width);
      height = Math.floor(rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 2.2 + 0.4,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          alpha: Math.random() * 0.45 + 0.15,
          gold: Math.random() > 0.35
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(function (p, i) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? 'rgba(201, 162, 39, ' + p.alpha + ')'
          : 'rgba(255, 255, 255, ' + p.alpha * 0.35 + ')';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(201, 162, 39, ' + (0.12 * (1 - dist / 110)) + ')';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      });
      rafId = requestAnimationFrame(draw);
    }

    function start() {
      resize();
      seed();
      cancelAnimationFrame(rafId);
      draw();
    }

    start();
    window.addEventListener('resize', function () {
      resize();
      seed();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(rafId);
      else draw();
    });
  }

  let academyMapInstance = null;
  let pendingEnquiryPhoto = '';

  function renderHomepageStats() {
    const grid = $('#homepageStatsGrid');
    if (!grid) return;
    const stats = getHomepageStats();
    grid.innerHTML = stats
      .map(function (s) {
        return (
          '<div class="counter-item">' +
          '<div class="counter-item__number" data-count="' +
          s.value +
          '" data-suffix="' +
          escapeHtml(s.suffix || '') +
          '">0</div>' +
          '<div class="counter-item__label">' +
          escapeHtml(s.label) +
          '</div></div>'
        );
      })
      .join('');
    initCounters();
  }

  function renderHeroStats() {
    const stats = getHomepageStats();
    const hero = $('#heroStats') || $('.hero__stats');
    if (!hero) return;
    const order = ['students', 'years', 'medals'];
    const picked = order
      .map(function (key) {
        return stats.find(function (s) {
          return s.id === key;
        });
      })
      .filter(Boolean);

    if (picked.length) {
      hero.innerHTML = picked
        .map(function (s) {
          return (
            '<div class="hero__stat-card">' +
            '<strong class="hero__stat-value" data-count="' +
            s.value +
            '" data-suffix="' +
            escapeHtml(s.suffix || '') +
            '">0</strong>' +
            '<span class="hero__stat-label">' +
            escapeHtml(s.label) +
            '</span></div>'
          );
        })
        .join('');
    } else {
      const items = hero.querySelectorAll('.hero__stat-value[data-count]');
      order.forEach(function (key, i) {
        const stat = stats.find(function (s) {
          return s.id === key;
        });
        if (items[i] && stat) {
          items[i].setAttribute('data-count', stat.value);
          items[i].setAttribute('data-suffix', stat.suffix || '');
          items[i].textContent = '0' + (stat.suffix || '');
        }
      });
    }
    initCounters();
  }

  function openCertPreviewModal(slug) {
    const achievement = getAchievementBySlug(slug);
    const modal = $('#certPreviewModal');
    const title = $('#certPreviewTitle');
    const body = $('#certPreviewBody');
    if (!modal || !body || !achievement) return;
    if (title) title.textContent = achievement.title;
    body.innerHTML =
      '<div class="cert-preview-body__wrap">' +
      siteImg(achievement.image, achievement.title, 'cert-preview-body__img site-img') +
      '</div>' +
      '<h4>' +
      escapeHtml(achievement.title) +
      '</h4>' +
      '<p>' +
      escapeHtml(achievement.organization || '') +
      ' · ' +
      escapeHtml(achievement.year || '') +
      '</p>' +
      '<a href="' +
      achievementPageUrl(achievement.slug) +
      '" class="btn btn--outline btn--sm" style="margin-top:1rem;">Full achievement page →</a>';
    modal.classList.add('show');
  }

  function renderLocationPrograms() {
    const grid = $('#locationProgramsGrid');
    if (!grid) return;
    const locations = getTrainingLocations();
    grid.innerHTML = locations
      .map(function (loc) {
        const label = loc.name + ', ' + loc.district;
        return (
          '<article class="location-card glass-card" data-location-id="' +
          escapeHtml(loc.id) +
          '">' +
          '<div class="location-card__head">' +
          '<span class="location-card__pin">📍 ' +
          escapeHtml(loc.pincode) +
          '</span>' +
          '<h3 class="location-card__title">' +
          escapeHtml(label) +
          '</h3></div>' +
          '<p class="location-card__timing">⏱ ' +
          escapeHtml(loc.timing) +
          '</p>' +
          '<p class="location-card__masters"><strong>Masters:</strong> ' +
          escapeHtml((loc.masterList || loc.instructors || []).join(' · ')) +
          '</p>' +
          '<p class="location-card__count"><strong>' +
          (loc.studentCount || studentsAtLocation(loc.id).length) +
          '</strong> students enrolled</p>' +
          '<button type="button" class="btn btn--primary btn--sm location-details-btn" data-id="' +
          escapeHtml(loc.id) +
          '">View Details</button></article>'
        );
      })
      .join('');

    $$('.location-details-btn', grid).forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLocationDetailModal(btn.getAttribute('data-id'));
      });
    });
  }

  function masterBadgeClass(m) {
    const tier = String(m.badgeTier || '').toLowerCase();
    if (tier === 'hanshi') return 'master-premium-card__belt-badge--hanshi';
    if (tier === 'shodan') return 'master-premium-card__belt-badge--shodan';
    const belt = String(m.belt || '').toLowerCase();
    if (/8th|hanshi/i.test(belt)) return 'master-premium-card__belt-badge--hanshi';
    if (/black|sho dan|shodan|1st dan/i.test(belt)) return 'master-premium-card__belt-badge--shodan';
    return 'master-premium-card__belt-badge--standard';
  }

  function buildPremiumMasterCard(m) {
    const imgFile = m.image || 'master_group.jpg';
    const achievements = Array.isArray(m.achievements) ? m.achievements : [];
    const achHtml = achievements.length
      ? '<ul class="master-premium-card__achievements">' +
        achievements
          .map(function (a) {
            return (
              '<li class="master-premium-card__achievement"><span class="master-premium-card__achievement-icon" aria-hidden="true">★</span>' +
              escapeHtml(a) +
              '</li>'
            );
          })
          .join('') +
        '</ul>'
      : '';
    return (
      '<article class="master-premium-card glass-card" data-master-id="' +
      escapeHtml(m.id) +
      '">' +
      '<div class="master-premium-card__visual">' +
      siteImg(imgFile, m.name, 'master-premium-card__photo site-img') +
      '<span class="master-premium-card__belt-badge ' +
      masterBadgeClass(m) +
      '">' +
      escapeHtml(m.belt) +
      '</span>' +
      '<div class="master-premium-card__shine" aria-hidden="true"></div>' +
      '</div>' +
      '<div class="master-premium-card__body">' +
      '<span class="master-premium-card__eyebrow">Japan Shito-Kai</span>' +
      '<h3 class="master-premium-card__name">' +
      escapeHtml(m.name) +
      '</h3>' +
      '<p class="master-premium-card__role">' +
      escapeHtml(m.role) +
      '</p>' +
      (m.location
        ? '<p class="master-premium-card__loc"><span aria-hidden="true">📍</span> ' +
          escapeHtml(m.location) +
          '</p>'
        : '') +
      achHtml +
      '</div></article>'
    );
  }

  function renderMastersCarousel() {
    const featuredGrid = $('#mastersFeaturedGrid');
    const track = $('#mastersCarousel');
    const moreWrap = $('#mastersMoreWrap');
    const banner = $('#mastersGroupBanner');
    const masters = getKarateMasters();
    const featuredOrder = ['MST001', 'MST002'];
    const featured = masters
      .filter(function (m) {
        return m.featured !== false;
      })
      .sort(function (a, b) {
        const ai = featuredOrder.indexOf(a.id);
        const bi = featuredOrder.indexOf(b.id);
        if (ai >= 0 && bi >= 0) return ai - bi;
        if (ai >= 0) return -1;
        if (bi >= 0) return 1;
        return 0;
      })
      .slice(0, 2);
    const extras = masters.filter(function (m) {
      return featured.every(function (f) {
        return f.id !== m.id;
      });
    });

    if (featuredGrid) {
      featuredGrid.innerHTML = featured.map(buildPremiumMasterCard).join('');
    }

    if (banner) {
      const existing = banner.querySelector('img');
      if (existing) {
        existing.src = assetPath('master_group.jpg');
        existing.alt = 'Black Belt Masters Team — Japan Shito-Kai Karate Academy';
        existing.className = 'masters-team-card__img site-img';
      } else {
        banner.innerHTML =
          siteImg(
            'master_group.jpg',
            'Black Belt Masters Team — Japan Shito-Kai Karate Academy',
            'masters-team-card__img site-img',
            ' loading="lazy" width="1200" height="500"'
          ) +
          '<div class="masters-team-card__overlay">' +
          '<span class="masters-team-card__badge">🥋 Masters Team</span>' +
          '<p class="masters-team-card__tagline">Senior black belts united across Erumapatti, Pavithram &amp; Namakkal</p>' +
          '</div>';
      }
    }

    if (track) {
      if (extras.length) {
        track.innerHTML = extras
          .map(function (m) {
            const imgFile = m.image || 'master_group.jpg';
            return (
              '<article class="master-card glass-card">' +
              '<div class="master-card__img">' +
              siteImg(imgFile, m.name, 'master-card__photo site-img') +
              '<span class="master-card__rank-badge">' +
              escapeHtml(m.belt) +
              '</span></div>' +
              '<div class="master-card__body">' +
              '<h3>' +
              escapeHtml(m.name) +
              '</h3>' +
              '<p class="master-card__role">' +
              escapeHtml(m.role) +
              '</p>' +
              '<p class="master-card__loc">📍 ' +
              escapeHtml(m.location) +
              '</p></div></article>'
            );
          })
          .join('');
        if (moreWrap) moreWrap.hidden = false;
      } else {
        track.innerHTML = '';
        if (moreWrap) moreWrap.hidden = true;
      }
    }
  }

  function renderHomeBranchesList() {
    const list = $('#homeBranchesList');
    if (!list) return;
    list.innerHTML = getTrainingLocations()
      .map(function (loc) {
        const count = studentsAtLocation(loc.id).length;
        return (
          '<button type="button" class="branch-list__item branch-list__item--clickable" data-location-id="' +
          escapeHtml(loc.id) +
          '">' +
          '<div class="branch-list__icon">📍</div>' +
          '<div class="branch-list__content">' +
          '<strong>' +
          escapeHtml(loc.name + ', ' + loc.district) +
          '</strong>' +
          '<span class="branch-list__meta">' +
          escapeHtml(loc.pincode) +
          ' · ' +
          count +
          ' students</span>' +
          '<p class="branch-list__timing">' +
          escapeHtml(loc.timing) +
          '</p></div>' +
          '<span class="branch-list__arrow" aria-hidden="true">→</span></button>'
        );
      })
      .join('');

    $$('.branch-list__item--clickable', list).forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLocationDetailModal(btn.getAttribute('data-location-id'));
      });
    });
  }

  function initAcademyMap() {
    const el = document.getElementById('academyMap');
    if (!el) return;
    if (typeof L === 'undefined') {
      window.addEventListener('load', initAcademyMap, { once: true });
      return;
    }
    const locations = getTrainingLocations();
    if (academyMapInstance) {
      academyMapInstance.remove();
      academyMapInstance = null;
    }
    const validLocs = locations.filter(function (l) {
      return l.lat && l.lng;
    });
    const center =
      validLocs.length > 0
        ? [
            validLocs.reduce(function (s, l) { return s + l.lat; }, 0) / validLocs.length,
            validLocs.reduce(function (s, l) { return s + l.lng; }, 0) / validLocs.length
          ]
        : [11.2194, 78.1672];
    academyMapInstance = L.map(el, { scrollWheelZoom: false }).setView(center, 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(academyMapInstance);
    validLocs.forEach(function (loc) {
      const marker = L.marker([loc.lat, loc.lng]).addTo(academyMapInstance);
      const studentCount = studentsAtLocation(loc.id).length;
      marker.bindPopup(
        '<div class="map-popup">' +
          '<strong>' +
          escapeHtml(loc.name) +
          ', Namakkal</strong><br>' +
          '<span>' +
          escapeHtml(loc.pincode) +
          '</span><br>' +
          '<em>' +
          escapeHtml(loc.timing) +
          '</em><br>' +
          '<span>' +
          studentCount +
          ' students</span><br>' +
          '<button type="button" class="map-popup__btn" data-map-loc="' +
          escapeHtml(loc.id) +
          '">View branch details</button></div>'
      );
      marker.on('click', function () {
        openLocationDetailModal(loc.id);
      });
    });
    el.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-map-loc]');
      if (!btn) return;
      openLocationDetailModal(btn.getAttribute('data-map-loc'));
    });
    setTimeout(function () {
      if (academyMapInstance) academyMapInstance.invalidateSize();
    }, 400);
  }

  function setActiveBeltStep(beltKey) {
    $$('.belt-step--clickable').forEach(function (btn) {
      btn.classList.toggle(
        'belt-step--active',
        !!beltKey && btn.getAttribute('data-belt-key') === beltKey
      );
    });
  }

  function renderBeltTimeline() {
    const timeline = $('#beltTimelineInteractive');
    if (!timeline) return;
    const belts = getHomeBelts();
    timeline.innerHTML = belts
      .map(function (b, index) {
        const count = countStudentsByBeltKey(b.key);
        const shortLabel = b.label.replace(/\s+Belt.*$/i, '').trim();
        const colorKey = beltStepColorClass(b.stepClass);
        return (
          '<button type="button" class="belt-step ' +
          b.stepClass +
          ' belt-step--clickable belt-step--premium" role="listitem" data-belt-key="' +
          escapeHtml(b.key) +
          '" data-belt-color="' +
          escapeHtml(colorKey) +
          '" style="--belt-i:' +
          index +
          ';" aria-label="View ' +
          escapeHtml(b.label) +
          ' students, ' +
          count +
          ' enrolled">' +
          '<span class="belt-step__connector" aria-hidden="true"></span>' +
          '<span class="belt-step__circle">' +
          '<span class="belt-step__letter">' +
          escapeHtml(b.letter) +
          '</span>' +
          '<span class="belt-step__count" title="Students on this belt">' +
          count +
          '</span></span>' +
          '<span class="belt-step__label">' +
          escapeHtml(shortLabel) +
          '</span>' +
          '<span class="belt-step__hint">View roster</span></button>'
        );
      })
      .join('');

    $$('.belt-step--clickable', timeline).forEach(function (btn) {
      btn.addEventListener('click', function () {
        openBeltStudentsModal(btn.getAttribute('data-belt-key'));
      });
    });
  }

  function openBeltStudentsModal(beltKey) {
    const modal = $('#beltStudentsModal');
    const title = $('#beltStudentsModalTitle');
    const subtitle = $('#beltStudentsModalSubtitle');
    const badge = $('#beltStudentsModalBadge');
    const body = $('#beltStudentsModalBody');
    if (!modal || !body) return;
    const belt = getHomeBelts().find(function (b) {
      return b.key === beltKey;
    });
    const students = getStudentsByBeltKey(beltKey);
    setActiveBeltStep(beltKey);
    const beltLabel = belt ? belt.label : 'Belt';
    if (title) {
      title.textContent = beltLabel;
    }
    if (subtitle) {
      subtitle.textContent =
        students.length +
        ' student' +
        (students.length === 1 ? '' : 's') +
        ' · sorted A–Z';
    }
    if (badge && belt) {
      const colorKey = beltStepColorClass(belt.stepClass);
      badge.className = 'belt-roster-modal__belt-visual belt-roster-modal__belt-visual--' + colorKey;
      badge.innerHTML =
        '<span class="belt-roster-modal__circle">' +
        escapeHtml(belt.letter) +
        '</span><span class="belt-roster-modal__belt-name">' +
        escapeHtml(beltLabel) +
        '</span>';
    }
    body.innerHTML = buildBeltStudentsListHtml(students);
    modal.classList.add('show');
  }

  function openLocationDetailModal(locationId) {
    const modal = $('#locationDetailModal');
    const body = $('#locationDetailBody');
    const titleEl = $('#locationDetailTitle');
    const loc = getLocationById(locationId);
    if (!modal || !body || !loc) return;
    if (titleEl) titleEl.textContent = loc.name + ' Dojo — Namakkal';
    body.innerHTML = buildLocationDetailHtml(loc);
    modal.classList.add('show');
    $$('.branch-list__item--clickable').forEach(function (btn) {
      btn.classList.toggle('branch-list__item--active', btn.getAttribute('data-location-id') === locationId);
    });
  }

  function initHomeModals() {
    $$('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-close-modal');
        const modal = $('#' + id);
        if (modal) modal.classList.remove('show');
        if (id === 'beltStudentsModal') setActiveBeltStep(null);
        if (id === 'locationDetailModal') {
          $$('.branch-list__item--clickable').forEach(function (b) {
            b.classList.remove('branch-list__item--active');
          });
        }
      });
    });
    $$('.modal-overlay').forEach(function (overlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          overlay.classList.remove('show');
          if (overlay.id === 'beltStudentsModal') setActiveBeltStep(null);
          if (overlay.id === 'locationDetailModal') {
            $$('.branch-list__item--clickable').forEach(function (b) {
              b.classList.remove('branch-list__item--active');
            });
          }
        }
      });
    });
  }

  function studentFromAdmission(app) {
    const branchLabel = app.branchLabel || app.locationLabel || '';
    const ageCatLabel = admissionAgeCategoryLabel(app.ageCategory);
    return {
      id: generateId('STU', getStudents()),
      name: app.studentName || app.name,
      belt: 'White Belt',
      branch: branchLabel,
      fees: 'Pending',
      monthlyFee: 0,
      feesDueDate: '',
      phone: app.phone || '',
      email: app.email || '',
      program: ageCatLabel,
      instructor: DEFAULT_INSTRUCTOR_GUIDE,
      attendancePercent: 0,
      attendancePresent: 0,
      attendanceAbsent: 0,
      performance: 'New',
      nextBeltExam: '',
      profileImage: app.photo || PROFILE_IMAGE,
      memberSince: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      certificates: [],
      feedback: [],
      achievements: []
    };
  }

  function updateAdmissionApplication(id, status, note, enroll) {
    const applications = getEnquiries();
    const idx = applications.findIndex(function (a) {
      return a.id === id;
    });
    if (idx < 0) return false;
    const app = applications[idx];
    const normalized = normalizeAdmissionStatus(status);
    applications[idx] = Object.assign({}, app, {
      status: normalized,
      reviewNote: note || app.reviewNote || '',
      reviewedAt: new Date().toISOString()
    });
    saveEnquiries(applications);

    if (normalized === 'Approved' && enroll) {
      const students = getStudents();
      const exists = students.some(function (s) {
        return (
          s.email === app.email &&
          s.name.toLowerCase() === (app.studentName || app.name || '').toLowerCase()
        );
      });
      if (!exists) {
        students.push(studentFromAdmission(app));
        saveStudents(students);
        logAdminActivity('students', 'Enrolled from admission: ' + (app.studentName || app.name));
      }
    }

    logAdminActivity(
      'enquiries',
      'Application ' + normalized.toLowerCase() + ': ' + (app.studentName || app.name) + ' (' + id + ')'
    );
    return true;
  }

  function initContactForm() {
    const form = $('#contactForm');
    const successPanel = $('#admissionSuccess');
    const layout = document.querySelector('.admission-layout');
    if (!form) return;

    migrateAdmissionRecords();
    populateLocationSelect($('#contactLocation'), true);
    populateAgeCategorySelect($('#contactAgeCategory'), true);

    const photoInput = $('#contactPhoto');
    const photoPreview = $('#contactPhotoPreview');

    function showAdmissionForm() {
      if (layout) layout.hidden = false;
      if (successPanel) successPanel.hidden = true;
    }

    if ($('#admissionSuccessAnother')) {
      $('#admissionSuccessAnother').addEventListener('click', function () {
        showAdmissionForm();
        form.reset();
        pendingEnquiryPhoto = '';
        if (photoPreview) photoPreview.innerHTML = '';
        populateLocationSelect($('#contactLocation'), true);
        populateAgeCategorySelect($('#contactAgeCategory'), true);
      });
    }

    if (photoInput) {
      photoInput.addEventListener('change', function () {
        const file = photoInput.files[0];
        if (!file) {
          pendingEnquiryPhoto = '';
          if (photoPreview) photoPreview.innerHTML = '';
          return;
        }
        if (!/^image\//i.test(file.type)) {
          showToast('Please upload a JPEG or PNG image.', 'error');
          photoInput.value = '';
          return;
        }
        if (file.size > 800000) {
          showToast('Photo must be under 800 KB for demo storage.', 'error');
          photoInput.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = function (ev) {
          pendingEnquiryPhoto = ev.target.result;
          if (photoPreview) {
            photoPreview.innerHTML =
              '<img src="' +
              pendingEnquiryPhoto +
              '" alt="Passport photo preview" class="enquiry-photo-preview__img admission-photo-preview__img">';
          }
        };
        reader.readAsDataURL(file);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const studentName = $('#contactStudentName').value.trim();
      const parentName = $('#contactParentName').value.trim();
      const email = $('#contactEmail').value.trim();
      const phone = $('#contactPhone').value.trim();
      const age = $('#contactAge').value.trim();
      const ageCategory = $('#contactAgeCategory') ? $('#contactAgeCategory').value : '';
      const locationId = $('#contactLocation').value;
      const message = $('#contactMessage').value.trim();
      const loc = getLocationById(locationId);
      const branchLabel = loc ? loc.name + ', ' + loc.district + ' - ' + loc.pincode : '';

      if (!studentName || !email || !phone || !locationId || !ageCategory) {
        showToast('Please complete all required fields including branch and age category.', 'error');
        return;
      }
      if (!pendingEnquiryPhoto) {
        showToast('Passport size photo is required.', 'error');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Please enter a valid email address.', 'error');
        return;
      }

      const applicationId = generateId('APP', getEnquiries());
      const ageCatLabel = admissionAgeCategoryLabel(ageCategory);
      const application = {
        id: applicationId,
        studentName: studentName,
        name: studentName,
        parentName: parentName || '',
        email: email,
        phone: phone,
        age: age || '',
        ageCategory: ageCategory,
        locationId: locationId,
        locationLabel: branchLabel,
        branchLabel: branchLabel,
        branchId: locationId,
        program: ageCatLabel,
        message: message || '',
        photo: pendingEnquiryPhoto,
        status: 'Pending',
        reviewNote: '',
        reviewedAt: '',
        createdAt: new Date().toISOString()
      };

      const list = getEnquiries();
      list.unshift(application);
      saveEnquiries(list);

      if (layout) layout.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        const idEl = $('#admissionSuccessId');
        if (idEl) idEl.textContent = applicationId;
      } else {
        showToast('Application ' + applicationId + ' submitted. We will contact you within 24 hours.', 'success');
      }

      form.reset();
      pendingEnquiryPhoto = '';
      if (photoPreview) photoPreview.innerHTML = '';
    });
  }

  function initHomePage() {
    document.documentElement.classList.add('home-page-root');
    initHeroAnimation();
    initHeroParticles();
    initGalleryFilters();
    initScrollReveal();
    try {
      renderHeroStats();
    } catch (e) {
      console.warn('[JSK] renderHeroStats', e);
    }
    try {
      renderHomeAchievements();
    } catch (e) {
      console.warn('[JSK] renderHomeAchievements', e);
    }
    try {
      renderHomeGallery();
    } catch (e) {
      console.warn('[JSK] renderHomeGallery', e);
    }
    try {
      renderLocationPrograms();
    } catch (e) {
      console.warn('[JSK] renderLocationPrograms', e);
    }
    try {
      renderMastersCarousel();
    } catch (e) {
      console.warn('[JSK] renderMastersCarousel', e);
    }
    try {
      renderHomepageStats();
    } catch (e) {
      console.warn('[JSK] renderHomepageStats', e);
    }
    try {
      renderHomeBranchesList();
    } catch (e) {
      console.warn('[JSK] renderHomeBranchesList', e);
    }
    try {
      renderBeltTimeline();
    } catch (e) {
      console.warn('[JSK] renderBeltTimeline', e);
    }
    try {
      initHomeModals();
    } catch (e) {
      console.warn('[JSK] initHomeModals', e);
    }
    try {
      initAcademyMap();
    } catch (e) {
      console.warn('[JSK] initAcademyMap', e);
    }
    try {
      bindCertPreviewFromHash();
    } catch (e) {
      console.warn('[JSK] bindCertPreviewFromHash', e);
    }
  }

  function bindCertPreviewFromHash() {
    if (window.location.hash === '#cert-preview' && window.location.search) {
      const slug = new URLSearchParams(window.location.search).get('cert');
      if (slug) openCertPreviewModal(slug);
    }
  }

  function showHomepageWithoutJs() {
    const hero = document.querySelector('.hero');
    if (hero) hero.classList.add('hero--animated');
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('reveal--visible');
    });
  }

  /* ---------- Login ---------- */
  function initLogin() {
    const onLoginPage = document.body.classList.contains('login-page');
    const session = getSession();
    if (onLoginPage && session) {
      const map = { Admin: 'admin.html', Student: 'student.html', Parent: 'parent.html' };
      if (map[session.role]) {
        window.location.href = map[session.role];
        return;
      }
    }

    const forms = {
      admin: { form: $('#adminLoginForm'), error: $('#adminLoginError'), type: 'admin' },
      student: { form: $('#studentLoginForm'), error: $('#studentLoginError'), type: 'student' },
      parent: { form: $('#parentLoginForm'), error: $('#parentLoginError'), type: 'parent' }
    };

    Object.keys(forms).forEach(function (key) {
      const cfg = forms[key];
      if (!cfg.form) return;

      cfg.form.addEventListener('submit', function (e) {
        e.preventDefault();
        const username = cfg.form.querySelector('[name="username"]').value.trim();
        const password = cfg.form.querySelector('[name="password"]').value;
        const cred = DEMO_CREDENTIALS[key];

        if (cfg.error) cfg.error.classList.remove('show');

        if (!username || !password) {
          if (cfg.error) {
            cfg.error.textContent = 'Username and password are required.';
            cfg.error.classList.add('show');
          }
          return;
        }

        if (username === cred.username && password === cred.password) {
          const sessionData = {
            role: cred.role,
            username: username,
            loginAt: Date.now()
          };
          if (cred.studentId) sessionData.studentId = cred.studentId;
          setSession(sessionData);
          window.location.href = cred.redirect;
        } else {
          if (cfg.error) {
            cfg.error.textContent = 'Invalid credentials. Use the demo login shown below.';
            cfg.error.classList.add('show');
          }
        }
      });
    });
  }

  /* ---------- Auth guard ---------- */
  function requireRole(allowedRoles) {
    const session = getSession();
    if (!session || !allowedRoles.includes(session.role)) {
      window.location.replace('login.html');
      return null;
    }
    return session;
  }

  function initDashboardCommon() {
    const session = getSession();
    const userEl = $('#dashboardUserName');
    const avatarEl = $('#dashboardUserAvatar');
    const logoutBtn = $('#logoutBtn');
    const sidebarToggle = $('#sidebarToggle');
    const sidebar = $('.sidebar');

    if (userEl && session) {
      if (session.role === 'Admin') {
        userEl.textContent = session.username || 'Admin';
      } else if (session.role === 'Student' || session.role === 'Parent') {
        const linked = getStudentById(session.studentId || 'STU001');
        userEl.textContent = linked ? linked.name.split(' ')[0] : session.username || session.role;
      } else {
        userEl.textContent = session.role;
      }
    }
    if (avatarEl && session) {
      if (session.role === 'Student' || session.role === 'Parent') {
        const linked = getStudentById(session.studentId || 'STU001');
        avatarEl.textContent = linked ? linked.name.charAt(0).toUpperCase() : 'S';
      } else {
        avatarEl.textContent = (session.username || 'U').charAt(0).toUpperCase();
      }
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        clearSession();
        window.location.href = 'login.html';
      });
    }

    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', function () {
        sidebar.classList.toggle('open');
      });
      document.addEventListener('click', function (e) {
        if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && e.target !== sidebarToggle) {
          sidebar.classList.remove('open');
        }
      });
    }

    $$('.sidebar__link[data-section]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const section = link.getAttribute('data-section');
        $$('.dashboard-section').forEach(function (sec) {
          sec.style.display = sec.id === 'section-' + section ? 'block' : 'none';
        });
        $$('.sidebar__link[data-section]').forEach(function (l) {
          l.classList.toggle('active', l === link);
        });
        const topTitle = $('#adminPageTitle') || $('.dashboard-topbar h1');
        if (topTitle && ADMIN_SECTION_TITLES[section]) {
          topTitle.textContent = ADMIN_SECTION_TITLES[section];
        }
        if (sidebar) sidebar.classList.remove('open');
      });
    });
  }

  function showSection(name, openModal) {
    $$('.dashboard-section').forEach(function (sec) {
      sec.style.display = sec.id === 'section-' + name ? 'block' : 'none';
    });
    $$('.sidebar__link[data-section]').forEach(function (l) {
      l.classList.toggle('active', l.getAttribute('data-section') === name);
    });
    const topTitle = $('#adminPageTitle') || $('.dashboard-topbar h1');
    if (topTitle && ADMIN_SECTION_TITLES[name]) {
      topTitle.textContent = ADMIN_SECTION_TITLES[name];
    }
    if (openModal === 'student' && $('#addStudentBtn')) $('#addStudentBtn').click();
    if (openModal === 'event' && $('#addEventBtn')) $('#addEventBtn').click();
    if (openModal === 'cert' && $('#addCertificateBtn')) $('#addCertificateBtn').click();
    if (openModal === 'branch' && $('#addBranchBtn')) $('#addBranchBtn').click();
    if (openModal === 'gallery' && $('#addGalleryBtn')) $('#addGalleryBtn').click();
  }

  /* ---------- Admin ---------- */
  function initAdmin() {
    const session = requireRole(['Admin']);
    if (!session) return;
    initStorage();
    initDashboardCommon();

    let editingStudentId = null;
    let editingEventId = null;

    const tableBody = $('#studentTableBody');
    const attendanceBody = $('#attendanceTableBody');
    const searchInput = $('#studentSearch');
    const studentModal = $('#studentModal');
    const eventModal = $('#eventModal');
    const studentForm = $('#studentForm');
    const eventForm = $('#eventForm');
    const eventsListAdmin = $('#eventsListAdmin');
    const overviewEvents = $('#overviewEventsList');
    const overviewBranches = $('#overviewBranches');
    const recentActivitiesEl = $('#adminRecentActivities');
    const controlModulesGrid = $('#controlModulesGrid');

    seedAdminActivityLog();

    function updateStats() {
      const students = getStudents();
      const events = getUpcomingEvents(99);
      const pending = students.filter(function (s) {
        return (s.fees || '').toLowerCase() !== 'paid';
      }).length;
      const overdue = students.filter(function (s) {
        return (s.fees || '').toLowerCase() === 'overdue';
      }).length;
      const paid = students.filter(function (s) {
        return (s.fees || '').toLowerCase() === 'paid';
      }).length;
      const medals = getMedalStatValue();
      const branches = getTrainingLocations();

      const elTotal = $('#statTotalStudents');
      const elPending = $('#statFeesPending');
      const elUnpaid = $('#statFeesUnpaid');
      const elOverdue = $('#statFeesOverdue');
      const elPaid = $('#statFeesPaid');
      const elEvents = $('#statUpcomingEvents');
      const elAvgAtt = $('#statAvgAttendance');
      const elBranches = $('#statTotalBranches');
      const elCerts = $('#statTotalCertificates');
      const elMedals = $('#statTotalMedals');
      const elMasters = $('#statTotalMasters');
      const elGallery = $('#statGalleryItems');
      const elEnquiries = $('#statPendingEnquiries');
      const elSync = $('#controlPanelLastSync');

      if (elTotal) elTotal.textContent = students.length;
      if (elPending) elPending.textContent = pending;
      if (elUnpaid) elUnpaid.textContent = pending;
      if (elOverdue) elOverdue.textContent = overdue;
      if (elPaid) elPaid.textContent = paid;
      if (elEvents) elEvents.textContent = events.length;
      if (elBranches) elBranches.textContent = branches.length;
      if (elMedals) elMedals.textContent = medals.value + medals.suffix;
      if (elMasters) elMasters.textContent = getKarateMasters().length;
      if (elGallery) elGallery.textContent = getGallery().length;
      if (elCerts) elCerts.textContent = countAllCertificates();
      if (elEnquiries) {
        elEnquiries.textContent = getEnquiries().filter(function (e) {
          return normalizeAdmissionStatus(e.status) === 'Pending';
        }).length;
      }
      if (elSync) {
        elSync.textContent = 'Updated ' + new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
      }

      if (elAvgAtt && students.length) {
        const avg =
          students.reduce(function (sum, s) {
            return sum + attendancePercent(s);
          }, 0) / students.length;
        elAvgAtt.textContent = Math.round(avg) + '%';
      } else if (elAvgAtt) {
        elAvgAtt.textContent = '0%';
      }
    }

    function renderAdminRecentActivities() {
      if (!recentActivitiesEl) return;
      const items = getAdminActivities().slice(0, 12);
      if (!items.length) {
        recentActivitiesEl.innerHTML = '<li class="activity-feed__empty">No recent activity yet.</li>';
        return;
      }
      recentActivitiesEl.innerHTML = items
        .map(function (item) {
          const icon = ACTIVITY_ICONS[item.category] || '•';
          return (
            '<li class="activity-feed__item">' +
            '<span class="activity-feed__icon" aria-hidden="true">' +
            icon +
            '</span>' +
            '<div class="activity-feed__body">' +
            '<p class="activity-feed__message">' +
            escapeHtml(item.message) +
            '</p>' +
            '<time class="activity-feed__time" datetime="' +
            escapeHtml(item.at) +
            '">' +
            escapeHtml(formatActivityTime(item.at)) +
            '</time></div></li>'
          );
        })
        .join('');
    }

    function renderControlModules() {
      if (!controlModulesGrid) return;
      const modules = [
        { section: 'students', icon: '👥', title: 'Students', desc: 'Enroll, belts, fees' },
        { section: 'masters', icon: '🥋', title: 'Masters', desc: 'Instructor profiles' },
        { section: 'locations', icon: '🏫', title: 'Branches', desc: 'Map & dojo locations' },
        { section: 'belts', icon: '🎖', title: 'Belts', desc: 'Homepage belt path' },
        { section: 'achievements', icon: '📜', title: 'Certificates', desc: 'Public cert gallery' },
        { section: 'awards', icon: '🏅', title: 'Awards', desc: 'Medals & honours' },
        { section: 'gallery', icon: '🖼', title: 'Gallery', desc: 'Homepage photos' }
      ];
      controlModulesGrid.innerHTML = modules
        .map(function (m) {
          return (
            '<button type="button" class="control-module" data-goto="' +
            escapeHtml(m.section) +
            '">' +
            '<span class="control-module__icon" aria-hidden="true">' +
            m.icon +
            '</span>' +
            '<span class="control-module__title">' +
            escapeHtml(m.title) +
            '</span>' +
            '<span class="control-module__desc">' +
            escapeHtml(m.desc) +
            '</span></button>'
          );
        })
        .join('');
      $$('.control-module', controlModulesGrid).forEach(function (btn) {
        btn.addEventListener('click', function () {
          showSection(btn.getAttribute('data-goto'));
        });
      });
    }

    function refreshAdminDashboard() {
      updateStats();
      renderBranchOverview();
      renderAdminRecentActivities();
    }
    window.__jskRefreshDashboard = refreshAdminDashboard;

    function renderBranchOverview() {
      if (!overviewBranches) return;
      const students = getStudents();
      const branchList = getTrainingLocations();
      const counts = {};
      students.forEach(function (s) {
        const key = s.branch || '';
        counts[key] = (counts[key] || 0) + 1;
      });
      const max = Math.max.apply(
        null,
        branchList
          .map(function (loc) {
            const label = locationBranchLabel(loc);
            return counts[label] || loc.studentCount || 0;
          })
          .concat([1])
      );
      overviewBranches.innerHTML = branchList
        .map(function (loc) {
          const label = locationBranchLabel(loc);
          const count = counts[label] || loc.studentCount || 0;
          const pct = Math.round((count / max) * 100);
          return (
            '<div class="branch-stat">' +
            '<div class="progress__label"><span>' +
            escapeHtml(loc.name + ', ' + loc.district) +
            '</span><span>' +
            count +
            ' students</span></div>' +
            '<div class="progress"><div class="progress__bar" style="width:' +
            pct +
            '%"></div></div>' +
            '<p class="text-muted" style="font-size:0.8rem;margin-top:0.35rem;">' +
            escapeHtml(loc.pincode) +
            ' · ' +
            escapeHtml(loc.timing) +
            '</p></div>'
          );
        })
        .join('');
    }

    function renderStudentTable(filter) {
      if (!tableBody) return;
      let students = getStudents();
      const q = (filter || '').toLowerCase().trim();

      if (q) {
        students = students.filter(function (s) {
          return (
            s.name.toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q) ||
            (s.branch || '').toLowerCase().includes(q) ||
            (s.belt || '').toLowerCase().includes(q) ||
            (s.fees || '').toLowerCase().includes(q)
          );
        });
      }

      if (!students.length) {
        tableBody.innerHTML =
          '<tr><td colspan="8" class="table-empty">No students found.</td></tr>';
        return;
      }

      tableBody.innerHTML = students
        .map(function (s) {
          const pct = attendancePercent(s);
          return (
            '<tr>' +
            '<td><strong>' +
            escapeHtml(s.id) +
            '</strong></td>' +
            '<td>' +
            escapeHtml(s.name) +
            '</td>' +
            '<td><span class="belt-tag belt-tag--' +
            (s.belt || 'white').toLowerCase().replace(/\s/g, '') +
            '">' +
            escapeHtml(s.belt) +
            '</span></td>' +
            '<td>' +
            escapeHtml(s.branch) +
            '</td>' +
            '<td>' +
            formatCurrency(s.monthlyFee || 0) +
            '</td>' +
            '<td><span class="badge ' +
            feesBadgeClass(s.fees) +
            '">' +
            escapeHtml(s.fees) +
            '</span><br><small class="text-muted">' +
            formatDate(s.feesDueDate) +
            '</small></td>' +
            '<td><span class="badge ' +
            attendanceBadgeClass(pct) +
            '">' +
            pct +
            '%</span></td>' +
            '<td>' +
            '<button type="button" class="btn btn--sm btn--outline edit-btn" data-id="' +
            s.id +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-btn" data-id="' +
            s.id +
            '">Del</button>' +
            '</td></tr>'
          );
        })
        .join('');

      $$('.edit-btn', tableBody).forEach(function (btn) {
        btn.addEventListener('click', function () {
          openStudentModal(btn.getAttribute('data-id'));
        });
      });
      $$('.delete-btn', tableBody).forEach(function (btn) {
        btn.addEventListener('click', function () {
          deleteStudent(btn.getAttribute('data-id'));
        });
      });
    }

    function renderAttendanceTable(filter) {
      if (!attendanceBody) return;
      let students = getStudents();
      const q = (filter || '').toLowerCase().trim();
      if (q) {
        students = students.filter(function (s) {
          return s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
        });
      }

      if (!students.length) {
        attendanceBody.innerHTML =
          '<tr><td colspan="6" class="table-empty">No students found.</td></tr>';
        return;
      }

      attendanceBody.innerHTML = students
        .map(function (s) {
          const pct = attendancePercent(s);
          const present = s.attendancePresent || 0;
          const absent = s.attendanceAbsent || 0;
          return (
            '<tr data-student-id="' +
            s.id +
            '">' +
            '<td><strong>' +
            escapeHtml(s.id) +
            '</strong></td>' +
            '<td>' +
            escapeHtml(s.name) +
            '</td>' +
            '<td>' +
            '<div class="attendance-counts"><span class="text-success">P: ' +
            present +
            '</span> · <span class="text-danger">A: ' +
            absent +
            '</span></div></td>' +
            '<td><div class="progress progress--inline"><div class="progress__bar" style="width:' +
            pct +
            '%"></div></div><span class="att-pct">' +
            pct +
            '%</span></td>' +
            '<td class="attendance-actions">' +
            '<button type="button" class="btn btn--sm btn--success present-btn" data-id="' +
            s.id +
            '">Present</button> ' +
            '<button type="button" class="btn btn--sm btn--danger absent-btn" data-id="' +
            s.id +
            '">Absent</button>' +
            '</td></tr>'
          );
        })
        .join('');

      $$('.present-btn', attendanceBody).forEach(function (btn) {
        btn.addEventListener('click', function () {
          markAttendance(btn.getAttribute('data-id'), true);
        });
      });
      $$('.absent-btn', attendanceBody).forEach(function (btn) {
        btn.addEventListener('click', function () {
          markAttendance(btn.getAttribute('data-id'), false);
        });
      });
    }

    function markAttendance(studentId, isPresent) {
      const students = getStudents();
      const idx = students.findIndex(function (s) {
        return s.id === studentId;
      });
      if (idx < 0) return;
      if (isPresent) students[idx].attendancePresent = (students[idx].attendancePresent || 0) + 1;
      else students[idx].attendanceAbsent = (students[idx].attendanceAbsent || 0) + 1;
      const total = students[idx].attendancePresent + students[idx].attendanceAbsent;
      students[idx].attendancePercent = total
        ? Math.round((students[idx].attendancePresent / total) * 100)
        : students[idx].attendancePercent;
      saveStudents(students);
      renderAttendanceTable($('#attendanceSearch') ? $('#attendanceSearch').value : '');
      renderStudentTable(searchInput ? searchInput.value : '');
      renderFeesOverview();
      updateStats();
      showToast((isPresent ? 'Present' : 'Absent') + ' recorded for ' + students[idx].name + '.', 'success');
    }

    function renderEventsAdmin() {
      const events = getEvents().sort(function (a, b) {
        return new Date(a.date) - new Date(b.date);
      });

      if (eventsListAdmin) {
        if (!events.length) {
          eventsListAdmin.innerHTML = '<p class="empty-state">No events yet. Add your first event.</p>';
        } else {
          eventsListAdmin.innerHTML = events
            .map(function (ev) {
              const parts = parseEventDateParts(ev.date);
              return (
                '<div class="admin-event-card">' +
                '<div class="event-date"><span class="event-date__day">' +
                parts.day +
                '</span><span class="event-date__month">' +
                parts.month +
                '</span></div>' +
                '<div class="admin-event-card__body">' +
                '<strong>' +
                escapeHtml(ev.title) +
                '</strong>' +
                '<span class="badge badge--info badge--sm">' +
                escapeHtml(ev.type) +
                '</span>' +
                '<p class="text-muted">' +
                formatDate(ev.date) +
                ' · ' +
                escapeHtml(ev.location) +
                (ev.time ? ' · ' + escapeHtml(ev.time) : '') +
                '</p>' +
                (ev.description
                  ? '<p class="event-list__desc">' + escapeHtml(ev.description) + '</p>'
                  : '') +
                '</div>' +
                '<div class="admin-event-card__actions">' +
                '<button type="button" class="btn btn--sm btn--outline edit-event-btn" data-id="' +
                ev.id +
                '">Edit</button> ' +
                '<button type="button" class="btn btn--sm btn--danger delete-event-btn" data-id="' +
                ev.id +
                '">Delete</button>' +
                '</div></div>'
              );
            })
            .join('');

          $$('.edit-event-btn', eventsListAdmin).forEach(function (btn) {
            btn.addEventListener('click', function () {
              openEventModal(btn.getAttribute('data-id'));
            });
          });
          $$('.delete-event-btn', eventsListAdmin).forEach(function (btn) {
            btn.addEventListener('click', function () {
              deleteEvent(btn.getAttribute('data-id'));
            });
          });
        }
      }

      if (overviewEvents) {
        renderEventList(overviewEvents, getUpcomingEvents(5), 'No upcoming events.');
      }
    }

    function renderFeesOverview() {
      const container = $('#feesOverviewBody');
      if (!container) return;
      const students = getStudents();
      if (!students.length) {
        container.innerHTML = '<tr><td colspan="7" class="table-empty">No students found.</td></tr>';
        return;
      }
      container.innerHTML = students
        .map(function (s) {
          return (
            '<tr>' +
            '<td>' +
            escapeHtml(s.name) +
            '</td>' +
            '<td><strong>' +
            escapeHtml(s.id) +
            '</strong></td>' +
            '<td>' +
            formatCurrency(s.monthlyFee || 0) +
            '</td>' +
            '<td><span class="badge ' +
            feesBadgeClass(s.fees) +
            '">' +
            escapeHtml(s.fees) +
            '</span></td>' +
            '<td>' +
            formatDate(s.feesDueDate) +
            '</td>' +
            '<td>' +
            escapeHtml(s.branch) +
            '</td>' +
            '<td><button type="button" class="btn btn--sm btn--outline edit-fees-btn" data-id="' +
            escapeHtml(s.id) +
            '">Edit Fees</button></td></tr>'
          );
        })
        .join('');

      $$('.edit-fees-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          openFeesModal(btn.getAttribute('data-id'));
        });
      });
    }

    function renderBranchesAdmin() {
      const container = $('#branchesListAdmin');
      if (!container) return;
      const branches = getBranches();
      if (!branches.length) {
        container.innerHTML = '<p class="empty-state">No branches yet. Add your first dojo.</p>';
        return;
      }
      const students = getStudents();
      container.innerHTML = branches
        .map(function (b) {
          const count = students.filter(function (s) {
            return s.branch === b.name;
          }).length;
          return (
            '<article class="branch-card-admin glass-card">' +
            '<div class="branch-card-admin__header">' +
            '<h3>' +
            escapeHtml(b.name) +
            '</h3>' +
            '<span class="badge badge--info">' +
            count +
            ' students</span></div>' +
            '<p class="branch-card-admin__row"><span>📍</span> ' +
            escapeHtml(b.location) +
            '</p>' +
            '<p class="branch-card-admin__row"><span>🥋</span> ' +
            escapeHtml(b.instructor || DEFAULT_INSTRUCTOR_GUIDE) +
            '</p>' +
            '<p class="branch-card-admin__row"><span>🕐</span> ' +
            escapeHtml(b.timing || 'Contact academy') +
            '</p>' +
            '<div class="branch-card-admin__actions">' +
            '<button type="button" class="btn btn--sm btn--outline edit-branch-btn" data-id="' +
            escapeHtml(b.id) +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-branch-btn" data-id="' +
            escapeHtml(b.id) +
            '">Delete</button>' +
            '</div></article>'
          );
        })
        .join('');

      $$('.edit-branch-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          openBranchModal(btn.getAttribute('data-id'));
        });
      });
      $$('.delete-branch-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          deleteBranch(btn.getAttribute('data-id'));
        });
      });
    }

    function renderCertificatesAdmin() {
      const container = $('#adminCertificatesList');
      const filterId = $('#certFilterStudent') ? $('#certFilterStudent').value : '';
      if (!container) return;

      const students = getStudents();
      let rows = [];
      students.forEach(function (s) {
        (s.certificates || []).forEach(function (cert, index) {
          rows.push({ student: s, cert: cert, index: index });
        });
      });

      if (filterId) {
        rows = rows.filter(function (r) {
          return r.student.id === filterId;
        });
      }

      if (!rows.length) {
        container.innerHTML =
          '<p class="empty-state">No certificates found. Issue a certificate using the button above.</p>';
        return;
      }

      container.innerHTML = rows
        .map(function (row) {
          return (
            '<div class="admin-cert-row">' +
            '<div class="admin-cert-row__icon">' +
            (row.cert.icon || '📜') +
            '</div>' +
            '<div class="admin-cert-row__body">' +
            '<strong>' +
            escapeHtml(row.cert.title) +
            '</strong>' +
            '<p class="text-muted">' +
            escapeHtml(row.student.name) +
            ' · ' +
            escapeHtml(row.student.id) +
            ' · ' +
            formatDate(row.cert.date) +
            '</p></div>' +
            '<div class="admin-cert-row__actions">' +
            '<button type="button" class="btn btn--sm btn--outline print-admin-cert-btn" data-student="' +
            escapeHtml(row.student.id) +
            '" data-index="' +
            row.index +
            '">Print</button> ' +
            '<button type="button" class="btn btn--sm btn--outline edit-cert-btn" data-student="' +
            escapeHtml(row.student.id) +
            '" data-index="' +
            row.index +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-cert-btn" data-student="' +
            escapeHtml(row.student.id) +
            '" data-index="' +
            row.index +
            '">Delete</button>' +
            '</div></div>'
          );
        })
        .join('');

      $$('.print-admin-cert-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const stu = getStudents().find(function (s) {
            return s.id === btn.getAttribute('data-student');
          });
          const idx = parseInt(btn.getAttribute('data-index'), 10);
          if (stu && stu.certificates[idx]) printCertificate(stu, stu.certificates[idx]);
        });
      });
      $$('.edit-cert-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          openCertificateModal(
            btn.getAttribute('data-student'),
            parseInt(btn.getAttribute('data-index'), 10)
          );
        });
      });
      $$('.delete-cert-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          deleteCertificate(
            btn.getAttribute('data-student'),
            parseInt(btn.getAttribute('data-index'), 10)
          );
        });
      });
    }

    let reviewingAdmissionId = null;

    function renderAdmissionStats() {
      const all = getEnquiries();
      const pending = all.filter(function (e) {
        return normalizeAdmissionStatus(e.status) === 'Pending';
      }).length;
      const approved = all.filter(function (e) {
        return normalizeAdmissionStatus(e.status) === 'Approved';
      }).length;
      const rejected = all.filter(function (e) {
        return normalizeAdmissionStatus(e.status) === 'Rejected';
      }).length;
      if ($('#admissionStatPending')) $('#admissionStatPending').textContent = pending;
      if ($('#admissionStatApproved')) $('#admissionStatApproved').textContent = approved;
      if ($('#admissionStatRejected')) $('#admissionStatRejected').textContent = rejected;
      const pendingEl = $('#statPendingEnquiries');
      if (pendingEl) pendingEl.textContent = pending;
    }

    function openAdmissionReviewModal(id) {
      const app = getEnquiries().find(function (e) {
        return e.id === id;
      });
      const modal = $('#admissionReviewModal');
      const body = $('#admissionReviewBody');
      if (!app || !modal || !body) return;
      reviewingAdmissionId = id;
      $('#admissionReviewTitle').textContent = 'Application ' + app.id;
      if ($('#admissionReviewNote')) {
        $('#admissionReviewNote').value = app.reviewNote || '';
      }
      const status = normalizeAdmissionStatus(app.status);
      body.innerHTML =
        '<div class="admission-review">' +
        '<div class="admission-review__photo">' +
        (app.photo
          ? '<img src="' + app.photo + '" alt="Applicant photo" class="admission-review__img">'
          : '<div class="admission-review__no-photo">No photo</div>') +
        '</div>' +
        '<div class="admission-review__details">' +
        '<p><span class="admission-review__label">Status</span> <span class="badge ' +
        enquiryStatusClass(status) +
        '">' +
        escapeHtml(status) +
        '</span></p>' +
        '<p><span class="admission-review__label">Student</span> ' +
        escapeHtml(app.studentName || app.name) +
        '</p>' +
        '<p><span class="admission-review__label">Parent</span> ' +
        escapeHtml(app.parentName || '—') +
        '</p>' +
        '<p><span class="admission-review__label">Age</span> ' +
        escapeHtml(app.age || '—') +
        ' · <span class="admission-review__label">Category</span> ' +
        escapeHtml(admissionAgeCategoryLabel(app.ageCategory || app.program)) +
        '</p>' +
        '<p><span class="admission-review__label">Branch</span> ' +
        escapeHtml(app.branchLabel || app.locationLabel || '—') +
        '</p>' +
        '<p><span class="admission-review__label">Phone</span> ' +
        escapeHtml(app.phone) +
        '</p>' +
        '<p><span class="admission-review__label">Email</span> ' +
        escapeHtml(app.email) +
        '</p>' +
        '<p><span class="admission-review__label">Submitted</span> ' +
        escapeHtml(app.createdAt ? formatDate(app.createdAt.slice(0, 10)) : '—') +
        '</p>' +
        (app.message
          ? '<p><span class="admission-review__label">Notes</span> ' + escapeHtml(app.message) + '</p>'
          : '') +
        (app.reviewedAt
          ? '<p><span class="admission-review__label">Last reviewed</span> ' +
            escapeHtml(formatDate(app.reviewedAt.slice(0, 10))) +
            '</p>'
          : '') +
        '</div></div>';
      modal.classList.add('show');
    }

    function closeAdmissionReviewModal() {
      const modal = $('#admissionReviewModal');
      if (modal) modal.classList.remove('show');
      reviewingAdmissionId = null;
      if ($('#admissionReviewNote')) $('#admissionReviewNote').value = '';
    }

    function renderEnquiriesAdmin() {
      const container = $('#enquiriesTableBody');
      const filter = $('#enquiryFilterStatus') ? $('#enquiryFilterStatus').value : '';
      const searchQ = $('#admissionSearch') ? $('#admissionSearch').value.toLowerCase().trim() : '';
      if (!container) return;

      migrateAdmissionRecords();
      renderAdmissionStats();

      let list = getEnquiries().sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      if (filter) {
        list = list.filter(function (e) {
          return normalizeAdmissionStatus(e.status) === filter;
        });
      }

      if (searchQ) {
        list = list.filter(function (e) {
          const blob =
            (e.id || '') +
            ' ' +
            (e.studentName || e.name || '') +
            ' ' +
            (e.phone || '') +
            ' ' +
            (e.email || '') +
            ' ' +
            (e.branchLabel || e.locationLabel || '');
          return blob.toLowerCase().indexOf(searchQ) >= 0;
        });
      }

      if (!list.length) {
        container.innerHTML =
          '<tr><td colspan="7" class="table-empty">No admission applications found.</td></tr>';
        return;
      }

      container.innerHTML = list
        .map(function (enq) {
          const created = enq.createdAt ? formatDate(enq.createdAt.slice(0, 10)) : '—';
          const status = normalizeAdmissionStatus(enq.status);
          const photoCell = enq.photo
            ? '<img src="' + enq.photo + '" alt="Applicant" class="enquiry-thumb">'
            : '<span class="text-muted">—</span>';
          const canReview = status === 'Pending';
          return (
            '<tr class="admission-row admission-row--' +
            status.toLowerCase() +
            '">' +
            '<td class="enquiry-photo-cell">' +
            photoCell +
            '</td>' +
            '<td><strong>' +
            escapeHtml(enq.studentName || enq.name) +
            '</strong><br><small class="text-muted">ID: ' +
            escapeHtml(enq.id) +
            '</small><br><small>' +
            escapeHtml(enq.email) +
            '</small></td>' +
            '<td>' +
            escapeHtml(enq.age || '—') +
            '<br><small>' +
            escapeHtml(admissionAgeCategoryLabel(enq.ageCategory || enq.program)) +
            '</small></td>' +
            '<td>' +
            escapeHtml(enq.branchLabel || enq.locationLabel || '—') +
            '<br><small class="text-muted">' +
            escapeHtml(enq.phone) +
            '</small></td>' +
            '<td><span class="badge ' +
            enquiryStatusClass(status) +
            '">' +
            escapeHtml(status) +
            '</span></td>' +
            '<td>' +
            created +
            '</td>' +
            '<td class="enquiry-actions admission-actions">' +
            '<button type="button" class="btn btn--sm btn--outline view-admission-btn" data-id="' +
            escapeHtml(enq.id) +
            '">View</button> ' +
            (canReview
              ? '<button type="button" class="btn btn--sm btn--success approve-admission-btn" data-id="' +
                escapeHtml(enq.id) +
                '">Approve</button> ' +
                '<button type="button" class="btn btn--sm btn--danger reject-admission-btn" data-id="' +
                escapeHtml(enq.id) +
                '">Reject</button>'
              : '') +
            '</td></tr>'
          );
        })
        .join('');

      $$('.view-admission-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          openAdmissionReviewModal(btn.getAttribute('data-id'));
        });
      });
      $$('.approve-admission-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-id');
          const note = '';
          if (updateAdmissionApplication(id, 'Approved', note, false)) {
            renderEnquiriesAdmin();
            refreshAdminDashboard();
            showToast('Application approved.', 'success');
          }
        });
      });
      $$('.reject-admission-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-id');
          const reason = prompt('Rejection reason (optional):');
          if (reason === null) return;
          if (updateAdmissionApplication(id, 'Rejected', reason, false)) {
            renderEnquiriesAdmin();
            refreshAdminDashboard();
            showToast('Application rejected.', 'success');
          }
        });
      });
    }

    function initAdmissionReviewModal() {
      const modal = $('#admissionReviewModal');
      if (!modal) return;

      if ($('#closeAdmissionReviewModal')) {
        $('#closeAdmissionReviewModal').addEventListener('click', closeAdmissionReviewModal);
      }
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeAdmissionReviewModal();
      });

      if ($('#admissionApproveBtn')) {
        $('#admissionApproveBtn').addEventListener('click', function () {
          if (!reviewingAdmissionId) return;
          const note = $('#admissionReviewNote') ? $('#admissionReviewNote').value.trim() : '';
          if (updateAdmissionApplication(reviewingAdmissionId, 'Approved', note, false)) {
            closeAdmissionReviewModal();
            renderEnquiriesAdmin();
            refreshAdminDashboard();
            showToast('Application approved.', 'success');
          }
        });
      }
      if ($('#admissionApproveEnrollBtn')) {
        $('#admissionApproveEnrollBtn').addEventListener('click', function () {
          if (!reviewingAdmissionId) return;
          const note = $('#admissionReviewNote') ? $('#admissionReviewNote').value.trim() : '';
          if (updateAdmissionApplication(reviewingAdmissionId, 'Approved', note, true)) {
            closeAdmissionReviewModal();
            renderEnquiriesAdmin();
            refreshAdminDashboard();
            showToast('Approved and student enrolled.', 'success');
          }
        });
      }
      if ($('#admissionRejectBtn')) {
        $('#admissionRejectBtn').addEventListener('click', function () {
          if (!reviewingAdmissionId) return;
          const note = $('#admissionReviewNote') ? $('#admissionReviewNote').value.trim() : '';
          if (updateAdmissionApplication(reviewingAdmissionId, 'Rejected', note, false)) {
            closeAdmissionReviewModal();
            renderEnquiriesAdmin();
            refreshAdminDashboard();
            showToast('Application rejected.', 'success');
          }
        });
      }
    }

    let editingGalleryId = null;

    function renderGalleryAdmin() {
      const container = $('#galleryListAdmin');
      if (!container) return;
      const items = getGallery();
      if (!items.length) {
        container.innerHTML = '<p class="empty-state">No gallery items. Add photos for the homepage.</p>';
        return;
      }
      container.innerHTML = items
        .map(function (item) {
          return (
            '<article class="gallery-admin-card glass-card">' +
            '<div class="gallery-admin-card__img">' +
            '<img src="' +
            escapeHtml(assetPath(item.imageUrl)) +
            '" alt="' +
            escapeHtml(item.title) +
            '" loading="lazy" onerror="handleCertImgError(this)"></div>' +
            '<div class="gallery-admin-card__body">' +
            '<h3>' +
            escapeHtml(item.title) +
            '</h3>' +
            '<p class="text-muted">' +
            escapeHtml(item.imageUrl) +
            '</p>' +
            (item.featured ? '<span class="badge badge--gold badge--sm">Featured</span> ' : '') +
            '<span class="badge badge--info badge--sm">' +
            escapeHtml(galleryCategoryLabel(normalizeGalleryCategory(item.category) || inferGalleryCategory(item))) +
            '</span>' +
            '<div class="gallery-admin-card__actions">' +
            '<button type="button" class="btn btn--sm btn--outline edit-gallery-btn" data-id="' +
            escapeHtml(item.id) +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-gallery-btn" data-id="' +
            escapeHtml(item.id) +
            '">Delete</button>' +
            '</div></div></article>'
          );
        })
        .join('');

      $$('.edit-gallery-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          openGalleryModal(btn.getAttribute('data-id'));
        });
      });
      $$('.delete-gallery-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!confirm('Delete this gallery item?')) return;
          saveGallery(
            getGallery().filter(function (g) {
              return g.id !== btn.getAttribute('data-id');
            })
          );
          renderGalleryAdmin();
          renderHomeGallery();
          showToast('Gallery item deleted.', 'success');
        });
      });
    }

    function openGalleryModal(id) {
      editingGalleryId = id || null;
      const form = $('#galleryForm');
      if (form) form.reset();
      $('#galleryModalTitle').textContent = id ? 'Edit Gallery Item' : 'Add Gallery Item';
      if (id) {
        const item = getGallery().find(function (g) {
          return g.id === id;
        });
        if (item) {
          $('#galleryId').value = item.id;
          $('#galleryTitle').value = item.title;
          $('#galleryImageUrl').value = item.imageUrl;
          $('#galleryFeatured').checked = !!item.featured;
          if ($('#galleryCategory')) {
            $('#galleryCategory').value =
              normalizeGalleryCategory(item.category) || inferGalleryCategory(item);
          }
        }
      } else {
        $('#galleryId').value = generateId('GAL', getGallery());
        $('#galleryFeatured').checked = false;
        if ($('#galleryCategory')) $('#galleryCategory').value = 'training';
      }
      $('#galleryModal').classList.add('show');
    }

    function closeGalleryModal() {
      $('#galleryModal').classList.remove('show');
      editingGalleryId = null;
    }

    let editingAchievementRef = null;

    function renderAchievementsAdmin() {
      const container = $('#achievementsListAdmin');
      const filterId = $('#achievementFilterStudent') ? $('#achievementFilterStudent').value : '';
      if (!container) return;
      const students = getStudents();
      let rows = [];
      students.forEach(function (s) {
        (s.achievements || []).forEach(function (a, index) {
          rows.push({ student: s, achievement: a, index: index });
        });
      });
      if (filterId) {
        rows = rows.filter(function (r) {
          return r.student.id === filterId;
        });
      }
      if (!rows.length) {
        container.innerHTML = '<p class="empty-state">No medals or tournament records yet.</p>';
        return;
      }
      container.innerHTML = rows
        .map(function (row) {
          return (
            '<div class="admin-cert-row">' +
            '<div class="admin-cert-row__icon">🏅</div>' +
            '<div class="admin-cert-row__body">' +
            '<strong>' +
            escapeHtml(achievementTitle(row.achievement)) +
            '</strong>' +
            '<p class="text-muted">' +
            escapeHtml(row.student.name) +
            ' · ' +
            escapeHtml(achievementDescription(row.achievement)) +
            ' · ' +
            escapeHtml(row.achievement.level) +
            ' · ' +
            escapeHtml(row.achievement.year) +
            '</p></div>' +
            '<div class="admin-cert-row__actions">' +
            '<button type="button" class="btn btn--sm btn--outline edit-achievement-btn" data-student="' +
            escapeHtml(row.student.id) +
            '" data-index="' +
            row.index +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-achievement-btn" data-student="' +
            escapeHtml(row.student.id) +
            '" data-index="' +
            row.index +
            '">Delete</button>' +
            '</div></div>'
          );
        })
        .join('');

      $$('.edit-achievement-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          openAchievementModal(
            btn.getAttribute('data-student'),
            parseInt(btn.getAttribute('data-index'), 10)
          );
        });
      });
      $$('.delete-achievement-btn', container).forEach(function (btn) {
        btn.addEventListener('click', function () {
          deleteAchievement(
            btn.getAttribute('data-student'),
            parseInt(btn.getAttribute('data-index'), 10)
          );
        });
      });
    }

    function openAchievementModal(studentId, achIndex) {
      const form = $('#achievementForm');
      if (form) form.reset();
      populateStudentSelect($('#achievementStudentId'), false);
      editingAchievementRef =
        studentId && achIndex != null && !isNaN(achIndex)
          ? { studentId: studentId, index: achIndex }
          : null;
      $('#achievementModalTitle').textContent = editingAchievementRef
        ? 'Edit Achievement'
        : 'Add Achievement';
      if (editingAchievementRef) {
        const student = getStudents().find(function (s) {
          return s.id === studentId;
        });
        if (student && student.achievements[achIndex]) {
          const a = student.achievements[achIndex];
          $('#achievementStudentId').value = studentId;
          $('#achievementMedal').value = a.medalName;
          if ($('#achievementDescription')) {
            $('#achievementDescription').value = a.description || '';
          }
          $('#achievementEvent').value = a.eventName;
          $('#achievementYear').value = a.year;
          $('#achievementLevel').value = a.level;
          if ($('#achievementImageUrl')) {
            $('#achievementImageUrl').value = a.imageUrl || '';
          }
        }
      } else if (studentId) {
        $('#achievementStudentId').value = studentId;
      }
      $('#achievementModal').classList.add('show');
    }

    function closeAchievementModal() {
      $('#achievementModal').classList.remove('show');
      editingAchievementRef = null;
    }

    function deleteAchievement(studentId, achIndex) {
      if (!confirm('Delete this achievement record?')) return;
      const students = getStudents();
      const idx = students.findIndex(function (s) {
        return s.id === studentId;
      });
      if (idx < 0) return;
      students[idx].achievements = (students[idx].achievements || []).filter(function (_, i) {
        return i !== achIndex;
      });
      saveStudents(students);
      renderAchievementsAdmin();
      showToast('Achievement removed.', 'success');
    }

    function renderBeltExamsAdmin() {
      const settings = getSettings();
      const globalDate = $('#globalBeltExamDate');
      const globalTitle = $('#globalBeltExamTitle');
      if (globalDate) globalDate.value = settings.globalNextBeltExam || '';
      if (globalTitle) globalTitle.value = settings.globalNextBeltExamTitle || '';

      const tbody = $('#beltExamTableBody');
      if (!tbody) return;
      const students = getStudents();
      tbody.innerHTML = students
        .map(function (s) {
          return (
            '<tr>' +
            '<td><strong>' +
            escapeHtml(s.id) +
            '</strong></td>' +
            '<td>' +
            escapeHtml(s.name) +
            '</td>' +
            '<td>' +
            escapeHtml(formatBelt(s.belt)) +
            '</td>' +
            '<td><input type="date" class="form-control belt-exam-input" data-id="' +
            escapeHtml(s.id) +
            '" value="' +
            escapeHtml(s.nextBeltExam || '') +
            '"></td>' +
            '<td>' +
            formatNextBeltExam(s) +
            '</td></tr>'
          );
        })
        .join('');
    }

    function saveBeltExamRow(studentId, dateVal) {
      const students = getStudents();
      const idx = students.findIndex(function (s) {
        return s.id === studentId;
      });
      if (idx < 0) return;
      students[idx].nextBeltExam = dateVal;
      saveStudents(students);
    }

    let editingBranchId = null;

    function openFeesModal(studentId) {
      const student = getStudents().find(function (s) {
        return s.id === studentId;
      });
      if (!student) return;
      $('#feesStudentId').value = student.id;
      $('#feesStudentName').textContent = student.name + ' (' + student.id + ')';
      $('#feesMonthlyAmount').value = student.monthlyFee || 0;
      $('#feesStatus').value = student.fees || 'Pending';
      $('#feesDueDate').value = student.feesDueDate || new Date().toISOString().slice(0, 10);
      $('#feesModal').classList.add('show');
    }

    function closeFeesModal() {
      $('#feesModal').classList.remove('show');
    }

    function openBranchModal(id) {
      editingBranchId = id || null;
      const form = $('#branchForm');
      if (form) form.reset();
      $('#branchModalTitle').textContent = id ? 'Edit Branch' : 'Add Branch';
      if (id) {
        const branch = getBranches().find(function (b) {
          return b.id === id;
        });
        if (branch) {
          $('#branchId').value = branch.id;
          $('#branchName').value = branch.name;
          $('#branchLocation').value = branch.location;
          $('#branchInstructor').value = branch.instructor || '';
          $('#branchTiming').value = branch.timing || '';
        }
      } else {
        $('#branchId').value = generateId('BR', getBranches());
        $('#branchInstructor').value = DEFAULT_INSTRUCTOR_GUIDE;
      }
      $('#branchModal').classList.add('show');
    }

    function closeBranchModal() {
      $('#branchModal').classList.remove('show');
      editingBranchId = null;
    }

    function deleteBranch(id) {
      const branch = getBranches().find(function (b) {
        return b.id === id;
      });
      if (!branch) return;
      const inUse = getStudents().some(function (s) {
        return s.branch === branch.name;
      });
      if (inUse) {
        showToast('Cannot delete — students are enrolled at this branch.', 'error');
        return;
      }
      if (!confirm('Delete branch "' + branch.name + '"?')) return;
      saveBranches(
        getBranches().filter(function (b) {
          return b.id !== id;
        })
      );
      populateBranchSelect($('#formBranch'));
      renderBranchesAdmin();
      renderBranchOverview();
      updateStats();
      showToast('Branch deleted.', 'success');
    }

    function openCertificateModal(studentId, certIndex) {
      const form = $('#certificateForm');
      if (form) form.reset();
      populateStudentSelect($('#certStudentId'), false);
      $('#certificateModalTitle').textContent =
        certIndex != null && !isNaN(certIndex) ? 'Edit Certificate' : 'Issue Certificate';
      $('#certEditStudentId').value = studentId || '';
      $('#certEditIndex').value = certIndex != null && !isNaN(certIndex) ? String(certIndex) : '';
      $('#certIcon').value = '📜';
      $('#certDate').value = new Date().toISOString().slice(0, 10);

      if (studentId && certIndex != null && !isNaN(certIndex)) {
        const student = getStudents().find(function (s) {
          return s.id === studentId;
        });
        if (student && student.certificates[certIndex]) {
          const cert = student.certificates[certIndex];
          $('#certStudentId').value = studentId;
          $('#certTitle').value = cert.title;
          $('#certDate').value = cert.date;
          $('#certType').value = cert.type || 'achievement';
          $('#certIcon').value = cert.icon || '📜';
        }
      } else if (studentId) {
        $('#certStudentId').value = studentId;
      }

      $('#certificateModal').classList.add('show');
    }

    function closeCertificateModal() {
      $('#certificateModal').classList.remove('show');
    }

    function deleteCertificate(studentId, certIndex) {
      if (!confirm('Delete this certificate?')) return;
      const students = getStudents();
      const idx = students.findIndex(function (s) {
        return s.id === studentId;
      });
      if (idx < 0) return;
      students[idx].certificates = (students[idx].certificates || []).filter(function (_, i) {
        return i !== certIndex;
      });
      saveStudents(students);
      renderCertificatesAdmin();
      updateStats();
      showToast('Certificate removed.', 'success');
    }

    function openStudentModal(id) {
      editingStudentId = id || null;
      populateBranchSelect($('#formBranch'));
      populateBeltSelect($('#formBelt'), false);
      if ($('#modalTitle')) $('#modalTitle').textContent = id ? 'Edit Student' : 'Add Student';
      if (studentForm) studentForm.reset();
      populateBranchSelect($('#formBranch'));
      populateBeltSelect($('#formBelt'), false);

      if (id) {
        const student = getStudents().find(function (s) {
          return s.id === id;
        });
        if (student) {
          $('#formId').value = student.id;
          $('#formName').value = student.name;
          $('#formAge').value = student.age;
          $('#formBelt').value = student.belt;
          $('#formBranch').value = student.branch;
          $('#formFees').value = student.fees;
          $('#formMonthlyFee').value = student.monthlyFee || '';
          $('#formFeesDueDate').value = student.feesDueDate || '';
          $('#formPhone').value = student.phone || '';
          $('#formEmail').value = student.email || '';
          $('#formProgram').value = student.program || 'Youth Warriors';
        }
      } else {
        $('#formId').value = generateId('STU', getStudents());
        $('#formFeesDueDate').value = new Date().toISOString().slice(0, 10);
      }

      if (studentModal) studentModal.classList.add('show');
    }

    function closeStudentModal() {
      if (studentModal) studentModal.classList.remove('show');
      editingStudentId = null;
    }

    function openEventModal(id) {
      editingEventId = id || null;
      if ($('#eventModalTitle')) $('#eventModalTitle').textContent = id ? 'Edit Event' : 'Add Event';
      if (eventForm) eventForm.reset();

      if (id) {
        const ev = getEvents().find(function (e) {
          return e.id === id;
        });
        if (ev) {
          $('#eventId').value = ev.id;
          $('#eventTitle').value = ev.title;
          $('#eventType').value = ev.type;
          $('#eventDate').value = ev.date;
          $('#eventTime').value = ev.time || '';
          $('#eventLocation').value = ev.location || '';
          $('#eventDescription').value = ev.description || '';
        }
      } else {
        $('#eventId').value = generateId('EVT', getEvents());
        $('#eventDate').value = new Date().toISOString().slice(0, 10);
      }

      if (eventModal) eventModal.classList.add('show');
    }

    function closeEventModal() {
      if (eventModal) eventModal.classList.remove('show');
      editingEventId = null;
    }

    function deleteStudent(id) {
      if (!confirm('Delete student ' + id + '?')) return;
      saveStudents(
        getStudents().filter(function (s) {
          return s.id !== id;
        })
      );
      renderStudentTable(searchInput ? searchInput.value : '');
      renderAttendanceTable($('#attendanceSearch') ? $('#attendanceSearch').value : '');
      renderFeesOverview();
      renderCertificatesAdmin();
      populateStudentSelect($('#certFilterStudent'), true);
      populateStudentSelect($('#certStudentId'), false);
      logAdminActivity('students', 'Removed student: ' + id);
      refreshAdminDashboard();
      showToast('Student deleted.', 'success');
    }

    function deleteEvent(id) {
      if (!confirm('Delete this event?')) return;
      saveEvents(
        getEvents().filter(function (e) {
          return e.id !== id;
        })
      );
      renderEventsAdmin();
      updateStats();
      showToast('Event deleted.', 'success');
    }

    if ($('#addStudentBtn')) {
      $('#addStudentBtn').addEventListener('click', function () {
        openStudentModal(null);
      });
    }
    if ($('#addEventBtn')) {
      $('#addEventBtn').addEventListener('click', function () {
        openEventModal(null);
      });
    }
    if ($('#closeModal')) $('#closeModal').addEventListener('click', closeStudentModal);
    if ($('#cancelModal')) $('#cancelModal').addEventListener('click', closeStudentModal);
    if ($('#closeEventModal')) $('#closeEventModal').addEventListener('click', closeEventModal);
    if ($('#cancelEventModal')) $('#cancelEventModal').addEventListener('click', closeEventModal);

    if (studentModal) {
      studentModal.addEventListener('click', function (e) {
        if (e.target === studentModal) closeStudentModal();
      });
    }
    if (eventModal) {
      eventModal.addEventListener('click', function (e) {
        if (e.target === eventModal) closeEventModal();
      });
    }

    if (studentForm) {
      studentForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const existingRow = getStudents().find(function (s) {
          return s.id === $('#formId').value.trim();
        });
        const student = {
          id: $('#formId').value.trim(),
          name: $('#formName').value.trim(),
          age: parseInt($('#formAge').value, 10) || 0,
          belt: $('#formBelt').value,
          branch: $('#formBranch').value,
          fees: $('#formFees').value,
          monthlyFee: parseFloat($('#formMonthlyFee').value) || 0,
          feesDueDate: $('#formFeesDueDate').value,
          phone: $('#formPhone').value.trim(),
          email: $('#formEmail').value.trim(),
          program: $('#formProgram').value,
          instructor: existingRow ? existingRow.instructor : DEFAULT_INSTRUCTOR_GUIDE,
          attendancePercent: existingRow ? existingRow.attendancePercent : 92,
          attendancePresent: existingRow ? existingRow.attendancePresent || 0 : 0,
          attendanceAbsent: existingRow ? existingRow.attendanceAbsent || 0 : 0,
          performance: existingRow ? existingRow.performance : 'Good',
          nextBeltExam: existingRow ? existingRow.nextBeltExam : '',
          profileImage: existingRow ? existingRow.profileImage : PROFILE_IMAGE,
          memberSince: existingRow ? existingRow.memberSince : '2024',
          certificates: existingRow ? existingRow.certificates || [] : [],
          feedback: existingRow ? existingRow.feedback || [] : [],
          achievements: existingRow ? existingRow.achievements || [] : []
        };

        if (!student.name || !student.id) {
          showToast('Name and ID are required.', 'error');
          return;
        }

        let students = getStudents();
        const idx = students.findIndex(function (s) {
          return s.id === student.id;
        });

        if (editingStudentId) {
          if (idx >= 0) {
            student.attendancePresent = students[idx].attendancePresent || 0;
            student.attendanceAbsent = students[idx].attendanceAbsent || 0;
            student.attendancePercent = students[idx].attendancePercent;
            student.certificates = students[idx].certificates || [];
            student.feedback = students[idx].feedback || [];
            student.instructor = students[idx].instructor || DEFAULT_INSTRUCTOR_GUIDE;
            student.performance = students[idx].performance || 'Good';
            student.nextBeltExam = students[idx].nextBeltExam || '';
            student.profileImage = students[idx].profileImage || PROFILE_IMAGE;
            student.memberSince = students[idx].memberSince || '2024';
            student.achievements = students[idx].achievements || [];
            students[idx] = student;
          }
        } else {
          if (idx >= 0) {
            showToast('Student ID already exists.', 'error');
            return;
          }
          student.memberSince = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
          student.attendancePresent = 0;
          student.attendanceAbsent = 0;
          students.push(student);
        }

        saveStudents(students);
        closeStudentModal();
        renderStudentTable(searchInput ? searchInput.value : '');
        renderAttendanceTable($('#attendanceSearch') ? $('#attendanceSearch').value : '');
        renderFeesOverview();
        renderCertificatesAdmin();
        logAdminActivity(
          'students',
          (editingStudentId ? 'Updated' : 'Enrolled') + ' student: ' + student.name + ' (' + student.belt + ')'
        );
        refreshAdminDashboard();
        showToast(editingStudentId ? 'Student updated.' : 'Student added.', 'success');
      });
    }

    if (eventForm) {
      eventForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const ev = {
          id: $('#eventId').value.trim(),
          title: $('#eventTitle').value.trim(),
          type: $('#eventType').value,
          date: $('#eventDate').value,
          time: $('#eventTime').value.trim(),
          location: $('#eventLocation').value.trim(),
          description: $('#eventDescription').value.trim()
        };

        if (!ev.title || !ev.date) {
          showToast('Event title and date are required.', 'error');
          return;
        }

        let events = getEvents();
        const idx = events.findIndex(function (x) {
          return x.id === ev.id;
        });

        if (editingEventId) {
          if (idx >= 0) events[idx] = ev;
        } else {
          if (idx >= 0) {
            showToast('Event ID already exists.', 'error');
            return;
          }
          events.push(ev);
        }

        saveEvents(events);
        closeEventModal();
        renderEventsAdmin();
        updateStats();
        showToast(editingEventId ? 'Event updated.' : 'Event added.', 'success');
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        renderStudentTable(searchInput.value);
      });
    }

    const attSearch = $('#attendanceSearch');
    if (attSearch) {
      attSearch.addEventListener('input', function () {
        renderAttendanceTable(attSearch.value);
      });
    }

    const feesModal = $('#feesModal');
    const feesForm = $('#feesForm');
    if ($('#closeFeesModal')) $('#closeFeesModal').addEventListener('click', closeFeesModal);
    if ($('#cancelFeesModal')) $('#cancelFeesModal').addEventListener('click', closeFeesModal);
    if (feesModal) {
      feesModal.addEventListener('click', function (e) {
        if (e.target === feesModal) closeFeesModal();
      });
    }
    if (feesForm) {
      feesForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const id = $('#feesStudentId').value;
        const students = getStudents();
        const idx = students.findIndex(function (s) {
          return s.id === id;
        });
        if (idx < 0) return;
        students[idx].monthlyFee = parseFloat($('#feesMonthlyAmount').value) || 0;
        students[idx].fees = $('#feesStatus').value;
        students[idx].feesDueDate = $('#feesDueDate').value;
        saveStudents(students);
        closeFeesModal();
        renderFeesOverview();
        renderStudentTable(searchInput ? searchInput.value : '');
        updateStats();
        showToast('Fees updated for ' + students[idx].name + '.', 'success');
      });
    }

    const branchModal = $('#branchModal');
    const branchForm = $('#branchForm');
    if ($('#addBranchBtn')) {
      $('#addBranchBtn').addEventListener('click', function () {
        openBranchModal(null);
      });
    }
    if ($('#closeBranchModal')) $('#closeBranchModal').addEventListener('click', closeBranchModal);
    if ($('#cancelBranchModal')) $('#cancelBranchModal').addEventListener('click', closeBranchModal);
    if (branchModal) {
      branchModal.addEventListener('click', function (e) {
        if (e.target === branchModal) closeBranchModal();
      });
    }
    if (branchForm) {
      branchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const branch = {
          id: $('#branchId').value.trim(),
          name: $('#branchName').value.trim(),
          location: $('#branchLocation').value.trim(),
          instructor: $('#branchInstructor').value.trim() || DEFAULT_INSTRUCTOR_GUIDE,
          timing: $('#branchTiming').value.trim()
        };
        if (!branch.name || !branch.location) {
          showToast('Branch name and location are required.', 'error');
          return;
        }
        let branches = getBranches();
        const idx = branches.findIndex(function (b) {
          return b.id === branch.id;
        });
        if (editingBranchId) {
          if (idx >= 0) branches[idx] = branch;
        } else {
          if (idx >= 0) {
            showToast('Branch ID already exists.', 'error');
            return;
          }
          branches.push(branch);
        }
        saveBranches(branches);
        populateBranchSelect($('#formBranch'));
        closeBranchModal();
        renderBranchesAdmin();
        renderBranchOverview();
        updateStats();
        showToast(editingBranchId ? 'Branch updated.' : 'Branch added.', 'success');
      });
    }

    const certificateModal = $('#certificateModal');
    const certificateForm = $('#certificateForm');
    if ($('#addCertificateBtn')) {
      $('#addCertificateBtn').addEventListener('click', function () {
        openCertificateModal(null, null);
      });
    }
    if ($('#closeCertificateModal')) {
      $('#closeCertificateModal').addEventListener('click', closeCertificateModal);
    }
    if ($('#cancelCertificateModal')) {
      $('#cancelCertificateModal').addEventListener('click', closeCertificateModal);
    }
    if (certificateModal) {
      certificateModal.addEventListener('click', function (e) {
        if (e.target === certificateModal) closeCertificateModal();
      });
    }
    if (certificateForm) {
      certificateForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const studentId = $('#certStudentId').value;
        const title = $('#certTitle').value.trim();
        const date = $('#certDate').value;
        if (!studentId || !title || !date) {
          showToast('Student, title, and date are required.', 'error');
          return;
        }
        const students = getStudents();
        const sIdx = students.findIndex(function (s) {
          return s.id === studentId;
        });
        if (sIdx < 0) return;
        const cert = {
          id: generateId('CERT', students[sIdx].certificates || []),
          title: title,
          type: $('#certType').value,
          date: date,
          icon: $('#certIcon').value.trim() || '📜'
        };
        const editIdx = $('#certEditIndex').value;
        if (editIdx !== '' && !isNaN(parseInt(editIdx, 10))) {
          const i = parseInt(editIdx, 10);
          cert.id = students[sIdx].certificates[i].id || cert.id;
          students[sIdx].certificates[i] = cert;
        } else {
          students[sIdx].certificates = students[sIdx].certificates || [];
          students[sIdx].certificates.push(cert);
        }
        saveStudents(students);
        closeCertificateModal();
        renderCertificatesAdmin();
        updateStats();
        showToast('Certificate saved.', 'success');
      });
    }

    if ($('#certFilterStudent')) {
      populateStudentSelect($('#certFilterStudent'), true);
      $('#certFilterStudent').addEventListener('change', renderCertificatesAdmin);
    }

    const galleryModal = $('#galleryModal');
    const galleryForm = $('#galleryForm');
    if ($('#addGalleryBtn')) {
      $('#addGalleryBtn').addEventListener('click', function () {
        openGalleryModal(null);
      });
    }
    if ($('#closeGalleryModal')) $('#closeGalleryModal').addEventListener('click', closeGalleryModal);
    if ($('#cancelGalleryModal')) $('#cancelGalleryModal').addEventListener('click', closeGalleryModal);
    if (galleryModal) {
      galleryModal.addEventListener('click', function (e) {
        if (e.target === galleryModal) closeGalleryModal();
      });
    }
    if (galleryForm) {
      galleryForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const item = {
          id: $('#galleryId').value.trim(),
          title: $('#galleryTitle').value.trim(),
          imageUrl: $('#galleryImageUrl').value.trim(),
          featured: $('#galleryFeatured').checked,
          category:
            normalizeGalleryCategory($('#galleryCategory') ? $('#galleryCategory').value : '') ||
            'training'
        };
        if (!item.title || !item.imageUrl) {
          showToast('Title and image are required.', 'error');
          return;
        }
        let items = getGallery();
        const idx = items.findIndex(function (g) {
          return g.id === item.id;
        });
        if (editingGalleryId) {
          if (idx >= 0) items[idx] = item;
        } else {
          if (idx >= 0) {
            showToast('Gallery ID exists.', 'error');
            return;
          }
          items.push(item);
        }
        saveGallery(items);
        closeGalleryModal();
        renderGalleryAdmin();
        logAdminActivity('gallery', (editingGalleryId ? 'Updated' : 'Added') + ' gallery: ' + item.title);
        refreshAdminDashboard();
        showToast('Gallery saved. Homepage updates automatically.', 'success');
      });
    }

    const achievementModal = $('#achievementModal');
    const achievementForm = $('#achievementForm');
    if ($('#addAchievementBtn')) {
      $('#addAchievementBtn').addEventListener('click', function () {
        openAchievementModal(null, null);
      });
    }
    if ($('#addAwardBtn')) {
      $('#addAwardBtn').addEventListener('click', function () {
        openAchievementModal(null, null);
      });
    }
    if ($('#clearActivityLogBtn')) {
      $('#clearActivityLogBtn').addEventListener('click', function () {
        if (!confirm('Clear all recent activity history?')) return;
        writeJsonStorage(STORAGE_KEYS.activityLog, []);
        logAdminActivity('dashboard', 'Activity log cleared');
        renderAdminRecentActivities();
      });
    }
    if ($('#closeAchievementModal')) {
      $('#closeAchievementModal').addEventListener('click', closeAchievementModal);
    }
    if ($('#cancelAchievementModal')) {
      $('#cancelAchievementModal').addEventListener('click', closeAchievementModal);
    }
    if (achievementModal) {
      achievementModal.addEventListener('click', function (e) {
        if (e.target === achievementModal) closeAchievementModal();
      });
    }
    if (achievementForm) {
      achievementForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const studentId = $('#achievementStudentId').value;
        const medalName = $('#achievementMedal').value.trim();
        const eventName = $('#achievementEvent').value.trim();
        const year = $('#achievementYear').value.trim();
        const level = $('#achievementLevel').value.trim();
        if (!studentId || !medalName || !year || !level) {
          showToast('Student, award title, year, and level are required.', 'error');
          return;
        }
        const students = getStudents();
        const sIdx = students.findIndex(function (s) {
          return s.id === studentId;
        });
        if (sIdx < 0) return;
        const achDesc = $('#achievementDescription') ? $('#achievementDescription').value.trim() : '';
        const achImg = $('#achievementImageUrl') ? $('#achievementImageUrl').value.trim() : '';
        const ach = {
          id: generateId('ACH', students[sIdx].achievements || []),
          medalName: medalName,
          description: achDesc || eventName,
          eventName: eventName,
          year: year,
          level: level,
          imageUrl: achImg
        };
        students[sIdx].achievements = students[sIdx].achievements || [];
        if (editingAchievementRef) {
          ach.id = students[sIdx].achievements[editingAchievementRef.index].id || ach.id;
          students[sIdx].achievements[editingAchievementRef.index] = ach;
        } else {
          students[sIdx].achievements.push(ach);
        }
        saveStudents(students);
        closeAchievementModal();
        renderAchievementsAdmin();
        logAdminActivity(
          'awards',
          (editingAchievementRef ? 'Updated' : 'Added') +
            ' award for ' +
            students[sIdx].name +
            ': ' +
            medalName
        );
        refreshAdminDashboard();
        showToast('Achievement saved.', 'success');
      });
    }
    if ($('#achievementFilterStudent')) {
      populateStudentSelect($('#achievementFilterStudent'), true);
      $('#achievementFilterStudent').addEventListener('change', renderAchievementsAdmin);
    }

    if ($('#enquiryFilterStatus')) {
      $('#enquiryFilterStatus').addEventListener('change', renderEnquiriesAdmin);
    }
    if ($('#admissionSearch')) {
      $('#admissionSearch').addEventListener('input', renderEnquiriesAdmin);
    }
    initAdmissionReviewModal();

    if ($('#saveGlobalBeltExamBtn')) {
      $('#saveGlobalBeltExamBtn').addEventListener('click', function () {
        const settings = getSettings();
        settings.globalNextBeltExam = $('#globalBeltExamDate').value;
        settings.globalNextBeltExamTitle = $('#globalBeltExamTitle').value.trim();
        saveSettings(settings);
        renderBeltExamsAdmin();
        showToast('Global belt exam settings saved.', 'success');
      });
    }
    if ($('#applyGlobalBeltExamBtn')) {
      $('#applyGlobalBeltExamBtn').addEventListener('click', function () {
        const date = $('#globalBeltExamDate').value;
        if (!date) {
          showToast('Set a global exam date first.', 'error');
          return;
        }
        const students = getStudents();
        students.forEach(function (s) {
          s.nextBeltExam = date;
        });
        saveStudents(students);
        renderBeltExamsAdmin();
        showToast('Global exam date applied to all students.', 'success');
      });
    }
    if ($('#saveAllBeltExamsBtn')) {
      $('#saveAllBeltExamsBtn').addEventListener('click', function () {
        $$('.belt-exam-input').forEach(function (input) {
          saveBeltExamRow(input.getAttribute('data-id'), input.value);
        });
        renderBeltExamsAdmin();
        showToast('All student belt exam dates saved.', 'success');
      });
    }

    populateBranchSelect($('#formBranch'));
    populateBeltSelect($('#formBelt'), false);
    populateStudentSelect($('#certStudentId'), false);
    populateStudentSelect($('#achievementStudentId'), false);

    $$('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showSection(btn.getAttribute('data-goto'), btn.getAttribute('data-open'));
      });
    });
    const manageBtn = $('#overviewManageEvents');
    if (manageBtn) {
      manageBtn.addEventListener('click', function () {
        showSection('events');
      });
    }

    refreshAdminDashboard();
    renderControlModules();
    renderStudentTable();
    renderAttendanceTable();
    renderEventsAdmin();
    renderFeesOverview();
    renderBranchesAdmin();
    renderCertificatesAdmin();
    renderEnquiriesAdmin();
    renderGalleryAdmin();
    renderAchievementsAdmin();
    renderBeltExamsAdmin();
    if ($('#adminAchievementQuickForm')) {
      $('#adminAchievementQuickForm').addEventListener('submit', saveAdminQuickAchievement);
    }
    if ($('#achievementQuickStudent')) {
      populateStudentSelect($('#achievementQuickStudent'), true);
    }

    const refreshLocations = initAdminLocations();
    const refreshMasters = initAdminMasters();
    initAdminHomeStats();
    const refreshBelts = initAdminBelts();
    const refreshCertificatesCms = initAdminCertificatesCms();
    renderAdminCatalogAchievements();

    window.__jskAdminRefresh = function (scope) {
      if (scopeMatches(scope, CMS_SCOPE.stats)) {
        loadCmsStatsForm();
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
      }
      if (scopeMatches(scope, CMS_SCOPE.locations) && refreshLocations) {
        refreshLocations();
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
      }
      if (scopeMatches(scope, CMS_SCOPE.masters) && refreshMasters) {
        refreshMasters();
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
      }
      if (scopeMatches(scope, CMS_SCOPE.belts) && refreshBelts) {
        refreshBelts();
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
      }
      if (scopeMatches(scope, CMS_SCOPE.achievements)) {
        if (refreshCertificatesCms) refreshCertificatesCms();
        renderAdminCatalogAchievements();
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
      }
      if (scopeMatches(scope, CMS_SCOPE.students)) {
        renderStudentTable(searchInput ? searchInput.value : '');
        renderAttendanceTable();
        renderFeesOverview();
        renderCertificatesAdmin();
        renderAchievementsAdmin();
        renderBeltExamsAdmin();
        refreshAdminDashboard();
      }
      if (scopeMatches(scope, CMS_SCOPE.gallery)) {
        renderGalleryAdmin();
        refreshAdminDashboard();
      }
      if (scopeMatches(scope, CMS_SCOPE.events)) renderEventsAdmin();
      if (scopeMatches(scope, CMS_SCOPE.branches)) renderBranchesAdmin();
      if (scopeMatches(scope, CMS_SCOPE.admissions)) {
        renderEnquiriesAdmin();
        refreshAdminDashboard();
      }
    };
  }

  function initAdminLocations() {
    const listEl = $('#adminLocationsList');
    const form = $('#locationAdminForm');
    if (!listEl) return function () {};

    function render() {
      const locations = getTrainingLocations();
      listEl.innerHTML = locations
        .map(function (loc) {
          return (
            '<div class="admin-cert-row">' +
            '<div class="admin-cert-row__body"><strong>' +
            escapeHtml(loc.name + ', ' + loc.district) +
            '</strong><p class="text-muted">' +
            escapeHtml(loc.pincode) +
            ' · ' +
            escapeHtml(loc.timing) +
            '</p></div>' +
            '<button type="button" class="btn btn--sm btn--outline edit-loc-btn" data-id="' +
            escapeHtml(loc.id) +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-loc-btn" data-id="' +
            escapeHtml(loc.id) +
            '">Delete</button></div>'
          );
        })
        .join('');

      $$('.edit-loc-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const loc = getLocationById(btn.getAttribute('data-id'));
          if (!loc) return;
          $('#locationId').value = loc.id;
          $('#locationName').value = loc.name;
          $('#locationDistrict').value = loc.district;
          $('#locationPincode').value = loc.pincode;
          $('#locationAddress').value = loc.address;
          $('#locationTiming').value = loc.timing;
          $('#locationInstructors').value = (loc.instructors || []).join(', ');
          $('#locationMasters').value = (loc.masterList || []).join(', ');
          $('#locationStudentCount').value = loc.studentCount || 0;
          $('#locationLat').value = loc.lat || '';
          $('#locationLng').value = loc.lng || '';
          if ($('#locationPhone')) $('#locationPhone').value = loc.phone || SITE_CONTACT.phone;
          if ($('#locationEmail')) $('#locationEmail').value = loc.email || SITE_CONTACT.email;
        });
      });
      $$('.delete-loc-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!confirm('Delete this training location?')) return;
          saveTrainingLocations(
            getTrainingLocations().filter(function (l) {
              return l.id !== btn.getAttribute('data-id');
            })
          );
          render();
          showToast('Location deleted. Public site updated.', 'success');
        });
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const id = $('#locationId').value.trim() || generateId('LOC', getTrainingLocations());
        const loc = {
          id: id,
          name: $('#locationName').value.trim(),
          district: $('#locationDistrict').value.trim(),
          pincode: $('#locationPincode').value.trim(),
          address: $('#locationAddress').value.trim(),
          timing: $('#locationTiming').value.trim(),
          instructors: $('#locationInstructors')
            .value.split(',')
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean),
          masterList: $('#locationMasters')
            .value.split(',')
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean),
          studentCount: parseInt($('#locationStudentCount').value, 10) || 0,
          phone: $('#locationPhone') ? $('#locationPhone').value.trim() : SITE_CONTACT.phone,
          email: $('#locationEmail') ? $('#locationEmail').value.trim() : SITE_CONTACT.email,
          lat: parseFloat($('#locationLat').value) || 11.2194,
          lng: parseFloat($('#locationLng').value) || 78.1672
        };
        const list = getTrainingLocations();
        const idx = list.findIndex(function (l) {
          return l.id === id;
        });
        if (idx >= 0) list[idx] = loc;
        else list.push(loc);
        saveTrainingLocations(list);
        form.reset();
        $('#locationId').value = '';
        render();
        logAdminActivity('branches', 'Branch saved: ' + loc.name + ', ' + loc.district);
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
        showToast('Location saved. Map & public site update automatically.', 'success');
      });
    }
    if ($('#resetLocationFormBtn')) {
      $('#resetLocationFormBtn').addEventListener('click', function () {
        if (form) form.reset();
        $('#locationId').value = '';
      });
    }
    render();
    return render;
  }

  function initAdminMasters() {
    const listEl = $('#adminMastersList');
    const form = $('#masterAdminForm');
    if (!listEl) return function () {};

    function render() {
      listEl.innerHTML = getKarateMasters()
        .map(function (m) {
          return (
            '<div class="admin-cert-row">' +
            '<div class="admin-cert-row__icon">🥋</div>' +
            '<div class="admin-cert-row__body"><strong>' +
            escapeHtml(m.name) +
            '</strong><p class="text-muted">' +
            escapeHtml(m.belt) +
            ' · ' +
            escapeHtml(m.role) +
            '</p></div>' +
            '<button type="button" class="btn btn--sm btn--outline edit-master-btn" data-id="' +
            escapeHtml(m.id) +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-master-btn" data-id="' +
            escapeHtml(m.id) +
            '">Delete</button></div>'
          );
        })
        .join('');

      $$('.edit-master-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const m = getKarateMasters().find(function (x) {
            return x.id === btn.getAttribute('data-id');
          });
          if (!m) return;
          $('#masterId').value = m.id;
          $('#masterName').value = m.name;
          $('#masterBelt').value = m.belt;
          $('#masterRole').value = m.role;
          $('#masterLocation').value = m.location;
          $('#masterImage').value = m.image || '';
        });
      });
      $$('.delete-master-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!confirm('Delete this master card?')) return;
          const removed = getKarateMasters().find(function (m) {
            return m.id === btn.getAttribute('data-id');
          });
          saveKarateMasters(
            getKarateMasters().filter(function (m) {
              return m.id !== btn.getAttribute('data-id');
            })
          );
          render();
          logAdminActivity('masters', 'Removed master: ' + (removed ? removed.name : 'Unknown'));
          if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
          showToast('Master removed.', 'success');
        });
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const id = $('#masterId').value.trim() || generateId('MST', getKarateMasters());
        const list = getKarateMasters();
        const prev = list.find(function (m) {
          return m.id === id;
        });
        const master = {
          id: id,
          name: $('#masterName').value.trim(),
          belt: $('#masterBelt').value.trim(),
          role: $('#masterRole').value.trim(),
          location: $('#masterLocation').value.trim(),
          image: $('#masterImage').value.trim() || 'master_group.jpg',
          featured: prev ? prev.featured !== false : false,
          badgeTier: prev ? prev.badgeTier : '',
          achievements: prev && Array.isArray(prev.achievements) ? prev.achievements : []
        };
        const idx = list.findIndex(function (m) {
          return m.id === id;
        });
        if (idx >= 0) list[idx] = master;
        else list.push(master);
        saveKarateMasters(list);
        form.reset();
        $('#masterId').value = '';
        render();
        logAdminActivity('masters', 'Master saved: ' + master.name);
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
        showToast('Master card saved. Homepage masters section updated.', 'success');
      });
    }
    if ($('#resetMasterFormBtn')) {
      $('#resetMasterFormBtn').addEventListener('click', function () {
        if (form) form.reset();
        $('#masterId').value = '';
      });
    }
    render();
    return render;
  }

  function upsertHomepageStat(stats, id, value, suffix, label) {
    const idx = stats.findIndex(function (s) {
      return s.id === id;
    });
    const row = {
      id: id,
      value: parseInt(value, 10) || 0,
      suffix: suffix != null ? String(suffix) : '',
      label: label || id
    };
    if (idx >= 0) stats[idx] = Object.assign({}, stats[idx], row);
    else stats.push(row);
    return stats;
  }

  function loadCmsStatsForm() {
    const stats = getHomepageStats();
    const fields = ['students', 'medals', 'branches', 'satisfaction'];
    fields.forEach(function (id) {
      const s = stats.find(function (x) {
        return x.id === id;
      });
      const input = $('#cms_stat_' + id);
      if (input) input.value = s ? s.value : '';
      const suffixEl = $('#cms_suffix_' + id);
      if (suffixEl) suffixEl.value = s && s.suffix != null ? s.suffix : id === 'satisfaction' ? '%' : id === 'students' ? '+' : '';
    });
    const preview = $('#cmsStatsPreview');
    if (preview) {
      preview.innerHTML = fields
        .map(function (id) {
          const s = stats.find(function (x) {
            return x.id === id;
          });
          if (!s) return '';
          return (
            '<span class="badge badge--gold">' +
            escapeHtml(s.label) +
            ': <strong>' +
            s.value +
            escapeHtml(s.suffix || '') +
            '</strong></span>'
          );
        })
        .join(' ');
    }
  }

  function initAdminHomeStats() {
    const form = $('#cmsStatsForm') || $('#homepageStatsForm');
    if (!form) return;

    loadCmsStatsForm();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let stats = getHomepageStats().slice();
      upsertHomepageStat(
        stats,
        'students',
        $('#cms_stat_students') ? $('#cms_stat_students').value : 2500,
        $('#cms_suffix_students') ? $('#cms_suffix_students').value : '+',
        'Students Trained'
      );
      upsertHomepageStat(
        stats,
        'medals',
        $('#cms_stat_medals') ? $('#cms_stat_medals').value : 48,
        $('#cms_suffix_medals') ? $('#cms_suffix_medals').value : '',
        'Tournament Medals'
      );
      upsertHomepageStat(
        stats,
        'branches',
        $('#cms_stat_branches') ? $('#cms_stat_branches').value : 3,
        $('#cms_suffix_branches') ? $('#cms_suffix_branches').value : '',
        'Academy Branches'
      );
      upsertHomepageStat(
        stats,
        'satisfaction',
        $('#cms_stat_satisfaction') ? $('#cms_stat_satisfaction').value : 98,
        $('#cms_suffix_satisfaction') ? $('#cms_suffix_satisfaction').value : '%',
        'Parent Satisfaction'
      );
      const yearsRow = stats.find(function (s) {
        return s.id === 'years';
      });
      if (!yearsRow) {
        stats.push({ id: 'years', value: 15, suffix: '+', label: 'Years Excellence' });
      }
      saveHomepageStats(stats);
      loadCmsStatsForm();
      logAdminActivity('dashboard', 'Site statistics updated (students, medals, branches)');
      if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
      showToast('Site statistics saved. Homepage & hero update automatically.', 'success');
    });

    const syncBranchesBtn = $('#cmsSyncBranchesBtn');
    if (syncBranchesBtn) {
      syncBranchesBtn.addEventListener('click', function () {
        const count = getTrainingLocations().length;
        const input = $('#cms_stat_branches');
        if (input) input.value = count;
        showToast('Branch count set to ' + count + ' (from training locations). Click Save to apply.', 'success');
      });
    }

    const legacyForm = $('#homepageStatsForm');
    if (legacyForm && legacyForm !== form) {
      const stats = getHomepageStats();
      stats.forEach(function (s) {
        const el = $('#stat_' + s.id);
        if (el) el.value = s.value;
        const suf = $('#suffix_' + s.id);
        if (suf) suf.value = s.suffix || '';
        const lab = $('#label_' + s.id);
        if (lab) lab.value = s.label;
      });
      legacyForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const updated = getHomepageStats().map(function (s) {
          return {
            id: s.id,
            value: parseInt($('#stat_' + s.id).value, 10) || 0,
            suffix: $('#suffix_' + s.id).value.trim(),
            label: $('#label_' + s.id).value.trim()
          };
        });
        saveHomepageStats(updated);
        loadCmsStatsForm();
        showToast('Homepage statistics saved.', 'success');
      });
    }
  }

  function ensureFullAchievementCatalog() {
    if (getAchievementCatalogFull()) return;
    saveAchievementCatalogFull(getAchievementCatalog());
  }

  function initAdminBelts() {
    const listEl = $('#adminBeltsList');
    const form = $('#beltCmsForm');
    if (!listEl) return;

    function render() {
      listEl.innerHTML = getHomeBelts()
        .map(function (b, index) {
          return (
            '<div class="admin-cert-row">' +
            '<div class="admin-cert-row__icon">' +
            escapeHtml(b.letter) +
            '</div>' +
            '<div class="admin-cert-row__body"><strong>' +
            escapeHtml(b.label) +
            '</strong><p class="text-muted">Key: ' +
            escapeHtml(b.key) +
            ' · Order #' +
            (index + 1) +
            '</p></div>' +
            '<button type="button" class="btn btn--sm btn--outline edit-belt-btn" data-key="' +
            escapeHtml(b.key) +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-belt-btn" data-key="' +
            escapeHtml(b.key) +
            '">Delete</button></div>'
          );
        })
        .join('');

      $$('.edit-belt-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const belt = getHomeBelts().find(function (b) {
            return b.key === btn.getAttribute('data-key');
          });
          if (!belt || !form) return;
          $('#beltEditKey').value = belt.key;
          $('#beltKey').value = belt.key;
          $('#beltLabel').value = belt.label;
          $('#beltLetter').value = belt.letter;
          $('#beltStepClass').value = belt.stepClass || '';
        });
      });

      $$('.delete-belt-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const key = btn.getAttribute('data-key');
          if (!confirm('Remove belt "' + key + '" from homepage hierarchy?')) return;
          const next = getHomeBelts().filter(function (b) {
            return b.key !== key;
          });
          if (next.length < 2) {
            showToast('Keep at least two belt steps.', 'error');
            return;
          }
          saveHomeBelts(next);
          render();
          showToast('Belt step removed. Homepage belt section updated.', 'success');
        });
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const editKey = $('#beltEditKey').value.trim();
        const key = $('#beltKey').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
        const label = $('#beltLabel').value.trim();
        if (!key || !label) {
          showToast('Belt key and label are required.', 'error');
          return;
        }
        const letter = $('#beltLetter').value.trim() || label.charAt(0);
        const stepClass =
          $('#beltStepClass').value.trim() ||
          'belt-step--' + key.replace(/-dan$/, '-black').replace(/[^a-z]/g, '');
        const belt = { key: key, label: label, letter: letter, stepClass: stepClass };
        const list = getHomeBelts();
        const idx = list.findIndex(function (b) {
          return b.key === (editKey || key);
        });
        if (editKey && editKey !== key) {
          const dup = list.some(function (b) {
            return b.key === key;
          });
          if (dup) {
            showToast('Belt key already exists.', 'error');
            return;
          }
          if (idx >= 0) list.splice(idx, 1);
          list.push(belt);
        } else if (idx >= 0) list[idx] = belt;
        else list.push(belt);
        saveHomeBelts(list);
        form.reset();
        $('#beltEditKey').value = '';
        render();
        logAdminActivity('belts', 'Belt step saved: ' + label);
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
        showToast('Belt hierarchy saved.', 'success');
      });
    }

    if ($('#resetBeltFormBtn')) {
      $('#resetBeltFormBtn').addEventListener('click', function () {
        if (form) form.reset();
        $('#beltEditKey').value = '';
      });
    }

    if ($('#resetBeltsDefaultBtn')) {
      $('#resetBeltsDefaultBtn').addEventListener('click', function () {
        if (!confirm('Reset belt hierarchy to academy defaults?')) return;
        saveHomeBelts(DEFAULT_HOME_BELTS.map(function (b) {
          return Object.assign({}, b);
        }));
        render();
        showToast('Default belt hierarchy restored.', 'success');
      });
    }

    render();
    return render;
  }

  function initAdminCertificatesCms() {
    const listEl = $('#adminCertificatesCmsList');
    const form = $('#certificateCmsForm');
    if (!listEl) return;

    function fillForm(a) {
      if (!form || !a) return;
      $('#certCmsEditSlug').value = a.slug || '';
      $('#certCmsSlug').value = a.slug || '';
      $('#certCmsTitle').value = a.title || '';
      $('#certCmsYear').value = a.year || '';
      $('#certCmsLevel').value = a.level || a.tag || '';
      $('#certCmsOrg').value = a.organization || '';
      $('#certCmsDescription').value = a.description || '';
      $('#certCmsImage').value = a.image || '';
      $('#certCmsSkills').value = (a.skills || []).join(', ');
    }

    function render() {
      const catalog = getAchievementCatalog();
      if (!catalog.length) {
        listEl.innerHTML = '<p class="empty-state">No certificates in catalog.</p>';
        return;
      }
      listEl.innerHTML = catalog
        .map(function (a) {
          return (
            '<div class="admin-cert-row">' +
            '<div class="admin-cert-row__icon">📜</div>' +
            '<div class="admin-cert-row__body"><strong>' +
            escapeHtml(a.title) +
            '</strong><p class="text-muted">' +
            escapeHtml(a.year) +
            ' · ' +
            escapeHtml(a.level || a.tag) +
            ' · ' +
            escapeHtml(a.image || '') +
            '</p></div>' +
            '<button type="button" class="btn btn--sm btn--outline edit-cert-cms-btn" data-slug="' +
            escapeHtml(a.slug) +
            '">Edit</button> ' +
            '<button type="button" class="btn btn--sm btn--danger delete-cert-cms-btn" data-slug="' +
            escapeHtml(a.slug) +
            '">Delete</button></div>'
          );
        })
        .join('');

      $$('.edit-cert-cms-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const a = getAchievementBySlug(btn.getAttribute('data-slug'));
          fillForm(a);
        });
      });

      $$('.delete-cert-cms-btn', listEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          const slug = btn.getAttribute('data-slug');
          if (!confirm('Delete certificate "' + slug + '" from site gallery?')) return;
          ensureFullAchievementCatalog();
          const next = getAchievementCatalog().filter(function (a) {
            return a.slug !== slug;
          });
          saveAchievementCatalogFull(next);
          render();
          showToast('Certificate removed from public site.', 'success');
        });
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        ensureFullAchievementCatalog();
        const editSlug = $('#certCmsEditSlug').value.trim();
        const title = $('#certCmsTitle').value.trim();
        const year = $('#certCmsYear').value.trim();
        const level = $('#certCmsLevel').value.trim();
        if (!title || !year || !level) {
          showToast('Title, year, and level are required.', 'error');
          return;
        }
        const slug =
          $('#certCmsSlug').value.trim() ||
          slugifyTitle(title) + '-' + year;
        const skillsRaw = $('#certCmsSkills').value.trim();
        const entry = {
          slug: slug,
          title: title,
          year: year,
          level: level,
          tag: level,
          organization: $('#certCmsOrg').value.trim(),
          description: $('#certCmsDescription').value.trim(),
          image: $('#certCmsImage').value.trim(),
          skills: skillsRaw
            ? skillsRaw.split(',').map(function (s) {
                return s.trim();
              })
            : []
        };
        let catalog = getAchievementCatalog().slice();
        const idx = catalog.findIndex(function (a) {
          return a.slug === (editSlug || slug);
        });
        if (editSlug && editSlug !== slug) {
          catalog = catalog.filter(function (a) {
            return a.slug !== editSlug;
          });
        }
        const dupIdx = catalog.findIndex(function (a) {
          return a.slug === slug;
        });
        if (dupIdx >= 0) catalog[dupIdx] = entry;
        else catalog.push(entry);
        saveAchievementCatalogFull(catalog);
        form.reset();
        $('#certCmsEditSlug').value = '';
        render();
        logAdminActivity('certificates', 'Website certificate saved: ' + title);
        if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
        showToast('Certificate saved. Homepage & achievements page updated.', 'success');
      });
    }

    if ($('#resetCertCmsFormBtn')) {
      $('#resetCertCmsFormBtn').addEventListener('click', function () {
        if (form) form.reset();
        $('#certCmsEditSlug').value = '';
      });
    }

    render();
    return render;
  }

  function renderBeltProgress(container, beltIdx) {
    if (!container) return;
    container.innerHTML = BELTS.map(function (belt, i) {
      const active = i <= beltIdx ? ' active' : '';
      const current = i === beltIdx ? ' current' : '';
      const opacity = i <= beltIdx ? '1' : '0.35';
      return (
        '<div class="belt-progress__dot' +
        active +
        current +
        '" style="background:' +
        BELT_COLORS[belt] +
        ';opacity:' +
        opacity +
        '" title="' +
        belt +
        ' Belt"></div>'
      );
    }).join('');
  }

  function renderFeedbackList(container, feedback) {
    if (!container) return;
    const items = feedback && feedback.length ? feedback : [];
    if (!items.length) {
      container.innerHTML = '<p class="empty-state">No trainer feedback yet.</p>';
      return;
    }
    container.innerHTML = items
      .map(function (item) {
        return (
          '<div class="feedback-item">' +
          '<p>"' +
          escapeHtml(item.text) +
          '"</p>' +
          '<div class="feedback-item__meta">— ' +
          escapeHtml(item.author || DEFAULT_INSTRUCTOR_GUIDE) +
          ' · ' +
          formatDate(item.date) +
          '</div></div>'
        );
      })
      .join('');
  }

  function populateStudentDashboard(student, prefix) {
    const p = prefix || 'student';
    const pct = attendancePercent(student);
    const readiness = gradingReadiness(student);
    const beltIdx = beltIndex(student.belt);
    const performance = student.performance || (pct >= 85 ? 'Excellent' : pct >= 70 ? 'Good' : 'Improving');

    setProfileImage($('#' + p + 'ProfileAvatar'), student);
    setText('#' + p + 'ProfileName', student.name);
    setText(
      '#' + p + 'ProfileMeta',
      'Student ID: ' + student.id + ' · ' + student.branch
    );
    setText('#' + p + 'BeltMeta', formatBelt(student.belt));
    setText('#' + p + 'MemberMeta', student.memberSince);
    setText('#' + p + 'ProgramMeta', student.program);
    setText('#' + p + 'InstructorMeta', student.instructor || DEFAULT_INSTRUCTOR_GUIDE);
    setText('#' + p + 'PerformanceMeta', performance);
    setText('#' + p + 'NextExamMeta', formatNextBeltExam(student));

    if (p === 'child') {
      setText('#childAgeMeta', student.age ? student.age + ' years' : 'Not available');
      setText('#childNextGrading', formatNextBeltExam(student));
    }

    const attLabel = $('#' + (p === 'child' ? 'childAttendanceLabel' : 'attendanceLabel'));
    if (attLabel) attLabel.textContent = pct + '%';

    const beltBadge = $('#beltStatusBadge');
    if (beltBadge && p === 'student') {
      if (/black|dan/i.test(String(student.belt || ''))) {
        beltBadge.textContent = 'Black Belt Dan';
        beltBadge.className = 'badge badge--gold';
      } else {
        beltBadge.textContent = readiness >= 70 ? 'On Track' : 'Preparing';
        beltBadge.className = 'badge badge--success';
      }
    }

    const attBadge = $('#attendanceBadge');
    if (attBadge && p === 'student') {
      attBadge.textContent = performance;
      attBadge.className = 'badge ' + attendanceBadgeClass(pct);
    }

    const attBar = $('#' + (p === 'child' ? 'childAttendanceBar' : 'attendanceBar'));
    if (attBar) {
      setTimeout(function () {
        attBar.style.width = pct + '%';
      }, 200);
    }

    const attDetail = $('#' + (p === 'child' ? 'childAttendanceDetail' : 'attendanceDetail'));
    if (attDetail) {
      const total = (student.attendancePresent || 0) + (student.attendanceAbsent || 0);
      attDetail.textContent =
        (student.attendancePresent || 0) +
        ' present · ' +
        (student.attendanceAbsent || 0) +
        ' absent · ' +
        total +
        ' total sessions';
    }

    const feesEl = $('#' + (p === 'child' ? 'parentFeesAmount' : 'feesAmount'));
    if (feesEl) feesEl.textContent = formatCurrency(student.monthlyFee) + ' / month';

    const feesProg = $('#' + (p === 'child' ? 'parentFeesProgram' : 'feesProgram'));
    if (feesProg) feesProg.textContent = student.program;

    const feesBadge = $('#' + (p === 'child' ? 'parentFeesBadge' : 'feesStatusBadge'));
    if (feesBadge) {
      feesBadge.textContent = student.fees;
      feesBadge.className = 'badge ' + feesBadgeClass(student.fees);
    }

    const feesDue = $('#' + (p === 'child' ? 'parentFeesDue' : 'feesDueInfo'));
    if (feesDue) {
      feesDue.textContent =
        'Due date: ' + formatDate(student.feesDueDate) + ' · Status: ' + student.fees;
    }

    const gradingPctEl = $('#' + (p === 'child' ? 'childGradingPct' : 'gradingPct'));
    if (gradingPctEl) gradingPctEl.textContent = readiness + '%';

    const gradingBar = $('#' + (p === 'child' ? 'childGradingBar' : 'gradingBar'));
    if (gradingBar) {
      setTimeout(function () {
        gradingBar.style.width = readiness + '%';
      }, 250);
    }

    renderBeltProgress($('#' + (p === 'child' ? 'childBeltProgress' : 'beltProgressDots')), beltIdx);

    const nextBelt = BELTS[Math.min(beltIdx + 1, BELTS.length - 1)];
    const progressText = $('#' + (p === 'child' ? 'childProgressText' : 'beltProgressText'));
    if (progressText) {
      progressText.textContent =
        beltIdx >= BELTS.length - 1
          ? 'Black belt path — continue dan grading.'
          : 'Progress toward ' + nextBelt + ' Belt · Next exam: ' + formatNextBeltExam(student);
    }

    const checklist = $('#studentChecklist');
    if (checklist && p === 'student') {
      checklist.innerHTML =
        '<li class="checklist__done">Current belt: ' +
        escapeHtml(formatBelt(student.belt)) +
        '</li>' +
        '<li class="checklist__done">Attendance: ' +
        pct +
        '% (' +
        performance +
        ')</li>' +
        '<li class="checklist__pending">Next belt exam: ' +
        escapeHtml(formatNextBeltExam(student)) +
        '</li>';
    }
  }

  /* ---------- Student dashboard ---------- */
  function initStudent() {
    const session = requireRole(['Student']);
    if (!session) return;
    initDashboardCommon();

    const student = getStudentById(session.studentId || 'STU001');
    if (!student) {
      showToast('Student record not found. Reloading demo data…', 'error');
      localStorage.removeItem(STORAGE_KEYS.dataVersion);
      initStorage();
      window.location.reload();
      return;
    }

    populateStudentDashboard(student, 'student');
    renderEventList($('#studentEventsList'), getUpcomingEvents(5), 'No upcoming events scheduled.');
    renderCertificates(student);
    renderAchievements($('#studentAchievementsList'), student);
  }

  function getCertImageSrc(cert) {
    if (!cert) return '';
    if (cert.image) return assetPath(cert.image);
    if (cert.achievementSlug) {
      const ach = getAchievementBySlug(cert.achievementSlug);
      if (ach && ach.image) return assetPath(ach.image);
    }
    return '';
  }

  function renderCertificates(student) {
    const grid = $('#certificatesGrid');
    if (!grid) return;

    const certs = student.certificates || [];
    if (!certs.length) {
      grid.innerHTML = '<p class="empty-state">No certificates yet. Keep training!</p>';
      return;
    }

    grid.innerHTML = certs
      .map(function (cert, index) {
        const slug = cert.achievementSlug || slugifyTitle(cert.title);
        const viewUrl = achievementPageUrl(slug);
        const imgSrc = getCertImageSrc(cert);
        return (
          '<article class="cert-card cert-card--premium" data-cert-index="' +
          index +
          '">' +
          '<div class="cert-card__ribbon"></div>' +
          '<div class="cert-card__visual">' +
          certImageBlock(imgSrc, cert.title, 'cert-card__thumb-img') +
          '<span class="cert-card__type-badge">' +
          escapeHtml(cert.type || 'certificate') +
          '</span></div>' +
          '<div class="cert-card__icon">' +
          (cert.icon || '📜') +
          '</div>' +
          '<h3 class="cert-card__title">' +
          escapeHtml(cert.title) +
          '</h3>' +
          '<p class="cert-card__date">Awarded ' +
          formatDate(cert.date) +
          '</p>' +
          '<p class="cert-card__student">' +
          escapeHtml(student.name) +
          '</p>' +
          '<div class="cert-card__actions">' +
          '<a href="' +
          viewUrl +
          '" class="btn btn--outline btn--sm">View Certificate</a>' +
          '<button type="button" class="btn btn--primary btn--sm print-cert-btn" data-index="' +
          index +
          '">Print Certificate</button>' +
          '</div></article>'
        );
      })
      .join('');

    $$('.print-cert-btn', grid).forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        printCertificate(student, certs[idx]);
      });
    });
  }

  function printCertificate(student, cert) {
    if (!cert) return;
    const area = $('#certificatePrintArea');
    if (!area) return;

    area.innerHTML =
      '<div class="print-certificate">' +
      '<div class="print-certificate__border">' +
      '<div class="print-certificate__inner">' +
      '<div class="print-certificate__logo-wrap">' +
      '<img src="' +
      escapeHtml(LOGO_IMAGE) +
      '" alt="Japan Shito Kai" class="print-certificate__logo">' +
      '</div>' +
      '<div class="print-certificate__header">' +
      '<span class="print-certificate__academy">Japan Shito Kai Karate Academy</span>' +
      '<span class="print-certificate__subtitle">Certificate of Achievement</span>' +
      '</div>' +
      '<div class="print-certificate__ornament">⚔ · 🥋 · ⚔</div>' +
      '<p class="print-certificate__presented">This is to certify that</p>' +
      '<h1 class="print-certificate__name">' +
      escapeHtml(student.name) +
      '</h1>' +
      '<p class="print-certificate__body">has successfully earned</p>' +
      '<h2 class="print-certificate__award">' +
      escapeHtml(cert.title) +
      '</h2>' +
      '<p class="print-certificate__date">Date of award: ' +
      formatDate(cert.date) +
      '</p>' +
      '<div class="print-certificate__footer">' +
      '<div class="print-certificate__sign">' +
      '<div class="print-certificate__line"></div>' +
      '<span>' +
      escapeHtml(KOHAI_FULL_NAME) +
      '</span>' +
      '<small>Black Belt I DAN – Sho Dan · Gokarido Karate Trainer</small>' +
      '</div>' +
      '<div class="print-certificate__seal-large">JSK</div>' +
      '<div class="print-certificate__sign">' +
      '<div class="print-certificate__line"></div>' +
      '<span>Academy Director</span>' +
      '<small>Japan Shito Kai Karate Academy</small>' +
      '</div>' +
      '</div>' +
      '<p class="print-certificate__id">Certificate ID: ' +
      escapeHtml(cert.id || 'N/A') +
      ' · Student: ' +
      escapeHtml(student.id) +
      '</p>' +
      '</div></div></div>';

    document.body.classList.add('printing-certificate');
    window.print();
    setTimeout(function () {
      document.body.classList.remove('printing-certificate');
    }, 500);
  }

  /* ---------- Parent dashboard ---------- */
  function initParent() {
    const session = requireRole(['Parent']);
    if (!session) return;
    initDashboardCommon();

    const student = getStudentById(session.studentId || 'STU001');
    if (!student) {
      showToast('Child record not found. Reloading demo data…', 'error');
      localStorage.removeItem(STORAGE_KEYS.dataVersion);
      initStorage();
      window.location.reload();
      return;
    }

    const pct = attendancePercent(student);
    const readiness = gradingReadiness(student);
    const performance = student.performance || (pct >= 85 ? 'Excellent' : 'Good');

    populateStudentDashboard(student, 'child');
    setProfileImage($('#childProfileAvatar'), student);

    setText('#statAttendance', pct + '%');
    setText('#statBelt', formatBelt(student.belt));
    setText('#statFees', student.fees);
    setText('#statEvents', String(getUpcomingEvents(99).length));

    const feesCard = $('#statFeesCard');
    if (feesCard) {
      feesCard.classList.toggle('stat-card--red', student.fees === 'Overdue');
      feesCard.classList.toggle('stat-card--gold', student.fees === 'Pending');
      feesCard.classList.toggle('stat-card--green', student.fees === 'Paid');
    }

    const progressBadge = $('#progressBadge');
    if (progressBadge) {
      progressBadge.textContent = performance;
      progressBadge.className =
        'badge ' + (readiness >= 75 ? 'badge--success' : 'badge--info');
    }

    const feesTable = $('#parentFeesTable');
    if (feesTable) {
      const months = ['Jun 2026', 'May 2026', 'Apr 2026'];
      const statuses = [student.fees, 'Paid', 'Paid'];
      feesTable.innerHTML = months
        .map(function (m, i) {
          const st = statuses[i];
          return (
            '<tr><td>' +
            m +
            '</td><td>' +
            formatCurrency(student.monthlyFee) +
            '</td><td><span class="badge ' +
            feesBadgeClass(st) +
            '">' +
            escapeHtml(st) +
            '</span></td></tr>'
          );
        })
        .join('');
    }

    renderFeedbackList($('#parentFeedbackList'), student.feedback);
    renderAchievements($('#childAchievementsList'), student);
    renderEventList($('#parentEventsList'), getUpcomingEvents(5), 'No upcoming activities scheduled.');

    $$('.quick-action').forEach(function (action) {
      action.addEventListener('click', function (e) {
        e.preventDefault();
        const label = action.querySelector('strong');
        if (label) showToast(label.textContent + ' — demo action (frontend only).', 'success');
      });
    });

    const payBtn = $('#payNowBtn');
    if (payBtn) {
      payBtn.addEventListener('click', function () {
        showToast('Payment gateway demo — fees remain ' + student.fees + ' in this demo.', 'success');
      });
    }
  }

  function renderAchievementsPage() {
    const listEl = $('#achievementsPageList');
    const highlightEl = $('#achievementHighlight');
    if (!listEl) return;

    const params = new URLSearchParams(window.location.search);
    const focusId = params.get('id');
    const catalog = getAchievementCatalog();

    if (highlightEl && focusId) {
      const focus = getAchievementBySlug(focusId);
      if (focus) {
        highlightEl.innerHTML = buildAchievementDetailCard(focus, true);
        highlightEl.classList.add('achievement-highlight--visible');
      } else {
        highlightEl.innerHTML = '';
        highlightEl.classList.remove('achievement-highlight--visible');
      }
    } else if (highlightEl) {
      highlightEl.innerHTML = '';
      highlightEl.classList.remove('achievement-highlight--visible');
    }

    listEl.innerHTML = catalog
      .map(function (a) {
        const isFocus = focusId === a.slug;
        return (
          '<article id="achievement-' +
          escapeHtml(a.slug) +
          '" class="achievement-detail-card glass-card' +
          (isFocus ? ' achievement-detail-card--focus' : '') +
          '">' +
          buildAchievementDetailCard(a, false) +
          '</article>'
        );
      })
      .join('');

    if (focusId) {
      const target = document.getElementById('achievement-' + focusId);
      if (target) {
        setTimeout(function () {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }
    }
  }

  function buildAchievementDetailCard(a, compact) {
    const skills = a.skills || [];
    return (
      '<div class="achievement-detail-card__grid">' +
      '<div class="achievement-detail-card__media">' +
      certImageBlock(a.image, a.title, 'achievement-detail-card__img') +
      '</div>' +
      '<div class="achievement-detail-card__content">' +
      '<div class="achievement-detail-card__meta-row">' +
      '<span class="badge badge--gold">' +
      escapeHtml(a.year) +
      '</span>' +
      '<span class="badge badge--info badge--sm">' +
      escapeHtml(a.level || a.tag || 'Award') +
      '</span></div>' +
      '<h2 class="achievement-detail-card__title">' +
      escapeHtml(a.title) +
      '</h2>' +
      '<p class="achievement-detail-card__org"><strong>Organization:</strong> ' +
      escapeHtml(a.organization || '—') +
      '</p>' +
      '<p class="achievement-detail-card__desc">' +
      escapeHtml(a.description) +
      '</p>' +
      (skills.length
        ? '<div class="achievement-detail-card__skills"><h4>Skills &amp; values learned</h4><div class="skill-tags">' +
          renderSkillsTags(skills) +
          '</div></div>'
        : '') +
      (compact
        ? ''
        : '<a href="' +
          achievementPageUrl(a.slug) +
          '" class="btn btn--outline btn--sm achievement-detail-card__permalink">Permalink</a>') +
      '</div></div>'
    );
  }

  function initAchievementsPage() {
    initPublicNav();
    initScrollReveal();
    renderAchievementsPage();
    const nameEl = $('#achievementsPageName');
    if (nameEl) nameEl.textContent = KOHAI_FULL_NAME;
  }

  function renderAdminCatalogAchievements() {
    const container = $('#adminCatalogAchievementsList');
    if (!container) return;
    const custom = getUserAddedAchievements();
    if (!custom.length) {
      container.innerHTML =
        '<p class="empty-state">No custom catalog entries yet. Use the form above to add demo achievements.</p>';
      return;
    }
    container.innerHTML = custom
      .map(function (a) {
        return (
          '<div class="admin-cert-row">' +
          '<div class="admin-cert-row__icon">🏅</div>' +
          '<div class="admin-cert-row__body">' +
          '<strong>' +
          escapeHtml(a.title || a.medalName) +
          '</strong>' +
          '<p class="text-muted">' +
          escapeHtml(a.year) +
          ' · ' +
          escapeHtml(a.level || a.tag || '') +
          ' · ' +
          escapeHtml(a.image || '') +
          '</p></div>' +
          '<button type="button" class="btn btn--sm btn--danger delete-catalog-ach-btn" data-slug="' +
          escapeHtml(a.slug) +
          '">Delete</button></div>'
        );
      })
      .join('');

    $$('.delete-catalog-ach-btn', container).forEach(function (btn) {
      btn.addEventListener('click', function () {
        const slug = btn.getAttribute('data-slug');
        if (!slug || !confirm('Delete custom catalog entry "' + slug + '"?')) return;
        ensureFullAchievementCatalog();
        const next = getAchievementCatalog().filter(function (a) {
          return a.slug !== slug;
        });
        saveAchievementCatalogFull(next);
        const legacy = getCustomAchievementCatalog().filter(function (a) {
          return (a.slug || slugifyTitle(a.title || a.medalName || '')) !== slug;
        });
        if (legacy.length !== getCustomAchievementCatalog().length) {
          saveCustomAchievementCatalog(legacy);
        }
        renderAdminCatalogAchievements();
        showToast('Catalog entry removed.', 'success');
      });
    });
  }

  function saveAdminQuickAchievement(e) {
    if (e) e.preventDefault();
    const title = $('#achievementQuickTitle') ? $('#achievementQuickTitle').value.trim() : '';
    const year = $('#achievementQuickYear') ? $('#achievementQuickYear').value.trim() : '';
    const level = $('#achievementQuickLevel') ? $('#achievementQuickLevel').value.trim() : '';
    const description = $('#achievementQuickDescription')
      ? $('#achievementQuickDescription').value.trim()
      : '';
    const image = $('#achievementQuickImage') ? $('#achievementQuickImage').value.trim() : '';
    const organization = $('#achievementQuickOrg') ? $('#achievementQuickOrg').value.trim() : '';
    const skillsRaw = $('#achievementQuickSkills') ? $('#achievementQuickSkills').value.trim() : '';
    const studentId = $('#achievementQuickStudent') ? $('#achievementQuickStudent').value : '';

    if (!title || !year || !level) {
      showToast('Title, year, and level are required.', 'error');
      return;
    }

    const slug = slugifyTitle(title) + '-' + year;
    const skills = skillsRaw
      ? skillsRaw.split(',').map(function (s) {
          return s.trim();
        })
      : [];

    const entry = {
      slug: slug,
      title: title,
      year: year,
      level: level,
      tag: level,
      description: description,
      image: image,
      organization: organization,
      skills: skills
    };

    ensureFullAchievementCatalog();
    const catalog = getAchievementCatalog().slice();
    const exists = catalog.some(function (a) {
      return a.slug === slug;
    });
    if (!exists) catalog.push(entry);
    else {
      catalog.forEach(function (a, i) {
        if (a.slug === slug) catalog[i] = Object.assign({}, a, entry);
      });
    }
    saveAchievementCatalogFull(catalog);

    if (studentId) {
      const students = getStudents();
      const sIdx = students.findIndex(function (s) {
        return s.id === studentId;
      });
      if (sIdx >= 0) {
        students[sIdx].achievements = students[sIdx].achievements || [];
        students[sIdx].achievements.push({
          id: generateId('ACH', students[sIdx].achievements),
          slug: slug,
          medalName: title,
          description: description,
          eventName: organization,
          year: year,
          level: level,
          imageUrl: image,
          skills: skills
        });
        saveStudents(students);
      }
    }

    const form = $('#adminAchievementQuickForm');
    if (form) form.reset();
    renderAdminCatalogAchievements();
    renderAchievementsAdmin();
    logAdminActivity('certificates', 'Catalog certificate added: ' + title);
    if (window.__jskRefreshDashboard) window.__jskRefreshDashboard();
    showToast('Achievement saved to catalog.', 'success');
  }

  window.handleCertImgError = handleCertImgError;

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    try {
      initStorage();
      initCmsSync();
      document.documentElement.classList.add('js-enhanced');
      initPublicNav();
      initCounters();
      initContactForm();
      initLogin();

      const page = document.body ? document.body.getAttribute('data-page') : '';
      if (!page) initHomePage();
      else if (page === 'achievements') initAchievementsPage();
      else if (page === 'admin') initAdmin();
      else if (page === 'student') initStudent();
      else if (page === 'parent') initParent();
    } catch (err) {
      console.error('[JSK] Startup error:', err);
      document.documentElement.classList.remove('js-enhanced');
      showHomepageWithoutJs();
    }
  });
})();
