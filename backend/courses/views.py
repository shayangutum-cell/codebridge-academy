from django.db.models import Count, Q
from django.db.models.deletion import ProtectedError
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from accounts.permissions import IsAuthenticatedAdmin
from admissions.models import AdmissionApplication
from .models import Course
from .serializers import CourseSerializer


def _annotate_course_counts(queryset):
    return queryset.annotate(
        enrolled_count=Count(
            'applications',
            filter=Q(applications__status=AdmissionApplication.Status.APPROVED),
            distinct=True,
        ),
        total_applications_count=Count('applications', distinct=True),
    )


def _apply_course_filters(queryset, params, include_status_filter=False):
    search = (params.get('search') or params.get('q') or '').strip()
    if search:
        queryset = queryset.filter(
            Q(title__icontains=search)
            | Q(short_description__icontains=search)
            | Q(description__icontains=search)
            | Q(category__icontains=search)
        )

    category = (params.get('category') or '').strip()
    if category and category.lower() != 'all':
        queryset = queryset.filter(category__iexact=category)

    level = (params.get('level') or '').strip()
    if level and level.lower() != 'all':
        queryset = queryset.filter(level__iexact=level)

    featured = (params.get('featured') or '').strip().lower()
    if featured in ('true', '1', 'yes'):
        queryset = queryset.filter(is_featured=True)
    elif featured in ('false', '0', 'no'):
        queryset = queryset.filter(is_featured=False)

    if include_status_filter:
        status_param = (params.get('status') or '').strip().lower()
        if status_param == 'published':
            queryset = queryset.filter(is_published=True)
        elif status_param == 'draft':
            queryset = queryset.filter(is_published=False)

    return queryset


class PublicCourseListView(generics.ListAPIView):
    """Returns only published courses with search, category, level, and featured filtering."""

    permission_classes = [AllowAny]
    serializer_class = CourseSerializer

    def get_queryset(self):
        qs = _annotate_course_counts(Course.objects.filter(is_published=True))
        qs = _apply_course_filters(qs, self.request.query_params, include_status_filter=False)
        return qs.order_by('-is_featured', 'id')


class PublicCourseDetailView(generics.RetrieveAPIView):
    """Returns a single published course by slug. Unpublished drafts return 404."""

    permission_classes = [AllowAny]
    serializer_class = CourseSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return _annotate_course_counts(Course.objects.filter(is_published=True))


@method_decorator(csrf_protect, name='dispatch')
class AdminCourseListCreateView(generics.ListCreateAPIView):
    """Admin-only endpoint to list all courses (published & draft) or create a new course."""

    permission_classes = [IsAuthenticatedAdmin]
    serializer_class = CourseSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = _annotate_course_counts(Course.objects.all())
        qs = _apply_course_filters(qs, self.request.query_params, include_status_filter=True)
        return qs.order_by('-is_featured', '-created_at', 'id')


@method_decorator(csrf_protect, name='dispatch')
class AdminCourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Admin-only endpoint to retrieve, update (PUT/PATCH), or safely delete a course by ID.
    Protects existing enrollment applications and student accounts from cascade deletion.
    """

    permission_classes = [IsAuthenticatedAdmin]
    serializer_class = CourseSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return _annotate_course_counts(Course.objects.all())

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        app_count = instance.applications.count()
        if app_count > 0:
            noun = 'application' if app_count == 1 else 'applications'
            return Response(
                {
                    'detail': (
                        f'Cannot delete "{instance.title}" because {app_count} enrollment '
                        f'{noun} reference this course. Unpublish the course instead to hide '
                        f'it from visitors while preserving historical enrollment records.'
                    ),
                    'applications_count': app_count,
                },
                status=status.HTTP_409_CONFLICT,
            )

        try:
            title = instance.title
            self.perform_destroy(instance)
        except ProtectedError:
            return Response(
                {
                    'detail': (
                        f'Cannot delete "{instance.title}" because existing enrollment records '
                        f'reference this course. Unpublish the course instead.'
                    )
                },
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            {'message': f'Course "{title}" deleted successfully.'},
            status=status.HTTP_200_OK,
        )
