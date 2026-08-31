package com.skillswap.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewDto {
    private Long id;
    private Long swapRequestId;

    private Long reviewerId;
    private String reviewerName;
    private String reviewerAvatarUrl;

    private Long revieweeId;
    private String revieweeName;

    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
