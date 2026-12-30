from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import serializers

from accounts.serializers import PAKISTAN_PHONE_REGEX, normalize_phone
from courses.models import Course
from .models import AdmissionApplication

User = get_user_model()


class AdmissionSubmissionSerializer(serializers.Serializer):
    """
    Public & authenticated student admission submission serializer.
    Creates a PENDING AdmissionApplication with a unique backend reference number.
    Does NOT create a User account — account creation happens only after admin approval
    via POST /api/auth/register/.
    """

    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=25, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=25, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True, default='')
    education_level = serializers.CharField(max_length=50)
    institution_name = serializers.CharField(max_length=200, required=False, allow_blank=True, default='')
    course = serializers.CharField()
    motivation = serializers.CharField(required=False, allow_blank=True, default='')
    terms_accepted = serializers.BooleanField(required=False, default=True)

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError('Please enter your full name (at least 3 characters).')
        return cleaned

    def validate_education_level(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Education level is required.')
        return cleaned

    def validate_course(self, value):
        raw = str(value).strip()
        if not raw:
            raise serializers.ValidationError('Please select a course.')

        course_qs = Course.objects.filter(is_published=True)
        course = None
        if raw.isdigit():
            course = course_qs.filter(id=int(raw)).first()
        if course is None:
            course = course_qs.filter(Q(slug__iexact=raw) | Q(title__iexact=raw)).first()

        if course is None:
            raise serializers.ValidationError('Selected course is not available for admission.')
        return course

    def validate(self, attrs):
        raw_phone = attrs.get('phone_number') or attrs.get('phone') or ''
        cleaned_phone = normalize_phone(raw_phone)
        if not cleaned_phone:
            raise serializers.ValidationError({'phone_number': 'Phone number is required.'})
        if not PAKISTAN_PHONE_REGEX.match(cleaned_phone):
            raise serializers.ValidationError({
                'phone_number': 'Enter a valid Pakistani phone number (e.g., 03001234567).'
            })

        if attrs.get('terms_accepted') is False:
            raise serializers.ValidationError({
                'terms_accepted': 'You must agree to the terms and conditions.'
            })

        attrs['phone'] = cleaned_phone
        attrs['email'] = User.objects.normalize_email(attrs['email'])
        attrs['city'] = attrs.get('city', '').strip()
        attrs['institution_name'] = attrs.get('institution_name', '').strip()
        attrs['motivation'] = attrs.get('motivation', '').strip()

        # Prevent accidental duplicate active applications for the exact same email + course
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        effective_email = (
            user.email
            if (user and user.is_authenticated and user.is_student and user.is_email_verified)
            else attrs['email']
        )

        duplicate_exists = AdmissionApplication.objects.filter(
            email=effective_email,
            course=attrs['course'],
            status__in=[
                AdmissionApplication.Status.PENDING,
                AdmissionApplication.Status.UNDER_REVIEW,
                AdmissionApplication.Status.APPROVED,
            ],
        ).exists()
        if duplicate_exists:
            raise serializers.ValidationError({
                'course': 'You already have an active or approved admission application for this course.'
            })

        return attrs

    def create(self, validated_data):
        request = self.context.get('request')
        user = getattr(request, 'user', None)

        student = None
        email = validated_data['email']

        # If an already-authenticated student submits an additional course application, link directly
        if user and user.is_authenticated and user.is_student and user.is_email_verified:
            student = user
            email = user.email

        return AdmissionApplication.objects.create(
            student=student,
            full_name=validated_data['full_name'],
            email=email,
            phone=validated_data['phone'],
            city=validated_data['city'],
            education_level=validated_data['education_level'],
            institution_name=validated_data['institution_name'],
            course=validated_data['course'],
            motivation=validated_data['motivation'],
            status=AdmissionApplication.Status.PENDING,
            is_registration_eligible=False,
        )


class AdmissionApplicationSerializer(serializers.ModelSerializer):
    application_id = serializers.CharField(source='reference_number', read_only=True)
    course_id = serializers.IntegerField(source='course.id', read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)
    course_slug = serializers.CharField(source='course.slug', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    reviewed_by_name = serializers.SerializerMethodField()
    student_linked = serializers.SerializerMethodField()

    class Meta:
        model = AdmissionApplication
        fields = [
            'id',
            'application_id',
            'reference_number',
            'student_linked',
            'full_name',
            'email',
            'phone',
            'city',
            'education_level',
            'institution_name',
            'course_id',
            'course_title',
            'course_slug',
            'motivation',
            'status',
            'status_display',
            'is_registration_eligible',
            'approval_message',
            'rejection_reason',
            'approved_at',
            'approval_email_sent_at',
            'reviewed_by_name',
            'reviewed_at',
            'created_at',
            'updated_at',
        ]

    def get_reviewed_by_name(self, obj):
        return obj.reviewed_by.full_name if obj.reviewed_by else None

    def get_student_linked(self, obj):
        return obj.student_id is not None


class AdminApplicationUpdateSerializer(serializers.Serializer):
    """
    Allows administrators to update an applicant's submitted form fields.
    Intentionally excludes status and review fields so editing never alters
    approval/rejection state.
    """

    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=25, required=False, allow_blank=True)
    phone_number = serializers.CharField(max_length=25, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True, default='')
    education_level = serializers.CharField(max_length=50)
    institution_name = serializers.CharField(max_length=200, required=False, allow_blank=True, default='')
    course = serializers.CharField()
    motivation = serializers.CharField(required=False, allow_blank=True, default='')

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError('Please enter a full name (at least 3 characters).')
        return cleaned

    def validate_education_level(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Education level is required.')
        return cleaned

    def validate_course(self, value):
        raw = str(value).strip()
        if not raw:
            raise serializers.ValidationError('Please select a course.')

        course_qs = Course.objects.filter(is_published=True)
        course = None
        if raw.isdigit():
            course = course_qs.filter(id=int(raw)).first()
        if course is None:
            course = course_qs.filter(Q(slug__iexact=raw) | Q(title__iexact=raw)).first()

        if course is None:
            raise serializers.ValidationError('Selected course is not available.')
        return course

    def validate(self, attrs):
        raw_phone = attrs.get('phone') or attrs.get('phone_number') or ''
        cleaned_phone = normalize_phone(raw_phone)
        if not cleaned_phone:
            raise serializers.ValidationError({'phone': 'Phone number is required.'})
        if not PAKISTAN_PHONE_REGEX.match(cleaned_phone):
            raise serializers.ValidationError({
                'phone': 'Enter a valid Pakistani phone number (e.g., 03001234567).'
            })

        normalized_email = User.objects.normalize_email(attrs['email'])
        course = attrs['course']

        # Prevent duplicate active applications for the same email + course (excluding self)
        instance = self.instance
        duplicate_qs = AdmissionApplication.objects.filter(
            email=normalized_email,
            course=course,
            status__in=[
                AdmissionApplication.Status.PENDING,
                AdmissionApplication.Status.UNDER_REVIEW,
                AdmissionApplication.Status.APPROVED,
            ],
        )
        if instance is not None:
            duplicate_qs = duplicate_qs.exclude(pk=instance.pk)
        if duplicate_qs.exists():
            raise serializers.ValidationError({
                'course': 'Another active or approved application already exists for this email and course.'
            })

        attrs['phone'] = cleaned_phone
        attrs['email'] = normalized_email
        attrs['city'] = attrs.get('city', '').strip()
        attrs['institution_name'] = attrs.get('institution_name', '').strip()
        attrs['motivation'] = attrs.get('motivation', '').strip()
        return attrs

    def update(self, instance, validated_data):
        instance.full_name = validated_data['full_name']
        instance.email = validated_data['email']
        instance.phone = validated_data['phone']
        instance.city = validated_data['city']
        instance.education_level = validated_data['education_level']
        instance.institution_name = validated_data['institution_name']
        instance.course = validated_data['course']
        instance.motivation = validated_data['motivation']
        instance.save(
            update_fields=[
                'full_name',
                'email',
                'phone',
                'city',
                'education_level',
                'institution_name',
                'course',
                'motivation',
                'updated_at',
            ]
        )

        # Keep linked student user/profile info aligned safely without breaking uniqueness
        student = instance.student
        if student is not None and student.is_student:
            user_updates = []
            if student.full_name != instance.full_name:
                student.full_name = instance.full_name
                user_updates.append('full_name')
            if student.phone != instance.phone:
                student.phone = instance.phone
                user_updates.append('phone')
            if (
                student.email != instance.email
                and not User.objects.filter(email=instance.email).exclude(pk=student.pk).exists()
            ):
                student.email = instance.email
                user_updates.append('email')
            if user_updates:
                student.save(update_fields=user_updates)

            profile = getattr(student, 'student_profile', None)
            if profile is not None:
                profile.city = instance.city
                profile.education_level = instance.education_level
                profile.institution_name = instance.institution_name
                profile.save(
                    update_fields=['city', 'education_level', 'institution_name', 'updated_at']
                )

        return instance


class AdminApplicationStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=AdmissionApplication.Status.choices)
    recipient_email = serializers.EmailField(required=False, allow_blank=True)
    email_subject = serializers.CharField(max_length=200, required=False, allow_blank=True, default='')
    approval_message = serializers.CharField(required=False, allow_blank=True, default='')
    rejection_reason = serializers.CharField(required=False, allow_blank=True, default='')
    resend_email = serializers.BooleanField(required=False, default=False)

    def validate(self, attrs):
        raw_recipient = attrs.get('recipient_email', '')
        attrs['recipient_email'] = (
            User.objects.normalize_email(raw_recipient) if raw_recipient else ''
        )
        attrs['email_subject'] = attrs.get('email_subject', '').strip()
        attrs['approval_message'] = attrs.get('approval_message', '').strip()
        attrs['rejection_reason'] = attrs.get('rejection_reason', '').strip()
        return attrs
