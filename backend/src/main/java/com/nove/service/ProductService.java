package com.nove.service;

import com.nove.dto.response.PagedResponse;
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

        return PagedResponse.of(productPage, content);
    }

    public ProductDetailResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Product not found"));
        return convertToDetailResponse(product);
    }

    public PagedResponse<ProductResponse> getPublicProducts(com.nove.dto.common.FilterDto filter, org.springframework.data.domain.Pageable pageable) {
        // TODO: Implement filtering logic
        Page<Product> productPage = productRepository.findAll(PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize()
        ));
        
        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();

        return PagedResponse.of(productPage, content);
    }

    public PagedResponse<ProductResponse> getProductsByCategoryId(Long categoryId, org.springframework.data.domain.Pageable pageable) {
        // TODO: Implement category filtering
        return getPublicProducts(null, pageable);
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

    public ProductDetailResponse getPublicProductById(Long productId) {
        return getProductById(productId);
    }

    public ProductDetailResponse getPublicProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new BusinessException("Product not found"));
        return convertToDetailResponse(product);
    }

    public PagedResponse<ProductResponse> getFeaturedProducts(org.springframework.data.domain.Pageable pageable) {
        // TODO: Implement featured products logic
        Page<Product> productPage = productRepository.findAll(PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize()
        ));
        
        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();

        return PagedResponse.of(productPage, content);
    }

    public PagedResponse<ProductResponse> getRelatedProducts(Long productId, int limit) {
        return PagedResponse.of(Page.empty(), List.of());
    }

    public PagedResponse<ProductResponse> getProductsBySellerId(Long sellerId, org.springframework.data.domain.Pageable pageable) {
        Page<Product> productPage = productRepository.findBySellerProfileId(sellerId, pageable);
        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();
        return PagedResponse.of(productPage, content);
    }

    public PagedResponse<Object> getProductsBySeller(Long sellerId, com.nove.entity.enums.ProductStatus status, String search, org.springframework.data.domain.Pageable pageable) {
        // TODO: Implement filtering by status and search
        return PagedResponse.of(org.springframework.data.domain.Page.empty(), List.of());
    }

    public ProductDetailResponse getSellerProductById(Long sellerId, Long productId) {
        return getProductById(productId);
    }

    public ProductResponse createProduct(Long sellerId, CreateProductRequest request, java.util.List<org.springframework.web.multipart.MultipartFile> images) {
        return createProduct(request);
    }

    public ProductResponse updateProduct(Long sellerId, Long productId, UpdateProductRequest request) {
        return updateProduct(productId, request);
    }

    public ProductResponse updateProductStatus(Long sellerId, Long productId, com.nove.entity.enums.ProductStatus status) {
        throw new RuntimeException("Update product status not yet implemented");
    }

    public ProductResponse updateStock(Long sellerId, Long productId, Long variantId, Integer quantity) {
        throw new RuntimeException("Update stock not yet implemented");
    }

    public ProductResponse addProductImages(Long sellerId, Long productId, java.util.List<org.springframework.web.multipart.MultipartFile> images) {
        throw new RuntimeException("Add product images not yet implemented");
    }

    public void deleteProductImage(Long sellerId, Long productId, Long imageId) {
        // TODO: Implement delete product image
    }
}
