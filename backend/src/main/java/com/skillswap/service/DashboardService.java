package com.skillswap.service;

import com.skillswap.dto.response.AdminDashboardDto;
import com.skillswap.dto.response.UserDashboardDto;
import com.skillswap.dto.response.UserDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface DashboardService {

    UserDashboardDto getUserDashboardData(String userEmail);

    AdminDashboardDto getAdminDashboardData();

    Page<UserDto> getAllUsersForAdmin(Pageable pageable);

    UserDto toggleUserBlockStatus(Long userId, Boolean isBlocked);
}
