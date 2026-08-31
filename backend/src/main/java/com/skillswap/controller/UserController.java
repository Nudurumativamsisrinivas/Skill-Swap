package com.skillswap.controller;

import com.skillswap.dto.request.AddUserSkillRequestDto;
import com.skillswap.dto.request.UserProfileUpdateRequestDto;
import com.skillswap.dto.response.ApiResponse;
import com.skillswap.dto.response.UserProfileDto;
import com.skillswap.dto.response.UserSkillDto;
import com.skillswap.security.UserPrincipal;
import com.skillswap.service.SkillService;
import com.skillswap.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final SkillService skillService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> getMyProfile(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        UserProfileDto profile = userService.getUserProfileByEmail(userPrincipal.getEmail());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UserProfileUpdateRequestDto request) {
        UserProfileDto updated = userService.updateUserProfile(userPrincipal.getEmail(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    @PostMapping(value = "/profile/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadAvatar(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam("file") MultipartFile file) {
        String avatarUrl = userService.uploadProfilePicture(userPrincipal.getEmail(), file);
        return ResponseEntity.ok(ApiResponse.success("Avatar uploaded successfully", Map.of("profilePictureUrl", avatarUrl)));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<UserProfileDto>> getUserById(@PathVariable Long userId) {
        UserProfileDto profile = userService.getUserProfileById(userId);
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<org.springframework.data.domain.Page<UserProfileDto>>> getCommunityMembers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        org.springframework.data.domain.Page<UserProfileDto> members = userService.getPublicCommunityMembers(org.springframework.data.domain.PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.success(members));
    }

    @GetMapping("/skills/{skillId}/teachers")
    public ResponseEntity<ApiResponse<List<UserProfileDto>>> getTeachersForSkill(@PathVariable Long skillId) {
        List<UserProfileDto> teachers = userService.getTeachersForSkill(skillId);
        return ResponseEntity.ok(ApiResponse.success(teachers));
    }



    @GetMapping("/me/skills")
    public ResponseEntity<ApiResponse<List<UserSkillDto>>> getMySkills(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<UserSkillDto> skills = skillService.getUserSkills(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(skills));
    }

    @PostMapping("/me/skills")
    public ResponseEntity<ApiResponse<UserSkillDto>> addSkillToProfile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody AddUserSkillRequestDto request) {
        UserSkillDto userSkill = skillService.addUserSkill(userPrincipal.getId(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created("Skill added to profile successfully", userSkill));
    }

    @DeleteMapping("/me/skills/{userSkillId}")
    public ResponseEntity<ApiResponse<Void>> removeSkillFromProfile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long userSkillId) {
        skillService.removeUserSkill(userPrincipal.getId(), userSkillId);
        return ResponseEntity.ok(ApiResponse.success("Skill removed from profile successfully", null));
    }
}
