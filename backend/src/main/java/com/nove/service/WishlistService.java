package com.nove.service;

import com.nove.dto.response.ProductResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistService {

    public List<ProductResponse> getMyWishlist() {
        return List.of();
    }

    public void addToWishlist(Long productId) {
    }

    public void removeFromWishlist(Long productId) {
    }
}
