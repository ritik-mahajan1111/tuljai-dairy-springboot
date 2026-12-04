package com.tuljai.dairy;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tuljai.dairy.util.HindiTransliterator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

/**
 * End-to-end check of the main dairy flow against an in-memory database.
 */
@SpringBootTest
@AutoConfigureMockMvc
class DairyFlowTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper mapper;

    private String token;

    @Test
    void completeDairyFlow() throws Exception {
        // ---- Auth ----
        JsonNode reg = call(post("/api/auth/register"), Map.of(
                "fullName", "Ritik", "dairyName", "Tuljai Dairy", "mobile", "9876543210", "password", "secret1"), 201);
        assertThat(reg.path("user").has("password")).isFalse();

        call(post("/api/auth/register"), Map.of(
                "fullName", "X", "dairyName", "Y", "mobile", "9876543210", "password", "secret1"), 400);

        call(post("/api/auth/login"), Map.of("mobile", "9876543210", "password", "wrong!"), 401);
        JsonNode login = call(post("/api/auth/login"), Map.of("mobile", "9876543210", "password", "secret1"), 200);
        token = login.path("token").asText();
        assertThat(token).isNotBlank();

        // No token -> 401 JSON
        mvc.perform(get("/api/customers")).andReturn().getResponse();
        assertThat(mvc.perform(get("/api/customers")).andReturn().getResponse().getStatus()).isEqualTo(401);

        // ---- Customer with opening balance 100 ----
        JsonNode added = call(post("/api/customers"), Map.of(
                "fullName", "Rahul Patil", "mobile", "9000000001", "village", "Jalgaon",
                "milkType", "Buffalo", "defaultRate", "50", "openingBalance", "100"), 201);
        long customerId = added.path("customer").path("id").asLong();
        assertThat(added.path("customer").path("customerCode").asText()).isEqualTo("TD0001");
        assertThat(added.path("customer").path("hindiName").asText()).isEqualTo("राहुल पाटील");

        call(post("/api/customers"), Map.of("fullName", "Dup", "mobile", "9000000001"), 400);

        // ---- Milk: 5 L, rate falls back to default 50 => 250 ----
        String today = LocalDate.now(ZoneId.of("Asia/Kolkata")).toString();
        JsonNode milk = call(post("/api/milk"), Map.of(
                "customerId", customerId, "entryDate", today, "session", "Morning", "quantity", "5"), 201);
        long milkId = milk.path("milkEntry").path("id").asLong();
        assertThat(milk.path("milkEntry").path("amount").decimalValue()).isEqualByComparingTo("250");
        assertThat(balance(customerId)).isEqualByComparingTo("350"); // 100 opening + 250 (no double counting)

        // ---- Payment 100 ----
        JsonNode payment = call(post("/api/payment"), Map.of(
                "customerId", customerId, "amount", 100, "paymentDate", today, "paymentMode", "UPI"), 201);
        long paymentId = payment.path("payment").path("id").asLong();
        assertThat(balance(customerId)).isEqualByComparingTo("250");

        // ---- Update milk to 4 L @ 50 => 200 ----
        call(put("/api/milk/" + milkId), Map.of(
                "entryDate", today, "session", "Evening", "quantity", 4, "rate", 50, "remarks", "edited"), 200);
        assertThat(balance(customerId)).isEqualByComparingTo("200");

        // ---- Update payment to 150 ----
        call(put("/api/payment/" + paymentId), Map.of(
                "paymentDate", today, "amount", 150, "paymentMode", "Cash"), 200);
        assertThat(balance(customerId)).isEqualByComparingTo("150");

        // ---- Dashboard ----
        JsonNode dash = call(get("/api/dashboard"), null, 200).path("dashboard");
        assertThat(dash.path("totalCustomers").asInt()).isEqualTo(1);
        assertThat(dash.path("todayMilk").decimalValue()).isEqualByComparingTo("4");
        assertThat(dash.path("todayPayments").decimalValue()).isEqualByComparingTo("150");
        assertThat(dash.path("outstanding").decimalValue()).isEqualByComparingTo("150");
        assertThat(dash.path("recentTransactions").get(0).path("customerName").asText()).isEqualTo("Rahul Patil");

        // ---- Statement ----
        JsonNode statement = call(get("/api/statement/customer/" + customerId), null, 200);
        assertThat(statement.path("totalTransactions").asInt()).isEqualTo(3);
        assertThat(statement.path("transactions").get(2).path("balance").decimalValue()).isEqualByComparingTo("150");

        // ---- Edit opening balance 100 -> 0 ----
        call(put("/api/customers/" + customerId), Map.of(
                "fullName", "Rahul Patil", "mobile", "9000000001", "openingBalance", 0), 200);
        assertThat(balance(customerId)).isEqualByComparingTo("50");

        // ---- Delete milk & payment ----
        call(delete("/api/payment/" + paymentId), null, 200);
        call(delete("/api/milk/" + milkId), null, 200);
        assertThat(balance(customerId)).isEqualByComparingTo("0");

        // ---- Profile ----
        call(put("/api/user/change-password"), Map.of(
                "currentPassword", "bad", "newPassword", "secret2", "confirmPassword", "secret2"), 400);
        call(put("/api/user/change-password"), Map.of(
                "currentPassword", "secret1", "newPassword", "secret2", "confirmPassword", "secret2"), 200);
        JsonNode profile = call(put("/api/user/profile"), Map.of(
                "fullName", "Ritik M", "mobile", "9876543210", "address", "Pune"), 200);
        assertThat(profile.path("user").path("fullName").asText()).isEqualTo("Ritik M");

        // ---- Soft delete customer ----
        call(delete("/api/customers/" + customerId), null, 200);
        assertThat(call(get("/api/customers"), null, 200).path("total").asInt()).isZero();
    }

    @Test
    void transliteratesUnknownNames() {
        assertThat(HindiTransliterator.toDevanagari("Ganesh More")).isEqualTo("गणेश मोरे");
        assertThat(HindiTransliterator.toDevanagari("Kiran")).isEqualTo("किरन");
        assertThat(HindiTransliterator.toDevanagari("Arjun")).isEqualTo("अर्जुन");
        assertThat(HindiTransliterator.toDevanagari("राम")).isEqualTo("राम");
    }

    private java.math.BigDecimal balance(long customerId) throws Exception {
        return call(get("/api/customers/" + customerId + "/details"), null, 200)
                .path("summary").path("currentBalance").decimalValue();
    }

    private JsonNode call(MockHttpServletRequestBuilder request, Object body, int expectedStatus) throws Exception {
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        if (body != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body));
        }
        var response = mvc.perform(request).andReturn().getResponse();
        response.setCharacterEncoding("UTF-8");
        String text = response.getContentAsString();
        assertThat(response.getStatus()).as(text).isEqualTo(expectedStatus);
        return mapper.readTree(text);
    }
}
