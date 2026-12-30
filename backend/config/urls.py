from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path

admin.site.site_header = 'CodeBridge Academy — Django Administration'
admin.site.site_title = 'CodeBridge Academy Admin'
admin.site.index_title = 'Database Administration'


def api_root(request):
    """Informative root view at http://127.0.0.1:8000/ (replaces 404)."""
    return JsonResponse(
        {
            'name': 'CodeBridge Academy API',
            'status': 'running',
            'frontend_url': settings.FRONTEND_URL,
            'endpoints': {
                'csrf': '/api/auth/csrf/',
                'student_register': '/api/auth/register/',
                'verify_email': '/api/auth/verify-email/',
                'student_login': '/api/auth/login/',
                'student_me': '/api/auth/me/',
                'admin_login': '/api/auth/admin/login/',
                'admin_me': '/api/auth/admin/me/',
                'courses': '/api/courses/',
                'admissions': '/api/admissions/',
                'student_dashboard': '/api/student/dashboard/',
                'admin_dashboard': '/api/admin/dashboard/',
                'django_admin': '/django-admin/',
            },
        }
    )


urlpatterns = [
    path('', api_root, name='api-root'),
    path('django-admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include('courses.urls')),
    path('api/', include('admissions.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
