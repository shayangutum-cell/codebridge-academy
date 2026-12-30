import html

from django.conf import settings
from django.contrib.auth import get_user_model, login, logout
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import EmailVerificationToken, MagicLoginToken, StudentProfile
from .permissions import IsAuthenticatedAdmin, IsAuthenticatedStudent
from .serializers import (
    AccountActivationSerializer,
    AdminLoginSerializer,
    ForgotPasswordSerializer,
    MagicLoginVerifySerializer,
    RequestMagicLoginLinkSerializer,
    ResendVerificationSerializer,
    StudentLoginSerializer,
    StudentRegistrationSerializer,
    UserPublicSerializer,
    VerifyEmailSerializer,
)

User = get_user_model()


def _is_console_email_backend() -> bool:
    return 'console' in settings.EMAIL_BACKEND.lower()


def _send_verification_email(user, raw_token: str) -> None:
    verify_url = f'{settings.FRONTEND_URL.rstrip("/")}/verify-email?token={raw_token}'
    subject = 'Verify your CodeBridge Academy account'
    message = (
        f'Hello {user.full_name},\n\n'
        f'Welcome to CodeBridge Academy! Please verify your email address to activate '
        f'your student login and link any previously submitted admission applications:\n\n'
        f'{verify_url}\n\n'
        f'Verification Token: {raw_token}\n\n'
        f'This link expires in 24 hours and can only be used once.\n'
    )
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


def _send_magic_login_email(user, raw_token: str, ttl_minutes: int = 15) -> None:
    """
    Emails a single-use, short-lived passwordless login link to an approved student.
    Never logs the raw token outside Django's configured email backend.
    """
    base_url = settings.FRONTEND_URL.rstrip('/')
    login_url = f'{base_url}/auth/magic-login/{raw_token}'
    subject = 'Your CodeBridge Academy Student Portal Login Link'
    text_message = (
        f'Hello {user.full_name},\n\n'
        f'Use the secure, single-use login link below to sign in to your CodeBridge Academy Student Portal:\n\n'
        f'Sign In to Student Portal: {login_url}\n\n'
        f'Important:\n'
        f'- This link expires in {ttl_minutes} minutes and can only be used once.\n'
        f'- If you did not request this login link, you can safely ignore this email.\n\n'
        f'Regards,\n'
        f'CodeBridge Academy Team\n'
    )
    safe_name = html.escape(user.full_name)
    html_message = f"""<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F4F8FF;font-family:Inter,Arial,sans-serif;color:#102A50;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #DCE8FA;">
      <div style="background:#082B59;padding:22px 28px;color:#FFFFFF;">
        <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;">CodeBridge <span style="color:#FFD21F;">Academy</span></div>
        <div style="font-size:12px;color:#DCEBFF;margin-top:4px;">Student Portal Secure Sign-In</div>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 12px;color:#082B59;font-size:20px;">Hello {safe_name},</h2>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;">
          Click the secure button below to sign in to your CodeBridge Academy Student Portal. No password is needed.
        </p>
        <p style="margin:0 0 24px;text-align:center;">
          <a href="{login_url}" style="display:inline-block;background:#126BC5;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:999px;">
            Sign In to Student Portal
          </a>
        </p>
        <p style="margin:0;font-size:12px;color:#5A708D;line-height:1.5;">
          This secure login link is single-use and expires in {ttl_minutes} minutes. If you did not request it, you may safely ignore this email.
        </p>
      </div>
    </div>
  </body>
</html>"""
    send_mail(
        subject=subject,
        message=text_message,
        html_message=html_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


class CsrfCookieView(APIView):
    """Issues the CSRF cookie for credentialed React frontend requests."""

    permission_classes = [AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response({'detail': 'CSRF cookie set.'}, status=status.HTTP_200_OK)


@method_decorator(csrf_protect, name='dispatch')
class AccountActivationView(APIView):
    """
    GET  /api/auth/activate-account/<token>/  -> Validate token & return pre-filled name + read-only email.
    POST /api/auth/activate-account/<token>/  -> Create student account + profile, link approved application,
                                                 and invalidate the single-use token atomically.
    """

    permission_classes = [AllowAny]

    def get(self, request, token):
        from admissions.models import AccountActivationToken

        token_hash = AccountActivationToken.hash_token(str(token).strip())
        token_obj = (
            AccountActivationToken.objects.select_related('application', 'application__course')
            .filter(token_hash=token_hash)
            .first()
        )

        if token_obj is None or not token_obj.is_valid:
            return Response(
                {
                    'detail': 'This account activation link is invalid, has expired, or has already been used.'
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        application = token_obj.application
        existing_user = User.objects.filter(email=application.email).first()

        return Response(
            {
                'full_name': application.full_name,
                'email': application.email,
                'course_title': application.course.title,
                'reference_number': application.reference_number,
                'has_existing_account': existing_user is not None,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request, token):
        from admissions.models import AccountActivationToken, AdmissionApplication

        token_hash = AccountActivationToken.hash_token(str(token).strip())

        with transaction.atomic():
            token_obj = (
                AccountActivationToken.objects.select_for_update()
                .select_related('application', 'application__course')
                .filter(token_hash=token_hash)
                .first()
            )

            if token_obj is None or not token_obj.is_valid:
                return Response(
                    {
                        'detail': 'This account activation link is invalid, has expired, or has already been used.'
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            application = (
                AdmissionApplication.objects.select_for_update()
                .select_related('course')
                .get(pk=token_obj.application_id)
            )
            if application.status != AdmissionApplication.Status.APPROVED:
                return Response(
                    {'detail': 'This admission application is not approved.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Strictly derive email from the approved application in the database
            verified_email = application.email
            existing_user = User.objects.select_for_update().filter(email=verified_email).first()

            serializer = AccountActivationSerializer(
                data=request.data,
                context={
                    'has_existing_account': existing_user is not None,
                    'application': application,
                },
            )
            serializer.is_valid(raise_exception=True)

            final_full_name = (
                serializer.validated_data.get('full_name') or application.full_name
            ).strip()
            password = serializer.validated_data['password']
            now = timezone.now()

            if existing_user is not None:
                # Never create a duplicate account; verify ownership via existing password
                if not existing_user.is_student or not existing_user.check_password(password):
                    return Response(
                        {
                            'password': [
                                'An account with this email already exists. Please enter your existing password to link this approved application.'
                            ]
                        },
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                user = existing_user
                if final_full_name and user.full_name != final_full_name:
                    user.full_name = final_full_name
                    user.save(update_fields=['full_name'])
                created_new_account = False
            else:
                # Create STUDENT user + StudentProfile from approved admission application
                user = User.objects.create_user(
                    email=verified_email,
                    password=password,
                    full_name=final_full_name,
                    phone=application.phone,
                    is_active=True,
                    is_email_verified=True,
                )
                StudentProfile.objects.create(
                    user=user,
                    city=application.city,
                    education_level=application.education_level,
                    institution_name=application.institution_name,
                )
                created_new_account = True

            # Link the approved application (and update display name if student refined it)
            application.student = user
            application.full_name = final_full_name
            application.save(update_fields=['student', 'full_name', 'updated_at'])

            # Invalidate the used token so it can never be reused
            token_obj.used_at = now
            token_obj.save(update_fields=['used_at'])

        message = (
            'Your student account has been created and linked to your approved admission! You can now log in to access your Student Portal.'
            if created_new_account
            else 'Your approved admission application has been linked to your existing student account. You can now log in.'
        )

        return Response(
            {
                'message': message,
                'created_new_account': created_new_account,
                'user': UserPublicSerializer(user).data,
            },
            status=status.HTTP_201_CREATED if created_new_account else status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class StudentRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StudentRegistrationSerializer(data=request.data)
        if not serializer.is_valid():
            email_errs = serializer.errors.get('email', [])
            if any('not been approved yet' in str(err) for err in email_errs):
                return Response(
                    {
                        'code': 'admission_not_approved',
                        'detail': 'Your admission application has not been approved yet. You cannot register at this time.',
                        'email': email_errs,
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.save()

        return Response(
            {
                'message': 'Registration successful! Your account has been linked to your approved admission application. You can now log in to access your Student Portal.',
                'user': UserPublicSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


@method_decorator(csrf_protect, name='dispatch')
class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        raw_token = serializer.validated_data['token'].strip()
        token_hash = EmailVerificationToken.hash_token(raw_token)

        with transaction.atomic():
            token_obj = (
                EmailVerificationToken.objects.select_for_update()
                .select_related('user')
                .filter(token_hash=token_hash)
                .first()
            )

            if token_obj is None or not token_obj.is_valid:
                return Response(
                    {'detail': 'Verification link is invalid, expired, or has already been used.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user = token_obj.user
            now = timezone.now()
            token_obj.used_at = now
            token_obj.save(update_fields=['used_at'])

            if not user.is_email_verified:
                user.is_email_verified = True
                user.save(update_fields=['is_email_verified'])

            # Scenario B: Safely link unlinked applications matching the verified email
            from admissions.services import link_unlinked_applications_for_user

            linked_count = link_unlinked_applications_for_user(user)

        return Response(
            {
                'message': 'Email verified successfully. You can now log in to your student dashboard.',
                'linked_applications_count': linked_count,
                'email': user.email,
            },
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class ResendVerificationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResendVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized_email = User.objects.normalize_email(serializer.validated_data['email'])

        user = User.objects.filter(
            email=normalized_email,
            is_active=True,
            role=User.Role.STUDENT,
            is_email_verified=False,
        ).first()

        if user:
            _, raw_token = EmailVerificationToken.create_for_user(user)
            _send_verification_email(user, raw_token)

        console_mode = _is_console_email_backend()
        message = (
            'If an unverified student account exists for that email, a new verification link '
            'has been written to the Django development terminal (console email backend).'
            if console_mode
            else 'If an unverified student account exists for that email, a new verification link has been sent.'
        )
        return Response(
            {
                'message': message,
                'email_delivery_mode': 'console' if console_mode else 'smtp',
            },
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class RequestMagicLoginLinkView(APIView):
    """
    POST /api/auth/request-login-link/
    Accepts a student's email address and sends a single-use, expiring login link
    ONLY if an active STUDENT account exists with at least one APPROVED application.
    Always returns a non-enumerating 200 OK response.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        from admissions.models import AdmissionApplication

        serializer = RequestMagicLoginLinkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized_email = serializer.validated_data['email']

        user = User.objects.filter(
            email=normalized_email,
            is_active=True,
            role=User.Role.STUDENT,
        ).first()

        if user is not None:
            has_approved_app = AdmissionApplication.objects.filter(
                student=user,
                status=AdmissionApplication.Status.APPROVED,
            ).exists()
            if has_approved_app:
                _, raw_token = MagicLoginToken.create_for_user(
                    user,
                    purpose=MagicLoginToken.Purpose.LOGIN,
                    ttl_minutes=15,
                )
                _send_magic_login_email(user, raw_token, ttl_minutes=15)

        console_mode = _is_console_email_backend()
        message = (
            'If your enrollment has been approved for this email address, a secure single-use '
            'login link has been printed to the Django development terminal (console email backend).'
            if console_mode
            else 'If your enrollment has been approved for this email address, a secure single-use login link has been sent to your inbox.'
        )
        return Response(
            {
                'message': message,
                'email_delivery_mode': 'console' if console_mode else 'smtp',
            },
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class MagicLoginVerifyView(APIView):
    """
    POST /api/auth/magic-login/
    Validates a single-use, expiring MagicLoginToken atomically, verifies email
    ownership (is_email_verified=True), checks that the student has an approved
    enrollment, invalidates the token, and starts an authenticated Django session.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        from admissions.models import AdmissionApplication

        serializer = MagicLoginVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        raw_token = serializer.validated_data['token']
        token_hash = MagicLoginToken.hash_token(raw_token)

        with transaction.atomic():
            token_obj = (
                MagicLoginToken.objects.select_for_update()
                .select_related('user')
                .filter(token_hash=token_hash)
                .first()
            )

            if token_obj is None or not token_obj.is_valid:
                return Response(
                    {
                        'detail': 'This login link is invalid, has expired, or has already been used. Please request a new login link.'
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user = token_obj.user
            has_approved_app = AdmissionApplication.objects.filter(
                student=user,
                status=AdmissionApplication.Status.APPROVED,
            ).exists()
            if not has_approved_app:
                token_obj.used_at = timezone.now()
                token_obj.save(update_fields=['used_at'])
                return Response(
                    {
                        'detail': 'Your enrollment is not currently approved for Student Portal access.'
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )

            now = timezone.now()
            token_obj.used_at = now
            token_obj.save(update_fields=['used_at'])

            # Redeeming the emailed token verifies ownership of the email address
            if not user.is_email_verified:
                user.is_email_verified = True
                user.save(update_fields=['is_email_verified'])

        # Start secure Django session for the verified student
        login(request, user, backend='django.contrib.auth.backends.ModelBackend')

        return Response(
            {
                'message': 'Signed in successfully.',
                'user': UserPublicSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class StudentLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StudentLoginSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            errors = serializer.errors
            if 'code' in errors and 'admission_not_approved' in str(errors['code']):
                return Response(
                    {
                        'code': 'admission_not_approved',
                        'detail': 'Your form is still not approved.',
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data['user']
        remember_me = serializer.validated_data.get('remember_me', False)

        login(request, user)
        if not remember_me:
            request.session.set_expiry(0)  # Expire on browser close

        return Response(
            {
                'message': 'Logged in successfully.',
                'user': UserPublicSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class StudentMeView(APIView):
    permission_classes = [IsAuthenticatedStudent]

    def get(self, request):
        return Response(
            {'user': UserPublicSerializer(request.user).data},
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class StudentLogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        logout(request)
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)


@method_decorator(csrf_protect, name='dispatch')
class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized_email = User.objects.normalize_email(serializer.validated_data['email'])

        user = User.objects.filter(email=normalized_email, is_active=True).first()
        if user:
            send_mail(
                subject='CodeBridge Academy Password Reset Request',
                message=(
                    f'Hello {user.full_name},\n\n'
                    f'A password reset was requested for your CodeBridge Academy account '
                    f'({user.email}). Contact academy administration or complete reset once '
                    f'SMTP reset confirmation is enabled.\n'
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

        console_mode = _is_console_email_backend()
        message = (
            'If an account exists for that email, recovery details have been logged '
            'to the Django development terminal (console email backend).'
            if console_mode
            else 'If an account exists for that email, password recovery instructions have been sent.'
        )
        return Response(
            {
                'message': message,
                'email_delivery_mode': 'console' if console_mode else 'smtp',
            },
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class AdminLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            return Response(
                {'detail': 'Invalid administrator credentials.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        user = serializer.validated_data['user']
        login(request, user)

        return Response(
            {
                'message': 'Administrator authenticated successfully.',
                'user': UserPublicSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminMeView(APIView):
    permission_classes = [IsAuthenticatedAdmin]

    def get(self, request):
        return Response(
            {'user': UserPublicSerializer(request.user).data},
            status=status.HTTP_200_OK,
        )


@method_decorator(csrf_protect, name='dispatch')
class AdminLogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        logout(request)
        return Response(
            {'message': 'Administrator logged out successfully.'},
            status=status.HTTP_200_OK,
        )
