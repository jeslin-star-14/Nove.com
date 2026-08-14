package com.nove.service;

import com.nove.dto.common.PagedResponse;
import com.nove.dto.request.CreateProductRequest;
import com.nove.dto.request.UpdateProductRequest;
import com.nove.dto.response.ProductDetailResponse;
import com.nove.dto.response.ProductResponse;
import com.nove.entity.Product;
import com.nove.exception.BusinessException;
import com.nove.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public PagedResponse<ProductResponse> getAllProducts(int page, int size) {
        Page<Product> productPage = productRepository.findAll(PageRequest.of(page, size));
        
        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();

        return new PagedResponse<>(
                content,
                productPage.getNumber(),
                productPage.getSize(),
                productPage.getTotalElements(),
                productPage.getTotalPages(),
                productPage.isLast()
        );
    }

    public ProductDetailResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Product not found"));
        return convertToDetailResponse(product);
    }

    public ProductResponse createProduct(CreateProductRequest request) {
        throw new BusinessException("Product creation not yet implemented");
    }

    public ProductResponse updateProduct(Long id, UpdateProductRequest request) {
        throw new BusinessException("Product update not yet implemented");
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    private ProductResponse convertToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .price(product.getPrice())
                .discountPrice(product.getDiscountPrice())
                .averageRating(product.getAverageRating())
                .totalReviews(product.getTotalReviews())
                .build();
    }

    private ProductDetailResponse convertToDetailResponse(Product product) {
        return ProductDetailResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .description(product.getDescription())
                .price(product.getPrice())
                .discountPrice(product.getDiscountPrice())
                .stockQuantity(product.getStockQuantity())
                .averageRating(product.getAverageRating())
                .totalReviews(product.getTotalReviews())
                .build();
    }
}
