package com.skillswap.service;

import com.skillswap.dto.request.UserProfileUpdateRequestDto;
import com.skillswap.dto.response.UserProfileDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {

    UserProfileDto getUserProfileByEmail(String email);

    UserProfileDto getUserProfileById(Long userId);

    UserProfileDto updateUserProfile(String email, UserProfileUpdateRequestDto request);

    String uploadProfilePicture(String email, MultipartFile file);

    Page<UserProfileDto> getPublicCommunityMembers(Pageable pageable);

    java.util.List<UserProfileDto> getTeachersForSkill(Long skillId);
}

