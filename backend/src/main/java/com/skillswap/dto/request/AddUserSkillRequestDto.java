package com.skillswap.dto.request;

import com.skillswap.entity.SkillType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddUserSkillRequestDto {

    private Long skillId;

    private String skillName;

    private Long categoryId;

    @NotNull(message = "Skill Type (TEACH or LEARN) is required")
    private SkillType skillType;

    private String proficiency; // BEGINNER, INTERMEDIATE, ADVANCED, EXPERT

    @Builder.Default
    private Integer yearsOfExperience = 0;
}
