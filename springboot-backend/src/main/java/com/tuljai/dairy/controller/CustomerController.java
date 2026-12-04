package com.tuljai.dairy.controller;

import com.tuljai.dairy.model.Customer;
import com.tuljai.dairy.model.User;
import com.tuljai.dairy.service.CustomerService;
import com.tuljai.dairy.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> add(@AuthenticationPrincipal User user,
                                                   @RequestBody Map<String, Object> body) {
        Customer customer = customerService.add(user.getId(), body);
        Map<String, Object> response = ApiResponse.ok("Customer Added Successfully");
        response.put("customer", customer);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public Map<String, Object> list(@AuthenticationPrincipal User user) {
        List<Customer> customers = customerService.listActive(user.getId());
        Map<String, Object> response = ApiResponse.ok();
        response.put("total", customers.size());
        response.put("customers", customers);
        return response;
    }

    @GetMapping("/{id}/details")
    public Map<String, Object> details(@AuthenticationPrincipal User user, @PathVariable Long id) {
        Map<String, Object> response = ApiResponse.ok();
        response.putAll(customerService.details(id, user.getId()));
        return response;
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        Map<String, Object> response = ApiResponse.ok();
        response.put("customer", customerService.getOwned(id, user.getId()));
        return response;
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@AuthenticationPrincipal User user, @PathVariable Long id,
                                      @RequestBody Map<String, Object> body) {
        Map<String, Object> response = ApiResponse.ok("Customer Updated Successfully");
        response.put("customer", customerService.update(id, user.getId(), body));
        return response;
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        customerService.delete(id, user.getId());
        return ApiResponse.ok("Customer Deleted Successfully");
    }
}
