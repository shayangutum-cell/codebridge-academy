from django.core.management.base import BaseCommand

from courses.models import Course

DEFAULT_COURSES = [
    {
        'title': 'Python Programming',
        'slug': 'python-programming',
        'short_description': 'Master Python from core fundamentals to practical scripting, OOP, and real-world automation.',
        'description': (
            'Build a rock-solid programming foundation with Python. This hands-on course '
            'guides you from variables, control flow, and data structures to object-oriented '
            'programming, file handling, APIs, and practical mini-projects.'
        ),
        'category': 'Programming',
        'duration': '3 Months',
        'level': 'Beginner',
        'learning_path': 'Python Basics → OOP → Practical Projects',
        'fee': None,
        'is_published': True,
        'is_featured': False,
        'curriculum': [
            {
                'title': 'Module 1: Python Fundamentals & Logic',
                'topics': [
                    'Environment setup, variables, data types, and operators',
                    'Conditionals, loops, and structured problem solving',
                    'Functions, scope, and modular code organization',
                ],
            },
            {
                'title': 'Module 2: Data Structures & File Handling',
                'topics': [
                    'Lists, tuples, sets, dictionaries, and comprehensions',
                    'Reading and writing CSV, JSON, and text files',
                    'Error handling, debugging, and virtual environments',
                ],
            },
            {
                'title': 'Module 3: Object-Oriented Programming & Projects',
                'topics': [
                    'Classes, objects, inheritance, and clean architecture',
                    'Working with external packages and HTTP APIs',
                    'Capstone CLI & automation project with code review',
                ],
            },
        ],
        'learning_outcomes': [
            'Write clean, well-structured Python programs with confidence',
            'Solve real-world coding challenges using Python data structures',
            'Design reusable applications with Object-Oriented Programming',
            'Build and present practical portfolio-ready Python projects',
        ],
        'prerequisites': [
            'No prior programming experience required',
            'Basic computer literacy and a laptop for hands-on practice',
        ],
    },
    {
        'title': 'Django Framework',
        'slug': 'django-framework',
        'short_description': 'Build secure, database-driven web applications and REST APIs with Python and Django.',
        'description': (
            'Learn professional backend web engineering using Django and Django REST Framework. '
            'Cover relational models, authentication, role-based permissions, admin customization, '
            'RESTful API design, testing, and production deployment best practices.'
        ),
        'category': 'Backend Development',
        'duration': '3 Months',
        'level': 'Intermediate',
        'learning_path': 'Django Core → ORM & Auth → REST APIs',
        'fee': None,
        'is_published': True,
        'is_featured': False,
        'curriculum': [
            {
                'title': 'Module 1: Django Architecture & Models',
                'topics': [
                    'Project structure, URL routing, views, and templates',
                    'Django ORM, relationships, migrations, and query optimization',
                    'Customizing the Django Admin interface',
                ],
            },
            {
                'title': 'Module 2: Authentication, Security & Forms',
                'topics': [
                    'Custom User models, session auth, and role-based access control',
                    'CSRF protection, validation, and secure file uploads',
                    'Email workflows and environment-based configuration',
                ],
            },
            {
                'title': 'Module 3: Django REST Framework & Deployment',
                'topics': [
                    'Serializers, APIViews, filtering, and permissions',
                    'Automated testing with Django TestCase and APIClient',
                    'Production readiness, static/media handling, and deployment',
                ],
            },
        ],
        'learning_outcomes': [
            'Architect scalable Django applications with clean relational schemas',
            'Implement secure authentication, CSRF protection, and role permissions',
            'Build production-ready REST APIs with Django REST Framework',
            'Write automated backend tests and deploy real web services',
        ],
        'prerequisites': [
            'Working knowledge of Python fundamentals and OOP',
            'Basic understanding of HTML, HTTP, and web concepts',
        ],
    },
    {
        'title': 'React Development',
        'slug': 'react-development',
        'short_description': 'Create modern, responsive, and dynamic frontend web applications with React and Tailwind CSS.',
        'description': (
            'Master component-driven frontend engineering with React.js. Learn hooks, state management, '
            'client-side routing, REST API integration, responsive UI design with Tailwind CSS, '
            'and building fast, maintainable user interfaces.'
        ),
        'category': 'Frontend Development',
        'duration': '3 Months',
        'level': 'Intermediate',
        'learning_path': 'Modern JS → React Hooks → API Integration',
        'fee': None,
        'is_published': True,
        'is_featured': False,
        'curriculum': [
            {
                'title': 'Module 1: Modern JavaScript & React Core',
                'topics': [
                    'ES6+ JavaScript, modules, destructuring, and async/await',
                    'JSX, reusable components, props, and composition patterns',
                    'Component state, events, and conditional rendering',
                ],
            },
            {
                'title': 'Module 2: Hooks, Routing & Responsive Styling',
                'topics': [
                    'useState, useEffect, Context API, and custom hooks',
                    'Multi-page navigation and protected routes with React Router',
                    'Responsive layouts and design systems with Tailwind CSS',
                ],
            },
            {
                'title': 'Module 3: Backend Integration & Production Build',
                'topics': [
                    'Consuming REST APIs cleanly with Axios and error handling',
                    'Form validation, loading states, and accessibility',
                    'Performance optimization and Vite production builds',
                ],
            },
        ],
        'learning_outcomes': [
            'Build responsive, interactive single-page applications in React',
            'Structure reusable component libraries styled with Tailwind CSS',
            'Connect React apps cleanly to RESTful backend APIs',
            'Ship polished, accessible frontend projects to production',
        ],
        'prerequisites': [
            'Familiarity with HTML, CSS, and core JavaScript',
            'A laptop with Node.js installed for local development',
        ],
    },
    {
        'title': 'Complete Web Development',
        'slug': 'complete-web-development',
        'short_description': 'Our flagship full-stack track guiding you from Python basics to Django APIs and React apps.',
        'description': (
            'CodeBridge Academy’s flagship full-stack engineering program designed to take '
            'motivated learners from beginner fundamentals to shipping complete real-world web '
            'applications using Python, Django REST Framework, React.js, and Tailwind CSS.'
        ),
        'category': 'Full-Stack Development',
        'duration': '6 Months',
        'level': 'Beginner',
        'learning_path': 'Python Basics → Django → React',
        'fee': None,
        'is_published': True,
        'is_featured': True,
        'curriculum': [
            {
                'title': 'Phase 1: Web Foundations & Python Basics',
                'topics': [
                    'HTML5, modern CSS, Git, and developer workflows',
                    'Python programming fundamentals, data structures, and OOP',
                    'Database modeling basics and SQL concepts',
                ],
            },
            {
                'title': 'Phase 2: Backend Engineering with Django',
                'topics': [
                    'Django models, authentication, permissions, and security',
                    'Building REST APIs with Django REST Framework',
                    'Email workflows, file handling, and backend testing',
                ],
            },
            {
                'title': 'Phase 3: Modern Frontend with React & Capstone',
                'topics': [
                    'React components, hooks, routing, and Tailwind CSS',
                    'Connecting React frontend with Django REST APIs',
                    'End-to-end capstone web application & portfolio review',
                ],
            },
        ],
        'learning_outcomes': [
            'Build complete full-stack web applications from scratch',
            'Master the Python → Django → React production stack',
            'Implement secure user roles, dashboards, and REST APIs',
            'Graduate with real-world portfolio projects and career readiness',
        ],
        'prerequisites': [
            'No prior coding background required — starts from fundamentals',
            'Commitment to weekly practical coding exercises and projects',
        ],
    },
]


class Command(BaseCommand):
    help = 'Seed or enrich default CodeBridge Academy courses without overwriting existing fees or admin customizations.'

    def handle(self, *args, **options):
        created_count = 0
        enriched_count = 0
        for item in DEFAULT_COURSES:
            course, created = Course.objects.get_or_create(
                slug=item['slug'],
                defaults=item,
            )
            if created:
                created_count += 1
                continue

            # Backfill only empty catalog metadata fields on existing seeded courses
            changed_fields = []
            if not course.short_description and item['short_description']:
                course.short_description = item['short_description']
                changed_fields.append('short_description')
            if (not course.category or course.category == 'Programming') and item['category'] != 'Programming':
                course.category = item['category']
                changed_fields.append('category')
            if not course.curriculum and item['curriculum']:
                course.curriculum = item['curriculum']
                changed_fields.append('curriculum')
            if not course.learning_outcomes and item['learning_outcomes']:
                course.learning_outcomes = item['learning_outcomes']
                changed_fields.append('learning_outcomes')
            if not course.prerequisites and item['prerequisites']:
                course.prerequisites = item['prerequisites']
                changed_fields.append('prerequisites')
            if item['is_featured'] and not course.is_featured:
                course.is_featured = True
                changed_fields.append('is_featured')
            if changed_fields:
                course.save(update_fields=changed_fields + ['updated_at'])
                enriched_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Course seeding complete ({created_count} created, {enriched_count} enriched, {Course.objects.count()} total).'
            )
        )
