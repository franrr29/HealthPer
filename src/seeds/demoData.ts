// fictitious patients for the demo account. every "daysAgo" and "inDays" is relative to the day the seed runs

interface Visit {
  daysAgo: number;
  isSigned?: false;
  transcript: string;
  note: { chief_complaint: string; symptoms: string[]; diagnosis: string; treatment: string; follow_up: string };
}

interface DemoPatient {
  name: string;
  birth_date: string;
  gender: "M" | "F";
  memory: {
    chronic_diseases: string[];
    allergies: string[];
    medications: string[];
    recurrent_symptoms: string[];
    master_summary: string;
  };
  visits: Visit[];
  followUps: { title: string; category: "checkup" | "labs" | "medication" | "referral"; inDays: number; isDone?: true }[];
  appointments: { inDays: number; time: string; reason: string; isCompleted?: true }[];
}

export const DEMO_PATIENTS: DemoPatient[] = [
  {
    name: "Emily Carter",
    birth_date: "1984-03-14",
    gender: "F",
    memory: {
      chronic_diseases: ["Essential hypertension"],
      allergies: ["Penicillin"],
      medications: ["Losartan 50 mg daily"],
      recurrent_symptoms: ["Morning headaches"],
      master_summary:
        "Stage 2 hypertension found after weeks of morning headaches. Lisinopril caused a dry cough and was replaced by losartan. Blood pressure improved from 168/96 to 142/88, still above the 130/80 target. Father had a stroke at 60. Walks most evenings and has cut down on salt.",
    },
    visits: [
      {
        daysAgo: 45,
        transcript:
          "Doctor: What brings you in, Emily? Patient: Headaches almost every morning for three weeks, at the back of my head, and I get dizzy when I stand up fast. Doctor: Any chest pain or vision changes? Patient: No chest pain. My vision blurs a little when it is bad. Doctor: Your pressure is 168 over 96. Any family history? Patient: My dad had a stroke at sixty. Doctor: This is stage 2 hypertension. We will start lisinopril 10 milligrams every morning, keep salt under 2 grams a day and walk 30 minutes, five days a week. I am ordering kidney function and electrolytes. Come back in two weeks.",
        note: {
          chief_complaint: "Morning headaches and positional dizziness for 3 weeks",
          symptoms: ["Occipital headache", "Dizziness on standing", "Occasional blurred vision"],
          diagnosis: "Essential hypertension, stage 2 (168/96 mmHg)",
          treatment: "Start lisinopril 10 mg daily. Salt under 2 g/day. Walk 30 minutes 5 days a week. Order renal panel and electrolytes.",
          follow_up: "Blood pressure recheck in 2 weeks",
        },
      },
      {
        daysAgo: 14,
        transcript:
          "Doctor: How have the last weeks been? Patient: Fewer headaches, maybe one a week. But I have a dry cough that wakes me up. Doctor: That is a known effect of lisinopril. Today you are at 142 over 88, better but not at our target of 130 over 80. Your labs were normal. We will stop lisinopril and start losartan 50 milligrams daily. Keep walking and check your pressure at home. I want to see you again in a month.",
        note: {
          chief_complaint: "Hypertension follow-up and dry cough",
          symptoms: ["Dry cough at night", "Headache about once a week"],
          diagnosis: "Hypertension, partially controlled (142/88). ACE inhibitor cough.",
          treatment: "Stop lisinopril. Start losartan 50 mg daily. Home blood pressure log.",
          follow_up: "Review blood pressure log in 1 month",
        },
      },
    ],
    followUps: [
      { title: "Review home blood pressure log and confirm the cough resolved", category: "checkup", inDays: 16 },
      { title: "Renal panel after switching to losartan", category: "labs", inDays: 3 },
    ],
    appointments: [{ inDays: 0, time: "09:00", reason: "Blood pressure follow-up" }],
  },
  {
    name: "Marcus Bennett",
    birth_date: "1971-08-22",
    gender: "M",
    memory: {
      chronic_diseases: ["Type 2 diabetes mellitus", "Essential hypertension", "Dyslipidemia"],
      allergies: ["Sulfa drugs"],
      medications: ["Metformin 1000 mg twice daily", "Atorvastatin 20 mg at night", "Amlodipine 5 mg daily"],
      recurrent_symptoms: ["Tingling in both feet"],
      master_summary:
        "Type 2 diabetes diagnosed seven months ago with HbA1c 8.9%, now 7.1% on metformin and lifestyle changes. Lost 5 kg. Atorvastatin added for LDL 145. Reports new tingling in both feet; B12 level and annual retinal exam are pending.",
    },
    visits: [
      {
        daysAgo: 215,
        transcript:
          "Doctor: Your fasting glucose is 210 and HbA1c is 8.9 percent. Tell me how you feel. Patient: Tired all the time, very thirsty, up three times a night to urinate. Doctor: This confirms type 2 diabetes. We start metformin 500 milligrams twice a day with meals. Please cut out soda and walk after dinner. We repeat labs in three months.",
        note: {
          chief_complaint: "Fatigue, thirst and nocturia",
          symptoms: ["Fatigue", "Polydipsia", "Nocturia three times a night"],
          diagnosis: "Type 2 diabetes mellitus, new diagnosis (HbA1c 8.9%)",
          treatment: "Metformin 500 mg twice daily. Stop sugary drinks. Walk after dinner.",
          follow_up: "Repeat labs in 3 months",
        },
      },
      {
        daysAgo: 120,
        transcript:
          "Doctor: HbA1c is down to 7.8. How is the metformin? Patient: Some nausea at first, fine now. I quit soda and walk every night. Doctor: Very good. We increase to 1000 milligrams twice a day. Your LDL is 145, so I am adding atorvastatin 20 milligrams at night. Come back in three months.",
        note: {
          chief_complaint: "Diabetes follow-up",
          symptoms: ["Initial nausea, resolved"],
          diagnosis: "Type 2 diabetes, improving (HbA1c 7.8%). Dyslipidemia.",
          treatment: "Increase metformin to 1000 mg twice daily. Add atorvastatin 20 mg at night.",
          follow_up: "Labs and review in 3 months",
        },
      },
      {
        daysAgo: 38,
        transcript:
          "Doctor: HbA1c 7.1, and you have lost five kilos. Patient: I feel much better. Lately I get some tingling in both feet at night. Doctor: Sensation on exam is still intact. Long term metformin can lower vitamin B12, so we will check it. Your pressure is 138 over 86 on amlodipine, keep it. You are also due for the retinal exam, I am referring you to ophthalmology. See you in three months.",
        note: {
          chief_complaint: "Diabetes follow-up, tingling in feet",
          symptoms: ["Tingling in both feet at night"],
          diagnosis: "Type 2 diabetes near target (HbA1c 7.1%). Possible early neuropathy or B12 deficiency.",
          treatment: "Continue metformin, atorvastatin and amlodipine. Check B12. Refer to ophthalmology for retinal exam.",
          follow_up: "Review in 3 months with HbA1c and B12",
        },
      },
    ],
    followUps: [
      { title: "Check vitamin B12 level for tingling in feet", category: "labs", inDays: -8 },
      { title: "Ophthalmology referral for annual retinal exam", category: "referral", inDays: 5 },
      { title: "HbA1c and diabetes review", category: "checkup", inDays: 52 },
    ],
    appointments: [{ inDays: 1, time: "10:30", reason: "Review B12 result and foot symptoms" }],
  },
  {
    name: "Priya Raman",
    birth_date: "1996-05-12",
    gender: "F",
    memory: {
      chronic_diseases: ["Migraine with aura"],
      allergies: ["Aspirin"],
      medications: ["Propranolol 40 mg twice daily", "Sumatriptan 50 mg as needed"],
      recurrent_symptoms: ["One-sided throbbing headache", "Visual aura", "Light sensitivity"],
      master_summary:
        "Migraine with aura that reached two attacks a week. On propranolol the frequency fell from about eight to three a month. Triggers are short sleep and the premenstrual week. Mother also has migraine.",
    },
    visits: [
      {
        daysAgo: 100,
        transcript:
          "Patient: I get throbbing pain behind my right eye, twice a week now, and zigzag lines before it starts. Light and noise are unbearable. Doctor: This is migraine with aura. Take sumatriptan 50 milligrams as soon as the aura starts. Given how often it happens, we start propranolol 40 milligrams twice a day. Keep a headache diary and come back in six weeks.",
        note: {
          chief_complaint: "Recurrent headaches with visual aura",
          symptoms: ["Right-sided throbbing pain", "Visual aura", "Photophobia", "Phonophobia"],
          diagnosis: "Migraine with aura, two attacks a week",
          treatment: "Sumatriptan 50 mg at onset. Propranolol 40 mg twice daily. Headache diary.",
          follow_up: "Review diary in 6 weeks",
        },
      },
      {
        daysAgo: 56,
        transcript:
          "Doctor: How does the diary look? Patient: Three attacks last month instead of eight, and shorter. All after sleeping under six hours, one before my period. Doctor: Great response. Same doses. Protect your sleep, especially that week. Let us review in three months.",
        note: {
          chief_complaint: "Migraine follow-up",
          symptoms: ["Three shorter attacks in the last month"],
          diagnosis: "Migraine with aura, clearly improved",
          treatment: "Continue propranolol 40 mg twice daily and sumatriptan as needed. Sleep hygiene.",
          follow_up: "Review in 3 months",
        },
      },
    ],
    followUps: [{ title: "Three month migraine review with headache diary", category: "checkup", inDays: 34 }],
    appointments: [{ inDays: 3, time: "14:00", reason: "Migraine review" }],
  },
  {
    name: "Daniel Okafor",
    birth_date: "1958-01-30",
    gender: "M",
    memory: {
      chronic_diseases: ["COPD", "Essential hypertension"],
      allergies: ["Penicillin"],
      medications: ["Tiotropium inhaler daily", "Salbutamol inhaler as needed", "Amlodipine 10 mg daily"],
      recurrent_symptoms: ["Breathlessness on stairs", "Morning cough"],
      master_summary:
        "Former heavy smoker with moderate COPD and hypertension. Stopped smoking eight months ago. One exacerbation treated with doxycycline and prednisone, fully recovered. Has not had this season's flu vaccine.",
    },
    visits: [
      {
        daysAgo: 270,
        transcript:
          "Patient: I get out of breath on one flight of stairs and cough every morning. Doctor: Your spirometry shows moderate obstruction, consistent with COPD. Start tiotropium once a day and use salbutamol when needed. The most important step is quitting smoking; I am referring you to the cessation program. Return in three months.",
        note: {
          chief_complaint: "Breathlessness and chronic morning cough",
          symptoms: ["Exertional dyspnea", "Productive morning cough"],
          diagnosis: "COPD, moderate, confirmed by spirometry",
          treatment: "Tiotropium daily. Salbutamol as needed. Smoking cessation program.",
          follow_up: "Review in 3 months",
        },
      },
      {
        daysAgo: 72,
        transcript:
          "Patient: Four days of more cough, green sputum and wheezing. Doctor: Oxygen is 93 percent and there is wheeze on both sides, no sign of pneumonia. This is a COPD exacerbation. Take doxycycline for five days, since you are allergic to penicillin, and prednisone 40 milligrams for five days. Keep tiotropium. Come back in two weeks, and get the flu vaccine once you recover.",
        note: {
          chief_complaint: "Worsening cough, green sputum and wheeze",
          symptoms: ["Increased cough", "Purulent sputum", "Wheeze"],
          diagnosis: "COPD exacerbation, no signs of pneumonia",
          treatment: "Doxycycline 5 days. Prednisone 40 mg 5 days. Continue tiotropium. Flu vaccine after recovery.",
          follow_up: "Check in 2 weeks",
        },
      },
    ],
    followUps: [
      { title: "Confirm recovery and give flu vaccine", category: "checkup", inDays: -40 },
      { title: "Yearly spirometry", category: "labs", inDays: 85 },
    ],
    appointments: [{ inDays: 4, time: "09:30", reason: "Breathing review and vaccine" }],
  },
  {
    name: "Sophie Nguyen",
    birth_date: "1992-11-05",
    gender: "F",
    memory: {
      chronic_diseases: ["Generalized anxiety disorder"],
      allergies: ["Latex"],
      medications: ["Sertraline 25 mg daily"],
      recurrent_symptoms: ["Panic attacks", "Trouble falling asleep", "Racing heart"],
      master_summary:
        "Two months of daily anxiety after a job change, with two panic attacks. Thyroid tests were normal. Started sertraline 25 mg and was referred for cognitive behavioral therapy. Reducing caffeine.",
    },
    visits: [
      {
        daysAgo: 21,
        transcript:
          "Patient: For two months my heart races out of nowhere and I cannot fall asleep. It started after I changed jobs. I drink four coffees a day. Doctor: This looks like anxiety, but I want to rule out the thyroid with TSH and free T4. Cut down to one coffee and try breathing in for four and out for six. Come back in two weeks.",
        note: {
          chief_complaint: "Anxiety, palpitations and insomnia",
          symptoms: ["Palpitations", "Insomnia", "Poor concentration"],
          diagnosis: "Probable generalized anxiety disorder, pending thyroid tests",
          treatment: "Order TSH and free T4. Reduce caffeine. Paced breathing.",
          follow_up: "Return in 2 weeks with results",
        },
      },
      {
        daysAgo: 6,
        transcript:
          "Doctor: Your thyroid tests are normal. Patient: I had two panic attacks this week, one in a meeting. Doctor: We will start sertraline 25 milligrams every morning and I am referring you to a psychologist for cognitive behavioral therapy. It can take two to three weeks to work; call if you feel worse. See you in three weeks.",
        note: {
          chief_complaint: "Ongoing anxiety and new panic attacks",
          symptoms: ["Two panic attacks", "Insomnia"],
          diagnosis: "Generalized anxiety disorder with panic attacks. Thyroid normal.",
          treatment: "Start sertraline 25 mg daily. Refer for cognitive behavioral therapy.",
          follow_up: "Review sertraline response in 3 weeks",
        },
      },
    ],
    followUps: [
      { title: "Assess sertraline response and side effects", category: "medication", inDays: 15 },
      { title: "Confirm first therapy session is booked", category: "referral", inDays: -1 },
    ],
    appointments: [{ inDays: 0, time: "11:15", reason: "Early check on sertraline tolerance" }],
  },
  {
    name: "Liam Walsh",
    birth_date: "2016-06-18",
    gender: "M",
    memory: {
      chronic_diseases: ["Asthma"],
      allergies: ["Peanuts"],
      medications: ["Fluticasone inhaler twice daily", "Salbutamol inhaler as needed", "Epinephrine auto-injector"],
      recurrent_symptoms: ["Night cough", "Wheeze with exercise"],
      master_summary:
        "Child with persistent asthma and peanut allergy. Night cough and wheeze with sport led to starting a daily inhaled steroid. Mother has an asthma action plan and an epinephrine auto-injector for school.",
    },
    visits: [
      {
        daysAgo: 62,
        transcript:
          "Mother: He coughs at night and wheezes at football, using the blue inhaler four times a week. Doctor: His asthma is not controlled. We add fluticasone two puffs morning and night with the spacer, and keep salbutamol for symptoms. Here is a written action plan. Keep the epinephrine for the peanut allergy at school too. Review in two months.",
        note: {
          chief_complaint: "Night cough and wheeze with exercise",
          symptoms: ["Night cough", "Exercise wheeze"],
          diagnosis: "Persistent asthma, not controlled",
          treatment: "Start fluticasone twice daily with spacer. Salbutamol as needed. Written action plan.",
          follow_up: "Review control in 2 months",
        },
      },
      {
        daysAgo: 1,
        isSigned: false,
        transcript:
          "Mother: Much better, he has only needed the blue inhaler once this month and sleeps through. Doctor: Chest is clear and peak flow is good. Keep the same fluticasone dose through winter and check his spacer technique. Flu vaccine today. We will see him in three months.",
        note: {
          chief_complaint: "Asthma follow-up",
          symptoms: ["Salbutamol used once this month"],
          diagnosis: "Asthma, well controlled",
          treatment: "Continue fluticasone through winter. Review spacer technique. Flu vaccine given.",
          follow_up: "Review in 3 months",
        },
      },
    ],
    followUps: [{ title: "Two month asthma control review", category: "checkup", inDays: -1, isDone: true }],
    appointments: [{ inDays: -1, time: "16:00", reason: "Asthma follow-up", isCompleted: true }],
  },
  {
    name: "Helen Brooks",
    birth_date: "1952-09-09",
    gender: "F",
    memory: {
      chronic_diseases: ["Hypothyroidism", "Knee osteoarthritis"],
      allergies: [],
      medications: ["Levothyroxine 75 mcg daily", "Acetaminophen 1 g as needed"],
      recurrent_symptoms: ["Right knee pain"],
      master_summary:
        "Hypothyroidism stable on levothyroxine and right knee osteoarthritis managed with exercise and acetaminophen. Lives alone and walks with a cane outdoors. Anti-inflammatories are avoided because of her age.",
    },
    visits: [
      {
        daysAgo: 135,
        transcript:
          "Patient: My right knee hurts going downstairs. I still take my thyroid pill every morning. Doctor: The exam and X-ray fit osteoarthritis. Use acetaminophen up to 1 gram three times a day if needed and start physical therapy; I prefer to avoid anti-inflammatories at your age. Your TSH is 2.4, so levothyroxine stays at 75. Come back in four months.",
        note: {
          chief_complaint: "Right knee pain",
          symptoms: ["Pain going downstairs", "Morning stiffness"],
          diagnosis: "Right knee osteoarthritis. Hypothyroidism, stable (TSH 2.4).",
          treatment: "Acetaminophen as needed. Physical therapy. Continue levothyroxine 75 mcg.",
          follow_up: "Review in 4 months",
        },
      },
    ],
    followUps: [{ title: "Repeat TSH and review knee after physical therapy", category: "labs", inDays: -15 }],
    appointments: [{ inDays: 8, time: "10:00", reason: "Knee and thyroid review" }],
  },
];
