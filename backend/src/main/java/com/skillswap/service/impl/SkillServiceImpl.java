package com.skillswap.service.impl;

import com.skillswap.dto.request.AddUserSkillRequestDto;
import com.skillswap.dto.request.CreateSkillRequestDto;
import com.skillswap.dto.response.SkillDto;
import com.skillswap.dto.response.UserSkillDto;
import com.skillswap.entity.Category;
import com.skillswap.entity.Skill;
import com.skillswap.entity.User;
import com.skillswap.entity.UserSkill;
import com.skillswap.exception.BadRequestException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.repository.CategoryRepository;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.repository.UserSkillRepository;
import com.skillswap.service.SkillService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SkillServiceImpl implements SkillService {

    private final SkillRepository skillRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final UserSkillRepository userSkillRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<SkillDto> searchSkills(Long categoryId, String search, Pageable pageable) {
        return skillRepository.searchSkills(categoryId, search, pageable)
                .map(this::mapSkillToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public SkillDto getSkillById(Long id) {
        Skill skill = skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", id));
        return mapSkillToDto(skill);
    }

    @Override
    @Transactional
    public SkillDto createSkill(CreateSkillRequestDto request) {
        if (skillRepository.existsByName(request.getName())) {
            throw new BadRequestException("Skill with name '" + request.getName() + "' already exists.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));

        Skill skill = Skill.builder()
                .category(category)
                .name(request.getName())
                .description(request.getDescription())
                .build();

        Skill savedSkill = skillRepository.save(skill);
        return mapSkillToDto(savedSkill);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserSkillDto> getUserSkills(Long userId) {
        return userSkillRepository.findByUserId(userId).stream()
                .map(this::mapUserSkillToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserSkillDto addUserSkill(Long userId, AddUserSkillRequestDto request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Skill skill;
        if (request.getSkillId() != null) {
            skill = skillRepository.findById(request.getSkillId())
                    .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", request.getSkillId()));
        } else if (request.getSkillName() != null && !request.getSkillName().trim().isEmpty()) {
            String cleanName = request.getSkillName().trim();
            Optional<Skill> existing = skillRepository.findByNameIgnoreCase(cleanName);
            if (existing.isPresent()) {
                skill = existing.get();
            } else {
                Category category;
                if (request.getCategoryId() != null) {
                    category = categoryRepository.findById(request.getCategoryId())
                            .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
                } else {
                    category = categoryRepository.findAll().stream().findFirst()
                            .orElseThrow(() -> new BadRequestException("No categories available to associate with skill"));
                }
                skill = skillRepository.save(Skill.builder()
                        .name(cleanName)
                        .category(category)
                        .description("Community skill: " + cleanName)
                        .build());
            }
        } else {
            throw new BadRequestException("Either a skill must be selected or entered manually.");
        }

        if (userSkillRepository.existsByUserIdAndSkillIdAndSkillType(userId, skill.getId(), request.getSkillType())) {
            throw new BadRequestException("Skill '" + skill.getName() + "' is already added to your " + request.getSkillType() + " list.");
        }

        UserSkill userSkill = UserSkill.builder()
                .user(user)
                .skill(skill)
                .skillType(request.getSkillType())
                .proficiency(request.getProficiency())
                .yearsOfExperience(request.getYearsOfExperience() != null ? request.getYearsOfExperience() : 0)
                .build();

        UserSkill saved = userSkillRepository.save(userSkill);
        return mapUserSkillToDto(saved);
    }

    @Override
    @Transactional
    public void removeUserSkill(Long userId, Long userSkillId) {
        UserSkill userSkill = userSkillRepository.findById(userSkillId)
                .orElseThrow(() -> new ResourceNotFoundException("UserSkill", "id", userSkillId));

        if (!userSkill.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only remove skills from your own profile.");
        }

        userSkillRepository.delete(userSkill);
    }

    private SkillDto mapSkillToDto(Skill skill) {
        return SkillDto.builder()
                .id(skill.getId())
                .categoryId(skill.getCategory().getId())
                .categoryName(skill.getCategory().getName())
                .name(skill.getName())
                .description(skill.getDescription())
                .build();
    }

    private UserSkillDto mapUserSkillToDto(UserSkill userSkill) {
        return UserSkillDto.builder()
                .id(userSkill.getId())
                .skillId(userSkill.getSkill().getId())
                .skillName(userSkill.getSkill().getName())
                .categoryId(userSkill.getSkill().getCategory().getId())
                .categoryName(userSkill.getSkill().getCategory().getName())
                .skillType(userSkill.getSkillType())
                .proficiency(userSkill.getProficiency())
                .yearsOfExperience(userSkill.getYearsOfExperience())
                .build();
    }
}
