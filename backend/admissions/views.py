from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import MagicLoginToken
from accounts.permissions import IsAuthenticatedAdmin, IsAuthenticatedStudent
from accounts.serializers import UserPublicSerializer
from courses.models import Course
from courses.serializers import CourseSerializer
from .models import AccountActivationToken, AdmissionApplication
from .services import (
    provision_student_account_for_application,
    send_application_confirmation_email,
    send_approval_email,
)
from .serializers import (
    AdminApplicationStatusUpdateSerializer,
    AdminApplicationUpdateSerializer,
    AdmissionApplicationSerializer,
    AdmissionSubmissionSerializer,
)

User = get_user_model()


@method_decorator(csrf_protect, name='dispatch')
class AdmissionSubmissionView(APIView):
    """
    POST /api/admissions/
    Public visitors (Scenario A) and logged-in verified students (Scenario C)
    can submit admission applications with CSRF protection.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AdmissionSubmissionSerializer(
            data=request.data,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        application = serializer.save()

        send_application_confirmation_email(application)
        console_mode = 'console' in settings.EMAIL_BACKEND.lower()

        return Response(
            {
                'message': 'Application submitted successfully. Your application is now pending review.',
                'confirmation_email_sent': True,
                'email_delivery_mode': 'console' if console_mode else 'smtp',
                'application': AdmissionApplicationSerializer(application).data,
            },
            status=status.HTTP_201_CREATED,
        )


class StudentApplicationListView(generics.ListAPIView):
    """GET /api/student/applications/ — Strictly scoped to the authenticated student."""

    permission_classes = [IsAuthenticatedStudent]
    serializer_class = AdmissionApplicationSerializer

    def get_queryset(self):
        return (
            AdmissionApplication.objects.filter(student=self.request.user)
            .select_related('course', 'reviewed_by')
            .order_by('-created_at')
        )


class StudentApplicationDetailView(generics.RetrieveAPIView):
    """GET /api/student/applications/<id>/ — Object-level ownership enforced."""

    permission_classes = [IsAuthenticatedStudent]
    serializer_class = AdmissionApplicationSerializer

    def get_queryset(self):
        return (
            AdmissionApplication.objects.filter(student=self.request.user)
            .select_related('course', 'reviewed_by')
        )


class StudentDashboardView(APIView):
    """GET /api/student/dashboard/ — Real SQLite metrics scoped to authenticated student."""

    permission_classes = [IsAuthenticatedStudent]

    def get(self, request):
        user = request.user
        apps_qs = (
            AdmissionApplication.objects.filter(student=user)
            .select_related('course', 'reviewed_by')
            .order_by('-created_at')
        )

        total_count = apps_qs.count()
        pending_count = apps_qs.filter(
            status__in=[
                AdmissionApplication.Status.PENDING,
                AdmissionApplication.Status.UNDER_REVIEW,
            ]
        ).count()
        approved_count = apps_qs.filter(status=AdmissionApplication.Status.APPROVED).count()
        rejected_count = apps_qs.filter(status=AdmissionApplication.Status.REJECTED).count()

        recent_apps = AdmissionApplicationSerializer(apps_qs[:5], many=True).data

        # Enrolled courses derived strictly from the student's APPROVED applications
        approved_course_ids = list(
            apps_qs.filter(status=AdmissionApplication.Status.APPROVED)
            .values_list('course_id', flat=True)
            .distinct()
        )
        enrolled_courses_qs = Course.objects.filter(id__in=approved_course_ids)
        enrolled_courses = CourseSerializer(enrolled_courses_qs, many=True).data

        recommended_qs = Course.objects.filter(is_published=True).exclude(
            id__in=approved_course_ids
        )[:3]
        if not recommended_qs.exists():
            recommended_qs = Course.objects.filter(is_published=True)[:3]

        return Response(
            {
                'student': UserPublicSerializer(user).data,
                'stats': {
                    'total_applications': total_count,
                    'pending_applications': pending_count,
                    'approved_applications': approved_count,
                    'rejected_applications': rejected_count,
                },
                'recent_applications': recent_apps,
                'enrolled_courses': enrolled_courses,
                'recommended_courses': CourseSerializer(recommended_qs, many=True).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminApplicationListView(generics.ListAPIView):
    """
    GET /api/admin/applications/
    Supports search (?search=name/email/ref), course filter (?course=slug/id),
    and status filter (?status=PENDING|UNDER_REVIEW|APPROVED|REJECTED).
    """

    permission_classes = [IsAuthenticatedAdmin]
    serializer_class = AdmissionApplicationSerializer

    def get_queryset(self):
        qs = (
            AdmissionApplication.objects.all()
            .select_related('course', 'student', 'reviewed_by')
            .order_by('-created_at')
        )

        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(full_name__icontains=search)
                | Q(email__icontains=search)
                | Q(reference_number__icontains=search)
            )

        course_param = self.request.query_params.get('course', '').strip()
        if course_param:
            if course_param.isdigit():
                qs = qs.filter(course_id=int(course_param))
            else:
                qs = qs.filter(Q(course__slug__iexact=course_param) | Q(course__title__iexact=course_param))

        status_param = self.request.query_params.get('status', '').strip().upper()
        if status_param and status_param in AdmissionApplication.Status.values:
            qs = qs.filter(status=status_param)

        return qs


@method_decorator(csrf_protect, name='dispatch')
class AdminApplicationDetailView(APIView):
    """
    GET   /api/admin/applications/<id>/ — Complete application detail for admins.
    PATCH /api/admin/applications/<id>/ — Update applicant details without altering status.
    """

    permission_classes = [IsAuthenticatedAdmin]

    def get(self, request, pk):
        application = get_object_or_404(
            AdmissionApplication.objects.select_related('course', 'student', 'reviewed_by'),
            pk=pk,
        )
        return Response(
            AdmissionApplicationSerializer(application).data,
            status=status.HTTP_200_OK,
        )

    def patch(self, request, pk):
        with transaction.atomic():
            application = get_object_or_404(
                AdmissionApplication.objects.select_for_update().select_related(
                    'course', 'student', 'reviewed_by'
                ),
                pk=pk,
            )
            serializer = AdminApplicationUpdateSerializer(
                instance=application,
                data=request.data,
            )
            serializer.is_valid(raise_exception=True)
            updated_application = serializer.save()

        return Response(
            {
                'message': 'Application information updated successfully.',
                'application': AdmissionApplicationSerializer(updated_application).data,
            },
            status=status.HTTP_200_OK,
        )

    def delete(self, request, pk):
        with transaction.atomic():
            application = get_object_or_404(
                AdmissionApplication.objects.select_for_update(),
                pk=pk,
            )
            reference_number = application.reference_number
            application_id = application.id
            # Deleting AdmissionApplication never deletes the linked User/StudentProfile
            application.delete()

        return Response(
            {
                'message': f'Application {reference_number} deleted successfully.',
                'deleted_count': 1,
                'deleted_ids': [application_id],
            },
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class AdminApplicationBulkDeleteView(APIView):
    """
    POST /api/admin/applications/bulk-delete/
    Deletes multiple admission applications in one atomic transaction without
    deleting any associated student accounts.
    """

    permission_classes = [IsAuthenticatedAdmin]

    def post(self, request):
        raw_ids = request.data.get('ids')
        if not isinstance(raw_ids, list) or len(raw_ids) == 0:
            return Response(
                {'detail': 'Please select at least one application to delete.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cleaned_ids = []
        for item in raw_ids:
            if isinstance(item, bool):
                return Response(
                    {'detail': 'Application IDs must be valid positive integers.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            try:
                parsed = int(item)
            except (TypeError, ValueError):
                return Response(
                    {'detail': 'Application IDs must be valid positive integers.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if parsed <= 0:
                return Response(
                    {'detail': 'Application IDs must be valid positive integers.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if parsed not in cleaned_ids:
                cleaned_ids.append(parsed)

        with transaction.atomic():
            queryset = AdmissionApplication.objects.select_for_update().filter(
                id__in=cleaned_ids
            )
            existing_ids = list(queryset.values_list('id', flat=True))
            if not existing_ids:
                return Response(
                    {'detail': 'No matching applications were found to delete.'},
                    status=status.HTTP_404_NOT_FOUND,
                )
            # Deleting AdmissionApplication never deletes linked User/StudentProfile records
            queryset.delete()

        deleted_count = len(existing_ids)
        noun = 'application' if deleted_count == 1 else 'applications'
        return Response(
            {
                'message': f'{deleted_count} {noun} deleted successfully.',
                'deleted_count': deleted_count,
                'deleted_ids': existing_ids,
            },
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class AdminApplicationStatusUpdateView(APIView):
    """PATCH /api/admin/applications/<id>/status/ — Review, approve, or reject applications."""

    permission_classes = [IsAuthenticatedAdmin]

    def patch(self, request, pk):
        created_new_account = False
        email_sent = False
        email_already_sent = False
        target_recipient = ''
        email_subject = ''
        approval_message = ''
        raw_token = ''
        token_obj = None
        should_send_email = False

        with transaction.atomic():
            application = get_object_or_404(
                AdmissionApplication.objects.select_for_update().select_related(
                    'course', 'student', 'reviewed_by'
                ),
                pk=pk,
            )
            serializer = AdminApplicationStatusUpdateSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)

            previous_status = application.status
            next_status = serializer.validated_data['status']
            approval_message = serializer.validated_data.get('approval_message', '')
            rejection_reason = serializer.validated_data.get('rejection_reason', '')
            recipient_email = serializer.validated_data.get('recipient_email', '')
            email_subject = serializer.validated_data.get('email_subject', '')
            resend_email = serializer.validated_data.get('resend_email', False)
            now = timezone.now()

            application.status = next_status
            application.reviewed_by = request.user
            application.reviewed_at = now

            if next_status == AdmissionApplication.Status.APPROVED:
                try:
                    student_user, created_new_account = provision_student_account_for_application(
                        application
                    )
                except ValueError as exc:
                    return Response(
                        {'detail': str(exc)},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                application.is_registration_eligible = True
                application.approval_message = approval_message
                application.rejection_reason = ''
                if not application.approved_at:
                    application.approved_at = now

                target_recipient = recipient_email or application.email

                # Prevent accidental duplicate approval emails caused by repeated clicks:
                # only send automatically on first approval / if previous delivery did not succeed,
                # or when the admin explicitly requests a resend.
                if (
                    previous_status != AdmissionApplication.Status.APPROVED
                    or application.approval_email_sent_at is None
                    or resend_email
                ):
                    token_obj, raw_token = MagicLoginToken.create_for_user(
                        student_user,
                        purpose=MagicLoginToken.Purpose.APPROVAL,
                        ttl_minutes=24 * 60,
                    )
                    should_send_email = True
                else:
                    email_already_sent = True

            else:
                application.is_registration_eligible = False
                if next_status == AdmissionApplication.Status.REJECTED and rejection_reason:
                    application.rejection_reason = rejection_reason
                elif next_status != AdmissionApplication.Status.REJECTED:
                    application.rejection_reason = ''
                AccountActivationToken.invalidate_for_application(application)

                # If this applicant was previously linked, revoke unused magic tokens
                # whenever they no longer have any APPROVED applications.
                if application.student is not None:
                    has_other_approved = (
                        AdmissionApplication.objects.filter(
                            student=application.student,
                            status=AdmissionApplication.Status.APPROVED,
                        )
                        .exclude(pk=application.pk)
                        .exists()
                    )
                    if not has_other_approved:
                        MagicLoginToken.invalidate_for_user(application.student)

            application.save()

        console_mode = 'console' in settings.EMAIL_BACKEND.lower()

        if should_send_email:
            try:
                send_approval_email(
                    application,
                    raw_token=raw_token,
                    custom_message=approval_message,
                    recipient_email=target_recipient,
                    subject=email_subject,
                    ttl_hours=24,
                )
            except Exception as exc:
                # Invalidate the unsent token and never mark approval_email_sent_at on failure
                if token_obj is not None:
                    token_obj.used_at = timezone.now()
                    token_obj.save(update_fields=['used_at'])
                return Response(
                    {
                        'detail': (
                            f'Application was approved, but the approval email to {target_recipient} '
                            f'failed to send: {exc}. Please verify your email/SMTP configuration and try again.'
                        ),
                        'student_account_created': created_new_account,
                        'email_notification_sent': False,
                        'email_delivery_mode': 'console' if console_mode else 'smtp',
                        'recipient_email': target_recipient,
                        'application': AdmissionApplicationSerializer(application).data,
                    },
                    status=status.HTTP_502_BAD_GATEWAY,
                )

            application.approval_email_sent_at = timezone.now()
            application.save(update_fields=['approval_email_sent_at', 'updated_at'])
            email_sent = True

        msg = f'Application status updated to {application.get_status_display()}.'
        if next_status == AdmissionApplication.Status.APPROVED:
            msg += (
                ' Student account created automatically.'
                if created_new_account
                else ' Linked to existing student account.'
            )
        if email_sent:
            msg += (
                f' Approval email for {target_recipient} was output to the Django development terminal (console email backend).'
                if console_mode
                else f' Approval email has been delivered to {target_recipient}.'
            )
        elif email_already_sent:
            msg = (
                'This application is already approved and an approval email was already sent. '
                'Use "Resend Approval Email" if you intentionally want to send another email.'
            )

        return Response(
            {
                'message': msg,
                'student_account_created': created_new_account,
                'email_notification_sent': email_sent,
                'email_already_sent': email_already_sent,
                'email_delivery_mode': 'console' if console_mode else 'smtp',
                'recipient_email': target_recipient,
                'application': AdmissionApplicationSerializer(application).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminDashboardView(APIView):
    """GET /api/admin/dashboard/ — Real SQLite academy statistics for administrators."""

    permission_classes = [IsAuthenticatedAdmin]

    def get(self, request):
        apps_qs = AdmissionApplication.objects.select_related('course', 'reviewed_by')

        total_applications = apps_qs.count()
        pending_applications = apps_qs.filter(
            status__in=[
                AdmissionApplication.Status.PENDING,
                AdmissionApplication.Status.UNDER_REVIEW,
            ]
        ).count()
        approved_applications = apps_qs.filter(status=AdmissionApplication.Status.APPROVED).count()
        rejected_applications = apps_qs.filter(status=AdmissionApplication.Status.REJECTED).count()
        total_students = User.objects.filter(role=User.Role.STUDENT).count()

        recent_applications = AdmissionApplicationSerializer(
            apps_qs.order_by('-created_at')[:8],
            many=True,
        ).data

        # Real monthly trend grouped from SQLite created_at timestamps
        monthly_rows = (
            apps_qs.annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(
                total=Count('id'),
                approved=Count('id', filter=Q(status=AdmissionApplication.Status.APPROVED)),
                pending=Count(
                    'id',
                    filter=Q(
                        status__in=[
                            AdmissionApplication.Status.PENDING,
                            AdmissionApplication.Status.UNDER_REVIEW,
                        ]
                    ),
                ),
            )
            .order_by('month')
        )
        application_trends = [
            {
                'month': row['month'].strftime('%b %Y') if row['month'] else '',
                'applications': row['total'],
                'approved': row['approved'],
                'pending': row['pending'],
            }
            for row in monthly_rows
        ]

        # Real popular courses annotated with actual application counts
        popular_courses_qs = (
            Course.objects.filter(is_published=True)
            .annotate(applications_count=Count('applications'))
            .order_by('-applications_count', 'id')
        )
        popular_courses = [
            {
                'id': course.id,
                'title': course.title,
                'slug': course.slug,
                'level': course.level,
                'duration': course.duration,
                'applications_count': course.applications_count,
            }
            for course in popular_courses_qs
        ]

        return Response(
            {
                'admin': UserPublicSerializer(request.user).data,
                'stats': {
                    'total_applications': total_applications,
                    'pending_applications': pending_applications,
                    'approved_applications': approved_applications,
                    'rejected_applications': rejected_applications,
                    'total_students': total_students,
                },
                'recent_applications': recent_applications,
                'application_trends': application_trends,
                'popular_courses': popular_courses,
            },
            status=status.HTTP_200_OK,
        )
