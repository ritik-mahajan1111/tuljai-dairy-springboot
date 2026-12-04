package com.tuljai.dairy.service;

import com.tuljai.dairy.exception.ApiException;
import com.tuljai.dairy.model.*;
import com.tuljai.dairy.repository.LedgerRepository;
import com.tuljai.dairy.repository.MilkEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static com.tuljai.dairy.util.Values.*;

@Service
@RequiredArgsConstructor
public class MilkService {

    private final MilkEntryRepository milkEntryRepository;
    private final LedgerRepository ledgerRepository;
    private final CustomerService customerService;
    private final LedgerService ledgerService;
    private final SmsService smsService;

    @Transactional
    public MilkEntry add(Long userId, Map<String, Object> body) {
        Long customerId = id(body, "customerId");
        LocalDate entryDate = date(body, "entryDate");
        Session session = enumValue(body, "session", Session.class, null);
        BigDecimal quantity = decimal(body, "quantity");

        if (customerId == null || entryDate == null || session == null || quantity == null) {
            throw ApiException.badRequest("Please fill all required fields");
        }
        if (!isPositive(quantity)) {
            throw ApiException.badRequest("Enter valid milk quantity");
        }

        Customer customer = customerService.getActive(customerId, userId);

        BigDecimal rate = decimal(body, "rate");
        BigDecimal finalRate = money(isPositive(rate) ? rate : customer.getDefaultRate());
        if (!isPositive(finalRate)) {
            throw ApiException.badRequest("Enter valid milk rate");
        }
        BigDecimal amount = money(quantity.multiply(finalRate));

        MilkEntry entry = new MilkEntry();
        entry.setUserId(userId);
        entry.setCustomerId(customer.getId());
        entry.setEntryDate(entryDate);
        entry.setSession(session);
        entry.setQuantity(money(quantity));
        entry.setRate(finalRate);
        entry.setAmount(amount);
        entry.setRemarks(strOrEmpty(body, "remarks"));
        entry = milkEntryRepository.save(entry);

        Ledger ledger = new Ledger();
        ledger.setUserId(userId);
        ledger.setCustomerId(customer.getId());
        ledger.setMilkEntryId(entry.getId());
        ledger.setTransactionDate(entryDate);
        ledger.setType(TransactionType.Milk);
        ledger.setDescription(session.name() + " Milk Entry");
        ledger.setPaymentMode(PaymentMode.Cash);
        ledger.setCredit(amount);
        ledger.setDebit(BigDecimal.ZERO);
        ledgerRepository.save(ledger);

        BigDecimal balance = ledgerService.recalculateCustomerBalance(customer.getId());

        Map<String, String> sms = new LinkedHashMap<>();
        sms.put("customer_name", customer.getFullName());
        sms.put("quantity", money(quantity).toPlainString());
        sms.put("rate", finalRate.toPlainString());
        sms.put("amount", amount.toPlainString());
        sms.put("session", session.name());
        sms.put("date", entryDate.toString());
        sms.put("balance", money(balance).toPlainString());
        smsService.sendCustomerSms(customer.getMobile(), sms);

        return entry;
    }

    public List<MilkEntry> history(Long customerId, Long userId) {
        customerService.getActive(customerId, userId);
        return milkEntryRepository.findByCustomerIdAndUserIdOrderByEntryDateDescSessionAscCreatedAtDesc(customerId, userId);
    }

    public MilkEntry get(Long id, Long userId) {
        return milkEntryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ApiException.notFound("Milk Entry Not Found"));
    }

    @Transactional
    public MilkEntry update(Long id, Long userId, Map<String, Object> body) {
        MilkEntry entry = get(id, userId);

        LocalDate entryDate = orElse(date(body, "entryDate"), entry.getEntryDate());
        Session session = enumValue(body, "session", Session.class, entry.getSession());
        BigDecimal quantity = orElse(decimal(body, "quantity"), entry.getQuantity());
        BigDecimal rate = orElse(decimal(body, "rate"), entry.getRate());

        if (!isPositive(quantity)) {
            throw ApiException.badRequest("Enter valid milk quantity");
        }
        if (!isPositive(rate)) {
            throw ApiException.badRequest("Enter valid milk rate");
        }

        Optional<Ledger> ledger = findLedgerFor(entry, userId);

        BigDecimal amount = money(quantity.multiply(rate));
        entry.setEntryDate(entryDate);
        entry.setSession(session);
        entry.setQuantity(money(quantity));
        entry.setRate(money(rate));
        entry.setAmount(amount);
        entry.setRemarks(strOrEmpty(body, "remarks"));
        MilkEntry saved = milkEntryRepository.save(entry);

        Ledger row = ledger.orElseGet(() -> {
            Ledger created = new Ledger();
            created.setUserId(userId);
            created.setCustomerId(saved.getCustomerId());
            created.setType(TransactionType.Milk);
            created.setPaymentMode(PaymentMode.Cash);
            created.setDebit(BigDecimal.ZERO);
            return created;
        });
        row.setMilkEntryId(saved.getId());
        row.setTransactionDate(entryDate);
        row.setDescription(session.name() + " Milk Entry");
        row.setCredit(amount);
        ledgerRepository.save(row);

        ledgerService.recalculateCustomerBalance(saved.getCustomerId());
        return saved;
    }

    @Transactional
    public void delete(Long id, Long userId) {
        MilkEntry entry = get(id, userId);
        findLedgerFor(entry, userId).ifPresent(ledgerRepository::delete);
        milkEntryRepository.delete(entry);
        ledgerRepository.flush();
        ledgerService.recalculateCustomerBalance(entry.getCustomerId());
    }

    /** New rows are linked by milkEntryId; old rows (Node.js era) are matched by date + session text. */
    private Optional<Ledger> findLedgerFor(MilkEntry entry, Long userId) {
        Optional<Ledger> linked = ledgerRepository.findFirstByMilkEntryId(entry.getId());
        if (linked.isPresent()) {
            return linked;
        }
        return ledgerRepository.findFirstByCustomerIdAndUserIdAndTypeAndDescriptionAndTransactionDateAndMilkEntryIdIsNull(
                entry.getCustomerId(), userId, TransactionType.Milk,
                entry.getSession().name() + " Milk Entry", entry.getEntryDate());
    }
}
