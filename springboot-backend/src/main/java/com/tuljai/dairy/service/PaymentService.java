package com.tuljai.dairy.service;

import com.tuljai.dairy.exception.ApiException;
import com.tuljai.dairy.model.*;
import com.tuljai.dairy.repository.LedgerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static com.tuljai.dairy.util.Values.*;

/**
 * Payments are stored as ledger rows of type "Payment" (debit = amount received).
 */
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final LedgerRepository ledgerRepository;
    private final CustomerService customerService;
    private final LedgerService ledgerService;
    private final SmsService smsService;

    @Transactional
    public Ledger add(Long userId, Map<String, Object> body) {
        Long customerId = id(body, "customerId");
        BigDecimal amount = decimal(body, "amount");
        LocalDate paymentDate = date(body, "paymentDate");

        if (customerId == null || amount == null || paymentDate == null) {
            throw ApiException.badRequest("Please fill all required fields");
        }
        if (!isPositive(amount)) {
            throw ApiException.badRequest("Enter valid payment amount");
        }

        Customer customer = customerService.getActive(customerId, userId);
        PaymentMode mode = paymentMode(body, PaymentMode.Cash);

        Ledger payment = new Ledger();
        payment.setUserId(userId);
        payment.setCustomerId(customer.getId());
        payment.setTransactionDate(paymentDate);
        payment.setType(TransactionType.Payment);
        payment.setDescription(orElse(str(body, "description"), "Payment Received"));
        payment.setPaymentMode(mode);
        payment.setCredit(BigDecimal.ZERO);
        payment.setDebit(money(amount));
        payment = ledgerRepository.save(payment);

        BigDecimal balance = ledgerService.recalculateCustomerBalance(customer.getId());

        Map<String, String> sms = new LinkedHashMap<>();
        sms.put("customer_name", customer.getFullName());
        sms.put("amount", money(amount).toPlainString());
        sms.put("payment_mode", mode.name());
        sms.put("date", paymentDate.toString());
        sms.put("balance", money(balance).toPlainString());
        smsService.sendCustomerSms(customer.getMobile(), sms);

        return ledgerRepository.findById(payment.getId()).orElse(payment);
    }

    public List<Ledger> history(Long customerId, Long userId) {
        customerService.getActive(customerId, userId);
        return ledgerRepository.findByCustomerIdAndUserIdAndTypeOrderByTransactionDateDescCreatedAtDescIdDesc(
                customerId, userId, TransactionType.Payment);
    }

    public Ledger get(Long id, Long userId) {
        return ledgerRepository.findByIdAndUserIdAndType(id, userId, TransactionType.Payment)
                .orElseThrow(() -> ApiException.notFound("Payment Not Found"));
    }

    @Transactional
    public Ledger update(Long id, Long userId, Map<String, Object> body) {
        Ledger payment = get(id, userId);
        customerService.getActive(payment.getCustomerId(), userId);

        BigDecimal amount = orElse(decimal(body, "amount"), payment.getDebit());
        if (!isPositive(amount)) {
            throw ApiException.badRequest("Enter valid payment amount");
        }

        payment.setTransactionDate(orElse(date(body, "paymentDate"), payment.getTransactionDate()));
        payment.setDebit(money(amount));
        payment.setPaymentMode(paymentMode(body, PaymentMode.Cash));
        payment.setDescription(orElse(str(body, "description"), "Payment Received"));
        ledgerRepository.save(payment);

        ledgerService.recalculateCustomerBalance(payment.getCustomerId());
        return get(id, userId);
    }

    @Transactional
    public void delete(Long id, Long userId) {
        Ledger payment = get(id, userId);
        customerService.getActive(payment.getCustomerId(), userId);
        ledgerRepository.delete(payment);
        ledgerRepository.flush();
        ledgerService.recalculateCustomerBalance(payment.getCustomerId());
    }

    private PaymentMode paymentMode(Map<String, Object> body, PaymentMode fallback) {
        PaymentMode mode = enumValue(body, "paymentMode", PaymentMode.class, fallback);
        return mode == PaymentMode.Opening ? fallback : mode;
    }
}
