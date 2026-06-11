from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Profile, InterviewSession, Question
from .serializers import ProfileSerializer, InterviewSessionSerializer, QuestionSerializer
from .interview_engine import (
    get_company_profile,
    generate_interview_questions,
    evaluate_answer,
    generate_final_report,
    COMPANY_PROFILES
)
import random


class QuestionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer

    def get_queryset(self):
        category = self.request.query_params.get('category')
        difficulty = self.request.query_params.get('difficulty')
        qs = Question.objects.all()
        if category:
            qs = qs.filter(category=category)
        if difficulty:
            qs = qs.filter(difficulty=difficulty)
        return qs


# ─── NEW: Company Interview Simulation APIs ─────────────────────────────────

@api_view(['POST'])
def start_company_interview(request):
    """
    Step 1-3: Accept role + company, return company analysis + generated questions.
    """
    role = request.data.get('role', '')
    company = request.data.get('company', '')

    if not role or not company:
        return Response(
            {"error": "Both 'role' and 'company' fields are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    questions, company_profile = generate_interview_questions(role, company)

    return Response({
        "company_analysis": {
            "name": company_profile["name"],
            "interview_rounds": company_profile["rounds"],
            "focus_areas": company_profile["focus"],
            "interview_style": company_profile["style"],
            "difficulty": company_profile["difficulty"],
        },
        "questions": [
            {
                "id": idx,
                "question": q["q"],
                "type": q["type"],
                "round": q["round"],
                "keywords": q.get("keywords", []),
                "difficulty": q.get("difficulty", "Medium"),
            }
            for idx, q in enumerate(questions)
        ],
        "total_questions": len(questions),
    })


@api_view(['POST'])
def evaluate_single_answer(request):
    """
    Step 4-5: Evaluate a single answer and return feedback + keyword analysis.
    """
    answer_text = request.data.get('answer', '')
    question_data = request.data.get('question_data', {})

    if not answer_text:
        return Response(
            {"error": "No answer provided."},
            status=status.HTTP_400_BAD_REQUEST
        )

    evaluation = evaluate_answer(answer_text, question_data)
    return Response(evaluation)


@api_view(['POST'])
def generate_report(request):
    """
    Step 6-8: Generate comprehensive final report with suitability assessment
    and improvement suggestions.
    """
    answers_data = request.data.get('answers', [])
    role = request.data.get('role', 'Software Developer')
    company = request.data.get('company', 'General')

    if not answers_data:
        return Response(
            {"error": "No answer data provided for report."},
            status=status.HTTP_400_BAD_REQUEST
        )

    report = generate_final_report(answers_data, role, company)
    return Response(report)


@api_view(['GET'])
def list_companies(request):
    """Return available company profiles."""
    companies = []
    for key, profile in COMPANY_PROFILES.items():
        if key != "default":
            companies.append({
                "id": key,
                "name": profile["name"],
                "difficulty": profile["difficulty"],
                "rounds_count": len(profile["rounds"]),
            })
    return Response(companies)


# ─── Legacy endpoints (kept for backward compatibility) ──────────────────────

@api_view(['POST'])
def analyze_answer(request):
    """Legacy: simple answer analysis."""
    answer_text = request.data.get('answer', '')
    if not answer_text:
        return Response({"error": "No answer provided"}, status=status.HTTP_400_BAD_REQUEST)

    words = answer_text.split()
    score = min(len(words) * 2, 100)

    feedbacks = [
        "Great use of technical terminology.",
        "Your structure is clear, but try to use more action-oriented verbs.",
        "Consider using the STAR method (Situation, Task, Action, Result) for behavioral questions."
    ]

    return Response({
        "score": score,
        "feedback": random.choice(feedbacks),
        "emotions": {
            "confidence": random.randint(60, 95),
            "nervousness": random.randint(5, 30),
            "engagement": random.randint(70, 100)
        }
    })


@api_view(['GET'])
def get_dashboard_stats(request):
    return Response({
        "total_interviews": 12,
        "avg_score": 78,
        "streak": 4,
        "rank": 150
    })
