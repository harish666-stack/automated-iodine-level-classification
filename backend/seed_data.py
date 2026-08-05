import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import UserProfile, PredictionRecord

def seed():
    users_data = [
        {'username': 'admin', 'email': 'admin@iodine.ai', 'password': 'admin123', 'role': 'admin', 'is_staff': True, 'is_superuser': True},
        {'username': 'researcher', 'email': 'researcher@iodine.ai', 'password': 'research123', 'role': 'researcher', 'is_staff': False, 'is_superuser': False},
        {'username': 'user1', 'email': 'user1@iodine.ai', 'password': 'user123', 'role': 'user', 'is_staff': False, 'is_superuser': False},
    ]

    for item in users_data:
        user, created = User.objects.get_or_create(username=item['username'], defaults={
            'email': item['email'],
            'is_staff': item['is_staff'],
            'is_superuser': item['is_superuser']
        })
        if created:
            user.set_password(item['password'])
            user.save()
            print(f"Created user: {user.username}")

        profile, prof_created = UserProfile.objects.get_or_create(user=user, defaults={'role': item['role']})
        if not prof_created and profile.role != item['role']:
            profile.role = item['role']
            profile.save()

    print("Users seeded successfully!")

if __name__ == '__main__':
    seed()
