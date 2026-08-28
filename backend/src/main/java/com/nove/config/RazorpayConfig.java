package com.nove.config;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configures the {@link RazorpayClient} used for creating payment
 * orders (customer checkout, seller subscription renewals) and
 * verifying payment signatures.
 * 
 * Only active when razorpay.enabled=true
 */
@Configuration
@ConditionalOnProperty(name = "razorpay.enabled", havingValue = "true", matchIfMissing = false)
@Slf4j
public class RazorpayConfig {

    @Value("${razorpay.key-id}")
    private String keyId;

    @Value("${razorpay.key-secret}")
    private String keySecret;

    @Value("${razorpay.webhook-secret}")
    private String webhookSecret;

    @Bean
    public RazorpayClient razorpayClient() throws RazorpayException {
        if (keyId == null || keyId.isBlank()) {
            log.warn("Razorpay key-id is not configured. Payment features will fail until RAZORPAY_KEY_ID is set.");
        }
        return new RazorpayClient(keyId, keySecret);
    }

    @Bean
    public String razorpayWebhookSecret() {
        return webhookSecret;
    }
}