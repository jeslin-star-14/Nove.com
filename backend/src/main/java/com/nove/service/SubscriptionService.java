package com.nove.service;

import com.nove.dto.request.SubscriptionPlanRequest;
import com.nove.dto.response.SubscriptionResponse;
import com.nove.entity.SubscriptionPlan;
import com.nove.exception.BusinessException;
import com.nove.repository.SubscriptionPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionPlanRepository subscriptionPlanRepository;

    public List<SubscriptionResponse> getAllPlans() {
        return subscriptionPlanRepository.findAllByActiveTrue().stream()
                .map(this::convertToResponse)
                .toList();
    }

    public SubscriptionResponse getPlanById(Long planId) {
        SubscriptionPlan plan = subscriptionPlanRepository.findById(planId)
                .orElseThrow(() -> new BusinessException("Plan not found"));
        return convertToResponse(plan);
    }

    @Transactional
    public SubscriptionResponse createPlan(SubscriptionPlanRequest request) {
        throw new BusinessException("Plan creation not yet implemented");
    }

    @Transactional
    public SubscriptionResponse updatePlan(Long planId, SubscriptionPlanRequest request) {
        throw new BusinessException("Plan update not yet implemented");
    }

    @Transactional
    public void deletePlan(Long planId) {
        subscriptionPlanRepository.deleteById(planId);
    }

    public SubscriptionResponse subscribe(Long planId) {
        throw new BusinessException("Subscription not yet implemented");
    }

    public SubscriptionResponse subscribe(Long sellerId, Long planId) {
        return subscribe(planId);
    }

    public SubscriptionResponse getCurrentSubscription(Long sellerId) {
        throw new BusinessException("Get current subscription not yet implemented");
    }

    public SubscriptionResponse cancelSubscription(Long sellerId, String reason) {
        // TODO: Implement cancel subscription
        return new SubscriptionResponse();
    }

    public SubscriptionResponse cancelSubscription(Long sellerId) {
        return cancelSubscription(sellerId, "");
    }

    public com.nove.dto.response.PagedResponse<SubscriptionResponse> getBillingHistory(Long sellerId, org.springframework.data.domain.Pageable pageable) {
        return com.nove.dto.response.PagedResponse.of(org.springframework.data.domain.Page.empty(), java.util.List.of());
    }

    public com.nove.dto.response.PagedResponse<SubscriptionResponse> getBillingHistory(Long sellerId) {
        return getBillingHistory(sellerId, null);
    }

    private SubscriptionResponse convertToResponse(SubscriptionPlan plan) {
        return SubscriptionResponse.builder()
                .planId(plan.getId())
                .planName(plan.getName())
                .planPrice(plan.getPrice())
                .billingCycleDays(plan.getBillingCycleDays())
                .build();
    }
}
