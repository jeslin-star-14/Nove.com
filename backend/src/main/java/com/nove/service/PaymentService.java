package com.nove.service;

import com.nove.dto.request.PaymentVerifyRequest;
import com.nove.dto.response.PaymentResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PaymentService {

    public PaymentResponse initiatePayment(Long orderId) {
        throw new RuntimeException("Payment initiation not yet implemented");
    }

    public PaymentResponse verifyPayment(PaymentVerifyRequest request) {
        throw new RuntimeException("Payment verification not yet implemented");
    }

    public PaymentResponse getPaymentStatus(Long customerId, Long orderId) {
        throw new RuntimeException("Payment status check not yet implemented");
    }

    public PaymentResponse getPaymentStatus(Long orderId) {
        throw new RuntimeException("Payment status check not yet implemented");
    }

    public void processWebhookEvent(String signature, String payload) {
        // TODO: Implement webhook processing
    }
}
