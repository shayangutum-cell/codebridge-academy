from django.db import models
from django.utils.text import slugify


class Course(models.Model):
    """Shared CodeBridge Academy programming course model for Public & Admin portals."""

    title = models.CharField(max_length=150, unique=True)
    slug = models.SlugField(max_length=160, unique=True, db_index=True)
    short_description = models.CharField(max_length=280, blank=True, default='')
    description = models.TextField()
    category = models.CharField(
        max_length=80,
        blank=True,
        default='Programming',
        db_index=True,
    )
    duration = models.CharField(max_length=60)
    level = models.CharField(max_length=60)
    learning_path = models.CharField(max_length=200, blank=True)
    image = models.ImageField(upload_to='courses/', blank=True, null=True)
    fee = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    curriculum = models.JSONField(default=list, blank=True)
    learning_outcomes = models.JSONField(default=list, blank=True)
    prerequisites = models.JSONField(default=list, blank=True)
    is_published = models.BooleanField(default=True, db_index=True)
    is_featured = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_featured', 'id']
        verbose_name = 'Course'
        verbose_name_plural = 'Courses'

    def _generate_unique_slug(self):
        base_slug = slugify(self.title) or 'course'
        candidate = base_slug
        counter = 2
        while Course.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
            candidate = f'{base_slug}-{counter}'
            counter += 1
        return candidate

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = self._generate_unique_slug()
        if not self.category:
            self.category = 'Programming'
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
