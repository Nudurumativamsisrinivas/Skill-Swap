package com.skillswap.service;

import com.skillswap.dto.request.AddUserSkillRequestDto;
import com.skillswap.dto.request.CreateSkillRequestDto;
import com.skillswap.dto.response.SkillDto;
import com.skillswap.dto.response.UserSkillDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface SkillService {

    Page<SkillDto> searchSkills(Long categoryId, String search, Pageable pageable);

    SkillDto getSkillById(Long id);

    SkillDto createSkill(CreateSkillRequestDto request);

    List<UserSkillDto> getUserSkills(Long userId);

    UserSkillDto addUserSkill(Long userId, AddUserSkillRequestDto request);

    void removeUserSkill(Long userId, Long userSkillId);
}
