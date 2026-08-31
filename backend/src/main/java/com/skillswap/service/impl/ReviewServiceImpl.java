package com.skillswap.service.impl;

import com.skillswap.dto.request.CreateReviewRequestDto;
import com.skillswap.dto.response.ReviewDto;
import com.skillswap.entity.Review;
import com.skillswap.entity.SwapRequest;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.exception.BadRequestException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.repository.ReviewRepository;
import com.skillswap.repository.SwapRequestRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final SwapRequestRepository swapRequestRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ReviewDto createReview(String reviewerEmail, CreateReviewRequestDto request) {
        User reviewer = userRepository.findByEmail(reviewerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", reviewerEmail));

        SwapRequest swapRequest = swapRequestRepository.findById(request.getSwapRequestId())
                .orElseThrow(() -> new ResourceNotFoundException("SwapRequest", "id", request.getSwapRequestId()));

        if (swapRequest.getStatus() != SwapStatus.COMPLETED) {
            throw new BadRequestException("Reviews can only be submitted for COMPLETED skill swaps.");
        }

        if (!swapRequest.getRequester().getId().equals(reviewer.getId()) && !swapRequest.getReceiver().getId().equals(reviewer.getId())) {
            throw new BadRequestException("You were not a participant in this skill swap.");
        }

        if (reviewRepository.existsBySwapRequestIdAndReviewerId(swapRequest.getId(), reviewer.getId())) {
            throw new BadRequestException("You have already submitted a review for this skill swap.");
        }

        User reviewee = swapRequest.getRequester().getId().equals(reviewer.getId())
                ? swapRequest.getReceiver()
                : swapRequest.getRequester();

        Review review = Review.builder()
                .swapRequest(swapRequest)
                .reviewer(reviewer)
                .reviewee(reviewee)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        Review saved = reviewRepository.save(review);
        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> getUserReviews(Long revieweeId) {
        return reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(revieweeId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private ReviewDto mapToDto(Review r) {
        return ReviewDto.builder()
                .id(r.getId())
                .swapRequestId(r.getSwapRequest().getId())
                .reviewerId(r.getReviewer().getId())
                .reviewerName(r.getReviewer().getFullName())
                .reviewerAvatarUrl(r.getReviewer().getProfilePictureUrl())
                .revieweeId(r.getReviewee().getId())
                .revieweeName(r.getReviewee().getFullName())
                .rating(r.getRating())
                .comment(r.getComment())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
