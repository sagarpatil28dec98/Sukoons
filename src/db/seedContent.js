const fs = require('node:fs');

const COURSES = [
  {
    slug: 'beginner-english',
    title: 'Beginner English Foundation',
    category: 'English Grammar & Core Fluency',
    level: 'Beginner',
    duration_weeks: 6,
    sessions_count: 12,
    summary: 'Build everyday English confidence from scratch: parts of speech, sentence order, articles, and daily conversations.',
    description:
      'Designed for learners who understand basic words but hesitate to form full sentences. Combine simple grammar rules with calm 1-on-1 audio drills so speaking feels natural instead of memorized.',
    syllabus: [
      'Week 1: Parts of Speech, Nouns & Pronouns (Stop saying "Myself...")',
      'Week 2: Simple Sentence Formation (Subject + Verb + Object)',
      'Week 3: Articles (a, an, the) & Everyday Prepositions (at, on, in)',
      'Week 4: Present & Past Habits (Simple Present & Simple Past)',
      'Week 5: Polite Questions & Daily Conversation Starters',
      'Week 6: Review, Guided Audio Role-Plays & Progress Assessment',
    ],
    outcomes: [
      'Form grammatically complete everyday sentences without translating word-by-word',
      'Introduce yourself clearly and ask polite daily questions',
      'Eliminate common beginner errors with articles and prepositions',
    ],
  },
  {
    slug: 'intermediate-english',
    title: 'Intermediate English & Grammar Clarity',
    category: 'Structured Grammar & Fluency',
    level: 'Intermediate',
    duration_weeks: 6,
    sessions_count: 12,
    summary: 'Connect ideas smoothly using tenses, subject-verb agreement, conjunctions, and modal verbs.',
    description:
      'For learners who can hold short conversations but make tense slips or lose structure in longer explanations. Every session pairs targeted grammar repair with live speaking re-runs.',
    syllabus: [
      'Week 1: Core Tenses Mastery (Present Perfect vs. Simple Past)',
      'Week 2: Subject-Verb Agreement in Complex Sentences',
      'Week 3: Conjunctions & Smooth Idea Transitions',
      'Week 4: Modal Verbs for Polite Requests & Advice',
      'Week 5: Active vs. Passive Voice & Reported Speech',
      'Week 6: Punctuation for Clean Emails & Live Fluency Check',
    ],
    outcomes: [
      'Speak about past experiences, ongoing projects, and future plans accurately',
      'Replace choppy fragments with well-connected spoken explanations',
      'Write cleaner workplace messages with accurate punctuation',
    ],
  },
  {
    slug: 'advanced-english',
    title: 'Advanced English & Nuanced Expression',
    category: 'Precision & Executive Fluency',
    level: 'Advanced',
    duration_weeks: 8,
    sessions_count: 16,
    summary: 'Eliminate fossilized grammar traps, sharpen vocal modulation, and persuade clearly under pressure.',
    description:
      'Tailored for professionals and advanced learners aiming for effortless precision, executive presence, subtle modal nuance, and zero filler-word clutter in high-stakes discussions.',
    syllabus: [
      'Week 1–2: Eliminating Fossilized Grammar Traps & Redundancies',
      'Week 3–4: Structured Thinking (PREP & Executive Summaries)',
      'Week 5–6: Indirect Questions, Diplomatic Disagreement & Saying No',
      'Week 7–8: Vocal Dynamics (Pitch, Pace, Strategic Pauses) & Live Mock Panels',
    ],
    outcomes: [
      'Deliver concise, structured arguments in leadership and client meetings',
      'Handle unexpected follow-up questions without rushing or filler words',
      'Master diplomatic phrasing for boundaries and feedback',
    ],
  },
  {
    slug: 'spoken-english',
    title: 'Spoken English & Real-World Fluency',
    category: 'Spoken English',
    level: 'All Levels',
    duration_weeks: 4,
    sessions_count: 8,
    summary: '1-on-1 live audio practice focused on pronunciation, daily conversations, pacing, and filler-word control.',
    description:
      'No video cameras and no crowded classrooms. You speak on a live 30-minute audio call, receive immediate gentle correction on tone, wording, and pronunciation, and repeat the line smoothly.',
    syllabus: [
      'Module 1: Pacing, Breath Control & Replacing "Um/Uh" with Pauses',
      'Module 2: Everyday Dialogues (Phone Calls, Small Talk, Errands)',
      'Module 3: Pronunciation Clarity & Word Stress Patterns',
      'Module 4: Thinking in English & Real-Time Rephrasing Drills',
    ],
    outcomes: [
      'Reduce speaking anxiety and rushed delivery',
      'Sound clearer on phone and video calls without straining',
      'Build a repeatable 15-minute daily spoken practice habit',
    ],
  },
  {
    slug: 'business-english',
    title: 'Business English & Workplace Communication',
    category: 'Workplace Communication',
    level: 'Intermediate',
    duration_weeks: 6,
    sessions_count: 12,
    summary: 'Lead stand-ups, handle client calls, write crisp updates, and practice active listening at work.',
    description:
      'Built for working professionals who want their English and vocal presence to match their technical skill. Practice status updates, stakeholder pushback, and client explanations in real scenarios.',
    syllabus: [
      'Module 1: Crisp Daily Stand-Ups & Project Updates (PREP Framework)',
      'Module 2: Client Calls, Active Listening & Clarifying Requirements',
      'Module 3: Polite Pushback & Saying "No" Professionally',
      'Module 4: Email Clarity, Tone & Meeting Follow-Ups',
    ],
    outcomes: [
      'Run structured client and team calls without rambling',
      'Set professional boundaries politely and clearly',
      'Listen actively and summarize action items accurately',
    ],
  },
  {
    slug: 'interview-preparation',
    title: 'Interview Preparation & Self-Introduction',
    category: 'Career Communication',
    level: 'All Levels',
    duration_weeks: 4,
    sessions_count: 8,
    summary: 'Master your 60-second introduction, STAR behavioral stories, and calm delivery in audio mock interviews.',
    description:
      'Focused preparation for job seekers and campus candidates. Craft your Present-Past-Future introduction, refine grammar in your career stories, and rehearse tough interview questions live.',
    syllabus: [
      'Session 1–2: The 60-Second Present–Past–Future Introduction',
      'Session 3–4: Structuring Achievement Stories (STAR Method)',
      'Session 5–6: Handling Weakness, Gap & Salary Questions Calmly',
      'Session 7–8: Full Timed Audio Mock Interviews + Action Notes',
    ],
    outcomes: [
      'Deliver a memorable, natural 60-second introduction',
      'Answer behavioral questions clearly using active voice and strong verbs',
      'Stay steady when asked unexpected follow-up questions',
    ],
  },
];

function getLiveBlogSeed() {
  const existingPath = '/tmp/live_posts.json';
  let livePosts = [];
  if (fs.existsSync(existingPath)) {
    try {
      livePosts = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
    } catch (_) {
      livePosts = [];
    }
  }

  // Fallback embedded copies of the 8 existing live articles in case /tmp is cleared
  if (!livePosts.length) {
    livePosts = [
      {
        slug: 'how-to-eliminate-filler-words-in-14-days',
        category: 'Spoken Fluency & Articulation',
        read_time: '4 Mins',
        title: 'How to Eliminate Filler Words ("Um," "Uh," "Like") in 14 Days',
        excerpt: 'A practical guide to replacing nervous speech habits with confident, deliberate pauses.',
        content: `<p>Habitual filler words like "um," "uh," "basically," and "you know" rarely mean you lack knowledge. In most cases, they happen when your mouth moves faster than your thoughts—or when you feel pressured to fill every second of silence during a conversation.</p>
<h2>Why Filler Words Hurt Your Presence</h2>
<p>In professional discussions, interviews, and presentations, excessive fillers dilute your core message and make well-researched ideas sound uncertain. Replacing a filler word with a one-second silent pause immediately signals composure and authority.</p>
<h2>A 3-Step Daily Practice Routine</h2>
<ul>
<li><strong>Record a 60-Second Voice Note:</strong> Pick a random everyday topic—such as explaining how your morning routine works—and record yourself speaking without a script. Count how many times you use a filler word. Awareness alone reduces usage by nearly 40%.</li>
<li><strong>Master the "Silent Breath" Technique:</strong> Whenever you feel the urge to say "um" while searching for the next word, close your mouth, take a quiet breath through your nose, and resume speaking. To the listener, a two-second pause sounds thoughtful, not hesitant.</li>
<li><strong>Slow Your Speaking Pace by 15%:</strong> Most people speak at 150–170 words per minute when nervous. Deliberately slowing down gives your brain the extra fraction of a second needed to structure the next sentence cleanly.</li>
</ul>
<h2>How 1-on-1 Audio Practice Helps</h2>
<p>Breaking ingrained speech habits is difficult on your own because you stop noticing your own fillers. Working with a communication coach in live audio drills gives you real-time feedback every time a filler slips in, helping you build clean speaking reflexes within two weeks.</p>`,
      },
      {
        slug: 'the-prep-framework-how-to-structure-your-thoughts-before-you-speak',
        category: 'Personality Development & Executive Presence',
        read_time: '5 Mins',
        title: 'The PREP Framework: How to Structure Your Thoughts Before You Speak',
        excerpt: 'Never ramble again. Learn the four-part communication formula used by leaders and presenters.',
        content: `<p>Have you ever been asked an unexpected question in a meeting and started talking before knowing where your sentence would land? The PREP framework keeps spoken answers crisp, logical, and memorable.</p>
<h2>What PREP Stands For</h2>
<ul>
<li><strong>P — Point:</strong> State your main answer or takeaway in one direct sentence first.</li>
<li><strong>R — Reason:</strong> Explain why that point matters in one or two focused lines.</li>
<li><strong>E — Example:</strong> Share a quick, concrete example, number, or real situation.</li>
<li><strong>P — Point (Restated):</strong> Close cleanly by summarizing your core recommendation.</li>
</ul>
<h2>Example in Practice</h2>
<p>"I recommend scheduling a weekly 15-minute alignment call (Point), because small blockers are easier to clear early than on Friday afternoon (Reason). Last month, our support team cut follow-up emails in half with a brief Tuesday check-in (Example). A short weekly sync keeps everyone moving smoothly (Point)."</p>`,
      },
      {
        slug: 'overcoming-speaking-anxiety-practical-exposure-exercises-that-work',
        category: 'Communication Wellness',
        read_time: '5 Mins',
        title: 'Overcoming Speaking Anxiety: Practical Exposure Exercises That Work',
        excerpt: 'Evidence-based vocal and cognitive techniques to stay calm during high-stakes conversations.',
        content: `<p>Speaking anxiety is not a personal flaw—it is a normal stress response when you feel evaluated. Waiting until you "feel fearless" before speaking keeps you stuck. Calm fluency comes from small, repeatable exposure exercises.</p>
<h2>Three Low-Pressure Exercises</h2>
<ul>
<li><strong>The 4-6 Breathing Reset:</strong> Inhale gently for 4 seconds and exhale slowly for 6 seconds before joining a call. Longer exhales settle your heart rate and relax your vocal cords.</li>
<li><strong>Single-Sentence Ownership:</strong> In your next meeting, aim to contribute one clear observation early so the tension of staying silent does not build up.</li>
<li><strong>Audio-First Practice:</strong> Practicing on live 1-on-1 audio calls removes camera self-consciousness so you can focus purely on clarity and tone.</li>
</ul>`,
      },
      {
        slug: 'passive-hearing-vs-active-listening-the-most-underrated-leadership-skill',
        category: 'Interpersonal & Workplace Communication',
        read_time: '4 Mins',
        title: 'Passive Hearing vs. Active Listening: The Most Underrated Leadership Skill',
        excerpt: 'How better listening transforms workplace collaboration, client trust, and personal clarity.',
        content: `<p>Most people listen only long enough to plan their reply. Active listening means holding attention on the speaker's words, tone, and underlying goal before responding.</p>
<h2>Habits That Build Active Listening</h2>
<ul>
<li><strong>Wait Two Seconds:</strong> After someone finishes speaking, pause for two calm beats before replying. It prevents interruptions and shows respect.</li>
<li><strong>Paraphrase Back:</strong> Confirm alignment with lines like, "So if I understand correctly, the priority this week is..."</li>
<li><strong>Ask Open Questions:</strong> Replace "Is that fine?" with "What part needs clarification first?"</li>
</ul>`,
      },
      {
        slug: 'vocal-modulation-101-how-pitch-pace-and-volume-shape-credibility',
        category: 'Vocal Dynamics',
        read_time: '4 Mins',
        title: 'Vocal Modulation 101: How Pitch, Pace, and Volume Shape Credibility',
        excerpt: 'Why how you say something carries as much weight as the words you choose.',
        content: `<p>Great grammar and strong vocabulary lose impact when delivered in a rushed monotone or when every statement rises at the end like a question.</p>
<h2>Three Levers You Can Adjust Today</h2>
<ul>
<li><strong>Pace:</strong> Aim for roughly 120–140 words per minute in explanations, slowing slightly on key numbers or conclusions.</li>
<li><strong>Pitch:</strong> Land important statements with a steady downward inflection rather than trailing upward.</li>
<li><strong>Volume:</strong> Project comfortably from your breath rather than straining your throat.</li>
</ul>`,
      },
      {
        slug: 'how-to-say-no-professionally-without-damaging-relationships',
        category: 'Communication Wellness & Boundaries',
        read_time: '4 Mins',
        title: 'How to Say "No" Professionally Without Damaging Relationships',
        excerpt: 'Assertive phrasing templates for setting healthy boundaries at work and in daily life.',
        content: `<p>Saying yes to every request leads to burnout and missed deadlines. Polite, clear refusal protects both your time and your working relationships.</p>
<h2>Clean Phrasing Templates</h2>
<ul>
<li><strong>Acknowledge + Constraint + Alternative:</strong> "Thanks for thinking of me for this. My bandwidth is full until Thursday, so I can't take it on today—would Friday morning work, or should we loop in Priya?"</li>
<li><strong>Scope Clarification:</strong> "I can deliver the core draft by 4 PM; the extended appendix would move to tomorrow morning."</li>
</ul>`,
      },
      {
        slug: 'mastering-the-60-second-self-introduction-for-interviews-and-networking',
        category: 'Career & Personality Development',
        read_time: '4 Mins',
        title: 'Mastering the 60-Second Self-Introduction for Interviews and Networking',
        excerpt: 'A clean Present–Past–Future formula to answer "Tell me about yourself" with impact.',
        content: `<p>"Tell me about yourself" is not an invitation to recite your resume line by line. A crisp 60-second introduction follows the Present–Past–Future structure.</p>
<h2>Present – Past – Future</h2>
<ul>
<li><strong>Present (20 sec):</strong> Who you are today and what you focus on ("I am a software analyst focusing on customer onboarding...").</li>
<li><strong>Past (20 sec):</strong> One or two highlights or relevant skills you built previously.</li>
<li><strong>Future (20 sec):</strong> Why this role, conversation, or next step excites you.</li>
</ul>`,
      },
      {
        slug: 'why-1-on-1-audio-coaching-accelerates-spoken-confidence-faster-than-self-study',
        category: 'Learning Methodology',
        read_time: '4 Mins',
        title: 'Why 1-on-1 Audio Coaching Accelerates Spoken Confidence Faster Than Self-Study',
        excerpt: 'How live feedback loops bridge the gap between knowing English rules and speaking fluently.',
        content: `<p>Reading grammar books and watching videos builds passive recognition—you understand English when you hear it, yet freeze when it is your turn to speak.</p>
<h2>Why Live Feedback Matters</h2>
<p>In a 1-on-1 audio session, a coach hears your hesitation, tense slip, or rushed pacing in real time, helps you correct it gently, and has you repeat the sentence immediately while the correction is fresh. That immediate loop turns passive knowledge into spoken muscle memory.</p>`,
      },
    ];
  }

  const newPosts = [
    {
      slug: '10-grammar-rules-that-instantly-improve-spoken-english',
      category: 'Grammar Tips',
      read_time: '5 Mins',
      title: '10 Grammar Rules That Instantly Improve Your Spoken English',
      excerpt: 'Focus on the high-impact everyday grammar rules that show up in 80% of conversations and interviews.',
      content: `<p>You do not need to memorize a 500-page textbook before speaking English confidently. Fixing a small group of high-frequency grammar patterns immediately makes your speech sound clearer and more natural.</p>
<h2>High-Impact Rules to Master First</h2>
<ul>
<li><strong>Introduce yourself with "I am" or "My name is":</strong> Avoid starting with "Myself...".</li>
<li><strong>Match "Did" with the base verb:</strong> Say "Did you send it?" instead of "Did you sent it?"</li>
<li><strong>Drop extra prepositions after "discuss":</strong> Say "Let's discuss the plan", not "discuss about the plan".</li>
<li><strong>Keep "Everyone" and "Each" singular:</strong> "Everyone has a role", not "Everyone have".</li>
<li><strong>Pair "One of my" with a plural noun and singular verb:</strong> "One of my colleagues is joining."</li>
</ul>
<p>Practice these rules inside our <a href="/english-grammar">18-topic English Grammar curriculum</a> and test yourself with quick daily quizzes.</p>`,
    },
    {
      slug: 'everyday-english-vocabulary-upgrade-simple-to-professional',
      category: 'Vocabulary',
      read_time: '4 Mins',
      title: 'Everyday Vocabulary Upgrades: From Hesitant Phrasing to Crisp Workplace English',
      excerpt: 'Natural, simple replacements for overused phrases like "do the needful" and "revert back".',
      content: `<p>Strong vocabulary is not about using rare, complicated words—it is about choosing clear, modern phrases that sound natural to any listener.</p>
<h2>Simple Upgrades You Can Use Today</h2>
<ul>
<li>Instead of <em>"Please revert back"</em> → say <strong>"Please reply when you have an update."</strong></li>
<li>Instead of <em>"I am having a doubt"</em> → say <strong>"I have a question about this point."</strong></li>
<li>Instead of <em>"Let's discuss about this"</em> → say <strong>"Let's review this together."</strong></li>
<li>Instead of <em>"I didn't got time"</em> → say <strong>"I didn't get a chance to review it yet."</strong></li>
</ul>`,
    },
    {
      slug: 'how-to-answer-behavioral-interview-questions-with-clear-grammar',
      category: 'Interview Preparation',
      read_time: '5 Mins',
      title: 'How to Answer Behavioral Interview Questions with Clear Tenses and Active Voice',
      excerpt: 'Use Simple Past and Active Voice to make your project stories sound confident and specific.',
      content: `<p>During interviews, switching accidentally between past and present tenses can make your stories harder to follow. Using Simple Past + Active Voice keeps your answers crisp.</p>
<h2>Structure Your Story</h2>
<ul>
<li><strong>Situation & Task (Past):</strong> "Last quarter, our onboarding flow had a 20% drop-off."</li>
<li><strong>Action (Active Past):</strong> "I interviewed five new users, redesigned the welcome guide, and coordinated with engineering."</li>
<li><strong>Result (Past + Present impact):</strong> "Completion rose by 18%, and the team still uses that checklist today."</li>
</ul>`,
    },
    {
      slug: 'five-daily-communication-habits-for-working-professionals',
      category: 'Communication Skills',
      read_time: '4 Mins',
      title: '5 Daily Communication Habits for Working Professionals',
      excerpt: 'Short 10-minute habits that steadily build clarity in meetings, calls, and written updates.',
      content: `<p>Fluency grows through small daily repetition, not occasional weekend cramming. Five simple habits fit easily into a busy workday.</p>
<ul>
<li><strong>Summarize one meeting point in two sentences</strong> before speaking.</li>
<li><strong>Read one short paragraph aloud</strong> each morning to warm up articulation.</li>
<li><strong>Replace one filler word per week</strong> with a calm silent pause.</li>
<li><strong>Check subject-verb agreement</strong> on your first email of the day.</li>
<li><strong>Book a weekly 1-on-1 feedback call</strong> so blind spots get corrected early.</li>
</ul>`,
    },
  ];

  const today = '2026-12-05';
  const combined = [...livePosts, ...newPosts].map((p, idx) => ({
    ...p,
    author_name: 'Find Sukoons Editorial & Soft-Skills Training Team',
    published_at: idx >= livePosts.length ? '2026-12-12' : today,
  }));

  return combined;
}

const PRACTICE_QUIZZES = [
  {
    slug: 'free-grammar-assessment',
    title: 'Free English Grammar & Fluency Level Assessment',
    quiz_type: 'assessment',
    level: 'Mixed',
    description: '12 quick questions spanning Beginner, Intermediate, and Advanced English grammar to discover your recommended learning path.',
    time_limit_mins: 12,
    questions: [
      {
        question_type: 'mcq',
        prompt: '1. Choose the correct self-introduction:',
        options: ['Myself Aarav, I am an engineer.', 'I am Aarav, and I work as an engineer.', 'Me Aarav working as engineer.', 'Mine name is Aarav.'],
        correct_answer: 'I am Aarav, and I work as an engineer.',
        explanation: 'Never use "myself" as a subject; use "I am" or "My name is".',
      },
      {
        question_type: 'mcq',
        prompt: '2. Choose the correct article: "We have ___ 1-on-1 audio session at 6 PM."',
        options: ['an', 'a', 'the', 'no article'],
        correct_answer: 'a',
        explanation: '"1-on-1" starts with a /w/ consonant sound ("one"), so use "a".',
      },
      {
        question_type: 'fill_blank',
        prompt: '3. Fill in the blank: "Did you ___ (receive) my email yesterday?"',
        options: ['received', 'receive', 'receiving', 'receives'],
        correct_answer: 'receive',
        explanation: 'After "Did", always use the base verb ("receive").',
      },
      {
        question_type: 'mcq',
        prompt: '4. Choose the right prepositions: "The workshop starts ___ 10 AM ___ Monday."',
        options: ['in / on', 'on / at', 'at / on', 'at / in'],
        correct_answer: 'at / on',
        explanation: 'Use "at" for clock time and "on" for days of the week.',
      },
      {
        question_type: 'correction',
        prompt: '5. Pick the corrected version of: "Let us discuss about the syllabus."',
        options: ['Let us discuss on the syllabus.', 'Let us discuss the syllabus.', 'Let us discussing about the syllabus.', 'Let us discuss for the syllabus.'],
        correct_answer: 'Let us discuss the syllabus.',
        explanation: '"Discuss" takes a direct object without "about".',
      },
      {
        question_type: 'mcq',
        prompt: '6. Choose the right verb: "Everyone in our batch ___ practicing daily."',
        options: ['are', 'were', 'is', 'have'],
        correct_answer: 'is',
        explanation: '"Everyone" is grammatically singular and takes "is".',
      },
      {
        question_type: 'mcq',
        prompt: '7. Complete: "I ___ in this company since 2023."',
        options: ['work', 'am working', 'have been working', 'worked'],
        correct_answer: 'have been working',
        explanation: 'Actions starting in the past and continuing to now use Present Perfect Continuous.',
      },
      {
        question_type: 'mcq',
        prompt: '8. Which sentence uses a conjunction cleanly?',
        options: ['Although it was late, but he joined.', 'Although it was late, he joined.', 'Because it was late, so he joined.', 'Unless you don\'t try, you fail.'],
        correct_answer: 'Although it was late, he joined.',
        explanation: 'Do not combine "Although" and "but" in one sentence.',
      },
      {
        question_type: 'mcq',
        prompt: '9. Choose the polite indirect question:',
        options: ['Could you tell me where is the meeting link?', 'Could you tell me where the meeting link is?', 'Could you tell me where does the link be?', 'Tell me where is the link?'],
        correct_answer: 'Could you tell me where the meeting link is?',
        explanation: 'Embedded questions keep statement word order ("the meeting link is").',
      },
      {
        question_type: 'correction',
        prompt: '10. Pick the error-free sentence:',
        options: ['One of my friend lives in Surat.', 'One of my friends live in Surat.', 'One of my friends lives in Surat.', 'One of friends lives in Surat.'],
        correct_answer: 'One of my friends lives in Surat.',
        explanation: '"One of" + plural noun ("friends") + singular verb ("lives").',
      },
      {
        question_type: 'mcq',
        prompt: '11. Choose the natural closing line:',
        options: ['I look forward to meet you.', 'I look forward to meeting you.', 'Please revert back to me.', 'Please do the needful.'],
        correct_answer: 'I look forward to meeting you.',
        explanation: '"Look forward to" takes a gerund (-ing) or noun.',
      },
      {
        question_type: 'mcq',
        prompt: '12. Convert to passive: "The coach is reviewing the recording."',
        options: ['The recording is reviewed by the coach.', 'The recording is being reviewed by the coach.', 'The recording was reviewed by the coach.', 'The recording has been reviewed by the coach.'],
        correct_answer: 'The recording is being reviewed by the coach.',
        explanation: 'Present continuous active ("is reviewing") becomes "is being reviewed".',
      },
    ],
  },
  {
    slug: 'fill-in-the-blanks-everyday-grammar',
    title: 'Fill-in-the-Blanks: Everyday Grammar & Prepositions',
    quiz_type: 'practice',
    level: 'Beginner',
    description: 'Practice choosing the right articles, prepositions, and verb forms in realistic daily sentences.',
    time_limit_mins: 8,
    questions: [
      {
        question_type: 'fill_blank',
        prompt: 'She has been preparing for her interview ___ three weeks.',
        options: ['since', 'for', 'from', 'during'],
        correct_answer: 'for',
        explanation: 'Use "for" with a duration ("three weeks").',
      },
      {
        question_type: 'fill_blank',
        prompt: 'It took ___ hour to organize all the speaking notes.',
        options: ['a', 'an', 'the', 'no article'],
        correct_answer: 'an',
        explanation: '"Hour" starts with a silent "h" (vowel sound), so use "an".',
      },
      {
        question_type: 'fill_blank',
        prompt: 'Each of the learners ___ a personal practice plan.',
        options: ['have', 'has', 'are having', 'were having'],
        correct_answer: 'has',
        explanation: '"Each" is singular and takes "has".',
      },
      {
        question_type: 'fill_blank',
        prompt: 'We will meet ___ Friday afternoon to review your audio recording.',
        options: ['in', 'at', 'on', 'by'],
        correct_answer: 'on',
        explanation: 'Days of the week ("Friday afternoon") take "on".',
      },
      {
        question_type: 'fill_blank',
        prompt: 'He spoke ___ during the panel so everyone could follow.',
        options: ['calm', 'calmly', 'calmer', 'calmness'],
        correct_answer: 'calmly',
        explanation: 'An adverb ("calmly") modifies the verb "spoke".',
      },
    ],
  },
  {
    slug: 'sentence-correction-challenge',
    title: 'Sentence Correction: Workplace & Interview English',
    quiz_type: 'practice',
    level: 'Intermediate',
    description: 'Spot and fix common mistakes in professional emails, introductions, and client calls.',
    time_limit_mins: 8,
    questions: [
      {
        question_type: 'correction',
        prompt: 'Fix: "He told to me that the call was moved to 5 PM."',
        options: ['He said me that the call was moved to 5 PM.', 'He told me that the call was moved to 5 PM.', 'He told to me the call moved to 5 PM.', 'He speaking me that the call moved to 5 PM.'],
        correct_answer: 'He told me that the call was moved to 5 PM.',
        explanation: '"Tell" takes a direct object ("me") without "to".',
      },
      {
        question_type: 'correction',
        prompt: 'Fix: "I didn\'t knew that the PDF was already uploaded."',
        options: ['I didn\'t known that the PDF was already uploaded.', 'I didn\'t know that the PDF was already uploaded.', 'I not knew that the PDF was already uploaded.', 'I wasn\'t knew that the PDF was already uploaded.'],
        correct_answer: 'I didn\'t know that the PDF was already uploaded.',
        explanation: 'Use the base verb "know" after "didn\'t".',
      },
      {
        question_type: 'correction',
        prompt: 'Fix: "She speaks fluently English in client meetings."',
        options: ['She fluently speaks English in client meetings.', 'She speaks English fluently in client meetings.', 'Both A and B are acceptable; "speaks English fluently" is most standard.', 'She speak English fluently in client meetings.'],
        correct_answer: 'Both A and B are acceptable; "speaks English fluently" is most standard.',
        explanation: 'Never split the verb ("speaks") and direct object ("English") with "fluently".',
      },
      {
        question_type: 'correction',
        prompt: 'Fix: "The team updated it\'s schedule for Monday\'s."',
        options: ['The team updated its schedule for Mondays.', 'The team updated it\'s schedule for Mondays.', 'The team updated its\' schedule for Monday\'s.', 'The team updated their\'s schedule for Mondays.'],
        correct_answer: 'The team updated its schedule for Mondays.',
        explanation: '"Its" (possessive) and plural "Mondays" take no apostrophes.',
      },
      {
        question_type: 'correction',
        prompt: 'Fix: "Although I prepared well, but I spoke too fast."',
        options: ['Although I prepared well, I spoke too fast.', 'Although I prepared well, so I spoke too fast.', 'Because I prepared well, but I spoke too fast.', 'I prepared well although but spoke too fast.'],
        correct_answer: 'Although I prepared well, I spoke too fast.',
        explanation: 'Use "Although" without "but".',
      },
    ],
  },
  {
    slug: 'reading-comprehension-workplace-clarity',
    title: 'Reading Comprehension: Structured Speaking at Work',
    quiz_type: 'comprehension',
    level: 'Intermediate',
    description: 'Read a short passage on clear workplace communication and answer 4 comprehension questions.',
    time_limit_mins: 10,
    passage_text:
      'Many capable professionals hesitate in meetings not because they lack ideas, but because they try to explain every detail at once. When listeners hear a long background story before the main recommendation, attention drops within twenty seconds. A simple habit—stating your core conclusion in one crisp sentence first, then adding one supporting reason and a concrete example—helps teams make decisions faster. Equally important is pacing: slowing down slightly and pausing for one full breath between points signals composure and gives listeners time to process key numbers or requests.',
    questions: [
      {
        question_type: 'mcq',
        prompt: 'According to the passage, why do many capable professionals struggle in meetings?',
        options: ['They lack technical knowledge.', 'They try to share too many details at once before the main point.', 'They speak too quietly.', 'They refuse to give examples.'],
        correct_answer: 'They try to share too many details at once before the main point.',
        explanation: 'The passage notes that starting with a long background before the main recommendation reduces listener attention.',
      },
      {
        question_type: 'mcq',
        prompt: 'What happens when a speaker delays their main recommendation?',
        options: ['Listeners ask more questions.', 'Attention drops within about twenty seconds.', 'Meetings end earlier.', 'Everyone takes detailed notes.'],
        correct_answer: 'Attention drops within about twenty seconds.',
        explanation: 'Line 2 explicitly mentions attention dropping within twenty seconds.',
      },
      {
        question_type: 'mcq',
        prompt: 'Which structure does the passage recommend?',
        options: ['Long background → apology → question', 'Core conclusion first → supporting reason → concrete example', 'Example → greeting → detailed history', 'Reading slides word-for-word'],
        correct_answer: 'Core conclusion first → supporting reason → concrete example',
        explanation: 'Stating the core conclusion first followed by a reason and example helps teams decide faster.',
      },
      {
        question_type: 'mcq',
        prompt: 'What benefit does pausing for one breath between points provide?',
        options: ['It hides lack of preparation.', 'It signals composure and lets listeners process key details.', 'It increases speaking speed.', 'It replaces the need for examples.'],
        correct_answer: 'It signals composure and lets listeners process key details.',
        explanation: 'Slowing down and pausing signals composure and gives listeners time to absorb key facts.',
      },
    ],
  },
];

const RESOURCE_DEFINITIONS = [
  {
    title: 'Essential 18-Topic English Grammar Quick Reference',
    category: 'Grammar Notes',
    level: 'All Levels',
    description: 'Concise summary of parts of speech, tenses, prepositions, subject-verb agreement, and common error fixes.',
    file_name: 'findsukoons-grammar-quick-reference.pdf',
    pdf: {
      title: 'Find Sukoons - Essential English Grammar Quick Reference',
      subtitle: 'Beginner-friendly rules & everyday corrections | findsukoons',
      sections: [
        {
          heading: '1. Core Sentence Order & Articles',
          lines: [
            'Pattern: Subject + Verb + Object + Place + Time ("I practice speaking at home every evening.").',
            'Use "a" before consonant sounds (a university, a one-hour call); use "an" before vowel sounds (an hour, an MBA).',
          ],
        },
        {
          heading: '2. High-Frequency Prepositions & Verbs',
          lines: [
            'Time: AT 9:00 AM | ON Monday | IN December / IN the morning.',
            'No extra preposition after discuss, reach, enter, or reply ("Let us discuss the syllabus").',
            'After did / didn\'t / modal verbs (can, should, must), always use the base verb.',
          ],
        },
        {
          heading: '3. Top Fixes for Spoken & Workplace English',
          lines: [
            'Say "I am [Name]" instead of "Myself [Name]".',
            'Say "One of my friends lives here" (plural noun + singular verb).',
            'Say "Looking forward to meeting you" (use -ing after look forward to).',
          ],
        },
      ],
    },
  },
  {
    title: '50 High-Utility Workplace & Daily Vocabulary Upgrades',
    category: 'Vocabulary Lists',
    level: 'Intermediate',
    description: 'Replace outdated or awkward phrasing with clean, natural words used in calls, interviews, and emails.',
    file_name: 'findsukoons-vocabulary-upgrades.pdf',
    pdf: {
      title: 'Find Sukoons - Workplace & Daily Vocabulary Upgrades',
      subtitle: 'Natural phrasing for calls, interviews, and messages',
      sections: [
        {
          heading: '1. Clarity & Polite Requests',
          lines: [
            'Instead of "Revert back" -> "Please reply when convenient" / "Please share an update".',
            'Instead of "Prepone the meeting" -> "Move the meeting earlier".',
            'Instead of "I have a doubt" -> "I have a question about this step".',
          ],
        },
        {
          heading: '2. Action Verbs for Interviews',
          lines: [
            'Use strong active verbs: coordinated, simplified, delivered, resolved, designed, improved.',
            'Structure achievements with Simple Past: "I led a three-person rollout and cut response time by 20%."',
          ],
        },
      ],
    },
  },
  {
    title: '40 Daily Spoken English Sentences for Calls & Meetings',
    category: 'Daily Sentences',
    level: 'Beginner',
    description: 'Ready-to-speak sentences for greetings, asking someone to repeat politely, and wrapping up calls.',
    file_name: 'findsukoons-daily-english-sentences.pdf',
    pdf: {
      title: 'Find Sukoons - 40 Daily Spoken English Sentences',
      subtitle: 'Speak naturally on phone calls, interviews, and team meetings',
      sections: [
        {
          heading: '1. Opening & Audio Check',
          lines: [
            '"Good morning! Can you hear me clearly?"',
            '"Thank you for making time for this call today."',
            '"Before we dive in, could we align on the agenda for the next 20 minutes?"',
          ],
        },
        {
          heading: '2. Asking for Clarification Politely',
          lines: [
            '"Could you please repeat that last point? The audio dipped for a second."',
            '"If I understand correctly, the priority is finishing the draft by Thursday."',
            '"Let me take two seconds to structure my response clearly."',
          ],
        },
      ],
    },
  },
  {
    title: 'Grammar Practice Worksheet: Spot & Fix 15 Common Errors',
    category: 'Worksheets',
    level: 'Intermediate',
    description: 'Printable practice worksheet with 15 real-world sentences to correct, plus an answer key.',
    file_name: 'findsukoons-error-correction-worksheet.pdf',
    pdf: {
      title: 'Find Sukoons - Error Correction Practice Worksheet',
      subtitle: 'Rewrite each line in natural standard English, then check the key',
      sections: [
        {
          heading: 'Practice Exercises',
          lines: [
            '1. Myself Rohan from Jaipur.  |  2. Did you attended yesterday\'s call?',
            '3. We will discuss about the budget today.  |  4. Everyone have received the link.',
            '5. Although he was tired, but he practiced for 15 minutes.',
            '6. Looking forward to speak with you tomorrow.',
          ],
        },
        {
          heading: 'Answer Key',
          lines: [
            '1. I am Rohan from Jaipur.  |  2. Did you attend yesterday\'s call?',
            '3. We will discuss the budget today.  |  4. Everyone has received the link.',
            '5. Although he was tired, he practiced for 15 minutes.',
            '6. Looking forward to speaking with you tomorrow.',
          ],
        },
      ],
    },
  },
  {
    title: '60-Second Self-Introduction & PREP Framework Guide',
    category: 'PDF Guides',
    level: 'All Levels',
    description: 'Step-by-step templates for Present-Past-Future introductions and crisp PREP meeting answers.',
    file_name: 'findsukoons-prep-and-introduction-guide.pdf',
    pdf: {
      title: 'Find Sukoons - 60-Second Introduction & PREP Guide',
      subtitle: 'How to structure your thoughts before you speak',
      sections: [
        {
          heading: 'Part 1: Present - Past - Future Introduction',
          lines: [
            'Present (20s): State your current role and primary focus.',
            'Past (20s): Mention 1-2 relevant achievements with concrete action verbs.',
            'Future (20s): Connect your skills to why you are excited about this conversation or role.',
          ],
        },
        {
          heading: 'Part 2: The PREP Formula',
          lines: [
            'P - Point: State your main answer first in one sentence.',
            'R - Reason: Share why it matters.',
            'E - Example: Give one real, specific instance.',
            'P - Point: Close cleanly by reinforcing your takeaway.',
          ],
        },
      ],
    },
  },
];

const SITE_SETTINGS_DEFAULTS = {
  site_name: 'Find Sukoons',
  site_tagline: 'English Grammar, Spoken English & 1-on-1 Audio Coaching Academy',
  hero_kicker: 'English grammar & communication coaching academy',
  hero_title: 'Learn English clearly. Speak with calm confidence.',
  hero_lede:
    'Find Sukoons pairs structured 18-topic English grammar lessons with live 1-on-1 audio coaching for spoken fluency, interviews, and workplace communication.',
  contact_phone: '+91 9274057203',
  contact_email_primary: 'info@findsukoon.com',
  contact_email_secondary: 'tryfindsukoon@gmail.com',
  whatsapp_url: 'https://wa.me/919274057203',
  business_hours: 'Monday – Saturday, 9:00 AM – 8:00 PM IST',
  business_mode: 'Online 1-on-1 Audio Sessions & Self-Paced Grammar Portal',
  announcement_banner: '',
};

module.exports = {
  COURSES,
  getLiveBlogSeed,
  PRACTICE_QUIZZES,
  RESOURCE_DEFINITIONS,
  SITE_SETTINGS_DEFAULTS,
};
