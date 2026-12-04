package com.tuljai.dairy.controller;

import com.tuljai.dairy.model.MilkEntry;
import com.tuljai.dairy.model.User;
import com.tuljai.dairy.service.MilkService;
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
@RequestMapping("/api/milk")
@RequiredArgsConstructor
public class MilkController {

    private final MilkService milkService;
    private final SmsService smsService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> add(@AuthenticationPrincipal User user,
                                                   @RequestBody Map<String, Object> body) {
        MilkEntry entry = milkService.add(user.getId(), body);
        Map<String, Object> response = ApiResponse.ok("Milk Entry Added Successfully");
        response.put("milkEntry", entry);
        response.put("smsSent", smsService.isConfigured());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/customer/{customerId}")
    public Map<String, Object> history(@AuthenticationPrincipal User user, @PathVariable Long customerId) {
        List<MilkEntry> history = milkService.history(customerId, user.getId());
        Map<String, Object> response = ApiResponse.ok();
        response.put("total", history.size());
        response.put("history", history);
        return response;
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        Map<String, Object> response = ApiResponse.ok();
        response.put("milkEntry", milkService.get(id, user.getId()));
        return response;
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@AuthenticationPrincipal User user, @PathVariable Long id,
                                      @RequestBody Map<String, Object> body) {
        Map<String, Object> response = ApiResponse.ok("Milk Entry Updated Successfully");
        response.put("milkEntry", milkService.update(id, user.getId(), body));
        return response;
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        milkService.delete(id, user.getId());
        return ApiResponse.ok("Milk Entry Deleted Successfully");
    }
}
