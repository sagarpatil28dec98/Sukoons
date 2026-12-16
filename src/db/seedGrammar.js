const GRAMMAR_TOPICS = [
  {
    topic_number: 1,
    slug: 'parts-of-speech',
    title: 'Parts of Speech',
    level: 'Beginner',
    summary: 'Understand the 8 building blocks of every English sentence so you know what each word does.',
    explanation:
      'Every word in an English sentence has a job. Linguists group these jobs into 8 parts of speech: nouns, pronouns, verbs, adjectives, adverbs, prepositions, conjunctions, and interjections. Once you recognize what role a word plays, building clear sentences becomes much easier.',
    rules: [
      'Nouns name people, places, things, or ideas (coach, Mumbai, clarity).',
      'Pronouns replace nouns so you do not repeat them (he, she, they, it).',
      'Verbs show an action or state of being (speak, listen, is, become).',
      'Adjectives describe nouns (clear voice), while adverbs describe verbs, adjectives, or other adverbs (speak clearly).',
      'Prepositions show relationships of time, place, or direction (at 9 AM, on the call).',
      'Conjunctions join words or ideas (and, but, because, although).',
    ],
    examples: [
      { sentence: 'She speaks clearly during morning meetings.', note: 'She (pronoun), speaks (verb), clearly (adverb), during (preposition), morning (adjective), meetings (noun).' },
      { sentence: 'A calm pause helps listeners follow your main point.', note: 'calm & main (adjectives), pause & point (nouns), helps (verb).' },
      { sentence: 'He prepared well, so the interview felt natural.', note: 'so (conjunction) connects two complete ideas.' },
    ],
    mistakes: [
      { wrong: 'She speaks very clear.', right: 'She speaks very clearly.', why: 'Use an adverb (clearly), not an adjective (clear), to describe the verb "speaks".' },
      { wrong: 'He gave me a good advise.', right: 'He gave me good advice.', why: '"Advice" is a noun; "advise" is a verb.' },
    ],
    exercises: [
      { question: 'Identify the verb in: "The trainer explains each rule patiently."', answer: 'explains', hint: 'Look for the action word.' },
      { question: 'Choose the right word: "Please speak ___ (slow / slowly) on phone calls."', answer: 'slowly', hint: 'It describes how you speak (a verb).' },
    ],
    questions: [
      {
        prompt: 'Which word is an adverb in: "Riya answered the question confidently"?',
        options: ['Riya', 'answered', 'question', 'confidently'],
        correct_answer: 'confidently',
        explanation: '"Confidently" describes how she answered the verb, making it an adverb.',
      },
      {
        prompt: 'In "The blue notebook is on the desk", what part of speech is "on"?',
        options: ['Conjunction', 'Preposition', 'Adjective', 'Pronoun'],
        correct_answer: 'Preposition',
        explanation: '"On" shows the spatial relationship between the notebook and the desk.',
      },
      {
        prompt: 'Choose the grammatically correct sentence:',
        options: ['You did good in the meeting.', 'You did well in the meeting.', 'You spoke very good.', 'Your presentation went smoothlyly.'],
        correct_answer: 'You did well in the meeting.',
        explanation: '"Well" acts as an adverb modifying the verb "did".',
      },
      {
        prompt: 'Which word is a conjunction in: "I practiced daily, yet I still felt nervous"?',
        options: ['daily', 'yet', 'still', 'nervous'],
        correct_answer: 'yet',
        explanation: '"Yet" connects two contrasting clauses.',
      },
    ],
  },
  {
    topic_number: 2,
    slug: 'nouns',
    title: 'Nouns',
    level: 'Beginner',
    summary: 'Master common, proper, countable, uncountable, and collective nouns used in everyday conversation.',
    explanation:
      'A noun is a word that names a person, place, object, event, or concept. In spoken English, knowing whether a noun is countable (one report, two reports) or uncountable (information, advice, feedback) prevents the most common everyday errors.',
    rules: [
      'Proper nouns name specific people, cities, or organizations and always begin with a capital letter (Find Sukoons, Delhi, Monday).',
      'Countable nouns can be counted and have singular and plural forms (one session, three sessions).',
      'Uncountable nouns do not take "a/an" or a plural "-s" (information, advice, luggage, furniture, feedback).',
      'Use "much" or "a little" with uncountable nouns, and "many" or "a few" with countable plural nouns.',
    ],
    examples: [
      { sentence: 'Thank you for the helpful feedback.', note: '"Feedback" is uncountable — never say "feedbacks".' },
      { sentence: 'We scheduled three coaching sessions this week.', note: '"Sessions" is a countable plural noun.' },
      { sentence: 'The team shared its update before noon.', note: '"Team" is a collective noun treated as singular when acting as one unit.' },
    ],
    mistakes: [
      { wrong: 'I need some informations about the course.', right: 'I need some information about the course.', why: '"Information" is an uncountable noun and has no plural "-s" form.' },
      { wrong: 'She gave me many advices.', right: 'She gave me a lot of advice. / She gave me some pieces of advice.', why: '"Advice" is uncountable; use "pieces of advice" if counting.' },
    ],
    exercises: [
      { question: 'Fix the noun error: "My luggages are already packed."', answer: 'My luggage is already packed.', hint: '"Luggage" is uncountable and takes a singular verb.' },
      { question: 'Fill in (many / much): "How ___ time do we have before the call?"', answer: 'much', hint: '"Time" (duration) is uncountable.' },
    ],
    questions: [
      {
        prompt: 'Which of the following is an uncountable noun?',
        options: ['Report', 'Meeting', 'Information', 'Exercise'],
        correct_answer: 'Information',
        explanation: '"Information" is uncountable in English and cannot be pluralized as "informations".',
      },
      {
        prompt: 'Choose the correct sentence:',
        options: ['He bought new furnitures.', 'He bought a new furniture.', 'He bought some new furniture.', 'He bought many furniture.'],
        correct_answer: 'He bought some new furniture.',
        explanation: '"Furniture" is uncountable, so it pairs with "some" and no plural "-s".',
      },
      {
        prompt: 'Which word is a proper noun?',
        options: ['academy', 'coach', 'Tuesday', 'fluency'],
        correct_answer: 'Tuesday',
        explanation: 'Days of the week are proper nouns and must be capitalized.',
      },
      {
        prompt: 'Fill in the blank: "She asked ___ questions at the end of the workshop."',
        options: ['much', 'a little', 'a few', 'less'],
        correct_answer: 'a few',
        explanation: '"Questions" is countable plural, so "a few" is correct.',
      },
    ],
  },
  {
    topic_number: 3,
    slug: 'pronouns',
    title: 'Pronouns',
    level: 'Beginner',
    summary: 'Use subject, object, possessive, and reflexive pronouns cleanly without awkward repetition.',
    explanation:
      'Pronouns take the place of nouns so your speech flows naturally. Choosing between subject pronouns (I, he, she, they) and object pronouns (me, him, her, them) is essential for polite, professional English.',
    rules: [
      'Use subject pronouns (I, you, he, she, we, they) before the verb as the doer of the action.',
      'Use object pronouns (me, you, him, her, us, them) after a verb or preposition (between you and me, send it to her).',
      'Possessive pronouns (mine, yours, hers, ours, theirs) never take an apostrophe ("yours", not "your\'s").',
      'Use reflexive pronouns (myself, yourself) only when the subject and object are the same person — avoid starting introductions with "Myself Rahul".',
    ],
    examples: [
      { sentence: 'My name is Ananya. / I am Ananya.', note: 'Correct self-introduction instead of "Myself Ananya".' },
      { sentence: 'Please send the notes to Rohan and me.', note: '"Me" is correct after the preposition "to".' },
      { sentence: 'That notebook is hers, and this seat is yours.', note: 'Possessive pronouns do not use apostrophes.' },
    ],
    mistakes: [
      { wrong: 'Myself Priya, and I work in finance.', right: 'I am Priya, and I work in finance.', why: 'Reflexive pronouns like "myself" cannot serve as the subject of a sentence.' },
      { wrong: 'Between you and I, the plan needs work.', right: 'Between you and me, the plan needs work.', why: '"Between" is a preposition and requires the object pronoun "me".' },
    ],
    exercises: [
      { question: 'Choose the right pronoun: "The manager invited Suresh and ___ (I / me)."', answer: 'me', hint: 'Remove "Suresh and" to test: "invited me".' },
      { question: 'Correct this line: "Each student should bring their\'s workbook."', answer: 'Each student should bring their workbook.', hint: '"Their" does not take an apostrophe.' },
    ],
    questions: [
      {
        prompt: 'Which introduction is grammatically correct?',
        options: ['Myself Vikram from Pune.', 'I am Vikram from Pune.', 'Me Vikram from Pune.', 'Mine name is Vikram.'],
        correct_answer: 'I am Vikram from Pune.',
        explanation: 'Never use "myself" as a subject; use "I am" or "My name is".',
      },
      {
        prompt: 'Complete the sentence: "Could you share the agenda with ___?"',
        options: ['we', 'they', 'us', 'I'],
        correct_answer: 'us',
        explanation: 'After the preposition "with", use the object pronoun "us".',
      },
      {
        prompt: 'Choose the correct possessive pronoun: "Is this pen ___?"',
        options: ['your\'s', 'yours', 'you\'re', 'your'],
        correct_answer: 'yours',
        explanation: '"Yours" is a possessive pronoun and never uses an apostrophe.',
      },
      {
        prompt: 'Which sentence uses a reflexive pronoun properly?',
        options: ['Please contact myself tomorrow.', 'I recorded myself speaking for one minute.', 'Himself fixed the mic.', 'She and myself agreed.'],
        correct_answer: 'I recorded myself speaking for one minute.',
        explanation: 'The subject ("I") and object ("myself") refer to the same person.',
      },
    ],
  },
  {
    topic_number: 4,
    slug: 'verbs',
    title: 'Verbs',
    level: 'Beginner',
    summary: 'Learn action, linking, auxiliary, regular, and irregular verbs to anchor every sentence.',
    explanation:
      'Verbs are the engine of every sentence. They tell the listener what is happening (action verbs like speak, write) or what state exists (linking verbs like is, seem, feel), and helper verbs (do, have, be) build questions, negatives, and tenses.',
    rules: [
      'Every complete English sentence needs at least one finite verb.',
      'Auxiliary verbs (be, do, have) team up with main verbs to form questions, negatives, and continuous or perfect tenses.',
      'Regular verbs form the past tense with "-ed" (practiced, listened); irregular verbs change form (speak → spoke → spoken).',
      'After "did" or "didn\'t", always use the base form of the verb (Did you call? — not "Did you called?").',
    ],
    examples: [
      { sentence: 'She spoke calmly during the client presentation.', note: '"Spoke" is the simple past of the irregular verb "speak".' },
      { sentence: 'Did you complete yesterday\'s speaking drill?', note: '"Did" + base verb "complete".' },
      { sentence: 'I have practiced this introduction five times.', note: '"Have" (auxiliary) + "practiced" (past participle).' },
    ],
    mistakes: [
      { wrong: 'I didn\'t knew about the schedule change.', right: 'I didn\'t know about the schedule change.', why: 'Use the base verb "know" after "didn\'t".' },
      { wrong: 'He is knowing the answer.', right: 'He knows the answer.', why: 'State verbs like "know", "understand", and "believe" are normally not used in continuous (-ing) form.' },
    ],
    exercises: [
      { question: 'Fill in the base verb: "Did she ___ (sent / send) the confirmation email?"', answer: 'send', hint: 'After "Did", use the base form.' },
      { question: 'Write the past participle of "write": "I have ___ three emails."', answer: 'written', hint: 'write → wrote → ...' },
    ],
    questions: [
      {
        prompt: 'Choose the correct sentence:',
        options: ['Did you went to the session?', 'Did you go to the session?', 'Did you gone to the session?', 'Did you going to the session?'],
        correct_answer: 'Did you go to the session?',
        explanation: 'Questions with "Did" always take the base verb ("go").',
      },
      {
        prompt: 'What is the past participle of "speak"?',
        options: ['speaked', 'spoke', 'spoken', 'speaking'],
        correct_answer: 'spoken',
        explanation: 'Speak (base) → spoke (past) → spoken (past participle).',
      },
      {
        prompt: 'Which verb is a state (stative) verb normally avoided in -ing form?',
        options: ['run', 'practice', 'understand', 'record'],
        correct_answer: 'understand',
        explanation: '"Understand" describes a mental state, so we say "I understand", not "I am understanding".',
      },
      {
        prompt: 'Identify the auxiliary verb in: "They have prepared the slides."',
        options: ['They', 'have', 'prepared', 'slides'],
        correct_answer: 'have',
        explanation: '"Have" helps form the present perfect tense with "prepared".',
      },
    ],
  },
  {
    topic_number: 5,
    slug: 'adjectives',
    title: 'Adjectives',
    level: 'Beginner',
    summary: 'Describe people, ideas, and situations accurately using base, comparative, and superlative forms.',
    explanation:
      'Adjectives give color and precision to nouns. In interviews and workplace conversations, accurate adjectives—and correct comparative forms—help you compare options and describe results clearly.',
    rules: [
      'Adjectives come before a noun (a concise answer) or after linking verbs like be, seem, look, feel (The answer sounds clear).',
      'Short adjectives usually add "-er" and "-est" (short → shorter → shortest).',
      'Longer adjectives (2+ syllables) use "more" and "most" (confident → more confident → most confident).',
      'Never use "more" together with "-er" ("more better" or "more faster" is incorrect).',
    ],
    examples: [
      { sentence: 'A shorter sentence is often easier to follow.', note: 'Comparative adjectives "shorter" and "easier".' },
      { sentence: 'She stayed calm during the most challenging round.', note: 'Superlative form "most challenging".' },
      { sentence: 'His explanation was clear and practical.', note: 'Adjectives following the linking verb "was".' },
    ],
    mistakes: [
      { wrong: 'This method is more better than the old one.', right: 'This method is better than the old one.', why: '"Better" is already comparative; never add "more".' },
      { wrong: 'I am very boring during long lectures.', right: 'I am very bored during long lectures.', why: '"-ed" describes how a person feels (bored); "-ing" describes the thing causing the feeling (boring).' },
    ],
    exercises: [
      { question: 'Choose (-ed / -ing): "The feedback session was really ___ (encouraged / encouraging)."', answer: 'encouraging', hint: 'It describes the session, not a person\'s feeling.' },
      { question: 'Fix the comparative: "Audio practice is more faster for fluency."', answer: 'Audio practice is faster for fluency.', hint: 'Do not combine "more" with "-er".' },
    ],
    questions: [
      {
        prompt: 'Choose the correct comparative sentence:',
        options: ['Today\'s call was more clearer.', 'Today\'s call was clearer than yesterday\'s.', 'Today\'s call was most clear than yesterday\'s.', 'Today\'s call was clearerer.'],
        correct_answer: 'Today\'s call was clearer than yesterday\'s.',
        explanation: 'Single-syllable "clear" forms its comparative with "-er", without "more".',
      },
      {
        prompt: 'Pick the right adjective: "I felt ___ before my first presentation."',
        options: ['nervous', 'nervously', 'nervousness', 'more nervously'],
        correct_answer: 'nervous',
        explanation: 'After the linking verb "felt", use an adjective ("nervous").',
      },
      {
        prompt: 'Which sentence uses "-ed" vs. "-ing" correctly?',
        options: ['The lesson was confused.', 'She was exciting about the job.', 'The topic was interesting, so the learners stayed interested.', 'I am interesting in spoken English.'],
        correct_answer: 'The topic was interesting, so the learners stayed interested.',
        explanation: 'Things are "interesting"; people feel "interested".',
      },
      {
        prompt: 'What is the superlative form of "good"?',
        options: ['goodest', 'more good', 'better', 'best'],
        correct_answer: 'best',
        explanation: 'Good → better (comparative) → best (superlative).',
      },
    ],
  },
  {
    topic_number: 6,
    slug: 'adverbs',
    title: 'Adverbs',
    level: 'Beginner',
    summary: 'Add precision to how, when, where, and how often actions happen using natural adverb placement.',
    explanation:
      'Adverbs modify verbs, adjectives, or whole sentences. Knowing where to put adverbs of frequency (always, usually, rarely) and manner (calmly, clearly) makes your English sound natural and well-paced.',
    rules: [
      'Many adverbs of manner end in "-ly" (calm → calmly, clear → clearly), though a few stay the same (fast, hard, late).',
      'Frequency adverbs (always, often, sometimes, rarely, never) go BEFORE a main verb (I usually practice at night) but AFTER "be" (I am always punctual).',
      'Avoid placing an adverb between a verb and its direct object ("I speak English fluently", not "I speak fluently English").',
    ],
    examples: [
      { sentence: 'She always reviews her notes before a call.', note: 'Frequency adverb "always" sits before the main verb "reviews".' },
      { sentence: 'He answered the panel\'s questions calmly.', note: 'Adverb of manner goes after the verb + object.' },
      { sentence: 'The coach is rarely late for a session.', note: 'Frequency adverb "rarely" comes after the verb "is".' },
    ],
    mistakes: [
      { wrong: 'I speak fluently English.', right: 'I speak English fluently.', why: 'Keep the verb ("speak") and object ("English") together; place "fluently" after the object.' },
      { wrong: 'She works hardly every day.', right: 'She works hard every day.', why: '"Hard" means with great effort; "hardly" means almost not at all.' },
    ],
    exercises: [
      { question: 'Reorder: "(never / I / interrupt / clients)"', answer: 'I never interrupt clients.', hint: 'Put "never" before the main verb.' },
      { question: 'Choose (hard / hardly): "He practiced ___ and improved in two weeks."', answer: 'hard', hint: 'Meaning: with strong effort.' },
    ],
    questions: [
      {
        prompt: 'Which sentence has natural adverb placement?',
        options: ['She speaks clearly English.', 'She speaks English clearly.', 'Clearly she speaks English always.', 'She always is punctual.'],
        correct_answer: 'She speaks English clearly.',
        explanation: 'Place adverbs of manner after the direct object ("English").',
      },
      {
        prompt: 'Where does "usually" go in: "We ___ start ___ at 7 PM"?',
        options: ['We start usually at 7 PM.', 'We usually start at 7 PM.', 'Usually we start not at 7 PM.', 'We at 7 PM usually start.'],
        correct_answer: 'We usually start at 7 PM.',
        explanation: 'Adverbs of frequency go directly before the main action verb ("start").',
      },
      {
        prompt: 'What does "hardly" mean in "I could hardly hear the speaker"?',
        options: ['Very loudly', 'With great effort', 'Almost not at all', 'Very clearly'],
        correct_answer: 'Almost not at all',
        explanation: '"Hardly" means barely or almost not.',
      },
      {
        prompt: 'Which word is both an adjective and an adverb without adding "-ly"?',
        options: ['quick', 'fast', 'clear', 'polite'],
        correct_answer: 'fast',
        explanation: '"Fast" works as both adjective ("a fast speaker") and adverb ("speaks fast"); "fastly" is not standard English.',
      },
    ],
  },
  {
    topic_number: 7,
    slug: 'articles',
    title: 'Articles',
    level: 'Beginner',
    summary: 'Know exactly when to use "a", "an", "the", or no article at all in everyday speech.',
    explanation:
      'Articles ("a", "an", "the") are tiny words that signal whether you mean any single item or a specific one the listener already knows. Choosing "a" vs. "an" depends on the starting SOUND, not the spelling.',
    rules: [
      'Use "a" before consonant sounds (a book, a university [starts with "yoo" sound], a one-hour call).',
      'Use "an" before vowel sounds (an email, an hour [silent h], an MBA [starts with "em" sound]).',
      'Use "the" when both speaker and listener know which specific thing is meant, or when it was mentioned already.',
      'Use NO article before plural or uncountable nouns when speaking in general ("Practice builds confidence", not "The practice builds the confidence").',
    ],
    examples: [
      { sentence: 'Book an hour-long practice or a 30-minute call.', note: '"An hour" (silent h → vowel sound) vs. "a 30-minute call".' },
      { sentence: 'She works at a university in Bengaluru.', note: '"University" starts with a consonant /j/ sound, so use "a".' },
      { sentence: 'The notes you sent yesterday were very helpful.', note: 'Specific notes known to both people → "The".' },
    ],
    mistakes: [
      { wrong: 'He is an honest man, and she is a MBA graduate.', right: 'He is an honest man, and she is an MBA graduate.', why: '"MBA" begins with an "em" vowel sound, so it takes "an".' },
      { wrong: 'The communication is important for career growth.', right: 'Communication is important for career growth.', why: 'General uncountable concepts take no article.' },
    ],
    exercises: [
      { question: 'Fill in (a / an): "It was ___ useful exercise."', answer: 'a', hint: '"Useful" begins with a "yoo" consonant sound.' },
      { question: 'Fill in (a / an / the): "I sent ___ email earlier; did you read ___ email?"', answer: 'an, the', hint: 'First mention (vowel sound) → second specific mention.' },
    ],
    questions: [
      {
        prompt: 'Choose the correct article: "We have ___ 1-on-1 audio session at 5 PM."',
        options: ['a', 'an', 'the', 'no article'],
        correct_answer: 'a',
        explanation: '"1-on-1" ("one-on-one") begins with a /w/ consonant sound, so "a" is used.',
      },
      {
        prompt: 'Choose the correct phrase:',
        options: ['a honest reply', 'an honest reply', 'an university', 'a hour'],
        correct_answer: 'an honest reply',
        explanation: 'The "h" in "honest" is silent, so it starts with a vowel sound.',
      },
      {
        prompt: 'Which sentence correctly omits "the"?',
        options: ['The confidence comes from regular speaking.', 'Confidence comes from regular speaking.', 'A confidence comes from regular speaking.', 'An confidence comes from regular speaking.'],
        correct_answer: 'Confidence comes from regular speaking.',
        explanation: 'Abstract uncountable nouns used in general do not take "the".',
      },
      {
        prompt: 'Fill in: "Please open ___ link I just shared on WhatsApp."',
        options: ['a', 'an', 'the', 'no article'],
        correct_answer: 'the',
        explanation: '"The" is used because it refers to a specific link.',
      },
    ],
  },
  {
    topic_number: 8,
    slug: 'prepositions',
    title: 'Prepositions',
    level: 'Beginner',
    summary: 'Stop confusing "at, on, in", "for, since", and common verb + preposition pairs.',
    explanation:
      'Prepositions link nouns and pronouns to time, place, and direction. Direct translation from another language often causes mistakes like "discuss about" or "reach to home". Learning the standard English patterns makes your speech crisp.',
    rules: [
      'Time: AT for exact clock times (at 6:30 PM, at noon); ON for days and dates (on Monday, on 14 December); IN for months, years, seasons, and parts of the day (in May, in 2026, in the morning).',
      'Duration vs. Starting point: FOR + duration (for two weeks); SINCE + starting point (since Monday, since 2024).',
      'No preposition needed after "discuss", "enter", "reach", "emphasize", or "return home" ("discuss the topic", not "discuss about the topic").',
    ],
    examples: [
      { sentence: 'Our session is on Friday at 4:00 PM in the evening.', note: 'ON (day), AT (clock time), IN (part of day).' },
      { sentence: 'She has practiced spoken English for three months.', note: 'FOR + length of time.' },
      { sentence: 'Let us discuss the syllabus together.', note: 'No "about" after "discuss".' },
    ],
    mistakes: [
      { wrong: 'We will discuss about your interview answers.', right: 'We will discuss your interview answers.', why: '"Discuss" directly takes an object without "about".' },
      { wrong: 'I am living here since 2022.', right: 'I have been living here since 2022.', why: 'Use present perfect continuous with "since" + a past starting point.' },
    ],
    exercises: [
      { question: 'Fill in (at / on / in): "My interview is ___ Tuesday morning."', answer: 'on', hint: 'Days (even with morning/evening) take ON.' },
      { question: 'Remove the extra word: "Please reply back to my email."', answer: 'Please reply to my email.', hint: '"Reply" already means respond back.' },
    ],
    questions: [
      {
        prompt: 'Choose the correct time prepositions: "The workshop starts ___ 10 AM ___ Monday."',
        options: ['in / on', 'at / on', 'on / at', 'at / in'],
        correct_answer: 'at / on',
        explanation: 'Use "at" for exact clock times and "on" for days of the week.',
      },
      {
        prompt: 'Which sentence is free of preposition errors?',
        options: ['Let us discuss about the project.', 'She ordered for a coffee.', 'They discussed the timeline calmly.', 'He reached to the office on time.'],
        correct_answer: 'They discussed the timeline calmly.',
        explanation: '"Discuss" and "reach" do not take "about" or "to".',
      },
      {
        prompt: 'Fill in: "He has been working in Mumbai ___ five years."',
        options: ['since', 'from', 'for', 'during'],
        correct_answer: 'for',
        explanation: 'Use "for" with a duration ("five years").',
      },
      {
        prompt: 'Choose the right preposition: "Are you comfortable ___ speaking on audio calls?"',
        options: ['in', 'with', 'to', 'on'],
        correct_answer: 'with',
        explanation: 'The standard phrase is "comfortable with [noun / -ing]".',
      },
    ],
  },
  {
    topic_number: 9,
    slug: 'conjunctions',
    title: 'Conjunctions',
    level: 'Intermediate',
    summary: 'Connect ideas smoothly with "and, but, because, although, unless" instead of choppy short fragments.',
    explanation:
      'Conjunctions act as bridges between thoughts. Moving from basic "and/but" to clear connectors like "although", "because", "unless", and "whereas" helps you sound structured in meetings and interviews.',
    rules: [
      'Coordinating conjunctions (FANBOYS: for, and, nor, but, or, yet, so) join equal ideas.',
      'Never use BOTH "Although" and "but" in the same sentence ("Although I was nervous, I spoke clearly" — not "Although I was nervous, but I spoke clearly").',
      'Never use BOTH "Because" and "so" in the same sentence.',
      'Correlative pairs must match: either...or, neither...nor, not only...but also.',
    ],
    examples: [
      { sentence: 'Although the question was unexpected, she answered calmly.', note: 'One connector ("Although") joins the two clauses.' },
      { sentence: 'You will not improve unless you speak out loud regularly.', note: '"Unless" means "if not" — do not add another negative after it.' },
      { sentence: 'Practice not only improves fluency but also reduces hesitation.', note: 'Balanced "not only ... but also" pair.' },
    ],
    mistakes: [
      { wrong: 'Although he practiced hard, but he felt shy.', right: 'Although he practiced hard, he felt shy.', why: 'Never combine "although" and "but" in the same sentence.' },
      { wrong: 'Unless you don\'t practice, you won\'t gain confidence.', right: 'Unless you practice, you won\'t gain confidence.', why: '"Unless" already means "if not", so avoid a double negative.' },
    ],
    exercises: [
      { question: 'Fix the double connector: "Because I missed the bus, so I joined late."', answer: 'Because I missed the bus, I joined late.', hint: 'Keep either "Because" or "so", not both.' },
      { question: 'Complete the pair: "Neither my coach ___ I rushed the exercise."', answer: 'nor', hint: 'Neither always pairs with ...' },
    ],
    questions: [
      {
        prompt: 'Which sentence is grammatically correct?',
        options: ['Although it rained, but we attended the class.', 'Although it rained, we attended the class.', 'Because it rained, so we stayed inside.', 'Unless you don\'t study, you will pass.'],
        correct_answer: 'Although it rained, we attended the class.',
        explanation: 'Use only one subordinating/coordinating connector between two clauses.',
      },
      {
        prompt: 'Choose the right word: "You will miss the slot ___ you confirm before 5 PM."',
        options: ['unless', 'despite', 'although', 'however'],
        correct_answer: 'unless',
        explanation: '"Unless" expresses the condition "if you do not".',
      },
      {
        prompt: 'Complete: "She is ___ fluent in English ___ confident in client calls."',
        options: ['either / nor', 'not only / but also', 'neither / or', 'both / as well'],
        correct_answer: 'not only / but also',
        explanation: '"Not only ... but also" is the standard paired conjunction.',
      },
      {
        prompt: 'Which word shows contrast?',
        options: ['because', 'therefore', 'whereas', 'since'],
        correct_answer: 'whereas',
        explanation: '"Whereas" contrasts two facts or situations.',
      },
    ],
  },
  {
    topic_number: 10,
    slug: 'tenses',
    title: 'Tenses',
    level: 'Intermediate',
    summary: 'Master the 12 English verb tenses for past stories, daily routines, ongoing work, and future plans.',
    explanation:
      'Tenses show WHEN an action happens and whether it is finished, ongoing, or connected to the present. Most daily communication relies heavily on 6 core tenses: Simple Present, Present Continuous, Present Perfect, Simple Past, Past Continuous, and Simple Future.',
    rules: [
      'Simple Present describes habits, facts, and schedules (I practice for 15 minutes every morning).',
      'Present Continuous (am/is/are + -ing) describes actions happening right now or temporary plans (I am preparing for an interview this month).',
      'Simple Past describes completed actions at a finished past time (We had a call yesterday).',
      'Present Perfect (has/have + past participle) connects a past action to now or life experience without a finished time word (I have worked here for two years — never "I have worked here yesterday").',
      'Past Continuous + Simple Past shows an interrupted action (I was reviewing notes when the call started).',
    ],
    examples: [
      { sentence: 'I work in product operations, and this week I am leading a new rollout.', note: 'Routine (Simple Present) vs. temporary current focus (Present Continuous).' },
      { sentence: 'I completed the grammar module last night.', note: '"Last night" is a finished time → Simple Past.' },
      { sentence: 'She has improved noticeably since January.', note: 'Action starting in the past and continuing to now → Present Perfect.' },
    ],
    mistakes: [
      { wrong: 'I have joined this company in 2023.', right: 'I joined this company in 2023.', why: 'Specific finished time markers ("in 2023", "yesterday") require Simple Past, not Present Perfect.' },
      { wrong: 'Since two months, I am learning English.', right: 'I have been learning English for two months.', why: 'Actions that started in the past and continue now use Present Perfect Continuous + "for" (duration).' },
    ],
    exercises: [
      { question: 'Choose the right tense: "Yesterday, I ___ (have spoken / spoke) with my mentor."', answer: 'spoke', hint: '"Yesterday" is a finished past time.' },
      { question: 'Complete: "By 8 PM tonight, we ___ (will finish / will have finished) all three drills."', answer: 'will have finished', hint: '"By [future time]" often takes Future Perfect.' },
    ],
    questions: [
      {
        prompt: 'Choose the correct sentence:',
        options: ['I have met her yesterday.', 'I met her yesterday.', 'I was meet her yesterday.', 'I am meeting her yesterday.'],
        correct_answer: 'I met her yesterday.',
        explanation: 'A finished past time ("yesterday") requires the Simple Past ("met").',
      },
      {
        prompt: 'Which tense fits: "She ___ in Bengaluru since 2021."',
        options: ['lives', 'is living', 'has been living', 'lived'],
        correct_answer: 'has been living',
        explanation: 'Use Present Perfect Continuous for an action that started in 2021 and continues now.',
      },
      {
        prompt: 'Complete: "While I ___ to the office, my client called."',
        options: ['walked', 'was walking', 'am walking', 'have walked'],
        correct_answer: 'was walking',
        explanation: 'An ongoing background action interrupted by a short event uses Past Continuous.',
      },
      {
        prompt: 'Which sentence expresses a scheduled or routine habit?',
        options: ['He is speaking slowly every day.', 'He speaks slowly when explaining complex ideas.', 'He will speaking slowly.', 'He has spoke slowly.'],
        correct_answer: 'He speaks slowly when explaining complex ideas.',
        explanation: 'Habits and general truths use Simple Present.',
      },
    ],
  },
  {
    topic_number: 11,
    slug: 'subject-verb-agreement',
    title: 'Subject-Verb Agreement',
    level: 'Intermediate',
    summary: 'Make sure singular and plural subjects always match their verbs—even in long sentences.',
    explanation:
      'In English, the verb must agree in number with its true subject. Mistakes usually happen when extra words sit between the subject and the verb, or with words like "everyone", "each", and "neither".',
    rules: [
      'Singular subjects take singular verbs (he speaks, the report shows); plural subjects take plural verbs (they speak, the reports show).',
      'Ignore phrases starting with "of", "with", or "along with" when finding the verb ("The quality of the recordings IS high", not "are").',
      'Indefinite pronouns like everyone, everybody, someone, each, and neither are always singular ("Everyone is ready", "Each student has a goal").',
      'With "either...or" and "neither...nor", the verb agrees with the subject closer to it.',
    ],
    examples: [
      { sentence: 'One of my colleagues speaks four languages.', note: 'True subject is "One" (singular) → "speaks".' },
      { sentence: 'The coach, along with two learners, is joining the call.', note: 'True subject is "The coach" (singular) → "is".' },
      { sentence: 'Neither the manager nor the team members were late.', note: 'Verb agrees with closer plural subject "team members" → "were".' },
    ],
    mistakes: [
      { wrong: 'Everyone in the batch have completed the quiz.', right: 'Everyone in the batch has completed the quiz.', why: '"Everyone" is grammatically singular and takes "has".' },
      { wrong: 'The list of topics are on the homepage.', right: 'The list of topics is on the homepage.', why: 'The subject is "list" (singular), not "topics".' },
    ],
    exercises: [
      { question: 'Choose (is / are): "A series of short exercises ___ included in every lesson."', answer: 'is', hint: 'Subject = "A series" (singular).' },
      { question: 'Choose (has / have): "Each of the participants ___ received feedback."', answer: 'has', hint: '"Each" is always singular.' },
    ],
    questions: [
      {
        prompt: 'Choose the correct verb: "One of the grammar rules ___ easy to forget."',
        options: ['are', 'were', 'is', 'have'],
        correct_answer: 'is',
        explanation: 'The head subject is "One" (singular), so the verb is "is".',
      },
      {
        prompt: 'Pick the correct sentence:',
        options: ['Everybody want to speak fluently.', 'Everybody wants to speak fluently.', 'Everybody are wanting to speak fluently.', 'Everybody were fluent.'],
        correct_answer: 'Everybody wants to speak fluently.',
        explanation: '"Everybody" is singular and requires the "-s" verb form "wants".',
      },
      {
        prompt: 'Complete: "Neither the slides nor the microphone ___ working properly."',
        options: ['are', 'were', 'is', 'have'],
        correct_answer: 'is',
        explanation: 'With "neither...nor", the verb matches the nearer noun ("microphone", singular).',
      },
      {
        prompt: 'Fill in: "The number of daily learners ___ growing steadily."',
        options: ['are', 'is', 'were', 'have'],
        correct_answer: 'is',
        explanation: '"The number of..." takes a singular verb ("is"), whereas "A number of..." takes a plural verb.',
      },
    ],
  },
  {
    topic_number: 12,
    slug: 'active-and-passive-voice',
    title: 'Active and Passive Voice',
    level: 'Intermediate',
    summary: 'Know when to lead with the doer (active) for energy and when to use passive voice for formal updates.',
    explanation:
      'In active voice, the subject performs the action ("The coach reviewed my recording"). In passive voice, the receiver of the action moves to the front ("My recording was reviewed by the coach"). Active voice is clearer and stronger in speech; passive voice is useful when the doer is unknown or less important.',
    rules: [
      'Active formula: Subject + Verb + Object ("The team fixed the bug").',
      'Passive formula: Object + form of BE + Past Participle (+ by Subject) ("The bug was fixed by the team").',
      'Keep the tense identical when converting between active and passive (Simple Past "wrote" → "was written"; Present Continuous "is writing" → "is being written").',
      'Prefer active voice in interviews and status updates so your ownership sounds direct.',
    ],
    examples: [
      { sentence: 'Active: I led the client onboarding call.', note: 'Clear, direct ownership for resumes and interviews.' },
      { sentence: 'Passive: The session notes are sent after every call.', note: 'Focuses on the notes rather than who sends them.' },
      { sentence: 'Passive (continuous): The new syllabus is being reviewed.', note: 'Present continuous passive = is/are + being + past participle.' },
    ],
    mistakes: [
      { wrong: 'The report was wrote yesterday.', right: 'The report was written yesterday.', why: 'Passive voice always requires the past participle ("written"), not the simple past ("wrote").' },
      { wrong: 'My resume was shortlist by HR.', right: 'My resume was shortlisted by HR.', why: 'Use the past participle "shortlisted" after "was".' },
    ],
    exercises: [
      { question: 'Convert to passive: "The trainer records the feedback."', answer: 'The feedback is recorded by the trainer.', hint: 'Simple present passive: is/are + past participle.' },
      { question: 'Convert to active: "The session was booked by Aarav."', answer: 'Aarav booked the session.', hint: 'Make Aarav the subject.' },
    ],
    questions: [
      {
        prompt: 'Which sentence is in the active voice?',
        options: ['The email was sent at 9 AM.', 'The team completed the project early.', 'The quiz is checked automatically.', 'The notes were uploaded yesterday.'],
        correct_answer: 'The team completed the project early.',
        explanation: 'The subject ("The team") directly performs the action ("completed").',
      },
      {
        prompt: 'Convert to passive: "The coach is guiding the student."',
        options: ['The student is guided by the coach.', 'The student is being guided by the coach.', 'The student was guided by the coach.', 'The student has guided by the coach.'],
        correct_answer: 'The student is being guided by the coach.',
        explanation: 'Present continuous active ("is guiding") becomes "is being guided".',
      },
      {
        prompt: 'Fix the passive verb: "The invitation has been send to all applicants."',
        options: ['sending', 'sent', 'sends', 'to send'],
        correct_answer: 'sent',
        explanation: 'Passive perfect uses "has been" + past participle ("sent").',
      },
      {
        prompt: 'When is passive voice most appropriate?',
        options: ['When you want to claim personal credit in an interview', 'When the action matters more than who performed it', 'Whenever you speak casually with friends', 'To replace all past tense verbs'],
        correct_answer: 'When the action matters more than who performed it',
        explanation: 'Passive voice highlights the result or process when the doer is obvious, unknown, or secondary.',
      },
    ],
  },
  {
    topic_number: 13,
    slug: 'direct-and-indirect-speech',
    title: 'Direct and Indirect Speech',
    level: 'Intermediate',
    summary: 'Report what managers, clients, or colleagues said accurately without awkward tense shifts.',
    explanation:
      'Direct speech quotes someone\'s exact words inside quotation marks. Indirect (reported) speech summarizes what they said without quotes—which is essential when sharing updates from meetings or client calls.',
    rules: [
      'When the reporting verb is in the past ("said", "told"), verbs inside usually shift one step back (is → was, will → would, can → could, simple past → past perfect).',
      'Use "said" without a listener ("He said that...") and "told" WITH a listener ("He told me that..." — never "told to me").',
      'Update time/place words when reporting later (today → that day, tomorrow → the next day, here → there).',
      'In reported questions, drop "do/did" and use normal statement word order ("She asked where I worked", not "She asked where did I work").',
    ],
    examples: [
      { sentence: 'Direct: Rohan said, "I am joining the call now." → Indirect: Rohan said that he was joining the call then.', note: 'Pronoun and tense shift back.' },
      { sentence: 'Direct: She asked, "When does the batch start?" → Indirect: She asked when the batch started.', note: 'Statement word order after "when".' },
      { sentence: 'The coach told me to pause before answering.', note: 'Commands use told/asked + object + to + verb.' },
    ],
    mistakes: [
      { wrong: 'He told to me that he would call back.', right: 'He told me that he would call back.', why: '"Tell" never takes "to" before the listener.' },
      { wrong: 'She asked me where do I live.', right: 'She asked me where I lived.', why: 'Reported questions use statement order (subject + verb), not question order.' },
    ],
    exercises: [
      { question: 'Report this sentence: "Meera said, \'I can finish the slides tomorrow.\'"', answer: 'Meera said that she could finish the slides the next day.', hint: 'can → could, tomorrow → the next day.' },
      { question: 'Fix the reporting verb: "The mentor told that practice takes patience."', answer: 'The mentor said that practice takes patience.', hint: 'Use "said" when there is no listener object.' },
    ],
    questions: [
      {
        prompt: 'Choose the correct reported sentence for: He said, "I will send the PDF today."',
        options: ['He said that he will send the PDF today.', 'He said that he would send the PDF that day.', 'He told that he would send the PDF that day.', 'He said me he would send the PDF.'],
        correct_answer: 'He said that he would send the PDF that day.',
        explanation: '"Will" shifts to "would" and "today" shifts to "that day".',
      },
      {
        prompt: 'Which reported question is grammatically correct?',
        options: ['She asked where was the office.', 'She asked where the office was.', 'She asked that where the office was.', 'She asked me where did the office be.'],
        correct_answer: 'She asked where the office was.',
        explanation: 'Indirect questions keep subject-before-verb word order.',
      },
      {
        prompt: 'Fill in: "The trainer ___ us to speak slowly."',
        options: ['said', 'told', 'explained', 'spoke'],
        correct_answer: 'told',
        explanation: '"Told" takes a direct personal object ("us") followed by "to + verb".',
      },
      {
        prompt: 'Do universal facts change tense in reported speech? (e.g., "The teacher said, \'Practice builds fluency.\'")',
        options: ['Yes, always to past', 'No, general truths can stay in present tense', 'They must become future tense', 'Only in formal emails'],
        correct_answer: 'No, general truths can stay in present tense',
        explanation: 'Universal truths and ongoing facts may remain in the simple present.',
      },
    ],
  },
  {
    topic_number: 14,
    slug: 'modal-verbs',
    title: 'Modal Verbs',
    level: 'Intermediate',
    summary: 'Express politeness, ability, obligation, and possibility using can, could, may, might, must, and should.',
    explanation:
      'Modal verbs shape the tone of your English. Using "Could you please share..." instead of "Send me..." transforms how colleagues and clients perceive your professionalism.',
    rules: [
      'Always follow a modal verb with the base verb—never add "to", "-s", or "-ed" ("She can speak", not "She can speaks" or "She can to speak").',
      'Use "could" and "would" for polite requests (Could you clarify that point? Would you mind repeating?).',
      'Use "should" for advice, "must / have to" for strong necessity, and "might / may" for possibility.',
      'Never stack two modals together ("might could" or "will can" is incorrect; use "will be able to").',
    ],
    examples: [
      { sentence: 'Could you please review my draft before 4 PM?', note: 'Polite, professional workplace request.' },
      { sentence: 'I will be able to join the session tomorrow.', note: 'Future ability uses "will be able to", not "will can".' },
      { sentence: 'You should record yourself for 60 seconds each morning.', note: 'Friendly recommendation.' },
    ],
    mistakes: [
      { wrong: 'She can speaks three languages.', right: 'She can speak three languages.', why: 'Modals are always followed by the bare base verb without "-s".' },
      { wrong: 'I must to finish this before noon.', right: 'I must finish this before noon.', why: 'Never put "to" after "must", "can", "should", or "may".' },
    ],
    exercises: [
      { question: 'Fix the modal error: "I will can attend next week."', answer: 'I will be able to attend next week.', hint: 'Replace "can" after "will" with "be able to".' },
      { question: 'Make this polite using "Could": "Send me the link."', answer: 'Could you please send me the link?', hint: 'Start with "Could you please...".' },
    ],
    questions: [
      {
        prompt: 'Which sentence is grammatically correct?',
        options: ['He shoulds practice more.', 'He should to practice more.', 'He should practice more.', 'He should practicing more.'],
        correct_answer: 'He should practice more.',
        explanation: 'Modal verbs take the bare infinitive ("practice").',
      },
      {
        prompt: 'How do you express future ability cleanly?',
        options: ['You will can speak better soon.', 'You will be able to speak better soon.', 'You can will speak better soon.', 'You could will speak better soon.'],
        correct_answer: 'You will be able to speak better soon.',
        explanation: 'Never combine "will" and "can"; use "will be able to".',
      },
      {
        prompt: 'Which opening is most polite in a client email?',
        options: ['Give me an update now.', 'You must reply today.', 'Could you share an update when convenient?', 'Can you to share an update?'],
        correct_answer: 'Could you share an update when convenient?',
        explanation: '"Could you..." softens a request into polite professional English.',
      },
      {
        prompt: 'Choose the right modal for strong internal certainty: "He practiced daily for months; he ___ feel much more confident now."',
        options: ['must', 'can\'t', 'shouldn\'t', 'wouldn\'t'],
        correct_answer: 'must',
        explanation: '"Must" expresses a strong logical conclusion.',
      },
    ],
  },
  {
    topic_number: 15,
    slug: 'sentence-formation',
    title: 'Sentence Formation',
    level: 'Beginner',
    summary: 'Build clear, natural English sentences using Subject + Verb + Object and avoid run-on wandering.',
    explanation:
      'Many learners know plenty of vocabulary but freeze because they translate word-for-word from their native language. English relies on a strict core word order: Subject + Verb + Object + Manner + Place + Time.',
    rules: [
      'Core order: Subject + Verb + Object ("I [S] explain [V] my ideas [O]").',
      'Time expressions usually go at the very end (or the very beginning for emphasis), not between verb and object.',
      'Every sentence needs a subject—even weather or time uses dummy "It" ("It is raining", not "Is raining").',
      'Avoid comma splices: separate two complete thoughts with a period, semicolon, or conjunction ("I practiced. Now I feel ready.").',
    ],
    examples: [
      { sentence: 'I usually practice speaking at home in the evening.', note: 'Subject + frequency + verb + object + place + time.' },
      { sentence: 'It takes consistent practice to speak smoothly.', note: 'Uses dummy subject "It".' },
      { sentence: 'First, state your main point; then give one example.', note: 'Clear, structured two-step sentence.' },
    ],
    mistakes: [
      { wrong: 'Yesterday I went to office by metro at 9 AM.', right: 'I went to the office by metro at 9 AM yesterday.', why: 'Keep Place + Manner + Time clean and include "the" before specific "office".' },
      { wrong: 'Is very important to listen carefully.', right: 'It is very important to listen carefully.', why: 'English verbs cannot start a statement without a subject ("It").' },
    ],
    exercises: [
      { question: 'Reorder into natural English: "(in the morning / reviews / she / vocabulary / calmly)"', answer: 'She calmly reviews vocabulary in the morning.', hint: 'Subject + adverb + verb + object + time.' },
      { question: 'Add the missing subject: "___ was a productive coaching call."', answer: 'It was a productive coaching call.', hint: 'Use dummy "It".' },
    ],
    questions: [
      {
        prompt: 'Which word order is most natural in English?',
        options: ['I every day practice English.', 'I practice English every day.', 'Practice I English every day.', 'I practice every day English.'],
        correct_answer: 'I practice English every day.',
        explanation: 'Keep verb ("practice") + object ("English") together, with time ("every day") at the end.',
      },
      {
        prompt: 'Choose the complete sentence:',
        options: ['Because I want to improve my fluency.', 'Is easy when you slow down.', 'It becomes easier when you slow down.', 'Speaking slowly and pausing clearly.'],
        correct_answer: 'It becomes easier when you slow down.',
        explanation: 'A complete sentence has a subject ("It") and a finite main verb ("becomes").',
      },
      {
        prompt: 'What is a "comma splice"?',
        options: ['Using a comma before "and"', 'Joining two complete sentences with only a comma', 'Ending a question with a comma', 'Putting a comma after "Hello"'],
        correct_answer: 'Joining two complete sentences with only a comma',
        explanation: 'Two independent clauses need a period, semicolon, or conjunction—not just a comma.',
      },
      {
        prompt: 'Pick the clean, non-run-on version:',
        options: ['I joined the call, I introduced myself, we started.', 'I joined the call, introduced myself, and then we started.', 'Joined the call and introduced myself.', 'I joined the call so I introduced myself so we started.'],
        correct_answer: 'I joined the call, introduced myself, and then we started.',
        explanation: 'A shared subject and parallel verb series joined with "and" reads cleanly.',
      },
    ],
  },
  {
    topic_number: 16,
    slug: 'question-formation',
    title: 'Question Formation',
    level: 'Intermediate',
    summary: 'Ask crisp Yes/No, WH-, and polite indirect questions without reversing word order incorrectly.',
    explanation:
      'Asking thoughtful questions keeps conversations moving at work and in interviews. English questions invert the auxiliary verb and subject—except in indirect polite questions like "Could you tell me where the file is?"',
    rules: [
      'Yes/No questions: Auxiliary (Do/Does/Did/Is/Are/Can/Have) + Subject + Verb ("Do you agree?", "Are you available?").',
      'WH- questions: WH-word + Auxiliary + Subject + Verb ("Where do you work?", "Why did it happen?").',
      'Subject questions (when Who/What IS the subject) do NOT use do/does/did ("Who called you?", not "Who did call you?").',
      'Embedded/indirect questions use statement order ("Do you know what time the call starts?", not "...does the call start?").',
    ],
    examples: [
      { sentence: 'How long have you been working in this role?', note: 'WH + auxiliary (have) + subject (you) + verb.' },
      { sentence: 'Who organized today\'s workshop?', note: 'Subject question — no "did" needed.' },
      { sentence: 'Could you tell me how I can prepare better?', note: 'Indirect polite question keeps "I can" order.' },
    ],
    mistakes: [
      { wrong: 'Where you are working right now?', right: 'Where are you working right now?', why: 'Place the auxiliary ("are") before the subject ("you") in direct questions.' },
      { wrong: 'Can you tell me what is your name?', right: 'Can you tell me what your name is?', why: 'In embedded questions after "Can you tell me", use statement order ("your name is").' },
    ],
    exercises: [
      { question: 'Turn into a direct question: "You attended yesterday\'s session."', answer: 'Did you attend yesterday\'s session?', hint: 'Use "Did" + subject + base verb.' },
      { question: 'Fix the indirect question: "Do you know where does he live?"', answer: 'Do you know where he lives?', hint: 'Drop "does" and use statement order.' },
    ],
    questions: [
      {
        prompt: 'Which direct question is formed properly?',
        options: ['Why you said that?', 'Why did you say that?', 'Why did you said that?', 'Why say you that?'],
        correct_answer: 'Why did you say that?',
        explanation: 'Use WH-word + did + subject + base verb ("say").',
      },
      {
        prompt: 'Choose the polite indirect question:',
        options: ['Could you tell me when does the session begin?', 'Could you tell me when the session begins?', 'Could you tell me when begins the session?', 'Tell me when the session begins?'],
        correct_answer: 'Could you tell me when the session begins?',
        explanation: 'Embedded questions keep subject ("the session") before verb ("begins").',
      },
      {
        prompt: 'Which is a correct subject question?',
        options: ['Who did send this email?', 'Who sent this email?', 'Who was send this email?', 'Who sending this email?'],
        correct_answer: 'Who sent this email?',
        explanation: 'When "Who" is the subject, do not insert "did".',
      },
      {
        prompt: 'Complete the tag question: "You practiced this morning, ___?"',
        options: ['isn\'t it', 'didn\'t you', 'don\'t you', 'did you'],
        correct_answer: 'didn\'t you',
        explanation: 'Simple past positive statement ("practiced") takes the negative tag "didn\'t you".',
      },
    ],
  },
  {
    topic_number: 17,
    slug: 'punctuation',
    title: 'Punctuation',
    level: 'Intermediate',
    summary: 'Write clean emails and notes using commas, apostrophes, colons, semicolons, and periods properly.',
    explanation:
      'Good punctuation is the written version of good vocal pauses. In professional emails, resumes, and messages, misplaced apostrophes or missing commas change meaning and reduce credibility.',
    rules: [
      'Use an apostrophe for contractions (it\'s = it is, you\'re = you are) and possession (Rahul\'s notes), NEVER to make ordinary nouns plural (emails, not email\'s).',
      'Remember: "its" = belonging to it; "it\'s" = it is / it has.',
      'Use a comma after introductory phrases ("Before we start, let\'s check the audio") and before coordinating conjunctions joining two full sentences.',
      'Use a colon (:) to introduce a list or key explanation after a complete clause.',
    ],
    examples: [
      { sentence: 'It\'s clear that the team improved its presentation.', note: '"It\'s" (It is) vs. "its" (possessive).' },
      { sentence: 'After reviewing your draft, I added three suggestions.', note: 'Comma after introductory clause.' },
      { sentence: 'Focus on three habits: slow down, breathe, and finish each sentence.', note: 'Colon introduces a list.' },
    ],
    mistakes: [
      { wrong: 'The academy updated it\'s schedule for Monday\'s.', right: 'The academy updated its schedule for Mondays.', why: '"Its" (possessive) has no apostrophe, and plural "Mondays" takes no apostrophe.' },
      { wrong: 'Let\'s eat coaches!', right: 'Let\'s eat, coaches!', why: 'Direct address always takes a comma so you are talking TO someone, not ABOUT eating them.' },
    ],
    exercises: [
      { question: 'Choose (its / it\'s): "___ important to check ___ pronunciation."', answer: 'It\'s, its', hint: '"It is" vs. possessive.' },
      { question: 'Add commas where needed: "However I still prefer morning calls."', answer: 'However, I still prefer morning calls.', hint: 'Put a comma after transition words at the start.' },
    ],
    questions: [
      {
        prompt: 'Choose the sentence with correct apostrophe usage:',
        options: ['You\'re notes are on the desk.', 'Your\'e notes are on the desk.', 'Your notes are on the desk, and it\'s helpful.', 'The team improved its clarity, and it\'s ready.'],
        correct_answer: 'The team improved its clarity, and it\'s ready.',
        explanation: '"Its" shows possession; "it\'s" means "it is".',
      },
      {
        prompt: 'Where should the comma go in: "If you speak slowly listeners understand more"?',
        options: ['After "If"', 'After "slowly"', 'After "listeners"', 'No comma needed'],
        correct_answer: 'After "slowly"',
        explanation: 'Place a comma after an introductory "If" clause.',
      },
      {
        prompt: 'Which plural is punctuated correctly?',
        options: ['FAQs', 'FAQ\'s', 'Monday\'s (meaning every Monday)', 'PDF\'s'],
        correct_answer: 'FAQs',
        explanation: 'Standard plurals of acronyms and days do not use apostrophes.',
      },
      {
        prompt: 'Which mark introduces a formal list after a complete sentence?',
        options: ['Apostrophe', 'Question mark', 'Colon (:)', 'Hyphen'],
        correct_answer: 'Colon (:)',
        explanation: 'A colon follows a complete independent clause to introduce a list or explanation.',
      },
    ],
  },
  {
    topic_number: 18,
    slug: 'common-grammar-mistakes',
    title: 'Common Grammar Mistakes',
    level: 'Advanced',
    summary: 'Spot and eliminate the top everyday spoken and workplace English traps before they hold you back.',
    explanation:
      'Even fluent speakers carry a handful of fossilized mistakes from school or regional phrasing ("revert back", "myself", "did you went", "one of my friend"). Eliminating these high-frequency traps immediately sharpens your executive presence.',
    rules: [
      'Drop redundant words: use "reply" (not "reply back"), "return" (not "return back"), "repeat" (not "repeat again"), "discuss" (not "discuss about").',
      'Say "one of my friends" (plural noun after "one of"), followed by a singular verb ("One of my friends IS a coach").',
      'Say "I am looking forward to + -ing / noun" ("looking forward to meeting you", not "...to meet you").',
      'Distinguish "your vs. you\'re", "there vs. their vs. they\'re", and "lose (verb) vs. loose (adjective)".',
    ],
    examples: [
      { sentence: 'I look forward to speaking with you on Thursday.', note: '"To" here is a preposition, so it takes the -ing form "speaking".' },
      { sentence: 'One of my colleagues has recommended this workshop.', note: '"Colleagues" is plural; verb "has" is singular.' },
      { sentence: 'Please reply at your earliest convenience.', note: 'Clean alternative to "revert back".' },
    ],
    mistakes: [
      { wrong: 'Please revert back to me regarding the same.', right: 'Please reply to me with an update.', why: '"Revert" means return to a previous state and should not pair with "back".' },
      { wrong: 'I am having a doubt in this rule.', right: 'I have a question about this rule.', why: 'Use "have a question about" in natural standard English.' },
    ],
    exercises: [
      { question: 'Correct this line: "I am looking forward to meet the coach."', answer: 'I am looking forward to meeting the coach.', hint: 'After "look forward to", use the -ing form.' },
      { question: 'Correct this line: "One of my student passed the interview."', answer: 'One of my students passed the interview.', hint: 'After "one of my", the noun must be plural.' },
    ],
    questions: [
      {
        prompt: 'Which closing line is standard professional English?',
        options: ['Looking forward to meet you.', 'Looking forward to meeting you.', 'Please revert back soon.', 'Do the needful for the same.'],
        correct_answer: 'Looking forward to meeting you.',
        explanation: '"Look forward to" requires a noun or gerund (-ing form).',
      },
      {
        prompt: 'Spot the error-free sentence:',
        options: ['One of my friend lives in Pune.', 'One of my friends live in Pune.', 'One of my friends lives in Pune.', 'One of friend lives in Pune.'],
        correct_answer: 'One of my friends lives in Pune.',
        explanation: '"One of [plural noun]" + [singular verb] ("friends ... lives").',
      },
      {
        prompt: 'Choose the right pair: "Don\'t ___ your confidence over one ___ word."',
        options: ['loose / lose', 'lose / loose', 'lost / loose', 'lose / loss'],
        correct_answer: 'lose / loose',
        explanation: '"Lose" is the verb (opposite of win/keep); "loose" is an adjective (not tight).',
      },
      {
        prompt: 'Replace "Myself Kiran and I am having two years experience" with natural English:',
        options: ['I am Kiran and I have two years of experience.', 'Myself Kiran having two years experience.', 'Me Kiran with two years experiences.', 'I am Kiran and I am having two year experience.'],
        correct_answer: 'I am Kiran and I have two years of experience.',
        explanation: 'Use "I am [Name]" and "have [X] years of experience".',
      },
    ],
  },
];

module.exports = { GRAMMAR_TOPICS };
