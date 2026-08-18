package com.nove.service;

import com.nove.dto.request.BannerRequest;
import com.nove.dto.response.BannerResponse;
import com.nove.entity.Banner;
import com.nove.exception.BusinessException;
import com.nove.repository.BannerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BannerService {

    private final BannerRepository bannerRepository;

    public List<BannerResponse> getAllActiveBanners() {
        return bannerRepository.findByActiveOrderByDisplayOrderAsc(true).stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<BannerResponse> getAllBanners() {
        return bannerRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(this::convertToResponse)
                .toList();
    }

    public List<BannerResponse> getAllBanners(org.springframework.data.domain.Pageable pageable) {
        return getAllBanners();
    }

    public BannerResponse getBannerById(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Banner not found"));
        return convertToResponse(banner);
    }

    @Transactional
    public BannerResponse createBanner(BannerRequest request, String imageUrl) {
        Banner banner = Banner.builder()
                .title(request.getTitle())
                .imageUrl(imageUrl)
                .linkUrl(request.getLinkUrl())
                .displayOrder(request.getDisplayOrder())
                .active(request.isActive())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();

        banner = bannerRepository.save(banner);
        return convertToResponse(banner);
    }

    @Transactional
    public BannerResponse updateBanner(Long id, BannerRequest request, String imageUrl) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Banner not found"));

        banner.setTitle(request.getTitle());
        if (imageUrl != null) {
            banner.setImageUrl(imageUrl);
        }
        banner.setLinkUrl(request.getLinkUrl());
        banner.setDisplayOrder(request.getDisplayOrder());
        banner.setActive(request.isActive());
        banner.setStartDate(request.getStartDate());
        banner.setEndDate(request.getEndDate());

        banner = bannerRepository.save(banner);
        return convertToResponse(banner);
    }

    @Transactional
    public BannerResponse toggleBannerStatus(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Banner not found"));
        banner.setActive(!banner.isActive());
        banner = bannerRepository.save(banner);
        return convertToResponse(banner);
    }

    @Transactional
    public void deleteBanner(Long id) {
        if (!bannerRepository.existsById(id)) {
            throw new BusinessException("Banner not found");
        }
        bannerRepository.deleteById(id);
    }

    private BannerResponse convertToResponse(Banner banner) {
        return BannerResponse.builder()
                .id(banner.getId())
                .title(banner.getTitle())
                .description("")
                .imageUrl(banner.getImageUrl())
                .linkUrl(banner.getLinkUrl())
                .displayOrder(banner.getDisplayOrder())
                .active(banner.isActive())
                .createdAt(banner.getCreatedAt())
                .updatedAt(banner.getUpdatedAt())
                .build();
    }
}
