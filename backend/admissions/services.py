import html
import secrets
import string

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone

from accounts.models import StudentProfile, UserManager
from .models import AdmissionApplication

User = get_user_model()
REF_ALPHABET = string.ascii_uppercase + string.digits


def generate_unique_reference_number() -> str:
    """Generates a guaranteed-unique backend reference number (e.g., CBA-2026-7K9P2M)."""
    year = timezone.now().year
    for _ in range(20):
        suffix = ''.join(secrets.choice(REF_ALPHABET) for _ in range(6))
        candidate = f'CBA-{year}-{suffix}'
        if not AdmissionApplication.objects.filter(reference_number=candidate).exists():
            return candidate
    suffix = ''.join(secrets.choice(REF_ALPHABET) for _ in range(10))
    return f'CBA-{year}-{suffix}'


def link_unlinked_applications_for_user(user) -> int:
    """
    Safely links unlinked applications only when called from an already-verified ownership flow.
    """
    if not user or not user.is_student or not user.is_email_verified:
        return 0

    normalized_email = UserManager.normalize_email(user.email)
    if not normalized_email:
        return 0

    with transaction.atomic():
        queryset = AdmissionApplication.objects.select_for_update().filter(
            student__isnull=True,
            email=normalized_email,
        )
        return queryset.update(student=user)


def provision_student_account_for_application(application: AdmissionApplication):
    """
    Automatically creates (or reuses) a STUDENT account and StudentProfile from an
    approved AdmissionApplication inside the caller's atomic transaction.

    Security & integrity guarantees:
    - Never creates duplicate accounts for an existing normalized email.
    - Never alters or downgrades an ADMIN account.
    - Newly created student accounts use an unusable password (passwordless magic-link auth)
      and start with is_email_verified=False until the student redeems the secure link
      sent to their email address (proving email ownership).
    """
    normalized_email = UserManager.normalize_email(application.email)
    existing_user = (
        User.objects.select_for_update()
        .filter(email=normalized_email)
        .first()
    )

    if existing_user is not None:
        if not existing_user.is_student:
            raise ValueError(
                'Cannot create a student account for an email belonging to an administrator account.'
            )
        user = existing_user
        created_new_account = False

        # Ensure StudentProfile exists and backfill any missing academic info
        profile, _ = StudentProfile.objects.get_or_create(
            user=user,
            defaults={
                'city': application.city,
                'education_level': application.education_level,
                'institution_name': application.institution_name,
            },
        )
        updated_profile_fields = []
        if not profile.city and application.city:
            profile.city = application.city
            updated_profile_fields.append('city')
        if not profile.education_level and application.education_level:
            profile.education_level = application.education_level
            updated_profile_fields.append('education_level')
        if not profile.institution_name and application.institution_name:
            profile.institution_name = application.institution_name
            updated_profile_fields.append('institution_name')
        if updated_profile_fields:
            profile.save(update_fields=updated_profile_fields + ['updated_at'])

        if not user.phone and application.phone:
            user.phone = application.phone
            user.save(update_fields=['phone'])
    else:
        user = User.objects.create_user(
            email=normalized_email,
            password=None,
            full_name=application.full_name,
            phone=application.phone,
            is_active=True,
            is_email_verified=False,
        )
        StudentProfile.objects.create(
            user=user,
            city=application.city,
            education_level=application.education_level,
            institution_name=application.institution_name,
        )
        created_new_account = True

    application.student = user
    return user, created_new_account


def send_application_confirmation_email(application: AdmissionApplication) -> None:
    """Sends a submission confirmation email immediately when an enrollment application is submitted."""
    subject = f'CodeBridge Academy Enrollment Application Received ({application.reference_number})'
    message = (
        f'Hello {application.full_name},\n\n'
        f'Thank you for enrolling at CodeBridge Academy!\n\n'
        f'We have received your enrollment application with the following details:\n'
        f'- Application Reference: {application.reference_number}\n'
        f'- Selected Course: {application.course.title}\n'
        f'- Status: Pending Review\n\n'
        f'Our administration team will review your application shortly. '
        f'Once approved, your student account will be created automatically and you will '
        f'receive an email with a secure, single-use login link to open your Student Portal '
        f'(no password required).\n\n'
        f'Regards,\n'
        f'CodeBridge Administration Team\n'
    )
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[application.email],
        fail_silently=False,
    )


DEFAULT_APPROVAL_SUBJECT = 'Congratulations! Your CodeBridge Academy Enrollment Is Approved'


def send_approval_email(
    application: AdmissionApplication,
    raw_token: str = '',
    custom_message: str = '',
    recipient_email: str = '',
    subject: str = '',
    ttl_hours: int = 24,
) -> int:
    """
    Sends the official enrollment approval email via Django's configured email backend,
    including a single-use, expiring passwordless login link.

    Returns the number of messages delivered (1 on success) and raises an exception
    if the email backend fails so callers never display false success messages.
    """
    base_url = settings.FRONTEND_URL.rstrip('/')
    login_url = (
        f'{base_url}/auth/magic-login/{raw_token}'
        if raw_token
        else f'{base_url}/login'
    )
    target_email = UserManager.normalize_email(recipient_email or application.email)
    if not target_email:
        raise ValueError('A valid recipient email address is required to send the approval email.')

    cleaned_custom = (custom_message or application.approval_message or '').strip()
    custom_text_block = f'\nNote from Administration:\n{cleaned_custom}\n' if cleaned_custom else ''
    cta_label = 'Open Student Portal'

    final_subject = (subject or DEFAULT_APPROVAL_SUBJECT).strip()
    text_message = (
        f'Hello {application.full_name},\n\n'
        f'Congratulations! Your enrollment application for {application.course.title} '
        f'has been approved by CodeBridge Academy.\n\n'
        f'Application Reference: {application.reference_number}\n'
        f'Selected Course: {application.course.title}\n'
        f'{custom_text_block}\n'
        f'Your student account has been created automatically using your enrollment details '
        f'— no username or password is required.\n\n'
        f'Use the secure, single-use login link below to verify your email and access your Student Portal:\n\n'
        f'{cta_label}: {login_url}\n\n'
        f'Important:\n'
        f'- This secure login link is single-use and expires in {ttl_hours} hours.\n'
        f'- For future logins, simply visit {base_url}/login and enter your registered email address '
        f'({application.email}) to receive a fresh login link.\n\n'
        f'Welcome to CodeBridge Academy!\n\n'
        f'Regards,\n'
        f'CodeBridge Administration Team\n'
    )

    safe_name = html.escape(application.full_name)
    safe_course = html.escape(application.course.title)
    safe_ref = html.escape(application.reference_number)
    safe_email = html.escape(application.email)
    safe_custom = (
        f'<p style="background:#F4F8FF;border-left:4px solid #126BC5;padding:12px 14px;'
        f'border-radius:6px;color:#102A50;font-size:14px;">{html.escape(cleaned_custom)}</p>'
        if cleaned_custom
        else ''
    )

    html_message = f"""<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F4F8FF;font-family:Inter,Arial,sans-serif;color:#102A50;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #DCE8FA;">
      <div style="background:#082B59;padding:22px 28px;color:#FFFFFF;">
        <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;">CodeBridge <span style="color:#FFD21F;">Academy</span></div>
        <div style="font-size:12px;color:#DCEBFF;margin-top:4px;">Learn to Code | Build Real Projects | Launch Your Career</div>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 12px;color:#082B59;font-size:20px;">Hello {safe_name},</h2>
        <p style="margin:0 0 14px;font-size:14px;line-height:1.6;">
          Congratulations! Your enrollment application for <strong>{safe_course}</strong> has been approved by CodeBridge Academy.
        </p>
        <p style="margin:0 0 16px;font-size:13px;color:#4A6280;">
          Application Reference: <strong style="color:#082B59;">{safe_ref}</strong>
        </p>
        {safe_custom}
        <p style="margin:16px 0 22px;font-size:14px;line-height:1.6;">
          Your student account has been created automatically — no password is needed. Click the secure link below to verify your email and open your Student Portal.
        </p>
        <p style="margin:0 0 24px;text-align:center;">
          <a href="{login_url}" style="display:inline-block;background:#126BC5;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:999px;">
            {cta_label}
          </a>
        </p>
        <p style="margin:0;font-size:12px;color:#5A708D;line-height:1.5;">
          This secure login link is single-use and expires in {ttl_hours} hours. For future visits, request a new login link anytime using <strong>{safe_email}</strong>.
        </p>
      </div>
    </div>
  </body>
</html>"""

    sent_count = send_mail(
        subject=final_subject,
        message=text_message,
        html_message=html_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[target_email],
        fail_silently=False,
    )
    if sent_count < 1:
        raise RuntimeError('Email backend did not confirm delivery of the approval email.')
    return sent_count
