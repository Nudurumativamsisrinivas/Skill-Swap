package com.skillswap.controller;

import com.skillswap.dto.request.CreateReviewRequestDto;
import com.skillswap.dto.response.ApiResponse;
import com.skillswap.dto.response.ReviewDto;
import com.skillswap.security.UserPrincipal;
import com.skillswap.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewDto>> createReview(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateReviewRequestDto request) {
        ReviewDto review = reviewService.createReview(userPrincipal.getEmail(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created("Review submitted successfully", review));
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getUserReviews(@PathVariable Long userId) {
        List<ReviewDto> reviews = reviewService.getUserReviews(userId);
        return ResponseEntity.ok(ApiResponse.success(reviews));
    }
}
