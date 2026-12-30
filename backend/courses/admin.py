from django.contrib import admin

from .models import Course


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'category',
        'level',
        'duration',
        'fee',
        'is_published',
        'is_featured',
        'created_at',
    )
    list_filter = ('is_published', 'is_featured', 'category', 'level')
    search_fields = ('title', 'slug', 'short_description', 'description', 'category')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('created_at', 'updated_at')
