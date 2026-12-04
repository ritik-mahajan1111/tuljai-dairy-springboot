package com.tuljai.dairy.repository;

import com.tuljai.dairy.model.MilkEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MilkEntryRepository extends JpaRepository<MilkEntry, Long> {

    Optional<MilkEntry> findByIdAndUserId(Long id, Long userId);

    List<MilkEntry> findByCustomerIdAndUserIdOrderByEntryDateDescSessionAscCreatedAtDesc(Long customerId, Long userId);

    List<MilkEntry> findByCustomerIdAndUserIdOrderByEntryDateDescCreatedAtDesc(Long customerId, Long userId);

    @Query("select coalesce(sum(m.quantity), 0) from MilkEntry m where m.userId = :userId and m.entryDate = :date")
    BigDecimal sumQuantityOn(@Param("userId") Long userId, @Param("date") LocalDate date);
}
