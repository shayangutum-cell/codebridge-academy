from django.urls import path

from .views import (
    AccountActivationView,
    AdminLoginView,
    AdminLogoutView,
    AdminMeView,
    CsrfCookieView,
    ForgotPasswordView,
    MagicLoginVerifyView,
    RequestMagicLoginLinkView,
    ResendVerificationView,
    StudentLoginView,
    StudentLogoutView,
    StudentMeView,
    StudentRegisterView,
    VerifyEmailView,
)

urlpatterns = [
    path('csrf/', CsrfCookieView.as_view(), name='auth-csrf'),
    path(
        'activate-account/<str:token>/',
        AccountActivationView.as_view(),
        name='student-activate-account',
    ),
    path('register/', StudentRegisterView.as_view(), name='student-register'),
    path('verify-email/', VerifyEmailView.as_view(), name='student-verify-email'),
    path('resend-verification/', ResendVerificationView.as_view(), name='student-resend-verification'),
    path('login/', StudentLoginView.as_view(), name='student-login'),
    path('request-login-link/', RequestMagicLoginLinkView.as_view(), name='student-request-login-link'),
    path('magic-login/', MagicLoginVerifyView.as_view(), name='student-magic-login'),
    path('me/', StudentMeView.as_view(), name='student-me'),
    path('logout/', StudentLogoutView.as_view(), name='student-logout'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot-password'),
    path('admin/login/', AdminLoginView.as_view(), name='admin-login'),
    path('admin/me/', AdminMeView.as_view(), name='admin-me'),
    path('admin/logout/', AdminLogoutView.as_view(), name='admin-logout'),
]
