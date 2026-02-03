# cart/services.py
class CartService:
    @staticmethod
    def empty():
        return {
            "items": [],
            "combos": [],
            "snacks": [],
            "itemCount": 0,
            "total": 0,
        }

    @staticmethod
    def add(cart, payload):
        bucket = f"{payload['type']}s"

        for x in cart[bucket]:
            if x["id"] == payload["id"]:
                x["qty"] += 1
                cart["itemCount"] += 1
                cart["total"] += payload["price"]
                return cart

        cart[bucket].append({**payload, "qty": 1})
        cart["itemCount"] += 1
        cart["total"] += payload["price"]
        return cart

    @staticmethod
    def update(cart, type_, id_, action):
        bucket = f"{type_}s"
        for x in cart[bucket]:
            if x["id"] == id_:
                if action == "inc":
                    x["qty"] += 1
                    cart["itemCount"] += 1
                    cart["total"] += x["price"]
                elif action == "dec":
                    x["qty"] -= 1
                    cart["itemCount"] -= 1
                    cart["total"] -= x["price"]
                    if x["qty"] <= 0:
                        cart[bucket].remove(x)
                return cart
        return cart

    @staticmethod
    def remove(cart, type_, id_):
        bucket = f"{type_}s"
        for x in cart[bucket]:
            if x["id"] == id_:
                cart["itemCount"] -= x["qty"]
                cart["total"] -= x["qty"] * x["price"]
                cart[bucket].remove(x)
                return cart
        return cart