package com.cadence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * An immutable, point-in-time copy of an {@link Address}, embedded directly into an
 * {@link Order} at checkout. Kept as a separate value type (rather than a foreign key to
 * {@code Address}) so edits to a customer's saved address book never rewrite the delivery
 * details of orders already placed.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Embeddable
public class AddressSnapshot {

    @Column(name = "recipient_name", length = 150)
    private String fullName;

    @Column(name = "recipient_phone", length = 20)
    private String phone;

    @Column(name = "address_line1", length = 255)
    private String addressLine1;

    @Column(name = "address_line2", length = 255)
    private String addressLine2;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(name = "country", length = 100)
    private String country;
}