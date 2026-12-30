import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone

from accounts.models import UserManager
from courses.models import Course


class AdmissionApplication(models.Model):
    """Student admission application with backend-generated unique reference numbers."""

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        UNDER_REVIEW = 'UNDER_REVIEW', 'Under Review'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='applications',
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField(db_index=True)
    phone = models.CharField(max_length=25)
    city = models.CharField(max_length=100, blank=True)
    education_level = models.CharField(max_length=50)
    institution_name = models.CharField(max_length=200, blank=True)
    course = models.ForeignKey(
        Course,
        on_delete=models.PROTECT,
        related_name='applications',
    )
    motivation = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    rejection_reason = models.TextField(blank=True)
    approval_message = models.TextField(blank=True)
    is_registration_eligible = models.BooleanField(default=False, db_index=True)
    reference_number = models.CharField(max_length=32, unique=True, db_index=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    approval_email_sent_at = models.DateTimeField(null=True, blank=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_applications',
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Admission Application'
        verbose_name_plural = 'Admission Applications'

    def save(self, *args, **kwargs):
        if self.email:
            self.email = UserManager.normalize_email(self.email)
        if not self.reference_number:
            from .services import generate_unique_reference_number

            self.reference_number = generate_unique_reference_number()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.reference_number} — {self.full_name} ({self.course.title})'


class AccountActivationToken(models.Model):
    """
    Cryptographically secure, expiring, single-use activation token tied to an
    approved AdmissionApplication. Only the SHA-256 hash is stored in the database.
    """

    application = models.ForeignKey(
        AdmissionApplication,
        on_delete=models.CASCADE,
        related_name='activation_tokens',
    )
    token_hash = models.CharField(max_length=64, unique=True, db_index=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Account Activation Token'
        verbose_name_plural = 'Account Activation Tokens'

    @staticmethod
    def hash_token(raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode('utf-8')).hexdigest()

    @classmethod
    def invalidate_for_application(cls, application: AdmissionApplication) -> int:
        return cls.objects.filter(
            application=application,
            used_at__isnull=True,
        ).update(used_at=timezone.now())

    @classmethod
    def create_for_application(cls, application: AdmissionApplication, ttl_hours: int = 72):
        now = timezone.now()
        cls.invalidate_for_application(application)
        raw_token = secrets.token_urlsafe(32)
        token_obj = cls.objects.create(
            application=application,
            token_hash=cls.hash_token(raw_token),
            expires_at=now + timedelta(hours=ttl_hours),
        )
        return token_obj, raw_token

    @property
    def is_expired(self) -> bool:
        return timezone.now() >= self.expires_at

    @property
    def is_used(self) -> bool:
        return self.used_at is not None

    @property
    def is_valid(self) -> bool:
        return (
            not self.is_used
            and not self.is_expired
            and self.application.status == AdmissionApplication.Status.APPROVED
        )

    def __str__(self):
        return f'ActivationToken({self.application.reference_number}, used={self.is_used})'
