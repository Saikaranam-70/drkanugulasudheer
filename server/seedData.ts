import bcrypt from 'bcryptjs';
import { DbClient } from './db.js';

export const DEFAULT_SITE_CONFIG = {
  doctor: {
    name: 'Dr. Kanugula Sudheer',
    qualifications: 'MD (General Medicine), FIAMS',
    specialization: 'General Medicine',
    location: 'Visakhapatnam, Andhra Pradesh, India',
    phone: '9440412613',
    whatsappNumber: '919440412613',
    email: 'plussixty9@gmail.com',
    yearsExperience: '',
    hospitalAffiliations: '',
    registrationNumber: '',
    awards: '',
    shortBio:
      'Dr. Kanugula Sudheer is a General Medicine physician in Visakhapatnam who assists senior citizens with chronic metabolic conditions through attentive, evidence-aligned care.',
    detailedBio:
      'Practicing General Medicine with MD (General Medicine) and FIAMS qualifications, Dr. Kanugula Sudheer assists senior citizens with chronic metabolic conditions, acute medical concerns, preventive evaluations, and structured follow-up care. Every consultation emphasizes careful listening, clear explanation of clinical reasoning, and realistic guidance tailored to daily life.',
    communicationPhilosophy:
      'Patients make better decisions about their health when medical findings, diagnostic steps, and treatment options are explained in calm, plain language without unnecessary rush.',
  },
  clinic: {
    clinicName: 'Plus Sixty — Dr. Kanugula Sudheer Clinic',
    clinicAddress: 'Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, MVP Colony, Visakhapatnam, Andhra Pradesh',
    clinicHoursNote: 'Consultation hours are managed directly through the live appointment schedule.',
    consultationFeeInPerson: '₹1',
    consultationFeeVideo: '₹1',
    googleMapsEmbedUrl: '',
    cancellationPolicy:
      'For cancellations made ahead of the appointment time (or if the clinic is unable to accommodate a confirmed slot), please contact 9440412613. Eligible pre-paid Razorpay bookings are refunded 100% to the original payment method within 5–7 working days.',
    reschedulingPolicy:
      'Appointments may be rescheduled subject to available time slots without an extra fee when notified ahead of your visit. Please contact 9440412613 to revise your slot.',
  },
  consultations: {
    inPersonOverview:
      'Visit the clinic in MVP Colony, Visakhapatnam for a structured face-to-face clinical evaluation, physical examination, vital signs review, and personalized medical advice.',
    onlineOverview:
      'Connect from anywhere through an encrypted private video consultation room for medical guidance, report reviews, chronic condition follow-ups, and ongoing care.',
  },
  services: [
    {
      slug: 'fever-and-infections',
      title: 'Fever and Infections',
      shortDescription:
        'Evaluation of acute fevers, seasonal viral illnesses, urinary or respiratory infections, and persistent unexplained temperature elevation.',
      overview:
        'Fever is one of the body’s primary signals of infection or inflammation. A structured General Medicine assessment helps distinguish self-limiting viral episodes from bacterial, vector-borne, or systemic infections that require targeted testing and timely treatment.',
      whenToSeekAdvice: [
        'Fever lasting more than 48–72 hours or recurring spikes',
        'High fever accompanied by severe headache, chills, rash, or body pain',
        'Persistent weakness, poor oral intake, or shortness of breath',
        'Fever in older adults or individuals with diabetes or chronic illnesses',
      ],
      imageUrl: '/images/generated/service-fever.jpg',
    },
    {
      slug: 'diabetes-management',
      title: 'Diabetes Management',
      shortDescription:
        'Structured monitoring, glycemic review, lifestyle guidance, and medication planning for Type 2 diabetes and prediabetes.',
      overview:
        'Long-term diabetes care goes beyond single blood sugar readings. General Medicine management looks at HbA1c trends, fasting and post-meal patterns, nutrition habits, kidney and cardiovascular risk markers, and practical medication adjustments.',
      whenToSeekAdvice: [
        'Elevated fasting, post-prandial, or HbA1c results on routine testing',
        'Frequent thirst, increased urination, unexplained fatigue, or blurred vision',
        'Episodes of low blood sugar (dizziness, sweating, shakiness)',
        'Regular periodic review of ongoing diabetes prescriptions and lab reports',
      ],
      imageUrl: '/images/generated/service-diabetes.jpg',
    },
    {
      slug: 'hypertension',
      title: 'Blood Pressure & Hypertension',
      shortDescription:
        'Diagnosis, home blood pressure tracking review, cardiovascular risk assessment, and individualized hypertension care.',
      overview:
        'High blood pressure often produces no obvious symptoms yet silently affects heart, brain, and kidney health over time. Careful confirmation of readings, sodium and lifestyle evaluation, and steady medical follow-up help keep blood pressure within safe targets.',
      whenToSeekAdvice: [
        'Repeated home or clinic readings above 130/80 mmHg',
        'Headaches, dizziness, or palpitations alongside elevated readings',
        'Need to review current blood pressure medications or side effects',
        'Family history of hypertension or heart disease requiring preventive checks',
      ],
      imageUrl: '/images/generated/service-hypertension.jpg',
    },
    {
      slug: 'thyroid-related-conditions',
      title: 'Thyroid-Related Conditions',
      shortDescription:
        'Clinical assessment and follow-up for hypothyroidism, hyperthyroidism, and thyroid lab interpretation.',
      overview:
        'Thyroid hormones regulate metabolism, energy, heart rate, and mood. Subtle imbalances can present as persistent tiredness, weight fluctuations, hair changes, or sensitivity to heat and cold. Regular clinical correlation alongside TSH, T3, and T4 results ensures appropriate dosing.',
      whenToSeekAdvice: [
        'Unexplained weight gain or loss, persistent fatigue, or mood shifts',
        'Sensitivity to cold or heat, palpitations, or irregular cycles',
        'Abnormal TSH or thyroid panel detected during routine blood work',
        'Periodic follow-up for dose review on ongoing thyroid medication',
      ],
      imageUrl: '/images/generated/service-thyroid.jpg',
    },
    {
      slug: 'digestive-health',
      title: 'Digestive Health',
      shortDescription:
        'Care for acidity, gastritis, bloating, irritable bowel symptoms, nausea, and routine liver or gastrointestinal concerns.',
      overview:
        'Digestive discomfort can stem from dietary triggers, acid reflux, infections, or medication side effects. General Medicine evaluation identifies red-flag features early while guiding practical dietary modifications and targeted therapy.',
      whenToSeekAdvice: [
        'Persistent heartburn, acid reflux, or upper abdominal discomfort',
        'Recurrent bloating, altered bowel habits, nausea, or loss of appetite',
        'Acute stomach cramps, vomiting, or diarrhea with dehydration risk',
        'Abnormal liver function test values needing medical interpretation',
      ],
      imageUrl: '/images/generated/service-digestive.jpg',
    },
    {
      slug: 'respiratory-illnesses',
      title: 'Respiratory Health',
      shortDescription:
        'Evaluation of cough, seasonal allergies, bronchitis, mild asthma management, and upper respiratory infections.',
      overview:
        'Cough and breathing discomfort can range from common upper airway viral infections to allergic airway inflammation or bronchitis. A thorough respiratory assessment helps clarify the cause and select safe, targeted relief.',
      whenToSeekAdvice: [
        'Cough lasting longer than two weeks or disrupting sleep',
        'Wheezing, chest tightness, or shortness of breath on exertion',
        'Recurrent seasonal allergies, sinus congestion, or sore throat',
        'Follow-up review of inhaler technique or preventive asthma plans',
      ],
      imageUrl: '/images/generated/service-respiratory.jpg',
    },
    {
      slug: 'lifestyle-related-conditions',
      title: 'Lifestyle-Related Conditions',
      shortDescription:
        'Integrated medical guidance for cholesterol management, metabolic syndrome, sleep habits, stress, and weight health.',
      overview:
        'Modern work schedules, irregular meals, and sedentary routines contribute to elevated lipids, fatty liver, and metabolic strain. General Medicine consultations focus on sustainable changes grounded in your medical profile.',
      whenToSeekAdvice: [
        'Elevated cholesterol, triglycerides, or uric acid levels',
        'Fatty liver noted on ultrasound or routine annual health screening',
        'Persistent fatigue, poor sleep quality, or stress-related physical symptoms',
        'Desire for medically supervised nutrition and activity planning',
      ],
      imageUrl: '/images/generated/service-lifestyle.jpg',
    },
    {
      slug: 'preventive-health-checkups',
      title: 'Preventive Health Checkups',
      shortDescription:
        'Age-appropriate health screenings, lab report interpretation, and risk-factor assessment before symptoms arise.',
      overview:
        'Preventive medicine identifies silent risks—such as early blood sugar elevation, lipid changes, anemia, or vitamin deficiencies—early enough to act calmly and effectively. Dr. Sudheer reviews existing lab panels and recommends only clinically relevant tests.',
      whenToSeekAdvice: [
        'Annual or baseline adult preventive health evaluation',
        'Interpreting corporate or diagnostic lab packages accurately',
        'Screening based on family history of diabetes, hypertension, or thyroid disease',
        'Pre-travel or general fitness health guidance',
      ],
      imageUrl: '/images/generated/service-preventive.jpg',
    },
    {
      slug: 'general-health-consultations',
      title: 'General Health Consultations',
      shortDescription:
        'Comprehensive primary adult medical care for new symptoms, medication reviews, fatigue, and second opinions.',
      overview:
        'When symptoms do not point clearly to a single organ system—such as generalized weakness, body aches, headaches, or multiple overlapping prescriptions—a General Medicine specialist brings everything together into one clear, coordinated plan.',
      whenToSeekAdvice: [
        'New or unexplained physical symptoms needing an initial diagnosis',
        'Reviewing multiple ongoing medications for interactions or duplication',
        'General weakness, dizziness, anemia workup, or vitamin deficiencies',
        'Follow-up after hospital discharge or recent diagnostic tests',
      ],
      imageUrl: '/images/generated/clinic-ambience.jpg',
    },
  ],
};

export const DEFAULT_ARTICLES = [
  {
    slug: 'understanding-blood-pressure-readings-at-home',
    title: 'Understanding Blood Pressure Readings at Home',
    category: 'Blood Pressure',
    summary:
      'How to measure your blood pressure accurately at home, what systolic and diastolic numbers represent, and when to bring a log to your physician.',
    content: `Measuring blood pressure at home provides valuable context beyond a single clinic reading. Many people experience temporary elevations during travel or clinic visits, while home readings taken in a calm setting reflect day-to-day cardiovascular load.

To obtain a reliable home reading, rest quietly in a seated position for five minutes with your back supported and feet flat on the floor. Rest your arm on a table so the cuff stays at heart level, and avoid caffeine, smoking, or exercise for at least 30 minutes beforehand.

The top number (systolic pressure) reflects the pressure in your arteries when the heart contracts, while the bottom number (diastolic pressure) reflects the pressure when the heart rests between beats. Rather than reacting to a single isolated number, physicians typically evaluate patterns over one to two weeks.

Record your morning and evening readings along with the time of day and share that log during your General Medicine consultation. Never stop or adjust prescribed blood pressure medications on your own without medical guidance.`,
    imageUrl: '/images/generated/service-hypertension.jpg',
    readTime: '4 min read',
    featured: 1,
    published: 1,
    reviewStatus: 'Educational Resource — General Awareness (Not Personal Medical Advice)',
  },
  {
    slug: 'practical-nutrition-for-steady-blood-sugar',
    title: 'Practical Nutrition Habits for Steady Blood Sugar',
    category: 'Diabetes',
    summary:
      'Everyday meal balance strategies—fiber timing, portion awareness, and hydration—that complement medical diabetes care.',
    content: `Managing blood glucose effectively does not always require extreme restrictions; consistent, repeatable daily habits often create the steadier long-term impact.

Start by paying attention to meal composition. Pairing carbohydrates such as rice, millets, or chapati with adequate protein (lentils, curd, eggs, paneer, or fish) and non-starchy vegetables slows digestion and reduces sharp post-meal glucose spikes.

Regular meal timing also helps your body and medications work predictably. Long gaps followed by heavy evening meals can cause wide glucose swings. Taking a gentle 10 to 15 minute walk after meals is another simple habit that supports post-meal glucose uptake.

Because nutritional needs vary based on kidney function, age, and prescribed diabetes medicines, always review major dietary shifts with your physician during routine follow-ups.`,
    imageUrl: '/images/generated/service-diabetes.jpg',
    readTime: '5 min read',
    featured: 1,
    published: 1,
    reviewStatus: 'Educational Resource — General Awareness (Not Personal Medical Advice)',
  },
  {
    slug: 'when-to-evaluate-a-persistent-fever',
    title: 'When Should a Fever Be Evaluated by a Physician?',
    category: 'Common Infections',
    summary:
      'Distinguishing mild short-lived viral fevers from warning signs that call for clinical examination and targeted testing.',
    content: `Fever itself is not an illness—it is a regulated response by the immune system, most commonly triggered by viral or bacterial infections. Many uncomplicated viral fevers settle within two to three days with rest and adequate hydration.

However, a medical consultation is important if a fever persists beyond 48 to 72 hours, climbs persistently above 102°F (38.9°C), or returns after seeming to improve. Warning symptoms such as severe headache, persistent vomiting, breathing difficulty, skin rash, confusion, or severe body weakness warrant prompt evaluation.

Avoid starting leftover antibiotics without a doctor’s assessment. Antibiotics do not treat viral infections, and early inappropriate use can mask clinical clues needed for an accurate diagnosis.`,
    imageUrl: '/images/generated/service-fever.jpg',
    readTime: '4 min read',
    featured: 0,
    published: 1,
    reviewStatus: 'Educational Resource — General Awareness (Not Personal Medical Advice)',
  },
  {
    slug: 'why-annual-preventive-health-checks-matter',
    title: 'Making Sense of Preventive Health Checkups',
    category: 'Preventive Health',
    summary:
      'How periodic screening helps detect silent metabolic changes early without unnecessary testing.',
    content: `Many common adult health conditions—including early Type 2 diabetes, hypertension, dyslipidemia, thyroid shifts, and mild anemia—develop gradually without noticeable symptoms.

A thoughtful preventive checkup focuses on relevant baseline markers tailored to your age, lifestyle, and family history rather than ordering dozens of indiscriminate tests. Blood pressure checks, fasting blood glucose or HbA1c, lipid profile, basic kidney and liver markers, and thyroid screening when indicated form a practical core for many adults.

Bringing previous reports to your consultation allows your physician to compare trends over time, which is often far more informative than a single snapshot.`,
    imageUrl: '/images/generated/service-preventive.jpg',
    readTime: '4 min read',
    featured: 0,
    published: 1,
    reviewStatus: 'Educational Resource — General Awareness (Not Personal Medical Advice)',
  },
  {
    slug: 'digestive-comfort-everyday-habits',
    title: 'Supporting Everyday Digestive Comfort Naturally',
    category: 'Nutrition',
    summary:
      'Simple habits around meal pacing, hydration, and trigger awareness to reduce acidity and bloating.',
    content: `Occasional acidity, fullness, or bloating is frequently linked to hurried meals, late-night dining, excess caffeine, or very spicy and fried foods.

Eating slowly, chewing thoroughly, and allowing at least two to three hours between dinner and lying down can noticeably ease reflux symptoms. Staying well hydrated throughout the day—rather than drinking large volumes right during heavy meals—also supports comfortable digestion.

If heartburn, upper abdominal pain, unintended weight loss, or difficulty swallowing persists, consult a physician rather than relying indefinitely on over-the-counter antacids.`,
    imageUrl: '/images/generated/service-digestive.jpg',
    readTime: '3 min read',
    featured: 0,
    published: 1,
    reviewStatus: 'Educational Resource — General Awareness (Not Personal Medical Advice)',
  },
  {
    slug: 'building-a-sustainable-morning-routine',
    title: 'Building a Sustainable Daily Wellness Routine',
    category: 'Healthy Lifestyle',
    summary:
      'Small anchors in sleep, morning movement, and stress recovery that strengthen long-term metabolic and immune resilience.',
    content: `Long-term health is shaped far more by everyday routines than by occasional intense efforts. Consistent sleep timing of seven to eight hours supports hormone balance, blood pressure regulation, and daytime focus.

Adding 30 minutes of brisk walking or moderate movement most days of the week improves insulin sensitivity, cardiovascular fitness, and mood. Exposure to natural morning daylight also helps anchor your circadian rhythm.

Start with one or two realistic changes you can sustain comfortably for a month before adding more.`,
    imageUrl: '/images/generated/service-lifestyle.jpg',
    readTime: '4 min read',
    featured: 0,
    published: 1,
    reviewStatus: 'Educational Resource — General Awareness (Not Personal Medical Advice)',
  },
  {
    slug: 'preparing-for-an-online-video-consultation',
    title: 'How to Prepare for a Productive Video Consultation',
    category: 'General Wellness',
    summary:
      'A quick checklist—recent vitals, medication list, and lab reports—so your remote medical appointment runs smoothly.',
    content: `An online video consultation can be just as focused and informative as an in-person visit when you prepare a few essentials ahead of time.

Keep your current list of medications (including supplements), recent blood test reports, and any home blood pressure, temperature, or blood sugar readings ready nearby. Choose a quiet, well-lit space with a stable internet connection and test your camera and microphone a few minutes before your slot.

Writing down your two or three main questions before the call ensures every concern is addressed clearly during your consultation.`,
    imageUrl: '/images/generated/article-wellness.jpg',
    readTime: '3 min read',
    featured: 0,
    published: 1,
    reviewStatus: 'Educational Resource — General Awareness (Not Personal Medical Advice)',
  },
];

export async function seedDatabase(db: DbClient): Promise<void> {
  const now = new Date().toISOString();

  // 1. Admin user (migrate legacy dr.sudheer username cleanly to plussixty9@gmail.com)
  const adminUsername = (process.env.ADMIN_USERNAME?.trim() || 'plussixty9@gmail.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim() || 'plussixty@123';
  const existingAdmin = await db.get<{ id: number; username: string; password_hash: string }>(
    'SELECT id, username, password_hash FROM admin_users WHERE LOWER(username) = ?',
    [adminUsername]
  );

  if (!existingAdmin) {
    const legacyAdmin = await db.get<{ id: number; username: string }>(
      "SELECT id, username FROM admin_users WHERE username = 'dr.sudheer'"
    );
    const hash = await bcrypt.hash(adminPassword, 12);
    if (legacyAdmin) {
      await db.run('UPDATE admin_users SET username = ?, password_hash = ? WHERE id = ?', [
        adminUsername,
        hash,
        legacyAdmin.id,
      ]);
    } else {
      await db.run(
        'INSERT INTO admin_users (username, password_hash, role, created_at) VALUES (?, ?, ?, ?)',
        [adminUsername, hash, 'admin', now]
      );
    }
  } else if (process.env.FORCE_RESET_ADMIN_PASSWORD === 'true') {
    const hash = await bcrypt.hash(adminPassword, 12);
    await db.run('UPDATE admin_users SET password_hash = ? WHERE id = ?', [
      hash,
      existingAdmin.id,
    ]);
  }

  // 2. Site config
  const existingConfig = await db.get<{ key: string }>(
    'SELECT key FROM site_config WHERE key = ?',
    ['main']
  );
  if (!existingConfig) {
    await db.run(
      'INSERT INTO site_config (key, value_json, updated_at) VALUES (?, ?, ?)',
      ['main', JSON.stringify(DEFAULT_SITE_CONFIG), now]
    );
  } else {
    const row = await db.get<{ value_json: string }>(
      'SELECT value_json FROM site_config WHERE key = ?',
      ['main']
    );
    if (row?.value_json) {
      try {
        const cfg = JSON.parse(row.value_json);
        let dirty = false;
        if (String(cfg.doctor?.qualifications || '').includes('MBBS')) {
          cfg.doctor.qualifications = DEFAULT_SITE_CONFIG.doctor.qualifications;
          dirty = true;
        }
        if (String(cfg.doctor?.location || '').includes('Srikakulam')) {
          cfg.doctor.location = DEFAULT_SITE_CONFIG.doctor.location;
          dirty = true;
        }
        if (cfg.doctor?.phone === '7095835048') {
          cfg.doctor.phone = DEFAULT_SITE_CONFIG.doctor.phone;
          cfg.doctor.whatsappNumber = DEFAULT_SITE_CONFIG.doctor.whatsappNumber;
          dirty = true;
        }
        if (String(cfg.doctor?.shortBio || '').includes('Srikakulam')) {
          cfg.doctor.shortBio = DEFAULT_SITE_CONFIG.doctor.shortBio;
          dirty = true;
        }
        if (String(cfg.doctor?.detailedBio || '').includes('MBBS')) {
          cfg.doctor.detailedBio = DEFAULT_SITE_CONFIG.doctor.detailedBio;
          dirty = true;
        }
        if (!cfg.doctor?.email) {
          cfg.doctor.email = DEFAULT_SITE_CONFIG.doctor.email;
          dirty = true;
        }
        if (String(cfg.clinic?.clinicAddress || '').includes('Srikakulam') || String(cfg.clinic?.clinicAddress || '').includes('to be updated')) {
          cfg.clinic.clinicName = DEFAULT_SITE_CONFIG.clinic.clinicName;
          cfg.clinic.clinicAddress = DEFAULT_SITE_CONFIG.clinic.clinicAddress;
          dirty = true;
        }
        if (String(cfg.clinic?.cancellationPolicy || '').includes('7095835048')) {
          cfg.clinic.cancellationPolicy = DEFAULT_SITE_CONFIG.clinic.cancellationPolicy;
          dirty = true;
        }
        if (String(cfg.clinic?.reschedulingPolicy || '').includes('7095835048')) {
          cfg.clinic.reschedulingPolicy = DEFAULT_SITE_CONFIG.clinic.reschedulingPolicy;
          dirty = true;
        }
        if (!cfg.clinic?.consultationFeeInPerson || (process.env.RAZORPAY_DEFAULT_FEE_INR === '1' && cfg.clinic?.consultationFeeInPerson === '₹500')) {
          cfg.clinic.consultationFeeInPerson = DEFAULT_SITE_CONFIG.clinic.consultationFeeInPerson;
          dirty = true;
        }
        if (!cfg.clinic?.consultationFeeVideo || (process.env.RAZORPAY_DEFAULT_FEE_INR === '1' && cfg.clinic?.consultationFeeVideo === '₹500')) {
          cfg.clinic.consultationFeeVideo = DEFAULT_SITE_CONFIG.clinic.consultationFeeVideo;
          dirty = true;
        }
        if (String(cfg.consultations?.inPersonOverview || '').includes('Srikakulam')) {
          cfg.consultations.inPersonOverview = DEFAULT_SITE_CONFIG.consultations.inPersonOverview;
          dirty = true;
        }
        if (dirty) {
          await db.run('UPDATE site_config SET value_json = ?, updated_at = ? WHERE key = ?', [
            JSON.stringify(cfg),
            now,
            'main',
          ]);
        }
      } catch {
        // Ignore malformed JSON
      }
    }
  }

  // 3. Availability settings
  const defaultAvailability = [
    {
      mode: 'in_person',
      enabledDays: [1, 2, 3, 4, 5, 6], // Mon-Sat
      startTime: '09:30',
      endTime: '13:30',
      slotDuration: 20,
    },
    {
      mode: 'online_video',
      enabledDays: [1, 2, 3, 4, 5, 6], // Mon-Sat
      startTime: '17:00',
      endTime: '20:00',
      slotDuration: 20,
    },
  ];

  for (const avail of defaultAvailability) {
    const existing = await db.get<{ id: number }>(
      'SELECT id FROM availability_settings WHERE mode = ?',
      [avail.mode]
    );
    if (!existing) {
      await db.run(
        'INSERT INTO availability_settings (mode, enabled_days_json, start_time, end_time, slot_duration_minutes, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [avail.mode, JSON.stringify(avail.enabledDays), avail.startTime, avail.endTime, avail.slotDuration, now]
      );
    }
  }

  // 4. Health articles
  for (const article of DEFAULT_ARTICLES) {
    const existing = await db.get<{ id: number }>(
      'SELECT id FROM health_articles WHERE slug = ?',
      [article.slug]
    );
    if (!existing) {
      await db.run(
        `INSERT INTO health_articles
         (slug, title, category, summary, content, image_url, read_time, featured, published, review_status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          article.slug,
          article.title,
          article.category,
          article.summary,
          article.content,
          article.imageUrl,
          article.readTime,
          article.featured,
          article.published,
          article.reviewStatus,
          now,
          now,
        ]
      );
    }
  }

  // 5. Designated Google Play Reviewer Demo Patient (configured strictly via env vars)
  const reviewerEmail = (process.env.REVIEWER_DEMO_EMAIL || '').trim().toLowerCase();
  const reviewerOtp = (process.env.REVIEWER_DEMO_OTP || '').trim();
  if (reviewerEmail && /^\d{6}$/.test(reviewerOtp)) {
    const existingReviewer = await db.get<{ id: number }>(
      'SELECT id FROM patients WHERE email = ?',
      [reviewerEmail]
    );
    if (!existingReviewer) {
      await db.run(
        `INSERT INTO patients (email, full_name, phone, age, gender, blood_group, city, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          reviewerEmail,
          'Play Store Reviewer',
          '9440412613',
          64,
          'Male',
          'O+',
          'Visakhapatnam',
          now,
          now,
        ]
      );
    }
  }
}
