package com.tuljai.dairy.controller;

import com.tuljai.dairy.model.Ledger;
import com.tuljai.dairy.model.User;
import com.tuljai.dairy.service.PaymentService;
import com.tuljai.dairy.service.SmsService;
import com.tuljai.dairy.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final SmsService smsService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> add(@AuthenticationPrincipal User user,
                                                   @RequestBody Map<String, Object> body) {
        Ledger payment = paymentService.add(user.getId(), body);
        Map<String, Object> response = ApiResponse.ok("Payment Entry Saved Successfully");
        response.put("payment", payment);
        response.put("smsSent", smsService.isConfigured());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/customer/{customerId}")
    public Map<String, Object> history(@AuthenticationPrincipal User user, @PathVariable Long customerId) {
        List<Ledger> payments = paymentService.history(customerId, user.getId());
        Map<String, Object> response = ApiResponse.ok();
        response.put("total", payments.size());
        response.put("payments", payments);
        return response;
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        Map<String, Object> response = ApiResponse.ok();
        response.put("payment", paymentService.get(id, user.getId()));
        return response;
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@AuthenticationPrincipal User user, @PathVariable Long id,
                                      @RequestBody Map<String, Object> body) {
        Map<String, Object> response = ApiResponse.ok("Payment Updated Successfully");
        response.put("payment", paymentService.update(id, user.getId(), body));
        return response;
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        paymentService.delete(id, user.getId());
        return ApiResponse.ok("Payment Deleted Successfully");
    }
}
