"""
Serializer Schema Tests for Snacks App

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

from snacks.models import Snack, SnackCombo, SnackComboItem

try:
    from PIL import Image
except Exception:
    Image = None


@override_settings(MEDIA_ROOT="/tmp/django_test_media")
class SnacksSerializerSchemaTest(TestCase):
    """Freeze snacks API schema with exact field validation"""

    def setUp(self):
        # Create test image
        self.upload = None
        if Image:
            img = Image.new("RGB", (800, 800), color=(255, 255, 255))
            buf = BytesIO()
            img.save(buf, format="PNG")
            buf.seek(0)
            self.upload = SimpleUploadedFile("test.png", buf.read(), content_type="image/png")

        # Create test data
        self.snack = Snack.objects.create(
            name="Test Chips",
            buying_price=Decimal("10.00"),
            mrp=Decimal("15.00"),
            pack_size="50g",
            image=self.upload,
            region="north",
            category="chips",
            selling_price=Decimal("12.00")
        )

        self.snack_combo = SnackCombo.objects.create(
            name="Test Combo",
            selling_price=Decimal("50.00"),
            image=self.upload
        )

        SnackComboItem.objects.create(
            combo=self.snack_combo,
            snack=self.snack,
            quantity=Decimal("2.00")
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
                elif expected_type == bool:
                    self.assertIsInstance(data[field], bool)

    def test_snacks_list_schema(self):
        """Freeze /api/snacks/snacks/ response schema"""
        client = APIClient()
        response = client.get('/api/snacks/snacks/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()

        # Should return list
        self.assertIsInstance(data, list)

        if data:
            snack = data[0]

            # Exact fields for Snack list
            expected_fields = {
                'id': int,
                'uuid': str,
                'name': str,
                'description': str,
                'category': str,
                'region': str,
                'image_url': str,
                'thumbnail_url': str,
                'weight_label': str,
                'pack_size': str,
                'animated_image': type(None),
                'selling_price': str,
                'mrp': str,
                'stock_qty': int,
                'min_order_qty': int,
                'is_veg': bool,
                'is_spicy': bool,
                'is_featured': bool,
                'is_active': bool,
                'offers': str,
                'is_best_buy': bool,
                'badge_text': str,
                'pairs_with': list,
                'is_available': bool,
                'availability_status': str,
                'profit': float,
                'average_rating': float,
                'review_count': int,
                'expiry_date': type(None)
            }

            self._assert_exact_fields(snack, expected_fields)

    def test_snack_combos_list_schema(self):
        """Freeze /api/snacks/combos/ response schema"""
        client = APIClient()
        response = client.get('/api/snacks/combos/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()

        # Should return list
        self.assertIsInstance(data, list)

        if data:
            combo = data[0]

            # Exact fields for SnackCombo list
            expected_fields = {
                'id': int,
                'uuid': str,
                'code': str,
                'name': str,
                'description': str,
                'image_url': type(None),
                'selling_price': str,
                'is_featured': bool,
                'is_active': bool,
                'is_available': bool,
                'availability_status': str,
                'total_items': int,
                'items': list
            }

            self._assert_exact_fields(combo, expected_fields)

            # Check combo items structure
            if combo['items']:
                item = combo['items'][0]
                expected_item_fields = {
                    'id': int,
                    'name': str,
                    'quantity': int,
                    'unit': str,
                    'display_text': str
                }
                self._assert_exact_fields(item, expected_item_fields)