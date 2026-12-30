from django.urls import path

from .views import (
    AdminCourseDetailView,
    AdminCourseListCreateView,
    PublicCourseDetailView,
    PublicCourseListView,
)

urlpatterns = [
    path('courses/', PublicCourseListView.as_view(), name='public-course-list'),
    path('courses/<slug:slug>/', PublicCourseDetailView.as_view(), name='public-course-detail'),
    path('admin/courses/', AdminCourseListCreateView.as_view(), name='admin-course-list-create'),
    path('admin/courses/<int:pk>/', AdminCourseDetailView.as_view(), name='admin-course-detail'),
]
