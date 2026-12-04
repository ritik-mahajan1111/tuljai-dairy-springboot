package com.tuljai.dairy.service;

import com.tuljai.dairy.exception.ApiException;
import com.tuljai.dairy.model.*;
import com.tuljai.dairy.repository.CustomerRepository;
import com.tuljai.dairy.repository.LedgerRepository;
import com.tuljai.dairy.repository.MilkEntryRepository;
import com.tuljai.dairy.util.HindiTransliterator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static com.tuljai.dairy.util.Values.*;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final MilkEntryRepository milkEntryRepository;
    private final LedgerRepository ledgerRepository;
    private final LedgerService ledgerService;
    private final ClockService clock;

    // ==========================================
    // Lookups
    // ==========================================

    public Customer getOwned(Long id, Long userId) {
        return customerRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Customer Not Found"));
    }

    public Customer getActive(Long id, Long userId) {
        return customerRepository.findByIdAndUserIdAndStatus(id, userId, CustomerStatus.Active)
                .orElseThrow(() -> ApiException.notFound("Customer Not Found"));
    }

    public List<Customer> listActive(Long userId) {
        return customerRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, CustomerStatus.Active);
    }

    // ==========================================
    // Add
    // ==========================================

    @Transactional
    public Customer add(Long userId, Map<String, Object> body) {
        String fullName = str(body, "fullName");
        String mobile = str(body, "mobile");

        if (fullName == null || mobile == null) {
            throw ApiException.badRequest("Full Name and Mobile are required");
        }
        if (customerRepository.existsByUserIdAndMobileAndStatus(userId, mobile, CustomerStatus.Active)) {
            throw ApiException.badRequest("Customer already exists");
        }

        BigDecimal opening = money(orElse(decimal(body, "openingBalance"), BigDecimal.ZERO));

        Customer customer = new Customer();
        customer.setUserId(userId);
        customer.setCustomerCode(nextCustomerCode(userId));
        customer.setFullName(fullName);
        customer.setHindiName(HindiTransliterator.toDevanagari(fullName));
        customer.setMobile(mobile);
        customer.setAddress(strOrEmpty(body, "address"));
        customer.setVillage(strOrEmpty(body, "village"));
        customer.setMilkType(enumValue(body, "milkType", MilkType.class, MilkType.Cow));
        customer.setDefaultRate(money(orElse(decimal(body, "defaultRate"), BigDecimal.ZERO)));
        customer.setShift(enumValue(body, "shift", Shift.class, Shift.Both));
        customer.setNotes(strOrEmpty(body, "notes"));
        customer.setOpeningBalance(opening);
        customer.setCurrentBalance(opening);
        customer = customerRepository.save(customer);

        if (opening.signum() != 0) {
            Ledger ledger = new Ledger();
            ledger.setUserId(userId);
            ledger.setCustomerId(customer.getId());
            ledger.setTransactionDate(clock.today());
            ledger.setType(TransactionType.Opening);
            ledger.setDescription("Opening Balance");
            ledger.setPaymentMode(PaymentMode.Opening);
            ledger.setCredit(opening.signum() > 0 ? opening : BigDecimal.ZERO);
            ledger.setDebit(opening.signum() < 0 ? opening.abs() : BigDecimal.ZERO);
            ledger.setBalance(opening);
            ledgerRepository.save(ledger);
        }
        return customer;
    }

    /** TD0001, TD0002 ... (skips codes already used, customerCode is unique in the table). */
    private String nextCustomerCode(Long userId) {
        long number = customerRepository.countByUserId(userId) + 1;
        String code = String.format("TD%04d", number);
        while (customerRepository.existsByCustomerCode(code)) {
            number++;
            code = String.format("TD%04d", number);
        }
        return code;
    }

    // ==========================================
    // Update
    // ==========================================

    @Transactional
    public Customer update(Long id, Long userId, Map<String, Object> body) {
        Customer customer = getOwned(id, userId);

        String fullName = str(body, "fullName");
        String mobile = str(body, "mobile");
        if (fullName == null || mobile == null) {
            throw ApiException.badRequest("Full Name and Mobile are required");
        }
        if (customerRepository.existsByUserIdAndMobileAndStatusAndIdNot(userId, mobile, CustomerStatus.Active, id)) {
            throw ApiException.badRequest("Another customer already uses this mobile number");
        }

        customer.setFullName(fullName);
        customer.setHindiName(HindiTransliterator.toDevanagari(fullName));
        customer.setMobile(mobile);
        if (body.containsKey("address")) customer.setAddress(strOrEmpty(body, "address"));
        if (body.containsKey("village")) customer.setVillage(strOrEmpty(body, "village"));
        if (body.containsKey("notes")) customer.setNotes(strOrEmpty(body, "notes"));
        if (body.containsKey("profileImage")) customer.setProfileImage(strOrEmpty(body, "profileImage"));
        customer.setMilkType(enumValue(body, "milkType", MilkType.class, customer.getMilkType()));
        customer.setShift(enumValue(body, "shift", Shift.class, customer.getShift()));
        customer.setStatus(enumValue(body, "status", CustomerStatus.class, customer.getStatus()));
        if (body.containsKey("defaultRate")) {
            customer.setDefaultRate(money(orElse(decimal(body, "defaultRate"), BigDecimal.ZERO)));
        }
        customer = customerRepository.save(customer);

        // Opening balance edit: keep the "Opening" ledger row in sync and recalculate.
        if (body.containsKey("openingBalance")) {
            BigDecimal opening = money(orElse(decimal(body, "openingBalance"), BigDecimal.ZERO));
            if (opening.compareTo(money(customer.getOpeningBalance())) != 0) {
                updateOpeningBalance(customer, opening);
                ledgerService.recalculateCustomerBalance(customer.getId());
                customer = getOwned(id, userId);
            }
        }
        return customer;
    }

    private void updateOpeningBalance(Customer customer, BigDecimal opening) {
        customer.setOpeningBalance(opening);
        customerRepository.save(customer);

        Ledger row = ledgerRepository.findFirstByCustomerIdAndType(customer.getId(), TransactionType.Opening).orElse(null);
        if (opening.signum() == 0) {
            if (row != null) {
                ledgerRepository.delete(row);
            }
            return;
        }
        if (row == null) {
            row = new Ledger();
            row.setUserId(customer.getUserId());
            row.setCustomerId(customer.getId());
            row.setTransactionDate(customer.getCreatedAt() != null ? customer.getCreatedAt().toLocalDate() : LocalDate.now());
            row.setType(TransactionType.Opening);
            row.setDescription("Opening Balance");
            row.setPaymentMode(PaymentMode.Opening);
        }
        row.setCredit(opening.signum() > 0 ? opening : BigDecimal.ZERO);
        row.setDebit(opening.signum() < 0 ? opening.abs() : BigDecimal.ZERO);
        ledgerRepository.save(row);
    }

    // ==========================================
    // Delete (soft delete, history is kept)
    // ==========================================

    @Transactional
    public void delete(Long id, Long userId) {
        Customer customer = getOwned(id, userId);
        customer.setStatus(CustomerStatus.Inactive);
        customerRepository.save(customer);
    }

    // ==========================================
    // Complete customer details
    // ==========================================

    public Map<String, Object> details(Long id, Long userId) {
        Customer customer = getOwned(id, userId);

        List<MilkEntry> milkHistory = milkEntryRepository.findByCustomerIdAndUserIdOrderByEntryDateDescCreatedAtDesc(id, userId);
        List<Ledger> paymentHistory = ledgerRepository
                .findByCustomerIdAndUserIdAndTypeOrderByTransactionDateDescCreatedAtDescIdDesc(id, userId, TransactionType.Payment);
        List<Ledger> statement = ledgerRepository.findByCustomerIdOrderByTransactionDateAscCreatedAtAscIdAsc(id);

        BigDecimal totalMilkAmount = milkHistory.stream().map(MilkEntry::getAmount).map(v -> orElse(v, BigDecimal.ZERO))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalMilkQuantity = milkHistory.stream().map(MilkEntry::getQuantity).map(v -> orElse(v, BigDecimal.ZERO))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalPayments = paymentHistory.stream().map(Ledger::getDebit).map(v -> orElse(v, BigDecimal.ZERO))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("openingBalance", money(customer.getOpeningBalance()));
        summary.put("currentBalance", money(customer.getCurrentBalance()));
        summary.put("totalMilkQuantity", totalMilkQuantity);
        summary.put("totalMilkAmount", money(totalMilkAmount));
        summary.put("totalPayments", money(totalPayments));
        summary.put("totalMilkEntries", milkHistory.size());
        summary.put("totalPaymentEntries", paymentHistory.size());
        summary.put("totalTransactions", statement.size());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("customer", customer);
        result.put("summary", summary);
        result.put("latestMilk", milkHistory.isEmpty() ? null : milkHistory.get(0));
        result.put("latestPayment", paymentHistory.isEmpty() ? null : paymentHistory.get(0));
        result.put("milkHistory", milkHistory);
        result.put("paymentHistory", paymentHistory);
        result.put("statement", statement);
        return result;
    }
}
