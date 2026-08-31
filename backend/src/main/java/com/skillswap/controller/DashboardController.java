package com.skillswap.controller;

import com.skillswap.dto.response.ApiResponse;
import com.skillswap.dto.response.UserDashboardDto;
import com.skillswap.security.UserPrincipal;
import com.skillswap.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/user")
    public ResponseEntity<ApiResponse<UserDashboardDto>> getUserDashboardData(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserDashboardDto data = dashboardService.getUserDashboardData(userPrincipal.getEmail());
        return ResponseEntity.ok(ApiResponse.success(data));
    }
}
