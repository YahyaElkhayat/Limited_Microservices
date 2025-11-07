import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShoppingCart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product, CartItem } from "@shared/schema";
const heroBanner = "/generated_images/headphones.png";
import { ProductCard } from "@/components/shop/product-card";
import { CartPanel } from "@/components/shop/cart-panel";
import { CheckoutModal } from "@/components/shop/checkout-modal";
import { AuthDialog } from "@/components/shop/auth-dialog";

export default function Shop() {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  const products: Product[] = [
  {
    id: "1",
    name: "Lhoota Headphones",
    description: "Premium limited-edition headphones crafted for crystal sound.",
    price: "199.99",
    stock: 5,
    imageUrl: "/generated_images/headphones.png",
    edition: "Exclusive",
    category: "Audio",
  },
  {
    id: "2",
    name: "Lhoota Sneakers",
    description: "Rare designer sneakers with Moroccan craftsmanship.",
    price: "299.99",
    stock: 3,
    imageUrl: "/generated_images/sneakers.png",
    edition: "Limited",
    category: "Fashion",
  },
  {
    id: "5",
    name: "Lhoota Sunglasses",
    description: "Premium limited-edition Sunglasses crafted for crystal sound.",
    price: "39.99",
    stock: 5,
    imageUrl: "/generated_images/sunglasses.png",
    edition: "Exclusive",
    category: "Audio",
  },
  {
    id: "3",
    name: "Lhoota Keyboard",
    description: "Premium limited-edition keyboard.",
    price: "99.99",
    stock: 10,
    imageUrl: "/generated_images/keayboard.png",
    edition: "Exclusive",
    category: "Audio",
  },
  {
    id: "4",
    name: "Lhoota Smartwatch",
    description: "Premium limited-edition SmartWatch crafted for crystal sound.",
    price: "119.99",
    stock: 15,
    imageUrl: "/generated_images/smartwatch.png",
    edition: "Exclusive",
    category: "Audio",
  },
];
const isLoading = false;

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        );
      }
      return [
        ...prev,
        {
          product: {
            id: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            stock: product.stock,
          },
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity === 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + parseFloat(item.product.price) * item.quantity,
    0
  );

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-background font-shop">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-md" />
              <h1 className="text-xl font-bold text-foreground">LIMITED</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setAuthOpen(true)}
                data-testid="button-auth"
              >
                <User className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCartOpen(true)}
                className="relative"
                data-testid="button-cart"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <Badge
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    data-testid="badge-cart-count"
                  >
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-[60vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBanner}
            alt="Limited Edition Drop"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
        </div>
        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <div className="max-w-2xl">
            <Badge className="mb-4 bg-primary/20 text-primary-foreground backdrop-blur border border-primary/30">
              Limited Stock Available
            </Badge>
            <h2 className="text-5xl sm:text-6xl font-bold text-white mb-4 leading-tight">
              Exclusive Drops
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Premium limited-edition products. Once they're gone, they're gone forever.
            </p>
            <Button
              size="lg"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur"
              onClick={() => {
                document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
              }}
              data-testid="button-shop-now"
            >
              Shop Now
            </Button>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section id="products" className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-2">
              Current Drops
            </h3>
            <p className="text-muted-foreground">
              Limited quantities available. Act fast.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="bg-card border border-card-border rounded-md h-[420px] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products?.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Cart Panel */}
      <CartPanel
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        total={cartTotal}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        total={cartTotal}
        onSuccess={() => {
          setCart([]);
          setCheckoutOpen(false);
        }}
      />

      {/* Auth Dialog */}
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
