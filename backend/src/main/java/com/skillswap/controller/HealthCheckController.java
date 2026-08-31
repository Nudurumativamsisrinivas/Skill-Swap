package com.skillswap.controller;

import com.skillswap.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthCheckController {

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkHealth() {
        Map<String, Object> statusMap = Map.of(
                "application", "SkillSwap Backend Service",
                "status", "UP",
                "environment", "Development",
                "javaVersion", System.getProperty("java.version"),
                "timestamp", System.currentTimeMillis()
        );
        return ResponseEntity.ok(ApiResponse.success("SkillSwap System Health Check OK", statusMap));
    }
}
