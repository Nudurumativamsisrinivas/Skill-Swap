package com.skillswap.service;

import com.skillswap.dto.request.CreateReviewRequestDto;
import com.skillswap.dto.response.ReviewDto;

import java.util.List;

public interface ReviewService {

    ReviewDto createReview(String reviewerEmail, CreateReviewRequestDto request);

    List<ReviewDto> getUserReviews(Long revieweeId);
}
