package com.skillswap.dto.response;

import com.skillswap.entity.SwapStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SwapRequestDto {
    private Long id;

    private Long requesterId;
    private String requesterName;
    private String requesterEmail;
    private String requesterAvatarUrl;

    private Long receiverId;
    private String receiverName;
    private String receiverEmail;
    private String receiverAvatarUrl;

    private Long offeredSkillId;
    private String offeredSkillName;
    private String offeredCategoryName;

    private Long requestedSkillId;
    private String requestedSkillName;
    private String requestedCategoryName;

    private String message;
    private SwapStatus status;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
