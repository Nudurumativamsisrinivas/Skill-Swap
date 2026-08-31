package com.skillswap.dto.response;

import com.skillswap.entity.SkillType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSkillDto {
    private Long id;
    private Long skillId;
    private String skillName;
    private Long categoryId;
    private String categoryName;
    private SkillType skillType;
    private String proficiency;
    private Integer yearsOfExperience;
}
