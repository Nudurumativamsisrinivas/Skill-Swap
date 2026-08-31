package com.skillswap.service;

import com.skillswap.dto.request.LoginRequestDto;
import com.skillswap.dto.request.RegisterRequestDto;
import com.skillswap.dto.response.JwtResponseDto;
import com.skillswap.dto.response.UserDto;

public interface AuthService {

    JwtResponseDto register(RegisterRequestDto request);

    JwtResponseDto login(LoginRequestDto request);

    UserDto getCurrentUser(String email);
}
