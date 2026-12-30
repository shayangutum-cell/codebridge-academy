from datetime import timedelta
import re
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core import mail
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import MagicLoginToken, StudentProfile
from courses.models import Course
from .models import AdmissionApplication

User = get_user_model()

MAGIC_LOGIN_URL_RE = re.compile(r'/auth/magic-login/([A-Za-z0-9_-]+)')


class PasswordlessEnrollmentWorkflowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.python_course = Course.objects.create(
            title='Python Programming',
            slug='python-programming',
            description='Master Python from basics to practical scripting.',
            duration='3 Months',
            level='Beginner',
            is_published=True,
        )
        self.react_course = Course.objects.create(
            title='React Development',
            slug='react-development',
            description='Create modern and dynamic web applications with React.',
            duration='3 Months',
            level='Intermediate',
            is_published=True,
        )
        self.admin_user = User.objects.create_superuser(
            email='admin@codebridge.local',
            password='AdminStrongPassword123!',
            full_name='Academy Administrator',
        )

    def _submit_enrollment(
        self,
        email='ali@example.com',
        full_name='Ali Khan',
        course='Python Programming',
    ):
        return self.client.post(
            '/api/admissions/',
            {
                'full_name': full_name,
                'email': email,
                'phone_number': '03001234567',
                'city': 'Lahore',
                'education_level': "Bachelor's",
                'institution_name': 'Punjab University',
                'course': course,
                'motivation': 'Excited to build real software projects.',
                'terms_accepted': True,
            },
            format='json',
        )

    def _login_admin(self):
        admin_client = APIClient()
        resp = admin_client.post(
            '/api/auth/admin/login/',
            {'email': 'admin@codebridge.local', 'password': 'AdminStrongPassword123!'},
            format='json',
        )
        self.assertEqual(resp.status_code, 200)
        return admin_client

    def _extract_magic_token(self, email_body: str) -> str:
        match = MAGIC_LOGIN_URL_RE.search(email_body)
        self.assertIsNotNone(match, 'Magic login link not found in email body')
        return match.group(1)

    def test_root_url_returns_200_json(self):
        resp = self.client.get('/')
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()['name'], 'CodeBridge Academy API')

    def test_complete_enrollment_approval_auto_account_and_passwordless_login_flow(self):
        # 1. Applicant submits enrollment application without creating username/password
        mail.outbox.clear()
        apply_resp = self._submit_enrollment(email='Ali@Example.com', full_name='Ali Khan')
        self.assertEqual(apply_resp.status_code, 201)
        self.assertTrue(apply_resp.data['confirmation_email_sent'])
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn('Enrollment Application Received', mail.outbox[0].subject)

        app_data = apply_resp.data['application']
        app_id = app_data['id']
        self.assertEqual(app_data['status'], 'PENDING')
        self.assertFalse(User.objects.filter(email='ali@example.com').exists())

        # Pending applicant requesting a login link receives safe 200 but NO email
        mail.outbox.clear()
        pending_req = self.client.post(
            '/api/auth/request-login-link/',
            {'email': 'ali@example.com'},
            format='json',
        )
        self.assertEqual(pending_req.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)

        # Duplicate active application for the exact same email + course is blocked
        dup_app = self._submit_enrollment(email='ALI@example.com', course='Python Programming')
        self.assertEqual(dup_app.status_code, 400)
        self.assertIn('course', dup_app.data)

        # 2. Application appears in the admin dashboard applications list
        admin_client = self._login_admin()
        list_resp = admin_client.get('/api/admin/applications/')
        self.assertEqual(list_resp.status_code, 200)
        self.assertEqual(len(list_resp.data), 1)
        self.assertEqual(list_resp.data[0]['id'], app_id)

        # 3 & 4. Admin approves application -> student account & profile created automatically
        mail.outbox.clear()
        approve_resp = admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {
                'status': 'APPROVED',
                'approval_message': 'Welcome to Cohort 06!',
            },
            format='json',
        )
        self.assertEqual(approve_resp.status_code, 200)
        self.assertTrue(approve_resp.data['student_account_created'])
        self.assertTrue(approve_resp.data['email_notification_sent'])

        student = User.objects.get(email='ali@example.com')
        self.assertEqual(student.role, User.Role.STUDENT)
        self.assertFalse(student.has_usable_password())
        self.assertFalse(student.is_staff)
        # Email ownership is verified only when the student clicks the emailed magic link
        self.assertFalse(student.is_email_verified)
        profile = StudentProfile.objects.get(user=student)
        self.assertEqual(profile.city, 'Lahore')
        self.assertEqual(profile.education_level, "Bachelor's")
        self.assertEqual(profile.institution_name, 'Punjab University')

        # Application is connected to the newly created student account
        app_obj = AdmissionApplication.objects.get(pk=app_id)
        self.assertEqual(app_obj.student_id, student.id)

        # 5. Approval email contains single-use magic login link (only SHA-256 hash stored in DB)
        self.assertEqual(len(mail.outbox), 1)
        approval_mail = mail.outbox[0]
        self.assertEqual(approval_mail.to, ['ali@example.com'])
        self.assertIn('Approved', approval_mail.subject)
        self.assertIn('Hello Ali Khan,', approval_mail.body)
        self.assertIn('Python Programming', approval_mail.body)
        self.assertIn('Welcome to Cohort 06!', approval_mail.body)
        raw_token = self._extract_magic_token(approval_mail.body)

        self.assertFalse(MagicLoginToken.objects.filter(token_hash=raw_token).exists())
        self.assertTrue(
            MagicLoginToken.objects.filter(
                token_hash=MagicLoginToken.hash_token(raw_token)
            ).exists()
        )

        # 6. Student uses the secure email link -> email verified & portal accessible
        magic_resp = self.client.post(
            '/api/auth/magic-login/',
            {'token': raw_token},
            format='json',
        )
        self.assertEqual(magic_resp.status_code, 200)
        self.assertEqual(magic_resp.data['user']['email'], 'ali@example.com')
        self.assertTrue(magic_resp.data['user']['is_email_verified'])

        student.refresh_from_db()
        self.assertTrue(student.is_email_verified)

        dash_resp = self.client.get('/api/student/dashboard/')
        self.assertEqual(dash_resp.status_code, 200)
        self.assertEqual(dash_resp.data['student']['full_name'], 'Ali Khan')
        self.assertEqual(dash_resp.data['student']['phone'], '03001234567')
        self.assertEqual(dash_resp.data['student']['student_profile']['city'], 'Lahore')
        self.assertEqual(dash_resp.data['stats']['approved_applications'], 1)
        self.assertEqual(dash_resp.data['enrolled_courses'][0]['slug'], 'python-programming')

        # Student cannot access admin routes
        self.assertEqual(self.client.get('/api/admin/dashboard/').status_code, 403)

        # Single-use guarantee: reusing the same magic token must fail
        self.client.post('/api/auth/logout/')
        reuse_resp = self.client.post(
            '/api/auth/magic-login/',
            {'token': raw_token},
            format='json',
        )
        self.assertEqual(reuse_resp.status_code, 400)

        # 7. Future login: student requests another login link and signs in again
        mail.outbox.clear()
        req_resp = self.client.post(
            '/api/auth/request-login-link/',
            {'email': 'ALI@example.com'},
            format='json',
        )
        self.assertEqual(req_resp.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        second_token = self._extract_magic_token(mail.outbox[0].body)
        self.assertNotEqual(second_token, raw_token)

        login2_resp = self.client.post(
            '/api/auth/magic-login/',
            {'token': second_token},
            format='json',
        )
        self.assertEqual(login2_resp.status_code, 200)
        self.assertEqual(self.client.get('/api/student/dashboard/').status_code, 200)

        # 9. Duplicate account prevention when the same email enrolls in a 2nd course
        self.client.post('/api/auth/logout/')
        second_app = self._submit_enrollment(
            email='ali@example.com',
            full_name='Ali Khan',
            course='React Development',
        )
        self.assertEqual(second_app.status_code, 201)
        second_app_id = second_app.data['application']['id']

        mail.outbox.clear()
        approve_second = admin_client.patch(
            f'/api/admin/applications/{second_app_id}/status/',
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(approve_second.status_code, 200)
        self.assertFalse(approve_second.data['student_account_created'])
        self.assertEqual(User.objects.filter(email='ali@example.com').count(), 1)
        self.assertEqual(
            AdmissionApplication.objects.filter(student=student).count(),
            2,
        )

    def test_rejected_applicants_get_no_account_and_cannot_access_portal(self):
        # 8. Rejected applicant receives no student account and no login link
        apply_resp = self._submit_enrollment(
            email='rejected@example.com',
            full_name='Tariq Mahmood',
        )
        app_id = apply_resp.data['application']['id']

        admin_client = self._login_admin()
        reject_resp = admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {'status': 'REJECTED', 'rejection_reason': 'Incomplete details'},
            format='json',
        )
        self.assertEqual(reject_resp.status_code, 200)
        self.assertFalse(User.objects.filter(email='rejected@example.com').exists())

        mail.outbox.clear()
        req_resp = self.client.post(
            '/api/auth/request-login-link/',
            {'email': 'rejected@example.com'},
            format='json',
        )
        self.assertEqual(req_resp.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)
        self.assertEqual(self.client.get('/api/student/dashboard/').status_code, 403)

    def test_expired_and_revoked_magic_tokens_are_rejected(self):
        apply_resp = self._submit_enrollment(email='sara@example.com', full_name='Sara Ahmed')
        app_id = apply_resp.data['application']['id']

        admin_client = self._login_admin()
        mail.outbox.clear()
        admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {'status': 'APPROVED'},
            format='json',
        )
        token = self._extract_magic_token(mail.outbox[0].body)

        # Expired token is rejected
        MagicLoginToken.objects.all().update(
            expires_at=timezone.now() - timedelta(minutes=5)
        )
        self.assertEqual(
            self.client.post('/api/auth/magic-login/', {'token': token}, format='json').status_code,
            400,
        )

        # Fresh token invalidated if application is later rejected
        mail.outbox.clear()
        admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {'status': 'APPROVED', 'approval_message': 'Reissued link', 'resend_email': True},
            format='json',
        )
        fresh_token = self._extract_magic_token(mail.outbox[0].body)
        admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {'status': 'REJECTED', 'rejection_reason': 'Revoked'},
            format='json',
        )
        self.assertEqual(
            self.client.post('/api/auth/magic-login/', {'token': fresh_token}, format='json').status_code,
            400,
        )

    def test_student_record_isolation_and_admin_email_protection(self):
        admin_client = self._login_admin()

        # Approve Student A and Student B
        resp_a = self._submit_enrollment(email='student_a@example.com', full_name='Student A')
        resp_b = self._submit_enrollment(email='student_b@example.com', full_name='Student B')
        app_a_id = resp_a.data['application']['id']
        app_b_id = resp_b.data['application']['id']

        mail.outbox.clear()
        admin_client.patch(
            f'/api/admin/applications/{app_a_id}/status/',
            {'status': 'APPROVED'},
            format='json',
        )
        token_a = self._extract_magic_token(mail.outbox[0].body)

        admin_client.patch(
            f'/api/admin/applications/{app_b_id}/status/',
            {'status': 'APPROVED'},
            format='json',
        )

        # Log in as Student A -> can see own application, cannot view Student B's application
        student_a_client = APIClient()
        self.assertEqual(
            student_a_client.post('/api/auth/magic-login/', {'token': token_a}, format='json').status_code,
            200,
        )
        self.assertEqual(
            student_a_client.get(f'/api/student/applications/{app_a_id}/').status_code,
            200,
        )
        self.assertEqual(
            student_a_client.get(f'/api/student/applications/{app_b_id}/').status_code,
            404,
        )

        # Admin email cannot be converted into a passwordless student account
        admin_app = self._submit_enrollment(
            email='admin@codebridge.local',
            full_name='Academy Administrator',
        )
        admin_app_id = admin_app.data['application']['id']
        blocked_resp = admin_client.patch(
            f'/api/admin/applications/{admin_app_id}/status/',
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(blocked_resp.status_code, 400)

    def test_csrf_protection_remains_enforced(self):
        csrf_client = APIClient(enforce_csrf_checks=True)
        csrf_resp = csrf_client.get('/api/auth/csrf/')
        self.assertEqual(csrf_resp.status_code, 200)
        token = csrf_client.cookies['csrftoken'].value

        # Admin login rejects missing CSRF
        no_csrf_admin = csrf_client.post(
            '/api/auth/admin/login/',
            {'email': 'admin@codebridge.local', 'password': 'AdminStrongPassword123!'},
            format='json',
        )
        self.assertEqual(no_csrf_admin.status_code, 403)

        # Magic login request rejects missing CSRF
        no_csrf_magic = csrf_client.post(
            '/api/auth/request-login-link/',
            {'email': 'ali@example.com'},
            format='json',
        )
        self.assertEqual(no_csrf_magic.status_code, 403)

        # Succeeds with valid CSRF header
        with_csrf = csrf_client.post(
            '/api/auth/request-login-link/',
            {'email': 'ali@example.com'},
            format='json',
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(with_csrf.status_code, 200)

        with_csrf_admin = csrf_client.post(
            '/api/auth/admin/login/',
            {'email': 'admin@codebridge.local', 'password': 'AdminStrongPassword123!'},
            format='json',
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(with_csrf_admin.status_code, 200)

    def test_admin_edit_application_persists_and_never_changes_status(self):
        apply_resp = self._submit_enrollment(
            email='editme@example.com',
            full_name='Original Name',
            course='Python Programming',
        )
        self.assertEqual(apply_resp.status_code, 201)
        app_id = apply_resp.data['application']['id']

        admin_client = self._login_admin()

        # Invalid phone rejected cleanly
        bad_edit = admin_client.patch(
            f'/api/admin/applications/{app_id}/',
            {
                'full_name': 'Updated Name',
                'email': 'updated@example.com',
                'phone': '12345',
                'city': 'Islamabad',
                'education_level': "Master's",
                'institution_name': 'NUST',
                'course': 'React Development',
            },
            format='json',
        )
        self.assertEqual(bad_edit.status_code, 400)
        self.assertIn('phone', bad_edit.data)

        # Valid edit including attempted status tamper -> updates fields but keeps PENDING status
        edit_resp = admin_client.patch(
            f'/api/admin/applications/{app_id}/',
            {
                'full_name': 'Updated Applicant',
                'email': 'Updated@Example.com',
                'phone': '03119876543',
                'city': 'Islamabad',
                'education_level': "Master's",
                'institution_name': 'NUST Islamabad',
                'course': 'React Development',
                'motivation': 'Updated learning goal.',
                'status': 'APPROVED',  # Must be ignored by edit endpoint
            },
            format='json',
        )
        self.assertEqual(edit_resp.status_code, 200)
        updated = edit_resp.data['application']
        self.assertEqual(updated['full_name'], 'Updated Applicant')
        self.assertEqual(updated['email'], 'updated@example.com')
        self.assertEqual(updated['phone'], '03119876543')
        self.assertEqual(updated['city'], 'Islamabad')
        self.assertEqual(updated['education_level'], "Master's")
        self.assertEqual(updated['institution_name'], 'NUST Islamabad')
        self.assertEqual(updated['course_title'], 'React Development')
        self.assertEqual(updated['motivation'], 'Updated learning goal.')
        self.assertEqual(updated['status'], 'PENDING')

        # Verify persistence via fresh GET (page reload)
        refreshed = admin_client.get(f'/api/admin/applications/{app_id}/')
        self.assertEqual(refreshed.status_code, 200)
        self.assertEqual(refreshed.data['full_name'], 'Updated Applicant')
        self.assertEqual(refreshed.data['email'], 'updated@example.com')
        self.assertEqual(refreshed.data['course_title'], 'React Development')
        self.assertEqual(refreshed.data['status'], 'PENDING')

    def test_approval_email_recipient_override_duplicate_guard_and_failure_handling(self):
        apply_resp = self._submit_enrollment(
            email='student.email@example.com',
            full_name='Bilal Ahmed',
        )
        app_id = apply_resp.data['application']['id']
        admin_client = self._login_admin()

        # 1. Simulate SMTP failure -> must return 502, NOT mark email sent, invalidate unsent token
        mail.outbox.clear()
        with patch('admissions.services.send_mail', side_effect=OSError('SMTP connection refused')):
            fail_resp = admin_client.patch(
                f'/api/admin/applications/{app_id}/status/',
                {
                    'status': 'APPROVED',
                    'recipient_email': 'custom.inbox@example.com',
                    'email_subject': 'Custom Welcome Subject',
                },
                format='json',
            )
        self.assertEqual(fail_resp.status_code, 502)
        self.assertFalse(fail_resp.data['email_notification_sent'])
        self.assertIn('failed to send', fail_resp.data['detail'].lower())
        app_obj = AdmissionApplication.objects.get(pk=app_id)
        self.assertIsNone(app_obj.approval_email_sent_at)
        self.assertEqual(MagicLoginToken.objects.filter(used_at__isnull=True).count(), 0)

        # 2. Retry after SMTP recovers -> delivers to edited recipient with custom subject
        mail.outbox.clear()
        retry_resp = admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {
                'status': 'APPROVED',
                'recipient_email': 'custom.inbox@example.com',
                'email_subject': 'Custom Welcome Subject',
                'approval_message': 'Orientation starts Monday.',
            },
            format='json',
        )
        self.assertEqual(retry_resp.status_code, 200)
        self.assertTrue(retry_resp.data['email_notification_sent'])
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ['custom.inbox@example.com'])
        self.assertEqual(mail.outbox[0].subject, 'Custom Welcome Subject')
        self.assertIn('Orientation starts Monday.', mail.outbox[0].body)
        self._extract_magic_token(mail.outbox[0].body)

        # 3. Repeated click without resend_email=True does NOT send a duplicate email
        mail.outbox.clear()
        repeat_resp = admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(repeat_resp.status_code, 200)
        self.assertFalse(repeat_resp.data['email_notification_sent'])
        self.assertTrue(repeat_resp.data['email_already_sent'])
        self.assertEqual(len(mail.outbox), 0)

        # 4. Reject works cleanly without providing rejection_reason
        reject_resp = admin_client.patch(
            f'/api/admin/applications/{app_id}/status/',
            {'status': 'REJECTED'},
            format='json',
        )
        self.assertEqual(reject_resp.status_code, 200)
        self.assertEqual(reject_resp.data['application']['status'], 'REJECTED')

    def test_admin_single_and_bulk_delete_preserve_student_accounts_and_enforce_admin_only(self):
        admin_client = self._login_admin()

        # Create 3 applications; approve the first two so linked Student accounts & profiles exist
        app1 = self._submit_enrollment(email='del1@example.com', full_name='Delete One').data['application']
        app2 = self._submit_enrollment(email='del2@example.com', full_name='Delete Two').data['application']
        app3 = self._submit_enrollment(email='del3@example.com', full_name='Delete Three').data['application']

        mail.outbox.clear()
        admin_client.patch(f"/api/admin/applications/{app1['id']}/status/", {'status': 'APPROVED'}, format='json')
        token1 = self._extract_magic_token(mail.outbox[0].body)
        admin_client.patch(f"/api/admin/applications/{app2['id']}/status/", {'status': 'APPROVED'}, format='json')

        # Anonymous user cannot delete single or bulk
        self.assertEqual(
            self.client.delete(f"/api/admin/applications/{app3['id']}/").status_code,
            403,
        )
        self.assertEqual(
            self.client.post('/api/admin/applications/bulk-delete/', {'ids': [app3['id']]}, format='json').status_code,
            403,
        )

        # Authenticated STUDENT cannot delete single or bulk
        student_client = APIClient()
        self.assertEqual(
            student_client.post('/api/auth/magic-login/', {'token': token1}, format='json').status_code,
            200,
        )
        self.assertEqual(
            student_client.delete(f"/api/admin/applications/{app1['id']}/").status_code,
            403,
        )
        self.assertEqual(
            student_client.post('/api/admin/applications/bulk-delete/', {'ids': [app1['id']]}, format='json').status_code,
            403,
        )

        # Invalid bulk payload rejected
        self.assertEqual(
            admin_client.post('/api/admin/applications/bulk-delete/', {'ids': []}, format='json').status_code,
            400,
        )

        # Admin single delete removes application 1, preserves linked Student User & StudentProfile
        single_del = admin_client.delete(f"/api/admin/applications/{app1['id']}/")
        self.assertEqual(single_del.status_code, 200)
        self.assertEqual(single_del.data['deleted_count'], 1)
        self.assertFalse(AdmissionApplication.objects.filter(pk=app1['id']).exists())
        self.assertTrue(User.objects.filter(email='del1@example.com').exists())
        self.assertTrue(StudentProfile.objects.filter(user__email='del1@example.com').exists())

        # Admin bulk delete removes applications 2 & 3, preserves Student 2's account & profile
        bulk_del = admin_client.post(
            '/api/admin/applications/bulk-delete/',
            {'ids': [app2['id'], app3['id']]},
            format='json',
        )
        self.assertEqual(bulk_del.status_code, 200)
        self.assertEqual(bulk_del.data['deleted_count'], 2)
        self.assertFalse(AdmissionApplication.objects.filter(pk__in=[app2['id'], app3['id']]).exists())
        self.assertTrue(User.objects.filter(email='del2@example.com').exists())
        self.assertTrue(StudentProfile.objects.filter(user__email='del2@example.com').exists())
