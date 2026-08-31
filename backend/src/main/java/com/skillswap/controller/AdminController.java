package com.skillswap.controller;

import com.skillswap.dto.response.AdminDashboardDto;
import com.skillswap.dto.response.ApiResponse;
import com.skillswap.dto.response.UserDto;
import com.skillswap.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final DashboardService dashboardService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardDto>> getAdminDashboard() {
        AdminDashboardDto stats = dashboardService.getAdminDashboardData();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<UserDto>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).descending());
        Page<UserDto> users = dashboardService.getAllUsersForAdmin(pageable);
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PutMapping("/users/{userId}/block")
    public ResponseEntity<ApiResponse<UserDto>> toggleUserBlock(
            @PathVariable Long userId,
            @RequestParam Boolean isBlocked) {
        UserDto updated = dashboardService.toggleUserBlockStatus(userId, isBlocked);
        String msg = isBlocked ? "User account suspended" : "User account unsuspended";
        return ResponseEntity.ok(ApiResponse.success(msg, updated));
    }
}
