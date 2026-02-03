from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

@method_decorator(csrf_exempt, name='dispatch')
class CartView(APIView):
    def _cart(self, request):
        return request.session.get("cart", {
            "items": [],
            "combos": [],
            "snacks": [],
            "itemCount": 0,
            "total": 0,
        })

    def _recalculate_totals(self, cart):
        """Recalculate itemCount and total to ensure accuracy"""
        itemCount = sum(x.get("qty", 1) for x in cart.get("items", [])) + \
                   sum(x.get("qty", 1) for x in cart.get("combos", [])) + \
                   sum(x.get("qty", 1) for x in cart.get("snacks", []))
        
        total = sum(x.get("price", 0) * x.get("qty", 1) for x in cart.get("items", [])) + \
               sum(x.get("price", 0) * x.get("qty", 1) for x in cart.get("combos", [])) + \
               sum(x.get("price", 0) * x.get("qty", 1) for x in cart.get("snacks", []))
        
        cart["itemCount"] = itemCount
        cart["total"] = round(total, 2)
        return cart

    def get(self, request):
        return Response(self._cart(request))

    def post(self, request):
        cart = self._cart(request)
        data = request.data

        # If request.data is empty, try to parse raw body to help diagnose malformed requests
        if not data:
            try:
                import json
                raw = request.body.decode('utf-8') if request.body else ''
                print(f"POST /cart/ raw body: {raw}")
                data = json.loads(raw) if raw else {}
            except Exception as e:
                print(f"POST /cart/ failed parsing raw body: {e}")
                data = {}

        print(f"POST /cart/ received: {data}")  # Debug log

        # Accept multiple possible keys for type and id to be forgiving of client differences
        item_type = data.get('type') or data.get('item_type')
        # Try several keys for id
        item_id = data.get('id') or data.get('pk') or data.get('ID') or data.get('itemId') or data.get('item_id') or data.get('product_id')
        price = data.get('price')

        print(f"Extracted - type: {item_type}, id: {item_id}, price: {price}")  # Debug log

        if not item_type:
            return Response(
                {"error": "type field is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if item_type not in ['item', 'combo', 'snack']:
            return Response(
                {"error": f"Invalid type: {item_type}. Must be 'item', 'combo', or 'snack'"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if item_id in (None, ""):
            return Response(
                {"error": "id field is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if price is None or price <= 0:
            return Response(
                {"error": f"Invalid price: {price}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        bucket = f"{item_type}s"

        # Check if item already exists (convert IDs to strings for comparison)
        item_id_str = str(item_id)
        found = False
        for x in cart[bucket]:
            if str(x["id"]) == item_id_str:
                x["qty"] += 1
                found = True
                break
        
        # If not found, add new item
        if not found:
            cart[bucket].append({
                "id": item_id,  # Keep original ID
                "type": item_type,
                "name": data.get("name", ""),
                "price": float(price),
                "image": data.get("image", ""),
                "qty": 1
            })

        # Recalculate totals
        cart = self._recalculate_totals(cart)

        request.session["cart"] = cart
        request.session.modified = True

        return Response(cart, status=status.HTTP_200_OK)

    def put(self, request):
        cart = self._cart(request)
        data = request.data

        # If request.data is empty, attempt to parse raw JSON body for diagnostic
        if not data:
            try:
                import json
                raw = request.body.decode('utf-8') if request.body else ''
                print(f"PUT /cart/ raw body: {raw}")
                data = json.loads(raw) if raw else {}
            except Exception as e:
                print(f"PUT /cart/ failed parsing raw body: {e}")
                data = {}

        # Accept multiple possible keys
        item_type = data.get('type') or data.get('item_type')
        item_id = data.get('id') or data.get('pk') or data.get('ID') or data.get('itemId') or data.get('item_id') or data.get('product_id')
        action = data.get('action')

        print(f"PUT /cart/ - type: {item_type}, id: {item_id}, action: {action}")
        print(f"PUT /cart/ - Current cart: {cart}")
        
        if not item_type or item_id in (None, "") or not action:
            return Response(
                {"error": "type, id, and action are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        bucket = f"{item_type}s"
        
        if bucket not in cart:
            return Response(
                {"error": f"Invalid type: {item_type}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert ID to string for comparison
        item_id_str = str(item_id)
        print(f"PUT /cart/ - Looking for item_id_str: {item_id_str} in bucket: {bucket}")
        print(f"PUT /cart/ - Items in bucket: {cart[bucket]}")
        
        found = False
        for x in cart[bucket]:
            if str(x["id"]) == item_id_str:
                print(f"PUT /cart/ - Found matching item: {x}")
                if action == "inc":
                    x["qty"] += 1
                elif action == "dec":
                    if x["qty"] > 1:
                        x["qty"] -= 1
                    else:
                        # Remove item if quantity becomes 0
                        cart[bucket].remove(x)
                found = True
                break
        
        if not found:
            print(f"PUT /cart/ - Item not found! Looking for ID {item_id_str}")
            return Response(
                {"error": f"Item with id {item_id} not found in cart"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Recalculate totals
        cart = self._recalculate_totals(cart)

        request.session["cart"] = cart
        request.session.modified = True

        return Response(cart, status=status.HTTP_200_OK)

    def delete(self, request):
        cart = self._cart(request)
        data = request.data

        item_type = data.get('type')
        item_id = data.get('id')
        
        if not item_type or item_id is None:
            return Response(
                {"error": "type and id are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        bucket = f"{item_type}s"
        
        if bucket not in cart:
            return Response(
                {"error": f"Invalid type: {item_type}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert ID to string for comparison
        item_id_str = str(item_id)
        for x in cart[bucket]:
            if str(x["id"]) == item_id_str:
                cart[bucket].remove(x)
                break

        # Recalculate totals
        cart = self._recalculate_totals(cart)

        request.session["cart"] = cart
        request.session.modified = True

        return Response(cart, status=status.HTTP_200_OK)
