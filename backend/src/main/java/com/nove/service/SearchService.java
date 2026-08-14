package com.nove.service;

import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.ProductResponse;
import com.nove.dto.response.SellerProfileResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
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

    public PagedResponse<ProductResponse> searchProducts(com.nove.dto.common.FilterDto filter, org.springframework.data.domain.Pageable pageable) {
        // TODO: Implement filtering logic
        return productService.getAllProducts(pageable.getPageNumber(), pageable.getPageSize());
    }

    public PagedResponse<SellerProfileResponse> searchShops(String query, org.springframework.data.domain.Pageable pageable) {
        // TODO: Implement shop search
        return PagedResponse.of(Page.empty(), List.of());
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

    public List<String> getSuggestions(String query, int limit) {
        return List.of();
    }
}
