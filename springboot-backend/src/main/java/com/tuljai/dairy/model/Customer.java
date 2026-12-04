package com.tuljai.dairy.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "Customers", indexes = {
        @Index(name = "idx_customers_user", columnList = "userId")
})
@Getter
@Setter
@NoArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(columnDefinition = "INT")
    private Long id;

    /** Name exactly as entered by the owner. */
    @Column(nullable = false)
    private String fullName;

    /** Automatically generated Devanagari name. */
    private String hindiName = "";

    @Column(nullable = false)
    private String mobile;

    @Column(columnDefinition = "TEXT")
    private String address = "";

    private String village = "";

    @Column(nullable = false, unique = true)
    private String customerCode;

    @Enumerated(EnumType.STRING)
    private MilkType milkType = MilkType.Cow;

    @Column(precision = 10, scale = 2)
    private BigDecimal defaultRate = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    private Shift shift = Shift.Both;

    @Column(columnDefinition = "TEXT")
    private String notes = "";

    private String profileImage = "";

    @Column(precision = 12, scale = 2)
    private BigDecimal openingBalance = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal currentBalance = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    private CustomerStatus status = CustomerStatus.Active;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column(columnDefinition = "INT")
    private Long userId;
}
