import json
from decimal import Decimal, InvalidOperation

from rest_framework import serializers

from .models import Course

MAX_THUMBNAIL_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_EXTENSIONS = ('.jpg', '.jpeg', '.png', '.webp')


class FlexibleJSONListField(serializers.JSONField):
    """Accepts either a Python list (JSON payload) or a JSON-encoded list string (multipart FormData)."""

    def to_internal_value(self, data):
        if data is None or data == '':
            return []
        if isinstance(data, str):
            try:
                parsed = json.loads(data)
            except (TypeError, ValueError) as exc:
                raise serializers.ValidationError('Must be a valid JSON list.') from exc
            data = parsed
        if not isinstance(data, list):
            raise serializers.ValidationError('Expected a list of items.')
        return data


class NullableDecimalField(serializers.DecimalField):
    """Treats blank strings from multipart FormData as None."""

    def to_internal_value(self, data):
        if data is None or (isinstance(data, str) and data.strip() == ''):
            return None
        try:
            Decimal(str(data).strip())
        except (InvalidOperation, ValueError) as exc:
            raise serializers.ValidationError('Enter a valid price in PKR.') from exc
        return super().to_internal_value(str(data).strip())


class CourseSerializer(serializers.ModelSerializer):
    fee = NullableDecimalField(
        max_digits=10,
        decimal_places=2,
        required=False,
        allow_null=True,
    )
    curriculum = FlexibleJSONListField(required=False, default=list)
    learning_outcomes = FlexibleJSONListField(required=False, default=list)
    prerequisites = FlexibleJSONListField(required=False, default=list)
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)
    image_url = serializers.SerializerMethodField()
    enrolled_students_count = serializers.SerializerMethodField()
    applications_count = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id',
            'title',
            'slug',
            'short_description',
            'description',
            'category',
            'duration',
            'level',
            'learning_path',
            'image',
            'image_url',
            'remove_image',
            'fee',
            'curriculum',
            'learning_outcomes',
            'prerequisites',
            'is_published',
            'is_featured',
            'enrolled_students_count',
            'applications_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'image_url',
            'enrolled_students_count',
            'applications_count',
            'created_at',
            'updated_at',
        ]
        extra_kwargs = {
            'slug': {'required': False, 'allow_blank': True},
            'short_description': {'required': False, 'allow_blank': True},
            'learning_path': {'required': False, 'allow_blank': True},
            'image': {'required': False, 'allow_null': True},
        }

    def get_image_url(self, obj):
        if obj.image:
            try:
                return obj.image.url
            except ValueError:
                return None
        return None

    def get_enrolled_students_count(self, obj):
        annotated = getattr(obj, 'enrolled_count', None)
        if annotated is not None:
            return annotated
        return obj.applications.filter(status='APPROVED').count()

    def get_applications_count(self, obj):
        annotated = getattr(obj, 'total_applications_count', None)
        if annotated is not None:
            return annotated
        return obj.applications.count()

    def validate_title(self, value):
        cleaned = str(value or '').strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError('Course title must be at least 3 characters.')
        qs = Course.objects.filter(title__iexact=cleaned)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A course with this title already exists.')
        return cleaned

    def validate_description(self, value):
        cleaned = str(value or '').strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError('Course description must be at least 10 characters.')
        return cleaned

    def validate_short_description(self, value):
        return str(value or '').strip()

    def validate_category(self, value):
        cleaned = str(value or '').strip()
        return cleaned or 'Programming'

    def validate_duration(self, value):
        cleaned = str(value or '').strip()
        if not cleaned:
            raise serializers.ValidationError('Course duration is required.')
        return cleaned

    def validate_level(self, value):
        cleaned = str(value or '').strip()
        if not cleaned:
            raise serializers.ValidationError('Difficulty level is required.')
        return cleaned

    def validate_fee(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError('Course price cannot be negative.')
        return value

    def validate_image(self, value):
        if value is None:
            return value
        if getattr(value, 'size', 0) > MAX_THUMBNAIL_BYTES:
            raise serializers.ValidationError('Thumbnail image must be 5 MB or smaller.')
        name = str(getattr(value, 'name', '')).lower()
        if name and not name.endswith(ALLOWED_IMAGE_EXTENSIONS):
            raise serializers.ValidationError(
                'Upload a valid JPG, PNG, or WEBP image for the course thumbnail.'
            )
        return value

    def validate_curriculum(self, value):
        cleaned_modules = []
        for idx, item in enumerate(value or []):
            if isinstance(item, str):
                title = item.strip()
                if title:
                    cleaned_modules.append({'title': title, 'topics': []})
                continue
            if not isinstance(item, dict):
                raise serializers.ValidationError(
                    f'Curriculum module #{idx + 1} must be an object with title and topics.'
                )
            title = str(item.get('title', '')).strip()
            raw_topics = item.get('topics', [])
            if isinstance(raw_topics, str):
                topics = [t.strip() for t in raw_topics.splitlines() if t.strip()]
            elif isinstance(raw_topics, list):
                topics = [str(t).strip() for t in raw_topics if str(t).strip()]
            else:
                topics = []
            if title or topics:
                cleaned_modules.append({
                    'title': title or f'Module {len(cleaned_modules) + 1}',
                    'topics': topics,
                })
        return cleaned_modules

    def validate_learning_outcomes(self, value):
        return [str(item).strip() for item in (value or []) if str(item).strip()]

    def validate_prerequisites(self, value):
        return [str(item).strip() for item in (value or []) if str(item).strip()]

    def create(self, validated_data):
        validated_data.pop('remove_image', False)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        remove_image = validated_data.pop('remove_image', False)
        new_image = validated_data.get('image')

        if remove_image and not new_image and instance.image:
            instance.image.delete(save=False)
            instance.image = None

        return super().update(instance, validated_data)
