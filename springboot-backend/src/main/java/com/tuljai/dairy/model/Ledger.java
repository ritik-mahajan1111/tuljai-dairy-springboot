package com.tuljai.dairy.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Every money movement of a customer.
 * credit = milk amount (customer owes more), debit = payment received.
 * balance = running balance after this row.
 */
@Entity
@Table(name = "Ledgers", indexes = {
        @Index(name = "idx_ledger_customer", columnList = "customerId"),
        @Index(name = "idx_ledger_user_date", columnList = "userId,transactionDate")
})
@Getter
@Setter
@NoArgsConstructor
public class Ledger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate transactionDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    private String description = "";

    @Enumerated(EnumType.STRING)
    private PaymentMode paymentMode = PaymentMode.Cash;

    @Column(precision = 12, scale = 2)
    private BigDecimal credit = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal debit = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column(columnDefinition = "INT")
    private Long userId;

    @Column(columnDefinition = "INT")
    private Long customerId;

    /**
     * Link to the milk entry that created this row (type = Milk).
     * Null for rows created by the old Node.js backend.
     */
    private Long milkEntryId;

    /** Filled only for the dashboard "recent transactions" list; not stored. */
    @Transient
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String customerName;
}
