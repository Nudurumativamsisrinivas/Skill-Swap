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
public class ChatDto {
    private Long id;
    private Long swapRequestId;

    private Long partnerId;
    private String partnerName;
    private String partnerEmail;
    private String partnerAvatarUrl;

    private String offeredSkillName;
    private String requestedSkillName;

    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private long unreadCount;
    private LocalDateTime createdAt;
}
