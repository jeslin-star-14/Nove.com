package com.nove.dto.response;

import com.nove.dto.common.AddressDto;
import com.nove.entity.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Full order detail — line items, shipping/billing address snapshots, price breakdown and
 * payment status — returned by {@code CustomerOrderController#getOrderById},
 * {@code SellerOrderController#getOrderById} and {@code AdminOrderController#getOrderById}.
 *
 * <p>{@link #items} is scoped differently depending on the caller: a customer or admin sees
 * every item across all sellers in the order, while a seller sees only their own items —
 * {@code OrderServiceImpl} filters this list before mapping, not this DTO itself.</p>
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderDetailResponse {

    private Long id;
    private String orderNumber;
    private OrderStatus status;

    private Long customerId;
    private String customerName;
    private String customerEmail;

    private AddressDto shippingAddress;
    private AddressDto billingAddress;

    @Builder.Default
    private List<OrderItemDto> items = new ArrayList<>();

    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private String couponCode;

    private String paymentStatus;
    private String paymentMethod;

    private String customerNote;
    private String cancellationReason;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    /** A single product line within the order, with its own per-seller fulfillment status. */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String productImageUrl;
        private String variantDescription;
        private BigDecimal unitPrice;
        private Integer quantity;
        private BigDecimal subtotal;

        private Long sellerId;
        private String sellerShopName;

        private OrderStatus itemStatus;
        private String shippingCarrier;
        private String trackingNumber;
    }
}