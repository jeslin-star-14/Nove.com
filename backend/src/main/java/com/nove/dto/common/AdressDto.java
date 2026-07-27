package com.cadence.dto.common;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Plain address value shared across two distinct contexts:
 * <ul>
 *   <li>{@code CustomerAddressController} — a saved, editable entry in the customer's address book,
 *       mapped 1:1 from {@code Address}, identified by {@link #id}</li>
 *   <li>{@code OrderDetailResponse#shippingAddress} / {@code #billingAddress} — a frozen,
 *       read-only snapshot mapped from {@code AddressSnapshot}, where {@link #id} and
 *       {@link #isDefault} are left {@code null}/{@code false} since a snapshot has no address-book
 *       identity of its own</li>
 * </ul>
 * Keeping one shape for both avoids a near-duplicate DTO purely for the embedded case.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressDto {

    /** {@code null} when this represents an order's frozen address snapshot rather than a saved address-book entry. */
    private Long id;

    private String addressType;
    private String fullName;
    private String phone;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private String country;

    @Builder.Default
    private boolean isDefault = false;
}