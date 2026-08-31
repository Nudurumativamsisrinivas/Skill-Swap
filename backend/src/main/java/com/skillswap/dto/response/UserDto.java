package com.skillswap.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long id;
    private String fullName;
    private String email;
    private String bio;
    private String profilePictureUrl;
    private String location;
    private String experienceLevel;
    private String availability;
    private Boolean isBlocked;
    private Set<String> roles;
    private LocalDateTime createdAt;
}
