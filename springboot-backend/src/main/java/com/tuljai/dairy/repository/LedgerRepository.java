package com.tuljai.dairy.repository;

import com.tuljai.dairy.model.Ledger;
import com.tuljai.dairy.model.TransactionType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface LedgerRepository extends JpaRepository<Ledger, Long> {

    Optional<Ledger> findByIdAndUserIdAndType(Long id, Long userId, TransactionType type);

    Optional<Ledger> findFirstByMilkEntryId(Long milkEntryId);

    /** Fallback for ledger rows created by the old backend (no milkEntryId). */
    Optional<Ledger> findFirstByCustomerIdAndUserIdAndTypeAndDescriptionAndTransactionDateAndMilkEntryIdIsNull(
            Long customerId, Long userId, TransactionType type, String description, LocalDate transactionDate);

    Optional<Ledger> findFirstByCustomerIdAndType(Long customerId, TransactionType type);

    boolean existsByCustomerIdAndType(Long customerId, TransactionType type);

    List<Ledger> findByCustomerIdOrderByTransactionDateAscCreatedAtAscIdAsc(Long customerId);

    List<Ledger> findByCustomerIdOrderByTransactionDateDescCreatedAtDescIdDesc(Long customerId);

    List<Ledger> findByCustomerIdAndUserIdAndTypeOrderByTransactionDateDescCreatedAtDescIdDesc(
            Long customerId, Long userId, TransactionType type);

    List<Ledger> findByUserIdOrderByTransactionDateDescCreatedAtDescIdDesc(Long userId, Pageable pageable);

    @Query("select coalesce(sum(l.debit), 0) from Ledger l where l.userId = :userId and l.type = :type and l.transactionDate = :date")
    BigDecimal sumDebitOn(@Param("userId") Long userId, @Param("type") TransactionType type, @Param("date") LocalDate date);
}
