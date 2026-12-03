<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function __construct(private CartController $cartController) {}

    public function store(Request $request, OrderService $orders): JsonResponse
    {
        $cart = $this->cartController->cartPayload($request);
        if (collect($cart['items'])->isEmpty()) {
            return response()->json([
                'message' => 'Giỏ hàng đang trống.',
                'errors' => ['cart' => ['Giỏ hàng đang trống.']],
            ], 422);
        }

        $customer = $request->validate([
            'customer_name' => [
                'required',
                'string',
                'min:2',
                'max:255',
            ],
            'customer_email' => [
                'required',
                'string',
                'email:rfc',
                'max:255',
            ],
            'customer_phone' => [
                'required',
                'string',
                'regex:/^[0-9+\-\s().]{9,20}$/',
                'max:30',
            ],
            'shipping_address' => [
                'required',
                'string',
                'min:5',
                'max:500',
            ],
            'note' => [
                'nullable',
                'string',
                'max:1000',
            ],
            'idempotency_key' => [
                'nullable',
                'string',
                'max:100',
            ],
            'shipping_method' => [
                'nullable',
                'string',
                Rule::in(['standard', 'express', 'pickup']),
            ],
            'payment_label' => [
                'nullable',
                'string',
                'max:100',
            ],
            'coupon_code' => [
                'nullable',
                'string',
                'max:50',
            ],
            'address' => [
                'nullable',
                'array',
            ],
            'address.label' => ['nullable', 'string', 'max:50'],
            'address.name' => ['nullable', 'string', 'max:255'],
            'address.phone' => ['nullable', 'string', 'max:30'],
            'address.line1' => ['nullable', 'string', 'max:255'],
            'address.line2' => ['nullable', 'string', 'max:255'],
            'address.city' => ['nullable', 'string', 'max:255'],
            'address.state' => ['nullable', 'string', 'max:100'],
            'address.zip' => ['nullable', 'string', 'max:20'],
            'address.country' => ['nullable', 'string', 'max:100'],
        ], [
            // Customer name
            'customer_name.required' => 'Vui lòng nhập họ tên.',
            'customer_name.min' => 'Họ tên phải có ít nhất 2 ký tự.',
            'customer_name.max' => 'Họ tên không được vượt quá 255 ký tự.',

            // Email
            'customer_email.required' => 'Vui lòng nhập email.',
            'customer_email.email' => 'Email không đúng định dạng.',
            'customer_email.max' => 'Email không được vượt quá 255 ký tự.',

            // Phone
            'customer_phone.required' => 'Vui lòng nhập số điện thoại.',
            'customer_phone.regex' => 'Số điện thoại không đúng định dạng.',
            'customer_phone.max' => 'Số điện thoại không được vượt quá 30 ký tự.',

            // Address
            'shipping_address.required' => 'Vui lòng nhập địa chỉ giao hàng.',
            'shipping_address.min' => 'Địa chỉ giao hàng quá ngắn.',
            'shipping_address.max' => 'Địa chỉ giao hàng không được vượt quá 500 ký tự.',

            // Note
            'note.max' => 'Ghi chú không được vượt quá 1000 ký tự.',

            // Idempotency key
            'idempotency_key.max' => 'Idempotency key không hợp lệ.',
        ]);

        $items = collect($cart['items'])->map(fn ($item) => [
            'product_id' => $item['product']['id'],
            'sku_id' => $item['product']['sku_id'],
            'sku_option_ids' => $item['product']['sku_option_ids'] ?? [],
            'quantity' => $item['quantity'],
        ])->all();

        $addressSnapshot = null;
        if (! empty($customer['address'])) {
            $address = $customer['address'];
            $addressSnapshot = [
                'label' => $address['label'] ?? 'Home',
                'name' => $address['name'] ?? $customer['customer_name'],
                'phone' => $address['phone'] ?? $customer['customer_phone'],
                'line1' => $address['line1'] ?? $customer['shipping_address'],
                'line2' => $address['line2'] ?? null,
                'city' => $address['city'] ?? '',
                'state' => $address['state'] ?? '',
                'zip' => $address['zip'] ?? '',
                'country' => $address['country'] ?? '',
            ];
        }

        try {
            $order = $orders->place(
                $request->user(),
                $customer,
                $items,
                $customer['idempotency_key'] ?? $request->header('X-Idempotency-Key'),
                [
                    'shipping_method' => $customer['shipping_method'] ?? 'standard',
                    'payment_label' => $customer['payment_label'] ?? null,
                    'coupon_code' => $customer['coupon_code'] ?? null,
                    'address_snapshot' => $addressSnapshot,
                ]
            );
        } catch (ValidationException $e) {
            throw $e;
        }

        $request->session()->forget('cart');

        return response()->json([
            'message' => 'Đặt hàng thành công.',
            'data' => OrderResource::make($order),
        ], 201);
    }
}
