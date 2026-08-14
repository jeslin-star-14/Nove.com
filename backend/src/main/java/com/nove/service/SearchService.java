package com.nove.service;

import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.ProductResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SearchService {

    private final ProductService productService;

    public PagedResponse<ProductResponse> searchProducts(String query, int page, int size) {
        // TODO: Implement full-text search
        return productService.getAllProducts(page, size);
    }

    public PagedResponse<ProductResponse> filterProducts(
            String category,
            String minPrice,
            String maxPrice,
            String sortBy,
            int page,
            int size) {
        // TODO: Implement filtering logic
        return productService.getAllProducts(page, size);
    }

    public List<String> getSuggestions(String query) {
        return List.of();
    }
}
