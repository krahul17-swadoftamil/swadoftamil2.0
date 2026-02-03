from rest_framework.views import APIView
from rest_framework.response import Response
from cart.services import CartService

class CartView(APIView):

    def get_cart(self, request):
        return request.session.get("cart", CartService.empty())

    def save(self, request, cart):
        request.session["cart"] = cart
        request.session.modified = True

    def get(self, request):
        return Response(self.get_cart(request))

    def post(self, request):
        cart = self.get_cart(request)
        cart = CartService.add(cart, request.data)
        self.save(request, cart)
        return Response(cart)

    def put(self, request):
        cart = self.get_cart(request)
        cart = CartService.update(
            cart,
            request.data["type"],
            request.data["id"],
            request.data["action"]
        )
        self.save(request, cart)
        return Response(cart)

    def delete(self, request):
        cart = self.get_cart(request)
        cart = CartService.remove(
            cart,
            request.data["type"],
            request.data["id"]
        )
        self.save(request, cart)
        return Response(cart)