from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import EmailVerificationToken, MagicLoginToken, StudentProfile, User


class StudentProfileInline(admin.StackedInline):
    model = StudentProfile
    can_delete = False
    extra = 0


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ('-date_joined',)
    list_display = (
        'email',
        'username',
        'full_name',
        'role',
        'is_email_verified',
        'is_active',
        'is_staff',
        'date_joined',
        'last_login',
    )
    list_filter = ('role', 'is_email_verified', 'is_active', 'is_staff', 'is_superuser')
    search_fields = ('email', 'username', 'full_name', 'phone')
    readonly_fields = ('date_joined', 'last_login')

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('full_name', 'username', 'phone')}),
        (
            'Role & Verification',
            {'fields': ('role', 'is_email_verified')},
        ),
        (
            'Permissions',
            {
                'fields': (
                    'is_active',
                    'is_staff',
                    'is_superuser',
                    'groups',
                    'user_permissions',
                )
            },
        ),
        ('Important Dates', {'fields': ('last_login', 'date_joined')}),
    )

    add_fieldsets = (
        (
            None,
            {
                'classes': ('wide',),
                'fields': (
                    'email',
                    'full_name',
                    'phone',
                    'role',
                    'is_email_verified',
                    'is_active',
                    'is_staff',
                    'password1',
                    'password2',
                ),
            },
        ),
    )

    inlines = (StudentProfileInline,)


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'education_level',
        'institution_name',
        'city',
        'created_at',
        'updated_at',
    )
    list_filter = ('education_level', 'city')
    search_fields = ('user__full_name', 'user__email', 'institution_name', 'city')
    readonly_fields = ('created_at', 'updated_at')


@admin.register(EmailVerificationToken)
class EmailVerificationTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'expires_at', 'used_at', 'created_at')
    list_filter = ('used_at',)
    search_fields = ('user__email', 'user__full_name')
    readonly_fields = ('token_hash', 'created_at', 'used_at')


@admin.register(MagicLoginToken)
class MagicLoginTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'purpose', 'expires_at', 'used_at', 'created_at')
    list_filter = ('purpose', 'used_at')
    search_fields = ('user__email', 'user__full_name')
    readonly_fields = ('token_hash', 'created_at', 'used_at')
