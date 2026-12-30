from django.urls import path

from .views import (
    AdminApplicationBulkDeleteView,
    AdminApplicationDetailView,
    AdminApplicationListView,
    AdminApplicationStatusUpdateView,
    AdminDashboardView,
    AdmissionSubmissionView,
    StudentApplicationDetailView,
    StudentApplicationListView,
    StudentDashboardView,
)

urlpatterns = [
    # Public / authenticated student admission submission
    path('admissions/', AdmissionSubmissionView.as_view(), name='admission-submit'),
    # Student-scoped endpoints
    path('student/applications/', StudentApplicationListView.as_view(), name='student-application-list'),
    path(
        'student/applications/<int:pk>/',
        StudentApplicationDetailView.as_view(),
        name='student-application-detail',
    ),
    path('student/dashboard/', StudentDashboardView.as_view(), name='student-dashboard'),
    # Admin-only endpoints
    path('admin/applications/', AdminApplicationListView.as_view(), name='admin-application-list'),
    path(
        'admin/applications/bulk-delete/',
        AdminApplicationBulkDeleteView.as_view(),
        name='admin-application-bulk-delete',
    ),
    path(
        'admin/applications/<int:pk>/',
        AdminApplicationDetailView.as_view(),
        name='admin-application-detail',
    ),
    path(
        'admin/applications/<int:pk>/status/',
        AdminApplicationStatusUpdateView.as_view(),
        name='admin-application-status-update',
    ),
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
]
