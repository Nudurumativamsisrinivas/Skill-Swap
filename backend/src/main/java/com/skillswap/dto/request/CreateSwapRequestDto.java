package com.skillswap.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateSwapRequestDto {

    @NotNull(message = "Receiver User ID is required")
    private Long receiverId;

    @NotNull(message = "Offered Skill ID is required")
    private Long offeredSkillId;

    @NotNull(message = "Requested Skill ID is required")
    private Long requestedSkillId;

    private String message;
}
