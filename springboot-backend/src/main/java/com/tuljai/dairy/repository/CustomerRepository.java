package com.tuljai.dairy.repository;

import com.tuljai.dairy.model.Customer;
import com.tuljai.dairy.model.CustomerStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    List<Customer> findByUserIdAndStatusOrderByCreatedAtDesc(Long userId, CustomerStatus status);

    Optional<Customer> findByIdAndUserId(Long id, Long userId);

    Optional<Customer> findByIdAndUserIdAndStatus(Long id, Long userId, CustomerStatus status);

    boolean existsByUserIdAndMobileAndStatus(Long userId, String mobile, CustomerStatus status);

    boolean existsByUserIdAndMobileAndStatusAndIdNot(Long userId, String mobile, CustomerStatus status, Long id);

    boolean existsByCustomerCode(String customerCode);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, CustomerStatus status);

    @Query("select coalesce(sum(c.currentBalance), 0) from Customer c where c.userId = :userId and c.status = :status")
    BigDecimal sumBalance(@Param("userId") Long userId, @Param("status") CustomerStatus status);
}
