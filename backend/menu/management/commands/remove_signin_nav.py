from django.core.management.base import BaseCommand
from menu.models import NavItem


class Command(BaseCommand):
    help = 'Remove Sign In navigation items (auth handled in frontend component only)'

    def handle(self, *args, **options):
        # Find and remove any "Sign In" or "Login" items
        signin_items = NavItem.objects.filter(name__in=["Sign In", "Login", "signin"])
        
        if signin_items.exists():
            count = signin_items.count()
            signin_items.delete()
            self.stdout.write(
                self.style.SUCCESS(f'Successfully removed {count} Sign In navigation item(s)')
            )
        else:
            self.stdout.write(
                self.style.WARNING('No Sign In navigation items found to remove')
            )
