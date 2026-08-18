package com.nove.service;

import com.nove.dto.response.PagedResponse;
import com.nove.dto.request.BlockSellerRequest;
import com.nove.dto.request.RejectSellerRequest;
import com.nove.dto.request.SellerRegisterRequest;
import com.nove.dto.response.SellerDashboardResponse;
import com.nove.dto.response.SellerProfileResponse;
import com.nove.dto.response.SellerSummaryResponse;
import com.nove.entity.SellerProfile;
import com.nove.exception.BusinessException;
import com.nove.repository.SellerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SellerService {

    private final SellerProfileRepository sellerProfileRepository;

    public PagedResponse<SellerSummaryResponse> getAllSellers(int page, int size) {
        Page<SellerProfile> sellerPage = sellerProfileRepository.findAll(PageRequest.of(page, size, Sort.by("createdAt").descending()));
        
        List<SellerSummaryResponse> content = sellerPage.getContent().stream()
                .map(this::convertToSummary)
                .toList();

        return new PagedResponse<>(
                content,
                sellerPage.getNumber(),
                sellerPage.getSize(),
                sellerPage.getTotalElements(),
                sellerPage.getTotalPages(),
                sellerPage.isLast()
        );
    }

    public SellerProfileResponse getSellerById(Long sellerId) {
        SellerProfile seller = sellerProfileRepository.findById(sellerId)
                .orElseThrow(() -> new BusinessException("Seller not found"));
        return convertToProfileResponse(seller);
    }

    @Transactional
    public SellerProfileResponse registerSeller(SellerRegisterRequest request) {
        throw new BusinessException("Seller registration not yet implemented");
    }

    @Transactional
    public SellerProfileResponse approveSeller(Long sellerId) {
        throw new BusinessException("Seller approval not yet implemented");
    }

    @Transactional
    public void rejectSeller(Long sellerId, RejectSellerRequest request) {
        throw new BusinessException("Seller rejection not yet implemented");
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
                .businessName(seller.getBusinessName())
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
                .businessName(seller.getBusinessName())
                .status(seller.getStatus().name())
                .build();
    }
}
