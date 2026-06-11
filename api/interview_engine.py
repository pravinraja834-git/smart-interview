"""
Smart Interview Simulation Engine
Generates company-specific interview questions, evaluates answers,
performs keyword analysis, and produces detailed assessment reports.
"""
import random
import re
from collections import Counter

# ─── Company Interview Pattern Database ─────────────────────────────────────
COMPANY_PROFILES = {
    "google": {
        "name": "Google",
        "rounds": ["Online Assessment", "Phone Screen", "Technical Round 1", "Technical Round 2", "Googleyness & Leadership"],
        "focus": ["Data Structures & Algorithms", "System Design", "Problem Solving", "Cultural Fit"],
        "style": "Google emphasizes algorithmic thinking, scalable system design, and 'Googleyness' — how you collaborate and handle ambiguity.",
        "difficulty": "Hard"
    },
    "microsoft": {
        "name": "Microsoft",
        "rounds": ["Online Assessment", "Technical Phone Screen", "Loop Interview (4 rounds)", "As-Appropriate Interview"],
        "focus": ["Coding", "System Design", "Behavioral (Growth Mindset)", "Problem Solving"],
        "style": "Microsoft values a growth mindset. Expect deep technical coding, system design, and behavioral questions using the STAR method.",
        "difficulty": "Hard"
    },
    "amazon": {
        "name": "Amazon",
        "rounds": ["Online Assessment", "Phone Screen", "Virtual Onsite (4-5 rounds)", "Bar Raiser Round"],
        "focus": ["Leadership Principles", "System Design", "Coding", "Behavioral"],
        "style": "Amazon interviews are heavily driven by their 16 Leadership Principles. Expect behavioral questions framed around them, plus strong coding rounds.",
        "difficulty": "Hard"
    },
    "tcs": {
        "name": "TCS (Tata Consultancy Services)",
        "rounds": ["Aptitude Test", "Technical Interview", "Managerial Interview", "HR Interview"],
        "focus": ["Aptitude", "Core CS Fundamentals", "Communication", "Willingness to Relocate"],
        "style": "TCS focuses on fundamentals — DBMS, OS, Networking, OOP. They value communication skills and adaptability for freshers.",
        "difficulty": "Easy"
    },
    "infosys": {
        "name": "Infosys",
        "rounds": ["Online Test (Aptitude + Coding)", "Technical Interview", "HR Interview"],
        "focus": ["Aptitude & Logical Reasoning", "Programming Fundamentals", "DBMS/OS Basics", "Communication"],
        "style": "Infosys emphasizes aptitude, logical reasoning, and basic programming. They look for strong communication and learning agility.",
        "difficulty": "Easy"
    },
    "wipro": {
        "name": "Wipro",
        "rounds": ["Written Aptitude Test", "Online Coding Test", "Technical Interview", "HR Interview"],
        "focus": ["Aptitude", "Programming Basics", "Core CS", "Soft Skills"],
        "style": "Wipro screenings combine aptitude with fundamental programming. Interviews test CS basics and willingness to learn new technologies.",
        "difficulty": "Easy"
    },
    "meta": {
        "name": "Meta (Facebook)",
        "rounds": ["Initial Screen", "Coding Round 1", "Coding Round 2", "System Design", "Behavioral"],
        "focus": ["Algorithms", "System Design at Scale", "Move Fast Culture", "Impact-driven Thinking"],
        "style": "Meta's interviews emphasize speed, clean code, and designing systems that handle billions of users. Behavioral rounds focus on impact.",
        "difficulty": "Hard"
    },
    "default": {
        "name": "General Tech Company",
        "rounds": ["Aptitude/Screening", "Technical Round", "Coding Challenge", "HR/Behavioral Round"],
        "focus": ["Data Structures", "Algorithms", "OOP", "Problem Solving", "Communication"],
        "style": "A standard technical interview process testing CS fundamentals, coding ability, and interpersonal skills.",
        "difficulty": "Medium"
    }
}

# ─── Role-Specific Question Banks ────────────────────────────────────────────
ROLE_QUESTIONS = {
    "software developer": {
        "technical": [
            {"q": "Explain the difference between a process and a thread.", "keywords": ["process", "thread", "memory", "context switch", "concurrency"], "difficulty": "Medium"},
            {"q": "What is the time complexity of quicksort in the worst case and how can you avoid it?", "keywords": ["O(n^2)", "pivot", "randomized", "median", "partition"], "difficulty": "Medium"},
            {"q": "Design a URL shortener like bit.ly. Walk me through your approach.", "keywords": ["hashing", "base62", "database", "redirect", "collision", "scalability"], "difficulty": "Hard"},
            {"q": "What are SOLID principles? Give an example of the Single Responsibility Principle.", "keywords": ["single responsibility", "open-closed", "liskov", "interface segregation", "dependency inversion"], "difficulty": "Medium"},
            {"q": "Explain how garbage collection works in Java or Python.", "keywords": ["reference counting", "mark and sweep", "generational", "memory", "heap"], "difficulty": "Medium"},
            {"q": "What is the difference between SQL and NoSQL databases? When would you choose one over the other?", "keywords": ["relational", "document", "schema", "scalability", "ACID", "BASE", "consistency"], "difficulty": "Easy"},
        ],
        "behavioral": [
            {"q": "Tell me about a time you had to debug a critical production issue under time pressure.", "keywords": ["debugging", "logs", "root cause", "resolution", "communication", "pressure"]},
            {"q": "Describe a situation where you disagreed with a team member on a technical decision. How did you handle it?", "keywords": ["disagreement", "compromise", "evidence", "discussion", "outcome"]},
            {"q": "How do you prioritize tasks when you have multiple deadlines?", "keywords": ["priority", "deadline", "communication", "planning", "trade-off"]},
        ],
        "aptitude": [
            {"q": "A train travels 60 km in the first hour and 80 km in the second hour. What is the average speed?", "answer": "70 km/h", "keywords": ["average", "speed", "distance", "time"]},
            {"q": "If 5 machines take 5 minutes to make 5 widgets, how long would 100 machines take to make 100 widgets?", "answer": "5 minutes", "keywords": ["rate", "parallel", "proportion"]},
        ]
    },
    "data analyst": {
        "technical": [
            {"q": "What is the difference between INNER JOIN and LEFT JOIN? Give an example.", "keywords": ["inner join", "left join", "null", "matching", "rows", "SQL"], "difficulty": "Easy"},
            {"q": "Explain what a p-value is and how you would use it in hypothesis testing.", "keywords": ["p-value", "null hypothesis", "significance", "alpha", "reject"], "difficulty": "Medium"},
            {"q": "How would you handle missing data in a dataset?", "keywords": ["imputation", "mean", "median", "drop", "interpolation", "analysis"], "difficulty": "Medium"},
            {"q": "What is the difference between correlation and causation?", "keywords": ["correlation", "causation", "relationship", "variable", "experiment"], "difficulty": "Easy"},
            {"q": "Explain the concept of a pivot table and when you would use one.", "keywords": ["pivot", "aggregation", "summarize", "dimensions", "measures"], "difficulty": "Easy"},
        ],
        "behavioral": [
            {"q": "Tell me about a time your data analysis revealed an unexpected insight. What action was taken?", "keywords": ["insight", "unexpected", "action", "stakeholder", "impact"]},
            {"q": "How do you communicate complex data findings to non-technical stakeholders?", "keywords": ["visualization", "simplify", "storytelling", "audience", "actionable"]},
        ],
        "aptitude": [
            {"q": "If a dataset has values [2, 4, 4, 4, 5, 5, 7, 9], what is the mode?", "answer": "4", "keywords": ["mode", "frequency", "statistics"]},
            {"q": "A company's revenue grew from $200K to $250K. What is the percentage increase?", "answer": "25%", "keywords": ["percentage", "growth", "increase"]},
        ]
    },
    "web developer": {
        "technical": [
            {"q": "Explain the difference between CSS Flexbox and CSS Grid. When would you use each?", "keywords": ["flexbox", "grid", "one-dimensional", "two-dimensional", "layout", "responsive"], "difficulty": "Easy"},
            {"q": "What is the Virtual DOM in React and why is it important?", "keywords": ["virtual DOM", "reconciliation", "diffing", "performance", "render", "real DOM"], "difficulty": "Medium"},
            {"q": "Explain CORS and how you would handle it in a web application.", "keywords": ["cross-origin", "headers", "preflight", "Access-Control", "security", "same-origin"], "difficulty": "Medium"},
            {"q": "What are Web Workers and when would you use them?", "keywords": ["thread", "background", "UI blocking", "parallel", "postMessage"], "difficulty": "Hard"},
            {"q": "Describe the critical rendering path in a web browser.", "keywords": ["DOM", "CSSOM", "render tree", "layout", "paint", "composite"], "difficulty": "Hard"},
        ],
        "behavioral": [
            {"q": "Tell me about a project where you had to learn a new technology quickly.", "keywords": ["learning", "adaptation", "deadline", "self-taught", "outcome"]},
            {"q": "How do you ensure code quality in a team environment?", "keywords": ["code review", "testing", "linting", "standards", "CI/CD"]},
        ],
        "aptitude": [
            {"q": "If a website handles 1000 requests per second and each request takes 200ms, how many concurrent connections are active?", "answer": "200", "keywords": ["concurrency", "throughput", "latency"]},
        ]
    },
    "default": {
        "technical": [
            {"q": "What are the four pillars of Object-Oriented Programming?", "keywords": ["encapsulation", "inheritance", "polymorphism", "abstraction"], "difficulty": "Easy"},
            {"q": "Explain the difference between a stack and a queue.", "keywords": ["LIFO", "FIFO", "push", "pop", "enqueue", "dequeue"], "difficulty": "Easy"},
            {"q": "What is normalization in databases?", "keywords": ["1NF", "2NF", "3NF", "redundancy", "dependency", "anomaly"], "difficulty": "Medium"},
            {"q": "Explain the concept of RESTful APIs.", "keywords": ["REST", "HTTP", "stateless", "resource", "endpoint", "GET", "POST"], "difficulty": "Medium"},
        ],
        "behavioral": [
            {"q": "Tell me about yourself and why you're interested in this role.", "keywords": ["background", "motivation", "skills", "passion", "fit"]},
            {"q": "Where do you see yourself in 5 years?", "keywords": ["growth", "goals", "learning", "leadership", "contribution"]},
        ],
        "aptitude": [
            {"q": "What comes next in the series: 2, 6, 12, 20, ?", "answer": "30", "keywords": ["pattern", "series", "difference"]},
        ]
    }
}

# ─── Company-Specific Questions ──────────────────────────────────────────────
COMPANY_SPECIFIC_QS = {
    "amazon": [
        {"q": "Tell me about a time you took ownership of a task beyond your responsibilities. (Ownership Principle)", "keywords": ["ownership", "initiative", "responsibility", "result", "beyond"]},
        {"q": "Describe a situation where you had to make a decision with incomplete data. (Bias for Action)", "keywords": ["decision", "incomplete", "risk", "action", "outcome"]},
    ],
    "google": [
        {"q": "How would you improve Google Maps for rural areas with poor connectivity?", "keywords": ["offline", "caching", "compression", "UX", "low bandwidth", "innovation"]},
        {"q": "Tell me about a time you collaborated with a difficult teammate. (Googleyness)", "keywords": ["collaboration", "empathy", "resolution", "team", "respect"]},
    ],
    "meta": [
        {"q": "If you could build any product at Meta, what would it be and why?", "keywords": ["product", "impact", "users", "innovation", "scale"]},
    ],
    "microsoft": [
        {"q": "What does a growth mindset mean to you? Give an example from your life.", "keywords": ["growth", "learning", "failure", "improvement", "mindset"]},
    ],
    "default": [
        {"q": "What do you know about our company and why do you want to work here?", "keywords": ["research", "values", "mission", "culture", "fit"]},
    ]
}


def get_company_profile(company_name):
    """Return company profile or default."""
    key = company_name.lower().strip()
    for k, v in COMPANY_PROFILES.items():
        if k in key or key in k:
            return v
    return COMPANY_PROFILES["default"]


def generate_interview_questions(role, company):
    """Generate a curated set of questions based on role + company."""
    role_key = role.lower().strip()
    company_key = company.lower().strip()
    
    role_bank = ROLE_QUESTIONS.get(role_key, ROLE_QUESTIONS["default"])
    company_profile = get_company_profile(company)
    
    questions = []
    
    # Technical questions (pick 3-4)
    tech_qs = role_bank.get("technical", [])
    selected_tech = random.sample(tech_qs, min(4, len(tech_qs)))
    for q in selected_tech:
        questions.append({**q, "type": "Technical", "round": "Technical Round"})
    
    # Behavioral questions (pick 2)
    beh_qs = role_bank.get("behavioral", [])
    selected_beh = random.sample(beh_qs, min(2, len(beh_qs)))
    for q in selected_beh:
        questions.append({**q, "type": "Behavioral", "round": "HR/Behavioral Round"})

    # Aptitude (pick 1)
    apt_qs = role_bank.get("aptitude", [])
    if apt_qs:
        selected_apt = random.sample(apt_qs, min(1, len(apt_qs)))
        for q in selected_apt:
            questions.append({**q, "type": "Aptitude", "round": "Screening Round"})

    # Company-specific
    comp_qs = COMPANY_SPECIFIC_QS.get(company_key, COMPANY_SPECIFIC_QS["default"])
    selected_comp = random.sample(comp_qs, min(1, len(comp_qs)))
    for q in selected_comp:
        questions.append({**q, "type": "Company-Specific", "round": company_profile["name"] + " Culture Round"})

    return questions, company_profile


def _is_likely_english_word(word):
    """Check if a word looks like a real English word using heuristics."""
    word = word.lower().strip()
    if len(word) <= 1:
        return word in ('a', 'i')
    if len(word) == 2:
        return word in ('is', 'am', 'an', 'as', 'at', 'be', 'by', 'do', 'go', 'he',
                        'if', 'in', 'it', 'me', 'my', 'no', 'of', 'on', 'or', 'so',
                        'to', 'up', 'us', 'we')
    
    # Vowel ratio check: English words typically have 30-60% vowels
    vowels = sum(1 for c in word if c in 'aeiou')
    ratio = vowels / len(word) if len(word) > 0 else 0
    if ratio < 0.15 or ratio > 0.8:
        return False
    
    # Consonant cluster check: more than 4 consecutive consonants is rare in English
    consonant_streak = 0
    max_streak = 0
    for c in word:
        if c.isalpha() and c not in 'aeiou':
            consonant_streak += 1
            max_streak = max(max_streak, consonant_streak)
        else:
            consonant_streak = 0
    if max_streak >= 4:
        return False
    
    # Repeated character check (e.g., "aaaa", "bbb")
    for i in range(len(word) - 2):
        if word[i] == word[i+1] == word[i+2]:
            return False
    
    return True


# A set of very common English words for quick validation
_COMMON_WORDS = {
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for',
    'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his',
    'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my',
    'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if',
    'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like',
    'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your',
    'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look',
    'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two',
    'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because',
    'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was', 'were', 'been',
    'has', 'had', 'did', 'does', 'doing', 'being', 'having', 'using', 'used',
    'data', 'code', 'system', 'process', 'thread', 'memory', 'function', 'class',
    'object', 'method', 'variable', 'database', 'server', 'client', 'network',
    'algorithm', 'structure', 'design', 'pattern', 'stack', 'queue', 'tree', 'graph',
    'array', 'list', 'hash', 'table', 'key', 'value', 'type', 'interface', 'abstract',
    'example', 'such', 'each', 'where', 'while', 'should', 'between', 'through',
    'very', 'more', 'same', 'different', 'much', 'need', 'help', 'try', 'ask',
    'every', 'still', 'high', 'last', 'long', 'great', 'small', 'large', 'next',
    'both', 'few', 'those', 'always', 'show', 'start', 'build', 'test', 'run',
    'application', 'software', 'developer', 'engineer', 'program', 'programming',
    'performance', 'scalable', 'scalability', 'solution', 'problem', 'approach',
    'implement', 'implementation', 'implement', 'web', 'api', 'rest', 'http',
    'request', 'response', 'user', 'service', 'cloud', 'deploy', 'security',
}


def _compute_coherence_score(text):
    """
    Compute how coherent/real the text is.
    Returns a float 0.0 (gibberish) to 1.0 (coherent English).
    """
    words = re.findall(r'[a-zA-Z]+', text.lower())
    if not words:
        return 0.0

    # Check 1: What percentage of words look like English?
    english_looking = 0
    common_word_hits = 0
    for w in words:
        if w in _COMMON_WORDS:
            english_looking += 1
            common_word_hits += 1
        elif _is_likely_english_word(w):
            english_looking += 1

    word_validity_ratio = english_looking / len(words)
    common_ratio = common_word_hits / len(words)

    # Check 2: Does the text have proper sentence structure?
    has_period = '.' in text or '?' in text or '!' in text
    has_spaces = ' ' in text.strip()

    # Check 3: Average word length (gibberish tends to be random lengths)
    avg_word_len = sum(len(w) for w in words) / len(words)
    word_len_score = 1.0 if 2.5 <= avg_word_len <= 9 else 0.3

    # Combine
    coherence = (
        word_validity_ratio * 0.45 +
        common_ratio * 0.30 +
        (0.15 if has_period else 0.0) +
        (0.05 if has_spaces else 0.0) +
        word_len_score * 0.05
    )

    return min(coherence, 1.0)


def evaluate_answer(answer_text, question_data):
    """
    Evaluate a candidate's answer like a HUMAN interviewer.
    
    Checks:
    1. Is this gibberish (random letters)?
    2. Is this an admission of ignorance ("I don't know")?
    3. Is this a lazy/minimal-effort response?
    4. Are keywords used IN CONTEXT (not just name-dropped)?
    5. Does the answer actually EXPLAIN something?
    6. Is the answer structured with proper sentences?
    """
    if not answer_text.strip():
        return {
            "score": 0,
            "feedback": "No answer was provided.",
            "keywords_found": [],
            "keywords_missing": question_data.get("keywords", []),
            "metrics": {"correctness": 0, "clarity": 0, "confidence": 0, "depth": 0}
        }
    
    text_lower = answer_text.lower()
    words = text_lower.split()
    word_count = len(words)
    expected_keywords = [k.lower() for k in question_data.get("keywords", [])]
    
    # ===== LAYER 1: Gibberish Detection =====
    coherence = _compute_coherence_score(answer_text)
    is_gibberish = coherence < 0.35
    
    if is_gibberish:
        return {
            "score": max(1, int(coherence * 8)),
            "feedback": "WARNING: Your answer contains random or incoherent text. A real interviewer would reject this immediately.",
            "keywords_found": [],
            "keywords_missing": expected_keywords,
            "metrics": {"correctness": 0, "clarity": int(coherence * 10), "confidence": 0, "depth": 0}
        }
    
    # ===== LAYER 2: Admission of Ignorance =====
    ignorance_phrases = [
        "i don't know", "i dont know", "i do not know", "no idea",
        "not sure", "i'm not sure", "im not sure", "i am not sure",
        "i have no idea", "can't answer", "cannot answer", "don't remember",
        "i forgot", "no clue", "skip", "pass", "next question",
        "i don't understand", "i dont understand",
    ]
    has_ignorance = any(phrase in text_lower for phrase in ignorance_phrases)
    
    # ===== LAYER 3: Keyword IN-CONTEXT analysis =====
    found_raw = []
    found_in_context = []
    missing = []
    
    for kw in expected_keywords:
        if kw in text_lower:
            found_raw.append(kw)
            kw_sentences = [s for s in re.split(r'[.!?,]+', text_lower) if kw in s]
            is_contextual = False
            for sent in kw_sentences:
                sent_words = sent.strip().split()
                if len(sent_words) >= 5:
                    explanation_markers = [
                        'is', 'are', 'means', 'allows', 'provides', 'enables',
                        'used', 'help', 'works', 'involves', 'refers', 'defines',
                        'represents', 'handles', 'manages', 'supports', 'implements',
                        'creates', 'because', 'since', 'therefore', 'which', 'where',
                        'when', 'how', 'through', 'between', 'using', 'such', 'like',
                        'example', 'method', 'approach', 'based', 'allows', 'called',
                    ]
                    if any(marker in sent_words for marker in explanation_markers):
                        is_contextual = True
                        break
            if is_contextual:
                found_in_context.append(kw)
        else:
            missing.append(kw)
    
    raw_coverage = len(found_raw) / max(len(expected_keywords), 1)
    contextual_coverage = len(found_in_context) / max(len(expected_keywords), 1)
    
    # ===== LAYER 4: Answer Quality Analysis =====
    sentences = [s.strip() for s in re.split(r'[.!?]+', answer_text) if s.strip()]
    num_sentences = len(sentences)
    has_punctuation = bool(re.search(r'[.!?,;:]', answer_text))
    
    explanation_words = [
        'because', 'therefore', 'means', 'allows', 'provides', 'enables',
        'is used', 'works by', 'for example', 'such as', 'in other words',
        'this means', 'which is', 'defined as', 'refers to', 'consists of',
        'responsible for', 'the purpose', 'difference between',
        'advantage', 'disadvantage', 'involves', 'process of', 'concept of',
    ]
    explanation_count = sum(1 for ew in explanation_words if ew in text_lower)
    has_explanations = explanation_count >= 2
    
    is_lazy = word_count < 20 and num_sentences <= 2 and not has_explanations
    
    word_freq = {}
    for w in words:
        if len(w) > 3:
            word_freq[w] = word_freq.get(w, 0) + 1
    max_repeat = max(word_freq.values()) if word_freq else 0
    is_repetitive = max_repeat >= 3 and word_count < 30
    
    # ===== COMPUTE METRICS (Human-like scoring) =====
    
    # --- CORRECTNESS ---
    if has_ignorance:
        correctness = 0
    elif contextual_coverage >= 0.6:
        correctness = int(80 + contextual_coverage * 20)
    elif raw_coverage > 0 and contextual_coverage > 0:
        correctness = int(contextual_coverage * 70)
    elif raw_coverage > 0:
        correctness = int(raw_coverage * 15)
    else:
        correctness = 0
    
    # --- CLARITY ---
    if has_ignorance or is_lazy:
        clarity = max(5, int(10 + explanation_count * 5))
    else:
        base_clarity = 30
        if has_punctuation:
            base_clarity += 15
        if num_sentences >= 2:
            base_clarity += 15
        if has_explanations:
            base_clarity += 20
        if explanation_count >= 3:
            base_clarity += 10
        if num_sentences > 0:
            avg_len = word_count / num_sentences
            if 8 <= avg_len <= 20:
                base_clarity += 10
        clarity = min(base_clarity, 100)
    
    # --- CONFIDENCE ---
    uncertainty_phrases = [
        "i don't know", "i dont know", "not sure", "maybe", "perhaps",
        "i think", "i guess", "probably", "might be", "could be",
        "something like", "sort of", "kind of", "i believe",
        "um", "uh", "hmm",
    ]
    uncertainty_count = sum(1 for up in uncertainty_phrases if up in text_lower)
    
    if has_ignorance:
        confidence = 0
    elif uncertainty_count >= 3:
        confidence = 10
    elif uncertainty_count >= 1:
        confidence = max(15, 50 - uncertainty_count * 20)
    elif is_lazy:
        confidence = 20
    else:
        confidence = 85
        if not has_punctuation:
            confidence -= 15
        if not has_explanations:
            confidence -= 15
        if word_count < 25:
            confidence -= 10
        if is_repetitive:
            confidence -= 20
        confidence = max(10, confidence)
    
    # --- DEPTH ---
    if has_ignorance:
        depth = 0
    elif is_lazy:
        depth = max(5, min(word_count, 15))
    elif is_repetitive:
        depth = 15
    else:
        if word_count < 20:
            depth = 15
        elif word_count < 40:
            depth = 35
        elif word_count < 70:
            depth = 60
        elif word_count < 120:
            depth = 80
        else:
            depth = 95
        if has_explanations:
            depth = min(depth + 10, 100)
    
    # ===== OVERALL SCORE =====
    overall_score = int(
        correctness * 0.40 +
        clarity * 0.20 +
        confidence * 0.15 +
        depth * 0.25
    )
    
    if has_ignorance:
        overall_score = min(overall_score, 5)
    elif raw_coverage == 0:
        overall_score = min(overall_score, 12)
    elif contextual_coverage == 0 and raw_coverage > 0:
        overall_score = min(overall_score, 20)
    elif is_lazy:
        overall_score = min(overall_score, 30)
    
    # ===== HUMAN-LIKE FEEDBACK =====
    feedback_parts = []
    
    if has_ignorance:
        feedback_parts.append("You admitted you don't know the answer. In a real interview, try to share whatever partial knowledge you have rather than giving up.")
    elif raw_coverage == 0:
        feedback_parts.append("Your answer does not address the question at all. Expected topics: %s." % ', '.join(missing[:5]))
        feedback_parts.append("Please re-read the question and provide a relevant technical explanation.")
    elif contextual_coverage == 0:
        feedback_parts.append("You mentioned '%s' but did not explain the concept. Just name-dropping keywords without explanation shows surface-level understanding." % ', '.join(found_raw))
        if missing:
            feedback_parts.append("Missing concepts: %s." % ', '.join(missing[:4]))
    elif contextual_coverage < 0.5:
        feedback_parts.append("Partial understanding shown. You explained '%s' but missed: %s." % (', '.join(found_in_context), ', '.join(missing[:3])))
        if is_lazy:
            feedback_parts.append("Your answer needs more depth -- elaborate with examples and reasoning.")
    else:
        feedback_parts.append("Good understanding demonstrated. You covered: %s." % ', '.join(found_in_context))
        if missing:
            feedback_parts.append("Could improve by also covering: %s." % ', '.join(missing[:2]))
    
    if not has_ignorance and not has_punctuation and word_count > 5:
        feedback_parts.append("Use proper punctuation and sentence structure for better clarity.")
    
    if confidence < 30 and not has_ignorance:
        feedback_parts.append("Your response lacks confidence. Avoid uncertain language and state facts directly.")
    
    return {
        "score": overall_score,
        "feedback": " ".join(feedback_parts),
        "keywords_found": found_in_context if found_in_context else found_raw,
        "keywords_missing": missing,
        "metrics": {
            "correctness": int(correctness),
            "clarity": int(clarity),
            "confidence": int(confidence),
            "depth": int(depth)
        }
    }



def generate_final_report(answers_data, role, company):
    """Generate a comprehensive assessment report from all answers."""
    if not answers_data:
        return {"error": "No answers to evaluate."}
    
    total_score = sum(a["evaluation"]["score"] for a in answers_data) / len(answers_data)
    
    # Aggregate keywords
    all_found = []
    all_missing = []
    for a in answers_data:
        ev = a["evaluation"]
        all_found.extend(ev.get("keywords_found", []))
        all_missing.extend(ev.get("keywords_missing", []))
    
    keyword_freq = Counter(all_found)
    missing_freq = Counter(all_missing)
    
    # Aggregate metrics
    avg_metrics = {
        "correctness": int(sum(a["evaluation"]["metrics"]["correctness"] for a in answers_data) / len(answers_data)),
        "clarity": int(sum(a["evaluation"]["metrics"]["clarity"] for a in answers_data) / len(answers_data)),
        "confidence": int(sum(a["evaluation"]["metrics"]["confidence"] for a in answers_data) / len(answers_data)),
        "depth": int(sum(a["evaluation"]["metrics"]["depth"] for a in answers_data) / len(answers_data)),
    }
    
    # Strengths and weaknesses
    strengths = []
    weaknesses = []
    for metric, val in avg_metrics.items():
        if val >= 75:
            strengths.append(f"Strong {metric} ({val}%)")
        elif val < 50:
            weaknesses.append(f"Needs improvement in {metric} ({val}%)")
    
    # Suitability
    if total_score >= 80:
        readiness = "Job-Ready"
        suitable = True
        verdict = f"The candidate demonstrates strong alignment with the {role} role. Ready for real interviews."
    elif total_score >= 55:
        readiness = "Intermediate"
        suitable = True
        verdict = f"The candidate shows potential for the {role} role but needs practice in weaker areas."
    else:
        readiness = "Beginner"
        suitable = False
        verdict = f"The candidate needs significant preparation before interviewing for a {role} position."
    
    # Improvement suggestions
    suggestions = []
    if avg_metrics["correctness"] < 60:
        suggestions.append("Study core technical concepts deeply — use textbooks, not just tutorials.")
    if avg_metrics["clarity"] < 60:
        suggestions.append("Practice structuring answers using the STAR method for behavioral and clear intro-body-conclusion for technical.")
    if avg_metrics["confidence"] < 60:
        suggestions.append("Record yourself answering mock questions and eliminate filler words.")
    if avg_metrics["depth"] < 60:
        suggestions.append("Elaborate your answers with specific examples, metrics, and outcomes.")
    if missing_freq:
        top_missing = [k for k, v in missing_freq.most_common(5)]
        suggestions.append(f"Focus on these topics you consistently missed: {', '.join(top_missing)}.")
    
    # Tips
    tips = [
        "Practice 2-3 mock interviews per week with peers or AI tools.",
        "Research the company's values and culture before every interview.",
        f"For {company}, focus on: {', '.join(get_company_profile(company)['focus'][:3])}.",
        "Always prepare 3-4 STAR-format stories for behavioral questions.",
        "Review your weak topics daily for at least 30 minutes."
    ]
    
    return {
        "overall_score": int(total_score),
        "readiness_level": readiness,
        "is_suitable": suitable,
        "verdict": verdict,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "avg_metrics": avg_metrics,
        "keyword_coverage": {
            "found": dict(keyword_freq.most_common(10)),
            "missing": dict(missing_freq.most_common(10))
        },
        "question_results": [
            {
                "question": a["question"],
                "type": a.get("type", "General"),
                "score": a["evaluation"]["score"],
                "feedback": a["evaluation"]["feedback"]
            }
            for a in answers_data
        ],
        "improvement_suggestions": suggestions,
        "interview_tips": tips
    }
