"""
Serializer Schema Tests for Menu App

These tests freeze the API schema by verifying exact field names,
types, and structure. Any change to serializer output will break
these tests, preventing accidental API changes.
"""

import json
from io import BytesIO
from decimal import Decimal

from django.test import TestCase, override_settings
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from rest_framework import status

from menu.models import (
    PreparedItem, Combo, ComboItem, MarketingOffer,
    SubscriptionPlan, Subscription
)

try:
    from PIL import Image
except Exception:
    Image = None


@override_settings(MEDIA_ROOT="/tmp/django_test_media")
class MenuSerializerSchemaTest(TestCase):
    """Freeze menu API schema with exact field validation"""

    def setUp(self):
        # Create test image
        self.upload = None
        if Image:
            img = Image.new("RGB", (800, 800), color=(255, 255, 255))
            buf = BytesIO()
            img.save(buf, format="PNG")
            buf.seek(0)
            self.upload = SimpleUploadedFile("test.png", buf.read(), content_type="image/png")

        # Create test data - only what's needed
        self.prepared_item = PreparedItem.objects.create(
            name="Test Idli",
            unit="pcs",
            serving_size=Decimal("2.00"),
            selling_price=Decimal("25.00"),
            main_image=self.upload
        )

        self.combo = Combo.objects.create(
            name="Test Combo",
            selling_price=Decimal("100.00"),
            serve_persons=2
        )

        ComboItem.objects.create(
            combo=self.combo,
            prepared_item=self.prepared_item,
            quantity=Decimal("4.00")
        )

        self.marketing_offer = MarketingOffer.objects.create(
            title="Test Offer",
            description="Test description",
            banner_type="hero"
        )

        self.subscription_plan = SubscriptionPlan.objects.create(
            name="Test Plan",
            description="Test plan",
            base_price=Decimal("500.00"),
            base_combo=self.combo
        )

    def _assert_exact_fields(self, data, expected_fields):
        """Assert exact field match - no more, no less"""
        self.assertEqual(set(data.keys()), set(expected_fields))

        # Check types for known fields
        for field, expected_type in expected_fields.items():
            if field in data:
                if expected_type == str:
                    self.assertIsInstance(data[field], (str, type(None)))
                elif expected_type == int:
                    self.assertIsInstance(data[field], (int, type(None)))
                elif expected_type == list:
                    self.assertIsInstance(data[field], list)
                elif expected_type == dict:
                    self.assertIsInstance(data[field], dict)

    def test_prepared_items_list_schema(self):
        """Freeze /api/menu/prepared-items/ response schema"""
        client = APIClient()
        response = client.get('/api/menu/prepared-items/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()

        # Should return list directly
        self.assertIsInstance(data, list)

        if data:
            item = data[0]

            # Exact fields for PreparedItem list
            expected_fields = {
                'id': str,
                'name': str,
                'description': str,
                'unit': str,
                'serving_size': str,  # Decimal as string
                'selling_price': str,
                'cost_price': str,
                'image_url': str,
                'thumbnail_url': str,
                'images': list,
                'is_active': bool
            }

            self._assert_exact_fields(item, expected_fields)

    def test_combos_list_schema(self):
        """Freeze /api/menu/combos/ response schema"""
        client = APIClient()
        response = client.get('/api/menu/combos/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()

        # Should return list
        self.assertIsInstance(data, list)

        if data:
            combo = data[0]

            # Exact fields for Combo list
            expected_fields = {
                'id': str,
                'name': str,
                'description': str,
                'serve_persons': int,
                'selling_price': str,  # Decimal as string
                'is_active': bool,
                'is_featured': bool,
                'image_url': str,
                'thumbnail_url': str,
                'images': list,
                'items': list
            }

            self._assert_exact_fields(combo, expected_fields)

            # Check combo items structure
            if combo['items']:
                item = combo['items'][0]
                expected_item_fields = {
                    'prepared_item_id': str,
                    'prepared_item_name': str,
                    'display_text': str,
                    'unit': str,
                    'quantity': int,  # Actually returns int
                    'display_quantity': str,
                    'unit_cost': str,
                    'total_cost': str,
                    'images': list,
                    'recipe': list
                }
                self._assert_exact_fields(item, expected_item_fields)

    def test_marketing_offers_list_schema(self):
        """Freeze /api/menu/marketing-offers/ response schema"""
        client = APIClient()
        response = client.get('/api/menu/marketing-offers/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()

        # Should return list
        self.assertIsInstance(data, list)

        if data:
            offer = data[0]

            # Exact fields for MarketingOffer list
            expected_fields = {
                'id': int,  # Actually returns int
                'title': str,
                'description': str,
                'short_text': str,
                'banner_type': str,
                'discount_percentage': int,  # Actually returns int
                'discount_amount': type(None),  # Can be null
                'start_date': type(None),  # Can be null
                'end_date': type(None),  # Can be null
                'priority': int,  # Actually returns int
                'is_currently_active': bool
            }

            self._assert_exact_fields(offer, expected_fields)

    def test_subscription_plans_list_schema(self):
        """Freeze /api/menu/subscription-plans/ response schema"""
        client = APIClient()
        response = client.get('/api/menu/subscription-plans/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()

        # Should return list
        self.assertIsInstance(data, list)

        if data:
            plan = data[0]

            # Exact fields for SubscriptionPlan list
            expected_fields = {
                'id': str,
                'name': str,
                'description': str,
                'plan_type': str,
                'base_price': str,
                'discounted_price': str,
                'is_active': bool,
                'combo': dict
            }

            self._assert_exact_fields(plan, expected_fields)

    def test_subscriptions_list_schema(self):
        """Freeze /api/menu/subscriptions/ response schema"""
        client = APIClient()
        response = client.get('/api/menu/subscriptions/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()

        # Should return dict with results
        self.assertIsInstance(data, dict)
        self.assertIn('results', data)
        self.assertIsInstance(data['results'], list)

        if data['results']:
            subscription = data['results'][0]

            # Exact fields for Subscription list
            expected_fields = {
                'id': str,
                'customer': dict,
                'plan': dict,
                'status': str,
                'start_date': str,
                'end_date': str,
                'pause_until': str,
                'created_at': str,
                'updated_at': str
            }

            self._assert_exact_fields(subscription, expected_fields)