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
public class UserDashboardDto {
    private long totalActiveSwaps;
    private long totalPendingRequests;
    private long totalCompletedSwaps;
    private long unreadMessagesCount;
    private long unreadNotificationsCount;
    private Double averageRating;
    private long totalReviewsCount;
    private List<SwapRequestDto> recentRequests;
    private List<SkillDto> recommendedSkills;
}
