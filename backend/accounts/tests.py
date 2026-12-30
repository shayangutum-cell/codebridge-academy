from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.test import TestCase

from .models import StudentProfile

User = get_user_model()


class Phase1CustomUserAndProfileTests(TestCase):
    def test_custom_user_uses_email_as_username_field(self):
        self.assertEqual(User.USERNAME_FIELD, 'email')
        self.assertEqual(settings.AUTH_USER_MODEL, 'accounts.User')

    def test_create_student_user_normalizes_email_and_hashes_password(self):
        user = User.objects.create_user(
            email='  Ali.Khan@Example.COM  ',
            password='StrongPassword123',
            full_name='Ali Khan',
            phone='03001234567',
        )

        self.assertEqual(user.email, 'ali.khan@example.com')
        self.assertEqual(user.role, User.Role.STUDENT)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
        self.assertFalse(user.is_email_verified)
        self.assertNotEqual(user.password, 'StrongPassword123')
        self.assertTrue(user.check_password('StrongPassword123'))

    def test_create_user_blocks_admin_privilege_escalation(self):
        user = User.objects.create_user(
            email='student@example.com',
            password='StrongPassword123',
            full_name='Attempted Escalation',
            role=User.Role.ADMIN,
            is_staff=True,
            is_superuser=True,
        )

        self.assertEqual(user.role, User.Role.STUDENT)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
        self.assertFalse(user.is_admin_user)

    def test_duplicate_email_is_rejected_case_insensitively(self):
        User.objects.create_user(
            email='duplicate@example.com',
            password='StrongPassword123',
            full_name='First Student',
        )

        with self.assertRaises(IntegrityError):
            User.objects.create_user(
                email='DUPLICATE@example.com',
                password='StrongPassword123',
                full_name='Second Student',
            )

    def test_create_superuser_assigns_admin_role_and_privileges(self):
        admin_user = User.objects.create_superuser(
            email='Admin@CodeBridge.local',
            password='AdminPassword123!',
            full_name='Academy Admin',
        )

        self.assertEqual(admin_user.email, 'admin@codebridge.local')
        self.assertEqual(admin_user.role, User.Role.ADMIN)
        self.assertTrue(admin_user.is_staff)
        self.assertTrue(admin_user.is_superuser)
        self.assertTrue(admin_user.is_active)
        self.assertTrue(admin_user.is_email_verified)
        self.assertTrue(admin_user.is_admin_user)

    def test_student_profile_one_to_one_relationship(self):
        user = User.objects.create_user(
            email='profile@example.com',
            password='StrongPassword123',
            full_name='Zainab Tariq',
        )
        profile = StudentProfile.objects.create(
            user=user,
            education_level='Intermediate',
            institution_name='Example College',
            city='Gilgit',
        )

        self.assertEqual(user.student_profile, profile)
        self.assertEqual(profile.city, 'Gilgit')

    def test_security_settings_and_django_admin_mount(self):
        self.assertIn('django.middleware.csrf.CsrfViewMiddleware', settings.MIDDLEWARE)
        self.assertIn('corsheaders.middleware.CorsMiddleware', settings.MIDDLEWARE)
        self.assertTrue(settings.CORS_ALLOW_CREDENTIALS)
        self.assertIn('http://localhost:5173', settings.CORS_ALLOWED_ORIGINS)
        self.assertIn('http://localhost:5173', settings.CSRF_TRUSTED_ORIGINS)

        response = self.client.get('/django-admin/login/')
        self.assertEqual(response.status_code, 200)
