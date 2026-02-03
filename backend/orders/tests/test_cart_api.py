from django.test import TestCase
from rest_framework.test import APIClient
from django.urls import reverse

class CartAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = reverse('orders:cart') if 'orders' in [u.namespace for u in []] else '/api/orders/cart/'

    def test_post_with_pk_field_is_accepted(self):
        payload = {
            'type': 'combo',
            'pk': 123,
            'price': 99.0,
            'name': 'Test Combo'
        }
        resp = self.client.post(self.url, payload, format='json')
        self.assertEqual(resp.status_code, 200)
        self.assertIn('combos', resp.data)
        self.assertTrue(any(str(x['id']) == '123' for x in resp.data.get('combos', [])))

    def test_put_with_itemId_field_is_accepted(self):
        # First add an item
        add_payload = {'type': 'item', 'id': 555, 'price': 10.0, 'name': 'Item X'}
        add_resp = self.client.post(self.url, add_payload, format='json')
        self.assertEqual(add_resp.status_code, 200)

        # Now increment using itemId field instead of id
        put_payload = {'type': 'item', 'itemId': 555, 'action': 'inc'}
        put_resp = self.client.put(self.url, put_payload, format='json')
        self.assertEqual(put_resp.status_code, 200)

        # Ensure qty increased
        items = put_resp.data.get('items', [])
        self.assertTrue(any(int(x['id']) == 555 and x['qty'] >= 2 for x in items))
