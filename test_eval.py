import os, sys, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from api.interview_engine import evaluate_answer

kw = {"keywords": ["REST", "HTTP", "stateless", "resource", "endpoint", "GET", "POST"]}

tests = [
    ("Pure Gibberish", "asdjfkl qwerty zxcvbn mklpqr hgjds wqprt fjdsk"),
    ("Random Real Words", "the cat jumped over a big blue wall and the dog was very happy today running fast"),
    ("'I don't know' + keyword drop", "i don't know and the rest api is api"),
    ("Lazy keyword drop, no explanation", "rest http stateless resource endpoint get post"),
    ("Correct Answer", "REST is an architectural style for web APIs. It uses HTTP methods like GET and POST to communicate in a stateless manner. Each resource has a unique endpoint URL that the client accesses."),
]

for name, text in tests:
    r = evaluate_answer(text, kw)
    print("=" * 60)
    print(name)
    print(f"  Input:      '{text[:60]}...'")
    print(f"  Score:      {r['score']}%")
    print(f"  Correct:    {r['metrics']['correctness']}%")
    print(f"  Clarity:    {r['metrics']['clarity']}%")
    print(f"  Confidence: {r['metrics']['confidence']}%")
    print(f"  Depth:      {r['metrics']['depth']}%")
    fb = r['feedback']
    # handle encoding
    fb = fb.encode('ascii', errors='replace').decode('ascii')
    print(f"  Feedback:   {fb[:90]}")
    print()
