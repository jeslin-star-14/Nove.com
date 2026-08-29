package com.nove.service;

import com.nove.dto.request.RegisterRequest;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.request.BlockSellerRequest;
import com.nove.dto.request.RejectSellerRequest;
import com.nove.dto.request.SellerRegisterRequest;
import com.nove.dto.response.SellerDashboardResponse;
import com.nove.dto.response.SellerProfileResponse;
import com.nove.dto.response.SellerSummaryResponse;
import com.nove.entity.SellerProfile;
import com.nove.entity.User;
import com.nove.entity.enums.Role;
import com.nove.entity.enums.SellerStatus;
import com.nove.entity.enums.UserStatus;
import com.nove.exception.BusinessException;
import com.nove.repository.SellerProfileRepository;
import com.nove.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SellerService {

    private final SellerProfileRepository sellerProfileRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public PagedResponse<SellerSummaryResponse> getAllSellers(int page, int size) {
        Page<SellerProfile> sellerPage = sellerProfileRepository.findAll(PageRequest.of(page, size, Sort.by("createdAt").descending()));
        
        List<SellerSummaryResponse> content = sellerPage.getContent().stream()
                .map(this::convertToSummary)
                .toList();

        return PagedResponse.of(sellerPage, content);
    }

    @Transactional(readOnly = true)
    public PagedResponse<SellerSummaryResponse> getAllSellersByStatus(SellerStatus status, org.springframework.data.domain.Pageable pageable) {
        Page<SellerProfile> sellerPage = sellerProfileRepository.findByStatus(status, pageable);
        List<SellerSummaryResponse> content = sellerPage.getContent().stream()
                .map(this::convertToSummary)
                .toList();
        return PagedResponse.of(sellerPage, content);
    }

    @Transactional(readOnly = true)
    public SellerProfileResponse getSellerById(Long sellerId) {
        SellerProfile seller = sellerProfileRepository.findById(sellerId)
                .orElseThrow(() -> new BusinessException("Seller not found"));
        return convertToProfileResponse(seller);
    }

    @Transactional
    public SellerProfileResponse registerSeller(SellerRegisterRequest request) {
        // Check if email already exists
        if (!isEmailAvailable(request.getEmail())) {
            throw new BusinessException("Email is already registered");
        }

        // Create user account with SELLER role
        RegisterRequest userRequest = RegisterRequest.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(request.getPassword())
                .confirmPassword(request.getConfirmPassword())
                .build();

        // Register the user (will be created with CUSTOMER role by default, we'll update it)
        User user = userRepository.findByEmail(request.getEmail())
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .firstName(request.getFirstName())
                            .lastName(request.getLastName())
                            .email(request.getEmail())
                            .phone(request.getPhone())
                            .password(passwordEncoder.encode(request.getPassword()))
                            .role(Role.SELLER)
                            .status(UserStatus.ACTIVE)
                            .emailVerified(false)
                            .build();
                    return userRepository.save(newUser);
                });

        // Create shop slug from shop name
        String shopSlug = request.getShopName()
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        // Ensure unique slug
        String finalSlug = shopSlug;
        int counter = 1;
        while (sellerProfileRepository.findByShopSlug(finalSlug).isPresent()) {
            finalSlug = shopSlug + "-" + counter++;
        }

        // Create seller profile
        SellerProfile sellerProfile = SellerProfile.builder()
                .user(user)
                .shopName(request.getShopName())
                .shopSlug(finalSlug)
                .description(request.getDescription())
                .businessType(request.getBusinessType())
                .taxId(request.getTaxId())
                .status(SellerStatus.PENDING_APPROVAL)
                .build();

        SellerProfile savedProfile = sellerProfileRepository.save(sellerProfile);

        return convertToProfileResponse(savedProfile);
    }

    @Transactional
    public SellerProfileResponse approveSeller(Long sellerId) {
        SellerProfile seller = sellerProfileRepository.findById(sellerId)
            .orElseThrow(() -> new BusinessException("Seller not found"));
        seller.setStatus(SellerStatus.ACTIVE);
        seller.setRejectionReason(null);
        return convertToProfileResponse(sellerProfileRepository.save(seller));
    }

    @Transactional
    public void rejectSeller(Long sellerId, RejectSellerRequest request) {
        SellerProfile seller = sellerProfileRepository.findById(sellerId)
            .orElseThrow(() -> new BusinessException("Seller not found"));
        seller.setStatus(SellerStatus.REJECTED);
        seller.setRejectionReason(request.getReason());
        sellerProfileRepository.save(seller);
    }

    @Transactional
    public SellerProfileResponse blockSeller(Long sellerId, BlockSellerRequest request) {
        throw new BusinessException("Seller blocking not yet implemented");
    }

    @Transactional
    public SellerProfileResponse unblockSeller(Long sellerId) {
        throw new BusinessException("Seller unblocking not yet implemented");
    }

    public SellerDashboardResponse getSellerDashboard() {
        return new SellerDashboardResponse();
    }

    public boolean isEmailAvailable(String email) {
        return !sellerProfileRepository.existsByUserEmail(email);
    }

    public SellerProfileResponse getPublicSellerProfile(Long sellerId) {
        return getSellerById(sellerId);
    }

    public SellerProfileResponse getPublicSellerProfileBySlug(String slug) {
        SellerProfile seller = sellerProfileRepository.findByShopSlug(slug)
                .orElseThrow(() -> new BusinessException("Seller not found"));
        return convertToProfileResponse(seller);
    }

    public SellerProfileResponse uploadBusinessDocuments(Long sellerId, java.util.List<org.springframework.web.multipart.MultipartFile> documents) {
        throw new RuntimeException("Upload business documents not yet implemented");
    }

    public SellerProfileResponse updateBankDetails(Long sellerId, String accountNumber, String ifscCode, String accountHolderName, String bankName) {
        throw new RuntimeException("Update bank details not yet implemented");
    }

    private SellerSummaryResponse convertToSummary(SellerProfile seller) {
        return SellerSummaryResponse.builder()
                .id(seller.getId())
            .shopName(seller.getShopName())
            .fullName(seller.getUser().getFirstName() + " " + seller.getUser().getLastName())
                .businessName(seller.getShopName())
                .email(seller.getUser().getEmail())
                .status(seller.getStatus().name())
                .totalProducts(0)
                .totalSales(0)
                .createdAt(seller.getCreatedAt())
                .build();
    }

    private SellerProfileResponse convertToProfileResponse(SellerProfile seller) {
        return SellerProfileResponse.builder()
                .id(seller.getId())
            .userId(seller.getUser().getId())
                .shopName(seller.getShopName())
            .shopSlug(seller.getShopSlug())
            .description(seller.getDescription())
            .email(seller.getUser().getEmail())
            .phone(seller.getUser().getPhone())
            .businessType(seller.getBusinessType())
            .taxId(seller.getTaxId())
                .status(seller.getStatus())
            .rejectionReason(seller.getRejectionReason())
            .documentUrls(seller.getDocumentUrls())
            .bankAccountHolderName(seller.getBankAccountHolderName())
            .bankAccountNumber(seller.getBankAccountNumber())
            .bankIfscCode(seller.getBankIfscCode())
            .bankName(seller.getBankName())
            .averageRating(seller.getAverageRating())
            .totalReviews(seller.getTotalReviews())
            .totalProductsSold(seller.getTotalProductsSold())
            .createdAt(seller.getCreatedAt())
                .build();
    }
}
