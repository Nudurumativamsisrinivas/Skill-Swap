package com.skillswap.service.impl;

import com.skillswap.dto.response.*;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.mapper.UserMapper;
import com.skillswap.repository.*;
import com.skillswap.service.CategoryService;
import com.skillswap.service.DashboardService;
import com.skillswap.service.SkillService;
import com.skillswap.service.SwapRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final UserRepository userRepository;
    private final SwapRequestRepository swapRequestRepository;
    private final CategoryRepository categoryRepository;
    private final SkillRepository skillRepository;
    private final ReviewRepository reviewRepository;
    private final NotificationRepository notificationRepository;
    private final MessageRepository messageRepository;
    private final ChatRepository chatRepository;
    private final SwapRequestService swapRequestService;
    private final CategoryService categoryService;
    private final SkillService skillService;
    private final UserMapper userMapper;

    @Override
    @Transactional(readOnly = true)
    public UserDashboardDto getUserDashboardData(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        long pendingCount = swapRequestRepository.countByReceiverIdAndStatus(user.getId(), SwapStatus.PENDING);
        long activeCount = swapRequestRepository.countByReceiverIdAndStatus(user.getId(), SwapStatus.ACCEPTED);
        long completedCount = swapRequestRepository.countByReceiverIdAndStatus(user.getId(), SwapStatus.COMPLETED);

        Double avgRating = reviewRepository.calculateAverageRatingForUser(user.getId());
        if (avgRating == null) avgRating = 5.0;

        long reviewCount = reviewRepository.countByRevieweeId(user.getId());
        long unreadNotifs = notificationRepository.countByUserIdAndIsReadFalse(user.getId());

        Page<SwapRequestDto> recentRequestsPage = swapRequestService.getIncomingRequests(userEmail, PageRequest.of(0, 5));
        Page<SkillDto> recommendedSkillsPage = skillService.searchSkills(null, null, PageRequest.of(0, 4));

        return UserDashboardDto.builder()
                .totalActiveSwaps(activeCount)
                .totalPendingRequests(pendingCount)
                .totalCompletedSwaps(completedCount)
                .unreadMessagesCount(0)
                .unreadNotificationsCount(unreadNotifs)
                .averageRating(avgRating)
                .totalReviewsCount(reviewCount)
                .recentRequests(recentRequestsPage.getContent())
                .recommendedSkills(recommendedSkillsPage.getContent())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardDto getAdminDashboardData() {
        long totalUsers = userRepository.count();
        long totalSwaps = swapRequestRepository.count();
        long totalCategories = categoryRepository.count();
        long totalSkills = skillRepository.count();
        long totalReviews = reviewRepository.count();

        List<UserDto> recentUsers = userRepository.findAll(PageRequest.of(0, 5)).getContent().stream()
                .map(userMapper::toDto)
                .collect(Collectors.toList());

        List<CategoryDto> categoryList = categoryService.getAllCategories();

        return AdminDashboardDto.builder()
                .totalUsers(totalUsers)
                .totalSwaps(totalSwaps)
                .totalActiveSwaps(totalSwaps)
                .totalCategories(totalCategories)
                .totalSkills(totalSkills)
                .totalReviews(totalReviews)
                .recentUsers(recentUsers)
                .categoryDistribution(categoryList)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDto> getAllUsersForAdmin(Pageable pageable) {
        return userRepository.findAll(pageable).map(userMapper::toDto);
    }

    @Override
    @Transactional
    public UserDto toggleUserBlockStatus(Long userId, Boolean isBlocked) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        user.setIsBlocked(isBlocked);
        User updated = userRepository.save(user);
        return userMapper.toDto(updated);
    }
}
