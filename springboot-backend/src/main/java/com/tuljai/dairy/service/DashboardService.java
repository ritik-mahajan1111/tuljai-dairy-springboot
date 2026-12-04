package com.tuljai.dairy.service;

import com.tuljai.dairy.model.Customer;
import com.tuljai.dairy.model.CustomerStatus;
import com.tuljai.dairy.model.Ledger;
import com.tuljai.dairy.model.TransactionType;
import com.tuljai.dairy.repository.CustomerRepository;
import com.tuljai.dairy.repository.LedgerRepository;
import com.tuljai.dairy.repository.MilkEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static com.tuljai.dairy.util.Values.money;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final CustomerRepository customerRepository;
    private final MilkEntryRepository milkEntryRepository;
    private final LedgerRepository ledgerRepository;
    private final ClockService clock;

    public Map<String, Object> dashboard(Long userId) {
        LocalDate today = clock.today();

        List<Ledger> recent = ledgerRepository.findByUserIdOrderByTransactionDateDescCreatedAtDescIdDesc(
                userId, PageRequest.of(0, 10));

        Map<Long, String> names = customerRepository.findAllById(
                        recent.stream().map(Ledger::getCustomerId).distinct().toList())
                .stream()
                .collect(Collectors.toMap(Customer::getId, Customer::getFullName, (a, b) -> a));
        recent.forEach(row -> row.setCustomerName(names.getOrDefault(row.getCustomerId(), "")));

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("totalCustomers", customerRepository.countByUserIdAndStatus(userId, CustomerStatus.Active));
        dashboard.put("todayMilk", money(milkEntryRepository.sumQuantityOn(userId, today)));
        dashboard.put("todayPayments", money(ledgerRepository.sumDebitOn(userId, TransactionType.Payment, today)));
        dashboard.put("outstanding", money(customerRepository.sumBalance(userId, CustomerStatus.Active)));
        dashboard.put("recentTransactions", recent);
        dashboard.put("date", today);
        return dashboard;
    }
}
