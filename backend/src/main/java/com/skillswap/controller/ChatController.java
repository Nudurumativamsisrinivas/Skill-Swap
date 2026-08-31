package com.skillswap.controller;

import com.skillswap.dto.request.SendMessageRequestDto;
import com.skillswap.dto.response.ApiResponse;
import com.skillswap.dto.response.ChatDto;
import com.skillswap.dto.response.MessageDto;
import com.skillswap.security.UserPrincipal;
import com.skillswap.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ChatDto>>> getUserChats(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<ChatDto> chats = chatService.getUserChats(userPrincipal.getEmail());
        return ResponseEntity.ok(ApiResponse.success(chats));
    }

    @GetMapping("/{chatId}/messages")
    public ResponseEntity<ApiResponse<Page<MessageDto>>> getChatMessages(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long chatId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MessageDto> messages = chatService.getChatMessages(userPrincipal.getEmail(), chatId, pageable);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @PostMapping("/{chatId}/messages")
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long chatId,
            @Valid @RequestBody SendMessageRequestDto request) {
        MessageDto sent = chatService.sendMessage(userPrincipal.getEmail(), chatId, request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created("Message sent successfully", sent));
    }
}
