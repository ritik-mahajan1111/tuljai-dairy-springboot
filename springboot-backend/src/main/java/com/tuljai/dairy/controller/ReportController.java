package com.tuljai.dairy.controller;

import com.tuljai.dairy.model.Customer;
import com.tuljai.dairy.model.Ledger;
import com.tuljai.dairy.model.User;
import com.tuljai.dairy.repository.LedgerRepository;
import com.tuljai.dairy.service.CustomerService;
import com.tuljai.dairy.service.DashboardService;
import com.tuljai.dairy.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static com.tuljai.dairy.util.Values.money;

/**
 * Read-only endpoints: dashboard, ledger and statement.
 */
@RestController
@RequiredArgsConstructor
public class ReportController {

    private final DashboardService dashboardService;
    private final CustomerService customerService;
    private final LedgerRepository ledgerRepository;

    @GetMapping("/")
    public Map<String, Object> health() {
        return ApiResponse.ok("Tuljai Dairy Spring Boot Backend Running Successfully");
    }

    @GetMapping("/api/dashboard")
    public Map<String, Object> dashboard(@AuthenticationPrincipal User user) {
        Map<String, Object> response = ApiResponse.ok();
        response.put("dashboard", dashboardService.dashboard(user.getId()));
        return response;
    }

    @GetMapping("/api/ledger/customer/{customerId}")
    public Map<String, Object> ledger(@AuthenticationPrincipal User user, @PathVariable Long customerId) {
        Customer customer = customerService.getOwned(customerId, user.getId());
        List<Ledger> ledger = ledgerRepository.findByCustomerIdOrderByTransactionDateDescCreatedAtDescIdDesc(customerId);

        Map<String, Object> info = new LinkedHashMap<>();
        info.put("id", customer.getId());
        info.put("customerCode", customer.getCustomerCode());
        info.put("fullName", customer.getFullName());
        info.put("currentBalance", money(customer.getCurrentBalance()));

        Map<String, Object> response = ApiResponse.ok();
        response.put("customer", info);
        response.put("totalEntries", ledger.size());
        response.put("ledger", ledger);
        return response;
    }

    @GetMapping("/api/statement/customer/{customerId}")
    public Map<String, Object> statement(@AuthenticationPrincipal User user, @PathVariable Long customerId) {
        Customer customer = customerService.getOwned(customerId, user.getId());
        List<Ledger> transactions = ledgerRepository.findByCustomerIdOrderByTransactionDateAscCreatedAtAscIdAsc(customerId);

        Map<String, Object> info = new LinkedHashMap<>();
        info.put("id", customer.getId());
        info.put("fullName", customer.getFullName());
        info.put("hindiName", customer.getHindiName());
        info.put("customerCode", customer.getCustomerCode());
        info.put("mobile", customer.getMobile());
        info.put("village", customer.getVillage());

        Map<String, Object> response = ApiResponse.ok();
        response.put("customer", info);
        response.put("openingBalance", money(customer.getOpeningBalance()));
        response.put("currentBalance", money(customer.getCurrentBalance()));
        response.put("totalTransactions", transactions.size());
        response.put("transactions", transactions);
        return response;
    }
}
