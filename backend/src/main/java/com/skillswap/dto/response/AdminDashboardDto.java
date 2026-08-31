package com.skillswap.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardDto {
    private long totalUsers;
    private long totalSwaps;
    private long totalActiveSwaps;
    private long totalCategories;
    private long totalSkills;
    private long totalReviews;
    private List<UserDto> recentUsers;
    private List<CategoryDto> categoryDistribution;
}
