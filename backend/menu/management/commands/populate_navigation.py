from django.core.management.base import BaseCommand
from menu.models import NavGroup, NavItem


class Command(BaseCommand):
    help = 'Populate default navigation items'

    def handle(self, *args, **options):
        # Clear existing
        NavItem.objects.all().delete()
        NavGroup.objects.all().delete()

        # Create groups
        primary_group = NavGroup.objects.create(
            name="Primary",
            display_order=1,
            is_active=True
        )
        secondary_group = NavGroup.objects.create(
            name="Secondary",
            display_order=2,
            is_active=True
        )
        user_group = NavGroup.objects.create(
            name="User",
            display_order=3,
            is_active=True
        )
        utility_group = NavGroup.objects.create(
            name="Utility",
            display_order=4,
            is_active=True
        )

        # Primary (Product-First)
        NavItem.objects.create(
            name="Combos",
            url="/",
            icon="🍽️",
            group=primary_group,
            display_order=1,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )
        NavItem.objects.create(
            name="Our Kitchen",
            url="/items",
            icon="🥘",
            group=primary_group,
            display_order=2,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )
        NavItem.objects.create(
            name="Extras",
            url="/snacks",
            icon="🍪",
            group=primary_group,
            display_order=3,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )
        NavItem.objects.create(
            name="Today's Menu",
            url="/today",
            icon="📅",
            group=primary_group,
            display_order=4,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )

        # Secondary (Trust & Context)
        NavItem.objects.create(
            name="How it Works",
            url="/how-it-works",
            icon="⚙️",
            group=secondary_group,
            display_order=1,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=False,
        )
        NavItem.objects.create(
            name="Quality",
            url="/quality",
            icon="⭐",
            group=secondary_group,
            display_order=2,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=False,
        )
        NavItem.objects.create(
            name="Our Story",
            url="/story",
            icon="📖",
            group=secondary_group,
            display_order=3,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=False,
        )
        NavItem.objects.create(
            name="About",
            url="/about",
            icon="ℹ️",
            group=secondary_group,
            display_order=4,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=False,
        )

        # User Area
        NavItem.objects.create(
            name="Orders",
            url="/orders",
            icon="📦",
            group=user_group,
            display_order=1,
            is_active=True,
            requires_auth=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )
        NavItem.objects.create(
            name="Subscriptions",
            url="/subscription",
            icon="🔁",
            group=user_group,
            display_order=2,
            is_active=True,
            requires_auth=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )
        NavItem.objects.create(
            name="Billing",
            url="/billing",
            icon="💳",
            group=user_group,
            display_order=3,
            is_active=True,
            requires_auth=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )

        # Utility
        NavItem.objects.create(
            name="Cart",
            url="#cart",
            icon="🛒",
            group=utility_group,
            display_order=1,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )
        NavItem.objects.create(
            name="Notifications",
            url="#notifications",
            icon="🔔",
            group=utility_group,
            display_order=2,
            is_active=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )
        NavItem.objects.create(
            name="Profile",
            url="/profile",
            icon="👤",
            group=utility_group,
            display_order=3,
            is_active=True,
            requires_auth=True,
            show_on_desktop=True,
            show_on_mobile=True,
        )

        self.stdout.write(
            self.style.SUCCESS('Successfully populated navigation items')
        )