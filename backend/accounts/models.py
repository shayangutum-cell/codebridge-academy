import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    """Custom manager for email-authenticated CodeBridge Academy users."""

    @classmethod
    def normalize_email(cls, email):
        """Consistently strip whitespace and lowercase the entire email address."""
        if not email:
            return ''
        return str(email).strip().lower()

    def create_user(self, email, password=None, **extra_fields):
        """
        Create a standard STUDENT account.
        Public user creation is always locked to the STUDENT role and non-staff privileges.
        """
        if not email:
            raise ValueError('An email address is required.')

        normalized_email = self.normalize_email(email)
        extra_fields['role'] = User.Role.STUDENT
        extra_fields['is_staff'] = False
        extra_fields['is_superuser'] = False
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_email_verified', False)

        raw_username = extra_fields.get('username')
        if raw_username is not None:
            cleaned_username = str(raw_username).strip().lower()
            extra_fields['username'] = cleaned_username or None

        user = self.model(email=normalized_email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        """
        Create an ADMIN superuser account (via createsuperuser or secure administrative shell).
        """
        if not email:
            raise ValueError('An email address is required for superusers.')
        if not password:
            raise ValueError('A password is required for superusers.')

        extra_fields.setdefault('role', User.Role.ADMIN)
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_email_verified', True)

        if extra_fields.get('role') != User.Role.ADMIN:
            raise ValueError('Superuser must have role=ADMIN.')
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        normalized_email = self.normalize_email(email)
        user = self.model(email=normalized_email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user


class User(AbstractBaseUser, PermissionsMixin):
    """Custom CodeBridge Academy User model using email as the unique login identifier."""

    class Role(models.TextChoices):
        STUDENT = 'STUDENT', 'Student'
        ADMIN = 'ADMIN', 'Admin'

    full_name = models.CharField(max_length=150)
    username = models.CharField(
        max_length=50,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
    )
    email = models.EmailField(unique=True, db_index=True)
    phone = models.CharField(max_length=20, blank=True)
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT,
        db_index=True,
    )
    is_email_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']

    class Meta:
        ordering = ['-date_joined']
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def save(self, *args, **kwargs):
        if self.email:
            self.email = UserManager.normalize_email(self.email)
        if self.username is not None:
            cleaned_username = str(self.username).strip().lower()
            self.username = cleaned_username or None
        super().save(*args, **kwargs)

    @property
    def is_student(self):
        return self.role == self.Role.STUDENT

    @property
    def is_admin_user(self):
        return self.role == self.Role.ADMIN and self.is_staff

    def __str__(self):
        return f'{self.full_name} ({self.email})'


class StudentProfile(models.Model):
    """Extended academic and location profile separated from authentication credentials."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='student_profile',
    )
    education_level = models.CharField(max_length=50, blank=True)
    institution_name = models.CharField(max_length=200, blank=True)
    city = models.CharField(max_length=100, blank=True)
    profile_image = models.ImageField(
        upload_to='students/profiles/',
        blank=True,
        null=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Student Profile'
        verbose_name_plural = 'Student Profiles'

    def __str__(self):
        return f'Profile: {self.user.full_name} ({self.user.email})'


class EmailVerificationToken(models.Model):
    """
    Stores a SHA-256 hash of a single-use, expiring email ownership verification token.
    Raw token values are never persisted in the database.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='verification_tokens',
    )
    token_hash = models.CharField(max_length=64, unique=True, db_index=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Email Verification Token'
        verbose_name_plural = 'Email Verification Tokens'

    @staticmethod
    def hash_token(raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode('utf-8')).hexdigest()

    @classmethod
    def create_for_user(cls, user, ttl_hours: int = 24):
        now = timezone.now()
        # Invalidate previous unused tokens for this user
        cls.objects.filter(user=user, used_at__isnull=True).update(used_at=now)
        raw_token = secrets.token_urlsafe(32)
        token_obj = cls.objects.create(
            user=user,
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
        return not self.is_used and not self.is_expired

    def __str__(self):
        return f'VerificationToken(user={self.user.email}, used={self.is_used})'


class MagicLoginToken(models.Model):
    """
    Stores a SHA-256 hash of a cryptographically random, single-use, expiring
    passwordless login token for an approved STUDENT account.
    Raw tokens are never stored in the database or written to application logs.
    """

    class Purpose(models.TextChoices):
        APPROVAL = 'APPROVAL', 'Admission Approval Login'
        LOGIN = 'LOGIN', 'Student Portal Login'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='magic_login_tokens',
    )
    token_hash = models.CharField(max_length=64, unique=True, db_index=True)
    purpose = models.CharField(
        max_length=20,
        choices=Purpose.choices,
        default=Purpose.LOGIN,
    )
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Magic Login Token'
        verbose_name_plural = 'Magic Login Tokens'

    @staticmethod
    def hash_token(raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode('utf-8')).hexdigest()

    @classmethod
    def invalidate_for_user(cls, user) -> int:
        return cls.objects.filter(
            user=user,
            used_at__isnull=True,
        ).update(used_at=timezone.now())

    @classmethod
    def create_for_user(
        cls,
        user,
        purpose: str = Purpose.LOGIN,
        ttl_minutes: int = 15,
    ):
        now = timezone.now()
        # Invalidate any prior unused magic login tokens for this user
        cls.invalidate_for_user(user)
        raw_token = secrets.token_urlsafe(32)
        token_obj = cls.objects.create(
            user=user,
            token_hash=cls.hash_token(raw_token),
            purpose=purpose,
            expires_at=now + timedelta(minutes=ttl_minutes),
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
            and self.user.is_active
            and self.user.is_student
        )

    def __str__(self):
        return f'MagicLoginToken(user={self.user.email}, purpose={self.purpose}, used={self.is_used})'
