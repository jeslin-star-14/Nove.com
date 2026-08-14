package com.nove.repository;

import com.nove.entity.Payment;
import com.nove.entity.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Data access for {@link Payment}. {@link #findByRazorpayOrderId} is the lookup used by
 * {@code PaymentController#handleWebhook} to reconcile an asynchronous gateway event back to
 * the {@code Order} it belongs to.
 */
@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);

    Optional<Payment> findByRazorpayPaymentId(String razorpayPaymentId);

    boolean existsByOrderIdAndStatus(Long orderId, PaymentStatus status);
}