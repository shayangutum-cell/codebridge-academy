import re

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers

from .models import StudentProfile

User = get_user_model()

PAKISTAN_PHONE_REGEX = re.compile(r'^(?:03\d{9}|(?:\+?92)3\d{9})$')
USERNAME_REGEX = re.compile(r'^[a-zA-Z0-9._-]{3,50}$')


def normalize_phone(value: str) -> str:
    return re.sub(r'[\s()-]+', '', str(value or '').strip())


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = [
            'education_level',
            'institution_name',
            'city',
            'profile_image',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']


class UserPublicSerializer(serializers.ModelSerializer):
    """Safe user payload; never exposes passwords, hashes, or internal permissions."""

    student_profile = StudentProfileSerializer(read_only=True)
    initials = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'username',
            'initials',
            'email',
            'phone',
            'role',
            'is_email_verified',
            'date_joined',
            'last_login',
            'student_profile',
        ]

    def get_initials(self, obj):
        parts = [p for p in obj.full_name.strip().split() if p]
        if not parts:
            return obj.email[:2].upper()
        if len(parts) == 1:
            return parts[0][:2].upper()
        return f'{parts[0][0]}{parts[-1][0]}'.upper()


class StudentRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=25)
    city = serializers.CharField(max_length=100)
    education_level = serializers.CharField(max_length=50)
    institution_name = serializers.CharField(max_length=200)
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError('Please enter your full name (at least 3 characters).')
        return cleaned

    def validate_email(self, value):
        normalized = User.objects.normalize_email(value)
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError(
                'An account with this email already exists. Please log in or reset your password.'
            )

        # Server-side admin-approval registration authorization check
        from admissions.models import AdmissionApplication

        has_approved_unlinked = AdmissionApplication.objects.filter(
            email=normalized,
            status=AdmissionApplication.Status.APPROVED,
            is_registration_eligible=True,
            student__isnull=True,
        ).exists()

        if not has_approved_unlinked:
            raise serializers.ValidationError(
                'Your admission application has not been approved yet. You cannot register at this time.'
            )

        return normalized

    def validate_phone(self, value):
        cleaned = normalize_phone(value)
        if not PAKISTAN_PHONE_REGEX.match(cleaned):
            raise serializers.ValidationError(
                'Enter a valid Pakistani phone number (e.g., 03001234567).'
            )
        return cleaned

    def validate_city(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('City is required.')
        return cleaned

    def validate_education_level(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Education level is required.')
        return cleaned

    def validate_institution_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Institution name is required.')
        return cleaned

    def validate(self, attrs):
        password = attrs.get('password', '')
        confirm_password = attrs.get('confirm_password', '')
        if password != confirm_password:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})

        if not (re.search(r'[A-Z]', password) and re.search(r'[a-z]', password) and re.search(r'\d', password)):
            raise serializers.ValidationError({
                'password': 'Password must include uppercase, lowercase, and numeric characters.'
            })

        temp_user = User(full_name=attrs.get('full_name', ''), email=attrs.get('email', ''))
        validate_password(password, user=temp_user)
        return attrs

    def create(self, validated_data):
        from admissions.models import AdmissionApplication
        from admissions.services import link_unlinked_applications_for_user

        with transaction.atomic():
            # Re-verify approved unlinked application inside the atomic transaction
            approved_app = (
                AdmissionApplication.objects.select_for_update()
                .filter(
                    email=validated_data['email'],
                    status=AdmissionApplication.Status.APPROVED,
                    is_registration_eligible=True,
                    student__isnull=True,
                )
                .first()
            )
            if approved_app is None:
                raise serializers.ValidationError({
                    'email': 'Your admission application has not been approved yet. You cannot register at this time.'
                })

            # Always enforces STUDENT role via UserManager.create_user
            # Admin has explicitly approved this email, so account is active & ready for login
            user = User.objects.create_user(
                email=validated_data['email'],
                password=validated_data['password'],
                full_name=validated_data['full_name'],
                phone=validated_data['phone'],
                is_active=True,
                is_email_verified=True,
            )
            StudentProfile.objects.create(
                user=user,
                city=validated_data['city'],
                education_level=validated_data['education_level'],
                institution_name=validated_data['institution_name'],
            )
            # Link the approved application (and any other unlinked apps for the exact same email)
            link_unlinked_applications_for_user(user)
        return user


class StudentLoginSerializer(serializers.Serializer):
    """
    Authenticates students using either their username or email address + password.
    Blocks login with an explicit message if the student's admission form has not been approved yet.
    """

    identifier = serializers.CharField(required=False, allow_blank=True)
    username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.CharField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)
    remember_me = serializers.BooleanField(required=False, default=False)

    def validate(self, attrs):
        raw_identifier = (
            attrs.get('identifier')
            or attrs.get('username')
            or attrs.get('email')
            or ''
        ).strip().lower()
        password = attrs.get('password', '')

        if not raw_identifier:
            raise serializers.ValidationError(
                {'detail': 'Please enter your username or email address.'}
            )

        # Look up student by username first, then by normalized email
        user = (
            User.objects.filter(username=raw_identifier).first()
            or User.objects.filter(email=raw_identifier).first()
        )

        if user is None or not user.check_password(password):
            raise serializers.ValidationError(
                {'detail': 'Invalid username/email or password.'}
            )

        if not user.is_active:
            raise serializers.ValidationError(
                {'detail': 'This account is inactive. Please contact support.'}
            )

        if not user.is_student:
            raise serializers.ValidationError(
                {'detail': 'Invalid student credentials.'}
            )

        # Server-side admission approval gate: student must have at least one APPROVED application
        from admissions.models import AdmissionApplication

        has_approved_application = AdmissionApplication.objects.filter(
            student=user,
            status=AdmissionApplication.Status.APPROVED,
        ).exists()

        if not has_approved_application:
            raise serializers.ValidationError({
                'code': 'admission_not_approved',
                'detail': 'Your form is still not approved.',
            })

        # Ensure verified flag stays synced once approved
        if not user.is_email_verified:
            user.is_email_verified = True
            user.save(update_fields=['is_email_verified'])

        attrs['user'] = user
        return attrs


class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = User.objects.normalize_email(attrs['email'])
        password = attrs['password']
        request = self.context.get('request')

        user = authenticate(request=request, username=email, password=password)
        # Never reveal whether an admin email exists or whether a student email was tried
        if user is None or not user.is_active or not user.is_admin_user:
            raise serializers.ValidationError(
                {'detail': 'Invalid administrator credentials.'}
            )

        attrs['user'] = user
        return attrs


class AccountActivationSerializer(serializers.Serializer):
    """
    4-field activation serializer:
    - full_name (pre-filled from approved application, editable by student)
    - password + confirm_password (validated with Django password validators)
    Email and application are NEVER accepted from client input — always derived
    strictly from the validated single-use AccountActivationToken on the server.
    """

    full_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    def validate_full_name(self, value):
        cleaned = value.strip()
        if cleaned and len(cleaned) < 3:
            raise serializers.ValidationError('Please enter your full name (at least 3 characters).')
        return cleaned

    def validate(self, attrs):
        has_existing_account = self.context.get('has_existing_account', False)
        application = self.context.get('application')
        password = attrs.get('password', '')
        confirm_password = attrs.get('confirm_password', '')

        if not has_existing_account:
            if not confirm_password:
                raise serializers.ValidationError({'confirm_password': 'Please confirm your password.'})
            if password != confirm_password:
                raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
            if not (
                re.search(r'[A-Z]', password)
                and re.search(r'[a-z]', password)
                and re.search(r'\d', password)
            ):
                raise serializers.ValidationError({
                    'password': 'Password must include uppercase, lowercase, and numeric characters.'
                })
            final_name = attrs.get('full_name') or (application.full_name if application else '')
            temp_user = User(
                full_name=final_name,
                email=application.email if application else '',
            )
            validate_password(password, user=temp_user)

        return attrs


class VerifyEmailSerializer(serializers.Serializer):
    token = serializers.CharField()


class ResendVerificationSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class RequestMagicLoginLinkSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        return User.objects.normalize_email(value)


class MagicLoginVerifySerializer(serializers.Serializer):
    token = serializers.CharField(min_length=16, max_length=256)

    def validate_token(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Login token is required.')
        return cleaned
