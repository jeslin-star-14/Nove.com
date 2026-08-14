package com.nove.service;

import com.nove.dto.request.CartItemRequest;
import com.nove.dto.response.CartResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CartService {

    public CartResponse getMyCart() {
        return new CartResponse();
    }

    public CartResponse addItem(CartItemRequest request) {
        return new CartResponse();
    }

    public CartResponse updateItem(Long itemId, CartItemRequest request) {
        return new CartResponse();
    }

    public void removeItem(Long itemId) {
    }

    public void clearCart() {
    }
}
