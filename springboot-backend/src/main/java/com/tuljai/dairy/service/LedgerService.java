package com.tuljai.dairy.service;

import com.tuljai.dairy.exception.ApiException;
import com.tuljai.dairy.model.Customer;
import com.tuljai.dairy.model.Ledger;
import com.tuljai.dairy.model.TransactionType;
import com.tuljai.dairy.repository.CustomerRepository;
import com.tuljai.dairy.repository.LedgerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static com.tuljai.dairy.util.Values.money;

@Service
@RequiredArgsConstructor
public class LedgerService {

    private final CustomerRepository customerRepository;
    private final LedgerRepository ledgerRepository;

    /**
     * Re-computes the running balance of every ledger row (oldest first) and
     * stores the final value on the customer.
     *
     * If the customer has an "Opening" ledger row, the opening balance is already
     * part of the rows, so we start from zero (avoids counting it twice).
     */
    @Transactional
    public BigDecimal recalculateCustomerBalance(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> ApiException.notFound("Customer not found"));

        List<Ledger> entries = ledgerRepository.findByCustomerIdOrderByTransactionDateAscCreatedAtAscIdAsc(customerId);
        boolean hasOpeningRow = entries.stream().anyMatch(e -> e.getType() == TransactionType.Opening);

        BigDecimal running = hasOpeningRow ? BigDecimal.ZERO : money(customer.getOpeningBalance());

        for (Ledger entry : entries) {
            running = running.add(money(entry.getCredit())).subtract(money(entry.getDebit()));
            entry.setBalance(running);
        }
        ledgerRepository.saveAll(entries);

        customer.setCurrentBalance(running);
        customerRepository.save(customer);
        return running;
    }
}
