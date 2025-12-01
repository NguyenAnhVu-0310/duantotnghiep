<?php

namespace App\Services;

use App\Models\Product_variants;
use Illuminate\Support\Collection;

class CartService
{
    private const CART_KEY = 'shopping_cart';

    /**
     * Lấy giỏ hàng từ session với đầy đủ thông tin
     */
    public function getCart(): Collection
    {
        $cart = session()->get(self::CART_KEY, []);
        
        // Nếu giỏ hàng trống, trả về collection rỗng
        if (empty($cart)) {
            return collect([]);
        }

        // Load lại thông tin từ database để đảm bảo data mới nhất
        return collect($cart)->map(function ($item, $variantId) {
            // Lấy thông tin biến thể từ DB
            $variant = Product_variants::with(['product', 'ram', 'storage'])
                ->find($variantId);

            // Nếu variant không tồn tại, bỏ qua
            if (!$variant) {
                return null;
            }

            // Merge data từ session với data mới từ DB
            return [
                'variant_id' => (int)$variantId,
                'product_id' => $variant->product_id,
                'product_name' => $variant->product->name,
                'model_name' => $variant->model_name,
                'sku' => $variant->sku,
                'price' => (float)$variant->price,
                'quantity' => $item['quantity'] ?? 1,
                'ram_id' => $variant->ram_id,
                'ram_name' => $variant->ram->name ?? null,
                'ram_value' => $variant->ram->value ?? null,
                'storage_id' => $variant->storage_id,
                'storage_name' => $variant->storage->name ?? null,
                'storage_value' => $variant->storage->value ?? null,
                'warranty_months' => $variant->warranty_months,
                'stock' => $variant->stock,
                'image_url' => $variant->product->image_url ?? null,
            ];
        })->filter(); // Loại bỏ các item null (variant đã bị xóa)
    }

    /**
     * Lấy raw cart từ session (không load DB)
     */
    private function getRawCart(): Collection
    {
        $cart = session()->get(self::CART_KEY, []);
        return collect($cart);
    }

    /**
     * Thêm biến thể sản phẩm vào giỏ hàng
     */
    public function addItem($variantId, $quantity = 1): Collection
    {
        $variantId = (string)$variantId;
        $cart = $this->getRawCart();

        // Lấy thông tin biến thể sản phẩm
        $variant = Product_variants::with('product', 'ram', 'storage')->find($variantId);

        if (!$variant) {
            throw new \Exception('Product variant not found');
        }

        // Nếu biến thể đã có trong giỏ, tăng số lượng
        if ($cart->has($variantId)) {
            $cart[$variantId]['quantity'] += $quantity;
        } else {
            // Nếu chưa có, thêm biến thể mới
            $cart[$variantId] = [
                'variant_id' => $variantId,
                'product_id' => $variant->product_id,
                'product_name' => $variant->product->name,
                'model_name' => $variant->model_name,
                'sku' => $variant->sku,
                'price' => (float)$variant->price,
                'quantity' => $quantity,
                'ram_id' => $variant->ram_id,
                'ram_name' => $variant->ram->name ?? null,
                'ram_value' => $variant->ram->value ?? null,
                'storage_id' => $variant->storage_id,
                'storage_name' => $variant->storage->name ?? null,
                'storage_value' => $variant->storage->value ?? null,
                'warranty_months' => $variant->warranty_months,
                'stock' => $variant->stock,
            ];
        }

        // Lưu vào session
        session()->put(self::CART_KEY, $cart->toArray());

        return $this->getCart();
    }

    /**
     * Cập nhật số lượng biến thể sản phẩm
     */
    public function updateQuantity($variantId, $quantity): Collection
    {
        $variantId = (string)$variantId;
        $cart = $this->getRawCart();

        // Nếu quantity <= 0, xóa biến thể
        if ($quantity <= 0) {
            $cart->forget($variantId);
        } else {
            // Nếu biến thể có trong giỏ, cập nhật số lượng
            if ($cart->has($variantId)) {
                $item = $cart[$variantId];
                $item['quantity'] += 1; // hoặc = 1 tùy logic của bạn
                $cart->put($variantId, $item);
            }
        }

        // Lưu vào session
        session()->put(self::CART_KEY, $cart->toArray());

        return $this->getCart();
    }

    /**
     * Xóa biến thể sản phẩm khỏi giỏ hàng
     */
    public function removeItem($variantId): Collection
    {
        $variantId = (string)$variantId;
        $cart = $this->getRawCart();
        $cart->forget($variantId);

        // Lưu vào session
        session()->put(self::CART_KEY, $cart->toArray());

        return $this->getCart();
    }

    /**
     * Xóa toàn bộ giỏ hàng
     */
    public function clear(): void
    {
        session()->forget(self::CART_KEY);
    }

    /**
     * Lấy tổng số lượng sản phẩm trong giỏ
     */
    public function getTotalItems(): int
    {
        return $this->getCart()->sum('quantity');
    }

    /**
     * Lấy tổng tiền của giỏ hàng
     */
    public function getTotal(): float
    {
        return (float)$this->getCart()->sum(function ($item) {
            return $item['quantity'] * $item['price'];
        });
    }

    /**
     * Kiểm tra giỏ hàng có trống không
     */
    public function isEmpty(): bool
    {
        return $this->getCart()->isEmpty();
    }

    /**
     * Kiểm tra biến thể có trong giỏ không
     */
    public function hasItem($variantId): bool
    {
        $variantId = (string)$variantId;
        return $this->getRawCart()->has($variantId);
    }

    /**
     * Lấy số lượng của biến thể trong giỏ
     */
    public function getItemQuantity($variantId): int
    {
        $variantId = (string)$variantId;
        return $this->getRawCart()->get($variantId, [])['quantity'] ?? 0;
    }
}