package com.skillswap.service.impl;

import com.skillswap.dto.request.UserProfileUpdateRequestDto;
import com.skillswap.dto.response.UserProfileDto;
import com.skillswap.dto.response.UserSkillDto;
import com.skillswap.entity.SkillType;
import com.skillswap.entity.User;
import com.skillswap.entity.UserSkill;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.repository.UserRepository;
import com.skillswap.repository.UserSkillRepository;
import com.skillswap.service.FileStorageService;
import com.skillswap.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserSkillRepository userSkillRepository;
    private final FileStorageService fileStorageService;

    @Override
    @Transactional(readOnly = true)
    public UserProfileDto getUserProfileByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return buildUserProfileDto(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileDto getUserProfileById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        return buildUserProfileDto(user);
    }

    @Override
    @Transactional
    public UserProfileDto updateUserProfile(String email, UserProfileUpdateRequestDto request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        user.setFullName(request.getFullName());
        user.setBio(request.getBio());
        user.setLocation(request.getLocation());
        user.setExperienceLevel(request.getExperienceLevel());
        user.setAvailability(request.getAvailability());

        User updated = userRepository.save(user);
        return buildUserProfileDto(updated);
    }

    @Override
    @Transactional
    public String uploadProfilePicture(String email, MultipartFile file) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        String photoUrl = fileStorageService.storeFile(file);
        user.setProfilePictureUrl(photoUrl);
        userRepository.save(user);

        return photoUrl;
    }

    @Override
    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<UserProfileDto> getPublicCommunityMembers(org.springframework.data.domain.Pageable pageable) {
        return userRepository.findAll(pageable).map(this::buildUserProfileDto);
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<UserProfileDto> getTeachersForSkill(Long skillId) {
        return userSkillRepository.findBySkillIdAndSkillType(skillId, com.skillswap.entity.SkillType.TEACH).stream()
                .map(us -> buildUserProfileDto(us.getUser()))
                .collect(Collectors.toList());
    }



    private UserProfileDto buildUserProfileDto(User user) {
        List<UserSkill> allUserSkills = userSkillRepository.findByUserId(user.getId());

        List<UserSkillDto> teachSkills = allUserSkills.stream()
                .filter(us -> us.getSkillType() == SkillType.TEACH)
                .map(this::mapUserSkillToDto)
                .collect(Collectors.toList());

        List<UserSkillDto> learnSkills = allUserSkills.stream()
                .filter(us -> us.getSkillType() == SkillType.LEARN)
                .map(this::mapUserSkillToDto)
                .collect(Collectors.toList());

        Set<String> roles = user.getRoles().stream()
                .map(role -> role.getName().name())
                .collect(Collectors.toSet());

        return UserProfileDto.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .bio(user.getBio())
                .profilePictureUrl(user.getProfilePictureUrl())
                .location(user.getLocation())
                .experienceLevel(user.getExperienceLevel())
                .availability(user.getAvailability())
                .isBlocked(user.getIsBlocked())
                .roles(roles)
                .teachSkills(teachSkills)
                .learnSkills(learnSkills)
                .averageRating(5.0) // Default initial rating
                .totalReviews(0)
                .createdAt(user.getCreatedAt())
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
