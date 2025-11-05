import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  return (
    <Card
      className="overflow-hidden hover-elevate transition-all duration-300"
      data-testid={`card-product-${product.id}`}
    >
      <div className="aspect-square relative overflow-hidden bg-muted">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Badge variant="destructive" className="text-sm">
              SOLD OUT
            </Badge>
          </div>
        )}
      </div>
      <div className="p-6">
        <div className="mb-2">
          <Badge variant="outline" className="text-xs">
            {product.edition}
          </Badge>
        </div>
        <h4
          className="text-xl font-bold text-foreground mb-2 line-clamp-1"
          data-testid={`text-product-name-${product.id}`}
        >
          {product.name}
        </h4>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between mb-4">
          <span
            className="text-2xl font-bold text-foreground"
            data-testid={`text-product-price-${product.id}`}
          >
            ${product.price}
          </span>
          {isLowStock && !isOutOfStock && (
            <Badge variant="destructive" className="text-xs">
              Only {product.stock} left
            </Badge>
          )}
        </div>
        <Button
          className="w-full"
          onClick={() => onAddToCart(product)}
          disabled={isOutOfStock}
          data-testid={`button-add-to-cart-${product.id}`}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
    </Card>
  );
}
