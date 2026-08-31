package com.skillswap.controller;

import com.skillswap.dto.request.CreateSwapRequestDto;
import com.skillswap.dto.response.ApiResponse;
import com.skillswap.dto.response.SwapRequestDto;
import com.skillswap.security.UserPrincipal;
import com.skillswap.service.SwapRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/swaps")
@RequiredArgsConstructor
public class SwapRequestController {

    private final SwapRequestService swapRequestService;

    @PostMapping
    public ResponseEntity<ApiResponse<SwapRequestDto>> createSwapRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateSwapRequestDto request) {
        SwapRequestDto created = swapRequestService.createSwapRequest(userPrincipal.getEmail(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created("Skill swap request sent successfully", created));
    }

    @GetMapping("/incoming")
    public ResponseEntity<ApiResponse<Page<SwapRequestDto>>> getIncomingRequests(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<SwapRequestDto> requests = swapRequestService.getIncomingRequests(userPrincipal.getEmail(), pageable);
        return ResponseEntity.ok(ApiResponse.success(requests));
    }

    @GetMapping("/outgoing")
    public ResponseEntity<ApiResponse<Page<SwapRequestDto>>> getOutgoingRequests(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<SwapRequestDto> requests = swapRequestService.getOutgoingRequests(userPrincipal.getEmail(), pageable);
        return ResponseEntity.ok(ApiResponse.success(requests));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<ApiResponse<SwapRequestDto>> acceptRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        SwapRequestDto accepted = swapRequestService.acceptRequest(userPrincipal.getEmail(), id);
        return ResponseEntity.ok(ApiResponse.success("Skill swap request accepted", accepted));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<SwapRequestDto>> rejectRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        SwapRequestDto rejected = swapRequestService.rejectRequest(userPrincipal.getEmail(), id);
        return ResponseEntity.ok(ApiResponse.success("Skill swap request rejected", rejected));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<SwapRequestDto>> cancelRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        SwapRequestDto cancelled = swapRequestService.cancelRequest(userPrincipal.getEmail(), id);
        return ResponseEntity.ok(ApiResponse.success("Skill swap request cancelled", cancelled));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<SwapRequestDto>> completeRequest(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        SwapRequestDto completed = swapRequestService.completeRequest(userPrincipal.getEmail(), id);
        return ResponseEntity.ok(ApiResponse.success("Skill swap marked as completed", completed));
    }
}
