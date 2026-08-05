from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, LoginView, MeView, PredictView,
    HistoryListView, HistoryDetailView, DashboardView,
    AdminStatsView, ExportCSVView, ModelInfoView, DownloadPDFReportView
)

urlpatterns = [
    # Auth
    path('auth/register/', RegisterView.as_view(), name='auth_register'),
    path('auth/login/', LoginView.as_view(), name='auth_login'),
    path('auth/me/', MeView.as_view(), name='auth_me'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth_refresh'),

    # ML Core & Predictions
    path('predict/', PredictView.as_view(), name='predict'),
    path('history/', HistoryListView.as_view(), name='history_list'),
    path('history/<int:pk>/', HistoryDetailView.as_view(), name='history_detail'),

    # Analytics & Reports
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('admin/stats/', AdminStatsView.as_view(), name='admin_stats'),
    path('admin/export-csv/', ExportCSVView.as_view(), name='admin_export_csv'),
    path('model-info/', ModelInfoView.as_view(), name='model_info'),
    path('reports/<int:pk>/pdf/', DownloadPDFReportView.as_view(), name='download_pdf_report'),
]
