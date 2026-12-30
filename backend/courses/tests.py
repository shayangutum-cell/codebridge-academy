import io
import json
import tempfile

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.test import APIClient

from admissions.models import AdmissionApplication
from .models import Course

User = get_user_model()


def _make_test_image(filename='thumb.png'):
    buf = io.BytesIO()
    img = Image.new('RGB', (320, 200), color=(18, 107, 197))
    img.save(buf, format='PNG')
    buf.seek(0)
    return SimpleUploadedFile(filename, buf.read(), content_type='image/png')


class CourseCatalogAndAdminManagementTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_superuser(
            email='courses.admin@codebridge.local',
            password='AdminStrongPassword123!',
            full_name='Course Administrator',
        )
        self.published_course = Course.objects.create(
            title='Python Programming',
            slug='python-programming',
            short_description='Learn Python from scratch.',
            description='Comprehensive Python programming course for beginners.',
            category='Programming',
            duration='3 Months',
            level='Beginner',
            fee=15000,
            is_published=True,
            is_featured=True,
            curriculum=[{'title': 'Module 1', 'topics': ['Variables', 'Loops']}],
            learning_outcomes=['Write Python scripts'],
            prerequisites=['Basic computer skills'],
        )
        self.draft_course = Course.objects.create(
            title='Upcoming AI Engineering',
            slug='upcoming-ai-engineering',
            short_description='Internal draft course.',
            description='Draft AI course not yet released to the public website.',
            category='Data Science',
            duration='4 Months',
            level='Advanced',
            fee=30000,
            is_published=False,
            is_featured=False,
        )

    def _login_admin(self):
        admin_client = APIClient()
        resp = admin_client.post(
            '/api/auth/admin/login/',
            {
                'email': 'courses.admin@codebridge.local',
                'password': 'AdminStrongPassword123!',
            },
            format='json',
        )
        self.assertEqual(resp.status_code, 200)
        return admin_client

    def test_public_catalog_returns_only_published_courses_and_supports_filters(self):
        # Public list hides unpublished drafts
        resp = self.client.get('/api/courses/')
        self.assertEqual(resp.status_code, 200)
        slugs = [c['slug'] for c in resp.data]
        self.assertIn('python-programming', slugs)
        self.assertNotIn('upcoming-ai-engineering', slugs)

        # Public detail works for published course and returns 404 for draft
        pub_detail = self.client.get('/api/courses/python-programming/')
        self.assertEqual(pub_detail.status_code, 200)
        self.assertEqual(pub_detail.data['category'], 'Programming')
        self.assertEqual(len(pub_detail.data['curriculum']), 1)
        self.assertEqual(pub_detail.data['learning_outcomes'], ['Write Python scripts'])

        draft_detail = self.client.get('/api/courses/upcoming-ai-engineering/')
        self.assertEqual(draft_detail.status_code, 404)

        # Search, category, and level filtering
        self.assertEqual(
            len(self.client.get('/api/courses/?search=python&category=Programming&level=Beginner').data),
            1,
        )
        self.assertEqual(
            len(self.client.get('/api/courses/?level=Advanced').data),
            0,
        )

    def test_non_admins_cannot_access_admin_courses_endpoints(self):
        self.assertEqual(self.client.get('/api/admin/courses/').status_code, 403)
        self.assertEqual(
            self.client.post('/api/admin/courses/', {'title': 'Hack'}, format='json').status_code,
            403,
        )
        self.assertEqual(
            self.client.delete(f'/api/admin/courses/{self.draft_course.id}/').status_code,
            403,
        )

    def test_admin_create_edit_thumbnail_upload_publish_featured_and_delete_protection(self):
        admin_client = self._login_admin()

        # Admin list includes both published and draft courses
        list_resp = admin_client.get('/api/admin/courses/')
        self.assertEqual(list_resp.status_code, 200)
        self.assertEqual(len(list_resp.data), 2)

        with tempfile.TemporaryDirectory() as tmp_media:
            with override_settings(MEDIA_ROOT=tmp_media):
                # Create course with multipart thumbnail + JSON curriculum/outcomes/prerequisites
                create_resp = admin_client.post(
                    '/api/admin/courses/',
                    {
                        'title': 'UI/UX Design Essentials',
                        'short_description': 'Design modern interfaces with Figma.',
                        'description': 'Hands-on UI/UX design program covering wireframing and prototypes.',
                        'category': 'UI/UX Design',
                        'duration': '2 Months',
                        'level': 'Beginner',
                        'fee': '18000',
                        'is_published': 'true',
                        'is_featured': 'true',
                        'curriculum': json.dumps([
                            {'title': 'Module 1: Design Thinking', 'topics': ['User research', 'Wireframes']}
                        ]),
                        'learning_outcomes': json.dumps(['Design responsive web apps']),
                        'prerequisites': json.dumps(['No prior design experience required']),
                        'image': _make_test_image('uiux.png'),
                    },
                    format='multipart',
                )
                self.assertEqual(create_resp.status_code, 201)
                created = create_resp.data
                self.assertEqual(created['slug'], 'uiux-design-essentials')
                self.assertTrue(created['is_published'])
                self.assertTrue(created['is_featured'])
                self.assertIsNotNone(created['image_url'])

                # Newly created published course immediately appears on public website
                pub_get = self.client.get('/api/courses/uiux-design-essentials/')
                self.assertEqual(pub_get.status_code, 200)
                self.assertEqual(pub_get.data['title'], 'UI/UX Design Essentials')

                # Admin toggles publish off -> disappears from public website
                unpub_resp = admin_client.patch(
                    f"/api/admin/courses/{created['id']}/",
                    {'is_published': False, 'is_featured': False},
                    format='json',
                )
                self.assertEqual(unpub_resp.status_code, 200)
                self.assertFalse(unpub_resp.data['is_published'])
                self.assertEqual(
                    self.client.get('/api/courses/uiux-design-essentials/').status_code,
                    404,
                )

                # Negative fee validation rejected
                bad_fee = admin_client.patch(
                    f"/api/admin/courses/{created['id']}/",
                    {'fee': -500},
                    format='json',
                )
                self.assertEqual(bad_fee.status_code, 400)
                self.assertIn('fee', bad_fee.data)

                # Deleting course with NO applications succeeds cleanly
                del_ok = admin_client.delete(f"/api/admin/courses/{created['id']}/")
                self.assertEqual(del_ok.status_code, 200)
                self.assertFalse(Course.objects.filter(pk=created['id']).exists())

        # Create an APPROVED enrollment application on published_course
        app = AdmissionApplication.objects.create(
            full_name='Zainab Tariq',
            email='zainab@example.com',
            phone='03001234567',
            city='Lahore',
            education_level="Bachelor's",
            institution_name='FAST',
            course=self.published_course,
            status=AdmissionApplication.Status.APPROVED,
        )

        # Admin list reflects enrolled_students_count = 1
        refreshed = admin_client.get(f'/api/admin/courses/{self.published_course.id}/')
        self.assertEqual(refreshed.status_code, 200)
        self.assertEqual(refreshed.data['enrolled_students_count'], 1)
        self.assertEqual(refreshed.data['applications_count'], 1)

        # Deleting a course with existing applications is BLOCKED (409) to protect records
        blocked_del = admin_client.delete(f'/api/admin/courses/{self.published_course.id}/')
        self.assertEqual(blocked_del.status_code, 409)
        self.assertTrue(Course.objects.filter(pk=self.published_course.id).exists())
        self.assertTrue(AdmissionApplication.objects.filter(pk=app.id).exists())
