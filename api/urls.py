from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    QuestionViewSet,
    analyze_answer,
    get_dashboard_stats,
    start_company_interview,
    evaluate_single_answer,
    generate_report,
    list_companies,
)

router = DefaultRouter()
router.register(r'questions', QuestionViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('analyze/', analyze_answer, name='analyze_answer'),
    path('dashboard-stats/', get_dashboard_stats, name='dashboard_stats'),
    # New: Company Interview Simulation
    path('interview/start/', start_company_interview, name='start_company_interview'),
    path('interview/evaluate/', evaluate_single_answer, name='evaluate_single_answer'),
    path('interview/report/', generate_report, name='generate_report'),
    path('companies/', list_companies, name='list_companies'),
]
