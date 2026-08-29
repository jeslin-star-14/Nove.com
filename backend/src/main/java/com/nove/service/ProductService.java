package com.nove.service;

import com.nove.dto.common.FilterDto;
import com.nove.dto.request.CreateProductRequest;
import com.nove.dto.request.UpdateProductRequest;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.ProductDetailResponse;
import com.nove.dto.response.ProductResponse;
import com.nove.entity.Product;
import com.nove.entity.ProductImage;
import com.nove.entity.ProductVariant;
import com.nove.entity.SellerProfile;
import com.nove.entity.SubCategory;
import com.nove.entity.enums.ProductStatus;
import com.nove.exception.BusinessException;
import com.nove.repository.ProductRepository;
import com.nove.repository.SellerProfileRepository;
import com.nove.repository.SubCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final SubCategoryRepository subCategoryRepository;

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> getAllProducts(int page, int size) {
        Page<Product> productPage = productRepository.findAll(PageRequest.of(page, size));

        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();

        return PagedResponse.of(productPage, content);
    }

    @Transactional(readOnly = true)
    public ProductDetailResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Product not found"));
        return convertToDetailResponse(product);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> getPublicProducts(FilterDto filter, org.springframework.data.domain.Pageable pageable) {
        Page<Product> productPage = productRepository.findAll(PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize()
        ));

        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();

        return PagedResponse.of(productPage, content);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> getProductsByCategoryId(Long categoryId, org.springframework.data.domain.Pageable pageable) {
        return getPublicProducts(null, pageable);
    }

    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        return createProduct(null, request, List.of());
    }

    @Transactional
    public ProductResponse updateProduct(Long id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Product not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            product.setName(request.getName());
            product.setSlug(generateUniqueSlug(request.getName(), product.getId()));
        }
        if (request.getDescription() != null) product.setDescription(request.getDescription());
        if (request.getBrand() != null) product.setBrand(request.getBrand());
        if (request.getSubCategoryId() != null) {
            SubCategory subCategory = subCategoryRepository.findById(request.getSubCategoryId())
                    .orElseThrow(() -> new BusinessException("Sub-category not found"));
            product.setSubCategory(subCategory);
        }
        if (request.getPrice() != null) product.setPrice(request.getPrice());
        if (request.getDiscountPrice() != null) product.setDiscountPrice(request.getDiscountPrice());
        if (request.getStockQuantity() != null) product.setStockQuantity(request.getStockQuantity());
        if (request.getWeight() != null) product.setWeight(request.getWeight());

        product = productRepository.save(product);
        return convertToResponse(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new BusinessException("Product not found");
        }
        productRepository.deleteById(id);
    }

    private ProductResponse convertToResponse(Product product) {
        BigDecimal effectiveDiscount = product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice();
        String title = product.getName();
        String categoryName = product.getSubCategory() != null && product.getSubCategory().getCategory() != null
                ? product.getSubCategory().getCategory().getName() : null;

        return ProductResponse.builder()
                .id(product.getId())
                .title(title)
                .name(product.getName())
                .slug(product.getSlug())
                .brand(product.getBrand())
                .sku(product.getSku())
                .description(product.getDescription())
                .thumbnailUrl(product.getImages() != null && !product.getImages().isEmpty() ? product.getImages().getFirst().getImageUrl() : null)
                .price(product.getPrice())
                .discountedPrice(effectiveDiscount)
                .discountPrice(product.getDiscountPrice())
                .status(product.getStatus())
                .stock(product.getStockQuantity())
                .stockQuantity(product.getStockQuantity())
                .inStock(product.getStockQuantity() > 0)
                .averageRating(product.getAverageRating())
                .totalReviews(product.getTotalReviews())
                .totalSold(product.getTotalSold())
                .sellerId(product.getSellerProfile() != null ? product.getSellerProfile().getId() : null)
                .sellerShopName(product.getSellerProfile() != null ? product.getSellerProfile().getShopName() : null)
                .categoryId(product.getSubCategory() != null && product.getSubCategory().getCategory() != null ? product.getSubCategory().getCategory().getId() : null)
                .categoryName(categoryName)
                .subCategoryId(product.getSubCategory() != null ? product.getSubCategory().getId() : null)
                .subCategoryName(product.getSubCategory() != null ? product.getSubCategory().getName() : null)
                .build();
    }

    private ProductDetailResponse convertToDetailResponse(Product product) {
        BigDecimal effectiveDiscount = product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice();
        String categoryName = product.getSubCategory() != null && product.getSubCategory().getCategory() != null
                ? product.getSubCategory().getCategory().getName() : null;

        return ProductDetailResponse.builder()
                .id(product.getId())
                .title(product.getName())
                .name(product.getName())
                .slug(product.getSlug())
                .description(product.getDescription())
                .brand(product.getBrand())
                .sku(product.getSku())
                .price(product.getPrice())
                .discountedPrice(effectiveDiscount)
                .discountPrice(product.getDiscountPrice())
                .stock(product.getStockQuantity())
                .stockQuantity(product.getStockQuantity())
                .averageRating(product.getAverageRating())
                .totalReviews(product.getTotalReviews())
                .totalSold(product.getTotalSold())
                .categoryId(product.getSubCategory() != null && product.getSubCategory().getCategory() != null ? product.getSubCategory().getCategory().getId() : null)
                .categoryName(categoryName)
                .subCategoryId(product.getSubCategory() != null ? product.getSubCategory().getId() : null)
                .subCategoryName(product.getSubCategory() != null ? product.getSubCategory().getName() : null)
                .sellerId(product.getSellerProfile() != null ? product.getSellerProfile().getId() : null)
                .sellerShopName(product.getSellerProfile() != null ? product.getSellerProfile().getShopName() : null)
                .sellerShopSlug(product.getSellerProfile() != null ? product.getSellerProfile().getShopSlug() : null)
                .sellerAverageRating(product.getSellerProfile() != null ? product.getSellerProfile().getAverageRating() : null)
                .status(product.getStatus())
                .createdAt(product.getCreatedAt())
                .images(product.getImages() == null ? List.of() : product.getImages().stream().map(image -> ProductDetailResponse.ProductImageDto.builder()
                        .id(image.getId())
                        .imageUrl(image.getImageUrl())
                        .altText(image.getAltText())
                        .isPrimary(image.isPrimary())
                        .build()).toList())
                .variants(product.getVariants() == null ? List.of() : product.getVariants().stream().map(variant -> ProductDetailResponse.ProductVariantDto.builder()
                        .id(variant.getId())
                        .sku(variant.getSku())
                        .size(variant.getSize())
                        .color(variant.getColor())
                        .additionalPrice(variant.getAdditionalPrice())
                        .stockQuantity(variant.getStockQuantity())
                        .build()).toList())
                .build();
    }

    @Transactional(readOnly = true)
    public ProductDetailResponse getPublicProductById(Long productId) {
        return getProductById(productId);
    }

    @Transactional(readOnly = true)
    public ProductDetailResponse getPublicProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new BusinessException("Product not found"));
        return convertToDetailResponse(product);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> getFeaturedProducts(org.springframework.data.domain.Pageable pageable) {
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

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> getProductsBySellerId(Long sellerId, org.springframework.data.domain.Pageable pageable) {
        Page<Product> productPage = productRepository.findBySellerProfileId(sellerId, pageable);
        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::convertToResponse)
                .toList();
        return PagedResponse.of(productPage, content);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> getProductsBySeller(Long sellerId, ProductStatus status, String search, org.springframework.data.domain.Pageable pageable) {
        Long sellerProfileId = getSellerProfileForUser(sellerId).getId();
        Page<Product> productPage = productRepository.findBySellerProfileId(sellerProfileId, pageable);
        List<Product> filtered = productPage.getContent().stream()
                .filter(product -> status == null || product.getStatus() == status)
                .filter(product -> search == null || search.isBlank() || product.getName().toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT)))
                .toList();

        return PagedResponse.of(productPage, filtered.stream().map(this::convertToResponse).toList());
    }

    @Transactional(readOnly = true)
    public ProductDetailResponse getSellerProductById(Long sellerId, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException("Product not found"));
        Long sellerProfileId = getSellerProfileForUser(sellerId).getId();
        if (!Objects.equals(product.getSellerProfile().getId(), sellerProfileId)) {
            throw new BusinessException("Product not found for this seller");
        }
        return convertToDetailResponse(product);
    }

    @Transactional
    public ProductResponse createProduct(Long sellerId, CreateProductRequest request, java.util.List<org.springframework.web.multipart.MultipartFile> images) {
        if (request == null) {
            throw new BusinessException("Product payload is required");
        }
        if (request.getSubCategoryId() == null) {
            throw new BusinessException("Sub-category is required");
        }
        if (request.getName() == null || request.getName().isBlank()) {
            throw new BusinessException("Product name is required");
        }
        if (request.getPrice() == null || request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Price must be greater than zero");
        }

        SellerProfile sellerProfile = sellerId == null ? null : getSellerProfileForUser(sellerId);
        if (sellerProfile == null) {
            throw new BusinessException("Seller not found");
        }

        SubCategory subCategory = subCategoryRepository.findById(request.getSubCategoryId())
                .orElseThrow(() -> new BusinessException("Sub-category not found"));

        String baseSlug = generateSlug(request.getName());
        String finalSlug = generateUniqueSlug(baseSlug, null);
        String finalSku = request.getSku() != null && !request.getSku().isBlank()
                ? request.getSku()
                : "NOVE-" + sellerId + "-" + System.currentTimeMillis();

        if (productRepository.existsBySku(finalSku)) {
            throw new BusinessException("SKU already in use");
        }

        Product product = Product.builder()
                .sellerProfile(sellerProfile)
                .subCategory(subCategory)
                .name(request.getName())
                .slug(finalSlug)
                .description(request.getDescription())
                .brand(request.getBrand())
                .sku(finalSku)
                .price(request.getPrice())
                .discountPrice(request.getDiscountPrice() != null ? request.getDiscountPrice() : request.getPrice())
                .stockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0)
                .weight(request.getWeight())
                .status(ProductStatus.DRAFT)
                .images(new ArrayList<>())
                .variants(new ArrayList<>())
                .build();

        if (request.getVariants() != null && !request.getVariants().isEmpty()) {
            Product finalProduct = product;
            List<ProductVariant> variantList = request.getVariants().stream().map(v -> {
                String variantSku = finalSku + "-V" + System.nanoTime();
                ProductVariant variant = ProductVariant.builder()
                        .product(finalProduct)
                        .sku(variantSku)
                        .size(v.getSize())
                        .color(v.getColor())
                        .additionalPrice(v.getAdditionalPrice() != null ? v.getAdditionalPrice() : BigDecimal.ZERO)
                        .stockQuantity(v.getStockQuantity() != null ? v.getStockQuantity() : 0)
                        .build();
                return variant;
            }).collect(Collectors.toList());
            product.setVariants(variantList);
            product.setStockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0);
        }

        if (images != null && !images.isEmpty()) {
            List<ProductImage> imageList = new ArrayList<>();
            for (int i = 0; i < images.size(); i++) {
                org.springframework.web.multipart.MultipartFile file = images.get(i);
                if (file != null && !file.isEmpty()) {
                    imageList.add(ProductImage.builder()
                            .product(product)
                            .imageUrl("/uploads/" + file.getOriginalFilename())
                            .displayOrder(i)
                            .isPrimary(i == 0)
                            .build());
                }
            }
            product.setImages(imageList);
        }

        product = productRepository.save(product);
        return convertToResponse(product);
    }

    public ProductResponse updateProduct(Long sellerId, Long productId, UpdateProductRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException("Product not found"));
        Long sellerProfileId = getSellerProfileForUser(sellerId).getId();
        if (!Objects.equals(product.getSellerProfile().getId(), sellerProfileId)) {
            throw new BusinessException("Product not found for this seller");
        }
        return updateProduct(productId, request);
    }

    public ProductResponse updateProductStatus(Long sellerId, Long productId, ProductStatus status) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException("Product not found"));
        Long sellerProfileId = getSellerProfileForUser(sellerId).getId();
        if (!Objects.equals(product.getSellerProfile().getId(), sellerProfileId)) {
            throw new BusinessException("Product not found for this seller");
        }
        product.setStatus(status);
        return convertToResponse(productRepository.save(product));
    }

    public ProductResponse updateStock(Long sellerId, Long productId, Long variantId, Integer quantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException("Product not found"));
        Long sellerProfileId = getSellerProfileForUser(sellerId).getId();
        if (!Objects.equals(product.getSellerProfile().getId(), sellerProfileId)) {
            throw new BusinessException("Product not found for this seller");
        }
        if (quantity != null && quantity >= 0) {
            product.setStockQuantity(quantity);
            productRepository.save(product);
        }
        return convertToResponse(product);
    }

    public ProductResponse addProductImages(Long sellerId, Long productId, java.util.List<org.springframework.web.multipart.MultipartFile> images) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException("Product not found"));
        Long sellerProfileId = getSellerProfileForUser(sellerId).getId();
        if (!Objects.equals(product.getSellerProfile().getId(), sellerProfileId)) {
            throw new BusinessException("Product not found for this seller");
        }
        if (images == null || images.isEmpty()) {
            return convertToResponse(product);
        }
        List<ProductImage> existing = product.getImages() == null ? new ArrayList<>() : product.getImages();
        int startIndex = existing.size();
        for (int i = 0; i < images.size(); i++) {
            var file = images.get(i);
            if (file != null && !file.isEmpty()) {
                existing.add(ProductImage.builder().product(product).imageUrl("/uploads/" + file.getOriginalFilename()).displayOrder(startIndex + i).isPrimary(startIndex == 0 && i == 0).build());
            }
        }
        product.setImages(existing);
        return convertToResponse(productRepository.save(product));
    }

    public void deleteProductImage(Long sellerId, Long productId, Long imageId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException("Product not found"));
        Long sellerProfileId = getSellerProfileForUser(sellerId).getId();
        if (!Objects.equals(product.getSellerProfile().getId(), sellerProfileId)) {
            throw new BusinessException("Product not found for this seller");
        }
        if (product.getImages() == null) {
            return;
        }
        product.getImages().removeIf(image -> Objects.equals(image.getId(), imageId));
        productRepository.save(product);
    }

    private SellerProfile getSellerProfileForUser(Long userId) {
        return sellerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new BusinessException("Seller not found"));
    }

    private String generateSlug(String input) {
        String slug = input.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        return slug.isBlank() ? "product" : slug;
    }

    private String generateUniqueSlug(String name, Long excludeProductId) {
        String baseSlug = generateSlug(name);
        String candidate = baseSlug;
        int counter = 1;

        if (excludeProductId != null) {
            String existing = productRepository.findById(excludeProductId).map(Product::getSlug).orElse(null);
            if (existing != null && existing.equals(candidate)) {
                return existing;
            }
        }

        while (productRepository.existsBySlug(candidate) && (excludeProductId == null || !Objects.equals(productRepository.findById(excludeProductId).map(Product::getSlug).orElse(null), candidate))) {
            candidate = baseSlug + "-" + counter++;
        }

        if (candidate.isBlank()) {
            candidate = "product";
        }
        if (productRepository.existsBySlug(candidate) && excludeProductId == null) {
            candidate = baseSlug + "-" + System.currentTimeMillis();
        }
        return candidate;
    }
}
