package com.skillswap.service;

import com.skillswap.dto.request.CreateSwapRequestDto;
import com.skillswap.dto.response.SwapRequestDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface SwapRequestService {

    SwapRequestDto createSwapRequest(String requesterEmail, CreateSwapRequestDto request);

    Page<SwapRequestDto> getIncomingRequests(String userEmail, Pageable pageable);

    Page<SwapRequestDto> getOutgoingRequests(String userEmail, Pageable pageable);

    SwapRequestDto acceptRequest(String userEmail, Long requestId);

    SwapRequestDto rejectRequest(String userEmail, Long requestId);

    SwapRequestDto cancelRequest(String userEmail, Long requestId);

    SwapRequestDto completeRequest(String userEmail, Long requestId);
}
